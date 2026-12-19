const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const window={};vm.runInNewContext(fs.readFileSync(__dirname+'/../web/stage-tap90.js','utf8'),{window});
const events={}, game={addEventListener(name,fn){events[name]=fn;}};
const scene={contains(node){return !node.outside;}};
const background={closest(){return null;}},control={closest(){return this;}};
let stepCount=0,block=false;
const button={getAttribute(){return block?'true':null}, click(){stepCount++;}};
window.installStageTap90({game,view:scene,hasPointer:true,resolveAdvance:()=>button});
function event(name,opts={}){
 const e={target:background,isPrimary:true,button:0,pointerId:42,pointerType:'touch',
  timeStamp:100,clientX:30,clientY:50,isTrusted:true,cancelable:true,
  preventDefault(){this.defaultPrevented=true;},stopImmediatePropagation(){this.stopped=true;},...opts};
 events[name](e);return e;
}
event('pointerdown');event('pointerup',{timeStamp:150});assert.equal(stepCount,1);
assert(event('click',{timeStamp:155}).stopped);assert.equal(stepCount,1,'touch follow-up click suppressed');
event('pointerdown');event('pointerup',{clientY:70});assert.equal(stepCount,1,'scroll is not a tap');
event('pointerdown',{target:control});event('pointerup');assert.equal(stepCount,1,'pressing a real choice cannot auto-advance its result');
event('click',{target:control});assert.equal(stepCount,1);
block=true;event('click');assert.equal(stepCount,1,'voiced line stays locked');
block=false;event('click');assert.equal(stepCount,2,'plain playfield click advances');
button.hidden=true;event('click');assert.equal(stepCount,2,'unready overlay cannot advance');
console.log('Stage taps: touch/mouse advance once, choices/scroll/locked speech unaffected.');
