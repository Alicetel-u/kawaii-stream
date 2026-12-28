'use strict';
const test=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),p=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm'),{execFileSync}=require('node:child_process');
const root=p.resolve(__dirname,'..'),read=(...n)=>fs.readFileSync(p.join(root,...n)),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const prefix=read('qa','scene283.test.cjs').toString().split('const {boot,data,old}')[0];
const fi=new Function('require','__dirname',prefix+'return fixture')(require,__dirname)
.replace("this.classList={add(){},remove(){}};","this.classList={add(){},remove(){},contains(){return false;}};")
.replace("this.style={setProperty(){}};","this.style={setProperty(){},removeProperty(){}};");
const {boot,data,old}=new Function('require','__dirname',fi+'return {boot,data,old}')(require,__dirname);
const K='stage344-rino-spill',next='intro-spill';
test('all 3 reply routes and timeout converge on one Rino stream and return to the original Milk line',()=>{
 const w={};vm.runInNewContext(read('web','milk-prologue.js').toString(),{window:w});const packs={1:{states:{}}};w.applyMilkPrologue(packs);const s=packs[1].states;
 for(const k of ['intro-reclip-a','intro-reclip-b','intro-reclip-c','intro-timeout'])a.equal(s[k].next,K);
 a.equal(s[K].art,'rino344-spill');a.equal(s[K].tower234Auto,3700);a.equal(s[K].stage281,'hold');a.equal(s[K].music,'battle');a.equal(s[K].speaker,'');a.equal(s[K].line,'');a.equal(s[K].next,next);
 a.equal(s[next].line,'待って。あの子は関係ないでしょ！');a.equal(s[next].next,'intro-cancel');
});
test('actual dispatcher: temporary Rino cutaway is foreground-clocked and preserves the next Milk voice',()=>{
 const x=boot(data(old(K,1)));x.boot();x.resume();a.equal(x.beat(),K);a.equal(x.get('scene-art').getAttribute('src'),'art/rino344-spill.webp');a.equal(x.get('scene').dataset.stage281,'hold');a.equal(x.music.at(-1)[1],'battle');a(x.get('dialogue').hidden||x.get('dialogue').disabled);a(!x.active());
 x.status.hidden=true;x.advance(5000);a.equal(x.beat(),K);x.status.hidden=false;x.advance(3800);a.equal(x.beat(),next);a.equal(x.active(),'intro-spill');a.equal(x.get('scene').dataset.stage281,undefined);
});
test('premium cutaway CG original and WebP mirror, four visible animated comments, reduced motion, no other scene affected',()=>{
 const m=require('./rino344-art.json'),b=read(m.asset),source=read(m.source),css=read('web','rino344.css').toString(),html=read('web','index.html').toString();
 a.equal(sha(b),m.sha256);a.equal(sha(source),m.sourceSha256);a(b.equals(read(m.asset.replace('web/','dist/'))));a.equal(source.toString('hex',0,8),'89504e470d0a1a0a');a.deepEqual([b.readUInt16LE(26)&16383,b.readUInt16LE(28)&16383],m.deliveryDimensions);
 a(html.includes('rino344.css?v=344'));for(const txt of ['リノの配信','切り抜きから来た','リノも同類？','みるくとのコラボやめたら？','リノは関係ないでしょ！'])a(html.includes(txt),txt);
 a(css.includes('#rino344-spill{display:none}'));a(css.includes('#scene[data-beat="stage344-rino-spill"]'));a(css.includes('animation-delay:2.12s'));a(css.includes('prefers-reduced-motion'));a(css.includes('animation-play-state:paused'));a(css.includes('#opening-story-flash,#opening-story-inset'));
 for(const f of ['milk-prologue.js','rino344.css','novel.js','index.html'])a(read('web',f).equals(read('dist',f)));
});
test('storage-only conversion: untouched original PNG and pixel-for-pixel identical lossless WebP delivery',()=>{
 const prev='art/dm263/phone.png',active='art/dm263/phone-lossless344.webp',e=require('../spec/deploy-exclusions.json').exclusions.find(x=>x.path===prev);
 a(e);a.equal(e.activePath,active);a.equal(e.sha256,sha(read('web',prev)));a(!fs.existsSync(p.join(root,'dist',prev)));a(read('web',active).equals(read('dist',active)));
 const args=['-c','from PIL import Image; import sys; a,b=(Image.open(x).convert("RGB") for x in sys.argv[1:]); assert a.size == b.size and a.tobytes() == b.tobytes()',p.join(root,'web',prev),p.join(root,'web',active)];execFileSync('python',args);
});
