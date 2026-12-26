/* Tower Break (rev227): original 2D layouts + actual Matter.js rigid bodies. */
(function(root,factory){if(typeof module==='object')module.exports=factory(require('./vendor/matter.min.js'));else root.Tower227=factory(root.Matter);})(typeof window==='undefined'?globalThis:window,function(M){
'use strict';
const W=390, STEP=1000/120, NAMES=['JEWEL PALACE','IRON FOUNDRY','CROWN FORTRESS','FALLING VAULT','HEART CITADEL'], JP=['宝石の宮殿','鋼鉄の炉','空中王冠要塞','天空大崩落','終極ハート城'], BUDGET=[[10,11],[11,12],[11,12],[10,11],[11,12]], LIMIT=43;
const MAT={glass:{hp:2,density:.0017,hard:.36},steel:{hp:4,density:.0048,hard:.56},stone:{hp:3,density:.0035,hard:.48},crown:{hp:12,density:.0055,hard:.48},orb:{hp:10,density:.0065,hard:.54}};
let id=0;const clamp=(a,b,c)=>Math.max(b,Math.min(c,a));
// The same art coordinates drive both the controller and its fingertip.
const BODY247={width:210,bodyX:.51,bodyY:.84,tipX:.976,tipY:.254,aspect:1122/1402};
// Drag toward either side to turn immediately after a small directional dead zone;
 // hold the current orientation for vertical motion or touch jitter.
function facing248(x){
 let flip=x>W/2,peak=x;
 return{get flip(){return flip;},update(x){
  if(flip){peak=Math.min(peak,x);if(x-peak>=8){flip=false;peak=x;}}
  else{peak=Math.max(peak,x);if(peak-x>=8){flip=true;peak=x;}}
  return flip;
 }};
}
function bodyAim247(x,y,H,flip=x>W/2){
 const b=BODY247,w=b.width,h=w*b.aspect,sign=flip?-1:1;
 const dx=sign*w*(b.tipX-b.bodyX),dy=h*(b.tipY-b.bodyY);
 const tx=clamp(x+dx,3,W-3),ty=clamp(y+dy,100,H*.805-2);
 return{x:tx,y:ty,pose:{flip,width:w,bodyX:tx-dx,bodyY:ty-dy}};
}


// Stable thumb aiming: the target is directly above the grip, independent of
// sprite facing. Rotate the existing art around its exact fingertip so the
// lower-body grip stays beneath the touch instead of shifting it sideways.
const BODY249={...BODY247,bodyX:.74};
function bodyAim249(x,y,H,flip=x>W/2){
 const b=BODY249,w=b.width,h=w*b.aspect,sign=flip?-1:1;
 const dx=w*(b.tipX-b.bodyX),dy=h*(b.bodyY-b.tipY),rise=Math.hypot(dx,dy);
 const tx=clamp(x,3,W-3),ty=clamp(y-rise,100,H*.805-2);
 return{x:tx,y:ty,pose:{flip,width:w,angle:-sign*Math.atan2(dx,dy),bodyX:tx,bodyY:ty+rise}};
}


// Hold the far end of the outermost drill curl of the approved action art.
// Hair and fingertip are fixed points of the original, upright sprite.
const HAIR250={...BODY247,hairX:.104,hairY:.932};
function hairAim250(x,y,H,flip=x>W/2){
 const b=HAIR250,w=b.width,h=w*b.aspect,sign=flip?-1:1;
 const dx=sign*w*(b.tipX-b.hairX),dy=h*(b.tipY-b.hairY);
 const tx=clamp(x+dx,3,W-3),ty=clamp(y+dy,100,H*.805-2);
 return{x:tx,y:ty,pose:{flip,width:w,angle:0,bodyX:tx-dx,bodyY:ty-dy}};
}

// A smaller upright sticker leaves the actual touch below the outer curl.
// Mouse keeps the hair grip; touch puts it outside the art with a clear gap.
const HAIR252={...HAIR250,width:HAIR250.width*.85};
function hairAim252(x,y,H,flip=x>W/2,pointerType='mouse'){
 const b=HAIR252,w=b.width,h=w*b.aspect,sign=flip?-1:1;
 const dx=sign*w*(b.tipX-b.hairX),dy=h*(b.tipY-b.hairY);
 const rise=-dy;
 // Keep even the bottom-most breakable support reachable on short screens.
 const gap=pointerType==='touch'?Math.min(38,Math.max(0,H-H*.805-rise+1)):0;
 const tx=clamp(x+dx,3,W-3),ty=clamp(y+dy-gap,100,H*.805-2);
 return{x:tx,y:ty,pose:{flip,width:w,angle:0,bodyX:tx-dx,bodyY:ty-dy,touchGap:gap}};
}

// Direct independent aiming. No horizontal sprite or hair-grip transform.
function facing253(x){
 let flip=x<W/2;
 return{get flip(){return flip;},update(x){
  if(x<180)flip=true;else if(x>210)flip=false;
  return flip;
 }};
}
function directAim253(x,y,H,flip=x<W/2,pointerType='mouse'){
 const touch=pointerType==='touch',b=HAIR252;
 // The offset is vertical only. Leave sufficient space below the artwork
 // for a physical thumb, and keep the bottom of the tower reachable.
 const gap=touch?Math.min(136,H-H*.805-4):0;
 const width=touch?Math.min(b.width,(gap-30)/(b.aspect*(1-b.tipY))):b.width;
 const tx=clamp(x,3,W-3),ty=clamp(y-gap,100,H*.805-2);
 const dx=(flip?-1:1)*width*(b.tipX-b.hairX),dy=width*b.aspect*(b.tipY-b.hairY);
 return{x:tx,y:ty,pose:{flip,width,angle:0,bodyX:tx-dx,bodyY:ty-dy,touchGap:gap,pointerType,touchX:x,touchY:y}};
}

function build(stage,H,section=0){
 const e=M.Engine.create({enableSleeping:true,positionIterations:12,velocityIterations:10,constraintIterations:4});e.gravity.y=1.26;
 const floor=H*.805,base=floor-7,items=[],defs=[],maxH=(section?[387,418,422,430,446]:[367,386,423,435,445])[stage],sy=clamp((floor-103)/maxH,.82,1.52);
 const staticFloor=M.Bodies.rectangle(195,floor+29,550,58,{isStatic:true,friction:.77,restitution:.06,label:'floor'});M.Composite.add(e.world,staticFloor);
 const matBy={column:'glass',glassBeam:'glass',crown:'crown',steelColumn:'steel',steelBeam:'steel',orb:'orb',stone:'stone',gem:'glass',armor:'steel'};
 // Coordinates describe structural geometry from its actual support surface upwards.
 function obj(kind,x,below,w,h,core=false,extra=0){
  const hh=h*sy, y=base-(below+h/2)*sy, mat=matBy[kind],m=MAT[mat],type=kind==='orb'?'circle':'rect';
  // Circular object art and collision use same diameter in both axes.
  const actualH=type==='circle'?Math.min(w,hh):hh, actualY=type==='circle'?base-below*sy-actualH/2:y;
  const options={density:m.density,friction:.75,frictionStatic:1.6,frictionAir:.007,restitution:mat==='glass'?.07:.10,slop:.03,label:kind,sleepThreshold:24};
  let b=type==='circle'?M.Bodies.circle(x,actualY,actualH/2,options,32):M.Bodies.rectangle(x,actualY,w,actualH,options);
  const hp=m.hp+(core?extra+(stage===3?9:stage===4?15:0):0); const a={id:++id,b,kind,mat,x,y:actualY,w:type==='circle'?actualH:w,h:actualH,hp,maxHp:hp,weight:core?5:(w*actualH>4800?2:1),core,dead:false,touched:false,impact:-99,damageAt:-99,start:{x,y:actualY},rot:0};
  b.plugin.prop=a;items.push(a);defs.push({kind,x,below,w,h,core});M.Composite.add(e.world,b);return a;
 }
 // Actual rectangular support faces meet. Nothing is pinned or animated as a rigid stack.
 function pair(kind,c,below,w,h,spread){obj(kind,c-spread,below,w,h);obj(kind,c+spread,below,w,h);}
 function beam(kind,c,below,w,h){obj(kind,c,below,w,h);}
 if(section===0&&stage===0){
  // Left crystal spire and independently-supported right crown palace.
  pair('column',100,0,25,74,36);beam('glassBeam',100,74,108,27);
  pair('gem',100,101,45,43,28);beam('glassBeam',100,144,104,24);
  pair('column',100,168,24,62,35);beam('glassBeam',100,230,106,25);obj('gem',100,255,65,65);obj('stone',100,320,70,46);
  pair('column',285,0,27,84,58);beam('glassBeam',285,84,158,26);
  pair('gem',285,110,58,52,43);beam('glassBeam',285,162,153,25);
  pair('column',285,187,24,76,46);beam('glassBeam',285,263,127,27);
  obj('crown',285,290,139,68,true,3);
 }else if(section===0&&stage===1){
  // Massive steel gantry, a left outpost and right load-bearing towers; circular steel core rolls.
  obj('stone',61,0,74,49);obj('steelColumn',61,49,34,82);beam('steelBeam',61,131,85,25);
  obj('gem',61,156,66,62);obj('steelBeam',61,218,83,24);
  pair('steelColumn',247,0,34,101,94);beam('armor',247,101,236,30);
  pair('stone',247,131,68,54,72);beam('steelBeam',247,185,226,30);
  pair('steelColumn',247,215,30,78,67);beam('armor',247,293,187,26);
  obj('crown',247,319,105,68,true,4);
  obj('gem',115,0,27,45);obj('stone',374,0,26,42);
 }else if(section===0&&stage===2){
  // The final crown bridge: two independent pillars, glass fuse supports, a massive crown above.
  pair('steelColumn',194,0,30,90,133);pair('column',194,0,25,90,61);
  beam('armor',194,90,321,30);
  pair('stone',194,120,72,50,117);pair('gem',194,120,58,50,43);
  beam('steelBeam',194,170,306,30);
  pair('column',194,200,28,70,93);pair('steelColumn',194,200,30,70,34);
  beam('armor',194,270,259,28);
  obj('orb',81,298,70,62,true,4);obj('orb',307,298,70,62,true,4);
  beam('glassBeam',194,298,111,29);obj('crown',194,327,153,91,true,7);
  
 }else if(stage===0){
  // Inner jewel vault: a broad glass bridge on two towers; a huge suspended jewel crown.
  pair('column',194,0,29,86,132);pair('column',194,0,26,86,54);
  beam('glassBeam',194,86,320,26);
  pair('gem',194,112,67,64,110);pair('gem',194,112,65,64,36);
  beam('glassBeam',194,176,304,27);
  pair('column',194,203,28,79,98);pair('steelColumn',194,203,25,79,37);
  beam('armor',194,282,289,27);
  obj('orb',57,309,66,66,true,6);obj('crown',194,309,144,75,true,9);obj('orb',331,309,66,66,true,6);
 }else if(stage===1){
  // Foundry furnace: distinct thick steel arch, two rolling cores, central jeweled load.
  pair('steelColumn',195,0,38,107,137);pair('steelColumn',195,0,34,107,50);
  beam('steelBeam',195,107,328,35);
  pair('stone',195,142,73,64,109);obj('stone',195,142,76,64);
  beam('armor',195,206,290,31);
  pair('steelColumn',195,237,31,94,99);pair('column',195,237,27,94,38);
  beam('steelBeam',195,331,282,28);
  obj('orb',90,359,80,64,true,9);obj('orb',300,359,80,64,true,9);
  obj('crown',195,359,87,56,true,4);
 }else if(stage===2){
  // Last vault: four massive load-bearing pillars, golden double beams and the ultimate crown.
  pair('steelColumn',195,0,37,104,143);pair('column',195,0,28,104,59);
  beam('armor',195,104,334,31);
  pair('stone',195,135,72,65,114);pair('gem',195,135,68,65,40);
  beam('steelBeam',195,200,320,31);
  pair('steelColumn',195,231,34,74,111);pair('column',195,231,26,74,38);
  beam('armor',195,305,311,32);
  obj('orb',72,337,74,68,true,9);obj('orb',318,337,74,68,true,9);
  obj('crown',195,337,162,83,true,14);

 }else if(stage===3&&section===0){
  pair('steelColumn',195,0,35,110,139);pair('column',195,0,29,110,47);beam('armor',195,110,333,32);
  pair('gem',195,142,80,67,107);obj('stone',195,142,75,67);beam('steelBeam',195,209,312,29);
  pair('column',195,238,29,79,104);pair('steelColumn',195,238,33,79,35);beam('glassBeam',195,317,300,28);
  obj('orb',83,345,79,65,true,8);obj('crown',241,345,165,86,true,9);
 }else if(stage===3){
  pair('column',195,0,31,96,137);pair('steelColumn',195,0,37,96,39);beam('armor',195,96,337,31);
  pair('stone',195,127,74,67,105);pair('gem',195,127,65,67,37);beam('steelBeam',195,194,321,30);
  pair('steelColumn',195,224,35,99,108);pair('column',195,224,25,99,40);beam('armor',195,323,304,32);
  obj('orb',75,355,73,64,true,10);obj('orb',315,355,73,64,true,10);obj('crown',195,355,143,72,true,9);
 }else if(section===0){
  pair('steelColumn',195,0,41,113,142);pair('column',195,0,29,113,47);beam('steelBeam',195,113,344,32);
  pair('stone',195,145,80,65,115);pair('gem',195,145,68,65,39);beam('armor',195,210,326,32);
  pair('column',195,242,31,91,108);pair('steelColumn',195,242,35,91,38);beam('steelBeam',195,333,309,29);
  obj('orb',77,362,71,69,true,10);obj('crown',195,362,155,78,true,12);obj('orb',313,362,71,69,true,10);
 }else{
  pair('steelColumn',195,0,39,115,144);pair('column',195,0,32,115,48);beam('armor',195,115,351,33);
  pair('stone',195,148,78,68,114);pair('gem',195,148,68,68,38);beam('steelBeam',195,216,334,30);
  pair('steelColumn',195,246,32,84,110);pair('column',195,246,28,84,37);beam('armor',195,330,316,34);
  obj('orb',70,364,76,68,true,11);obj('orb',320,364,76,68,true,11);obj('crown',195,364,165,80,true,16);
 }
 // Retheme individual original bodies without moving their geometry, mass, support, or base material.
 const paint=(a,skin)=>{if(a){a.skin=skin;a.bomb=skin==='bomb';}};
 const stones=items.filter(a=>a.kind==='stone'),gems=items.filter(a=>a.kind==='gem');
 if(stage===0){paint(section===0?stones[0]:gems[0],'cow');}
 if(stage===1){paint(gems[0],'bomb');paint(stones[section===0?1:0],'cow');}
 if(stage>=2){paint(gems[0],'bomb');paint(section===0?gems[1]:stones[0],'cow');if(section===1||stage>=3)paint(gems[1],'bomb');}
 // The hidden upper tower is a series of real, initially suspended rigid bodies.
 // After a visible support breaks they arrive progressively and create real collision chains.
 const overhead=[];
 if(stage>=3){const count=stage===3?(section?5:4):(section?8:6);
  for(let j=0;j<count;j++){let kind=j%4===2?'steelBeam':j%4===0?'gem':j%4===1?'orb':'stone',x=[80,310,195,118,274,192,57,332][j],a=obj(kind,x,0,kind==='steelBeam'?166:kind==='orb'?83:78,kind==='steelBeam'?32:70);
   M.Body.setPosition(a.b,{x,y:-80-j*105});M.Body.setStatic(a.b,true);a.hidden=true;a.dropIndex=j;
   if(j%3===0)paint(a,'bomb');overhead.push(a);
  }
 }
 // Use true world coordinates and pre-settle so static/no-input levels never start falling accidentally.
 for(let i=0;i<210;i++)M.Engine.update(e,STEP);
 for(let a of items){a.start={...a.b.position};M.Sleeping.set(a.b,true);}
 const heart=items.find(a=>a.kind==='crown');if(heart)heart.heart255=true;
 return{e,floor,H,items,overhead,heart,total:items.reduce((n,a)=>n+a.weight,0),cores:items.filter(a=>a.core),defs,staticFloor};
}
function make(H=744,emit=()=>{}){
 H=clamp(H,640,980);
 let world=build(0,H),acc=0,nextShot=0,hold=null,queued=[],pending=[],blasts=[],nextId=0,prevVel=new Map(),lastHit=-99,lastBreakPos=null;
 const s={stage:0,section:0,ammo:BUDGET[0][0],ammoMax:BUDGET[0][0],emptyAt:null,dropAt:null,dropped:0,phase:'play',t:0,stageT:0,phaseT:0,shots:0,hits:0,misses:0,broken:0,fallBroken:0,directBroken:0,cores:0,brokenWeight:0,combo:0,peak:0,comboT:0,score:0,bullets:[],hitStop:0,aim:null,feedback:'',feedbackT:0,maxAngle:0,showIntro:true,lastShot:-99,elapsed:0,stageShots:0,stageHits:0,finishing:false,finishWave:null,finishBroken:0,ejected:0,finishStarts:0,heartCrashes:0,heartCrashAt:null,charge:null,chargedShots:0,bombs:0,bombBroken:0,blastHits:0};
 const origin=()=>{const h=clamp(H*.26,174,216);return{x:h*.86-7,y:H-h*.75-7};};
 function event(k,d={}){emit(k,{...d,t:s.t,stage:s.stage,combo:s.combo});}
 function dmg(a,v,cause,x,y,fx=0,fy=0){
  if(!a||a.dead||v<=0)return false;
  if(a.heart255&&cause!=='heart-crash'&&cause!=='finish-wave'){a.touched=true;a.impact=s.t;return false;}
  a.touched=true;a.hp-=v;a.impact=s.t;a.damageAt=s.t;
  if(a.hp<=.001){pending.push({a,cause,x,y,fx,fy});return true;}
  event('hit',{kind:a.kind,mat:a.mat,x,y,hp:a.hp,maxHp:a.maxHp,force:Math.hypot(fx,fy),cause,id:a.id});return false;
 }
 function remove(q){
  let {a,cause,x,y,fx,fy}=q;if(a.dead)return;a.dead=true;a.hp=0;const b=a.b;
  s.broken++;s.brokenWeight+=a.weight;s.combo++;s.comboT=1.5;s.peak=Math.max(s.peak,s.combo);
  if(a.core)s.cores++;
  if(cause==='direct'||cause==='pierce')s.directBroken++;else if(cause==='finish-wave')s.finishBroken++;else if(cause!=='finish'){s.fallBroken++;if(cause==='eject')s.ejected++;if(cause==='bomb')s.bombBroken++;}
  s.score+=a.weight*100+s.combo*18+((cause==='fall'||cause==='eject')?75:0);
  const real={x:b.position.x,y:b.position.y},at=cause==='eject'?{x:clamp(real.x,9,W-9),y:clamp(real.y,110,world.floor-5)}:real;const v={x:b.velocity.x,y:b.velocity.y};lastBreakPos={x:clamp(at.x,9,W-9),y:clamp(at.y,104,world.floor)};
  event('break',{...at,w:a.w,h:a.h,angle:b.angle,kind:a.kind,skin:a.skin||a.kind,mat:a.mat,core:a.core,cause,vx:v.x,vy:v.y,fx,fy,impactX:x,impactY:y,physicalX:real.x,physicalY:real.y,id:a.id});
  M.Composite.remove(world.e.world,b);
  if(world.overhead.length&&s.dropAt===null&&!a.hidden&&cause!=='finish-wave'){s.dropAt=s.t+.36;event('collapseWarning',{count:world.overhead.length});}
  if(a.bomb){s.bombs++;blasts.push({x:at.x,y:at.y,t:s.t+.065,r:sectionBombRadius(),power:1,source:'bomb'});}
  for(const live of world.items)if(!live.dead&&!live.hidden)M.Sleeping.set(live.b,false);
  if(a.core){s.hitStop=Math.max(s.hitStop,.058);event('core',{...at,kind:a.kind,cause});}
  else s.hitStop=Math.max(s.hitStop,cause==='direct'?.024:.012);
 }
 function drain(){for(let p of pending)remove(p);pending=[];}
 function sectionBombRadius(){return s.stage>=2?142:120;}
 function blastAt(q){
  let count=0;for(let a of world.items){
   if(a.dead||a.hidden||a.hp<=0)continue;let b=a.b;
   let ex=Math.max(b.bounds.min.x-q.x,0,q.x-b.bounds.max.x),ey=Math.max(b.bounds.min.y-q.y,0,q.y-b.bounds.max.y),dist=Math.hypot(ex,ey);
   if(dist>q.r)continue;
   let dx=b.position.x-q.x,dy=b.position.y-q.y,n=Math.hypot(dx,dy)||1,nx=dx/n,ny=dy/n;
   let fall=1-dist/q.r,scale=(q.source==='bomb'?(.55+.45*fall):(.2+.8*fall))*q.power;
   let push=(q.source==='bomb'?12:7)*scale/Math.max(.7,Math.sqrt(b.mass)*.46);
   M.Sleeping.set(b,false);M.Body.setVelocity(b,{x:b.velocity.x+nx*push,y:b.velocity.y+ny*push-2.5*scale});
   M.Body.setAngularVelocity(b,b.angularVelocity+clamp(nx*scale*.14,-.22,.22));
   const strength=q.source==='bomb'?(a.core?2.5:a.mat==='steel'?3.25:2.9):(a.core?1.15:a.mat==='steel'?1.45:1.65);
   let px=clamp(q.x,b.bounds.min.x,b.bounds.max.x),py=clamp(q.y,b.bounds.min.y,b.bounds.max.y);
   event('strike',{x:px,y:py,kind:a.kind,skin:a.skin||a.kind,mat:a.mat,core:a.core,strong:true,angle:Math.atan2(ny,nx),cause:q.source,hp:a.hp,maxHp:a.maxHp,id:a.id});
   dmg(a,strength*scale,q.source,px,py,nx*push,ny*push);count++;
  }
  s.blastHits+=count;event('explosion',{x:q.x,y:q.y,r:q.r,source:q.source,hits:count,power:q.power});s.hitStop=Math.max(s.hitStop,q.source==='bomb'?.045:.025);drain();
 }
 function processBlasts(){let active=blasts.filter(q=>q.t<=s.t);blasts=blasts.filter(q=>q.t>s.t);for(let q of active)blastAt(q);}

 function onCollide(ev){
  if(!s.stageShots||s.phase!=='play')return;
  for(let p of ev.pairs){
   const a=p.bodyA.plugin.prop,b=p.bodyB.plugin.prop;if((!a||a.dead)&&(!b||b.dead))continue;
   let va=prevVel.get(p.bodyA.id)||p.bodyA.velocity,vb=prevVel.get(p.bodyB.id)||p.bodyB.velocity;
   let dx=va.x-vb.x,dy=va.y-vb.y,n=p.collision.normal,closing=Math.abs(dx*n.x+dy*n.y);
   const impact=Math.hypot(dx,dy),pt=p.activeContacts?.[0]?.vertex||p.collision.supports?.[0]||{x:(p.bodyA.position.x+p.bodyB.position.x)/2,y:(p.bodyA.position.y+p.bodyB.position.y)/2};
   if(closing<1.65||impact<2.0)continue;
   // Real collision energy based on relative normal speed + mass ratio; not scripted neighbour removal.
   let fall=(a&&Math.abs(a.b.position.y-a.start.y)>23)||(b&&Math.abs(b.b.position.y-b.start.y)>23),mover=(a&&a.touched)||(b&&b.touched)||fall;
   if(!mover)continue;
   if(s.t-lastHit>.055&&closing>2.4){lastHit=s.t;event('collision',{x:pt.x,y:pt.y,force:closing,mat:a?.mat||b?.mat,fall:!!fall});}
   for(let [o,other] of [[a,p.bodyB],[b,p.bodyA]]){
    if(!o||o.dead||o.hp<=0||s.t-o.damageAt<.10)continue;
    let mass=other.isStatic?o.b.mass*1.05:other.mass,ratio=clamp(Math.sqrt(mass/Math.max(.2,o.b.mass)),.5,2.8);
    let energy=Math.max(0,closing-1.45)*ratio*(o.mat==='glass'?.95:o.core?(s.stage>=3?.40:.51):.66);
    if(energy>=.45)dmg(o,energy,'fall',pt.x,pt.y,dx,dy);
   }
  }
 }
 function attach(){M.Events.on(world.e,'collisionStart',onCollide);}
 attach();
 function shot(x,y,charge=0,pose=null){
  if(s.phase!=='play'||s.finishing||s.ammo<=0||s.t+1e-5<nextShot)return false;
  s.ammo--;if(s.ammo===0){s.emptyAt=s.t;event('ammoEmpty');}
  nextShot=s.t+(charge>0?.34:.245);s.showIntro=false;s.shots++;if(charge>0)s.chargedShots++;s.stageShots++;s.lastShot=s.t;
  let p=origin(),target=pick(x,y),tx=target?x:x,ty=y;
  let dx=tx-p.x,dy=ty-p.y,dist=Math.hypot(dx,dy);
  if(dist<18){dx=Math.abs(dx)+7;dy=-28;dist=Math.hypot(dx,dy);tx=p.x+dx;ty=p.y+dy;}
  if(target){
   // Preserve exact point of impact on the clicked rotating body: local coordinates.
   let b=target.b,rx=x-b.position.x,ry=y-b.position.y,c=Math.cos(-b.angle),sn=Math.sin(-b.angle);
   let lx=clamp(rx*c-ry*sn,-target.w*.46,target.w*.46),ly=clamp(rx*sn+ry*c,-target.h*.46,target.h*.46);
   target={a:target,lx,ly};
  }
  const v=2460+charge*920,bullet={id:++nextId,charge,x:p.x,y:p.y,px:p.x,py:p.y,ox:p.x,oy:p.y,tx,ty,v,age:0,target,trail:[],seen:new Set(),ttl:.46};
  s.bullets.push(bullet);s.aim={x,y,t:s.t,pose};event('fire',{x:p.x,y:p.y,tx,ty,charge});return true;
 }
 function pick(x,y){
  const avail=world.items.filter(a=>!a.dead&&!a.hidden);
  const contains=M.Query.point(avail.map(a=>a.b),{x,y});if(contains.length)return contains.at(-1).plugin.prop;
  let best=null,r=12;
  for(let a of avail){let b=a.b,dx=x-b.position.x,dy=y-b.position.y,c=Math.cos(-b.angle),sn=Math.sin(-b.angle),lx=dx*c-dy*sn,ly=dx*sn+dy*c;let d=Math.hypot(Math.max(0,Math.abs(lx)-a.w/2),Math.max(0,Math.abs(ly)-a.h/2));let edge=b.bounds.min.x<0||b.bounds.max.x>W;let eligible=d<(edge?19:12);if(eligible&&(best===null||d<r)){r=d;best=a;}}
  return best;
 }
 function segmentBody(x,y,nx,ny,b){
  // Slab test in true current body-local coordinates; circle exact hit.
  let a=b.plugin.prop,c=Math.cos(-b.angle),sn=Math.sin(-b.angle);
  function local(x,y){let dx=x-b.position.x,dy=y-b.position.y;return{x:dx*c-dy*sn,y:dx*sn+dy*c};}
  let p=local(x,y),q=local(nx,ny),dx=q.x-p.x,dy=q.y-p.y;
  if(a.kind==='orb'){let R=a.w/2,dd=dx*dx+dy*dy,bb=p.x*dx+p.y*dy,cc=p.x*p.x+p.y*p.y-R*R,disc=bb*bb-dd*cc;if(cc<=0)return 0;if(disc<0||dd===0)return null;let t=(-bb-Math.sqrt(disc))/dd;return t>=0&&t<=1?t:null;}
  let lo=0,hi=1;for(let [a0,delta,lim] of [[p.x,dx,a.w/2],[p.y,dy,a.h/2]]){if(Math.abs(delta)<1e-8){if(Math.abs(a0)>lim)return null;continue;}let t1=(-lim-a0)/delta,t2=(lim-a0)/delta;if(t1>t2)[t1,t2]=[t2,t1];lo=Math.max(lo,t1);hi=Math.min(hi,t2);if(lo>hi)return null;}return lo;
 }
 function impact(a,x,y,dx,dy,strong,charge=0){
  if(a.dead||a.hp<=0)return;
  const b=a.b;M.Sleeping.set(b,false);let speed=strong?11.2*(1+1.05*charge):3.3,massFactor=clamp(2.2/Math.sqrt(b.mass),.31,1.6);
  // Off-centre impulse produces torque, visibly differing when hit high/low/left/right.
  let vx=dx*speed*massFactor,vy=dy*speed*massFactor*.67;
  M.Body.setVelocity(b,{x:b.velocity.x+vx,y:b.velocity.y+vy});
  let torque=((x-b.position.x)*vy-(y-b.position.y)*vx)/Math.max(450,(a.w*a.w+a.h*a.h)/11);
  M.Body.setAngularVelocity(b,b.angularVelocity+clamp(torque,-.27,.27));
  let power=strong?(a.mat==='glass'?2.2:a.mat==='steel'?1.55:a.core?1.6:1.75)*(1+1.85*charge):.55;
  s.hits++;s.stageHits++;a.touched=true;
  if(strong)s.hitStop=Math.max(s.hitStop,.022);
  event('strike',{x,y,kind:a.kind,skin:a.skin||a.kind,mat:a.mat,core:a.core,strong,charge,angle:Math.atan2(dy,dx),hp:a.hp,maxHp:a.maxHp,id:a.id});
  dmg(a,power,strong?'direct':'pierce',x,y,dx,dy);
  if(strong&&charge>=.70)blasts.push({x,y,t:s.t+.06,r:70+charge*18,power:charge,source:'charge'});
 }
 function moveBullets(dt){
  for(let q of s.bullets){
   if(q.dead)continue;q.age+=dt;q.px=q.x;q.py=q.y;
   if(q.target&&!q.target.a.dead){const a=q.target.a,b=a.b,c=Math.cos(b.angle),sn=Math.sin(b.angle);q.tx=b.position.x+q.target.lx*c-q.target.ly*sn;q.ty=b.position.y+q.target.lx*sn+q.target.ly*c;}
   let dx=q.tx-q.x,dy=q.ty-q.y,d=Math.hypot(dx,dy),dist=Math.min(d,q.v*dt),ux=d>1e-5?dx/d:1,uy=d>1e-5?dy/d:0,nx=q.x+ux*dist,ny=q.y+uy*dist;
   const crossings=[];for(let a of world.items){if(a.dead||a.hidden||a.hp<=0||q.seen.has(a.id))continue;let t=segmentBody(q.x,q.y,nx,ny,a.b);if(t!==null)crossings.push({a,t});}crossings.sort((a,b)=>a.t-b.t);
   // Ball of magic penetrates intervening material weakly and strikes chosen target hard.
   for(let {a,t} of crossings){
    let strong=!q.target||q.target.a===a;let x=q.x+(nx-q.x)*t,y=q.y+(ny-q.y)*t;
    q.seen.add(a.id);if(strong&&q.target?.a===a){x=q.tx;y=q.ty;}impact(a,x,y,ux,uy,strong,strong?q.charge:0);
    if(strong){q.dead=true;nx=x;ny=y;break;}
   }
   q.trail.push({x:q.x,y:q.y});if(q.trail.length>7)q.trail.shift();q.x=nx;q.y=ny;
   if(!q.dead&&(dist>=d-.01||q.age>q.ttl)){
    if(q.target&&!q.target.a.dead&&Math.hypot(q.tx-q.x,q.ty-q.y)<8)impact(q.target.a,q.x,q.y,ux,uy,true,q.charge);
    else if(!q.seen.size){s.misses++;event('miss',{x:q.x,y:q.y});}
    q.dead=true;
   }
   if(q.dead)event('trail',{x:q.x,y:q.y,ox:q.ox,oy:q.oy,trail:q.trail});
  }
  s.bullets=s.bullets.filter(q=>!q.dead);
 }

 function heartCrash255(a){
  if(s.heartCrashAt!==null||a.dead||!s.stageShots)return;
  const b=a.b,x=clamp(b.position.x,24,W-24),y=world.floor-8;
  s.heartCrashAt=s.t;s.heartCrashX=x;s.heartCrashes++;
  event('heartCrash',{x,y,physicalX:b.position.x,physicalY:b.position.y,id:a.id,r:240});
  s.hitStop=Math.max(s.hitStop,.13);
  dmg(a,a.hp+1,'heart-crash',x,y,0,-10);drain();
  if(world.overhead.length>s.dropped)s.dropAt=s.t;
 }
 function startFinish(){
  if(s.finishing)return;
  let p=s.heartCrashAt!==null?{x:s.heartCrashX||195,y:world.floor-8}:lastBreakPos||{x:195,y:world.floor*.58};
  s.finishing=true;s.finishStarts++;s.finishWave={x:p.x,y:p.y,t:s.t,radius:18,speed:1800,allAt:null};
  event('finishStart',{x:p.x,y:p.y,remaining:world.items.filter(a=>!a.dead).length,speed:s.finishWave.speed});
 }
 function finishStep(){
  const f=s.finishWave;if(!f)return false;
  f.radius=18+(s.t-f.t)*f.speed;
  for(let a of world.items){
   if(a.dead||a.hp<=0)continue;
   let b=a.b,dx=Math.max(b.bounds.min.x-f.x,0,f.x-b.bounds.max.x),dy=Math.max(b.bounds.min.y-f.y,0,f.y-b.bounds.max.y);
   if(Math.hypot(dx,dy)>f.radius)continue;
   const px=clamp(b.position.x,8,W-8),py=clamp(b.position.y,105,world.floor-3);
   const ux=(b.position.x-f.x),uy=(b.position.y-f.y),l=Math.hypot(ux,uy)||1,nx=ux/l,ny=uy/l;
   M.Sleeping.set(b,false);M.Body.setVelocity(b,{x:b.velocity.x+nx*12,y:b.velocity.y+ny*12-2});
   event('strike',{x:px,y:py,kind:a.kind,mat:a.mat,core:a.core,strong:true,cause:'finish-wave',angle:Math.atan2(ny,nx),hp:a.hp,maxHp:a.maxHp,id:a.id});
   // Apply real damage to the actual remaining body, then use the ordinary destruction path.
   dmg(a,a.hp+1,'finish-wave',px,py,nx*5,ny*5);
  }drain();
  if(world.items.every(a=>a.dead)){
   if(f.allAt===null)f.allAt=s.t;
   if(s.t-f.allAt>=.65){
    s.finishing=false;s.finishWave=null;
    event('clear',{x:f.x,y:f.y,stageTime:s.stageT,remaining:0});nextStage();return true;
   }
  }
  return false;
 }
 function nextStage(){
  hold=null;s.charge=null;queued=[];blasts=[];
  if(s.stage===NAMES.length-1&&s.section===1){s.phase='won';s.phaseT=0;s.bullets=[];event('victory',{score:s.score});return;}
  s.phase='transition';s.phaseT=0;s.bullets=[];event('stage',{next:s.section===0?s.stage:s.stage+1,inner:s.section===0});
 }
 // Polygon clip to the playable viewport: rotated corners can have a large AABB
 // even when virtually none of the actual rigid body is visible.
 function visibleArea246(b){
  let poly=b.vertices.map(v=>({x:v.x,y:v.y}));
  const boundaries=[['x',0,1],['x',W,-1],['y',100,1],['y',world.floor,-1]];
  for(const [k,v,sign] of boundaries){let out=[];for(let i=0;i<poly.length;i++){let a=poly[i],z=poly[(i+1)%poly.length],inside=(a[k]-v)*sign>=0,end=(z[k]-v)*sign>=0;
   if(inside)out.push(a);if(inside!==end){let t=(v-a[k])/(z[k]-a[k]);out.push({x:a.x+(z.x-a.x)*t,y:a.y+(z.y-a.y)*t});}
  }poly=out;}
  let area=0;for(let i=0;i<poly.length;i++){let a=poly[i],z=poly[(i+1)%poly.length];area+=a.x*z.y-a.y*z.x;}return Math.abs(area)*.5;
 }
 function step(dt){
  s.t+=dt;s.phaseT+=dt;s.elapsed+=dt;
  if(s.phase==='transition'){
   if(s.phaseT>=(s.section===0?1.35:1.80)){M.Events.off(world.e,'collisionStart',onCollide);if(s.section===0)s.section=1;else {s.section=0;s.stage++;}world=build(s.stage,H,s.section);attach();s.phase='play';s.phaseT=s.stageT=0;s.brokenWeight=0;s.stageShots=0;s.stageHits=0;s.ammo=s.ammoMax=BUDGET[s.stage][s.section];s.emptyAt=null;s.dropAt=null;s.dropped=0;s.combo=0;s.comboT=0;s.finishing=false;s.finishWave=null;s.heartCrashAt=null;lastBreakPos=null;nextShot=s.t+.12;pending=[];queued=[];blasts=[];s.aim=null;event('ready',{name:NAMES[s.stage]});}
   return;
  }
  if(s.phase!=='play')return;if(!s.finishing)s.stageT+=dt;
  if(s.dropAt!==null&&s.dropped<world.overhead.length&&s.t>=s.dropAt){
   let a=world.overhead[s.dropped++];a.hidden=false;M.Body.setPosition(a.b,{x:a.x,y:-a.h*.55-12});M.Body.setStatic(a.b,false);M.Sleeping.set(a.b,false);M.Body.setVelocity(a.b,{x:(s.dropped%2?1:-1)*.6,y:6.5});M.Body.setAngularVelocity(a.b,(s.dropped%2?1:-1)*.045);a.touched=true;s.dropAt=s.t+(s.heartCrashAt!==null?.16:s.stage===4?.49:.41);event('overheadDrop',{x:a.x,y:0,count:s.dropped,total:world.overhead.length});
  }
  if(s.comboT>0){s.comboT-=dt;if(s.comboT<=0)s.combo=0;}
  if(queued.length&&s.t>=nextShot){let p=queued.shift();shot(p.x,p.y,p.charge,p.pose);}
  if(hold){let age=s.t-hold.start,progress=clamp(age/.85,0,1);s.charge={x:hold.x,y:hold.y,p:progress,active:true,pose:hold.pose};
   if(age>=.28&&!hold.ready){hold.ready=true;event('chargeReady',{x:hold.x,y:hold.y});}
   if(age>=.85&&!hold.max){hold.max=true;event('chargeMax',{x:hold.x,y:hold.y});}
  }
  moveBullets(dt);drain();processBlasts();
  if(s.finishing&&finishStep())return;
  if(s.hitStop>0){s.hitStop=Math.max(0,s.hitStop-dt);return;}
  prevVel.clear();for(let a of world.items)if(!a.dead)prevVel.set(a.b.id,{...a.b.velocity});
  M.Engine.update(world.e,dt*1000);drain();
  for(let a of world.items){if(a.dead||a.hidden)continue;let b=a.b;s.maxAngle=Math.max(s.maxAngle,Math.abs(b.angle));
   // Only wholly ejected rigid bodies are cleared; a visible edge fragment always stays targetable.
   const visW=Math.max(0,Math.min(W,b.bounds.max.x)-Math.max(0,b.bounds.min.x)),visH=Math.max(0,Math.min(world.floor,b.bounds.max.y)-Math.max(100,b.bounds.min.y));
   const beyond=b.bounds.max.x<0||b.bounds.min.x>W||b.bounds.min.y>H;
   // Only a real downward fall of the objective into the bottom zone qualifies.
   if(a.heart255){if(s.stageShots>0&&b.position.y-a.start.y>Math.min(88,H*.12)&&b.bounds.max.y>=world.floor-27)heartCrash255(a);continue;}
   // The wide physical floor can catch an almost invisible sliver outside the playable
   // area. Its tiny intersection is not a legitimate target. Count it as ejected after
   // it settles or moves outwards, never while a falling overhead prop is entering.
   const edge=b.position.x<5||b.position.x>W-5,sliver=edge&&(visW<7||visW*visH<70||visibleArea246(b)<70);
   const behindHUD=b.bounds.max.y<100&&b.position.y<100&&Math.hypot(b.velocity.x,b.velocity.y)<.4;
   const outward=(b.position.x<5&&b.velocity.x<=0)||(b.position.x>W-5&&b.velocity.x>=0);
   const stranded=!a.hidden&&(sliver&&(outward||b.isSleeping||Math.hypot(b.velocity.x,b.velocity.y)<.6)||behindHUD&&!world.overhead.includes(a));
   a.edgeSince=stranded?(a.edgeSince??s.t):null;
   if(beyond||(s.stageShots>0&&a.edgeSince!==null&&s.t-a.edgeSince>=.24)){pending.push({a,cause:'eject',x:clamp(b.position.x,9,W-9),y:clamp(b.position.y,110,world.floor-5),fx:b.velocity.x,fy:b.velocity.y});}
  }drain();
  const allCores=world.cores.every(a=>a.dead),ratio=s.brokenWeight/world.total;
  if(!s.finishing&&s.heartCrashAt!==null&&s.dropped===world.overhead.length&&s.t-s.heartCrashAt>=.28){startFinish();}
  else if(!world.heart&&!s.finishing&&allCores&&ratio>=.84&&s.stageShots>0&&s.dropped===world.overhead.length){startFinish();}
  else if(!s.finishing&&s.heartCrashAt===null&&(s.stageT>=LIMIT||(s.emptyAt!==null&&s.t-s.emptyAt>=3.3&&(s.dropped===world.overhead.length||s.dropAt===null)))){hold=null;s.charge=null;queued=[];blasts=[];s.phase='lost';s.phaseT=0;s.bullets=[];s.loseReason=s.stageT>=LIMIT?'time':'ammo';event('lose',{score:s.score,reason:s.loseReason});}
 }
 function press(x,y,pose=null){if(s.phase!=='play'||s.finishing||s.ammo<=0||hold)return;hold={x,y,pose,start:s.t,ready:false,max:false};s.charge={x,y,p:0,active:true,pose};s.aim={x,y,t:s.t,pose};}
 function move(x,y,pose=null){if(hold){hold.x=x;hold.y=y;hold.pose=pose;if(s.charge){s.charge.x=x;s.charge.y=y;s.charge.pose=pose;}s.aim={x,y,t:s.t,pose};}}
 function release(){if(!hold)return;let p=hold;hold=null;s.charge=null;if(s.phase!=='play')return;let age=s.t-p.start,charge=age>=.28?.32+.68*clamp((age-.28)/.57,0,1):0;if(!shot(p.x,p.y,charge,p.pose)&&s.ammo>0&&queued.length<2)queued.push({x:p.x,y:p.y,charge,pose:p.pose});}
 function cancel(){hold=null;s.charge=null;}
 function advance(dt){acc+=Math.min(.16,Math.max(0,dt));while(acc+1e-8>=STEP/1000){acc-=STEP/1000;step(STEP/1000);}}
 return{s,get world(){return world;},press,move,release,cancel,advance,origin,pick};
}
return{W,NAMES,JP,BUDGET,LIMIT,build,make,MAT,bodyAim247,BODY247,facing248,BODY249,bodyAim249,HAIR250,hairAim250,HAIR252,hairAim252,facing253,directAim253};
});

