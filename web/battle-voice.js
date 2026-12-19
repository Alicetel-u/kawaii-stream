window.makeBattleVoice=({isMuted})=>{
 const clips={'3':[0,1.01],'2':[1.078,.895],'1':[1.979,.816],zero:[2.798,1.402]};
 const AudioEngine=window.AudioContext||window.webkitAudioContext;
 let context,buffer,loading,source,playing='',launchBuffer,launchLoading,launchSource,picksLoading;
 const pickBuffers=[],activePicks=new Set();
 function stop(){
   if(source){const ended=source;source=null;try{ended.stop()}catch{}}
   playing='';
 }
 function ready(){
   if(!AudioEngine)return;
   context??=new AudioEngine();
   if(context.state!=='running')context.resume().catch(()=>{});
   launchLoading??=fetch('audio/ready-go.mp3').then(res=>{if(!res.ok)throw Error('Missing READY/GO audio');return res.arrayBuffer();}).then(bytes=>context.decodeAudioData(bytes)).then(decoded=>{launchBuffer=decoded;}).catch(()=>{});
   picksLoading??=Promise.all(['selected','answer-hit'].map((name,i)=>
     fetch('audio/decision48/'+name+'.mp3').then(res=>{if(!res.ok)throw Error('Decision SE missing');return res.arrayBuffer();})
       .then(bytes=>context.decodeAudioData(bytes)).then(decoded=>{pickBuffers[i]=decoded;}).catch(()=>{})
   ));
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
   source.onended=()=>{if(source===ended){source=null;playing='';}ended.disconnect();gain.disconnect();};
   source.start(0,from,duration);
 }
 function endLaunch(){
   if(launchSource){const active=launchSource;launchSource=null;try{active.stop();}catch{}}
 }
 function announce(part){
   endLaunch();
   if(!launchBuffer||isMuted()||context.state!=='running')return;
   const node=context.createBufferSource();node.buffer=launchBuffer;
   const level=context.createGain();level.gain.value=.85;node.connect(level);level.connect(context.destination);
   launchSource=node;node.onended=()=>{if(launchSource===node){launchSource=null;}node.disconnect();level.disconnect();};if(part==='ready')node.start(0,0,Math.min(1.348,launchBuffer.duration));
   else if(part==='go'){if(launchBuffer.duration>1.348)node.start(0,1.348);else endLaunch();}
   else node.start();
 }
 function pick(i){
   if(isMuted()||!pickBuffers[i]||context.state!=='running')return;
   const node=context.createBufferSource();node.buffer=pickBuffers[i];
   const level=context.createGain();level.gain.value=i===0?.78:.48;
   node.connect(level);level.connect(context.destination);activePicks.add(node);
   node.onended=()=>{activePicks.delete(node);node.disconnect();level.disconnect();};
   node.start();
 }
 function stopPicks(){
   for(const node of activePicks){try{node.stop();}catch{}}
   activePicks.clear();
 }
 return {ready,show,stop,announce,endLaunch,pick,stopPicks,get decoded(){return !!buffer;}};
};
