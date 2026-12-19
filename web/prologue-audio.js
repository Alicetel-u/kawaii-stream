window.makePrologueAudio=({button})=>{
  if(typeof Audio!=='function')return {apply(){}};
  const storage='milku-novel.sound-off.v1';
  let muted=false,mood='',battle,alarm,titleGate=false,blocked=false;
  let openingCtx,openingBuffer,openingLoad,openingSource,useMedia=false,playRequest=0,mediaPending=false;
  const opening=document.getElementById('opening-bgm');
  const media=(id,volume)=>{const node=document.getElementById(id);node.src=node.dataset.src;node.volume=volume;return node;};
  try{muted=localStorage.getItem(storage)==='yes';}catch{}
  function bootBattle(){if(!battle){battle=media('prologue-bgm',1);battle.preload='auto';}return battle;}
  const badge=()=>{
    button.setAttribute('aria-pressed',String(!muted));
    button.textContent=muted?'音 OFF':blocked?'音を出す':'音 ON';
    if(mood==='opening')button.hidden=titleGate||!blocked;
  };
  const allowed=()=>mood==='opening'&&!titleGate&&!muted;
  function stopOpening(){
    ++playRequest;mediaPending=false;
    if(openingSource){const source=openingSource;openingSource=null;source.stop();source.disconnect();}
    opening.pause();
    if(opening.readyState>=1)opening.currentTime=0;
    opening.dataset.playback='idle';
  }
  function markStart(mode){
    opening.dataset.playback=mode;
    opening.dataset.starts=String(Number(opening.dataset.starts||0)+1);
    blocked=false;badge();
  }
  function syncOpening(){
    if(!allowed()){stopOpening();return;}
    if(openingSource||mediaPending||opening.dataset.playback==='media')return;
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
    if(!opening.getAttribute('src')){opening.src=opening.dataset.src;opening.volume=.26;}
    const ticket=++playRequest;mediaPending=true;
    opening.play().then(()=>{
      if(ticket!==playRequest)return;
      mediaPending=false;if(allowed())markStart('media');else stopOpening();
    }).catch(()=>{if(ticket===playRequest){mediaPending=false;blocked=true;badge();}});
  }
  function sync(){
    badge();
    if(mood==='battle'&&!muted)bootBattle().play().catch(()=>{});
    else if(battle){battle.pause();if(mood!=='battle')battle.currentTime=0;}
    syncOpening();
    if(alarm&&muted)alarm.pause();
  }
  function unlock(){
    if(openingCtx?.state!=='running')openingCtx?.resume().then(syncOpening).catch(()=>{if(allowed()){blocked=true;badge();}});
  }
  button.addEventListener('click',()=>{
    if(blocked&&mood==='opening'&&!muted){blocked=false;unlock();sync();return;}
    muted=!muted;try{localStorage.setItem(storage,muted?'yes':'no');}catch{}sync();
  });
  function beginTitle(){
    mood='opening';titleGate=true;
    try{
      const Engine=window.AudioContext||window.webkitAudioContext;
      if(!Engine)throw Error('WebAudio unavailable');
      openingCtx??=new Engine();
      unlock();
      openingLoad??=fetch(opening.dataset.src).then(r=>{
        if(!r.ok)throw Error('Opening audio unavailable');
        return r.arrayBuffer();
      }).then(bytes=>openingCtx.decodeAudioData(bytes)).then(buffer=>{
        openingBuffer=buffer;syncOpening();
      }).catch(()=>{useMedia=true;syncOpening();});
    }catch{useMedia=true;}
  }
  function finishTitle(){titleGate=false;sync();}
  return {beginTitle,finishTitle,get muted(){return muted;},apply(s,key){
    const next=s?.music||(key==='title'?'opening':'');
    button.hidden=!next&&!s?.voice&&!s?.workVoice&&!(/^(?:intro-|morning-|hello$)/.test(key));
    if(key==='hello')bootBattle();
    if(!s&&alarm){alarm.pause();alarm.currentTime=0;}
    if(next!==mood){mood=next;sync();}else if(!button.hidden)badge();
    if(s?.sound==='alarm'&&!muted){
      alarm??=media('prologue-alarm',.58);alarm.currentTime=0;alarm.play().catch(()=>{});
    }
  }};
};
