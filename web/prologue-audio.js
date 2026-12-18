window.makePrologueAudio=({button})=>{
  if(typeof Audio!=='function')return {apply(){}};
  const storage='milku-novel.sound-off.v1';
  let muted=false,mood='',battle,alarm;
  const media=(id,volume)=>{const node=document.getElementById(id);node.src=node.dataset.src;node.volume=volume;return node;};
  try{muted=localStorage.getItem(storage)==='yes';}catch{}
  const bootBattle=()=>{
    if(!battle){battle=media('prologue-bgm',.26);battle.preload='auto';battle.loop=true;battle.volume=.26;}
    return battle;
  };
  const badge=()=>{button.setAttribute('aria-pressed',String(!muted));button.textContent=muted?'音 OFF':'音 ON';};
  const sync=()=>{
    badge();
    if(mood==='battle'&&!muted)bootBattle().play().catch(()=>{});
    else if(battle){battle.pause();if(mood!=='battle')battle.currentTime=0;}
    if(alarm&&muted)alarm.pause();
  };
  button.addEventListener('click',()=>{
    muted=!muted;try{localStorage.setItem(storage,muted?'yes':'no');}catch{}sync();
  });
  return {get muted(){return muted;},duck(on){if(battle)battle.volume=on?.13:.26;},apply(s,key){
    const next=s?.music||'';
    button.hidden=!next&&!(/^(?:intro-|hello$)/.test(key));
    if(key==='hello')bootBattle();
    if(!s&&alarm){alarm.pause();alarm.currentTime=0;}
    if(next!==mood){mood=next;sync();}else if(!button.hidden)badge();
    if(s?.sound==='alarm'&&!muted){
      alarm??=media('prologue-alarm',.82);alarm.currentTime=0;alarm.play().catch(()=>{});
    }
  }};
};
