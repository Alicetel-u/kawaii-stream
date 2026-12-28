/* Shared foreground-only battle introduction. The actual game engine is not
   even mounted until GO has finished, so no timer, ammo, cash, or input can
   be consumed behind a title/tutorial/card. */
(()=>{'use strict';
 const beats=[['READY',1348,'ready'],['3',1020,'count-3'],['2',905,'count-2'],['1',835,'count-1'],['GO!',610,'go']];
 const data={slot:{label:'MILK PANIC! スロットバトル！',art:'slot-title'},tower:{label:'タワーブレイク！',art:'tower-title',guide:true}};
 const paths={art:n=>'art/rev338/'+n+'.webp?v=338',count:n=>'battle-assets/'+n+'.webp'};
 function mount({game,kind,blocked=()=>false,muted=()=>false,voice,makeReady,soundStage,stopSound,stopVoice,done}){
  const desc=data[kind];if(!desc)throw new Error('Unknown battle intro');
  const doc=game.ownerDocument,w=doc.defaultView,scene=game.querySelector('#scene');
  const oldInert=scene?.inert; if(scene)scene.inert=true;
  const root=doc.createElement('section');root.id='minibattle338';root.dataset.kind=kind;root.setAttribute('role','region');root.setAttribute('aria-label',desc.label+' 導入');
  root.innerHTML='<img class="mini338-art" alt="" draggable="false"><div class="mini338-fallback" hidden></div><div class="mini338-guide" hidden><div class="mini338-guide-name">みるく</div><p>長押しで破壊してね！</p><small>指を離すと攻撃！</small></div><div class="mini338-count" hidden><img alt="" draggable="false"><strong></strong></div><button type="button" class="mini338-tap" aria-label="タップしてバトルの準備" disabled><span>TAP TO START</span></button>';
  const q=s=>root.querySelector(s),art=q('.mini338-art'),fallback=q('.mini338-fallback'),guide=q('.mini338-guide'),card=q('.mini338-count'),countArt=card.querySelector('img'),countWord=card.querySelector('strong'),tap=q('.mini338-tap'),tapText=tap.querySelector('span');
  game.dataset.miniIntro338=kind;game.append(root);
  let alive=true,phase='title',elapsed=0,last=0,raf=0,paused=false,wasBlocked=false,artReady=false,artToken=0,stage=0,guideStarted=false,guideDone=false,guideToken=0,guideAt=0;
  function showArt(name,label){const token=++artToken;artReady=false;fallback.hidden=true;art.hidden=false;art.alt=label;fallback.textContent=label;
   const ready=()=>{if(!alive||token!==artToken)return;artReady=true};const broken=()=>{if(!alive||token!==artToken)return;art.hidden=true;fallback.hidden=false;artReady=true};
   art.onload=ready;art.onerror=broken;art.src=paths.art(name);if(art.complete&&art.naturalWidth)ready();
  }
  function stopAll(){stopSound?.();stopVoice?.();}
  function title(){root.dataset.phase=phase='title';showArt(desc.art,desc.label);tap.disabled=true;tap.hidden=false;tapText.textContent='TAP TO START';}
  function instruction(){phase='guide';root.dataset.phase=phase;elapsed=0;guideAt=0;guideStarted=guideDone=false;guide.hidden=false;showArt('tower-guide','みるくの操作説明');tapText.textContent='TAP TO CONTINUE';tap.setAttribute('aria-label','説明を確認して進む');tap.disabled=true;}
  function countStage(n){stage=n;elapsed=0;const [label,,file]=beats[n];root.dataset.beat=label;countWord.textContent=label;countWord.hidden=false;countArt.hidden=true;
   const token=n;countArt.onload=()=>{if(alive&&phase==='count'&&stage===token){countWord.hidden=true;countArt.hidden=false;}};countArt.onerror=()=>{};countArt.src=paths.count(file);countArt.alt=label;if(countArt.complete&&countArt.naturalWidth){countArt.hidden=false;countWord.hidden=true;}
   if(!muted())soundStage?.(label);}
  function beginCount(){stopVoice?.();phase='count';root.dataset.phase=phase;guide.hidden=true;tap.hidden=true;tap.disabled=true;card.hidden=false;countStage(0);}
  function destroy(){if(!alive)return;alive=false;guideToken++;w.cancelAnimationFrame(raf);stopAll();if(scene)scene.inert=oldInert;delete game.dataset.miniIntro338;root.remove();}
  function end(){if(!alive)return;destroy();done?.();}
  const unavailable=()=>paused||blocked()||doc.hidden;
  function click(e){e.stopPropagation();if(!alive||unavailable()||tap.disabled)return;makeReady?.();if(phase==='title'){if(desc.guide)instruction();else beginCount()}else if(phase==='guide')beginCount();}
  tap.addEventListener('click',click);for(const type of ['pointerdown','pointerup','touchstart'])root.addEventListener(type,e=>e.stopPropagation(),{passive:true});
  function frame(now){if(!alive)return;const dt=last?Math.min(80,Math.max(0,now-last)):0;last=now;const halt=unavailable();
   if(halt){tap.disabled=true;if(!wasBlocked){stopAll();guideToken++;if(phase==='guide'&&!guideDone){guideStarted=false;guideAt=0;}if(phase==='count')elapsed=0;wasBlocked=true;}raf=w.requestAnimationFrame(frame);return;}
   if(wasBlocked){wasBlocked=false;makeReady?.();if(phase==='count')countStage(stage);}
   elapsed+=dt;
   if(phase==='title'){tap.disabled=!(artReady||elapsed>1500)||elapsed<400;}
   else if(phase==='guide'){
    if((artReady||elapsed>1500)&&!guideStarted&&elapsed>=200){guideStarted=true;guideAt=elapsed;const id=++guideToken;if(muted()||!voice)guideDone=true;else voice('voice338-tower-instruct',()=>{if(alive&&phase==='guide'&&id===guideToken)guideDone=true;});}
    tap.disabled=!guideStarted||elapsed-guideAt<1700||(!guideDone&&elapsed-guideAt<3300);
   }else if(phase==='count'&&elapsed>=beats[stage][1]){if(stage===beats.length-1){end();return;}countStage(stage+1);}
   raf=w.requestAnimationFrame(frame);
  }
  // No preloading is allowed to block the entry indefinitely. Count art is
  // primed now; text is an accessible bounded fallback on a cold device.
  for(const [, ,name] of beats){const i=new w.Image();i.src=paths.count(name);}if(desc.guide){const i=new w.Image();i.src=paths.art('tower-guide');}
  makeReady?.();title();raf=w.requestAnimationFrame(frame);
  return {destroy,setPaused(v){paused=!!v;last=0;},get phase(){return phase;}};
 }
 if(typeof window!=='undefined')window.Minibattle338={mount,beats};
 if(typeof module!=='undefined'&&module.exports)module.exports={beats};
})();
