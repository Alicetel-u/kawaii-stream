/* Preload only on the cleared title; never expose partial or failed layers. */
(()=>{
 'use strict';
 const layer=document.getElementById('ending341-motion'),title=document.getElementById('title'),game=document.getElementById('game');
 if(!layer||typeof layer.querySelectorAll!=='function'||!title||!game||typeof matchMedia!=='function')return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),landscape=matchMedia('(orientation:landscape) and (max-height:520px)');
 const imgs=[...layer.querySelectorAll('img')];
 let attempt=0,loading=null,ready=false;
 const wanted=()=>game.dataset.boot==='ready'&&title.dataset.endingCleared==='yes'&&!title.hidden&&!reduced.matches&&!landscape.matches&&!document.hidden;
 function sync(){
  if(!wanted()){layer.hidden=true;return;}
  if(ready){layer.hidden=false;return;}
  if(loading)return;
  const id=++attempt;
  loading=Promise.all(imgs.map(img=>{
   if(!img.hasAttribute('src'))img.src=img.dataset.src;
   return img.decode?img.decode():Promise.resolve();
  })).then(()=>{
   if(id!==attempt)return;
   ready=imgs.every(img=>img.complete&&img.naturalWidth>0);
   layer.dataset.ready=ready?'yes':'no';layer.hidden=!ready||!wanted();
  }).catch(()=>{if(id===attempt){layer.hidden=true;layer.dataset.ready='no';}}).finally(()=>{if(id===attempt)loading=null;});
 }
 reduced.addEventListener?.('change',sync);landscape.addEventListener?.('change',sync);
 document.addEventListener('visibilitychange',sync);
 if(typeof MutationObserver==='function'){
  new MutationObserver(sync).observe(game,{attributes:true,attributeFilter:['data-boot']});
  new MutationObserver(sync).observe(title,{attributes:true,attributeFilter:['data-ending-cleared','hidden']});
 }
 sync();
})();
