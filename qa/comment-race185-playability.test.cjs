'use strict';
// Historical filename; tests the real one-pointer adapter and the physics it drives.
// Isolated fixtures never ship a debug hook into the game.
const test=require('node:test'), A=require('node:assert/strict'), path=require('node:path'),fs=require('node:fs'),vm=require('node:vm');
const E=require(process.env.RACE_ENGINE?path.resolve(process.env.RACE_ENGINE):'../web/comment-race-engine.js');
const view=process.env.RACE_RENDER?path.resolve(process.env.RACE_RENDER):path.resolve(__dirname,'../web/comment-race.js');
const js=fs.readFileSync(view,'utf8'), nop=()=>{}, tick=(g,input,fps=120)=>g.step(1/fps,input),forP=(es,k)=>es.find(e=>e.rider==='player'&&e.type===k);
function near(a,b,eps=.00001){A.ok(Math.abs(a-b)<=eps,a+' ≠ '+b);}
async function mount(seed=182,fps=60,device='touch',w=390,h=667){
 let now=0,f=0,next,game,done;let pointerY=400,held=false,firstMove=null,countdownHits=new Set();const commands=[],cues=[],drives=[],finishes=[],events=[],attrs=new Map(),guideRects=new Map(),gameArt=new Set(),paintedText=new Set(),drawCounts=new Map();const c=new Proxy({drawImage(im,...rect){if(im?._src){if(/race-(tap188|push187)/.test(im._src))guideRects.set(im._src.split("/").pop(),rect);gameArt.add(im._src);drawCounts.set(im._src,(drawCounts.get(im._src)||0)+1)}},fillText(t){paintedText.add(t)},createLinearGradient:()=>({addColorStop:nop}),measureText:s=>({width:[...s].length*13})},{get:(t,k)=>k in t?t[k]:nop});
 class El{constructor(parent=null,key=''){this._h={};this.dataset={};this.style={setProperty:nop};this.cache=new Map();this.children=[];this.parentNode=parent;this.classList={add:nop,remove:nop,toggle:nop,contains:()=>false};if(key)this.dataset.raceKey=key;this.attrs={};}
 addEventListener(n,fn){(this._h[n]??=[]).push(fn)} fire(n,detail={}){const ev={target:this,button:0,preventDefault:nop,stopPropagation:nop,...detail};for(const fn of this._h[n]||[])fn(ev)}
 querySelector(sel){if(!this.cache.has(sel))this.cache.set(sel,new El(this));return this.cache.get(sel)}
 querySelectorAll(sel){if(sel.includes('[data-race-key]'))return [...attrs.values()];return []}
 closest(sel){return this.dataset.raceKey&&sel.includes('[data-race-key]')?this:null}
 getAttribute(n){return n==='data-race-key'?this.dataset.raceKey:this.attrs[n]}setAttribute(n,v){this.attrs[n]=v}
 appendChild(el){el.parentNode=this;this.children.push(el)}remove(){}focus(){}getBoundingClientRect(){return {width:w,height:h,x:0,y:0,left:0,top:0,right:w,bottom:h}}
 contains(el){for(let o=el;o;o=o.parentNode)if(o===this)return true;return false}getContext(){return c}setPointerCapture(){}releasePointerCapture(){}hasPointerCapture(){return true}}
 const win=new El(),doc=new El(),host=new El();doc.body=new El();doc.documentElement=new El();doc.createElement=()=>new El();doc.elementFromPoint=()=>null;
 win.matchMedia=q=>({matches:device==='touch'&&q.includes('coarse'),addEventListener:nop,removeEventListener:nop});win.requestAnimationFrame=fn=>{next=fn;return 1};win.cancelAnimationFrame=nop;
 win.CommentRaceEngine={create:o=>{game=E.create(o);return {state:game.state,step(dt,input){commands.push({...input});const ev=game.step(dt,input);events.push(...ev);return ev}}}};
 class Img{constructor(){this.naturalWidth=240;this.naturalHeight=120}set src(v){this._src=v;if(/race-(tap188|push187)/.test(v)){this.naturalWidth=960;this.naturalHeight=v.includes('tap188')?421:193}queueMicrotask(()=>this.onload?.())}get src(){return this._src}}

 vm.runInNewContext(js,{window:win,document:doc,Image:Img,AbortController,performance:{now:()=>now}},{filename:'comment-race.js'});
 const adapter=win.CommentRace.mount({seed,host,onCue:(kind,details)=>cues.push([kind,details,now]),onDrive:o=>drives.push({...o}),onFinish:o=>{done=o;finishes.push(o)}}),root=host.children[0];
 const identify=b=>{if(b.dataset.raceKey)attrs.set(b.dataset.raceKey,b);for(const item of b.children)identify(item)};identify(root);
 A.equal(attrs.size,0,'obsolete pad/pedal DOM remained');await new Promise(r=>setImmediate(r));const can=root.querySelector('canvas');
 function frame(){now=++f*1000/fps;guideRects.clear();gameArt.clear();paintedText.clear();drawCounts.clear();next(now);if(firstMove===null&&game.state.player.x>0)firstMove=now;
 const s=adapter.snapshot();if(s.mode==='countdown')countdownHits.add(s.countdown);}
 const start=()=>{for(let i=0;i<fps*7&&adapter.snapshot().mode!=='race';i++)frame();A.equal(adapter.snapshot().mode,'race');}
 function raw(n,x,y,id=1){let stop=false;const evt={target:can,pointerType:device,button:0,buttons:n==='pointerup'||n==='pointercancel'?0:1,pointerId:id,clientX:x,clientY:y,isPrimary:id===1,
 timeStamp:now,preventDefault:nop,stopPropagation:()=>{stop=true}};for(let el=can;el&&!stop;el=el.parentNode)for(const fn of el._h[n]||[])fn(evt);}
 function down(y=h*.58){if(held)return;pointerY=y;held=true;raw('pointerdown',w*.47,y);}
 function move(dy){A.ok(held);pointerY+=dy;raw('pointermove',w*.47,pointerY);}
 function up(cancel=false){if(!held)return;held=false;raw(cancel?'pointercancel':'pointerup',w*.47,pointerY);}
 const swipe=d=>{up();down();move(55*Math.sign(d));up();},tap=()=>{up();down();up();};
 return {adapter,root,host,game,cues,drives,finishes,commands,events,guideRects,gameArt,paintedText,drawCounts,frame,raw,down,move,up,swipe,tap,start,get held(){return held},get firstMove(){return firstMove},get now(){return now},get ticks(){return f},result:()=>done,cmd:()=>commands.at(-1)};
}
const appStep=(h,pred,frames=600)=>{for(let i=0;i<frames&&!pred();i++)h.frame();A.ok(pred(),'natural condition reached within '+frames+' frames')};
const state=h=>h.game.state.player,playerEvents=(h,k)=>h.events.filter(e=>e.type===k&&e.rider==='player');
function roll(h,n){while(n-->0)h.frame()}
const start=async(device='touch',w=390,h=667,fps=60,seed=182)=>{const z=await mount(seed,fps,device,w,h);z.start();return z};
const launch=h=>appStep(h,()=>playerEvents(h,'launch').length>0,700);
const danger=h=>appStep(h,()=>state(h).danger,500);
const landed=h=>appStep(h,()=>playerEvents(h,'land').length>0,600);
const board=(id,x,lane=1,w=9.4)=>({id,type:'block',label:'酔ってた？',x,w,lane,h:4.7,super:false});
const forScreens=[[390,667],[390,844]];
function isGameover(s){return s.status==='gameover'&&s.reason==='anger'}
test('GO+first world motion synchronised at 30/60/120 Hz on mouse and touch',async()=>{
 for(const device of ['mouse','touch'])for(const fps of [30,60,120]){const h=await start(device,390,667,fps);roll(h,2);const cue=h.cues.find(e=>e[0]==='go');A.ok(cue);A.ok(h.firstMove-cue[2]>=-.001&&h.firstMove-cue[2]<=1000/fps+.01);A.ok(state(h).speed>=45);h.adapter.destroy()}
});
test('opening begins in the middle and reaches a real ramp with no tap, fall or health loss',async()=>{
 for(const [w,hg] of forScreens){const h=await start('touch',w,hg);launch(h);A.equal(state(h).lane,1);A.equal(playerEvents(h,'crash').length,0);A.equal(h.game.state.anger,0);A.equal(h.cues.filter(e=>e[0]==='launch').length,1);h.adapter.destroy()}
});
test('ground tap neither slows nor elevates the bike; no pedestal/pedal/button for a tap',async()=>{
 const h=await start();h.frame();const p=state(h),v=p.speed;h.tap();roll(h,8);near(p.speed,v,.01);A.equal(p.height,0);A.equal(p.wheelie,0);A.equal(h.cues.filter(e=>e[0]==='wheelie').length,0);h.adapter.destroy()
});
test('one swipe changes just one lane: touch and mouse can reverse with the next stroke',async()=>{
 for(const device of ['touch','mouse']){const h=await start(device);h.down();h.move(-55);h.frame();A.equal(state(h).lane,0);A.ok(state(h).lanePos<1);h.move(120);roll(h,12);A.equal(state(h).lane,0);h.up();h.swipe(1);h.frame();A.equal(state(h).lane,1);h.adapter.destroy()}
});
test('air swipe moves on the input frame and its release does not spend the one allowed break',async()=>{
 for(const device of ['touch','mouse']){const h=await start(device);launch(h);const p=state(h);const from=p.lanePos;h.swipe(1);h.frame();A.ok(!p.grounded&&p.lanePos>from);A.equal(playerEvents(h,'break').length,0);h.tap();h.frame();A.equal(playerEvents(h,'break').length,1);h.adapter.destroy()}
});
test('while in mud a rejected swipe is not stored and executed later',async()=>{
 const h=await start(),s=h.game.state,p=state(h);s.objects=[{id:2,type:'mud',label:'泥',x:15,w:23,lane:1,h:0}];appStep(h,()=>p.slipLeft>0);h.swipe(1);h.frame();A.equal(p.lane,1);appStep(h,()=>!p.slipLeft);roll(h,3);A.equal(p.lane,1);h.swipe(1);h.frame();A.equal(p.lane,2);h.adapter.destroy()
});
test('auto air surge reaches a real 270–300 km/h: HUD and actual meter displacement agree',async()=>{
 for(const [w,hg] of forScreens){const h=await start('touch',w,hg),p=state(h);launch(h);let mx=0,mxDx=0,peakRoad=0,first=null,begin=h.game.state.time;
 for(let i=0;i<42;i++){const x=p.x,t=h.game.state.time,view=h.adapter.snapshot().presentation;h.frame();const dt=h.game.state.time-t,dx=p.x-x,rr=h.adapter.snapshot().presentation;
 mx=Math.max(mx,p.speed*3.6);mxDx=Math.max(mxDx,dx/dt*3.6);peakRoad=Math.max(peakRoad,(rr.roadOffset-view.roadOffset)/dt);if(p.speed*3.6>=270&&first===null)first=h.game.state.time-begin}
 A.ok(mx>=270&&mx<=300&&mxDx>=270&&mxDx<=300);near(mx,mxDx,.2);A.ok(first<=.5&&peakRoad>w*1.39,'not a rapid physical acceleration');const hud=Number(h.root.querySelector('.cr-speed b').textContent);A.ok(hud>=270&&hud<=300,'HUD speed mismatch: '+hud);console.log('native race input speed:',{w,h:hg,kph:+mxDx.toFixed(1),sTo270:+first.toFixed(3),roadPxPerSec:+peakRoad.toFixed(1)});h.adapter.destroy()}
});
test('one early tap is a clean break; repeated screen taps in that jump cannot double-count',async()=>{
 const h=await start();launch(h);h.tap();h.frame();A.equal(playerEvents(h,'break')[0].perfect,false);for(let i=0;i<5;i++){roll(h,3);h.tap();h.frame()}landed(h);A.equal(playerEvents(h,'break').length,1);A.equal(playerEvents(h,'crash').length,0);A.ok(playerEvents(h,'land')[0].clean);h.adapter.destroy()
});
test('actual touch/mouse tap after visible danger gives a perfect landing, without braking horizontal thrust',async()=>{
 for(const dev of ['touch','mouse']){const h=await start(dev);launch(h);danger(h);const p=state(h);roll(h,2);A.ok(h.guideRects.has('race-tap188.webp'),'no visible tap prompt on the danger frame');const speed=p.speed,was=h.game.state.time;h.tap();h.frame();A.ok(p.airBroken&&p.airBoost&&!p.danger);A.ok(p.speed>=speed-.05);landed(h);A.equal(playerEvents(h,'land')[0].grade,'perfect');A.equal(playerEvents(h,'break').length,1);A.ok(h.cues.some(([n,d])=>n==='break'&&d.perfect));A.ok(h.game.state.time-was>.15,'warning too late to tap');h.adapter.destroy()}
});
test('unanswered danger has fair time and can overturn; sustained press started on ground does not repeatedly air-break',async()=>{
 const h=await start();h.down();launch(h);danger(h);const t=h.game.state.time;landed(h);const e=playerEvents(h,'crash')[0];A.ok(e&&e.reason==='overturn'&&e.time-t>=.30);A.equal(playerEvents(h,'break').length,0);h.up();h.adapter.destroy()
});
test('canceled pointer and swiping never turn into a surprise break',async()=>{
 const h=await start();launch(h);h.down();h.up(true);h.frame();A.equal(playerEvents(h,'break').length,0);h.swipe(-1);h.frame();A.equal(playerEvents(h,'break').length,0);h.adapter.destroy()
});
test('separate fallen rider and bike, real PUSH art and repeated taps speed recovery',async()=>{
 async function crash(rapid){const h=await start();launch(h);landed(h);const p=state(h),t=h.game.state.time;const drawn=[...h.gameArt];A.ok(h.guideRects.has('race-push187.webp')&&drawn.some(x=>x.endsWith('race-fallen-bike187.webp'))&&drawn.some(x=>x.endsWith('race-fallen-milk187.webp')));
 for(let i=0;i<200&&p.crashLeft>0;i++){if(rapid&&i%8===0)h.tap();h.frame()}A.ok(playerEvents(h,'recover').length===1);if(rapid)A.ok(playerEvents(h,'mash').length>=2);const elapsed=h.game.state.time-t;h.adapter.destroy();return elapsed}
 A.ok(await crash(true)+.14<await crash(false))
});
test('same-speed control race vs comment collisions: exact motion equality, no crash, only comment effect',()=>{
 const z=E.create(188),q=E.create(188);q.state.objects=[];z.state.objects=[board(11,12),board(12,29),board(13,50)];
 for(let n=0;n<180;n++){z.step(1/120);q.step(1/120);const p=z.state.player,ref=q.state.player;near(p.speed,ref.speed);near(p.x,ref.x);A.equal(p.crashLeft,0);A.equal(p.stun,0);A.equal(p.slipLeft,0)}A.equal(z.state.anger,3);
});
test('a long comment intersected over many input frames emits only once (no rage/SE farm)',async()=>{
 const h=await start(),s=h.game.state;s.objects=[board(17,18,1,76)];appStep(h,()=>state(h).x>103);const es=playerEvents(h,'comment');A.deepEqual(es.map(e=>[e.objectId,e.anger]),[[17,1]]);A.equal(h.cues.filter(([n,d])=>n==='comment'&&d.rider==='player'&&d.objectId===17).length,1);A.equal(playerEvents(h,'crash').length,0);h.adapter.destroy()
});
test('a rival-only board and a board in another lane never fill player anger',()=>{
 const g=E.create(188);g.state.objects=[board(55,8,0,12),board(57,30,2)];let ev=[];for(let i=0;i<140;i++)ev.push(...g.step(1/120));A.ok(ev.some(e=>e.type==='comment'&&e.rider==='rival'));A.equal(g.state.anger,0)
});
test('boards 1–4 can neither trigger a premature game over nor a physical penalty',()=>{
 const g=E.create(188),s=g.state;s.rival.invuln=100; // isolate board collisions from the separately tested rear-end physics
 s.objects=[1,2,3,4].map((n,i)=>board(n,14+i*21));let es=[];for(let i=0;i<238;i++)es.push(...g.step(1/120));A.deepEqual(es.filter(e=>e.rider==='player'&&e.type==='comment').map(e=>e.anger),[1,2,3,4]);A.equal(s.status,'racing');A.equal(s.anger,4);A.ok(!es.some(e=>e.type==='angerMax'||e.type==='crash'&&e.rider==='player'))
});
test('fifth distinct board: instant game-over, single event, both riders and clock stay frozen thereafter',()=>{
 const g=E.create(188),s=g.state;s.rival.invuln=100; // Isolate five board hits without a ram pickup.
 s.objects=[1,2,3,4,5,6].map((n,i)=>board(n,14+i*21));let es=[];while(s.status==='racing'&&s.time<8)es.push(...g.step(1/120));A.ok(isGameover(s));A.equal(s.anger,5);A.equal(s.won,false);A.equal(s.winner,null);const relevant=es.filter(e=>e.rider==='player'&&['comment','angerMax'].includes(e.type));A.deepEqual(relevant.map(e=>e.type),['comment','comment','comment','comment','comment','angerMax']);near(relevant.at(-1).time,relevant.at(-2).time);A.ok(!es.some(e=>e.type==='finish'));
 const frozen=[s.time,s.player.x,s.rival.x,s.player.pitch,s.anger];for(let i=0;i<180;i++)A.deepEqual(g.step(1/30,{tap:true,lane:-1}),[]);A.deepEqual([s.time,s.player.x,s.rival.x,s.player.pitch,s.anger],frozen)
});
test('same physics tick as finish: the fifth comment selects anger, not a fake normal finishing position',()=>{
 const g=E.create(188),s=g.state,p=s.player;s.objects=[board(11,s.distance-.2)];p.x=s.distance-.12;s.rival.x=p.x-10;s.anger=4;const es=g.step(1/120);A.ok(isGameover(s));A.ok(!es.some(e=>e.type==='finish'))
});
test('course only uses readable ramps/mud/comments; no small steps or extra hazards across 64 real seeds',()=>{
 for(let seed=0;seed<64;seed++){const s=E.create(seed).state;A.deepEqual([...new Set(s.objects.map(o=>o.type))].sort(),['block','mud','ramp']);A.ok(s.objects.filter(o=>o.type==='block').every(o=>o.label&&o.w>=8));A.ok(s.objects.filter(o=>o.type==='mud').every(o=>o.w>=20))}
});
test('anger game over is not a regular second-place result: host gets reason and closure once',async()=>{
 const h=await start(),s=h.game.state;s.objects=[1,2,3,4,5].map((n,i)=>board(n,14+i*21));appStep(h,()=>isGameover(s));const pos=state(h).x,t=s.time;roll(h,1);appStep(h,()=>!!h.result(),400);
 A.equal(h.result().reason,'anger');A.equal(h.result().won,false);A.equal(h.finishes.length,1);near(state(h).x,pos);near(s.time,t);A.equal(h.cues.filter(([n])=>n==='angerMax').length,1);A.ok(!h.cues.some(([n])=>n==='finish'),'goal SE issued for angry MAX');h.adapter.destroy()
});
test('engine reset clears rage, finished state, and touched IDs before replay',()=>{
 const g=E.create(188),s=g.state;s.rival.invuln=100; // isolate the reset fixture from a real rival rear-end
 s.objects=[1,2,3,4,5].map((n,i)=>board(n,14+i*21));while(s.status==='racing'&&s.time<9)g.step(1/60);A.ok(isGameover(s));g.reset(188);A.equal(s.anger,0);A.equal(s.reason,null);A.equal(s.status,'racing');A.equal(s.player._touched.size,0);
});
function decision(s,n,kind){const p=s.player;let lane=0,tap=false;if(kind==='idle'||n%3)return {lane,tap};if(p.danger||p.crashLeft)tap=true;
 if(!p.slipLeft&&Math.abs(p.lanePos-p.lane)<.11){const near=s.objects.filter(o=>o.x+o.w+1>p.x&&o.x-p.x<34),unsafe=l=>near.some(o=>o.lane===l&&['block','mud'].includes(o.type));const ramp=near.find(o=>o.type==='ramp'&&Math.abs(o.lane-p.lane)<2&&!unsafe(o.lane));const aim=unsafe(p.lane)?[p.lane+1,p.lane-1].find(l=>l>=0&&l<3&&!unsafe(l)):ramp?ramp.lane:p.lane;if(aim!=null&&aim!==p.lane){lane=Math.sign(aim-p.lane);tap=false}}
 return {lane,tap}}
