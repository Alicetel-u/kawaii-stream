'use strict';
const t=require('node:test'),a=require('node:assert/strict'),E=require('../web/slot303.js');
function step(g,auto=false){a(g.spin(auto));let x=g.read();a(x.round);for(let i=0;i<3;i++)g.stop(i);const tone=x.round.tone;while(g.read().phase==='bonus')g.payoutStep();return tone;}
t('eight misses then exactly ninth is a real BIG/REG result, ordinary rolls resume tenth and later',()=>{
 for(const [forcedRoll,tone] of [[.3,'big'],[.8,'reg']]){
  let r=.8;const g=E.create(()=>r);a(g.deposit());
  for(let i=1;i<=8;i++)a.equal(step(g),'miss');
  r=forcedRoll;const bonus=step(g);a.equal(bonus,tone);a.equal(g.read().spins,9);a.equal(g.read().big+g.read().reg,1);
  a.equal(g.read().round.wins.length,1);a.equal(E.evaluate(g.read().round.windows)[0].tone,tone);
  r=.8;for(let i=0;i<4&&g.read().phase!=='checkpoint';i++)a.equal(step(g),'miss');
  a.equal(E.draw(()=>.8).tone,'miss');
 }
});
t('early bonus suppresses guarantee; normal odds and physical paylines unchanged',()=>{
 let roll=0;const g=E.create(()=>roll);g.deposit();a.equal(step(g),'big');roll=.8;while(g.read().spins<9)a.equal(step(g),'miss');
 a.equal(g.read().big+g.read().reg,1);a.equal(g.read().spins,9);a.equal(E.config.bigOdds,27.31);a.equal(E.config.regOdds,43.98);
});
t('replays count as real spins, but never a BIG/REG; ninth guarantee not linked to actual cash spending',()=>{
 let roll=.8,n=0;const g=E.create(()=>{n++;return n%3===2?0:n===1?.8:roll;});g.deposit();
 // use a deterministic sequence guaranteed to generate eight replays.
 const batch=[];for(let i=0;i<8;i++)batch.push(.8,0,.3);batch.push(.9,.3);
 const h=E.create(()=>batch.shift()??.8);h.deposit();for(let i=0;i<8;i++)a.equal(step(h),'replay');a.equal(h.read().cashSpent,1000);a.equal(step(h),'reg');a.equal(h.read().spins,9);a.equal(h.read().cashSpent,1000);a.equal(h.read().reg,1);
});
