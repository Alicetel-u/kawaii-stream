/* Chapter 4: a silent two-shift montage, using the four supplied original illustrations. */
(()=>{
 'use strict';
 const key=n=>'work217-'+n,shots=[
  ['ごみ袋を両手に持ち、回収車へ歩くゆい',4850,'collect'],
  ['次の回収へ向かい手を挙げるゆい',3200,'move'],
  ['ヘルメット姿のゆいがコンクリートをはつる',5360,'break'],
  ['ゆいがコンクリート片をがら袋に詰める',4400,'bag']
 ];
 window.isWork217=k=>/^work217-[1-4]$/.test(k);
 window.applyWork217=packs=>{
  const y=packs[3]?.states?.['holiday182-yui-5'],p=packs[4];if(!y||!p?.states)return;
  y.next='advance';p.entry=key(1);
  shots.forEach(([artAlt,duration,action],i)=>{const n=i+1;p.states[key(n)]={section:'silent-double-shift',mode:'work',music:'work',speaker:'',line:'',work217:n,art:key(n),artAlt,duration,action,cut:n===1||n===3?'work':false,...(n<4?{next:key(n+1)}:{})}});
 };
 const pulses=[[[773,'sole'],[1223,'sole'],[3633,'bag']],[[448,'sole'],[1198,'sole'],[2047,'sole']],[[998,'crack'],[1748,'crack'],[2122,'crack'],[2698,'crack'],[3288,'rock'],[3392,'crack'],[3867,'crack'],[4242,'crack'],[4542,'crack'],[4868,'rock']],[[1168,'rock'],[1782,'rock'],[3012,'rock']]];
 const decoded218=new Map(),url218=n=>'audio/work218/shift-'+n+'.mp3';
 const cap=(v,l=0,h=1)=>Math.min(h,Math.max(l,v)),ease=q=>(q=cap(q),q*q*(3-2*q));
 function mount({scene,state:s,muted,audioContext,done}){
  const doc=scene.ownerDocument,w=doc?.defaultView;if(!w?.requestAnimationFrame)return null;
  const n=s.work217,layer=doc.createElement('canvas');layer.id='work217-layer';layer.setAttribute('aria-hidden','true');scene.append(layer);
  const art=scene.querySelector('#scene-art'),g=layer.getContext('2d');
  const reduced=w.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches,steps=pulses[n-1],dust=[];
  let last=null,t=0,next=0,frame,dead=false,finished=false,shown=false,autoPaused=false,walk=0,hit=.01,node=null,media=null,started=false,nextTry=0,mediaPending=false,mutedLast=false,epoch=0;
  const asleep=()=>!!(doc.hidden||doc.querySelector('dialog[open]'));
  function stop(){epoch++;started=false;mediaPending=false;if(node){const old=node;node=null;try{old.stop()}catch{}old.disconnect()}media?.pause();nextTry=0}
  // Each shot has an individually cut, non-looping field-recording mix. Native-speed
  // bag/boot/engine/tool/stone transients remain intact; BGM graph is independent.
  const path=url218(n);
  function prime(){
   const ctx=audioContext?.();if(!ctx||typeof fetch!=='function'||decoded218.has(path))return;
   decoded218.set(path,{state:'loading'});fetch(path).then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).then(a=>ctx.decodeAudioData(a)).then(buffer=>decoded218.set(path,{state:'ready',buffer})).catch(()=>decoded218.set(path,{state:'fallback'}));
  }
  function sync(){
   if(muted?.()){if(!mutedLast){stop();mutedLast=true}return}mutedLast=false;
   if(started||mediaPending||finished||dead||t<nextTry)return;prime();const ctx=audioContext?.(),entry=decoded218.get(path),off=t/1000;
   if(ctx&&entry?.state==='loading')return;
   if(ctx?.state==='running'&&entry?.buffer){if(off>=entry.buffer.duration-.02)return;
    try{node=ctx.createBufferSource();node.buffer=entry.buffer;node.connect(ctx.destination);node.start(0,off,Math.min(entry.buffer.duration-off,(s.duration-t)/1000));started=true;return}catch{node?.disconnect();node=null}
   }
   if(typeof Audio!=='function')return;
   if(!media){media=new Audio(path);media.preload='auto';media.volume=1;media.load()}
   if(media.readyState<2)return;
   if(isFinite(media.duration)&&off>=media.duration-.02)return;
   const gen=epoch;mediaPending=true;
   try{media.currentTime=off;media.play().then(()=>{if(gen===epoch){mediaPending=false;started=true}}).catch(()=>{if(gen===epoch){mediaPending=false;nextTry=t+550}})}catch{mediaPending=false;nextTry=t+550}
  }
  prime();
  // The action coordinates below are on the 941x1672 source: map through the
  // actual cropped image (and small pan), so feet, tool tip and bag stay locked.
  let W=0,H=0,dpr=1,sw=0,sh=0,cx=0,cy=0,z=1,px=0,py=0,seed=811+n;
  const random=()=>(seed=(seed*1664525+1013904223)>>>0)/4294967296;
  function at(x,y){return [(x*sw+cx-W*.5)*z+W*.5+px,(y*sh+cy-H*.5)*z+H*.5+py]}
  function view(){
   const W0=scene.clientWidth,H0=scene.clientHeight;
   if(W0!==W||H0!==H){W=W0;H=H0;dpr=Math.min(1.5,w.devicePixelRatio||1);layer.width=W*dpr;layer.height=H*dpr;g?.setTransform(dpr,0,0,dpr,0,0)}
   const scale=Math.max(W/941,H/1672);sw=941*scale;sh=1672*scale;cx=(W-sw)*.5;cy=(H-sh)*.5;
   const q=ease(t/s.duration);z=reduced?1:1.018+.016*(n===3?q:1-q);
   px=reduced?0:W*.007*(n%2?1:-1)*(2*q-1);py=reduced?0:H*.004*(n===4?1:-1)*(2*q-1);
   art.style.transform='translate('+px.toFixed(2)+'px,'+py.toFixed(2)+'px) scale('+z.toFixed(4)+')';
  }
  function kick(k){
   let x,y,kind;if(n===1&&k==='sole'){[x,y]=walk++%2?[.72,.885]:[.20,.924];kind='pavement'}
   else if(n===2&&k==='sole'){[x,y]=[.47,.926];kind='pavement'}
   else if(n===3&&['crack','rock'].includes(k)){[x,y]=[.53,.855];kind='chips'}
   else if(n===4&&['rock','crack'].includes(k)){[x,y]=[.436,.834];kind='jute'}
   else if(n===1&&k==='bag'){[x,y]=[.21,.71];kind='fold'}
   else return;
   hit=t;const count=reduced?0:kind==='chips'?18:kind==='jute'?12:kind==='pavement'?6:3;
   for(let j=0;j<count;j++){const a=random()*Math.PI,sp=.022+random()*(kind==='chips'?.14:.075);dust.push({kind,x:x+(random()-.5)*.025,y:y+(random()-.5)*.014,at:t,vx:Math.cos(a)*sp,vy:-Math.sin(a)*sp*(kind==='chips'?1.18:.66),r:1.0+random()*(kind==='chips'?4:2.6),rot:random()*4,duration:410+random()*370,col:kind==='chips'?['#dad1bd','#6a6263','#a8a09a'][j%3]:kind==='jute'?['#d9bd89','#e0d8bc','#706656'][j%3]:'#eee4cb'})}
  }
  function draw(){if(!g||!W||!H)return;g.clearRect(0,0,W,H);
   for(let i=dust.length-1;i>=0;i--){const a=dust[i],age=t-a.at,q=age/a.duration;if(q>=1){dust.splice(i,1);continue}const sec=age*.001,xy=at(a.x+a.vx*sec,a.y+a.vy*sec+sec*sec*(a.kind==='chips'?.19:.10));g.save();g.translate(...xy);g.rotate(a.rot+q*2);g.fillStyle=a.col;g.globalAlpha=(1-q)*.77;
    if(a.kind==='chips'){const r=a.r;g.beginPath();g.moveTo(-r,-r*.2);g.lineTo(-r*.3,-r*.65);g.lineTo(r,r*.05);g.lineTo(r*.2,r*.67);g.closePath();g.fill()}
    else {g.beginPath();g.ellipse(0,0,a.r*(1+q),a.r*.55,0,0,Math.PI*2);g.fill()}g.restore()}
   if(n===3&&t>780&&t<2100){const stamp=doc.getElementById('cut-work217-double');if(stamp?.complete&&stamp.naturalWidth){const a=cap((t-780)/160)*cap((2100-t)/300),bw=Math.min(152,W*.32);g.save();g.globalAlpha=a*.93;g.translate(W*.12,H*.13);g.rotate(-.075);g.drawImage(stamp,-bw*.18,0,bw,bw*stamp.naturalHeight/stamp.naturalWidth);g.restore()}}
   if(n===3&&!reduced&&t-hit>=0&&t-hit<120&&t>1000){const [x,y]=at(.53,.855);g.save();g.strokeStyle='#f4d795';g.globalAlpha=.28*(1-(t-hit)/120);g.lineWidth=1.2;g.beginPath();g.moveTo(x-10,y-8);g.lineTo(x-3,y-2);g.moveTo(x+6,y-6);g.lineTo(x+14,y-13);g.stroke();g.restore()}
  }
  function run(now){if(dead)return;const paused=asleep()||art.hasAttribute('data-loading')||!art.complete||!art.naturalWidth;
   if(paused){if(!autoPaused){stop();autoPaused=true}last=null;frame=w.requestAnimationFrame(run);return}
   autoPaused=false;if(!shown){scene.dataset.work217Ready='yes';shown=true}if(last!==null)t+=Math.min(160,Math.max(0,now-last));last=now;view();
   sync();while(next<steps.length&&t>=steps[next][0])kick(steps[next++][1]);
   draw();if(t>=s.duration){finished=true;stop();g?.clearRect(0,0,W,H);if(s.next)done?.();else scene.dataset.work217Ready='settled';return}frame=w.requestAnimationFrame(run)}
  function onHide(){if(asleep()){last=null;stop()}}doc.addEventListener('visibilitychange',onHide);
  frame=w.requestAnimationFrame(run);
  return {destroy(){dead=true;w.cancelAnimationFrame(frame);doc.removeEventListener('visibilitychange',onHide);stop();art.style.removeProperty('transform');delete scene.dataset.work217Ready;layer.remove()}}
 }
 window.Work217={mount};
})();
