'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),E=require('../web/comment-race-engine.js');
assert.deepEqual(E.stageBounds,[0,1120,2520,4590]);
assert.deepEqual(E.stageAirSpeeds,[80.4,85,90]);
const stageArt=['race-skyline190-highway','race-skyline190-dome','race-stage190-2','race-stage190-3','race-crest190-2','race-crest190-3'];
for(const file of ['comment-race-engine.js','comment-race.js','comment-race.css','race182-host.js','index.html'])assert(fs.readFileSync(path.join(root,'web',file)).equals(fs.readFileSync(path.join(root,'dist',file))),file);
for(const key of stageArt){
 const p='part3/race/assets/'+key+'.webp',w=fs.readFileSync(path.join(root,'web',p)),d=fs.readFileSync(path.join(root,'dist',p));
 assert(w.equals(d));assert(w.subarray(8,12).toString()==='WEBP');assert(w.length>10_000&&w.length<400_000);assert(fs.readFileSync(path.join(root,'web/comment-race.js'),'utf8').includes(key+'.webp'));
}
const results=[];
for(const seed of [179,180,181,182,183,184]){
 let g=E.create(seed),s=g.state,n=0,events=[],lastStage=1,prevTime=0,prevPos=0,prevAnger=0;
 while(s.status==='racing'&&s.time<100){
  const p=s.player;let lane=0,tap=false;if(!(n++%3)){
    if(p.danger||p.crashLeft)tap=true;
    if(!p.slipLeft&&Math.abs(p.lanePos-p.lane)<.11){
     const near=s.objects.filter(o=>o.x+o.w+1>p.x&&o.x-p.x<34),unsafe=l=>near.some(o=>o.lane===l&&['block','mud'].includes(o.type));
     const ramp=near.find(o=>o.type==='ramp'&&Math.abs(o.lane-p.lane)<2&&!unsafe(o.lane));
     const aim=unsafe(p.lane)?[p.lane+1,p.lane-1].find(l=>l>=0&&l<3&&!unsafe(l)):ramp?ramp.lane:p.lane;
     if(aim!=null&&aim!==p.lane){lane=Math.sign(aim-p.lane);tap=false}
    }
  }
  const es=g.step(1/30,{tap,lane});events.push(...es);
  assert(s.time>=prevTime&&p.x>=prevPos&&s.anger===prevAnger+es.filter(e=>e.type==='comment'&&e.rider==='player').length-es.filter(e=>e.type==='heart').length);
  if(s.stage!==lastStage){
   assert.equal(s.stage,lastStage+1);
   const ev=es.filter(e=>e.type==='stage');assert.equal(ev.length,1);assert.equal(ev[0].stage,s.stage);assert.equal(ev[0].anger,s.anger);assert(p.x>=E.stageBounds[s.stage-1]);assert(p.x-prevPos<=3.1);assert(s.time-prevTime<=.034);
   lastStage=s.stage;
  }
  prevTime=s.time;prevAnger=s.anger;prevPos=p.x;
 }
 assert.equal(s.status,'finished');assert.equal(s.stage,3);assert.equal(events.filter(e=>e.type==='finish').length,1);
 assert.deepEqual(events.filter(e=>e.type==='stage').map(e=>e.stage),[2,3]);
 results.push({seed,won:s.won,time:+s.time.toFixed(2),anger:s.anger});
}
assert(results.some(r=>r.won)&&results.some(r=>!r.won));
const idle=E.create(182);while(idle.state.status==='racing'&&idle.state.time<100)idle.step(1/60);
assert.equal(idle.state.status,'gameover');assert.equal(idle.state.reason,'anger');
console.log('Race190 real input routes, no reset or premature finish, both outcomes, art mirror and no hidden controls:',JSON.stringify(results));
