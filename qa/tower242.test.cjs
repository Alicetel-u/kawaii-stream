const test=require('node:test'),a=require('node:assert/strict'),T=require('../web/tower227/engine.js'),fs=require('fs'),path=require('path');
const step=(g,n)=>{for(let i=0;i<n;i++)g.advance(1/120)};
test('ammo is consumed on release once, cancel free; zero ammo forbids shooting and only loses after physics grace',()=>{
 let g=T.make(844);let n=g.s.ammo;
 g.press(2,130);step(g,106);a.equal(g.s.ammo,n);g.cancel();a.equal(g.s.ammo,n);
 for(let i=0;i<n;i++){g.press(2,110);g.release();step(g,35);}
 a.equal(g.s.ammo,0);a.equal(g.s.shots,n);a.equal(g.s.phase,'play');g.press(2,110);g.release();step(g,410);a.equal(g.s.shots,n);a.equal(g.s.phase,'lost');a.equal(g.s.loseReason,'ammo');
});
test('all ten structures, later 23 overhead rigid bodies, no hidden targeting, actual falling sequence and strategic clear at two phone sizes',()=>{
 for(const H of [667,844]){
  let ev=[],g=T.make(H,(k,v)=>{if(['clear','overheadDrop','collapseWarning','break','lose','heartCrash'].includes(k))ev.push({k,...v,section:g.s.section,ammo:g.s.ammo})}),hold=null,next=.1,vis=new Set(),hiddenChecked=false;
  for(let i=0;i<20000&&!['won','lost'].includes(g.s.phase);i++){
   if(hold&&g.s.t>=hold){g.release();hold=null;}
   if(g.s.phase==='play'&&!g.s.finishing&&g.s.t>=next&&!hold){
    vis.add(g.s.stage+':'+g.s.section);
    if(g.s.stage>=3&&!hiddenChecked){let h=g.world.overhead.find(x=>x.hidden);if(h){a(h.b.isStatic);a.equal(g.pick(h.b.position.x,h.b.position.y),null);hiddenChecked=true;}}
    let q=g.world.items.filter(x=>!x.dead&&!x.hidden&&x.b.position.y>100).sort((a,b)=>b.b.position.y-a.b.position.y||a.hp-b.hp)[0];
    if(q){g.press(q.b.position.x,q.b.position.y);if(g.s.shots%3===0){hold=g.s.t+.86;next=g.s.t+1.15;}else{g.release();next=g.s.t+.68;}}}
   g.advance(1/120);
  }
  a.equal(g.s.phase,'won');a.equal(vis.size,10);a(hiddenChecked);a.equal(ev.filter(x=>x.k==='overheadDrop').length,23);a.equal(ev.filter(x=>x.k==='collapseWarning').length,4);a.equal(ev.filter(x=>x.k==='clear').length,10);a(ev.filter(x=>x.k==='clear').every(e=>e.remaining===0&&e.ammo>=0));a(ev.some(x=>x.k==='break'&&x.stage>=3&&x.cause==='fall'));a(g.s.t>45&&g.s.t<130);a.equal(ev.filter(x=>x.k==='heartCrash').length,10);a.equal(g.s.heartCrashes,10);console.log(H,'won in',g.s.t.toFixed(2),'shots',g.s.shots);
 }
});
test('wasting all shots on empty space still loses; accurate taps do not require a difficult puzzle',()=>{
 for(const H of [667,844]){
  let g=T.make(H),next=.1;
  for(let i=0;i<20000&&!['won','lost'].includes(g.s.phase);i++){if(g.s.phase==='play'&&!g.s.finishing&&g.s.t>=next&&g.s.ammo>0){g.press(2,110);g.release();next=g.s.t+.27;}g.advance(1/120);}
  a.equal(g.s.phase,'lost');a.equal(g.s.loseReason,'ammo');
 }
});
test('four unique new cut-ins, two new stage art assets, and one new full victory PNG are mirrored and used by renderer',()=>{
 let base=path.resolve(__dirname,'..'),files=['tower227/art242/arena3.png','tower227/art242/arena4.png',...Array.from({length:4},(_,i)=>'tower227/art242/clear'+i+'.png'),'art/tower242-win.png'],hashes=new Set();
 for(let n of files){let x=fs.readFileSync(base+'/web/'+n);a.equal(x.subarray(0,8).toString('hex'),'89504e470d0a1a0a');a(x.length>200000);if(n==='art/tower242-win.png'){const record=require('./encoding315.json')['tower242-win'];a(!fs.existsSync(base+'/dist/'+n));a.equal(require('crypto').createHash('sha256').update(x).digest('hex'),record.sha256);const b=fs.readFileSync(base+'/web/'+record.activePath);a(b.equals(fs.readFileSync(base+'/dist/'+record.activePath)));a.equal(require('crypto').createHash('sha256').update(b).digest('hex'),record.activeSha256);}else a(x.equals(fs.readFileSync(base+'/dist/'+n)));hashes.add(require('crypto').createHash('sha256').update(x).digest('hex'));}
 a.equal(hashes.size,7);let draw=fs.readFileSync(base+'/web/tower227/draw.js','utf8');a(draw.includes("pose='clear'+s.stage"));a(draw.includes("'final242'"));a(draw.includes('s.ammo'));a(draw.includes("aimSticker246(s,floor,H)"));
});
