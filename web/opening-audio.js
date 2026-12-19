window.makeOpeningAudio=({isMuted})=>{
  if(typeof Audio!=='function')return null;
  const speech=document.getElementById('prologue-speech');
  const Engine=window.AudioContext||window.webkitAudioContext;
  // Rendered at 1.3× without shifting pitch, using only the approved arashi and v6 takes.
  const carryover=new Set(['hello']);
  const morningTakes=new Set(['intro-wake','intro-phone','morning-okay','intro-coffee','morning-sticky','intro-alarm','morning-go']);
  const newTakes=new Set(['intro-clip','intro-reply-a','intro-reply-b','intro-reply-c','intro-reclip-a','intro-reclip-b','intro-reclip-c','intro-cancel','intro-timeout','intro-spill']);
  const alias={'intro-battle':'intro-clip','intro-fix':'intro-reclip-a','intro-reclip':'intro-reclip-a',
    'intro-erased':'intro-cancel','intro-unsub':'intro-cancel','intro-bad':'intro-cancel'};
  const revisedTakes=new Set(['intro-reply-a','intro-reply-b','intro-reclip-b']);
  const source=key=>{
    if(key==='vs-rino-hit')return 'audio/decision48/answer-hit.mp3';
    if(key==='chat-arrival')return 'audio/message53/arrive.mp3';
    if(/^morning53-(hesitate|relief)$/.test(key))return 'audio/message53/'+key.slice(10)+'.mp3';
    if(/^col62-[a-z0-9-]+$/.test(key))return 'audio/collab-62/'+key.slice(6)+'.mp3?v=63';
    if(/^col56-[a-z0-9-]+$/.test(key))return 'audio/collab-56/'+key+'.mp3?v=63';
    if(/^col55-[a-z0-9-]+$/.test(key))return 'audio/collab-55/'+key+'.mp3';
    if(/^col50-[a-z0-9-]+$/.test(key))return 'audio/collab-51/'+key+'.mp3';
    if(/^w50-[a-z0-9-]+$/.test(key))return 'audio/yui-51/'+key+'.mp3';
    if(/^inset-(clip|mail)$/.test(key))return 'audio/prologue-reads/'+key.slice(6)+'.mp3';
    if(/^inset-clip-(a|b|c|timeout)$/.test(key))return 'audio/comment51/'+key+'.mp3';
    if(/^audience-(reply-[abc]|spill)$/.test(key))return 'audio/comment51/'+key+'.mp3';
    if(key==='intro-picked')return 'audio/decision48/kore-ni-kimeta.mp3';
    const cue=alias[key]||key;
    if(morningTakes.has(cue))return 'audio/yui-51/'+cue+'.mp3';
    return newTakes.has(cue)||carryover.has(cue)?'audio/voice-130/'+cue+'.mp3'+(revisedTakes.has(cue)?'?v=replymix41':''):null;
  };
  let context,active,onMediaEnd,ticket=0;
  const clips=new Map();
  const duelNodes=new Set(),duelMedia=new Set();
  function decoded(src){
    if(!context||!src)return Promise.resolve(null);
    if(!clips.has(src)){
      const job=fetch(src).then(r=>{if(!r.ok)throw Error('Voice unavailable');return r.arrayBuffer();})
        .then(bytes=>context.decodeAudioData(bytes)).catch(()=>{clips.delete(src);return null;});
      clips.set(src,job);
    }
    return clips.get(src);
  }
  function ready(){
    if(!Engine)return;
    try{context??=new Engine();}catch{return;}
    if(context.state!=='running')context.resume().catch(()=>{});
    decoded(source('hello'));decoded(source('intro-clip'));decoded(source('intro-picked'));decoded(source('chat-arrival'));
  }
  function stop(){
    ++ticket;onMediaEnd=null;speech.pause();speech.dataset.cue='';speech.dataset.playback='idle';
    for(const n of duelNodes){try{n.onended=null;n.stop();n.disconnect();}catch{}}
    duelNodes.clear();
    for(const a of duelMedia){a.onended=null;a.onerror=null;a.pause();}
    duelMedia.clear();
    if(active){const old=active;active=null;old.onended=null;try{old.stop()}catch{}old.disconnect();}
  }
  speech.addEventListener('ended',()=>{if(!active){speech.dataset.playback='idle';const done=onMediaEnd;onMediaEnd=null;done?.();}});
  return {
    ready,
    async play(key,onEnd){
      stop();
      const src=source(key);
      if(!src||isMuted()){onEnd?.();return;}
      const request=ticket;
      const buffer=context?.state==='running'?await decoded(src):null;
      if(request!==ticket||isMuted())return;
      if(buffer&&context.state==='running'){
        const node=context.createBufferSource();
        node.buffer=buffer;node.connect(context.destination);active=node;
        node.onended=()=>{const current=active===node;if(current){active=null;speech.dataset.playback='idle';}node.disconnect();if(current&&request===ticket)onEnd?.();};
        node.start();speech.dataset.cue=key;speech.dataset.playback='buffer';
      }else{
        speech.src=src;speech.volume=1;
        onMediaEnd=()=>{if(request===ticket)onEnd?.();};
        speech.play().then(()=>{
          if(request===ticket){speech.dataset.cue=key;speech.dataset.playback='media';}
        }).catch(()=>{if(request===ticket){speech.dataset.playback='blocked';onMediaEnd=null;onEnd?.();}});
      }
    },
    async playDuel(keys,onEnd){
      stop();const request=ticket;
      const urls=keys.map(source).filter(Boolean);
      if(!urls.length||isMuted()){onEnd?.();return;}
      if(context?.state==='running'){
        const buffers=await Promise.all(urls.map(decoded));
        if(request!==ticket||isMuted())return;
        const valid=buffers.map((buffer,index)=>[buffer,index]).filter(([b])=>b);
        if(!valid.length){onEnd?.();return;}
        let remaining=valid.length;
        const when=context.currentTime+.025;
        for(const [buffer,index] of valid){
          const node=context.createBufferSource(),gain=context.createGain(), pan=valid.length>1&&context.createStereoPanner?.();
          node.buffer=buffer;node.connect(gain);gain.gain.value=valid.length>1?.58:1;
          if(pan){pan.pan.value=index===0?-.29:.29;gain.connect(pan);pan.connect(context.destination);}else gain.connect(context.destination);
          duelNodes.add(node);
          node.onended=()=>{duelNodes.delete(node);node.disconnect();gain.disconnect();pan?.disconnect?.();if(!--remaining&&request===ticket)onEnd?.();};
          node.start(when);
        }
        return;
      }
      let remaining=urls.length;
      for(const src of urls){
        const a=new Audio(src);duelMedia.add(a);a.volume=urls.length>1?.56:1;
        let ended=false;
        const done=()=>{if(ended)return;ended=true;duelMedia.delete(a);if(!--remaining&&request===ticket)onEnd?.();};
        a.onended=done;a.onerror=done;a.play().catch(done);
      }
    },
    stop,
    preload(key){const src=source(key);if(context&&src)decoded(src);}
  };
};
