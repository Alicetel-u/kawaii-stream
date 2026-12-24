/* Stage 2/3 inter-story: scene art + lines + comments (Yuki 2026-12-23).
   No choices, no skills, no race-screen comment banter before the story;
   comments appear on the scene art as part of the story beats.
   Pause at the stage gate, show art + lines (irodori voice), resume
   immediately with no countdown. */
(()=>{
 'use strict';
 const A1='race182-stage2-a1',A2='race182-stage2-a2',B1='race182-stage3-b1',B2='race182-stage3-b2';
 const A=[
  {art:A1,alt:'ゴールテープを切ってドヤ顔のみるく',voice:'a-win-2',line:'……え、切り抜き？',chat:[['初見もち','昨日の切り抜きから来ました！']]},
  {art:A1,voice:'a-1',line:'チュキチュキの人じゃない！ みるくは、みるく！',chat:[['ツン','切り抜き、伸びてるぞ'],['ハル','チュキチュキの人だｗ']]},
  {art:A2,alt:'コックピットで焦るみるく',voice:'a-promise-214',line:'負けたら、昨日の配信は忘れること！ 約束',chat:[['ハル','忘れるわけないｗ']]}
 ];
 const B=[
  {art:B1,alt:'ピットインで固まるみるく',dim:true,voice:'b-serious',line:'……みんな、急に本気じゃん',chat:[['ツン','最後だ。牛舎みんなで本気でかかる'],['すず','手加減なし'],['こむぎ','逃がさないよ']]},
  {art:B1,dim:true,voice:'b-4',line:'……いいよ。受ける',chat:[['らむね','みるくも本気出して♡'],['もち','最後まで見る！']]},
  {art:B2,alt:'スタートラインで決意するみるく',voice:'b-bokko',line:'ぼっこぼっこにしてやんよ！'}
 ];
 function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;}
 function overlay(host,label){
  const root=el('div','ri182');root.setAttribute('role','dialog');root.setAttribute('aria-label',label);
  const img=el('img','ri-art');img.alt='';
  const rail=el('aside','ri-chat');rail.setAttribute('aria-label','配信コメント');
  const header=el('div','ri-chat-head','配信コメント');header.setAttribute('aria-hidden','true');
  const live=el('i','ri-live-mark');header.prepend(live);
  const chat=el('ul','ri-chat-list');rail.append(header,chat);
  const gain=el('div','ri-gain');
  // A nested <section> is a fullscreen scene under #game, not a dialogue frame.
  const box=el('div','ri-box');box.setAttribute('role','group');box.setAttribute('aria-label','みるくの台詞');box.setAttribute('aria-live','polite');
  const name=el('span','ri-sr','みるく'),line=el('span','ri-line'),next=el('img','ri-next');
  next.src='battle-assets/advance-milk76.webp';next.alt='';next.draggable=false;
  box.append(name,line,next);
  root.append(img,rail,gain,box);
  host.append(root);
  return {root,img,chat,gain,box,name,line};
 }
 function runBeats(host,label,beats,onDone,initiallyPaused,isMuted,stage){
  const {root,img,chat,gain,box,name,line}=overlay(host,label);
  let i=0,finished=false,paused=!!initiallyPaused,voice=null,phase='reading',hold=0,elapsed=0,remaining=0,readTime=0,quietFor=0,previousTime=0;
  const flag=window.makeRace215Flag?.(host,stage);let leaving=false;
  let timer=0,last=performance.now(),generation=0;
  const stop=()=>{++generation;if(voice){voice.onended=voice.onerror=null;try{voice.pause()}catch{}voice=null;}};
  const muted=()=>{try{return isMuted?.()||localStorage.getItem('milku-novel.sound-off.v1')==='yes'}catch{return false}};
  function reading(){stop();phase='reading';remaining=Math.max(500,readTime-elapsed);}
  function startVoice(){
   if(!voice||paused||finished)return;const ticket=generation;
   try{voice.play()?.catch(()=>{if(ticket===generation&&!paused&&!finished)reading()})}
   catch{if(ticket===generation)reading()}
  }
  function begin(b){
   stop();elapsed=quietFor=previousTime=0;readTime=Math.max(1550,Math.min(5200,780+Array.from(b.line||'').length*105+(b.chat?.length||0)*180));
   hold=b===beats[beats.length-1]?440:340;phase='reading';remaining=readTime;
   const src=b.voice&&(window.RACE182_INTERSTORY_VOICE||{})[b.voice];if(!src||muted()||typeof Audio!=='function')return;
   try{voice=new Audio(src);voice.volume=.95;phase='voice';const ticket=generation;
    voice.onended=()=>{if(ticket!==generation||finished)return;phase='hold';remaining=Math.max(hold,readTime*.64-elapsed);};
    voice.onerror=()=>{if(ticket===generation&&!finished)reading()};startVoice();
   }catch{reading()}
  }
  function destroy(){if(finished)return;finished=true;clearTimeout(timer);stop();flag?.destroy();root.remove()}
  function next(){if(++i!==beats.length){render();return}leaving=true;stop();
   const done=()=>{destroy();onDone?.()};
   if(flag)flag.play('out',()=>{root.hidden=true},done);else done();
  }
  function tick(){if(finished||paused)return;const n=performance.now(),dt=Math.max(0,Math.min(250,n-last));last=n;elapsed+=dt;
   if(phase==='voice'&&voice){if(muted())reading();else{const t=Number(voice.currentTime)||0;if(t>previousTime+.008){previousTime=t;quietFor=0}else quietFor+=dt;
    // No duration cap on a playing take. An offline/blocked decoder must not stall a silent scene forever.
    if(quietFor>6500)reading();}}
   else{remaining-=dt;if(remaining<=0)next()}
   if(!finished&&!paused&&!leaving)timer=setTimeout(tick,75)
  }
  function setPaused(value){value=!!value;if(value===paused||finished)return;paused=value;flag?.setPaused(value);clearTimeout(timer);last=performance.now();
   if(value){if(phase==='voice'){try{voice?.pause()}catch{}}}
   else if(!leaving&&!root.hidden){if(phase==='voice')startVoice();timer=setTimeout(tick,75)}
  }
  function render(){
   const b=beats[i];
   root.classList.toggle('ri-dim',!!b.dim);
   if(b.art){const src=(window.RACE182_INTERSTORY_ART||{})[b.art]||('art/'+b.art+'.webp');
    if(img.dataset.art!==b.art){img.dataset.art=b.art;img.src=src;img.alt=b.alt||'配信中のみるく';
     img.classList.remove('ri-slide');void img.offsetWidth;img.classList.add('ri-slide');}
    img.hidden=false;}
   else img.hidden=true;
   const rows=b.chat||[];
   chat.parentElement.hidden=rows.length===0;
   chat.replaceChildren(...rows.map(([n,t])=>{
    const c=el('li','ri-c'), id=Array.from(n).reduce((sum,ch)=>sum+ch.codePointAt(0),0);
    c.dataset.ink=String(id%3);c.append(el('b','ri-fan',n),el('span','ri-comment',t));return c;
   }));
   gain.textContent=b.gain?('登録者 '+b.gain):'';gain.hidden=!b.gain;
   name.textContent=b.speaker===undefined?'みるく':b.speaker;
   line.textContent=b.line||'';
   begin(b);
  }
  const reveal=()=>{root.hidden=false;render();last=performance.now();if(!paused)timer=setTimeout(tick,75)};
  if(flag){root.hidden=true;flag.setPaused(paused);flag.play('in',reveal)}else reveal();
  return {destroy,setPaused};
 }
 function show({host,stage,lead,onDone,initiallyPaused=false,isMuted}){
  return runBeats(host,'ステージ'+stage+'中間ストーリー',stage===2?A:B,onDone,initiallyPaused,isMuted,stage);
 }
 window.Race182Interstory={show};
})();
