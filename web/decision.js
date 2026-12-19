window.makeDecisionCue=({onShow,onVoice,onHit,onFinish,onClear,schedule=setTimeout,cancel=clearTimeout})=>{
  let serial=0,tasks=[];
  function clear(){
    serial++;tasks.forEach(cancel);tasks=[];onClear();
  }
  function show(pick){
    clear();
    const id=serial;
    const later=(at,run)=>tasks.push(schedule(()=>{if(id===serial)run(pick);},at));
    onShow(pick);
    later(pick.reduce?0:95,onVoice);
    later(pick.reduce?140:460,onHit);
    later(pick.reduce?1250:1540,onFinish);
  }
  return {show,clear};
};
