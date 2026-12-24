/* Two-sided gate pennant, original cloth rendering. Prints the actual race crest
   used on the incoming circuit onto checked twill; no text/HUD or camera motion. */
(()=>{
'use strict';
const cached=new Map();
function crest(n){if(!cached.has(n)&&typeof Image==='function'){const im=new Image();im.src='part3/race/assets/race-crest190-'+n+'.webp';cached.set(n,im)}return cached.get(n)}
function flag(host,n){
 const doc=host?.ownerDocument,w=doc?.defaultView;if(!doc||typeof w?.requestAnimationFrame!=='function')return null;
 const layer=doc.createElement('canvas');let g;try{g=layer.getContext('2d',{alpha:true})}catch{}if(!g)return null;
 layer.className='race215-flag';layer.setAttribute('aria-hidden','true');
 const print=crest(n),mint=n===2, color=mint?'#6ee2d3':'#f57da4',dark=mint?'#123c43':'#502238',reduce=w.matchMedia?.('(prefers-reduced-motion:reduce)')?.matches;
 let playing=null,raf=0,paused=false,dead=false,last=null,age=0,swapped=false,W=0,H=0,dpr=1,texture=null,inkReady=false;
 const sat=a=>Math.max(0,Math.min(1,a)),ease=a=>{a=sat(a);return a*a*(3-2*a)};
 function setup(width,height){W=width;H=height;dpr=Math.min(w.devicePixelRatio||1,1.5);layer.width=Math.round(W*dpr);layer.height=Math.round(H*dpr);g.setTransform(dpr,0,0,dpr,0,0);texture=null;}
 function screenprint(fw){
  const tw=Math.ceil(fw),th=Math.ceil(H+8),c=doc.createElement('canvas');c.width=tw;c.height=th;const t=c.getContext('2d');
  t.fillStyle='#f4ead9';t.fillRect(0,0,tw,th);const cell=Math.max(33,Math.round(W*.107));
  for(let j=-1;j*cell<th;j++)for(let i=-1;i*cell<tw;i++)if((i+j)&1){t.fillStyle='#20212b';t.fillRect(i*cell,j*cell,cell,cell)}
  // The racing livery is printed on the fabric, not pasted over the camera.
  t.save();t.translate(tw*.50,th*.48);t.rotate(-.29);const band=W*.28;
  t.fillStyle=dark;t.fillRect(-tw,-band*.60,tw*2,band*1.20);
  t.fillStyle=color;t.fillRect(-tw,-band*.58,tw*2,4);t.fillRect(-tw,band*.51,tw*2,5);
  t.fillStyle='#ecd394';t.fillRect(-tw,-band*.68,tw*2,2);t.fillRect(-tw,band*.66,tw*2,2);
  inkReady=!!(print?.complete&&print.naturalWidth);
  if(inkReady){const iw=W*.67,ih=iw*print.naturalHeight/print.naturalWidth;t.rotate(.20);t.drawImage(print,-iw*.5,-ih*.5,iw,ih)}
  t.restore();t.fillStyle=dark;t.fillRect(0,0,13,th);t.fillRect(tw-17,0,17,th);t.fillStyle=color;t.fillRect(3,0,4,th);t.fillRect(tw-15,0,6,th);t.fillStyle='#ffe6a7';t.fillRect(tw-4,0,2,th);
  // Faint warp/weft and double-stitched flag hem remain attached as each strip bends.
  t.fillStyle='rgba(255,244,216,.06)';for(let y=0;y<th;y+=4)t.fillRect(0,y,tw,1);
  t.fillStyle='#f6e9cc';for(let y=0;y<th;y+=11){t.fillRect(10,y,1,6);t.fillRect(tw-8,y+3,1,6)}
  return c;
 }
 function draw(p){
  const rect=host.getBoundingClientRect();if(!rect.width||!rect.height)return;
  if(W!==rect.width||H!==rect.height)setup(rect.width,rect.height);g.clearRect(0,0,W,H);
  if(reduce){g.globalAlpha=p<.5?ease(p*2):ease((1-p)*2);g.fillStyle='#28272b';g.fillRect(0,0,W,H);g.globalAlpha=1;return;}
  const outgoing=playing.kind==='out',dir=outgoing?-1:1,edge=H*.105+W*.035+15,fw=W+2*edge,cover=-edge;
  const slide=p<.46?-(fw+edge)*(1-ease(p/.46)):p<=.54?0:(W+2*edge)*ease((p-.54)/.46);
  const base=cover+slide,tw=texture?.width||Math.ceil(fw);
  if(!texture||(!inkReady&&print?.complete&&print.naturalWidth))texture=screenprint(fw);
  const shift=y=>(y/H-.5)*H*.18+Math.sin(y/H*4.3-p*7.8)*W*.023+Math.sin(y/H*9+p*4.5)*W*.007;
  // Thin horizontal samples bend the checker grid, the emblem and the sewn edge together.
  for(let y=0;y<H;y+=3){const v=y/H,dx=shift(y),bend=Math.sin(v*7.8-p*7.4),x0=base+dx,
    left=dir>0?x0:W-x0-fw,yy=Math.min(3,H-y),x=left+.5*bend;
    if(x>W||x+fw<0)continue;
    g.drawImage(texture,0,y,tw,yy,Math.floor(x),y,fw+1,yy+.35);
    const shade=.09+.22*(.5+.5*bend)**2,shine=.21*Math.pow(Math.max(0,-bend),5);
    g.fillStyle='rgba(12,15,28,'+shade+')';g.fillRect(x,y,fw,yy);
    if(shine>.005){g.fillStyle='rgba(255,242,212,'+shine+')';g.fillRect(x,y,fw,yy)}
  }
 }
 function deliver(){if(swapped||!playing)return;swapped=true;playing.swap?.()}
 function cancel(){if(raf)w.cancelAnimationFrame(raf);raf=0;last=null}
 function pump(t){raf=0;if(!playing||paused||dead)return;if(last!==null)age+=Math.max(0,t-last);last=t;const p=sat(age/playing.duration);draw(p);
  if(p>=.50)deliver();if(!playing||dead)return;
  if(p>=1){const done=playing.done;playing=null;layer.remove();last=null;done?.();return}raf=w.requestAnimationFrame(pump)}
 return {play(kind,swap,done){cancel();if(dead)return;age=0;swapped=false;playing={kind,swap,done,duration:reduce?176:kind==='in'?640:560};
   layer.dataset.direction=kind;host.append(layer);draw(0);if(!paused)raf=w.requestAnimationFrame(pump)},
  setPaused(v){if(paused===!!v)return;paused=!!v;cancel();if(!paused&&playing&&!dead)raf=w.requestAnimationFrame(pump)},
  destroy(){dead=true;cancel();playing=null;layer.remove();texture=null}};
}
window.makeRace215Flag=flag;
})();
