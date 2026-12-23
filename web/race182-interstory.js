/* Stage 2/3 inter-story: scene art + lines + comments (Yuki 2026-12-23).
   No choices, no skills, no race-screen comment banter before the story;
   comments appear on the scene art as part of the story beats.
   Pause at the stage gate, show art + lines (irodori voice), resume
   immediately with no countdown. */
(()=>{
 'use strict';
 const A1='race182-stage2-a1',A2='race182-stage2-a2',B1='race182-stage3-b1',B2='race182-stage3-b2';
 const A=[
  {art:A1,alt:'ゴールテープを切ってドヤ顔のみるく',voice:'a-win-2',line:'……え、切り抜き？',big:['初見もち','昨日の切り抜きから来ました！']},
  {art:A1,voice:'a-1',line:'チュキチュキの人じゃない！ みるくは、みるく！',chat:[['ツン','切り抜き、伸びてるぞ'],['ハル','チュキチュキの人だｗ']]},
  {art:A1,gain:'+1,200',voice:'a-2',line:'ふふん、見た？ これがみるくの実力♡',chat:[['こむぎ','ドヤ顔かわいい'],['らむね','もう一回レースしよ♡']]},
  {art:A2,alt:'コックピットで焦るみるく',voice:'a-5',line:'いいよ、やってあげる。次はもっと速いから、置いてかれても泣かないでね♡'},
  {art:A2,voice:'a-6',line:'ただし！ 負けたら、昨日の切り抜きは忘れること！ 約束！',chat:[['ハル','忘れるわけないｗ']]},
  {art:A2,voice:'finish-2',line:'行くよ！'}
 ];
 const B=[
  {art:B1,alt:'ピットインで固まるみるく',dim:true,voice:'b-serious',line:'……みんな、急に本気じゃん',big:['ツン','最後だ。牛舎みんなで本気でかかる'],chat:[['すず','手加減なし'],['こむぎ','逃がさないよ']]},
  {art:B1,dim:true,voice:'b-4',line:'……いいよ。受ける',chat:[['らむね','みるくも本気出して♡'],['もち','最後まで見る！']]},
  {art:B2,alt:'スタートラインで決意するみるく',voice:'b-bokko',line:'ぼっこぼっこにしてやんよ！'}
 ];
 function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;}
 let voiceAudio=null;
 function playVoice(id){
  try{if(localStorage.getItem('milku-novel.sound-off.v1')==='yes')return;}catch(e){}
  const src=id&&(window.RACE182_INTERSTORY_VOICE||{})[id];if(!src)return;
  try{voiceAudio?.pause();}catch(e){}
  voiceAudio=new Audio(src);voiceAudio.volume=.95;
  voiceAudio.play().catch(()=>{});
 }
 function stopVoice(){try{voiceAudio?.pause();}catch(e){}voiceAudio=null;}
 function overlay(host,label){
  const root=el('div','ri182');root.setAttribute('role','dialog');root.setAttribute('aria-label',label);
  const img=el('img','ri-art');img.alt='';
  const chat=el('div','ri-chat');
  const big=el('div','ri-big');
  const gain=el('div','ri-gain');
  const box=el('button','ri-box');box.type='button';
  const name=el('span','ri-name','みるく'),line=el('span','ri-line'),next=el('span','ri-next','▼');
  box.append(name,line,next);
  root.append(img,chat,big,gain,box);
  host.append(root);
  return {root,img,chat,big,gain,box,name,line};
 }
 function runBeats(host,label,beats,onDone){
  const {root,img,chat,big,gain,box,name,line}=overlay(host,label);
  let i=0,finished=false;
  function render(){
   const b=beats[i];
   root.classList.toggle('ri-dim',!!b.dim);
   if(b.art){const src=(window.RACE182_INTERSTORY_ART||{})[b.art]||('art/'+b.art+'.webp');
    if(img.dataset.art!==b.art){img.dataset.art=b.art;img.src=src;img.alt=b.alt||'配信中のみるく';
     img.classList.remove('ri-slide');void img.offsetWidth;img.classList.add('ri-slide');}
    img.hidden=false;}
   else img.hidden=true;
   chat.replaceChildren(...(b.chat||[]).map(([n,t])=>{const c=el('div','ri-c');c.append(el('b','',n),el('span','',t));return c;}));
   if(b.big){big.replaceChildren(el('b','',b.big[0]||'　'),el('span','',b.big[1]));big.hidden=false;}else big.hidden=true;
   gain.textContent=b.gain?('登録者 '+b.gain):'';gain.hidden=!b.gain;
   name.textContent=b.speaker===undefined?'みるく':b.speaker;
   line.textContent=b.line||'';
   playVoice(b.voice);
  }
  render();
  box.onclick=()=>{
   i++;
   if(i>=beats.length){if(finished)return;finished=true;stopVoice();root.remove();onDone?.();}
   else render();
  };
  return {destroy(){stopVoice();root.remove();}};
 }
 function show({host,stage,lead,onDone}){
  return runBeats(host,'ステージ'+stage+'中間ストーリー',stage===2?A:B,onDone);
 }
 window.Race182Interstory={show};
})();
