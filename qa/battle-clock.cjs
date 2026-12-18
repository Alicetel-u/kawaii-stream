const assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs');
const window={};vm.runInNewContext(fs.readFileSync(__dirname+'/../web/battle-clock.js','utf8'),{window});
function rig(){
 let time=0,task,ended=0;const seen=[];
 const c=window.makeBattleClock({show:s=>seen.push([time,s]),expire:()=>ended++,
 now:()=>time,schedule:(f,d)=>(task={f,at:time+d}),cancel:()=>{task=null}});
 return {c,seen,advance(t){while(task&&task.at<=t){let x=task;task=null;time=x.at;x.f();}time=t;},ended:()=>ended};
}
const r=rig();r.c.start();r.advance(3500);
assert.deepEqual(r.seen,[[0,''],[0,'3'],[1000,'2'],[2000,'1'],[3000,'zero'],[3500,'']]);
assert.equal(r.ended(),1);assert.equal(r.c.accept(),false);
const q=rig();q.c.start();q.advance(3499);assert.equal(q.c.accept(),true);q.advance(4000);assert.equal(q.ended(),0);
const s=rig();s.c.start();s.advance(700);s.c.stop();s.advance(5000);assert.equal(s.ended(),0);
console.log('Countdown, ZERO acceptance, timeout, cancellation: PASS');
