const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const window={};vm.runInNewContext(fs.readFileSync(__dirname+'/../web/decision.js','utf8'),{window,setTimeout,clearTimeout});
const setup=()=>{
  let at=0,id=0;const timers=new Map(),seen=[];
  const say=(action)=>pick=>seen.push([action,at,pick?.label]);
  const cue=window.makeDecisionCue({schedule:(run,delay)=>{timers.set(++id,[at+delay,run]);return id;},cancel:(id)=>timers.delete(id),onShow:say('enter'),onVoice:say('voice'),onHit:say('answer'),onFinish:say('finish'),onClear:()=>{}});
  return {cue,seen,run(to){while([...timers.values()].some(([t])=>t<=to)){const [i,[t,f]]=[...timers].filter(([,a])=>a[0]<=to).sort((a,b)=>a[1][0]-b[1][0])[0];timers.delete(i);at=t;f()}at=to;}};
};
for(const label of ['元動画をぶつける！','煽りに噛みつく！','出禁をネタにする！']){
 const t=setup();t.cue.show({label});t.run(2000);
 assert.deepEqual(t.seen,[['enter',0,label],['voice',95,label],['answer',460,label],['finish',1540,label]]);
}
const t=setup();t.cue.show({label:'選択'});t.run(150);t.cue.clear();t.run(5000);assert.deepEqual(t.seen.map(e=>e[0]),['enter','voice']);
const r=setup();r.cue.show({label:'選択',reduce:true});r.run(2000);assert.equal(r.seen[2][1],140);assert.equal(r.seen[3][1],1250);
console.log('Choice cue and auto-rebuttal: all three labels, reset cancellation and reduced motion PASS');
