/* Paint and advance a single offline cut on the foreground clock.
 * Content, media and story decisions belong to the host. */
(()=>{'use strict';
 window.OfflineCinematic={mount({scene,state:s,done}){
  const doc=scene.ownerDocument,w=doc?.defaultView,art=scene.querySelector('#scene-art');if(!w?.requestAnimationFrame||!art)return null;
  const motion=s.motion||{from:1,to:1,settle:1400};
  const reduced=w.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;let frame,t=0,last=null,dead=false;
  const clock=now=>{if(dead)return;
   if(doc.hidden||doc.querySelector('dialog[open]')||art.hasAttribute('data-loading')||!art.complete||!art.naturalWidth){last=null;frame=w.requestAnimationFrame(clock);return}
   if(last!==null)t+=Math.max(0,Math.min(140,now-last));last=now;
   const q=Math.min(1,t/(s.duration||motion.settle||1400)),e=q*q*(3-2*q);
   if(!reduced){const z=motion.from+(motion.to-motion.from)*e;art.style.transform='scale('+z.toFixed(4)+')';}
   if(s.duration&&t>=s.duration){done?.();return}
   if(!s.duration&&q===1)return;frame=w.requestAnimationFrame(clock)
  };
  frame=w.requestAnimationFrame(clock);return{destroy(){dead=true;w.cancelAnimationFrame(frame);art.style.removeProperty('transform')}};
 }};
})();
