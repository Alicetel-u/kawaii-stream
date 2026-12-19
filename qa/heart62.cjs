const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'../web'),window={},sourceOnly=process.argv.includes('--source-only');
for(const n of ['collab50-data.js','collab56-speech.js','collab50.js','collab62-pages.js','round-one-voice67.js','heart-story62.js']){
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
assert.equal(states['h62-setup-1'].next,'h67-milk-denial');
assert.equal(states['h67-milk-denial'].next,'c1c-pick-1-start');
assert.equal(states['c1c-pick-1-start'].innerThought,true);
assert.deepEqual(Array.from(states['c1c-pick-1-start'].choiceLook.rows,r=>r[1]),['内心','内心','内心']);
const ids='abc', rules=window.heartBattle62Rules, outcomes=[], sounds=new Set();
for(const a of ids)for(const b of ids)for(const c of ids){
 let k='c1c-pick-1-start';for(const [i,x] of [a,b,c].entries()){
  assert.equal(states[k].choices.length,3,k);
  k=states[k].choices[ids.indexOf(x)][1];let s=states[k];assert(s?.battle62,k);
  if(i===0){
   assert.equal(s.speaker,'みるく');assert.equal(s.battle62.kind,'hud');
   assert(s.line.length>10);assert.doesNotMatch(s.line,/数字になる|顔を潰さない|期待を管理する/);
   const impact=states[s.next];assert.equal(impact.battle62.kind,'innerResult');
   assert(!impact.battle62.milk&&!impact.battle62.rino&&!impact.voice);
   while(!states[k].choices){k=states[k].next;assert(k);}
   continue;
  }
  sounds.add(s.battle62.milk.cue);
  if(i===1){
   assert.equal(s.battle62.kind,'clash');assert.notEqual(s.battle62.milk.text,s.battle62.rino.text);
   assert(s.battle62.hearts.every(n=>n<4));sounds.add(s.battle62.rino.cue);
   if(x==='c'){assert.equal(s.battle62.rebound[0],s.battle62.hit[0]-1);assert.equal(s.battle62.rebound[1],s.battle62.hit[1]);assert.deepEqual(Array.from(states[s.next].battle62.hearts),Array.from(s.battle62.rebound));}
   else assert.equal(s.battle62.rebound,undefined);
   while(!states[k].choices){k=states[k].next;assert(k);}
  }else{
   assert.equal(s.battle62.kind,'appeal');assert(!s.battle62.rino);
   const voter=states[s.next],v=voter.battle62;assert.equal(v.online+v.offline,100);assert.equal(v.kind,'vote');
   let {m,r}=rules.duel(1,rules.cap,rules.cap,ids.indexOf(a));
   m=Math.max(1,m-rules.superchatHits);
   ({m,r}=rules.duel(2,m,r,ids.indexOf(b),a));
   if(b==='c')m=rules.kissRecovery(m);
   const last=rules.appealHit(m,r,ids.indexOf(c));
   assert.deepEqual(Array.from(v.hearts),[rules.stage(m),rules.stage(r)]);
   assert.deepEqual(Array.from(v.hit),[rules.stage(last.m),rules.stage(last.r)]);
   assert.equal(v.target,c==='c'?0:1);
   assert(last.m+last.r<m+r);
   assert.equal(v.online,Math.max(10,Math.min(90,50+5*(last.m-last.r))));
   assert.equal(v.win,last.m>last.r);
   assert.equal(voter.next,'h62-'+(v.win?'win':'bad')+'-'+a+b+c+'-0');
   let key=voter.next;
   for(let i=0;i<2;i++){
    assert.equal(key,'h62-'+(v.win?'win':'bad')+'-'+a+b+c+'-'+i);
    assert(states[key].line);assert.equal(states[key].mode,'live');
    assert.notEqual(states[key].speaker,'ゆい');key=states[key].next;
   }
   assert.equal(key,v.win?'c1-yui-room-2':'h79-rino-gameover');
   if(v.win){
    const room=states[key];
    assert.equal(room.mode,'room');assert.equal(room.section,'room-2');
    assert.equal(room.cut,'off');assert.equal(room.next,'advance');
    assert(!room.music&&!room.chat&&!room.battle62&&!room.collabPhase);
   }
   if(v.online===50)assert.doesNotMatch(states[voter.next].line,/票が多い/);
   outcomes.push(v.win);
  }
 }
}
for(const actor of ['milk','rino'])for(let i=0;i<=4;i++)assert(fs.statSync(path.join(root,'battle-assets','heart62-'+actor+'-'+i+'.webp')).size>1000);
if(!sourceOnly)for(const cue of sounds)assert(fs.statSync(path.join(root,'audio/collab-62',cue.slice(6)+'.mp3')).size>1000,cue);
assert.equal(rules.stage(0),4);assert(outcomes.some(Boolean));assert(outcomes.some(x=>!x));
if(!sourceOnly)for(const pages of Object.values(window.collab62Pages))for(const page of pages)assert(fs.statSync(path.join(root,'audio/collab-62',page.cue.slice(6)+'.mp3')).size>1000,page.cue);
if(!sourceOnly)for(const id of window.roundOneVoice67)assert(fs.statSync(path.join(root,'audio/collab-67',id+'.mp3')).size>1000,id);
console.log('27 routes; WIN:',outcomes.filter(Boolean).length,'BAD:',outcomes.filter(x=>!x).length,'; 10 heart assets; private round-one thoughts and public reply verified');
