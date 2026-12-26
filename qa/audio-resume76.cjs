const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const code=fs.readFileSync(__dirname+'/../web/novel.js','utf8');
const start=code.indexOf('  // iOS can interrupt Web Audio');
const end=code.indexOf("  by('dialogue').addEventListener('click'",start);
const document={handlers:{},visibilityState:'visible',addEventListener(k,fn){this.handlers[k]=fn;}};
const window={handlers:{},addEventListener(k,fn){this.handlers[k]=fn;}};
const elements={'cow107-next':{addEventListener(){}},scene:{dataset:{waking:'yes'}},'prologue-speech':{dataset:{playback:'buffer'}}};
const ctx=vm.createContext({browserClock:true,window,document,by:k=>elements[k]});
vm.runInContext(`let holidayVoicePreroll=false,dialogueInputPending=true,dialogueVoiceLocked=true,voiceLockedAt=Date.now(),recovered=0,cleared=0,stopped=0;
const openingAudio={stop(){stopped++},resume(){recovered++},interrupted:false},proAudio={muted:false,recover(){}},heartUI={audioStopped(){}},battleVoice={ready(){}};
function resetDialogueVoice(){dialogueVoiceLocked=false;cleared++}
function state(){return [dialogueVoiceLocked,dialogueInputPending,cleared,stopped,recovered]}
`+code.slice(start,end),ctx);
const run=code=>vm.runInContext(code,ctx);
run("document.visibilityState='hidden';document.handlers.visibilitychange();document.visibilityState='visible';document.handlers.visibilitychange()");
assert.equal(JSON.stringify(run('state()')),'[true,false,0,0,1]','foreground preserves the active line');
assert.equal(elements.scene.dataset.waking,'yes');
run("dialogueVoiceLocked=true;voiceLockedAt=Date.now();elementsIgnored=true;document.handlers.click();");
assert.equal(JSON.stringify(run('state()')),'[true,false,0,0,2]','normal playing dialogue is not skipped');
elements['prologue-speech'].dataset.playback='loading';
run("voiceLockedAt=Date.now()-2000;document.handlers.click();");
assert.equal(JSON.stringify(run('state()')),'[false,false,1,1,3]','a stalled decode does not trap tap-to-advance');
console.log('Interruptions release input without skipping healthy voice playback.');
