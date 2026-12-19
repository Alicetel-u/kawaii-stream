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
  const workLocations=['','倉庫','中古機材店','引っ越し先','イベント会場','工事現場','夜明けの市場'];
  const eveningStarts=new Set(['c1-live-entry','c2-start','c3-start','c4-start','c5-ls','c5-lb','c6-lp','c6-lc']);
  window.applyMilkBlocks?.(packs, eveningStarts);
  window.applyMilkLiteral123?.(packs);
  window.applyMilk20Early?.(packs);
  window.applyMilk20Late?.(packs);
  window.applyMilkTalkBattle?.(packs);
  window.applyMilkChoiceLook?.(packs);
  window.applyMilkPrologue?.(packs);
  window.applyWorkShifts50?.(packs);
  window.applyCollab50?.(packs);
  window.applyHeartStory62?.(packs);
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
  let finished = false;
  const applied = new Set();
  const prefetched = new Map();
  let duelArtPrefetched=false;
  const saveKey='milku-novel.save.v2';
  // Read a prior preview save only if it happens to be on this same origin.
  const legacySaveKey='milku-novel-owner-preview.v1';
  function storySignature(){
    const serial=JSON.stringify(Object.keys(packs).sort().map(k=>{
      const p=packs[k], states=p.states||{};
      return [k,p.entry,p.ending,Object.keys(states).sort().map(id=>[id,states[id]])];
    }));
    let hash=2166136261;
    for(let n=0;n<serial.length;n++)hash=Math.imul(hash^serial.charCodeAt(n),16777619);
    return (hash>>>0).toString(36);
  }
  const storyRevision=storySignature();
  let pictureTicket=0;
  const completeKeys=new Set(['complete','epilogue-last',packs[6]?.ending].filter(Boolean));
  function normalizeSave(item){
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
    const sameHeartGraph=item.v===2&&item.story==='18wpqzq';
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
  function updateContinue(){
    by('continue').hidden=!readSave();
  }
  function clearSave(){
    try{localStorage.removeItem(saveKey);localStorage.removeItem(legacySaveKey)}catch{}
    updateContinue();
  }
  function saveScene(key=current){
    if(key==='unavailable'||key==='title')return;
    const item={v:2,story:storyRevision,chapter,key,base:checkpointSubs,applied:[...applied],day:dayChoice,finished};
    try{localStorage.setItem(saveKey,JSON.stringify(item));localStorage.removeItem(legacySaveKey)}catch{}
  }
  function continueScene(){
    const saved=readSave();
    if(!saved){updateContinue();return;}
    chapter=saved.chapter;checkpointSubs=saved.base;dayChoice=saved.day;finished=saved.finished;
    applied.clear();
    for(const name of saved.applied)applied.add(name);
    subs=checkpointSubs+saved.applied.reduce((sum,name)=>sum+Math.floor(packs[chapter].states[name].gain),0);
    navigate(saved.key);
  }
  const safePic = art => typeof art==='string' && /^[A-Za-z0-9_-]+$/.test(art) ? 'art/'+art+'.webp' : '';
  function prefetch(art){
    const src=safePic(art);
    if(!src||prefetched.has(src))return;
    const img=new Image();
    img.src=src;
    if(typeof img.decode==='function')img.decode().catch(()=>{});
    // Limit decoded look-ahead to a few neighboring frames on mobile.
    prefetched.set(src,img);
    if(prefetched.size>9)prefetched.delete(prefetched.keys().next().value);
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
  const battleReady=Promise.all(battleFiles.map(name=>{
    const img=new Image();img.src='battle-assets/'+name+'.webp';return img.decode?.().catch(()=>{});
  }));
  const browserClock=typeof performance!=='undefined'&&typeof setTimeout==='function';
  if(browserClock){
    for(const [name,kind] of [['cut-work-art','work'],['cut-live-art','live']]){
      const img=by(name);
      const ready=()=>{if(img.naturalWidth)by('cut-transition').setAttribute('data-'+kind+'-ready','yes');};
      img.addEventListener('load',ready,{once:true});
      if(img.complete)ready();
    }
  }

  let battleTicket=0, dialogueInputPending=false, activeLaunch=null, pageList=[], pageIndex=0, afterPages, pendingCutIn=null, briefEntry=null, revealMorningThread=null;
  const battleVoice=browserClock?window.makeBattleVoice({
    isMuted:()=>proAudio?.muted===true
  }):null;
  const heartUI=browserClock&&window.makeHeartUI62?window.makeHeartUI62({
    root:by('hearts-62'),overlay:by('heart-overlay-62'),paid:by('heart-paid-62'),by,
    audio:{playDuel:(keys,done)=>openingAudio?.playDuel?openingAudio.playDuel(keys,done):done(),
     heartHit:()=>battleVoice?.pick(1)},navigate,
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
    art.src=briefSource(phase);
    by('collab-round-number').textContent=phase===3?'運命の選択':phase?'第'+phase+'ラウンド':'';
    by('collab-round').hidden=!phase;
    by('game').dataset.launch='brief';
    const show=()=>{
      if(round!==battleTicket)return;
      brief.hidden=false;
      const button=by('brief-start');
      button.disabled=false;
      briefEntry=launch;
      if(keyboard)button.focus({preventScroll:true});
    };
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
  let dialogueVoiceLocked=false, dialogueVoiceTicket=0, dialogueVoiceTimer=null;
  function setVoiceLock(value){
    dialogueVoiceLocked=value;
    by('scene').dataset.voiceLock=value?'yes':'';
    if(value)by('dialogue').setAttribute('aria-disabled','true');
    else by('dialogue').removeAttribute('aria-disabled');
  }
  function resetDialogueVoice(){
    dialogueVoiceTicket++;
    if(dialogueVoiceTimer!==null)clearTimeout(dialogueVoiceTimer);
    dialogueVoiceTimer=null;setVoiceLock(false);
  }
  // Battle speech blocks advancing, but never BGM. Keep the lock across an
  // inset and its answer, and invalidate callbacks when muted or leaving.
  function dialogueVoice(run){
    resetDialogueVoice();
    if(!openingAudio||proAudio?.muted)return;
    const id=dialogueVoiceTicket,round=battleTicket;
    const current=()=>id===dialogueVoiceTicket&&round===battleTicket&&!proAudio?.muted;
    const end=()=>{if(current())resetDialogueVoice();};
    if(browserClock&&rendered?.mode==='live'&&rendered?.line){
      setVoiceLock(true);
      dialogueVoiceTimer=setTimeout(()=>{
        if(!current())return;
        openingAudio.stop();end();
      },24000);
    }
    const play=(key,next)=>{if(current())openingAudio.play(key,()=>{if(current())(next||end)();});};
    run(play,end,current);
  }
  function sayDialogue(cue){dialogueVoice(play=>play(cue));}
  let voicePagePlayed=-1;
  function speakVisibleCollabPage(replay=false){
    const cue=rendered?.voicePages?.[pageIndex]?.cue;
    if(!cue||!browserClock||!by('collab-vs').hidden||(!replay&&voicePagePlayed===pageIndex))return;
    voicePagePlayed=pageIndex;
    sayDialogue(cue);
    const next=rendered.voicePages[pageIndex+1]?.cue;
    if(next)openingAudio?.preload(next);
  }
  function showPage(){
    const words=by('words');
    if(browserClock&&current==='hello'){
      const [,first,last]=pageList[pageIndex].match(/^(.*？)(.*)$/)||[];
      if(first&&last){
        const a=document.createElement('span'),b=document.createElement('span');
        a.textContent=first;b.textContent=last;words.replaceChildren(a,b);
      }else words.textContent=pageList[pageIndex];
    }else words.textContent=pageList[pageIndex];
    const more=pageIndex+1<pageList.length;
    if(rendered?.mode==='room'&&/^col(?:50|55|56|62)-/.test(rendered.voice||'')&&rendered.choices?.length)by('choices').hidden=more;
    if(rendered?.collabPhase&&current.endsWith('-lead')){
      by('advance').textContent=more?'▾':'三択へ';
      by('dialogue').setAttribute('aria-label',more?'台詞を送る':'三択へ進む');
    }
    by('dialogue').disabled=!more&&!rendered?.next;
    by('advance').hidden=!more&&!rendered?.next;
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
  function readPrologueBeat(key,round,s){
    const inset=insetCue(s,key),audience=audienceCues[key];
    dialogueVoice((play,end,current)=>{
      if(inset){
        const begin=()=>{if(current()&&round===battleTicket)play('inset-'+inset,()=>play(key));};
        setTimeout(begin,inset==='mail'?245:135);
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
  function navigate(key) {
    heartUI?.clear();
    dialogueInputPending=false;voicePagePlayed=-1;resetDialogueVoice();
    const round=++battleTicket;decision?.clear();activeLaunch?.stop();activeLaunch=null;countDisplay('');battleVoice?.stop();battleVoice?.endLaunch();by('battle-launch').hidden=true;by('battle-brief').hidden=true;by('collab-vs').hidden=true;by('game').dataset.launch='';openingAudio?.stop();afterPages=null;briefEntry=null;revealMorningThread=null;pageList=[];pageIndex=0;
    if(key==='title'){
      battleVoice?.stop();
      if(finished)clearSave();
      proAudio?.apply(null,key);current=key;viewMode='';by('game').dataset.cut='';++pictureTicket;stopPictureListeners();
      by('title').hidden=false;by('scene').hidden=true;by('comments').replaceChildren();updateContinue();
      if(keyboard)by('start').focus({preventScroll:true});
      return;
    }
    if(key==='again'){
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
    current=key;
    by('scene').dataset.beat=key;
    rendered=s;
    let gain=0;
    if(!finished&&!applied.has(key)&&Number.isFinite(s.gain)&&s.gain>0){
      gain=Math.floor(s.gain);subs+=gain;applied.add(key);
    }
    by('title').hidden=true;by('scene').hidden=false;
    presentPicture(s,key);
    by("scene-art").alt=s.artAlt||"";
    saveScene();
    const upcoming=[s.next,...(s.choices||[]).map(([,to])=>to)].filter(Boolean);
    for(const to of upcoming){
      const upcomingState=packs[chapter]?.states?.[to];
      openingAudio?.preload(upcomingState?.voicePages?.[0]?.cue||upcomingState?.voice||upcomingState?.workVoice||to);
      const inset=insetCue(upcomingState,to);
      if(inset)openingAudio?.preload('inset-'+inset);
      else if(audienceCues[to])openingAudio?.preload('audience-'+audienceCues[to]);
      if(to==='advance')prefetch(chapter===6?packs[6]?.states?.[packs[6]?.ending]?.art:packs[chapter+1]?.states?.[packs[chapter+1]?.entry]?.art);
      else if(to==='retry')prefetch(packs[chapter]?.states?.[packs[chapter]?.entry]?.art);
      else if(to.startsWith('set-')&&chapter===1)prefetch(packs[1].states[firstLiveKey].art);
      else prefetch(packs[chapter]?.states?.[to]?.art);
    }
    const cue=key==='hello'?'プロローグ｜配信'
      :key==='prologue-room'?'プロローグ｜ゆいの部屋'
      :key===packs[chapter]?.entry?'第'+chapter+'章｜'+workLocations[chapter]
      :eveningStarts.has(key)?'その夜｜配信'
      :finished&&(key===packs[6]?.ending||key==='complete')?'エピローグ':'';
    const mode=s.mode||'room';
    by('game').dataset.battleIntro=key==='intro-choice'?'yes':'';
    const cut=s.cut||(key==='intro-coffee'&&viewMode==='room'?'coffee':!viewMode||viewMode===mode||s.pro==='gameover'?'':mode==='work'?'work':viewMode==='live'?'off':mode==='live'?'live':'');
    if(cut){
      by('cut-transition-word').textContent=({off:'配信終了',work:'バイトへ',live:'配信開始',battle:'反論開始！',wake:'',coffee:''})[cut];
      by('game').dataset.cut=cut;
    }else by('game').dataset.cut='';
    viewMode=mode;
    proAudio?.apply(s,key);
    by('scene').dataset.pro=s.pro||'';
    by('scene').dataset.collab=s.collabUi||'';
    const showVs=!!s.vsRino&&browserClock&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(showVs){
      by('collab-vs').hidden=false;
      setTimeout(()=>{if(round===battleTicket)openingAudio?.play('vs-rino-hit');},285);
      setTimeout(()=>{if(round!==battleTicket)return;by('collab-vs').hidden=true;speakVisibleCollabPage();},920);
    }
    by('scene').dataset.collabResponse=key.startsWith('c1c-reply-')?'yes':'';
    by('scene').dataset.collabPhase=s.collabPhase||'';
    by('scene').dataset.collabChoices=s.collabPhase&&!s.line?'yes':'';
    by('scene').dataset.heartKind=s.battle62?.kind||'';
    if(key==='c1c-opening-1'){heartUI?.preload();prefetch('talk-reactions');}
    by('collab-caption').hidden=!s.collabTitle||!!s.line;
    by('collab-caption').textContent=s.collabTitle||'';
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
        const [sender,line]=insert.messages[idx];
        const row=document.createElement('li'),bubble=document.createElement('span');
        row.dataset.sender=sender;
        bubble.className='morning-bubble';bubble.textContent=line;
        row.setAttribute('aria-label',(sender==='yui'?'ゆい：':'リノ：')+line);
        row.append(bubble);return row;
      };
      let shown=0;
      const history=Math.min(insert.history||0,insert.messages.length);
      const append=(quiet=false,first=false)=>{
        if(round!==battleTicket||shown>=insert.messages.length)return;
        const row=makeRow(shown++);
        if(quiet)row.dataset.history='yes';
        thread.append(row);
        const typing=insert.kind==='thread'&&shown<insert.messages.length&&insert.messages[shown][0]==='collab';
        morning.dataset.rinoTyping=typing?'yes':'';
        if(browserClock){
          thread.scrollTop=thread.scrollHeight;
          if(!quiet&&row.dataset.sender==='collab'){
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
    if(s.storyFlash?.thumb)thumb.src='art/'+s.storyFlash.thumb+'.webp';
    inset.dataset.repeat=s.pro==='rapid-clip'?'yes':'';
    inset.dataset.clip=key==='intro-reclip-c'?'long':key==='intro-timeout'?'still':'short';
    if(browserClock&&s.storyFlash){
      inset.classList.remove('impact');
      void inset.offsetWidth;
      inset.classList.add('impact');
      flash.classList.remove('impact');
      void flash.offsetWidth;
      flash.classList.add('impact');
    }
    const outcome=by('prologue-result');
    outcome.hidden=!['bad','reclip'].includes(s.pro);
    outcome.textContent=({bad:'ゲスト未接続　｜　BAD END',alarm:'早番・出発のアラーム',reclip:'新着の切り抜き'})[s.pro]||'';
    by('scene').dataset.mode=mode;
    by('scene').dataset.nightYui=mode==='room'&&/^col(?:50|55|56|62)-/.test(s.voice||'')?'yes':'';
    by('scene').setAttribute('aria-label',cue||({live:'配信',work:'バイト中',room:'ゆいの日常'}[mode]));
    by('work-cue').hidden=mode!=='work';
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
    by('live-ui').hidden=mode!=='live';
    const speaking=s.speaker||cue;
    by('scene').dataset.yuiNamePlate=mode==='room'&&s.speaker==='ゆい'&&s.line&&(s.morning||by('scene').dataset.nightYui==='yes')?'yes':'';
    by('words').textContent=s.line;by('speaker').textContent=speaking;by('speaker').hidden=!speaking;
    by('dialogue').hidden=key==='intro-choice'||s.pro==='gameover'||!!s.collabPhase&&!s.line;
    by('game-over').hidden=s.pro!=='gameover';
    if(s.pro==='gameover'&&keyboard)by('game-over').focus({preventScroll:true});
    by('dialogue').disabled=!s.next;by('advance').hidden=!s.next;
    const badge=by('counter');
    badge.hidden=mode!=='live';
    const displayedSubs=s.demoSubs??subs;
    const watchers=Math.round(displayedSubs*[0,.024,.034,.051,.042,.061,.069][chapter])+(s.chat?.length||0)*7;
    const stats=(s.collabUi||/^(hello|intro-)/.test(key)?[['登録者',displayedSubs]]:[['同接',watchers],['登録者',displayedSubs]]).map(([label,num])=>{
      const stat=document.createElement('span');stat.className='live-stat';
      stat.textContent=label+' '+num.toLocaleString('ja-JP')+'人';return stat;
    });
    badge.replaceChildren(...stats);
    if(gain){
      const delta=document.createElement('span');
      delta.className='delta';delta.textContent='＋'+gain.toLocaleString('ja-JP');
      badge.append(delta);
    }
    const comments=(mode==='live'?(s.chat||[]):[]).slice(0,4).map(([name,msg])=>{
      const li=document.createElement('li'),span=document.createElement('span');
      span.textContent=name;li.append(span,document.createTextNode(msg));return li;
    });
    by('comments').replaceChildren(...comments);by('comments').tabIndex=comments.length?0:-1;by('comments').scrollTop=0;by('scene-layout').scrollTop=0;
    const finalChoices=finished&&!s.next&&!s.choices?[['タイトルへ','title']]:s.choices;
    by('choices').dataset.look=s.choiceLook?.kind||'';
    if(s.duel)prefetch('choice-faces');
    if(s.collabPhase)prefetch('collab50-rino');
    if(browserClock&&(s.collabPhase||key==='intro-choice')){const img=new Image();img.src=briefSource(s.collabPhase||0);}
    if(key==='c1c-opening-1'&&browserClock){
      for(const src of ['battle-assets/collab55-vs-art.webp','battle-assets/collab55-vs-logo.webp']){const img=new Image();img.src=src;}
      prefetch('collab55-thumbnail');openingAudio?.preload('vs-rino-hit');
    }
    const failure=finalChoices?.find(([,to])=>/bad/.test(to));
    const collabChoices=!!s.collabTimeoutTo||s.battle62?.kind==='pick';
    const launchChoices=collabChoices||s.choiceLook?.kind==='chat'&&finalChoices?.length===3&&(key==='intro-choice'||!!failure);
    const collabRebuttal=mode==='live'&&s.collabUi&&s.line;
    const visualDialogue=!!collabRebuttal||s.speaker==='みるく'&&(key==='hello'||launchChoices||key==='intro-timeout'||key.startsWith('chat-timeout:')||(key.startsWith('intro-')&&s.mode==='live')||s.duel==='answer'||!!s.collabUi&&!!s.line);
    by('scene').dataset.battleSpeaker=collabRebuttal&&s.speaker==='リノ'?'rino':'';
    by('scene').dataset.timed=launchChoices?'yes':'';
    by('scene').dataset.frame=visualDialogue?'yes':'';
    if(visualDialogue||s.morning&&!s.line)by('speaker').hidden=true;
    const collabPrompt=!!s.collabPhase&&key.endsWith('-lead')&&!!s.next;
    by('advance').textContent=collabPrompt?'三択へ':'▾';
    by('dialogue').setAttribute('aria-label',collabPrompt?'三択へ進む':s.morning&&!s.line?'メッセージを読み終えたら進む':'台詞を送る');
    if((visualDialogue||s.morning||s.workVoice||s.voice||mode==='room'&&key.startsWith('intro-'))&&s.line){
      pageList=s.voicePages?.length?s.voicePages.map(p=>p.text):key==='hello'?[s.line]:pageDialogue(s.line);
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
        b.className+=' rino-timed-choice';
        const face=document.createElement('span');face.className='rino-card-face';
        const avatar=document.createElement('img');avatar.className='rino-card-avatar';avatar.src='art/collab50-rino.webp';avatar.alt='';
        const caption=document.createElement('span');caption.className='rino-card-label';caption.textContent=label;
        face.append(avatar,caption);b.append(face);
        b.setAttribute('aria-label',label);
      }else if(card&&launchChoices){
        b.className+=' image-choice';
        const face=document.createElement('span');face.className='choice-face';
        if(key==='intro-choice'){
          const caption=document.createElement('span');caption.className='choice-caption';
          caption.textContent=label;face.append(caption);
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
      const choose=()=>{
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
    if(key==='intro-wake'&&browserClock&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      by('scene').dataset.waking='yes';
      setTimeout(()=>{if(round!==battleTicket)return;by('scene').dataset.waking='';openingAudio?.play(key);},565);
    }else if(morningFirstNotify&&browserClock){
      openingAudio?.play('chat-arrival',()=>{if(round===battleTicket&&!proAudio?.muted)openingAudio?.play(s.voice||key);});
    }else if(s.voice||s.workVoice){
      // Voiced Rino pages start from showPage() only, never from the prior clip ending.
      if(!s.voicePages){
        const speak=()=>{if(round===battleTicket)sayDialogue(s.voice||s.workVoice);};
        if(showVs)setTimeout(speak,920);else speak();
      }
    }
    else if(browserClock)readPrologueBeat(key,round,s);else openingAudio?.play(key);
    if(launchChoices&&browserClock&&window.makeBattleLaunch){
      by('choices').hidden=true;
      afterPages=()=>{
        battleReady.then(()=>{
          if(round!==battleTicket)return;
          const enter=()=>{
            if(round!==battleTicket)return;
            canChoose=true;
            by('battle-launch').hidden=true;by('game').dataset.launch='';by('choices').hidden=false;
            if(keyboard)boxes[0].focus({preventScroll:true});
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
              for(const cue of ['intro-reclip-a','intro-reclip-b','intro-reclip-c','intro-cancel'])openingAudio?.preload(cue);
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
    heartUI?.present(s.battle62,s.next);
    if(keyboard&&s.pro!=='gameover')(by('choices').hidden?by('dialogue'):boxes[0]||by('dialogue')).focus({preventScroll:true});
  }
  by('game-sound').addEventListener('click',()=>{
    if(proAudio?.muted){
      battleVoice?.stop();battleVoice?.endLaunch();battleVoice?.stopPicks();
      openingAudio?.stop();resetDialogueVoice();heartUI?.audioStopped();return;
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
    openingAudio?.stop();battleVoice?.ready();begin();
  });
  by('game-over').addEventListener('click',()=>{if(current==='intro-gameover')navigate('intro-wake')});
  if(browserClock){
    for(const art of ['hello','intro-choice','intro-wake','intro-reclip-a','intro-cancel','intro-reply-a','intro-reply-b','intro-reply-c'].map(key=>packs[1].states[key].art))prefetch(art);
    document.fonts?.load('700 23px Kaisei Decol').catch(()=>{});
  }
  by('start').addEventListener('click',()=>{battleVoice?.ready();openingAudio?.ready();navigate('again');});
  by('continue').addEventListener('click',()=>{battleVoice?.ready();openingAudio?.ready();continueScene();});
  updateContinue();
  if(browserClock){
    const gate=by('boot-gate'),title=by('title'),start=by('boot-start');
    title.inert=true;
    start.disabled=false;
    start.addEventListener('click',()=>{
      if(start.disabled)return;
      start.disabled=true;start.hidden=true;by('boot-meter').hidden=false;
      proAudio?.beginTitle?.();battleVoice?.ready();openingAudio?.ready();
      const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
      by('game').dataset.boot='fill';
      setTimeout(()=>{
        gate.hidden=true;by('game').dataset.boot='ready';title.inert=false;proAudio?.finishTitle?.();
        if(keyboard)by('start').focus({preventScroll:true});
      },reduce?170:1540);
    });
  }
  by('dialogue').addEventListener('click',()=>{
    if(by('scene').dataset.waking==='yes'||!by('collab-vs').hidden||dialogueInputPending||dialogueVoiceLocked)return;
    const advance=()=>{
      if(revealMorningThread){revealMorningThread();return;}
      if(pageIndex+1<pageList.length){pageIndex++;showPage();return;}
      if(rendered?.next)navigate(rendered.next);
    };
    // Beat the cut by a hair after a normal press. Never delay a choice.
    if(browserClock&&(rendered?.voice||rendered?.workVoice||chapter===1&&/^(?:hello$|intro-|morning-)/.test(current))){
      const round=battleTicket;dialogueInputPending=true;
      setTimeout(()=>{
        if(round!==battleTicket)return;
        dialogueInputPending=false;if(!dialogueVoiceLocked)advance();
      },82);
    }else advance();
  });
  requestAnimationFrame(()=>{prefetch(introAndOne.hello.art);prefetch('prologue-wake')});
})();