test('phone pointer-to-host natural courses: hands-off rage; warn/tap and steer can reach actual wins and normal losses',async()=>{
 const out=[];for(const seed of [179,180,181,182,183,184])for(const policy of ['idle','read']){
 const h=await start(seed%2?'mouse':'touch',390,667,30,seed),s=h.game.state;let n=0;while(s.status==='racing'&&n<30*90){const {lane,tap}=decision(s,n++,policy);if(lane)h.swipe(lane);else if(tap)h.tap();h.frame()}
 A.ok(s.status!=='racing');appStep(h,()=>!!h.result(),240);if(s.status==='finished'){A.equal(h.result().won,true);A.notEqual(h.result().reason,'anger')}else A.equal(h.result().reason,'anger');out.push([seed,policy,s.status,s.won]);h.adapter.destroy()}
 const active=out.filter(x=>x[1]==='read');A.ok(active.some(x=>x[2]==='finished'&&x[3]));A.ok(out.filter(x=>x[1]==='idle').every(x=>x[2]==='gameover'));console.log('paired sent-through-adapter runs',JSON.stringify(out));
});
test('actual board image and readable text shatter, then disappear even while originally overlapping the player',async()=>{
 const h=await start(),s=h.game.state,b=board(901,21,1,90);s.objects=[b];h.frame();
 const count=()=>[...h.drawCounts.entries()].filter(([name])=>name.includes('race-barrier')).reduce((k,[,v])=>k+v,0);
 A.equal(count(),1,'intact sign missing');A.ok(h.paintedText.has(b.label),'board caption missing before impact');
 appStep(h,()=>playerEvents(h,'comment').length===1);A.ok(h.paintedText.has('ひゃっ…！'));A.ok(![...h.paintedText].some(t=>/怒り.*[0-5]\/5/.test(t)));A.ok(count()>=3,'intact board merely hidden; expected painted, clipped shards');A.ok(h.paintedText.has(b.label),'ink missing from shattered sign');
 roll(h,42);A.ok(state(h).x<b.x+b.w,'entire board left view before test');A.equal(count(),0);A.ok(!h.paintedText.has(b.label),'ghost comment text remained after shatter');h.adapter.destroy()
});
test('generated meter shows 0 to 5 filled cells one by one and matches the live source value',async()=>{
 const h=await start(),s=h.game.state;s.objects=[1,2,3,4,5].map((n,i)=>board(n,26+i*30));const meter=h.root.querySelector('.cr-anger');const states=[];
 for(let j=0;j<=5;j++){appStep(h,()=>Number(meter.dataset.level)===j);const lit=Array.from({length:5},(_,i)=>h.root.querySelector('.cr-ang'+i).dataset.lit);A.deepEqual(lit,Array.from({length:5},(_,i)=>i<j?'yes':'no'));A.equal(meter.getAttribute('aria-label'),'怒り '+j+' / 5');states.push(lit.filter(v=>v==='yes').length)}
 A.ok(meter.style.backgroundImage.includes('race-anger-gauge188.webp'));A.ok(isGameover(s));A.equal(h.adapter.snapshot().mode,'anger');A.deepEqual(states,[0,1,2,3,4,5]);h.adapter.destroy()
});
test('after a tap-break a second tap prompt does not linger or obscure landing',async()=>{
 for(const [w,hg] of forScreens){const h=await start('touch',w,hg);launch(h);A.ok(h.guideRects.size===0);danger(h);A.ok(h.guideRects.has('race-tap188.webp'));h.tap();h.frame();A.ok(h.guideRects.size===0);landed(h);A.ok(h.guideRects.size===0);h.adapter.destroy()}
});
test('same real physics, inputs and terminal outcome at 30/60/120 Hz',()=>{
 function run(fps){const g=E.create(182),events=[];for(let f=0;g.state.status==='racing'&&f<fps*100;f++){const edge=f%(fps/2)===0,b=Math.floor(f/(fps/2)),lane=edge?[0,-1,0,1,0,1,0,-1][b%8]:0;events.push(...g.step(1/fps,{tap:edge&&b%3===0,lane}));}
 return [g.state.status,g.state.time,g.state.player.x,g.state.rival.x,events]}
 const a=run(30);A.deepEqual(a,run(60));A.deepEqual(a,run(120))
});

