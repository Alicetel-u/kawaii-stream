'use strict';
const test=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),cp=require('node:child_process');
const root=path.resolve(__dirname,'..'),read=(s,f)=>fs.readFileSync(path.join(root,s,f)),hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const prefix=read('qa','scene283.test.cjs').toString().split("const {boot,data,old}")[0];
const real=new Function('require','__dirname',prefix+'return fixture')(require,__dirname);
const fixture=real.replace('let stageAdvance,activeVoice=null;','let stageAdvance,activeVoice=null,flag=null;const flagEvents=[];')
 .replace('w.makeRace182Host=opts=>','w.makeRace215Flag=(host,n)=>{a.equal(n,3);flag={paused:false,dead:false,play(kind,swap,done){a.equal(kind,"in");flag.swap=swap;flag.done=done;flagEvents.push("play");},setPaused(v){flag.paused=!!v;},destroy(){flag.dead=true;flagEvents.push("destroy");}};return flag;};w.makeRace182Host=opts=>')
 .replace('return {probe:()=>w.__qa283,','return {flag:()=>flag,flagEvents,probe:()=>w.__qa283,');
const {boot,data,old}=new Function('require','__dirname',fixture+'return {boot,data,old}')(require,__dirname);
const R='uncle289-',save=key=>data({...old(key,5),base:67780});
const enter=(key,reduced=true)=>{const x=boot(save(key),reduced);x.boot();x.resume();a.equal(x.beat(),key);return x;};
const tapSpam=x=>{for(let i=0;i<6;i++)for(const fn of x.get('dialogue').events.click||[])fn({});};
test('rev292 the real race flag renderer is invoked once, swaps the challenge to winner art at the occlusion, respects foreground/decoded frame, and continues stream without narration or replay',()=>{
 const x=enter(R+'race-recap'),scene=x.get('scene'),art=x.get('scene-art');
 a.equal(x.get('dialogue').hidden,true);a.equal(x.get('words').textContent,'');a.equal(x.music.at(-1)[1],'stream');a.equal(art.getAttribute('src'),'art/uncle292/challenge.webp?v=292');
 art.setAttribute('data-loading','1');x.advance(900);a.equal(x.flag(),null);a.equal(x.beat(),R+'race-recap');
 art.removeAttribute('data-loading');x.advance(60);const f=x.flag();a(f);a.equal(x.flagEvents.filter(v=>v==='play').length,1);
 x.status.hidden=true;x.advance(2100);tapSpam(x);a(f.paused);a.equal(x.beat(),R+'race-recap');
 x.status.hidden=false;x.status.modal=true;x.advance(1500);a(f.paused);x.status.modal=false;x.advance(90);a(!f.paused);
 f.swap();a.equal(art.getAttribute('src'),'art/uncle292/win.webp?v=292');a.equal(x.beat(),R+'race-recap');
 art.setAttribute('data-loading','1');x.advance(2000);a.equal(x.beat(),R+'race-recap');a(f.paused);art.removeAttribute('data-loading');x.advance(90);a(!f.paused);
 f.done();x.advance(810);a.equal(x.beat(),R+'win');a(f.dead);a.equal(x.music.at(-1)[1],'stream');a.equal(x.active(),'race212-win-1');a.equal(x.mounts.length,0);
 a.equal(x.flagEvents.filter(v=>v==='play').length,1);a.equal(x.save().base,67780);a.deepEqual(x.save().applied,[]);
});
test('rev292 now uses five distinct new shots only across adjacent appropriate beats, keeps dialogue and actual public voice, and shows the new overhead shout with a voice lead without mandatory speech lock',()=>{
 const {packs,safePic}=enter(R+'reply').probe(),s=packs[5].states;
 const groups=[['live',['night']],['deflect',['reply','deflect']],['challenge',['challenge','bet','race-recap']],['win',['win','win-4']],['slip',['win-5','win-6']],['offline',['offline']]];
 for(const [name,keys] of groups)for(const key of keys)a.equal(s[R+key].art,(name==='live'?R:'uncle292-')+name,key);
 a.deepEqual(Array.from(s[R+'bet'].displayLines),['じゃあ、レースで勝負！','みるくが負けたら、','言ってあげる♡']);a.deepEqual(Array.from(s[R+'win'].displayLines),['ふふん、見た？','これがみるくの本気♡']);a.equal(s[R+'race-recap'].line,'');a.equal(s[R+'race-recap'].speaker,'');a(!s[R+'race-recap'].voice);a(s[R+'race-recap'].raceWipe292);
 a.equal(s[R+'offline'].line,'……結局、今日もチュキチュキって言っちまった。');a.equal(s[R+'offline'].voice,'uncle292-offline');a.equal(s[R+'offline'].dm263,'reaction');a(!s[R+'offline'].uncle280Inner);
 const oldVoice=read('web','audio/voice289/uncle289-offline.mp3');a(oldVoice.equals(read('dist','audio/voice289/uncle289-offline.mp3')));
 const x=enter(R+'offline',false);a.equal(x.get('scene-art').getAttribute('src'),'art/uncle292/offline.webp?v=292');a.equal(x.get('dialogue').hidden,false);a.equal(x.get('speaker').textContent,'おじさん');a.equal(x.get('scene').dataset.dm263,'reaction');a.equal(x.active(),null);
 x.advance(700);a.equal(x.active(),null);x.status.hidden=true;x.advance(1800);a.equal(x.active(),null);x.status.hidden=false;x.advance(400);a.equal(x.active(),'uncle292-offline');a.equal(x.get('dialogue').getAttribute('aria-disabled'),null);
 x.get('dialogue').click();a.equal(x.beat(),'uncle296-resolve');
 const art=JSON.parse(read('qa','uncle292-art.json')),names=['deflect','challenge','win','slip','offline'];a.deepEqual(Object.keys(art).sort(),names.sort());const hashes=new Set();
 for(const name of names){const m=art[name],raw=read('',m.source),b=read('',m.asset);a.equal(hash(raw),m.rawSha256);a.equal(hash(b),m.sha256);a(b.equals(read('',m.asset.replace(/^web\//,'dist/'))));a.equal(raw.readUInt32BE(16),941);a.equal(raw.readUInt32BE(20),1672);a.equal(m.width,780);a.equal(m.height,1386);a.equal(safePic('uncle292-'+name),m.asset.slice(4)+'?v='+(name==='deflect'?'295':'292'));a(!hashes.has(m.rawSha256));hashes.add(m.rawSha256);}
 const voice=JSON.parse(read('qa','voice292-manifest.json'));a.equal(require('../tools/voice-recording-gate.cjs').check(voice),1);a.equal(voice.takes[0].line,s[R+'offline'].line);a.equal(voice.takes[0].role,'uncle');a.equal(voice.takes[0].renderedRate,1.1);a.notEqual(voice.takes[0].sha256,hash(oldVoice));
});
test('rev292 two native PNG masters remain exact; WebP delivery is lossless, every native RGB pixel matches, archived originals never included in deployment',()=>{
 const m=JSON.parse(read('qa','encoding292.json')),e=require('../spec/deploy-exclusions.json').exclusions;const expected=['tower243-collapse','next-stream245'];a.deepEqual(Object.keys(m).sort(),expected.sort());const {safePic}=enter(R+'offline').probe();
 const decoded=f=>cp.execFileSync('ffmpeg',['-v','error','-i',f,'-f','rawvideo','-pix_fmt','rgb24','-'],{maxBuffer:8*1024*1024});
 for(const k of expected){
  const q=m[k],old=read('web',q.previousPath),raw=read('',q.source),delivery=read('web',q.asset),ex=e.find(o=>o.path===q.previousPath);
  a(old.equals(raw));a.equal(hash(old),q.oldSha256);a.equal(hash(delivery),q.sha256);a.equal(old.length,q.oldBytes);a.equal(delivery.length,q.newBytes);a(delivery.equals(read('dist',q.asset)));a.equal(ex.sha256,q.oldSha256);a(!fs.existsSync(path.join(root,'dist',q.previousPath)));
  const prev=decoded(path.join(root,'web',q.previousPath)),current=decoded(path.join(root,'dist',q.asset));a(prev.equals(current));a.equal(prev.length,941*1672*3);a.equal(hash(current),q.pixelSha256);a.equal(safePic(k),q.asset+'?v=292');
  a(old.readUInt32BE(16)===941&&old.readUInt32BE(20)===1672);
 }
});
