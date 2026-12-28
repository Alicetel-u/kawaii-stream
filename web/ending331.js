/* Temporary final checkpoint: roll credits and return to the title. The roll
   can be moved to the real ending by changing only the attachment below. */
(()=>{
 'use strict';
 const KEY='next-stream324',FLAG='milku-novel.ending-clear.v1';
 const OPEN=1600,ROLL=21000,THANKS=4600,OUT=1300,TOTAL=OPEN+ROLL+THANKS+OUT;
 window.applyEnding331=packs=>{
  const p=packs[5]?.states;if(!p?.[KEY])return false;
  // Keep the exact endpoint key so saves at the former waiting card continue.
  p[KEY]={...p[KEY],nextStream245:false,ending331:true,music:'opening',art:'finale324-smile',artAlt:'エンドロール',next:'title'};
  return true;
 };
 function hasClear(storage){try{return storage.getItem(FLAG)==='yes'}catch{return false}}
 function writeClear(storage){try{storage.setItem(FLAG,'yes');return true}catch{return false}}
 function phaseAt(ms){return ms<OPEN?'opening':ms<OPEN+ROLL?'roll':ms<OPEN+ROLL+THANKS?'thanks':ms<TOTAL?'out':'done'}
 function mount({root,blocked=()=>false,done,raf=requestAnimationFrame,caf=cancelAnimationFrame,now=()=>performance.now()}){
  const track=root.querySelector('.ending331-track');let elapsed=0,last=now(),id=0,alive=true,previous='';
  root.hidden=false;root.dataset.phase='opening';
  const display=()=>{
   const phase=phaseAt(elapsed);
   if(phase!==previous){root.dataset.phase=phase;previous=phase;}
   const t=Math.max(0,Math.min(1,(elapsed-OPEN)/ROLL));
   const h=root.clientHeight||800,th=track.scrollHeight||1000;
   track.style.transform='translate3d(0,'+(h-(h+th)*t)+'px,0)';
   root.style.setProperty('--ending331-thanks-alpha',phase==='thanks'?Math.min(1,(elapsed-OPEN-ROLL)/900):phase==='out'?Math.max(0,1-(elapsed-OPEN-ROLL-THANKS)/OUT):'0');
   if(elapsed>=TOTAL){alive=false;done();return;}
  };
  function tick(ts){if(!alive)return;const delta=Math.max(0,Math.min(100,ts-last));last=ts;if(!blocked())elapsed+=delta;display();if(alive)id=raf(tick);}
  display();id=raf(tick);
  return {destroy(){alive=false;caf(id);root.hidden=true;delete root.dataset.phase;root.style.removeProperty('--ending331-thanks-alpha');},get elapsed(){return elapsed;}};
 }
 window.Ending331={KEY,FLAG,OPEN,ROLL,THANKS,OUT,TOTAL,hasClear,writeClear,phaseAt,mount};
})();
