const T=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),p=require('node:path'),vm=require('node:vm');
const path=f=>p.join(__dirname,'../web',f);
T('All four offline lines use real media, retain the pause and save/restore, and wait for player advance at the final voiced line',()=>{
 const fixture=fs.readFileSync(p.join(__dirname,'holiday188-anger.cjs'),'utf8').split("const race='holiday182-race'")[0].replace('w.makeBattleVoice=()=>null;', 'w.Home219={mount:opts=>{mounts.push(opts);return {destroy(){}}}};w.makeBattleVoice=()=>null;');
 const {boot,data,old}=new Function('require','__dirname',fixture+'return {boot,data,old}')(require,__dirname);
 const storage=data(old('work219-seat',4)),x=boot(storage);x.boot();x.resume();a.equal(x.beat(),'work219-seat');a.equal(x.mounts.at(-1).state.duration,1000);a.equal(x.get('dialogue').hidden,true);x.mounts.at(-1).done();
 const lines=['マジで今日はハードだった','こんな日だけど配信しなきゃ','さぁ始めようか','ワタシのみるくを'];
 for(let i=1;i<=4;i++){
 const k='room221-'+i,art=i<3?'work219-seat':'work221-screen';
 a.equal(x.beat(),k);a.equal(x.get('words').textContent,lines[i-1]);a.equal(x.get('scene-art').getAttribute('src'),'art/'+art+'.webp');a.equal(x.voices.at(-1),k);a.equal(x.get('dialogue').hidden,false);a.equal(x.music.at(-1)[1],'');a.equal(x.save().key,k);
 const file='audio/room221/line-'+i+'.mp3',buffer=fs.readFileSync(path(file));a.ok(buffer.length>15000);a.deepEqual(buffer,fs.readFileSync(path('../dist/'+file)));
 a.equal(x.get('scene').dataset.voiceLock,'yes');if(!x.get('dialogue').disabled)x.get('dialogue').click();x.advance(180);a.equal(x.beat(),k);x.doneVoice();if(i<4)x.get('dialogue').click();else a.equal(x.get('dialogue').disabled,false);x.advance(180);}
 a.equal(x.beat(),'room221-4');const y=boot(storage);y.boot();y.resume();a.equal(y.beat(),'room221-4');a.equal(y.voices.at(-1),'room221-4');
});
T('1 second starts from an actual visible decoded chair image and pauses in settings/background',()=>{
 let cb=null,done=0,ready=false,open=false,hidden=false;const w={requestAnimationFrame:f=>(cb=f,1),cancelAnimationFrame(){},matchMedia:()=>({matches:true})};
 vm.runInNewContext(fs.readFileSync(path('offline-cinematic.js'),'utf8'),{window:w});
 const art={complete:true,naturalWidth:900,hasAttribute:()=>!ready,style:{}},scene={ownerDocument:{get hidden(){return hidden},defaultView:w,querySelector:()=>open},querySelector:()=>art};
 w.OfflineCinematic.mount({scene,state:{duration:1000},done:()=>done++});let time=0;const tick=(n)=>{for(let i=0;i<n;i++){time+=50;cb(time);}};
 tick(30);ready=true;tick(9);open=true;tick(32);open=false;tick(7);hidden=true;tick(20);hidden=false;tick(6);a.equal(done,0);tick(1);a.equal(done,1);
});
