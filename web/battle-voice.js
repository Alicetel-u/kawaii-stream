window.makeBattleVoice=({isMuted})=>{
 const clips={'3':[0,1.01],'2':[1.078,.895],'1':[1.979,.816],zero:[2.798,1.402]};
 const AudioEngine=window.AudioContext||window.webkitAudioContext;
 let context,buffer,loading,source,playing='',launchBuffer,launchLoading,launchSource,picksLoading;
 const pickBuffers=[],activePicks=new Set();
 const shatterFile='audio/heart97/monument-shatter97.mp3';
 let shatterBuffer,shatterLoading,shatterMedia;
 const heartImpactFile='audio/heart335/collision.mp3';let heartImpactBuffer,heartImpactLoading,heartImpactMedia;
 const roundSounds={1:'first',2:'second',3:'fate'};
 const roundBuffers={},roundMedia={};
 let roundLoading,roundSource,roundFallback;
 function stopBrief(){
   if(roundSource){const old=roundSource;roundSource=null;try{old.stop();}catch{}}
   if(roundFallback){roundFallback.pause();roundFallback=null;}
 }
 function playBrief(phase,onStart){
   stopBrief();
   const name=roundSounds[phase];
   if(!name||isMuted())return false;
   const audio=roundBuffers[name];
   if(audio&&context?.state==='running'){
     const node=context.createBufferSource(),gain=context.createGain();
     node.buffer=audio;gain.gain.value=phase===3?.76:.87;
     node.connect(gain);gain.connect(context.destination);roundSource=node;
     node.onended=()=>{if(roundSource===node)roundSource=null;node.disconnect();gain.disconnect();};
     node.start();onStart?.('buffer');return true;
   }
   if(typeof Audio!=='function')return false;
   const media=roundMedia[name]??=new Audio('audio/round335/'+name+'.mp3');
   roundFallback=media;media.volume=phase===3?.76:.87;
   if(media.readyState)media.currentTime=0;
   media.play().then(()=>{if(roundFallback===media&&!isMuted())onStart?.('media');}).catch(()=>{});
   return true;
 }
 function stop(){
   if(source){const ended=source;source=null;try{ended.stop()}catch{}}
   playing='';
 }
 function ready(warm=true){
   if(AudioEngine){
     context??=new AudioEngine();
     if(context.state!=='running')context.resume().catch(()=>{});
   }
   if(!warm||isMuted())return;
   if(!shatterMedia&&typeof Audio==='function'){
     shatterMedia=new Audio();shatterMedia.preload='none';shatterMedia.src=shatterFile;
   }
   if(!context)return;
   roundLoading??=Promise.all(Object.values(roundSounds).map(name=>
     fetch('audio/round335/'+name+'.mp3').then(res=>{if(!res.ok)throw Error('Missing round SE');return res.arrayBuffer();})
       .then(bytes=>context.decodeAudioData(bytes)).then(decoded=>{roundBuffers[name]=decoded;}).catch(()=>{})
   ));
   launchLoading??=fetch('audio/ready-go.mp3').then(res=>{if(!res.ok)throw Error('Missing READY/GO audio');return res.arrayBuffer();}).then(bytes=>context.decodeAudioData(bytes)).then(decoded=>{launchBuffer=decoded;}).catch(()=>{});
   picksLoading??=Promise.all(['selected','answer-hit'].map((name,i)=>
     fetch('audio/decision48/'+name+'.mp3').then(res=>{if(!res.ok)throw Error('Decision SE missing');return res.arrayBuffer();})
       .then(bytes=>context.decodeAudioData(bytes)).then(decoded=>{pickBuffers[i]=decoded;}).catch(()=>{})
   ));
   heartImpactLoading??=fetch(heartImpactFile).then(res=>{if(!res.ok)throw Error('Missing heart collision SE');return res.arrayBuffer();}).then(bytes=>context.decodeAudioData(bytes)).then(decoded=>{heartImpactBuffer=decoded;}).catch(()=>{heartImpactLoading=null;});
   shatterLoading??=fetch(shatterFile).then(res=>{
     if(!res.ok)throw Error('Missing monument shatter SE');
     return res.arrayBuffer();
   }).then(bytes=>context.decodeAudioData(bytes)).then(decoded=>{shatterBuffer=decoded;}).catch(()=>{shatterLoading=null;});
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
 function playImpact(pcm,volume){
   const node=context.createBufferSource();node.buffer=pcm;
   const level=context.createGain();level.gain.value=volume;
   node.connect(level);level.connect(context.destination);activePicks.add(node);
   node.onended=()=>{activePicks.delete(node);node.disconnect();level.disconnect();};
   node.start();
 }
 function pick(i){
   if(isMuted()||!pickBuffers[i]||context?.state!=='running')return;
   playImpact(pickBuffers[i],i===0?.78:.48);
 }
 function playHeartImpact(){
   if(isMuted()||document.visibilityState==='hidden')return false;
   if(heartImpactBuffer&&context?.state==='running'){playImpact(heartImpactBuffer,.85);return true;}
   if(typeof Audio!=='function')return false;
   heartImpactMedia??=new Audio(heartImpactFile);heartImpactMedia.volume=.85;
   if(heartImpactMedia.readyState)heartImpactMedia.currentTime=0;
   heartImpactMedia.play()?.catch(()=>{});return true;
 }
 function playShatter(){
   if(isMuted()||document.visibilityState==='hidden')return false;
   if(shatterBuffer&&context?.state==='running'){
     playImpact(shatterBuffer,.89);return true;
   }
   if(!shatterMedia&&typeof Audio==='function'){shatterMedia=new Audio(shatterFile);}
   if(!shatterMedia)return false;
   shatterMedia.volume=.89;
   if(shatterMedia.readyState)shatterMedia.currentTime=0;
   shatterMedia.play()?.catch(()=>{});
   return true;
 }
 function stopPicks(){
   shatterMedia?.pause();heartImpactMedia?.pause();
   for(const node of activePicks){try{node.stop();}catch{}}
   activePicks.clear();
 }
 return {ready,show,stop,announce,endLaunch,pick,playHeartImpact,playShatter,stopPicks,playBrief,stopBrief,get decoded(){return !!buffer;}};
};
