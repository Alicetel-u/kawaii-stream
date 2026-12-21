/* Media permission is derived anew at every native callback and lifecycle transition.
   Suspend never seeks, so the same battle track resumes at its saved playhead. */
((make)=>{
 if(typeof module!=='undefined'&&module.exports)module.exports=make;
 else window.makeMusouMusic125=make;
})((track,canPlay,setState)=>{
 let generation=0,pending=null;
 const note=(status)=>setState(status,Number.isFinite(track.currentTime)?track.currentTime:0);
 function suspend(status='paused'){
   generation++;pending=null;track.pause();note(status);
 }
 function sync(blockedLabel='paused'){
   if(!canPlay()){suspend(blockedLabel);return;}
   if(!track.paused&&!pending){note('playing');return;}
   if(pending)return;
   const ticket=++generation;pending=ticket;note('starting');
   const done=(ok)=>{
    if(generation!==ticket){if(!canPlay())track.pause();return;}
    pending=null;
    if(!canPlay()){track.pause();note(blockedLabel);return;}
    note(ok&&!track.paused?'playing':'retry');
   };
   try{Promise.resolve(track.play()).then(()=>done(true),()=>done(false));}
   catch{done(false);}
 }
 function guardPlaying(){
   if(!canPlay()){track.pause();return;}
   note('playing');
 }
 track.addEventListener('playing',guardPlaying);
 return {sync,suspend};
});
