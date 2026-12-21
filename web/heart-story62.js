/* ★ Rino's debate uses fixed damage for each move. The actual score is
   hidden; the two generated hearts are the only damage feedback. */
(() => {
 const lines={
  "r2-set": [
    "milk",
    "待って。『オフコラボ待ってる』って、スパチャまで来た！"
  ],
  "r2-push": [
    "rino",
    "ひとつ来たら、また来た。みんな、まだ約束はしてないからね。"
  ],
  "r2-a": [
    "milk",
    "スパチャ全部読んでるよ！ ありがとう！"
  ],
  "r2-b": [
    "milk",
    "そのお金、コラボ企画に使おう！"
  ],
  "r2-r-a": [
    "rino",
    "スパチャ全部読んでるよ！ ありがとう！"
  ],
  "r2-r-b": [
    "rino",
    "そのお金、コラボ企画に使おう！"
  ],
  "r3-set": [
    "rino",
    "じゃあ、次のコラボはどっちが見たいか、みんなに聞いてみよっか。"
  ],
  "r3-ask": [
    "milk",
    "待って！ 投票前にアピールさせて！"
  ],
  "r3-a": [
    "milk",
    "会わなくても超たくさん！ 毎週コラボする！"
  ],
  "r3-b": [
    "milk",
    "会うと溶けちゃうから、画面の中のみるくを守って。"
  ],
  "r3-c": [
    "milk",
    "リノさんとは、いつか逢いたいかな……？"
  ],
  "win-0": [
    "rino",
    "次も配信で見たいって人が多かったね。じゃあ次もオンラインでやろ。約束。"
  ],
  "win-1": [
    "milk",
    "うん！ リノさん、またね。みんなも、おつみるく！"
  ],
  "win-2": [
    "yui",
    "切った。……会わなくても、また一緒にできる。よかった。"
  ],
  "bad-0": [
    "rino",
    "オフコラボが見たいって票が多いね。でも無理なら、次のコラボはいったんなしにしよ。"
  ],
  "bad-1": [
    "milk",
    "ごめん、会う約束はできない。今日はここで終わるね。"
  ],
  "bad-2": [
    "yui",
    "切った。……リノさんと、また配信したかったな。"
  ]
};
 // These are public-facing lines; thought-card labels are never voice cues.
 const roundOne={
   "rino-chat": {actor:"リノ",pages:["あ、待って。コメント、もう","『来週会うんだ』ってなってる"]},
   "milk-denial": {actor:"みるく",pages:["え、私まだオッケーしてないよ？"]},
   "milk-a": {actor:"みるく",pages:["会う予定はないよ。でも来週、","二人で何やるか今ここで決めちゃう？"]},
   "milk-b": {actor:"みるく",pages:["誘ってくれたのは嬉しいよ、リノさん。","でも来週は別々の場所からやろ？"]},
   "milk-c": {actor:"みるく",pages:["来週のコラボはやるよ。","会う約束はしてないから、","そこだけ間違えないでね"]}
 };
 window.roundOneText67=roundOne;
 const actors={milk:'みるく',rino:'リノ',yui:'ゆい'};
 const cap=11, superchatHits=3, rules=[[2,3,2],[3,2,3]], speech=window.collab62Pages||{};
 const menus=[
  ['これは数字になる','相手の顔を潰さない','ファンの期待を管理する'],
  ['スパチャ全部読んでるよ！ありがとう！','そのお金、コラボ企画に使おう！','チッ（舌打ち）'],
  ['会わなくても超たくさん！毎週コラボする！','会うと溶けちゃうから、画面の中のみるくを守って','リノさんとはいつか逢いたいかな…？']
 ];
 const stage=(n)=>n<=0?4:n<=2?3:n<=5?2:n<=8?1:0;
 const health=(m,r)=>[stage(m),stage(r)];
 function duel(round,m,r,i,path=''){
  const j=(i+1+(round===2&&path==='b'?1:0))%3, damage=rules[round-1];
  return {i,j, m:Math.max(1,m-damage[j]), r:Math.max(1,r-damage[i])};
 }
 // Round three is a real hit, just like the other rounds. The vote visualizes
 // the final life margin; votes themselves never change life or the outcome.
 function appealHit(m,r,i){
  const target=i===2?0:1, damage=[3,5,1][i];
  return {m:target===0?Math.max(1,m-damage):m,r:target===1?Math.max(1,r-damage):r,target};
 }
 function ballot(m,r){
  const online=Math.max(10,Math.min(90,50+5*(m-r)));
  return {online,offline:100-online,win:m>r};
 }
 const mood=(m,r)=>health(m,r);
 const kissRecovery=m=>[cap,9,6,4][stage(m)]??4;
 const code=i=>'abc'[i];
 const crowd=[
  [['ハル','没サムネだったのか'],['ツン','二人とも本音出してくれ']],
  [['ポテト','迷ってるなら応援しとく！'],['初見もち','オフコラボ見たい！'],['レモン','でも会うとは言ってないよ']],
  [['ハル','みるくの話を聞いてから投票する'],['ツン','会わなくても、二人の配信は見たい！']]
 ];
 const paid=[
  {name:'ねむポテ',amount:'¥500',text:'二人とも応援してる！'},
  {name:'ツン',amount:'¥1,000',text:'オフコラボ見たい！'},
  {name:'初見もち',amount:'¥3,000',text:'会える日のために！'}
 ];
 const art=['collab50-echo','collab50-mix','collab50-open'];
 const cue=(id)=>'col62-'+id;
 function shout(round,i,who){
  if(round===2&&i===2)return {text:'チッ！',cue:cue(who==='milk'?'kiss-m':'kiss-r'),tag:'舌打ち'};
  const id='r'+round+'-'+(who==='rino'?'r-':'')+code(i);
  return {text:lines[id][1],cue:cue(id)};
 }
 function apply(packs){
  const s=packs[1]?.states;
  if(!s?.['c1c-opening-5'])return;
  // Remove replaced episode branches while preserving the familiar opening
  // scene IDs, protagonists, and entry animation assets.
  // Keep old result keys for saves already past the encounter; new picks never navigate into them.
  const roundAttrs=(r)=>({art:art[r-1],mode:'live',music:'battle',collabUi:'echo',collabPhase:r});
  const head=(r,m,n)=>({kind:'hud',round:r,hearts:mood(m,n)});
  function line(key,id,next,base,extras={}){
   const [speaker,words]=lines[id];
   s[key]={...base,line:words,speaker:actors[speaker],next,voice:speech[id]?.[0]?.cue||cue(id),
     voicePages:speech[id],...extras};
  }
  function publicReply(key,id,next,extras={}){
   const {actor,pages}=roundOne[id];
   const voicePages=pages.map((text,index)=>{
    const name=id+'-'+index;
    return window.roundOneVoice67?.includes(name)?{text,cue:'col67-'+name}:{text};
   });
   s[key]={...roundAttrs(1),line:pages.join(''),speaker:actor,voice:voicePages[0].cue,
    voicePages,next,battle62:head(1,cap,cap),...extras};
  }
  const entry='h62-setup-1';
  s['c1c-opening-5'].next=entry;
  publicReply(entry,'rino-chat','h67-milk-denial',{chat:crowd[0],vsRino:true});
  publicReply('h67-milk-denial','milk-denial','c1c-pick-1-start',{chat:[['初見もち','え、来週会うの？'],['ツン','スクショ回ってきた']]});
  const roomTwo='c1-yui-room-2';
  // Keep all aftermath beats outside the battle. The middle letter is
  // Milk's actual second-round choice, not the card shown by Rino.
  const clips={
   a:{title:'みるく「スパチャ全部読んでる」',quote:'じゃあ俺のも読み上げて！',
      reply:'読んでるって言っただけ！ 読み上げるとは言ってない！'},
   b:{title:'みるく「そのお金、コラボ企画に」',quote:'オフコラボの交通費だ！',
      reply:'会わないために戦ったのに、なんで交通費になってんの！？'},
   c:{title:'みるく、投げキッスでリスナーを黙らせる',reply:'舌打ちだよ！',
      follow:'それ、訂正するほうがまずくない？'}
  };
  const room=(art,phase,next,attrs={})=>({
   art,mode:'room',section:'room-2',speaker:'',line:'',next,postRino98:phase,...attrs
  });
  const handset='yui-morning-chat-phone';
  const inbox=['collab','見て。今日いちばん伸びてる切り抜き'];
  const phone=(messages,history,arrivals=[260])=>({kind:'thread',label:'リノ',messages,history,arrivals});
  for(const [letter,clip] of Object.entries(clips)){
   const start=roomTwo+'-'+letter, prefix='post-rino98-'+letter, detail='post-rino100-'+letter+'-detail';
   s[start]=room('post-rino100-room','room',detail,{cut:'off98',speaker:'ゆい',line:'……勝った。',voice:'rino-after-win'});
   const preview=['collab',clip.title,{thumb:'collab50-mix',quote:clip.quote}];
   // The phone on the desk is a short editorial insert, then the real app.
   // No click between the sender's message and its attached clip.
   s[detail]=room('post-rino100-detail','detail',prefix+'-message',{montage100:610});
   s[prefix+'-message']=room(handset,'clip',prefix+'-reply',{cut:'app100',
     hushFirst100:true,insert:phone([inbox,preview],0,[120,470])
   });
   // Keep the old clip key for existing saves without replaying the ping.
   s[prefix+'-clip']=room(handset,'clip',prefix+'-reply',{insert:phone([inbox,preview],1)});
   s[prefix+'-reply']=room('post-rino100-reaction','reply',clip.follow?prefix+'-follow':'post-rino98-bed',{
     speaker:'ゆい',line:clip.reply,voice:'rino-after-'+letter
   });
   if(clip.follow)s[prefix+'-follow']=room(handset,'message','post-rino98-bed',{
     insert:phone([inbox,preview,['collab',clip.follow]],2)
   });
  }
  // Compatibility destination for saves from the former route-less room.
  s[roomTwo]=s[roomTwo+'-a'];
  s['post-rino98-bed']=room('post-rino100-bed','bed','post-rino98-morning',{cut:'sleep98',montage100:1710});
  s['post-rino98-morning']=room('post-rino100-street','morning','advance',{
    cut:'dawn98',section:'next-morning',montage100:1760
  });
  function ending(path,good,tie=false){
   const tag=good?'win':'bad', k='h62-'+tag+'-'+path;
   const base={art:good?'collab55-win':'collab55-bad',mode:'live',collabUi:good?'win':'bad',music:'battle',mood:good?'joy':'fail'};
   line(k+'-0',tag+'-0',k+'-1',base,good?{gain:14200,chat:[['ハル','次も待ってる！'],['ツン','次のコラボ配信も楽しみ！']]}:{chat:[['ハル','来週はお休みか…']]});
   if(tie){
    const pages=speech['bad-0'].slice(2);
    Object.assign(s[k+'-0'],{line:pages.map(p=>p.text).join(''),voice:pages[0].cue,voicePages:pages});
   }
   // The on-stream ending stops here; only a win leaves for the separate room scene.
   line(k+'-1',tag+'-1',good?roomTwo+'-'+path[1]:'h79-rino-gameover',base);
   return k+'-0';
  }
  s['h79-rino-gameover']={art:'collab55-bad',mode:'end',line:'',pro:'gameover',mood:'fail',rinoGameover:true,
   choices:[['リノ戦をやり直す',entry],['タイトルへ','title']]};
  function round(r,path,m,rh){
   const key='c1c-pick-'+r+'-'+(path||'start');
   const base=roundAttrs(r);
   const choices=menus[r-1].map((label,i)=>{
    const p=path+code(i);
    if(r===3){
     const last=appealHit(m,rh,i), v=ballot(last.m,last.r), call='h62-appeal-'+p, vote='h62-vote-'+p;
     const end=ending(p,v.win,v.online===v.offline);
     s[call]={...base,speaker:'みるく',line:'',next:vote,battle62:{kind:'appeal',round:3,hearts:mood(m,rh),milk:{text:menus[2][i],cue:cue('r3-'+code(i))}}};
     s[vote]={...base,speaker:'',line:'',next:end,battle62:{kind:'vote',round:3,hearts:mood(m,rh),hit:mood(last.m,last.r),target:last.target,online:v.online,offline:v.offline,win:v.win}};
     return [label,call];
    }
    const hit=duel(r,m,rh,i,path), k='h62-clash-'+p;
    let next;
    if(r===1){
     const pressure='h62-pressure-'+p, talk='h62-superchat-'+p;
     const after=Math.max(1,hit.m-superchatHits);
     next=pressure;
     line(pressure,'r2-set',talk,roundAttrs(2),{battle62:{...head(2,hit.m,hit.r),kind:'pressure',paid,
       steps:paid.map((_,j)=>stage(Math.max(1,hit.m-j-1)))},chat:crowd[1]});
     line(talk,'r2-push',round(2,p,after,hit.r),roundAttrs(2),{battle62:head(2,after,hit.r),chat:crowd[1]});
     const impact='h67-round1-impact-'+p;
     const replies=[
      [['ハル','じゃあ来週、企画あるんだ！']],
      [['初見もち','リノの案だったんだ']],
      [['レモン','来週も配信はあるのね']]
     ];
     publicReply(k,'milk-'+code(i),impact,{chat:replies[i],portrait:[0,1,3][i]});
     s[impact]={...base,line:'',speaker:'',next,battle62:{kind:'innerResult',round:1,hearts:mood(m,rh),hit:mood(hit.m,hit.r)}};
     return [label,k];
    }else{
     const pitch='h62-vote-intro-'+p, ask='h62-vote-ask-'+p;
     next=pitch;
     const milkAfter=i===2?kissRecovery(hit.m):hit.m;
     line(pitch,'r3-set',ask,roundAttrs(3),{battle62:head(3,milkAfter,hit.r),chat:crowd[2]});
     line(ask,'r3-ask',round(3,p,milkAfter,hit.r),roundAttrs(3),{portrait:3,battle62:head(3,milkAfter,hit.r),chat:crowd[2]});
    }
    const kiss=r===2&&(i===2||hit.j===2);
    const chat=kiss?[['ツン','今の投げキッス！？'],['ねむポテ','ご褒美きたーー！'],['初見もち','もう一回！']]
     :[['ハル','スパチャの流れ、落ち着いてきた']];
    s[k]={...base,speaker:'',line:'',next,battle62:{kind:'clash',round:r,hearts:mood(m,rh),hit:mood(hit.m,hit.r),
     milk:shout(r,i,'milk'),rino:shout(r,hit.j,'rino'),kiss,chat,
     ...(r===2&&i===2?{rebound:mood(kissRecovery(hit.m),hit.r)}:{})}};
    return [label,k];
   });
   s[key]={...base,speaker:'',line:'',battle62:{...head(r,m,rh),kind:'pick'},collabTitle:['内心、どれを優先する？','スパチャの圧にどう返す？','運命の三択：リスナー投票'][r-1],
    choices,innerThought:r===1,choiceLook:{kind:'collab',rows:choices.map(([label])=>[0,r===1?'内心':'リノ',label])}};
   return key;
  }
  round(1,'',cap,cap);
 }
 window.applyHeartStory62=apply;
 window.heartBattle62Rules={duel,appealHit,ballot,stage,cap,superchatHits,kissRecovery};
})();
