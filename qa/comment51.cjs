const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const sourceOnly=process.argv.includes('--source-only');
const audio=fs.readFileSync('web/opening-audio.js','utf8'),novel=fs.readFileSync('web/novel.js','utf8');
let plays=[],nodes=[],fetches=[];
const speech={dataset:{},pause(){},addEventListener(){},play:async()=>{}};
class Engine {
 state='running';destination={};
 decodeAudioData(value){return Promise.resolve(value);}
 createBufferSource(){const n={connect(){},disconnect(){},stop(){},start(){nodes.push(this);}};return n;}
}
const window={AudioContext:Engine};
vm.runInNewContext(audio,{window,Audio:function(){},document:{getElementById:()=>speech},setTimeout,clearTimeout,fetch:async src=>{
 fetches.push(src);if(!sourceOnly)assert.ok(fs.existsSync('web/'+src.split('?')[0]),src);return{ok:true,arrayBuffer:async()=>src};
}});
const verifySource=(expected,actual)=>{assert.equal(actual,expected);if(!sourceOnly)assert.ok(fs.existsSync('web/'+expected),expected);};
const player=window.makeOpeningAudio({isMuted:()=>false});
let battleTicket=1, mode='visible', length=2, muted=false, stage={};
const env={dialogueVoice(run){
 const own=battleTicket,current=()=>!muted&&own===battleTicket,end=()=>{stage.end=null;};
 run((cue,cb,start,optional)=>{if(current()){plays.push(cue);stage.end=success=>{if(current())(success===false&&!optional?end:cb||end)();};}},end,current);
 },get battleTicket(){return battleTicket;},
 setTimeout(fn){fn()},by:id=>id==='live-ui'?{hidden:false}:{childElementCount:length,getClientRects:()=>mode==='visible'?[1]:[]},getComputedStyle:()=>({visibility:mode,display:'grid'})};
const route=vm.runInNewContext(novel.slice(novel.indexOf('  const audienceCues='),novel.indexOf('  function navigate(key)'))+';readPrologueBeat;',env);
const run=(key,s={mode:'live',chat:[['x','line']]})=>{plays=[];stage={};route(key,battleTicket,s);stage.end?.();return plays;};
assert.deepEqual(run('intro-reclip-b',{mode:'live',chat:[['x','line']],storyFlash:{type:'news'}}),['inset-clip-b','intro-reclip-b']);
assert.deepEqual(run('intro-clip',{mode:'live',chat:[],storyFlash:{type:'news'}}),['inset-clip','intro-clip']);
plays=[];route('intro-clip',battleTicket,{mode:'live',chat:[],storyFlash:{type:'news'}});
stage.end?.(false);
assert.deepEqual(plays,['inset-clip','intro-clip'],'an optional clip failure must still trigger the character response');
assert.deepEqual(run('intro-cancel',{mode:'live',chat:[],storyFlash:{type:'dm'}}),['inset-mail','intro-cancel']);
assert.deepEqual(run('intro-reply-a'),['intro-reply-a','audience-reply-a']);
mode='hidden';assert.deepEqual(run('intro-reply-b'),['intro-reply-b']);mode='visible';
length=0;assert.deepEqual(run('intro-reply-c'),['intro-reply-c']);length=2;
assert.deepEqual(run('intro-choice'),['intro-choice']);assert.ok(!novel.includes('narr-choice'));
plays=[];route('intro-spill',battleTicket,{mode:'live',chat:[['x','line']]});battleTicket++;stage.end?.();assert.deepEqual(plays,['intro-spill']);
(async()=>{player.ready();for(const k of ['inset-clip','inset-mail','inset-clip-a','inset-clip-b','inset-clip-c','inset-clip-timeout','audience-reply-a','audience-reply-b','audience-reply-c','audience-spill']){
 await player.play(k);assert.equal(speech.dataset.cue,k);
 if(k==='inset-clip')verifySource('audio/audience75/opening-headline96.mp3',speech.src);
 if(k==='inset-mail')verifySource('audio/prologue-reads/mail.mp3',speech.src);
 if(k.startsWith('audience-'))verifySource('audio/audience75/'+k+'.mp3',fetches.at(-1));
}
player.stop();
console.log('PASS: visible comments only, no reading under an inset, no stale audio, 10 mapped clips');})().catch(err=>{console.error(err);process.exitCode=1});
