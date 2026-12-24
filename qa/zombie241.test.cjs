'use strict';
const test=require('node:test'),a=require('node:assert/strict'),Z=require('../web/zombie231/engine.js');
test('heavy weapon draws armored elite midbosses into non-player lane; splash does not evaporate them',()=>{
 let E=[],g=Z.create((k,d)=>E.push({k,...d,player:g.state.lane}),243),s=g.state,t=0,next=0;
 while(t<176&&!['won','lost'].includes(s.phase)){if(t>=next){next=t+.45;const box=g.pickups.find(x=>x.type==='weapon'&&x.target>s.weapon),med=g.pickups.find(x=>x.type==='med'&&s.hp<=5),en=g.enemies.filter(x=>x.p>.02).sort((a,b)=>(1-a.p)/a.speed-(1-b.p)/b.speed),th=en[0],l=th&&(1-th.p)/th.speed<.65?th.lane:med?.lane??box?.lane??en.find(x=>x.boss)?.lane??th?.lane;if(l!==undefined)g.lane(l);}g.advance(1/60);t+=1/60;}
 const up=E.find(e=>e.k==='upgrade'&&e.weapon===3),elites=E.filter(e=>e.k==='eliteArrival');a(up);a.equal(elites.length,2);a(elites.every(e=>e.t>up.t&&e.lane!==e.player&&e.hp===290));a.equal(s.phase,'won');
 a(E.some(e=>e.k==='hit'&&e.type==='elite'&&e.source==='bullet'&&e.damage===50));a(E.filter(e=>e.k==='hit'&&e.type==='elite'&&e.source==='blast').every(e=>e.damage<=24));a(E.some(e=>e.k==='kill'&&e.type==='elite'));
});
