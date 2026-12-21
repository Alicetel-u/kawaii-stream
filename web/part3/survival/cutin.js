/* Progression never waits on art, the animation, or user input. */
(function(factory){
 const api=factory();
 if(typeof module==='object')module.exports=api;else window.SkillCutin=api;
})(function(){
 const skills=[
  {file:'./skill-double.webp',duration:1.18},
  {file:'./skill-orbit.webp',duration:1.23},
  {file:'./skill-chain.webp',duration:1.24},
  {file:'./skill-magnet.webp',duration:1.31},
  {file:'./skill-full.webp',duration:1.33},
  {file:'./skill-shield.webp',duration:1.42},
  {file:'./skill-phantom.webp',duration:1.25},
  {file:'./skill-twinnova.webp',duration:1.33},
  {file:'./skill-fever.webp',duration:1.31}
 ];
 function make(root,announce){
  const plates=[...root.children],queue=[];
  let active=null,seen=new Set();
  function begin(){
   active=queue.shift()||null;
   for(const p of plates)p.hidden=true;
   if(!active){root.hidden=true;delete root.dataset.skill;return;}
   const card=plates[active.slot];
   root.dataset.skill=String(active.slot+1);
   card.querySelector('strong').textContent=active.text;
   const effect=card.querySelector('em');if(effect)effect.textContent=active.desc||'';
   root.hidden=false;card.hidden=false;
   announce.textContent=active.text+(active.desc?' '+active.desc:'');
  }
  function enqueue(event){
   const slot=event.level-1;
   if(!skills[slot]||seen.has(slot))return;
   seen.add(slot);
   queue.push({slot,left:skills[slot].duration,text:event.text,desc:event.desc});
   if(!active)begin();
  }
  function tick(dt){
   if(!active)return;
   active.left-=dt;
   if(active.left<=0)begin();
  }
  function reset(){queue.length=0;seen.clear();begin();announce.textContent='';}
  return {enqueue,tick,reset};
 }
 return {skills,make};
});
