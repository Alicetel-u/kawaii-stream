/* Stage 2/3 inter-story: scene art + lines only (Yuki 2026-12-23).
   No choices, no skills, no race-screen comment banter before the story.
   Pause at the stage gate, show art + lines (irodori voice), resume
   immediately with no countdown. */
(()=>{
 'use strict';
 const A1='race182-stage2-a1',A2='race182-stage2-a2',B1='race182-stage3-b1',B2='race182-stage3-b2';
 const A=(lead)=>[
  ...(lead>=0?[
   {art:A1,alt:'ゴールテープを切ってドヤ顔のみるく',voice:'a-win-1',line:'はい、みるくの勝ち！ 続きは夢の中でね♡'},
   {art:A1,voice:'a-win-2',line:'……え、切り抜き？'}
  ]:[
   {art:A1,alt:'ゴールテープを切ってドヤ顔のみるく',voice:'a-lose-1',line:'……負けは負け。牛舎ちゃん、チュキチュキ♡'},
   {art:A1,voice:'a-lose-2',line:'はやっ！？ もう！？'}
  ]),
  {art:A1,voice:'a-1',line:'チュキチュキの人じゃない！ みるくは、みるく！'},
  {art:A1,voice:'a-2',line:'ふふん、見た？ これがみるくの実力♡'},
  {art:A1,voice:'a-3',line:'昨日の話は、もう終わり！ 今日のみるくを見て！'},
  {art:A2,alt:'コックピットで焦るみるく',voice:'a-4',line:'倍って何！？ ……まあ、負けなきゃいいだけだし？'},
  {art:A2,voice:'a-5',line:'いいよ、やってあげる。次はもっと速いから、置いてかれても泣かないでね♡'},
  {art:A2,voice:'a-6',line:'ただし！ 負けたら、昨日の切り抜きは忘れること！ 約束！'},
  {art:A2,voice:'a-7',line:'……聞こえてるからね！？ 行くよ、ステージ2！'},
  {art:A2,voice:'finish-2',line:'行くよ！'}
 ];
 const B=(lead)=>[
  ...(lead>=0?[
   {art:B1,alt:'ピットインで固まるみるく',dim:true,voice:'b-win-1',line:'はい、2連勝！ もう昨日の話はおしまい！'},
   {art:B1,dim:true,voice:'b-win-2',line:'まだって何！？'}
  ]:[
   {art:B1,alt:'ピットインで固まるみるく',dim:true,voice:'b-lose-1',line:'うぅ……約束は約束。牛舎ちゃん、チュキチュキ♡'},
   {art:B1,dim:true,voice:'b-lose-2',line:'もう切り抜かないでってば！'}
  ]),
  {art:B1,dim:true,voice:'b-1',line:'……全部、消す？'},
  {art:B1,dim:true,voice:'b-2',line:'ねえ、今のコメント……誰？'},
  {art:B1,dim:true,voice:'b-3',line:'……っ、脅してるつもり？'},
  {art:B2,alt:'スタートラインで決意するみるく',voice:'b-4',line:'……いいよ。受ける'},
  {art:B2,voice:'b-5',line:'だって、牛舎ちゃんがついてるもん。ね？'},
  {art:B2,voice:'b-6',line:'じゃあ最後のレース、行くよ。負けたらチュキチュキ、勝ったら全部おしまい！'},
  {art:B2,voice:'finish-3',line:'絶対、勝つ！'}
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
  const box=el('button','ri-box');box.type='button';
  const name=el('span','ri-name','みるく'),line=el('span','ri-line'),next=el('span','ri-next','▼');
  box.append(name,line,next);
  root.append(img,box);
  host.append(root);
  return {root,img,box,name,line};
 }
 function runBeats(host,label,beats,onDone){
  const {root,img,box,name,line}=overlay(host,label);
  let i=0,finished=false;
  function render(){
   const b=beats[i];
   root.classList.toggle('ri-dim',!!b.dim);
   if(b.art){const src=(window.RACE182_INTERSTORY_ART||{})[b.art]||('art/'+b.art+'.webp');
    if(img.dataset.art!==b.art){img.dataset.art=b.art;img.src=src;img.alt=b.alt||'配信中のみるく';
     img.classList.remove('ri-slide');void img.offsetWidth;img.classList.add('ri-slide');}
    img.hidden=false;}
   else img.hidden=true;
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
  return runBeats(host,'ステージ'+stage+'中間ストーリー',(stage===2?A:B)(lead||0),onDone);
 }
 function showFinale({host,onDone}){
  return runBeats(host,'レース後',[
   {art:B2,alt:'スタートラインで決意するみるく',voice:'finale-1',line:'勝った……？ ねえ、切り抜きは？'},
   {art:B2,dim:true,speaker:'　',line:'約束は守る。でも、最後にもう1つだけ'},
   {art:B2,voice:'finale-2',line:'まだあるの！？'}
  ],onDone);
 }
 window.Race182Interstory={show,showFinale};
})();
