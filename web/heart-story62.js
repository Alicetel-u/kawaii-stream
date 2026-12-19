/* ★ Rino's debate uses fixed damage for each move. The actual score is
   hidden; the two generated hearts are the only damage feedback. */
(() => {
 const lines={
  "r1-set": [
    "rino",
    "みるくちゃん。こういう時、何を一番大事にしてる？"
  ],
  "r1-a": [
    "milk",
    "これは数字になる！"
  ],
  "r1-b": [
    "milk",
    "相手の顔を潰さない！"
  ],
  "r1-c": [
    "milk",
    "ファンの期待を管理する！"
  ],
  "r1-r-a": [
    "rino",
    "これは数字になる！"
  ],
  "r1-r-b": [
    "rino",
    "相手の顔を潰さない！"
  ],
  "r1-r-c": [
    "rino",
    "ファンの期待を管理する！"
  ],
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
 const actors={milk:'みるく',rino:'リノ',yui:'ゆい'};
 const cap=9, superchatHits=3, rules=[[2,3,2],[3,2,3]], speech=window.collab62Pages||{};
 const menus=[
  ['これは数字になる','相手の顔を潰さない','ファンの期待を管理する'],
  ['スパチャ全部読んでるよ！ありがとう！','そのお金、コラボ企画に使おう！','チッ（舌打ち）'],
  ['会わなくても超たくさん！毎週コラボする！','会うと溶けちゃうから、画面の中のみるくを守って','リノさんとはいつか逢いたいかな…？']
 ];
 const stage=(n)=>n<=0?4:n<=3?3:n<=5?2:n<=7?1:0;
 const health=(m,r)=>[stage(m),stage(r)];
 function duel(round,m,r,i,path=''){
  const j=(i+1+(round===2&&path==='b'?1:0))%3, damage=rules[round-1];
  return {i,j, m:Math.max(1,m-damage[j]), r:Math.max(1,r-damage[i])};
 }
 // The accumulated margin affects the vote; all three appeals have fixed
 // contributions. A tie leaves the next collab unsettled (no forced agreement).
 function ballot(m,r,i){const online=Math.max(10,Math.min(90,55+4*(m-r)+[6,13,-5][i]));return {online,offline:100-online,win:online>50};}
 const mood=(m,r)=>health(m,r);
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
  const entry='h62-setup-1';
  s['c1c-opening-5'].next=entry;
  line(entry,'r1-set','c1c-pick-1-start',roundAttrs(1),{battle62:head(1,cap,cap),chat:crowd[0],vsRino:true});
  function ending(path,good){
   const tag=good?'win':'bad', k='h62-'+tag+'-'+path;
   const base={art:good?'collab55-win':'collab55-bad',mode:'live',collabUi:good?'win':'bad',music:'battle',mood:good?'joy':'fail'};
   line(k+'-0',tag+'-0',k+'-1',base,good?{gain:14200,chat:[['ハル','次も待ってる！'],['ツン','次のコラボ配信も楽しみ！']]}:{collabVerdict:'bad',chat:[['ハル','来週はお休みか…']]});
   line(k+'-1',tag+'-1',k+'-2',base);
   line(k+'-2',tag+'-2',good?'advance':undefined,{art:'collab55-room',mode:'room',mood:good?'relief':'fail'},
    good?{}:{choices:[['コラボ前からやり直す','c1-live-entry'],['タイトルへ','title']]});
   return k+'-0';
  }
  function round(r,path,m,rh){
   const key='c1c-pick-'+r+'-'+(path||'start');
   const base=roundAttrs(r);
   const choices=menus[r-1].map((label,i)=>{
    const p=path+code(i);
    if(r===3){
     const v=ballot(m,rh,i), call='h62-appeal-'+p, vote='h62-vote-'+p;
     const end=ending(p,v.win);
     s[call]={...base,speaker:'みるく',line:'',next:vote,battle62:{kind:'appeal',round:3,hearts:mood(m,rh),milk:{text:menus[2][i],cue:cue('r3-'+code(i))}}};
     s[vote]={...base,speaker:'',line:'',next:end,battle62:{kind:'vote',round:3,hearts:mood(m,rh),online:v.online,offline:v.offline,win:v.win}};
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
    }else{
     const pitch='h62-vote-intro-'+p, ask='h62-vote-ask-'+p;
     next=pitch;
     line(pitch,'r3-set',ask,roundAttrs(3),{battle62:head(3,hit.m,hit.r),chat:crowd[2]});
     line(ask,'r3-ask',round(3,p,hit.m,hit.r),roundAttrs(3),{portrait:3,battle62:head(3,hit.m,hit.r),chat:crowd[2]});
    }
    const kiss=r===2&&(i===2||hit.j===2);
    const chat=kiss?[['ツン','今の投げキッス！？'],['ねむポテ','ご褒美きたーー！'],['初見もち','もう一回！']]
     :r===1?[['実況','二人とも引かない！']]:[['ハル','スパチャの流れ、落ち着いてきた']];
    s[k]={...base,speaker:'',line:'',next,battle62:{kind:'clash',round:r,hearts:mood(m,rh),hit:mood(hit.m,hit.r),
     milk:shout(r,i,'milk'),rino:shout(r,hit.j,'rino'),kiss,chat}};
    return [label,k];
   });
   s[key]={...base,speaker:'',line:'',battle62:{...head(r,m,rh),kind:'pick'},collabTitle:['内心、どれを優先する？','スパチャの圧にどう返す？','運命の三択：リスナー投票'][r-1],
    choices,choiceLook:{kind:'collab',rows:choices.map(([label])=>[0,'リノ',label])}};
   return key;
  }
  round(1,'',cap,cap);
 }
 window.applyHeartStory62=apply;
 window.heartBattle62Rules={duel,ballot,stage,cap,superchatHits};
})();
