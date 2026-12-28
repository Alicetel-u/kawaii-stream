window.makeOpeningAudio=({isMuted})=>{
  if(typeof Audio!=='function')return null;
  const speech=document.getElementById('prologue-speech');
  const Engine=window.AudioContext||window.webkitAudioContext;
  // Opening Milk was re-recorded after audition; preserve the game's 1.3× tempo.
  const milkMao66={
    hello:'hello','intro-clip':'intro-clip','intro-picked':'kore-ni-kimeta',
    'intro-reply-a':'intro-reply-a','intro-reply-b':'intro-reply-b','intro-reply-c':'intro-reply-c',
    'intro-reclip-a':'intro-reclip','intro-reclip-b':'intro-reclip','intro-reclip-c':'intro-reclip',
    'intro-spill':'intro-spill','intro-cancel':'intro-cancel'
  };
  const carryover=new Set(['hello']);
  const morningTakes=new Set(['intro-wake','intro-phone','morning-okay','intro-coffee','morning-sticky','intro-alarm','morning-go']);
  const newTakes=new Set(['intro-clip','intro-reply-a','intro-reply-b','intro-reply-c','intro-reclip-a','intro-reclip-b','intro-reclip-c','intro-cancel','intro-timeout','intro-spill']);
  const alias={'intro-battle':'intro-clip','intro-fix':'intro-reclip-a','intro-reclip':'intro-reclip-a',
    'intro-erased':'intro-cancel','intro-unsub':'intro-cancel','intro-bad':'intro-cancel'};
  const revisedTakes=new Set(['intro-reply-a','intro-reply-b','intro-reclip-b']);
  // Only the adopted Rino battle takes are accelerated, using pitch-preserving
  // masters so the Web Audio and Safari media paths sound the same.
  const rino130=/^(?:col56-opening-(?:2-[01]|4-[012])|col62-(?:r2-push(?:-p[01])?|r2-r-[ab]|r3-set(?:-p[012])?|win-0(?:-p[01])?|bad-0(?:-p[0-3])?)|col67-rino-chat-[01])$/;
  const milkMao67=/^(?:col56-opening-(?:1-[0-3]|3-[01]|5-[0-2])|col67-milk-(?:denial-0|[ab]-[01]|c-[0-2])|col62-(?:r2-set-p[01]|r2-[ab]|r3-(?:ask|[abc])|(?:win|bad)-1-p[01]))$/;
  const yuiMorning70=new Set(['intro-wake','intro-phone','morning53-hesitate','intro-coffee','morning-sticky']);
  const duelMilk=['col62-r2-a','col62-r2-b','col62-kiss-m'];
  const duelRino=['col62-r2-r-a','col62-r2-r-b','col62-kiss-r'];
  const yui77=new Set(['morning53-relief','intro-alarm','morning-go','col56-opening-0-0','col56-opening-0-1']);
  // These reads intentionally share the same voice reference. Keep the cue
  // mapping together so an old generic wipe recording cannot leak back in.
  const commentVoice={
    'inset-clip':'opening-headline96.mp3',
    'audience-reply-a':'audience-reply-a.mp3',
    'audience-reply-b':'audience-reply-b.mp3',
    'audience-reply-c':'audience-reply-c.mp3',
    'audience-spill':'audience-spill.mp3',
  };
  const rawSource=key=>{
    if(key==='voice343-yui-final')return 'audio/voice343/yui-final.mp3';
    if(key==='voice344-yui-wait')return 'audio/voice344/yui-wait.mp3';
    if(/^voice342-(?:slot-in|irony|ai-what)$/.test(key))return 'audio/voice342/'+key.slice(9)+'.mp3';
    if(/^voice338-(?:inherit-start|slot-idea|slot-react|tower-instruct|bug-instruct)$/.test(key))return 'audio/voice338/'+key.slice(9)+'.mp3';
    // Rev328: the original terminal accent is included once before the new fixed AI voice.
    if(/^dialog321-(?:ask|fascinated|history|curiosity|dream-answer|efficient)$/.test(key)||/^dialog322-(?:shackles|methods|delegate|wish|mission|dream|consent)$/.test(key))return 'audio/voice328/'+key+'.mp3';
    if(/^dialog332-[a-z-]+$/.test(key))return 'audio/voice332/'+key+'.mp3';
    if(/^dialog324-[a-z-]+$/.test(key))return 'audio/voice324/'+key+'.mp3';
    if(key==='ambush324')return 'audio/scene324/ambush.mp3';
    if(key==='ambush341')return 'audio/scene341/ambush.mp3';
    if(/^dialog322-[a-z-]+$/.test(key))return 'audio/voice322/'+key+'.mp3';
    if(/^(transfer|vanish)322$/.test(key))return 'audio/scene322/'+key+'.mp3';
    if(/^dialog321-[a-z-]+$/.test(key))return 'audio/voice321/'+key+'.mp3';
    if(/^(radio|link|ai)321$/.test(key))return 'audio/scene321/'+key+'.mp3';
    if(/^uncle308-[a-z]+$/.test(key))return 'audio/voice308/'+key+'.mp3';
    if(/^(keyboard|knock|alarm)308$/.test(key))return 'audio/scene308/'+key+'.mp3'+(key==='knock308'?'?v=342':'');
    if(/^dm283-(?:sender|unknown|dismiss|routine|ignore)$/.test(key))return 'audio/voice283/'+key+'.mp3';
    if(/^(?:reveal282-(?:yui-shout|uncle-hears|open-call)|uncle282-(?:live-before|call-notice|comment-panic))$/.test(key))return 'audio/voice282/'+key+'.mp3';
    if(key==='uncle281-hotel-surprise')return 'audio/voice281/uncle281-hotel-surprise.mp3';
    if(key==='uncle286-hotel-greet')return 'audio/voice286/uncle286-hotel-greet.mp3';
    if(/^uncle296-(?:resolve|missions|know|irony)$/.test(key))return 'audio/voice296/'+key+'.mp3';
    if(key==='uncle292-offline')return 'audio/voice292/uncle292-offline.mp3';
    if(/^uncle289-(?:bonus-read|beer|slot-in|slot-out|bar|cheers|snack|karaoke|dawn|archive|regret|skip|offline)$/.test(key))return 'audio/voice289/'+key+'.mp3';
    if(['uncle287-mission-read','uncle287-mission-panic'].includes(key))return 'audio/voice287/'+key+'.mp3';
    if(/^uncle280-(?:transfer-uncle|warehouse-(?:greet|thought|heavy|done)|mission-(?:read|panic)|rino-(?:refuse|inner|clear)|hotel-(?:arrive|surprise|greet|key|spin|calm)|call-(?:yui|realize|denial|fire|recover|end|thought))$/.test(key))return 'audio/voice280/'+key+'.mp3';
    if(/^(?:tower234-(?:tease|announcement|launch)|tower227-ammo-lose)$/.test(key))return 'audio/voice279/'+key+'.mp3';
    if(/^reveal275-(?:hug-(?:yui|uncle|fear)|calm-(?:uncle|yui)|monitor-(?:uncle|yui)|shock-(?:uncle|yui)|offer|apologize|smile|aside|explain-(?:uncle|yui)|plea-(?:fear|request)|accept)$/.test(key))return 'audio/reveal275/'+key+'.mp3';
    // New files, rather than playback-rate/pitch tricks: only the post-reveal name takes.
    if(/^(?:room221-4|tower227-live|tower234-signoff|dm263-live-[14]|reveal264-(?:recognize|entrust|repeat)|loop271-(?:confirm-real|confess|disbelief))$/.test(key))return 'audio/reading274/'+key+'.mp3';
    if(/^tower227-(live|win|lose)$/.test(key))return 'audio/tower227/'+key.slice(9)+'.mp3';
    if(/^diamond222-(live|win|lose|tie)$/.test(key))return 'audio/diamond222/'+key.slice('diamond222-'.length)+'.mp3';
    if(Object.hasOwn(commentVoice,key))return 'audio/audience-yamato/'+commentVoice[key];
    if(/^rino79-(teaser|invite|chat|superchat|vote|win|bad)$/.test(key))return 'audio/rino-phrase79/'+key.slice(7)+'.mp3';
    if(key==='game-over-impact')return 'audio/outcome78/game-over.mp3';
    if(key==='zintro258-tread')return 'audio/warehouse71/w71-fx-setdown.mp3';
    if(key==='zintro258-impact')return 'audio/zombie238/drum-impact.mp3';
    if(key==='world-collapse-impact257')return 'audio/collapse257/impact.mp3';
    if(key==='world-collapse-impact285')return 'audio/collapse285/impact.mp3';
    if(/^holiday170-(?:noon|beer|bar|cheers|snack|karaoke|dawn|archive)$/.test(key))return 'audio/holiday170/'+key.slice(11)+'.mp3';
    if(/^room221-[1-4]$/.test(key))return 'audio/uncle261/'+key+'.mp3';
    if(/^zintro258-(hold-on|steady|promise)$/.test(key))return 'audio/uncle261/'+key+'.mp3';
    if(/^zintro258-(escape|surrounded|afraid)$/.test(key)||/^zloop262-grief-[1-3]$/.test(key))return 'audio/yui262/'+key+'.mp3?v=269';
    if(key==='zloop262-rewind')return 'audio/uncle262/zloop262-rewind.mp3';
    if(/^dm263-(?:narration|reaction)$/.test(key))return 'audio/dm263/'+key+'.mp3?v=269';
    if(/^dm263-live-[1-4]$/.test(key))return 'audio/dm263/'+key+'.mp3';
    if(/^loop271-(?:first-threat|first-flee|wake1|wake1-time|second-threat|second-flee|wake2|exhausted|recognition|confirm-real|confess|disbelief)$/.test(key))return 'audio/loop271/'+key+'.mp3?v=271';
    if(/^inherit267-(?:memory|start)$/.test(key))return 'audio/inherit267/'+key+'.mp3?v=267';
    // Rev269: owner approved the established Aivis Mao voice for Yui. Invalidate only the 15 replaced Yui assets.
    if(/^reveal264-(?:penalty|days|scream|seen|confused|afraid|entrust)$/.test(key))return 'audio/reveal264/'+key+'.mp3?v=269';
    if(/^reveal264-(?:rush|recognize|offer|repeat|decide)$/.test(key))return 'audio/reveal264/'+key+'.mp3';
    if(key==='work219-thought')return 'audio/work219/activity-cost.mp3';
    if(key==='yui216-radio')return 'audio/race213/room-radio216.mp3';
    if(/^race213-yui-[45]$/.test(key))return 'audio/race213/'+key.slice(8)+'-216.mp3';
    if(/^race213-yui-[1-5]$/.test(key))return 'audio/race213/'+key.slice(8)+'.mp3';
    if(/^race212-win-[1-6]$/.test(key))return 'audio/race212/'+key.slice(8)+'.mp3';
    if(key==='holiday188-anger')return 'audio/holiday188/anger.mp3';
    if(/^voice336-race-(?:bet|lose|win)$/.test(key))return 'audio/voice336/'+key.slice(9)+'.mp3';
    if(/^holiday182-(?:deflect|challenge|bet|win|lose)$/.test(key))return 'audio/holiday182/'+key.slice(11)+'.mp3';
    if(/^holiday178-(?:play|regret|skip|reply)$/.test(key))return 'audio/holiday178/'+key.slice(11)+'.mp3'+(key==='holiday178-skip'?'?v=179':'');
    if(key==='cow121-yui-2')return 'audio/cow121/cow121-yui-2-159.mp3';
    if(/^cow121-(?:signoff|yui-[1-3])$/.test(key))return 'audio/cow121/'+key+'.mp3';
    if(/^rino-after-(win|a|b|c)$/.test(key))return 'audio/rino-after119/'+key+'.mp3';
    if(key==='intro-alarm')return 'audio/voice335/intro-alarm.mp3?v=335';
    if(yui77.has(key))return 'audio/yui-77/'+key+'.mp3';
    if(/^duel76-[0-2]-[0-2]$/.test(key))return 'audio/duel76/'+key.slice(7)+'.mp3';
    if(/^w71-(?:line-(?:0[1-9]|1[0-6])|fx-(?:home|setdown))$/.test(key))return 'audio/warehouse71/'+key+'.mp3';
    if(yuiMorning70.has(key))return 'audio/morning-voice70/'+key+'.mp3';
    if(milkMao67.test(key))return 'audio/milk-mao67/'+key+'.mp3';
    if(rino130.test(key))return 'audio/rino-13067/'+key+'.mp3';
    if(/^inset-clip-[abc]$/.test(key))return 'audio/opening-wipe67/'+key.slice(6)+'.mp3';
    const newMilk=milkMao66[alias[key]||key];
    if(newMilk)return 'audio/milk-mao66/'+newMilk+'.mp3';
    if(key==='vs-rino-hit')return 'audio/decision48/answer-hit.mp3';
    if(key==='cow104-man')return 'audio/uncle262/cow104-man.mp3';
    if(/^cow113-(?:milk-(?:love|tease|resume|deny|answer)|chat-(?:tsun-voice|mochi|komugi|tsun-how))$/.test(key))return 'audio/cowshed113/'+key.slice(7)+'.mp3';
    if(/^cow114-storm-(?:man|who|behind)$/.test(key))return 'audio/cowshed114/'+key.slice(7)+'.mp3';
    if(key==='cow104-radio'||key==='dm276-notice')return 'audio/cowshed104/radio.mp3';
    if(/^h154-(?:x2-job-entry|hotel101-[a-z0-9-]+)$/.test(key))return 'audio/hotel-dialogue154/'+key.slice(5)+'.mp3';
    if(key==='hotel101-motor')return 'audio/hotel101/motor.mp3';
    if(key==='chat-arrival')return 'audio/message53/arrive.mp3';
    if(/^morning53-(hesitate|relief)$/.test(key))return 'audio/message53/'+key.slice(10)+'.mp3';
    if(/^col67-[a-z0-9-]+$/.test(key))return 'audio/collab-67/'+key.slice(6)+'.mp3';
    if(/^col62-[a-z0-9-]+$/.test(key))return 'audio/collab-62/'+key.slice(6)+'.mp3?v=66';
    if(/^col56-[a-z0-9-]+$/.test(key))return 'audio/collab-56/'+key+'.mp3?v=66';
    if(/^col55-[a-z0-9-]+$/.test(key))return 'audio/collab-55/'+key+'.mp3';
    if(/^col50-[a-z0-9-]+$/.test(key))return 'audio/collab-51/'+key+'.mp3';
    if(/^w50-[a-z0-9-]+$/.test(key))return 'audio/yui-51/'+key+'.mp3';
    if(key==='inset-mail')return 'audio/prologue-reads/mail.mp3';
    if(/^inset-clip-(a|b|c|timeout)$/.test(key))return 'audio/comment51/'+key.slice(6)+'.mp3';
    if(key==='intro-picked')return 'audio/decision48/kore-ni-kimeta.mp3';
    const cue=alias[key]||key;
    if(morningTakes.has(cue))return 'audio/yui-51/'+cue+'.mp3';
    return newTakes.has(cue)||carryover.has(cue)?'audio/voice-130/'+cue+'.mp3'+(revisedTakes.has(cue)?'?v=replymix41':''):null;
  };
  const mix256={"audio/message53/arrive.mp3":"audio/message53/arrive-mix256.mp3","audio/warehouse71/w71-fx-home.mp3":"audio/warehouse71/w71-fx-home-mix256.mp3","audio/warehouse71/w71-fx-setdown.mp3":"audio/warehouse71/w71-fx-setdown-mix256.mp3","audio/warehouse71/w71-line-13.mp3":"audio/warehouse71/w71-line-13-mix256.mp3","audio/warehouse71/w71-line-04.mp3":"audio/warehouse71/w71-line-04-mix256.mp3","audio/warehouse71/w71-line-14.mp3":"audio/warehouse71/w71-line-14-mix256.mp3","audio/warehouse71/w71-line-16.mp3":"audio/warehouse71/w71-line-16-mix256.mp3","audio/warehouse71/w71-line-11.mp3":"audio/warehouse71/w71-line-11-mix256.mp3","audio/morning-voice70/intro-phone.mp3":"audio/morning-voice70/intro-phone-mix256.mp3","audio/morning-voice70/morning53-hesitate.mp3":"audio/morning-voice70/morning53-hesitate-mix256.mp3","audio/yui-77/col56-opening-0-0.mp3":"audio/yui-77/col56-opening-0-0-mix256.mp3","audio/yui-77/col56-opening-0-1.mp3":"audio/yui-77/col56-opening-0-1-mix256.mp3","audio/yui-77/intro-alarm.mp3":"audio/yui-77/intro-alarm-mix256.mp3","audio/rino-after119/rino-after-c.mp3":"audio/rino-after119/rino-after-c-mix256.mp3","audio/rino-after119/rino-after-win.mp3":"audio/rino-after119/rino-after-win-mix256.mp3","audio/rino-after119/rino-after-a.mp3":"audio/rino-after119/rino-after-a-mix256.mp3","audio/rino-after119/rino-after-b.mp3":"audio/rino-after119/rino-after-b-mix256.mp3"};
  const source=key=>{const src=rawSource(key);if(!src)return src;const [path,query]=src.split("?");return mix256[path]||(query?path+"?"+query:path);};
  let context,active,onMediaEnd,ticket=0,watch=null,watchGrace=null,retryMedia=null;
  const clips=new Map();
  const duelNodes=new Set(),duelMedia=new Set();
  function decoded(src){
    if(!context||!src)return Promise.resolve(null);
    if(!clips.has(src)){
      const job=fetch(src).then(r=>{if(!r.ok)throw Error('Voice unavailable');return r.arrayBuffer();})
        .then(bytes=>context.decodeAudioData(bytes)).catch(()=>{clips.delete(src);return null;});
      clips.set(src,job);
      // Decoded audio lives in memory; HTTP caching can still reuse evicted clips.
      if(clips.size>22)clips.delete(clips.keys().next().value);
    }
    return clips.get(src);
  }
  async function decodeForPlay(src){
    const pending=decoded(src);let timeout;
    const value=await Promise.race([pending,new Promise(resolve=>{timeout=setTimeout(()=>resolve(null),1000);})]);
    clearTimeout(timeout);
    if(!value&&clips.get(src)===pending)clips.delete(src);
    return value;
  }
  const log=(type)=>window.qaAudioLog82?.(type,{
    cue:speech.dataset.cue||null,playback:speech.dataset.playback||null,
    engine:context?.state||null,mediaReady:speech.readyState??null,
    mediaPaused:!!speech.paused,mediaError:speech.error?.code??null,
  });
  function clearWatch(){if(watch!==null)clearTimeout(watch);watch=null;watchGrace=null;}
  // Safari can leave Web Audio or media in "playing" without advancing its clock.
  function guard(request,getClock,limit,onFault){
    clearWatch();
    let last=getClock(),changed=Date.now();
    watchGrace=()=>{last=getClock();changed=Date.now();};
    const check=()=>{
      if(request!==ticket)return;
      if(document.visibilityState==='hidden'){watchGrace?.();watch=setTimeout(check,250);return;}
      const position=getClock(),now=Date.now();
      if(Math.abs(position-last)>.015){last=position;changed=now;}
      if(now-changed>=limit){watch=null;log('再生位置が止まった');onFault();return;}
      watch=setTimeout(check,250);
    };
    watch=setTimeout(check,250);
  }
  function resume(returning=false,gesture=false){
    if(returning){log('画面に復帰');watchGrace?.();}
    if(context&&context.state!=='running'&&context.state!=='closed')context.resume().catch(()=>{});
    if(speech.dataset.playback==='media'&&onMediaEnd&&speech.paused&&!speech.ended){
      speech.play().catch(()=>{}); // Still watched; retry from the first gesture if autoplay is denied.
    }
    if(gesture&&retryMedia){const retry=retryMedia;retryMedia=null;retry();}
    for(const a of duelMedia)if(a.paused&&!a.ended)a.play().catch(()=>{});
  }
  function ready(){
    if(!Engine)return;
    try{context??=new Engine();}catch{return;}
    resume();
  }
  function stop(){
    ++ticket;clearWatch();onMediaEnd=null;retryMedia=null;speech.pause();speech.dataset.cue='';speech.dataset.playback='idle';
    for(const n of duelNodes){try{n.onended=null;n.stop();n.disconnect();}catch{}}
    duelNodes.clear();
    for(const a of duelMedia){a.onended=null;a.onerror=null;a.pause();}
    duelMedia.clear();
    if(active){const old=active;active=null;old.onended=null;try{old.stop()}catch{}old.disconnect();}
  }
  // A queued ended event from a cancelled clip must not complete the new clip.
  speech.addEventListener('ended',()=>{if(!active&&speech.ended!==false)onMediaEnd?.(true);});
  speech.addEventListener('error',()=>{if(!active&&speech.error){log('メディア読み込みエラー');onMediaEnd?.(false);}});
  return {
    ready, resume,
    get interrupted(){return speech.dataset.playback!=='media'&&!!context&&context.state!=='running';},
    async play(key,onEnd,onStart){
      stop();
      const src=source(key);
      if(!src||isMuted()){onEnd?.();return;}
      const request=ticket;
      speech.dataset.cue=key;speech.dataset.playback='loading';
      const finish=(completed=true)=>{if(request!==ticket)return;stop();onEnd?.(completed);};
      let announced=false;
      const started=duration=>{if(!announced){announced=true;onStart?.(duration);}};
      const mediaPlay=(offset=0)=>{
        speech.src=src;speech.volume=1;
        onMediaEnd=finish;
        let launch=0;
        const attempt=async allowGestureRetry=>{
          if(request!==ticket||isMuted())return;
          const call=++launch;
          speech.dataset.playback='media-loading';
          guard(request,()=>speech.currentTime,1700,()=>finish(false));
          try{
            await speech.play();
            if(request!==ticket||call!==launch)return;
            if(offset>.12&&Number.isFinite(speech.duration)&&speech.duration>offset+.2){
              try{speech.currentTime=offset;}catch{}
            }
            speech.dataset.playback='media';started(speech.duration);
            guard(request,()=>speech.currentTime,1250,()=>finish(false));
          }catch(error){
            if(request!==ticket||call!==launch)return;
            const wantsGesture=error?.name==='NotAllowedError'&&allowGestureRetry;
            log(wantsGesture?'ブラウザが再生を拒否':'再生開始エラー');
            if(!wantsGesture){finish(false);return;}
            speech.dataset.playback='awaiting-tap';
            retryMedia=()=>{void attempt(false);};
            guard(request,()=>0,4200,()=>finish(false));
          }
        };
        return attempt(true);
      };
      // Wipe clips use native media so an interrupted Web Audio context cannot
      // block the clip that must finish before the character's response.
      const buffer=!key.startsWith('inset-')&&context?.state==='running'?await decodeForPlay(src):null;
      if(request!==ticket||isMuted())return;
      if(buffer&&context.state==='running'){
        try{
          const node=context.createBufferSource();
          node.buffer=buffer;node.connect(context.destination);active=node;
          node.onended=()=>{if(active===node)finish();};
          const startAt=context.currentTime;
          node.start();speech.dataset.cue=key;speech.dataset.playback='buffer';started(buffer.duration);
          guard(request,()=>context.currentTime,1250,()=>{
            if(request!==ticket||active!==node)return;
            const offset=Math.max(0,context.currentTime-startAt);
            active=null;node.onended=null;
            try{node.stop();}catch{}
            node.disconnect();
            log('同じ台詞をメディアで再試行');
            void mediaPlay(offset);
          });
          return;
        }catch{if(active){active.onended=null;active.disconnect();active=null;}}
      }
      await mediaPlay();
    },
    async playDuel(keys,onEnd){
      const left=duelMilk.indexOf(keys[0]),right=duelRino.indexOf(keys[1]);
      if(keys.length===2&&left>=0&&right>=0&&left!==right)return this.play('duel76-'+left+'-'+right,onEnd);
      stop();const request=ticket;
      const urls=keys.map(source).filter(Boolean);
      if(!urls.length||isMuted()){onEnd?.();return;}
      const finish=(completed=true)=>{if(request!==ticket)return;stop();onEnd?.(completed);};
      speech.dataset.playback='loading';
      if(context?.state==='running'){
        const buffers=await Promise.all(urls.map(decodeForPlay));
        if(request!==ticket||isMuted())return;
        const valid=buffers.map((buffer,index)=>[buffer,index]).filter(([b])=>b);
        if(valid.length===urls.length&&context.state==='running'){
        let remaining=valid.length;
        const when=context.currentTime+.025;
        for(const [buffer,index] of valid){
          const node=context.createBufferSource(),gain=context.createGain(), pan=valid.length>1&&context.createStereoPanner?.();
          node.buffer=buffer;node.connect(gain);gain.gain.value=valid.length>1?.58:1;
          if(pan){pan.pan.value=index===0?-.29:.29;gain.connect(pan);pan.connect(context.destination);}else gain.connect(context.destination);
          duelNodes.add(node);
          node.onended=()=>{duelNodes.delete(node);node.disconnect();gain.disconnect();pan?.disconnect?.();if(!--remaining)finish();};
          node.start(when);
        }
        speech.dataset.playback='buffer';guard(request,()=>context.currentTime,1250,()=>finish(false));
        return;
        }
      }
      let remaining=urls.length;
      speech.dataset.playback='media';
      for(const src of urls){
        const a=new Audio(src);duelMedia.add(a);a.volume=urls.length>1?.56:1;
        let ended=false;
        const done=()=>{if(ended)return;ended=true;duelMedia.delete(a);if(!--remaining)finish();};
        a.onended=done;a.onerror=done;a.play().catch(done);
      }
      if(request===ticket)guard(request,()=>Array.from(duelMedia,a=>a.currentTime).reduce((sum,t)=>sum+t,0),1650,()=>finish(false));
    },
    stop,
    preload(key){const src=source(key);if(context&&src)decoded(src);}
  };
};
