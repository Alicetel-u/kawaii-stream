'use strict';
const {test}=require('node:test'),A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const E=require('../web/comment-race-engine.js'),H=1/120;
const near=(a,b,t=1e-6)=>A.ok(Math.abs(a-b)<=t,`${a} != ${b}`);
const ev=(es,k,who='player')=>es.filter(e=>e.type===k&&e.rider===who);
const skip=(g,n,input={})=>{let es=[];while(n-->0)es.push(...g.step(H,input));return es;};
function bare(os=[]){const g=E.create(182);g.state.objects=os;return g;}
function hill(big=false){const w=big?19:9,h=big?12.2:5.7,landingW=big?28:14;return {id:33,type:'ramp',lane:1,x:16,w,h,landingX:16+w,landingH:h,landingW,landingLead:0,super:big};}
const board=(id,x,lane=1,w=8)=>({id,x,lane,w,h:4.7,type:'block',label:'チュキ♡'});
function fly(mode='idle',big=false){const g=bare([hill(big)]),p=g.state.player,es=[],trace=[];
 while(g.state.time<5){const tap=!p.grounded&&!p.airBroken&&(mode==='early'&&p.airTime>.15||mode==='perfect'&&p.danger||mode==='late'&&p.vy<0&&p.height<1.5);
  es.push(...g.step(H,{tap,hold:mode==='held'}));trace.push({t:g.state.time,x:p.x,z:p.height,pitch:p.pitch,v:p.speed,danger:p.danger,broken:p.airBroken,air:!p.grounded});
  if(ev(es,'land').length)break;
 }
 return {p,g,es,trace,launch:ev(es,'launch')[0],warning:ev(es,'danger')[0],br:ev(es,'break')[0],land:ev(es,'land')[0],crash:ev(es,'crash')[0]};
}
test('01 UMD and Node agree; seeded reset preserves the state reference and clears anger',()=>{
 const ctx=vm.createContext({});vm.runInContext(fs.readFileSync(require.resolve('../web/comment-race-engine.js'),'utf8'),ctx);A.equal(ctx.CommentRaceEngine.maxSpeed,E.maxSpeed);
 const g=E.create(151),s=g.state;s.anger=2;A.equal(g.reset(151),s);A.deepEqual(s,E.create(151).state);A.ok([152,153,154,155,156].some(i=>E.create(i).state.objects.some((o,j)=>o.lane!==s.objects[j].lane)));
});
test('02 always-on ground speed at any frame rate, held/changing finger does not heat or slow bike',()=>{
 const samples=[30,60,120].map(f=>{const g=bare(),p=g.state.player;for(let i=0;i<f*10;i++)g.step(1/f,{hold:i>f});near(p.x,468);near(p.speed,46.8);near(p.heat,0);A.ok(!p.rearm&&!p.overheated);return g.state;});
 A.deepEqual(samples[0],samples[1]);A.deepEqual(samples[1],samples[2]);
});
test('03 opening signs on opposite sides; center reaches the first crest unobstructed and can break safely (64 seeds)',()=>{
 for(let i=151;i<215;i++){const g=E.create(i),s=g.state,p=s.player;
  A.deepEqual(s.objects.filter(o=>o.type==='block'&&o.x<119).map(o=>[o.x,o.lane]),[[29,2],[64,0]]);
  let es=[];while(p.x<270)es.push(...g.step(H,{tap:p.danger}));
  A.equal(s.anger,0);A.equal(ev(es,'crash').length,0);A.equal(ev(es,'launch').length,1);A.equal(ev(es,'land')[0].grade,'perfect');
 }
});
test('04 no small bumps; wide mud and legible comments; triangular faces physical and do not overlap other triangles on their lane',()=>{
 for(let s=151;s<215;s++){const os=E.create(s).state.objects;A.ok(os.every(o=>['block','mud','ramp'].includes(o.type)));
  A.ok(os.filter(o=>o.type==='mud').every(o=>o.w>=23));A.ok(os.filter(o=>o.type==='block').every(o=>o.w>=9&&o.h>=4));
  for(const o of os.filter(o=>o.type==='ramp')){near(o.landingX,o.x+o.w);near(o.landingH,o.h);near(o.landingLead,0);A.ok(o.h/o.w>.6&&o.h/o.w<.68&&o.landingW>o.w);
   A.ok(!os.some(q=>q.type==='ramp'&&q.lane===o.lane&&q.x>o.x&&q.x<o.landingX+o.landingW));}
 }
 const o=hill(),g=bare([o]),p=g.state.player;let n=0;
 while(p.grounded&&g.state.time<1){g.step(H,{});if(p.grounded&&p.x>o.x&&p.x<o.landingX){near(p.height,o.h*(p.x-o.x)/o.w);near(p.pitch,Math.atan(o.h/o.w));n++;}}
 A.ok(n>=17);const d=bare([o]),q=d.state.player;q.x=o.landingX+4;q.height=o.h*(1-4/o.landingW);d.step(H,{});near(q.height,o.h*(1-(q.x-o.landingX)/o.landingW));near(q.surfaceSlope,Math.atan(-o.h/o.landingW));
});
test('05 mandatory first ramp self-launches to at least 280 km/h in under .33s and flies >120m with no input',()=>{
 const z=fly(),f=z.trace.find(t=>t.v>=78);A.ok(f&&f.t-z.launch.time<.33);near(Math.max(...z.trace.map(t=>t.v)),80.4);
 A.ok(z.land.apex>14&&z.land.x-z.launch.x>120&&z.land.airTime>1.65);
});
test('06 large triangle gives materially more altitude and hang time than first, and does not clip floors',()=>{
 const a=fly(),b=fly('perfect',true);A.ok(b.land.apex>a.land.apex+9&&b.land.airTime>a.land.airTime+.4&&b.land.x-b.launch.x>a.land.x-a.launch.x+25);
 A.ok(b.trace.every(t=>t.z>=0&&Number.isFinite(t.pitch)));
});
test('07 sustained touch has no hidden accelerometer; whole trajectory matches hands-off',()=>{
 const a=fly(),b=fly('held');A.deepEqual(a.trace,b.trace);A.deepEqual(a.es,b.es);A.equal(a.land.grade,'crash');
});
test('08 smooth automatic pitch, one danger notice, generous reaction time before an untouched bike falls',()=>{
 for(const big of [false,true]){const q=fly('idle',big),air=q.trace.filter(t=>t.air);A.equal(ev(q.es,'danger').length,1);A.equal(q.crash.reason,'overturn');
  A.ok(q.warning.time-q.launch.time>.50&&q.crash.time-q.warning.time>=.85);
  A.ok(air.every((t,i)=>i===0||t.pitch-air[i-1].pitch>=-.001&&t.pitch-air[i-1].pitch<.024));
 }
});
test('09 a single early tap safely lands; a danger tap earns perfect grade, with no air-braking',()=>{
 for(const mode of ['early','perfect','late']){const q=fly(mode);A.equal(ev(q.es,'break').length,1);A.equal(q.br.perfect,mode!=='early');A.equal(q.land.grade,mode==='early'?'clean':'perfect');A.ok(!q.crash);
  const subsequent=q.trace.filter(t=>t.broken&&t.air);A.ok(subsequent.every((t,i)=>!i||t.v+.001>=subsequent[i-1].v));near(q.p.speed,E.maxSpeed);
 }
});
test('10 repeated taps do not duplicate the break, alter speed, or emit a warning after early break; simultaneous up/down tap is optional',()=>{
 const g=bare([hill()]),p=g.state.player;let es=[],n=0;
 while(!ev(es,'land').length){es.push(...g.step(H,{tap:!p.grounded&&n++%2===0,lane:0}));}
 A.equal(ev(es,'break').length,1);A.equal(ev(es,'danger').length,0);A.equal(ev(es,'land')[0].grade,'clean');near(p.speed,E.maxSpeed);
});
test('11 midair swipe moves immediately by one lane without dropping speed or producing a break',()=>{
 const g=bare([hill(true)]),p=g.state.player;while(p.grounded||p.airTime<.4)g.step(H,{});
 const old=p.lanePos,v=p.speed;let es=g.step(H,{lane:1});A.equal(ev(es,'lane').length,1);A.equal(ev(es,'break').length,0);A.ok(!p.grounded&&p.lanePos>old&&p.lanePos<old+.05);near(p.speed,v);
 skip(g,31);near(p.lanePos,2);A.equal(p.lane,2);
});
test('12 mud temporarily locks steering, not speed, then releases; no hidden braking',()=>{
 const g=bare([{type:'mud',id:1,x:10,w:26,h:0,lane:1}]),p=g.state.player;while(!p.inMud)g.step(H,{});
 const x=p.x;g.step(H,{lane:-1});near(p.lanePos,1);skip(g,56);A.ok(p.slipLeft>0&&p.x>x+19);near(p.speed,46.8);skip(g,15);g.step(H,{lane:-1});A.equal(p.lane,0);
});
test('13 comment touching vs empty course has identical speed, x, pitch, height and lane in every frame; one effect per sign only',()=>{
 const g=bare([board(4,12,1,32)]),n=bare(),es=[];for(let i=0;i<180;i++){es.push(...g.step(H,{}));n.step(H,{});for(const k of ['x','pitch','speed','height','lanePos','crashes','crashLeft'])near(g.state.player[k],n.state.player[k]);}
 A.equal(ev(es,'comment').length,1);A.equal(g.state.anger,1);A.equal(ev(es,'comment')[0].label,'チュキ♡');A.equal(ev(es,'crash').length,0);
});
test('14 opponent may pop comments independently with zero player anger and zero penalty',()=>{
 const g=bare([board(4,12,0,25)]),n=bare(),es=[];for(let i=0;i<110;i++){es.push(...g.step(H,{}));n.step(H,{});for(const k of ['x','speed','pitch','height','crashes'])near(g.state.rival[k],n.state.rival[k]);}A.equal(g.state.anger,0);A.equal(ev(es,'comment','rival').length,1);A.ok(g.state.rival._touched.has(4)&&!g.state.player._touched.has(4));
});
test('15 sampling five separate comment signs freezes on fifth interaction, max once, no post-stop physics or normal finish',()=>{
 const g=bare(Array.from({length:6},(_,i)=>board(90+i,5+i*11))),s=g.state;let es=[];while(s.status==='racing')es.push(...g.step(1/30,{}));
 A.deepEqual(ev(es,'comment').map(e=>e.anger),[1,2,3,4,5]);A.equal(ev(es,'angerMax').length,1);A.equal(es.at(-1).type,'angerMax');
 A.equal(es.at(-1).time,ev(es,'comment').at(-1).time);A.equal(es.at(-1).reason,'anger');A.equal(s.status,'gameover');A.equal(s.reason,'anger');A.equal(s.won,false);A.equal(s.winner,null);A.ok(!s.finishTime&&!es.some(e=>e.type==='finish'));
 const snapshot=structuredClone(s);skip(g,600,{tap:true,lane:1});A.deepEqual(s,snapshot);g.reset();A.equal(s.status,'racing');A.equal(s.anger,0);
});
test('16 two touching signs in one very large frame cannot exceed the maximum, even inside the finish gate',()=>{
 const g=bare(),s=g.state,p=s.player;p.x=E.distance-.2;s.rival.x=p.x-3;s.anger=4;s.objects=[board(77,E.distance),board(78,E.distance)];
 const es=g.step(.25,{});A.equal(s.status,'gameover');A.equal(s.anger,5);A.deepEqual(es.map(e=>e.type),['comment','angerMax']);
});
test('17 a rear impact knocks down the rival, clear lanes never collide',()=>{
 function cr(gap,l,ps,rs){const g=bare(),s=g.state;Object.assign(s.player,{x:30,speed:ps,lane:1,lanePos:1});Object.assign(s.rival,{x:30+gap,speed:rs,lane:l,lanePos:l});return g.step(H,{});}
 for(const [d,l,v,w,who] of [[3.8,1,54,41,'rival'],[-3.8,1,37,49,'rival']]){const es=cr(d,l,v,w);A.equal(ev(es,'crash',who).length,1);A.equal(es.filter(e=>e.type==='crash').length,1);}
 A.equal(cr(3.8,2,54,41).filter(e=>e.type==='crash').length,0);
});
test('18 overturned rider is thrown and recovers after 1.72s; distinct taps speed recovery with protected remount',()=>{
 function check(mash,held){const r=fly(),g=r.g,p=r.p;let es=[],n=0,al=0;
 while(!ev(es,'recover').length){const tap=mash&&(held||n%18===0);es.push(...g.step(H,{tap}));al=Math.max(al,p.riderThrow);n++;}
 return {time:ev(es,'recover')[0].time-r.crash.time,al,es,p};}
 const a=check(false),b=check(true),c=check(true,true);near(a.time,1.725,.02);A.ok(b.time<a.time-.45&&b.time>.55&&b.p.invuln>.9);A.ok(a.al>.98);A.ok(ev(b.es,'mash').length>=3&&ev(c.es,'mash').length<=1);
});
function race(seed,mode){
 const g=E.create(seed),s=g.state,p=s.player,r=s.rival;let low=7.4,high=7.4,peak=0,fmax=0,lands=0,clean=0,br=0,next=0,chosen=1,wake=0,lastTap=-1,angerSignal=0,fin=0;
 while(s.status==='racing'&&s.time<95){
  let tap=false,lane=0;const oldP=p.x,oldR=r.x;
  if(mode!=='idle'&&mode!=='held'){
   if(s.time>=next){next=s.time+(mode==='beginner'?.20:.085);
    const near=s.objects.find(o=>o.type==='block'&&!p._touched.has(o.id)&&o.lane===p.lane&&o.x>=p.x-1&&o.x<p.x+(mode==='beginner'?29:39));
    if(near){const candidates=[0,1,2].filter(l=>!s.objects.some(z=>z.type==='block'&&z.lane===l&&z.x>p.x-1&&z.x<p.x+45));
     if(candidates.length){chosen=candidates.sort((a,b)=>Math.abs(a-p.lane)-Math.abs(b-p.lane))[0];wake=s.time+.45;}}
    else if(mode==='jump'&&s.time>wake){const ramp=s.objects.find(o=>o.type==='ramp'&&o.x>p.x+1&&o.x<p.x+40);if(ramp)chosen=ramp.lane;}
   }
   if(Math.abs(p.lane-p.lanePos)<.16&&p.lane!==chosen)lane=Math.sign(chosen-p.lane);
   tap=!p.grounded&&!p.airBroken&&(mode==='early'?p.airTime>.24:p.danger&&(mode!=='beginner'||p.warningAge>.27));
   if(p.crashLeft&&s.time-lastTap>.16){tap=true;lastTap=s.time;}
  }
  const es=g.step(1/30,{tap,lane,hold:mode==='held'});fin+=es.filter(e=>e.type==='finish').length;angerSignal+=ev(es,'angerMax').length;br+=ev(es,'break').length;
  const ls=ev(es,'land');lands+=ls.length;clean+=ls.filter(e=>e.clean).length;fmax=Math.max(fmax,p.height);
  peak=Math.max(peak,(p.x-oldP)*30,(r.x-oldR)*30);A.ok(p.x>=oldP&&r.x>=oldR);
  low=Math.min(low,r.x-p.x);high=Math.max(high,r.x-p.x);
 }return {s,low,high,peak,fmax,lands,clean,br,angerSignal,fin};
}
test('19 64 seeds x 6 real digital policies: no cheating finish, no disappearing rival, fair novice results; course fits one session',()=>{
 const out={};let lo=1e3,hi=-1e3,m=0;
 for(const mode of ['idle','held','beginner','early','perfect','jump']){const t={win:0,anger:0,min:99,max:0,breaks:0,landings:0};
  for(let seed=151;seed<215;seed++){const a=race(seed,mode),s=a.s;A.notEqual(s.status,'racing');
   if(s.status==='gameover'){A.equal(a.angerSignal,1);A.equal(a.fin,0);A.equal(s.reason,'anger');t.anger++;}else{near(s.player.x,s.distance);A.equal(s.won,true);A.equal(s.winner,s.player.x>=s.rival.x?"player":"rival");A.equal(a.fin,1);A.equal(a.angerSignal,0);}
   t.win+=s.won;t.breaks+=a.br;t.landings+=a.lands;t.min=Math.min(t.min,s.time);t.max=Math.max(t.max,s.time);lo=Math.min(lo,a.low);hi=Math.max(hi,a.high);m=Math.max(m,a.peak);
  }out[mode]=t;
 }
 console.log('384 real-input races',JSON.stringify(out),'gap',lo,hi,'max m/s',m);
 for(const t of Object.values(out))A.equal(t.win+t.anger,64);A.ok(out.beginner.win>=34&&out.jump.win>=48&&out.jump.win>out.idle.win&&out.perfect.win>out.held.win);
 A.ok(out.beginner.anger<=8&&out.early.anger<=4);A.deepEqual(out.idle,out.held);
 A.ok(lo>=-4.401&&hi<20.21&&m<=Math.max(...E.stageAirSpeeds)+.001);A.ok(out.jump.min>=65&&out.beginner.max<=85);
});
test('20 real course revisits at 30/60/120Hz: first danger, break, clean landing, and track positions match',()=>{
 const collect=fr=>{const g=E.create(182),es=[];let t=0;while(t++<fr*6){const s=g.state,p=s.player;es.push(...g.step(1/fr,{tap:p.danger}));}return {es,p:g.state.player};};
 const runs=[30,60,120].map(collect);for(const a of runs){A.equal(ev(a.es,'break')[0].perfect,true);A.equal(ev(a.es,'land')[0].grade,'perfect');near(a.p.x,runs[0].p.x);near(a.p.speed,runs[0].p.speed);}
});

