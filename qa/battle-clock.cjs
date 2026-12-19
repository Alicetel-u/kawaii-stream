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

const m=rig();m.c.start({stepMs:1100,zeroMs:600});m.advance(3900);
assert.deepEqual(m.seen,[[0,''],[0,'3'],[1100,'2'],[2200,'1'],[3300,'zero'],[3900,'']]);assert.equal(m.ended(),1);
const safe=rig();safe.c.start({stepMs:1100,zeroMs:600});safe.advance(3899);assert.equal(safe.c.accept(),true);assert.equal(safe.ended(),0);
console.log('Prologue-only timing and final millisecond of ZERO: PASS');

const rino=rig();rino.c.start({stepMs:1200,zeroMs:650});rino.advance(4249);
assert.equal(rino.seen.at(-1)[1],'zero');assert.equal(rino.c.accept(),true);
rino.advance(6000);assert.equal(rino.ended(),0);
const rinoLate=rig();rinoLate.c.start({stepMs:1200,zeroMs:650});rinoLate.advance(4250);
assert.equal(rinoLate.ended(),1);assert.equal(rinoLate.c.accept(),false);
console.log('Rino: ZERO remains selectable for 650 ms, late taps rejected.');
