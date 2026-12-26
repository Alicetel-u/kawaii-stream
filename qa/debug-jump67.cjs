'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(path.join(__dirname,'../web/debug-jump67.js'),'utf8');
const window={};
vm.runInNewContext(src,{window});
const gate=window.makeDebugJump67TapGate();
assert.equal(gate(0),false);
assert.equal(gate(1900),false);
assert.equal(gate(4000),true,'slower three-tap sequence stays valid');
assert.equal(gate(4100),false,'opening resets the count');
assert.equal(gate(12200),false,'gap > 8 seconds restarts');
assert.equal(gate(14200),false);
assert.equal(gate(16200),true);
gate(null);
assert.equal(gate(17000),false);
class Element{
 constructor(tag,ownerDocument){this.tag=tag;this.ownerDocument=ownerDocument;this.attrs={};this.handlers={};this.children=[];this.open=false;this.hidden=false;}
 setAttribute(k,v){this.attrs[k]=v;if(k==='hidden')this.hidden=true;}
 append(...nodes){this.children.push(...nodes);}
 addEventListener(type,fn){(this.handlers[type]??=[]).push(fn);}
 emit(type,event={target:this}){for(const handle of this.handlers[type]||[])handle(event);}
 querySelector(q){return this.children.find(c=>'#'+c.attrs.id===q);}
 showModal(){this.open=true;}
 close(){this.open=false;this.emit('close');}
}
const doc={createElement:tag=>new Element(tag,doc)};
const title=doc.createElement('section'), game=doc.createElement('main');
let clock=0,jumped=null,exited=0;
const options={title,game,onJump:(n,key)=>{jumped=[n,key];},canJump:(n,key)=>key==='hello',onExit:()=>{exited++;},clock:()=>clock};
assert.equal(window.makeDebugJump67({...options,hostname:'alicetel-u.github.io'}),null);
const {corner,dialog}=window.makeDebugJump67({...options,hostname:'localhost'});
function press(src=corner){clock+=240;src.emit('click');title.emit('click',{target:src});}
title.inert=true;for(let i=0;i<3;i++)press();assert(!dialog.open,'boot gate remains in charge');
title.inert=false;
press();press();assert(!dialog.open);
press(doc.createElement('button'));
press();press();assert(!dialog.open,'other title interaction resets gesture');
press();assert(dialog.open);
const find=(root,k,v)=>root.attrs[k]===v?root:root.children.map(ch=>find(ch,k,v)).find(Boolean);
assert(!find(dialog,'data-debug-key','intro-choice'),'nonexistent destinations are omitted');
const choice=find(dialog,'data-debug-key','hello');
assert(choice);choice.emit('click');assert.deepEqual(jumped,[1,'hello']);assert(!dialog.open);
const exit=find(game,'id','debug-jump-exit');assert(exit&&!exit.hidden);
exit.emit('click');assert(exit.hidden);assert.equal(exited,1);
assert.equal(window.makeDebugJump67({...options,hostname:'localhost'}),null,'no duplicate initialization');
assert.equal(fs.readFileSync(path.join(__dirname,'../dist/debug-jump67.js'),'utf8'),src);
console.log('Debug controls: triple tap, boot/title rules, route dispatch, exit and production-host guard PASS');
const dest=window.debugJump67Destinations.flatMap(([,rows])=>rows.map(([,key])=>key));
assert.equal(dest.length,new Set(dest).size);
assert.deepEqual(Array.from(dest.slice(0,6)),['zombie231-preview','tower227-play','holiday182-race','cow104-hold','c1c-pick-1-start','intro-choice']);
const regularTitle=doc.createElement('section');
const regular=window.makeDebugJump67({...options,title:regularTitle,hostname:'kawaii-stream-qa.festivedrift128.chatgpt.site',canJump:()=>true});
assert.equal(regularTitle.children.filter(e=>e.tag==='button').length,1);
assert.equal(regular.corner.attrs['aria-label'],'デバッグメニュー。続けて3回押す');
assert.equal(regular.corner.textContent,undefined,'No additional visible title action');
const chosen=find(regular.dialog,'data-debug-key','cow104-hold');assert(chosen);
const live={}, read=f=>fs.readFileSync(path.join(__dirname,'../web',f),'utf8');
const ctx=vm.createContext({window:live,document:{getElementById:()=>({querySelector(){}})}});
for(const [,f] of read('index.html').matchAll(/<script defer src="([^"?]+)/g)){
 const code=read(f);
 if(f==='novel.js'){
  vm.runInContext(code.split('function updateContinue(){')[0]+'Object.assign(window,{packs,reviewAllows,normalizeSave,preHoliday171,preHoliday173,titleCheckpoint});})();',ctx);
  break;
 }
 vm.runInContext(code,ctx);
}
const all=Array.from(live.debugJump67Destinations.flatMap(([,rows])=>rows));
const entryTarget=k=>/^race182-interstory-[23]$/.test(k)?'holiday182-race':k;
assert(all.every(([n,k])=>Object.hasOwn(live.packs[n].states,entryTarget(k))),'No stale destination keys');
const allowed=all.filter(([n,k])=>live.reviewAllows(n,entryTarget(k)));
assert.equal(allowed.length,all.length,'Every exposed debug target is allowed');
const saved=live.normalizeSave({v:2,story:live.preHoliday171,chapter:2,key:'holiday170-archive',base:22000,applied:['cow121-signoff'],day:null,finished:false});
assert(saved&&saved.chapter===3&&saved.key==='holiday170-archive'&&saved.base===22420&&saved.applied.length===0);
const sample={v:2,story:live.preHoliday173,chapter:2,key:'holiday170-beer',base:22000,applied:['cow121-signoff'],day:null,finished:false};
const moved=live.normalizeSave(sample);
assert(moved&&moved.chapter===3&&moved.key==='holiday170-beer'&&moved.base===22420&&moved.applied.length===0);
assert.equal(live.normalizeSave(moved).base,22420,'Do not double-count gains on later loads');
assert.equal(live.normalizeSave({...sample,chapter:3,key:'holiday170-archive',base:22420,applied:[]}).base,22420);
assert.equal(live.normalizeSave({...sample,key:'cow121-night'}).chapter,2);
assert(live.reviewAllows(3,'holiday170-dawn'));assert(!live.reviewAllows(3,'c3-a'));
assert(!live.reviewAllows(2,'holiday170-noon'));assert(live.reviewAllows(3,'holiday170-noon'));
assert.equal(live.titleCheckpoint(moved),'第3章｜休日');
assert.equal(live.titleCheckpoint(saved),'第3章｜翌朝');
assert.equal(live.packs[2].states['cow121-night'].next,'holiday170-noon');
assert.equal(live.packs[3].entry,'holiday170-noon');
assert.equal(live.packs[3].states['holiday170-cheers'].next,'holiday170-snack');
assert(!Object.keys(live.packs[2].states).some(live.isHoliday170));
const old177={v:2,story:'a4ib5j',chapter:3,key:'holiday170-end',base:22420,applied:[],day:null,finished:false};
const restored178=live.normalizeSave(old177);
assert(restored178&&restored178.key==='holiday170-archive'&&restored178.base===22420);
const h178=live.packs[3].states;
const route178=['holiday170-archive',...['play','delete','deleted','regret','skip','night','reply'].map(x=>'holiday178-'+x),'holiday182-deflect'];
for(let i=0;i<route178.length-1;i++){
  const key=route178[i],s=h178[key];
  assert.equal(s.next||s.archive179Action||s.choices?.[0]?.[1],route178[i+1]);
  assert(live.reviewAllows(3,key));assert(!live.reviewAllows(2,key));
  assert.equal(live.normalizeSave({...restored178,key})?.key,key);
}
assert.equal(h178['holiday178-delete'].archive179Action,'holiday178-deleted');
assert.equal(h178['holiday178-end'].next,'title');
for(const key of route178.slice(0,-1))assert(!h178[key].choices?.length,key+' must never fall back to the generic lower choice');
const old178=live.normalizeSave({...old177,story:'17fwyk',key:'holiday178-delete'});
assert(old178&&old178.key==='holiday178-delete'&&old178.base===22420);
for(const key of [...route178.slice(0,-1),'holiday170-end']){
  const old180={...old177,story:'1t1rrzp',key};
  const restored181=live.normalizeSave(old180);
  assert(restored181&&restored181.key===key&&restored181.base===22420&&restored181.applied.length===0,
    'Rev180 checkpoint must survive opening-art update: '+key);
  assert.notEqual(restored181.story,old180.story);
}
// The race adds six regular scenes and two isolated anger outcomes; only one pre-existing edge changes.
const new182=['deflect','challenge','bet','race','win','lose'].map(x=>'holiday182-'+x);
const new188=['holiday182-anger','holiday182-gameover'];
const postRace=['win-2','win-3','win-4','win-5','win-6','yui-1','yui-2','yui-3','yui-4'].map(x=>'holiday182-'+x);
// Pin the entire scene graph of rev258; this UX-only revision must not change the story.
const sceneGraph=Object.keys(live.packs).sort().map(ch=>{const p=live.packs[ch];return [ch,p.entry,p.ending,Object.keys(p.states).sort().map(k=>[k,p.states[k]])];});
const digest=require('node:crypto').createHash('sha256').update(JSON.stringify(sceneGraph)).digest('hex');
assert.equal(digest,'50d07d4e65f7856f3a86d9751b6f97340b513d36a0a8c6c0cc7690df4695bbdb','Approved rev267 inheritance and original opening bookend');
for(const [a,b] of [['deflect','challenge'],['challenge','bet'],['bet','race']])assert.equal(h178['holiday182-'+a].next,'holiday182-'+b);
for(const k of new182){
 assert(Object.hasOwn(h178,k),k+' is wired');
 assert(live.reviewAllows(3,k)&&!live.reviewAllows(2,k),k+' is Chapter 3 only');
 assert(!h178[k].choices?.length && !h178[k].gain,k+' is not a generic choice or subscriber reward');
 assert.equal(live.normalizeSave({...restored178,key:k})?.key,k);
}
for(const k of new188){
 assert(!dest.includes(k)&&live.reviewAllows(3,k)&&!live.reviewAllows(2,k),'No new debug jump or cross-chapter route');
 assert.equal(live.normalizeSave({...restored178,key:k})?.key,k);
}
for(const key of [...new182,'holiday178-end','holiday170-noon']){
 const old={...old177,story:'17rusmu',key};
 const fresh=live.normalizeSave(old);
 assert(fresh&&fresh.key===key&&fresh.chapter===3&&fresh.base===old.base&&fresh.applied.length===0&&fresh.story!=='17rusmu','Exact rev187 checkpoint: '+key);
}
assert.equal(h178['holiday182-lose'].next,'holiday178-end');
const winning=['win',...postRace.map(k=>k.replace('holiday182-',''))];
for(let i=0;i<winning.length;i++)assert.equal(h178['holiday182-'+winning[i]].next,i+1<winning.length?'holiday182-'+winning[i+1]:'advance');
assert(!h178['holiday182-race'].next,'The ordinary dialogue tap cannot skip the race');
for(const key of [...route178.slice(0,-1),'holiday178-end']){
 const prior={...old177,story:'8duy8g',key};
 const fresh=live.normalizeSave(prior);
 assert(fresh && fresh.key===(key==='holiday178-end'?'holiday182-deflect':key)&&fresh.chapter===3&&fresh.base===22420);
 assert.notEqual(fresh.story,prior.story);
 assert.equal(live.normalizeSave(fresh).key,fresh.key,'Migration is idempotent');
}
assert.equal(live.normalizeSave({...restored178,key:'holiday178-end'})?.key,'holiday178-end','A current-build end must not reopen the race');
assert.equal(h178['holiday178-deleted'].holiday178Auto,1100);
for(const name of ['play','delete','deleted','regret','skip'])assert.equal(h178['holiday178-'+name].music,'');
for(const name of ['night','reply','end'])assert.equal(h178['holiday178-'+name].music,'stream');
const priorNight=live.normalizeSave({...sample,story:'7usyo8',chapter:3,key:'holiday170-cheers',base:22420,applied:[]});
assert(priorNight&&priorNight.key==='holiday170-cheers'&&priorNight.base===22420);
const rev176=live.normalizeSave({...priorNight,story:'18gkni1',key:'holiday170-karaoke'});
assert(rev176&&rev176.key==='holiday170-karaoke'&&rev176.base===22420);
const rev176Hotel=live.normalizeSave({...priorNight,story:'18gkni1',chapter:2,key:'hotel101-check',base:22000});
assert(rev176Hotel&&rev176Hotel.key==='hotel101-check'&&rev176Hotel.base===22000);
assert.equal(live.packs[3].states['holiday170-karaoke'].next,'holiday170-dawn');
assert.equal(live.packs[3].states['holiday170-dawn'].next,'holiday170-archive');
assert(live.packs[2].states['cow104-hold'].commentBattle);
assert.equal(live.packs[1].states['c1c-opening-1'].next,'c1c-opening-2');
assert(live.packs[1].states['c1c-opening-1'].line.startsWith('こんばんみるく'));
assert.equal(live.packs[1].states['intro-choice'].choices.length,3);
assert.equal(live.packs[2].states['cow121-signoff'].next,'cow121-yui-1');
console.log(allowed.length+' permitted jump destinations, all scene IDs exist, principal battle/ending entries verified');

