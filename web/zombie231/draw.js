(function(w){'use strict';
const Z=w.Zombie231,art={},pending=new Map(),core=['street0','hero0','zombie','ammo0'];
const secondary=['hud','case','runner','drum','barrier','hero1','ammo1','cutin','med','brute','bossShield','defeat','street1','pickup2','hero2','ammo2','bossRusher','pickup3','hero3','ammo3','street2','boss','victory','finalArrival','finalBurst','route1','route2'];
const new235=n=>/^(?:ammo[0-3]|bossShield|bossRusher|drum|barrier)$/.test(n);
const hero301=n=>/^hero[0-3]$/.test(n);
const uncle273=n=>/^(?:cutin|victory|defeat)$/.test(n);
const route327=n=>/^route[12]$/.test(n);
const final306=n=>/^(?:finalArrival|finalBurst)$/.test(n);
const full=n=>/^(street[012]|victory|defeat)$/.test(n);
let attempt=0,background=null;
// The first wave never depends on later artwork, optional fonts, or audio. Explicit timeout
// and re-entry allow a stalled mobile request to recover without losing save/HP.
function loadImage(n,retry=false){
 if(art[n])return Promise.resolve(art[n]);if(pending.has(n))return pending.get(n);
 const token=++attempt,uri=(route327(n)?'art/zombie327/':final306(n)?'art/zombie306/':hero301(n)?'art/uncle301/':uncle273(n)?'art/uncle273/':new235(n)?'zombie231/art235/':full(n)?'zombie231/art/':'zombie231/mobile232/')+n+((route327(n)||final306(n)||uncle273(n)&&full(n)||/^street[012]$/.test(n))?'.webp':'.png')+'?v='+(route327(n)?'327':final306(n)?'306':hero301(n)?'301':uncle273(n)?'273':new235(n)?'235':/^street[012]$/.test(n)?'305':full(n)?'231':'232')+(retry?'&retry='+token:'');
 const task=new Promise((resolve,reject)=>{const im=new Image();let tid,done=false;
  const finish=ok=>{if(done)return;done=true;clearTimeout(tid);im.onload=im.onerror=null;
   if(ok&&im.naturalWidth){art[n]=im;resolve(im);}else{im.removeAttribute?.('src');reject(new Error(n));}};
  im.onload=()=>finish(true);im.onerror=()=>finish(false);tid=setTimeout(()=>finish(false),18000);
  im.fetchPriority=core.includes(n)?'high':'low';im.src=uri;
 }).finally(()=>pending.delete(n));pending.set(n,task);return task;
}
function preload(retry=false){
 return Promise.all(core.map(n=>loadImage(n,retry))).then(()=>art);
}
function progress(){return core.filter(n=>art[n]).length;}
function total(){return core.length;}
function stream(){
 if(background)return background;
 const loadFonts=()=>{try{document.fonts?.load('900 24px Z231Display')?.catch(()=>{});document.fonts?.load('700 16px Z231JP')?.catch(()=>{});}catch{}};
 loadFonts();
 let queue=['route1','route2',...secondary.filter(n=>!route327(n))];async function worker(){while(queue.length){let n=queue.shift();try{await loadImage(n)}catch{try{await loadImage(n,true)}catch{}}}}
 background=Promise.all([worker(),worker(),worker()]).finally(()=>{background=null;});return background;
}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,p)=>a+(b-a)*p,ease=p=>1-Math.pow(1-clamp(p,0,1),3);
function create(cv,reduced=false){
 const g=cv.getContext('2d',{alpha:false}),W=390;let H=844,dpr=1,effects=[],particles=[],recoil=-99,flash=-99,bossFlash=-99,lastMove=-99,dmg=-99,lastT=0,lastStage=-1,wonAt=-99,phaseAt=-99,bossName='',bossAction='',bossActionAt=-99,bossActionDuration=.85,radio=null,upgradeAt=-99,upgradeName='';
 let rngN=124;const rng=()=>{rngN=(Math.imul(rngN,1664525)+1013904223)>>>0;return rngN/4294967296};
 // The entire bottom 15% is intentionally gesture space. Move the defense line,
 // bullet projection, feet, muzzle and tactical cues together, not just the art.
 const heroY=()=>H*.845,heroX=l=>195+(l-1)*113,guardY=()=>Y(1)-23;
 const X=(l,p=1)=>195+(l-1)*(102+27*clamp(p,0,1)),Y=p=>lerp(H<710?158:174,heroY()-(H<710?151:181),p);
 function resize(){const b=cv.getBoundingClientRect();if(!b.width||!b.height)return;H=b.height/b.width*W;dpr=clamp(w.devicePixelRatio||1,1,3);let ww=Math.round(b.width*dpr),hh=Math.round(b.height*dpr);if(cv.width!==ww||cv.height!==hh){cv.width=ww;cv.height=hh;}cv.style.width='100%';cv.style.height='100%';}
 function path(points,color,stroke,width=1){g.beginPath();for(let i=0;i<points.length;i++)i?g.lineTo(...points[i]):g.moveTo(...points[i]);g.closePath();if(color){g.fillStyle=color;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke();}}
 function line(x1,y1,x2,y2,color,width=1){g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();}
 function roundedRing(x,y,rx,ry,color,w=2){g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.strokeStyle=color;g.lineWidth=w;g.stroke();}
 function txt(s,x,y,sz,color='#fff8e8',align='center',family='Z231Display',stroke=0){g.font='900 '+sz+'px '+family+', "Arial Black", "Noto Sans CJK JP", sans-serif';g.textAlign=align;g.textBaseline='middle';g.lineJoin='round';if(stroke){g.strokeStyle='#0a0d12';g.lineWidth=stroke;g.strokeText(s,x,y)}g.fillStyle=color;g.fillText(s,x,y)}
 function jp(s,x,y,sz,color='#fff8e8',align='center',stroke=0){txt(s,x,y,sz,color,align,'Z231JP',stroke);}
 function asset(n){if(n==='elite')return art.brute||art.zombie;return art[n]||(/^ammo/.test(n)?art.ammo0:n==='bossShield'?art.brute||art.zombie:n==='bossRusher'?art.runner||art.zombie:n==='drum'||n==='barrier'?art.case:(n==='runner'||n==='brute'||n==='boss')?art.zombie:/^hero/.test(n)?art.hero0:null);}
 function bounds(n){let i=asset(n);return [0,0,i?.naturalWidth||1,i?.naturalHeight||1];}
 function sprite(n,x,y,width,height,opt={}){
   if(!asset(n))return null;const b=bounds(n),ratio=b[2]/b[3];let dw=width,dh=height;
   if(opt.fit!==false){if(dw/dh>ratio)dw=dh*ratio;else dh=dw/ratio}
   const cy=opt.anchor==='foot'?y-dh/2:y;if(opt.rot||opt.alpha!==undefined||opt.flip||opt.sx||opt.sy){g.save();g.globalAlpha=opt.alpha??1;g.translate(x,cy);g.rotate(opt.rot||0);g.scale((opt.flip?-1:1)*(opt.sx||1),opt.sy||1);x=0;y=0;}else y=cy;
   const c=asset(n);if(c){g.drawImage(c,x-dw/2,y-dh/2,dw,dh);}
   if(opt.rot||opt.alpha!==undefined||opt.flip||opt.sx||opt.sy)g.restore();return{w:dw,h:dh,top:cy-dh/2,cy};
 }
 function scene(n){const i=art[n]||(n.startsWith('street')?art.street0:null);if(!i)return false;if(n.startsWith('street'))g.drawImage(i,0,0,W,H);else {const k=Math.max(W/i.naturalWidth,H/i.naturalHeight),dw=i.naturalWidth*k,dh=i.naturalHeight*k;g.drawImage(i,(W-dw)/2,(H-dh)/2,dw,dh);}return true;}
 // Domain events carry entity type too; the visual effect discriminator must win.
 function addFx(type,d,duration){effects.push({...d,type,duration});if(effects.length>64)effects.splice(0,effects.length-64);}
 function burst(x,y,t,n=8,power=1,color='#ffd27c'){
   if(reduced)n=Math.min(n,5);for(let i=0;i<n;i++){let a=rng()*Math.PI*2,speed=60+rng()*140*power;particles.push({x,y,t,dx:Math.cos(a)*speed,dy:Math.sin(a)*speed-35,sz:2+rng()*(power*5),color,life:.24+rng()*.28,r:rng()*Math.PI});}
   if(particles.length>330)particles.splice(0,particles.length-330);
 }
 function blastDebris(x,y,t,wide){const n=reduced?(wide?14:5):(wide?92:24);for(let i=0;i<n;i++){
   const a=rng()*Math.PI*2,speed=(wide?180:90)+rng()*(wide?490:260),heavy=i%4===0,sz=(wide?3.5:2.2)+rng()*(heavy?12:5);
   particles.push({x,y,t,dx:Math.cos(a)*speed,dy:Math.sin(a)*speed*.83-60,sz,color:heavy?'#3d3a37':i%3?'#ff923f':'#fff1c8',life:(wide?.55:.26)+rng()*(wide?.51:.26),r:rng()*Math.PI,debris:true,heavy});}
   if(particles.length>330)particles.splice(0,particles.length-330);
 }
 function ev(k,d){let t=d.t;switch(k){
   case 'fire':recoil=t;flash=t;addFx('muzzle',d,.09);break;
   case 'move':lastMove=t;addFx('move',d,.20);break;
   case 'hit':addFx('hit',d,.20);burst(X(d.lane,d.p),Y(d.p)-20,t,3,1,'#ffe39b');break;
   case 'caseHit':addFx('caseHit',d,.22);burst(X(d.lane,d.p),Y(d.p)-35,t,7,.9,'#f6c77a');break;
   case 'propHit':addFx('caseHit',d,.22);burst(X(d.lane,d.p),Y(d.p)-35,t,6,.9,'#ffe8a0');break;
   case 'drumBlast':addFx('drumBlast',d,1.06);blastDebris(X(d.lane,d.p),Y(d.p)-28,t,true);break;
   case 'barrierBreak':addFx('barrierBreak',d,.52);burst(X(d.lane,d.p),Y(d.p)-25,t,24,1.8,'#f3c579');break;
   case 'guardEquip':addFx('guardEquip',d,.82);burst(X(d.lane,1),guardY(),t,22,1.45,'#ffd275');break;
   case 'guardHit':addFx('guardHit',d,.64);burst(X(d.lane,1),guardY(),t,24,1.7,'#ffe4a4');break;
   case 'guardShatter':addFx('guardShatter',d,.88);burst(X(d.lane,1),guardY(),t,35,2.4,'#e0b07b');break;
   case 'pierce':addFx('pierce',d,.32);burst(X(d.lane,d.p),Y(d.p)-25,t,5,1.4,'#b2eee8');break;
   case 'caseBreak':addFx('caseBreak',d,.65);burst(X(d.lane,d.p),Y(d.p)-30,t,28,1.85,'#ffc871');burst(X(d.lane,d.p),Y(d.p)-30,t,12,1.5,'#9aa3a5');break;
   case 'kill':addFx('kill',d,d.explosive?.58:.42);burst(X(d.lane,d.p),Y(d.p)-24,t,d.explosive?17:8,d.explosive?2.25:1,d.explosive?'#ffb356':'#ffd27c');break;
   case 'blast':addFx('blast',d,.52);blastDebris(X(d.lane,d.p),Y(d.p)-22,t,false);break;
   case 'blastResult':if(d.killed>=3)addFx('blastResult',d,d.source==='drum'?.95:.56);break;
   case 'upgrade':upgradeAt=t;upgradeName=Z.WEAPONS[d.weapon].name;addFx('upgrade',d,.75);burst(X(d.lane),Y(1),t,25,1.6,'#fadc87');break;
   case 'heal':addFx('heal',d,.79);burst(X(d.lane,d.p),Y(d.p)-25,t,16,1.3,'#a4f5cb');break;
   case 'damage':if(d.amount>0){dmg=t;addFx('damage',d,.45);burst(X(d.lane),Y(1)-8,t,12,1.2,'#ec623b');}break;
   case 'horde':addFx('horde',d,.85);break;
   case 'eliteArrival':addFx('eliteArrival',d,.95);break;
   case 'stageClear':phaseAt=t;break;
   case 'stage':phaseAt=t;break;
   case 'ready':break;
   case 'bossWarning':bossFlash=t;bossName=d.name;addFx('boss',d,1.35);break;
   case 'finalIntroEnd':break;
   case 'boss':break;
   case 'bossDanger':bossAction=d.action;bossActionAt=t;bossActionDuration=d.duration;addFx('bossDanger',d,d.duration+.20);break;
   case 'bossInterrupt':bossActionAt=-99;break;
   case 'armorHit':addFx('armorHit',d,.24);burst(X(d.lane,d.p),Y(d.p)-36,t,6,1,'#fff0bc');break;
   case 'armorBreak':addFx('armorBreak',d,.76);blastDebris(X(d.lane,d.p),Y(d.p)-60,t,false);break;
   case 'bossKnockback':addFx('bossKnockback',d,d.reason==='hit'?.24:.53);burst(X(d.lane,d.p),Y(d.p)-24,t,d.reason==='hit'?4:17,d.reason==='hit'?.8:1.5,'#f6cd82');break;
   case 'bossWeak':addFx('bossWeak',d,.85);break;
   case 'bossEvade':addFx('bossEvade',d,.68);break;
   case 'bossAttackHit':addFx('bossAttackHit',d,.49);break;
   case 'bossImpact':addFx('bossImpact',d,.48);burst(X(d.lane,1),d.guard?guardY():d.player?heroY()-69:Y(1),t,20,1.7,'#ffad63');break;
   case 'bossCharge':addFx('bossCharge',d,.43);burst(X(d.lane,d.p),Y(d.p)-15,t,18,1.5,'#f18a49');break;
   case 'bossDown':if(d.final)break;addFx('bossDown',d,1.33);blastDebris(X(d.lane,d.p),Y(d.p)-48,t,true);burst(X(d.lane,d.p),Y(d.p)-48,t,40,3.2,'#ffe2a5');break;
   case 'bossDetonation':if(d.final)break;addFx('blastResult',{...d,source:'bossDetonation'},1.28);break;
   case 'finalCharge':break;
   case 'finalDetonation':dmg=t;break;
   case 'victory':case 'lose':wonAt=t;break;
  }}
 function floor(s){scene('street'+s.stage);g.fillStyle='rgba(5,10,15,.20)';g.fillRect(0,0,W,H);
   // fixed playing-plane cues; no scrolling, no tween camera.
   
   let x=X(s.visualLane);let grad=g.createLinearGradient(x-51,0,x+51,0);grad.addColorStop(0,'#efad3710');grad.addColorStop(.5,'#efad3709');grad.addColorStop(1,'#efad3710');g.fillStyle=grad;g.fillRect(x-51,105,102,Y(1)-105);
   // painted defensive line plus hazard ticks, clear and visible at the same y as logic.
   let y=Y(1);line(0,y,W,y,'#090b10',6);line(0,y,W,y,'#d78d46',2.2);
   for(let j=-4;j<45;j++)path([[j*10,y+4],[j*10+5,y+4],[j*10+12,y+12],[j*10+7,y+12]],j%2?'#b47837a8':'#22272fbc');
   const f=clamp(1-(s.t-lastMove)/.25,0,1);for(let l=0;l<3;l++){const xx=heroX(l);g.save();g.globalAlpha=(l===s.lane?.96:.32)*(s.phase==='transition'?clamp(1-s.phaseT/.38,0,1):1);roundedRing(xx,heroY()-23,39,13,l===s.lane?'#ffe18e':'#8d9aa2',l===s.lane?2.8:1.3);g.restore();}
   if(s.dangerLanes?.length&&s.dangerUntil>s.t){const top=111,bottom=Y(1),pulse=.50+.18*Math.sin(s.t*13)**2;
     for(let l of s.dangerLanes){const x0=X(l,0),xx=X(l,1);g.save();g.globalAlpha=pulse;path([[x0-51,top],[x0+51,top],[xx+62,bottom],[xx-62,bottom]],'#db392b75','#ff8254',2.8);for(let yy=top+28;yy<bottom-12;yy+=58){let k=(yy-top)/(bottom-top),x=lerp(x0,xx,k);path([[x-20,yy-10],[x,yy+6],[x+20,yy-10],[x+20,yy-1],[x,yy+16],[x-20,yy-1]],'#ffba82');}g.globalAlpha=.93;txt('DANGER',xx,bottom-13,19,'#ffcc9d','center','Z231Display',3);g.restore();}
     if(s.safeLane>=0){let l=s.safeLane,x0=X(l,0),xx=X(l,1);g.save();g.globalAlpha=.58;path([[x0-44,top],[x0+44,top],[xx+55,bottom],[xx-55,bottom]],'#5dce9633','#99ebbe',2.4);g.globalAlpha=.94;txt('SAFE',xx,bottom-13,19,'#c8ffcc','center','Z231Display',3);g.restore();}}
   if(f&&!reduced){g.save();g.globalAlpha=f*.62;line(heroX(s.visualLane),heroY()-24,heroX(s.lane),heroY()-24,'#ffb34e',4);g.restore();}
   // A quiet thumb area, visual continuity with the street, no new controls.
   const gr=g.createLinearGradient(0,heroY()+7,0,H);gr.addColorStop(0,'#0a121800');gr.addColorStop(1,'#101b22c8');g.fillStyle=gr;g.fillRect(0,heroY()+7,W,H-heroY()-7);
 }
 function sizeEnemy(a){let p=clamp(a.p,0,1);return (88+34*p)*a.size;}
 function shadow(x,y,width,alpha=.40){g.save();g.globalAlpha=alpha;g.fillStyle='#05090c';g.beginPath();g.ellipse(x,y,width*.35,width*.105,0,0,Math.PI*2);g.fill();g.restore();}
 function enemy(a,t){
   if(a.p<-.14)return;let p=clamp(a.p,-.03,1),sz=sizeEnemy(a),speed=a.type==='runner'?18:['brute','elite'].includes(a.type)?7:a.boss?5:10,walk=a.age*speed+a.seed,sway=Math.sin(walk*.52)*4*(a.boss?1.5:1),bob=(Math.sin(walk)*3.1-1.0),x=X(a.visualLane??a.lane,p)+sway+(a.boss?0:(a.id%2?13:-13)+Math.sin(a.seed)*5),hit=a.hit>t,big=a.boss,y=big?Math.max(Y(p),152+sz):Y(p);
   const recoil=big&&a.staggerUntil>t?clamp((a.staggerUntil-t)/.35,0,1):0,weak=big&&a.weakUntil>t;
   const rot=reduced?0:Math.sin(walk*.52)*.062+(hit?a.lean:0)+(a.lane===2?1:-1)*recoil*.18,sx=hit?1.08:1+.035*Math.sin(walk),sy=hit?.93:1-.025*Math.sin(walk);
   const b=bounds(a.type),r=b[2]/b[3],dw=Math.min(sz*.88,sz*r),dh=Math.min(sz,sz*.88/r);
   const ext=(Math.abs(Math.cos(rot))*dh*sy+Math.abs(Math.sin(rot))*dw*sx)/2,topOffset=dh/2+ext;
   const entry=big&&a.age<.68?(1-ease(a.age/.68))*(-sz):0;
   // Preserve a clear band below the HUD for an upright numerical label.
   if(big||a.type==='elite')y=Math.max(y,(big?164:182)+topOffset-bob+recoil*7);
   shadow(x,y,sz*1.05,.48);if(p>.71){g.save();g.globalAlpha=(.28+.25*Math.sin(t*11)**2);roundedRing(X(a.lane),y+1,sz*.46,sz*.105,'#fa704b',2);g.restore();}
   if(big){g.save();g.globalAlpha=.45;roundedRing(X(a.lane),y,sz*.46,sz*.12,'#ffac43',3);g.restore();}
   const body=sprite(a.type,x,y+bob-recoil*7+entry,sz*.88,sz,{anchor:'foot',rot,sx,sy});
   const head=body?body.cy-ext:y-sz,halfWidth=(Math.abs(Math.cos(rot))*dw*sx+Math.abs(Math.sin(rot))*dh*sy)/2;
   if(a.type==='elite'){g.save();g.globalAlpha=.8;roundedRing(x,y+1,sz*.43,sz*.10,'#ff8355',3);for(let i=0;i<4;i++){const xx=x-30+i*20;line(xx,y+8,xx+9,y+14,'#ffd4a3',2);}g.restore();}
   if(weak){g.save();g.globalAlpha=.66+.24*Math.sin(t*12)**2;roundedRing(x,y-sz*.42,sz*.29,sz*.30,'#ffe08a',3);for(let i=0;i<4;i++){let a=i*Math.PI/2;line(x+Math.cos(a)*sz*.26,y-sz*.42+Math.sin(a)*sz*.27,x+Math.cos(a)*sz*.34,y-sz*.42+Math.sin(a)*sz*.34,'#fff0bd',2.4);}g.restore();}
   if(hit){g.save();g.globalAlpha=.70;path([[x-19,y-sz*.52],[x-7,y-sz*.61],[x+5,y-sz*.51],[x+18,y-sz*.57],[x+5,y-sz*.40],[x-5,y-sz*.42]],'#ffe5aa');g.restore();}
   return {a,x,y:Math.max(112,y-sz*.70),foot:y,head,halfWidth,sz,lane:a.lane,big,hit};
 }
 // Numeric armor labels are drawn on top of the silhouettes, separated in each lane
 // when enemies stack. The displayed integer is the exact HP used for collision/damage.
 function numberPlate(value,x,y,size,kind,pulse=0){
   const v=String(value),ww=Math.max(kind==='case'?48:36,v.length*size*.59+12),hh=size*1.11;
   g.save();g.translate(x,y);g.scale(1+pulse*.10,1+pulse*.10);
   const col=kind==='case'?'#eab76d':kind==='boss'?'#f78c47':kind==='drum'?'#ff744a':kind==='barrier'?'#e2c47a':kind==='med'?'#98efbc':'#ad5a4c';
   path([[-ww/2+5,-hh/2],[ww/2,-hh/2],[ww/2-5,hh/2],[-ww/2,hh/2]],'#10171df3',col,kind==='case'?1.8:1.3);
   path([[-ww/2+5,-hh/2],[ww/2,-hh/2],[ww/2-2,-hh/2+3],[-ww/2+3,-hh/2+3]],col);
   txt(v,0,1,size,pulse>0?'#fffced':kind==='case'?'#ffe3a0':'#fff2df','center','Z231Display',2.4);g.restore();
 }
 function enemyLabels(labels,s){
   for(let l=0;l<3;l++){
    const row=labels.filter(q=>q.lane===l&&!q.big).sort((a,b)=>a.y-b.y);
    let prev=88-(s.bossSeen&&!s.bossDead?-19:0);
    for(let q of row){q.yy=Math.max(prev+27,q.y);prev=q.yy;}
    const max=Y(1)-12;
    if(prev>max){let d=prev-max;for(let q of row){q.yy-=d;}}
    for(let q of row){const {a,x,big,hit}=q,yy=Math.max(106,q.yy),xx=clamp(x+17,26,361);
     // Suppress obscured rear-enemy labels rather than putting their numbers over a boss's face.
     if(labels.some(b=>b.big&&((Math.abs(xx-b.x)<b.halfWidth+22&&yy>=b.head-15&&yy<=b.foot&&q.foot<b.foot)||(Math.abs(xx-b.x)<59&&Math.abs(yy-(b.head-21))<28))))continue;
     if(Math.abs(yy-q.y)>17)line(xx,yy,x,q.y,'#c68b72b0',1.2);
     if(a.type==='elite'){const ey=q.head-21;numberPlate(a.hp,clamp(x,43,347),ey,27,'boss',hit?clamp((a.hit-s.t)/.13,0,1):0);jp('強化感染体',clamp(x,42,348),ey-24,14,'#ffc49b','center',3);}else numberPlate(a.hp,xx,yy,big?31:a.type==='brute'?25:23,big?'boss':'enemy',hit?clamp((a.hit-s.t)/.13,0,1):0);
    }
   }
 }
 // Boss HP is always horizontal above its head, outside the silhouette. HUD covers the short entrance.
 function bossLabels(labels,s){
   for(const q of labels.filter(x=>x.big)){const x=clamp(q.x,43,347),yy=q.head-21;if(yy<123&&q.a.age<.68)continue;numberPlate(q.a.hp,x,yy,27,'boss',q.hit?clamp((q.a.hit-s.t)/.13,0,1):0);}
 }
 // Render the fictional attack in flight, on the same countdown as the collision.
 function incomingStrike(labels,s){
   for(const q of labels.filter(x=>x.big&&x.a.telegraph)){const a=q.a,t=a.telegraph;if(a.age<t.launchAt)continue;
    const u=clamp((a.age-t.launchAt)/(t.at-t.launchAt),0,1),k=u*u*(3-2*u);
    for(const l of t.lanes){const ex=s.guards[l]?X(l,1):heroX(l),ey=s.guards[l]?guardY():s.lane===l?heroY()-69:Y(1),sx=q.x,sy=q.foot-q.sz*.34,x=lerp(sx,ex,k),y=lerp(sy,ey,k);
     if(t.action!=='groundBurst'&&l===t.lane){
      // Fast forward lunge; fully drawn boss silhouette and spaced afterimages, not an instant HP tick.
      for(let i=3;i>=1;i--){let j=Math.max(0,k-i*.13);sprite(a.type,lerp(sx,ex,j),lerp(q.foot,ey+22,j),q.sz*.80,q.sz*.90,{anchor:'foot',alpha:.13+(3-i)*.07,rot:(ex-sx)*.0009});}
      sprite(a.type,x,lerp(q.foot,ey+22,k),q.sz*.82,q.sz*.92,{anchor:'foot',rot:(ex-sx)*.0009});
      for(let i=0;i<4;i++)line(x-45+i*25,y-44,x-39+i*25,y-90,'#ffc07cbb',3);
     }else{
      const ang=Math.atan2(ey-sy,ex-sx)-Math.PI/2;
      g.save();g.translate(x,y);g.rotate(ang);path([[0,21],[-14,-4],[-5,-51],[0,-68],[5,-51],[14,-4]],'#e76334b0','#f5a357',2);path([[0,16],[-5,-1],[0,-48],[5,-1]],'#fff0ad');
      if(t.action==='groundBurst')sprite('ammo3',0,0,33,56,{rot:Math.PI});else{roundedRing(0,0,31,13,'#ffb26b',4);path([[-24,3],[0,19],[24,3],[0,9]],'#ffda93');}g.restore();
     }
    }
   }
 }
 function bossFragments(c,p,sz){const img=asset(c.type);if(!img)return;let x=X(c.lane,c.p),bottom=Math.max(Y(c.p),152+sz),ratio=img.naturalWidth/img.naturalHeight,ww=Math.min(sz*.88,sz*ratio),hh=Math.min(sz,sz*.88/ratio),center=bottom-hh/2;
   // Break the actual rendered boss silhouette into independent image fragments;
   // the original art remains unchanged and there is no gore.
   for(let iy=0;iy<5;iy++)for(let ix=0;ix<4;ix++){let k=iy*4+ix,ux=(ix+.5)/4-.5,uy=(iy+.5)/5-.5,a=Math.atan2(uy,ux)+Math.sin(k*7.1)*.31,rad=(75+Math.abs(Math.sin(k*3.7))*245)*ease(p),dx=ux*ww+Math.cos(a)*rad,dy=uy*hh+Math.sin(a)*rad*.72+110*p*p,sw=img.naturalWidth/4,sh=img.naturalHeight/5;g.save();g.globalAlpha=(1-p)**.82;g.translate(x+dx,center+dy);g.rotate(reduced?0:(k%2?1:-1)*p*(1.1+(k%5)*.55));g.drawImage(img,ix*sw,iy*sh,sw,sh,-ww/8,-hh/10,ww/4,hh/5);g.restore();}
 }
 function corpse(c){let p=clamp(c.t/c.flight,0,1),sz=sizeEnemy(c);if(c.boss){
    if(c.finalHold){let x=X(c.lane,c.p),y=Y(c.p),k=clamp(c.t/1.35,0,1);sprite(c.type,x+(reduced?0:Math.sin(k*48)*4*k),Math.max(y,152+sz),sz*.88,sz,{anchor:'foot',rot:reduced?0:-.14*k,sy:1-.16*k});return;}
    bossFragments(c,p,sz);return;}let startX=X(c.lane,c.p),startY=Y(c.p)-30,x=startX+c.kick*W*ease(p),y=startY-Math.sin(p*Math.PI*.81)*(c.explosive?170:75)-55*p+(c.explosive?c.depthKick*110*ease(p):0);let rr=c.kick*(c.explosive?10:6.4)*ease(p);
   if(c.explosive&&p<.40&&!reduced){g.save();g.globalAlpha=.44*(1-p/.4);line(startX,startY-sz*.55,x,y-sz*.38,'#ffb451',5*(1-p/.4)+1);g.restore();}
   sprite(c.type,x,y,sz*.88,sz,{anchor:'foot',rot:reduced?0:rr,alpha:1-Math.pow(p,2.6),sx:1+.12*p,sy:1-.1*p});}
 function pickup(a,t){
   let x=X(a.lane,a.p),y=Y(a.p)+Math.sin(a.age*7)*3,sz=a.type==='med'?78:a.type==='barrier'?107:a.type==='drum'?91:94+10*clamp(a.p,0,1),hpPulse=clamp((a.hit-t)/.16,0,1);if(a.p<-.04)return;
   g.save();g.globalAlpha=.22+.13*Math.sin(t*9)**2;g.fillStyle=a.type==='med'?'#6df5af':'#eac362';g.beginPath();g.ellipse(x,y,34+3*Math.sin(t*11),15,0,0,Math.PI*2);g.fill();g.restore();
   roundedRing(x,y+6,sz*.49,sz*.22,a.type==='med'?'#96efb7':'#ffcb6a',2.1);
   const n=a.type==='med'?'med':a.type==='drum'?'drum':a.type==='barrier'?'barrier':art['pickup'+a.target]?'pickup'+a.target:'case';
   if(asset(n))sprite(n,x,y-16,sz,sz,{rot:reduced?0:Math.sin(a.age*3)*.025+hpPulse*.055,sx:1+hpPulse*.07,sy:1-hpPulse*.06});
   else if(a.type==='weapon'){path([[x-sz*.38,y-26],[x-sz*.27,y-46],[x+sz*.31,y-46],[x+sz*.40,y-26],[x+sz*.34,y-3],[x-sz*.36,y-3]],'#34383b','#e7a35f',2);line(x-sz*.30,y-18,x+sz*.33,y-18,'#e7a35f',3);jp('武器箱',x,y-29,14,'#ffe3aa','center',3);}

   if(a.type==='weapon'){
    const label=['','連射銃','貫通銃','重火器'][a.target];
    jp('Lv.'+(a.target+1)+' '+label,x,y+26,14,'#ffe2a2','center',4);
    numberPlate(a.hp,x,Math.max(107,y-60),31,'case',hpPulse);
   }else if(a.type==='drum'||a.type==='barrier'){numberPlate(a.hp,x,Math.max(107,y-59),29,a.type,hpPulse);jp(a.type==='drum'?'爆発ドラム':'バリケード',x,y+25,14,a.type==='drum'?'#ffad83':'#ffe2a1','center',4);}else {numberPlate(a.hp,x,Math.max(107,y-53),28,'med',hpPulse);jp('回復',x,y+26,15,'#d5ffd6','center',4);}
 }
 const heroAngle=[0,0,0,0];
 // Reflect the entire rotated art around its feet, and use the exact same transform
 // for the live muzzle/flash and every shot's recorded origin; no camera motion.
 function face(value,facing=1){return reduced?(facing<0?-1:1):(Math.abs(value)<.18?(value<0?-.18:.18):value);}

 function heroSize(k){let h=H<710?157:190,b=bounds('hero'+k);return{dw:Math.min(154,h*b[2]/b[3]),dh:Math.min(h,154*b[3]/b[2])};}
 // Purely visual hurt pose: an actual health-loss event alone drives it.
 function hurtPose(t){const age=t-dmg;if(age<0||age>=.36)return {power:0,x:0,y:0,sx:1,sy:1,glow:0};
   const power=1-age/.36,pop=Math.sin(Math.PI*clamp(age/.16,0,1))*.35+.65*power;
   return {power,x:reduced?0:Math.sin(age*72)*5*power,y:reduced?0:23*pop,sx:reduced?1:1+.09*pop,sy:reduced?1:1-.19*pop,glow:Math.max(0,1-age/.14)};
 }
 function muzzle(l,k,f=1,extra=0,recoilAmount=0,hurt={x:0,y:0,sx:1,sy:1}){let {dw,dh}=heroSize(k),m=w.Z231Muzzle?.[k]||[[.79,.02],[.65,.09],[.94,.055],[.74,.04]][k],dx=(m[0]-.5)*dw*hurt.sx,dy=(-1+m[1])*dh*(1-recoilAmount*.035)*hurt.sy,a=heroAngle[k]+extra;return{x:heroX(l)+hurt.x+f*(dx*Math.cos(a)-dy*Math.sin(a)),y:heroY()+hurt.y+recoilAmount*5+dx*Math.sin(a)+dy*Math.cos(a)};}
 function bulletAt(b,p,m){let k=clamp((1.075-p)/.19,0,1);return{x:lerp(m.x,X(b.lane,p),ease(k)),y:lerp(m.y,Y(p)-17,ease(k))};}
 function bullet(b){
   // Each bullet's solid body is a dedicated, genuine generated transparent PNG.
   // Only its short tracer/afterimage is code-drawn. Origin is the same flipped muzzle matrix.
   const m=muzzle(b.from,b.kind,face(b.face??1,b.facing??1),reduced?0:b.extra??0,1),p=bulletAt(b,b.p,m);
   const q=bulletAt(b,Math.min(1.075,b.p+[.060,.090,.092,.090][b.kind]),m),d=Math.hypot(p.x-q.x,p.y-q.y),a=d>.1?Math.atan2(p.x-q.x,q.y-p.y):0;
   const height=[23,29,42,39][b.kind],width=[11,6.5,17,20][b.kind],tail=Math.min(56,Math.max(11,d)),col=['#ffc06476','#fff1a982','#69e8d590','#ff9a427c'][b.kind];
   g.save();g.translate(p.x,p.y);g.rotate(a);
   path([[0,tail+height*.40],[-width*.44,5],[0,-height*.22],[width*.44,5]],col);
   path([[0,tail*.80],[-width*.16,4],[0,-height*.20],[width*.16,4]],b.kind===2?'#c5ffecb8':'#fff4be9c');
   const body=asset('ammo'+b.kind);if(body){const ratio=body.naturalWidth/Math.max(1,body.naturalHeight),dw=Math.min(width,height*ratio),dh=Math.min(height,width/ratio);g.drawImage(body,-dw/2,-dh*.61,dw,dh);}
   g.restore();
 }
 function hero(s){
   let moving=s.phase==='transition',x=heroX(s.visualLane),y=heroY(),rt=moving?0:clamp(1-(s.t-recoil)/.115,0,1),f=face(s.faceScale,s.facing);
   const hurt=hurtPose(s.t);
   shadow(x,y,100,.60);const {dw,dh}=heroSize(s.weapon),c=asset('hero'+s.weapon),extra=0;
   if(c){g.save();g.translate(x+hurt.x,y+hurt.y+rt*5);g.scale(f,1);g.rotate(heroAngle[s.weapon]+extra);g.scale(hurt.sx,(1-rt*.035)*hurt.sy);
     if(hurt.glow){g.shadowColor='rgba(255,102,63,'+hurt.glow+')';g.shadowBlur=18*hurt.glow;if('filter' in g)g.filter='brightness('+(1+hurt.glow*.95)+')';}
     g.drawImage(c,-dw/2,-dh,dw,dh);g.restore();
   }
   if(hurt.power){const v=hurt.power,yy=y+hurt.y-dh*.47;
     g.save();g.globalAlpha=v;for(const sign of [-1,1]){const xx=x+sign*(dw*.49+7+(1-v)*24);
       path([[xx,yy+6],[xx+sign*23,yy-15],[xx+sign*12,yy+8],[xx+sign*25,yy+12],[xx,yy+18]],'#fff2c7','#df522b',2);}
     g.restore();
   }
   if(rt>0){
     let m=muzzle(s.visualLane,s.weapon,f,extra,rt,hurt),muzzleX=m.x,muzzleY=m.y;
     g.save();g.translate(muzzleX,muzzleY);g.globalAlpha=rt;let p=[4,3.4,5.6,7][s.weapon]+rt*[10,7.5,12,15][s.weapon];path([[0,-p*1.9],[p*.34,-p*.35],[p*1.2,-p*.7],[p*.64,p*.14],[p*.35,p*.34],[0,p*.62],[-p*.38,p*.16],[-p*1.06,-p*.39],[-p*.35,-p*.31]],s.weapon===3?'#ff9e35':'#ffc95a');path([[0,-p*1.35],[p*.25,-p*.26],[p*.7,-p*.52],[p*.28,p*.15],[0,p*.4],[-p*.23,p*.12],[-p*.60,-p*.40],[-p*.22,-p*.19]],'#ffffd7');if(s.weapon===3||s.weapon===2){roundedRing(0,-4,p*.83,p*.37,'#ffcc7f',1.7);for(let i of [-1,1])line(i*p*.5,-p*.15,i*p*1.6,-p*.74,'#ffdc90',2);}g.restore();}
 }
 function guard(s){
   if(!s.guard||s.phase==='lost'||s.phase==='won')return;
   for(let l=0;l<3;l++){const hp=s.guards[l];if(!hp)continue;
   const x=X(l,1),y=guardY(),appear=clamp((s.t-s.guardAt[l])/.28,0,1),hit=clamp(1-(s.t-s.guardHitAt[l])/.21,0,1),sz=(.78+.22*ease(appear))*(1+hit*.08);
   g.save();g.globalAlpha=Math.max(.2,appear);shadow(x,y+23,105,.55);roundedRing(x,y+22,52,13,hit?'#fff8cb':'#d6b976',hit?4:2.2);
   sprite('barrier',x,y,104*sz,74*sz,{rot:reduced?0:Math.sin(s.t*34)*hit*.08});
   if(hit>.1){g.globalAlpha=hit*.85;line(x-43,y-21,x+43,y+12,'#fff4c9',5);g.globalAlpha=1;}
   numberPlate(hp,x+40,y-37,26,'barrier',hit);jp('ガード',x-10,y-40,15,'#fff0c4','center',4);
   for(let j=0;j<s.maxGuard;j++){let px=x-24+j*16;path([[px+3,y+24],[px+15,y+24],[px+11,y+32],[px,y+32]],j<hp?'#f0d68c':'#34414a','#c2a46d',.7);}g.restore();}
 }
 function shock(e,u,x,y,wide){
   // Expanding layered hot core, soot edge and radial debris. The backdrop never
   // moves, and global lighting is a brief low-opacity tint limited to combat space.
   const reach=wide?Math.max(W*1.4,H*.84):Math.max(W*.72,H*.43),r=22+reach*ease(u),ry=r*(wide?.87:.66),front=1-u;
   if(u<.23){const k=1-u/.23,glow=g.createRadialGradient(x,y,4,x,y,(wide?163:79)*(1+u*1.5));glow.addColorStop(0,'#fffcec');glow.addColorStop(.22,'#ffdc84');glow.addColorStop(.55,'#f18d36ad');glow.addColorStop(1,'#ff522500');g.save();g.globalAlpha=(wide?.84:.58)*k;g.fillStyle=glow;g.fillRect(0,92,W,Math.max(1,Y(1)-92));g.restore();}
   if(wide&&u<.16&&!reduced){g.save();g.globalAlpha=.16*(1-u/.16);g.fillStyle='#ffdb8b';g.fillRect(0,104,W,Math.max(1,Y(1)-104));g.restore();}
   // Stylized flame petals and inked orange/gold shock front; crisp cel edges.
   if(u<.56){const t=clamp(u/.56,0,1),pr=(wide?28:16)+(wide?105:58)*ease(t),pts=[];for(let j=0;j<28;j++){let a=j*Math.PI/14,k=(j%2===0?1:.53)+.10*Math.sin(j*8.2+u*6);pts.push([x+Math.cos(a)*pr*k,y+Math.sin(a)*pr*.78*k]);}g.save();g.globalAlpha=(wide?.64:.45)*(1-t);path(pts,'#c7542e','#e9873c',2);path(pts.map(([px,py])=>[x+(px-x)*.76,y+(py-y)*.76]),'#ffae47','#ffd492',1.5);path(pts.map(([px,py])=>[x+(px-x)*.40,y+(py-y)*.40]),'#ffefba');g.restore();}
   g.save();g.globalAlpha=(wide?.89:.68)*front;roundedRing(x,y,r,ry,'#492c23',wide?20*front+3:9*front+1);roundedRing(x,y,r*.96,ry*.96,'#ff7c30',wide?13*front+2:6*front+1);roundedRing(x,y,r*.92,ry*.92,'#fff1ba',wide?5*front+1:2.6*front+1);
   if(wide){roundedRing(x,y,r*.70,ry*.70,'#f4b368',7*front+1);roundedRing(x,y,r*.53,ry*.53,'#ffe7a2',2.4*front+1);}
   const spokes=wide?18:9;for(let j=0;j<spokes;j++){const a=j*Math.PI*2/spokes+.14,k=.52+.08*Math.sin(j*7);line(x+Math.cos(a)*r*k,y+Math.sin(a)*ry*k,x+Math.cos(a)*r*1.07,y+Math.sin(a)*ry*1.06,'#ffe8ac',(wide?5:2.4)*front+.6);}
   g.restore();if(wide&&u<.70){g.save();g.globalAlpha=Math.min(1,(.70-u)*2.6);txt(e.type==='bossDown'?'BOSS BURST!!':'EXPLOSION!!',clamp(x,122,268),clamp(y-45-u*28,147,Y(1)-92),32,'#ffdc88','center','Z231Display',5);g.restore();}
 }
 function fx(s){effects=effects.filter(e=>s.t-e.t<e.duration);const latestBlastResult=[...effects].reverse().find(e=>e.type==='blastResult');
   for(let e of effects){let u=clamp((s.t-e.t)/e.duration,0,1),x=X(e.lane??1,e.p??1),y=Y(e.p??1)-22;g.save();g.globalAlpha=(1-u)**.8;switch(e.type){
      case 'hit':{let r=8+14*u;path([[x,y-r*1.4],[x+r*.24,y-r*.26],[x+r*1.15,y-r*.6],[x+r*.5,y],[x+r*.72,y+r*.89],[x+r*.08,y+r*.37],[x-r*.2,y+r*1.12],[x-r*.33,y+r*.29],[x-r*1.15,y+r*.12],[x-r*.36,y-r*.28]],'#ffce75');path([[x,y-r*.85],[x+r*.25,y-r*.1],[x+r*.74,y-r*.28],[x+r*.2,y+r*.15],[x,y+r*.48],[x-r*.2,y+r*.12],[x-r*.65,y],[x-r*.2,y-r*.18]],'#fff8ce');break;}
      case 'caseHit':{let r=9+19*ease(u);roundedRing(x,y-11,r,r*.65,'#ffe4a1',3*(1-u)+.5);for(let j=0;j<5;j++){let a=j*Math.PI*.40+.16;line(x+Math.cos(a)*r*.28,y-11+Math.sin(a)*r*.28,x+Math.cos(a)*r,y-11+Math.sin(a)*r,'#fff2ce',2*(1-u)+.5);}break;}
      case 'armorHit':{let r=18+26*ease(u);roundedRing(x,y-27,r,r*.58,'#e5e9df',5*(1-u)+1);txt('ARMOR',x,y-53-u*10,19,'#e7ded0','center','Z231Display',3);break;}
      case 'armorBreak':{let r=24+120*ease(u);roundedRing(x,y-48,r,r*.65,'#fff1bc',6*(1-u)+1);for(let j=0;j<8;j++){let a=j*Math.PI/4;path([[x+Math.cos(a)*r-8,y-48+Math.sin(a)*r*.50],[x+Math.cos(a)*r+9,y-53+Math.sin(a)*r*.50],[x+Math.cos(a)*r,y-35+Math.sin(a)*r*.50]],'#d3b47c','#ffe6a7',1);}txt('ARMOR BREAK!',clamp(x,99,291),Math.max(137,y-84-u*20),31,'#ffe3a1','center','Z231Display',4);break;}
      case 'bossKnockback':{let r=15+44*ease(u);roundedRing(x,y,r,r*.42,'#f4d49a',3.5*(1-u)+1);for(let j=0;j<4;j++)line(x-38+j*25,y+38,x-31+j*25,y+5-r*.48,'#ffbb75',3*(1-u)+.5);break;}
      case 'bossWeak':txt('WEAK POINT!',195,clamp(y-64-u*12,140,Y(1)-52),29,'#ffeba9','center','Z231Display',4);break;
      case 'bossEvade':txt('DODGE!',heroX(e.lane),Y(1)-62-u*18,27,'#c2ffd1','center','Z231Display',4);break;
      case 'bossAttackHit':{const yy=e.damage?heroY()-69:guardY(),r=16+100*ease(u);roundedRing(X(e.lane,1),yy,r,r*.43,'#fe7344',8*(1-u)+1);break;}
      case 'bossImpact':{const yy=e.guard?guardY():e.player?heroY()-69:Y(1),rr=17+64*ease(u);g.globalAlpha=(1-u)*.93;roundedRing(X(e.lane,1),yy,rr,rr*.53,'#ff7041',7*(1-u)+1);roundedRing(X(e.lane,1),yy,rr*.78,rr*.42,'#ffe7b3',3);for(let j=0;j<7;j++){let a=j*Math.PI*2/7,dx=Math.cos(a),dy=Math.sin(a);line(X(e.lane,1)+dx*rr*.35,yy+dy*rr*.21,X(e.lane,1)+dx*rr,yy+dy*rr*.61,'#fff0ae',3); }break;}
      case 'drumBlast':shock(e,u,x,y,true);break;
      case 'barrierBreak':{let r=10+48*ease(u);roundedRing(x,y,r,r*.48,'#f4cf90',4);for(let j=0;j<6;j++){let a=j*Math.PI/3;line(x+Math.cos(a)*r*.3,y+Math.sin(a)*r*.18,x+Math.cos(a)*r,y+Math.sin(a)*r*.55,'#fff3c2',3*(1-u)+1);}txt('BREAK!',x,y-38-u*16,20,'#ffe5a6','center','Z231Display',3);break;}
      case 'guardEquip':{let hx=X(e.lane,1),hy=guardY(),k=ease(clamp(u*2.5,0,1));if(u<.55){let tx=lerp(x,hx,k),ty=lerp(y,hy,k);line(x,y,tx,ty,'#ffcb6488',8);line(x,y,tx,ty,'#fff3c7',2.5);sprite('barrier',tx,ty,90,66,{alpha:1-u});}roundedRing(hx,hy+12,17+70*ease(u),10+23*u,'#f6d17d',4);txt('GUARD GET!',clamp(hx,76,314),hy-73-u*18,24,'#ffe6a5','center','Z231Display',4);break;}
      case 'guardHit':{let hx=X(e.lane,1),hy=guardY(),r=18+72*ease(u);roundedRing(hx,hy+2,r,r*.57,'#ffe4a2',5*(1-u)+1);for(let j=0;j<5;j++){let a=Math.PI+j*Math.PI/4;line(hx+Math.cos(a)*r*.45,hy+Math.sin(a)*r*.28,hx+Math.cos(a)*r,hy+Math.sin(a)*r*.61,'#ffedba',3.4*(1-u)+1);}txt('GUARD!',clamp(hx,54,336),hy-63-u*19,27,'#fff0b7','center','Z231Display',4);break;}
      case 'guardShatter':{let hx=X(e.lane,1),hy=guardY(),r=20+95*ease(u);roundedRing(hx,hy,r,r*.51,'#ffb57c',5*(1-u)+1);for(let j=0;j<6;j++){let angle=j*Math.PI/3,dx=Math.cos(angle)*r,dy=Math.sin(angle)*r*.61;path([[hx+dx-7,hy+dy+2],[hx+dx+4,hy+dy-9],[hx+dx+13,hy+dy+6]],'#e5b76e','#fff1bd',.7);}txt('GUARD BREAK',clamp(hx,76,314),hy-70-u*16,20,'#ffd39e','center','Z231Display',4);break;}
      case 'pierce':{let r=5+26*ease(u);roundedRing(x,y,r*.63,r,'#a6f6ed',3*(1-u)+.6);line(x,y+r,x,y-r*1.7,'#e3ffff',2.5*(1-u)+.5);break;}
      case 'bossCharge':{let r=40+58*ease(u);roundedRing(x,y,r,r*.44,'#ff7b48',5*(1-u)+.8);for(let j=0;j<4;j++){line(x-34+j*23,y-r*.62,x-28+j*23,y+r*.4,'#f9a84f',3*(1-u)+.5);}break;}
      case 'caseBreak':{let r=15+75*ease(u);roundedRing(x,y-10,r,r*.58,'#ffd081',6*(1-u)+1);roundedRing(x,y-10,r*.73,r*.44,'#fff6d1',3*(1-u)+.4);for(let j=0;j<9;j++){let a=j*Math.PI*2/9+.19,xx=x+Math.cos(a)*r,yy=y-10+Math.sin(a)*r*.62;path([[xx-5,yy-6],[xx+8,yy-3],[xx+3,yy+6],[xx-6,yy+4]],j%3?'#e8b374':'#606d75','#181c20',1);}if(u<.3){g.globalAlpha*=.8;roundedRing(x,y-12,r*.37,r*.28,'#fffbe0',8*(1-u/.3)+1);}txt('0',x,y-57-u*19,33,'#fff9cc','center','Z231Display',4);txt('BREAK!',x,y+9-u*13,20,'#ffc26f','center','Z231Display',4);break;}
      case 'kill':{let r=8+37*ease(u)*(e.weapon===3?1.4:1);roundedRing(x,y,r,r*.57,'#ffd08c',3.4*(1-u)+.6);if(e.chain>=2&&e.chain%2===0)txt(e.chain+' HIT',x,y-35-u*15,15,'#ffe298','center','Z231Display',3);break;}
      case 'blast':shock(e,u,x,y,false);break;
      case 'blastResult':{if(e!==latestBlastResult)break;let size=e.source==='drum'?32:25,yy=clamp(H*.52-u*14,255,Y(1)-45);if(e.source==='bossDetonation'){txt('ALL CLEAR',195,yy-12,38,'#ffe6a8','center','Z231Display',5);jp('残敵全滅　'+e.killed+'体',195,yy+20,20,'#fff2c6','center',4);}else txt('×'+e.killed+'  BLOW AWAY',195,yy,size,'#ffe7b0','center','Z231Display',5);break;}
      case 'eliteArrival':{const xx=X(e.lane,0),yy=H*.30;g.globalAlpha=.95*(1-u);path([[xx-47,yy-19],[xx+47,yy-19],[xx+39,yy+19],[xx-55,yy+19]],'#251b17','#ff9860',2);jp('強化感染体接近',xx,yy,16,'#ffddaa','center',3);break;}
      case 'horde':{let yy=112+u*17,gap=14;g.globalAlpha*=.9;path([[99,yy],[291,yy],[282,yy+32],[91,yy+32]],'#261a12','#da984a',1.2);txt('HORDE APPROACHING',191,yy+9,16,'#ffca82');jp('ゾンビの群れ',191,yy+23,11,'#fff0d4');break;}
      case 'damage':{roundedRing(x,Y(1),16+72*ease(u),8+12*u,'#ff6b40',3.8);jp((e.reason==='bossAttack'?'被弾':'突破')+' −'+e.amount,x,Y(1)-21-u*34,18,'#ff704c','center',4);break;}
      case 'upgrade':case 'heal':{let col=e.type==='heal'?'#a6ffd4':'#ffe184',hx=heroX(s.visualLane);
       if(e.type==='upgrade'){const z=ease(Math.min(1,u*3)),px=lerp(x,hx,z),py=lerp(y-12,heroY()-76,z),tail=Math.max(0,z-.28);line(lerp(x,hx,tail),lerp(y-12,heroY()-76,tail),px,py,'#ffbe5c8a',11);line(lerp(x,hx,tail),lerp(y-12,heroY()-76,tail),px,py,'#fff6ca',2.8);if(u<.4)txt('GET!',px,py-15,19,col,'center','Z231Display',3);}
       roundedRing(hx,Y(1)-2,28+41*ease(u),10+14*u,col,5);for(let j=0;j<5;j++){let xx=hx-35+j*17;line(xx,Y(1)-4,xx,Y(1)-32-u*62,col,3);}if(e.type==='heal'){let k=ease(clamp(u*2.7,0,1)),px=lerp(x,hx,k),py=lerp(y,heroY()-92,k);line(x,y,px,py,'#9af3caa0',7);roundedRing(px,py,13+5*u,13+5*u,'#d0ffe4',2.4);txt(e.amount?'LIFE +'+e.amount:'LIFE FULL',clamp(hx,78,312),Y(1)-74-u*22,25,col,'center','Z231Display',4);}break;}
      case 'bossDown':shock(e,u,x,y,true);break;
   }g.restore();}
   particles=particles.filter(p=>s.t-p.t<p.life);for(let p of particles){let age=s.t-p.t,u=clamp(age/p.life,0,1),x=p.x+p.dx*age,y=p.y+p.dy*age+(p.debris?180:85)*age*age,z=p.sz*(1-u*.7);g.save();g.globalAlpha=1-u;g.translate(x,y);g.rotate(p.r+age*7);if(p.debris&&p.heavy)path([[-z*.6,-z*.8],[z*.85,-z*.45],[z*.62,z*.6],[-z*.38,z*.7]],p.color,'#ffbe65',1.2);else path([[0,-z*1.1],[z*.69,0],[0,z*.62],[-z*.45,z*.06]],p.color);g.restore();}
   let d=s.t-dmg;if(d<.34){let gr=g.createLinearGradient(0,H*.6,0,H);gr.addColorStop(0,'#ee4b2000');gr.addColorStop(1,'rgba(230,48,18,'+(1-d/.34)*.38+')');g.fillStyle=gr;g.fillRect(0,H*.6,W,H*.4);}
 }
 function hud(s,duration){
   let plate=art.hud;if(plate){g.drawImage(plate,0,0,390,66);}
   else path([[0,0],[390,0],[390,46],[366,61],[24,61],[0,46]],'#17212a','#d99352',1.6);
   txt('STAGE '+(s.stage+1)+'/3',53,23,16,'#f4d6a3');
   jp(Z.NAMES[s.stage],53,38,s.stage===2?9.5:11,'#fcf0d5');
   txt(s.bossSeen&&!s.bossDead?'BOSS':String(Math.max(0,Math.ceil(duration-s.stageT))).padStart(2,'0'),195,32,s.bossSeen&&!s.bossDead?29:36,s.bossSeen&&!s.bossDead?'#ffb47b':'#fff2c4','center','Z231Display',1.2);
   jp('撃破',316,23,10,'#e9cf9e');
   txt(String(s.kills).padStart(3,'0'),316,39,22,'#ffedce');
   // Independent tactical readout: real variable life segments, no decorative fake button.
   path([[16,65],[380,65],[369,87],[5,87]],'#10161de9','#a87043',1);
   txt('LIFE',16,76,12,'#f7dcb6','left');
   for(let j=0;j<s.maxHp;j++){const x=52+j*17,y=70;path([[x+3,y],[x+15,y],[x+11,y+12],[x,y+12]],j<s.hp?(s.hp<=2?'#fa7347':'#ebc478'):'#39424b',j<s.hp?'#ffe6a4':'#54575a',.55);}
   txt('Lv.'+(s.weapon+1),185,76,14,'#f1b872','left');jp(Z.WEAPONS[s.weapon].name,231,76,14,'#fff0cd','left');
   if(s.bossSeen&&!s.bossDead){const y=90,armor=s.bossArmor>0,weak=s.bossWeakUntil>s.t,split=armor||weak;path([[29,y],[365,y],[355,y+17],[17,y+17]],'#13181b','#d5a45f',1);g.fillStyle='#b64429';g.fillRect(37,y+4,(split?208:316)*clamp(s.bossHP/Math.max(1,s.bossMaxHP),0,1),9);txt('BOSS  '+s.bossHP+' / '+s.bossMaxHP,split?140:195,y+9,14,'#ffedbb','center','Z231Display',2);if(split){line(251,y+1,251,y+16,'#9b8969',1);if(armor){g.fillStyle='#b4bfc0';g.fillRect(255,y+4,96*clamp(s.bossArmor/s.bossArmorMax,0,1),9);txt('ARMOR '+s.bossArmor,304,y+9,13,'#fff0d2','center','Z231Display',2);}else txt('WEAK POINT',304,y+9,13,'#fff1a0','center','Z231Display',2);}}
 }
 function cinematic(s){let t=s.t;
   if(s.phase==='ready'){let u=clamp(s.phaseT/1.50,0,1);g.save();g.globalAlpha=Math.min(1,(1-u)*3.5);path([[0,H*.41],[390,H*.35],[390,H*.53],[0,H*.59]],'#111a23e5');line(0,H*.41,390,H*.35,'#f2b866',3);line(0,H*.59,390,H*.53,'#f2b866',3);txt('MISSION',195,H*.43,47,'#ffdd93','center','Z231Display',2);jp('左右フリック・タップ  ／  自動射撃',195,H*.48,17,'#fff3d8','center',3);jp('武器箱を撃ち壊して強化',195,H*.53,16,'#ffdb93','center',3);g.restore();}
   if(s.phase==='active'&&s.stage===0&&s.stageT<4.6&&!radio){let a=clamp((4.6-s.stageT)/1.3,0,1);g.save();g.globalAlpha=a;let y=H*.94;txt('◀',55,y,19,'#ffe29b','center','Z231Display',2);jp('フリック・レーンタップ',195,y,14,'#fff2cd','center',3);txt('▶',335,y,19,'#ffe29b','center','Z231Display',2);g.restore();}
   // Destination cards replace the former generic defense-success plates.
   if(s.phase==='transition'){destination(s);return;}
   const panelY=clamp(H*.22,142,185);
   // Keep the approved upgrade cut-in independent from the removed generic stage banner.
   const a=t-upgradeAt;if(a>=0&&a<1.25&&s.phase==='active'){let k=Math.min(1,a/.12,(1.25-a)/.20),xx=lerp(390,315,ease(a*5.7)),y=panelY;g.save();g.globalAlpha=k;path([[0,y+12],[390,y-25],[390,y+58],[0,y+90]],'#10171ef2','#e4a74e',1.5);for(let j=0;j<4;j++)line(j*100,y+87-(j*100)*.09,j*100+23,y+63-(j*100)*.09,'#f5ba65',2);sprite('cutin',xx,y+68,140,122,{anchor:'foot'});txt('WEAPON UPGRADE',17,y+26,20,'#f8c979','left','Z231Display',2);jp(upgradeName,17,y+57,24,'#fff2c5','left',3);g.restore();}
   let w=t-bossActionAt;if(w>=0&&w<bossActionDuration&&s.phase==='active'&&s.dangerLanes?.length){const txts={shieldRush:'突進注意！ 左右へ回避',sidestep:'二列突進！ 安全列へ',groundBurst:'爆撃注意！ 安全列へ'};let yy=107;g.save();g.globalAlpha=Math.min(1,w/.09,(bossActionDuration-w)/.18);jp(txts[bossAction]||'危険',195,yy+14,18,'#ffd1a0','center',4);g.restore();}
   let q=t-bossFlash;if(q>=0&&q<1.48){let k=Math.min(1,q/.12,(1.48-q)/.30);g.save();g.globalAlpha=k;let y=H*.29;path([[0,y-17],[390,y-45],[390,y+43],[0,y+72]],'#151319eb','#f9a64c',2);for(let i=0;i<5;i++)line(i*90-30,y+57,i*90,y+20,'#e68c3e',6);txt('DANGER',195,y+4,52,'#ffb266','center','Z231Display',4);jp((bossName||'ボス')+'　接近',195,y+39,21,'#fff0d3','center',4);g.restore();}
 }
 // Dedicated full-screen CGs, not a result overlay. The three beats form one
 // continuous final-boss introduction -> imminent collapse -> self-detonation.
 function fillScreen(n,zoom=1,dx=0,dy=0){const i=asset(n);if(!i)return false;const k=Math.max(W/i.naturalWidth,H/i.naturalHeight)*zoom,dw=i.naturalWidth*k,dh=i.naturalHeight*k;g.drawImage(i,(W-dw)/2+dx,(H-dh)/2+dy,dw,dh);return true;}
 function destination(s){
  const t=s.phaseT,u=clamp(t/Z.TRANSITION,0,1),n=s.stage+1,edge=n===1?'#8bebeb':'#ffd098';g.save();
  g.fillStyle='#0a0c10';g.fillRect(0,0,W,H);
  if(!fillScreen('route'+n,reduced?1:1.02+.045*u))scene('street'+n);
  const fade=Math.min(1,t/.38,(Z.TRANSITION-t)/.46);g.globalAlpha=1;
  const shade=g.createLinearGradient(0,H*.33,0,H);shade.addColorStop(0,'#080b1100');shade.addColorStop(.66,'#080b1199');shade.addColorStop(1,'#080b11f5');g.fillStyle=shade;g.fillRect(0,H*.33,W,H*.67);
  const a=clamp((t-.35)/.4,0,1);g.globalAlpha=a;const y=H*.68,x=25;
  // restrained angular editorial title, legible over the destination illustration
  line(x,y-31,W-x,y-31,edge,1);line(x,y-31,x+49,y-31,edge,4);
  txt('SECTOR  0'+(n+1),x,y-13,20,edge,'left','Z231Display',1);
  jp(n===1?'地下通路':'崩壊した大通り',x,y+24,n===1?37:30,'#fffaee','left',3);
  jp(n===1?'地下から次の区画へ':'指定区画・最終地点',x,y+56,13,'#d8e2dc','left',2);
  g.globalAlpha=1;if(fade<1){g.fillStyle='rgba(6,8,12,'+(1-fade)+')';g.fillRect(0,0,W,H);}g.restore();
 }
 function radioPanel(s){
  if(!radio)return;const ai=radio.speaker==='AI',age=s.t-radio.started,remaining=radio.until-s.t;if(remaining<=0)return;
  const col=ai?'#8be7ee':'#f2d39d',y=H-103,x=14,w=362,h=82;
  g.save();g.globalAlpha=Math.min(1,age/.12,remaining/.15);g.translate(0,reduced?0:Math.max(0,1-age/.15)*8);
  path([[x,y+10],[x+10,y],[x+w-7,y],[x+w,y+7],[x+w,y+h-10],[x+w-10,y+h],[x,y+h]],'#081116f0',col,1.2);
  line(x+12,y+1,x+72,y+1,col,3);line(x+65,y+25,x+w-12,y+25,col+'69',.7);
  if(ai){roundedRing(x+36,y+43,23,23,col,1.2);roundedRing(x+36,y+43,18,18,'#8be7ee77',.7);for(let j=0;j<7;j++){const z=reduced?7:3+Math.abs(Math.sin(age*12+j*1.3))*13;line(x+18+j*6,y+43-z,x+18+j*6,y+43+z,col,2);}}
  else sprite('cutin',x+34,y+79,76,73,{anchor:'foot'});
  txt(ai?'AI  /  LINK':'おじさん',x+71,y+14,13,col,'left',ai?'Z231Display':'Z231JP',1);
  const breaks={
   'ai-start':['指定区画の感染者を','排除してください。'],start:['さっさと終わらせて、','ゆいの元へ帰るぞ！'],
   'ai-next1':['次は地下通路へ','進んでください。'],next1:['了解。先へ進むぞ。'],
   'ai-next2':['最後の区画、大通りへ','進んでください。'],
   'ai-boss1':['重装感染者を','確認しました。'],'ai-boss2':['高速変異体が','接近しています。'],
   'ai-boss3':['最後の感染者群です。','巨大変異体を確認。'],boss3:['これで最後だ！','ゆい、待ってろ！'],
   'ai-charge':['危険です。','離れてください！']};
  const chars=Array.from(radio.line),max=16;let rows=breaks[radio.key];if(!rows){rows=[];while(chars.length)rows.push(chars.splice(0,max).join(''));}
  const fs=rows.length>2?14:17,lh=rows.length>2?15:21;rows.forEach((str,j)=>jp(str,x+70,y+(rows.length===1?49:37)+j*lh,fs,'#fffbf1','left',1.2));
  g.restore();
 }
 function finalEntrance(s){
  const t=s.phaseT,u=clamp(t/Z.FINAL_INTRO,0,1),k=ease(clamp(t/.65,0,1));g.save();
  g.fillStyle='#08080c';g.fillRect(0,0,W,H);
  // Original full-size portrait art, with a slow camera push and one impact.
  if(!fillScreen('finalArrival',reduced?1:1.04+.075*u,reduced?0:Math.sin(t*16)*2*(1-k),0)){scene('street2');sprite('boss',195,H*.77,340,H*.75,{anchor:'foot'});}
  let veil=g.createLinearGradient(0,H*.58,0,H);veil.addColorStop(0,'#07080a00');veil.addColorStop(1,'#08070dec');g.fillStyle=veil;g.fillRect(0,H*.58,W,H*.42);
  const a=Math.min(1,Math.max(0,(t-.28)/.30));g.globalAlpha=a;
  // Angular title reveal on the lower third; no reused ordinary DANGER panel.
  let yy=H*.78,x=lerp(-440,0,ease(clamp((t-.25)/.44,0,1)));
  path([[x-8,yy-51],[x+390,yy-78],[x+390,yy+83],[x-8,yy+112]],'#100c12ed','#ffa147',2.5);
  for(let i=0;i<5;i++)line(x+17+i*72,yy+99,x+66+i*72,yy+60,'#ff9a456a',3);
  txt('FINAL BOSS',195,yy-8,47,'#ffcf8c','center','Z231Display',4);jp('巨大変異体',195,yy+48,29,'#fff2be','center',4);
  g.globalAlpha=1;if(t<.20){g.fillStyle='rgba(255,219,163,'+(.32*(1-t/.2))+')';g.fillRect(0,0,W,H);}
  if(u>.90){g.fillStyle='rgba(8,7,11,'+(.65*(u-.90)/.10)+')';g.fillRect(0,0,W,H);}
  g.restore();
 }
 function finalCharge(s){
  let u=clamp(s.phaseT/Z.FINAL_CHARGE,0,1),a=s.finalBoss||{lane:1,p:.4},sz=sizeEnemy({...a,size:Z.FOES.boss.size}),x=X(a.lane,a.p),y=Math.max(Y(a.p),152+sz)-sz*.56;
  let shade=g.createRadialGradient(x,y,18,x,y,Math.max(W,H)*.66);shade.addColorStop(0,'#ffb34705');shade.addColorStop(.45,'#22141429');shade.addColorStop(1,'#08070dd9');g.fillStyle=shade;g.fillRect(0,0,W,H);
  const r=12+110*ease(u),light=g.createRadialGradient(x,y,0,x,y,r);light.addColorStop(0,'#fff1bb');light.addColorStop(.32,'#ff9d48dc');light.addColorStop(1,'#f4432000');
  g.save();g.globalAlpha=.32+.64*u;g.fillStyle=light;g.fillRect(x-r,y-r,r*2,r*2);
  for(let j=0;j<8;j++){const angle=j*Math.PI/4+u*.6;line(x,y,x+Math.cos(angle)*r*(.65+u*.45),y+Math.sin(angle)*r,'#fff0ad',1.5+u*2);}
  g.restore();
 }
 function finalExplosion(s){
  const t=s.phaseT,u=clamp(t/Z.FINAL_BLAST,0,1);g.save();g.fillStyle='#120908';g.fillRect(0,0,W,H);
  if(!fillScreen('finalBurst',reduced?1:1.025+.04*ease(u),reduced?0:Math.sin(t*42)*4*(1-u),0)){
   scene('street2');const x=heroX(s.visualLane),y=heroY()-80;sprite('hero'+s.weapon,x,y+90,145,200,{anchor:'foot',alpha:1-u});}
  // A single bright flash, then hold the illustrated uncle being caught in the
  // blast; finish in true black so the grief shot can open without score text.
  if(t<.24){let q=1-t/.24;g.fillStyle='rgba(255,244,201,'+((reduced?.35:.86)*q)+')';g.fillRect(0,0,W,H);}
  if(u>.73){g.fillStyle='rgba(7,6,9,'+clamp((u-.73)/.27,0,1)+')';g.fillRect(0,0,W,H);}
  g.restore();
 }
 function terminal(s){
  if(s.phase==='won'){g.fillStyle='#08070a';g.fillRect(0,0,W,H);return;}
  let u=clamp(s.phaseT/1.25,0,1);g.save();
  // Death before the final boss also enters the story directly, without a result card.
  if(!fillScreen('defeat'))scene('street'+s.stage);
  g.fillStyle='rgba(7,6,10,'+ease(clamp((u-.18)/.82,0,1))+')';g.fillRect(0,0,W,H);g.restore();
 }
 function render(e){
   let s=e.state;lastT=s.t;if(lastStage!==s.stage){lastStage=s.stage;}
   g.setTransform(cv.width/W,0,0,cv.height/H,0,0);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.fillStyle='#172129';g.fillRect(0,0,W,H);
   if(s.phase==='finalIntro'){finalEntrance(s);radioPanel(s);return;}
   if(s.phase==='finalBlast'){finalExplosion(s);return;}
   if(s.phase==='won'||s.phase==='lost'){terminal(s);return;}
   floor(s);const labels=[];for(let a of [...e.enemies].filter(a=>!a.dead).sort((a,b)=>a.p-b.p)){let label=enemy(a,s.t);if(label)labels.push(label);}for(let c of e.corpses)corpse(c);guard(s);for(let b of e.shots)bullet(b);if(s.phase!=='finalDying')enemyLabels(labels,s);for(let a of e.pickups)if(s.phase!=='finalDying')pickup(a,s.t);hero(s);incomingStrike(labels,s);fx(s);if(s.phase!=='finalDying'){hud(s,e.duration);cinematic(s);}if(s.phase==='active')bossLabels(labels,s);
   if(s.phase==='finalDying')finalCharge(s);radioPanel(s);
 }
 resize();return{resize,render,ev,setRadio(c){radio=c;},get height(){return H;},get dimensions(){return{w:W,h:H,dpr}},muzzle};
}
w.Zombie231Draw={create,preload,progress,total,stream,art};
})(window);