test('rival stays onscreen except during the deliberate knockdown and return',()=>{
 const renderer=js,assert=A;const lo=renderer.indexOf('const stride='),hi=renderer.indexOf('function inkText',lo);assert(lo>=0&&hi>lo,'renderer projection changed: verify actual sprite coordinate functions');
 const asset=path.join(process.env.RACE_RENDER?path.dirname(path.resolve(process.env.RACE_RENDER)):path.resolve(__dirname,'../web'),'part3/race/assets/race-rival.webp');
 // Convex hull of every nontransparent pixel of the actual WebP (alpha>0), not empty corners.
 // Sample each such pixel's centre; require at most a subpixel edge tolerance.
 assert.equal(require('node:crypto').createHash('sha256').update(fs.readFileSync(asset)).digest('hex'),'cd0939c1e3f02ffcf791e134e54d7407fbac836fc650b5e5de439d9073b9f763','rival artwork changed; regenerate alpha hull before recording its viewport extent');
 const rivalHull=[[384,66],[450,295],[453,310],[454,316],[466,393],[466,414],[465,419],[464,423],[459,440],[450,451],[445,457],[436,465],[432,468],[429,470],[415,479],[57,479],[53,478],[47,476],[40,473],[38,472],[33,469],[26,464],[10,448],[2,433],[0,419],[0,394],[8,258],[9,254],[26,191],[43,148],[45,143],[69,85],[71,81],[73,78],[76,74],[85,65],[93,58],[168,19],[172,17],[223,0],[281,0],[375,58]];
 const wreckHulls=[["body","race-fallen-rival187.webp",360,339,"e5c5214a9929147131f62945925d0884f42c4a4922e4b9e5a23f1925824e7d93",[[0,23],[1,21],[171,1],[212,0],[227,0],[329,34],[337,38],[340,40],[351,49],[358,56],[359,58],[359,92],[358,170],[327,232],[324,237],[320,243],[282,290],[269,305],[266,308],[232,331],[217,337],[214,338],[87,338],[31,333],[15,329],[14,328],[1,253],[0,167]]],["bike","race-fallen-rival-bike187.webp",480,267,"41463d1e42283d8f4e64f8eb16f43b660fd9ab66177d71b32d4df8c09b572d38",[[0,12],[370,0],[390,0],[396,3],[399,5],[404,9],[410,14],[421,25],[427,32],[431,37],[437,45],[442,52],[446,58],[449,63],[453,70],[455,74],[458,81],[460,86],[462,92],[463,96],[479,174],[479,213],[478,217],[476,222],[471,232],[467,238],[463,243],[453,253],[438,266],[44,266],[33,259],[25,253],[15,243],[9,235],[4,226],[2,221],[0,215]]]];
 for(const [label,fn,ww,hh,digest] of wreckHulls){assert.equal(require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(path.dirname(asset),fn))).digest('hex'),digest,'fallen '+label+' art changed; remeasure its real alpha silhouette');}
 const projection=[renderer.slice(lo,hi),renderer.slice(renderer.indexOf('let localHills='),renderer.indexOf('function crest(')),renderer.slice(renderer.indexOf('function wreck('),renderer.indexOf('function particles('))].join('\n');
 for(const [w,h] of [[360,667],[390,667],[390,844]]){
  let hardest=1e9,total=0,worst=null;
  for(const seed of [179,182,186])for(const policy of ['idle','pin','slalom','ramp']){
   const g=E.create(seed),S=g.state;let leads=[],flatMatches=0,order=new Set(),maxGain=0,maxLoss=0,lastCx=0,ref=null,straight=false;
   // Track the actual drawn bitmap rectangle after the renderer's Canvas transforms,
   // including its airborne pivot, nonuniform projection and attitude (not just its centre).
   let m=[1,0,0,1,0,0],stack=[],xs=[],ys=[];const gs={naturalWidth:467,naturalHeight:480,hull:rivalHull},pieceArt=wreckHulls.map(v=>({naturalWidth:v[2],naturalHeight:v[3],hull:v[5]}));
   const c=new Proxy({save(){stack.push(m.slice())},restore(){m=stack.pop()},translate(x,y){m[4]+=m[0]*x+m[2]*y;m[5]+=m[1]*x+m[3]*y},
    rotate(a){const [aa,b,cc,d]=m,cos=Math.cos(a),sin=Math.sin(a);m[0]=aa*cos+cc*sin;m[1]=b*cos+d*sin;m[2]=-aa*sin+cc*cos;m[3]=-b*sin+d*cos},
    transform(a,b,c,d,x,y){const [aa,bb,cc,dd,xx,yy]=m;m=[aa*a+cc*b,bb*a+dd*b,aa*c+cc*d,bb*c+dd*d,aa*x+cc*y+xx,bb*x+dd*y+yy]},
    drawImage(im,x,y,ww,hh){if(!im.hull)return;for(const [u,v] of im.hull){const dx=x+(u+.5)/im.naturalWidth*ww,dy=y+(v+.5)/im.naturalHeight*hh;xs.push(m[0]*dx+m[2]*dy+m[4]);ys.push(m[1]*dx+m[3]*dy+m[5]);}ref=m[4];straight=Math.abs(m[1])<.007;}
   },{get:(t,k)=>k in t?t[k]:()=>{}});
   const ctx=vm.createContext({S,w,h,c,images:{rival:gs,fallenRival:pieceArt[0],fallenRivalBike:pieceArt[1]},rivalWheels:[],reduced:false,mode:'race',paintClock:0,landPulse:0,cap:(n,l,u)=>Math.max(l,Math.min(n,u))});
   vm.runInContext(projection+'\nthis.playerAnchor=playerX();this.scale=worldScale();this.playerWidth=riderWidth(S.player,true);this.project=()=>{'+renderer.match(/stage\(\);(localHills=[^;]+;)/)[1]+'sprite(S.rival,false)};',ctx);
   assert(ctx.playerWidth>=.34*w&&ctx.playerWidth<=.39*w,'Milk is no longer rev185 hero size on a phone');let frame=0,prev=S.rival.x,hold=true;const fps=60;
   while(S.status==='racing'&&frame<fps*170){
    const p=S.player;let lane=0,holdcmd=policy==='pin';
    if(policy==='slalom'&&frame%19===0)lane=Math.sin(frame/77)>=0?1:-1;
    if(policy==='ramp'){
      holdcmd=!p.grounded&&p.vy>=.3&&!p.danger;
      const ramp=S.objects.find(o=>o.type==='ramp'&&o.x>p.x+4&&o.x<p.x+42);
      if(ramp&&p.grounded&&!p.ramp&&Math.abs(p.lane-p.lanePos)<.1)lane=Math.sign(ramp.lane-p.lane);
    }
    const beforeSpeed=S.rival.speed;g.step(1/fps,{lane,hold:holdcmd,tap:((p.crashLeft||p.danger)&&frame%10===2)});const r=S.rival;
    assert(r.x>=prev-1e-5&&r.x-prev<=Math.max(80,beforeSpeed+3,Math.abs(r.speed)+3)/fps+.02,'rival position teleported');prev=r.x;
    xs=[];ys=[];ref=null;ctx.project();
    if(r.crashReason==='ram'&&r.crashLeft>0){
     assert.equal(xs.length,r.crashLeft>9.05?pieceArt[0].hull.length+pieceArt[1].hull.length:0);
     frame++;continue;
    }
    if(r.crashReason==='ram'&&r.invuln>.44){assert.equal(xs.length,rivalHull.length);frame++;continue}
    assert(xs.length===(r.crashLeft>0?pieceArt[0].hull.length+pieceArt[1].hull.length:rivalHull.length),'rival drawImage was culled');const left=Math.min(...xs),right=Math.max(...xs),span=right-left,cx=(right+left)/2,percent=(Math.min(w,right)-Math.max(0,left))/span;
    assert(Math.min(...ys)>=-.25&&Math.max(...ys)<=h+.25,'rival vertically offscreen');assert(Number.isFinite(ref));leads.push([r.x-p.x,cx,p.x]);
    // On an upright, flat frame, the bike's alpha-hull midpoint is the world
    // position (+/- a pixel for the silhouette). Compare its actual drawImage,
    // not its projected helper; clamping a bitmap independently must fail.
    if(straight&&r.grounded&&Math.abs(r.pitch)<.007&&!r.crashLeft&&!r.slipLeft){
     const dx=r.x-p.x;near(cx,ctx.playerAnchor+dx*ctx.scale,1.4);flatMatches++;
     if(cx<ctx.playerAnchor-4&&dx<-.5)order.add('behind');if(cx>ctx.playerAnchor+4&&dx>.5)order.add('ahead');
    }if(frame&&p.grounded&&r.grounded){maxGain=Math.max(maxGain,lastCx-cx);maxLoss=Math.max(maxLoss,cx-lastCx);}lastCx=cx;if(percent<hardest){hardest=percent;worst={seed,policy,frame,lead:+(r.x-p.x).toFixed(2)}}
    assert(percent>.999,'opponent sprite cropped: '+JSON.stringify({w,h,seed,policy,frame,cx,span,dx:r.x-p.x}));
    frame++;
   }assert(['finished','gameover'].includes(S.status));
   // Don't accept a camera which merely clamps an opponent bitmap to a fixed spot.
   // Compare the actual painted-centre positions many frames apart when both have
   // travelled. Changes in the HUD alone must not be enough.
   if(policy==='ramp'){
    assert(flatMatches>60,'need real flat-ground pairs to compare material rival sprite to race standings');
    const px=leads.map(v=>v[1]);const span=Math.max(...px)-Math.min(...px);assert(span>w*.18,'on-screen rider barely changes x despite two racers');
    assert(order.has('behind')&&order.has('ahead'),'no on-screen pass; all race positions are on same side');
    assert(Math.max(maxGain,maxLoss)>.12,'rival projection does not move between frames');
    console.log('real rendered rival',seed,w+'x'+h,'range px',span.toFixed(1),'crossed in front and behind');
   }
   total+=frame;
  }console.log('opponent viewport',w+'x'+h,{total,leastSpriteVisiblePct:+(100*hardest).toFixed(1),worst});
 }
});

