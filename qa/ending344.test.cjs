'use strict';
const test=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),p=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm');
const root=p.resolve(__dirname,'..'),read=(...n)=>fs.readFileSync(p.join(root,...n)),str=(...n)=>read(...n).toString(),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const fixturePrefix=str('qa','scene283.test.cjs').split('const {boot,data,old}')[0];
const fi=new Function('require','__dirname',fixturePrefix+'return fixture')(require,__dirname).replace('w.makeBattleVoice=()=>null;','w.Ending331.mount=opts=>{mounts.push({ending331:true,opts});return {destroy(){}}};w.makeBattleVoice=()=>null;');
const {boot,data,old}=new Function('require','__dirname',fi+'return {boot,data,old}')(require,__dirname);
const wait='stage332-wait-year',choice='dialog332-choice',next='dialog332-final',cue='voice344-yui-wait',line='１年も待ったんだよ…',flag='milku-novel.ending-clear.v1',key='milku-novel.save.v2';
const click=x=>x.get('dialogue').click(),spam=x=>{for(const fn of x.get('dialogue').events.click||[])fn({});};
function run(k=choice){const storage=data({...old(k,5),base:67780}),x=boot(storage);x.boot();x.resume();a.equal(x.beat(),k);return {storage,x};}
const panel=x=>x.get('reunion344-caption'),phase=x=>panel(x).dataset.phase;
test('old question → black-only emotional caption → unchanged close-up: a true 600ms lead, synced voice, ≥1s readable after speech and 4–5s automatic transition',()=>{
 const {storage,x}=run();const s=x.probe().packs[5].states;
 a.equal(s[choice].line,'あっちのみるくと、わたしのみるく。どっちが好きなの？！');a.equal(s[choice].next,wait);a.equal(s[wait].reunion344Caption,line);a.equal(s[wait].tower234Auto,4800);a.equal(s[wait].stage281,'black');a.equal(s[wait].stage281SE,cue);a.equal(s[wait].line,'');a.equal(s[wait].next,next);a.equal(s[next].line,'ねぇ…どっちが好きなの！？');a.equal(s[next].voice,'voice343-yui-final');
 const oldEnd=x.ends.at(-1);click(x);a.equal(x.beat(),wait);oldEnd(true);a(!panel(x).hidden);a.equal(phase(x),'black');a.equal(x.get('reunion344-words').textContent,line);a(x.get('dialogue').hidden);a(x.get('dialogue').disabled);a.equal(x.stageTarget(),null);a.equal(x.music.at(-1)[1],'');a.equal(x.active(),null);a.equal(x.save().key,wait);
 spam(x);x.advance(600);a.equal(phase(x),'black');a(!x.voices.includes(cue));x.advance(90);a.equal(phase(x),'show');a.equal(x.active(),cue);a.equal(x.voices.filter(v=>v===cue).length,1);
 x.advance(2050);x.doneVoice();a.equal(phase(x),'show');x.advance(950);a.equal(phase(x),'show');a.equal(x.beat(),wait);spam(x);x.advance(350);a.equal(phase(x),'fade');a.equal(x.beat(),wait);x.advance(850);a.equal(x.beat(),next);a(panel(x).hidden);a.equal(x.active(),'voice343-yui-final');a.equal(x.get('scene-art').getAttribute('src'),'art/reunion343-close.webp?v=343');a.equal(x.get('words').textContent.replace(/\n/g,''),'ねぇ…どっちが好きなの！？');a.equal(x.save().base,67780);a(!storage.has(flag));
});
test('settings and background suspend the caption phase; an interrupted voice replays once on foreground, stale completion is ignored, and the full readable hold remains',()=>{
 for(const mode of ['modal','hidden']){
  const {x}=run(wait);x.advance(850);a.equal(x.active(),cue);a.equal(phase(x),'show');const earlier=x.ends.at(-1);x.status[mode]=true;x.advance(4000);a.equal(x.beat(),wait);a.equal(phase(x),'show');a.equal(x.get('game').dataset.stage281Ready,'paused');a.equal(x.active(),null);earlier(true);x.status[mode]=false;x.advance(100);a.equal(x.active(),cue);a.equal(x.voices.filter(v=>v===cue).length,2);earlier(true);x.advance(2060);a.equal(x.beat(),wait);x.doneVoice();x.advance(950);a.equal(x.beat(),wait);a.equal(phase(x),'show');x.advance(350);a.equal(phase(x),'fade');x.advance(900);a.equal(x.beat(),next);a.equal(x.active(),'voice343-yui-final');
 }
 const stalled=run(wait).x;stalled.advance(6400);a.equal(stalled.beat(),next,'a blocked media callback cannot hang the game');a.equal(stalled.active(),'voice343-yui-final');
});
test('one approved emotional voice: exact fullwidth line/read, existing fixed Mao model, source query/WAV retained and mirrored audio delivery',()=>{
 const M=require('./voice344-manifest.json'),v=M.takes[0];a.equal(require('../tools/voice-recording-gate.cjs').check(M),1);a.equal(v.cue,cue);a.equal(v.line,line);a.equal(v.spokenText,line);a.equal(v.role,'yui');a.equal(v.modelVersion,'1.2.0');a.equal(v.license,'ACML 1.0');a.equal(v.styleName,'せつなめ');a.equal(v.renderedRate,1);a(v.duration>1.7&&v.duration<2.8);a(v.measuredLevelsDb[1]<-2);
 const q=read('source-audio','voice344','yui-wait.json'),wav=read('source-audio','voice344','yui-wait.wav');a.equal(sha(q),v.querySha256);a.equal(sha(wav),v.pcmSha256);const query=JSON.parse(q);a.equal(query.kana,line);a.deepEqual(query.accent_phrases.flatMap(p=>p.moras.map(m=>m.text)).filter(m=>m!=='.'),['イ','チ','ネ','ン','モ','マ','ッ','タ','ン','ダ','ヨ']);
 for(const side of ['web','dist']){const src=str(side,'opening-audio.js'),w={};vm.runInNewContext(src.slice(0,src.indexOf('  let context,active,'))+';return source;};',{window:w,Audio:function(){},document:{getElementById(){}}});a.equal(w.makeOpeningAudio({isMuted:()=>false})(cue),v.asset);a.equal(sha(read(side,v.asset)),v.sha256);a(read(side,v.asset).length<32000);}
 const css=str('web','ending344.css'),html=str('web','index.html');a(css.includes('Kaisei Decol'));a(css.includes('wait344-words 3.3s'));a(css.includes('wait344-out .85s'));a(css.includes('animation-play-state:paused'));a(css.includes('[data-stage281-ready=playing]'));a(css.includes('prefers-reduced-motion'));a(html.includes('id="reunion344-caption"'));a(html.includes('ending344.css?v=344'));
});
const ids=['start','continue','title-restart','title-cleared-start','title-special'],visible=x=>ids.filter(id=>!x.get(id).hidden);
function title(storage){const x=boot(storage);x.boot();return x;}
test('fresh and invalid saves show Start only; in-progress saves including a post-clear replay retain Continue and Restart; clear terminal/no-save title alone offers the special pair',()=>{
 for(const st of [new Map(),new Map([[key,'invalid']])])a.deepEqual(visible(title(st)),['start']);
 for(const cleared of [false,true]){const st=data(old('room221-1',4));if(cleared)st.set(flag,'yes');const x=title(st);const before=st.get(key);a.deepEqual(visible(x),['continue','title-restart']);x.get('title-special').click();a(!x.get('title-special-dialog').open);x.get('title-restart').click();a(x.get('title-restart-dialog').open);x.get('title-restart-cancel').click();a.equal(st.get(key),before);a.equal(st.get(flag),cleared?'yes':undefined);}
 for(const st of [new Map([[flag,'yes']]),new Map([...data(old('next-stream332',5)),[flag,'yes']])]){
  const x=title(st),before=st.get(key);a.deepEqual(visible(x),['title-cleared-start','title-special']);x.get('title-special').click();a(x.get('title-special-dialog').open);a.equal(st.get(key),before);a.equal(st.get(flag),'yes');x.get('title-special-back').click();a(!x.get('title-special-dialog').open);a.equal(st.get(key),before);a.deepEqual(visible(x),['title-cleared-start','title-special']);x.get('title-cleared-start').click();a.equal(x.beat(),'hello');a(!x.get('title-restart-dialog').open);a.equal(st.get(flag),'yes');
 }
 const html=str('web','index.html');a.match(html,/id="title-cleared-start"[^>]*>はじめから<\/button>/);a.match(html,/id="title-special"[^>]*>すぺしゃるめにゅー<\/button>/);a.match(html,/<p>開発中<\/p>/);a.match(html,/id="title-special-back"[^>]*>タイトルへ<\/button>/);
});
test('owner debug preview stays isolated: cleared artwork can preview but cannot unlock special menu or change stored progress; real title completion exposes the two new buttons',()=>{
 const st=data(old('room221-1',4)),x=title(st),before=st.get(key);x.debug.onJump(5,'next-stream332');x.mounts.at(-1).opts.done();a.equal(x.get('title').dataset.endingCleared,'yes');a(!st.has(flag));a.equal(st.get(key),before);a.deepEqual(visible(x),['continue','title-restart']);x.get('title-special').click();a(!x.get('title-special-dialog').open);
 const normal=data(old('next-stream332',5)),y=title(normal);y.resume();a.equal(y.beat(),'next-stream332');y.mounts.at(-1).opts.done();a.equal(normal.get(flag),'yes');a.deepEqual(visible(y),['title-cleared-start','title-special']);
 for(const f of ['novel.js','reunion332.js','opening-audio.js','ending344.css','index.html'])a(read('web',f).equals(read('dist',f)));
});
