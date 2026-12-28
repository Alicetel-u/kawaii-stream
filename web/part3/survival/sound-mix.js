/* All bank clips are fixed-level edits of this game's already-adopted recordings. */
(() => {
 const files=['heart','skill','hit','charged','phase','guard','slash',...(window.STORY_VOICE||[]).map(x=>x.file)];
 const asset=name=>(window.STORY_VOICE||[]).find(row=>row.file===name)?.audioSrc||'./sound/'+name+'.mp3';
 function make(allowed){
  const C=window.AudioContext||window.webkitAudioContext;
  let ctx,safety,loaded=false,voice=null,priority=0,played=0;
  const buffers=new Map(),media=new Map(),mediaOwner=new Map(),busy=new Set(),last=new Map();
  function ready(){
   if(!allowed())return;
   if(C){
    if(!ctx){
     try{
      ctx=new C();safety=ctx.createDynamicsCompressor();
      safety.threshold.value=-10;safety.ratio.value=9;safety.attack.value=.004;safety.release.value=.16;
      safety.connect(ctx.destination);
     }catch{}
    }
    if(ctx?.state!=='running')ctx?.resume().catch(()=>{});
    if(ctx&&!loaded){
     loaded=true;
     files.forEach(async name=>{
      try{const r=await fetch(asset(name));
        if(r.ok)buffers.set(name,await ctx.decodeAudioData(await r.arrayBuffer()));
      }catch{}
     });
    }
   }
  }
  function releaseVoice(token){
   if(voice===token){voice=null;priority=0;}
  }
  function play(name,{voiceLevel=0,gap=.12,offset=0,onStart,onEnd}={}){
   if(!allowed()||!files.includes(name))return false;
   const now=performance.now()/1000;
   if(now-(last.get(name)??-10)<gap)return false;
   if(voiceLevel&&voice&&priority>=voiceLevel)return false;
   if(voiceLevel&&voice){voice.stop();voice=null;}
   if(!voiceLevel&&busy.size>=5)return false;
   last.set(name,now);
   const record={};
   if(ctx?.state==='running'&&buffers.has(name)){
    const node=ctx.createBufferSource();
    node.buffer=buffers.get(name);if(offset>=node.buffer.duration)return false;node.connect(safety);
    record.stop=()=>{try{node.stop()}catch{}};
    node.onended=()=>{busy.delete(record);releaseVoice(record);node.disconnect();onEnd?.();};
    try{node.start(0,offset);}catch{node.disconnect();return false;}played++;onStart?.();
   }else{
    const a=media.get(name)||new Audio(asset(name));media.set(name,a);
    const old=mediaOwner.get(name);
    if(old){old.stop();busy.delete(old);releaseVoice(old);}
    mediaOwner.set(name,record);
    a.preload='auto';a.currentTime=offset;record.stop=()=>a.pause();
    a.onended=()=>{busy.delete(record);releaseVoice(record);if(mediaOwner.get(name)===record)mediaOwner.delete(name);onEnd?.();};
    a.play().then(()=>{if(!a.paused){played++;onStart?.();}}).catch(()=>{busy.delete(record);releaseVoice(record)});
   }
   if(voiceLevel){voice=record;priority=voiceLevel;}else busy.add(record);
   return true;
  }
  function stop(){if(voice){voice.stop();voice=null;}priority=0;for(const s of busy)s.stop();busy.clear();mediaOwner.clear();last.clear();}
  return {ready,play,stop,count:()=>played};
 }
 window.BattleMixer={make};
})();
