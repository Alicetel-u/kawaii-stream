/* Stage 2/3 inter-story overlay. No countdown on resume (Yuki 2026-12-23). */
(()=>{
 'use strict';
 const SKILLS=[
  {id:'heart',name:'ハートのお守り',desc:'怒りが1つ減る',mod:{angerDelta:-1}},
  {id:'break',name:'ブレイク上手',desc:'着地後の無敵が長くなる',mod:{smashInvuln:.45}},
  {id:'speed',name:'スピードスター',desc:'空中加速が少し速くなる',mod:{playerAirBonus:4}},
  {id:'mud',name:'泥よけブーツ',desc:'泥の減速が半分になる',mod:{mudMul:.5}},
  {id:'smash',name:'コメント粉砕',desc:'スマッシュ無敵が長くなる',mod:{smashInvuln:.7}},
  {id:'cheer',name:'応援の声',desc:'ハート回復がもう1回使える',mod:{heartExtra:1}},
  {id:'focus',name:'集中モード',desc:'怒りが溜まりにくくなる',mod:{angerEvery:2}},
  {id:'observe',name:'ライバル観察',desc:'ライバルが少し遅くなる',mod:{rivalSlow:.97}}
 ];
 let lastCombo='';
 function pickSkills(strong){
  for(let t=0;t<20;t++){
   const pool=SKILLS.slice();
   if(strong)pool.sort(()=>Math.random()-.5),pool.sort((a,b)=>(b.mod.smashInvuln||0)-(a.mod.smashInvuln||0));
   const picked=[];
   while(picked.length<3){const i=Math.floor(Math.random()*pool.length);picked.push(pool.splice(i,1)[0]);}
   const key=picked.map(s=>s.id).sort().join(',');
   if(key!==lastCombo){lastCombo=key;return picked;}
  }
  return SKILLS.slice(0,3);
 }
 const A=(lead)=>[
  ...(lead>=0?[
   {speaker:'みるく',voice:'a-win-1',line:'はい、みるくの勝ち！ 続きは夢の中でね♡',chat:[['すず','速すぎるｗｗｗ'],['ねむポテ','8888888'],['こむぎ','かっこよかった！']]},
   {speaker:'みるく',voice:'a-win-2',line:'……え、切り抜き？',big:['初見もち','昨日の切り抜きから来ました！']}
  ]:[
   {speaker:'みるく',voice:'a-lose-1',line:'……負けは負け。牛舎ちゃん、チュキチュキ♡',chat:[['もち','約束！ 約束！'],['ハル','録音したｗ'],['こむぎ','牛舎大勝利♡']]},
   {speaker:'みるく',voice:'a-lose-2',line:'はやっ！？ もう！？',big:['初見もち','今の切り抜き、もう上がってます！']}
  ]),
  {speaker:'みるく',voice:'a-1',line:'チュキチュキの人じゃない！ みるくは、みるく！',chat:[['ツン','切り抜き、伸びてるぞ'],['らむね','初見さんいっぱい♡'],['ハル','チュキチュキの人だｗ']]},
  {art:'race182-stage2-a1',alt:'ゴールテープを切ってドヤ顔のみるく',gain:'+1,200',speaker:'みるく',voice:'a-2',line:'ふふん、見た？ これがみるくの実力♡',chat:[['こむぎ','ドヤ顔かわいい'],['ツン','昨日の方がかわいかった'],['すず','切り抜きの再生数すごい']]},
  {art:'race182-stage2-a1',speaker:'みるく',voice:'a-3',line:'昨日の話は、もう終わり！ 今日のみるくを見て！',chat:[['らむね','もう一回レースしよ♡'],['もち','勝ったらチュキチュキなし、負けたら倍'],['ハル','倍って何ｗ']]},
  {art:'race182-stage2-a2',alt:'コックピットで焦るみるく',speaker:'みるく',voice:'a-4',line:'倍って何！？ ……まあ、負けなきゃいいだけだし？'},
  {art:'race182-stage2-a2',speaker:'みるく',voice:'a-5',line:'いいよ、やってあげる。次はもっと速いから、置いてかれても泣かないでね♡',chat:[['ツン','牛舎代表、行くぞ！'],['こむぎ','本気で行くよー！'],['ねむポテ','寝る前に勝つ']]},
  {art:'race182-stage2-a2',speaker:'みるく',voice:'a-6',line:'ただし！ 負けたら、昨日の切り抜きは忘れること！ 約束！',chat:[['ハル','忘れるわけないｗ'],['らむね','約束♡（守るとは言ってない）'],['すず','8888']]},
  {art:'race182-stage2-a2',speaker:'みるく',voice:'a-7',line:'……聞こえてるからね！？ 行くよ、ステージ2！'}
 ];
 const B=(lead)=>[
  ...(lead>=0?[
   {speaker:'みるく',voice:'b-win-1',line:'はい、2連勝！ もう昨日の話はおしまい！',chat:[['こむぎ','強すぎｗ'],['すず','切り抜き、また伸びてる'],['ツン','まだだ、まだ終わらん']]},
   {speaker:'みるく',voice:'b-win-2',line:'まだって何！？'}
  ]:[
   {speaker:'みるく',voice:'b-lose-1',line:'うぅ……約束は約束。牛舎ちゃん、チュキチュキ♡',chat:[['もち','2回目きた！'],['ハル','切り抜き確定'],['らむね','かわいい♡']]},
   {speaker:'みるく',voice:'b-lose-2',line:'もう切り抜かないでってば！'}
  ]),
  {speaker:'みるく',voice:'b-1',line:'……全部、消す？',big:['','最後に、もう1回だけ。勝てたら、切り抜きは全部消す'],chat:[['すず','誰？'],['ツン','名前出てない'],['こむぎ','こわいｗ']]},
  {art:'race182-stage3-b1',alt:'ピットインで固まるみるく',dim:true,speaker:'みるく',voice:'b-2',line:'ねえ、今のコメント……誰？',chat:[['ハル','IDも出てない'],['らむね','みるく、大丈夫？'],['ねむポテ','起きた']]},
  {art:'race182-stage3-b1',dim:true,speaker:'みるく',voice:'b-3',line:'……っ、脅してるつもり？',big:['','負けたら、明日の配信でも言ってもらう'],chat:[['ツン','受けるな'],['こむぎ','でも消えるなら……'],['すず','みるくが決めていいよ']]},
  {art:'race182-stage3-b2',alt:'スタートラインで決意するみるく',speaker:'みるく',voice:'b-4',line:'……いいよ。受ける',chat:[['こむぎ','みるく！'],['ツン','本気か'],['らむね','応援する♡']]},
  {art:'race182-stage3-b2',speaker:'みるく',voice:'b-5',line:'だって、牛舎ちゃんがついてるもん。ね？',chat:[['もち','ついてる！'],['ハル','勝たせる'],['すず','8888888'],['ねむポテ','寝ない']]},
  {art:'race182-stage3-b2',speaker:'みるく',voice:'b-6',line:'じゃあ最後のレース、行くよ。負けたらチュキチュキ、勝ったら全部おしまい！'}
 ];
 const CHOICES={
  2:[
   {label:'煽り返す',voice:'c2-1',line:'かかってきなさい♡',mod:{enemySpeedMul:1.05},skillRounds:2},
   {label:'可愛く誤魔化す',voice:'c2-2',line:'みるくをいじめないで♡',mod:{angerDelta:-1},skillRounds:1},
   {label:'無視して走る',voice:'c2-3',line:'……集中、集中',mod:{angerEvery:2,noHeart:true},skillRounds:1}
  ],
  3:[
   {label:'正面から受ける',voice:'c3-1',line:'逃げないから',mod:{},skillRounds:1,strong:true},
   {label:'条件を付ける',voice:'c3-2',line:'消すって、証拠見せて',mod:{enemySpeedMul:.95},skillRounds:1},
   {label:'リスナーに決めさせる',voice:'c3-3',line:'牛舎ちゃん、どうする？',mod:{heartHeal:2},skillRounds:1,vote:true}
  ]
 };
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
 function show({host,stage,lead,onDone}){
  const beats=(stage===2?A:B)(lead||0);
  const root=el('div','ri182');root.setAttribute('role','dialog');root.setAttribute('aria-label','ステージ'+stage+'中間ストーリー');
  const flood=el('div','ri-flood');
  ['もう一回！','切り抜ききた','88888','初見です','チュキチュキ♡','速すぎｗ','神回','牛舎大勝利'].forEach((t,i)=>{
   const c=el('span','ri-flood-c',t);c.style.top=(6+i*9)+'%';c.style.animationDelay=(i*.07)+'s';flood.append(c);
  });
  const img=el('img','ri-art');img.alt='';
  const chat=el('div','ri-chat');
  const big=el('div','ri-big');
  const gain=el('div','ri-gain');
  const box=el('button','ri-box');box.type='button';
  const name=el('span','ri-name'),line=el('span','ri-line'),next=el('span','ri-next','▼');
  box.append(name,line,next);
  const cards=el('div','ri-cards');cards.hidden=true;
  root.append(flood,img,chat,big,gain,box,cards);
  host.append(root);
  let i=-1,mods={},skillRounds=1,strong=false,finished=false;
  const merge=m=>{for(const [k,v] of Object.entries(m||{})){
   if(k==='angerDelta'||k==='heartExtra')mods[k]=(mods[k]||0)+v;
   else if(k==='enemySpeedMul'||k==='rivalSlow'||k==='mudMul')mods[k]=(mods[k]??1)*v;
   else if(k==='smashInvuln'||k==='playerAirBonus')mods[k]=(mods[k]||0)+v;
   else mods[k]=v;
  }};
  function renderBeat(){
   const b=beats[i];if(!b)return showChoices();
   root.classList.toggle('ri-dim',!!b.dim);
   if(b.art){const src=(window.RACE182_INTERSTORY_ART||{})[b.art]||('art/'+b.art+'.webp');if(img.dataset.art!==b.art){img.dataset.art=b.art;img.src=src;img.alt=b.alt||'配信中のみるく';img.classList.remove('ri-slide');void img.offsetWidth;img.classList.add('ri-slide');}img.hidden=false;}
   else img.hidden=true;
   chat.replaceChildren(...(b.chat||[]).map(([n,t])=>{const c=el('div','ri-c');c.append(el('b','',n),el('span','',t));return c;}));
   if(b.big){big.replaceChildren(el('b','',b.big[0]||'　'),el('span','',b.big[1]));big.hidden=false;}else big.hidden=true;
   gain.textContent=b.gain?('登録者 '+b.gain):'';gain.hidden=!b.gain;
   name.textContent=b.speaker||'';line.textContent=b.line||'';playVoice(b.voice);
   box.hidden=false;cards.hidden=true;
  }
  function showChoices(){
   box.hidden=true;chat.replaceChildren();big.hidden=true;gain.hidden=true;
   cards.replaceChildren(el('div','ri-cards-title','どうする？'));
   for(const ch of CHOICES[stage]){
    const card=el('button','ri-card');card.type='button';
    card.append(el('b','',ch.label),el('span','',ch.line));
    card.onclick=()=>{playVoice(ch.voice);merge(ch.mod);skillRounds=ch.skillRounds;strong=!!ch.strong;
     if(ch.vote){chat.replaceChildren(...[['もち','受けて！'],['ツン','勝てる'],['こむぎ','応援する♡']].map(([n,t])=>{const c=el('div','ri-c');c.append(el('b','',n),el('span','',t));return c;}));}
     showSkills();};
    cards.append(card);
   }
   cards.hidden=false;
  }
  function showSkills(){
   if(skillRounds<=0)return finish();
   skillRounds--;
   cards.replaceChildren(el('div','ri-cards-title','スキルを選んで'));
   for(const sk of pickSkills(strong)){
    const card=el('button','ri-card ri-skill');card.type='button';
    card.append(el('b','',sk.name),el('span','',sk.desc));
    card.onclick=()=>{merge(sk.mod);showSkills();};
    cards.append(card);
   }
   cards.hidden=false;
  }
  function finish(){
   if(finished)return;finished=true;
   name.textContent='みるく';line.textContent=stage===2?'行くよ！':'絶対、勝つ！';playVoice(stage===2?'finish-2':'finish-3');
   cards.hidden=true;box.hidden=false;
   box.onclick=()=>{stopVoice();root.remove();onDone?.(mods);};
  }
  box.onclick=()=>{i++;renderBeat();};
  // 0.4s freeze + comment flood, then first beat. No dark cut.
  setTimeout(()=>{flood.classList.add('ri-flood-out');i=0;renderBeat();},650);
  return {destroy(){root.remove();}};
 }
 function showFinale({host,onDone}){
  const beats=[
   {speaker:'みるく',voice:'finale-1',line:'勝った……？ ねえ、切り抜きは？'},
   {speaker:'',line:'約束は守る。でも、最後にもう1つだけ',big:true},
   {speaker:'みるく',voice:'finale-2',line:'まだあるの！？'}
  ];
  const root=el('div','ri182 ri-finale');
  const box=el('button','ri-box');box.type='button';
  const name=el('span','ri-name'),line=el('span','ri-line'),next=el('span','ri-next','▼');
  box.append(name,line,next);root.append(box);host.append(root);
  let i=0;const render=()=>{const b=beats[i];name.textContent=b.speaker||'　';line.textContent=b.line;root.classList.toggle('ri-dim',!!b.big);playVoice(b.voice);};
  render();
  box.onclick=()=>{i++;if(i>=beats.length){stopVoice();root.remove();onDone?.();}else render();};
  return {destroy(){root.remove();}};
 }
 window.Race182Interstory={show,showFinale,skills:SKILLS};
})();
