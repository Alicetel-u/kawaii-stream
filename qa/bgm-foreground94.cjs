const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
(async()=>{
 const players={};let context,starts=0,stops=0;
 const media=id=>players[id]??={dataset:{src:id+'.mp3'},handlers:{},paused:true,currentTime:0,readyState:1,
   play(){this.paused=false;this.plays=(this.plays||0)+1;return Promise.resolve();},
   pause(){this.paused=true;this.handlers.pause?.();},getAttribute(k){return this[k];},setAttribute(){},
   addEventListener(k,fn){this.handlers[k]=fn;}};
 class Context{
  constructor(){context=this;this.state='suspended';this.currentTime=0;}
  resume(){this.state='running';return Promise.resolve();}
  suspend(){this.state='suspended';return Promise.resolve();}
  createBufferSource(){return {connect(){},disconnect(){},start(){starts++;},stop(){stops++;}};}
  createGain(){return {gain:{value:0},connect(){},disconnect(){}};}
  decodeAudioData(){return Promise.resolve({});}
 }
 const window={AudioContext:Context};
 vm.runInNewContext(fs.readFileSync(__dirname+'/../web/prologue-audio.js','utf8'),{
   window,Audio:class{},document:{getElementById:media},localStorage:{getItem(){},setItem(){}},setTimeout,clearTimeout,
   fetch:()=>Promise.resolve({ok:true,arrayBuffer:()=>Promise.resolve(new ArrayBuffer(1))})
 });
 const manager=window.makePrologueAudio({button:media('sound')});
 const flush=()=>new Promise(setImmediate);
 manager.beginTitle();manager.finishTitle();await flush();assert.equal(starts,1);
 context.currentTime=9.5;
 manager.background();assert.equal(context.state,'suspended');assert.equal(stops,0);
 manager.recover();await flush();assert.equal(context.state,'running');assert.equal(starts,1);
 assert.equal(context.currentTime,9.5,'title loop must keep its playhead');
 manager.apply({music:'battle'},'hello');assert.equal(stops,1);
 const battle=media('prologue-bgm');assert.equal(battle.paused,false);battle.currentTime=17.25;
 manager.background();manager.background();assert.equal(battle.paused,true);
 manager.apply({music:'battle'},'intro-clip');assert.equal(battle.paused,true,'same scene group must not start while hidden');
 manager.recover();await flush();assert.equal(battle.paused,false);assert.equal(battle.currentTime,17.25);
 manager.background();manager.apply({},'intro-end');manager.recover();await flush();
 assert.equal(battle.paused,true);assert.equal(battle.currentTime,0,'battle must not resume after leaving its scene');
 manager.apply({music:'battle'},'hello');media('sound').handlers.click();manager.background();manager.recover();
 assert.equal(manager.muted,true);assert.equal(battle.paused,true,'no BGM when muted');
 console.log('Title and battle BGM pause, keep position, resume at most once, and honor a scene change or mute.');
})().catch(error=>{console.error(error);process.exitCode=1;});
