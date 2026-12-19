/* Playfield taps reuse the existing advance controls. Only one action per
   gesture, and never steal input from a choice, a real control or a scroll. */
window.installStageTap90=({game,view,resolveAdvance,hasPointer})=>{
 const excluded='button,a,input,select,textarea,label,dialog,summary,[contenteditable],[role="button"],[role="link"]';
 const background=event=>{const target=event.target?.closest?event.target:event.target?.parentElement;return !!target&&view.contains(target)&&!target.closest(excluded);};
 let down=null, consumed=null;
 const advance=()=>{
  const step=resolveAdvance();
  if(!step||step.hidden||step.disabled||step.getAttribute('aria-disabled')==='true')return false;
  step.click();return true;
 };
 if(hasPointer){
  game.addEventListener('pointerdown',event=>{
   down=null;consumed=null;
   if(event.isPrimary===false||event.button!==0||event.pointerType!=='touch'||!background(event))return;
   down={id:event.pointerId,x:event.clientX,y:event.clientY,t:event.timeStamp};
  },true);
  game.addEventListener('pointercancel',()=>{down=null;},true);
  game.addEventListener('pointerup',event=>{
   const start=down;down=null;
   if(!start||start.id!==event.pointerId||!background(event)||event.timeStamp-start.t>650||
      Math.hypot(event.clientX-start.x,event.clientY-start.y)>12)return;
   if(advance()){
    consumed={x:event.clientX,y:event.clientY,t:event.timeStamp};
    if(event.cancelable)event.preventDefault();
   }
  },true);
 }
 game.addEventListener('click',event=>{
  if(consumed&&event.isTrusted&&event.timeStamp-consumed.t<750&&event.timeStamp>=consumed.t&&
      Math.hypot(event.clientX-consumed.x,event.clientY-consumed.y)<25){
   consumed=null;event.preventDefault();event.stopImmediatePropagation();return;
  }
  if(event.defaultPrevented||!background(event))return;
  advance();
 },true);
};
