/* Transition-only controller. Story state (including health) is supplied on
   every entry; no timers or outcomes are persisted or recalculated here. */
window.makeHeartUI62=({root,overlay,paid,by,audio,navigate})=>{
 let active=0, timers=[], advance=null, audioDone=null;
 const status=['ピンク','紫','黒いもや','黒くひび割れ','砕けた'];
 const path=(actor,i)=>'battle-assets/heart62-'+actor+'-'+i+'.webp';
 const actors=['milk','rino'];
 const css=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 function clear(){
  ++active;timers.splice(0).forEach(clearTimeout);advance=null;audioDone=null;
  root.hidden=true;overlay.hidden=true;overlay.dataset.phase='';paid.hidden=true;paid.replaceChildren();
  by('heart-next-62').hidden=true;by('heart-clash-text-62').hidden=true;
  by('heart-vote-62').hidden=true;by('heart-reactions-62').replaceChildren();
  root.dataset.action='';delete root.dataset.result;
 }
 function update(hearts){
  for(const [i,actor] of actors.entries()){
   const frame=by('heart-'+actor+'-62'),img=frame.querySelector('img'),stage=hearts[i];
   frame.dataset.stage=String(stage);
   const src=path(actor,stage);if(img.getAttribute('src')!==src)img.src=src;
   img.alt=(actor==='milk'?'みるく':'リノ')+'のハート：'+status[stage];
  }
 }
 function present(state,next){
  clear();
  if(!state)return;
  const id=active,reduced=css();
  const later=(delay,fn)=>timers.push(setTimeout(()=>{if(active===id)fn();},delay));
  const reveal=(el)=>{el.hidden=false;};
  const finish=()=>{advance=next;reveal(by('heart-next-62'));};
  if(state.kind==='hud'||state.kind==='pick'){
   update(state.hearts);reveal(root);return;
  }
  update(state.hearts);reveal(root);
  if(state.kind==='pressure'){
   reveal(paid);
   state.paid.forEach((d,index)=>later(reduced?index*100:190+index*420,()=>{
    const row=document.createElement('li'),amount=document.createElement('strong'),name=document.createElement('span'),message=document.createElement('span');
    amount.textContent=d.amount;name.textContent=d.name;message.textContent=d.text;
    row.append(amount,name,message);paid.append(row);update([state.steps[index],state.hearts[1]]);
    root.dataset.action='';void root.offsetWidth;root.dataset.action='pressure';
   }));
   return;
  }
  reveal(overlay);overlay.dataset.kind=state.kind;
  if(state.kind==='vote'){
   const ballot=by('heart-vote-62');reveal(ballot);
   ballot.dataset.result='';by('heart-online-62').textContent='…';by('heart-offline-62').textContent='…';
   by('heart-online-bar-62').style.width='50%';by('heart-vote-title-62').textContent='みんな、どっちが見たい？';
   later(reduced?100:850,()=>{
    by('heart-online-62').textContent=state.online+'％';by('heart-offline-62').textContent=state.offline+'％';
    by('heart-online-bar-62').style.width=state.online+'%';ballot.dataset.result=state.win?'online':'offline';
   });
   later(reduced?300:1460,()=>{root.dataset.action='final';overlay.dataset.phase='collision';});
   later(reduced?440:2050,()=>{
    const loser=state.win?1:0;
    update(state.win?[state.hearts[0],4]:[4,state.hearts[1]]);
    root.dataset.result=actors[loser];overlay.dataset.phase='verdict';audio?.heartHit?.();
    by('heart-vote-title-62').textContent=state.win?'次もオンラインコラボ！':'オフコラボへの票が多数';
   });
   later(reduced?500:3210,finish);
   return;
  }
  const clash=by('heart-clash-text-62'), milk=by('heart-clash-milk-62'),rino=by('heart-clash-rino-62');
  reveal(clash);rino.parentElement.hidden=!state.rino;
  milk.textContent=state.milk.text;if(state.rino)rino.textContent=state.rino.text;
  overlay.dataset.phase='call';
  let motionDone=false,spokenDone=false;
  const maybe=()=>{if(id===active&&motionDone&&spokenDone)finish();};
  audioDone=()=>{if(id!==active)return;spokenDone=true;audioDone=null;maybe();};
  const startAudio=()=>{
   if(id!==active)return;
   if(audio?.playDuel)audio.playDuel([state.milk.cue,state.rino?.cue].filter(Boolean),()=>audioDone?.());
   else audioDone?.();
  };
  later(reduced?0:140,startAudio);
  const resolved=()=>{
   if(state.kind==='clash'){
    update(state.hit);overlay.dataset.phase=state.kiss?'kiss':'result';
    const comments=by('heart-reactions-62');
    for(const [name,text] of state.chat||[]){const el=document.createElement('li');el.textContent=name+'：'+text;comments.append(el);}
   }else overlay.dataset.phase='appeal';
  };
  if(state.kind==='clash')later(reduced?100:1150,()=>{root.dataset.action='strike';overlay.dataset.phase='impact';audio?.heartHit?.();});
  later(reduced?180:state.kind==='clash'?1530:650,resolved);
  later(reduced?300:state.kind==='clash'?2350:1050,()=>{motionDone=true;maybe();});
  later(11000,()=>{audioDone?.();});
 }
 by('heart-next-62').addEventListener('click',()=>{
  if(!advance)return;
  const next=advance;advance=null;navigate(next);
 });
 return {present,clear,audioStopped:()=>audioDone?.(),preload(){for(const actor of actors)for(let i=0;i<5;i++){const img=new Image();img.src=path(actor,i);}}};
};
