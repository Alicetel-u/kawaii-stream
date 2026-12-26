const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
let now=0,id=0;
const jobs=new Map();
const handler={};
let resumeTries=0;
const speech={dataset:{},currentTime:0,duration:4,paused:false,pause(){},play(){return new Promise(()=>{})},addEventListener(n,f){handler[n]=f}};
let engine;
class Engine {
 constructor(){this.state='running';this.currentTime=0;this.destination={};engine=this;}
 decodeAudioData(){return Promise.resolve({duration:4});}
 createBufferSource(){return {start(){},stop(){},connect(){},disconnect(){}};}
}
const context={window:{AudioContext:Engine},document:{getElementById:()=>speech},Audio:function(){},fetch:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(0)}),
 Date:{now:()=>now},setTimeout(fn,ms){jobs.set(++id,{fn,at:now+ms});return id;},clearTimeout(id){jobs.delete(id);}};
function step(ms){const end=now+ms;while(true){const n=[...jobs].filter(([,p])=>p.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!n)break;jobs.delete(n[0]);now=n[1].at;n[1].fn();}now=end;}
vm.runInNewContext(fs.readFileSync(__dirname+'/../web/opening-audio.js','utf8'),context);
const api=context.window.makeOpeningAudio({isMuted:()=>false});
(async()=>{
 const result=[];
 void api.play('hello',value=>result.push(value));
 step(1750);
 assert.deepEqual(result,[false],'unresolved media promise releases voice');
 speech.play=()=>{resumeTries++;speech.paused=false;return Promise.resolve();};
 await api.play('hello',value=>result.push(value));
 speech.paused=true;api.resume(true);assert.equal(resumeTries,2,'foreground restarts paused media without replacing the current cue');
 for(let i=0;i<8;i++){speech.currentTime+=.25;step(250);}
 assert.deepEqual(result,[false],'healthy media remains locked');
 handler.ended();
 assert.deepEqual(result,[false,true]);
 await api.play('hello',value=>result.push(value));
 speech.error={code:3};handler.error();
 assert.deepEqual(result,[false,true,false],'media error releases immediately');
 speech.error=null;
 api.ready();
 await api.play('hello',value=>result.push(value));
 assert.equal(speech.dataset.playback,'buffer');
 context.document.visibilityState='hidden';step(2000);
 assert.deepEqual(result,[false,true,false],'background does not discard a suspended clip');
 context.document.visibilityState='visible';api.resume(true);
 for(let i=0;i<8;i++){engine.currentTime+=.25;step(250);}
 assert.deepEqual(result,[false,true,false],'healthy WebAudio remains locked');
 step(1500);
 await new Promise(setImmediate);
 assert.deepEqual(result,[false,true,false],'retry does not prematurely unlock or abandon the line');
 assert.equal(speech.dataset.playback,'media');
 assert.equal(speech.dataset.cue,'hello');
 assert.equal(speech.currentTime,2,'resume the same clip from its elapsed position');
 handler.ended();
 assert.deepEqual(result,[false,true,false,true]);
 assert.equal(speech.dataset.playback,'idle');

 // The reported cue uses the native path even when the engine claims it is running.
 speech.currentTime=0;
 const playTally=[];
 speech.play=()=>{playTally.push(speech.src);return playTally.length===1?
   Promise.reject(Object.assign(new Error('gesture'),{name:'NotAllowedError'})):
   Promise.resolve();};
 await api.play('inset-clip',value=>result.push(value));
 assert.equal(speech.dataset.playback,'awaiting-tap');
 api.resume(true);
 assert.equal(playTally.length,1,'a focus event is not a user gesture');
 api.resume(false,true);api.resume(false,true);await new Promise(setImmediate);
 assert.equal(playTally.length,2,'one genuine gesture retries only once');
 assert.equal(speech.dataset.playback,'media');
 assert(playTally.every(src=>src.endsWith('audience-yamato/opening-headline96.mp3')));
 handler.ended();
 assert.deepEqual(result,[false,true,false,true,true]);
 // A failed fallback releases once, without getting stuck when no gesture is possible.
 speech.play=()=>Promise.reject(Object.assign(new Error('gesture'),{name:'NotAllowedError'}));
 await api.play('inset-clip',value=>result.push(value));step(4500);
 assert.equal(result.at(-1),false);assert.equal(result.length,6);
 assert.equal(speech.dataset.playback,'idle');
 console.log('Speech watchdog: native wipe, gesture retry, frozen WebAudio recovery at the same playhead, and safe unlock.');
})().catch(e=>{console.error(e);process.exitCode=1;});