test('rev191 split wipe is driven by actual world crossing: motion, HUD and pointer remain live on both gates',async()=>{
 for(const [w,hg] of forScreens){
  const h=await start('touch',w,hg,60,182),s=h.game.state,p=s.player,r=s.rival;
  s.objects=[];s.rival.invuln=100;s.anger=2;
  for(const n of [2,3]){
   const gate=E.stageBounds[n-1];Object.assign(p,{x:gate-15,lane:1,lanePos:1,grounded:true,height:0,vy:0,crashLeft:0,slipLeft:0});r.x=p.x-4;
   h.frame();const before=h.adapter.snapshot();A.equal(before.stage,n-1);A.equal(before.transition.gate.stage,n);
   near(before.transition.gate.x,before.presentation.playerX+before.transition.gate.remaining*before.presentation.worldPx);A.ok(before.transition.gate.approach>.4);
   const beforeTime=s.time, beforeX=p.x, beforeHorizon=before.presentation.horizon;
   appStep(h,()=>h.adapter.snapshot().stage===n,45);
   await new Promise(resolve=>setImmediate(resolve));
   const entry=h.adapter.snapshot();A.equal(entry.mode,'race');A.ok(entry.stageEntrance);A.equal(entry.paused,false);A.ok(entry.transition.wipe>=0&&entry.transition.wipe<.15);
   A.equal(s.anger,2);A.ok(p.x>=gate&&p.x-beforeX<17&&s.time>beforeTime);
   A.equal(entry.presentation.horizon,beforeHorizon);A.equal(entry.presentation.worldPx,before.presentation.worldPx);
   A.equal(h.cues.filter(([k,d])=>k==='stage'&&d.stage===n).length,1);
   // Use an actual pointer gesture during the transition: this must alter the
   // real simulation on the next frame, not queue a delayed input.
   const x=p.x,t=s.time;h.swipe(1);h.frame();A.equal(p.lane,2);A.ok(p.x>x&&s.time>t);A.equal(h.adapter.snapshot().paused,false);
   roll(h,25);const moving=h.adapter.snapshot();A.ok(moving.stageEntrance&&moving.stageEntranceWidth>0);A.ok(moving.transition.wipe>.65&&moving.transition.wipe<1);
   A.ok([...h.gameArt].some(src=>src.endsWith('race-stage190-'+n+'.webp')));
   A.equal(moving.presentation.horizon,beforeHorizon);
   roll(h,55);A.equal(h.adapter.snapshot().stageEntrance,false);A.equal(h.adapter.snapshot().transition.wipe,1);A.equal(h.adapter.snapshot().stage,n);A.equal(s.anger,2);
  }
  A.deepEqual(h.cues.filter(([k])=>k==='stage').map(([,d])=>d.stage),[2,3]);A.equal(h.finishes.length,0);h.adapter.destroy();
 }
});

