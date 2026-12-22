'use strict';
// Executes the real renderer's stage and obstacle code in a recording Canvas, driven
// by the real fixed-timestep engine. No DOM/browser install, screenshots or game cheats.
// Usage: node qa/comment-race-camera.test.cjs [renderer.js] [engine.js]
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict'), vm=require('node:vm');
const fromArg=(n,defaultFile)=>process.argv[n]?path.resolve(process.argv[n]):path.resolve(__dirname,'../web',defaultFile);
const src=fs.readFileSync(fromArg(2,'comment-race.js'),'utf8'), engine=require(fromArg(3,'comment-race-engine.js'));
const cap=(a,b,c)=>Math.max(b,Math.min(c,a)), eps=1e-6;
const between=(a,b)=>{let i=src.indexOf(a),j=src.indexOf(b,i+1);assert(i>=0&&j>i,'renderer test seam changed: '+a+' / '+b);return src.slice(i,j)};
// The boost is real world-space acceleration on takeoff, not a fake speedometer or horizon warp.
const calib=engine.create(182),baseline=calib.state.player.speed;assert(baseline>=40,'base cruise no longer starts at former turbo speed');
const med=a=>a.slice().sort((x,y)=>x-y)[a.length>>1];
const funcs=[between('function poly(','function mount('),between('const stride=','function dustBurst('),between('const horizon=','function flake(')].join('\n');
const drawBody=between('function draw(dt)','function frame(');
const hillCulling=(drawBody.match(/localHills=([^;]+);/)||[])[1];assert(hillCulling,'actual hill culling assignment not found');
assert(!/c\.(translate|transform|rotate|scale)\(/.test(drawBody.slice(0,drawBody.indexOf('stage();'))),'camera transform before painting stage');
const close=(v,t,why)=>{if(Math.abs(v-t)>eps||!Number.isFinite(v)||!Number.isFinite(t))assert.fail(why+': '+v+' vs '+t)};
const nop=()=>{}, graph={naturalWidth:1800,naturalHeight:600}, dirt={naturalWidth:960,naturalHeight:320};
for(const [w,h,fps] of [[390,667,30],[390,667,60],[390,667,120],[390,844,60],[360,667,60]]){
 const g=engine.create(182),S=g.state,dt=1/fps,rec=[],strokes=[],lines=[];
 let paths=[],sample=false,transformed=false,depth=0,warp=false;const stack=[];
 let textCalls=[];
 const c=new Proxy({fillText(t,x,y){textCalls.push([t,x,y])},save(){stack.push(transformed);depth++},restore(){transformed=stack.pop();depth--},scale(x,y){transformed||=x!==1||y!==1},rotate(a){transformed||=a!==0},translate(x,y){transformed||=x!==0||y!==0},transform(){transformed=true},
 beginPath(){paths=[]},moveTo(x,y){paths=[x,y]},lineTo(x,y){if(paths.length===2)paths.push(x,y)},stroke(){if(sample&&paths.length===4)strokes.push([...paths]);},fillRect(){if(transformed)warp=true;},
 drawImage(im,...args){if(transformed)warp=true;rec.push([im,...args])},measureText:s=>({width:s.length*13}),createLinearGradient:()=>({addColorStop:nop})},{get:(t,k)=>k in t?t[k]:nop});
 const im={course:graph,track:dirt,ramp:{naturalWidth:600,naturalHeight:380},barrier:{},mud:{}},ctx=vm.createContext({S,w,h,cap,c,reduced:false,images:im,boardSeen:new Set()});
 vm.runInContext(funcs+'\nthis.F={prime:(px=S.player.x)=>{localHills='+hillCulling.replaceAll('S.player.x','px')+'},mapX,worldScale,y0,playerX,horizon,roadY,skyOffset,stage,item,ticksEvery,crest,terrainHeight,heightScale,contactPose,riderWidth};',ctx);const f=ctx.F;
 // The left/right faces are exact longitudinal surfaces; while swiping onto a
 // side of the ramp the renderer must not snap a fraction of a lane to full height.
 // Read the actual physics by running a short reproducible, non-airborne crossing.
 if(fps===60&&w===390&&h===667){
  const trial=engine.create(182),r=trial.state.player,obj=trial.state.objects.find(o=>o.type==='ramp'&&o.lane===1);
  r.x=obj.x-1;r.lane=r.lanePos=2;r.invuln=2;let count=0,largest=0;
  for(let t=0;t<45;t++){trial.step(1/120,{lane:t===0?-1:0});if(r.grounded&&r.lanePos>1.05&&r.lanePos<1.95&&r.x>obj.x&&r.x<obj.landingX+obj.landingW){
   f.prime(r.x);count++;const diff=Math.abs(f.terrainHeight(r.x,r.lanePos)-r.height)*f.heightScale();largest=Math.max(largest,diff);assert(diff<.51,'lateral swipe causes wheel/physics surface snap: '+diff.toFixed(2)+'px');}}
  assert(count>=5,'lateral ground ramp entry unexercised');console.log('triangle lane-change height vs real physics',count,'frames; max error',largest.toFixed(3),'px');
 }
 const fixed=[f.horizon(),f.playerX(),f.y0(),...([0,1,2].map(f.roadY))],sc=f.worldScale();
 let prevX=S.player.x,prevMark=f.mapX(600),prevSky=f.skyOffset(),frames=0,paints=0,back=0,skyBack=0,worldErr=0,maxRoad=0,grounded=0,airborne=0,boostOn=0,boostOff=0,crashFrames=0,slipFrames=0,maxSkyRate=0,cruise=[],boost=[],covered=new Set();
 const prevObjs=new Map(),prevTiles=new Map();let tileGrid=null,laneGrid=null,inlayGrid=null,prevInlays=new Map(),inlayPairs=0,matchTurbo=[],matchGas=[];
  let tireSamples=0,tirePeak=0;
 while(S.status==='racing'&&frames<fps*180){
  const p=S.player;const hold=!p.grounded;
  let lane=0,tap=false;
  if(frames%Math.max(1,Math.round(fps/10))===0){
   tap=!!(p.danger||p.crashLeft);
   if(!p.slipLeft&&Math.abs(p.lanePos-p.lane)<.11){
    const near=S.objects.filter(o=>o.x+o.w+1>p.x&&o.x-p.x<34),unsafe=l=>near.some(o=>o.lane===l&&['block','mud'].includes(o.type));
    const r=near.find(o=>o.type==='ramp'&&Math.abs(o.lane-p.lane)<2&&!unsafe(o.lane));const aim=unsafe(p.lane)?[p.lane+1,p.lane-1].find(l=>l>=0&&l<3&&!unsafe(l)):r?r.lane:p.lane;
    if(aim!=null&&aim!==p.lane){lane=Math.sign(aim-p.lane);tap=false;}
   }}
  g.step(dt,{lane,tap});
  // Independent contact check: transform actual tire centres from the 680×560 bitmap.
  // Sample its circles at 1° (not the renderer's own 19-point tire solver) on the opening crest.
  if(w===390&&fps===60&&p.grounded&&p.x>=106&&p.x<=128&&p.lane===1){
   f.prime();const width=f.riderWidth(p,true),height=width*560/680,pose=f.contactPose(p,true,width,height),co=Math.cos(pose.angle),si=Math.sin(pose.angle);
   const radius=100*width/680,wx=f.mapX(p.x),floor=f.roadY(p.lanePos);
   for(const u of [107,572]){const ax=(-.5+u/680)*width-pose.ax,ay=(-1+459/560)*height-pose.ay,cx=pose.x+co*ax+si*ay,cy=pose.y-si*ax+co*ay;
    let greatest=-Infinity;for(let deg=0;deg<=180;deg++){const t=deg*Math.PI/180,xx=cx+radius*Math.cos(t),yy=cy+radius*Math.sin(t),land=floor-f.terrainHeight(p.x+(xx-wx)/sc,p.lanePos)*f.heightScale();greatest=Math.max(greatest,yy-land)}
    tirePeak=Math.max(tirePeak,Math.abs(greatest));tireSamples++;
   }}
  const d=p.x-prevX,mark=f.mapX(600),dx=prevMark-mark;
  // Equivalent physical motion for terrain and decor even on throttle edges or cooldown.
  if(dx< -eps)back++;worldErr=Math.max(worldErr,Math.abs(dx-d*sc));
  close(f.worldScale(),sc,'zoom changed during race');close(f.mapX(p.x),fixed[1],'player anchor moved');
  const pos=[f.horizon(),f.playerX(),f.y0(),...[0,1,2].map(f.roadY)];pos.forEach((v,i)=>close(v,fixed[i],'camera/lanes moved'));
  const sky=f.skyOffset(),ds=sky-prevSky;if(ds< -eps)skyBack++;assert(ds<=dx*.16+eps,'far skyline crossed more than 16% of road displacement');maxSkyRate=Math.max(maxSkyRate,ds/dt);
  maxRoad=Math.max(maxRoad,dx/dt);if(p.grounded&&!p.crashLeft&&!p.slipLeft&&Math.abs(p.speed-baseline)<.3)cruise.push(dx/dt);
  if(!p.grounded&&p.speed>baseline*1.055)boost.push(dx/dt);
  if(p.grounded)grounded++;else airborne++;if(hold)boostOn++;else boostOff++;if(p.crashLeft>0)crashFrames++;if(p.slipLeft>0)slipFrames++;
  // Draw periodically and whenever controls or important terrain states change.
  const flags=[p.grounded,hold,!!p.slipLeft,!!p.crashLeft,!!p.ramp].join(',');
  if(frames%Math.max(1,Math.round(fps/10))===0||flags!==ctx.prevFlags){
   paints++;f.prime();rec.length=0;strokes.length=0;sample=true;f.stage();sample=false;
   assert(!warp&&depth===0,'terrain transform/push-pop mismatch');
   const skies=rec.filter(a=>a[0]===graph),tiles=rec.filter(a=>a[0]===dirt);assert.equal(skies.length,1,'split/mirrored/repeated skyline');
   assert.equal(skies[0].length,5,'skyline should paint a single continuous image');
   close(skies[0][1],-sky,'pan applied to whole skyline');assert(tiles.length>=1,'missing road texture');
   const keys=new Map();for(const tile of tiles){const [,x,y,tw,th]=tile;assert.equal(tile.length,5,'road tiles must not crop different bands');assert(y>fixed[0]&&th>0&&tw>0);
    const metre=p.x+(x-fixed[1])/sc,k=Math.round(metre*1e4)/1e4;keys.set(k,x);
    if(prevTiles.has(k)){const [px,dist]=prevTiles.get(k);close(px-x,(p.x-dist)*sc,'ground not glued to its world coordinate')}
   }
   for(const [k,x] of keys)prevTiles.set(k,[x,p.x]);
   // Include a world-grid phase guard: a drifting tile could otherwise just be
   // mistaken for a new tile, bypassing the repeated-feature map above.
   const metreOf=x=>p.x+(x-fixed[1])/sc;const grid=(v,[phase,spacing],label)=>close((v-phase)/spacing,Math.round((v-phase)/spacing),label);
   const tileStarts=tiles.map(t=>metreOf(t[1])).sort((a,b)=>a-b);
   if(!tileGrid&&tileStarts.length>=2)tileGrid=[tileStarts[0],tileStarts[1]-tileStarts[0]];
   if(tileGrid)for(const pos of tileStarts)grid(pos,tileGrid,'terrain texture slipped off world grid');
   // Locate actual repeated painted dashes between each pair of lanes.
   const sep=cut=>strokes.filter(q=>Math.abs(q[1]-cut)<eps&&Math.abs(q[3]-cut)<eps&&q[2]>q[0]&&q[2]-q[0]<w*.40).map(q=>metreOf(q[0])).sort((a,b)=>a-b);
   const laneMarks=[0,1].map(l=>sep(f.roadY(l)+(f.roadY(1)-f.roadY(0))*.49));
   if(!laneGrid&&laneMarks[0].length>=2)laneGrid=[laneMarks[0][0],laneMarks[0][1]-laneMarks[0][0]];
   assert(laneMarks.every(a=>a.length>=2),'need visible identifiable marks on both lanes');
   if(laneGrid)for(const row of laneMarks)for(const v of row)grid(v,laneGrid,'lane paint drifted relative to road/other lane');
   // Track the real near-curb inlays (the other road marks are at
   // different y). Reconstruct each inlay's metre-coordinate and match it to the
   // preceding painted sample. A static overlay or fake HUD speed will fail.
   const baseY=f.roadY(2)+(f.roadY(1)-f.roadY(0))*.47+3;
   const inlays=strokes.filter(q=>Math.abs(q[1]-baseY)<eps&&Math.abs(q[3]-baseY)<eps&&q[2]>q[0]&&q[2]-q[0]<w*.14);
   let inlayMap=new Map();for(const q of inlays){const xx=(q[0]+q[2])/2,world=metreOf(xx),key=world.toFixed(4),old=prevInlays.get(key);
    if(!inlayGrid){if(inlayMap.size){const first=[...inlayMap.keys()][0];inlayGrid=[Number(first),Math.abs(world-Number(first))]}}
    if(inlayGrid)grid(world,inlayGrid,'near inlay not world-anchored');
    if(old){const elapsed=S.time-old.t,travel=p.x-old.dist,v=(old.x-xx)/elapsed;close(old.x-xx,travel*sc,'real nearfield inlay slipped');inlayPairs++;
     if(travel>.08)assert(v>.1,'physical movement not visible on cone');
     if(!p.grounded&&p.speed>baseline*1.055&&old.speed>baseline*1.055)matchTurbo.push(v);
     if(Math.abs(p.speed-baseline)<.3&&Math.abs(old.speed-baseline)<.3&&p.grounded)matchGas.push(v);
    }inlayMap.set(key,{t:S.time,dist:p.x,x:xx,speed:p.speed});}prevInlays=inlayMap;
   const xs=tiles.map(t=>[t[1],t[1]+t[3]]).sort((a,b)=>a[0]-b[0]);assert(xs[0][0]<=.5&&xs.at(-1)[1]>=w-.5,'road tile did not cover canvas width');for(let j=1;j<xs.length;j++)assert(xs[j][0]<=xs[j-1][1]+.5,'road seam');
   // Check the real ramp and block draw image centre against their actual collider. Test every lane.
   for(const o of S.objects){
    if(o.type==='ramp'){
     assert.equal(o.landingX,o.x+o.w,'jump takeoff must meet triangle summit');close(o.landingH,o.h,'unequal slopes at summit');
     rec.length=0;strokes.length=0;sample=true;f.item(o);sample=false;
     const pieces=rec.filter(t=>t[0]===im.ramp);if(pieces.length){
      assert.equal(pieces.length,2,'both illustrated faces belong to one triangle');
      const y=f.roadY(o.lane),x=f.mapX(o.x),peak=f.mapX(o.landingX),exit=f.mapX(o.landingX+o.landingW),top=y-o.h*f.heightScale();
      const edge=(x1,y1,x2,y2)=>strokes.some(t=>Math.abs(t[0]-x1)<.05&&Math.abs(t[1]-y1)<.05&&Math.abs(t[2]-x2)<.05&&Math.abs(t[3]-y2)<.05);
      assert(edge(x,y,peak,top)&&edge(peak,top,exit,y),'tile edge not painted along BOTH physical slopes');
      close(pieces[0][5],x,'left ramp face drifts');close(pieces[1][5],peak,'drawn summit differs from takeoff');
      close(pieces[1][7],o.landingW*sc,'descending face width differs from its physics');
      [o.x+o.w*.5,o.landingX,o.landingX+o.landingW*.5].forEach((m,i)=>close(f.terrainHeight(m,o.lane),o.h*(i===1?1:.5),'graphic surface vs physical height'));
      covered.add('lane'+o.lane);covered.add('ramp');covered.add('landing');
     }continue;
    }
    if(o.x<p.x-23||o.x>p.x+50)continue;rec.length=0;textCalls=[];f.item(o);
    if(o.type==='mud'){
       const tex=rec.find(i=>i[0]===im[o.type]);if(tex){close(tex[1],f.mapX(o.x),'small obstacle slips away from physical entry');close(tex[3],o.w*sc,'small obstacle width differs from physics');covered.add(o.type);}continue;
    }
    if(o.type==='cool'){
      const anchor=textCalls.find(([t])=>t==='冷却');
      if(anchor){close(anchor[1],f.mapX(o.x+o.w*.51),'cooling stripe drifts off its physical patch');close(anchor[2],f.roadY(o.lane),'cooling pad off lane');covered.add('cool');}
      continue;
    }const hit=rec.find(t=>t[0]===im.ramp||t[0]===im.barrier);if(!hit)continue;
    const [,x,y,ww,hh]=hit,centre=x+ww/2,world=o.x+o.w/2;
    close(centre,fixed[1]+(world-p.x)*sc,'collider/obstacle slip');close(y+hh,f.roadY(o.lane)+1,'obstacle drifts off lane');
    if(prevObjs.has(o.id)){const [sx,dist]=prevObjs.get(o.id);close(sx-centre,(p.x-dist)*sc,'obstacle outruns road')}
    prevObjs.set(o.id,[centre,p.x]);covered.add('lane'+o.lane);covered.add(o.type);
   }
  }
  ctx.prevFlags=flags;prevX=p.x;prevMark=mark;prevSky=sky;frames++;
 }
 if(w===390&&fps===60){assert(tireSamples>=30,'opening tire contact unsampled');assert(tirePeak<=1.6,'tire gap or penetration on slope: '+tirePeak+'px');console.log('both physical tire edges vs ramp',w,h,tireSamples,'samples maximum',tirePeak.toFixed(2),'px')}
 assert(tileGrid&&laneGrid,'ground and lane spatial grids untested');assert.equal(S.status,'finished');assert.equal(back,0,'road reversed');assert.equal(skyBack,0,'sky moved backwards');assert(worldErr<eps,'road accelerated independently of world position');
 assert(airborne&&grounded&&boostOn&&boostOff,'fixture did not cover both ground/air and hold/release');assert(!S.objects.some(o=>o.type==='bump'),'obsolete small obstacle in camera test course');for(const k of new Set(['lane0','lane1','lane2','ramp','mud',...S.objects.map(o=>o.type).filter(t=>t!=='cool')]))assert(covered.has(k),'no sample: '+k);
 assert(cruise.length&&boost.length,'no cruise/boost comparison');
 assert(inlayPairs>30&&matchTurbo.length>4&&matchGas.length>4,'insufficient actually moving inlays on camera');
 const ordinary=med(cruise),fast=med(boost);const nearSlow=med(matchGas),nearFast=med(matchTurbo);
 assert(nearSlow>=w*.75&&nearFast>nearSlow*1.45,'automatic speed and airborne surge must translate to real ground motion');
 assert(maxRoad/sc*3.6>=270&&maxRoad/sc*3.6<=Math.max(...engine.stageAirSpeeds)*3.6+.01,'real camera acceleration never hits promised tier');console.log('actual nearfield inlay speed',w,h,fps,nearSlow.toFixed(1),nearFast.toFixed(1),'px/s',inlayPairs,'matched pairs');assert(fast/ordinary>=1.45,'actual airborne speed no faster than permanent turbo ground speed');
 console.log(w+'x'+h+' @'+fps+'fps',JSON.stringify({frames,paints,back,jumpFrames:airborne,slipFrames,crashFrames,errorPx:+worldErr.toFixed(7),cruise:+ordinary.toFixed(1),boost:+fast.toFixed(1),peak:+maxRoad.toFixed(1),maxSky:+maxSkyRate.toFixed(1)}));
}

