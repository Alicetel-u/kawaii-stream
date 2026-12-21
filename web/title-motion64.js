(() => {
 const layers=document.getElementById('title-motion64');
 if(!layers?.querySelectorAll||typeof Image!=='function')return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const landscape=matchMedia('(orientation:landscape) and (max-height:520px)');
 const images=[...layers.querySelectorAll('img')], game=document.getElementById('game');
 function sync(){
  if(game?.dataset?.boot!=='ready'||reduced.matches||landscape.matches){layers.hidden=true;return;}
  Promise.all(images.map(img=>{
   if(!img.hasAttribute('src'))img.src=img.dataset.src;
   return img.decode?.()||Promise.resolve();
  })).then(()=>{
   if(!reduced.matches&&!landscape.matches&&images.every(i=>i.complete&&i.naturalWidth)) layers.hidden=false;
  }).catch(()=>{layers.hidden=true;});
 }
 reduced.addEventListener?.('change',sync);landscape.addEventListener?.('change',sync);
 if(game&&typeof MutationObserver==='function')new MutationObserver(sync).observe(game,{attributes:true,attributeFilter:['data-boot']});
 sync();
})();
