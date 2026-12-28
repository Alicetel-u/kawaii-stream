'use strict';
const test=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),Z=require('../web/zombie231/engine.js');
test('real game host: tap selects lane, one flick advances only one lane, no drag follow or release double move; vertical/cancel ignored',async()=>{
 const state={lane:1,phase:'active',phaseT:2};let moves=[],root;
 function el(n){return {dataset:{},handlers:{},setAttribute(){},append(){},addEventListener(k,f){this.handlers[k]=f},getBoundingClientRect(){return {left:0,width:390}},setPointerCapture(){},remove(){}}}
 const win={Zombie327Comms:require('../web/zombie231/comms.js'),Zombie231:{create(){return{state,lane(n){const next=Math.max(0,Math.min(2,n));if(next!==state.lane){state.lane=next;moves.push(next)}}}}},Zombie231Draw:{create(){return{resize(){},render(){},setRadio(){},height:844}},preload(){return Promise.resolve()},stream(){},progress(){return 4}},addEventListener(){},removeEventListener(){}};
 const document={createElement:el,hidden:false,querySelector(){return null},addEventListener(){},removeEventListener(){}};
 vm.runInNewContext(fs.readFileSync(require.resolve('../web/zombie231/host.js'),'utf8'),{window:win,document,matchMedia:()=>({matches:false}),ResizeObserver:class{observe(){}disconnect(){}},requestAnimationFrame:()=>1,cancelAnimationFrame(){}});
 win.makeZombie231Host({game:{append(e){root=e}},isMuted:()=>true});await Promise.resolve();
 const event=(k,x,y=750)=>root.handlers[k]({pointerId:1,button:0,isPrimary:true,clientX:x,clientY:y,preventDefault(){}});
 event('pointerdown',375);a.equal(state.lane,1);event('pointerup',375);a.equal(state.lane,2);
 event('pointerdown',379);event('pointermove',300);event('pointermove',20);event('pointerup',20);a.equal(state.lane,1);
 event('pointerdown',190);event('pointermove',160);event('pointerup',80);a.equal(state.lane,0);
 event('pointerdown',350);event('pointermove',350,660);event('pointerup',350,660);a.equal(state.lane,0);
 event('pointerdown',350);event('pointercancel',350);event('pointerup',350);a.equal(state.lane,0);
 event('pointerdown',350);event('pointerup',350);a.equal(state.lane,2);a.deepEqual(moves,[2,1,0,2]);
});
test('boss attacks launch before collision in the same telegraphed lane; damage occurs only after visible impact',()=>{
 const E=[],g=Z.create((k,d)=>E.push({k,...d}),233),s=g.state;let t=0,next=0;
 while(t<176&&!['won','lost'].includes(s.phase)){if(s.dangerLanes.length)g.lane(s.safeLane>=0?s.safeLane:s.dangerLanes[0]===0?1:0);else if(t>=next){next=t+.45;const box=g.pickups.find(x=>x.type==='weapon'&&x.target>s.weapon),med=g.pickups.find(x=>x.type==='med'&&s.hp<=5),en=g.enemies.filter(x=>x.p>.02).sort((a,b)=>(1-a.p)/a.speed-(1-b.p)/b.speed),th=en[0];const l=th&&(1-th.p)/th.speed<.65?th.lane:med?.lane??box?.lane??en.find(x=>x.boss)?.lane??th?.lane;if(l!==undefined)g.lane(l);}g.advance(1/60);t+=1/60;}
 a.equal(s.phase,'won');for(let stage=0;stage<3;stage++){const launch=E.find(e=>e.k==='bossLaunch'&&e.stage===stage),imp=E.find(e=>e.k==='bossImpact'&&e.stage===stage&&e.t>launch?.t);a(launch&&imp);a(imp.t-launch.t>.55&&imp.t-launch.t<.61);a(launch.lanes.includes(imp.lane));}
 for(const hit of E.filter(e=>e.k==='bossAttackHit'))a(E.some(e=>e.k==='bossImpact'&&e.t===hit.t&&e.lane===hit.lane));
});
test('heavy weapon remains powerful; standing still only after owning it loses or nearly loses, active aiming wins',()=>{
 for(let seed=230;seed<236;seed++){let results={};for(let stop of [false,true]){const g=Z.create(()=>{},seed),s=g.state;let t=0,at=0,owned=false;while(t<176&&!['won','lost'].includes(s.phase)){if(s.weapon===3)owned=true;if(t>=at){at=t+.45;if(!(stop&&owned)){const box=g.pickups.find(x=>x.type==='weapon'&&x.target>s.weapon),med=g.pickups.find(x=>x.type==='med'&&s.hp<=5),en=g.enemies.filter(x=>x.p>.02).sort((a,b)=>(1-a.p)/a.speed-(1-b.p)/b.speed),th=en[0],l=th&&(1-th.p)/th.speed<.65?th.lane:med?.lane??box?.lane??en.find(x=>x.boss)?.lane??th?.lane;if(l!==undefined)g.lane(l);}}g.advance(1/60);t+=1/60;}a(owned);results[stop]=s;}
 a.equal(results.false.phase,'won');a(results.true.phase==='lost'||results.true.hp<=2); }
 a.equal(Z.WEAPONS[3].damage,50);
});
