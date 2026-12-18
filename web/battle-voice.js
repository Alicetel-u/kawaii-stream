window.makeBattleVoice=({isMuted,setDucked})=>{
 const clips={'3':[0,1.01],'2':[1.078,.895],'1':[1.979,.816],zero:[2.798,1.402]};
 const AudioEngine=window.AudioContext||window.webkitAudioContext;
 let context,buffer,loading,source,playing='';
 function stop(){
   if(source){source.onended=null;try{source.stop()}catch{}source=null;}
   playing='';setDucked(false);
 }
 function ready(){
   if(!AudioEngine)return;
   context??=new AudioEngine();
   if(context.state!=='running')context.resume().catch(()=>{});
   loading??=fetch('audio/countdown-se.wav').then(res=>{
     if(!res.ok)throw Error('Missing countdown voice');
     return res.arrayBuffer();
   }).then(bytes=>context.decodeAudioData(bytes)).then(decoded=>{buffer=decoded;}).catch(()=>{});
 }
 function show(stage){
   // ZERO remains selectable for 0.5 s; its attached SE can ring out.
   if(!stage&&playing==='zero')return;
   stop();
   if(!clips[stage]||isMuted()||!buffer||context.state!=='running')return;
   const [from,duration]=clips[stage];
   const gain=context.createGain();gain.gain.value=.77;gain.connect(context.destination);
   source=context.createBufferSource();source.buffer=buffer;source.connect(gain);
   const ended=source;playing=stage;
   source.onended=()=>{if(source===ended){source=null;playing='';setDucked(false);}ended.disconnect();gain.disconnect();};
   setDucked(true);
   source.start(0,from,duration);
 }
 return {ready,show,stop,get decoded(){return !!buffer;}};
};