test('ram disables rival for ten seconds and grants at most one usable heart per stage',()=>{
 const g=bare(),s=g.state,p=s.player,r=s.rival;
 function ram(){
  Object.assign(p,{speed:54,lane:1,lanePos:1});
  Object.assign(r,{x:p.x+3.8,speed:41,lane:1,lanePos:1});
  const es=g.step(H);A.equal(p.crashLeft,0);A.equal(r.crashLeft,10);
  return ev(es,'heart').length
 }
 function revive(){
  skip(g,1199);near(r.crashLeft,H);A.equal(ev(g.step(H),'recover','rival').length,1);
  skip(g,126);A.equal(r.crashLeft,0)
 }
 A.equal(ram(),0);A.equal(s.heartStage,0);revive();
 s.anger=3;A.equal(ram(),1);A.equal(s.anger,2);revive();
 A.equal(s.stage,1);A.equal(ram(),0);A.equal(s.anger,2);revive();
 A.equal(s.stage,2);A.equal(ram(),1);A.equal(s.anger,1);
 g.reset();A.equal(s.heartStage,0)
})

test('player can ram by swiping on the opening straight with no speed advantage',()=>{
 for(const fps of [30,60,120]){
  const g=E.create(182),s=g.state;
  s.anger=2;
  const es=[];
  for(let i=0;i<fps;i++)es.push(...g.step(1/fps,{lane:i===0?-1:0}));
  A.equal(ev(es,'contact').length,1);A.equal(ev(es,'heart').length,1);
  A.equal(s.anger,1);A.equal(s.player.crashLeft,0);A.ok(s.rival.crashLeft>9);
 }
});
test('equal-speed overlap counts, separate lanes and high flyovers do not',()=>{
 for(const [gap,lane,height,hit] of [[10,1,0,true],[-3,1,0,true],[15,1,0,false],[7,0,0,false],[7,1,9,false]]){
  const g=bare(),s=g.state;
  Object.assign(s.rival,{x:30+gap,lane,lanePos:lane,speed:46.8});
  Object.assign(s.player,{x:30,height,grounded:!height,speed:46.8});
  A.equal(ev(g.step(H),'contact').length,Number(hit));
 }
});
