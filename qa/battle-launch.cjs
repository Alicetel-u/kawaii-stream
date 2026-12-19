const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const root=__dirname+'/../web/',window={};
vm.runInNewContext(fs.readFileSync(root+'battle-launch.js','utf8'),{window});
function rig(format){
 let t=0,id=0,calls=[],pending=new Map(),enabled=0;
 const view=window.makeBattleLaunch({format,
  show(stage){calls.push([t,stage]);},enable(){enabled++;},
  schedule(fn,ms){const k=++id;pending.set(k,[t+ms,fn]);return k;},cancel(k){pending.delete(k);}
 });
 return {view,calls,enabled:()=>enabled,pending,advance(to){
  for(;;){
   const next=Array.from(pending).sort((a,b)=>a[1][0]-b[1][0])[0];
   if(!next||next[1][0]>to)break;
   pending.delete(next[0]);t=next[1][0];next[1][1]();
  }
  t=to;
 }};
}
const a=rig();
a.view.start();a.advance(4717);assert.equal(a.enabled(),0);
a.advance(4718);
assert.deepEqual(a.calls,[[0,'ready'],[1348,'3'],[2368,'2'],[3273,'1'],[4108,'go'],[4718,'']]);
assert.equal(a.enabled(),1);
a.advance(90000);assert.equal(a.enabled(),1);assert.equal(a.pending.size,0);
const b=rig();b.view.start();b.advance(1600);b.view.stop();b.advance(10000);
assert.equal(b.enabled(),0);assert.deepEqual(b.calls,[[0,'ready'],[1348,'3']]);
const html=fs.readFileSync(root+'index.html','utf8');
assert(html.includes('battle-launch.js'));assert(!html.includes('3秒で'));assert(!html.includes('battle-clock.js'));
console.log('READY → 3 → 2 → 1 → GO → enable; no countdown or automatic result after GO.');

const quick=rig('ready-go');quick.view.start();quick.advance(1958);
assert.deepEqual(quick.calls,[[0,'ready'],[1348,'go'],[1958,'']]);
assert.equal(quick.enabled(),1);
const final=rig('count-go');final.view.start();final.advance(3370);
assert.deepEqual(final.calls,[[0,'3'],[1020,'2'],[1925,'1'],[2760,'go'],[3370,'']]);
final.advance(90000);assert.equal(final.enabled(),1);assert.equal(final.pending.size,0);
console.log('Rino rounds 1–2: READY → GO; round 3: 3 → 2 → 1 → GO.');
