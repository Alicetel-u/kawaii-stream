// The clock is only a presentation cue. Once choices are visible, nothing
// here can advance the story, decide the outcome, or lock a valid answer.
window.makeBattleLaunch=({show,enable,format="full",schedule=setTimeout,cancel=clearTimeout})=>{
 const ready=[['ready',1348]], count=[['3',1020],['2',905],['1',835]], go=[['go',610]];
 const beats=format==='ready-go'?[...ready,...go]:format==='count-go'?[...count,...go]:[...ready,...count,...go];
 let ticket=0,timer=null;
 function stop(){
   ticket++;cancel(timer);timer=null;
 }
 function start(){
   stop();const id=ticket;
   function play(index){
     if(id!==ticket)return;
     if(index===beats.length){timer=null;show('');enable();return;}
     const [stage,duration]=beats[index];show(stage);
     timer=schedule(()=>play(index+1),duration);
   }
   play(0);
 }
 return {start,stop};
};
