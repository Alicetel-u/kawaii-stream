/* In-world cassette readout, scoped to the Chapter 3 recording.
   The confirm action lives on the cassette, never in the bottom choice dock. */
(()=>{
 'use strict';
 const phases=new Set(['viral','playback','confirm','deleted']);
 const start=218640, finish=228417, labels={
  viral:'昨夜2時17分に終了した配信アーカイブ、再生数が21万8640回から22万8417回に増える',
  playback:'昨夜の配信を再生中',confirm:'昨夜2時17分に終了した配信アーカイブ、22万8417回再生',deleted:'配信アーカイブを削除しました'
 };
 const props=new WeakMap();
 function make(scene){
  const doc=scene.ownerDocument,node=(tag,cls)=>{const e=doc.createElement(tag);e.className=cls;return e;};
  const root=node('aside','archive178-fx');root.setAttribute('role','img');root.hidden=true;
  const plate=node('div','archive178-plate');
  const casing=node('div','archive178-casing');
  const trigger=node('button','archive179-trigger');trigger.type='button';trigger.hidden=true;
  trigger.setAttribute('aria-label','アーカイブを削除');
  const mark=node('img','archive179-label');mark.alt='';mark.draggable=false;
  const actionFallback=node('span','archive179-label-fallback');actionFallback.textContent='削除する';actionFallback.hidden=true;
  mark.addEventListener('error',()=>{mark.hidden=true;actionFallback.hidden=false;});
  trigger.append(mark,actionFallback);
  const art=node('img','archive178-cassette');art.alt='';art.draggable=false;
  art.width=960;art.height=234;art.decoding='async';
  const time=node('span','archive178-time');
  const data=node('div','archive178-data');
  const num=node('strong','archive178-number'),unit=node('span','archive178-unit');unit.textContent='再生';
  const stamp=node('b','archive178-ink');stamp.textContent='削除済';
  const head=node('div','archive178-playhead');
  // The masthead contains only the label and metal/ink grain from the approved cassette.
  const brand=node('i','archive178-print');const play=node('span','archive178-playlabel');play.textContent='再生中';
  const fallback=node('span','archive178-fallback');fallback.textContent='昨夜 02:17 配信アーカイブ';
  casing.setAttribute('aria-hidden','true');head.setAttribute('aria-hidden','true');
  data.append(num,unit);casing.append(art,time,data,stamp,fallback);plate.append(casing,trigger);
  head.append(brand,play);root.append(plate,head);scene.append(root);
  art.addEventListener('error',()=>{root.dataset.art='missing';});
  art.addEventListener('load',()=>{delete root.dataset.art;});
  const o={root,art,num,unit,trigger,mark,action:null,phase:'',request:0,token:0};
  trigger.addEventListener('click',ev=>{
   ev.stopPropagation();
   if(trigger.hidden||trigger.disabled||o.phase!=='confirm'||doc.querySelector('dialog[open]'))return;
   const action=o.action;if(!action)return;
   o.action=null;trigger.disabled=true;action();
  });
  return o;
 }
 window.renderArchive178Overlay=(scene,s,action)=>{
  if(!scene||!scene.ownerDocument?.createElement||!scene.append)return;
  let o=props.get(scene);const phase=phases.has(s?.archive178Fx)?s.archive178Fx:'';
  if(!o&&!phase)return;
  if(!o){o=make(scene);props.set(scene,o);}
  o.action=phase==='confirm'&&typeof action==='function'?action:null;
  o.trigger.hidden=!o.action;o.trigger.disabled=!o.action;
  if(o.action&&!o.mark.getAttribute('src'))o.mark.src='art/archive179-delete.webp';
  if(o.phase===phase)return;
  const {root,art,num}=o;const run=++o.token;
  if(o.request){window.cancelAnimationFrame(o.request);o.request=0;}
  o.phase=phase;
  if(!phase){root.hidden=true;delete root.dataset.phase;root.removeAttribute('aria-label');return;}
  if(!art.getAttribute('src'))art.src='art/holiday175-archive.webp';
  root.hidden=false;root.dataset.phase=phase;root.setAttribute('role',phase==='confirm'?'group':'img');root.setAttribute('aria-label',labels[phase]);
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const print=v=>{num.textContent=String(v).replace(/\B(?=(\d{3})+(?!\d))/g,',');};
  if(phase==='confirm'||phase==='deleted'){print(finish);return;}
  if(phase!=='viral')return;
  if(reduced||!window.requestAnimationFrame){print(finish);return;}
  print(start);
  let elapsed=0,last=null,shown=start;
  function tick(now){
   if(o.token!==run)return;
   if(scene.hidden){print(finish);o.request=0;return;}
   if(!scene.ownerDocument.hidden&&!scene.ownerDocument.querySelector('dialog[open]')&&last!==null)
    elapsed+=Math.min(80,Math.max(0,now-last));
   last=now;
   // Three little jumps make the total feel like actual fresh batches of viewers,
   // rather than rolling all digits continuously like a slot machine.
   const chunk=elapsed<220?start:elapsed<600?221326:elapsed<1050?224782:finish;
   if(chunk!==shown){print(chunk);shown=chunk;}
   if(chunk!==finish)o.request=window.requestAnimationFrame(tick);else o.request=0;
  }
  o.request=window.requestAnimationFrame(tick);
 };
})();
