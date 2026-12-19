const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'../web'),window={},sourceOnly=process.argv.includes('--source-only');
for(const n of ['collab50-data.js','collab56-speech.js','collab50.js','collab62-pages.js','heart-story62.js']){
 vm.runInNewContext(fs.readFileSync(path.join(root,n),'utf8'),{window});
}
const states={};window.applyCollab50({1:{states}});window.applyHeartStory62({1:{states}});
assert.match(fs.readFileSync(path.join(root,'index.html'),'utf8'), /オンラインコラボ<br>/);
const episodeLines=Object.entries(states).filter(([key])=>key.startsWith('h62-'));
for(const [key, scene] of episodeLines){
 const text=[scene.line,...(scene.voicePages||[]).map(p=>p.text),...(scene.chat||[]).map(c=>c[1])].join(' ');
 assert.doesNotMatch(text,/通話で(?:も)?[見観]たい|通話でいける/,key);
 if(/^h62-win-[abc]{3}-0$/.test(key)){
  assert.match(scene.voicePages[0].text,/配信で見たい/);
  assert.match(scene.voicePages[1].text,/オンラインで/);
 }
}
const ids='abc', rules=window.heartBattle62Rules, outcomes=[], sounds=new Set();
for(const a of ids)for(const b of ids)for(const c of ids){
 let k='c1c-pick-1-start';for(const [i,x] of [a,b,c].entries()){
  assert.equal(states[k].choices.length,3,k);
  k=states[k].choices[ids.indexOf(x)][1];let s=states[k];assert(s?.battle62,k);
  sounds.add(s.battle62.milk.cue);
  if(i<2){
   assert.equal(s.battle62.kind,'clash');assert.notEqual(s.battle62.milk.text,s.battle62.rino.text);
   assert(s.battle62.hearts.every(n=>n<4));sounds.add(s.battle62.rino.cue);
   while(!states[k].choices){k=states[k].next;assert(k);}
  }else{
   assert.equal(s.battle62.kind,'appeal');assert(!s.battle62.rino);
   const v=states[s.next].battle62;assert.equal(v.online+v.offline,100);assert.equal(v.kind,'vote');
   outcomes.push(v.win);
  }
 }
}
for(const actor of ['milk','rino'])for(let i=0;i<=4;i++)assert(fs.statSync(path.join(root,'battle-assets','heart62-'+actor+'-'+i+'.webp')).size>1000);
if(!sourceOnly)for(const cue of sounds)assert(fs.statSync(path.join(root,'audio/collab-62',cue.slice(6)+'.mp3')).size>1000,cue);
assert.equal(rules.stage(0),4);assert(outcomes.some(Boolean));assert(outcomes.some(x=>!x));
if(!sourceOnly)for(const pages of Object.values(window.collab62Pages))for(const page of pages)assert(fs.statSync(path.join(root,'audio/collab-62',page.cue.slice(6)+'.mp3')).size>1000,page.cue);
console.log('27 routes; WIN:',outcomes.filter(Boolean).length,'BAD:',outcomes.filter(x=>!x).length,sourceOnly?'; 10 heart assets (audio omitted from review branch)':'; 10 heart assets, 15 move cues, and page-audio files');