test('boost contact shatters one board with no anger, recoil or speech bubble',async()=>{
 const h=await start();launch(h);
 const s=h.game.state,p=s.player;
 s.objects=[board(901,p.x+3,p.lane,12)];s.objects[0].h=48;
 const v=p.speed,x=p.x;
 roll(h,8);
 A.equal(playerEvents(h,'smash').length,1);A.equal(s.anger,0);A.equal(p.hits,0);
 A.ok(p.x>x&&p.speed>=v);A.ok(!h.paintedText.has('ひゃっ…！'));
 A.ok(h.cues.some(([key])=>key==='smash'));
 h.adapter.destroy()
});

test('ram shows a single heart, rolls rival offscreen, then brings the bike back',async()=>{
 const h=await start(),s=h.game.state,p=s.player,r=s.rival;
 s.objects=[];s.anger=2;
 Object.assign(p,{speed:54,lane:1,lanePos:1});
 Object.assign(r,{x:p.x+3.8,speed:41,lane:1,lanePos:1});
 h.frame();A.equal(s.anger,1);A.equal(h.cues.filter(([k])=>k==='heart').length,0);
 const drawn=file=>[...h.gameArt].some(a=>a.endsWith(file));
 A.ok(drawn('race-fallen-rival187.webp'));
 roll(h,75);A.equal(h.cues.filter(([k])=>k==='heart').length,1);A.ok(!drawn('race-rival.webp')&&!drawn('race-fallen-rival187.webp'));
 A.ok(r.x<p.x&&r.crashLeft>8);
 appStep(h,()=>r.crashLeft===0,650);roll(h,38);
 A.ok(drawn('race-rival.webp'));A.equal(s.anger,1);
 h.adapter.destroy()
});

