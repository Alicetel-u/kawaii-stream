(() => {
  'use strict';
  const by = id => document.getElementById(id);
  const introAndOne = {
    hello: {
      art:'hello', mood:'entrance', mark:'', speaker:'みるく', line:'はじめまして、みるくです！　今日から目指すは、登録者10万人！',
      count:true, chat:[['ねむポテ','今１万人！ 一歩ずついこ'],['こむぎ','初見です！']], next:'prologue'
    },
    prologue: {
      art:'prologue', mood:'evasive', mark:'♡', speaker:'みるく', line:'オフコラボ？　わたし、電波の外に出ると溶けちゃうので……！',
      chat:[['ツン','冷蔵庫で会えませんか'],['ねむポテ','オンラインで待ってるｗ']], next:'day-setup'
    },
    'day-setup': {
      art:'day-setup', mood:'entrance', mark:'', speaker:'まき', line:'倉庫の箱、台車が来るまで待とう。これ、二人でもきついよ。',
      next:'day-lift'
    },
    'day-lift': {
      art:'day-lift', mood:'joy', mark:'✦', speaker:'ゆい', line:'これ？　うん、持てた。奥の棚でいい？',
      next:'day-react'
    },
    'day-react': {
      art:'day-react', mood:'shock', mark:'', speaker:'まき', line:'台車より先に着いた！？　……明日の入荷、連絡しとく？',
      choices:[['メッセージで知らせて','set-message'],['明日、メモを見せて','set-paper']]
    },
    flinch: {
      art:'flinch', mood:'shock', mark:'💧', speaker:'みるく', line:'ピコン！　バイト先からだ。あれ、スマホ共有のランプ、まだ光ってる？',
      chat:[['ねむポテ','切った方が安心'],['ハル','待機で隠せそう'],['こむぎ','今きた。何の音？'],['ツン','通知の方が美声']],
      choices:[['通知をゲスト扱いする','joke'],['共有を切って本編へ','mute'],['待機画面で通知を確認する','bad-start']]
    },
    joke: {
      art:'joke', mood:'joy', mark:'♡', speaker:'みるく', line:'通知さん、次の枠からゲスト料取るよ？',
      count:true, gain:8800, chat:[['ツン','ギャラ発生するの草'],['ねむポテ','じゃあ次も音だけ出演だね']],
      next:'advance'
    },
    mute: {
      art:'mute', mood:'relief', mark:'✦', speaker:'みるく', line:'共有オフ。今の音？　知らない子ですね。……じゃ、本編！',
      count:true, gain:6400, chat:[['ツン','切り替えだけはやい'],['ねむポテ','了解、本編いこ']],
      next:'advance'
    },
    'bad-start': {
      art:'bad-start', mood:'evasive', mark:'', speaker:'みるく', line:'待機画面にしたから大丈夫。ちょっとだけ確認を……',
      chat:[['こむぎ','あれ、スマホの画面まだ見えるよ？']], next:'bad-escalate'
    },
    'bad-escalate': {
      art:'bad-escalate', mood:'shock', mark:'💧', speaker:'みるく', line:'えっ、待機にしてもスマホ共有は止まってない！？',
      chat:[['ねむポテ','みるく、先に共有オフ！'],['ツン','裏方の方が早いぞ']], next:'bad'
    },
    bad: {
      art:'bad', mood:'fail', mark:'💢', speaker:'みるく', line:'共有を止めるつもりが、配信ごと閉じちゃった。これ、番組の終わりの音だ……。',
      count:true, chat:[['こむぎ','終わるのそっち！？'],['ねむポテ','ゆっくり戻っておいで']],
      choices:[['章のはじめに戻る','retry'],['タイトルへ','title']]
    }
  };
  // Extend three visual shots into a short acted scene, not disconnected caption cards.
  function insertAfter(from, suffix, beats){
    const parent=introAndOne[from], continuation=parent.next, choices=parent.choices;
    if(choices)delete parent.choices;
    parent.next=suffix+'-0';
    beats.forEach(([speaker,line,mood,extra={}],i)=>{
      const k=suffix+'-'+i, last=i===beats.length-1;
      introAndOne[k]={art:parent.art,speaker,line,mood,...extra};
      if(last&&choices)introAndOne[k].choices=choices;
      else introAndOne[k].next=last?continuation:suffix+'-'+(i+1);
    });
  }
  insertAfter('hello','declaration',[
    ['みるく','一万人って、想像すると広いな。今日の部屋には椅子、一個しかないのに。','joy',{chat:[['こむぎ','立ち見で入る'],['ツン','先に椅子を増やせｗ']]}],
    ['みるく','じゃあ十万人になる日も、この席は私が取っとく。画面の向こうは各自で取ってね！','relief',{chat:[['ねむポテ','取った'],['ハル','オフでも会える？']]}]
  ]);
  insertAfter('prologue','overture',[
    ['みるく','冷蔵庫なら会える？　……扉を閉めたら配信も終わるじゃん。却下！','joy',{chat:[['ツン','冷蔵庫コラボ、幻に'],['ねむポテ','じゃあ次もここで！']]}],
    ['みるく','約束ね。画面の中なら、ぎゅうぎゅうでも席はあるから。','relief']
  ]);
  insertAfter('day-setup','cart',[
    ['ゆい','台車、角の奥で止まってたよ。先にこの列を空けるなら、こっちから通れそう。','relief'],
    ['まき','空の箱じゃないよ。ほら、この底、持った瞬間に手が帰りたくなるやつ。','evasive'],
    ['ゆい','じゃ、手は置いていかないように気をつけるね。','relief']
  ]);
  insertAfter('day-lift','carried',[
    ['まき','えっ待って。私、まだ持つ側を決めてない。','shock'],
    ['ゆい','じゃあ棚の横、開けてくれる？　番号見えなくて。','evasive'],
    ['まき','そっちが困ってるの、重さじゃなくて棚番号！？','shock']
  ]);
  insertAfter('day-react','shift',[
    ['ゆい','助かる。今夜はスマホを配信に映すテストもするから、連絡来たら途中で音が鳴るかも。','relief'],
    ['まき','じゃあメッセージで送る？　それとも明日、紙で渡そうか。どっちでも待つよ。','evasive']
  ]);
  insertAfter('bad-start','still-live',[
    ['みるく','待機って出た。ほら、私の顔も映ってない。これなら……。','evasive',{chat:[['ツン','声は聞こえてる'],['こむぎ','別の四角が動いてるよ']]}],
    ['みるく','別の四角？　私、配信画面には一人しか誘ってないけど。','shock',{chat:[['ハル','顔だけ引っ込んだみたい']]}]
  ]);
  insertAfter('bad-escalate','wrong-button',[
    ['みるく','共有の停止……こっち？　なんで開くボタンと閉じるボタンが隣なの。','shock',{chat:[['ねむポテ','一呼吸！'],['ツン','止めるのは共有だけ']]}],
    ['みるく','押せた。赤い点も消えた。……共有の点、赤だったっけ？','evasive',{chat:[['こむぎ','配信の点が消えた']]}]
  ]);
  insertAfter('bad','after-air',[
    ['みるく','あっ。リスナーのみんなに、おつかれって言う前に私だけ帰っちゃった。','fail',{chat:[['ツン','一番先に帰った配信者'],['ねむポテ','戻ってきたら挨拶しよ']],count:true}],
    ['みるく','通知さん、本日の進行ありがとう。次回は私に返してください。','relief',{chat:[['こむぎ','次回も来る。通知目当てじゃないよ']],count:true}]
  ]);
  const packs = window.MILK_CHAPTERS || {};
  packs[1] = {entry:'day-setup', states:introAndOne};
  window.expandMilk123?.(packs);
  window.expandMilk456?.(packs);
  window.applyMilkReviewCuts?.(packs);
  window.applyMilkFlow123?.(packs);
  window.applyMilkFlow456?.(packs);
  const workLocations=['','倉庫','ホテルの客室清掃','引っ越し先','イベント会場','工事現場','夜明けの市場'];
  const eveningStarts=new Set(['c1-live-entry','c2-start','c3-start','c4-start','c5-ls','c5-lb','c6-lp','c6-lc']);
  window.applyMilkBlocks?.(packs, eveningStarts);
  window.applyMilkLiteral123?.(packs);
  window.applyMilk20Early?.(packs);
  window.applyMilk20Late?.(packs);
  window.applyMilkTalkBattle?.(packs);
  window.applyMilkChoiceLook?.(packs);
  window.applyMilkPrologue?.(packs);
  window.applyWorkShifts50?.(packs);
  window.applyWarehouse71?.(packs);
  window.applyCollab50?.(packs);
  window.applyHeartStory62?.(packs);
  window.applyHotel101?.(packs);
  const preCowshedStory=storySignature();
  window.applyCowshed104?.(packs);
  const preCommentFinale=storySignature();
  window.applyCommentFinale121?.(packs);
  const preHoliday170=storySignature();
  window.applyHoliday170?.(packs);
  const preHoliday178=storySignature();
  window.applyHoliday178?.(packs);
  const preHoliday182=storySignature();
  window.applyHoliday182?.(packs);
  const preWork217=storySignature();window.applyWork217?.(packs);
  const preHome219=storySignature();window.applyHome219?.(packs);
  const preRoom221=storySignature();window.applyRoom221?.(packs);
  const preDiamond222=storySignature();window.applyOldDiamond224?.(packs);
  // Signature of rev170 kept as an explicit migration baseline.
  const preHoliday171='1898adj', preHoliday173='h9ycez';
  const cow104=window.makeCowshed104?.(by('scene'));
  const reviewAllows=(c,k)=>/^(?:uncle308|stage308|dialog321|stage321|dialog322|stage322|dialog324|stage324|final324|dialog332|stage332|next-stream332|next-stream308|next-stream310|next-stream321|next-stream322|next-stream324)(?:-|$)/.test(k)?c===5:(k==='zombie231-preview'||/^(?:zintro258|zloop262|dm263|reveal264|inherit267|loop271|reveal275|reveal276|uncle280|stage281|reveal282|uncle282|stage282|dm283|stage283|uncle289|uncle296)-/.test(k))?c===5:/^next-stream(?:245|263|264|267|280|289|296)$/.test(k)?!!packs[c]?.states?.[k]?.nextStream245:(window.isWork217?.(k)||window.isHome219?.(k)||window.isRoom221?.(k)||/^tower(?:227|234|243)-/.test(k))?c===4:(window.isHoliday170?.(k)||window.isHoliday178?.(k)||window.isHoliday182?.(k))?c===3:c===2&&window.isCommentFinale121?.(k)||(window.cowshed104ReviewKey?.(c,k)??true);
  const proAudio=window.makePrologueAudio?.({button:by('game-sound')});
  const openingAudio=window.makeOpeningAudio?.({isMuted:()=>proAudio?.muted});
  const firstLiveKey = packs[1].states['c1-live-entry'] ? 'c1-live-entry' : 'flinch';
  let chapter = 1;
  let current = 'title';
  let viewMode='';
  let rendered = null;
  let keyboard = false;
  let checkpointSubs = 10000;
  let subs = checkpointSubs;
  let dayChoice = null;
  let finished = false, debugRun67=false, reviewProjection104=false;
  const applied = new Set();
  const prefetched = new Map();
  let duelArtPrefetched=false;
  const saveKey='milku-novel.save.v2';
  // Read a prior preview save only if it happens to be on this same origin.
  const legacySaveKey='milku-novel-owner-preview.v1';
  function storySignature(diamond222Music=false){
    const serial=JSON.stringify(Object.keys(packs).sort().map(k=>{
      const p=packs[k], states=p.states||{};
      return [k,p.entry,p.ending,Object.keys(states).sort().map(id=>[id,diamond222Music&&id==='diamond222-play'?{...states[id],music:'stream'}:states[id]])];
    }));
    let hash=2166136261;
    for(let n=0;n<serial.length;n++)hash=Math.imul(hash^serial.charCodeAt(n),16777619);
    return (hash>>>0).toString(36);
  }
  const preDiamond223=storySignature(true),lastDiamond223=storySignature();window.applyOldRush225?.(packs);const lastRush224=storySignature();window.applyOldRun227?.(packs);const lastRun225=storySignature();window.applyTower227?.(packs);const preTower234=storySignature();window.applyTower234?.(packs);const preTower243=storySignature();window.applyTower243?.(packs);const preNextStream245=storySignature();window.NextStream245?.attach(packs);const preAmmo246=storySignature();window.attachTowerAmmo246?.(packs);const preZombie258=storySignature();window.applyZombieIntro258?.(packs);const storyRevision=storySignature();if(!packs[5]?.states?.['zombie231-preview'])window.addZombie231Debug?.(packs);
  // New voice takes are an audiovisual overlay, not a story branch. Keep the
  // established save fingerprint unchanged for all pre-261 checkpoints.
  for(const beat of ['hold-on','steady','promise','escape','surrounded','afraid']){
    const id='zintro258-'+beat,s=packs[5]?.states?.[id];
    if(s?.speaker==='おじさん'||s?.speaker==='ゆい'){s.voice=id;s.displayLines=[s.line];}
  }
  // Preserve old graph fingerprints; remove precisely these two no-gain
  // lines from the playable route after the versioned story has been built.
  const yuiAfterRace=packs[3]?.states,workAfterShift=packs[4]?.states;
  if(yuiAfterRace?.['holiday182-yui-4']&&yuiAfterRace?.['holiday182-yui-5']){
    yuiAfterRace['holiday182-yui-4'].next=yuiAfterRace['holiday182-yui-5'].next;
    delete yuiAfterRace['holiday182-yui-5'];
  }
  if(workAfterShift?.['work217-4']&&workAfterShift?.['work219-thought']){
    workAfterShift['work217-4'].next=workAfterShift['work219-thought'].next;
    delete workAfterShift['work219-thought'];
  }
  window.NextStream245?.attachLoop262?.(packs);
  window.NextStream245?.attachPast263?.(packs);
  window.NextStream245?.attachReveal264?.(packs);
  window.NextStream245?.attachInheritance267?.(packs);
  window.NextStream245?.attachReveal275?.(packs);
  window.NextStream245?.removeRewind279?.(packs);
  window.NextStream245?.attachUncle280?.(packs);
  window.NextStream245?.polish281?.(packs);
  window.NextStream245?.expand282?.(packs);
  window.NextStream245?.expand283?.(packs);
  window.NextStream245?.expand289?.(packs);
  window.NextStream245?.sustain291?.(packs);
  window.NextStream245?.extend296?.(packs);
  window.applyChapter308?.(packs);
  window.applyFinale324?.(packs);
  window.applyEnding331?.(packs);
  window.applyReunion332?.(packs);
  window.RinoDraw335?.apply(packs);
  // Only Yui's live wager: one real take per visible beat. Keep the saved graph
  // and the independently authored uncle replay intact.
  const wager336=packs[3]?.states?.['holiday182-bet'];
  if(wager336){
    const turns=[
      {cue:'voice336-race-bet',text:'じゃあ、レースで勝負！'},
      {cue:'voice336-race-lose',text:'みんなが勝ったら、あのセリフ、もう一回だけ言ってあげる♡'},
      {cue:'voice336-race-win',text:'そのかわり、こっちが勝ったら昨日のことは忘れてよね？'}
    ];
    Object.assign(wager336,{voice:turns[0].cue,voicePages:turns,line:turns.map(p=>p.text).join('　')});
  }
  // Rev338: preserve existing scene keys, save signature and artwork.
  // Only the intended read and holiday lead-in change, before host mount.
  const story338=packs[5]?.states;
  if(story338?.['inherit267-memory']){
    const m=story338['inherit267-memory'];
    m.line=m.line.replace('好きなものも','好きな物も');
    m.displayLines=m.displayLines?.map(line=>line.replace('好きなものも','好きな物も'));
  }
  if(story338?.['inherit267-start']){
    const line='……よし。俺なら、やれる。';
    Object.assign(story338['inherit267-start'],{line,displayLines:[line],voice:'voice338-inherit-start'});
  }
  if(story338?.['uncle289-beer']){
    const beer=story338['uncle289-beer'],first=beer.line,next='せっかくの休みだし、久しぶりにスロットでも行くか。';
    beer.voicePages=[{cue:beer.voice,text:first},{cue:'voice338-slot-idea',text:'せっかくの休みだし、\n久しぶりにスロットでも行くか。'}];
    beer.line=first+'　'+next;delete beer.displayLines;
  }
  // Rev342: the shop is ordinary; only the arrival and reflective lines
  // get new takes. The pre-arrival beer story and all destination keys stay.
  if(story338?.['uncle289-slot-in']){
    const line='……久しぶりだな、この感じ。',cue='voice342-slot-in';
    Object.assign(story338['uncle289-slot-in'],{line,displayLines:['……久しぶりだな、','この感じ。'],voice:cue,voicePages:[{cue,text:line}],voiceStartDelay:820,artAlt:'久しぶりに訪れた普通のパチスロ店で筐体を眺めるおじさん'});
  }
  if(story338?.['uncle296-irony']){
    const line='ゆいがあんなに苦しんだのに……俺には、こんなに簡単にできてしまう。皮肉なもんだ。';
    Object.assign(story338['uncle296-irony'],{line,displayLines:['ゆいがあんなに','苦しんだのに……','俺には、こんなに簡単に','できてしまう。','皮肉なもんだ。'],voice:'voice342-irony',artAlt:'ゆいの苦しみを思い返し、重い表情でうつむくおじさん'});
  }
  if(story338?.['dialog321-what'])story338['dialog321-what'].voice='voice342-ai-what';
  // The original ambush picture is the impact, not the preceding fade to black.
  if(packs[5]?.states?.['stage324-ambush'])packs[5].states['stage324-ambush'].stage281SE='ambush341';
  // Presentation-only accessibility labels are applied after the saved graph signature.
  window.applyWork337?.(packs);
  const home330States=packs[4]?.states;
  if(home330States?.['work219-seat'])home330States['work219-seat'].artAlt='夕暮れの配信部屋、ゲーミングチェアに腰を下ろす';
  for(let n=1;n<=4;n++)if(home330States?.['room221-'+n])home330States['room221-'+n].artAlt=n<=2?'夕暮れ、ゲーミングチェアで息をつく':'暮れた配信部屋、モニターの前で手をキーボードに置く';

  // The final uncle line mirrors the quiet, dark Yui cut in Chapter 3.
  const reveal337=home330States?.['room221-4'];
  if(reveal337)Object.assign(reveal337,{line:'ワタシのみるくを…',displayLines:['ワタシのみるくを…'],art:'uncle337-reveal',artAlt:'暗い配信部屋。目元を影が覆うおじさんのバストアップ。'});

  // Voice-only corrections after the historical save signature is calculated.
  for(const cue of ['tower234-tease','tower234-announcement','tower234-launch','tower227-ammo-lose']){const state=packs[4]?.states?.[cue];if(state)state.voice=cue;}
  // Retired shock-reaction bookmarks continue at the retrospective instead
  // of replaying deleted dialogue or resetting the reader's Chapter 5 save.
  const currentStoryKey=(c,k)=>c===5&&typeof k==='string'?(/^stage324-(?:blast|memory1|memory2|rain)$/.test(k)?'stage324-time-cut':k==='zloop262-rewind'?'dm263-prelude':k==='next-stream267'?'uncle280-black':k==='next-stream280'?'uncle289-bonus':k==='next-stream289'?'uncle296-resolve':k==='next-stream296'?'stage308-opening':k==='next-stream310'?'stage321-clear':k==='next-stream321'?'stage322-begin':k==='next-stream322'&&packs[5]?.states?.['stage324-arrival']?'stage324-arrival':k==='zombie231-preview'&&packs[5]?.states?.['stage324-ambush']?'stage324-ambush':(window.NextStream245?.resolveHandoff275?.(k)??k)):k;
  let pictureTicket=0;
  const completeKeys=new Set(['complete','epilogue-last',packs[6]?.ending].filter(Boolean));
  function normalizeSave(item){
    if(item?.v===2&&[preNextStream245,preAmmo246,preZombie258].includes(item.story))item={...item,story:storyRevision};
    if(item?.v===2&&item.chapter===4&&/^run225-/.test(item.key)&&item.story===lastRun225)item={...item,key:'tower227-live'};
    if(item?.v===2&&item.chapter===4&&/^rush224-/.test(item.key)&&item.story===lastRush224)item={...item,key:'tower227-live'};
    if(item?.v===2&&item.chapter===4&&/^diamond222-/.test(item.key)&&[lastDiamond223,preDiamond223].includes(item.story))item={...item,key:'tower227-live'};
    if(item?.v===2&&[lastRun225,lastRush224,lastDiamond223,preWork217,preHome219,preRoom221,preDiamond222,preDiamond223,preTower234,preTower243].includes(item.story))item={...item,story:storyRevision};
    // Rev182–187 share this exact graph. Adding the optional anger route does not move any old save.
    // All rev211 checkpoints remain valid: only the winning epilogue gained five beats.
    if(item?.v===2&&item.story==='17kwbqp')item={...item,story:storyRevision};
    if(item?.v===2&&item.story==='14y5i6v')item={...item,story:storyRevision};
    if(item?.v===2&&item.story==='17rusmu')item={...item,story:storyRevision};
    if(item?.v===2&&item.story===preHoliday182)item={...item,story:storyRevision,key:item.chapter===3&&item.key==='holiday178-end'?'holiday182-deflect':item.key};
    // Rev180 has the same story checkpoints; only the night opener still changes in rev181.
    if(item?.v===2&&item.story==='1t1rrzp')item={...item,story:storyRevision};
    // These revisions keep scene IDs stable; retain the precise saved checkpoint.
    if(item?.v===2&&[preHoliday178,'18gkni1','17fwyk'].includes(item.story))item={...item,story:storyRevision,
      key:item.chapter===3&&item.key==='holiday170-end'?'holiday170-archive':item.key};
    if(item?.v===2&&[preHoliday171,preHoliday173].includes(item.story)&&item.chapter===2&&window.isHoliday170?.(item.key)&&
       item.finished===false&&item.day===null&&Number.isSafeInteger(item.base)&&item.base>=10000&&item.base<=10000000&&
       Array.isArray(item.applied)&&new Set(item.applied).size===item.applied.length&&item.applied.every(key=>key==='cow121-signoff')){
      item={...item,chapter:3,base:item.base+(item.applied.length?packs[2].states['cow121-signoff'].gain:0),applied:[]};
    }
    // A save made during a removed line resumes at the last surviving
    // post-race line or the return-home cut, without replaying deleted audio.
    if(item?.chapter===3&&item.key==='holiday182-yui-5')item={...item,key:'holiday182-yui-4'};
    if(item?.chapter===4&&item.key==='work219-thought')item={...item,key:'work219-return'};
    // Players who reached the previous frontier can read the new story directly.
    if(item?.chapter===5&&item.key==='next-stream245'&&packs[5]?.states?.['dm263-prelude'])item={...item,key:'dm263-prelude'};
    if(item?.chapter===5&&item.key==='next-stream263'&&packs[5]?.states?.['reveal264-morning'])item={...item,key:'reveal264-morning'};
    if(item?.chapter===5&&item.key==='next-stream264'&&packs[5]?.states?.['inherit267-memory'])item={...item,key:'inherit267-memory'};
    if(item?.chapter===5&&typeof item.key==='string')item={...item,key:currentStoryKey(5,item.key)};
    if(item?.chapter===1&&typeof item.key==='string')item={...item,key:window.RinoDraw335?.resolve(item.key)??item.key};
    const i=item?.chapter, k=packs[i]?.states;
    if(![1,2].includes(item?.v)||!k||!Number.isInteger(i)||i<1||i>6||typeof item.key!=='string')return null;
    if(!Number.isSafeInteger(item.base)||item.base<10000||item.base>10000000)return null;
    if(typeof item.finished!=='boolean'||(item.finished&&i!==6))return null;
    if(item.day!==null&&!(i===1&&['message','paper'].includes(item.day)))return null;
    if(!Array.isArray(item.applied)||item.applied.length>200||item.applied.some(name=>typeof name!=='string'))return null;
    if(item.finished&&item.applied.length)return null;
    if(item.v===2&&typeof item.story!=='string')return null;
    if(i===1&&!item.finished&&item.day===null&&!item.applied.length&&k[item.key]?.morning){
      return {...item,v:2,story:storyRevision,key:k[item.key].restoreAs||item.key};
    }
    // Preserve known preview saves: the old scene IDs remain and collab picks keep the same result rules.
    const sameHeartGraph=item.v===2&&[preCowshedStory,preCommentFinale,preHoliday170,preHoliday171,preHoliday173,'7usyo8','2nvbtz','2wh276','r4322s','1gvxyxv','irqhsy','1g8rd7u','13m8owm','8r2o6r','mehuam','xifsul','11yaw3t','18wpqzq','ovnmsu','rqu0wr','1dh43so','9mexzy','10ac0tb','ejo57b','1j7y9ck','1av7isa','1qh1eqe','4qfv39','c9u81i'].includes(item.story);
    // Previous confirmation builds saved the in-between room after the battle.
    // Resume the last on-stream line without losing the path or the subscriber gain.
    if(sameHeartGraph&&i===1&&/^h62-(?:win|bad)-[abc]{3}-2$/.test(item.key)){
      item={...item,key:item.key.startsWith('h62-win-')?'c1-yui-room-2':item.key.replace(/-2$/,'-1')};
    }
    if(sameHeartGraph&&i===1&&item.key==='c1-yui-room-2'){
      const win=item.applied.find(key=>/^h62-win-[abc]{3}-0$/.test(key));
      if(win)item={...item,key:'c1-yui-room-2-'+win.match(/^h62-win-([abc]{3})-0$/)[1][1]};
    }
    if(sameHeartGraph&&i===2&&item.story!==storyRevision){
      if(/^x2-job-(?!entry$)/.test(item.key))item={...item,key:'x2-job-entry'};
      if(item.key==='hotel101-mic')item={...item,key:'hotel101-chair'};
      if(/^c2-(?:a|b|c|shoptest|shopreply|daychoose|buy[23]?|home[23]?)$/.test(item.key))item={...item,key:'hotel101-home'};
    }
    const compatibleV50=sameHeartGraph||item.v===2&&['51ugun','1tqetlm','1glf658','78i808','ls0qj8','1fstny7','1dousne'].includes(item.story);
    if(!sameHeartGraph&&compatibleV50&&item.story!==storyRevision&&i===1&&!item.applied.length&&/^c1c-(pick|reply|return|timeout)-/.test(item.key)){
      return {...item,v:2,story:storyRevision,key:'h62-setup-1'};
    }
    if(!sameHeartGraph&&compatibleV50&&!['ls0qj8','1fstny7','1dousne'].includes(item.story)&&item.story!==storyRevision&&i===1&&item.key.startsWith('c1c-')&&!item.applied.length){
      return {...item,v:2,story:storyRevision,key:'c1-live-entry'};
    }
    if(item.v===1||item.story!==storyRevision&&!compatibleV50){
      // Beat indices/choices may have changed. Keep only progress committed at
      // chapter entry; pending subscriber gains from this chapter must replay once.
      const key=item.finished?(packs[6].ending||'complete'):(i===1?'hello':packs[i].entry);
      if(!key)return null;
      return {v:2,story:storyRevision,chapter:i,key,base:item.base,applied:[],day:null,finished:item.finished};
    }
    if(!Object.hasOwn(k,item.key)&&!(item.key==='intro-timeout'&&i===1)&&!(item.key.startsWith('chat-timeout:')&&k[item.key.slice(13)]?.choiceLook?.kind==='chat')&&!(i===6&&item.finished&&completeKeys.has(item.key)))return null;
    if(new Set(item.applied).size!==item.applied.length||item.applied.some(name=>!Object.hasOwn(k,name)||!Number.isFinite(k[name].gain)||k[name].gain<1))return null;
    return compatibleV50?{...item,story:storyRevision}:item;
  }
  function readSave(){
    try{
      const raw=localStorage.getItem(saveKey)||localStorage.getItem(legacySaveKey);
      if(!raw||raw.length>4096)return null;
      return normalizeSave(JSON.parse(raw));
    }catch{return null}
  }
  const titleChapterName=['','第1章','第2章','第3章','第4章','第5章','第6章'];
  // Presentation chapter 6 begins at the first warehouse-shift transition,
  // with the existing internal chapter and save keys preserved.
  const chapter6PresentationKeys=new Set();
  for(let pending=['stage281-warehouse-in'];pending.length;){
    const key=pending.shift(),state=packs[5]?.states[key];
    if(!state||chapter6PresentationKeys.has(key))continue;
    chapter6PresentationKeys.add(key);
    for(const next of [state.next,state.archive179Action])if(typeof next==='string')pending.push(next);
  }
  function titleCheckpoint(saved){
    const {chapter,key}=saved, scene=packs[chapter]?.states[key];
    if(!reviewAllows(chapter,key)||scene?.cow104==='hold')return '第2章｜バトル3';
    if(chapter===5&&/^(?:dialog332|stage332|next-stream332|next-stream324)(?:-|$)/.test(key))return key==='next-stream332'?'第7章｜エンドロール':'第7章｜ミニみるく';
    if(chapter===5&&/^(?:dialog324|stage324|final324|next-stream324)(?:-|$)/.test(key))return key==='next-stream324'?'第7章｜エンドロール':key==='final324-zombie'?'第7章｜最終決戦':'第7章｜帰還';
    if(chapter===5&&/^(?:uncle308|stage308|dialog321|stage321|dialog322|stage322|dialog324|stage324|final324|dialog332|stage332|next-stream332|next-stream308|next-stream310|next-stream321|next-stream322|next-stream324)(?:-|$)/.test(key))return key==='next-stream308'?'第7章｜ういるすバトル':key==='next-stream322'?'第7章｜次回配信待機':/^(?:dialog322|stage322)-/.test(key)?'第7章｜AIとの取引':/^(?:dialog321|stage321)-/.test(key)?'第7章｜AIとの対話':'第7章｜AIの正体';
    if(chapter===5&&chapter6PresentationKeys.has(key)){
      if(scene?.nextStream245)return '第6章｜次回配信待機';
      if(key==='uncle289-slot-spin')return '第6章｜パチスロ';
      if(/^(?:uncle280-warehouse|stage281-warehouse|uncle280-hotel|stage281-hotel)/.test(key))return '第6章｜バイト';
      if(/^(?:uncle280-mission|stage281-mission|uncle280-rino|stage281-rino)/.test(key))return '第6章｜リノとの配信';
      if(/^(?:uncle280-call|uncle282-|stage281-(?:call|282-call|leak|recover))/.test(key))return '第6章｜配信・地声の流出';
      if(key.startsWith('uncle296-'))return '第6章｜おじさんの決意';
      if(key.startsWith('uncle289-'))return '第6章｜おじさんの休日';
      return '第6章｜おじさんの視点';
    }
    if(scene?.nextStream245)return '次回配信待機';
    if(key.startsWith('zloop262-'))return '第5章｜崩壊のあと';
    if(key.startsWith('dm263-')||key.startsWith('dm283-')||key.startsWith('reveal264-')||key.startsWith('loop271-'))return '第5章｜過去の記憶';
    if(key.startsWith('reveal275-')||key==='reveal276-think'||key.startsWith('reveal282-'))return '第5章｜ゆいの告白';
    if(key.startsWith('uncle280-')||key.startsWith('uncle282-'))return '第5章｜おじさんの視点';
    if(/^stage(?:281|282|283)-/.test(key))return '第5章｜場面転換';
    if(key.startsWith('inherit267-'))return '第5章｜配信の引き継ぎ';
    if(scene?.tower227)return '第4章｜タワーブレイク';
    if(scene?.home219||scene?.room221)return '第4章｜帰宅';
    if(scene?.work219Thought)return '第4章｜工事現場';
    if(scene?.work217)return '第4章｜'+((scene.work337?scene.work337.zone==='collect':scene.work217<=2)?'ごみ収集':'工事現場');
    if(scene?.yui213)return '第3章｜配信後・ゆいの部屋';
    if(window.isHoliday182?.(key))return '第3章｜コメントレース';
    if(window.isHoliday178?.(key))return window.isHoliday178Night?.(key)?'第3章｜夜の配信':'第3章｜翌朝';
    if(window.isHoliday170?.(key))return ['holiday170-dawn','holiday170-archive','holiday170-end'].includes(key)?'第3章｜翌朝':'第3章｜休日';
    if(window.isCommentFinale121?.(key))return '第2章｜配信後';
    if(chapter===1){
      if(/^(intro-(wake|phone|coffee|alarm)|morning-)/.test(key))return 'プロローグ｜朝の支度';
      if(key==='hello'||key.startsWith('intro-'))return 'プロローグ';
      if(key==='day-setup')return '第1章｜バイト前';
      if(scene?.postRino98)return scene.section==='next-morning'?'第1章｜翌朝':'第1章｜配信後';
    }
    const moment=scene?.mode==='work'?'バイト':scene?.mode==='live'?'配信':'日常';
    return titleChapterName[chapter]+'｜'+moment;
  }
  let endingTitlePreview331=false,endingTitleSession331=false;
  function syncEndingTitle331(){
    const real=endingTitleSession331||!!window.Ending331?.hasClear(localStorage);
    const cleared=real||endingTitlePreview331;
    const src=cleared?'title-assets/title-end333.webp?v=333':'title-assets/title-art-arashi43.webp';
    const art=by('title-art');
    by('title').dataset.endingCleared=cleared?'yes':'';
    if(art.getAttribute('src')!==src)art.src=src;
    art.alt=cleared?'嫉妬するゆい、慌てるおじさん、飛び回るミニみるく':'こちらへ身を乗り出す、みるくとゆい';
    // Only a real clear or the existing session-local QA preview changes the title mark.
    const mark=cleared?'kawaii-stream-ending-logo333':'kawaii-stream-logo145';
    const markSrc='title-assets/'+mark+'.webp',markSmall='title-assets/'+mark+'-sm.webp';
    const logo=by('title-mark-image'),small=by('title-mark-small');
    if(small.getAttribute('srcset')!==markSmall)small.setAttribute('srcset',markSmall);
    if(logo.getAttribute('src')!==markSrc)logo.src=markSrc;
    by('title-logo-heading').setAttribute('aria-label',cleared?'可愛い配信者なら おじさんだっていいでしょ！？':'可愛い配信者なら、何したっていいよね？！');
    if(real&&by('boot-art').getAttribute('src')!==src)by('boot-art').src=src;
    return real;
  }
  const resumable344=(saved,realClear)=>!!saved&&!(realClear&&saved.key===window.Ending331?.KEY);
  function updateContinue(){
    const saved=readSave(), cleared=syncEndingTitle331();
    // A replay with an actual unfinished save keeps its Continue action.
    // A debug-only ending preview never unlocks the real bonus menu.
    const hasSave=resumable344(saved,cleared),special=cleared&&!hasSave;
    by('title').dataset.resumable=hasSave?'yes':'';
    by('title').dataset.special344=special?'yes':'';
    by('start').hidden=hasSave||special;by('continue').hidden=!hasSave;by('title-restart').hidden=!hasSave;
    by('title-cleared-start').hidden=by('title-special').hidden=!special;
    const marker=by('title-resume-point');
    marker.hidden=!hasSave;marker.textContent=hasSave?titleCheckpoint(saved):'';
    return hasSave?by('continue'):special?by('title-cleared-start'):by('start');
  }
  function clearSave(){
    if(debugRun67)return;
    try{localStorage.removeItem(saveKey);localStorage.removeItem(legacySaveKey)}catch{}
    updateContinue();
  }
  function saveScene(key=current){
    if(debugRun67||reviewProjection104||key==='unavailable'||key==='title')return;
    const item={v:2,story:storyRevision,chapter,key,base:checkpointSubs,applied:[...applied],day:dayChoice,finished};
    try{localStorage.setItem(saveKey,JSON.stringify(item));localStorage.removeItem(legacySaveKey)}catch{}
  }
  function continueScene(){
    const saved=readSave();
    if(!saved){updateContinue();return;}
    reviewProjection104=false;
    chapter=saved.chapter;checkpointSubs=saved.base;dayChoice=saved.day;finished=saved.finished;
    applied.clear();
    for(const name of saved.applied)applied.add(name);
    subs=checkpointSubs+saved.applied.reduce((sum,name)=>sum+Math.floor(packs[chapter].states[name].gain),0);
    if(!reviewAllows(chapter,saved.key)){
      reviewProjection104=true;
      chapter=2;finished=false;dayChoice=null;applied.clear();subs=checkpointSubs;
      navigate(window.cowshed104Hold);return;
    }
    navigate(saved.key);
  }
  // Only these revised Yui panels use a new asset URL; story and saves keep their original keys.
  const revisedYuiArt = /^(?:post-rino100-(?:room|reaction|bed|street)|hotel101-(?:arrival|prep|make|bath|react|hall|home))$/;
  const repaintedHoliday175=/^(?:holiday170-(?:noon|bar|dawn)|holiday174-snack)$/;
  // Chapter 3 Milk CG paint revisions only. Keep logical story keys/save signature unchanged.
  const revisedMilk189=/^(?:holiday178-(?:play|night)|holiday181-night-awkward|race182-(?:win|lose)|race188-anger)$/;
  // Artwork aliases, not scene IDs: prior saves, event routing and audio are untouched.
  // Scene IDs and saves do not change. Use a new directory so old decoded CGs cannot alias the new art.
  const uncleSceneArt273 = new Map([
    ['work219-return','return'],['work219-home','home'],['work219-seat','seat'],['work221-screen','screen'],
    ['zombie-intro258-escape','escape'],['zombie-intro258-surrounded','surrounded'],['zombie-intro258-resolve','resolve'],
    ...['grief','rewind'].map(n=>['loop262-'+n,n]),
    ...['memory','start'].map(n=>['inherit267-'+n,n]),
  ]);
  // Resolve retired logical art too (e.g. an old prefetch/QA bookmark).
  // Never request the retired files or display old portraits as fallback.
  const replacedReveal275Art=new Map([['reveal264-scream','hug'],['reveal264-doorway','hug'],['reveal264-money','offer'],
    ['reveal264-entrust','plea'],['loop271-uncle-shock','shock'],['loop272-uncle-start','accept'],['loop272-confess','monitor']]);
  const shot275=art=>replacedReveal275Art.get(art)||(/^reveal275-(?:hug|calm|monitor|shock|offer|disgust|smile|aside|explain|plea|accept)$/.test(art)?art.slice(10):'');
  // Rev278: only four revised CGs get a new URL. Source art and every
  // state/save key stay unchanged, including logical rev264 aliases.
  const corrected278=new Set(['hug','disgust','smile','aside']);
  const shot275Url=shot=>corrected278.has(shot)?'art/reveal278/'+shot+'.webp?v=278':'art/reveal275/'+shot+'.webp?v='+(shot==='calm'?'293':'275');
  // The first return uses the currently established studio, without changing scene IDs.
  const homeArt330 = new Map([['work219-home','home'],['work219-seat','seat'],['work221-screen','screen']]);
  const safePic = art => typeof art==='string' && /^[A-Za-z0-9_-]+$/.test(art)
    ? (art==='uncle337-reveal'?'art/uncle337-reveal.webp?v=337':art==='work219-return'?'art/uncle273/return.webp?v=337':/^(?:work217-[1-4]|work337-(?:collect2|build2))$/.test(art)?'art/'+art+'.webp?v=337':['collab55-win','cow121-milk-signoff'].includes(art)?'art/'+art+'.webp?v=336':art==='reunion343-close'?'art/reunion343-close.webp?v=343':/^reunion332-(?:emerge|explain|fly|jealous|choice)$/.test(art)?'art/'+art+'.webp?v='+(art==='reunion332-emerge'?'339':'332'):homeArt330.has(art)?'art/uncle330/'+homeArt330.get(art)+'.webp?v=330':/^finale324-(?:fall|fallen|apology)$/.test(art)?'art/finale324/'+art.slice(10)+'.webp?v=329':/^finale324-(?:ambush|arrival|exhausted|stand|rain|autumn|winter|year|portal|return|hug|smile)$/.test(art)?'art/finale324/'+art.slice(10)+'.webp?v=324':/^dialog322-(?:question|shackles|constraint|wish|ask|plead|fear|why|resolve|start|promise|vanish|alone)$/.test(art)?'art/dialog322/'+art.slice(10)+'.webp?v=322':/^dialog321-(?:black|reaction|question|core|worlds|yui|final)$/.test(art)?'art/dialog321/'+art.slice(10)+'.webp?v=321':art==='bug310-title'?'art/bug310/title.webp?v=319':/^system309-(?:records|alert)$/.test(art)?'art/system309/'+art.slice(10)+'.webp?v=309':/^uncle308-(?:analysis|door|explain|records|astonished|alert|skeptic|yui-surprise|launch)$/.test(art)?'art/uncle308/'+art.slice(9)+'.webp?v=308':/^uncle296-(?:resolve|missions|know|irony)$/.test(art)?'art/uncle296/'+art.slice(9)+'.webp?v='+(['uncle296-know','uncle296-irony'].includes(art)?'342':'298'):/^uncle292-(?:deflect|challenge|win|slip|offline)$/.test(art)?'art/uncle292/'+art.slice(9)+'.webp?v='+(art==='uncle292-deflect'?'295':'292'):/^uncle289-(?:bonus|beer|slot|bar|snack|dawn|archive|live)$/.test(art)?'art/uncle289/'+art.slice(9)+'.webp?v='+(art==='uncle289-live'?'295':art==='uncle289-slot'?'342':'289'):/^dm283-(?:reread|prepare)$/.test(art)?'art/dm283/'+art.slice(6)+'.webp?v=283':/^reveal282-(?:scream|outside|door-open)$/.test(art)?'art/reveal282/'+art.slice(10)+'.webp?v=282':/^uncle282-(?:call-incoming|call-leaked)$/.test(art)?'art/uncle282/'+art.slice(9)+'.webp?v=282':art==='uncle280-hotel-counter'?'art/uncle280/hotel-counter.webp?v=286':art==='uncle280-hotel-outside'?'art/uncle281/hotel-outside.webp?v=340':/^uncle280-(?:hotel-bed|warehouse-entry|warehouse-work)$/.test(art)?'art/uncle280/'+art.slice(9)+'.webp?v=340':/^uncle280-(?:transfer|warehouse-entry|warehouse-work|mission-rino|rino-refusal|hotel-bed|call-live|call-panic|call-resolve)$/.test(art)?'art/uncle280/'+art.slice(9)+'.webp?v=280':art==='reveal276-think'?'art/reveal276/think.webp?v=276':art==='dm263-stream'?'art/dm277/start.webp?v=277':/^dm277-(?:start|laugh|talk|end)$/.test(art)?'art/dm277/'+art.slice(6)+'.webp?v=277':shot275(art)?shot275Url(shot275(art)):uncleSceneArt273.has(art)?'art/uncle273/'+uncleSceneArt273.get(art)+'.webp'+(/^(?:work219-|work221-screen$)/.test(art)?'?v=308':'?v=273'):art==='dm263-phone'?'art/dm263/phone-lossless344.webp?v=344':/^dm263-(?:sleep)$/.test(art)?'art/dm263/'+art.slice(6)+'.png?v=263':art==='tower227-win'?'art/tower242-win.webp?v=315':art==='tower243-collapse'?'art/tower243-collapse.webp?v=292':art==='next-stream245'?'art/next-stream245.webp?v=292':art==='tower234-live-1'?'art/tower234-live-1.webp?v=297':art==='tower234-live-2'?'art/tower234-live-2.webp?v=296':art==='tower234-live-3'?'art/tower234-live-3.webp?v=294.338':/^tower234-live-[123]$/.test(art)?'art/'+art+'.png?v=234':'art/'+art+(revisedMilk189.test(art)?'-milk189':art==='hotel101-home'?'-hand103':revisedYuiArt.test(art)?'-yui102':'')+'.webp'+(/^loop272-/.test(art)?'?v=272':/^loop271-/.test(art)?'?v=271':art==='warehouse71-team'?'?v=270':/^work217-[1-4]$/.test(art)?'?v=219':repaintedHoliday175.test(art)?'?v=175':'')) : '';
  function prefetch(art){
    const src=safePic(art);
    if(!src||prefetched.has(src))return;
    const img=new Image();
    // Keep the one upcoming scene warm; avoid pinning many decoded 9:16 CGs.
    img.decoding='async';img.fetchPriority='low';
    prefetched.set(src,img);img.onerror=()=>{if(prefetched.get(src)===img)prefetched.delete(src);};
    img.src=src;
    if(typeof img.decode==='function')img.decode().catch(()=>{if(prefetched.get(src)===img)prefetched.delete(src);});
    if(prefetched.size>3)prefetched.delete(prefetched.keys().next().value);
  }
  const titleArt=by('title-art');
  function titleArtStatus(missing){
    by('title-art-note').hidden=!missing;
    if(missing)titleArt.setAttribute('data-missing','');else titleArt.removeAttribute('data-missing');
  }
  titleArt.addEventListener('error',()=>titleArtStatus(true));
  titleArt.addEventListener('load',()=>titleArtStatus(false));
  if(titleArt.getAttribute('src')&&titleArt.complete&&!titleArt.naturalWidth)titleArtStatus(true);
  let stopPictureListeners=()=>{};
  function presentPicture(state,key){
    stopPictureListeners();
    const ticket=++pictureTicket, src=safePic(state.art);
    const art=by('scene-art'),note=by('scene-art-note'),performance=by('performance'),actor=by('motion-art');
    const motionOK=typeof matchMedia!=='function'||!matchMedia('(prefers-reduced-motion: reduce)').matches;
    performance.removeAttribute('data-motion');actor.removeAttribute('src');
    by('reaction-symbol').textContent=state.mark||'';
    const stillCurrent=()=>ticket===pictureTicket&&current===key;
    let expected='';
    try{expected=new URL(src,document.baseURI).href}catch{}
    const verified=()=>art.complete&&art.naturalWidth>0&&(!expected||!art.currentSrc||art.currentSrc===expected);
    const show=()=>{
      if(!stillCurrent()||!verified())return;
      stopPictureListeners();
      art.removeAttribute('data-loading');art.removeAttribute('data-missing');note.hidden=true;
      if(motionOK&&state.mood&&src){actor.src=src;requestAnimationFrame(()=>{if(stillCurrent())performance.dataset.motion=state.mood;});}
    };
    const missing=()=>{
      if(!stillCurrent())return;
      stopPictureListeners();
      art.removeAttribute('data-loading');art.setAttribute('data-missing','');note.hidden=key==='unavailable';
    };
    if(!src&&state.reveal275==='transition'){
      // Authored blackout: no missing-art warning, stale frame, or HTTP fetch.
      art.removeAttribute('src');art.removeAttribute('data-loading');art.removeAttribute('data-missing');note.hidden=true;return;
    }
    if(!src){art.removeAttribute('src');missing();return;}
    const tryDecode=()=>{
      if(!stillCurrent())return;
      if(typeof art.decode==='function'){
        art.decode().then(show,()=>{if(verified())show();else if(art.complete)missing()});
      }else if(verified())show();else if(art.complete)missing();
    };
    const onError=()=>{if(stillCurrent()&&!verified())missing()};
    stopPictureListeners=()=>{
      art.removeEventListener?.('load',tryDecode);
      art.removeEventListener?.('error',onError);
      stopPictureListeners=()=>{};
    };
    art.addEventListener('load',tryDecode);
    art.addEventListener('error',onError);
    if(art.getAttribute('src')!==src){
      // Clear the old decoded pixels before swapping source/dialogue. Both
      // the load/error fallback and decode callbacks share the same ticket.
      art.setAttribute('data-loading','');art.removeAttribute('data-missing');note.hidden=true;art.src=src;
    }
    tryDecode();
  }
  document.addEventListener('keydown', e => {if (['Tab','Enter',' '].includes(e.key)) keyboard=true});
  document.addEventListener('pointerdown', () => {keyboard=false}, {passive:true});
  const battleFiles=['count-3','count-2','count-1','card-01','card-02','card-03','dialogue-miruku','ready','go','game-over-final','arashi-strike','miruku-decides','decision-plate'];
  let battleReady;
  function prepareBattleArt(){
    if(!battleReady){
      const batch=Promise.all(battleFiles.map(name=>{
        const img=new Image();img.src='battle-assets/'+name+'.webp';
        return img.decode?img.decode().then(()=>true,()=>false):Promise.resolve(true);
      }));
      battleReady=batch;
      batch.then(flags=>{if(flags.some(ok=>!ok)&&battleReady===batch)battleReady=null;});
    }
    const batch=battleReady;
    return new Promise(resolve=>{
      const timer=setTimeout(resolve,1800);
      batch.then(()=>{clearTimeout(timer);resolve();});
    });
  }
  const cutArtIds={work:'cut-work-art',live:'cut-live-art',off:'cut-off98-art',off98:'cut-off98-art',battle:'cut-battle-art',hotelHome115:'cut-hotel115-art',home71:'cut-home71-art',coffee:'cut-coffee-art'};
  function loadCutArt(kind){
    if(!kind||!Object.hasOwn(cutArtIds,kind))return;
    const img=by(cutArtIds[kind]);
    if(img?.dataset?.src&&!img.getAttribute('src'))img.src=img.dataset.src;
  }
  const browserClock=typeof performance!=='undefined'&&typeof setTimeout==='function';
  if(browserClock){
    for(const [name,kind] of [['cut-work-art','work'],['cut-live-art','live'],['cut-off98-art','off98']]){
      const img=by(name);
      const ready=()=>{if(img.naturalWidth)by('cut-transition').setAttribute('data-'+kind+'-ready','yes');};
      img.addEventListener('load',ready,{once:true});
      if(img.complete)ready();
    }
  }

  let debugJump67;
  let battleTicket=0, dialogueInputPending=false, activeLaunch=null, pageList=[], pageIndex=0, afterPages, pendingCutIn=null, briefEntry=null, revealMorningThread=null;
  const battleVoice=browserClock?window.makeBattleVoice({
    isMuted:()=>proAudio?.muted===true
  }):null;
  const heartUI=browserClock&&window.makeHeartUI62?window.makeHeartUI62({
    root:by('hearts-62'),overlay:by('heart-overlay-62'),paid:by('heart-paid-62'),by,
    audio:{playDuel:(keys,done)=>openingAudio?.playDuel?openingAudio.playDuel(keys,done):done(),
     heartHit:()=>battleVoice?.playHeartImpact?.(),heartClash:()=>battleVoice?.playHeartImpact?.(),pollLock:()=>battleVoice?.pick(0),heartShatter:()=>battleVoice?.playShatter()},navigate,
  }):null;
  function countDisplay(stage){
    const slot=by('battle-count'),img=by('battle-count-art');
    slot.hidden=!stage;
    if(stage){img.src='battle-assets/count-'+stage+'.webp';img.alt=stage;slot.dataset.stage=stage;}
    else slot.dataset.stage='';
  }
  // The solo dream battle and the last Rino round share the approved crest.
  // Only the first two Rino rounds receive new artwork.
  const briefCrests=[
    ['fate57-crest.webp','運命の3択'],
    ['rino58-first-impression.webp','1st impression！'],
    ['rino58-second-impact.webp','2nd Impact！'],
    ['fate57-crest.webp','運命の選択']
  ];
  function briefSource(phase){return 'battle-assets/'+(briefCrests[phase]||briefCrests[0])[0];}
  function displayBattleBrief(phase,round,launch){
    const [,label]=briefCrests[phase]||briefCrests[0];
    const brief=by('battle-brief'),title=by('battle-brief-title'),art=by('battle-brief-art');
    brief.dataset.rino=phase?String(phase):'';
    brief.setAttribute('aria-label',label);
    title.setAttribute('aria-label',label);
    art.alt=phase===3?'運命の3択':label;
    art.loading='eager';art.src=briefSource(phase);
    by('collab-round-number').textContent=phase===3?'運命の選択':phase?'第'+phase+'ラウンド':'';
    by('collab-round').hidden=!phase;
    by('game').dataset.launch='brief';
    let shown=false,deadline;
    const show=()=>{
      if(shown||round!==battleTicket)return;shown=true;clearTimeout(deadline);
      brief.hidden=false;
      const button=by('brief-start');
      button.disabled=false;
      briefEntry=launch;
      brief.dataset.se='';battleVoice?.playBrief?.(phase||3,mode=>{if(round===battleTicket&&!brief.hidden)brief.dataset.se=mode;});
      if(keyboard)button.focus({preventScroll:true});
    };
    deadline=setTimeout(show,750);
    if(art.decode)art.decode().then(show,show);else show();
  }
  const decision=browserClock&&window.makeDecisionCue?window.makeDecisionCue({
    onShow(){
      by('choices').hidden=true;by('decision').hidden=false;by('decision').dataset.phase='enter';
      battleVoice?.pick(0);
      if(keyboard)by('game-sound').focus({preventScroll:true});
    },
    onVoice(){openingAudio?.play('intro-picked');},
    onHit({label}){
      by('decision-word').textContent=label;by('decision-answer').hidden=false;
      by('decision').dataset.phase='hit';battleVoice?.pick(1);
    },
    onFinish({advance}){advance();},
    onClear(){
      by('decision').hidden=true;by('decision').dataset.phase='';
      by('decision-answer').hidden=true;by('decision-word').textContent='';
      battleVoice?.stopPicks();
    }
  }):null;
  function pageDialogue(line){
    if(!document.createRange)return [line];
    const words=by('words'), rect=document.createRange(), pages=[];
    let chars=Array.from(line);
    words.dataset.measure='yes';
    while(chars.length){
      words.textContent=chars.join('');
      const node=words.firstChild;
      let offset=0,lines=0,lastTop=null,end=chars.length;
      for(let i=0;i<chars.length;i++){
        rect.setStart(node,offset);offset+=chars[i].length;rect.setEnd(node,offset);
        const top=rect.getBoundingClientRect().top;
        if(lastTop===null||Math.abs(top-lastTop)>2){
          if(++lines===3){end=i;break;}
          lastTop=top;
        }
      }
      if(end<chars.length){
        // Split on a real pause where possible. A three-character orphan or
        // a particle chopped onto the next page feels like a display error.
        const originalEnd=end;
        for(let i=end-1;i>=Math.max(7,Math.floor(end*.28));i--){
          if(/[。！？]/.test(chars[i])&&chars.length-i>6){end=i+1;break;}
        }
        if(end===originalEnd&&chars.length-end<7){
          for(let i=originalEnd-1;i>=Math.max(8,Math.floor(originalEnd*.50));i--){
            if(/[、・]/.test(chars[i])&&chars.length-i>=8){end=i+1;break;}
          }
        }
        while(end<originalEnd&&/[」』）]/.test(chars[end]))end++;
      }
      pages.push(chars.splice(0,Math.max(1,end)).join('').trim());
      while(chars[0]===' '||chars[0]==='　')chars.shift();
    }
    delete words.dataset.measure;
    return pages;
  }
  // All received DMs (including penalty/condition notices) use the same
  // receipt motion, foreground input guard and one-shot SE. Future mail beats
  // can opt in with dmNotice:true; this is not a lock on ordinary speech.
  const isDm288Notice=s=>!!(s&&(s.dmNotice===true||s.dm263Message===true||s.uncle280Notice===true||s.dm263==='message'&&!s.stage282Caller));
  const dm288Delay=1200,dm288AutoMin=1500;
  let dm276ArrivalLocked=false,dm288Elapsed=0;
  function beginDm276Arrival(round,key,autoDuration){
    const scene=by('scene'),dialogue=by('dialogue'),art=by('scene-art');
    let elapsed=0,last=performance.now(),presented=false,readyBefore=false,epoch=stage281ForegroundEpoch;
    const tick=()=>{
      if(round!==battleTicket||current!==key)return;
      const now=performance.now(),delta=Math.max(0,Math.min(80,now-last));last=now;
      const ready=!document.hidden&&!document.querySelector('dialog[open]')&&!art.hasAttribute('data-loading');
      const interrupted=epoch!==stage281ForegroundEpoch;epoch=stage281ForegroundEpoch;
      scene.dataset.dm288Motion=ready?'playing':'paused';
      if(ready&&!presented){
        presented=true;scene.dataset.dm276Arrival='present';
        if(!proAudio?.muted)openingAudio?.play('dm276-notice');
      }else if(ready&&readyBefore&&presented&&!interrupted)elapsed+=delta;
      readyBefore=ready;dm288Elapsed=elapsed;
      if(elapsed>=Math.max(dm288Delay,autoDuration||0)){
        dm276ArrivalLocked=false;
        if(!autoDuration&&(!dialogueVoiceLocked||manualStoryVoiceSkip()))dialogue.removeAttribute('aria-disabled');
      }else setTimeout(tick,40);
    };
    tick();
  }
  let dialogueVoiceLocked=false, dialogueVoiceTicket=0, dialogueVoiceTimer=null, voiceLockedAt=0, holidayVoicePreroll=false;
  // Rev342: classify the actual presentation, not the chapter or mood. A
  // spoken line on a battle HUD or clip/wipe is still ordinary dialogue;
  // authored auto cutscenes, live game hosts and timed battle transactions own
  // their respective clocks and remain protected.
  function manualStoryVoiceSkip(s=rendered,key=by('scene').dataset.beat){
    const hasNext=s?.next||s?.voicePages?.length>1||(s===rendered&&typeof pageList!=='undefined'&&pageIndex+1<pageList.length);
    return !!(s?.line&&hasNext&&!s.tower234Auto&&!s.holiday178Auto&&!s.cow104Auto&&!s.montage100&&
      !s.home219&&!s.work217&&!s.nextStream245&&!s.raceWipe292&&!s.slot289&&!s.slot294&&!s.bug310&&!s.towerGame&&!s.ending331&&
      (!s.battle62||s.battle62.kind==='hud')&&!s.duel&&s.pro!=='gameover'&&
      key!=='holiday182-anger'&&key!=='tower227-lose'&&key!=='tower227-ammo-lose');
  }
  const voiceDelayTimers342=new Set();
  function voiceDelay342(fn,ms){
    const timer=setTimeout(()=>{voiceDelayTimers342.delete(timer);fn();},ms);
    voiceDelayTimers342.add(timer);return timer;
  }
  function dialogueActor342(s){
    if(!s?.line||s.montage100||s.home219||s.work217||s.nextStream245||s.towerGame||s.ending331||s.slot294||s.bug310||s.pro==='gameover'||
       ['message','prelude','narration','sleep'].includes(s.dm263)||isDm288Notice(s)||['message','clip','detail','bed','morning'].includes(s.postRino98))return '';
    const actor=s.speaker||'';
    return actor.startsWith('みるく')?'milk':actor.startsWith('ゆい')?'yui':actor.startsWith('おじさん')?'uncle':actor.startsWith('リノ')?'rino':actor==='AI'?'ai':actor?'other':'';
  }
  function setVoiceLock(value){
    dialogueVoiceLocked=value;voiceLockedAt=value?Date.now():0;
    const blockManual=value&&!manualStoryVoiceSkip();
    by('scene').dataset.voiceLock=blockManual?'yes':'';
    if(blockManual||dm276ArrivalLocked)by('dialogue').setAttribute('aria-disabled','true');
    else by('dialogue').removeAttribute('aria-disabled');
  }
  function resetDialogueVoice(){
    dialogueVoiceTicket++;
    if(dialogueVoiceTimer!==null)clearTimeout(dialogueVoiceTimer);
    dialogueVoiceTimer=null;for(const timer of voiceDelayTimers342)clearTimeout(timer);voiceDelayTimers342.clear();
    holidayVoicePreroll=false;by('scene').dataset.waking='';resetPrologueWipe334();setVoiceLock(false);
  }
  // Audio completion remains observable for the authored automatic sequences.
  // Ordinary dialogue advances independently and cancels all old voice work.
  function dialogueVoice(run,shortCue=false,guardMs){
    resetDialogueVoice();
    if(!openingAudio||proAudio?.muted)return;
    const id=dialogueVoiceTicket,round=battleTicket;
    const current=()=>id===dialogueVoiceTicket&&round===battleTicket&&!proAudio?.muted;
    const end=()=>{if(current())resetDialogueVoice();};
    if(browserClock&&(shortCue||rendered?.line&&(rendered.mode==='live'||rendered.shift71||rendered.work219Thought||rendered.room221||rendered.zintro258||rendered.dm263||rendered.holiday170||rendered.holiday178||rendered.holiday182||window.isCommentFinale121?.(by('scene').dataset.beat)))){
      setVoiceLock(true);
      dialogueVoiceTimer=setTimeout(()=>{
        if(!current())return;
        openingAudio.stop();end();
      },guardMs??(shortCue?1800:rendered.shift71?7500:(rendered.holiday170||rendered.holiday178||rendered.holiday182)?12000:24000));
    }
    const play=(key,next,start,optional=false)=>{if(current())openingAudio.play(key,completed=>{if(current())(completed===false&&!optional?end:next||end)();},duration=>{if(current())start?.(duration);});};
    run(play,end,current);
  }
  function sayDialogue(cue){dialogueVoice(play=>play(cue));}
  function sayCowshedQueue(cues,guardMs,delayAfter){
    dialogueVoice((play,end,current)=>{
      const read=i=>play(cues[i],i+1<cues.length?()=>{
        voiceDelay342(()=>{if(current())read(i+1);},delayAfter(i));
      }:end,undefined,true);
      read(0);
    },true,guardMs);
  }
  const vsRinoFiles=['battle-assets/collab55-vs-art.webp','battle-assets/collab55-vs-logo.webp'];
  let vsRinoArtReady;
  function prepareVsRino(){
    if(!vsRinoArtReady)vsRinoArtReady=Promise.all(vsRinoFiles.map(src=>{
      const img=new Image();img.src=src;
      if(typeof img.decode==='function')return img.decode().then(()=>true,()=>false);
      if(img.complete)return Promise.resolve(!!img.naturalWidth);
      return new Promise(resolve=>{
        img.addEventListener('load',()=>resolve(true),{once:true});
        img.addEventListener('error',()=>resolve(false),{once:true});
      });
    })).then(decoded=>{
      const ok=decoded.every(Boolean);
      if(!ok)vsRinoArtReady=null;
      return ok;
    });
    return vsRinoArtReady;
  }
  function showCollabThumbnail(){
    if(current!=='c1c-opening-2'&&current!=='c1c-opening-3')return;
    by('collab-thumbnail80').hidden=false;
    by('scene').dataset.thumbnail80='yes';
  }
  function speakRinoTurn(group,first,playImpact){
    dialogueVoice((play,end,current)=>{
      let started=false;
      const last=first+group.pages.length-1;
      const finish=()=>{
        if(started){pageIndex=last;voicePagePlayed=last;end();showPage();}
        else end();
      };
      const start=()=>play(group.key,finish,duration=>{
        started=true;
        group.offsets.forEach((sec,i)=>voiceDelay342(()=>{
          if(!current())return;
          pageIndex=first+i+1;voicePagePlayed=pageIndex;by('words').textContent=pageList[pageIndex];
          if(current==='c1c-opening-2'&&pageIndex===1)showCollabThumbnail();
        },Math.min(sec, Math.max(0,duration-.12))*1000));
      });
      if(playImpact)play('game-over-impact',start);else start();
    });
  }
  let voicePagePlayed=-1;
  function speakVisibleCollabPage(replay=false){
    const cue=rendered?.voicePages?.[pageIndex]?.cue;
    if(!cue||!browserClock||!by('collab-vs').hidden||(!replay&&voicePagePlayed===pageIndex))return;
    voicePagePlayed=pageIndex;
    const rinoTurn=rendered.speaker==='リノ'&&window.rinoPhrases79?.[cue];
    if(rinoTurn&&rinoTurn.pages.every((part,i)=>rendered.voicePages[pageIndex+i]?.cue===part)){
      speakRinoTurn(rinoTurn,pageIndex,!replay&&pageIndex===0&&rendered.collabVerdict==='bad');
    }else if(!replay&&pageIndex===0&&rendered.collabVerdict==='bad'){
      dialogueVoice(play=>play('game-over-impact',()=>play(cue)));
    }else if(!replay&&rendered.voiceStartDelay&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      const round=battleTicket,voiceTicket=dialogueVoiceTicket,expectedPage=pageIndex;
      by('scene').dataset.waking='yes';
      if(rendered.shift71Fx)openingAudio?.play(rendered.shift71Fx);
      voiceDelay342(()=>{if(round!==battleTicket||voiceTicket!==dialogueVoiceTicket||pageIndex!==expectedPage)return;by('scene').dataset.waking='';sayDialogue(cue);},rendered.voiceStartDelay);
    }else sayDialogue(cue);
    const next=rendered.voicePages[pageIndex+1]?.cue;
    if(next)openingAudio?.preload(next);
  }
  function showPage(){
    const words=by('words');
    if(current==='c1c-opening-2'&&pageIndex>=1)showCollabThumbnail();
    if(browserClock&&(current==='hello'||rendered?.inherit267Opening)){
      const [,first,last]=pageList[pageIndex].match(/^(.*？)(.*)$/)||[];
      if(first&&last){
        const a=document.createElement('span'),b=document.createElement('span');
        a.textContent=first;b.textContent=last;words.replaceChildren(a,b);
      }else words.textContent=pageList[pageIndex];
    }else words.textContent=pageList[pageIndex];
    const more=pageIndex+1<pageList.length;
    by('scene').dataset.storyVoiceSkip=manualStoryVoiceSkip()? 'yes':'';
    if(rendered?.mode==='room'&&/^col(?:50|55|56|62)-/.test(rendered.voice||'')&&rendered.choices?.length)by('choices').hidden=more;
    if(rendered?.collabPhase&&current.endsWith('-lead')){
      by('advance').textContent=more?'▾':'三択へ';
      by('dialogue').setAttribute('aria-label',more?'台詞を送る':'三択へ進む');
    }
    by('dialogue').disabled=!more&&!rendered?.next;
    by('advance').hidden=!more&&!rendered?.next;
    if(rendered?.uncle280OpeningEcho&&rendered?.tower234Auto){by('dialogue').disabled=true;by('advance').hidden=true;}
    speakVisibleCollabPage();
    if(!more&&afterPages){const fire=afterPages;afterPages=null;fire();}
  }
  // Window audio and audience audio are intentionally different roles. Never
  // narrate hidden chat under a clip, a DM, the countdown, or the choice overlay.
  const audienceCues={
    'intro-reply-a':'reply-a','intro-reply-b':'reply-b',
    'intro-reply-c':'reply-c','intro-spill':'spill'
  };
  function insetCue(s,key){
    if(s?.storyFlash?.type==='dm')return 'mail';
    if(s?.storyFlash?.type!=='news')return null;
    if(key==='intro-clip'||key==='intro-battle')return 'clip';
    if(key==='intro-timeout')return 'clip-timeout';
    return 'clip-'+(key.match(/intro-reclip-([abc])$/)?.[1]||'a');
  }
  // Move the existing clip card, not a duplicate screen or a second audio player.
  // All distances are read from its real resting location so phone/Desktop and
  // the differently sized first/repeated clips return to exactly that position.
  function measurePrologueWipe334(){
    const card=by('opening-story-flash'), scene=by('scene');
    const w=card.offsetWidth,h=card.offsetHeight,W=scene.clientWidth,H=scene.clientHeight;
    if(card.hidden||card.dataset.kind!=='news'||!w||!h||!W||!H)return false;
    const scale=Math.min(W*.89/w,H*.61/h);
    card.style.setProperty('--clip334-x',(W/2-card.offsetLeft-w/2)+'px');
    card.style.setProperty('--clip334-y',(H/2-card.offsetTop-h/2)+'px');
    card.style.setProperty('--clip334-scale',String(Math.max(1,scale)));
    return true;
  }
  function resetPrologueWipe334(){
    const card=by('opening-story-flash'), player=by('opening-story-inset');
    if(!card?.dataset.clipFocus334)return;
    delete card.dataset.clipFocus334;
    if(player?.dataset.wipeVoice==='playing'){player.dataset.wipeVoice='';player.style?.removeProperty?.('--wipe-voice-duration');}
  }
  window.addEventListener('resize',()=>{if(by('opening-story-flash').dataset.clipFocus334==='center')measurePrologueWipe334();});
  function readPrologueBeat(key,round,s){
    const inset=insetCue(s,key),audience=audienceCues[key];
    dialogueVoice((play,end,current)=>{
      if(inset){
        const animateClip=duration=>{
          const player=by('opening-story-inset');
          if(inset==='mail'||!player?.style||player.hidden||!Number.isFinite(duration)||duration<=0)return;
          player.style.setProperty('--wipe-voice-duration',duration+'s');
          player.dataset.wipeVoice='playing';
        };
        const valid=()=>current()&&round===battleTicket;
        if(inset==='mail'){
          // Mail is a letter, not a video. Preserve its timing and layout.
          voiceDelay342(()=>{if(valid())play('inset-'+inset,()=>play(key),animateClip,true);},245);
          return;
        }
        const card=by('opening-story-flash'),player=by('opening-story-inset');
        const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
        // The clip opens directly at its large centre position. No corner
        // pop or enlargement tween precedes the actual native voice.
        const focused=measurePrologueWipe334();
        if(focused){card.classList?.remove('impact');card.dataset.clipFocus334='center';}
        const start=()=>{
          if(!valid())return;
          play('inset-'+inset,()=>{
            if(!valid())return;
            if(player.dataset.wipeVoice==='playing')player.dataset.wipeVoice='done';
            if(focused){
              card.dataset.clipFocus334='return';
              voiceDelay342(()=>{if(valid()){delete card.dataset.clipFocus334;play(key);}},reduced?0:390);
            }else play(key);
          },animateClip,true);
        };
        voiceDelay342(start,0);
      }else if(audience&&!s.storyFlash&&s.mode==='live'&&s.chat?.length){
        play(key,()=>{
          const live=by('live-ui'), list=by('comments');
          if(live.hidden||!list.childElementCount){end();return;}
          const style=getComputedStyle(list);
          if(style.display==='none'||style.visibility!=='visible'||!list.getClientRects().length){end();return;}
          play('audience-'+audience);
        });
      }else play(key);
    });
  }
  let diamondRun=null,work217Run=null,commentBridge,race182Run,win211=null,winCarry211=[],raceWipe292Run=null,slot294Run=null,minigameIntro338Run=null,bug310Run=null,ending331Run=null,storyHold294=false;
  const win212Beat=key=>/^holiday182-win(?:-[2-6])?$/.test(key);
  // Authored cinematic bridges are explicitly silent, finite, and local to
  // the Chapter 5 reveal. They cannot change the normal dialogue tap contract.
  const stage281Types=new Set(['work','live','off','hold','black','fade-out','fade-in','signal','bed']);
  const stage281SEs=new Set(['hotel101-motor','cow104-radio','chat-arrival','keyboard308','knock308','alarm308','radio321','link321','transfer322','vanish322','ambush324','ambush341','voice344-yui-wait']);
  let stage281ForegroundEpoch=0;
  const stage281For=(s,key)=>{
    const phase=s?.stage281||s?.cinema281;
    return (/^stage(?:281|282|283|308|321|322|324|332|344)-/.test(key)||key==='next-stream324')&&stage281Types.has(phase)&&s?.tower234Auto>0&&!s.line&&!s.speaker&&!s.voice&&!s.workVoice&&!s.voicePages?phase:'';
  };
  function enterMini338(kind,key,round,begin){
    // The pure-dispatch test fixture intentionally has no native DOM; the
    // real browser always runs the new title/voice/countdown first.
    if(!window.Minibattle338?.mount||!window.HTMLElement||!(by('game') instanceof window.HTMLElement)){begin();return;}
    openingAudio?.preload('voice338-tower-instruct');
    minigameIntro338Run=window.Minibattle338.mount({game:by('game'),kind,blocked:()=>document.hidden||!!document.querySelector('dialog[open]'),muted:()=>!!proAudio?.muted,
      voice:(cue,end)=>openingAudio?.play?openingAudio.play(cue,end):end(),makeReady:()=>{battleVoice?.ready();openingAudio?.ready();},
      soundStage:label=>{battleVoice?.stop();battleVoice?.endLaunch();if(label==='READY')battleVoice?.announce('ready');else if(label==='GO!')battleVoice?.announce('go');else battleVoice?.show(label);},
      stopVoice:()=>openingAudio?.stop(),stopSound:()=>{battleVoice?.stop();battleVoice?.endLaunch();},
      done:()=>{minigameIntro338Run=null;if(round===battleTicket&&key===current)begin();}
    });
  }
  function navigate(key) {
    const specialPanel344=by('title-special-dialog');if(specialPanel344.open)specialPanel344.close();
    by('reunion344-caption').hidden=true;delete by('reunion344-caption').dataset.phase;by('reunion344-words').textContent='';delete by('scene').dataset.reunion344;
    minigameIntro338Run?.destroy();minigameIntro338Run=null;
    ending331Run?.destroy();ending331Run=null;by('ending331').hidden=true;
    delete by('scene').dataset.cut284;delete by('scene').dataset.dialogueActor342;
    by('reunion332-float').hidden=true;delete by('scene').dataset.reunion332;
    
    by('chapter308-visual').hidden=true;delete by('chapter308-visual').dataset.kind;
    raceWipe292Run?.destroy();raceWipe292Run=null;slot294Run?.destroy();slot294Run=null;bug310Run?.destroy();bug310Run=null;by('bug310-overlay').hidden=true;storyHold294=false;delete by('scene').dataset.storyHold294;
    dm276ArrivalLocked=false;dm288Elapsed=0;delete by('scene').dataset.dm276Arrival;delete by('scene').dataset.dm288Type;delete by('scene').dataset.dm288Motion;delete by('scene').dataset.dm288Lines;
    by('dm288-header').hidden=true;by('slot289-overlay').hidden=true;delete by('scene').dataset.slot289Ready;
    delete by('scene').dataset.dm263;delete by('scene').dataset.reveal264;delete by('scene').dataset.openingEcho;
    delete by('scene').dataset.stage281;delete by('scene').dataset.stage282Caller;delete by('scene').dataset.stage283Caption;delete by('game').dataset.stage281;delete by('game').dataset.stage281Ready;
    if(diamondRun){diamondRun.destroy();diamondRun=null;}
    if(work217Run){work217Run.destroy();work217Run=null}delete by("scene").dataset.tower234;delete by("scene").dataset.tower234Fx;delete by("scene").dataset.worldCollapseImpact;delete by("scene").dataset.worldCollapsePhase;if(!key.startsWith('zintro258-')){delete by('scene').dataset.zintro258;delete by('scene').dataset.zintro258Beat;}by("next-stream245").hidden=true;delete by("scene").dataset.nextStream245;delete by("scene").dataset.room221;delete by("scene").dataset.home219;delete by("scene").dataset.work217;delete by("game").dataset.work217;
    if(!win212Beat(key)){win211?.destroy();win211=null;winCarry211=[];}
    if(race182Run){race182Run.destroy();race182Run=null;}
    if(key!==window.cowshed104Hold&&key!=='cow104-cut')commentBridge?.close();
    // The result event returns to the novel through its own save checkpoint.

    heartUI?.clear();
    if(key!=='c1c-opening-3'||current!=='c1c-opening-2'){
      by('collab-thumbnail80').hidden=true;delete by('scene').dataset.thumbnail80;
    }
    dialogueInputPending=false;voicePagePlayed=-1;resetDialogueVoice();
    const round=++battleTicket;battleVoice?.stopBrief?.();decision?.clear();activeLaunch?.stop();activeLaunch=null;countDisplay('');battleVoice?.stop();battleVoice?.endLaunch();by('battle-launch').hidden=true;by('battle-brief').hidden=true;by('collab-vs').hidden=true;by('game').dataset.launch='';openingAudio?.stop();afterPages=null;briefEntry=null;revealMorningThread=null;pageList=[];pageIndex=0;
    if(key==='title'){
      prefetched.clear();
      cow104?.render('');
      window.renderHoliday170?.(by('scene'),null);
      window.renderArchive178Overlay?.(by('scene'),null);
      window.renderHoliday178Night?.(by('scene'),null);
      delete by('scene').dataset.holiday178;delete by('scene').dataset.holiday182;
      battleVoice?.stop();
      if(finished)clearSave();
      if(debugRun67){debugRun67=false;debugJump67?.setActive?.(false);}
      debugJump67?.close?.();
      proAudio?.apply(null,key);current=key;viewMode='';by('game').dataset.cut='';++pictureTicket;stopPictureListeners();
      by('title').hidden=false;by('scene').hidden=true;by('comments').replaceChildren();
      const primary=updateContinue();
      if(keyboard)primary.focus({preventScroll:true});
      return;
    }
    if(key==='again'){
      reviewProjection104=false;
      chapter=1;checkpointSubs=10000;subs=checkpointSubs;dayChoice=null;finished=false;applied.clear();key='hello';
    }else if(key==='retry'){
      subs=checkpointSubs;dayChoice=null;applied.clear();key=packs[chapter]?.entry||'unavailable';
    }else if(key==='advance'){
      if(finished)return;
      checkpointSubs=subs;
      if(chapter===6){
        finished=true;applied.clear();
        key=packs[6]?.ending||'complete';
      }else{
        ++chapter;dayChoice=null;applied.clear();key=packs[chapter]?.entry||'unavailable';
      }
    }
    if(chapter===1&&(key==='set-message'||key==='set-paper')){
      dayChoice=key==='set-message'?'message':'paper';key=firstLiveKey;
    }
    if(key.startsWith('chat-timeout:')){
      const original=key.slice(13);
      const source=packs[chapter].states[original];
      const bad=source?.choices?.find(([,to])=>/bad/.test(to))?.[1];
      if(source&&bad)packs[chapter].states[key]={
        art:source.art,mode:'live',speaker:'みるく',mood:'fail',pro:'timed-out',music:'battle',
        line:'待って、まだ話すから！　……だめだ。私が説明する前に、コメント欄が結論を決めちゃった。',
        chat:[['ツン','……返事なし？'],['通り雨','もう答え出たでしょ'],['ねむポテ','待って。話す時間くらいあげようよ']],
        next:bad
      };
    }
    if(chapter===2&&key===packs[3]?.entry&&window.isHoliday170?.(key)){
      chapter=3;checkpointSubs=subs;dayChoice=null;applied.clear();
    }
    if(!reviewAllows(chapter,key)&&chapter>=2){chapter=2;key=window.cowshed104Hold;}
    let base=packs[chapter]?.states?.[key];
    if(key==='complete'){
      base={art:'epilogue', mood:'relief', speaker:'ゆい', count:true,
        line:subs>=100000?'十万人。明日も、ちゃんと最初の一人に「こんばんは」って言おう。':'目標まではもう少し。明日も、最初の一人に「こんばんは」って言おう。',
        mark:'♡', next:'epilogue-last'};
    }else if(key==='epilogue-last'){
      base={art:'epilogue', mood:'evasive', speaker:'ゆい',line:'よし、今日こそ本当に配信は切った。……麦茶まで配信したわけじゃないよね？',
        choices:[['タイトルへ','title']]};
    }else if(!base){
      key='unavailable';
      base={speaker:'',line:'第'+chapter+'章のシーンデータが見つかりません。',choices:[['タイトルへ','title']]};
    }
    const cutIn=pendingCutIn;pendingCutIn=null;
    if(cutIn!==null)base={...base,duel:'answer',portrait:cutIn};
    const s=chapter===1&&key==='flinch'?{
      ...base,
      line:dayChoice==='message'
        ? 'ピコン！　頼んでた入荷の連絡だ。……スマホ共有のランプ、まだ光ってる？'
        : 'ピコン！　バイト先のシフト通知だ。……スマホ共有のランプ、まだ光ってる？',
      chat:base.chat.map(([name,msg])=>name==='ハル'
        ? [name,dayChoice==='message'?'返信は配信の後で':'待機で隠せそう']:[name,msg])
    }:base;
    const carryPiano291=chapter===5&&key==='inherit267-opening'&&current==='inherit267-black';
    current=key;
    const direction284=window.StoryCut284;
    const shot284=chapter===5?direction284?.mark(by('scene'),key):'';
    const stage281=stage281For(s,key);
    if(s.reunion332Visual==='fly'){by('reunion332-float').hidden=false;by('scene').dataset.reunion332='fly';}
    const openingEcho283=!!s.uncle280OpeningEcho&&s.voice==='hello'&&s.tower234Auto>0;
    const candidate281SE=s.stage281SE||s.cinema281SE;
    const stage281SE=stage281&&!s.tower234Fx&&stage281SEs.has(candidate281SE)?candidate281SE:'';
    if(s.chapter308Visual==='alert'&&browserClock)window.Bug310?.preload?.();
    if(stage281){
      by('scene').dataset.stage281=stage281;by('game').dataset.stage281=stage281;
      by('game').dataset.stage281Ready='pending';
      by('scene').style.setProperty('--stage281-duration',s.tower234Auto+'ms');
    }
    const raceWipe292=!!s.raceWipe292,slot289=!!s.slot289;
    if(slot289){by('slot289-overlay').hidden=false;by('scene').dataset.slot289Ready='pending';}
    const dm288Notice=isDm288Notice(s);
    if(dm288Notice){
      by('scene').dataset.dm288Type=s.line==='ペナルティ'?'danger':'message';
      by('scene').dataset.dm288Lines=(s.displayLines||[s.line||'']).join('\n').split('\n').filter(line=>line.trim()).length>1?'multi':'single';
      by('dm288-header').hidden=false;
      if(browserClock){
        dm276ArrivalLocked=true;by('scene').dataset.dm276Arrival='pending';by('scene').dataset.dm288Motion='paused';by('dialogue').setAttribute('aria-disabled','true');
      }
    }
    const openingLook=key==='hello'||s.inherit267Opening===true;
    by('scene').dataset.beat=key;
    if(s.inherit267Opening){by('scene').dataset.openingEcho='yes';by('scene').style.setProperty('--echo286-black','0');}
    rendered=s;
    by('scene').dataset.storyVoiceSkip=manualStoryVoiceSkip(s,key)?'yes':'';
    const actor342=dialogueActor342(s);if(actor342)by('scene').dataset.dialogueActor342=actor342;else delete by('scene').dataset.dialogueActor342;
    window.renderHoliday170?.(by('scene'),s);
    if(s.home219)by('scene').dataset.home219=s.home219;
    if(s.room221)by('scene').dataset.room221=String(s.room221);
    if(s.tower234)by('scene').dataset.tower234=s.tower234;
    if(s.tower234Fx)by('scene').dataset.tower234Fx=s.tower234Fx;
    if(s.nextStream245)by('scene').dataset.nextStream245='yes';
    if(s.work217){by('scene').dataset.work217=String(s.work217);by('game').dataset.work217=String(s.work217)}
    if(s.holiday182)by('scene').dataset.holiday182=s.holiday182;else delete by('scene').dataset.holiday182;
    if(s.holiday178)by('scene').dataset.holiday178=s.holiday178;
    else delete by('scene').dataset.holiday178;
    window.renderArchive178Overlay?.(by('scene'),s,s.archive179Action?()=>{
      if(round===battleTicket&&current===key&&!document.querySelector('dialog[open]'))navigate(s.archive179Action);
    }:null);
    window.renderHoliday178Night?.(by('scene'),s);
    let gain=0;
    if(!finished&&!applied.has(key)&&Number.isFinite(s.gain)&&s.gain>0){
      gain=Math.floor(s.gain);subs+=gain;applied.add(key);
    }
    by('title').hidden=true;by('scene').hidden=false;
    if(s.zintro258){by('scene').dataset.zintro258=s.zintro258;by('scene').dataset.zintro258Beat=s.zintro258Beat;}
    if(dm288Notice)by('scene').dataset.dm263='message';
    else if(s.dm263)by('scene').dataset.dm263=s.dm263;
    if(s.reveal264)by('scene').dataset.reveal264=s.reveal264;
    // Keep the live set behind the foreground thumbnail, including when a
    // save is restored straight into the reaction beat.
    const thumbnailBackdrop=key==='c1c-opening-3'?packs[1].states['c1c-opening-2']?.art:null;
    presentPicture(thumbnailBackdrop?{...s,art:thumbnailBackdrop}:s,key);
    by("scene-art").alt=s.artAlt||"";
    if(browserClock&&win212Beat(key)&&!win211){win211=window.CommentRace?.winFireworks?.(by('scene'),winCarry211);winCarry211=[];}
    saveScene();
    // Keep one linear beat warm, never fetch images/audio for every path.
    const constrained=browserClock&&typeof navigator!=='undefined'&&(navigator.connection?.saveData||/^(?:slow-)?2g$/.test(navigator.connection?.effectiveType||''));
    const upcoming=constrained?[]:[s.next||((s.choices||[]).length===1?s.choices[0][1]:null)].filter(Boolean);
    for(const to of upcoming){
      const upcomingState=packs[chapter]?.states?.[to]||(chapter===2&&to===packs[3]?.entry&&window.isHoliday170?.(to)?packs[3]?.states?.[to]:null);
      if(upcomingState?.cut)loadCutArt(upcomingState.cut);
      else if(upcomingState?.mode&&upcomingState.mode!==(s.mode||'room'))loadCutArt(upcomingState.mode==='work'?'work':upcomingState.mode==='live'?'live':'');
      if(to==='intro-coffee')loadCutArt('coffee');
      const upcomingVoice=upcomingState?.voicePages?.[0]?.cue||upcomingState?.voice||upcomingState?.workVoice||to;
      if(isDm288Notice(upcomingState))openingAudio?.preload('dm276-notice');
      const nextStageSE=upcomingState?.stage281SE||upcomingState?.cinema281SE;
      if(stage281For(upcomingState,to)&&!upcomingState.tower234Fx&&stage281SEs.has(nextStageSE))openingAudio?.preload(nextStageSE);
      openingAudio?.preload(window.rinoPhrases79?.[upcomingVoice]?.key||upcomingVoice);if(upcomingState?.loop271Death)openingAudio?.preload('zintro258-impact');if(upcomingState?.tower234Fx==='glitch')openingAudio?.preload('cow104-radio');if(upcomingState?.tower234Fx==='collapse')openingAudio?.preload('world-collapse-impact285');
      const inset=insetCue(upcomingState,to);
      if(inset)openingAudio?.preload('inset-'+inset);
      else if(audienceCues[to])openingAudio?.preload('audience-'+audienceCues[to]);
      if(to==='advance')prefetch(chapter===6?packs[6]?.states?.[packs[6]?.ending]?.art:packs[chapter+1]?.states?.[packs[chapter+1]?.entry]?.art);
      else if(to==='retry')prefetch(packs[chapter]?.states?.[packs[chapter]?.entry]?.art);
      else if(to.startsWith('set-')&&chapter===1)prefetch(packs[1].states[firstLiveKey].art);
      else prefetch(upcomingState?.art);
    }
    if(chapter===5&&['uncle289-challenge','uncle289-bet'].includes(key))prefetch('uncle292-win');
    if(s.tower234==='signoff'||s.tower234Fx==='glitch'){prefetch('tower243-collapse');openingAudio?.preload('world-collapse-impact285');}
    const cue=s.zintro258||s.dm263||dm288Notice?'':s.section==='room-2'?'配信後｜ゆいの部屋'
      :s.section==='next-morning'?'翌朝｜バイトへ'
      :openingLook?'プロローグ｜配信'
      :key==='prologue-room'?'プロローグ｜ゆいの部屋'
      :key==='holiday170-noon'?'第3章｜休日'
      :key===packs[chapter]?.entry?'第'+chapter+'章｜'+workLocations[chapter]
      :eveningStarts.has(key)?'その夜｜配信'
      :finished&&(key===packs[6]?.ending||key==='complete')?'エピローグ':'';
    const mode=s.mode||'room';
    cow104?.render(s.cow104);
    if(s.cow104){
      const title=by('cow104-title');
      if(!title.getAttribute('src'))title.src=title.dataset.src;
      openingAudio?.preload('cow104-radio');
      if(s.cow104==='greet'||s.cow104==='tease')openingAudio?.preload('chat-arrival');
      if(s.cow112Notice)openingAudio?.preload('cow104-man');
      const upcoming=packs[chapter]?.states[s.next];
      for(const cue of upcoming?.cow113ChatVoice||upcoming?.cow114StormVoice||[])openingAudio?.preload(cue);
      if(upcoming?.voice?.startsWith('cow113-'))openingAudio?.preload(upcoming.voice);
    }
    // Presentation-only extension: retain the exact story graph and save signature.
    const collapse285=s.tower234Fx==='collapse';
    const authoredAuto=collapse285?6900:s.tower234Auto||s.holiday178Auto||(s.cow104?s.cow104Auto:0);
    const sceneAuto=dm288Notice&&authoredAuto?Math.max(dm288AutoMin,authoredAuto):authoredAuto;
    if(collapse285){
      by('scene').dataset.worldCollapsePhase='city';
      delete by('tower244-world-title').dataset.wordmark;
      openingAudio?.preload('world-collapse-impact285');
    }
    if(browserClock&&sceneAuto){
      // Use a foreground clock instead of depending on painting in the desktop wrapper.
      // A background tab or open settings cannot consume the freeze or voice window.
      let elapsed=0,last=performance.now(),impactRequested=false,impactAt=0,titleAt=null,quietAt=null,impactToken=0,impactFallback=null;
      let stageReadyBefore=false,stageSERequested=false,stageSEFinished=true,stageEpoch=stage281ForegroundEpoch,echoVoiceRequested=false,wipeStarted=false,wipeDone=!raceWipe292;
      let stageSESerial=0,wait344RequestAt=null,wait344VoiceEnd=null,wait344FadeAt=null;
      const auto=()=>{
        if(round!==battleTicket||key!==current)return;
        const now=performance.now(),delta=Math.max(0,Math.min(140,now-last));last=now;
        const viewReady=!document.hidden&&!document.querySelector('dialog[open]')&&
          (!by('scene-art').hasAttribute('data-loading')||s.tower234Fx==='black');
        const scopedForeground=stage281||openingEcho283||collapse285||dm288Notice||slot289||raceWipe292;
        const stageInterrupted=scopedForeground&&stageEpoch!==stage281ForegroundEpoch;
        stageEpoch=stage281ForegroundEpoch;
        if(dm288Notice)elapsed=dm288Elapsed;
        else if(viewReady&&(!scopedForeground||stageReadyBefore&&!stageInterrupted))elapsed+=delta;
        if(raceWipe292){
          if(viewReady&&!wipeStarted){
            wipeStarted=true;
            try{
              raceWipe292Run=window.makeRace215Flag?.(by('scene'),3)||null;
              if(raceWipe292Run)raceWipe292Run.play('in',()=>{
                if(round!==battleTicket||key!==current)return;
                const next=packs[chapter]?.states[s.next];
                if(next){presentPicture(next,key);by('scene-art').alt=next.artAlt||'';if(by('scene-art').hasAttribute('data-loading'))raceWipe292Run?.setPaused(true);}
              },()=>{if(round===battleTicket&&key===current)wipeDone=true;});
              else wipeDone=true;
            }catch{
              raceWipe292Run?.destroy();raceWipe292Run=null;wipeDone=true;
            }
          }
          raceWipe292Run?.setPaused(!viewReady);
          if(!wipeDone&&elapsed>=1600){raceWipe292Run?.destroy();raceWipe292Run=null;wipeDone=true;}
          stageReadyBefore=viewReady;
        }
        if(stage281){
          by('game').dataset.stage281Ready=viewReady?'playing':stageReadyBefore?'paused':(by('game').dataset.stage281Ready==='pending'?'pending':'paused');
          if((stageInterrupted||!viewReady)&&stageSERequested&&!stageSEFinished){
            ++stageSESerial;openingAudio?.stop();stageSEFinished=true;
            // Ordinary bridge accents are never repeated. This sole voiced
            // caption, however, finishes its emotional line after a pause.
            if(s.reunion344Caption){stageSERequested=false;wait344VoiceEnd=null;}
          }
          if(viewReady&&stage281SE&&!stageSERequested&&(!s.reunion344Caption||elapsed>=600)){
            stageSERequested=true;const attempt=++stageSESerial;wait344RequestAt=elapsed;
            if(openingAudio&&!proAudio?.muted){
              stageSEFinished=false;
              openingAudio.play(stage281SE,()=>{if(round===battleTicket&&key===current&&attempt===stageSESerial){stageSEFinished=true;wait344VoiceEnd=elapsed;}});
            }else wait344VoiceEnd=elapsed;
          }
          if(s.reunion344Caption&&viewReady){
            const panel=by('reunion344-caption');
            if(elapsed>=600&&panel.dataset.phase==='black')panel.dataset.phase='show';
            // Bound a blocked media request. Keep a readable second after
            // completion, also when loading or interruption delays the line.
            if(stageSERequested&&!stageSEFinished&&elapsed>=wait344RequestAt+3500){++stageSESerial;openingAudio?.stop();stageSEFinished=true;wait344VoiceEnd=elapsed;}
            if(stageSERequested&&stageSEFinished&&wait344FadeAt===null&&elapsed>=Math.max(3900,(wait344VoiceEnd??elapsed)+1000)){
              wait344FadeAt=elapsed;panel.dataset.phase='fade';
            }
          }
          stageReadyBefore=viewReady;
        }
        if(openingEcho283){
          // The authored 5.6 s audio cut and this veil share visible foreground time.
          const opacity=Math.max(0,Math.min(1,(elapsed-3400)/2200));
          by('scene').style.setProperty('--echo286-black',String(opacity));
          if(viewReady&&echoVoiceRequested)proAudio?.alignEcho286?.(elapsed);
          // Play the original take exactly once, once the picture is actually
          // visible; this is only the self-contained Chapter 5 echo.
          if(viewReady&&!echoVoiceRequested){echoVoiceRequested=true;proAudio?.apply(s,key);dialogueVoice(play=>play('hello'),true,3800);}
          stageReadyBefore=viewReady;
        }
        if(viewReady&&s.zintro258Beat==='breath'&&s.next!=='stage324-ambush'&&elapsed>=330&&!impactRequested){impactRequested=true;if(!proAudio?.muted)openingAudio?.play('zintro258-impact');}
        if(collapse285){
          // The 420ms picture fade is NOT counted as time spent in complete black.
          // Phase timing, including the 3.30s title hold, debits foreground time only.
          const scene=by('scene'),title=by('tower244-world-title');
          if((stageInterrupted||!viewReady)&&impactRequested&&titleAt===null){
            impactToken++;impactRequested=false;openingAudio?.stop();
          }
          stageReadyBefore=viewReady;
          if(viewReady){
            if(elapsed>=2100&&scene.dataset.worldCollapsePhase==='city')scene.dataset.worldCollapsePhase='blackout';
            if(elapsed>=2570&&quietAt===null){
              quietAt=elapsed;scene.dataset.worldCollapsePhase='silence';
            }
            if(quietAt!==null&&elapsed-quietAt>=1050&&!impactRequested){
              impactRequested=true;impactAt=elapsed;
              const token=++impactToken;
              // Paint in the actual sound-start callback, not one polling tick later.
              const reveal=()=>{
                if(token!==impactToken||round!==battleTicket||key!==current||titleAt!==null||
                   document.hidden||document.querySelector('dialog[open]')||by('scene-art').hasAttribute('data-loading'))return;
                const img=title.querySelector('img');
                if(img&&(!img.complete||!img.naturalWidth))title.dataset.wordmark='fallback';
                titleAt=elapsed;scene.dataset.worldCollapsePhase='title';scene.dataset.worldCollapseImpact='yes';
              };
              if(proAudio?.muted||!openingAudio)reveal();
              else openingAudio.play('world-collapse-impact285',reveal,reveal);
              // Save the same guarded callback for a blocked/undecodable media request.
              impactFallback=reveal;
            }
            if(impactRequested&&titleAt===null&&elapsed-impactAt>=700){
              openingAudio?.stop();impactFallback?.();
            }
          }
        }
        // The 3.7s hotel motor is an accent, deliberately cut at the authored
        // shot boundary. A short notification may finish naturally, with at
        // most 500ms extra foreground grace for a slow media start. navigate()
        // stops the shared speech player before any following voice begins.
        const stageSEReady=!stage281||stageSEFinished||elapsed>=sceneAuto+(stage281SE==='hotel101-motor'?0:500);
        if(viewReady&&elapsed>=sceneAuto&&stageSEReady&&(!s.reunion344Caption||wait344FadeAt!==null&&elapsed>=wait344FadeAt+850)&&wipeDone&&!dialogueVoiceLocked&&!dm276ArrivalLocked&&(!collapse285||(titleAt!==null&&elapsed-titleAt>=3300)))navigate(s.next);else setTimeout(auto,45);
      };
      setTimeout(auto,45);
    }
    by('game').dataset.battleIntro=key==='intro-choice'?'yes':'';
    const cut=s.cut===false||(s.race182&&viewMode==='end')?'':s.cut||window.holiday176CutFor?.(key)||(key==='intro-coffee'&&viewMode==='room'?'coffee':!viewMode||viewMode===mode||s.pro==='gameover'?'':mode==='work'?'work':viewMode==='live'?'off':mode==='live'?'live':'');
    by('game').dataset.greeting336=key==='holiday178-night'?'yes':'';
    if(cut){
      loadCutArt(cut);
      by('cut-transition-word').textContent=({off:'配信終了',off98:'配信終了',sleep98:'',dawn98:'',app100:'',work:'バイトへ',live:'配信開始',battle:'反論開始！',wake:'',coffee:'',home71:'帰宅',hotelHome115:'','stream-later121':key==='holiday178-night'?'その夜':'しばらくして'})[cut];
      by('game').dataset.cut=cut;
    }else by('game').dataset.cut='';
    viewMode=mode;
    // The old work scenes intentionally choose their work loop by mode.
    // New silent bridges own their music explicitly, including true silence.
    const scored=chapter===5?(direction284?.mixFor(s,key)||s):s;
    if(chapter===5&&['inherit267-memory','inherit267-start','inherit267-press','inherit267-black','inherit267-opening'].includes(key))proAudio?.preloadEcho291?.();
    proAudio?.apply(openingEcho283?{...s,music:carryPiano291?'piano281':''}:stage281&&s.mode==='work'?{...scored,mode:'room'}:scored,openingLook&&!openingEcho283?'hello':key);
    if(s.ending331){
      const scene=by('scene');scene.dataset.mode='room';scene.dataset.pro='';scene.dataset.frame='';
      scene.setAttribute('aria-label','エンドロール');
      by('game-over').hidden=by('choices').hidden=by('dialogue').hidden=by('live-ui').hidden=by('speaker').hidden=by('advance').hidden=true;
      by('dialogue').disabled=true;by('ending331').hidden=false;
      if(browserClock)ending331Run=window.Ending331?.mount({root:by('ending331'),blocked:()=>document.hidden||!!document.querySelector('dialog[open]'),done:()=>{
        if(round!==battleTicket||current!==key)return;
        if(debugRun67||reviewProjection104)endingTitlePreview331=true;
        else {endingTitleSession331=true;window.Ending331.writeClear(localStorage);}
        navigate('title');
      }});
      return;
    }
    if(s.nextStream245){
      // A real persistent checkpoint, not a splash that returns to the title.
      by('scene').dataset.mode='room';by('scene').dataset.pro='';by('scene').dataset.frame='';
      by('scene').setAttribute('aria-label','次回配信をお待ちください');
      by('game-over').hidden=by('choices').hidden=by('dialogue').hidden=by('live-ui').hidden=true;
      by('next-stream245').hidden=false;by('advance').hidden=true;
      return;
    }
    if(s.tower234Fx){
      // Deliberately no chapter stamp, no explanation, and no extra controls.
      by('scene').dataset.mode=s.mode||'room';by('scene').dataset.pro='';by('scene').dataset.frame='';
      by('scene').setAttribute('aria-label',s.tower234Fx==='glitch'?'配信映像の途絶':s.tower234Fx==='collapse'?'世界崩壊':'暗転');
      by('game-over').hidden=by('choices').hidden=by('dialogue').hidden=by('live-ui').hidden=true;
      if(stage281){by('speaker').hidden=by('advance').hidden=true;by('dialogue').disabled=true;}
      if(browserClock&&s.loop271Death)openingAudio?.play('zintro258-impact');
      if(browserClock&&s.tower234Fx==='glitch')openingAudio?.play('cow104-radio');
      return;
    }
    if(stage281){
      // No new buttons, narration, captions or UI on the bridge. The
      // established cut overlay is outside #scene, and remains visible.
      const scene=by('scene');scene.dataset.mode='room';scene.dataset.pro='';scene.dataset.frame='';
      scene.setAttribute('aria-label',stage281==='hold'?'無言の余韻':'場面転換');
      by('game-over').hidden=by('choices').hidden=by('dialogue').hidden=by('live-ui').hidden=true;
      by('speaker').hidden=by('advance').hidden=true;
      by('dialogue').disabled=true;
      // An incoming call is the one authored visual-only notification. Use
      // the original readable DM frame: silent, not a clickable new control.
      if(s.chapter308Visual){const panel=by('chapter308-visual');panel.dataset.kind=s.chapter308Visual;panel.hidden=false;scene.setAttribute('aria-label',s.chapter308Visual.startsWith('final324-')?s.artAlt:s.chapter308Visual==='transfer-start'?'転送を開始':'transfer-vanish'===s.chapter308Visual?'おじさんが転送される':s.chapter308Visual==='cleared'?'攻撃ウイルスが排除されました':s.chapter308Visual==='dialogue-mode'?'対話モードに移行します':s.chapter308Visual==='records'?'並行世界の研究資料':s.chapter308Visual==='call'?'ゆいへメッセージ送信':'未承認の接続を検出しました');}
      if(s.stage282Caller==='ゆい'){
        scene.dataset.stage282Caller=s.stage282Caller;scene.dataset.dm263='message';
        scene.setAttribute('aria-label','ゆいから着信');
        by('words').textContent='ゆいから着信';by('dialogue').hidden=false;
        by('dialogue').setAttribute('aria-label','ゆいから着信');
      }
      // A short narrated-in-text ellipsis uses the game's existing black
      // prelude typography, not a new dialogue, voice or interactive button.
      // A single intimate black-screen thought, deliberately outside the
      // normal dialogue frame. Its readable/voice lead-in shares the actual
      // foreground stage clock with the next close-up's preloaded image.
      if(s.reunion344Caption){
        scene.dataset.reunion344='wait';scene.setAttribute('aria-label',s.reunion344Caption);
        by('reunion344-words').textContent=s.reunion344Caption;by('reunion344-caption').dataset.phase='black';by('reunion344-caption').hidden=false;
      }
      if(typeof s.stage283Caption==='string'&&s.stage283Caption){
        scene.dataset.stage283Caption='yes';scene.dataset.dm263='prelude';
        const accessible=s.stage283Caption.replace(/\n/g,'');
        scene.setAttribute('aria-label',accessible);
        by('words').textContent=s.stage283Caption;by('dialogue').hidden=false;
        by('dialogue').setAttribute('aria-label',accessible);
      }
      return;
    }
    if(s.home219){
      const scene=by('scene');scene.dataset.mode='room';scene.dataset.pro='';scene.dataset.nightYui='';scene.setAttribute('aria-label','第4章｜帰宅');
      by('game-over').hidden=by('choices').hidden=by('dialogue').hidden=by('live-ui').hidden=true;
      if(browserClock)work217Run=window.Home219?.mount({scene,state:s,done:()=>{if(round===battleTicket&&current===key&&s.next)navigate(s.next)}});
      return;
    }
    if(s.work217){
      const scene=by('scene');scene.dataset.mode='work';scene.dataset.pro='';scene.dataset.nightYui='';scene.setAttribute('aria-label','第4章｜'+((s.work337?s.work337.zone==='collect':s.work217<=2)?'ごみ収集':'工事現場'));
      if(s.work217<=3){const stamp=by('cut-work217-double');if(!stamp.getAttribute('src'))stamp.src=stamp.dataset.src}
      by('game-over').hidden=true;by('choices').hidden=true;by('dialogue').hidden=true;by('live-ui').hidden=true;
      if(browserClock)work217Run=window.Work217?.mount({scene,state:s,muted:()=>proAudio?.muted,audioContext:()=>proAudio?.foleyContext,done:()=>{if(round===battleTicket&&current===key&&s.next)navigate(s.next)}});
      return;
    }
    if(s.bug310){
      by('game-over').hidden=by('dialogue').hidden=by('choices').hidden=by('live-ui').hidden=true;
      const scene=by('scene');scene.dataset.pro='';scene.dataset.mode='room';scene.setAttribute('aria-label','BUG BUG！ ういるすバトル！');
      by('bug310-overlay').hidden=false;
      if(browserClock&&window.Bug310?.mount)bug310Run=window.Bug310.mount({root:by('bug310-overlay'),muted:()=>!!proAudio?.muted,audioContext:()=>proAudio?.foleyContext,blocked:()=>document.hidden||!!document.querySelector('dialog[open]'),voice:(cue,end)=>openingAudio?.play?openingAudio.play(cue,end):end(),stopVoice:()=>openingAudio?.stop(),done:()=>{if(round===battleTicket&&current===key&&s.next)navigate(s.next);}});
      return;
    }
    if(s.slot294){
      by('game-over').hidden=by('dialogue').hidden=by('choices').hidden=by('live-ui').hidden=true;
      const scene=by('scene');scene.dataset.pro='';scene.dataset.mode='room';scene.dataset.slot289Ready='playing';scene.setAttribute('aria-label','MILK PANIC パチスロ');
      if(browserClock&&window.Slot303?.mount){enterMini338('slot',key,round,()=>{slot294Run=window.Slot303.mount({root:by('slot289-overlay'),muted:()=>!!proAudio?.muted,audioContext:()=>proAudio?.foleyContext,blocked:()=>document.hidden||!!document.querySelector('dialog[open]'),done:()=>{if(round===battleTicket&&current===key&&s.next)navigate(s.next);}});});}
      return;
    }
    if(browserClock&&s.zombie231){
      prefetch(s.final324Battle?packs[5]?.states?.['stage324-time-cut']?.art:packs[5]?.states?.['zloop262-grief-1']?.art);
      by('game-over').hidden=by('dialogue').hidden=by('choices').hidden=by('live-ui').hidden=true;
      by('scene').dataset.pro='';by('scene').dataset.mode='room';by('scene').setAttribute('aria-label',s.final324Battle?'第7章｜最終決戦':'ゾンビサバイバル');
      diamondRun=window.makeZombie231Host({game:by('game'),finalMission:!!s.final324Battle,isMuted:()=>!!proAudio?.muted,audioContext:()=>proAudio?.foleyContext,syncMusic:()=>proAudio?.syncCommentBattle?.(),stopMusic:()=>{if(round===battleTicket&&current===key)proAudio?.apply({music:''},key);},onExit:phase=>{if(round===battleTicket&&current===key)navigate(s.final324Battle?(phase==='won'?'stage324-time-cut':'stage324-retry'):(window.NextStream245?.exit(s,phase)||'title'));}});
      return;
    }
    if(browserClock&&s.tower227&&(!s.tower234||s.tower234==='hello'||s.tower234==='launch'||s.towerGame))window.Tower227Draw?.preload?.();
    if(browserClock&&s.towerGame){
      by('game-over').hidden=by('dialogue').hidden=by('choices').hidden=by('live-ui').hidden=true;
      by('scene').dataset.pro='';by('scene').dataset.mode='live';by('scene').setAttribute('aria-label','第4章｜タワーブレイク');
      enterMini338('tower',key,round,()=>{diamondRun=window.makeTower227Host({game:by('game'),isMuted:()=>!!proAudio?.muted,audioContext:()=>proAudio?.foleyContext,syncMusic:()=>proAudio?.syncCommentBattle?.(),prepareWinFrame:()=>{
        if(round!==battleTicket||current!==key)return null;
        const beat=packs[chapter]?.states?.['tower227-win'],art=by('scene-art'),src=safePic(beat?.art);
        if(!src)return null;
        // Decode the identical next story image behind the opaque victory
        // canvas. The host retains its last settled picture until this is ready.
        presentPicture(beat,key);
        return ()=>art.getAttribute('src')===src&&!art.hasAttribute('data-loading')&&(art.hasAttribute('data-missing')||(art.complete&&art.naturalWidth>0));
      },onFinish(result,reason){
        if(round===battleTicket&&current===key)navigate(result==='lose'&&reason==='ammo'?'tower227-ammo-lose':'tower227-'+result);
      }});});return;
    }
    if(browserClock&&s.holiday182==='bet')window.prewarmRace182?.();
    if(browserClock&&s.race182){
      by('game-over').hidden=true;by('scene').dataset.rinoGameover='';by('scene').dataset.pro='';
      if(!constrained){prefetch('race188-anger');openingAudio?.preload('holiday188-anger');}
      by('dialogue').hidden=true;by('choices').hidden=true;by('live-ui').hidden=true;
      const recovery=()=>{
        if(round!==battleTicket||current!==key)return;
        race182Run=null;
        by('dialogue').hidden=false;by('dialogue').disabled=false;
        by('words').textContent='レースを読み込めませんでした。タップしてもう一度。';
        rendered={...s,next:key};
      };
      try{
        race182Run=window.makeRace182Host?.({
          game:by('game'),isMuted:()=>proAudio?.muted,syncMusic:()=>proAudio?.syncCommentBattle?.(),
          onAngerMax(){if(round===battleTicket&&current===key)proAudio?.apply({music:''},key);},
          onFinish(result){
            if(round!==battleTicket||current!==key)return;
            winCarry211=result?.won?result.fireworks||[]:[];
            navigate(result?.reason==='anger'?'holiday182-anger':'holiday182-win');
          },
          onError:recovery
        });
        if(race182Run)return;
      }catch(error){window.qaAudioLog82?.('コメントレース開始失敗',{message:String(error)});}
      recovery();return;
    }
    if(key==='cow104-cut'||s.commentBattle){
      commentBridge?.prepare();
      prefetch('cow121-milk-signoff');prefetch('cow121-yui-offline');
      openingAudio?.preload('cow121-signoff');
    }
    if(s.commentBattle&&commentBridge){
      by('cow104-break').hidden=true;
      commentBridge.open();
    }
    const afterRino=s.postRino98||'';
    const hotelPhase=s.hotel101Phase||'';
    by('scene').dataset.hotel101=hotelPhase;
    const rotor=by('hotel101-rotor');
    rotor.hidden=hotelPhase!=='rotate';
    if(hotelPhase==='rotate'&&browserClock){
      rotor.classList.remove('running');
      void rotor.offsetHeight;
      rotor.classList.add('running');
    }
    if(hotelPhase&&s.next&&s.next!=='c2-start')openingAudio?.preload('h154-'+s.next);
    if(key==='hotel101-last')prefetch('hotel101-chair115');
    if(key==='hotel101-check'){prefetch('hotel101-rotor');prefetch('hotel101-react');openingAudio?.preload('hotel101-motor');}
    by('scene').dataset.postRino98=afterRino;
    if(afterRino==='room'){
      ['post-rino100-detail','yui-morning-chat-phone','post-rino100-reaction','collab50-mix'].forEach(prefetch);
      openingAudio?.preload('chat-arrival');
    }
    if(browserClock&&s.montage100){
      const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
      const focusFrame=by('scene-art');
      // Only count time that the decoded illustration is visible and the
      // player can see it. The transition never advances spoken/read text.
      if(!reduce){
        let elapsed=0,last;
        const run=now=>{
          if(round!==battleTicket||current!==key)return;
          const delta=Math.min(45,now-(last??now));last=now;
          if(!document.hidden&&!document.querySelector('dialog[open]')&&
              !focusFrame.hasAttribute('data-loading'))elapsed+=delta;
          if(elapsed>=s.montage100)navigate(s.next);
          else requestAnimationFrame(run);
        };
        requestAnimationFrame(run);
      }
      if(afterRino==='detail'){
        setTimeout(()=>{if(round===battleTicket&&!document.hidden)openingAudio?.play('chat-arrival');},reduce?0:105);
      }
    }
    by('scene').dataset.pro=s.pro||'';
    by('scene').dataset.collab=s.collabUi||'';
    if(key==='c1c-opening-3')showCollabThumbnail();
    const showVs=!!s.vsRino&&browserClock;
    if(showVs){
      const card=by('collab-vs'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
      const finish=()=>{
        if(round!==battleTicket)return;
        card.hidden=true;card.removeAttribute('data-pending');
        if(s.voicePages)speakVisibleCollabPage();
        else if(s.voice||s.workVoice)sayDialogue(s.voice||s.workVoice);
      };
      card.setAttribute('data-pending','');card.hidden=false;
      let timeout;
      Promise.race([prepareVsRino(),new Promise(resolve=>{timeout=setTimeout(()=>resolve(false),650);})]).then(ok=>{
        clearTimeout(timeout);
        if(round!==battleTicket)return;
        if(!ok){finish();return;}
        card.removeAttribute('data-pending');
        setTimeout(()=>{if(round===battleTicket)openingAudio?.play('vs-rino-hit');},reduced?95:285);
        setTimeout(finish,reduced?700:920);
      });
    }
    by('scene').dataset.collabResponse=key.startsWith('c1c-reply-')?'yes':'';
    by('scene').dataset.collabPhase=s.collabPhase||'';
    by('scene').dataset.collabChoices=s.collabPhase&&!s.line?'yes':'';
    by('scene').dataset.heartKind=s.battle62?.kind||'';
    by('scene').dataset.innerThought=s.innerThought?'yes':'';
    if(key==='c1c-opening-1'){battleVoice?.ready();prepareBattleArt();heartUI?.preload();prefetch('talk-reactions');}
    const collabCaption=by('collab-caption');
    collabCaption.hidden=!s.collabTitle||!!s.line;
    collabCaption.removeAttribute('data-wordmark');
    collabCaption.textContent=s.collabTitle||'';
    // The final round keeps its accepted text heading and original crest.
    if(browserClock&&s.battle62?.kind==='pick'&&s.battle62.round!==3&&s.collabTitle){
      const wordmark=document.createElement('img'), label=document.createElement('span');
      label.className='rino-topic-label89';label.textContent=s.collabTitle;
      wordmark.className='rino-topic-art89';wordmark.alt='';wordmark.setAttribute('aria-hidden','true');wordmark.draggable=false;
      collabCaption.replaceChildren(label,wordmark);
      const ready=()=>{
        if(round===battleTicket&&wordmark.naturalWidth)collabCaption.setAttribute('data-wordmark','yes');
      };
      wordmark.addEventListener('load',ready,{once:true});
      wordmark.src='battle-assets/rino-topic-'+s.battle62.round+'-89.webp';
      if(wordmark.complete)ready();
    }
    by('collab-mixer').hidden=s.collabUi!=='meters';
    by('collab-mixer').dataset.meter=s.meterState||'both';
    by('collab-verdict').hidden=s.collabVerdict!=='bad';
    by('scene').dataset.replyImpact=s.replyImpact?'yes':'';
    const morning=by('morning-insert'), insert=s.insert;
    by('scene').dataset.morning=s.morning?'yes':'';
    by('scene').dataset.morningMessage=s.morning&&!s.line?'yes':'';
    by('scene').dataset.morningInsert=insert?.kind||'';
    by('scene').dataset.waking='';
    morning.hidden=!insert;
    let morningFirstNotify=false;
    if(insert){
      morning.dataset.kind=insert.kind;
      by('morning-insert-label').textContent=insert.label;
      const thread=by('morning-thread');thread.replaceChildren();
      const makeRow=idx=>{
        const [sender,line,attachment]=insert.messages[idx];
        const row=document.createElement('li'),bubble=document.createElement('span');
        row.dataset.sender=sender;
        bubble.className='morning-bubble';
        row.setAttribute('aria-label',(sender==='yui'?'ゆい：':'リノ：')+line+(attachment?.quote?'。'+attachment.quote:''));
        if(attachment){
          row.dataset.attachment='clip';
          const thumbnail=document.createElement('img'),title=document.createElement('strong');
          thumbnail.src=safePic(attachment.thumb);thumbnail.alt='';title.textContent=line;
          bubble.append(thumbnail,title);
          if(attachment.quote){
            const quote=document.createElement('span');quote.textContent=attachment.quote;bubble.append(quote);
          }
        }else bubble.textContent=line;
        row.append(bubble);return row;
      };
      let shown=0;
      const history=Math.min(insert.history||0,insert.messages.length);
      const append=(quiet=false,first=false)=>{
        if(round!==battleTicket||shown>=insert.messages.length)return;
        const index=shown,row=makeRow(shown++);
        if(quiet)row.dataset.history='yes';
        thread.append(row);
        const typing=insert.kind==='thread'&&shown<insert.messages.length&&insert.messages[shown][0]==='collab';
        morning.dataset.rinoTyping=typing?'yes':'';
        if(browserClock){
          thread.scrollTop=thread.scrollHeight;
          if(row.dataset.attachment){
            row.querySelector('img')?.addEventListener('load',()=>{
              if(round===battleTicket)thread.scrollTop=thread.scrollHeight;
            },{once:true});
          }
          if(!quiet&&row.dataset.sender==='collab'&&!(s.hushFirst100&&index===0)){
            if(first)morningFirstNotify=true;
            else openingAudio?.play('chat-arrival');
          }
        }
        if(shown===insert.messages.length){
          morning.dataset.threadReady='yes';
          revealMorningThread=null;
        }
      };
      morning.dataset.threadReady='';
      morning.dataset.rinoTyping='';
      for(let n=0;n<history;n++)append(true);
      if(insert.kind!=='thread'||!browserClock){
        while(shown<insert.messages.length)append(false,true);
      }else if(shown<insert.messages.length){
        revealMorningThread=()=>append();
        let delay=0;
        const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
        (insert.arrivals||[]).forEach((pause,i)=>{
          delay+=reduce?Math.min(pause,400):pause;
          const expect=history+i;
          setTimeout(()=>{if(round===battleTicket&&shown===expect)append();},delay);
        });
      }
    }else{morning.dataset.kind='';morning.dataset.threadReady='';morning.dataset.rinoTyping='';}
    const flash=by('opening-story-flash');
    flash.hidden=!s.storyFlash;
    flash.dataset.kind=s.storyFlash?.type||'';
    by('opening-story-source').textContent=s.storyFlash?.label||'';
    by('opening-story-title').textContent=s.storyFlash?.title||'';
    by('opening-story-quote').textContent=s.storyFlash?.quote||'';
    const inset=by('opening-story-inset'),thumb=by('opening-story-thumb');
    inset.hidden=!s.storyFlash?.thumb;
    inset.dataset.wipeVoice='';
    inset.style?.removeProperty?.('--wipe-voice-duration');
    if(s.storyFlash?.thumb)thumb.src='art/'+s.storyFlash.thumb+'.webp';
    inset.dataset.repeat=s.pro==='rapid-clip'?'yes':'';
    inset.dataset.clip=key==='intro-reclip-c'?'long':key==='intro-timeout'?'still':'short';
    if(browserClock&&s.storyFlash){
      inset.classList.remove('impact');
      void inset.offsetWidth;
      inset.classList.add('impact');
      flash.classList.remove('impact');
      // Only the letter keeps its authored arrival. News opens directly
      // in the foreground when readPrologueBeat starts its actual audio.
      if(s.storyFlash.type==='dm'){void flash.offsetWidth;flash.classList.add('impact');}
    }
    const outcome=by('prologue-result');
    outcome.hidden=!['bad','reclip'].includes(s.pro);
    outcome.textContent=({bad:'ゲスト未接続　｜　BAD END',alarm:'早番・出発のアラーム',reclip:'新着の切り抜き'})[s.pro]||'';
    by('scene').dataset.mode=mode;
    by('scene').dataset.shift71=s.shift71||'';
    by('shift71-phone').hidden=!s.shift71Phone;
    const shiftLabel=by('shift71-label');
    shiftLabel.textContent=({arrival:'集合場所',sorting:'仕分け開始',lift:'声をかけて、二人で',finish:'仕分け完了',home:'夜、自宅'})[s.shift71]||'';
    shiftLabel.hidden=!s.shift71;
    by('scene').dataset.nightYui=(mode==='room'&&(!!afterRino||s.yui213||s.zintro258||s.dm263||dm288Notice||s.work219Thought||s.room221||/^col(?:50|55|56|62)-/.test(s.voice||''))||!!hotelPhase||s.holiday170||s.holiday178&&s.mode==='room'&&s.speaker==='ゆい'||s.speaker==='ゆい'&&window.isCommentFinale121?.(key))?'yes':'';
    by('scene').setAttribute('aria-label',(s.section==='chapter308'?'第7章｜AIの正体':s.section==='finale324'?'第7章｜帰還':'')||(s.zintro258?'崩壊した街｜'+s.artAlt:'')||(s.room221?'第4章｜帰宅':'')||cue||({live:'配信',work:'バイト中',room:'ゆいの日常',end:'ゲームオーバー'}[mode]));
    by('work-cue').hidden=mode!=='work'||!!s.shift71||!!hotelPhase;
    const phase=by('talk-phase'), portrait=by('talk-portrait');
    by('scene').dataset.duel=s.duel||'';
    phase.hidden=!s.duel;
    phase.textContent=({claim:'みるくの先手',challenge:'どのコメントに返す？',answer:'みるくの反論',decision:'配信をどう切り抜ける？'})[s.duel]||'';
    portrait.hidden=!Number.isInteger(s.portrait);
    if(!portrait.hidden){
      portrait.style.setProperty('--tile-x',((s.portrait%4)*100/3)+'%');
      portrait.style.setProperty('--tile-y',(Math.floor(s.portrait/4)*50)+'%');
    }
    if((s.duel||!portrait.hidden)&&!duelArtPrefetched){duelArtPrefetched=true;prefetch('talk-reactions');}
    by('live-ui').hidden=mode!=='live'&&shot284!=='collab';
    const speaking=s.speaker||cue; // Parenthetic dialogue renders the aside without overflowing the compact nameplate.
    if(s.reveal275==='aside'||s.uncle280Inner||s.uncle282Inner)by('speaker').setAttribute('aria-label','おじさんの心の声');else by('speaker').removeAttribute('aria-label');
    const hotelYui=!!hotelPhase&&s.speaker?.startsWith('ゆい');
    by('scene').dataset.yuiNamePlate=(s.speaker==='ゆい'||hotelYui)&&s.line&&(mode==='room'&&(s.morning||by('scene').dataset.nightYui==='yes')||!!hotelPhase||chapter===1&&!!s.shift71)?'yes':'';
    by('words').textContent=s.line;by('speaker').textContent=speaking;by('speaker').hidden=!speaking;
    by('dialogue').hidden=raceWipe292||slot289||!!s.uncle280OpeningEcho&&!s.line||((s.loop271||s.reveal275)&&!s.line)||s.dm263==='sleep'||key==='intro-choice'||s.pro==='gameover'||(['delete','deleted'].includes(s.holiday178))||(!!s.collabPhase||!!s.cow104||!!s.tower234||!!s.zintro258)&&!s.line;
    by('game-over').hidden=s.pro!=='gameover';
    // This legacy skin contains only generic retry/title decals, not the Rino scene art.
    const terminalChoices=!!(s.rinoGameover||s.gameoverChoices);
    by('scene').dataset.rinoGameover=terminalChoices?'yes':'';
    by('game-over').disabled=terminalChoices;
    by('game-over').setAttribute('aria-label',terminalChoices?'ゲームオーバー':'ゲームオーバー。タップして進む');
    if(s.pro==='gameover'&&!terminalChoices&&keyboard)by('game-over').focus({preventScroll:true});
    by('dialogue').disabled=!s.next||!!s.cow104Auto||!!s.tower234Auto;
    if(browserClock&&key==='reveal282-yui-shout'){
      storyHold294=true;by('scene').dataset.storyHold294='yes';by('dialogue').setAttribute('aria-disabled','true');let held=0,last=performance.now();const hold=()=>{if(round!==battleTicket||current!==key)return;const now=performance.now(),delta=Math.min(100,Math.max(0,now-last));last=now;if(!document.hidden&&!document.querySelector('dialog[open]')&&!by('scene-art').hasAttribute('data-loading'))held+=delta;if(held>=1150){storyHold294=false;delete by('scene').dataset.storyHold294;by('dialogue').removeAttribute('aria-disabled');return;}setTimeout(hold,50);};setTimeout(hold,50);
    }by('advance').hidden=!s.next||!!s.cow104Auto||!!s.tower234Auto;
    const badge=by('counter');
    badge.hidden=mode!=='live'||!!s.uncle280||!!s.uncle282;
    const displayedSubs=s.demoSubs??subs;
    const watchers=Math.round(displayedSubs*[0,.024,.034,.051,.042,.061,.069][chapter])+(s.chat?.length||0)*7;
    const stats=(s.collabUi||openingLook||/^intro-/.test(key)?[['登録者',displayedSubs]]:[['同接',watchers],['登録者',displayedSubs]]).map(([label,num])=>{
      const stat=document.createElement('span');stat.className='live-stat';
      stat.textContent=label+' '+num.toLocaleString('ja-JP')+'人';return stat;
    });
    badge.replaceChildren(...stats);
    if(gain){
      const delta=document.createElement('span');
      delta.className='delta';delta.textContent='＋'+gain.toLocaleString('ja-JP');
      badge.append(delta);
    }
    const authoredChat=mode==='live'?(s.chat||[]):[];
    const displayChat=shot284?direction284.chatFor(key,authoredChat):authoredChat;
    const comments=displayChat.slice(0,4).map(([name,msg])=>{
      const li=document.createElement('li'),span=document.createElement('span');
      if(s.tower234||shot284==='collab'){
        // Reuse the accepted illustrated night-stream audience cast.
        li.className='h178-chat-row'+(name===s.chat?.at(-1)?.[0]?' is-first':'');
        li.dataset.fan=String(Math.max(0,['もち','すず','ねむポテ','こむぎ'].indexOf(name)));
        const icon=document.createElement('i'),fan=document.createElement('b');icon.className='h178-fan-badge';icon.setAttribute('aria-hidden','true');
        fan.className='h178-fan-name';fan.textContent=name;span.className='h178-fan-line';span.textContent=msg;li.append(icon,fan,span);return li;
      }
      span.textContent=name;li.append(span,document.createTextNode(msg));return li;
    });
    by('comments').replaceChildren(...comments);by('comments').tabIndex=comments.length?0:-1;by('comments').scrollTop=0;by('scene-layout').scrollTop=0;
    const finalChoices=finished&&!s.next&&!s.choices?[['タイトルへ','title']]:s.choices;
    by('choices').dataset.look=s.choiceLook?.kind||'';
    if(s.duel)prefetch('choice-faces');
    if(s.collabPhase)prefetch('collab50-rino');
    if(browserClock&&(s.collabPhase||key==='intro-choice')){const img=new Image();img.src=briefSource(s.collabPhase||0);}
    if((key==='c1-live-entry'||key==='c1c-opening-1')&&browserClock){
      prepareVsRino();prefetch('collab55-thumbnail');openingAudio?.preload('vs-rino-hit');
    }
    const failure=finalChoices?.find(([,to])=>/bad/.test(to));
    const collabChoices=!!s.collabTimeoutTo||s.battle62?.kind==='pick';
    const launchChoices=collabChoices||s.choiceLook?.kind==='chat'&&finalChoices?.length===3&&(key==='intro-choice'||!!failure);
    const collabRebuttal=mode==='live'&&s.collabUi&&s.line;
    const visualDialogue=s.dm263==='live'||!!s.tower227||!!s.holiday182||s.holiday178==='end'||!!collabRebuttal||!!s.holiday178&&s.speaker==='みるく'&&key!=='uncle289-play'||s.cow104&&s.speaker==='みるく'||s.speaker==='みるく'&&(openingLook||launchChoices||key==='intro-timeout'||key.startsWith('chat-timeout:')||(key.startsWith('intro-')&&s.mode==='live')||s.duel==='answer'||!!s.collabUi&&!!s.line);
    by('scene').dataset.battleSpeaker=collabRebuttal&&s.speaker==='リノ'?'rino':'';
    by('scene').dataset.timed=launchChoices?'yes':'';
    by('scene').dataset.frame=visualDialogue?'yes':'';
    if(visualDialogue||s.morning&&!s.line)by('speaker').hidden=true;
    const collabPrompt=!!s.collabPhase&&key.endsWith('-lead')&&!!s.next;
    by('advance').textContent=collabPrompt?'三択へ':'▾';
    by('dialogue').setAttribute('aria-label',collabPrompt?'三択へ進む':s.holiday178==='end'?'タイトルへ戻る':s.archive178Fx==='viral'?'アーカイブを再生する':dm288Notice||s.morning&&!s.line?'メッセージを読み終えたら進む':'台詞を送る');
    if((visualDialogue||dm288Notice||s.dm263||s.holiday170||s.morning||afterRino||hotelPhase&&hotelPhase!=='rotate'||s.workVoice||s.voice||mode==='room'&&key.startsWith('intro-'))&&s.line){
      pageList=s.displayLines?[s.displayLines.join('\n')]:s.voicePages?.length?s.voicePages.map(p=>p.text):(hotelPhase||openingLook||window.isCommentFinale121?.(key)||afterRino&&s.voice?.startsWith('rino-after-'))?[s.line]:pageDialogue(s.line);
    }
    if(launchChoices&&!collabChoices&&key!=='intro-choice'){
      proAudio?.apply({...s,music:'battle'},key);
      by('game').dataset.cut='battle';by('cut-transition-word').textContent='反論開始！';
    }
    if(s.collabLate){outcome.hidden=false;outcome.textContent='時間切れ';}
    if(s.pro==='timed-out'){
      outcome.hidden=false;outcome.textContent='時間切れ';
    }
    let selectionCommitted=false, canChoose=!launchChoices||!browserClock||!window.makeBattleLaunch;
    const boxes=(finalChoices||[]).map(([label,to],i)=>{
      const b=document.createElement('button');b.className='choice';b.type='button';
      b.style.setProperty('--i',i);
      const card=s.choiceLook?.rows[i];
      if(card&&collabChoices){
        b.className+=' image-choice rino-shared-choice89';
        const face=document.createElement('span');face.className='choice-face';
        const caption=document.createElement('span');caption.className='choice-caption';
        // The script owns wording. Insert only line-break opportunities, never shorter copy.
        const phrasing=s.battle62?.kind==='pick'?{
          2:[['スパチャ全部','読んでるよ！','ありがとう！'],['そのお金、','コラボ企画に','使おう！']],
          3:[['会わなくても','超たくさん！','毎週コラボする！'],['会うと','溶けちゃうから、','画面の中の','みるくを守って'],['リノさんとは','いつか逢いたい','かな…？']]
        }[s.battle62.round]?.[i]:null;
        if(phrasing?.join('')===label){
          caption.dataset.phrased='yes';
          phrasing.forEach((part,n)=>{
            if(n)caption.append(document.createElement('wbr'));
            const phrase=document.createElement('span');phrase.className='choice-phrase';phrase.textContent=part;caption.append(phrase);
          });
        }else caption.textContent=label;
        const chars=Array.from(label.replace(/\s/g,'')).length;
        if(chars<=9)caption.dataset.compactCopy=chars<=7?'extra':'yes';
        face.append(caption);b.append(face);
        b.setAttribute('aria-label',label);
      }else if(card&&launchChoices){
        b.className+=' image-choice';
        const face=document.createElement('span');face.className='choice-face';
        if(key==='intro-choice'){
          const caption=document.createElement('span');caption.className='choice-caption';
          const parts=[['元動画を','ぶつける！'],['煽りに','噛みつく！'],['出禁を','ネタにする！']][i];
          if(parts?.join('')===label){
            caption.dataset.twoLines='yes';
            for(const text of parts){
              const row=document.createElement('span');row.textContent=text;caption.append(row);
            }
          }else caption.textContent=label;
          face.append(caption);
        }else face.textContent=card[2];
        b.append(face);
        b.setAttribute('aria-label',key==='intro-choice'?label:card[1]+'：'+card[2]);
      }else if(card){
        const [tile,name,line]=card;
        b.className+=' opponent-choice';
        const avatar=document.createElement('span');avatar.className='opponent-avatar';
        avatar.setAttribute('aria-hidden','true');
        avatar.style.setProperty('--face-x',(tile%3)*50+'%');
        avatar.style.setProperty('--face-y',tile<3?'0%':'100%');
        const body=document.createElement('span');body.className='opponent-copy';
        const author=document.createElement('span');author.className='opponent-name';author.textContent=name;
        const words=document.createElement('span');words.className='opponent-line';words.textContent=line;
        body.append(author,words);b.append(avatar,body);
        b.setAttribute('aria-label',s.collabPhase?'リノへの返し：'+line:name+'：'+line);
      }else b.textContent=label;
      const usedInDraw=s.disabledChoices335?.includes(i)===true;
      if(usedInDraw){b.disabled=true;b.dataset.drawDisabled335='yes';b.setAttribute('aria-disabled','true');b.setAttribute('aria-label',label+'（同点・使用済み）');}
      const choose=()=>{
        if(usedInDraw)return false;
        if(!canChoose||selectionCommitted||round!==battleTicket)return false;
        if(launchChoices){battleVoice?.stop();battleVoice?.endLaunch();}
        selectionCommitted=true;
        const select=()=>{if(round!==battleTicket)return;if(launchChoices&&!collabChoices&&key!=='intro-choice')pendingCutIn=[6,9,10][i];navigate(to);};
        if(launchChoices&&!s.battle62&&(key==='intro-choice'||collabChoices)&&decision){
          saveScene(to);
          decision.show({label,advance:select,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches});
        }else if(launchChoices&&!s.battle62&&browserClock&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
          b.dataset.picked='yes';setTimeout(select,110);
        }else select();
        return true;
      };
      if(launchChoices&&browserClock){
        // Safari can suppress a synthetic click if an animated target moves under a finger.
        // Commit direct touch/pen at contact; keep regular click and keyboard semantics.
        if(typeof PointerEvent==='function'){
          b.addEventListener('pointerdown',event=>{
            if(event.isPrimary===false||event.button!==0||!['touch','pen'].includes(event.pointerType))return;
            if(choose())event.preventDefault();
          });
        }else{
          b.addEventListener('touchstart',event=>{
            if(event.touches.length===1&&choose())event.preventDefault();
          },{passive:false});
        }
      }
      b.addEventListener('click',choose);
      return b;
    });
    const choiceList=by('choices');
    // Mobile Safari must not position or clip the choices through the novel grid.
    // Mount the same buttons at the scene root, including when restoring at a pick.
    const dock=by(s.collabPhase&&boxes.length===3?'collab-choice-dock':'novel-choice-dock');
    if(choiceList.parentElement&&choiceList.parentElement!==dock)dock.append(choiceList);
    choiceList.replaceChildren(...boxes);choiceList.hidden=!boxes.length;
    if(s.zintro258&&browserClock){
      // Two brief, dry thuds from the existing foley library; the alley cuts them dead.
      if(s.voice){
        // Retain the two running thuds as a short pre-roll on the first
        // spoken beat. The shared speech channel never cuts into a line.
        if(s.zintro258Beat==='escape')dialogueVoice(play=>play('zintro258-tread',()=>play('zintro258-tread',()=>play(s.voice),undefined,true),undefined,true),true,24000);
        else sayDialogue(s.voice);
      }else if(s.zintro258==='escape'&&!proAudio?.muted){
        for(const delay of [90,410])setTimeout(()=>{if(round===battleTicket&&key===current&&!document.hidden&&!document.querySelector('dialog[open]')&&!proAudio?.muted)openingAudio?.play('zintro258-tread');},delay);
      }
    }else if(s.pro==='gameover'&&browserClock){
      openingAudio?.play('game-over-impact');
    }else if(key==='intro-wake'&&browserClock&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      by('scene').dataset.waking='yes';
      voiceDelay342(()=>{if(round!==battleTicket)return;by('scene').dataset.waking='';openingAudio?.play(key);},565);
    }else if(s.cow112Notice&&browserClock){
      dialogueVoice(play=>play('chat-arrival'),true);
    }else if(s.cow104==='man'&&browserClock){
      // Offscreen and subtitle-free, but auto-advance must wait for the whole clip.
      dialogueVoice(play=>play(s.voice),true,6500);
    }else if(s.cow104==='frozen'&&browserClock){
      // The dropout hits once; only three chat voices bubble up out of the flood.
      sayCowshedQueue(['cow104-radio',...s.cow114StormVoice],6500,i=>i===0?330:250);
    }else if(s.cow113ChatVoice&&browserClock){
      // Read the scripted replies one at a time, never over Milk.
      sayCowshedQueue(s.cow113ChatVoice,15000,()=>100);
    }else if(hotelPhase&&browserClock){
      if(hotelPhase==='rotate'){
        dialogueVoice(play=>play('hotel101-motor',()=>play(s.voice),undefined,true),true,15000);
      }else{
        dialogueVoice(play=>play(s.voice),true,12500);
      }
    }else if(morningFirstNotify&&browserClock){
      const voiceTicket=dialogueVoiceTicket;openingAudio?.play('chat-arrival',()=>{if(round===battleTicket&&voiceTicket===dialogueVoiceTicket&&!proAudio?.muted)openingAudio?.play(s.voice||key);});
    }else if(key==='cow121-yui-1'&&browserClock&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      by('scene').dataset.waking='yes';
      voiceDelay342(()=>{if(round!==battleTicket)return;by('scene').dataset.waking='';sayDialogue(s.voice);},560);
    }else if(browserClock&&(s.yui213&&[1,4,5].includes(s.yui213)||s.room221===4)){
      // An unbroken voice lock protects the offline click, foreground pause and her line.
      dialogueVoice((play,end,isCurrent)=>{
        holidayVoicePreroll=true;
        const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
        const hold=s.yui213===1?(reduced?110:650):s.yui213===4||s.room221===4?380:520;
        const wait=()=>{
          let elapsed=0,last=performance.now();
          const step=()=>{
            if(!isCurrent())return;
            const now=performance.now(),dt=Math.max(0,Math.min(90,now-last));last=now;
            if(!document.hidden&&!document.querySelector('dialog[open]')&&!by('scene-art').hasAttribute('data-loading'))elapsed+=dt;
            if(elapsed<hold){voiceDelay342(step,40);return}
            holidayVoicePreroll=false;voiceLockedAt=Date.now();play(s.voice);
          };step();
        };
        if(s.yui213===1)play('w71-fx-setdown',wait,undefined,true);else if(s.yui213===4||s.room221===4)play('yui216-radio',wait,undefined,true);else wait();
      },false,16000);
    }else if(s.tower234Comment&&browserClock){
      openingAudio?.play('chat-arrival');
    }else if(dm288Notice){
      // The shared receipt clock plays the approved mail SE, not a spoken
      // or guessed filename. New mail flags require no separate audio branch.
    }else if(openingEcho283){
      // The foreground auto clock starts this echo, not the generic speech
      // branch, so a delayed image cannot cause a duplicate or early read.
    }else if(s.voice||s.workVoice){
      // Voiced Rino pages start from showPage() only, never from the prior clip ending.
      if(!s.voicePages){
        const voiceTicket=dialogueVoiceTicket;
        const speak=()=>{if(round===battleTicket&&voiceTicket===dialogueVoiceTicket)sayDialogue(s.voice||s.workVoice);};
        if(!showVs){
          if(key==='uncle289-offline'&&browserClock&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
            dialogueVoice((play,end,isCurrent)=>{
              let last=performance.now(),elapsed=0,seen=false,epoch=stage281ForegroundEpoch;
              holidayVoicePreroll=true;
              const wait=()=>{
                if(!isCurrent())return;
                const now=performance.now(),delta=Math.max(0,Math.min(90,now-last));last=now;
                const ready=!document.hidden&&!document.querySelector('dialog[open]')&&!by('scene-art').hasAttribute('data-loading');
                if(ready&&seen&&epoch===stage281ForegroundEpoch)elapsed+=delta;
                epoch=stage281ForegroundEpoch;seen=ready;
                if(elapsed<930){voiceDelay342(wait,40);return;}
                holidayVoicePreroll=false;voiceLockedAt=Date.now();play(s.voice);
              };wait();
            },false,16000);
          }else if(s.collabVerdict==='bad')dialogueVoice(play=>play('game-over-impact',()=>play(s.voice||s.workVoice)));
          else if((key==='holiday170-karaoke'||key==='holiday178-play'||key==='holiday178-night'||key==='holiday182-anger'||s.tower234==='hello')&&browserClock){
            // Start the vocal when the image is ready; bind the delay to this scene's voice lock.
            dialogueVoice((play,end,isCurrent)=>{
              if(key!=='holiday182-anger'&&matchMedia('(prefers-reduced-motion: reduce)').matches){play(s.voice);return;}
              const screen=by('scene-art'),started=performance.now();
              const revealDelay=key==='holiday182-anger'?0:s.tower234==='hello'?820:key==='holiday178-night'?315:key==='holiday178-play'?365:880;
              holidayVoicePreroll=true;
              const begin=()=>{
                if(!isCurrent())return;
                if(screen.hasAttribute('data-loading')&&performance.now()-started<2400){voiceDelay342(begin,50);return;}
                voiceDelay342(()=>{
                  if(!isCurrent())return;
                  holidayVoicePreroll=false;voiceLockedAt=Date.now();
                  play(s.voice);
                },Math.max(0,revealDelay-(performance.now()-started)));
              };
              begin();
            },false,16000);
          }else if(!shot284||!direction284.take(key,{art:by('scene-art'),initial:browserClock&&!matchMedia('(prefers-reduced-motion: reduce)').matches,now:()=>performance.now(),later:voiceDelay342,valid:()=>round===battleTicket&&key===current&&voiceTicket===dialogueVoiceTicket,visible:()=>!document.hidden&&!document.querySelector('dialog[open]'),speak}))speak();
        }
      }
    }
    else if(!afterRino&&!hotelPhase&&!s.tower234&&!s.silentDialogue246){
      if(browserClock)readPrologueBeat(key,round,s);else openingAudio?.play(key);
    }
    if(launchChoices&&browserClock&&window.makeBattleLaunch){
      battleVoice?.ready();prepareBattleArt();
      by('choices').hidden=true;
      afterPages=()=>{
        prepareBattleArt().then(()=>{
          if(round!==battleTicket)return;
          const enter=()=>{
            if(round!==battleTicket)return;
            canChoose=true;
            by('battle-launch').hidden=true;by('game').dataset.launch='';by('choices').hidden=false;
            if(keyboard)boxes.find(b=>!b.disabled)?.focus({preventScroll:true});
          };
          const cut=by('game').dataset.cut==='battle';
          const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
          const launch=()=>{
            if(round!==battleTicket)return;
            by('battle-brief').hidden=true;
            const wrap=by('battle-launch'),img=by('battle-launch-art');
            activeLaunch=window.makeBattleLaunch({
              format:collabChoices?(s.collabPhase===3?'count-go':'ready-go'):'full',
              show(stage){
                if(round!==battleTicket)return;
                if(stage==='ready'||stage==='go'){
                  battleVoice?.stop();countDisplay('');
                  img.src='battle-assets/'+stage+'.webp';wrap.hidden=false;by('game').dataset.launch=stage;
                  battleVoice?.announce(stage);
                }else if(stage){
                  battleVoice?.endLaunch();wrap.hidden=true;by('game').dataset.launch='precount';
                  countDisplay(stage);battleVoice?.show(stage);
                }else{
                  countDisplay('');wrap.hidden=true;by('game').dataset.launch='';
                }
              },
              enable:enter,
            });
            activeLaunch.start();
          };
          const prelude=()=>{
            if(round!==battleTicket)return;
            if(key==='intro-choice'){
              openingAudio?.preload('intro-picked');
              displayBattleBrief(0,round,launch);
            }else if(collabChoices){
              openingAudio?.preload('intro-picked');
              displayBattleBrief(s.collabPhase,round,launch);
            }else launch();
          };
          if(cut&&!reduced)setTimeout(()=>requestAnimationFrame(prelude),key==='intro-choice'?790:640);else requestAnimationFrame(prelude);
        });
      };
    }
    if(pageList.length)showPage();else if(afterPages){const fire=afterPages;afterPages=null;fire();}
    if(shot284==='selection')direction284.typeset(key,by('words'),document);
    if(dm276ArrivalLocked&&dm288Notice)beginDm276Arrival(round,key,sceneAuto);
    heartUI?.present(s.battle62,s.next,key);
    if(keyboard&&!s.cow104Auto&&!s.holiday178Auto&&(s.pro!=='gameover'||terminalChoices)){
      const focus=s.archive179Action?by('scene').querySelector('.archive179-trigger'):
        (by('choices').hidden?by('dialogue'):boxes.find(b=>!b.disabled)||by('dialogue'));
      focus?.focus({preventScroll:true});
    }
  }
  by('game-sound').addEventListener('click',()=>{
    if(proAudio?.muted){
      battleVoice?.stop();battleVoice?.endLaunch();battleVoice?.stopPicks();battleVoice?.stopBrief?.();
      openingAudio?.stop();diamondRun?.stopAudio?.();race182Run?.stopAudio?.();resetDialogueVoice();heartUI?.audioStopped();return;
    }
    battleVoice?.ready();openingAudio?.ready();
    if(!rendered||current==='title'||by('game').dataset.launch!==''||decision&&!by('decision').hidden)return;
    if(rendered.voicePages)speakVisibleCollabPage(true);
    else if(rendered.voice||rendered.workVoice)sayDialogue(rendered.voice||rendered.workVoice);
    else if(/^(?:intro-|morning-|hello$)/.test(current))readPrologueBeat(current,battleTicket,rendered);
  });
  by('brief-start').addEventListener('click',()=>{
    if(!briefEntry)return;
    const begin=briefEntry;briefEntry=null;by('brief-start').disabled=true;
    openingAudio?.stop();battleVoice?.stopBrief?.();battleVoice?.ready();begin();
  });
  by('next-stream246-return').addEventListener('click',()=>{if(rendered?.nextStream245&&!by('scene').hidden)navigate('title');});
  by('game-over').addEventListener('click',()=>{if(current==='intro-gameover')navigate('intro-wake')});

  debugJump67=browserClock&&window.makeDebugJump67?.({
    soundButton:by('game-sound'),onReturn:()=>navigate('title'),
    title:by('title'),game:by('game'),
    canJump:(c,k)=>/^race182-interstory-[23]$/.test(k)
      ?c===3&&Object.hasOwn(packs[3]?.states||{},'holiday182-race')
      :reviewAllows(c,currentStoryKey(c,k))&&Object.hasOwn(packs[c]?.states||{},currentStoryKey(c,k)),
    onJump(c,k){
      const interstory=/^race182-interstory-([23])$/.exec(k);
      const target=interstory?'holiday182-race':currentStoryKey(c,k);
      if(current!=='title'||by('title').inert||!reviewAllows(c,target)||!Object.hasOwn(packs[c]?.states||{},target))return false;
      debugRun67=true;debugJump67?.setActive?.(true);
      chapter=c;checkpointSubs=c===3&&(window.isHoliday170?.(target)||window.isHoliday178?.(target)||window.isHoliday182?.(target))?22000+(packs[2].states['cow121-signoff']?.gain||0):10000+(c-1)*12000;subs=checkpointSubs;dayChoice=null;finished=false;applied.clear();
      battleVoice?.ready(false);openingAudio?.ready();if(target==='holiday182-race')window.unlockRace182?.();navigate(target);
      if(interstory){
        const stage=Number(interstory[1]);let tries=0;
        const show=()=>{
          if(current!=='holiday182-race')return;
          if(race182Run?.debugInterstory?.(stage))return;
          if(++tries<20)setTimeout(show,100);
        };
        show();
      }
    },
    onExit(){if(debugRun67)navigate('title');}
  });
  if(browserClock&&window.makeCommentBridge121&&by('comment-run121')){
    commentBridge=window.makeCommentBridge121({
      onSound:()=>proAudio?.syncCommentBattle?.(),
      game:by('game'),scene:by('scene'),layer:by('comment-battle121'),frame:by('comment-run121'),wait:by('cow121-loading'),
      retry:by('cow121-retry'),muted:()=>proAudio?.muted,
      streamStats:()=>by('counter').textContent,
      onWin:()=>{if(current===window.cowshed104Hold)saveScene('cow121-signoff');},
      onContinue:()=>{if(current===window.cowshed104Hold)navigate('cow121-wrap');}
    });
  }
  function bindTitleButtonArt(buttonId,artId,fallbackId){
    const button=by(buttonId),art=by(artId),fallback=by(fallbackId);
    const ready=()=>{
      if(!art.naturalWidth)return;
      fallback.hidden=true;fallback.textContent='';
      button.setAttribute('data-art-ready','');
    };
    art.addEventListener('load',ready,{once:true});
    if(art.complete)ready();
  }
  bindTitleButtonArt('continue','title-continue-art','title-continue-fallback');
  bindTitleButtonArt('title-restart','title-restart-art','title-restart-fallback');
  const restartPrompt=by('title-restart-dialog');
  const startFresh=()=>{battleVoice?.ready(false);openingAudio?.ready();navigate('again');};
  const specialPrompt344=by('title-special-dialog');
  const requestRestart=()=>{
    if(specialPrompt344.open)return;
    const realClear=endingTitleSession331||!!window.Ending331?.hasClear(localStorage);
    if(resumable344(readSave(),realClear)){
      if(!restartPrompt.open)restartPrompt.showModal?.();
    }else startFresh();
  };
  by('start').addEventListener('click',requestRestart);
  by('title-restart').addEventListener('click',requestRestart);
  by('title-cleared-start').addEventListener('click',()=>{if(!by('title-cleared-start').hidden)requestRestart();});
  by('title-special').addEventListener('click',()=>{
    const realClear=endingTitleSession331||!!window.Ending331?.hasClear(localStorage);
    if(current==='title'&&!by('title').inert&&realClear&&!resumable344(readSave(),realClear)&&!by('title-special').hidden&&!specialPrompt344.open)specialPrompt344.showModal?.();
  });
  by('title-special-back').addEventListener('click',()=>{if(specialPrompt344.open){specialPrompt344.close();if(keyboard)by('title-special').focus({preventScroll:true});}});
  by('title-restart-cancel').addEventListener('click',()=>restartPrompt.close?.());
  by('title-restart-confirm').addEventListener('click',()=>{
    if(!restartPrompt.open)return;
    restartPrompt.close();startFresh();
  });
  by('continue').addEventListener('click',()=>{battleVoice?.ready(false);openingAudio?.ready();continueScene();});
  updateContinue();
  if(browserClock){
    const gate=by('boot-gate'),title=by('title'),start=by('boot-start');
    title.inert=true;
    start.disabled=false;
    start.addEventListener('click',()=>{
      if(start.disabled)return;
      start.disabled=true;start.hidden=true;by('boot-meter').hidden=false;
      proAudio?.beginTitle?.();battleVoice?.ready(false);openingAudio?.ready();
      const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
      by('game').dataset.boot='fill';
      setTimeout(()=>{
        gate.hidden=true;by('game').dataset.boot='ready';title.inert=false;proAudio?.finishTitle?.();
        if(keyboard)updateContinue().focus({preventScroll:true});
      },reduce?170:1540);
    });
  }
  // iOS can interrupt Web Audio when another app takes focus. Release stalled
  // speech and input locks without changing the displayed story beat.
  if(browserClock){
    let wasAway=false;
    const recoverAudio=(returning=false,gesture=false)=>{
      if(document.visibilityState==='hidden')return;
      if(!proAudio?.muted){openingAudio?.resume?.(returning,gesture);battleVoice?.ready(false);}
      proAudio?.recover?.(gesture);
    };
    const releaseInterruptedAudio=()=>{
      openingAudio?.stop();resetDialogueVoice();
      dialogueInputPending=false;by('scene').dataset.waking='';
      heartUI?.audioStopped();
    };
    const background=()=>{
      wasAway=true;proAudio?.background?.();minigameIntro338Run?.setPaused(true);bug310Run?.setPaused(true);
      if(by('game').dataset.stage281){
        // A browser may freeze timers before the next 45ms tick. Remember
        // the interruption now so resuming cannot debit suspended time.
        stage281ForegroundEpoch++;by('game').dataset.stage281Ready='paused';openingAudio?.stop();
      }else if(rendered?.tower234Fx==='collapse'){
        stage281ForegroundEpoch++;openingAudio?.stop();
      }else if(current==='uncle289-offline'){
        stage281ForegroundEpoch++;
      }else if(rendered?.raceWipe292){
        stage281ForegroundEpoch++;raceWipe292Run?.setPaused(true);
      }else if(rendered?.slot289){
        slot294Run?.setPaused(true);stage281ForegroundEpoch++;by('scene').dataset.slot289Ready='paused';openingAudio?.stop();
      }else if(isDm288Notice(rendered)){
        stage281ForegroundEpoch++;by('scene').dataset.dm288Motion='paused';openingAudio?.stop();
      }else if(current==='inherit267-opening'&&rendered?.uncle280OpeningEcho&&rendered?.voice==='hello'){
        stage281ForegroundEpoch++;
      }
    };
    const foreground=()=>{
      if(document.visibilityState==='hidden')return;
      const returning=wasAway;wasAway=false;
      if(returning){
        // Only abandon a queued input. The active line and its visible caption
        // belong to this scene and get a chance to resume from their clocks.
        dialogueInputPending=false;
      }
      slot294Run?.setPaused(false);minigameIntro338Run?.setPaused(false);bug310Run?.setPaused(false);recoverAudio(returning);
    };
    document.addEventListener('visibilitychange',()=>{
      if(document.visibilityState==='hidden'){background();return;}
      foreground();
    });
    window.addEventListener('pagehide',background);
    window.addEventListener('pageshow',event=>{if(event.persisted||wasAway)foreground();});
    window.addEventListener('focus',foreground);
    document.addEventListener('freeze',background);
    document.addEventListener('resume',foreground);
    const recoverOnGesture=()=>{
      if(by('scene')?.dataset?.beat==='holiday182-bet'||by('scene')?.dataset?.beat==='holiday182-race')window.unlockRace182?.();
      const playback=by('prologue-speech').dataset.playback;
      const stalled=!holidayVoicePreroll&&dialogueVoiceLocked&&Date.now()-voiceLockedAt>1300&&/^(?:loading|blocked|idle)?$/.test(playback||'');
      if(wasAway)foreground();
      if(stalled)releaseInterruptedAudio();
      recoverAudio(false,true);
    };
    document.addEventListener('click',recoverOnGesture,true);
    document.addEventListener('pointerup',recoverOnGesture,true);
  }
  if(browserClock&&window.installStageTap90){
    const scene=by('scene');
    window.installStageTap90({game:by('game'),view:scene,hasPointer:typeof PointerEvent==='function',
      resolveAdvance:()=>{
        if(scene.hidden||minigameIntro338Run||diamondRun||rendered?.slot294||rendered?.bug310||rendered?.ending331||storyHold294||rendered?.nextStream245||rendered?.home219||rendered?.work217||rendered?.race182&&race182Run||rendered?.holiday178Auto||rendered?.tower234Auto||rendered?.cow104&&(rendered.cow104Auto||!rendered.next)||!by('boot-gate').hidden||!by('choices').hidden||
           !by('battle-brief').hidden||!by('battle-launch').hidden||!by('decision').hidden||
           document.querySelector('dialog[open]'))return null;
        if(!by('heart-overlay-62').hidden)return by('heart-next-62');
        if(!by('game-over').hidden)return by('game-over');
        if(dm276ArrivalLocked||scene.dataset.waking==='yes'&&!manualStoryVoiceSkip()||!by('collab-vs').hidden||dialogueInputPending||(dialogueVoiceLocked&&!manualStoryVoiceSkip()))return null;
        return by('dialogue');
      }
    });
  }
  by('dialogue').addEventListener('click',()=>{
    if(minigameIntro338Run||diamondRun||rendered?.slot294||rendered?.bug310||rendered?.ending331||storyHold294||rendered?.nextStream245||rendered?.home219||rendered?.work217||race182Run||rendered?.cow104Auto||rendered?.holiday178Auto||rendered?.tower234Auto)return;
    if(dm276ArrivalLocked||by('scene').dataset.waking==='yes'&&!manualStoryVoiceSkip()||!by('collab-vs').hidden||dialogueInputPending||(dialogueVoiceLocked&&!manualStoryVoiceSkip()))return;
    const advance=()=>{
      if(revealMorningThread){revealMorningThread();return;}
      if(pageIndex+1<pageList.length){pageIndex++;showPage();return;}
      if(rendered?.next)navigate(rendered.next);
    };
    // Cancel this line, including any late decode or pre-roll callback, before
    // showing a new line. Auto scenes, timed battles and game-result locks
    // still use their original path below.
    if(manualStoryVoiceSkip()){
      resetDialogueVoice();openingAudio?.stop();
      advance();return;
    }
    // Beat the cut by a hair after a normal press. Never delay a choice.
    if(browserClock&&(rendered?.voice||rendered?.workVoice||chapter===1&&/^(?:hello$|intro-|morning-)/.test(current))){
      const round=battleTicket;dialogueInputPending=true;
      setTimeout(()=>{
        if(round!==battleTicket)return;
        dialogueInputPending=false;if(!dialogueVoiceLocked)advance();
      },82);
    }else advance();
  });

})();
