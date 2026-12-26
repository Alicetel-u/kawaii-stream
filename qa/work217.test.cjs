const T=require('node:test'),A=require('node:assert/strict'),fs=require('node:fs'),p=require('node:path'),vm=require('node:vm');
const web=p.join(__dirname,'../web'),rd=f=>fs.readFileSync(p.join(web,f),'utf8');
T('Yui final tap enters actual fourth chapter and persists progress; working cuts never generate dialogue',()=>{
 const harness=fs.readFileSync(p.join(__dirname,'holiday188-anger.cjs'),'utf8').split("const race='holiday182-race'")[0];const {boot,data,old}=new Function('require','__dirname',harness+'return {boot,data,old};')(require,__dirname);
 const a=boot(data(old('holiday182-yui-5')));a.boot();a.resume();A.equal(a.beat(),'holiday182-yui-4');A.equal(a.music.at(-1)[1],'');a.advance(1000);A.equal(a.voices.at(-1),'yui216-radio');a.doneVoice();a.advance(450);A.equal(a.voices.at(-1),'race213-yui-4');A.ok(!a.voices.includes('race213-yui-5'));a.doneVoice();a.get('dialogue').click();a.advance(300);A.equal(a.beat(),'work217-1');A.equal(a.save().chapter,4);A.equal(a.save().base,22420);A.equal(a.music.at(-1)[1],'work');A.equal(a.get('dialogue').hidden,true);A.equal(a.get('live-ui').hidden,true);
});
T('Original four supplied images, linear order, one job transition per shift, motion/SE but no voices or controls, no invented ending',()=>{
 const w={},ctx={window:w};vm.runInNewContext(rd('work217.js'),ctx);const packs={3:{states:{'holiday182-yui-5':{line:'……明日も、みるくでいなきゃ'}}},4:{entry:'old',states:{old:{}}}};w.applyWork217(packs);
 A.equal(packs[4].entry,'work217-1');A.equal(packs[3].states['holiday182-yui-5'].next,'advance');A.ok(packs[4].states.old);
 for(let n=1;n<=4;n++){const s=packs[4].states['work217-'+n];A.equal(s.line,'');A.equal(s.music,'work');A.equal(s.voice,undefined);A.equal(s.cut,n%2?'work':false);A.equal(s.next,n<4?'work217-'+(n+1):undefined);A.ok(s.duration>=3000);const f=s.art+'.webp',b=fs.readFileSync(p.join(web,'art',f));A.ok(b.length>100000&&b.length<500000);A.deepEqual(b,fs.readFileSync(p.join(web,'../dist/art',f)))}
 for(const f of ['novel.js','index.html','debug-jump67.js','work217.css','work217.js'])A.equal(rd(f),fs.readFileSync(p.join(web,'../dist',f),'utf8'));
 const f=rd('work217.js');A.doesNotMatch(f,/audio\/hotel101|w71-fx-setdown|skid197|decision48/);for(let i=1;i<=4;i++){const name='audio/work218/shift-'+i+'.mp3';const b=fs.readFileSync(p.join(web,name));A.ok(b.length>15000&&b.length<60000);A.deepEqual(b,fs.readFileSync(p.join(web,'../dist',name)));}
});
