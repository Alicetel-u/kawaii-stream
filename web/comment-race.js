/* Classic script; requires comment-race-engine.js. The host retains music, settings and story. */
(function(g){
'use strict';
const cap=(n,a,b)=>Math.max(a,Math.min(b,n)), mix=(a,b,t)=>a+(b-a)*t;
const PAPER='#fff3d8', INK='#181623', PINK='#ff5989', GOLD='#efbb73', TEAL='#90e6d9';
const cheers=[['もち','牛舎代表、ほんとに出てきたｗ'],['こむぎ','そのバイクかわいすぎ'],['すず','みるくー！'],['らむね','牛舎も負けるなー'],['あずき','ヘルメットのハートおそろだ'],['すず','応援で寝られんｗ'],['もち','どっちもがんばれ！'],['ハル','手に汗かいてきた'],['こむぎ','いっけえええ！'],['もち','８８８８８８！']];
function poly(c,points,fill,stroke,line){c.beginPath();c.moveTo(points[0],points[1]);for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=line||1;c.stroke()}}
function line(c,a,b,d,e,color,width){c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 function makeFirework(fx,fy,pal,delay,rad){

  const pts=[],n=22,isHeart=pal===0||pal===2;
  const cols=pal===0?['#ff5ca8','#fff3a6','#ffffff','#ff9fd0']:pal===1?['#7efdf2','#ffffff','#ffe37a','#ff78be']:['#ffe169','#ff5ca8','#82fff6','#ffffff'];
  for(let i=0;i<n;i++){
   const a=i*(Math.PI*2/n);
   let vx,vy;
   if(isHeart){
    const s=Math.sin(a),co=Math.cos(a);
    vx=16*s*s*s/16;vy=-(13*co-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16;
   }else{
    const r=.72+(i%2)*.48;vx=Math.cos(a)*r;vy=Math.sin(a)*r;
   }
   pts.push({vx,vy,col:cols[i%cols.length],kind:i%4===0?'heart':i%2?'star':'dot',sz:3.6+(i%3)*1.8});
  }
  return {x:fx,y:fy,age:-delay,life:1.18,rad,pts};
 }

 function fireworkStar(c,x,y,size,rot,color){c.save();c.translate(x,y);c.rotate(rot);poly(c,[0,-size,size*.32,-size*.27,size*.82,0,size*.3,size*.25,0,size,-size*.25,size*.24,-size*.75,0,-size*.3,-size*.26],color);c.restore()}
 function fireworkHeart(c,x,y,s,rot,color){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.beginPath();c.moveTo(0,1);c.bezierCurveTo(-1.7,-.05,-.61,-1.16,0,-.48);c.bezierCurveTo(.73,-1.16,1.65,.02,0,1);c.fillStyle=color;c.fill();c.restore()}
function paintFireworks(c,bursts,dt,flake,heart){
  // Fireworks
  if(bursts.length){
   c.save();c.globalCompositeOperation='lighter';
   for(const fw of bursts){
    fw.age+=dt;
    if(fw.age<0||fw.age>=fw.life)continue;
    const u=fw.age/fw.life,ease=1-Math.pow(1-Math.min(1,u*1.35),3),fade=u<.7?1:cap((1-u)/.3,0,1);
    if(u<.22){
     const fl=1-u/.22;c.globalAlpha=.85*fl;
     flake(fw.x,fw.y,fw.rad*.48*(.6+u*2),u*3,'#ffffff');
     c.strokeStyle='#ffe68c';c.lineWidth=3*fl;c.beginPath();c.arc(fw.x,fw.y,fw.rad*.55*ease,0,Math.PI*2);c.stroke();
    }
    for(let i=0;i<fw.pts.length;i++){
     const pt=fw.pts[i],dist=fw.rad*ease,grav=u*u*34;
     const px=fw.x+pt.vx*dist,py=fw.y+pt.vy*dist+grav;
     const tx=fw.x+pt.vx*dist*.78,ty=fw.y+pt.vy*dist*.78+grav*.65;
     const tw=.5+.5*Math.abs(Math.sin(fw.age*24+i*1.9));
     c.globalAlpha=fade*tw*.95;
     line(c,tx,ty,px,py,pt.col,1.8*(1-u*.5));
     const sz=pt.sz*(1-u*.45);
     if(pt.kind==='heart')heart(px,py,sz,Math.sin(fw.age*5+i)*.4,pt.col);
     else if(pt.kind==='star')flake(px,py,sz*1.15,fw.age*4+i,pt.col);
     else{c.fillStyle=pt.col;c.beginPath();c.arc(px,py,Math.max(1.5,sz*.5),0,Math.PI*2);c.fill()}
    }
   }
   c.restore();
   for(let i=bursts.length-1;i>=0;i--)if(bursts[i].age>=bursts[i].life)bursts.splice(i,1);
  }
}

function winFireworks(scene,carry=[]){
 if(!scene||g.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return null;
 const doc=scene.ownerDocument,art=scene.querySelector('#scene-art'),canvas=doc.createElement('canvas'),c=canvas.getContext('2d');if(!art||!c)return null;
 canvas.className='race211-encore';canvas.setAttribute('aria-hidden','true');art.after(canvas);
 let raf=0,dead=false,last=0,fired=0,age=0,ww=0,hh=0,bursts=[];const stars=(...a)=>fireworkStar(c,...a),hearts=(...a)=>fireworkHeart(c,...a);
 const dispose=()=>{dead=true;g.cancelAnimationFrame(raf);canvas.remove();};
 function frame(t){if(dead)return;if(!/^holiday182-win(?:-[2-6])?$/.test(scene.dataset.beat)||scene.hidden){dispose();return}
  const blocked=doc.hidden||!!doc.querySelector('dialog[open]');canvas.style.visibility=blocked?'hidden':'';
  if(blocked){last=0;raf=g.requestAnimationFrame(frame);return}
  const w=scene.clientWidth,h=scene.clientHeight;if(w>0&&h>0){
   const d=Math.min(2,g.devicePixelRatio||1);if(w!==ww||h!==hh){ww=w;hh=h;canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);c.setTransform(d,0,0,d,0,0);
    bursts=carry.map(o=>({...o,x:o.x*w,y:o.y*h,rad:o.rad*Math.min(w,h)}));carry=[];}
   const dt=last?Math.min(.08,(t-last)/1000):0;age+=dt;c.clearRect(0,0,w,h);
   if(age>=fired*.69){const k=fired++,side=k%2;bursts.push(makeFirework(w*(side?.85:.15),h*(side?.22:.26),k%3,0,Math.min(w,h)*(.14+.024*(k%2))));}
   c.save();c.beginPath();c.rect(0,0,w,h*.55);c.clip();paintFireworks(c,bursts,dt,stars,hearts);c.restore();
  }last=t;raf=g.requestAnimationFrame(frame);
 }
 raf=g.requestAnimationFrame(frame);return {destroy:dispose};
}
function cover(c,img,x,y,w,h,fx,fy){if(!img||!img.naturalWidth||w<=0||h<=0)return;const s=Math.max(w/img.naturalWidth,h/img.naturalHeight),sw=w/s,sh=h/s;c.drawImage(img,(img.naturalWidth-sw)*(fx==null?.5:fx),(img.naturalHeight-sh)*(fy==null?.5:fy),sw,sh,x,y,w,h)}
function mount(a,b){
 const cfg=b?Object.assign({},b,{host:a}):a||{};const host=cfg.host;if(!host||!host.appendChild)throw Error('CommentRace: host missing');
 if(!g.CommentRaceEngine||typeof g.CommentRaceEngine.create!=='function')throw Error('CommentRaceEngine missing');
 const engine=g.CommentRaceEngine.create({seed:Number.isFinite(cfg.seed)?cfg.seed:182});let S=engine.state;
 const el=document.createElement('div');el.className='cr182';el.setAttribute('role','region');el.setAttribute('aria-label','Kawaii ブレイクレース。自動で走ります。ジャンプ台で自動超加速。空中で車体が傾き、危険の合図が出たらタップでブレイク着地。空中加速中はコメントを破壊。通常時はコメントに触れるたび怒りが増え、5つでゲームオーバー。上下スライドで車線変更。転倒したらタップ連打。キーボードはスペースと上下キー。');el.tabIndex=0;
 el.innerHTML='<canvas aria-hidden="true"></canvas><div class="cr-hud" aria-hidden="true"><div class="cr-fan"><small></small><span></span></div><div class="cr-bottom"><div class="cr-tele"><div class="cr-anger" role="img" aria-label="怒り 0 / 5"><i class="cr-ang0"></i><i class="cr-ang1"></i><i class="cr-ang2"></i><i class="cr-ang3"></i><i class="cr-ang4"></i></div><div class="cr-speed"><b>0</b><small>km/h</small></div></div><div class="cr-roadbar"><b></b><span></span><i class="cr-theirs"></i><i class="cr-mine"></i></div><div class="cr-foot"><span class="cr-binding"><b></b><em></em><i></i></span><strong class="cr-route"><small class="cr-stage-id">STAGE 1/3</small><span class="cr-metres">0 m</span></strong></div></div><div class="cr-cue" data-visible="no"><b></b><i></i></div></div><div class="cr-wipe" aria-hidden="true"><i></i><b></b></div><span class="cr-a11y" aria-live="polite"></span>';
 host.appendChild(el);const $=s=>el.querySelector(s),can=$('canvas'),c=can.getContext('2d',{alpha:false});if(!c){el.remove();throw Error('Canvas unavailable')}
 const boardSeen=new Set(),shatters=[],angerSeg=Array.from({length:5},(_,i)=>$('.cr-ang'+i));let ramBurst=null,pickup=null,damageLeft=0,lastAngerDraw=0,breakFx=0,breakPerfect=false,breakBurst=[],sparkleTrail=[],sparkleTick=0,smashKick=0,smashShake=0,chainPop=null,domeBurst=0,confetti=[],confettiTick=0,stageFlash=0,stageFlashN=1,goalFireworks=[],goalCannons=[],goalBurstAt=0,goalFlash=0,goalTapeSnap=0,angerAge=0,angerBump=0,gaugeLevel=-1;
 const ui={bottom:$('.cr-bottom'),anger:$('.cr-anger'),wipe:$('.cr-wipe'),speed:$('.cr-speed b'),fan:$('.cr-fan span'),who:$('.cr-fan small'),other:$('.cr-theirs'),mine:$('.cr-mine'),foot:$('.cr-binding b'),laneHelp:$('.cr-binding em'),tiltHelp:$('.cr-binding i'),dist:$('.cr-metres'),sector:$('.cr-stage-id'),bar:$('.cr-roadbar'),road:$('.cr-roadbar b'),cue:$('.cr-cue'),cue1:$('.cr-cue b'),cue2:$('.cr-cue i'),sr:$('.cr-a11y')};
 const abort=new AbortController(),listeners={signal:abort.signal};const reasons=new Set(), images={},imgTasks=[];
 let debugResumeStage=0;
 let w=390,h=667,dpr=1,fic=0,dead=false,ready=false,broken=false,mode='loading',raceAge=0,elapsed=0,finishAge=0,finishResult=null,delivered=false;
 let controlMode=g.matchMedia?.('(pointer: coarse)')?.matches?'touch':'mouse',last=0,goClock=0,nextUi=0,landPulse=0,hitPulse=0,cut=0,cutStarted=-20,cutCount=0,pulseAge=0,pulseText='',cant=0;
 const keys=new Set(),laneEdges=[];let gesture=null,keyPress=null,tapEdges=0,driveWasActive=false,lastInput={tap:false,lane:0},guideAir=0,airHints=0,goUntil=0,lastFeedbackAt=-3,landingGrade='safe',pendingRadio=null; let localBoost=0,superAir=false,ribbon=[],activeFx=[],trailTick=0;const milkWheels=[[.16,.17,.108],[.85,.17,.108]],rivalWheels=[[.174,.160,.13],[.834,.160,.13]];let dust=[],paintClock=0,fanUntil=0,fanTick=-1,celebrated=0,lastBoost=-5,prevBoost=false,finArtRequested=false;
 const radio190={2:[['こむぎ','橋の明かりきれい…！'],['らむね','牛舎代表まだついてるｗ'],['ハル','高架だ、こっちから見える！']],3:[['もち','ドームでみるくコールきた！'],['ハル','うちのペンラ見えてるー？'],['すず','ゴールで待ってるよー！']]};
 const sectorName=['','屋上','高架','満員ドーム'],stageLoaded=new Set();let stageDrawn=0,entranceWidth=0,markersReady=false;
 const sector=()=>cap(Number(S.stage)||1,1,3),bounds=()=>Array.isArray(S.stageBounds)?S.stageBounds:[0,S.distance];
 const mq=g.matchMedia?.('(prefers-reduced-motion: reduce)');let reduced=!!mq?.matches;const onMotion=e=>{reduced=!!e.matches};mq?.addEventListener?.('change',onMotion);
 function emit(k,d){if(dead||broken)return;const cb=cfg.onCue;if(cb)try{cb(k,d||{})}catch(_){}}
 function cue(t,sub){ui.cue.dataset.visible=t?'yes':'no';ui.cue1.textContent=t||'';ui.cue2.textContent=sub||''}
 const reactions=['ひゃっ…！','うそぉ！','見ないで！','あわわっ','やだぁ…','むぅっ！','今のナシ！','えへへ…','ばれた？','もぉ〜！'];
 let reactionIndex=-1;
 function showFan(name,msg,hold){ui.who.textContent=name;ui.fan.textContent=msg;fanUntil=S.time+(hold||3.4)}
 function announce(t){ui.sr.textContent=t}
 function setNotice(s){pulseText=s;pulseAge=1}

 function syncGuide(){const k=controlMode==='key',mouse=controlMode==='mouse';ui.foot.textContent=k?'Space ブレイク':mouse?'クリックでブレイク':'タップでブレイク';ui.laneHelp.textContent=k?'↑↓ 車線':mouse?'↕ 上下ドラッグで車線':'↕ 上下スライドで車線';ui.tiltHelp.textContent='';el.dataset.input=controlMode;el.dataset.air=S.player.grounded?'no':'yes'}
 function queueLane(n){if(n&&laneEdges.length<2)laneEdges.push(n)}
 function pulseTap(){tapEdges=Math.min(8,tapEdges+1)}
 function inactiveDrive(){if(driveWasActive){driveWasActive=false;cfg.onDrive?.({racing:false,speed:0,maxSpeed:80.4,throttle:false,turbo:false,brake:true,airborne:false,disabled:true})}}
 function clearControls(){keys.clear();gesture=null;keyPress=null;tapEdges=0;laneEdges.length=0;lastInput={lane:0,tap:false};syncGuide()}
 function blocked(){return dead||reasons.size!==0||document.hidden||!!cfg.isPaused?.()}
 function size(){const r=el.getBoundingClientRect();if(!(r.width>0&&r.height>0))return;w=r.width;h=r.height;dpr=Math.min(2,g.devicePixelRatio||1,Math.sqrt(2050000/(w*h)));can.width=Math.round(w*dpr);can.height=Math.round(h*dpr);c.setTransform(dpr,0,0,dpr,0,0)}
 const ro=g.ResizeObserver?new ResizeObserver(size):null;ro?.observe(el);g.addEventListener('resize',size,listeners);size();
 function on(el1,n,f){el1.addEventListener(n,f,listeners)}
 function stopEvent(e){e.preventDefault?.();e.stopPropagation?.()}
 function inputOK(){return ready&&!blocked()&&mode==='race'}
 function startPress(){return {since:S.time,consumed:false,downMash:!!S.player.crashLeft}}
 function finishPress(p){if(p&&!p.downMash&&!p.consumed&&S.time-p.since<.52)pulseTap()}
 on(el,'pointerdown',e=>{if(e.button!==0||gesture||!inputOK())return;stopEvent(e);controlMode=e.pointerType==='mouse'?'mouse':'touch';gesture={...startPress(),id:e.pointerId,x:e.clientX,y:e.clientY};if(gesture.downMash)pulseTap();syncGuide();try{el.setPointerCapture(e.pointerId)}catch(_){}});
 on(el,'pointermove',e=>{if(!gesture||gesture.id!==e.pointerId||!inputOK())return;stopEvent(e);
  const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y,threshold=cap(h*.031,17,24);
  if(Math.abs(dy)>=threshold&&Math.abs(dy)>=Math.abs(dx)*.70&&!gesture.didLane){queueLane(Math.sign(dy));gesture.didLane=true;gesture.consumed=true}
 });
 function endPointer(e,cancel){if(!gesture||e.pointerId!==gesture.id)return;stopEvent(e);if(!cancel&&inputOK())finishPress(gesture);gesture=null}
 on(el,'pointerup',e=>endPointer(e,false));on(el,'pointercancel',e=>endPointer(e,true));on(el,'lostpointercapture',e=>endPointer(e,true));on(el,'contextmenu',stopEvent);on(el,'selectstart',stopEvent);on(el,'dragstart',stopEvent);on(el,'click',stopEvent);
 on(g,'keydown',e=>{if(!inputOK()||e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented)return;const t=e.target;if(t&&t!==document.body&&t!==document.documentElement&&!el.contains(t))return;
  const key=e.code;if(key!=='Space'&&key!=='ArrowUp'&&key!=='ArrowDown')return;stopEvent(e);if(e.repeat||keys.has(key))return;keys.add(key);controlMode='key';
  if(key==='Space'){keyPress=startPress();pulseTap()}else{queueLane(key==='ArrowUp'?-1:1);}syncGuide()
 });on(g,'keyup',e=>{if(!keys.delete(e.code))return;stopEvent(e);if(e.code==='Space')keyPress=null});
 on(g,'blur',()=>{clearControls();inactiveDrive();last=0});on(document,'visibilitychange',()=>{clearControls();if(document.hidden)inactiveDrive();last=0});
 const base=(cfg.assetBase||'part3/race/assets/').replace(/\/?$/,'/');const urls={title:base+'race-title-kawaii.webp',goal:base+'race-goal-kawaii.webp',crest2:base+'race-crest190-2.webp',crest3:base+'race-crest190-3.webp',course2:base+'race-skyline190-highway.webp',course3:base+'race-skyline190-dome.webp',entrance2:base+'race-stage190-2.webp',entrance3:base+'race-stage190-3.webp',slipSign:base+'slip197.svg',mud:base+'race-mud186.webp',fallenRival:base+'race-fallen-rival187.webp',fallenRivalBike:base+'race-fallen-rival-bike187.webp',tap:base+'race-tap188.webp',push:base+'race-push187.webp',gauge:base+'race-anger-gauge188.webp',segment:base+'race-anger-segment188.webp',fallenMilk:base+'race-fallen-milk187.webp',fallenBike:base+'race-fallen-bike187.webp',course:base+'race-skyline184.webp',track:base+'race-asphalt184.webp',ramp:base+'race-crest187.webp',barrier:base+'race-barrier184.webp',boost:base+'race-boost184.webp',rider:base+'race-rider183.webp',cutin:base+'race-cutin184.webp',win:'art/race182-win-milk189.webp',lose:'art/race182-lose-milk189.webp',ready:'battle-assets/ready.webp','3':'battle-assets/count-3.webp','2':'battle-assets/count-2.webp','1':'battle-assets/count-1.webp',go:'battle-assets/go.webp'};
 function load(name,tryNo){const im=new Image();im.decoding='async';imgTasks.push(im);return new Promise((resolve,reject)=>{let done=false,timer;const clear=()=>{done=true;if(typeof clearTimeout==='function')clearTimeout(timer);im.onload=im.onerror=null;};im.onload=()=>{if(done)return;clear();if(!dead)images[name]=im;resolve()};im.onerror=()=>{if(done)return;clear();if(dead){resolve();return}if(tryNo===0)load(name,1).then(resolve,reject);else reject(Error('レース画像を読み込めませんでした: '+name))};if(typeof setTimeout==='function')timer=setTimeout(()=>im.onerror?.(),10000);im.src=(urls[name]||base+'race-'+name+'.webp')+(tryNo?'?retry=1':'')})}
 function warmSector(n){if(n<2||n>3||stageLoaded.has(n))return;stageLoaded.add(n);Promise.allSettled([load('course'+n,0),load('entrance'+n,0),load('crest'+n,0)])}
 function enterSector(n,e){if(n<2||n>3||activeStage===n)return;priorStage=activeStage;activeStage=n;stageAt=S.time;stageFlash=1;stageFlashN=n;if(n===3){domeBurst=1;spawnConfetti(34)}else{smashShake=Math.max(smashShake,.5)}warmSector(n);if(n===2)warmSector(3);showFan(n===2?'すず':'ハル',n===2?'高架に出た！スピード上げてけー！':'満員ドームだ！！ペンラ上げてー！',2.3);emit('stage',e||{stage:n,from:priorStage});announce('ステージ'+n+'　'+sectorName[n])}
 const critical=Promise.all(['course','track','rider','rival','ramp','barrier','tap','push','gauge','segment','fallenMilk','fallenBike','fallenRival','fallenRivalBike','ready','3','2','1','go'].map(n=>load(n,0)));
 const heroArt=Promise.allSettled(['title','goal'].map(n=>load(n,0)));Promise.allSettled(['cutin','boost','mud','slipSign'].map(n=>load(n,0)));
 critical.then(()=>{if(dead)return;ready=true;warmSector(2);ui.anger.style.backgroundImage='url("'+urls.gauge+'")';for(const seg of angerSeg)seg.style.backgroundImage='url("'+urls.segment+'")';mode=debugResumeStage?'race':'countdown';last=0;el.focus({preventScroll:true});if(!debugResumeStage)showFan(...cheers[0],2.8)}).catch(e=>{if(dead)return;broken=true;mode='error';cue('通信待ち','画像を読み込めませんでした');cfg.onError?.(e)});
 const countdown=cfg.shortCountdown?[['READY',1.348,'ready'],['GO!',.610,'go']]:[['READY',1.348,'ready'],['3',1.020,'3'],['2',.905,'2'],['1',.835,'1'],['GO!',.610,'go']];let countIndex=-1,countBeat=0;
 function clock(dt){goClock+=dt;let start=0,at=0;while(at<countdown.length-1&&goClock>=start+countdown[at][1]){start+=countdown[at][1];at++}countBeat=goClock-start;
 if(countIndex!==at){countIndex=at;const [word,,sound]=countdown[at];if(sound==='go'){mode='race';goUntil=.61}cue('');announce(word);emit(sound,{phase:'start'})}
 return mode==='race'?Math.min(dt,Math.max(1/120,countBeat)):0}
 function requestRadio(name,msg,priority){if(!pendingRadio||pendingRadio.priority<priority)pendingRadio={name,msg,priority}}
 const interDone=new Set();let interPending=0;
 function event(e){const p=e.rider==='player';if(e.type==='stage'){const n=Number(e.stage);
  if(cfg.onInterStory&&(n===2||n===3)&&!interDone.has(n)&&S.status==='racing'){
   interDone.add(n);interPending=n;warmSector(n);pause('interstory');
   try{cfg.onInterStory({stage:n,lead:S.lead,anger:S.anger,maxAnger:S.maxAnger,position:S.player.x>=S.rival.x?1:2,
    resume:()=>{interPending=0;enterSector(n,e);resume('interstory');}});}catch(_){interPending=0;enterSector(n,e);resume('interstory');}
   return;}
  enterSector(n,e);return}
 if(e.type==='heart'){
 pickup={time:S.time,event:e,heard:false,x:mapX(e.sourceX),y:roadY(e.sourceLane)-riderWidth(S.rival,false)*.65};
 damageLeft=0;angerBump=1;announce('ハートで怒りがひとつ減った！');return}
 if(e.type==='comment'||e.type==='smash'){if(p&&!boardSeen.has(e.objectId)){
 boardSeen.add(e.objectId);
 const o=S.objects.find(v=>v.id===e.objectId),boost=e.type==='smash';
 if(o)shatters.push({o,boost,x:mapX(o.x),y:roadY(o.lane),age:0,stage:sector(),chain:e.chain||1});
 if(boost){
  damageLeft=0;const ch=e.chain||1,pl=S.player,sz=riderWidth(pl,true);
  smashKick=1;smashShake=Math.max(smashShake,Math.min(1,.42+ch*.22));
  chainPop={chain:ch,age:0,x:cap(playerX()+sz*.36,w*.24,w*.78),y:cap(roadY(pl.lanePos)-altitude(pl.height)-sz*.70,38,h*.68),stage:sector()};
  spawnSmashSparks(o?mapX(o.x)+o.w*worldScale()*.5:playerX()+sz*.3,o?roadY(o.lane)-o.h*heightScale()*.5:roadY(pl.lanePos)-sz*.4,ch,sector());
  if(sector()===3){domeBurst=Math.max(domeBurst,.85);spawnConfetti(8+ch*4)}
  if(ch>=3)requestRadio('こむぎ',ch+'連続ぶち抜き、爽快すぎ！！',3);
  else if(ch===2)requestRadio('すず','連続スマッシュきたー！',2);
  emit('smash',e);announce(ch>1?ch+'連続コメント突破！':'コメントを突破！');return
 }
 reactionIndex=(reactionIndex+1)%reactions.length;damageLeft=.92;angerBump=1;emit('comment',e);announce('怒り '+(e.anger??S.anger)+'／5');if((e.anger??0)===4)requestRadio('もち','みるく、あと一言でキレそう…',4)}return}
 if(e.type==='angerMax'){if(mode!=='race')return;mode='anger';angerAge=lastAngerDraw=0;finishResult={won:false,win:false,reason:'anger',anger:true,time:S.time,distance:S.player.x,position:S.player.x>=S.rival.x?1:2};clearControls();inactiveDrive();pulseAge=0;cue('');emit('angerMax',e);announce('怒りが限界！');return}
 if(e.type==='break'){if(p){breakFx=1;breakPerfect=!!e.perfect;spawnBreakBurst(breakPerfect);if(sector()===3&&e.perfect){domeBurst=Math.max(domeBurst,.75);spawnConfetti(10)}emit('break',e);announce(e.perfect?'ブレイク成功！':'姿勢を戻した');if(e.perfect)requestRadio('らむね','そのブレイク、神！',3)}return}
 if(e.type==='lane'){if(p)emit('lane',e);return}if(e.type==='pass'){const ahead=S.player.x>=S.rival.x;emit('pass',{...e,ahead});if(ahead){setNotice('PASS!');requestRadio('あずき','そこで前に出た！',2)}return}if(!p&&e.type==='crash'){if(e.reason==='ram'){const r=S.rival,sz=riderWidth(r,false);ramBurst={at:S.time,x:cap((mapX(r.x)+playerX())*.5,sz*.46,w-sz*.46),y:roadY(r.lanePos)-altitude(r.height)-sz*.42,sz};}
  emit('rivalCrash',e);requestRadio('もち',e.reason==='ram'?'今の吹っ飛び方見た！？':'牛舎代表、ころんだ！？',3);return}
 if(e.type==='finish'){if(mode==='finish')return;const won=true;finishResult={won,position:e.position||(S.player.x>=S.rival.x?1:2),time:S.time,distance:S.distance};mode='finish';finishAge=0;clearControls();inactiveDrive();cut=0;triggerGoalCelebration(won);if(!images.goal)cue('GOAL!!');else cue('');announce('ゴール');emit('finish',finishResult);showFan('牛舎一同',won?'みるく最高！！':'最後まで見てたよ！',6);return}
 if(!p)return;emit(e.type,e);if(e.type==='mash'){guideKick=1;return}if(e.type==='danger'){announce('タップでブレイク！');return}if(e.type==='slip'){dustBurst(12,'#dfc8aa');requestRadio('もち','今、タイヤ滑った！？',3)}
 if(e.type==='crash'){landingGrade='crash';landPulse=.96;hitPulse=.9;dustBurst(20,'#efcda1');requestRadio('もち','うわ、ひっくり返った！',6)}
 if(e.type==='launch'){superAir=!!e.super;ribbon=[];trailTick=0;worldBurst('launch',e);if(sector()===3&&e.super){domeBurst=Math.max(domeBurst,.7);spawnConfetti(10)}if(e.super)requestRadio('すず','えっ、そこまで飛ぶ！？',1);pulseAge=0}
 if(e.type==='land'){guideAir=0;landingGrade=e.grade||(e.clean?'perfect':'safe');
  landPulse=landingGrade==='rough'?.92:landingGrade==='perfect'?.84:.44;worldBurst('land',e);
  if(e.final&&landingGrade==='perfect'){finalLightAt=S.time;domeBurst=1;spawnConfetti(36);requestRadio('牛舎一同','決めたー！　みるくー！！',5)}
  else if(sector()===3&&landingGrade==='perfect'){domeBurst=1;spawnConfetti(16)}
  if(sector()>=2&&landingGrade==='perfect'){smashShake=Math.max(smashShake,sector()===3?.62:.42)}
  if(landingGrade==='perfect'){dustBurst(e.super?21:14,'#ff99c0');requestRadio('もち','今の着地、音まで気持ちいい！',3)}
  else if(landingGrade==='rough'){dustBurst(14,'#d6b596');requestRadio('もち','跳ねたｗ　まだ走れてる！',3)}
  else if(landingGrade==='safe'&&e.super){dustBurst(6,'#dfd0b2');requestRadio('すず','おかえり、みるくー！',1)}
 }
 if(e.type==='hit'){hitPulse=.75;dustBurst(13,'#ff936f');requestRadio('こむぎ','まだいける、みるく！',4)}
 if(e.type==='mud'&&e.enter){dustBurst(10,'#ad785c');requestRadio('すず','そこ、ぬかるんでる！',2)}

 if(e.type==='contact'&&e.fromBehind){dustBurst(8,'#e0b795');requestRadio('もち','タイヤ、当たったｗ',2)}
 }
 function update(dt){if(mode==='anger'){angerAge+=dt;if(angerAge>=.82&&!delivered){delivered=true;cfg.onFinish?.(finishResult)}return}paintClock+=dt;if(mode==='countdown'){dt=clock(dt);if(mode==='countdown')return}if(mode==='finish'){finishAge+=dt;if(finishAge>1.28&&celebrated===0){celebrated=1;cue('');announce('レース結果')}if(finishAge>=3.45&&!delivered){delivered=true;if(finishResult.won&&!reduced)finishResult.fireworks=goalFireworks.slice(-3).map(o=>({...o,x:o.x/w,y:o.y/h,rad:o.rad/Math.min(w,h)}));cfg.onFinish?.(finishResult)}return}if(mode!=='race')return;
 lastInput={tap:tapEdges>0,lane:laneEdges.shift()||0};
 if(dt>0&&tapEdges>0)tapEdges--;const es=engine.step(dt,lastInput)||[];S=engine.state;
 driveWasActive=true;cfg.onDrive?.({speed:S.player.speed,maxSpeed:S.airTop||g.CommentRaceEngine.maxSpeed||80.4,throttle:true,turbo:!!S.player.airBoost,brake:false,airborne:!S.player.grounded,disabled:!!S.player.crashLeft,racing:true});
 raceAge+=dt;if(!finArtRequested&&S.player.x/S.distance>.61){finArtRequested=true;Promise.allSettled(['win'].map(n=>load(n,0)))}for(const e of es){if(mode!=='race')break;event(e)}if(mode==='race'&&sector()!==activeStage&&!interPending)enterSector(sector());if(mode==='race'&&S.status==='gameover')event({type:'angerMax',anger:S.anger,reason:S.reason});if(mode==='anger')return;if(mode==='race'&&S.status==='finished')event({type:'finish',won:S.won});
 // At the end of the visible reward flight, not in the KO's impact frame.
 if(mode==='race'&&pickup&&!pickup.heard&&S.time-pickup.time>=.58){pickup.heard=true;emit('heart',pickup.event)}
 if(mode==='race'&&pendingRadio){if(S.time>=lastFeedbackAt+2&&S.time>=fanUntil){showFan(pendingRadio.name,pendingRadio.msg,2.15);lastFeedbackAt=S.time}pendingRadio=null}
 if(S.time>fanUntil){const seq=Math.floor(S.time/4.1);if(seq!==fanTick){fanTick=seq;const venue=radio190[activeStage],msg=venue&&seq%2?venue[Math.floor(seq/2)%venue.length]:cheers[seq%cheers.length];showFan(...msg,2.2)}}
 }
 function stats(){const n=sector(),cuts=bounds();if(stageDrawn!==n){stageDrawn=n;ui.sector.textContent='STAGE '+n+'/3';el.dataset.stage=String(n)}
 if(!markersReady&&cuts.length>=4){markersReady=true;ui.bar.style.setProperty?.('--stage2at',(100*cuts[1]/S.distance)+'%');ui.bar.style.setProperty?.('--stage3at',(100*cuts[2]/S.distance)+'%');ui.bar.dataset.staged='yes'}const level=cap(S.anger||0,0,5);if(gaugeLevel!==level){gaugeLevel=level;ui.anger.setAttribute('aria-label','怒り '+level+' / 5');ui.anger.dataset.level=String(level);for(let i=0;i<5;i++)angerSeg[i].dataset.lit=i<level?'yes':'no'}const p=S.player,r=S.rival,f=cap((p.x||0)/(S.distance||1500),0,1);ui.speed.textContent=String(mode==='race'||mode==='finish'||mode==='anger'?Math.round(p.speed*3.6):0);ui.mine.style.left=(f*100)+'%';ui.other.style.left=(cap(r.x/Math.max(1,S.distance),0,1)*100)+'%';el.dataset.crash=p.crashLeft>0?'yes':'no';el.dataset.danger=p.danger?'yes':'no';ui.road.style.transform='scaleX('+f+')';ui.dist.textContent=Math.ceil(Math.max(0,S.distance-p.x))+' m';syncGuide()}
// World camera uses metres for hit geometry and pixel anchors only for presentation.
 const stride=()=>h*(h/w<1.05?.094:.105);
 const y0=()=>h*(h/w<1.05?.452:.492);
 const roadY=l=>y0()+l*stride();
 const worldScale=()=>w/(w/h>1.17?70:52);
 const heightScale=()=>Math.min(worldScale()*1.39,h*.0195);
 // Fixed world projection, identical for both racers. Course and its tire contact stay 1:1.
 // The sky above the tallest hill uses a continuous vanishing-point projection on short screens.
 function altitude(z){const hs=heightScale(),k=12.25*hs,v=Math.max(0,z)*hs;if(v<=k)return v;const room=Math.max(22,roadY(0)-Math.min(w*.36,180)*.92-9-k);return k+room*-Math.expm1(-(v-k)/room)}
 const playerX=()=>w*.303;
 const mapX=x=>playerX()+(x-S.player.x)*worldScale();
 const riderWidth=(r,me)=>Math.min(w*(me?.36:.24),stride()*(me?2.03:1.66),me?180:152)*(1+(r.lanePos-1)*.018);
 function inkText(t,x,y,px,color,weight,align){c.save();c.font=(weight||850)+' '+px+'px system-ui,"Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif';c.textAlign=align||'center';c.textBaseline='middle';c.fillStyle=color;c.fillText(t,x,y);c.restore()}
 function gradient(y,yy,a,b){const gr=c.createLinearGradient(0,y,0,yy);gr.addColorStop(0,a);gr.addColorStop(1,b);return gr}
 function dustBurst(q,color){const p=S.player,xx=playerX()-riderWidth(p,true)*.22,yy=roadY(p.lanePos)-altitude(p.height);for(let i=0;i<(reduced?3:q);i++){const life=.30+i*.013;dust.push({x:xx+(i%4)*2,y:yy-1,u:-w*(.18+(i%5)*.10),v:-18-(i%7)*10+(i%2)*15,l:life,life,color})}if(dust.length>34)dust.splice(0,dust.length-34)}
 function worldBurst(tag,e){if(!e)return;const big=!!e.super;activeFx.push({tag,stage:sector(),x:e.x,lane:e.lane,ground:terrainHeight(e.x,e.lane),grade:e.grade||(e.clean?'perfect':'safe'),final:!!e.final,age:0,big,life:reduced?.32:tag==='land'?(big?.66:.46):(big?.65:.45)});while(activeFx.length>7)activeFx.shift()}
 function tickEffects(dt){const p=S.player;localBoost=p.airBoost?Math.min(1,Math.max(.64,localBoost+(1-localBoost)*(1-Math.exp(-17*dt)))):0;
 if(mode==='race'&&!p.grounded&&!reduced){const now=S.time;if(now>=trailTick){ribbon.push({x:p.x,height:p.height,lane:p.lanePos,t:now});trailTick=now+1/36}}
 const now=S.time;while(ribbon.length&&(now-ribbon[0].t>.68||ribbon.length>27))ribbon.shift();for(const fx of activeFx)fx.age+=dt;while(activeFx.length&&activeFx[0].age>activeFx[0].life)activeFx.shift()
 }
 // The only world projection. World-fixed paint, posts and obstacles share THIS origin
 // and the same distance-to-pixel conversion. No throttle, clock, y or lane in it.
 const horizon=()=>y0()-stride()*.56;
 let activeStage=1,priorStage=1,stageAt=-10,finalLightAt=-10;
 function backdrop(n){return (n>1&&images['course'+n])||(n===3&&images.course2)||images.course}
 function panoramaW(im=backdrop(activeStage)){return im?Math.max(w,im.naturalWidth/im.naturalHeight*(horizon()+1)):w}
 const skyOffset=(im=backdrop(activeStage))=>Math.max(0,panoramaW(im)-w)*(reduced?.35:cap(S.player.x/S.distance,0,1));
 function landscape(img,y,hh,offset){if(!img)return;const tw=panoramaW(img),ih=tw*img.naturalHeight/img.naturalWidth;c.save();c.beginPath();c.rect(0,y,w,hh);c.clip();c.drawImage(img,-offset,y+hh-ih,tw,ih);c.restore()}
 function ticksEvery(spacing,phase,draw){const sc=worldScale(),lo=S.player.x-playerX()/sc,hi=lo+w/sc;
 const first=Math.floor((lo-phase)/spacing)-1,last=Math.ceil((hi-phase)/spacing)+1;
 for(let i=first;i<=last;i++){const xm=i*spacing+phase;draw(mapX(xm),i,xm)}}
 function surface(im,top,bottom){if(!im)return;const tileMetres=122,tw=tileMetres*worldScale();c.save();c.beginPath();c.rect(0,top,w,bottom-top);c.clip();
 ticksEvery(tileMetres,0,x=>{if(x+tw>=-.5&&x<=w)c.drawImage(im,x,top,tw+.4,bottom-top)});c.restore()}
 // Fully world-anchored split timing gantries. All beams are in the distant verge or on the near curb,
 // never across the three riding lanes. They are scenery only, not simulator objects.
 function splitGate(rail,bottom,step){const cuts=S.stageBounds;if(!cuts||cuts.length<4)return;
  for(const n of [2,3]){const bx=mapX(cuts[n-1]),gap=cuts[n-1]-S.player.x;
   if(bx< -w*.22||bx>w+w*.12)continue;const final=n===3,metal=final?'#e8b272':'#90b8c5',ink='#1c222d',hot=final?'#ff85ac':'#9de5df';
   const y=rail-1,ht=step*(final?1.0:.82),arm=w*(final?.115:.094),bw=Math.max(5,step*.095),energy=cap((30-gap)/30,0,1);
   c.save();poly(c,[bx-bw,y,bx-bw,y-ht+6,bx-1,y-ht,bx+bw*.66,y-ht+3,bx+bw*.66,y],ink,metal,1.3);
   for(let j=0;j<3;j++){const yy=y-ht*.20-j*ht*.21;line(c,bx-bw+1,yy,bx+bw*.52,yy-4,'#686d76',1)}
   poly(c,[bx-bw,y-ht+4,bx-1,y-ht-4,bx+arm,y-ht-4,bx+arm+6,y-ht,bx+arm-2,y-ht+6,bx+5,y-ht+6,bx-bw,y-ht+14],ink,metal,1.4);
   line(c,bx+3,y-ht-2,bx+arm,y-ht-2,metal,1.7);
   for(let k=0;k<(final?4:3);k++){const xx=bx+4+k*arm*.18,lit=energy>(k+.3)/(final?4:3);poly(c,[xx,y-ht-.5,xx+arm*.11,y-ht-.5,xx+arm*.08,y-ht+3,xx-arm*.03,y-ht+3],lit?hot:'#6a6875')}
   if(final){line(c,bx-bw+1,y-ht*.61,bx+arm*.36,y-ht+6,metal,2);line(c,bx+bw*.41,y-ht*.71,bx+arm*.43,y-ht+6,ink,2)}
   // The two light pickups line up exactly with the physical split, including during acceleration.
   line(c,bx,rail,bx,rail+step*.12,energy>.93?'#ffefce':metal,3.0);line(c,bx,bottom+2,bx,bottom+8,hot,3.2);
   poly(c,[bx-bw,bottom+9,bx+bw*.7,bottom+9,bx+bw*.7+4,bottom+12,bx-bw-3,bottom+12],ink,metal,1);
   c.restore()
  }
 }
 function paintSectorSky(n,rail){const next=backdrop(n),t=S.time-stageAt;if(n===1||t<0||t>=(reduced?.18:.55)){landscape(next,0,rail+1,skyOffset(next));return}
  const before=backdrop(priorStage);landscape(before,0,rail+1,skyOffset(before));
  if(reduced){c.save();c.globalAlpha=cap(t/.18,0,1);landscape(next,0,rail+1,skyOffset(next));c.restore();return}
  const v=cap(t/.55,0,1),ease=v*v*(3-2*v),skew=Math.min(w*.19,rail*.47),thick=cap(w*(n===3?.062:.048),12,38);
  const hi=w+skew+thick*2,lo=-thick*2,xt=hi+(lo-hi)*ease,xb=xt-skew;
  c.save();c.beginPath();c.rect(0,0,w,rail+1);c.clip();c.save();c.beginPath();c.moveTo(xt,0);c.lineTo(w+4,0);c.lineTo(w+4,rail+1);c.lineTo(xb,rail+1);c.closePath();c.clip();
  landscape(next,0,rail+1,skyOffset(next));c.restore();
  // A few narrow racing blades, no flash or blackout. The street, riders, inputs and UI remain live.
  const blade=(offset,ww,col)=>poly(c,[xt+offset,0,xt+offset+ww,0,xb+offset+ww,rail+1,xb+offset,rail+1],col);
  blade(-thick*.61,thick*1.48,'#211f2a');blade(-thick*.57,2,n===3?'#ffbed3':'#b5f9f1');
  blade(-thick*.38,thick*.41,n===3?'#d34478':'#458e9f');blade(thick*.48,thick*.26,n===3?'#edbf72':'#c5a584');blade(thick*.92,1.6,'#ffe5b6');
  const tile=cap(w*.016,4.5,8);for(let j=0;j<Math.ceil((rail+1)/tile);j++){if(j%3===2)continue;const yy=j*tile,bb=xt-skew*yy/(rail+1),lean=skew*tile/(rail+1);
   poly(c,[bb,yy,bb+tile*.78,yy,bb-lean+tile*.78,yy+tile,bb-lean,yy+tile],j%3?'#5f5663':'#f0d6b7')}
  c.restore()
 }
 function stage(){const rail=horizon(),step=stride(),bottom=roadY(2)+step*.47,sc=worldScale(),n=activeStage;
 // One continuous, unflipped side-on skyline. No split band, motion filtering or optical zoom.
 c.fillStyle='#273546';c.fillRect(0,0,w,h);const scene=backdrop(n);paintSectorSky(n,rail);
 // Final perfect touchdown only: a single, soft stadium penlight wave tied to physical contact.
 const ft=S.time-finalLightAt;if(n===3&&!reduced&&ft>=0&&ft<1.22){const pan=skyOffset(scene);c.save();c.lineCap='round';
  for(let j=0;j<24;j++){const cx=(j+.35)*w/23.5-(pan%13)*.16,ph=cap((ft-j*.018)/.68,0,1);if(ph<=0||ph>=1)continue;
   const wave=Math.sin(Math.PI*ph),baseY=rail-6-(j%3)*3.8,clr=j%3===0?'#ffd79b':j%3===1?'#ff95bc':'#b6f5e3';
   c.globalAlpha=wave*.77;line(c,cx,baseY,cx+2.8,baseY-(3.8+wave*7.4),clr,2.3)}c.restore()}
 // The parapet is part of the world track; its metal posts form one spatial ruler.
 c.fillStyle='#18242b';c.fillRect(0,rail,w,step*.16);line(c,0,rail,w,rail,'#9badad',1.3);
 ticksEvery(18,4,x=>{if(x< -12||x>w+2)return;const y=rail+1;poly(c,[x,y,x+7,y,x+7,y+step*.103,x+3,y+step*.14,x,y+step*.13],'#5a7074');line(c,x+1,y+1,x+6,y+1,'#c6dcce',1.5)});
 // One quiet riding surface across all three lanes. The illustration contains no lane lines.
 c.fillStyle='#27343d';c.fillRect(0,rail+step*.13,w,bottom-rail);surface(images.track,rail+step*.13,bottom);
 const sheen=gradient(rail,bottom,'#6a839016','#111b2324');c.fillStyle=sheen;c.fillRect(0,rail+step*.13,w,bottom-rail-step*.13);
 const upper=rail+step*.145;line(c,0,upper,w,upper,n===1?'#dcab9e':n===2?'#a7e6e9':'#fbd696',n===1?1.7:2.2);
 // Painted, metre-anchored infrastructure. Uniform motion, no pulsing strips or independent foreground.
 if(n>1){const aqua=n===2;c.fillStyle=gradient(upper,bottom,aqua?'#36769b20':'#a7415b20',aqua?'#1a455311':'#72562814');c.fillRect(0,upper,w,bottom-upper);
  line(c,0,upper+3,w,upper+3,aqua?'#4c8c9a':'#b87377',1);
  ticksEvery(aqua?30:24,aqua?8:3,x=>{const ww=sc*(aqua?5.4:3.8),y=upper+2;if(x+ww<0||x>w)return;
   line(c,x,y,x+ww,y,aqua?'#a0dcf1':'#ffe29a',2.2);if(!aqua)line(c,x+ww*.24,y+2,x+ww*.85,y+2,'#ec85a1',1)})}
 for(let i=0;i<2;i++){const by=roadY(i)+step*.49;
 ticksEvery(12.4,0,xx=>{const len=3.5*sc;if(xx+len>=0&&xx<w)line(c,xx,by,xx+len,by,n===2?'#b4dde2be':n===3?'#f8d4b9c4':'#c2c7baae',1.7)})}
 // Meter boards sit beyond the racing line, never read as a fourth lane or an obstacle.
 ticksEvery(100,0,(xx,i,metres)=>{if(metres<100||metres>S.distance||xx< -25||xx>w+25)return;
 const tall=step*.235,x=xx,y=rail+1;
 line(c,x,y,x,y-tall,'#26333b',3);
 poly(c,[x-10,y-tall-9,x+18,y-tall-9,x+21,y-tall-6,x+19,y-tall+5,x-10,y-tall+5],'#20323a','#b8bcb1',1);
 line(c,x-8,y-tall-8,x+5,y-tall-8,'#f4aaa4',2);
 inkText(String(Math.round(metres)),x+4,y-tall-1,11,'#f4e9d2',700)});
 // Paired curb inlays are another identifiable object, not a second speed layer.
 line(c,0,bottom,w,bottom,'#e3a4a1',2.1);c.fillStyle='#27343a';c.fillRect(0,bottom+2,w,h-bottom-2);
 ticksEvery(28,7,xx=>{const len=4.2*sc;if(xx+len<0||xx>w)return;line(c,xx,bottom+3,xx+len,bottom+3,'#edd9c3',2.4)});
 // Short reflective edge inlays and occasional cones occupy physical metre positions; no extra parallax.
 ticksEvery(14,6,xx=>{if(xx< -8||xx>w)return;poly(c,[xx,bottom+4,xx+7,bottom+4,xx+5,bottom+7,xx-2,bottom+7],'#e5bf88')});
 if(n>1){const teal=n===2;line(c,0,bottom+8,w,bottom+8,teal?'#578596':'#a87579',1.4);
  ticksEvery(teal?26:21,9,x=>{const y=bottom+9,ww=sc*(teal?3.6:4.8);if(x+ww<0||x>w)return;
   poly(c,[x,y,x+ww,y,x+ww-3,y+3,x-3,y+3],teal?'#83bcca':'#e5b773');
   if(!teal)line(c,x+1,y+4.5,x+ww*.6,y+4.5,'#ed87a3',1.2)})}
 splitGate(rail,bottom,step);
 const finish=mapX(S.distance);if(finish>=-28&&finish<=w+28){
  const sq=Math.max(6,Math.round((bottom-upper)/12)),cols=2,stripW=sq*cols;
  for(let r=0;r*sq<bottom-upper;r++){const yy=upper+r*sq,hh=Math.min(sq,bottom-yy);for(let k=0;k<cols;k++){c.fillStyle=(r+k)%2?'#181524':'#fff4d6';c.fillRect(finish+k*sq,yy,sq,hh)}}
  line(c,finish-2,upper,finish-2,bottom,'#ffe37a',2.6);line(c,finish+stripW+1,upper,finish+stripW+1,bottom,'#ff5fa2',2.2);
  // Goal arch pillars on far verge and near curb (transform-free, keeping 3 riding lanes unobstructed)
  const ph=step*1.28,pw=Math.max(7,step*.12);
  poly(c,[finish-pw*.4,rail+1,finish-pw*.4,rail-ph,finish+pw*.8,rail-ph,finish+pw*.8,rail+1],'#1a1728','#ffd97a',1.6);
  poly(c,[finish-pw*.1,rail-ph+4,finish+pw*.5,rail-ph+4,finish+pw*.5,rail-6,finish-pw*.1,rail-6],'#ff599e');
  poly(c,[finish-pw*.6,rail-ph-6,finish+pw*1.8,rail-ph-12,finish+pw*1.5,rail-ph+4,finish-pw*.6,rail-ph+2],'#ffd86e','#1a1728',1.4);
  poly(c,[finish-pw*.3,bottom+2,finish+pw*.9,bottom+2,finish+pw*1.2,bottom+14,finish-pw*.6,bottom+14],'#1a1728','#ffd97a',1.4);
  line(c,finish+pw*.3,bottom+3,finish+pw*.3,bottom+12,'#ff66ab',2.6);
 }
 }
 function label(o,x,y,ww,hh){const txt=o.label;if(!txt||o.type!=='block')return;let fs=cap(w*.0382,13,20);const at=x+ww*.48,ty=y-hh*.50,maxw=Math.max(ww*.61,Array.from(txt).length*12.65),jp='"Noto Sans CJK JP","Hiragino Kaku Gothic ProN","Yu Gothic",system-ui,sans-serif';
 c.save();c.font='900 '+fs+'px '+jp;c.textBaseline='middle';c.textAlign='center';while(fs>13&&c.measureText(txt).width>maxw){fs=Math.max(13,fs-.5);c.font='900 '+fs+'px '+jp}c.lineJoin='round';c.strokeStyle='#1a1422';c.lineWidth=2.2;c.strokeText(txt,at,ty,maxw+1);c.fillStyle='#fff2cc';c.fillText(txt,at,ty,maxw);c.restore()
 }
 // Landings have their OWN world range, often visible after their takeoff leaves the screen.
 let localHills=[],poseClock=Object.create(null);
 function terrainHeight(wx,l){let ht=0;for(const o of localHills){if(wx<o.x||wx>o.landingX+o.landingW)continue;
 const blend=cap(1-Math.abs(l-o.lane)*1.30,0,1),u=wx-o.x;
 const value=blend*(u<o.w?o.h*u/o.w:o.landingH*(1-(wx-o.landingX)/o.landingW));ht=Math.max(ht,value)}return ht}
 const rimSteps=Array.from({length:19},(_,i)=>[-Math.cos(Math.PI*i/18),Math.sin(Math.PI*i/18)]);
 function contactPose(r,me,sz,sh){
 const wpm=worldScale(),hs=heightScale(),floor=roadY(r.lanePos),xx=mapX(r.x),half=sz*(me?232.5/680:152.5/464),
 rr=sz*(me?100/680:73.6/464),ax=(me?-.5+339.5/680:-.5+233/464)*sz,ay=(me?459/560-1:405/480-1)*sh;
 const tangent=(center,rad)=>{let cy=floor-rad;if(!localHills.length)return cy;for(const [ux,uy] of rimSteps){const road=floor-terrainHeight(r.x+(center-xx+rad*ux)/wpm,r.lanePos)*hs;cy=Math.min(cy,road-rad*uy)}return cy};
 const limits=(ang)=>{const dx=half*Math.cos(ang),dy=half*Math.sin(ang);return [tangent(xx-dx,rr)-dy,tangent(xx+dx,rr)+dy]};
 const nearHill=localHills.some(o=>Math.abs(r.lanePos-o.lane)<.77&&r.x+sz*.56/wpm>=o.x&&r.x-sz*.56/wpm<=o.landingX+o.landingW);
 let groundAngle=0;
 if(nearHill&&(r.grounded||r.airTime<.16)){let lo=-1.28,hi=1.28;for(let k=0;k<12;k++){const mid=(hi+lo)*.5,lr=limits(mid);if(lr[0]>lr[1])lo=mid;else hi=mid}groundAngle=(lo+hi)*.5}
 const proj=t=>Math.atan2(Math.sin(t)*hs,Math.cos(t)*wpm),id=me?'player':'rival';let st=poseClock[id];if(!st)st=poseClock[id]={lastAngle:0,lastY:floor-rr,air:false,entryA:0,entryY:0};
 let angle,y;if(r.grounded){angle=groundAngle+proj(Math.max(0,r.pitch-(r.surfaceSlope||0)));
 const lim=nearHill?limits(angle):[floor-rr-half*Math.sin(angle),floor-rr+half*Math.sin(angle)];
 y=Math.min(lim[0],lim[1]);st.air=false;
 }else{const target=proj(r.pitch),rawY=floor-altitude(r.height)-rr;
 if(!st.air){st.air=true;st.entryA=st.lastAngle-target;st.entryY=st.lastY-rawY}
 const blend=1-cap(r.airTime/.16,0,1);angle=target+st.entryA*blend*blend;y=rawY+st.entryY*blend*blend;
 if(nearHill){const lr=limits(angle);y=Math.min(y,lr[0],lr[1])}
 }st.lastAngle=angle;st.lastY=y;return {x:xx,y,angle,ax,ay}
 }
 // A crest is a single physical mountain with two independently projected halves.
 function crest(o){const y=roadY(o.lane),sc=worldScale(),a=mapX(o.x),b=mapX(o.landingX??(o.x+o.w)),d=b+(o.landingW||o.w)*sc,hh=o.h*heightScale(),cuts=S.stageBounds||[],sectorAt=o.x>=cuts[2]?3:o.x>=cuts[1]&&cuts.length>2?2:1,im=(sectorAt>1&&images['crest'+sectorAt])||images.ramp;if(!im||d<-1||a>w+1||b<=a||d<=b)return;
 const mid=im.naturalWidth*.5,ih=im.naturalHeight;
 c.save();c.beginPath();c.moveTo(a,y+.7);c.lineTo(b,y-hh);c.lineTo(d,y+.7);c.closePath();c.clip();
 c.fillStyle='#27343a';c.fillRect(a,y-hh,d-a,hh+1);
 c.drawImage(im,0,0,mid,ih,a,y-hh,b-a+.2,hh+1);c.drawImage(im,mid,0,im.naturalWidth-mid,ih,b,y-hh,d-b,hh+1);c.restore();
 // Short painted safety edge on both faces, exactly under the tires; no text or billboard.
 line(c,a,y,b,y-hh,'#fae8be',1.2);line(c,b,y-hh,d,y,'#f0c29c',1.2)
 }
 function mud(o){const x=mapX(o.x),ww=o.w*worldScale(),y=roadY(o.lane)+1,hh=cap(stride()*.24,10,20);if(x+ww<0||x>w)return;
  if(images.slipSign){
   const size=cap(stride()*.59,26,52);
   c.drawImage(images.slipSign,x+ww*.67-size*.5,y-size*.96,size,size*148/168);
  }
  if(images.mud){c.drawImage(images.mud,x,y-hh*.62,ww,hh*1.24);return}
  c.save();const edges=[[0,.52],[.06,.10],[.20,.17],[.29,0],[.49,.13],[.66,.06],[.84,.22],[.93,.09],[1,.41],[.96,.73],[.78,.84],[.57,1],[.39,.8],[.18,.93],[.04,.72]].flatMap(([u,v])=>[x+u*ww,y+(v-.55)*hh]);poly(c,edges,'#6d4d40','#382f32',1.3);
  line(c,x+ww*.12,y+1,x+ww*.39,y-1,'#bb9874',1.8);line(c,x+ww*.56,y-2,x+ww*.78,y-3.5,'#d2b796',1.4);
  for(const u of [.20,.48,.80])line(c,x+ww*u,y+2,x+ww*(u+.08),y+1,'#493c36',2);c.restore()}
 function item(o){if(o.type==='mud'){mud(o);return}if(o.type==='ramp'){crest(o);return}if(o.type!=='block'||boardSeen.has(o.id))return;const sc=worldScale(),origin=mapX(o.x),solid=o.w*sc,ramp=o.type==='ramp',hh=o.h*heightScale(),y=roadY(o.lane)+1,im=ramp?images.ramp:images.barrier;if(!im)return;
 const ww=ramp?solid*1.045:Math.max(solid+Math.min(32,w*.075),((Array.from(o.label||'').length)*12.65+2)/.61),x=origin-(ww-solid)*.5;if(x+ww<-8||x>w+3)return;
 c.save();c.fillStyle='#10121d85';c.beginPath();c.ellipse(x+ww*.52,y+2,ww*.56,Math.max(2,hh*.095),0,0,Math.PI*2);c.fill();c.restore();
 // The transparent image bounds hug the real ride surface; annotations never shift the collider.
 c.drawImage(im,x,y-hh,ww,hh);if(!ramp){line(c,origin,y+.4,origin+solid,y+.4,'#fff1c58c',1.5)}label(o,x,y,ww,hh)
 }
 function flake(...args){fireworkStar(c,...args)}
 function heart(...args){fireworkHeart(c,...args)}
 function effectsAt(lane){for(const e of activeFx){if(e.lane!==lane||e.age>=e.life)continue;
 const u=e.age/e.life,land=e.tag==='land',xx=mapX(e.x),yy=roadY(lane)+1-e.ground*heightScale(),sz=cap(w*(e.big?.225:.16),75,168),alpha=Math.sin(Math.min(1,u*7)*Math.PI*.5)*(1-u);
 if(xx< -sz*1.3||xx>w+sz*.6)continue;c.save();c.globalAlpha=alpha*(reduced?.46:.94);c.lineCap='round';
 const stageBoost=e.stage===3?1.26:e.stage===2?1.14:1;
 const reach=sz*(.14+Math.sin(u*Math.PI*.5)*(e.big?1.13:.88))*stageBoost;
 // Concentric shock rings ride across the surface rather than whitewashing the landing lane.
 for(let n=0;n<(reduced?1:land?3:2);n++){
 const rr=reach*(1-n*.19);c.strokeStyle=land&&(e.grade==='rough'||e.grade==='crash')?(n?'#977f71':'#dccab6'):e.grade==='perfect'?(n===0?'#fff4df':e.stage===2&&n===1?'#7efdf2':'#ff65a2'):e.stage===2&&n===1?'#7efdf2':n===0?'#fff1bc':n===1?'#ff77b3':'#8ffcf2';c.lineWidth=(land?3.8:2.8)*(1-u)+.8;
 c.beginPath();c.ellipse(xx,yy+1,rr,Math.max(2,rr*.19),-.025,Math.PI*1.04,Math.PI*2.92);c.stroke()}
 if(e.stage>=2&&e.grade!=='crash'&&e.grade!=='rough'){
 const goal=e.stage===3,perfect=e.grade==='perfect'||!land,final=land&&goal&&e.grade==='perfect'&&e.final,r2=reach*(final?1.38:goal?1.18:1.06);
 c.save();c.globalCompositeOperation='lighter';
 if(land){
  c.globalAlpha=alpha*(reduced?.35:.72);c.fillStyle=goal?'#ffe4a8':'#88f4ff';
  c.beginPath();c.ellipse(xx-r2*.22,yy+2,r2*(perfect?.98:.66),Math.max(1.4,r2*.068)*(1-u*.45),0,0,Math.PI*2);c.fill();
 }
 if(perfect&&!reduced){
  const sparks=final?14:goal?10:6;
  for(let j=0;j<sparks;j++){const a=Math.PI*(.12+.76*j/(sparks-1)),rr=sz*(.24+.64*u)*stageBoost,tx=xx+Math.cos(a)*rr,ty=yy-Math.sin(a)*rr*.72+u*u*sz*.12;
   c.globalAlpha=alpha*.95;
   if(goal&&j%3===0)heart(tx,ty,(final?5.2:4.1)*(1-u)+1.1,u+j*.25,j%2?'#ff70b4':'#ffd87a');
   else flake(tx,ty,(final?5.2:4.0)*(1-u)+.8,j*.65+u*3,goal?(j%2?'#ff98c8':'#fff2b2'):(j%2?'#84fff8':'#ffffff'))}
  c.globalAlpha=alpha*.85;c.strokeStyle=goal?'#ffc3d4':'#84fff6';c.lineWidth=(goal?2.4:2.0)*(1-u)+.6;
  c.beginPath();c.ellipse(xx-reach*.10,yy+2,r2*1.18,Math.max(2,r2*.18),0,Math.PI*.84,Math.PI*1.96);c.stroke();
 }
 c.restore();
 }
 if(land&&e.grade==='perfect'){const flash=sz*(.20+.65*u)*stageBoost;for(let n=0;n<3;n++){const yy1=yy-3-n*3;line(c,xx-2,yy1,xx-flash*(1-n*.18),yy1-2-n,e.stage===2&&n===1?'#84fff6':'#ff77b3',2.8-n*.45)}}
 if(!reduced){const count=land&&e.grade==='rough'?3:e.big?(e.stage===3?15:12):7;for(let i=0;i<count;i++){
 const a=Math.PI*(.10+.8*i/(count-1)),d=sz*(.18+(i%5)*.12)*(Math.min(1,u*2.2))*stageBoost;
 const px=xx+Math.cos(a)*d*1.30-6*u,py=yy-Math.sin(a)*d+u*u*sz*.21;
 if(i%5===0)heart(px,py,4.9*(1-u)+.8,u*(i%2?2:-2),i%2?'#ff86c0':'#ffd07a');
 else if(i%3===0)flake(px,py,4.4*(1-u)+1,i+u,'#fff5d6');else{const ll=5+(i%3)*3;line(c,px,py,px+Math.cos(a)*ll,py-Math.sin(a)*ll,e.stage===2&&i%2?'#84fff6':i%2?'#ff70a1':'#fbe6a9',1.6+(i%2))}}
 }
 c.restore()}}
 function trailPath(samples,back,down){let started=false;c.beginPath();for(const s of samples){const xx=mapX(s.x)-back,yy=roadY(s.lane)-altitude(s.height)+down;if(!started){c.moveTo(xx,yy);started=true}else{c.lineTo(xx,yy)}}}
 function jetTrail(r,lane){if(Math.round(r.lanePos)!==lane)return;const wR=riderWidth(r,true);
 if(!reduced&&ribbon.length>1){const last=ribbon.at(-1),age=S.time-last.t;const endAlpha=cap(1-age/.55,0,1);
 if(endAlpha>.01){c.save();c.lineJoin='round';c.lineCap='round';c.globalAlpha=endAlpha*.52;trailPath(ribbon,wR*.35,-wR*.16);c.strokeStyle='#ff508b';c.lineWidth=superAir?17:13;c.stroke();c.globalAlpha=endAlpha*.86;trailPath(ribbon,wR*.35,-wR*.18);c.strokeStyle='#ffdaaa';c.lineWidth=superAir?6:4;c.stroke();c.globalAlpha=endAlpha*.84;trailPath(ribbon,wR*.30,-wR*.115);c.strokeStyle='#86f7e2';c.lineWidth=2.6;c.stroke();
 for(let i=1;i<ribbon.length;i+=4){const s=ribbon[i],tw=.55+.45*Math.sin(S.time*18+i*1.7),sz=((i%3)+3.2)*tw;const sx=mapX(s.x)-wR*.34,sy=roadY(s.lane)-altitude(s.height)-wR*.20+Math.sin(i*1.9)*wR*.09;c.globalAlpha=endAlpha*tw;if(i%8===1)heart(sx,sy,sz*.95,Math.sin(s.t*4)*.4,i%2?'#ff78b4':'#ffd97d');else flake(sx,sy,sz*1.15,s.t*3+i,i%3===0?'#8efcf4':i%2?'#ffacd0':'#fff4c2')}c.restore()}}
 if(!r.grounded&&!reduced&&superAir&&(r.vy||0)<1&&(r.vy||0)>-5){const cx=mapX(r.x),cy=roadY(r.lanePos)-r.height*heightScale()-wR*.37,fade=Math.sin(Math.PI*cap((2-r.vy)/7,0,1));c.save();c.globalAlpha=fade*.9;for(let i=0;i<7;i++){const a=-Math.PI*(.1+i*.135),rr=wR*(.49+(i%2)*.10);if(i===1||i===5)heart(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr,4.4,i*.27,'#ff8cb2');else flake(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr,4+(i%2)*2,i*.13,'#fff2b8')}c.restore()}
 }
 function tireSheen(cx,cy,rad,spin,me,reduced){
 if(reduced)return;c.save();c.lineWidth=1.4;c.lineCap='round';
 // One muted spoke and one bright rim segment: no sparkling opposing flicker on the spokes.
 c.strokeStyle=me?'#ffe4ca':'#c3f0da';c.globalAlpha=.66;
 c.beginPath();c.arc(cx,cy,rad,spin,spin+.78);c.stroke();
 c.globalAlpha=.32;line(c,cx+Math.cos(spin+.2)*rad*.40,cy+Math.sin(spin+.2)*rad*.40,cx+Math.cos(spin+.2)*rad*.78,cy+Math.sin(spin+.2)*rad*.78,me?'#f9b8ca':'#bde7d6',1.3);c.restore()}
 function wreck(r,me,x,cy,sz){const body=me?images.fallenMilk:images.fallenRival,bike=me?images.fallenBike:images.fallenRivalBike;if(!body||!bike)return;
 const u=cap(Number.isFinite(r.crashProgress)?r.crashProgress:1-r.crashLeft/(r.crashDuration||2.4),0,1),burst=Math.min(1,u/.19),back=1-cap((u-.59)/.39,0,1);
 const gap=(1-Math.pow(1-burst,2))*back,arm=sz*(.38+.10*Math.sin(u*4)),bx=x+arm*.52*gap,rx=x-arm*gap;
 const hop=reduced?0:sz*(r.crashReason==='ram'?.56:.165)*Math.abs(Math.sin(Math.PI*Math.min(1,u/.65)*2))*(1-u);
 function piece(im,xx,y,ww,rad){const hh=ww*im.naturalHeight/im.naturalWidth,halfx=(Math.abs(Math.cos(rad))*ww+Math.abs(Math.sin(rad))*hh)*.5,halfy=(Math.abs(Math.cos(rad))*hh+Math.abs(Math.sin(rad))*ww)*.5;c.save();c.translate(cap(xx,halfx+2,w-halfx-2),cap(y,halfy+2,h-halfy-2));c.rotate(rad);c.drawImage(im,-ww*.5,-hh*.5,ww,hh);c.restore()}
 const bw=sz*.88,bh=bw*bike.naturalHeight/bike.naturalWidth,rw=sz*.52,rh=rw*body.naturalHeight/body.naturalWidth;
 const settle=Math.sin(Math.PI*cap((u-.60)/.40,0,1));piece(bike,bx,cy-bh*.45-hop*.22,bw,(reduced?-.09:-.35*Math.sin(Math.PI*u*2))*back);
 const spin=reduced?-.19:-Math.PI*(r.crashReason==='ram'?4:2.15)*Math.min(1,u/.59)*back;
 piece(body,rx,cy-rh*.52-hop-settle*sz*.28-(1-back)*sz*.21,rw,spin);
 if(!reduced){for(let i=0;i<4;i++){const ph=(u*2+i*.21)%1,xx=rx-sz*(.12+.27*ph),yy=cy-4-sz*.09*Math.sin(ph*Math.PI);c.save();c.globalAlpha=(1-ph)*back*.68;c.fillStyle=i%2?'#eed7b2':'#b99587';c.beginPath();c.ellipse(xx,yy,3+4*ph,2+2*ph,0,0,Math.PI*2);c.fill();c.restore()}}}
 // Contact point only: an amber compression star, two rolling rings, directional shards.
 function drawRamBurst(){if(!ramBurst)return;const a=(S.time-ramBurst.at)/.49;if(a>=1){ramBurst=null;return}
  const {x,y,sz}=ramBurst,u=cap(a,0,1),e=1-(1-u)**3,al=1-u;
  c.save();c.translate(x,y);c.lineCap='round';
  if(u<.28){c.globalAlpha=(1-u/.28)*(reduced?.56:.96);const r=sz*(.17+.21*e),pts=[];
   for(let j=0;j<16;j++){const k=j*Math.PI/8,rad=r*(j%2?.36:1.03);pts.push(Math.cos(k)*rad,Math.sin(k)*rad)}poly(c,pts,'#fff4c2');}
  c.globalAlpha=al*.93;c.strokeStyle='#ff6aad';c.lineWidth=sz*.034*al+1;c.beginPath();c.ellipse(0,0,sz*(.13+.49*e),sz*(.12+.32*e),-.32,0,Math.PI*2);c.stroke();
  if(!reduced){c.globalAlpha=al*.9;c.strokeStyle='#ffe299';c.lineWidth=1.5+al*2;c.beginPath();c.ellipse(-sz*.03,0,sz*(.20+.52*e),sz*(.14+.38*e),-.32,Math.PI*.73,Math.PI*1.77);c.stroke();
   for(let i=0;i<13;i++){const an=i*2.39996+.24,xx=Math.cos(an)*sz*(.15+.56*e),yy=Math.sin(an)*sz*(.11+.33*e)+sz*.09*u*u;
    c.globalAlpha=al*(i%3?.83:.98);line(c,xx-Math.cos(an)*sz*.11*al,yy-Math.sin(an)*sz*.07*al,xx,yy,i%3===0?'#fffbc7':i%3===1?'#ff75bf':'#83f6e9',1.7+2.1*al);
   }}c.restore()}
 function sprite(r,me){const x=mapX(r.x),floor=roadY(r.lanePos),lift=altitude(r.height),sz=riderWidth(r,me),sx=cap(1-lift/(stride()+135),.4,1);let cy=floor-lift;
 if(x+sz*.65<0||x-sz*.72>w)return;
 if(!me&&r.crashReason==='ram'&&r.crashLeft>0){
     const t=cap((r.crashDuration-r.crashLeft)/.95,0,1);
     if(t<1){
       c.save();c.globalAlpha=cap((1-t)*3,0,1);
       if(!reduced){const recoil=sz*.10*Math.sin(Math.PI*cap(t/.12,0,1));c.translate(recoil-(x+sz)*t*t,-sz*.25*Math.sin(Math.PI*Math.min(1,t/.56)));}
       wreck({...r,crashProgress:t*.59},false,x,cy,sz);c.restore()
     }
     return
 }
 const returning=!me&&r.crashReason==='ram'&&!r.crashLeft&&r.invuln>.44;
 if(returning){c.save();const t=cap((1.04-r.invuln)/.6,0,1);c.globalAlpha=t;if(!reduced)c.translate(-(x+sz)*(1-t)**2,0)}
 c.save();c.globalAlpha*=.33*sx;c.fillStyle='#101820';c.beginPath();c.ellipse(x,floor+1-terrainHeight(r.x,r.lanePos)*heightScale(),sz*.432*sx,sz*.060*sx,0,0,Math.PI*2);c.fill();c.restore();
 if(r.crashLeft>0){wreck(r,me,x,cy,sz);return}
 const art=me?images.rider:images.rival;if(!art){if(returning)c.restore();return}
 const sh=sz*art.naturalHeight/art.naturalWidth,phase=r.x*.49;
 const bounce=!reduced&&r.grounded&&mode==='race'?Math.sin(phase)*.75:0;
 const drive=cap((r.speed-17)/23,0,1),comp=!reduced&&me?landPulse:0;
 const crashed=false,pose=contactPose(r,me,sz,sh),surfaceAngle=pose.angle;
 const invActive=me&&mode==='race'&&!r.crashLeft&&(r.invuln>0||r.landInvuln>0||(!r.grounded&&r.airBoost));
 if(invActive){
  // Glowing sparkle aura behind Milk during air-boost flight, post-landing carry-over, or recovery invulnerability.
  const isRecovery=r.invuln>0,isLand=!isRecovery&&r.grounded&&r.landInvuln>0;
  const invFade=isRecovery?cap(r.invuln/.28,0,1):isLand?cap(r.landInvuln/.35,0,1):1,auraStr=isRecovery||isLand||r.airBroken?1:.76;
  const cx=x,ay=cy-sh*.48,t=S.time,pulse=reduced?.85:.82+.18*Math.sin(t*14);
  c.save();c.globalCompositeOperation='lighter';
  c.globalAlpha=.20*invFade*auraStr*pulse;c.fillStyle=isRecovery?'#8efcf2':'#ff7db8';
  c.beginPath();c.ellipse(cx,ay,sz*.62,sh*.58,0,0,Math.PI*2);c.fill();
  c.globalAlpha=.18*invFade*auraStr;c.fillStyle=isRecovery?'#fff4b8':'#ffe5a3';
  c.beginPath();c.ellipse(cx,ay,sz*.46,sh*.44,0,0,Math.PI*2);c.fill();
  if(!reduced){
   for(let k=0;k<2;k++){
    const a0=t*(k?5.6:-4.4)+k*Math.PI;
    c.globalAlpha=(.58-k*.16)*invFade*auraStr;
    c.strokeStyle=k?(isRecovery?'#ff86c0':'#8efcf2'):(isRecovery?'#9afcf5':'#ffe89a');
    c.lineWidth=2.6-k*.6;c.lineCap='round';
    c.beginPath();c.ellipse(cx,ay,sz*(.58+k*.07),sh*(.53+k*.06),k?.18:-.18,a0,a0+2.1);c.stroke();
   }
  }
  c.restore();
 }
 if(me&&r.danger&&!r.crashLeft){c.save();const dx=x,dy=cy-sh*.50;const pulse=reduced?.8:.83+.10*Math.sin(S.time*4);
 c.strokeStyle='rgba(255,78,97,'+pulse+')';c.lineWidth=3.5;c.beginPath();c.ellipse(dx,dy,sz*.53,sh*.54,0,-1.08,3.70);c.stroke();
 c.strokeStyle='#ffb58f';c.lineWidth=1.4;c.beginPath();c.ellipse(dx,dy,sz*.56,sh*.58,0,1.68,3.25);c.stroke();
 c.restore()}
 // Brief trailing afterimages when Milk snaps a mid-air break.
 if(me&&breakFx>.35&&!reduced){
  const u=1-breakFx;
  for(let g=2;g>=1;g--){
   c.save();c.globalAlpha=cap((breakFx-.35)/.65,0,1)*(g===1?.32:.17);
   c.translate(pose.x-g*sz*(.11+.12*u),pose.y+g*sz*.025);c.rotate(-pose.angle-g*.09);c.translate(-pose.ax,-pose.ay);
   c.drawImage(art,-sz*.5,-sh,sz,sh);c.restore();
  }
 }
 c.save();if(!me&&r.slipLeft>0&&!reduced){const slip=cap(r.slipLeft/(r.slipDuration||.52),0,1);c.translate(0,Math.sin(slip*Math.PI*2)*sz*.023);c.translate(x,pose.y);c.transform(1,0,.12*Math.sin(slip*Math.PI),1,0,0);c.translate(-x,-pose.y)}
 if(me&&r.slipLeft>0&&r.grounded&&!reduced){
   const t=1-cap(r.slipLeft/.52,0,1),strength=Math.sin(Math.PI*t);
   const sway=Math.sin(4*Math.PI*t)*strength;
   const rear=x-sz*.34;
   c.save();c.lineCap='round';
   for(let j=0;j<2;j++){
     const y=cy-3-j*sz*.043;
     c.beginPath();c.moveTo(rear,y);
     c.bezierCurveTo(rear-sz*.24,y+sz*.16*sway,rear-sz*.52,y-sz*.17*sway,rear-sz*.83,y);
     c.globalAlpha=.76*strength;c.strokeStyle=j?'#ffeacf':'#402031';c.lineWidth=j?2:5;c.stroke()
   }
   for(let j=0;j<14;j++){
     const u=(t*2+j*.618)%1;
     c.globalAlpha=(1-u)*strength;
     c.fillStyle=['#ffdfb4','#9b543d','#fff1db'][j%3];
     c.beginPath();c.ellipse(rear-u*sz*.66,cy-4-Math.sin(u*Math.PI)*sz*(.1+j%5*.053),sz*(.06-.035*u),sz*.023,-.5+u,0,Math.PI*2);c.fill()
   }
   c.restore();
   c.translate(x,pose.y+sway*sz*.045);
   c.rotate(.105*sway);c.transform(1,0,.18*sway,1,0,0);
   c.translate(-x,-pose.y)
 }
 c.translate(pose.x,pose.y);c.rotate(-pose.angle);c.translate(-pose.ax,-pose.ay);
 // Local throttle feedback only: the tires stay on the same world line; the rider leans into the pull.
 if(me&&r.grounded&&!crashed&&mode==='race'&&r.speed>1){
  const ox=-sz*.30,oy=-sh*.235,rr=sz*(.075+.047*Math.min(r.speed/31,1));poly(c,[ox,oy-2,ox-rr,oy+1,ox-rr*.40,oy+2,ox,oy+1.7],'#ffbf90')}
 if(me&&r.inMud&&!reduced&&!crashed){for(let z=0;z<4;z++){const t=(r.x*.14+z*.26)%1,xx=-sz*(.36+t*.26),yy=-sz*.05-Math.sin(t*Math.PI)*sz*(.06+.04*(z%2));c.fillStyle=z%2?'#b48965':'#745745';c.fillRect(xx,yy,2.6,1.8)}}
 if(me&&localBoost>0&&!crashed){const power=localBoost,extra=activeStage>=2?cap((r.speed-80.4)/9.6,0,1):0,tail=sz*(.63+.60*drive+.23*extra)*power,hh=sz*(.18+.24*power+.045*extra),ox=-sz*.26,oy=-sh*.22;
  c.save();c.globalAlpha=(reduced?.78:.98)*power;const flameBeat=reduced?1:1+.045*Math.sin(r.x*.18);c.translate(ox,oy);c.scale(flameBeat,1);c.translate(-ox,-oy);
  if(images.boost)c.drawImage(images.boost,ox-tail,oy-hh*.52,tail,hh);
  poly(c,[ox-2,oy-2,ox-tail*.84,oy+1.1,ox-tail*.39,oy+2.9,ox,oy+2.7],'#ffeada');
  if(!reduced&&extra>.015){c.save();c.globalAlpha=extra*.82;const glow=activeStage===3?'#fff0b4':'#c6fff7';
   poly(c,[ox-3,oy+hh*.12,ox-tail*.30,oy+hh*.04,ox-tail*.59,oy+hh*.14,ox-tail*.77,oy+hh*.035,ox-tail*.36,oy+hh*.01,ox,oy-hh*.035],glow);
   line(c,ox-tail*.7,oy-hh*.24,ox-tail*.12,oy-hh*.16,glow,1.7);c.restore()}
  if(!reduced){for(let i=0;i<3;i++){const long=tail*(.54+i*.105),yy=oy+sz*(.076+i*.044);line(c,ox-long,yy,ox-4-i*3,yy,'#ff8caf',1.7-i*.28)}}
  c.restore()
 }
 // Crisp squash-and-stretch pop on mid-air break or comment smash.
 if(me&&breakFx>.52&&!reduced){
  const bt=(1-breakFx)/.48;
  const pop=Math.exp(-bt*5.5)*Math.sin(bt*Math.PI*2.2);
  c.translate(0,-sh*.42);c.scale(1+.14*pop,1-.11*pop);c.translate(0,sh*.42);
 }else if(me&&smashKick>0&&!reduced){
  const sk=Math.sin(smashKick*Math.PI);
  c.translate(sz*.04*sk,-sh*.38);c.scale(1+.12*sk,1-.08*sk);c.translate(0,sh*.38);
 }
 // Compress vertically at the tire contact line. No horizontal displacement or speed loss.
 if(me&&damageLeft>0&&!reduced){
 const t=.92-damageLeft;
 const squash=t<.09?Math.sin(t/.09*Math.PI/2):Math.exp(-(t-.09)*11)*Math.cos((t-.09)*22);
 c.translate(0,-sh*.17);c.scale(1,1-.15*squash);c.translate(0,sh*.17)
 }
 if(me&&r.invuln>0&&!reduced){c.globalAlpha=.86+.14*Math.sin(S.time*26)}
 c.drawImage(art,-sz*.5,-sh,sz,sh);
 if(me&&smashKick>.35&&!reduced){
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=(smashKick-.35)/.65*.95;
  flake(sz*.44,-sh*.44,sz*.28*smashKick,S.time*9,activeStage===3?'#fff0a8':'#88fff8');
  c.restore();
 }
 if(me&&damageLeft>0)embarrassed(sz,sh);
 if(crashed&&me){for(let n=0;n<(reduced?1:3);n++){const ph=r.x*.16+n*2.1;flake(Math.cos(ph)*sz*.47,-sh*.56+Math.sin(ph)*sh*.32,3+n*.8,ph,'#fff0af')}}
 const wheel=me?milkWheels:rivalWheels;
 if(mode==='race')for(const v of wheel){
 const rad=v[2]*sz,spin=r.x*worldScale()/rad;tireSheen((v[0]-.5)*sz,-v[1]*sh,rad,spin,me,reduced);
  if(me&&activeStage===3&&r.airBoost&&r.speed>83&&!reduced&&v===wheel[0]){c.save();c.globalAlpha=.63*cap((r.speed-83)/7,0,1);c.lineWidth=2.25;c.strokeStyle='#ffdb96';c.beginPath();c.arc((v[0]-.5)*sz,-v[1]*sh,rad*1.07,spin+.93,spin+2.08);c.stroke();c.restore()}}
 if(me&&hitPulse>.34){c.save();c.globalAlpha=(hitPulse-.33)*.85;flake(sz*.35,-sh*.36,5,0,'#ffb994');c.restore()}c.restore();
 // Foreground orbiting sparkles and hearts for invincible states (post-recovery, post-landing carry-over, and air-boost flight).
 if(invActive&&!reduced){
  const isRecovery=r.invuln>0,isLand=!isRecovery&&r.grounded&&r.landInvuln>0;
  const invFade=isRecovery?cap(r.invuln/.28,0,1):isLand?cap(r.landInvuln/.35,0,1):1,t=S.time,cx=x,ay=cy-sh*.48;
  const count=isRecovery||isLand||r.airBroken?10:7;
  c.save();c.globalCompositeOperation='lighter';
  for(let i=0;i<count;i++){
   const ang=t*(isRecovery?4.2:isLand?4.0:3.6)+i*(Math.PI*2/count),tw=.32+.68*Math.abs(Math.sin(t*13+i*1.9));
   const rx=sz*(.50+.13*Math.sin(t*5+i)),ry=sh*(.46+.11*Math.cos(t*4+i));
   const sx=cx+Math.cos(ang)*rx,sy=ay+Math.sin(ang)*ry,size=(3.2+(i%3)*2.1)*(.7+.55*tw);
   c.globalAlpha=tw*invFade*(isRecovery||isLand||r.airBroken?.95:.78);
   const col=i%4===0?'#ffffff':i%4===1?'#fff1a8':i%4===2?'#ff7db8':'#88fff4';
   if(i%3===0&&(isRecovery||isLand||r.airBroken))heart(sx,sy,size*.78,Math.sin(t*5+i)*.45,i%2?'#ff7db8':'#ffd87a');
   else flake(sx,sy,size,t*2.4+i,col);
  }
  if(isRecovery||isLand){
   // Crisp shimmering shield contour + soft sweeping highlight while grounded invincibility is active.
   c.globalAlpha=(isRecovery?.48:.40)*invFade;c.strokeStyle=isRecovery?'#b4fff8':'#ffd6ea';c.lineWidth=2.2;
   c.beginPath();c.ellipse(cx,ay,sz*.56,sh*.53,0,0,Math.PI*2);c.stroke();
   const sw=((t*2.4)%1)*2-1;
   c.globalAlpha=.24*invFade*(1-Math.abs(sw));
   c.save();c.beginPath();c.ellipse(cx,ay,sz*.55,sh*.52,0,0,Math.PI*2);c.clip();
   const sx0=cx+sw*sz*.52;
   poly(c,[sx0-sz*.16,ay-sh*.55,sx0+sz*.02,ay-sh*.55,sx0-sz*.14,ay+sh*.55,sx0-sz*.32,ay+sh*.55],'#ffffff');
   c.restore();
  }
  c.restore();
 }
 if(returning)c.restore()
 } function particles(dt){for(const p of dust){p.x+=p.u*dt;p.y+=p.v*dt;p.v+=80*dt;p.l-=dt;if(p.l<=0)continue;c.save();c.globalAlpha=cap(p.l/p.life,0,1);line(c,p.x,p.y,p.x+3+p.l*5,p.y-1,p.color,1.8);c.restore()}dust=dust.filter(p=>p.l>0)}
 // Draw in rider183 art coordinates so the expression follows the bike's pitch.
 function embarrassed(sz,sh){
 c.save();c.translate(-sz*.5,-sh);c.scale(sz/680,sh/560);
 c.globalAlpha=Math.min(1,damageLeft/.13);
 poly(c,[375,161,405,166,433,182,437,200,443,213,433,239,417,244,390,226,382,217,391,216,379,200],'#ffe1d9');
 c.lineJoin=c.lineCap='round';
 c.fillStyle='#ff7890';c.beginPath();c.ellipse(400,211,21,12,.22,0,Math.PI*2);c.fill();
 for(let i=0;i<3;i++)line(c,394+9*i,204,388+9*i,215,'#ce274b',3.5);
 // Scrunched eye and a tight, wavering mouth replace the racing grin.
 poly(c,[375,165,426,192,386,200,407,190],'#240d22');
 line(c,411,228,418,224,'#53132d',5);
 line(c,418,224,425,231,'#53132d',5);
 line(c,425,231,433,227,'#53132d',5);
 const dy=reduced?0:Math.min(1,(.92-damageLeft)*4)*26;
 c.translate(0,dy);
 c.beginPath();c.moveTo(317,110);c.bezierCurveTo(309,131,277,156,303,171);
 c.bezierCurveTo(334,187,344,150,317,110);c.fillStyle='#76deff';c.fill();
 c.strokeStyle='#321530';c.lineWidth=6;c.stroke();
 line(c,307,145,303,154,'#fff',7);
 c.restore()
 }
 function debris(dt){const im=images.barrier;if(!im)return;
 for(const fx of shatters){fx.age+=dt;const u=cap(fx.age/(fx.boost?.53:.32),0,1);if(u>=1)continue;const o=fx.o,solid=o.w*worldScale(),hh=o.h*heightScale(),ww=Math.max(solid+Math.min(32,w*.075),((Array.from(o.label||'').length)*12.65+2)/.61);
 const left=fx.x-(ww-solid)*.5,top=fx.y-hh,ox=left+ww*.5,oy=top+hh*.52,alpha=Math.min(1,(1-u)*3);
 // Every shard contains the corresponding piece of the actual sign and lettering, not confetti substituted for it.
 c.save();c.globalAlpha=alpha;for(let j=0;j<6;j++){const col=j%3,row=(j/3)|0,phase=j*2.15+.3;
 const x0=ww*col/3,x1=ww*(col+1)/3,y0=hh*row*.5,y1=hh*(row+1)*.5,midX=(x0+x1)*.5,midY=(y0+y1)*.5;
 const lean=(v)=>v>0&&v<ww?(row?1:-1)*ww*.045:0;
 const dx=!fx.boost?(col-1)*10*u:reduced?(col-1)*u*7:(col-1)*(56+16*Math.cos(phase))*u-24*u,dy=reduced?0:!fx.boost?36*u*u:(row-.7)*51*u-43*Math.sin(u*Math.PI)+25*u*u;
 c.save();c.translate(left+midX+dx,top+midY+dy);c.rotate((reduced?.10:fx.boost?1.6:.32)*Math.sin(phase)*u);c.scale(1-.18*u,1-.18*u);c.translate(-midX,-midY);
 c.beginPath();c.moveTo(x0+lean(x0),y0);c.lineTo(x1+lean(x1),y0);c.lineTo(x1-lean(x1),y1+.5);c.lineTo(x0-lean(x0),y1+.5);c.closePath();c.clip();c.drawImage(im,0,0,ww,hh);label(o,0,hh,ww,hh);c.restore()}
 if(fx.boost&&!reduced){
 const scale=1+Math.min(.45,((fx.chain||1)-1)*.18),r=(14+u*76)*scale;
 c.save();c.globalCompositeOperation='lighter';
 c.lineWidth=5.5*(1-u)+1.1;c.strokeStyle=fx.stage===3?'#ff78b8':'#91ffff';c.beginPath();c.ellipse(ox,oy,r,r*.76,0,0,Math.PI*2);c.stroke();
 c.lineWidth=3.5*(1-u)+.8;c.strokeStyle=fx.stage===3?'#ffe488':'#ff88c0';c.beginPath();c.ellipse(ox,oy,r*.72,r*.55,0,0,Math.PI*2);c.stroke();
 if(u<.3){c.globalAlpha*=(1-u/.3);flake(ox,oy,r*.88,u*4,'#ffffff')}
 for(let n=0;n<16;n++){
 const a=n*Math.PI/8,dx=Math.cos(a),dy=Math.sin(a)*.76,len=(n%2?26:16)*(1-u)*scale;
 const tint=n%3===0?'#ff78b8':n%2?'#fff596':'#79ffff';
 line(c,ox+dx*r,oy+dy*r,ox+dx*(r+len),oy+dy*(r+len),tint,3.2*(1-u)+.9);
 if(n%4===0)heart(ox+dx*(r+len+6),oy+dy*(r+len+6),7*(1-u)+1,a+u,n%8?'#ff78b8':'#ffd87a');
 else if(n%2)flake(ox+dx*(r+len+7),oy+dy*(r+len+7),9*(1-u),a+u,tint)
 }
 c.restore()}
 c.restore()}
 while(shatters.length&&shatters[0].age>=.53)shatters.shift()}
 function pickupArt(){
 if(!pickup)return;
 const age=S.time-pickup.time;
 if(age>=.8||mode!=='race'){pickup=null;return}
 const t=cap(age/.58,0,1),u=t*t*(3-2*t),p=S.player;
 const tx=playerX(),ty=roadY(p.lanePos)-altitude(p.height)-riderWidth(p,true)*.55;
 const x=reduced?tx:mix(pickup.x,tx,u),y=reduced?ty:mix(pickup.y,ty,u)-Math.sin(Math.PI*t)*Math.min(96,h*.13);
 const size=cap(w*.042,13,22)*(reduced?1:1+.22*Math.sin(t*Math.PI));
 c.save();c.globalAlpha=cap((.8-age)/.22,0,1);
 heart(x,y,size+3,0,'#fff9e1');heart(x,y,size,0,'#ff287e');
 heart(x-size*.32,y-size*.37,size*.24,-.3,'#ffbedc');
 if(!reduced)for(let j=0;j<6;j++){
 const a=j*Math.PI/3+age*2,r=size*(1.45+Math.max(0,age-.58)*8);
 flake(x+Math.cos(a)*r,y+Math.sin(a)*r,4,age,'#fff3a6')}
 c.restore()
 }
 function damageFeedback(dt){
 if(damageLeft<=0)return;
 const p=S.player,age=.92-damageLeft,sz=riderWidth(p,true);
 damageLeft=Math.max(0,damageLeft-dt);
 if(p.crashLeft>0||mode!=='race'||p.danger&&!p.airBroken)return;
 const px=cap(w*.043,14,21),bw=px*6.2,bh=px*2.05;
 const x=Math.min(w-bw-8,playerX()+sz*.24);
 const y=cap(roadY(p.lanePos)-altitude(p.height)-sz*.72-bh,h*.21,h*.75-bh);
 c.save();c.globalAlpha=Math.min(1,damageLeft/.16);
 c.translate(x,y+bh);
 if(!reduced){const pop=1-.24*Math.exp(-age*18)*Math.cos(age*26);c.scale(pop,pop)}
 c.beginPath();c.roundRect(0,-bh,bw,bh,bh*.47);
 c.fillStyle='#fff6f9';c.strokeStyle='#63163f';c.lineWidth=px*.15;c.fill();c.stroke();
 poly(c,[px*.78,-px*.22,px*.4,px*.47,px*1.85,-px*.09],'#fff6f9');
 line(c,px*.78,-px*.12,px*.4,px*.47,'#63163f',px*.15);
 line(c,px*.4,px*.47,px*1.85,0,'#63163f',px*.15);
 inkText(reactions[reactionIndex],bw*.51,-bh*.50,px,'#b12060',900);
 c.restore()
 }
 function spawnConfetti(n){
 if(reduced)return;
 const cols=['#ff66ab','#ffe27a','#7efdf2','#ffffff','#ff9fd0','#ffd166'];
 for(let i=0;i<n;i++){
  const ph=S.time*13+i*2.17+confetti.length*.9;
  confetti.push({x:w*(.08+((ph*37)%1)*.92),y:-8-((i%5)*14),vx:-w*(.14+(i%4)*.06)+Math.sin(ph)*28,vy:h*(.16+(i%5)*.05),w:4+(i%3)*2.2,h:7+(i%4)*2,rot:ph,spin:(i%2?1:-1)*(4+(i%4)*1.6),life:2.2+(i%4)*.35,max:2.55,col:cols[(confetti.length+i)%cols.length]});
 }
 if(confetti.length>84)confetti.splice(0,confetti.length-84);
 }
 function spawnSmashSparks(ox,oy,chain,st){
 if(reduced)return;
 const sz=riderWidth(S.player,true),n=Math.min(26,12+chain*4);
 const cols=st===3?['#ffffff','#ffe680','#ff5fa2','#82fff6','#ff9fd0']:st===2?['#ffffff','#7efdf2','#ff6ab0','#fff099']:['#ffffff','#82fff6','#fff2a8','#ff88be'];
 for(let i=0;i<n;i++){
  const a=i*(Math.PI*2/n)+(i%3)*.2,spd=sz*(1.1+(i%4)*.45)*(1+Math.min(.45,(chain-1)*.15)),life=.34+(i%4)*.08;
  breakBurst.push({x:ox,y:oy,vx:Math.cos(a)*spd-sz*.4,vy:Math.sin(a)*spd*.85-sz*.22,life,max:life,sz:4.4+(i%4)*2,kind:i%3===0?'heart':i%4===1?'dot':'star',rot:a,spin:(i%2?1:-1)*(6+i%3),col:cols[i%cols.length]});
 }
 if(breakBurst.length>56)breakBurst.splice(0,breakBurst.length-56);
 }
 function stageAtmosphere(dt){
 const n=activeStage,rail=horizon(),step=stride(),bottom=roadY(2)+step*.47,sc=worldScale(),t=S.time;
 if(n===2&&!reduced){
  // Stage 2 (Neon Highway): fast world-anchored neon light pillars + cyber speed streaks.
  c.save();c.globalCompositeOperation='lighter';
  const spd=cap((S.player.speed-44)/42,0,1);
  ticksEvery(54,12,(xx,i)=>{
   if(xx<-28||xx>w+28)return;
   const cyan=i%2===0,col=cyan?'#7efdf2':'#ff66b0',pw=Math.max(4,sc*.75),topY=Math.max(0,rail-step*1.55);
   c.globalAlpha=.16+.12*spd;
   poly(c,[xx-pw*1.8,rail,xx-pw*.4,topY,xx+pw*1.1,topY,xx+pw*1.8,rail],col);
   c.globalAlpha=.52+.22*spd;
   line(c,xx,rail,xx+pw*.35,topY,cyan?'#d6ffff':'#ffd2ea',2.1);
   // Road reflection strip tied to each light pillar
   c.globalAlpha=.16+.10*spd;
   poly(c,[xx-pw*1.4,rail+step*.16,xx+pw*1.4,rail+step*.16,xx+pw*3.0,bottom,xx-pw*.2,bottom],col);
  });
  // High-speed cyber streaks across sky & road verge
  const streaks=5+Math.round(spd*5);
  for(let j=0;j<streaks;j++){
   const f=(S.player.x*.024+j*.197)%1,sx=w*(1.08-f*1.24),len=w*(.11+.15*spd),sy=j%3===0?bottom+6+(j%2)*5:rail*(.22+(j%5)*.16);
   c.globalAlpha=(.18+.30*spd)*(1-Math.abs(f-.5)*1.2);
   line(c,sx,sy,sx+len,sy,j%2?'#7efdf2':'#ff78bc',j%3?1.5:2.5);
  }
  c.restore();
 }else if(n===3){
  // Stage 3 (Packed Dome): sweeping concert spotlights, reactive penlight sea, and live confetti.
  const finale=S.player.x>S.distance-520,fever=finale?1.35:1,waveBoost=domeBurst;
  if(!reduced){
   c.save();c.globalCompositeOperation='lighter';
   // 4 crisscrossing stadium searchlights sweeping from dome rafters
   const beams=[['#ff62aa',.16,.75,1.25],['#ffe07a',.38,-.65,1.55],['#7afcf4',.64,.80,1.15],['#ff88c8',.86,-.72,1.40]];
   for(let i=0;i<beams.length;i++){
    const [col,oxf,amp,freq]=beams[i],ox=w*oxf,sway=Math.sin(t*freq*fever+i*1.6)*w*.28*amp;
    const tx=ox+sway,bw=w*(.09+.035*waveBoost);
    c.globalAlpha=(.11+.09*waveBoost)*(finale?1.3:1);
    poly(c,[ox-bw*.22,0,ox+bw*.22,0,tx+bw,rail+2,tx-bw,rail+2],col);
    c.globalAlpha=(.22+.16*waveBoost);
    line(c,ox,0,tx,rail,col,2.4);
   }
   // Continuous crowd penlight sea along the horizon reacting to jumps and smashes
   const cnt=34,pan=skyOffset(backdrop(3));c.lineCap='round';
   for(let j=0;j<cnt;j++){
    const cx=(j+.4)*w/cnt-(pan%16)*.18,beat=Math.sin(t*(6.5*fever)+j*.58);
    const surge=waveBoost>0?Math.sin(cap((1-waveBoost)*2.6-j*.025,0,1)*Math.PI)*waveBoost:0;
    const baseY=rail-4-(j%3)*3.6,len=6.5+3.5*Math.abs(beat)+surge*11+(finale?3:0);
    const tilt=beat*3.2,clr=j%3===0?'#ffe08a':j%3===1?'#ff78b8':'#88fff4';
    c.globalAlpha=.42+.34*Math.abs(beat)+surge*.25;
    line(c,cx,baseY,cx+tilt,baseY-len,clr,2.4+surge*.9);
   }
   c.restore();
   // Ambient dome confetti trickle + bursts
   if(mode==='race'&&dt>0){
    confettiTick-=dt;
    if(confettiTick<=0){confettiTick=finale?.09:.18;spawnConfetti(finale?2:1)}
   }
  }
 }
 // Draw live confetti particles
 if(confetti.length&&!reduced){
  c.save();
  for(const p of confetti){
   p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.spin*dt;p.life-=dt;
   if(p.life<=0||p.y>h+16||p.x<-24)continue;
   const fl=Math.cos(p.rot*1.7),al=cap(p.life/.45,0,1)*.88;
   c.save();c.globalAlpha=al;c.translate(p.x,p.y);c.rotate(p.rot);c.scale(1,Math.max(.22,Math.abs(fl)));
   c.fillStyle=p.col;c.fillRect(-p.w*.5,-p.h*.5,p.w,p.h);c.restore();
  }
  c.restore();confetti=confetti.filter(p=>p.life>0&&p.y<=h+16&&p.x>=-24);
 }
 // Flashy stage-entry transition accent (Stage 1->2 cyan surge, Stage 2->3 gold/pink dome burst)
 if(stageFlash>0&&!reduced){
  const u=1-stageFlash,isDome=stageFlashN===3;
  c.save();c.globalCompositeOperation='lighter';
  c.globalAlpha=.26*stageFlash*stageFlash;c.fillStyle=isDome?'#ff88be':'#7efdf2';c.fillRect(0,0,w,rail+step*.2);
  for(let j=0;j<10;j++){
   const y0=rail*(.12+j*.085),x1=w*(1.15-u*1.45)-(j%3)*24;
   c.globalAlpha=.72*stageFlash;
   line(c,x1,y0,x1+w*.34,y0-6,isDome?(j%2?'#ffe27a':'#ff66ab'):(j%2?'#7efdf2':'#ffffff'),j%2?2.2:3.6);
  }
  if(isDome&&u<.55){
   const sf=1-u/.55;c.globalAlpha=.85*sf;
   flake(w*.5,rail*.46,w*(.16+.12*u),u*2,'#fff2a6');
   flake(w*.24,rail*.58,w*.09,-u*2.5,'#ff72b4');
   flake(w*.76,rail*.56,w*.09,u*2.5,'#82fff6');
  }
  c.restore();
 }
 stageFlash=Math.max(0,stageFlash-dt*1.55);
 domeBurst=Math.max(0,domeBurst-dt*1.35);
 }
 function spawnBreakBurst(perfect){
 if(reduced)return;
 const p=S.player,sz=riderWidth(p,true),ox=playerX(),oy=roadY(p.lanePos)-altitude(p.height)-sz*.46;
 const n=perfect?28:18,cols=perfect?['#ffffff','#fff3a6','#ff5fa2','#82fff6','#ffc66d','#ff9bd0']:['#ffffff','#fff4c4','#82fff6','#ff88be'];
 for(let i=0;i<n;i++){
  const a=i*(Math.PI*2/n)+(i%3)*.17,spd=sz*(1.35+(i%5)*.48)*(perfect?1.22:1),life=.38+(i%4)*.085;
  breakBurst.push({x:ox+Math.cos(a)*sz*.12,y:oy+Math.sin(a)*sz*.09,vx:Math.cos(a)*spd-sz*.55,vy:Math.sin(a)*spd*.82-sz*.18,life,max:life,sz:(perfect?5.2:4.1)+(i%4)*2.1,kind:i%4===0?'heart':i%3===0?'dot':'star',rot:a,spin:(i%2?1:-1)*(5+i%4),col:cols[i%cols.length]});
 }
 if(breakBurst.length>48)breakBurst.splice(0,breakBurst.length-48);
 }
 function airBrake(dt){const p=S.player,sz=riderWidth(p,true),x=playerX(),y=roadY(p.lanePos)-altitude(p.height)-sz*.45;
 const invSparkle=mode==='race'&&!p.crashLeft&&(p.invuln>0||p.landInvuln>0||(!p.grounded&&p.airBoost));
 if(invSparkle&&!reduced&&dt>0){
  sparkleTick-=dt;
  if(sparkleTick<=0){
   const isRecovery=p.invuln>0,heavy=isRecovery||p.landInvuln>0||p.airBroken;
   sparkleTick=heavy?.026:.040;
   const cnt=heavy?3:2,cols=isRecovery?['#ffffff','#9cfff8','#fff2a8','#ff86c4']:['#ffffff','#fff1a8','#ff72b2','#84fff4'];
   for(let k=0;k<cnt;k++){
    const phase=(S.time*19+k*2.3+sparkleTrail.length*.7);
    const ox=x+(Math.cos(phase)*.44-.12)*sz,oy=y+(Math.sin(phase*1.3)*.42)*sz,life=.36+(k%2)*.14;
    sparkleTrail.push({x:ox,y:oy,vx:-sz*(1.35+k*.35),vy:(Math.sin(phase*2.1)-.25)*sz*.38,life,max:life,sz:(heavy?4.5:3.5)+(k%3)*1.8,kind:(heavy&&k===0&&Math.floor(S.time*20)%2===0)?'heart':'star',rot:phase,col:cols[(sparkleTrail.length+k)%cols.length]});
   }
   if(sparkleTrail.length>56)sparkleTrail.splice(0,sparkleTrail.length-56);
  }
 }
 if(sparkleTrail.length){
  c.save();c.globalCompositeOperation='lighter';
  for(const s of sparkleTrail){
   s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;
   if(s.life<=0)continue;
   const f=cap(s.life/s.max,0,1),tw=.45+.55*Math.abs(Math.sin(s.life*26+s.rot));
   c.globalAlpha=f*tw*.95;
   const cur=s.sz*(.45+.75*f);
   if(s.kind==='heart')heart(s.x,s.y,cur*.82,Math.sin(s.life*9)*.4,s.col);
   else flake(s.x,s.y,cur,s.rot+s.life*5,s.col);
  }
  c.restore();sparkleTrail=sparkleTrail.filter(s=>s.life>0);
 }
 if(mode==='race'&&!p.crashLeft&&((!p.grounded&&p.airBoost)||p.landInvuln>0)&&!reduced){
 const v=cap((p.speed-49)/31,0,1),lf=p.grounded?cap(p.landInvuln/.35,0,1):1;if(v>.05){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=(.34+.58*v)*lf;for(let j=0;j<7;j++){const f=(p.x*.031+j*.154)%1;
 const yy=y+sz*(j%2?-.54-j*.026:.44+j*.024),xx=x+sz*(.68-f*1.12);line(c,xx,yy,xx+sz*(.18+.22*f),yy-(j%2?1.2:-1.2),j%3===0?'#88fff4':j%2?'#ffe6a7':'#ff75b2',j%3?1.5:3)}c.restore()}}
 if(breakBurst.length){
  c.save();c.globalCompositeOperation='lighter';
  for(const b of breakBurst){
   b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=Math.exp(-dt*2.4);b.vy=b.vy*Math.exp(-dt*2.2)+sz*.45*dt;b.rot+=b.spin*dt;b.life-=dt;
   if(b.life<=0)continue;
   const f=cap(b.life/b.max,0,1),tw=.55+.45*Math.abs(Math.sin(b.life*28+b.rot)),cur=b.sz*(.35+.85*Math.sin(Math.min(1,(1-f)*3.5)*Math.PI*.5))*f;
   c.globalAlpha=cap(f*1.6,0,1)*tw;
   if(b.kind==='heart')heart(b.x,b.y,cur*.9,Math.sin(b.rot)*.45,b.col);
   else if(b.kind==='dot'){c.fillStyle=b.col;c.beginPath();c.arc(b.x,b.y,Math.max(1.5,cur*.45),0,Math.PI*2);c.fill()}
   else flake(b.x,b.y,cur*1.15,b.rot,b.col);
  }
  c.restore();breakBurst=breakBurst.filter(b=>b.life>0);
 }
 // Smash & Chain combo pop callout (SMASH! / 2 CHAIN!! / 3 CHAIN!!!)
 if(chainPop&&!reduced){
  chainPop.age+=dt;const dur=.72,cu=chainPop.age/dur;
  if(cu>=1)chainPop=null;
  else{
   const ch=chainPop.chain,popU=cap(cu/.18,0,1),scP=popU<.6?mix(.5,1.26,1-Math.pow(1-popU/.6,3)):mix(1.26,1,(popU-.6)/.4);
   const fade=cu>.62?cap((1-cu)/.38,0,1):1,txt=ch>=2?ch+' CHAIN'+(ch>=3?'!!!':'!!'):'SMASH!';
   const cx=chainPop.x,cy=chainPop.y-cu*34,fs=cap(w*(ch>=3?.068:ch===2?.060:.050),18,30);
   c.save();c.globalAlpha=fade;c.translate(cx,cy);c.rotate(ch>=2?-.08:-.05);c.scale(scP,scP);
   if(ch>=2&&cu<.45){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=fade*(1-cu/.45)*.85;flake(0,0,fs*(1.35+ch*.18),cu*4,ch>=3?'#ffe47a':'#ff72b6');c.restore()}
   c.font='950 italic '+fs+'px system-ui,"Hiragino Kaku Gothic ProN",sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
   c.lineWidth=6;c.strokeStyle=ch>=3?'#621039':ch===2?'#4f1340':'#113748';c.strokeText(txt,0,0);
   c.lineWidth=2.5;c.strokeStyle='#ffffff';c.strokeText(txt,0,0);
   c.fillStyle=ch>=3?'#ffe46b':ch===2?'#ff86c4':'#8cfcf8';c.fillText(txt,0,0);
   c.restore();
  }
 }
 if(breakFx<=0)return;
 const u=1-breakFx,perf=breakPerfect,scaleMul=perf?1.24:1.0,r=sz*(.36+.88*Math.sin(Math.min(1,u*1.35)*Math.PI*.5))*scaleMul;
 c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
 // 1. Initial starburst flash + giant 4-point cross glints on the break snap.
 if(u<.34){
  const fl=1-u/.34,fl2=fl*fl;
  c.globalAlpha=.48*fl2;c.fillStyle=perf?'#fff4c2':'#d4fffc';
  c.beginPath();c.ellipse(x,y,sz*(.88+.35*u)*scaleMul,sz*(.66+.25*u)*scaleMul,0,0,Math.PI*2);c.fill();
  c.globalAlpha=.88*fl;
  flake(x,y,sz*(.92+.42*u)*scaleMul,u*.55,perf?'#fff9d6':'#e6ffff');
  if(perf&&!reduced)flake(x,y,sz*(.66+.38*u),Math.PI*.25-u*.7,'#ff66ab');
 }
 // 2. Layered expanding shock rings + fast spinning light arcs.
 const ringCols=perf?['#ffffff','#ff599e','#ffe17d','#7efdf2']:['#ffffff','#7efdf2','#ff86bc'];
 for(let i=0;i<(reduced?2:ringCols.length);i++){
  const delay=i*.09,ru=cap((u-delay)/(1-delay),0,1);if(ru<=0)continue;
  const rr=sz*(.32+(.78+i*.16)*Math.sin(ru*Math.PI*.5))*scaleMul;
  c.globalAlpha=cap((1-ru)*1.35,0,1)*(i===0?.92:.78);
  c.strokeStyle=ringCols[i];c.lineWidth=(perf?5.2:4.0)*(1-ru)+.9;
  c.beginPath();c.ellipse(x,y,rr,rr*.66,-.16,0,Math.PI*2);c.stroke();
 }
 for(let i=0;i<(reduced?2:4);i++){
  c.globalAlpha=cap(breakFx*1.5,0,1)*.92;
  c.strokeStyle=['#fff7d5','#ff529a','#ffd870','#7efdf2'][i];c.lineWidth=(4.2-i*.5)*breakFx+.9;
  const start=i*1.57+u*2.8;c.beginPath();c.ellipse(x,y,r*(.76+i*.06),r*.52,-.19,start,start+1.35);c.stroke();
 }
 // 3. Radial speed-slash rays bursting outward.
 if(!reduced&&u<.68){
  const rf=1-u/.68,rays=perf?16:12;
  for(let j=0;j<rays;j++){
   const a=j*(Math.PI*2/rays)+.18,r0=sz*(.28+.32*u)*scaleMul,r1=r0+sz*(.30+(j%3)*.14)*rf*scaleMul;
   c.globalAlpha=.88*rf;
   line(c,x+Math.cos(a)*r0,y+Math.sin(a)*r0*.72,x+Math.cos(a)*r1,y+Math.sin(a)*r1*.72,j%3===0?'#ffffff':j%2?'#ff70b0':'#82fff6',j%2?2.4:3.4);
  }
 }
 c.restore();
 // 4. Snappy celebratory callout pop above/beside Milk.
 if(!reduced&&u<.88){
  const popU=cap(u/.16,0,1),popScale=popU<.65?mix(.55,1.22,1-Math.pow(1-popU/.65,3)):mix(1.22,1,(popU-.65)/.35);
  const fade=u>.58?cap((.88-u)/.30,0,1):1,txt=perf?'PERFECT!!':'BREAK!';
  const tx=cap(x+sz*.38,w*.22,w*.78),ty=cap(y-sz*.42-u*sz*.26,28,h*.72);
  const fs=cap(w*(perf?.062:.052),18,28);
  c.save();c.globalAlpha=fade;c.translate(tx,ty);c.rotate(-.09);c.scale(popScale,popScale);
  c.font='950 italic '+fs+'px system-ui,"Hiragino Kaku Gothic ProN",sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  c.lineWidth=6;c.strokeStyle=perf?'#5d1038':'#143344';c.strokeText(txt,0,0);
  c.lineWidth=2.5;c.strokeStyle='#ffffff';c.strokeText(txt,0,0);
  c.fillStyle=perf?'#ffe57f':'#92fff8';c.fillText(txt,0,0);
  c.restore();
 }
 breakFx=Math.max(0,breakFx-dt*(perf?1.45:1.75));
 }
 function angerTransition(){if(mode!=='anger'){return}const u=angerAge;
 // Hold the fifth lit socket before an ink cut wipes into the furious-Milk story CG.
 const z=cap((u-.18)/.52,0,1),s=reduced?z:z*z*(3-2*z);
 ui.wipe.style.opacity=reduced?String(s):'1';ui.wipe.style.setProperty?.('--travel',String(reduced?0:-131+131*s)+'%');
 if(u>=.69)ui.wipe.dataset.closed='yes'
 }
 // Anchor the reaction cue directly above Milk so it follows the bike through jumps and crashes.
 let guideKind='',guideSince=-1,guideKick=0;
 function reactionGuide(nearRadio,dt){
 const p=S.player,down=p.crashLeft>0;
 const show=mode==='race'&&(down||(!p.grounded&&p.danger&&!p.airBroken));
 if(!show){guideKind='';guideSince=-1;guideKick=0;el.dataset.highAir=nearRadio?'yes':'no';return}
 const art=down?images.push:images.tap;
 if(!art){el.dataset.highAir=nearRadio?'yes':'no';return}
 const kind=down?'push':'tap';
 if(guideKind!==kind){guideKind=kind;guideSince=S.time;guideKick=0}
 const age=Math.max(0,S.time-guideSince);
 guideKick=Math.max(0,guideKick-(dt||0)*6.5);
 const aspect=art.naturalWidth/art.naturalHeight;
 const safeTop=Math.max(6,h*.012);
 const margin=Math.max(8,w*.03);
 const bike=riderWidth(p,true);
 const maxW=down?Math.min(w*.60,Math.max(bike*2.05,186),280):Math.min(w*.44,Math.max(bike*1.38,136),210);
 const sh=Math.min(maxW/aspect,h*(down?.125:.15));
 const sw=sh*aspect;
 const cy=roadY(p.lanePos)-altitude(p.height);
 const crown=cy-bike*(down?.80:.86);
 const gap=Math.max(4,bike*.04);
 const x=cap(playerX()-sw*.5,margin,w-margin-sw);
 const maxY=Math.max(safeTop,h*(h/w<1.05?.82:.84)-sh);
 const y=cap(crown-gap-sh,safeTop,maxY);
 const fanEl=ui.fan.parentElement,fanBottom=Math.max(h*.04,fanEl?.offsetTop||0)+(fanEl?.offsetHeight||52)+6;
 el.dataset.highAir=nearRadio||y<fanBottom?'yes':'no';
 let sc=1,bobY=0,rot=0,alpha=1;
 if(!reduced){
  const intro=cap(age/.14,0,1);
  const pop=intro<.65?mix(.82,1.07,1-Math.pow(1-intro/.65,3)):mix(1.07,1,(intro-.65)/.35);
  alpha=mix(.35,1,cap(age/.06,0,1));
  if(down){
   const wave=Math.abs(Math.sin(age*17.5)),kick=Math.sin(Math.min(1,guideKick)*Math.PI);
   sc=pop*(1+.035*wave+.11*kick);
   bobY=-wave*3.5-kick*7;
   rot=Math.sin(age*17.5)*.024+(guideKick>0?Math.sin(age*45)*.035*guideKick:0);
  }else{
   const beat=Math.sin(age*13);
   sc=pop*(1+.042*beat);
   bobY=-Math.abs(beat)*3.5;
   rot=beat*.032;
  }
 }
 const maxFitW=w-margin*2,maxFitH=Math.max(0,h*(h/w<1.05?.82:.84)-safeTop);
 const dw=Math.min(sw*sc,maxFitW,maxFitH*aspect),dh=dw/aspect;
 const dx=cap(x+(sw-dw)*.5,margin,w-margin-dw);
 const dy=cap(y+(sh-dh)*.5+bobY,safeTop,Math.max(safeTop,h*(h/w<1.05?.82:.84)-dh));
 if(dw>0){
  c.save();c.globalAlpha=alpha;
  if(rot){const rcx=dx+dw*.5,rcy=dy+dh*.5;c.translate(rcx,rcy);c.rotate(rot);c.translate(-rcx,-rcy)}
  c.drawImage(art,dx,dy,dw,dh);c.restore()
 }
 }
 function entrance(){entranceWidth=0;if(mode!=='race'||activeStage<2)return;const t=S.time-stageAt;if(t<0||t>=1.06)return;
 const im=images['entrance'+activeStage];if(!im)return;
 // Both racelines and the fan feed are protected. The engine puts a clear runway at each entrance.
 const p=S.player,r=S.rival;if(!p.grounded||!r.grounded||p.crashLeft>0||p.danger&&!p.airBroken)return;
 const fanEl=$('.cr-fan'),safeTop=Math.max(h*.04,fanEl.offsetTop||0)+(fanEl.offsetHeight||48)+7;
 const crown=(rider,me)=>roadY(rider.lanePos)-altitude(rider.height)-riderWidth(rider,me)*.98-7;
 const floor=Math.min(horizon()-6,crown(p,true),crown(r,false)),open=floor-safeTop;
 if(open<18)return;const sw=Math.min(w*.84,348,(open-2)*im.naturalWidth/im.naturalHeight),sh=sw*im.naturalHeight/im.naturalWidth;
 entranceWidth=sw;
 const fade=Math.min(1,t/.10,(1.06-t)/.19),cx=(w-sw)*.5,cy=safeTop+(open-sh)*.48;
 if(reduced){c.save();c.globalAlpha=cap(fade,0,1);c.drawImage(im,cx,cy,sw,sh);c.restore();return}
 // Inertia belongs to the title art only. Clip its entrance/exit to the safe sky pocket.
 const rise=cap(t/.25,0,1),tail=cap((t-.82)/.24,0,1),recoil=rise<.72?(1-Math.pow(1-rise/.72,3))*1.065:1+.065*(1-(rise-.72)/.28);
 const dx=sw*((1-recoil)*(activeStage===3?.36:.28)-tail*tail*.32),dy=(1-rise)*5-tail*tail*9;
 c.save();c.beginPath();c.rect(4,safeTop,w-8,open);c.clip();c.globalAlpha=cap(fade,0,1);
 if(rise<1&&activeStage===3){const jj=(1-rise)*.35;c.save();c.globalAlpha=jj;line(c,cx+sw*.16,cy+sh*.85,cx+sw*.89,cy+sh*.72,'#ffadce',3);c.restore()}
 // A trailing sheared edge trims the departure without sending the plate across the rider.
 if(tail>0){const clipRight=cx+sw*(1.16-tail*1.26);c.beginPath();c.moveTo(0,safeTop);c.lineTo(clipRight+sw*.16,safeTop);c.lineTo(clipRight-sw*.035,safeTop+open);c.lineTo(0,safeTop+open);c.closePath();c.clip()}
 c.drawImage(im,cx+dx,cy+dy,sw,sh);c.restore()
 }
 function drawSunburst(cx,cy,rad,rot,rays,colA,colB,alpha){
  if(reduced||alpha<=.01)return;
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=alpha;
  const step=Math.PI*2/rays,half=step*.24;
  for(let i=0;i<rays;i++){
   const a=rot+i*step;
   poly(c,[cx,cy,cx+Math.cos(a-half)*rad,cy+Math.sin(a-half)*rad,cx+Math.cos(a+half)*rad,cy+Math.sin(a+half)*rad],i%2?colA:colB);
  }
  c.restore();
 }
 function spawnGoalFirework(fx,fy,pal,delay){if(!reduced)goalFireworks.push(makeFirework(fx,fy,pal,delay,Math.min(w,h)*(.20+(pal%2)*.05)))}
 function spawnGoalCannons(won){
  if(reduced)return;
  const cols=won?['#ff599e','#ffe26e','#7efdf2','#ffffff','#ff99cc','#ffd060']:['#7efdf2','#ffffff','#ff88be','#d6e6ff'];
  const cnt=won?76:42;
  for(let i=0;i<cnt;i++){
   const right=i%2===1,ox=right?w+6:-6,oy=h*(.72+(i%5)*.06);
   const spread=(i%13)/12,ang=right?(Math.PI+.32+spread*.82):(-.32-spread*.82);
   const spd=Math.max(w,h)*(.68+(i%7)*.14);
   goalCannons.push({x:ox,y:oy,vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd-h*.18,w:5+(i%4)*2.2,h:8+(i%3)*2.8,rot:i*.7,spin:(right?-1:1)*(6+(i%5)*2.2),life:2.3+(i%5)*.28,max:2.85,col:cols[i%cols.length],kind:i%6===0?'heart':i%5===0?'star':'ribbon'});
  }
  if(goalCannons.length>150)goalCannons.splice(0,goalCannons.length-150);
 }
 function triggerGoalCelebration(won){
  goalFireworks.length=0;goalCannons.length=0;goalBurstAt=0;
  goalFlash=1;goalTapeSnap=1;smashShake=1;domeBurst=1;
  spawnGoalCannons(won);
  const pl=S.player;
  spawnSmashSparks(playerX(),roadY(pl.lanePos)-altitude(pl.height)-riderWidth(pl,true)*.45,4,3);
  if(won){
   spawnGoalFirework(w*.22,h*.22,0,.04);
   spawnGoalFirework(w*.78,h*.20,1,.14);
   spawnGoalFirework(w*.50,h*.16,2,.28);
   spawnGoalFirework(w*.18,h*.36,1,.46);
   spawnGoalFirework(w*.82,h*.34,0,.58);
  }else{
   spawnGoalFirework(w*.26,h*.24,1,.08);
   spawnGoalFirework(w*.74,h*.24,1,.24);
  }
 }
 function drawGoalTape(){
  const distLeft=S.distance-S.player.x;
  if(distLeft>115&&mode!=='finish')return;
  const finish=mapX(S.distance),step=stride(),upper=horizon()+step*.145,bottom=roadY(2)+step*.47;
  if(finish<-w*.45||finish>w+60)return;
  const midY=roadY(S.player.lanePos)-stride()*.22;
  c.save();
  if(mode!=='finish'){
   // Intact glowing hot-pink & gold finish tape shimmering across the track
   const vib=reduced?0:Math.sin(S.time*18)*2.2;
   c.strokeStyle='#1b1326';c.lineWidth=7.5;c.beginPath();c.moveTo(finish,upper);c.quadraticCurveTo(finish+vib,midY,finish,bottom);c.stroke();
   c.strokeStyle='#ff4c98';c.lineWidth=4.6;c.beginPath();c.moveTo(finish,upper);c.quadraticCurveTo(finish+vib,midY,finish,bottom);c.stroke();
   c.strokeStyle='#ffe785';c.lineWidth=1.6;c.beginPath();c.moveTo(finish,upper);c.quadraticCurveTo(finish+vib,midY,finish,bottom);c.stroke();
   if(!reduced){c.globalCompositeOperation='lighter';flake(finish,midY,8+2*Math.sin(S.time*12),S.time*3,'#fff4b8')}
  }else if(goalTapeSnap>0&&!reduced){
   // Dramatic split finish tape whipping forward & outward from the winner
   const u=1-goalTapeSnap,whip=w*(.10+u*.34),wave=Math.sin(u*20)*18*(1-u*.3);
   c.globalAlpha=cap(goalTapeSnap*1.5,0,1);c.lineCap='round';
   for(const dir of [-1,1]){
    const anchorY=dir<0?upper:bottom,endX=finish+whip,endY=midY+dir*(stride()*.35+u*48)+wave*dir;
    c.strokeStyle='#1b1326';c.lineWidth=7*(1-u*.3);c.beginPath();c.moveTo(finish,anchorY);c.quadraticCurveTo(finish+whip*.45,midY+dir*16-wave,endX,endY);c.stroke();
    c.strokeStyle='#ff4c98';c.lineWidth=4.2*(1-u*.3);c.beginPath();c.moveTo(finish,anchorY);c.quadraticCurveTo(finish+whip*.45,midY+dir*16-wave,endX,endY);c.stroke();
    c.strokeStyle='#ffe785';c.lineWidth=1.4;c.beginPath();c.moveTo(finish,anchorY);c.quadraticCurveTo(finish+whip*.45,midY+dir*16-wave,endX,endY);c.stroke();
   }
  }
  c.restore();
 }
 function drawGoalParticles(dt){
  if(reduced)return;
  paintFireworks(c,goalFireworks,dt,flake,heart);
  // Twin corner confetti cannons
  if(goalCannons.length){
   c.save();
   for(const p of goalCannons){
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.exp(-dt*1.15);p.vy=p.vy*Math.exp(-dt*.55)+h*.48*dt;p.rot+=p.spin*dt;p.life-=dt;
    if(p.life<=0||p.y>h+24)continue;
    const al=cap(p.life/.45,0,1)*.95;
    c.save();c.globalAlpha=al;
    if(p.kind==='heart')heart(p.x,p.y,p.w*.78,Math.sin(p.rot)*.5,p.col);
    else if(p.kind==='star'){c.globalCompositeOperation='lighter';flake(p.x,p.y,p.w*.95,p.rot,p.col)}
    else{c.translate(p.x,p.y);c.rotate(p.rot);c.scale(1,Math.max(.22,Math.abs(Math.cos(p.rot*1.9))));c.fillStyle=p.col;c.fillRect(-p.w*.5,-p.h*.5,p.w,p.h)}
    c.restore();
   }
   c.restore();
   goalCannons=goalCannons.filter(p=>p.life>0&&p.y<=h+24);
  }
 }
 function finishFx(dt){
  if(mode!=='finish')return;
  const won=!!finishResult?.won,t=finishAge;
  // Trigger bonus firework bursts during the celebration
  if(won&&!reduced){
   if(goalBurstAt===0&&t>=1.22){goalBurstAt=1;spawnGoalCannons(true);spawnGoalFirework(w*.24,h*.20,2,0);spawnGoalFirework(w*.76,h*.18,0,.14)}
   else if(goalBurstAt===1&&t>=2.15){goalBurstAt=2;spawnGoalFirework(w*.50,h*.15,1,0);spawnGoalFirework(w*.20,h*.32,0,.18);spawnGoalFirework(w*.80,h*.30,2,.30)}
  }
  // Phase 1: Explosive on-track GOAL!! impact (0.0s .. 1.38s)
  if(t<1.42){
   const exitFade=t>1.08?cap((1.42-t)/.34,0,1):1;
   const cx=w*.5,cy=h*(h/w<1.05?.38:.34);
   // 1. Bright gold-pink impact flash on crossing
   if(goalFlash>0&&!reduced){
    c.save();c.globalCompositeOperation='lighter';
    c.globalAlpha=.52*goalFlash*goalFlash;c.fillStyle=won?'#fff2c4':'#d4f8ff';c.fillRect(0,0,w,h);
    c.restore();
   }
   // 2. Spinning victory sunburst rays (集中線)
   drawSunburst(cx,cy,Math.hypot(w,h)*.78,t*(won?1.15:.65),20,won?'#ff5fa2':'#7efdf2',won?'#ffe37a':'#ffffff',(won?.22:.13)*exitFade*cap(t/.14,0,1));
   // 3. Staggered expanding neon shockwave rings
   if(!reduced&&t<.95){
    c.save();c.globalCompositeOperation='lighter';
    const rCols=won?['#ffffff','#ff599e','#ffe170','#7efdf2']:['#ffffff','#7efdf2','#ff88be'];
    for(let i=0;i<rCols.length;i++){
     const ru=cap((t-i*.065)/.58,0,1);if(ru<=0||ru>=1)continue;
     const rad=Math.min(w,h)*(.14+(.62+i*.12)*Math.sin(ru*Math.PI*.5));
     c.globalAlpha=(1-ru)*(i===0?.92:.78)*exitFade;
     c.strokeStyle=rCols[i];c.lineWidth=(6.5-i*.9)*(1-ru)+1.2;
     c.beginPath();c.ellipse(cx,cy,rad,rad*.72,0,0,Math.PI*2);c.stroke();
    }
    c.restore();
   }
   // 4. Slamming GOAL!! custom artwork with elastic pop, motion echoes, gleam & orbiting sparkles
   const gImg=images.goal;
   if(gImg){
    const aspect=gImg.naturalWidth/gImg.naturalHeight;
    const baseW=Math.min(w*.92,h*(h/w<1.05?.44:.36)*aspect),baseH=baseW/aspect;
    let sc=1,tilt=won?-.035:0;
    if(!reduced){
     if(t<.18){const u=t/.18;sc=mix(2.35,.92,1-Math.pow(1-u,3))}
     else if(t<.34){const u=(t-.18)/.16;sc=mix(.92,1.08,Math.sin(u*Math.PI*.5))}
     else if(t<.48){const u=(t-.34)/.14;sc=mix(1.08,1,u)}
     else{sc=1+.028*Math.sin((t-.48)*10)}
     tilt+=(t<.25?(1-t/.25)*.14:Math.sin(t*5)*.014);
    }
    const dw=baseW*sc,dh=baseH*sc;
    c.save();c.globalAlpha=cap(t/.06,0,1)*exitFade;
    // Translucent impact afterimages during slam-in
    if(!reduced&&t<.32){
     for(let g=2;g>=1;g--){
      const gs=sc*(1+g*.16*(1-t/.32));
      c.save();c.globalCompositeOperation='lighter';c.globalAlpha=(1-t/.32)*(g===1?.34:.18)*exitFade;
      c.translate(cx,cy);c.rotate(tilt);c.drawImage(gImg,-baseW*gs*.5,-baseH*gs*.5,baseW*gs,baseH*gs);c.restore();
     }
    }
    c.translate(cx,cy);c.rotate(tilt);
    c.drawImage(gImg,-dw*.5,-dh*.5,dw,dh);
    // Diagonal gleaming light sweep across the GOAL!! emblem
    if(!reduced&&t>.22&&t<1.05){
     const sw=((t-.22)/.55)%1.35;
     if(sw<1){
      c.save();c.beginPath();c.rect(-dw*.48,-dh*.48,dw*.96,dh*.96);c.clip();
      c.globalCompositeOperation='lighter';c.globalAlpha=.32*Math.sin(sw*Math.PI)*exitFade;
      const sx=-dw*.6+sw*dw*1.2;
      poly(c,[sx-dw*.08,-dh*.6,sx+dw*.08,-dh*.6,sx-dw*.14,dh*.6,sx-dw*.30,dh*.6],'#ffffff');
      c.restore();
     }
    }
    c.restore();
    // Orbiting hearts & 4-point star sparkles around GOAL!!
    if(!reduced){
     c.save();c.globalCompositeOperation='lighter';
     for(let i=0;i<12;i++){
      const a=t*2.6+i*(Math.PI*2/12),rx=baseW*(.48+.06*Math.sin(t*5+i)),ry=baseH*(.46+.07*Math.cos(t*4+i));
      const sx=cx+Math.cos(a)*rx,sy=cy+Math.sin(a)*ry,tw=.45+.55*Math.abs(Math.sin(t*14+i*1.7));
      c.globalAlpha=tw*exitFade*.95;
      if(i%3===0)heart(sx,sy,(won?6.2:4.5)*tw,Math.sin(t*4+i)*.4,i%2?'#ff66ab':'#ffe26e');
      else flake(sx,sy,(won?7.8:5.8)*tw,t*3+i,i%2?'#fff6b8':'#82fff6');
     }
     c.restore();
    }

   }
  }
  goalFlash=Math.max(0,goalFlash-dt*3.4);
  goalTapeSnap=Math.max(0,goalTapeSnap-dt*1.35);
 }
 function finishArt(dt){if(mode!=='finish'||finishAge<1.12)return;const t=cap((finishAge-1.12)/.45,0,1),won=!!finishResult?.won;const left=0;c.save();c.globalAlpha=t;
 const selected=won?images.win:images.lose;if(selected){cover(c,selected,left,0,w,h,.52,.38)}else{cover(c,images.course,left,0,w,h,.5,.5)}
 c.fillStyle=gradient(h*.52,h,'rgba(14,16,26,0)','#141521e8');c.fillRect(0,h*.52,w,h*.48);
 if(won)drawSunburst(w*.5,h*.81,w*.72,finishAge*.75,16,'#ff5fa2','#ffe270',.18*t);
 // Gleaming GOAL!! emblem crown banner at top of result reveal
 if(images.goal){
  const gImg=images.goal,aspect=gImg.naturalWidth/gImg.naturalHeight;
  const gw=Math.min(w*.74,h*.19*aspect),gh=gw/aspect;
  const gy=h*.035+(reduced?0:(1-t)*-18);
  c.save();c.globalAlpha=t*.96;c.drawImage(gImg,(w-gw)*.5,gy,gw,gh);c.restore();
 }
 if(won&&!reduced)for(let i=0;i<36;i++){const px=(i*61.7+Math.sin(i+finishAge*1.4)*18)%w,py=((i*67+finishAge*(42+i%4*15))%(h*.82));c.save();c.translate(px,py);c.rotate(finishAge*2+i);if(i%6===0)heart(0,0,5.2,0,i%12?'#ff66ab':'#ffe26e');else{c.fillStyle=i%4===0?PINK:i%4===1?GOLD:i%4===2?'#82fff6':'#faeacc';c.fillRect(-2,-4,3+(i%3),6+i%4)}c.restore()}
 c.restore();ui.cue.style.opacity=String(1-t);el.querySelector('.cr-fan').style.opacity=String(1-t);el.querySelector('.cr-bottom').style.opacity=String(1-t)
 }
 function stamps(){if((mode!=='countdown'&&!(mode==='race'&&S.time<goUntil))||countIndex<0)return;if(mode==='race')countBeat=S.time;
 const key=countdown[countIndex][2],im=images[key];if(!im)return;
 const frac=cap(countBeat/countdown[countIndex][1],0,1),pop=reduced?1:1+Math.max(0,.19-frac)*.55;
 // Huge cool-cute "Kawaii ブレイクレース" title emblem shown prominently through countdown and swooshing out on GO!
 let titleBottom=0;
 if(images.title){
  const ti=images.title,aspect=ti.naturalWidth/ti.naturalHeight,isGo=key==='go';
  const outU=isGo?cap(countBeat/.34,0,1):0;
  if(!isGo||outU<1){
   const baseW=Math.min(w*(h/w<1.05?.72:.93),h*(h/w<1.05?.35:.31)*aspect),baseH=baseW/aspect;
   let sc=1,al=1,dy=0,rot=-.022;
   if(!reduced){
    if(isGo){
     sc=1+outU*.38;al=1-outU;dy=-outU*28;rot=-.022-outU*.05;
    }else{
     const intro=cap(goClock/.26,0,1);
     sc=intro<.65?mix(1.75,.95,1-Math.pow(1-intro/.65,3)):mix(.95,1,Math.sin(((intro-.65)/.35)*Math.PI*.5));
     sc*=1+.022*Math.sin(goClock*6.2);
     al=cap(goClock/.08,0,1);
     dy=Math.sin(goClock*4.2)*3.5;
    }
   }else if(isGo){al=1-outU}
   const tw=baseW*sc,th=baseH*sc,cx=w*.5,cy=h*(h/w<1.05?.21:.20)+dy;
   titleBottom=cy+th*.5;
   // Glowing sunburst + intro impact flash behind the title emblem
   if(!isGo){
    drawSunburst(cx,cy,tw*.72,goClock*.55,14,'#ff5fa2','#7efdf2',.17*al);
    if(!reduced&&goClock<.28){
     const fl=1-goClock/.28;c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.46*fl*fl;
     flake(cx,cy,tw*.55*(.7+goClock*2),goClock*2,'#fff3b8');c.restore();
    }
   }
   c.save();c.globalAlpha=cap(al,0,1);c.translate(cx,cy);c.rotate(rot);
   c.drawImage(ti,-tw*.5,-th*.5,tw,th);
   // Sweeping diagonal shine glint across the title emblem
   if(!reduced&&!isGo&&goClock>.22){
    const sw=((goClock-.22)/1.15)%1.45;
    if(sw<1){
     c.save();c.beginPath();c.rect(-tw*.48,-th*.48,tw*.96,th*.96);c.clip();
     c.globalCompositeOperation='lighter';c.globalAlpha=.28*Math.sin(sw*Math.PI)*al;
     const sx=-tw*.6+sw*tw*1.2;
     poly(c,[sx-tw*.07,-th*.6,sx+tw*.07,-th*.6,sx-tw*.13,th*.6,sx-tw*.27,th*.6],'#ffffff');
     c.restore();
    }
   }
   c.restore();
   // Orbiting stars & pixel-feel hearts around the huge title logo
   if(!reduced){
    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<8;i++){
     const a=goClock*1.9+i*(Math.PI*2/8),rx=tw*.48,ry=th*.47;
     const sx=cx+Math.cos(a)*rx,sy=cy+Math.sin(a)*ry,twk=.45+.55*Math.abs(Math.sin(goClock*11+i*2.1));
     c.globalAlpha=twk*al*.92;
     if(i%3===0)heart(sx,sy,5.2*twk,Math.sin(goClock*3+i)*.35,i%2?'#ff66ab':'#ffe26e');
     else flake(sx,sy,6.8*twk,goClock*2.5+i,i%2?'#82fff6':'#fff5b8');
    }
    c.restore();
   }
  }
 }
 const bandH=h*(key==='ready'?.19:.235),iw=Math.min(w*(key==='ready'?.64:key==='go'?.68:.34)*pop,bandH*im.naturalWidth/im.naturalHeight),ih=iw*im.naturalHeight/im.naturalWidth;
 const cy=titleBottom>0?Math.max(h*.445,titleBottom+ih*.42):h*.385;
 const a=frac>.91?cap((1-frac)/.09,.05,1):1;c.save();c.globalAlpha=a;c.drawImage(im,(w-iw)/2,cy-ih*.5,iw,ih);c.restore();
 }
 function draw(dt){el.dataset.phase=mode;if(mode==='anger'&&gaugeLevel!==5)stats();tickEffects(dt);c.setTransform(dpr,0,0,dpr,0,0);c.save();
 stage();localHills=(S.objects||[]).filter(o=>o.type==='ramp'&&o.x<S.player.x+61&&o.landingX+o.landingW>S.player.x-36);stageAtmosphere(dt);drawGoalTape();
 if(smashShake>0&&!reduced&&(mode==='race'||mode==='finish')){const mag=smashShake*(mode==='finish'?5.2:3.8);c.translate(Math.sin((S.time+finishAge)*92)*mag,Math.cos((S.time+finishAge)*117)*mag*.7)}
 const hero=S.player;const upperBound=roadY(hero.lanePos)-altitude(hero.height)-riderWidth(hero,true)*.98;
 const nearRadio=mode==='race'&&!hero.grounded&&upperBound<Math.max(h*.04,24)+70;
 const list=S.objects||[],pl=S.player,rv=S.rival;
 for(let i=0;i<3;i++){for(const o of list){if(o.lane!==i)continue;if(o.type==='ramp'||(o.x>=pl.x-Math.max(39,o.w+21)&&o.x<=pl.x+105))item(o)}
 effectsAt(i);jetTrail(pl,i);const riders=[{r:rv,me:false},{r:pl,me:true}].filter(z=>Math.round(z.r.lanePos)===i).sort((a,b)=>a.r.lanePos-b.r.lanePos||a.me-b.me);for(const z of riders){
 if(!z.me&&rv.crashReason==='ram'&&rv.crashLeft>0)continue;
 sprite(z.r,z.me)}}
 // The tumbling rival must remain visible when both bikes occupy one lane.
 if(rv.crashReason==='ram'&&rv.crashLeft>0)sprite(rv,false);drawRamBurst();
 const decorativeDt=mode==='anger'?Math.max(0,angerAge-lastAngerDraw):dt;if(mode==='anger')lastAngerDraw=angerAge;debris(decorativeDt);pickupArt();damageFeedback(decorativeDt);airBrake(dt);particles(dt);c.restore();entrance();reactionGuide(nearRadio,dt);stamps();

 if(pulseAge>.38&&mode==='race'){c.save();c.globalAlpha=cap((pulseAge-.38)/.2,0,1);c.translate(w*.06,h*.326);c.transform(1,0,-.12,1,0,0);c.font='950 italic '+cap(w*.052,17,27)+'px system-ui';c.textAlign='left';c.lineWidth=4;c.strokeStyle=INK;c.strokeText(pulseText,0,0);c.fillStyle='#ffe9a5';c.fillText(pulseText,0,0);c.restore()}
 if(mode==='loading'){c.fillStyle='#151521b0';c.fillRect(0,0,w,h);inkText('コース中継を接続中…',w*.5,h*.45,15,PAPER,800)}
 finishFx(dt);finishArt(dt);if(mode==='finish')drawGoalParticles(dt);angerTransition();angerBump=Math.max(0,angerBump-decorativeDt*4.2);ui.anger.style.transform=reduced?'none':'scale('+((1+.055*Math.sin(angerBump*Math.PI)).toFixed(3))+')';landPulse=Math.max(0,landPulse-dt*3);hitPulse=Math.max(0,hitPulse-dt*2.1);smashKick=Math.max(0,smashKick-dt*5.5);smashShake=Math.max(0,smashShake-dt*4.5);cut=Math.max(0,cut-dt);pulseAge=Math.max(0,pulseAge-dt*.9)
 }
 function frame(now){if(dead||delivered)return;
 if(blocked()){clearControls();inactiveDrive();last=0;fic=g.requestAnimationFrame(frame);return}
 const dt=last?Math.min(.10,Math.max(0,(now-last)/1000)):0;last=now;
 if(!broken){update(dt);if(dead||delivered)return;nextUi-=dt;if(nextUi<=0){stats();nextUi=.09}draw(mode==='anger'?0:dt)}
 fic=g.requestAnimationFrame(frame)
 }
 function destroy(){if(dead)return;inactiveDrive();dead=true;ramBurst=null;ribbon.length=0;activeFx.length=0;breakBurst.length=0;sparkleTrail.length=0;confetti.length=0;goalFireworks.length=0;goalCannons.length=0;chainPop=null;clearControls();g.cancelAnimationFrame(fic);abort.abort();ro?.disconnect();mq?.removeEventListener?.('change',onMotion);for(const im of imgTasks){im.onload=null;im.onerror=null}dust.length=0;el.remove()}
 function pause(reason='host'){reasons.add(reason);clearControls();inactiveDrive();last=0}
 function resume(reason='host'){reasons.delete(reason);last=0}
 // Only the hidden QA intermission entry calls this. Continue where the story belongs.
 function resumeDebugInterstory(n){
  if(dead||!Number.isInteger(n)||n<2||n>3)return;
  debugResumeStage=n;S.player.x=bounds()[n-1];S.rival.x=S.player.x-1;S.lead=1;S.stage=n;S.airTop=g.CommentRaceEngine.stageAirSpeeds[n-1];
  for(let i=2;i<=n;i++)interDone.add(i);clearControls();countIndex=-1;goUntil=0;
  if(ready)mode='race';enterSector(n);stats();resume('interstory');
 }
 function snapshot(){const boundaries=bounds(),age=activeStage>1?S.time-stageAt:-1,pickups=boundaries.slice(1,-1).map((metres,i)=>({stage:i+2,metres,x:mapX(metres),remaining:metres-S.player.x,approach:cap((30-metres+S.player.x)/30,0,1)})),visibleGate=pickups.find(a=>a.remaining<=30&&a.x>=-w*.22&&a.x<=w+w*.12)||null;
 return{mode,transition:{age,gate:visibleGate,wipe:age>=0?cap(age/(reduced?.18:.55),0,1):0,logo:age>=0?cap(age/1.06,0,1):0,reduced},stage:activeStage,stageBounds:bounds().slice(),stageEntranceWidth:entranceWidth,stageEntrance:mode==='race'&&activeStage>1&&S.time-stageAt<1.06,controls:{device:controlMode,accelerating:!!S.player.airBoost,input:{...lastInput},pitch:S.player.pitch,guide:[ui.foot.textContent,ui.laneHelp.textContent,ui.tiltHelp.textContent],grounded:S.player.grounded,grade:landingGrade,crashLeft:S.player.crashLeft||0,danger:!!S.player.danger,slipLeft:S.player.slipLeft||0},anger:S.anger||0,maxAnger:S.maxAnger||5,reason:S.reason||finishResult?.reason||null,paused:blocked(),time:S.time,distance:S.player.x,length:S.distance,lane:S.player.lane,position:S.player.x>=S.rival.x?1:2,countdown:countIndex>=0?countdown[countIndex][0]:null,won:finishResult?.won??null,art:Object.keys(images),finished:delivered,jump:S.player.grounded?null:{super:!!S.player.superAir,height:S.player.height,vy:S.player.vy},presentation:{riderWidth:riderWidth(S.player,true),worldPx:worldScale(),heightPx:heightScale(),playerX:playerX(),horizon:horizon(),roadOffset:S.player.x*worldScale(),panoramaOffset:skyOffset(),landmarkX:mapX(200),lane0:roadY(0),lane1:roadY(1),lane2:roadY(2),fx:activeFx.length}}}
 stats();draw(0);fic=g.requestAnimationFrame(frame);return{pause,resume,resumeDebugInterstory,destroy,teardown:destroy,snapshot,element:el}
 }
 g.CommentRace=Object.freeze({mount,winFireworks});
})(window);
