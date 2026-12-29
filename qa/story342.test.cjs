'use strict';
const test=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),p=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm');
const root=p.resolve(__dirname,'..'),read=(...pieces)=>fs.readFileSync(p.join(root,...pieces)),str=(...pieces)=>read(...pieces).toString(),sha=(...pieces)=>crypto.createHash('sha256').update(read(...pieces)).digest('hex');
// Same full dispatcher and save gate as scene283; instrument only device boundaries.
const prefix=str('qa','scene283.test.cjs').split('const {boot,data,old}')[0];
const fi=new Function('require','__dirname',prefix+'return fixture')(require,__dirname)
 .replace('packs,normalizeSave,safePic:k=>safePic(k),debugDest','packs,normalizeSave,safePic:k=>safePic(k),manualStoryVoiceSkip,dialogueActor342,debugDest')
 .replace("this.classList={add(){},remove(){}};","this.classList={add(){},remove(){},contains(){return false;}};")
 .replace("this.style={setProperty(){}};","this.style={setProperty(){},removeProperty(){}};")
 .replace('get=id=>nodes[id]??=new Node()','get=id=>{if(!nodes[id]){nodes[id]=new Node();if(id===\'scene\')Object.assign(nodes[id],{clientWidth:390,clientHeight:844});if(id===\'opening-story-flash\')Object.assign(nodes[id],{offsetWidth:190,offsetHeight:210,offsetLeft:183,offsetTop:51});}return nodes[id]}')
 .replace('w.makeBattleVoice=()=>null;','w.makeBattleVoice=()=>null;w.makeBattleLaunch=undefined;');
