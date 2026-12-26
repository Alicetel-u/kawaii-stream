'use strict';
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm'), assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const web=path.join(__dirname,'../web'), html=fs.readFileSync(path.join(web,'index.html'),'utf8');
const srcs=[...html.matchAll(/<script\b[^>]+\bsrc="([^"]+)"/g)].map(m=>[m[1],fs.readFileSync(path.join(web,m[1].split('?')[0]),'utf8')]);
const key='milku-novel.save.v2', oldKey='milku-novel-owner-preview.v1';
function boot(backing=new Map(),decode=false){
 class Elem{
  constructor(){this.attrs={};this.children=[];this.handlers={};this.dataset={};this.style={setProperty(){}};this.hidden=true;}
  addEventListener(t,fn){(this.handlers[t]??=[]).push(fn);}
  removeEventListener(t,fn){this.handlers[t]=(this.handlers[t]||[]).filter(x=>x!==fn);}
  click(){assert(!this.disabled,'disabled');for(const f of this.handlers.click||[])f();}
  emit(t){for(const f of [...this.handlers[t]||[]])f();}
  set src(v){this.attrs.src=v;this.complete=true;this.naturalWidth=1200;this.currentSrc='https://local.dev/'+v;}
  getAttribute(k){return this.attrs[k]??null;}
  setAttribute(k,v){this.attrs[k]=v;}
  removeAttribute(k){delete this.attrs[k];if(k==='data-motion')delete this.dataset.motion;}
  replaceChildren(...x){this.children=x;}append(...x){this.children.push(...x);}focus(){}
  showModal(){this.open=true;}close(){this.open=false;}
 }
 const e={}, get=id=>e[id]??=new Elem(), window={}, pending=[];
 if(decode)get('scene-art').decode=()=>new Promise((resolve,reject)=>pending.push({resolve,reject}));
 const localStorage={getItem:k=>backing.get(k)||null,setItem:(k,v)=>backing.set(k,v),removeItem:k=>backing.delete(k)};
 const context=vm.createContext({window,localStorage,document:{baseURI:'https://local.dev/',getElementById:get,createElement:()=>new Elem(),createTextNode:x=>x,addEventListener(){}},Image:Elem,URL,matchMedia:()=>({matches:true}),requestAnimationFrame:f=>f()});
 for(const [name,source] of srcs)vm.runInContext(source,context,{filename:name});
 return {get,pending,packs:window.MILK_CHAPTERS,backing,
  start:()=>get('start').click(),resume:()=>{assert.equal(get('continue').hidden,false);get('continue').click();},
  next:()=>!get('game-over').hidden?get('game-over').click():get('dialogue').click(),choose:i=>get('choices').children[i].click(),
  text:()=>get('words').textContent, score:()=>get('counter').children.find(e=>String(e.textContent).startsWith('登録者'))?.textContent, art:()=>get('scene-art').getAttribute('src'),
  save:()=>JSON.parse(backing.get(key)||'null'),
  decision(){for(let n=0;n<300;n++){if(!get('choices').hidden)return;(!get('game-over').hidden?get('game-over'):get('dialogue')).click();}assert.fail('no decision found');},
  until(test){for(let n=0;n<300;n++){if(test())return;(!get('game-over').hidden?get('game-over'):get('dialogue')).click();}assert.fail('did not reach destination');}
 };
}
function runPaths(){
 const first=boot();assert(first.get('continue').hidden);first.start();
 const firstSave=first.save(), revision=firstSave.story;
 assert.equal(firstSave.v,2);assert(firstSave.story);
 const migrated=boot(new Map([[key,JSON.stringify({
  v:2,story:'51ugun',chapter:1,key:'c1c-pick-3-aa',base:10000,day:'paper',applied:[],finished:false
 })]]));
 migrated.resume();
 assert.equal(migrated.save().key,'h62-setup-1');
 assert.equal(migrated.save().story,revision);
 migrated.decision();
 assert.equal(migrated.get('choices').children.length,3);
 const prev=boot(new Map([[key,JSON.stringify({
  v:2,story:'ls0qj8',chapter:1,key:'c1c-pick-3-ab',base:10000,day:null,applied:[],finished:false
 })]]));
 prev.resume();
 assert.equal(prev.save().key,'h62-setup-1','restart v55 mid-round with the new contest rules');
 assert.equal(prev.save().story,revision);
 prev.decision();
 assert.equal(prev.get('choices').children.length,3);
 const sameGraph=boot(new Map([[key,JSON.stringify({
  v:2,story:'18wpqzq',chapter:1,key:'c1c-pick-3-ac',base:10000,day:null,applied:[],finished:false
 })]]));
 sameGraph.resume();assert.equal(sameGraph.save().key,'c1c-pick-3-ac','keep v62 mid-round saves after copy and presentation updates');
 const v66Graph=boot(new Map([[key,JSON.stringify({v:2,story:'1dh43so',chapter:1,key:'c1c-pick-3-ac',base:10000,day:null,applied:[],finished:false})]]));
 v66Graph.resume();assert.equal(v66Graph.save().key,'c1c-pick-3-ac','keep v66 mid-round saves across voice/wipe refresh');

 for(const ch of [1,2,3,4,5,6]){
  const entry=first.packs[ch].entry;
  let app=boot(new Map([[key,JSON.stringify({v:2,story:revision,chapter:ch,key:entry,base:10000,applied:[],day:null,finished:false})]]));
  app.resume();app.decision();assert.equal(app.get('scene').dataset.mode,'live','No choice before the live broadcast');
 }
 const chapters=[];
 for(let ch=2;ch<=6;ch++){
  const pack=first.packs[ch], result={chapter:ch,paths:0,bad:0,safe:0};
  for(let day=0;day<2;day++)for(let reply=0;reply<2;reply++)for(let select=0;select<3;select++){
   const base=ch===1?10000:10000+(ch-1)*12000;
   const legacyEntry={2:'c2-buy',3:'c3-short',4:'c4-stand',5:'c5-shift',6:'c6-practice'};
   const map=new Map([[key,JSON.stringify({v:2,story:revision,chapter:ch,key:day?legacyEntry[ch]:pack.entry,base,applied:[],day:null,finished:false})]]);
   let app=boot(map);app.resume();app.decision();assert.match(app.save().key,/^talk20-\d$/);
   assert.equal(app.get('choices').children.length,2);
   const split=app.save(), firstReply=app.get('choices').children[reply].textContent;
   app=boot(map);app.resume();assert.deepEqual(app.save(),split);
   assert.equal(app.get('choices').children[reply].textContent,firstReply);
   app.choose(reply);
   assert.match(app.save().key,new RegExp('^talk20-\\d-'+(reply?'b':'a')+'$'));
   assert.equal(app.get('comments').children.length,2);
   app.decision();assert.equal(app.get('choices').children.length,3);
   const intendedLook=ch<5?'chat':'collab';
   assert.equal(app.get('choices').dataset.look,intendedLook);
   const proposals=app.get('choices').children.map(b=>b.getAttribute('aria-label'));
   assert.equal(new Set(proposals).size,3);
   assert.ok(proposals.every(v=>v?.includes('：')));
   if(intendedLook==='collab')assert.ok(proposals.every(v=>v.startsWith('しおり：')));
   const before=app.save(), s=app.text();
   app=boot(map);app.resume();assert.equal(app.text(),s);assert.deepEqual(app.save(),before);
   app.choose(select);const badArt=new Set();
   for(let n=0;n<300;n++){
    badArt.add(app.art());const now=app.save();
    if(now.applied.length||!app.get('choices').hidden)break;
    app.next();if(n===299)assert.fail('neither result nor BAD');
   }
   const after=app.save();result.paths++;
   if(after.applied.length){
    const score=app.score();result.safe++;
    app=boot(map);app.resume();assert.equal(app.score(),score);assert.deepEqual(app.save(),after);
    app.until(()=>app.save().chapter>ch||app.save().finished);
    assert.equal(app.save().applied.length,0);assert.equal(app.save().base,Number(score.match(/[0-9,]+/)[0].replaceAll(',','')));
   }else{
    result.bad++;assert.ok(badArt.size>=3,'BAD needs at least three distinct illustrations');assert.equal(app.get('choices').children[0].textContent,'章のはじめに戻る');
    app=boot(map);app.resume();assert.equal(app.save().key,after.key);app.choose(0);
    assert.equal(app.save().base,base);assert.equal(app.save().key,pack.entry);assert.equal(app.save().applied.length,0);
   }
  }
  assert.deepEqual([result.paths,result.safe,result.bad],[12,8,4]);
  chapters.push(result);
 }
 const priorRoom=boot(new Map([[key,JSON.stringify({v:2,story:'1j7y9ck',chapter:1,key:'h62-bad-bbc-2',
   base:10000,applied:[],day:null,finished:false})]]));
 priorRoom.resume();
 assert.equal(priorRoom.save().key,'h62-bad-bbc-1');
 assert.equal(priorRoom.get('scene').dataset.mode,'live');
 priorRoom.decision();
 assert.equal(priorRoom.save().key,'h79-rino-gameover');
 const episode=first.packs[1].states;
 const collab={chapter:1,paths:0,bad:0,safe:0};
 for(let a=0;a<3;a++)for(let b=0;b<3;b++)for(let c=0;c<3;c++){
   const path=[a,b,c];
   const map=new Map([[key,JSON.stringify({v:2,story:revision,chapter:1,key:'c1-live-entry',base:10000,applied:[],day:null,finished:false})]]);
   let app=boot(map);app.resume();
   for(let k=0;k<3;k++){
     app.decision();assert.match(app.save().key,new RegExp('^c1c-pick-'+(k+1)));
     assert.equal(app.get('choices').children.length,3);
     assert.equal(app.get('choices').dataset.look,'collab');
     assert.equal(app.save().applied.length,0,'no early verdict or subscriber gain');
     if(k===2){const saved=app.save();app=boot(map);app.resume();assert.deepEqual(app.save(),saved);}
     app.choose(path[k]);
   }
   const id=path.map(i=>'abc'[i]).join('');
   app.until(()=>/^h62-(?:win|bad)-[abc]{3}-0$/.test(app.save().key));
   const good=episode['h62-vote-'+id].battle62.online>50;
   assert.match(app.save().key,good?/^h62-win-/:/^h62-bad-/);
   assert.equal(app.save().applied.length,good?1:0);
   collab.paths++;if(good)collab.safe++;else collab.bad++;
   if(good){
    app.until(()=>app.save().key==='c1-yui-room-2-'+id[1]);
    assert.equal(app.get('game').dataset.cut,'off98');
    assert.equal(app.text(),'……勝った。');
    assert.equal(app.get('scene').dataset.mode,'room');assert.equal(app.get('live-ui').hidden,true);
    assert.equal(app.get('scene').dataset.heartKind,'');
    app.next();assert.equal(app.save().key,'post-rino100-'+id[1]+'-detail');
    assert.equal(app.get('morning-insert').hidden,true);
    assert.equal(app.get('scene').dataset.postRino98,'detail');
    app.next();assert.equal(app.get('morning-insert').hidden,false);
    assert.equal(app.get('morning-insert-label').textContent,'リノ');
    assert.equal(app.get('morning-thread').children[0].getAttribute('aria-label'),'リノ：見て。今日いちばん伸びてる切り抜き');
    const titles=['みるく「スパチャ全部読んでる」','みるく「そのお金、コラボ企画に」','みるく、投げキッスでリスナーを黙らせる'];
    const clipRow=()=>app.get('morning-thread').children[1];
    assert.equal(clipRow().dataset.attachment,'clip');
    assert.ok(clipRow().getAttribute('aria-label').startsWith('リノ：'+titles[path[1]]));
    app=boot(map);app.resume();assert.ok(clipRow().getAttribute('aria-label').startsWith('リノ：'+titles[path[1]]));
    app.until(()=>app.save().key==='post-rino98-bed');assert.equal(app.get('game').dataset.cut,'sleep98');
    assert.equal(app.get('morning-insert').hidden,true);
    app.next();assert.equal(app.save().key,'post-rino98-morning');assert.equal(app.get('game').dataset.cut,'dawn98');
    app.next();assert.equal(app.save().chapter,2);assert.equal(app.save().key,'x2-job-entry');
    assert.equal(app.get('game').dataset.cut,'work');assert.equal(app.get('live-ui').hidden,true);
    assert.equal(app.save().base,24200);
   }
   else{
    for(let i=0;i<2;i++){app.until(()=>app.save().key==='h62-bad-'+id+'-'+i);assert.equal(app.get('game-over').hidden,true);assert.equal(app.get('scene').dataset.mode,'live');}
    app.decision();assert.equal(app.save().key,'h79-rino-gameover');assert.equal(app.get('game-over').hidden,false);assert.equal(app.get('choices').children[0].textContent,'リノ戦をやり直す');app.choose(0);assert.equal(app.save().key,'h62-setup-1');}
 }
 assert.deepEqual([collab.paths,collab.safe,collab.bad],[27,13,14]);
 chapters.unshift(collab);
 const map=new Map();
 let app=boot(map);app.start();app.decision();assert.equal(app.save().key,'intro-choice');app.choose(0);
 for(let ch=1;ch<=6;ch++){
  if(ch===1){for(let i=0;i<3;i++){app.decision();assert.equal(app.get('choices').children.length,3);app.choose([0,2,1][i]);}app.until(()=>app.save().chapter===2);continue;}
  app.decision();assert.match(app.save().key,/^talk20-/);app.choose(0);app.decision();
  const safePick=app.packs[ch].states[app.save().key].choices
    .findIndex(([,to])=>!/(bad|fail)/i.test(to));
  assert(safePick>=0);
  app.choose(safePick);
  app.until(()=>app.save().chapter>ch||app.save().finished);
 }
 const final=app.save(), value=app.score();assert(final.finished);
 app=boot(map);app.resume();assert.equal(app.score(),value);app.decision();app.choose(0);assert(!map.has(key));
 const save={v:2,story:'older-edition',chapter:5,key:'old-beat-19',base:68000,applied:['old-success'],day:null,finished:false};
 for(const [k,item] of [[key,save],[oldKey,{...save,v:1}]]){
  const stale=new Map([[k,JSON.stringify(item)]]);
  app=boot(stale);app.resume();assert.equal(app.save().key,app.packs[5].entry);assert.equal(app.save().base,68000);
  assert.deepEqual(app.save().applied,[]);assert(!stale.has(oldKey));
 }
 const oldEnding=new Map([[oldKey,JSON.stringify({...save,v:1,chapter:6,base:101200,applied:[],finished:true})]]);
 app=boot(oldEnding);app.resume();assert.match(app.score(),/101,200/);assert(app.save().finished);
 for(const data of ['{', JSON.stringify({...save,v:2,story:revision,chapter:9}), JSON.stringify({...save,story:revision,key:'gone'})]){
  const corrupted=new Map([[key,data]]);app=boot(corrupted);assert(app.get('continue').hidden);app.start();assert.equal(app.save().key,'hello');
 }
 return {chapters,endValue:value};
}
function metrics(){
 const {packs}=boot(), chars=s=>[...(s||'')].length;
 const art=new Set(['title','logo','epilogue']);
 const reports=[];
 for(let i=1;i<=6;i++){
  const p=packs[i], states=p.states;let story=0, chat=0, max=0;
  const artStart=art.size;
  for(const s of Object.values(states)){
   const count=chars(s.line);story+=count;max=Math.max(max,count);
   for(const [name,line] of s.chat||[])chat+=chars(name)+chars(line);
   if(s.art)art.add(s.art);
  }
  reports.push({chapter:i,states:Object.keys(states).length,dialogueCharactersIncludingAlternates:story,chatCharactersIncludingAlternates:chat,longestBeat:max,uniqueNewArt:art.size-artStart});
 }
 const unlisted=[...art].filter(k=>!fs.existsSync(path.join(web,'art',k+'.webp')));
 const pathReports=[];
 for(let d=0;d<2;d++)for(let strategy=0;strategy<3;strategy++){
  const app=boot();app.start();
  let scenes=0,characters=0,chatCharacters=0,decisions=0;
  const beat=()=>{scenes++;characters+=chars(app.text());for(const child of app.get('comments').children)for(const x of child.children)chatCharacters+=chars(typeof x==='string'?x:x.textContent);};
  let count=0;
  while(true){
   if(++count>1200)assert.fail('loop in metrics');
   beat();
   const buttons=app.get('choices').children;
   if(app.get('choices').hidden){app.next();continue;}
   if(app.save().finished)break;
   decisions++;
   if(app.save().key==='intro-choice'){app.choose(strategy);continue;}
   if(buttons.length===2){app.choose(app.save().key.startsWith('talk20-')?strategy%2:d);continue;}
   const rinoRound=app.save().key.match(/^c1c-pick-([123])-/);
   if(rinoRound){app.choose([[0,2,1],[1,1,1],[2,2,1]][strategy][Number(rinoRound[1])-1]);continue;}
   const chapter=app.save().chapter;
   const s=packs[chapter].states[app.save().key], choices=s.choices;
   const safe=choices.map(([,to],i)=>({to,i})).filter(x=>!/(bad|fail)/i.test(x.to));
   assert.equal(safe.length,2);
   app.choose(safe[strategy===2?chapter%2:strategy].i);
  }
  const modeledAt=rate=>+((characters+chatCharacters)/rate+decisions*6/60+scenes*.3/60).toFixed(1);
  const modeledMinutes={reading500:modeledAt(500),reading650:modeledAt(650),reading750:modeledAt(750),reading1000:modeledAt(1000),reading1200:modeledAt(1200)};
  pathReports.push({day:d+1,safeStrategy:strategy+1,scenes,decisions,dialogueCharacters:characters,commentCharacters:chatCharacters,modeledMinutes,finalSubscribers:app.save().base});
 }
 return {assetCount:art.size,missingAssets:unlisted,reports,pathReports,minutesAssumptions:'Dialogue + comment text incl. names; 500 / 650 / 750 / 1000 / 1200 characters per minute, 6 seconds per choice, .3 second per send. Modeled only; no human timing claim.'};
}
function prologue(){
 const responses=[],ending=[];
 for(let i=0;i<3;i++){
  let app=boot();app.start();
  assert.equal(app.text(),'はぁ？炎上してるんだけど！');
  app.decision();assert.equal(app.save().key,'intro-choice');
  assert.equal(app.get('choices').dataset.look,'chat');
  assert.equal(app.get('game').dataset.cut,'battle');
  assert.equal(app.get('comments').children.length,3);
  app.choose(i);responses.push(app.text());
  app.until(()=>app.save().key==='intro-cancel');ending.push(app.text());
  assert.match(app.get('opening-story-title').textContent,/明日の配信、いったんなしで/);
  assert.equal(app.save().applied.length,0);
  app.next();assert.equal(app.save().key,'intro-gameover');
  assert.equal(app.get('game-over').hidden,false);
  const stored=app.backing;app=boot(stored);app.resume();
  assert.equal(app.save().key,'intro-gameover');
  app.next();assert.equal(app.save().key,'intro-wake');
  assert.equal(app.get('game').dataset.cut,'wake');
  app.until(()=>app.save().key==='intro-alarm');assert.match(app.text(),/バイトの時間/);
  app.next();assert.equal(app.save().key,'morning-go');
  app.until(()=>app.save().key===app.packs[1].entry);
  assert.equal(app.get('game').dataset.cut,'work');assert.equal(app.save().base,10000);
 }
 assert.equal(new Set(responses).size,3);assert.equal(new Set(ending).size,1);
 const css=fs.readFileSync(path.join(web,'title-supplied.css'),'utf8');
 assert.ok(!css.includes('art/logo.webp'));
 return {responses:3,sharedBad:1};
}
function titleResume(){
 const fresh=boot();
 assert.equal(fresh.get('start').hidden,false);assert.equal(fresh.get('continue').hidden,true);
 assert.equal(fresh.get('title-restart').hidden,true);assert.equal(fresh.get('title-resume-point').hidden,true);
 fresh.start();const initial=fresh.save();
 const old={...initial,key:'day-setup'};
 const disk=new Map([[key,JSON.stringify(old)]]);
 const title=boot(disk);
 assert.equal(title.get('start').hidden,true);assert.equal(title.get('continue').hidden,false);
 assert.equal(title.get('title-resume-point').textContent,'第1章｜バイト前');
 title.get('title-restart').click();assert.equal(title.get('title-restart-dialog').open,true);
 assert.deepEqual(title.save(),old,'opening the confirmation never writes the save');
 title.get('title-restart-cancel').click();assert.equal(title.get('title-restart-dialog').open,false);
 assert.deepEqual(title.save(),old,'cancel preserves the save');
 title.resume();assert.equal(title.save().key,'day-setup');
 const restarted=boot(new Map([[key,JSON.stringify(old)]]));
 restarted.get('title-restart-confirm').click();assert.deepEqual(restarted.save(),old,'confirmation cannot run while closed');
 restarted.get('title-restart').click();restarted.get('title-restart-confirm').click();
 assert.equal(restarted.save().key,'hello');
}
async function pictureRace(){
 const app=boot(new Map(),true);app.start();const previous=app.pending[0];app.until(()=>app.pending.length>1);const current=app.pending[1];
 const frame=app.get('scene-art');assert.equal(frame.getAttribute('data-loading'),'');
 previous.resolve();await Promise.resolve();assert.equal(frame.getAttribute('data-loading'),'');
 const shown=frame.currentSrc;frame.currentSrc='https://local.dev/art/old.webp';current.resolve();await Promise.resolve();assert.equal(frame.getAttribute('data-loading'),'');
 frame.currentSrc=shown;frame.emit('load');app.pending.at(-1).resolve();await Promise.resolve();assert.equal(frame.getAttribute('data-loading'),null);
 const seen=app.pending.length;app.until(()=>app.pending.length>seen);frame.naturalWidth=0;app.pending.at(-1).reject(new Error('missing'));await Promise.resolve();
 assert.equal(app.get('scene-art-note').hidden,false);
}
(async()=>{
 execFileSync(process.execPath,[path.join(__dirname,'comment51.cjs')],{cwd:path.join(__dirname,'..'),stdio:['ignore','pipe','inherit']});
 execFileSync(process.execPath,[path.join(__dirname,'monument-shatter97.cjs')],{cwd:path.join(__dirname,'..'),stdio:['ignore','pipe','inherit']});
 titleResume();
 const intro=prologue(),coverage=runPaths();
 await pictureRace();
 const stats=metrics();console.log(JSON.stringify({intro,coverage,pictureRace:'PASS',commentVoice:'PASS',monumentShatter:'PASS',...stats},null,2));
 if(process.argv.includes('--strict-assets')&&stats.missingAssets.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
