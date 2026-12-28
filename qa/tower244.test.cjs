const test=require('node:test'),a=require('node:assert/strict'),fs=require('fs'),p=require('path');
const web=p.resolve(__dirname,'../web'),dist=p.resolve(__dirname,'../dist'),read=n=>fs.readFileSync(p.join(web,n),'utf8');
const fixture=fs.readFileSync(p.join(__dirname,'holiday188-anger.cjs'),'utf8').split("const race='holiday182-race'")[0]
 .replace('w.makeBattleVoice=()=>null;','w.makeZombie231Host=o=>{const m={zombie:true,opts:o,destroy(){m.closed=true;}};mounts.push(m);return m};w.makeBattleVoice=()=>null;');
const start=(muted=false)=>{const fx=muted?fixture.replace('muted:false','muted:true'):fixture;
 const {boot,data,old}=new Function('require','__dirname',fx+'return {boot,data,old}')(require,__dirname);
 const x=boot(data(old('tower243-collapse',4)));x.boot();x.resume();a.equal(x.beat(),'tower243-collapse');return x;};
test('ruined street -> fade -> a full second of silent black -> centered title on actual sound -> Chapter 5',()=>{
 const x=start(),scene=x.get('scene'),cue='world-collapse-impact285';
 a.equal(scene.dataset.worldCollapsePhase,'city');a(!scene.dataset.worldCollapseImpact);a.equal(x.music.at(-1)[1],'');
 x.advance(1900);a.equal(scene.dataset.worldCollapsePhase,'city');a(!x.voices.includes(cue));
 x.advance(450);a.equal(scene.dataset.worldCollapsePhase,'blackout');a(!scene.dataset.worldCollapseImpact);
 x.advance(330);a.equal(scene.dataset.worldCollapsePhase,'silence');a(!x.voices.includes(cue));
 x.advance(960);a.equal(scene.dataset.worldCollapsePhase,'silence');a(!x.voices.includes(cue));
 x.advance(140);a.equal(x.voices.filter(v=>v===cue).length,1);a.equal(scene.dataset.worldCollapsePhase,'silence');
 x.doneVoice();a.equal(scene.dataset.worldCollapsePhase,'title');a.equal(scene.dataset.worldCollapseImpact,'yes');
 x.advance(3220);a.equal(x.beat(),'tower243-collapse');x.advance(200);a.equal(x.beat(),'zintro258-escape');a.equal(x.save().chapter,5);a.equal(scene.dataset.worldCollapsePhase,undefined);
});
test('muted or audio request stalls: black title still reveals once and advances safely',()=>{
 for(const mute of [true,false]){const x=start(mute),scene=x.get('scene');
 x.advance(4500);a.equal(scene.dataset.worldCollapsePhase,'title');a.equal(scene.dataset.worldCollapseImpact,'yes');a.equal(x.voices.filter(v=>v==='world-collapse-impact285').length,mute?0:1);
 x.advance(3450);a.equal(x.beat(),'zintro258-escape');a.equal(scene.dataset.worldCollapseImpact,undefined);}
});
test('real four-glyph engraved title, black base and reduced motion; original art, sound and source mirrors are preserved',()=>{
 const html=read('index.html'),css=read('tower234-story.css'),n=read('novel.js'),svg=read('art/tower244-world-collapse.svg'),fresh=read('art/world-collapse285.svg');
 a(html.includes('id="tower244-world-title"'));a(html.includes('src="art/world-collapse285.svg"'));a(svg.includes('aria-label="世界崩壊"'));a.equal((svg.match(/<path /g)||[]).length,4);
 a(fresh.includes('<title id="t">世界崩壊</title>'));a.equal((fresh.match(/<path transform="translate/g)||[]).length,4);a(fresh.includes('id="rift"'));a(fresh.includes('id="grain"'));a(!fresh.includes('<text'));a(!fresh.includes('<image'));
 a(css.includes('align-items:center;justify-content:center;background:#000'));a(css.includes('[data-world-collapse-phase="title"][data-world-collapse-impact="yes"]'));
 a(css.includes('prefers-reduced-motion:reduce'));a(css.includes('#tower244-world-title span,#tower244-world-title::before{animation:none}'));a(css.includes('collapse285-afterglow'));
 a(n.includes("elapsed>=2100"));a(n.includes("elapsed-quietAt>=1050"));a(n.includes("openingAudio.play('world-collapse-impact285',reveal,reveal)"));
 a(read('opening-audio.js').includes("if(key==='game-over-impact')return 'audio/outcome78/game-over.mp3'"));a(read('opening-audio.js').includes("if(key==='world-collapse-impact257')return 'audio/collapse257/impact.mp3'"));
 for(const f of ['index.html','novel.js','opening-audio.js','tower234-story.css','art/tower244-world-collapse.svg','art/world-collapse285.svg','audio/outcome78/game-over.mp3','audio/collapse257/impact.mp3','audio/collapse285/impact.mp3'])a(fs.readFileSync(p.join(web,f)).equals(fs.readFileSync(p.join(dist,f))));
});
test('loading, hidden and open settings suspend collapse; stale media callback cannot flash a title',()=>{
 const src=fixture.replace('return {get,advance,voices,music,mounts,','return {doc:context.document,get,advance,voices,music,mounts,')
 .replace('play(k,end){voices.push(k);doneVoice=end;}','play(k,end,start){voices.push(k);doneVoice=end;w.onSETake=start;}')
 .replace('return {doc:context.document','return {late:()=>w.onSETake,doc:context.document');
 const {boot,data,old}=new Function('require','__dirname',src+'return {boot,data,old}')(require,__dirname);
 const x=boot(data(old('tower243-collapse',4)));x.boot();x.resume();const scene=x.get('scene'),art=x.get('scene-art'),cue='world-collapse-impact285';
 x.advance(100);art.setAttribute('data-loading','yes');x.advance(6200);a.equal(scene.dataset.worldCollapsePhase,'city');
 art.removeAttribute('data-loading');x.advance(2700);a.equal(scene.dataset.worldCollapsePhase,'silence');
 x.doc.hidden=true;x.advance(10000);a.equal(scene.dataset.worldCollapsePhase,'silence');a(!x.voices.includes(cue));x.doc.hidden=false;
 x.advance(1200);a.equal(x.voices.filter(v=>v===cue).length,1);const stale=x.late();
 x.doc.querySelector=sel=>sel==='dialog[open]'?{}:null;x.advance(1200);stale();a.equal(scene.dataset.worldCollapsePhase,'silence');
 x.doc.querySelector=()=>null;x.advance(90);a.equal(x.voices.filter(v=>v===cue).length,2);stale();a.equal(scene.dataset.worldCollapsePhase,'silence');
 x.late()();a.equal(scene.dataset.worldCollapsePhase,'title');x.doc.hidden=true;x.advance(5000);a.equal(x.beat(),'tower243-collapse');x.doc.hidden=false;
 x.advance(3100);a.equal(x.beat(),'tower243-collapse');x.advance(400);a.equal(x.beat(),'zintro258-escape');
});
test('Chapter 5 flight / silence / protection: exact script, accessible frame, tap, save, real battle mount',()=>{
 const x=start();x.advance(7900);a.equal(x.beat(),'zintro258-escape');
 const beats=[
  ['escape','escape','ゆい','ねえっ……！ 何が起きてるの！？'],
  ['hold-on','escape','おじさん','今は走れ！ 絶対に手を離すな！'],
  ['surrounded','surrounded','ゆい','……うそ……'],
  ['afraid','resolve','ゆい','……怖いよ……'],
  ['steady','resolve','おじさん','大丈夫だ'],
  ['promise','resolve','おじさん','今度こそ、守り抜く']
 ];
 for(const [key,panel,speaker,line] of beats){
  a.equal(x.beat(),'zintro258-'+key);a.equal(x.save().key,x.beat());a.equal(x.get('scene-art').getAttribute('src'),'art/uncle273/'+panel+'.webp?v=273');
  a.equal(x.get('speaker').textContent,speaker);a.equal(x.get('words').textContent,line);a.equal(x.get('live-ui').hidden,true);
  a.equal(x.get('dialogue').hidden,false);a.equal(x.get('advance').hidden,false);
  x.advance(440);
  if(key==='escape'){
   a.equal(x.voices.at(-1),'zintro258-tread');x.doneVoice();a.equal(x.voices.at(-1),'zintro258-tread');x.doneVoice();
  }
  {
   a.equal(x.voices.at(-1),'zintro258-'+key);
   a.equal(x.get('scene').dataset.voiceLock,'');a.equal(x.get('dialogue').getAttribute('aria-disabled'),null);
  }
  x.get('dialogue').click();x.advance(100);
 }
 a.equal(x.beat(),'zintro258-breath');a.equal(x.get('dialogue').hidden,true);
 x.advance(200);a(!x.voices.includes('zintro258-impact'));x.advance(180);a(!x.voices.includes('zintro258-impact'));
 x.advance(900);a.equal(x.beat(),'stage324-ambush');a(x.voices.includes('ambush341'));a(!x.mounts.some(m=>m.zombie));
 a.equal(x.get('scene').dataset.zintro258,undefined);
});
test('Mid-scene save resumes directly; the previous battle checkpoint resumes the cinematic',()=>{
 const {boot,data,old}=new Function('require','__dirname',fixture+'return {boot,data,old}')(require,__dirname);
 for(const key of ['zintro258-surrounded','zintro258-promise','zombie231-preview']){
  const x=boot(data(old(key,5)));x.boot();x.resume();a.equal(x.beat(),key==='zombie231-preview'?'stage324-ambush':key);
 }
});
test('Rev257-format saves with real pre-intro story signature migrate without resetting their current line',()=>{
 const make=src=>new Function('require','__dirname',src+'return {boot,data,old}')(require,__dirname);
 const prior=make(fixture.replace('w.makeBattleVoice=()=>null;','delete w.applyZombieIntro258;w.makeBattleVoice=()=>null;'));
 const now=make(fixture);
 for(const [key,ch] of [['tower243-collapse',4],['zombie231-preview',5]]){
  const legacy=prior.boot(prior.data(prior.old(key,ch)));legacy.boot();legacy.resume();
  const raw=legacy.save();a.notEqual(raw.story,'17rusmu');a.equal(raw.key,key);
  const x=now.boot(now.data(raw));x.boot();x.resume();a.equal(x.beat(),key==='zombie231-preview'?'stage324-ambush':key);a.notEqual(x.save().story,raw.story);a.equal(x.save().base,22420);
 }
});
