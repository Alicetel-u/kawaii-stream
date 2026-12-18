window.makeBattleVoice=({isMuted,setDucked})=>{
 const clips={'3':[0,.48],'2':[1.073,.35],'1':[1.974,.23],zero:[2.792,.37]};
 const AudioEngine=window.AudioContext||window.webkitAudioContext;
 let context,buffer,loading,source;
 function stop(){
   if(source){source.onended=null;try{source.stop()}catch{}source=null;}
   setDucked(false);
 }
 function ready(){
   if(!AudioEngine)return;
   context??=new AudioEngine();
   if(context.state!=='running')context.resume().catch(()=>{});
   loading??=fetch('audio/countdown-irodori.wav').then(res=>{
     if(!res.ok)throw Error('Missing countdown voice');
     return res.arrayBuffer();
   }).then(bytes=>context.decodeAudioData(bytes)).then(decoded=>{buffer=decoded;}).catch(()=>{});
 }
 function show(stage){
   stop();
   if(!clips[stage]||isMuted()||!buffer||context.state!=='running')return;
   const [from,duration]=clips[stage];
   const gain=context.createGain();gain.gain.value=.77;gain.connect(context.destination);
   source=context.createBufferSource();source.buffer=buffer;source.connect(gain);
   const ended=source;
   source.onended=()=>{if(source===ended){source=null;setDucked(false);}ended.disconnect();gain.disconnect();};
   setDucked(true);
   source.start(0,from,duration);
 }
 return {ready,show,stop,get decoded(){return !!buffer;}};
};
