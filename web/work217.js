/* Chapter 4: a silent two-shift montage, using the four supplied original illustrations. */
(()=>{
 'use strict';
 const key=n=>'work217-'+n,shots=[
  ['ごみ袋を両手に持ち、回収車へ歩くゆい',4850,'collect'],
  ['次の回収へ向かい手を挙げるゆい',3200,'move'],
  ['ヘルメット姿のゆいがコンクリートをはつる',5360,'break'],
  ['ゆいがコンクリート片をがら袋に詰める',4400,'bag']
 ];
 window.isWork217=k=>/^(?:work217-[1-4]|work337-(?:collect|build)-2)$/.test(k);
 window.applyWork217=packs=>{
  const y=packs[3]?.states?.['holiday182-yui-5'],p=packs[4];if(!y||!p?.states)return;
  y.next='advance';p.entry=key(1);
  shots.forEach(([artAlt,duration,action],i)=>{const n=i+1;p.states[key(n)]={section:'silent-double-shift',mode:'work',music:'work',speaker:'',line:'',work217:n,art:key(n),artAlt,duration,action,cut:n===1||n===3?'work':false,...(n<4?{next:key(n+1)}:{})}});
 };
 // Rev337: preserve the four existing save keys and an isolated old story
 // fingerprint. Two extra cuts are inserted after decoding/graph setup.
 // Durations are foreground-only and have no dialogue or public counters.
 window.applyWork337=packs=>{
  const st=packs[4]?.states;if(!st?.['work217-4']||!st['work219-return'])return;
  const oldEnd=st['work217-4'].next;
  const rows=[
   ['work217-1',1,'work217-1','朝の回収場所、ゆいがごみ袋を持ち上げる',3100,'collect','shift-1',1.50,[[550,'bag'],[2100,'bag']],[.34,.72],.012,'work','work337-collect-2'],
   ['work337-collect-2',5,'work337-collect2','回収車へごみ袋を運ぶゆい',3050,'collect','shift-1',0,[[773,'sole'],[1223,'sole'],[2450,'bag']],[.22,.68],-.016,false,'work217-2'],
   ['work217-2',2,'work217-2','青い回収車にごみ袋を載せるゆい',3200,'collect','shift-2',0,[[460,'sole'],[1150,'bag'],[2400,'bag']],[.76,.64],.012,false,'work217-3'],
   ['work217-3',3,'work217-3','工事現場、資材を運ぶヘルメット姿のゆい',3100,'build','shift-4',0,[[900,'sole'],[1710,'sole'],[2500,'rock']],[.5,.90],-.012,'work','work337-build-2'],
   ['work337-build-2',6,'work337-build2','揺れる工具でコンクリートをはつるゆい',3700,'build','shift-3',.80,[[200,'crack'],[960,'crack'],[1320,'crack'],[1880,'crack'],[2480,'rock'],[2950,'crack'],[3430,'rock']],[.79,.88],.004,false,'work217-4'],
   ['work217-4',4,'work217-4','夕暮れ、がら袋にコンクリート片を詰めるゆい',3450,'build','shift-4',.90,[[270,'rock'],[882,'rock'],[2112,'rock']],[.61,.79],-.009,false,oldEnd||'work219-return']
  ];
  for(const [id,n,art,artAlt,duration,zone,sound,soundStart,pulses,focus,pan,cut,next] of rows){
   st[id]={...st[id],section:'silent-double-shift',mode:'work',music:'work',speaker:'',line:'',work217:n,art,artAlt,duration,action:zone,cut,next,work337:{zone,sound,soundStart,pulses,focus,pan}};
   delete st[id].voice;delete st[id].displayLines;
  }
 };
 const pulses=[[[773,'sole'],[1223,'sole'],[3633,'bag']],[[448,'sole'],[1198,'sole'],[2047,'sole']],[[998,'crack'],[1748,'crack'],[2122,'crack'],[2698,'crack'],[3288,'rock'],[3392,'crack'],[3867,'crack'],[4242,'crack'],[4542,'crack'],[4868,'rock']],[[1168,'rock'],[1782,'rock'],[3012,'rock']]];
 const decoded218=new Map(),url218=n=>'audio/work218/shift-'+n+'.mp3';
 const cap=(v,l=0,h=1)=>Math.min(h,Math.max(l,v)),ease=q=>(q=cap(q),q*q*(3-2*q));
 function mount({scene,state:s,muted,audioContext,done}){
  const doc=scene.ownerDocument,w=doc?.defaultView;if(!w?.requestAnimationFrame)return null;
  const n=s.work217,layer=doc.createElement('canvas');layer.id='work217-layer';layer.setAttribute('aria-hidden','true');scene.append(layer);
  const art=scene.querySelector('#scene-art'),g=layer.getContext('2d');
  const reduced=w.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches,steps=s.work337?.pulses||pulses[n-1]||[],dust=[];
  let last=null,t=0,next=0,frame,dead=false,finished=false,shown=false,autoPaused=false,walk=0,hit=.01,node=null,media=null,started=false,nextTry=0,mediaPending=false,mutedLast=false,epoch=0;
  const asleep=()=>!!(doc.hidden||doc.querySelector('dialog[open]'));
  function stop(){epoch++;started=false;mediaPending=false;if(node){const old=node;node=null;try{old.stop()}catch{}old.disconnect()}media?.pause();nextTry=0}
  // Each shot has an individually cut, non-looping field-recording mix. Native-speed
  // bag/boot/engine/tool/stone transients remain intact; BGM graph is independent.
  const path=s.work337?'audio/work218/'+s.work337.sound+'.mp3':url218(n),soundStart=s.work337?.soundStart||0;
  function prime(){
   const ctx=audioContext?.();if(!ctx||typeof fetch!=='function'||decoded218.has(path))return;
   decoded218.set(path,{state:'loading'});fetch(path).then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).then(a=>ctx.decodeAudioData(a)).then(buffer=>decoded218.set(path,{state:'ready',buffer})).catch(()=>decoded218.set(path,{state:'fallback'}));
  }
  function sync(){
   if(muted?.()){if(!mutedLast){stop();mutedLast=true}return}mutedLast=false;
   if(started||mediaPending||finished||dead||t<nextTry)return;prime();const ctx=audioContext?.(),entry=decoded218.get(path),off=t/1000+soundStart;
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
   const q=ease(t/s.duration),pan=s.work337?.pan;z=reduced?1:1.018+(s.work337?.zone==='build'&&n===6?.033:.023)*(pan===undefined?n===3?q:1-q:pan>=0?q:1-q);
   px=reduced?0:W*(pan??(.007*(n%2?1:-1)))*(2*q-1);py=reduced?0:H*.006*(n===4?1:-1)*(2*q-1);if(!reduced&&n===6&&t-hit<110){const a=(1-(t-hit)/110);px+=Math.sin(t*.12)*W*.003*a;py+=Math.cos(t*.12)*H*.002*a;}
   art.style.transform='translate('+px.toFixed(2)+'px,'+py.toFixed(2)+'px) scale('+z.toFixed(4)+')';
  }
  function kick(k){
   let x,y,kind;if(s.work337){[x,y]=s.work337.focus;kind=k==='sole'?'pavement':k==='bag'?'fold':n===6?'chips':'jute';if(k==='sole'){y=.91;x+=walk++%2?.06:-.06}}
   else if(n===1&&k==='sole'){[x,y]=walk++%2?[.72,.885]:[.20,.924];kind='pavement'}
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
   if((s.work337?n===6:n===3)&&!reduced&&t-hit>=0&&t-hit<120&&t>1000){const [x,y]=at(...(s.work337?.focus||[.53,.855]));g.save();g.strokeStyle='#f4d795';g.globalAlpha=.28*(1-(t-hit)/120);g.lineWidth=1.2;g.beginPath();g.moveTo(x-10,y-8);g.lineTo(x-3,y-2);g.moveTo(x+6,y-6);g.lineTo(x+14,y-13);g.stroke();g.restore()}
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
