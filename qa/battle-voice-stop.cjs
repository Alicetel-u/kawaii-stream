const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
let countStarts=0,countStops=0,cleaned=0,args=[];
class Engine{
 state='running';destination={};
 decodeAudioData(){return Promise.resolve({duration:2.8})}
 createGain(){return {gain:{value:0},connect(){},disconnect(){cleaned++;}}}
 createBufferSource(){return {connect(){},disconnect(){},start(...a){countStarts++;args.push(a)},stop(){countStops++;this.onended?.()}}}
}
const window={AudioContext:Engine};
vm.runInNewContext(fs.readFileSync(__dirname+'/../web/battle-voice.js','utf8'),{window,fetch:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(0)})});
(async()=>{
 let muted=false;const voice=window.makeBattleVoice({isMuted:()=>muted});voice.ready();
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(voice.decoded,true);voice.show('zero');assert.equal(countStarts,1);
 voice.show('');assert.equal(countStops,0,'ZERO may ring when the countdown hides');
 voice.stop();assert.equal(countStops,1,'accepted tap explicitly stops the countdown cue');
 assert.equal(cleaned,1,'ended countdown gain is disconnected');
 voice.pick(0);voice.pick(1);assert.equal(countStarts,3,'both authored decision effects play');voice.stopPicks();assert.equal(countStops,3,'clearing a decision stops both effects');
 voice.announce('ready');assert.deepEqual(args.at(-1),[0,0,1.348]);
 voice.announce('go');assert.deepEqual(args.at(-1),[0,1.348]);
 voice.endLaunch();assert.equal(countStops,5,'clip starts at the part matching the image and can be stopped');
 const before=countStarts, seen=[];
 for(let p=1;p<=3;p++)assert.equal(voice.playBrief(p,mode=>seen.push(mode)),true);
 assert.deepEqual(seen,['buffer','buffer','buffer']);
 assert.equal(countStarts,before+3);assert.equal(countStops,7,'new title stops its predecessor');
 assert.equal(voice.playBrief(4),false,'Start button must not play an effect');assert.equal(countStops,8);
 muted=true;assert.equal(voice.playBrief(3),false);assert.equal(countStarts,before+3);
 const novel=fs.readFileSync(__dirname+'/../web/novel.js','utf8');
 assert.match(novel,/if\(!canChoose\|\|selectionCommitted\|\|round!==battleTicket\)return false;\s*if\(launchChoices\)\{battleVoice\?\.stop\(\);battleVoice\?\.endLaunch\(\);\}/);
 console.log('READY and GO source offsets; choice stops the active stinger without a deadline: PASS');
})().catch(e=>{console.error(e);process.exitCode=1;});
