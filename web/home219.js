/* Chapter 4: quiet, offline return coda. No stream overlay or public counters. */
(()=>{'use strict';
 const base={mode:'room',speaker:'',line:'',music:'',cut:false,section:'offline-return'};
 const rows=[
  ['return','工事現場の夕焼けから帰り道へ切り替わる',2180,'home'],
  ['home','夕方の玄関に荷物を置く',2820,'seat'],
  ['seat','夕暮れの畳の部屋、座椅子に腰を下ろす',0,null]
 ];
 window.isHome219=k=>/^work219-(thought|return|home|seat)$/.test(k);
 window.applyHome219=packs=>{
  const p=packs[4]?.states;if(!p?.['work217-4'])return;
  p['work217-4'].next='work219-thought';
  p['work219-thought']={...base,speaker:'ゆい',line:'でも、みるくの活動費のため',art:'work217-4',artAlt:'最後のがらを袋に詰めるゆい',music:'work',voice:'work219-thought',work219Thought:true,next:'work219-return'};
  for(const [k,alt,duration,next] of rows)p['work219-'+k]={...base,home219:k,art:'work219-'+k,artAlt:alt,duration,motion:k==='return'?{from:1.047,to:1}:k==='home'?{from:1,to:1.019}:{from:1.018,to:1,settle:1400},...(next?{next:'work219-'+next}:{})};
 };
 window.Home219=window.OfflineCinematic;
})();

/* The room stays offline. The existing foreground clock begins after the chair CG is ready. */
window.isRoom221=key=>/^room221-[1-4]$/.test(key);
window.applyRoom221=packs=>{
 const states=packs[4]?.states,chair=states?.['work219-seat'];if(!chair)return;
 chair.duration=1000;chair.next='room221-1';
 ['マジで今日はハードだった','こんな日だけど配信しなきゃ','さぁ始めようか','ワタシのみるくを'].forEach((line,i)=>{
  const k='room221-'+(i+1);
  states[k]={mode:'room',room221:i+1,section:'offline-room',speaker:'おじさん',line,displayLines:[line],voice:k,music:'',cut:false,
   art:i<2?'work219-seat':'work221-screen',artAlt:i<2?'夕暮れ、畳の座椅子で息をつく':'暮れた部屋、モニターの前で手をキーボードに置く',
   ...(i<3?{next:'room221-'+(i+2)}:{})};
 });
};
