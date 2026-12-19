const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'), file=(p)=>path.join(root,'web',p);
const speech={dataset:{},pause(){},addEventListener(){},play:async()=>{}};
let late,starts=[];
class Engine{
 state='running';destination={};
 decodeAudioData(bytes){return Promise.resolve(bytes)}
 createBufferSource(){return{connect(){},disconnect(){},stop(){},start(){starts.push(this.buffer)}};}
}
const window={AudioContext:Engine};
const fetch=src=>{
 assert.ok(fs.existsSync(file(src.split('?')[0])),src);
 if(src.includes('intro-reply-b'))return new Promise(resolve=>late=()=>resolve({ok:true,arrayBuffer:async()=>src}));
 return Promise.resolve({ok:true,arrayBuffer:async()=>src});
};
vm.runInNewContext(fs.readFileSync(file('opening-audio.js'),'utf8'),{window,Audio:function(){},document:{getElementById:()=>speech},fetch});
(async()=>{
 const voice=window.makeOpeningAudio({isMuted:()=>false});
 voice.ready();
 await voice.play('hello');assert.equal(speech.dataset.playback,'buffer');assert.equal(speech.dataset.cue,'hello');
 await voice.play('intro-picked');assert.equal(speech.dataset.cue,'intro-picked');assert.match(starts.at(-1),/kore-ni-kimeta/);
 const pending=voice.play('intro-reply-b');
 await voice.play('intro-cancel');late();await pending;
 assert.ok(!starts.some(s=>s.includes('intro-reply-b')),'stale decode must not play');
 const states={};vm.runInNewContext(fs.readFileSync(file('milk-prologue.js'),'utf8'),{window});
 window.applyMilkPrologue({1:{states}});
 for(const [cue,scene] of Object.entries(states)){
   if(!scene.line||scene.restoreAs)continue;
   await voice.play(scene.voice||cue);
   assert.equal(speech.dataset.cue,scene.voice||cue);
 }
 const tag=fs.readFileSync(file('index.html'),'utf8');
 assert.ok(tag.includes('battle-song-yuki-mix38.mp3'));assert.ok(fs.existsSync(file('audio/battle-song-yuki-mix38.mp3')));
 console.log('All spoken beats route to local media; delayed decode cannot overwrite the current line: PASS');
})().catch(e=>{console.error(e);process.exitCode=1;});