// Follow actual runtime edges, including the two transitions owned by novel.js.
const links=(chapter,key)=>{
 const st=live.packs[chapter].states[key], out=[st?.next,...(st?.choices||[]).map(([,target])=>target)].filter(Boolean);
 const n=read('novel.js');
 if(chapter===1&&out.includes('set-paper')&&/dayChoice=key==='set-message'\?'message':'paper';key=firstLiveKey/.test(n))out.push('c1-live-entry');
 if(chapter===2&&key==='cow104-hold'&&/onContinue:\(\)=>\{if\(current===window.cowshed104Hold\)navigate\('cow121-wrap'\)/.test(n))out.push('cow121-wrap');
 return out;
};
function reaches(chapter,from,to,{stop=[]}={}){
 const q=[from],seen=new Set();
 while(q.length){const k=q.shift();if(k===to)return true;if(seen.has(k)||stop.includes(k)||!live.packs[chapter].states[k])continue;seen.add(k);q.push(...links(chapter,k));}return false;
}
const groups=live.debugJump67Destinations;
assert.deepEqual(Array.from(groups.slice(2),([label])=>label.split('｜')[0]),['第5章','第4章','第3章','第2章','第1章','序章']);
const games=groups[0][1], [z,t,r,m,rv,pro]=Array.from(games,([c,k])=>live.packs[c].states[k]);
assert(z.zombie231&&t.towerGame&&r.race182&&m.commentBattle&&rv.choices.length===3&&pro.choices.length===3,'Direct-to-game means playable, not prefatory dialogue');
for(const [,k] of groups[1][1])assert(live.packs[5].states[k].zintro258||live.packs[5].states[k].dm263||live.packs[5].states[k].reveal264||live.packs[5].states[k].inherit267,'Recent links enter the new playable story panels');
const archive=groups.slice(2).flatMap(g=>g[1]);
assert.equal(all.length,24,'Rev268 exposes only 24 meaningful phase entry points');
assert.deepEqual(Array.from(groups[1][1],x=>x[1]),['inherit267-memory','reveal264-morning','dm263-prelude','zintro258-escape']);
for(const k of ['work217-1','work219-return','tower227-live','tower243-collapse','holiday170-noon','holiday178-night','x2-job-entry','c2-start','day-setup','c1-live-entry'])assert(archive.some(([,key])=>k===key),k+' remains a phase shortcut');
for(const [ch,k] of [[4,'work219-seat'],[4,'work217-3'],[4,'room221-3'],[3,'holiday170-bar'],[3,'holiday170-karaoke'],[2,'cow112-notice'],[5,'inherit267-start'],[5,'inherit267-opening'],[5,'reveal264-entrust']]){
 assert(!dest.includes(k),k+' no longer crowds the index');assert(live.packs[ch].states[k]&&live.reviewAllows(ch,k),k+' remains an internal route');
}
for(const [c,k,txt] of all){assert(txt.length>1);assert(find(regular.dialog,'data-debug-key',k),k+' rendered');}
const outcomes=['c1-yui-room-2-a','c1-yui-room-2-b','c1-yui-room-2-c','h79-rino-gameover'];
for(const k of outcomes){assert(!dest.includes(k));assert(live.reviewAllows(1,k));assert(reaches(1,'c1c-pick-1-start',k,{stop:['h79-rino-gameover',...outcomes.filter(x=>x!==k)]}));}
const hotelShift=['x2-job-entry','hotel101-check','hotel101-rotate','hotel101-fun','hotel101-home','c2-start'];
for(let i=1;i<hotelShift.length;i++)assert(reaches(2,hotelShift[i-1],hotelShift[i]),'Hotel story retains '+hotelShift[i]);
for(const [c,k,label,genre,art] of games){const rel=art==='zombie'?'debug-art273/zombie.png':'debug-art259/'+art+'.png';const b=fs.readFileSync(path.join(__dirname,'../web',rel));assert(b.length<52000);assert(b.equals(fs.readFileSync(path.join(__dirname,'../dist',rel))));}
console.log(all.length+' unique working destinations including 6 play entries, 4 recent scenes and chapter-level anchors; hidden detail/outcome IDs remain playable.');
