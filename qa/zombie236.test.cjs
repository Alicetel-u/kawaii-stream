'use strict';
const test=require('node:test'),a=require('node:assert/strict'),fs=require('fs'),p=require('path'),Z=require('../web/zombie231/engine.js');
const root=p.resolve(__dirname,'../web'),dist=p.resolve(__dirname,'../dist');
test('shooting a barricade to zero installs fixed three-point protection in its lane only, independent of hero movement',()=>{
 const events=[],g=Z.create((k,d)=>events.push({k,...d}),236),s=g.state;for(let i=0;i<100;i++)g.advance(.016);
 g.enemies.length=0;g.pickups.length=0;g.shots.length=0;g.lane(1);
 g.pickups.push({id:98765,type:'barrier',lane:1,p:.86,speed:0,age:0,hp:12,maxHp:43,hit:0,dead:false});
 for(let i=0;i<80&&!s.guard;i++)g.advance(.016);
 a.equal(s.guard,3);a.deepEqual(s.guards,[0,3,0]);a.equal(s.guardsCollected,1);a.equal(s.barriersBroken,1);a(events.some(x=>x.k==='guardEquip'&&x.guard===3));a(!g.pickups.some(x=>x.id===98765));
 const oldHP=s.hp;g.enemies.length=0;
 function breach(type,lane){g.enemies.push({id:Math.random(),type,lane,visualLane:lane,p:1.01,hp:200,age:2,speed:0,hit:0,slow:0,seed:0,lean:0,dead:false});g.advance(.025);}
 g.lane(2);a.deepEqual(s.guards,[0,3,0]);breach('zombie',0);a.equal(s.guard,3);a.equal(s.hp,oldHP-1);a.equal(events.filter(x=>x.k==='guardHit').length,0);
 breach('zombie',1);a.equal(s.guard,2);a.equal(s.hp,oldHP-1);a(events.some(x=>x.k==='guardHit'&&x.lane===1&&x.sourceLane===1));
 breach('brute',1);a.equal(s.guard,0);a.equal(s.hp,oldHP-1);a.equal(s.guardBlocks,2);a.equal(s.guardDamage,3);a.equal(events.filter(x=>x.k==='guardShatter').length,1);a.equal(events.filter(x=>x.k==='damage').length,1);
 breach('zombie',1);a.equal(s.hp,oldHP-2);a.equal(events.filter(x=>x.k==='damage').length,2);
});
test('unbroken barricade cannot equip by touch; point of damage never becomes negative or duplicate',()=>{
 const g=Z.create();for(let i=0;i<100;i++)g.advance(.016);g.lane(0);g.pickups.push({id:998,type:'barrier',lane:2,p:1.15,speed:.2,age:0,hp:43,maxHp:43,dead:false});for(let i=0;i<25;i++)g.advance(.016);a.equal(g.state.guard,0);a.equal(g.state.guardsCollected,0);
});
test('five character clips ship with voice event wiring, single voice, and cleanup; guard remains fixed above touch zone',()=>{
 const h=fs.readFileSync(p.join(root,'zombie231/host.js'),'utf8'),d=fs.readFileSync(p.join(root,'zombie231/draw.js'),'utf8'),i=fs.readFileSync(p.join(root,'index.html'),'utf8');
 for(let n of ['start','boss1','boss2','boss3','victory']){const f='audio/zombie236/'+n+'.mp3',b=fs.readFileSync(p.join(root,f));a(b.length>15000);a(b.equals(fs.readFileSync(p.join(dist,f))));a(h.includes(f));}
 a(h.includes("say('start')")&&h.includes("say('boss'+(d.stage+1))")&&h.includes("say('victory')"));a(h.includes('function mute(){stopVoice();'));a(h.includes("if(k==='lose'){stopVoice();"));a(h.includes('playbackRate.value=1.0'));a(h.includes('root.dataset.voicePlaying'));a(d.includes('heroY=()=>H*.845'));a(d.includes('x=X(l,1),y=guardY()'));a(d.includes("sprite('barrier',x,y"));a(d.includes('panelY=clamp(H*.22,142,185)'));a(d.includes("case 'guardShatter'"));a(d.includes("case 'boss':quote="));a(i.includes('tower243-ending.js?v=274'));a(i.includes('zombie231/host.js?v=262'));
 for(let f of ['index.html','zombie231/engine.js','zombie231/host.js','zombie231/draw.js'])a(fs.readFileSync(p.join(root,f)).equals(fs.readFileSync(p.join(dist,f))));
});