const {boot,data,old}=new Function('require','__dirname',fi+'return {boot,data,old}')(require,__dirname);
const start=(key,ch,reduced=true)=>{const x=boot(data({...old(key,ch),base:67780}),reduced);x.boot();if(!reduced)x.advance(1600);x.resume();a.equal(x.beat(),key);return x;};
const actor=x=>x.get('scene').dataset.dialogueActor342,canSkip=x=>x.get('scene').dataset.storyVoiceSkip;
const click=x=>x.get('dialogue').click();
const cue='voice342-ai-what';
test('fixed actor and exact voice targets: new natural store arrival, weighty monologue, and correct audible HA (not WA) in the preserved AI-dialogue subtitle',()=>{
 const M=JSON.parse(str('qa','voice342-manifest.json'));a.equal(require('../tools/voice-recording-gate.cjs').check(M),3);
 a.deepEqual(M.takes.map(v=>v.cue),['voice342-slot-in','voice342-irony',cue]);
 a.deepEqual(M.takes.map(v=>v.line),['……久しぶりだな、この感じ。','ゆいがあんなに苦しんだのに……俺には、こんなに簡単にできてしまう。皮肉なもんだ。','……は？']);
 for(const take of M.takes){a.equal(take.role,'uncle');a.equal(take.renderedRate,1.1);a.equal(take.additionalPlaybackRate,1);a(take.measuredLevelsDb[1]<0);const stem=take.cue.slice(9);a.equal(sha('source-audio','voice342',stem+'.wav'),take.pcmSha256);a.equal(sha('source-audio','voice342',stem+'.json'),take.querySha256);}
 const take=M.takes.at(-1);a.equal(take.spokenText,'……ハ？');
 const query=JSON.parse(str('source-audio','voice342','ai-what.json')),moras=query.accent_phrases.flatMap(p=>p.moras);a(moras.some(m=>m.text==='ハ'&&m.consonant==='h'&&m.vowel==='a'));a(!moras.some(m=>m.text==='ワ'));
 for(const side of ['web','dist']){const src=str(side,'opening-audio.js'),w={};vm.runInNewContext(src.substring(0,src.indexOf('  let context,active,'))+';return source;};',{window:w,Audio:function(){},document:{getElementById(){}}});const url=w.makeOpeningAudio({isMuted:()=>false});for(const t of M.takes)a.equal(url(t.cue),t.asset);a.equal(url('knock308'),'audio/scene308/knock308.mp3?v=342');a.equal(url('keyboard308'),'audio/scene308/keyboard308.mp3');}
 const x=start('dialog321-fascinated',5);const s=x.probe().packs[5].states;a.equal(s['dialog321-what'].line,'……は？');a.equal(s['dialog321-what'].voice,cue);a.equal(s['dialog321-what'].art,'dialog321-core');
 click(x);a.equal(x.beat(),'dialog321-what');a.equal(x.get('words').textContent,'……は？');a.equal(x.active(),cue);a.equal(actor(x),'uncle');click(x);a.equal(x.beat(),'dialog321-history');a.equal(actor(x),'ai');
});
test('ordinary conversation colors are assigned to the real speaker on live/daily/office/AI screens; received DM and cinematic captions do not get actor underlines',()=>{
 for(const [key,ch,role] of [['hello',1,'milk'],['w71-temp-a',1,'other'],['holiday182-yui-2',3,'yui'],['h62-superchat-a',1,'rino'],['uncle296-irony',5,'uncle'],['dialog321-fascinated',5,'ai'],['hotel101-realize',2,'yui']]){const x=start(key,ch);a.equal(actor(x),role,key);}
 for(const [key,ch] of [['stage283-handoff-caption',5],['uncle289-bonus',5],['morning-invite',1],['intro-gameover',1]]){const x=start(key,ch);a.equal(actor(x),undefined,key);}
 const css=str('web','dialogue337.css');for(const [key,pattern,weight,color] of [['milk','dotted','2px','#ff47b4'],['yui','dotted','1px','#d3b4f4'],['uncle','dotted','2px','#eac47e'],['rino','dashed','2px','#78e7ee'],['ai','double','1px','#c2f5ff']])a(css.includes(`[data-dialogue-actor342=${key}]{--dialogue-line342:${color};--dialogue-pattern342:${pattern};--dialogue-width342:${weight}}`));
 a.match(css,/#words:not\(:empty\)\{\s*text-decoration-line:underline/);a(!css.match(/:focus-visible[^{}]*#words/));a.match(css,/#dialogue:focus-visible #advance-milk/);a.match(css,/@media\(forced-colors:active\)[\s\S]*outline:2px solid Highlight/);
});
test('all definition branches: every ordinary navigable spoken line is skippable regardless of prologue/collab mood; explicitly authored auto/transactional paths remain blocked',()=>{
 const x=start('intro-clip',1),{packs,manualStoryVoiceSkip}=x.probe();let count=0,locked=0;
 const protectedKeys=new Set(['holiday182-anger','tower227-lose','tower227-ammo-lose']);
 for(const [ch,pack] of Object.entries(packs))for(const [key,s] of Object.entries(pack.states)){
  if(!s.line||(!s.next&&!(s.voicePages?.length>1)))continue;
  const auto=Object.keys(s).some(k=>['tower234Auto','holiday178Auto','cow104Auto','montage100','home219','work217','nextStream245','raceWipe292','slot289','slot294','bug310','towerGame','ending331'].includes(k)&&s[k]);
  const special=auto||s.duel||s.pro==='gameover'||s.battle62&&s.battle62.kind!=='hud'||protectedKeys.has(key);
  a.equal(manualStoryVoiceSkip(s,key),!special,`${ch}/${key}`);if(special)locked++;else count++;
 }
 a(count>800,`coverage ${count}`);a(locked>10);console.log('Actual authored dialogue states checked:',count,'manual,',locked,'protected.');
});
test('during a prologue wipe, one stage input cancels native voice, progress bar and stale callback; no old response or return can restart',()=>{
 for(const [key,next] of [['intro-clip','intro-choice'],['intro-reclip-a','stage344-rino-spill'],['intro-reclip-c','stage344-rino-spill']])for(const mode of ['pending','playing','return']){
  const x=start(key,1,false),card=x.get('opening-story-flash'),player=x.get('opening-story-inset');a.equal(canSkip(x),'yes');a.equal(card.dataset.clipFocus334,'center');
  if(mode!=='pending')x.advance(0);if(mode==='return')x.doneVoice();const previous=x.ends.at(-1);
  a.equal(x.stageTarget(),x.get('dialogue'));click(x);a.equal(x.beat(),next);a.equal(card.dataset.clipFocus334,undefined);a.notEqual(player.dataset.wipeVoice,'playing');if(previous)previous(true);x.advance(1000);a.equal(x.beat(),next);a(!x.voices.includes(key),'skipped response should never speak');
 }
});
test('normal battle-HUD dialogue pages and delayed everyday dialogue interrupt immediately; voice callbacks and group timers cannot change a later page/scene',()=>{
 const r=start('c1c-opening-2',1),abandoned=r.ends.at(-1);a.equal(canSkip(r),'yes');const first=r.get('words').textContent;click(r);a.equal(r.beat(),'c1c-opening-2');a.notEqual(r.get('words').textContent,first);const second=r.get('words').textContent;if(abandoned)abandoned(true);r.advance(1000);a.equal(r.get('words').textContent,second);click(r);a.equal(r.beat(),'c1c-opening-3');
 const h=start('h62-superchat-a',1);a.equal(canSkip(h),'yes');const c=h.active(),end=h.ends.at(-1);click(h);a.notEqual(h.active(),c);if(end)end(true);a.equal(h.beat(),'h62-superchat-a');click(h);a.equal(h.beat(),'c1c-pick-2-a');
 for(const [key,ch,next,skipCue] of [['w71-temp-next',1,'w71-yui-no','w71-line-12'],['w71-back-home',1,'c1-live-entry','w71-line-16'],['cow121-yui-1',2,'cow121-yui-2','cow121-yui-1']]){const x=start(key,ch,false);a.equal(canSkip(x),'yes');a.equal(x.get('scene').dataset.waking,'yes');a(!x.voices.includes(skipCue));click(x);a.equal(x.beat(),next);x.advance(1250);a(!x.voices.includes(skipCue));a.equal(x.beat(),next);}
});
test('each chapter ordinary speech advances before completion; automatic narrative, pressure result and protected game-over dialogue retain old blocking behavior',()=>{
 for(const [key,ch,next] of [['cow121-yui-2',2,'cow121-yui-3'],['holiday182-yui-2',3,'holiday182-yui-3'],['room221-1',4,'room221-2'],['uncle296-irony',5,'stage308-opening']]){const x=start(key,ch);a.equal(canSkip(x),'yes');a.equal(x.stageTarget(),x.get('dialogue'));const previous=x.ends.at(-1);click(x);a.equal(x.beat(),next);if(previous)previous(true);a.equal(x.beat(),next);a.equal(x.save().base,67780);}
 for(const [key,ch] of [['h62-pressure-a',1],['cow104-tease',2],['holiday182-anger',3],['dm263-narration',5]]){const x=start(key,ch);a.equal(canSkip(x),'');a.equal(x.stageTarget(),null);click(x);a.equal(x.beat(),key);}
 for(const f of ['novel.js','opening-audio.js','dialogue337.css'])a(read('web',f).equals(read('dist',f)));
});

test('rev345 restores the original Uncle irony dialogue and audio, preserving serious rev342 art',()=>{
 const x=start('uncle296-irony',5),s=x.probe().packs[5].states['uncle296-irony'];
 const original='ゆいよりも簡単にミッションをクリアできるとは、何とも皮肉なもんだな。';
 a.equal(s.line,original);a.equal(Array.from(s.displayLines).join(''),original);a.equal(s.voice,'uncle296-irony');a.equal(x.active(),'uncle296-irony');a.equal(s.art,'uncle296-irony');a.equal(s.artAlt,'ゆいの苦しみを思い返し、重い表情でうつむくおじさん');
 for(const side of ['web','dist']){a(read(side,'audio','voice296','uncle296-irony.mp3').length>0);a(read(side,'art','uncle296','irony.webp').length>0);}
 a.equal(sha('web','art','uncle296','irony.webp'),sha('dist','art','uncle296','irony.webp'));a.equal(sha('web','audio','voice296','uncle296-irony.mp3'),sha('dist','audio','voice296','uncle296-irony.mp3'));
});
