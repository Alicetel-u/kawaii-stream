/* Build Chapter 1's online-collab encounter. Save keys carry the path, not a
   temporary score, so refreshing between moves preserves the final verdict. */
window.applyCollab50=(packs,data=window.milkCollab50)=>{
 if(!data||data.rounds.length!==3||data.rounds.some(r=>r.options.length!==3))return;
 const s=packs[1].states;
 const speech=window.collab56Speech||{};
 const timeouts=[
  'みるくちゃん？ ……私から訂正するね。会う予定はないです。',
  '……今ここで答えなくていいよ。次の企画はあとで考えよっか。',
  '予告は出さないでおくね。決まってから知らせよう。'
 ];
 const art={preflight:'collab51-preflight',entry:'collab50-open',echo:'collab50-echo',
  mix:'collab50-mix',standby:'c1-tatami',teaser:'collab55-thumbnail',win:'collab55-win',bad:'collab55-bad',daily:'collab55-room'};
 const word=(key,x,slot,next,voiceKey,extras={})=>{
  const mode=x.mode||'live', live=mode==='live';
  s[key]={art:art[slot],line:x.line,speaker:x.speaker,
   mood: slot==='bad'?'fail':slot==='echo'?'shock':slot==='win'?'joy':'relief',
   mode,next,collabUi:live?slot:'',chat:live?(x.chat||[]):undefined,
   voice:speech[voiceKey]?.[0]?.cue||(voiceKey==='opening-0'?'col50-opening-0':'col55-'+voiceKey), voicePages:speech[voiceKey], ...extras};
  if(live)s[key].music='battle';
 };
 const sceneKey=(round,path)=>'c1c-pick-'+(round+1)+'-'+(path||'start');
 const roundArt=['echo','mix','entry'];
 function finish(path,good){
  const base='c1c-'+(good?'win':'bad')+'-'+path;
  const lines=good?data.success:data.bad;
  lines.forEach((x,i)=>{
   const last=i===lines.length-1, slot=x.mode==='room'?'daily':good?'win':'bad';
   const next=last?(good?'advance':undefined):base+'-'+(i+1);
   word(base+'-'+i,x,slot,next,(good?'win':'bad')+'-'+i,
    { ...(good&&i===0?{gain:14200}:{}), ...(i===0?{collabVerdict:good?'win':'bad'}:{})});
   if(!good&&last)s[base+'-'+i].choices=[[x.retryLabel||'コラボ前からやり直す','c1-live-entry'],['タイトルへ','title']];
  });
  return base+'-0';
 }
 function round(r,path,sum){
  const k=sceneKey(r,path), setup=k+'-lead', row=data.rounds[r], slot=roundArt[r];
  word(setup,row.setup,slot,k,'setup-'+r,{chat:row.chat,collabPhase:r+1,collabTitle:row.title,
    ...(r===0&&!path?{vsRino:true}:{})});
  const late=path+'x', timeout='c1c-timeout-'+late;
  const timeoutNext=r===2?finish(late,sum>=data.scoring.passAt):round(r+1,late,sum);
  word(timeout,{speaker:'リノ',line:timeouts[r]},slot,timeoutNext,'timeout-'+r,
   {collabPhase:r+1,collabTitle:row.title,collabLate:true});
  const choices=row.options.map((op,i)=>{
   const nextPath=path+'abc'[i], first='c1c-reply-'+nextPath, second='c1c-return-'+nextPath;
   const next=r===2?finish(nextPath,sum+op.value>=data.scoring.passAt):round(r+1,nextPath,sum+op.value);
   const visual={collabPhase:r+1,collabTitle:row.title};
   word(first,op.reply,slot,second,'reply-'+r+'-'+i,visual);
   word(second,op.callback,r===0&&i===1?'standby':slot,next,'callback-'+r+'-'+i,visual);
   return [op.label,first];
  });
  s[k]={art:art[slot],mode:'live',speaker:'リノ',line:'',collabUi:slot,
   collabPhase:r+1,collabTitle:row.title,music:'battle',chat:row.chat,
   choices,collabTimeoutTo:timeout,choiceLook:{kind:'collab',rows:choices.map(([label])=>[0,'リノ',label])}};
  return setup;
 }
 const pre=round(0,'',0);
 data.opening.forEach((x,i)=>{
  const key=i===0?'c1-live-entry':'c1c-opening-'+i;
  const next=i===data.opening.length-1?pre:'c1c-opening-'+(i+1);
  const slot=x.mode==='room'?'preflight':x.teaser?'teaser':i>=3?'echo':'entry';
  word(key,x,slot,next,'opening-'+i);
 });
};
