(() => {
 const scenes=[
  {group:'第1試合クリア',art:'story-relief.webp',index:1,line:'はいっ、荒らしはブロック！ これでやっと、いつもの配信に……'},
  {group:'第1試合クリア',art:'wave-saved.webp',index:2,comment:'牛舎「消える前に保存しといた」',line:'保存って……さっきの声、消したからセーフじゃなかったの！？'},
  {group:'第1試合クリア',art:'story-raid.webp',index:3,comment:'「切り抜きから来ました」',line:'うそ、もう切り抜きから来てる！ こっちまで飛んでくるの早すぎ！'},
  {group:'第2試合クリア',art:'story-plea.webp',index:1,line:'切り抜きから人が来てる……。\n牛舎のみんな、絶対見に行かなくていいからね！'},
  {group:'第2試合クリア',art:'wave-viral.webp',index:2,comment:'牛舎「え、どの動画？」「見てくる」',line:'なんで今ので切り抜きの再生数が伸びるの！？ 見に行くなって言ったじゃん！',count:true},
  {group:'第2試合クリア',art:'story-headline.webp',index:3,comment:'【速報】みるく、同棲確定！？',line:'「男の声がした」が、なんで「同棲確定」になるの！？ 元の切り抜き、どこ！？'},
  {group:'ボス襲来',art:'story-boss.webp',comment:'赤い予告円から逃げて、爆発のあとに反撃！',line:'見つけた。ここから全部広がってたんだ。その切り抜き、ここで止める！'},
  {group:'炎上鎮火',art:'story-cool.webp',index:1,total:2,comment:'牛舎「で、今日なにやるの？」',line:'……あ、「今日なにやるの？」だって。やっと、いつもの牛舎に戻った。'},
  {group:'炎上鎮火',art:'wave-clear.webp',index:2,total:2,line:'おまたせ、牛舎！ さっき言いかけたやつ、聞いてくれる？'},
 ];
 const preload=scenes.map(s=>{const i=new Image();i.src=s.art;return i;});
 function formatLine(el,text){
  const keep=/^(?:いつもの|ブロック|配信に|配信|切り抜き|牛舎|同棲確定|再生|聞いてくれる)$/;
  el.textContent='';
  for(const part of text.split(/(いつもの|ブロック|配信に|配信|切り抜き|牛舎|同棲確定|再生|聞いてくれる)/)){
   if(!part)continue;
   if(keep.test(part)){const word=document.createElement('span');word.className='line-keep';word.textContent=part;el.append(word);}
   else el.append(part);
  }
 }
 function make(stage,root,onAdvance){
  const el=s=>root.querySelector(s);
  const art=el('.wave-shot'),cue=el('.wave-cue'),line=el('.wave-line'),comment=el('.wave-comment'),meter=el('.wave-count'),
        dots=el('.wave-dots'),flow=el('.wave-flow'),advance=el('.wave-advance');
  advance.addEventListener('click',onAdvance);
  let scene=0,lastCount=-1;
  function reset(){scene=0;lastCount=-1;root.hidden=true;delete stage.dataset.story;}
  function render(s){
   if(!s.scene){if(scene)reset();return;}
   const script=scenes[s.scene-1];
   if(scene!==s.scene){
    scene=s.scene;lastCount=-1;
    art.src=preload[scene-1].src;cue.textContent=script.group;formatLine(line,script.line);
    comment.textContent=script.comment||'';comment.hidden=!script.comment;
    meter.hidden=!script.count;dots.replaceChildren();
    if(script.index)for(let i=1;i<=(script.total||3);i++){
      const dot=document.createElement('i');dot.dataset.current=i===script.index?'yes':'no';dots.append(dot);
    }
    root.dataset.act=scene;stage.dataset.story=scene;root.hidden=false;
    root.getAnimations?.().forEach(a=>{a.currentTime=0;});
    art.getAnimations?.().forEach(a=>{a.currentTime=0;});
   }
   flow.style.transform='scaleX('+Math.min(1,s.sceneClock/window.Survival.STORY_SECONDS[scene-1])+')';
   if(script.count){
    const p=Math.min(1,s.sceneClock/2.7);
    const count=Math.floor(38+p*p*12450);
    if(count!==lastCount){lastCount=count;meter.textContent=count.toLocaleString('ja-JP')+' 再生';}
   }
  }
  return {render,reset};
 }
 window.WaveStory={make};
})();