test('reaction artwork anchors above Milk without clipping the viewport',async()=>{
 for(const [w,hg] of [[320,568],[375,540],[390,560],[360,667],[390,690],[390,844],[430,932],[844,390]]){
  const h=await start('touch',w,hg);launch(h);danger(h);
  const view=()=>h.adapter.snapshot().presentation;
  const check=(name,ratio,down)=>{
   const rect=h.guideRects.get(name);A.ok(rect,name);
   const [x,y,width,height]=rect;
   const pr=view(),p=state(h),laneY=hg*(hg/w<1.05?.452:.492)+p.lanePos*hg*(hg/w<1.05?.094:.105);
   const k=12.25*pr.heightPx,v=Math.max(0,p.height)*pr.heightPx,room=Math.max(22,pr.lane0-Math.min(w*.36,180)*.92-9-k);
   const alt=v<=k?v:k+room*-Math.expm1(-(v-k)/room);
   const riderTop=laneY-alt-pr.riderWidth*(down?.80:.86);
   near(width/height,ratio);
   A.ok(x>=7&&x+width<=w-7&&y>=5.5&&y+height<=hg*.85,'guide out of viewport: '+JSON.stringify({w,hg,name,rect}));
   A.ok(Math.abs((x+width/2)-pr.playerX)<=w*.18,'guide drifted horizontally from Milk: '+JSON.stringify({w,hg,name,rect,pr}));
   if(hg>w)A.ok(y+height<=riderTop+8,'portrait normal jump/crash should place guide above Milk: '+JSON.stringify({w,hg,name,rect,riderTop}));
   return rect
  };
  const tap=check('race-tap188.webp',960/421,false);
  A.ok(tap[2]>=Math.min(w*.28,108));
  landed(h);
  const push=check('race-push187.webp',960/193,true);
  A.ok(push[2]>=Math.min(w*.36,150));
  h.adapter.destroy()
 }
});

