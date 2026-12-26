window.makePrologueAudio=({button})=>{
  if(typeof Audio!=='function')return {apply(){}};
  const storage='milku-novel.sound-off.v1';
  let muted=false,mood='',battle,commentBattle,stream,alarm,titleGate=false,blocked=false,titleWatch,away=false;
  let openingCtx,openingBuffer,openingLoad,openingSource,useMedia=false,playRequest=0,mediaPending=false;
  const morningKeys=new Set(['intro-wake','intro-phone','morning-invite','morning-hesitate',
    'morning-reply-thread','morning-okay','intro-coffee','morning-sticky']);
  const morningURL='audio/morning-lofi/morning-loop-mix256.mp3';
  // Reserved for the two user-supplied masters. Empty entries are deliberate:
  // no speculative URL, preload, or fallback track until the files are
  // actually installed and this map is explicitly populated.
  const narrative281Sources=Object.freeze({tension281:'audio/story281/tension.mp3?v=283',piano281:'audio/story281/piano.mp3?v=283',echo286:'audio/echo286/battle-fade.mp3?v=286'});
  const configured281=key=>Object.hasOwn(narrative281Sources,key)&&!!narrative281Sources[key];
  const morningFade=.20;
  let morning, morningBuffer, morningLoad, morningSource, morningGain, morningMedia=false;
  let morningPending=false,morningTicket=0,alarmTimeout,morningTail;
  const opening=document.getElementById('opening-bgm');
  const media=(id,volume)=>{const node=document.getElementById(id);node.src=node.dataset.src;node.volume=volume;return node;};
  try{muted=localStorage.getItem(storage)==='yes';}catch{}
  function bootBattle(){if(!battle){battle=media('prologue-bgm',1);battle.preload='auto';}return battle;}
  function bootCommentBattle(){
    if(!commentBattle){
      commentBattle=new Audio();commentBattle.id='comment-battle-bgm';
      commentBattle.hidden=true;commentBattle.loop=true;commentBattle.preload='auto';commentBattle.volume=.92;
      commentBattle.src='part3/survival/battle-mix12.mp3';opening.after(commentBattle);
    }
    return commentBattle;
  }
  const commentSettings=()=>document.querySelector?.('#qa-settings-panel')?.open===true;
  let commentPlaying=null;
  function syncCommentBattle(){
    const on=mood==='commentBattle'&&!muted&&!away&&!commentSettings();
    if(!on){
      if(commentBattle){commentBattle.pause();if(mood!=='commentBattle'&&commentBattle.readyState)commentBattle.currentTime=0;}
      return;
    }
    const track=bootCommentBattle();
    if(!track.paused||commentPlaying)return;
    const play=Promise.resolve(track.play());
    commentPlaying=play;
    play.then(()=>{
      if(mood!=='commentBattle'||muted||away||commentSettings())track.pause();
    }).catch(()=>{}).finally(()=>{if(commentPlaying===play)commentPlaying=null;});
  }
  const badge=()=>{
    button.setAttribute('aria-pressed',String(!muted));
    button.textContent=muted?'音 OFF':'音 ON';
  };
  const allowed=()=>mood==='opening'&&!titleGate&&!muted;
  function stopOpening(){
    clearTimeout(titleWatch);++playRequest;mediaPending=false;
    if(openingSource){const source=openingSource;openingSource=null;source.stop();source.disconnect();}
    opening.pause();
    if(opening.readyState>=1)opening.currentTime=0;
    opening.dataset.playback='idle';
  }
  function markStart(mode){
    clearTimeout(titleWatch);opening.dataset.playback=mode;
    opening.dataset.starts=String(Number(opening.dataset.starts||0)+1);
    blocked=false;badge();
  }
  function syncOpening(){
    if(away)return;
    if(!allowed()){stopOpening();return;}
    if(openingSource){
      blocked=openingCtx.state!=='running';badge();return;
    }
    if(mediaPending||(opening.dataset.playback==='media'&&!opening.paused))return;
    if(!useMedia){
      if(!openingBuffer)return;
      if(openingCtx.state!=='running'){blocked=true;badge();return;}
      const source=openingCtx.createBufferSource(),gain=openingCtx.createGain();
      source.buffer=openingBuffer;source.loop=true;
      gain.gain.value=.26;source.connect(gain);gain.connect(openingCtx.destination);
      openingSource=source;
      source.onended=()=>gain.disconnect();
      source.start(0);markStart('buffer');
      return;
    }
    if(!opening.getAttribute('src')){opening.src='audio/title-fallback76.mp3';opening.volume=1;}
    const ticket=++playRequest;mediaPending=true;
    opening.play().then(()=>{
      if(ticket!==playRequest)return;
      mediaPending=false;if(allowed())markStart('media');else stopOpening();
    }).catch(()=>{if(ticket===playRequest){mediaPending=false;blocked=true;badge();}});
  }
  opening.addEventListener('pause',()=>{
    if(away||!useMedia||!allowed()||mediaPending)return;
    opening.dataset.playback='idle';blocked=true;badge();
  });
  function watchOpening(){
    clearTimeout(titleWatch);
    if(away||!allowed())return;
    titleWatch=setTimeout(()=>{
      if(away||!allowed())return;
      const active=useMedia?opening.dataset.playback==='media'&&!opening.paused:!!openingSource&&openingCtx?.state==='running';
      if(!active){blocked=true;badge();}
    },850);
  }
  function morningTrack(){
    if(morning)return morning;
    morning=new Audio();
    morning.id='morning-bgm';morning.hidden=true;morning.loop=true;morning.preload='none';
    morning.dataset.playback='idle';morning.dataset.starts='0';
    document.body.append(morning);
    return morning;
  }
  function loadMorning(){
    if(!openingCtx||morningLoad)return;
    morningLoad=fetch(morningURL).then(r=>{
      if(!r.ok)throw Error('Morning audio unavailable');
      return r.arrayBuffer();
    }).then(bytes=>openingCtx.decodeAudioData(bytes)).then(buffer=>{
      morningBuffer=buffer;syncMorning(false);
    }).catch(()=>{morningMedia=true;syncMorning(false);});
  }
  function stopMorningTail(){
    if(!morningTail)return;
    const source=morningTail;morningTail=null;
    source.stop();
    if(morning.dataset.playback==='fading')morning.dataset.playback='idle';
  }
  function syncMorning(fade){
    if(away)return;
    if(mood==='morning'||muted||!fade)stopMorningTail();
    if(mood!=='morning'||muted){
      if(!morning)return;
      ++morningTicket;morningPending=false;
      morning.pause();
      if(morning.readyState>=1)morning.currentTime=0;
      const source=morningSource,gain=morningGain;
      const fading=!!(fade&&!muted&&source&&openingCtx.state==='running');
      morningSource=morningGain=null;
      if(source){
        const now=openingCtx.currentTime;
        if(fading){
          morningTail=source;
          if(gain.gain.cancelAndHoldAtTime)gain.gain.cancelAndHoldAtTime(now);
          else{const level=gain.gain.value;gain.gain.cancelScheduledValues(now);gain.gain.setValueAtTime(level,now);}
          gain.gain.linearRampToValueAtTime(0,now+morningFade);
        }
        source.stop(now+(fading?morningFade:0));
      }
      morning.dataset.playback=fading?'fading':'idle';
      return;
    }
    const media=morningTrack();
    if(morningSource||morningPending||(media.dataset.playback==='media'&&!media.paused))return;
    const mark=state=>{media.dataset.playback=state;media.dataset.starts=String(Number(media.dataset.starts)+1);};
    if(openingCtx&&!morningMedia){
      loadMorning();
      if(!morningBuffer)return;
      if(openingCtx.state==='running'){
        const source=openingCtx.createBufferSource(),gain=openingCtx.createGain(),now=openingCtx.currentTime;
        source.buffer=morningBuffer;source.loop=true;
        gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(1,now+.35);
        source.connect(gain);gain.connect(openingCtx.destination);
        morningSource=source;morningGain=gain;
        source.onended=()=>{
          source.disconnect();gain.disconnect();
          if(morningTail===source){morningTail=null;media.dataset.playback='idle';}
        };
        source.start(now);mark('buffer');
        return;
      }
    }
    if(!media.getAttribute('src'))media.src=morningURL;
    morningPending=true;
    const ticket=++morningTicket;
    media.play().then(()=>{
      if(ticket!==morningTicket)return;
      morningPending=false;
      if(mood==='morning'&&!muted)mark('media');else syncMorning(false);
    }).catch(()=>{if(ticket===morningTicket){morningPending=false;media.dataset.playback='blocked';}});
  }
  function cancelDelayedAlarm(){if(alarmTimeout!=null){clearTimeout(alarmTimeout);alarmTimeout=null;}}
  function playAlarm(){
    alarm??=media('prologue-alarm',.58);alarm.currentTime=0;alarm.play().catch(()=>{});
  }
  // The part-time job score reuses the title gesture's audio context,
  // but keeps its own source and is never active alongside another score.
  const workURL='audio/work-funk/work-loop-mix256.mp3';
  let work,workDecode,workBuffer,workSource,workTicket=0,workPending=false,workUseMedia=false;
  function workTrack(){
    if(work)return work;
    work=new Audio();work.id='work-bgm';work.hidden=true;work.loop=true;work.preload='none';
    work.dataset.playback='idle';work.dataset.starts='0';
    document.body.append(work);
    return work;
  }
  function loadWork(){
    if(!openingCtx||workDecode)return;
    const ctx=openingCtx;
    workDecode=fetch(workURL).then(r=>{
      if(!r.ok)throw Error('Work audio unavailable');
      return r.arrayBuffer();
    }).then(bytes=>ctx.decodeAudioData(bytes)).then(buffer=>{
      workBuffer=buffer;if(mood==='work')syncWork();
    }).catch(()=>{workUseMedia=true;if(mood==='work')syncWork();});
  }
  function syncWork(){
    if(away)return;
    if(mood!=='work'||muted){
      if(!work)return;
      ++workTicket;workPending=false;
      if(workSource){const node=workSource;workSource=null;node.stop();}
      work.pause();if(work.readyState>=1)work.currentTime=0;
      work.dataset.playback='idle';
      return;
    }
    const media=workTrack();
    if(workSource||workPending||(media.dataset.playback==='media'&&!media.paused))return;
    const mark=state=>{media.dataset.playback=state;media.dataset.starts=String(Number(media.dataset.starts)+1);};
    if(openingCtx&&!workUseMedia){
      loadWork();
      if(!workBuffer)return;
      if(openingCtx.state==='running'){
        const ctx=openingCtx,source=ctx.createBufferSource(),gain=ctx.createGain(),now=ctx.currentTime;
        source.buffer=workBuffer;source.loop=true;
        gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(1,now+.24);
        source.connect(gain);gain.connect(ctx.destination);
        workSource=source;
        source.onended=()=>{if(workSource===source)workSource=null;source.disconnect();gain.disconnect();};
        source.start(now);mark('buffer');
        return;
      }
    }
    if(!media.getAttribute('src'))media.src=workURL;
    workPending=true;const request=++workTicket;
    media.play().then(()=>{
      if(request!==workTicket)return;
      workPending=false;
      if(mood==='work'&&!muted)mark('media');else syncWork();
    }).catch(()=>{if(request===workTicket){workPending=false;media.dataset.playback='blocked';}});
  }
  // Talk bed: no gain automation against voices. Level is baked into the file
  // so it stays quiet on iOS, where element volume may be ignored.
  let streamTicket=0,streamPending=false;
  function syncStream(){
    if(away)return;
    if(mood!=='stream'||muted){
      if(!stream)return;
      ++streamTicket;streamPending=false;stream.pause();
      if(stream.readyState>=1)stream.currentTime=0;
      stream.dataset.playback='idle';
      return;
    }
    if(!stream)stream=media('stream-bgm',1);
    if(streamPending||!stream.paused)return;
    const ticket=++streamTicket;streamPending=true;
    stream.play().then(()=>{
      if(ticket!==streamTicket)return;
      streamPending=false;stream.dataset.playback='media';
    }).catch(()=>{
      if(ticket===streamTicket){streamPending=false;stream.dataset.playback='blocked';}
    });
  }
  // The new story underscores use one media track, with level baked into
  // the provided master. They never share or automate the speech player.
  let narrative281Track=null,narrative281Mood='',narrative281Ticket=0,narrative281Pending=false,narrative281Failed=false;
  // Pre-decode the small, authorized battle excerpt while the sad cue is
  // still running. This warms media only: it never plays or changes mood.
  let echo291Warm=null;
  function preloadEcho291(){
    if(echo291Warm||narrative281Mood==='echo286'||!configured281('echo286'))return;
    const track=new Audio();track.preload='auto';track.src=narrative281Sources.echo286;echo291Warm=track;
    track.load?.();
  }
  const narrative281Allowed=()=>configured281(mood)&&!muted&&!away&&!document.hidden&&!document.querySelector?.('dialog[open]');
  function pauseNarrative281(reset=false){
    if(!narrative281Track)return;
    ++narrative281Ticket;narrative281Pending=false;
    narrative281Track.pause();
    if(reset){
      if(narrative281Track.readyState>=1)narrative281Track.currentTime=0;
      narrative281Track=null;narrative281Mood='';narrative281Failed=false;
    }
  }
  function syncNarrative281(){
    // Stop the old cue before creating or playing another one, including
    // tension->piano and exits back to the established BGM modes.
    if(narrative281Track&&narrative281Mood!==mood)pauseNarrative281(true);
    if(!narrative281Allowed()){pauseNarrative281(!configured281(mood));return;}
    if(!narrative281Track){
      const warm=mood==='echo286'&&echo291Warm&&!echo291Warm.error?echo291Warm:null;
      if(mood==='echo286')echo291Warm=null;
      const track=warm||new Audio();track.id='narrative281-bgm';track.hidden=true;track.loop=mood!=='echo286';track.preload='auto';track.volume=1;
      narrative281Track=track;narrative281Mood=mood;narrative281Failed=false;
      track.addEventListener?.('error',()=>{if(track===narrative281Track){narrative281Failed=true;pauseNarrative281(false);}});
      if(!warm)track.src=narrative281Sources[mood];
    }
    if(narrative281Failed||narrative281Pending||!narrative281Track.paused||(mood==='echo286'&&narrative281Track.ended))return;
    const track=narrative281Track,ticket=++narrative281Ticket;
    narrative281Pending=true;
    Promise.resolve(track.play()).then(()=>{
      if(track!==narrative281Track||!narrative281Allowed()||narrative281Mood!==mood)track.pause();
      if(ticket===narrative281Ticket)narrative281Pending=false;
    }).catch(()=>{if(ticket===narrative281Ticket)narrative281Pending=false;});
  }
  // A late decode/unmute must join the current bar of the cut, not replay
  // the attack during its fade. Gain is baked into the file (iOS-safe).
  function alignEcho286(ms){
    const track=narrative281Track;
    if(mood!=='echo286'||!narrative281Allowed()||!track||track.readyState<2||track.ended||track.seeking)return;
    const sec=Math.max(0,Math.min(5.6,ms/1000));
    if(Math.abs(track.currentTime-sec)>.22)try{track.currentTime=sec;}catch{}
  }
  // Opening/closing the existing settings modal pauses only these new
  // underscores, without restarting the clip or affecting the old BGM routes.
  if(Object.values(narrative281Sources).some(Boolean)){
    if(typeof MutationObserver==='function'&&document.body){
      const settingsObserver=new MutationObserver(records=>{
        if(records.some(record=>record.target?.tagName==='DIALOG'))syncNarrative281();
      });
      settingsObserver.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
    }
    document.addEventListener?.('close',()=>syncNarrative281(),true);
    document.addEventListener?.('visibilitychange',()=>syncNarrative281());
  }
  function musicMood(s,key){
    if(Object.hasOwn(narrative281Sources,s?.music))return configured281(s.music)?s.music:'';
    if(s?.mode==='work')return 'work';
    if(key==='title')return 'opening';
    // Dialogue and the visual freeze do not reset the stream track.
    if(s?.cow104==='man'||s?.cow104==='frozen')return 'stream';
    if(s?.mode==='live'&&s.music==='live'&&['greet','tease','react','wrap','signoff'].includes(s.cow104))return 'stream';
    return s?.music||(morningKeys.has(key)?'morning':'');
  }
  function sync(fadeMorning=false){
    if(away)return;
    badge();
    // On the way out, silence the new channel before an old track can start.
    if(narrative281Track&&narrative281Mood!==mood)pauseNarrative281(true);
    if(mood!=='work')syncWork();
    if(mood!=='stream')syncStream();
    if(mood==='battle'&&!muted){const track=bootBattle();if(track.paused)track.play().catch(()=>{});}
    else if(battle){battle.pause();if(mood!=='battle')battle.currentTime=0;}
    syncCommentBattle();
    syncOpening();
    syncMorning(fadeMorning);
    if(mood==='work')syncWork();
    if(mood==='stream')syncStream();
    // On the way in, all outgoing old routes have stopped first.
    syncNarrative281();
    if(muted){cancelDelayedAlarm();if(alarm)alarm.pause();}
  }
  function unlock(){
    if(!away&&openingCtx?.state!=='running')openingCtx?.resume().then(syncOpening).catch(()=>{if(allowed()){blocked=true;badge();}});
  }
  button.addEventListener('click',()=>{
    muted=!muted;try{localStorage.setItem(storage,muted?'yes':'no');}catch{}
    if(!muted&&mood==='opening'&&openingCtx?.state!=='running'){useMedia=true;}
    sync();watchOpening();
  });
  function beginTitle(){
    mood='opening';titleGate=true;
    try{
      const Engine=window.AudioContext||window.webkitAudioContext;
      if(!Engine)throw Error('WebAudio unavailable');
      if(!openingCtx){
        openingCtx=new Engine();
        openingCtx.addEventListener?.('statechange',()=>{
          if(allowed()&&!useMedia){syncOpening();watchOpening();}
        });
      }
      unlock();
      openingLoad??=fetch(opening.dataset.src).then(r=>{
        if(!r.ok)throw Error('Opening audio unavailable');
        return r.arrayBuffer();
      }).then(bytes=>openingCtx.decodeAudioData(bytes)).then(buffer=>{
        openingBuffer=buffer;syncOpening();
      }).catch(()=>{useMedia=true;syncOpening();});
    }catch{useMedia=true;}
  }
  function finishTitle(){titleGate=false;sync();watchOpening();}
  function background(){
    if(away)return;
    away=true;
    clearTimeout(titleWatch);
    ++playRequest;++morningTicket;++workTicket;++streamTicket;
    mediaPending=morningPending=workPending=streamPending=false;
    for(const track of [opening,battle,commentBattle,morning,work,stream])track?.pause();
    pauseNarrative281(false);
    // This context only owns the music; the speech context is independent.
    if(openingCtx?.state==='running')openingCtx.suspend?.().catch(()=>{});
    window.qaAudioLog82?.('BGMを一時停止',{mood,position:Math.round(((mood==='stream'?stream:battle)?.currentTime||0)*100)/100,engine:openingCtx?.state||null});
  }
  function recover(gesture=false){
    const returning=away;away=false;
    if(returning)window.qaAudioLog82?.('BGMの復帰',{mood,muted,engine:openingCtx?.state||null});
    if(muted){if(returning)sync();return;}
    // A normal game gesture is sufficient on iOS: no floating audio prompt.
    if(gesture&&allowed()&&blocked&&!useMedia&&!mediaPending){
      stopOpening();useMedia=true;blocked=false;
    }
    if(mood==='opening'){syncOpening();watchOpening();}
    if(mood==='stream')syncStream();
    if(mood==='battle'&&battle?.paused)battle.play().catch(()=>{});
    if(configured281(mood))syncNarrative281();
    if(openingCtx&&openingCtx.state!=='running'&&openingCtx.state!=='closed'){
      openingCtx.resume().then(()=>{
        if(away){if(openingCtx.state==='running')openingCtx.suspend?.().catch(()=>{});return;}
        if(!muted)sync();
      }).catch(()=>{
        if(!away&&allowed()){blocked=true;badge();}
      });
    }else sync();
  }
  return {beginTitle,finishTitle,background,recover,syncCommentBattle,syncNarrative281,alignEcho286,preloadEcho291,get foleyContext(){return openingCtx;},get muted(){return muted;},apply(s,key){
    cancelDelayedAlarm();
    if(key!=='intro-alarm')stopMorningTail();
    const leavingMorning=mood==='morning';
    const next=musicMood(s,key);
    if(key==='cow104-answer')bootCommentBattle();
    if(key==='hello')bootBattle();
    if(key==='intro-cancel')loadMorning();
    if(key==='intro-alarm')loadWork();
    if(!s&&alarm){alarm.pause();alarm.currentTime=0;}
    if(next!==mood){mood=next;sync(leavingMorning&&key==='intro-alarm');}else badge();
    if(s?.sound==='alarm'&&!muted){
      if(key==='intro-alarm'&&leavingMorning&&morning?.dataset.playback==='fading'){
        alarmTimeout=setTimeout(()=>{alarmTimeout=null;if(!muted)playAlarm();},morningFade*1000+20);
      }else playAlarm();
    }
  }};
};
