(function(g,f){let m=f();g.Run225=m;if(typeof module==='object'&&module.exports)module.exports=m;})(typeof window==='undefined'?globalThis:window,()=>{
'use strict';const U=42,NAMES=['ハートルーフ','電脳地下回廊','終着・空中要塞'],VEL=[214,226,239],R=10.5,H=48;
const cm=(a,b)=>Math.max(a,Math.min(b,0));
function build(n){let solid=[],coins=[],foes=[],pads=[],targets=[],scenery=[],id=0;const u=x=>x*U;
const bank=(x,y,h)=>solid.push({id:++id,k:'ground',x:u(x),w:u(y-x),z:-420,h:420+u(h),top:u(h),solid:true});
const block=(x,h,k='brick',w=1,r=1)=>solid.push({id:++id,k,x:u(x),w:u(w),z:u(h),h:u(r),top:u(h+r),solid:true});
const ledge=(x,end,h)=>{for(let j=x;j<end-.01;j++)block(j,h,'ledge',Math.min(1,end-j),.55);};
const row=(x,y,z,s=.68,k='coin')=>{for(let j=x;j<=y+.01;j+=s)coin(j,z,k);};
const coin=(x,z,k='coin')=>coins.push({x:u(x),z:u(z),k,id:++id,got:false});
const arc=(x,length,h,base=0)=>{let ct=Math.max(4,Math.round(length/.62));for(let j=0;j<=ct;j++){let p=j/ct;coin(x+p*length,base+.7+Math.sin(p*Math.PI)*h);}};
const enemy=(x,z,spike=false,m=.45)=>foes.push({id:++id,x:u(x),base:u(x),z:u(z),vx:spike?0:-21,range:u(m),spike,w:spike?35:31,h:spike?37:33,gone:false,deadT:0});
const pipe=(x,z,h=1.55)=>block(x,z,'pipe',1.1,h);
const bricks=(x,count,z,question=-1)=>{for(let i=0;i<count;i++)block(x+i,z,i===question?'gift':'brick');};
const pad=(x,z,k)=>pads.push({x:u(x),z:u(z),k,used:false});
const token=(x,z)=>coin(x,z,'secret');
const phrases=[['草生える','また嘘？','だっさ'],['連投ｗｗ','本当か？','うるさっ'],['声ちがくね','アンチ乙','その言い訳'],['炎上確定','切り抜くぞ','拡散するぞ']];const comment=(x,z,label,type)=>targets.push({id:++id,x:u(x),z:u(z),label:phrases[type][(id+n)%3],type,w:101,h:37,gone:false});
let end=132;
if(n===0){
 [[0,20,0],[23.1,42,0],[42,53,1],[53,64,0],[67.3,88,0],[88,101,1.5],[101,112,0],[115.2,132,0]].forEach(q=>bank(...q));
 row(2,7,.62);enemy(6.7,0);arc(6.0,3,1.45);bricks(9,4,2.8,1);row(9.3,12.6,4.35,.7);token(11.1,4.6);enemy(14.5,0);pipe(16,0,.52);arc(19.15,4.55,2.6);enemy(26.1,0);arc(26,3.5,1.7);
 ledge(28,32,1.65);row(28.4,31.5,2.48);ledge(32,35,3.0);token(33.6,4);bricks(36,3,2.45,1);enemy(39.5,0);arc(40.8,3,1.8);
 enemy(47,1);row(43,48,1.7);pipe(49.3,1,1.15);arc(51,4.6,1.15,1);bricks(56,4,2.45,0);enemy(60.4,0);arc(63.2,4.9,2.65);row(69,72,.64);bricks(72,3,2.3,1);enemy(77.1,0,true,0);arc(76,3.7,2.35);
 ledge(79.6,83,1.8);token(81,3);ledge(83,87,2.4);row(83.3,86.4,3.2);arc(87,3,2.1);row(90,98,2.15);enemy(96,1.5);pipe(98.5,1.5,1.3);arc(100,5,1.3,1.5);
 bricks(105,3,2.2,2);enemy(109,0);arc(111.2,4.9,2.6);row(116.3,119,.65);block(120,0,'groundStep',1,.75);block(121,0,'groundStep',1,1.5);block(122,0,'groundStep',1.3,2.25);arc(122.2,3.5,1.2,2.25);row(128,130,.62);
}else if(n===1){
 [[0,17,0],[19.7,33,-.5],[33,48,1],[48,59,0],[61.8,73,0],[73,82,1.6],[82,96,-.8],[98.8,117,0],[117,123,1],[123,132,0]].forEach(q=>bank(...q));
 row(1,5,.65);enemy(5.7,0);pipe(8.1,0,1.5);arc(7.4,4.8,2.0);bricks(12,3,2.9,1);arc(16.1,4.9,2.65);enemy(24.8,-.5,true,0);arc(23.6,3.8,2.3,-.5);
 ledge(27,30,1.0);ledge(30,33,2.25);token(29.4,3.2);row(33.5,36.6,1.65);pipe(37.2,1,1.45);bricks(40.5,4,3.85,2);row(41,43.5,5.25);token(43.2,5.6);enemy(46,1);bricks(49,4,2.2,1);enemy(53.7,0,true,0);
 arc(58.1,5,2.8);ledge(64,68,1.4);pad(65.5,1.95,'pause');row(64.5,67.5,2.25);enemy(69.5,0);arc(72.1,4.7,2.4);row(74.5,78,2.3);pipe(79.5,1.6,1.1);
 arc(81,5,1.25,1.6);enemy(87,-.8);bricks(88,4,1.65,0);token(91.5,3.25);arc(95.1,5.35,3.05,-.8);row(101,104,.68);
 pipe(106,0,1.25);arc(105.4,4,1.9);ledge(111,115,1.75);pad(113.5,2.3,'spring');row(114,119,3.9);enemy(121,1);row(125,129,.7);
}else{
 [[0,15,0],[17.9,30,.7],[30,42,-.4],[44.9,56,0],[58.9,68,1.1],[68,80,0],[83.0,93,0],[93,104,1.5],[106.9,119,0],[119,132,.65]].forEach(q=>bank(...q));
 row(1,4,.65);enemy(5,0);bricks(6.5,3,2.5,1);token(8,4);pipe(10.0,0,1.15);arc(14,5.1,3.3);row(19,23,1.4);enemy(24.2,.7,true,0);arc(23,3.8,1.9,.7);ledge(25.5,29.5,2.4);row(26,29,3.25);arc(29,4,1.7,2.4);pad(34,-.4,'spring');bricks(36,3,2.5,1);enemy(38.8,-.4);arc(41.2,5.1,2.85,-.4);
 ledge(46,50,1.4);enemy(50,0,true,0);token(49,3);arc(49.3,5.0,2.4);pipe(52.6,0,1.0);arc(55.1,5.45,3.3);row(61,65,1.7);enemy(65,1.1);bricks(69,3,2.2,0);
 arc(75.4,3.1,2);arc(79.1,5.6,2.9);row(85,89,.65);pipe(89,0,1.25);arc(92.1,4.6,2.6);ledge(96,100,3.05);token(98.5,4.35);row(96.4,100,3.85);
 enemy(101,1.5);arc(103.1,5.3,1.9,1.5);bricks(110,4,2.6,2);enemy(115,0,true,0);arc(116,4.8,2.6);block(122,.65,'groundStep',1,.75);block(123,.65,'groundStep',1,1.5);block(124,.65,'groundStep',1,2.25);arc(124,3.4,1.35,2.9);row(128,130,1.25);
}
// The anti-comment cards occupy the upper route. They don't block the original course.
const clusters=[
 [[11.7,6.1,'連投',1],[10.4,1.8,'煽り',0],[12,3.85,'連投',1],[14,2.75,'アンチ',2],[28.2,3.0,'煽り',0],[30.8,4.25,'連投',1],[33,4.0,'アンチ',2],[55.8,2,'煽り',0],[57.3,3.55,'アンチ',2],[59.5,2.25,'連投',1],[72.4,1.5,'連投',1],[74.1,3.5,'煽り',0],[77,2.6,'アンチ',2],[104.2,2.0,'煽り',0],[106,3.5,'連投',1],[108.4,2.3,'アンチ',2]],
 [[42.4,6.4,'炎上',3],[11.6,1.9,'連投',1],[13.2,4.1,'煽り',0],[15.2,2.85,'アンチ',2],[39.9,2.3,'煽り',0],[42.0,4.95,'連投',1],[44,3.45,'炎上',3],[49,1.4,'アンチ',2],[51.1,3.45,'連投',1],[53,2.5,'炎上',3],[88,0.95,'アンチ',2],[90.4,2.95,'煽り',0],[93.0,1.9,'炎上',3],[112,2.8,'連投',1],[114.2,4.9,'アンチ',2],[116.5,2.7,'炎上',3]],
 [[112.7,6.8,'炎上',3],[6.2,1.8,'アンチ',2],[9.1,4,'連投',1],[11.4,2.5,'炎上',3],[25.4,2.5,'煽り',0],[27.8,4.1,'炎上',3],[29.8,3.2,'連投',1],[46.5,2.9,'連投',1],[49.3,4.4,'炎上',3],[52.5,2.2,'アンチ',2],[69.2,1.5,'炎上',3],[71,3.4,'煽り',0],[73.5,2.2,'連投',1],[109,1.5,'アンチ',2],[111.5,4,'炎上',3],[114.7,2.5,'連投',1],[122.5,3.4,'煽り',0],[125.4,5.15,'炎上',3],[128,3.1,'アンチ',2]]
];clusters[n].forEach(q=>comment(...q));
for(let t of solid)t.top=t.z+t.h;
solid.sort((a,b)=>a.x-b.x);coins.sort((a,b)=>a.x-b.x);foes.sort((a,b)=>a.x-b.x);
return{solid,coins,foes,pads,targets,end:u(end),n};}
function make(emit=()=>{}){
let w=build(0),s={stage:0,x:24,z:0,vx:VEL[0],vy:0,on:true,hold:false,held:0,buf:0,coyote:.1,wall:0,reverse:0,airSpin:false,spinT:0,pose:'run',poseT:0,t:0,clock:115,bubbles:2,bubbleT:0,bubbleFrom:null,checkpoint:{x:24,z:0},phase:'run',phaseT:0,coins:0,pinks:0,stagePinks:0,stomps:0,bricks:0,jumps:0,wallJumps:0,vaults:0,rolls:0,landed:0,flagHeight:0,runCycle:0,tapSeen:false,activePad:null,slam:false,slams:0,chain:0,chainUntil:0,peakChain:0,chainHits:0,commentKills:0,ricochets:0,shockKills:0,shots:[],waves:[],fans:956,coinRun:0,coinTime:-2};
function ev(k,d={}){emit(k,{t:s.t,x:s.x,z:s.z,stage:s.stage,phase:s.phase,...d});}
function kick(v=585,tag='jump'){s.slam=false;s.on=false;s.coyote=0;s.buf=0;s.vy=v;s.held=0;s.airSpin=false;s.spinT=0;s.pose=tag;s.poseT=.13;s.jumps++;ev(tag);}
function pop(){if(s.phase!=='bubble'||s.bubbleT<.82)return false;s.phase='run';s.on=true;s.hold=false;s.buf=0;s.vy=0;s.wall=0;s.reverse=0;s.airSpin=false;s.slam=false;s.shots=[];s.waves=[];s.pose='run';s.poseT=0;s.x=s.checkpoint.x;s.z=s.checkpoint.z;ev('pop');return true;}
function press(){if(s.hold||s.phase==='lost'||s.phase==='won'||s.phase==='clear')return false;s.hold=true;s.tapSeen=true;if(s.phase==='bubble'){pop();return true;}
 if(s.activePad){s.activePad.used=true;s.activePad=null;kick();return true;}
 if(s.wall){s.wallJumps++;s.reverse=.20;s.vx=-VEL[s.stage]*.93;kick(610,'wall');s.wall=0;return true;}
 if(s.on||s.coyote>0||s.pose==='vault'&&s.poseT>.04){if(s.pose==='vault')ev('trick');kick(590);return true;}
 if(!s.airSpin){s.airSpin=true;
 // A second, deliberately separate airborne tap is a stomp, but don't turn a save jump over a void into a trap.
 const land=w.solid.some(a=>a.solid&&a.top<=s.z+4&&a.x+a.w>=s.x-9&&a.x<=s.x+Math.max(28,Math.abs(s.vx)*.20));
 if(land&&s.z>-58){s.slam=true;s.vy=-Math.max(800,Math.abs(s.vy));s.spinT=0;s.pose='slam';s.poseT=.27;s.slams++;ev('slam');}
 else{s.spinT=.18;s.vy=Math.max(s.vy,-80);s.pose='spin';s.poseT=.18;ev('spin');}return true;}
 s.buf=.12;return true;}
function release(){if(!s.hold)return false;s.hold=false;if(s.vy>355)s.vy=355;return true;}
function lose(reason){s.slam=false;s.shots=[];s.waves=[];s.chain=0;s.hold=false;s.buf=0;s.activePad=null;s.wall=0;s.vy=0;s.on=false;if(!s.bubbles||reason==='time'){s.phase='lost';s.phaseT=0;ev('lose',{reason});return;}
 if(reason==='pit'){let prev=w.solid.filter(a=>a.k==='ground'&&a.x+a.w<s.x+5).at(-1);if(prev){let x=prev.x+prev.w-65;for(let j=0;j<8;j++){if(!w.solid.some(b=>b.k!=='ground'&&b.solid&&b.x+b.w>x-20&&b.x<x+15&&b.top>prev.top+6&&b.z<prev.top+H))break;x-=30;}s.checkpoint={x:Math.max(prev.x+17,x),z:prev.top};}}s.bubbles--;s.bubbleT=0;s.bubbleFrom={x:s.x,z:Math.max(-185,s.z)};s.phase='bubble';ev('bubble',{reason});}
let shotId=0;
function register(type,x,z,via='direct'){
 const next=s.t<=s.chainUntil?s.chain+1:1;s.chain=next;s.chainUntil=s.t+1.55;s.peakChain=Math.max(s.peakChain,next);s.chainHits++;s.fans+=type==='comment'?16:13;
 if(via==='ricochet')s.ricochets++;
 if(via==='shock')s.shockKills++;
 if(next===3||next===5||next===8||next%10===0){s.coins+=next;ev('combo',{x,z,count:next,bonus:next});}
 ev('chain',{x,z,count:next,via,kind:type});}
function breakables(){let a=[];for(let e of w.foes)if(!e.gone)a.push({k:'enemy',o:e,id:'e'+e.id,x:e.x,z:e.z+e.h*.54});for(let b of w.solid)if(b.solid&&(b.k==='brick'||b.k==='gift'&&!b.used))a.push({k:b.k,o:b,id:'b'+b.id,x:b.x+b.w/2,z:b.z+b.h*.55});for(let t of w.targets)if(!t.gone)a.push({k:'comment',o:t,id:'c'+t.id,x:t.x,z:t.z});return a;}
function bestTarget(x,z,exclude=''){return breakables().filter(a=>a.id!==exclude&&a.x>s.x-90&&a.x<s.x+295&&a.z>s.z-75&&a.z<s.z+350&&Math.hypot(a.x-x,a.z-z)>15).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0];}
function aim(q,target){if(!target)return false;let dx=target.x-q.x,dz=target.z-q.z,d=Math.max(1,Math.hypot(dx,dz)),m=835+Math.min(3,q.hops)*48;q.vx=m*dx/d;q.vz=m*dz/d;q.target=target.id;return true;}
function spawnShot(a){if(s.shots.length>=3)return;const q={id:++shotId,x:a.x,z:a.z,px:a.x,pz:a.z,vx:340,vz:570,kind:a.k,label:a.o.label||'BLOCK',type:a.o.type??2,spike:!!a.o.spike,ttl:1.25,hops:0,skip:a.id,skipT:.07,target:'',trail:[]};aim(q,bestTarget(q.x,q.z,a.id));s.shots.push(q);ev('ricochetLaunch',{x:q.x,z:q.z,kind:q.kind});}
function destroy(a,via,launch=false){
 if(a.k==='enemy'){if(a.o.gone)return false;a.o.gone=true;a.o.deadT=s.t;s.stomps++;s.coins+=4;ev('enemyBreak',{x:a.x,z:a.z,foe:a.o.id,spike:a.o.spike,via});}
 else if(a.k==='comment'){if(a.o.gone)return false;a.o.gone=true;s.commentKills++;s.coins+=5;ev('commentBreak',{x:a.x,z:a.z,label:a.o.label,type:a.o.type,via});}
 else if(a.k==='brick'){if(!a.o.solid)return false;a.o.solid=false;s.bricks++;s.coins+=2;ev('brick',{x:a.x,z:a.z,via});}
 else if(a.k==='gift'){if(a.o.used)return false;a.o.used=true;s.coins+=5;ev('gift',{x:a.x,z:a.z,via});}
 else return false;
 register(a.k,a.x,a.z,via);if(launch)spawnShot(a);return true;
}
function shock(x,z){if(!s.slam)return;s.slam=false;s.airSpin=true;const radius=108+Math.min(35,s.chain*5);
 s.waves.push({x,z,age:0,radius,seen:new Set(),launches:0});ev('shock',{x,z,radius,count:s.chain});
}
function advanceWaves(dt){
 if(s.chain&&s.t>s.chainUntil)s.chain=0;
 for(let v of s.waves){v.age+=dt;let r=v.radius*Math.min(1,.30+v.age/.18);for(let a of breakables()){if(v.seen.has(a.id)||Math.hypot(a.x-v.x,(a.z-v.z)*.74)>r)continue;v.seen.add(a.id);if(destroy(a,'shock',v.launches<2))v.launches++;}}
 s.waves=s.waves.filter(v=>v.age<.25);
 for(let q of s.shots){q.ttl-=dt;q.skipT-=dt;q.px=q.x;q.pz=q.z;let candidates=breakables();let t=candidates.find(a=>a.id===q.target);if(!t||q.skipT<=0&&q.target===q.skip)aim(q,bestTarget(q.x,q.z,q.skip));
  // Real moving projectile, not a delayed reward. Bound it to the active playfield, rebound and retarget on actual contact.
  if(t&&q.hops<5)aim(q,t);q.x+=q.vx*dt;q.z+=q.vz*dt;let left=s.x-100,right=s.x+304,bottom=Math.max(-115,s.z-120),top=s.z+355;
  if(q.x<left){q.x=left;q.vx=Math.abs(q.vx);q.target='';}if(q.x>right){q.x=right;q.vx=-Math.abs(q.vx);q.target='';}if(q.z<bottom){q.z=bottom;q.vz=Math.abs(q.vz);q.target='';}if(q.z>top){q.z=top;q.vz=-Math.abs(q.vz);q.target='';}
  if(!q.trail.length||Math.hypot(q.x-q.trail.at(-1).x,q.z-q.trail.at(-1).z)>15){q.trail.push({x:q.x,z:q.z});if(q.trail.length>7)q.trail.shift();}
  for(let a of breakables()){if(q.skipT>0&&a.id===q.skip||Math.hypot(a.x-q.x,(a.z-q.z)*.95)>(a.k==='comment'?34:25))continue;if(destroy(a,'ricochet')){q.hops++;q.skip=a.id;q.skipT=.10;q.target='';ev('ricochet',{x:q.x,z:q.z,count:s.chain,hops:q.hops});let k=bestTarget(q.x,q.z,a.id);if(!aim(q,k)){q.vx=-q.vx*.86;q.vz=Math.max(340,-q.vz);}break;}}
 }
 s.shots=s.shots.filter(q=>q.ttl>0&&q.hops<5);
}
function stomp(e){if(e.gone)return;let active=s.slam||s.tapSeen&&s.t>0.1;let slam=s.slam;e.gone=true;e.deadT=s.t;s.stomps++;s.coins+=3;s.vy=s.hold?456:340;s.held=.10;s.on=false;s.airSpin=slam;s.pose='stomp';s.poseT=.20;ev('stomp',{x:e.x,z:e.z+e.h*.6,foe:e.id,slam});if(active)register('enemy',e.x,e.z+e.h*.6);if(slam){spawnShot({k:'enemy',o:e,id:'e'+e.id,x:e.x,z:e.z+e.h*.6});shock(s.x,s.z);}}
function smash(b){if(!b.solid||b.k!=='brick'&&b.k!=='gift')return;if(b.k==='brick'){b.solid=false;s.bricks++;ev('brick',{x:b.x+b.w/2,z:b.z+b.h/2});if(s.tapSeen){register('brick',b.x+b.w/2,b.z+b.h/2);}}else{if(!b.used){s.coins+=5;b.used=true;ev('gift',{x:b.x+b.w/2,z:b.top});if(s.tapSeen)register('gift',b.x+b.w/2,b.top);}}}
function safe(x){let z=null;for(let a of w.solid){if(a.x>x)break;if(a.solid&&(a.k==='ground'||a.k==='groundStep')&&x>=a.x+26&&x<a.x+a.w-59)z=Math.max(z??-999,a.top);}return z;}
function step(dt){
 s.t+=dt;
 if(s.phase==='lost'||s.phase==='won'){s.phaseT+=dt;return;}
 if(s.phase==='clear'){s.phaseT+=dt;if(s.phaseT>.92){s.stage++;s.bubbles=2;s.slam=false;s.shots=[];s.waves=[];s.chain=0;w=build(s.stage);s.x=24;s.z=w.solid[0].top;s.on=true;s.vy=0;s.wall=0;s.reverse=0;s.hold=false;s.held=0;s.buf=0;s.coyote=.1;s.phase='run';s.phaseT=0;s.stagePinks=0;s.checkpoint={x:s.x,z:s.z};s.activePad=null;ev('stage');}return;}
 s.clock-=dt;if(s.clock<=0){s.clock=0;lose('time');return;}
 if(s.phase==='bubble'){s.bubbleT+=dt;let u=Math.min(1,s.bubbleT/.95);u=1-(1-u)**2;const b=s.bubbleFrom;s.x=b.x+(s.checkpoint.x-b.x)*u;s.z=b.z+(s.checkpoint.z+38-b.z)*u+Math.sin(u*Math.PI)*58;if(s.bubbleT>=2.0)pop();return;}
 s.poseT=Math.max(0,s.poseT-dt);s.spinT=Math.max(0,s.spinT-dt);s.runCycle+=dt*Math.abs(s.vx)/20;s.buf-=dt;s.coyote-=dt;s.held+=dt;if(s.reverse>0)s.reverse-=dt;
 for(let e of w.foes){if(e.gone||Math.abs(e.x-s.x)>600||!e.range)continue;e.x+=e.vx*dt;if(Math.abs(e.x-e.base)>e.range){e.x=e.base+Math.sign(e.x-e.base)*e.range;e.vx=-e.vx;}}
 if(s.activePad){s.vx=0;if(s.hold){s.activePad.used=true;s.activePad=null;kick();}else return;}
 const prevX=s.x,prevZ=s.z;let vx=s.reverse>0?-VEL[s.stage]*.93:VEL[s.stage];s.vx=vx;let nx=prevX+vx*dt,wall=0;
 for(let a of w.solid){if(a.x>Math.max(nx,prevX)+R+2)break;if(!a.solid||a.x+a.w<Math.min(nx,prevX)-R-2||s.z>=a.top-.8||s.z+H<=a.z+1)continue;
  if(vx>0&&prevX+R<=a.x+1.0&&nx+R>=a.x){if(s.on&&a.top-s.z<25&&a.top>s.z){s.z=a.top;s.pose='vault';s.poseT=.16;s.vaults++;ev('vault');}else{nx=Math.min(nx,a.x-R);wall=1;}}
  else if(vx<0&&prevX-R>=a.x+a.w-1&&nx-R<a.x+a.w){nx=Math.max(nx,a.x+a.w+R);wall=-1;}}
 s.x=nx;s.wall=wall;
 if(wall){s.vx=0;if(!s.on&&s.vy<-95)s.vy=-95;}
 let landing=-10000;for(let a of w.solid){if(a.x>s.x+R)break;if(a.solid&&a.x+a.w>s.x-R+1&&a.top<=Math.max(prevZ,s.z)+1.5&&a.x<s.x+R-1)landing=Math.max(landing,a.top);}
 if(s.on&&(landing<s.z-1.1||s.z<landing-.9)){s.on=false;s.coyote=.14;}
 if(s.on){s.z=landing;s.vy=0;s.coyote=.14;s.airSpin=false;s.spinT=0;}else{
   let grav=s.hold&&s.held<.28&&s.vy>0?720:s.spinT>0?650:1400;s.vy-=grav*dt;if(wall&&s.vy< -115)s.vy=-115;s.z+=s.vy*dt;
   if(s.vy>0){for(let a of w.solid){if(a.x>s.x+R)break;if(!a.solid||a.x+a.w<s.x-R+1||a.x>s.x+R-1)continue;if(prevZ+H<=a.z+1&&s.z+H>=a.z){s.z=a.z-H-.1;s.vy=-80;smash(a);ev('bonk',{x:s.x,z:a.z});break;}}}
   if(s.vy<=0&&prevZ>=landing-1.8&&s.z<=landing){let fall=-s.vy;s.z=landing;s.vy=0;s.on=true;s.coyote=.09;s.wall=0;s.landed++;s.airSpin=false;let slammed=s.slam;if(slammed){shock(s.x,s.z);s.pose='stomp';s.poseT=.21;}if(fall>260&&!slammed){s.pose=fall>580?'roll':'land';s.poseT=fall>580?.28:.12;if(fall>580)s.rolls++;ev('land',{roll:fall>580,fall});}if(s.buf>0&&s.hold)kick();}
 }
 advanceWaves(dt);
 // Small non-spiked enemies can be vaulted on approach. Their bodies are NOT invulnerability barriers.
 for(let e of w.foes){if(e.gone||e.x+e.w<s.x-R-10||e.x>s.x+R+45)continue;
   const dx=e.x-s.x,within=Math.abs(dx)<R+e.w*.43;
   if(!e.spike&&s.on&&Math.abs(s.z-e.z)<4&&dx>4&&dx<R+e.w*.5+28){s.vaults++;s.on=false;s.pose='vault';s.poseT=.36;s.vy=355;s.held=.26;ev('vault',{x:e.x,z:e.z});}
   else if(within&&(!e.spike||s.slam)&&s.vy<0&&prevZ>=e.z+e.h-7&&s.z<=e.z+e.h+3){s.z=e.z+e.h;stomp(e);}
   else if(within&&!e.spike&&s.spinT>0&&s.z<e.z+e.h+8&&s.z+H>e.z+4){stomp(e);}
   else if(within&&!s.slam&&!(s.pose==='vault'&&s.poseT>0&&!e.spike)&&s.z<e.z+e.h-4&&s.z+H>e.z+5){lose(e.spike?'spike':'enemy');return;}
 }
 for(let p of w.pads){if(p.used||!s.on||Math.abs(s.x-p.x)>15||Math.abs(s.z-p.z)>3)continue;if(p.k==='spring'){p.used=true;kick(730,'spring');}else{s.activePad=p;ev('pause');}}
 for(let c of w.coins){if(c.got||c.x<s.x-40)continue;if(c.x>s.x+37)break;if(Math.abs(c.x-s.x)<(c.k==='secret'?24:18)&&c.z>=s.z-9&&c.z<=s.z+H+12){c.got=true;s.coins+=c.k==='secret'?10:1;s.coinRun=s.t-s.coinTime<.55?s.coinRun+1:1;s.coinTime=s.t;s.fans+=c.k==='secret'?15:2;if(c.k==='secret'){s.pinks++;s.stagePinks++;}ev('coin',{x:c.x,z:c.z,k:c.k,run:s.coinRun});}}
 if(s.on){let a=safe(s.x);if(a!=null&&Math.abs(a-s.z)<2&&!w.solid.some(b=>b.k!=='ground'&&b.solid&&b.x+b.w>s.x-13&&b.x<s.x+32&&b.top>s.z+6&&b.z<s.z+H)&&!w.foes.some(e=>!e.gone&&e.spike&&Math.abs(e.x-s.x)<85))s.checkpoint={x:s.x-2,z:a};}
 if(s.z<-188){lose('pit');return;}
 if(s.x>=w.end-U*1.35){s.flagHeight=Math.max(0,Math.min(4,Math.round(s.z/U)));s.coins+=5+s.flagHeight*5;s.phaseT=0;s.hold=false;s.phase=s.stage===2?'won':'clear';ev('goal',{height:s.flagHeight,earned:s.stage===2&&(s.peakChain>=4||s.commentKills>=6),chain:s.peakChain});}
}
function advance(dt){for(let d=Math.min(.28,Math.max(0,dt));d>1e-7;){let h=Math.min(d,1/120);step(h);d-=h;}}
return{s,get world(){return w},press,release,advance};}
return{make,build,NAMES,U,VEL,H,R};});