test('highest lane keeps TAP centered over Milk and clamped cleanly inside top edge',async()=>{
 for(const [w,hg] of [[320,568],[390,667],[390,844],[430,932],[844,390]]){
  const h=await start('touch',w,hg);launch(h);danger(h);
  const p=state(h);
  Object.assign(p,{lane:0,lanePos:0,height:27,vy:0});
  h.frame();
  const rect=h.guideRects.get('race-tap188.webp');
  const pr=h.adapter.snapshot().presentation;
  A.ok(rect[0]>=7&&rect[0]+rect[2]<=w-7&&rect[1]>=5.5);
  A.ok(Math.abs((rect[0]+rect[2]/2)-pr.playerX)<=w*.18,'high jump guide should stay centered over Milk, not jump sideways');
  roll(h,5);
  const after=h.guideRects.get('race-tap188.webp');
  A.ok(after&&Math.abs((after[0]+after[2]/2)-pr.playerX)<=w*.18);
  h.tap();h.frame();A.equal(h.guideRects.size,0);
  h.adapter.destroy()
 }
});

test('opening upward swipe rolls the rival away without an anger prerequisite',async()=>{
 for(const dev of ['touch','mouse']){
  const h=await start(dev),s=h.game.state;
  h.swipe(-1);roll(h,14);
  A.ok(s.rival.crashLeft>9);A.equal(s.player.crashLeft,0);
  A.ok([...h.gameArt].some(name=>name.endsWith('race-fallen-rival187.webp')));
  A.equal(s.heartStage,0);A.equal(s.anger,0);
  roll(h,56);A.ok(![...h.gameArt].some(name=>name.endsWith('race-rival.webp')));
  h.adapter.destroy()
 }
});

