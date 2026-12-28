/* BUG BUG: continuous, local-only loop-capture arcade game. */
(function(g){'use strict';
const W=360,H=620,GOAL=8,TIME=85,MAX_LIVES=5,CHANCE_SHIELD=4.8,CHANCE_RAGE=4.4,STEP=4,START_LEN=340,MAX_LEN=1050;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const dirs={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
function inside(p,poly){let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){let a=poly[i],b=poly[j];if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)hit=!hit;}return hit;}
function area(poly){return Math.abs(poly.reduce((sum,a,i)=>{const b=poly[(i+1)%poly.length];return sum+a.x*b.y-b.x*a.y;},0))*.5;}
// The visible ribbon is about 27px wide at full growth. A closed loop
// is valid when its centerline endpoints visibly meet and its interior contains the boss.
function coreEnclosure(core,poly){return poly.length>=29&&dist(poly[0],poly[poly.length-1])<=26&&area(poly)>=2300&&inside(core,poly);}
function create(random=Math.random){
 let s,events=[],target=null,vector=null,queue=[],serial=0;
 const emit=(kind,d={})=>events.push({kind,...d});
 const point=(x,y)=>({x,y});
 function safe(p,r=20){return p.x>r&&p.x<W-r&&p.y>r&&p.y<H-r;}
 function spawnEnemy(){const spots=[[85,150],[265,160],[180,305],[83,415],[270,410],[170,150],[78,300],[273,300],[180,520]];
  const allowed=p=>dist(p,s.head)>90&&s.enemies.every(e=>dist(e,p)>80);
  for(let i=0;i<spots.length;i++){const k=(serial+i)%spots.length,[x,y]=spots[k],p={x,y,r:19,id:serial+1};if(allowed(p)){serial=k+1;p.id=serial+Math.floor(s.elapsed*1000);s.enemies.push(p);return;}}
  for(let i=0;i<25;i++){const p={x:78+random()*204,y:90+random()*430,r:19,id:++serial+Math.floor(s.elapsed*1000)};if(allowed(p)){s.enemies.push(p);return;}}
 }
 function fillFood(){if(s.core)return;for(let n=0;n<70&&s.food.length<12;n++){const p=point(28+random()*(W-56),34+random()*(H-68));if(dist(p,s.head)<18||s.food.some(q=>dist(q,p)<28)||s.enemies.some(q=>dist(q,p)<34))continue;s.food.push({...p,type:random()<.15?'gold':'food'});}}
 function resetHead(){s.head=point(180,530);s.trail=[];for(let y=534;y<=H-18;y+=STEP)s.trail.push(point(180,y));s.angle=-Math.PI/2;target=null;vector=null;queue=[];}
 function reset(){events=[];serial=0;s={phase:'ready',head:point(180,530),trail:[],angle:-Math.PI/2,food:[],enemies:[{x:180,y:305,r:21,id:0},{x:85,y:150,r:19,id:1},{x:275,y:420,r:19,id:2}],core:null,progress:0,score:0,combo:0,life:MAX_LIVES,elapsed:0,invincible:0,magnet:0,fever:0,feverCount:0,length:START_LEN,boost:0,cooldown:0,lastCapture:-100};resetHead();s.food=[{x:180,y:470,type:'gold'},{x:220,y:370,type:'food'},{x:125,y:370,type:'food'}];fillFood();return read();}
 function grow(amount){s.length=Math.min(MAX_LEN,s.length+amount);}
 function damage(p){if(s.invincible>0||s.fever>0)return;s.life--;emit('hit',{x:p.x,y:p.y,life:s.life});if(s.life<=0){s.phase='lost';emit('lost',{reason:'enemy'});return;}resetHead();s.invincible=2.5;s.phase='recover';}
 function makeCore(x,y,shield){return {x,y,r:36,shield,age:0,homeX:x,homeY:y,motion:'patrol',motionTime:0,attacks:0,evaded:false,guard:0};}
 function exposeCore(){s.core=makeCore(180,250,true);s.enemies=[];s.food=[];grow(180);emit('core',{...s.core});}
 function tryLoop(){
  if(s.cooldown>0||s.trail.length<28)return;
  let best=null;
  // A real closed polygon, not a proximity or collision kill.
  for(let i=28;i<s.trail.length;i++){
   if(dist(s.trail[i],s.head)>(s.core?26:16))continue;
   const poly=[s.head,...s.trail.slice(0,i+1)];
   if(area(poly)<2300)continue;
   const caught=s.enemies.filter(e=>inside(e,poly));
   const core=s.core&&coreEnclosure(s.core,poly);
   if(core||caught.length){if(!best||core||caught.length>best.caught.length)best={i,poly,caught,core};}
  }
  if(!best)return;
  if(best.core&&s.core.motion!=='stunned'){
   // The core is defended during movement; the post-attack opening is the counter window.
   if(s.core.guard<=0){s.core.guard=.65;emit('bossGuard',{x:s.core.x,y:s.core.y});}return;
  }
  s.cooldown=.55;const poly=best.poly.map(p=>({...p}));
  emit('loop',{poly,count:best.caught.length,core:!!best.core});
  if(best.core){
   if(s.core.shield){
    const old={...s.core};
    const spots=[{x:95,y:160},{x:265,y:395},{x:180,y:455}].sort((a,b)=>dist(b,s.head)-dist(a,s.head));
    const p=spots[0];s.core=makeCore(p.x,p.y,false);
    s.score+=900;s.cooldown=1;s.invincible=Math.max(s.invincible,1.2);emit('shield',{old,core:{...s.core}});return;
   }
   s.phase='won';s.score+=2500;emit('win',{...s.core});return;
  }
  // Keep the long tail after capturing so growth stays visible.
  s.enemies=s.enemies.filter(e=>!best.caught.includes(e));s.progress=Math.min(GOAL,s.progress+best.caught.length);s.combo=s.elapsed-s.lastCapture<8?s.combo+best.caught.length:best.caught.length;s.lastCapture=s.elapsed;
  s.score+=best.caught.length*500*Math.max(1,Math.min(s.combo,5));grow(best.caught.length*105);s.invincible=Math.max(s.invincible,.9);
  for(const e of best.caught)emit('smash',{...e,count:best.caught.length,combo:s.combo});
  if(s.progress>=GOAL){exposeCore();return;}
  if(s.progress>=3&&s.feverCount===0){s.feverCount++;s.fever=4.5;emit('fever',{count:1});}
  else if(s.progress===best.caught.length)emit('combo',{count:best.caught.length});
  const count=s.progress>=5?5:s.progress>=1?4:3;while(s.enemies.length<count){const old=s.enemies.length;spawnEnemy();if(s.enemies.length===old)break;}
  assignPatterns();fillFood();
 }
 function setPattern(e,pattern){e.pattern=pattern;e.age=0;e.homeX=e.x;e.homeY=e.y;e.sign=e.id%2===0?1:-1;e.motion='patrol';e.motionTime=0;}
 function assignPatterns(){
  for(const e of s.enemies)if(!e.pattern)setPattern(e,'patrol');
  const rushCount=s.progress>=6?2:s.progress>=3?1:0,hunterCount=s.progress>=7?2:s.progress>=4?1:0;
  while(s.enemies.filter(e=>e.pattern==='rush').length<rushCount){const e=s.enemies.find(e=>e.pattern==='patrol');if(!e)break;setPattern(e,'rush');}
  while(s.enemies.filter(e=>e.pattern==='hunter').length<hunterCount){const e=s.enemies.find(e=>e.pattern==='patrol');if(!e)break;setPattern(e,'hunter');}
 }
 function moveEnemies(dt){
  if(s.progress===0)return;
  for(const e of s.enemies){
   e.age=(e.age||0)+dt;
   if(e.pattern==='rush'){
    e.motionTime=(e.motionTime||0)+dt;
    if(e.motion==='patrol'){
     e.x=clamp(e.homeX+Math.sin(e.age*2.1)*20,76,W-76);e.y=clamp(e.homeY+Math.sin(e.age*1.5)*14,80,H-80);
     if(e.motionTime>=1.35+(e.id%3)*.28){e.motion='warning';e.motionTime=0;e.fromX=e.x;e.fromY=e.y;let dx=s.head.x-e.x,dy=s.head.y-e.y,d=Math.max(1,Math.hypot(dx,dy)),length=Math.min(112,d);e.dashX=clamp(e.x+dx/d*length,76,W-76);e.dashY=clamp(e.y+dy/d*length,80,H-80);e.sign=dx>=0?1:-1;}
    }else if(e.motion==='warning'){if(e.motionTime>=.9){e.motion='dash';e.motionTime=0;}}
    else if(e.motion==='dash'){
     const t=Math.min(1,e.motionTime/.52);e.x=e.fromX+(e.dashX-e.fromX)*t;e.y=e.fromY+(e.dashY-e.fromY)*t;
     if(t>=1){e.motion='stunned';e.motionTime=0;}
    }else if(e.motionTime>=1.25){e.motion='patrol';e.motionTime=0;e.age=0;e.homeX=e.x;e.homeY=e.y;}
   }else if(e.pattern==='hunter'){
    const dx=s.head.x-e.x,dy=s.head.y-e.y,d=Math.hypot(dx,dy);e.motion='chase';
    if(d>37){const speed=s.progress>=7?34:26,move=Math.min(d-37,speed*dt);e.x=clamp(e.x+dx/d*move,76,W-76);e.y=clamp(e.y+dy/d*move,80,H-80);e.sign=dx>=0?1:-1;}
   }else{e.x=clamp(e.homeX+Math.sin(e.age*2.1)*24*(e.sign||1),76,W-76);e.y=clamp(e.homeY+Math.sin(e.age*1.55)*19,80,H-80);e.motion='patrol';}
  }
  if(s.core)moveCore(dt);
 }
 function warnCore(c){
  c.motion='warning';c.motionTime=0;c.fromX=c.x;c.fromY=c.y;
  const dx=s.head.x-c.x,dy=s.head.y-c.y,d=Math.max(1,Math.hypot(dx,dy));
  const length=Math.min(c.shield?170:196,d+18);
  c.dashX=clamp(c.x+dx/d*length,81,W-81);c.dashY=clamp(c.y+dy/d*length,81,H-81);
  // If pinned at a border, choose a visible inward dash rather than a zero-length attack.
  if(Math.hypot(c.dashX-c.x,c.dashY-c.y)<25){c.dashX=clamp(c.x+(W/2-c.x)*.8,81,W-81);c.dashY=clamp(c.y+(H/2-c.y)*.55,81,H-81);}
  emit('bossWarn',{x:c.x,y:c.y,dashX:c.dashX,dashY:c.dashY,rage:!c.shield,attack:c.attacks+1});
 }
 function moveCore(dt){
  const c=s.core,rage=!c.shield;c.age+=dt;c.motionTime+=dt;c.guard=Math.max(0,c.guard-dt);
  if(c.motion==='patrol'||c.motion==='evade'){
   const dx=c.x-s.head.x,dy=c.y-s.head.y,d=Math.max(1,Math.hypot(dx,dy));
   const near=d<155&&s.trail.slice(20,104).some(p=>dist(p,c)<104&&dist(p,s.head)>85);
   if(near&&!c.evaded){c.evaded=true;c.motion='evade';emit('bossEvade',{x:c.x,y:c.y,rage});}
   if(c.motion==='evade'){
    const speed=rage?66:42;
    c.x=clamp(c.x+dx/d*speed*dt,81,W-81);c.y=clamp(c.y+dy/d*speed*dt,81,H-81);
   }else{
    const speed=rage?34:20;
    c.x=clamp(c.x+Math.cos(c.age*2)*speed*dt,81,W-81);c.y=clamp(c.y+Math.sin(c.age*1.7)*speed*dt,81,H-81);
   }
   if(c.motionTime>=(rage?.72:1.18))warnCore(c);
  }else if(c.motion==='warning'){
   if(c.motionTime>=(rage?.68:.92)){c.motion='dash';c.motionTime=0;c.attacks++;emit('bossDash',{x:c.x,y:c.y,rage,attack:c.attacks});}
  }else if(c.motion==='dash'){
   const t=Math.min(1,c.motionTime/(rage?.36:.48));
   c.x=c.fromX+(c.dashX-c.fromX)*t;c.y=c.fromY+(c.dashY-c.fromY)*t;
   if(t>=1){
    if(rage&&c.attacks%2===1){c.motion='chain';c.motionTime=0;}
    else{c.motion='stunned';c.motionTime=0;emit('bossChance',{x:c.x,y:c.y,rage,seconds:rage?CHANCE_RAGE:CHANCE_SHIELD});}
   }
  }else if(c.motion==='chain'){
   if(c.motionTime>=.24)warnCore(c);
  }else if(c.motion==='stunned'&&c.motionTime>=(rage?CHANCE_RAGE:CHANCE_SHIELD)){
   c.motion='patrol';c.motionTime=0;c.evaded=false;
  }
 }
 function interact(dt,moved){
  for(let i=s.food.length-1;i>=0;i--){
   const p=s.food[i],d=dist(p,s.head);
   if(s.magnet>0&&p.type==='food'&&d<92&&d>1){const speed=Math.min(d,145*dt);p.x+=(s.head.x-p.x)/d*speed;p.y+=(s.head.y-p.y)/d*speed;}
   if(dist(p,s.head)<28){s.food.splice(i,1);const amount=p.type==='gold'?2:1;grow(amount*35);s.score+=amount*100;emit('eat',{...p,amount,combo:Math.min(5,s.combo+1)});
    if(p.type==='gold'){if(s.magnet<=0)emit('magnet',{x:p.x,y:p.y});s.magnet=2.6;}
   }
  }
  fillFood();if(moved)tryLoop();if(s.phase!=='running')return;
  if(s.invincible<=0&&s.fever<=0){const e=s.enemies.find(e=>dist(e,s.head)<e.r+11)||s.core&&s.core.motion!=='stunned'&&dist(s.core,s.head)<s.core.r+9&&s.core;if(e)damage(e);}
 }
 function steer(x,y){if(!Number.isFinite(x)||!Number.isFinite(y))return false;target=point(clamp(x,19,W-19),clamp(y,19,H-19));vector=null;queue=[];return true;}
 function trace(x,y){if(!Number.isFinite(x)||!Number.isFinite(y))return false;const p=point(clamp(x,19,W-19),clamp(y,19,H-19)),last=queue.at(-1)||target||s.head;vector=null;if(!target){target=p;return true;}if(dist(p,last)>8){if(queue.length<70)queue.push(p);else queue[queue.length-1]=p;}else if(queue.length)queue[queue.length-1]=p;return true;}
 function steerVector(dx,dy,power=1){const n=Math.hypot(dx,dy);if(!Number.isFinite(n)||n<.001||!Number.isFinite(power)||power<=0)return false;vector=[dx/n,dy/n,clamp(power,.25,1)];target=null;queue=[];return true;}
 function turn(d){if(!dirs[d])return false;vector=dirs[d];target=null;queue=[];return true;}
 function stop(){target=null;vector=null;queue=[];}
 function coast(){target=null;queue=[];vector=vector?[vector[0],vector[1],1]:[Math.cos(s.angle),Math.sin(s.angle),1];}
 function start(d){if(s.phase!=='ready'&&s.phase!=='recover')return false;s.phase='running';if(d)turn(d);else if(!vector&&!target)coast();return true;}
 function tick(dt){
  if(s.phase!=='running')return;dt=clamp(dt,0,.05);s.elapsed+=dt;s.invincible=Math.max(0,s.invincible-dt);s.fever=Math.max(0,s.fever-dt);s.magnet=Math.max(0,s.magnet-dt);s.cooldown=Math.max(0,s.cooldown-dt);
  if(s.elapsed>=TIME){s.elapsed=TIME;s.phase='lost';emit('lost',{reason:'time'});return;}
  moveEnemies(dt);
  while(target&&queue.length&&dist(target,s.head)<3)target=queue.shift();let dx=0,dy=0,d=0;if(vector){[dx,dy]=vector;d=1;}else if(target){dx=target.x-s.head.x;dy=target.y-s.head.y;d=Math.hypot(dx,dy);}if(d<2&&!vector){interact(dt,false);return;}
  const speed=(170+(s.fever>0?28:0))*(vector?.[2]??1)+Math.min(250,queue.length*28),delta=Math.min(speed*dt,vector?Infinity:d);
  let nx=s.head.x+dx/d*delta,ny=s.head.y+dy/d*delta;
  // Reflect overshoot at the arena edge; a held or released direction can never pin the head.
  if(vector){
   let vx=dx,vy=dy;
   if(nx<19){nx=38-nx;vx=Math.abs(dx);}else if(nx>W-19){nx=2*(W-19)-nx;vx=-Math.abs(dx);}
   if(ny<19){ny=38-ny;vy=Math.abs(dy);}else if(ny>H-19){ny=2*(H-19)-ny;vy=-Math.abs(dy);}
   if(vx!==dx||vy!==dy)vector=[vx,vy,vector[2]??1];
  }
  nx=clamp(nx,19,W-19);ny=clamp(ny,19,H-19);
  if(dist(s.head,{x:nx,y:ny})<.01){if(vector)s.angle=Math.atan2(vector[1],vector[0]);interact(dt,false);return;}
  s.angle=vector?Math.atan2(vector[1],vector[0]):Math.atan2(ny-s.head.y,nx-s.head.x);let old=s.head;s.head=point(nx,ny);
  // Fixed spatial samples make the path independent of frame rate.
  if(!s.trail.length)s.trail.unshift(old);
  let last=s.trail[0],gap=dist(last,s.head);
  while(gap>=STEP){let q=point(last.x+(s.head.x-last.x)*STEP/gap,last.y+(s.head.y-last.y)*STEP/gap);s.trail.unshift(q);last=q;gap=dist(last,s.head);}
  s.trail.length=Math.min(s.trail.length,Math.floor(s.length/STEP));
  interact(dt,true);
 }
 function read(){return {...s,head:{...s.head},trail:s.trail.map(p=>({...p})),food:s.food.map(p=>({...p})),enemies:s.enemies.map(p=>({...p})),core:s.core?{...s.core}:null};}
 reset();
 return {read,restart:reset,start,resume:start,steer,trace,steerVector,turn,coast,stop,tick,events(){const e=events;events=[];return e;}};
}
const api={create,W,H,GOAL,TIME,MAX_LIVES,CHANCE_SHIELD,CHANCE_RAGE,dirs,inside,area,coreEnclosure};if(typeof module!=='undefined'&&module.exports)module.exports=api;else g.Bug310Engine=api;
})(typeof window==='undefined'?globalThis:window);
