window.makePrologueAudio=({button})=>{
  if(typeof Audio!=='function')return {apply(){}};
  const storage='milku-novel.sound-off.v1';
  let muted=false,mood='',battle,opening,alarm,blocked=false,titleGate=false,gateContext,gateGain;
  const ducks=new Set();
  const media=(id,volume)=>{const node=document.getElementById(id);node.src=node.dataset.src;node.volume=volume;return node;};
  try{muted=localStorage.getItem(storage)==='yes';}catch{}
  function bootBattle(){if(!battle){battle=media('prologue-bgm',.26);battle.preload='auto';}return battle;}
  function bootOpening(){if(!opening){opening=media('opening-bgm',.26);opening.preload='auto';}return opening;}
  const badge=()=>{button.setAttribute('aria-pressed',String(!muted));button.textContent=muted?'音 OFF':blocked?'音を出す':'音 ON';};
  function volumes(){for(const track of [battle,opening])if(track)track.volume=(track===opening&&titleGate&&!gateGain)?0:(ducks.size?.13:.26);}
  function sync(){
    badge();
    if(mood==='battle'&&!muted)bootBattle().play().catch(()=>{});
    else if(battle){battle.pause();if(mood!=='battle')battle.currentTime=0;}
    if(mood==='opening'&&!muted)bootOpening().play().then(()=>{blocked=false;badge();}).catch(()=>{if(mood==='opening'&&!muted){blocked=true;badge();}});
    else if(opening){opening.pause();if(mood!=='opening')opening.currentTime=0;}
    if(alarm&&muted)alarm.pause();
    volumes();
  }
  button.addEventListener('click',()=>{
    if(blocked&&!muted){blocked=false;sync();return;}
    muted=!muted;try{localStorage.setItem(storage,muted?'yes':'no');}catch{}sync();
  });
  function beginTitle(){
    titleGate=true;
    const player=bootOpening();
    try{
      const Engine=window.AudioContext||window.webkitAudioContext;
      if(Engine&&!gateContext){
        gateContext=new Engine();gateGain=gateContext.createGain();gateGain.gain.value=0;
        gateContext.createMediaElementSource(player).connect(gateGain).connect(gateContext.destination);
      }
      if(gateContext?.state!=='running')gateContext?.resume().catch(()=>{});
    }catch{}
    mood='opening';volumes();sync();
  }
  function finishTitle(){
    titleGate=false;
    if(opening&&opening.readyState>=1)opening.currentTime=0;
    if(gateGain)gateGain.gain.value=1;
    sync();
  }
  return {beginTitle,finishTitle,get muted(){return muted;},duck(on,reason='count'){if(on)ducks.add(reason);else ducks.delete(reason);volumes();},apply(s,key){
    const next=s?.music||(['title','hello','intro-clip','intro-context'].includes(key)?'opening':'');
    button.hidden=!next&&!(/^(?:intro-|hello$)/.test(key));
    if(key==='hello'){bootBattle();if(next===mood&&!muted&&opening?.paused)sync();}
    if(!s&&alarm){alarm.pause();alarm.currentTime=0;}
    if(next!==mood){mood=next;sync();}else if(!button.hidden)badge();
    if(s?.sound==='alarm'&&!muted){
      alarm??=media('prologue-alarm',.58);alarm.currentTime=0;alarm.play().catch(()=>{});
    }
  }};
};
