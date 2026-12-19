window.makeBattleClock=({show,expire,now=()=>performance.now(),schedule=setTimeout,cancel=clearTimeout})=>{
 const stages=['3','2','1','zero'];
 let lengths=[1000,1000,1000,500];
 let timer,stage,deadline,active=false;
 function stop(){
   active=false;cancel(timer);show('');
 }
 function tick(){
   if(!active)return;
   const remaining=deadline-now();
   if(remaining>0){timer=schedule(tick,remaining);return;}
   if(++stage===stages.length){stop();expire();return;}
   show(stages[stage]);
   deadline=now()+lengths[stage];timer=schedule(tick,lengths[stage]);
 }
 return {start({stepMs=1000,zeroMs=500}={}){stop();lengths=[stepMs,stepMs,stepMs,zeroMs];active=true;stage=-1;deadline=now();tick();},stop,accept(){
   if(!active)return false;
   if(stage===3&&now()>=deadline){tick();return false;}
   stop();return true;
 }};
};
