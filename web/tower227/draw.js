(function(w){'use strict';
const W=390,K='#160916',M='#ff008d',C='#24eff2',I='#fff2db',D='#a60656';
// Load only the assets visible/needed in the first tower before accepting input.
const first254=['arena0','column','glassBeam','gem','cow','crown','idle','rapid','hud','scorePanel','burst','bolt','chain','chainPanel'];
const later254=[['steelColumn','armor','orb','clear0'],['arena1','steelBeam','crt','bomb','clear1'],['arena2','clear2'],['arena3','clear3'],['arena4','final242']];
const pics={},cropped=new Set(),pending254=new Map(),failures256=new Map();
const runtime254=new Set(['column','steelColumn','glassBeam','steelBeam','armor','gem','cow','bomb','crt','crown','orb','idle','rapid','chain','hud','scorePanel','chainPanel','burst','bolt']);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rand=(a,b)=>a+Math.random()*(b-a);
function loadArt(n){if(pics[n])return Promise.resolve(true);if(pending254.has(n))return pending254.get(n);
 const promise=new Promise(resolve=>{const i=new Image();let original=false,done=false,timer;
  const url=/^orb$/.test(n)?'tower227/art230/'+n+'.webp?v=328':/^armor$/.test(n)?'tower227/art230/'+n+'.webp?v=327':/^(cow|arena0|arena1)$/.test(n)?'tower227/art230/'+n+'.webp?v=324':/^(idle|arena2|rapid)$/.test(n)?'tower227/art230/'+n+'.webp?v=322':n==='chain'?'tower227/art230/chain.webp?v=321':n==='final242'?'art/tower242-win.webp?v=315':/^(arena[34]|clear[0-3])$/.test(n)?'tower227/art242/'+n+'.png?v=242':'tower227/art230/'+n+'.png?v=230';
  const finish=ok=>{if(done)return;done=true;if(typeof clearTimeout==='function')clearTimeout(timer);i.onload=i.onerror=null;if(ok){pics[n]=i;if(runtime254.has(n)&&!original)cropped.add(n);}else{failures256.set(n,(failures256.get(n)||0)+1);i.removeAttribute?.('src');}resolve(ok);};
  const failed=()=>{if(done)return;if(typeof clearTimeout==='function')clearTimeout(timer);if(runtime254.has(n)&&!original){original=true;start(url);}else finish(false);};
  const start=src=>{i.onload=()=>finish(true);i.onerror=failed;if(typeof clearTimeout==='function')timer=setTimeout(failed,10000);i.src=src+(failures256.has(n)?'&retry='+failures256.get(n):'');};
  start(runtime254.has(n)?'tower227/runtime254/'+n+'.png?v=254':url);
 }).finally(()=>pending254.delete(n));pending254.set(n,promise);return promise;
}
async function batch254(names,parallel=4){let at=0;await Promise.all(Array.from({length:Math.min(parallel,names.length)},async()=>{while(at<names.length){const n=names[at++];await loadArt(n);}}));return names.every(n=>!!pics[n]);}
let loaded,background254;
function preload(){if(loaded)return loaded;
 loaded=batch254(first254,5).then(ok=>{if(!ok){loaded=null;return false;}if(!background254){background254=(async()=>{for(const group of later254){await new Promise(r=>setTimeout(r,0));await batch254(group,2);}})();}return true;});
 if(typeof document!=='undefined'&&document.fonts)document.fonts.load('900 24px TowerMilk228').catch(()=>{});
 return loaded;
}
function required254(stage,section){return [...first254,...later254.slice(0,stage===0?(section?1:0):stage+1).flat(),...(stage>0?['arena'+stage]:[]),...(stage===4?['final242']:[])];}
function readyFor254(stage,section){return required254(stage,section).every(n=>!!pics[n]);}
function ensure254(stage,section){return batch254(required254(stage,section),3);}
function init(canvas,reduced=false){
 const c=canvas.getContext('2d',{alpha:false,desynchronized:true,willReadFrequently:false}),effects=[],particles=[],marks=new Map(),rasterCache=new Map();let rasterBytes=0,cw=0,ch=0,lastT=0,fireAt=-99,firePower=0,chainT=-99,chainCount=0,chainShown=false,flash=0,heroMuzzle=null,chat=null,showBombAt=-99,collapseAt=-99;
 const resize=()=>{let b=canvas.getBoundingClientRect(),d=Math.min(3,Math.max(1,w.devicePixelRatio||1));cw=Math.max(1,Math.round(b.width*d));ch=Math.max(1,Math.round(b.height*d));if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;rasterCache.clear();rasterBytes=0;}c.imageSmoothingEnabled=true;c.imageSmoothingQuality='medium';};
 function image(n,x,y,ww,hh,stable=false){
  let i=pics[n];if(!i)return;const box=w.Tower230ArtBounds?.[n],crop=box&&!cropped.has(n)?box:null;
  // Static artwork is once-resampled at the real backing pixel density. The original PNG is untouched.
  // Drawing cached pixels avoids repeated expensive downscaling during each physics frame.
  if(stable&&w.document&&cw&&ch){
   let dw=Math.max(1,Math.round(Math.abs(ww)*cw/W)),dh=Math.max(1,Math.round(Math.abs(hh)*ch/(canvas.__worldH||844))),key=n+':'+dw+':'+dh,cv=rasterCache.get(key);
   if(!cv){cv=w.document.createElement('canvas');cv.width=dw;cv.height=dh;let cc=cv.getContext('2d');cc.imageSmoothingEnabled=true;cc.imageSmoothingQuality='high';if(crop)cc.drawImage(i,...crop,0,0,dw,dh);else cc.drawImage(i,0,0,dw,dh);rasterCache.set(key,cv);rasterBytes+=dw*dh*4;while(rasterCache.size>1&&(rasterCache.size>140||rasterBytes>24*1024*1024)){const oldest=rasterCache.keys().next().value,old=rasterCache.get(oldest);rasterBytes-=old.width*old.height*4;rasterCache.delete(oldest);}}
   c.drawImage(cv,x,y,ww,hh);return;
  }
  if(crop)c.drawImage(i,...crop,x,y,ww,hh);else c.drawImage(i,x,y,ww,hh);
 }
 // Match the story image's object-fit:cover, object-position:50% 32%.
 // Use actual canvas backing aspect, not the possibly clamped physics world.
 function finalCover341(H){
  const i=pics.final242;if(!i)return false;
  const iw=i.naturalWidth||i.width,ih=i.naturalHeight||i.height;if(!iw||!ih)return false;
  const ratio=Math.max(cw/iw,ch/ih),sw=cw/ratio,sh=ch/ratio,sx=(iw-sw)*.5,sy=(ih-sh)*.32;
  if(w.document&&cw&&ch){
   const key='final242-cover:'+cw+':'+ch;let cv=rasterCache.get(key);
   if(!cv){cv=w.document.createElement('canvas');cv.width=cw;cv.height=ch;const g=cv.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(i,sx,sy,sw,sh,0,0,cw,ch);rasterCache.set(key,cv);rasterBytes+=cw*ch*4;
    while(rasterCache.size>1&&(rasterCache.size>140||rasterBytes>24*1024*1024)){const oldest=rasterCache.keys().next().value,old=rasterCache.get(oldest);rasterBytes-=old.width*old.height*4;rasterCache.delete(oldest);}
   }
   c.drawImage(cv,0,0,W,H);
  }else{c.imageSmoothingQuality='high';c.drawImage(i,sx,sy,sw,sh,0,0,W,H);}
  return true;
 }
 function word(s,x,y,size,color=I,align='center',heavy=true){c.save();const latin=/^[A-Z0-9 !/%,.×+\-]+$/.test(String(s));c.font=(heavy?900:700)+' '+size+'px '+(latin?'TowerMilk228,"Arial Black",sans-serif':'"Noto Sans JP","Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif');c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y);c.restore();}
 function stamp(s,x,y,size,color=I){c.save();c.font='900 '+size+'px TowerMilk228,"Arial Black",sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.strokeStyle=K;c.lineWidth=6;c.strokeText(s,x,y);c.lineWidth=2;c.strokeStyle=M;c.strokeText(s,x,y);c.fillStyle=color;c.fillText(s,x,y);c.restore();}
 function line(x,y,X,Y,col,width=2,alpha=1){c.save();c.globalAlpha=alpha;c.strokeStyle=col;c.lineWidth=width;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();c.restore();}
 function spark(x,y,r,col,alpha=1,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.fillStyle=col;c.globalAlpha=alpha;c.beginPath();c.moveTo(r,0);c.lineTo(r*.18,r*.17);c.lineTo(0,r);c.lineTo(-r*.17,r*.17);c.lineTo(-r,0);c.lineTo(-r*.17,-r*.17);c.lineTo(0,-r);c.lineTo(r*.17,-r*.17);c.closePath();c.fill();c.restore();}
 function ring(x,y,r,col,a=1,ww=2){if(r<1||a<=0)return;c.save();c.globalAlpha=clamp(a,0,1);c.strokeStyle=col;c.lineWidth=ww;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();c.restore();}
 function artKind(a){return a.skin&&a.skin!==a.kind?a.skin:a.kind==='stone'?'crt':a.kind;}
 function makeShards(d){
  const hw=d.w/2,hh=d.h/2,angle=d.angle||0,co=Math.cos(angle),sn=Math.sin(angle),glass=['glass','crown'].includes(d.mat),face=artKind(d),circle=d.kind==='orb';
  let dx=(d.impactX??d.x)-(d.physicalX??d.x),dy=(d.impactY??d.y)-(d.physicalY??d.y),lx=clamp(dx*co+dy*sn,-hw*.70,hw*.70),ly=clamp(-dx*sn+dy*co,-hh*.70,hh*.70);
  if(d.cause==='eject'){lx=0;ly=0;}
  const edge=[];
  if(circle){for(let j=0;j<12;j++){let a=j*Math.PI/6;edge.push([Math.cos(a)*hw,Math.sin(a)*hh]);}}
  else{
   const nx=clamp(Math.ceil(d.w/36),2,8),ny=clamp(Math.ceil(d.h/36),2,6);
   for(let i=0;i<nx;i++)edge.push([-hw+2*hw*i/nx+(i?rand(-.13,.13)*d.w/nx:0),-hh]);
   for(let i=0;i<ny;i++)edge.push([hw,-hh+2*hh*i/ny+(i?rand(-.13,.13)*d.h/ny:0)]);
   for(let i=0;i<nx;i++)edge.push([hw-2*hw*i/nx+(i?rand(-.13,.13)*d.w/nx:0),hh]);
   for(let i=0;i<ny;i++)edge.push([-hw,hh-2*hh*i/ny+(i?rand(-.13,.13)*d.h/ny:0)]);
  }
  for(let j=0;j<edge.length;j++){
   let p=edge[j],q=edge[(j+1)%edge.length],cx=(lx+p[0]+q[0])/3,cy=(ly+p[1]+q[1])/3;
   let fx=cx-lx,fy=cy-ly,n=Math.hypot(fx,fy)||1,vx=(fx*co-fy*sn)/n,vy=(fx*sn+fy*co)/n;
   let force=(glass?rand(195,470):rand(130,345))*(d.core?1.15:1),spin=rand(-10,10),life=rand(.68,1.05);
   particles.push({kind:'mesh',x:d.x+cx*co-cy*sn,y:d.y+cx*sn+cy*co,rot:angle,spin,vx:vx*force+clamp((d.vx||0)*36,-190,190),vy:vy*force+clamp((d.vy||0)*26,-170,210)-30,age:0,life,poly:[[lx-cx,ly-cy],[p[0]-cx,p[1]-cy],[q[0]-cx,q[1]-cy]],w:d.w,h:d.h,ox:-hw-cx,oy:-hh-cy,art:face,glass,col:glass?C:I});
  }
  // A few bright glints only; the real material fragments remain the primary visual.
  for(let j=0;j<(d.core?12:5);j++){
   let a=rand(0,Math.PI*2),v=rand(170,420);particles.push({kind:'chip',x:d.x,y:d.y,rot:rand(0,6),spin:rand(-12,12),vx:Math.cos(a)*v,vy:Math.sin(a)*v-35,age:0,life:rand(.3,.64),size:rand(3,d.core?14:8),col:j%2?I:C});
  }
  if(particles.length>380)particles.splice(0,particles.length-380);
 }
 function ev(k,d){
  if(k==='fire'){fireAt=d.t;firePower=d.charge||0;effects.push({type:'muzzle',x:d.tx,y:d.ty,t:d.t,r:firePower>0?45:24,angle:Math.atan2(d.ty-d.y,d.tx-d.x),power:firePower});}
  if(k==='strike'){marks.set(d.id,{x:d.x,y:d.y,t:d.t});effects.push({type:'hit',x:d.x,y:d.y,t:d.t,r:d.strong?34:18,power:d.charge||0});}
  if(k==='break'){
   makeShards(d);let x=clamp(d.impactX??d.x,5,385),y=clamp(d.impactY??d.y,103,999);
   if(d.cause==='eject'){x=d.x;y=d.y;}
   effects.push({type:'shatter',x,y,t:d.t,r:clamp((d.w+d.h)*.29,26,78),power:d.core?1:.45});
   if(d.cause!=='finish-wave'&&d.cause!=='finish'&&d.combo>=8&&!chainShown){chainShown=true;chainT=d.t;chainCount=d.combo;return true;}
   if(d.t-chainT<.92)chainCount=Math.max(chainCount,d.combo);
  }
  if(k==='explosion'){effects.push({type:'explosion',x:d.x,y:d.y,t:d.t,r:d.r,power:d.source==='bomb'?1:.75,bomb:d.source==='bomb'});if(d.source==='bomb')showBombAt=d.t;flash=Math.max(flash,.09);}
  if(k==='collision'&&d.force>4.4){effects.push({type:'hit',x:d.x,y:d.y,t:d.t,r:clamp(d.force*4,16,48),power:.25});}
  if(k==='trail'){effects.push({type:'ray',x:d.x,y:d.y,t:d.t,trail:d.trail,ox:d.ox,oy:d.oy,r:18});}
  if(k==='core'){effects.push({type:'explosion',x:d.x,y:d.y,t:d.t+.045,r:130,power:1});flash=.10;}
  if(k==='heartCrash'){
   effects.push({type:'heartCrash',x:d.x,y:d.y,t:d.t,r:d.r||240});
   flash=.20;
   for(let j=0;j<32;j++){let a=rand(Math.PI,Math.PI*2),v=rand(240,690);particles.push({kind:'chip',x:d.x,y:d.y-8,vx:Math.cos(a)*v,vy:Math.sin(a)*v,rot:rand(0,6),spin:rand(-12,12),age:0,life:rand(.55,1.15),size:rand(7,24),col:[M,C,I][j%3]});}
  }
  if(k==='finishStart'){effects.push({type:'finishWave',x:d.x,y:d.y,t:d.t,speed:d.speed||1800,r:145,power:1});flash=.11;}
  if(k==='clear'){flash=.12;for(let j=0;j<22;j++){let a=rand(0,6.28),v=rand(100,240);particles.push({kind:'chip',x:rand(35,355),y:rand(130,270),vx:Math.cos(a)*v,vy:Math.sin(a)*v,rot:rand(0,6),spin:rand(-7,7),age:0,life:1.1,size:rand(4,13),col:j%2?M:I});}}
  if(k==='collapseWarning'){collapseAt=d.t;}
  if(k==='overheadDrop'){effects.push({type:'fallTrail',x:d.x,y:0,t:d.t,r:180});}
  if(k==='ready'){collapseAt=-99;effects.length=0;particles.length=0;marks.clear();chainT=-99;chainCount=0;chainShown=false;chat=null;showBombAt=-99;}
  return false;
 }
 function comment(name,text,t){chat={name,text,t};}
 function drawBody(a,s){
  if(a.dead||a.hidden)return;const b=a.b,x=b.position.x,y=b.position.y,age=s.t-a.impact,sprite=artKind(a);
  c.save();c.translate(x,y);c.rotate(b.angle);
  image(sprite,-a.w/2,-a.h/2,a.w,a.h,true);
  if(a.bomb){let p=(Math.sin(s.t*7+a.id)+1)*.5;if(!reduced){ring(0,-a.h*.4,3+p*3,I,.7,1.6);spark(0,-a.h*.42,6+p*3,M,.95,s.t*3);}}
  if(a.hp<a.maxHp-.01){
   let mark=marks.get(a.id),mx=0,my=0;if(mark){if(mark.lx===undefined){let dx=mark.x-x,dy=mark.y-y,co=Math.cos(-b.angle),sn=Math.sin(-b.angle);mark.lx=clamp(dx*co-dy*sn,-a.w*.47,a.w*.47);mark.ly=clamp(dx*sn+dy*co,-a.h*.47,a.h*.47);}mx=mark.lx;my=mark.ly;}
   c.save();c.beginPath();if(a.kind==='orb')c.arc(0,0,a.w/2,0,Math.PI*2);else c.rect(-a.w/2,-a.h/2,a.w,a.h);c.clip();
   c.lineWidth=1.3;c.strokeStyle=I;c.globalAlpha=.83;c.beginPath();let n=4+Math.floor((1-a.hp/a.maxHp)*6);
   for(let j=0;j<n;j++){let q=j*6.28/n+a.id*.25,xx=Math.cos(q)*a.w*.64,yy=Math.sin(q)*a.h*.64;c.moveTo(mx,my);c.lineTo(mx+(xx-mx)*.36+4,my+(yy-my)*.31-3);c.lineTo(xx,yy);}
   c.stroke();
   if(age<.07){c.globalCompositeOperation='screen';c.globalAlpha=(1-age/.07)*.35;c.fillStyle=I;c.fillRect(-a.w/2,-a.h/2,a.w,a.h);}c.restore();
  }
  c.restore();
  if(a.heart255){let yy=y-a.h*.5-9;c.save();c.globalAlpha=.9;word('▼',x,Math.max(110,yy),16,I);c.restore();}
  if(a.core&&a.hp<a.maxHp){let bw=Math.min(92,a.w*.77),xx=x-bw/2,yy=y-a.h*.55-5;c.fillStyle=K;c.fillRect(xx-2,yy-2,bw+4,8);c.fillStyle='#5b1743';c.fillRect(xx,yy,bw,4);c.fillStyle=C;c.fillRect(xx,yy,bw*a.hp/a.maxHp,4);}
 }
 function drawParticle(p,dt,floor){
  p.age+=dt;if(p.age>p.life)return false;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=660*dt;p.vx*=Math.pow(.83,dt);p.rot+=p.spin*dt;
  if(p.y>floor+3&&p.vy>0){p.y=floor+3;p.vy*=-.26;p.vx*=.7;}
  c.save();c.translate(p.x,p.y);c.rotate(p.rot);c.globalAlpha=clamp((p.life-p.age)/.21,0,1);
  if(p.kind==='mesh'){
   c.beginPath();c.moveTo(p.poly[0][0],p.poly[0][1]);for(let v of p.poly.slice(1))c.lineTo(v[0],v[1]);c.closePath();c.clip();image(p.art,p.ox,p.oy,p.w,p.h,true);
   c.strokeStyle=p.glass?'#dafdff':'#ffcce8';c.lineWidth=p.glass?2.1:1.1;c.stroke();
   if(p.glass&&p.age<.18){c.globalAlpha*=.17;c.fillStyle=C;c.fill();}
  }else{spark(0,0,p.size,p.col,1,.32);}
  c.restore();return true;
 }
 function drawBullet(b){
  const m=heroMuzzle||{x:b.ox,y:b.oy},f=clamp(1-b.age/.075,0,1),x=b.x+(m.x-b.ox)*f,y=b.y+(m.y-b.oy)*f;
  let p=b.trail[0]||{x:b.ox,y:b.oy},qf=clamp(1-Math.hypot(p.x-b.ox,p.y-b.oy)/165,0,1),px=p.x+(m.x-b.ox)*qf,py=p.y+(m.y-b.oy)*qf,dx=x-px,dy=y-py,l=Math.hypot(dx,dy)||1,ex=x-dx/l*Math.min(166,l),ey=y-dy/l*Math.min(166,l),power=b.charge||0;
  c.save();line(ex,ey,x,y,M,10+11*power,.95);line(ex,ey,x,y,I,3+7*power,1);c.translate(x,y);c.rotate(Math.atan2(dy,dx));let ww=68+55*power;image('bolt',-ww*.88,-ww*.24,ww,ww*.48);c.restore();
 }
 function fx(e,t){
  let age=t-e.t;if(age<0)return true;let r=e.r||20,a=1-age/.5;
  if(e.type==='fallTrail'){if(age>.5)return false;let q=1-age/.5;for(let j=0;j<4;j++)line(e.x+(j-1.5)*12,0,e.x+(j-1.5)*12,180+age*210,j%2?I:M,2+j*.5,q*.6);return true;}
  if(e.type==='ray'){if(age>.10)return false;let p=e.trail.at(-1)||{x:e.ox,y:e.oy};line(p.x,p.y,e.x,e.y,M,5*(1-age/.10)+.8,1-age/.10);return true;}
  if(e.type==='muzzle'){if(age>.18)return false;let m=e,q=1-age/.18,z=(e.r||25)*(1.1+age*1.3);c.save();c.globalAlpha=q;image('burst',m.x-z,m.y-z,z*2,z*2);c.restore();return true;}
  if(e.type==='hit'){if(age>.16)return false;let q=1-age/.16,z=r*(.56+age*3);c.save();c.globalAlpha=q;image('burst',e.x-z,e.y-z,z*2,z*2);c.restore();return true;}
  if(e.type==='shatter'){
   if(age>.44)return false;
   // First see the material split; a separate short explosion lands about four frames later.
   if(age<.065){let q=1-age/.065;spark(e.x,e.y,r*.92,I,q,.28);return true;}
   let b=age-.065,q=1-b/.38,z=r*(.86+b*3.8);c.save();c.globalAlpha=clamp(q,0,1);if(b<.25)image('burst',e.x-z,e.y-z,z*2,z*2);c.restore();ring(e.x,e.y,8+b*r*5,C,q*.65,3.6);ring(e.x,e.y,4+b*r*4.8,I,q*.82,1.8);return true;
  }
  if(e.type==='explosion'){
   if(age>.68)return false;let q=1-age/.68,z=r*(.38+Math.min(.65,age*3.4));if(age<.36){c.save();c.globalAlpha=clamp(1-age/.38,0,1);image('burst',e.x-z,e.y-z,z*2,z*2);c.restore();}
   ring(e.x,e.y,12+age*r*2.8,e.bomb?M:C,q,7);ring(e.x,e.y,10+age*r*2.7,I,q,2.8);
   if(!reduced&&age<.4){for(let i=0;i<10;i++){let q0=i*Math.PI/5+t;let R=18+age*r*2.5;spark(e.x+Math.cos(q0)*R,e.y+Math.sin(q0)*R,8+age*14,i%2?I:C,q,.3);}}return true;
  }
  if(e.type==='heartCrash'){
   if(age>.95)return false;let q=1-age/.95,r=28+age*620,z=100+age*380;
   c.save();c.globalAlpha=clamp(1-age/.42,0,1);image('burst',e.x-z,e.y-z,z*2,z*2);c.restore();
   ring(e.x,e.y,r,M,q,13);ring(e.x,e.y,Math.max(1,r-14),I,q,6);ring(e.x,e.y,Math.max(1,r-29),C,q*.8,4);
   for(let j=0;j<12;j++){let a=Math.PI+(j+.5)*Math.PI/12;line(e.x+Math.cos(a)*r*.62,e.y+Math.sin(a)*r*.62,e.x+Math.cos(a)*r,e.y+Math.sin(a)*r,j%2?I:C,4,q);}
   c.save();c.globalAlpha=clamp((.95-age)/.22,0,1);stamp('HEART BREAK!!',195,Math.max(158,e.y-170),35,I);c.restore();return true;
  }
  if(e.type==='finishWave'){
   if(age>.65)return false;let q=1-age/.65,rad=18+age*e.speed;ring(e.x,e.y,rad,M,q,9);ring(e.x,e.y,Math.max(1,rad-6),I,q,4);if(age<.28){let z=95+age*290;c.save();c.globalAlpha=1-age/.28;image('burst',e.x-z,e.y-z,z*2,z*2);c.restore();}return true;
  }return false;
 }
 // Sticker is rendered from the exact existing transparent action PNG; its fingertip
 // is the anchor of both the aiming reticle and the actual selected destruction point.
 let sticker246=null;
 function aimSticker246(s,floor,H){
  let q=s.charge||((s.aim&&s.t-fireAt>=0&&s.t-fireAt<.30)?{...s.aim,p:firePower}:null);
  if(!q||s.phase!=='play')return false;
  const im=pics.rapid;if(!im)return false;
  if(!sticker246&&w.document){
   const pad=12,rad=8,cv=w.document.createElement('canvas');cv.width=im.width+pad*2;cv.height=im.height+pad*2;
   const cc=cv.getContext('2d');for(let k=0;k<16;k++){let a=k*Math.PI/8;cc.drawImage(im,pad+Math.cos(a)*rad,pad+Math.sin(a)*rad);}
   cc.globalCompositeOperation='source-in';cc.fillStyle='#fff5e8';cc.fillRect(0,0,cv.width,cv.height);cc.globalCompositeOperation='source-over';cc.drawImage(im,pad,pad);sticker246={cv,pad};
  }
  const p=q.p||0,held=!!s.charge,age=held?0:s.t-fireAt,flip=q.pose?q.pose.flip:q.x<W/2;
  const pw=q.pose?.width||Math.min(244,Math.max(182,Math.max(q.x,W-q.x)+14)),hh=q.pose?pw*w.Tower227.BODY247.aspect:pw*im.height/im.width;
  // The actual index-finger tip in rapid.png is (1368,285) of 1402×1122.
  const ax=.976,ay=.254,scale=held?1:1+Math.sin(clamp(age/.24,0,1)*Math.PI)*.045;
  c.save();c.translate(q.x,q.y);if(q.pose?.angle)c.rotate(q.pose.angle);c.scale((flip?-1:1)*scale,scale);c.globalAlpha=held?1:clamp((.30-age)/.09,0,1);
  if(sticker246){const pad=sticker246.pad*pw/im.width;c.drawImage(sticker246.cv,-pw*ax-pad,-hh*ay-pad,pw+2*pad,hh+2*pad);}
  else image('rapid',-pw*ax,-hh*ay,pw,hh);
  c.restore();heroMuzzle={x:q.x,y:q.y};return true;
 }
 function drawCharge(s,floor,H){
  let q=s.charge;if(!q)return;
  let p=q.p,t=s.t,ready=p>=.99,rad=14+p*22;
  ring(q.x,q.y,rad,ready?I:C,.98,3);ring(q.x,q.y,rad-5,M,.98,2);
  c.save();c.strokeStyle=I;c.lineWidth=4;c.beginPath();c.arc(q.x,q.y,rad+4,-Math.PI/2,-Math.PI/2+Math.PI*2*p);c.stroke();c.restore();
  if(p>.12){for(let j=0;j<5;j++){let a=j*Math.PI*2/5+t*3,rr=rad+22*(1-((p*3+j*.17)%1));line(q.x+Math.cos(a)*rr,q.y+Math.sin(a)*rr,q.x+Math.cos(a)*(rad-5),q.y+Math.sin(a)*(rad-5),j%2?C:I,2,.8);}}
  spark(q.x,q.y,5+p*9,ready?I:M,.95,t*2);
  c.save();c.strokeStyle=K;c.lineWidth=4;c.beginPath();c.moveTo(q.x-8,q.y);c.lineTo(q.x+8,q.y);c.moveTo(q.x,q.y-8);c.lineTo(q.x,q.y+8);c.stroke();c.strokeStyle=I;c.lineWidth=2;c.stroke();c.restore();
  if(ready)word('MAX!',q.x,Math.max(111,q.y-rad-16),20,I);
 }
 function hero(s,floor,H){
  // Inactive character stays below the playfield; aiming sticker is separate.
  let pose='idle',im=pics[pose],pw=Math.min(233,H*.355+4),hh=im?pw*im.height/im.width:pw*.8;
  let x=103-pw*.47,y=floor+2+(reduced?0:Math.sin(s.t*3)*.8);
  heroMuzzle={x:x+pw*.94,y:y+hh*.30};
  c.save();c.beginPath();c.rect(0,floor+1,W,H);c.clip();image(pose,x,y,pw,hh,true);c.restore();
 }
 function hud(s,game,H){
  let ratio=clamp(s.brokenWeight/game.world.total,0,1),time=String(Math.max(0,Math.ceil(w.Tower227.LIMIT-s.stageT))).padStart(2,'0');
  image('hud',1,5,388,95,true);
  word('STAGE '+(s.stage+1)+'/'+w.Tower227.NAMES.length,81,29,12,K);
  word(s.section===0?'前塔':'奥塔',245,43,12,C);
  word(w.Tower227.JP[s.stage],166,58,21,I);
  word('残弾',308,39,12,I);word(String(s.ammo).padStart(2,'0'),323,59,31,s.ammo<=3?M:I);word(time+'秒',326,78,11,s.stageT>35?M:I);
  c.fillStyle=K;c.fillRect(41,79,238,8);c.fillStyle='#4d1746';c.fillRect(42,80,236,6);c.fillStyle=C;c.fillRect(42,80,236*ratio,6);
  word(Math.floor(ratio*100)+'%',291,72,12,C);
  let top=H-116,x=209,ww=180,hh=112;
  image('scorePanel',x,top,ww,hh,true);
  const q=s.charge,p=q?.p||0,activeChat=chat&&s.t-chat.t<2.4;
  if(s.showIntro&&s.phase==='play'&&!activeChat&&!(q&&p>.12)){word('ハートを落とせ！',292,top+22,13,K);word('支柱を撃ち抜く',299,top+53,12,I);word('落ちたら大爆発！',298,top+78,12,C);}
  else if(q&&p>.12){word(p>=.99?'FULL CHARGE':'CHARGE',292,top+22,13,K);c.fillStyle=K;c.fillRect(x+20,top+50,139,12);c.fillStyle='#74204d';c.fillRect(x+22,top+52,135,8);c.fillStyle=p>=.99?I:C;c.fillRect(x+22,top+52,135*p,8);word(p>=.99?'離して強攻撃！':'長押しで溜める',299,top+81,13,I);}
  else if(activeChat){word(chat.name,292,top+22,13,K);word(String(s.score).toLocaleString('en-US'),298,top+52,19,C);word(chat.text,299,top+77,13,I);}
  else{word(s.finishing?'FINAL BREAK!!':s.combo>=2&&s.comboT>0?s.combo+' CHAIN!':'BREAK SCORE',292,top+22,s.combo>=2?14:12.5,K);word(String(s.score).toLocaleString('en-US'),299,top+69,27,I);}
 }
 function cutin(s,floor,H){
  let age=s.t-chainT;if(age<0||age>.93||s.phase!=='play'||s.finishing)return;
  let enter=reduced?1:1-Math.pow(1-clamp(age/.14,0,1),3),exit=clamp((.93-age)/.13,0,1),top=floor+1,hh=H-top,off=(1-enter)*W;
  c.save();c.beginPath();c.rect(0,top,W,hh);c.clip();c.globalAlpha=exit;
  image('chainPanel',-off,top,W,hh,true);let pw=248,pi=pics.chain,ph=pi?pw*pi.height/pi.width:hh*1.25;image('chain',W-pw+26+off*.3,top-11,pw,ph,true);
  word(String(chainCount),91-off*.25,top+hh*.40,52,I);word('CHAIN!',96-off*.25,top+hh*.69,25,C);word(String(s.score).toLocaleString('en-US'),95,top+hh*.88,17,I);c.restore();
 }
 function endScreen(s,H){
  if(!['transition','won','lost'].includes(s.phase))return;
  const age=s.phaseT,won=s.phase==='won',lost=s.phase==='lost',inner=s.section===0;
  if(lost){c.save();c.globalAlpha=clamp(age/.2,0,1);c.fillStyle='rgba(12,5,22,.84)';c.fillRect(0,0,W,H);image('chainPanel',-70,H*.31,W+140,165);word(s.loseReason==='ammo'?'OUT OF AMMO':'TIME UP',195,H*.42,33,I);word(s.loseReason==='ammo'?'弾切れ！':'時間切れ！',195,H*.48,21,C);c.restore();return;}
  if(won){
   const p=clamp(age/.37,0,1),settle=1-clamp((age-1.70)/.34,0,1);c.save();c.globalAlpha=p;
   if(!finalCover341(H)){c.restore();c.fillStyle=K;c.fillRect(0,0,W,H);return;}
   c.restore();if(age>.20&&settle>0){const k=clamp((age-.20)/.25,0,1)*settle;c.save();c.globalAlpha=k;image('chainPanel',-35,H*.70,W+70,125);stamp('ALL BREAK!!',195,H*.754,37,I);word('全塔完全破壊♡',195,H*.811,19,C);c.restore();}
   if(!reduced&&settle>0)for(let j=0;j<38;j++){let x=(j*57.7+age*95*Math.sin(j+3)+W*3)%W,y=(j*87+age*(80+j%4*20))%(H+60)-30;spark(x,y,5+j%4*3,j%3===0?C:j%3===1?I:M,.9*settle,j+age);}
   return;
  }
  // Front tower: celebrate the actual collapse, no copy-pasted character result.
  // Full-stage completion: use a different adopted action pose and an active diagonal wipe.
  if(age<.37){let q=clamp(age/.22,0,1),z=95+age*300;c.save();c.globalAlpha=(1-age/.40)*.85;image('burst',195-z,H*.44-z,z*2,z*2);c.restore();stamp(inner?'BREAK!!':'STAGE CLEAR!!',195,H*.37,inner?34:39,I);return;}
  let duration=inner?1.35:1.80,p=clamp((age-.37)/.22,0,1),u=clamp((age-(duration-.25))/.25,0,1),off=(1-p)*W;
  c.save();c.beginPath();c.moveTo(0,H*.26);c.lineTo(W,H*.10);c.lineTo(W,H*.78);c.lineTo(0,H*.94);c.closePath();c.clip();
  image('chainPanel',-off-36,H*.15,W+72,H*.65);
  if(!inner){
   let pose='clear'+s.stage,ww=W+30,hh=ww*9/16,yy=H*.44-hh/2;image(pose,-15+off*.6,yy,ww,hh,true);line(0,yy,W,yy,I,2,.9);line(0,yy+hh,W,yy+hh,M,4,.98);
   stamp('STAGE '+(s.stage+1)+' CLEAR',195-off*.35,H*.23,28,I);
   stamp('NEXT  '+w.Tower227.NAMES[s.stage+1],195,H*.70,16,C);
  }else{
   stamp('TOWER BREAK!!',195-off*.30,H*.43,32,I);word('残り '+s.ammo+' 発',195,H*.49,20,C);word('奥の塔へ',195,H*.61,23,I);
  }
  c.restore();
  if(!reduced&&u>0){c.save();c.fillStyle=M;c.beginPath();c.moveTo(-W+u*W*2,0);c.lineTo(-W+u*W*2+75,0);c.lineTo(-W+u*W*2+W,H);c.lineTo(-W+u*W*2+W-75,H);c.closePath();c.fill();c.restore();}
 }
 function render(game){
  let s=game.s,H=game.world.H,floor=game.world.floor,t=s.t,dt=clamp(t-lastT,0,.06);lastT=t;canvas.__worldH=H;if(!cw||!ch)resize();c.setTransform(cw/W,0,0,ch/H,0,0);c.imageSmoothingEnabled=true;c.imageSmoothingQuality=w.document?'medium':'high';c.fillStyle=K;c.fillRect(0,0,W,H);if(s.phase==='won'&&s.phaseT>=.37){endScreen(s,H);return;}image(pics['arena'+s.stage]?'arena'+s.stage:'arena'+Math.min(s.stage,2),0,0,W,H,true);
  if(!s.charge&&t-fireAt>=.30)hero(s,floor,H);
  for(let a of game.world.items)drawBody(a,s);
  const sticker=aimSticker246(s,floor,H);
  // Preserve the shot physics, but the on-screen action is at the indicated fingertip.
  if(!sticker)for(let b of s.bullets)drawBullet(b);
  for(let j=particles.length-1;j>=0;j--)if(!drawParticle(particles[j],dt,floor))particles.splice(j,1);
  for(let j=effects.length-1;j>=0;j--)if(!fx(effects[j],t))effects.splice(j,1);
  if(s.aim&&!s.charge&&t-s.aim.t<.34){let q=clamp(1-(t-s.aim.t)/.34,0,1),{x,y}=s.aim;ring(x,y,14,C,q,1.8);spark(x,y,5,I,q,0);}
  if(flash>0){flash=Math.max(0,flash-dt);if(!reduced){c.fillStyle='rgba(255,225,244,'+Math.min(.10,flash*.42)+')';c.fillRect(0,104,W,H-104);}}
  drawCharge(s,floor,H);hud(s,game,H);if(s.phase==='play'&&t-collapseAt>=0&&t-collapseAt<1.5){c.save();c.globalAlpha=clamp((1.5-(t-collapseAt))/.3,0,1);image('chainPanel',-25,100,W+50,57);word('上空から大崩落!!',195,129,23,I);c.restore();}cutin(s,floor,H);
  if(t-showBombAt<.45&&t-showBombAt>=0&&s.phase==='play'&&!s.charge&&t-chainT>.93){word('BOOM!!',290,H-90,25,M);}
  endScreen(s,H);
 }
 return{resize,render,ev,comment,cutinActive(t){return t>=chainT&&t-chainT<.93;},commentActive(t){return chat&&t-chat.t<2.4?chat.name+' '+chat.text:'';}};
}
w.Tower227Draw={preload,init,readyFor254,ensure254};
})(window);
