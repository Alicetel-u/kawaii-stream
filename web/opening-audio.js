window.makeOpeningAudio=({isMuted,duck})=>{
  const speech=document.getElementById('prologue-speech');
  if(typeof Audio!=='function')return null;
  const cues=new Set(['hello','intro-clip','intro-context','intro-battle','intro-reply-a','intro-reply-b','intro-reply-c','intro-fix','intro-reclip','intro-cancel','intro-erased','intro-unsub','intro-bad','intro-wake','intro-phone','intro-coffee','intro-name','intro-offline','intro-alarm']);
  let finishSpeech=()=>{}, done=Promise.resolve(), pending=false;
  const voiceGain=()=>duck('speech',pending);
  function stop(){
    speech.pause();finishSpeech();
  }
  return {
    play(key){
      stop();
      if(!cues.has(key)||isMuted())return;
      speech.src='audio/voice/'+key+'.mp3';speech.volume=.95;pending=true;voiceGain();
      done=new Promise(resolve=>{
        const timer=setTimeout(()=>finish(),15000);
        const finish=()=>{clearTimeout(timer);speech.removeEventListener('ended',finish);speech.removeEventListener('error',finish);pending=false;voiceGain();resolve();};
        finishSpeech=finish;
        speech.addEventListener('ended',finish,{once:true});speech.addEventListener('error',finish,{once:true});
        speech.play().catch(finish);
      });
    },
    stop, done:()=>done,
    preload(key){
      if(!cues.has(key))return;
      const img=new Audio();img.preload='auto';img.src='audio/voice/'+key+'.mp3';
    }
  };
};
