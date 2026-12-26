'use strict';
const test=require('node:test'),a=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),Z=require('../web/zombie231/engine.js');
const web=path.resolve(__dirname,'../web'),dist=path.resolve(__dirname,'../dist'),read=n=>fs.readFileSync(path.join(web,n),'utf8');
test('shared terminal attaches to the real current story frontier, stays idle, failure not confused with success',()=>{
 let w={},ctx={window:w};vm.runInNewContext(read('next-stream245.js'),ctx);
 const p={5:{states:{'zombie231-preview':{zombie231:true}}}};a(w.NextStream245.attach(p));const f=p[5].states['zombie231-preview'],s=p[5].states[f.next];
 a.equal(f.next,'next-stream245');a(s.nextStream245);a.equal(s.music,'');a.equal(s.next,undefined);a.equal(s.choices,undefined);a.equal(w.NextStream245.exit(f,'won'),f.next);a.equal(w.NextStream245.exit(f,'lost'),'title');
 const n=read('novel.js');a(n.includes('[preNextStream245,preAmmo246,preZombie258].includes(item.story)'));a(n.includes("if(scene?.nextStream245)return '次回配信待機'"));a(n.includes('window.NextStream245?.exit(s,phase)'));a(n.includes("by('next-stream245').hidden=false"));a(n.includes('rendered?.nextStream245'));a(n.indexOf('saveScene();')<n.indexOf("by('next-stream245').hidden=false"));
});
function makeHost(){
 const raf=[],win={addEventListener(){},removeEventListener(){},Zombie231:{create(fn){g=Z.create(fn,245);return g}},Zombie231Draw:{create(){return{resize(){},render(){}}},progress(){return 4},preload(){return Promise.resolve()},stream(){}}};let g,t=0,id=0,exits=[];
 function el(){let es={};return{dataset:{},children:[],getBoundingClientRect:()=>({width:390,height:844,left:0}),setAttribute(){},append(...c){this.children.push(...c)},addEventListener(n,f){es[n]=f},removeEventListener(){},dispatch(n,e){es[n]?.(e)},remove(){},setPointerCapture(){}}}
 const ctx={window:win,document:{createElement:el,hidden:false,querySelector:()=>null,addEventListener(){},removeEventListener(){}},ResizeObserver:class{observe(){}disconnect(){}},requestAnimationFrame:f=>{raf.push(f);return id++},cancelAnimationFrame(){},matchMedia:()=>({matches:false}),setTimeout:()=>0,Map,Set,Promise,Math};
 vm.runInNewContext(read('zombie231/host.js'),ctx);let game=el();win.makeZombie231Host({game,isMuted:()=>true,onExit:r=>exits.push(r)});return{g,root:game.children[0],exits,run(n){for(let i=0;i<n;i++){t+=1000/60;raf.shift()(t)}}};
}
test('host automatically advances exactly once after the final result hold; failure still requires an input',async()=>{
 const success=makeHost(),failure=makeHost();await new Promise(r=>setImmediate(r));
 success.g.state.phase='won';success.g.state.phaseT=0;success.run(150);a.deepEqual(success.exits,[]);success.run(80);a.deepEqual(success.exits,['won']);success.run(240);a.deepEqual(success.exits,['won']);
 failure.g.state.phase='lost';failure.g.state.phaseT=0;failure.run(260);a.deepEqual(failure.exits,[]);const tap={isPrimary:true,pointerId:1,button:0,clientX:180,clientY:700,preventDefault(){}};failure.root.dispatch('pointerdown',tap);failure.root.dispatch('pointerup',tap);a.deepEqual(failure.exits,['lost']);
});
test('original native portrait PNG with exact lossless WebP delivery and Japanese title included; one dedicated return button and identical deployed copies',()=>{
 const b=fs.readFileSync(path.join(web,'art/next-stream245.png'));a.equal(b.subarray(0,8).toString('hex'),'89504e470d0a1a0a');a.deepEqual([b.readUInt32BE(16),b.readUInt32BE(20)],[941,1672]);a(read('art/next-stream245-title.svg').includes('aria-label="次回配信をお待ちください"'));a(read('index.html').includes('alt="次回配信をお待ちください"'));a(read('next-stream245.css').includes('pointer-events:none'));
 for(const f of ['index.html','novel.js','debug-jump67.js','next-stream245.js','next-stream245.css','art/next-stream245-title.svg','art/next-stream245.webp','art/next-stream246-return.svg','tower227/host.js','zombie231/host.js','zombie231/draw.js'])a(fs.readFileSync(path.join(web,f)).equals(fs.readFileSync(path.join(dist,f))));
});