test('safe landing carries invincibility briefly so immediate comments smash, then expires',async()=>{
 const h=await start(),s=h.game.state,p=state(h);
 launch(h);danger(h);h.tap();landed(h);
 A.ok(p.grounded&&p.landInvuln>1.2,'perfect break landing should keep invincibility briefly');
 s.objects=[board(950,p.x+10,p.lane,10)];
 roll(h,18);
 A.equal(playerEvents(h,'smash').length,1);A.equal(s.anger,0);A.equal(p.hits,0);
 appStep(h,()=>p.landInvuln===0,200);
 s.objects=[board(951,p.x+8,p.lane,10)];
 roll(h,20);
 A.equal(s.anger,1);
 h.adapter.destroy()
});

test('Stage 2 and Stage 3 big jumps line up into multi-comment smash chains with CHAIN callouts',async()=>{
 for(const [stageNo,startX,endX,minChain,expectedLabel] of [[2,1255,1560,2,'2 CHAIN!!'],[3,2655,3010,3,'3 CHAIN!!!']]){
  const h=await start('touch',390,690,60,182),s=h.game.state,p=state(h),r=s.rival;
  Object.assign(p,{x:startX,lane:1,lanePos:1,speed:46.8});
  Object.assign(r,{x:startX-22,lane:0,lanePos:0,speed:45});
  let broke=false,sawChainText=false;
  for(let i=0;i<360&&p.x<endX;i++){
   if(!p.grounded&&p.danger&&!broke){h.tap();broke=true}
   h.frame();
   if(h.paintedText.has(expectedLabel))sawChainText=true;
  }
  const smashes=playerEvents(h,'smash').filter(e=>e.stage===stageNo);
  const maxChain=smashes.reduce((m,e)=>Math.max(m,e.chain||0),0);
  A.equal(s.stage,stageNo,'reached stage '+stageNo);
  A.equal(s.anger,0,'stage '+stageNo+' smash chain should not raise anger');
  A.ok(maxChain>=minChain,'stage '+stageNo+' max smash chain '+maxChain+' < '+minChain);
  A.ok(sawChainText,'stage '+stageNo+' did not render '+expectedLabel);
  h.adapter.destroy()
 }
});

test('countdown displays Kawaii Break Race title art and finish triggers GOAL emblem celebration',async()=>{
 const h=await mount(182,60,'touch',390,690);
 h.frame();
 A.equal(h.adapter.snapshot().mode,'countdown');
 A.ok([...h.gameArt].some(src=>src.endsWith('race-title-kawaii.webp')),'Kawaii Break Race title art should render on countdown');
 h.start();
 const s=h.game.state,p=s.player,r=s.rival;
 s.stage=3;s.airTop=90;s.objects=[];
 Object.assign(p,{x:s.distance-12,lane:1,lanePos:1,speed:65});
 Object.assign(r,{x:s.distance-36,lane:0,lanePos:0,speed:48});
 appStep(h,()=>h.adapter.snapshot().mode==='finish',90);
 let sawGoalArt=false,sawWinBanner=false;
 for(let i=0;i<240&&!h.result();i++){
  h.frame();
  if([...h.gameArt].some(src=>src.endsWith('race-goal-kawaii.webp')))sawGoalArt=true;
  if(h.paintedText.has('★ １位でゴール!! ★'))sawWinBanner=true;
 }
 A.ok(sawGoalArt,'GOAL custom artwork should render during finish celebration');
 A.ok(!sawWinBanner,'removed ranking banner must not appear in the finish celebration');
 A.ok(h.result()&&h.result().won===true,'finish result should deliver after celebration');
 h.adapter.destroy();
});



