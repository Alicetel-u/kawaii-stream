const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
(async()=>{
 let starts=0,stops=0,nativeStarts=0,resolveFetch,context;
 const players={};
 const node=id=>players[id]??={dataset:{src:id+'.mp3'},handlers:{},paused:true,setAttribute(){},getAttribute(k){return this[k]},pause(){this.paused=true;this.handlers.pause?.();},play(){nativeStarts++;this.paused=false;return Promise.resolve();},readyState:0,addEventListener(k,fn){this.handlers[k]=fn;}};
 class Context{
  constructor(){this.state='suspended';context=this;}
  resume(){this.state='running';return Promise.resolve();}
  addEventListener(k,fn){this[k]=fn;}
  decodeAudioData(){return Promise.resolve({})}
  createBufferSource(){return {connect(){},disconnect(){},start(){starts++},stop(){stops++}};}
  createGain(){return {gain:{value:0},connect(){},disconnect(){}};}
 }
 const window={AudioContext:Context};
 vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'../web/prologue-audio.js'),'utf8'),{window,setTimeout,clearTimeout,Audio:class{},document:{getElementById:node},localStorage:{getItem(){}},fetch:()=>new Promise(res=>resolveFetch=res)});
 const a=window.makePrologueAudio({button:node('button')});
 a.beginTitle();a.finishTitle();a.finishTitle();
 assert.equal(starts,0,'Do not start before decode');
 resolveFetch({ok:true,arrayBuffer:()=>Promise.resolve(new ArrayBuffer(1))});
 await new Promise(setImmediate);
 assert.equal(starts,1);assert.equal(nativeStarts,0);
 a.finishTitle();assert.equal(starts,1,'Do not restart on duplicate callbacks');
 context.state='interrupted';a.recover();await new Promise(setImmediate);
 assert.equal(context.state,'running');assert.equal(starts,1,'Do not duplicate the title loop on foreground return');
 a.apply({},'hello');assert.equal(stops,1);assert.equal(node('opening-bgm').dataset.playback,'idle');
 a.apply(null,'title');assert.equal(starts,2,'Explicit return to title plays only once');
 a.apply({},'intro-clip');assert.equal(stops,2);
 a.apply(null,'title');assert.equal(starts,3);
 context.state='interrupted';context.statechange();
 assert.equal(node('button').textContent,'音 ON','Audio interruption never becomes a prompt');
 a.recover(true);a.recover(true);await new Promise(setImmediate);
 assert.equal(stops,3,'use one audio source, not a second loop');
 assert.equal(nativeStarts,1);assert.equal(node('opening-bgm').src,'audio/title-fallback76.mp3');
 node('opening-bgm').pause();assert.equal(node('button').textContent,'音 ON','Audio interruption never becomes a prompt');
 a.recover();await new Promise(setImmediate);assert.equal(nativeStarts,2);
 a.apply({},'hello');assert.equal(node('opening-bgm').paused,true);
 assert.equal(node('opening-bgm').dataset.playback,'idle');
 console.log('One title start, no restart, no late overlap after leaving title: PASS');
})().catch(e=>{console.error(e);process.exitCode=1});
