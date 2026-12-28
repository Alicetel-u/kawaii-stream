/* Transition-only controller. Story state (including health) is supplied on
   every entry; no timers or outcomes are persisted or recalculated here. */
window.makeHeartUI62=({root,overlay,paid,by,audio,navigate})=>{
 let active=0, timers=[], advance=null, audioDone=null, lifeEffectIds=[0,0];
 const status=['ピンク','紫','黒いもや','黒くひび割れ','砕けた'];
 const path=(actor,i)=>'battle-assets/heart62-'+actor+'-'+i+'.webp';
 const actors=['milk','rino'];
 // Each authored reply uses a scene-specific original portrait. The first
 // round's public reply uses a separate artwork, never an underlying CG crop.
 const cutPath=(actor,cue)=>{
  if(cue===`col62-kiss-${actor==='milk'?'m':'r'}`)return `art/rev336/${actor}-kiss.webp?v=340`;
  const m=(typeof cue==='string')&&cue.match(actor==='milk'?/^col62-(r[23]-[abc])$/:/^col62-(r2)-r-([ab])$/);
  if(!m)return '';
  const key=actor==='milk'?m[1]:m[1]+'-'+m[2];
  return `art/rev336/${actor}-${key}.webp?v=340`;
 };
 const cutPortrait=(actor,call)=>{
  const img=by('heart-'+actor+'-cut336'),src=call&&cutPath(actor,call.cue);
  img.hidden=!src;if(src)img.src=src;else img.removeAttribute?.('src');return !!src;
 };
 const css=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 function clear(){
  ++active;timers.splice(0).forEach(clearTimeout);advance=null;audioDone=null;
  root.hidden=true;overlay.hidden=true;overlay.dataset.phase='';delete overlay.dataset.cut336;paid.hidden=true;paid.replaceChildren();
  const reply=by('heart-reply336');reply.hidden=true;reply.querySelector?.('img')?.removeAttribute?.('src');
  for(const actor of actors)cutPortrait(actor,null);
  by('heart-next-62').hidden=true;by('heart-clash-text-62').hidden=true;
  by('heart-vote-62').hidden=true;by('heart-reactions-62').replaceChildren();
  root.dataset.action='';delete root.dataset.result;delete root.dataset.cracking;delete root.dataset.hit335;
  for(const actor of actors){
   const frame=by('heart-'+actor+'-62');
   delete frame.dataset.lifeFx;
   frame.querySelector('.heart-shards72')?.replaceChildren();
  }
 }
 function update(hearts){
  for(const [i,actor] of actors.entries()){
   const frame=by('heart-'+actor+'-62'),img=frame.querySelector('img'),stage=hearts[i];
   frame.dataset.stage=String(stage);
   const src=path(actor,stage);if(img.getAttribute('src')!==src)img.src=src;
   img.alt=(actor==='milk'?'みるく':'リノ')+'のハート：'+status[stage];
  }
 }
 function present(state,next,key){
  clear();
  if(!state)return;
  const id=active,reduced=css();
  const later=(delay,fn)=>timers.push(setTimeout(()=>{if(active===id)fn();},delay));
  const lifeFx=(i,kind)=>{
   const frame=by('heart-'+actors[i]+'-62');
   const label=frame.querySelector('.heart-event79 b');
   if(label)label.textContent=kind==='heal'?'持ち直した！':'HIT!';
   delete frame.dataset.lifeFx;void frame.offsetWidth;
   frame.dataset.lifeFx=kind;
   const fxId=++lifeEffectIds[i];
   later(reduced?420:740,()=>{if(lifeEffectIds[i]===fxId)delete frame.dataset.lifeFx;});
  };
  // Real impact is the moment the two enlarged relics make contact.
  const strike=()=>{root.dataset.action='strike';delete root.dataset.hit335;};
  const contact=(kind='ordinary')=>{
   root.dataset.hit335='yes';
   if(kind==='final')audio?.heartClash?.();
   else audio?.heartHit?.();
   later(reduced?120:440,()=>{delete root.dataset.hit335;});
  };
  const release=()=>{if(root.dataset.action==='strike')root.dataset.action='';};
  const reveal=(el)=>{el.hidden=false;};
  const finish=()=>{
   if(typeof next!=='string')return;
   advance=next;
   const control=by('heart-next-62');
   control.setAttribute('aria-label',state.draw335?'同点。最終ラウンドをやり直す':state.kind==='clash'?'対決の結果を確認して次へ':'台詞を送る');
   reveal(control);
  };
  if(state.kind==='hud'||state.kind==='pick'){
   update(state.hearts);reveal(root);
   const pick=typeof key==='string'&&key.match(/^h62-clash-([abc])$/);
   if(pick){const reply=by('heart-reply336'),img=reply.querySelector?.('img');if(img){img.src=`art/rev336/milk-r1-${pick[1]}.webp?v=340`;reply.hidden=false;}}
   return;
  }
  update(state.hearts);reveal(root);
  if(state.kind==='pressure'){
   reveal(paid);
   state.paid.forEach((d,index)=>later(reduced?index*100:190+index*420,()=>{
    const row=document.createElement('li'),amount=document.createElement('strong'),name=document.createElement('span'),message=document.createElement('span');
    row.dataset.tier=String(index);amount.textContent=d.amount;name.textContent=d.name;message.textContent=d.text;
    row.append(amount,name,message);paid.append(row);update([state.steps[index],state.hearts[1]]);lifeFx(0,'hit');
    root.dataset.action='';void root.offsetWidth;root.dataset.action='pressure';
   }));
   return;
  }
  reveal(overlay);overlay.dataset.kind=state.kind;
  if(state.kind==='innerResult'){
   strike();overlay.dataset.phase='call';
   later(reduced?90:380,()=>{contact();update(state.hit);lifeFx(0,'hit');lifeFx(1,'hit');overlay.dataset.phase='result';});
   later(reduced?210:900,release);
   later(reduced?220:930,()=>{if(next)navigate(next);});
   return;
  }
  if(state.kind==='vote'){
   const ballot=by('heart-vote-62');
   ballot.dataset.result='';ballot.dataset.count='waiting';
   const title=by('heart-vote-title-62'), bar=by('heart-online-bar-62');
   const online=by('heart-online-62'),offline=by('heart-offline-62');
   const showScore=value=>{online.textContent=value+'％';offline.textContent=(100-value)+'％';bar.style.width=value+'%';};
   online.textContent='…';offline.textContent='…';bar.style.width='50%';title.textContent='投票集計中';
   overlay.dataset.phase='call';strike();
   later(reduced?30:380,()=>{
    contact();update(state.hit);lifeFx(state.target,'hit');overlay.dataset.phase='result';
   });
   later(reduced?200:900,release);
   later(reduced?230:990,()=>{
    overlay.dataset.phase='poll';ballot.dataset.count='rolling';reveal(ballot);
    if(!reduced)showScore(50);
   });
   if(!reduced){
    for(const [delay,portion] of [[1080,.14],[1230,.37],[1390,.59],[1510,.82]]){
     later(delay,()=>showScore(Math.round(50+(state.online-50)*portion)));
    }
   }
   later(reduced?370:1650,()=>{
    showScore(state.online);ballot.dataset.count='settled';title.textContent='結果発表！';
    ballot.dataset.result=state.online===state.offline?'tie':state.win?'online':'offline';
    audio?.pollLock?.();
   });
   later(reduced?560:2320,()=>{root.dataset.action='final';overlay.dataset.phase='collision';});
   if(state.draw335){
    // A draw is not a shattered opponent; both relics remain at equal
    // score. Show the 50/50 result and go back to the final choice only.
    if(!reduced)later(2830,()=>contact('final'));
    later(reduced?700:3060,()=>{
     overlay.dataset.phase='verdict';ballot.dataset.result='tie';
     title.textContent='DRAW！ 最終ラウンド再挑戦';
    });
    later(reduced?960:4230,finish);
    return;
   }
   const loser=state.win?1:0;
   if(!reduced)later(2830,()=>{
    contact('final');update(state.win?[state.hit[0],3]:[3,state.hit[1]]);
    root.dataset.cracking=actors[loser];
   });
   later(reduced?700:3060,()=>{
    delete root.dataset.cracking;
    if(!reduced){
     const fragments=by('heart-'+actors[loser]+'-62').querySelector('.heart-shards72');
     if(fragments)for(let i=0;i<8;i++)fragments.append(document.createElement('i'));
    }
    update(state.win?[state.hit[0],4]:[4,state.hit[1]]);
    root.dataset.result=actors[loser];overlay.dataset.phase='verdict';audio?.heartShatter?.();
    by('heart-vote-title-62').textContent=state.win?'次もオンラインコラボ！':state.online===state.offline?'同票：オフコラボを回避できず':'オフコラボへの票が多数';
   });
   later(reduced?960:4230,finish);
   return;
  }
  const clash=by('heart-clash-text-62'), milk=by('heart-clash-milk-62'),rino=by('heart-clash-rino-62');
  reveal(clash);const rinoSection=rino.closest?.('section')||rino.parentElement; rinoSection.hidden=!state.rino;
  const hasMilk=cutPortrait('milk',state.milk),hasRino=cutPortrait('rino',state.rino);
  if(hasMilk&&(!state.rino||hasRino))overlay.dataset.cut336=state.rino?'duo':'solo';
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
    contact();update(state.hit);lifeFx(0,'hit');lifeFx(1,'hit');overlay.dataset.phase=state.kiss?'kiss':'result';
    const comments=by('heart-reactions-62');
    for(const [name,text] of state.chat||[]){
     const row=document.createElement('li'),user=document.createElement('b'),message=document.createElement('span');
     user.textContent=name;message.textContent=text;row.append(user,message);comments.append(row);
    }
   }else overlay.dataset.phase='appeal';
  };
  if(state.kind==='clash'){later(reduced?100:1150,strike);later(reduced?280:2050,release);}
  later(reduced?180:state.kind==='clash'?1530:650,resolved);
  if(state.rebound)later(reduced?355:1960,()=>{
   update(state.rebound);lifeFx(0,'heal');
  });
  later(reduced?(state.rebound?820:300):state.kind==='clash'?(state.rebound?2750:2350):1050,()=>{motionDone=true;maybe();});
  later(11000,()=>{audioDone?.();});
 }
 by('heart-next-62').addEventListener('click',()=>{
  if(!advance)return;
  const next=advance;advance=null;navigate(next);
 });
 return {present,clear,audioStopped:()=>audioDone?.(),preload(){for(const actor of actors)for(let i=0;i<5;i++){const img=new Image();img.src=path(actor,i);}}};
};
