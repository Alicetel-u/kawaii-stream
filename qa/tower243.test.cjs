const test=require('node:test'),a=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),p=require('path'),crypto=require('crypto');
const web=p.resolve(__dirname,'../web'),dist=p.resolve(__dirname,'../dist'),read=n=>fs.readFileSync(p.join(web,n),'utf8');
test('ordinary voiced goodbye -> original noise -> silent blackout -> ruined street -> canonical chapter 5 game, no inserted plot exposition',()=>{
 const w={},ctx={window:w};vm.runInNewContext(read('tower234-story.js'),ctx);vm.runInNewContext(read('tower243-ending.js'),ctx);
 const states={'room221-4':{},'tower227-play':{towerGame:true}},packs={4:{states},5:{states:{}}};
 w.applyTower234(packs);w.applyTower243(packs);
 let keys=[],k='tower227-win';while(k!=='advance'){keys.push(k);let s=states[k];a(s,k);k=s.next;}
 a.deepEqual(keys,['tower227-win','tower234-after-chat-1','tower234-after-chat-2','tower234-signoff','tower234-dropout','tower234-dark','tower243-collapse']);
 a.equal(states['tower227-win'].voice,'tower227-win');a(states['tower227-win'].line.includes('全部ぶっ壊しちゃった'));
 a.equal(states['tower234-signoff'].voice,'tower234-signoff');a.equal(states['tower234-signoff'].line,'みんなも、おつみるく！');
 for(let k of keys.slice(4)){a.equal(states[k].line,'');a.equal(states[k].music,'');a(states[k].tower234Auto>0);}
 a.equal(states['tower234-dropout'].tower234Fx,'glitch');a.equal(states['tower234-dark'].tower234Fx,'black');a.equal(states['tower243-collapse'].tower234Fx,'collapse');a.equal(states['tower243-collapse'].tower234Auto,3600);
 a.equal(packs[5].entry,'zombie231-preview');a(packs[5].states['zombie231-preview'].zombie231);
});
test('art is original PNG with an exact lossless WebP delivery; unchanged original radio and existing matching recorded voice; legacy save signature and debug entry preserved',()=>{
 const f='art/tower243-collapse.png',b=fs.readFileSync(p.join(web,f));a.equal(b.subarray(0,8).toString('hex'),'89504e470d0a1a0a');a.deepEqual([b.readUInt32BE(16),b.readUInt32BE(20)],[941,1672]);a(!fs.existsSync(p.join(dist,f)));const delivered='art/tower243-collapse.webp';a(fs.readFileSync(p.join(web,delivered)).equals(fs.readFileSync(p.join(dist,delivered))));
 for(let name of ['audio/cowshed104/radio.mp3','audio/tower227/win.mp3','audio/milk-mao67/col62-win-1-p1.mp3']){let x=fs.readFileSync(p.join(web,name));a(x.length>1000);a(x.equals(fs.readFileSync(p.join(dist,name))));}
 const n=read('novel.js');a(n.includes("preTower243].includes(item.story)"));a(n.includes('^tower(?:227|234|243)-'));a(n.includes("s.tower234Fx==='glitch')openingAudio?.play('cow104-radio')"));a(n.includes("art==='tower243-collapse'?'art/tower243-collapse.webp?v=292'"));a(read('debug-jump67.js').includes("'tower243-collapse','世界崩壊'"));
 for(let f of ['index.html','novel.js','debug-jump67.js','tower234-story.css','tower243-ending.js'])a(fs.readFileSync(p.join(web,f)).equals(fs.readFileSync(p.join(dist,f))));
 a(read('tower234-story.css').includes('tower257-city-out'));a(read('index.html').includes('tower243-ending.js?v=274'));
});
