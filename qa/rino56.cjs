/* Manual dialogue pacing, shared timer and verdict graph. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.join(__dirname,'../web'),window={};
for (const f of ['collab50-data.js','collab56-speech.js','collab50.js','battle-clock.js'])vm.runInNewContext(fs.readFileSync(path.join(dir,f),'utf8'),{window});
const states={};window.applyCollab50({1:{states}});
const todo=['c1-live-entry'], seen=new Set(), voices=new Set(), groups=new Set();
while(todo.length){
 const key=todo.pop(), s=states[key];
 if(!s||seen.has(key))continue;
 seen.add(key);
 if(s.line){
  assert(s.voicePages?.length,key);
  assert.equal(s.voicePages.map(x=>x.text).join('').replace(/\s/g,''),s.line.replace(/\s/g,''),key);
  groups.add(s.voicePages[0].cue.replace(/-\d+$/,''));
  for(const page of s.voicePages){
   assert([...page.text].length<=18,key+' '+page.text);
   if(voices.has(page.cue))continue;
   voices.add(page.cue);
   if(process.argv.includes('--audio'))assert(fs.statSync(path.join(dir,'audio/collab-56',page.cue+'.mp3')).size>1024,page.cue);
  }
 }
 if(s.next)todo.push(s.next);
 if(s.collabTimeoutTo)todo.push(s.collabTimeoutTo);
 for(const [,dst] of s.choices||[])todo.push(dst);
}
assert.equal(groups.size,37);
assert.equal(voices.size,103);
let passed=0,failed=0;
for(const a of 'abcx')for(const b of 'abcx')for(const c of 'abcx'){
 let points=0;
 for(let r=0;r<3;r++){
  let letter=[a,b,c][r], history=[a,b,c].slice(0,r).join(''), now=history+letter;
  const s=states['c1c-pick-'+(r+1)+'-'+(history||'start')];
  assert.equal(s.choices.length,3);
  let result;
  if(letter==='x'){
   assert.equal(s.collabTimeoutTo,'c1c-timeout-'+now);
   assert(states[s.collabTimeoutTo].collabLate);
   result=states[s.collabTimeoutTo].next;
  }else{
   const first=states[s.choices['abc'.indexOf(letter)][1]];
   assert.equal(first.speaker,'みるく');
   assert.equal(states[first.next].speaker,'リノ');
   result=states[first.next].next;
   points+=letter==='c'?0:1;
  }
  if(r<2)assert.equal(result,'c1c-pick-'+(r+2)+'-'+now+'-lead');
  else if(points>=2){assert.equal(result,'c1c-win-'+now+'-0');passed++;}else{assert.equal(result,'c1c-bad-'+now+'-0');failed++;}
 }
}
assert.deepEqual([passed,failed],[32,32]);
const css=fs.readFileSync(path.join(dir,'collab50.css'),'utf8');
assert.equal([...css.matchAll(/--skin:url\('battle-assets\/card-0[123]\.webp'\)/g)].length,3);
console.log('Rino: 64 paths including timeouts; 37 voiced beats, 103 pages matched to displayed text.');
