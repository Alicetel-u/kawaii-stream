(function(g){
'use strict';const A={},N=['run0','run1','run2','run3','crouch','jump','tuck','fall','spin','stomp','wall','win','brick','gift','roof','stone','deck','pipe','enemy','spike','coin','pink','spring','flag','sky0','sky1','sky2','impactArt','crashArt','finishArt','giantArt','plateArt'];let pre;
function preload(){return pre||=(Promise.all(N.map(n=>new Promise(done=>{let i=new Image();A[n]=i;i.onload=i.onerror=()=>done();i.src=({impactArt:'rush224/art/impact.webp',crashArt:'rush224/art/crashMark.webp',finishArt:'rush224/art/finishMark.webp',giantArt:'rush224/art/giant.webp',plateArt:'rush224/art/plate.webp'}[n]||'run225/art/'+n+'.webp');}))));}
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),TAU=Math.PI*2,U=42,cs=[['#f9b68c','#f07b9e','#522c4a','#fff1c4','#e06489','#fae8c6'],['#15283c','#316a7d','#102d43','#6be9d2','#437f9d','#ceedf0'],['#734a90','#34213c','#481d49','#ffcc77','#ff70a2','#eed3b5']];
function init(cv,motion=true){let c=cv.getContext('2d',{alpha:false}),W=390,H=844,dpr=1,u=1,dirty=true,base=600,safe=0,cam=0,lx=0,lastStage=-1,lastT=-1,bits=[],rings=[],after=[],popAt=-5,goal=null,recentBreak=null,comment=null,comboArt=null,impactAt=-10,flashAt=-10;preload();
function img(name,x,y,w,h){let i=A[name];if(i?.naturalWidth)c.drawImage(i,x,y,w,h);}
function cont(name,x,y,w,h){let i=A[name];if(!i?.naturalWidth)return;let sc=Math.min(w/i.naturalWidth,h/i.naturalHeight),a=i.naturalWidth*sc,b=i.naturalHeight*sc;c.drawImage(i,x+(w-a)/2,y+(h-b)/2,a,b);}
function rect(x,y,w,h,k){c.fillStyle=k;c.fillRect(x,y,w,h);}
function pol(p,k,edge,w=1){c.beginPath();p.forEach((a,j)=>j?c.lineTo(...a):c.moveTo(...a));c.closePath();if(k){c.fillStyle=k;c.fill()}if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}}
function line(x,y,z,t,k,w=1){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(z,t);c.stroke();}
function ell(x,y,r,q,k,w=0){c.beginPath();c.ellipse(x,y,Math.max(.1,r),Math.max(.1,q),0,0,TAU);if(w){c.strokeStyle=k;c.lineWidth=w;c.stroke()}else{c.fillStyle=k;c.fill()}}
function txt(t,x,y,size,col='#ffefd1',a='left',outline='#21182f',weight=800){c.font=weight+' '+size+'px "Dela Decision","Arial Black","Hiragino Kaku Gothic ProN",sans-serif';c.textAlign=a;c.textBaseline='middle';c.lineJoin='round';if(outline){c.strokeStyle=outline;c.lineWidth=Math.max(1.5,size*.115);c.strokeText(t,x,y)}c.fillStyle=col;c.fillText(t,x,y);}
function resize(){dirty=true;}
function fit(){if(!dirty)return;let r=cv.getBoundingClientRect();u=r.width/390;W=r.width;H=r.height/u;dpr=Math.min(2,devicePixelRatio||1);cv.width=Math.max(1,Math.round(r.width*dpr));cv.height=Math.max(1,Math.round(r.height*dpr));base=H*.695;safe=(parseFloat(getComputedStyle(cv.parentNode).getPropertyValue('--run-safe'))||0)/u;dirty=false;}
function sky(n,x,z){let p=cs[n],top=['#f6b493','#182e46','#77538e'][n],middle=['#f6a1a0','#237184','#af729c'][n],baseCol=['#a56791','#112f44','#58325c'][n];let gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,top);gr.addColorStop(.60,middle);gr.addColorStop(1,baseCol);rect(0,0,390,H,gr);
 const im=A['sky'+n];if(im?.naturalWidth){let hh=H*.55,ww=im.naturalWidth/im.naturalHeight*hh*.62,dy=H*.115+z*.10,pos=((x*.15)%ww+ww)%ww;let crop=2;for(let i=-1;i<=2;i++){c.drawImage(im,0,crop,im.naturalWidth,im.naturalHeight-crop*2,i*ww-pos,dy,ww+.8,hh);}
 let upper=c.createLinearGradient(0,dy-1,0,dy+hh*.25);upper.addColorStop(0,top);upper.addColorStop(1,top+'00');rect(0,dy-1,390,hh*.25+2,upper);
 let lower=c.createLinearGradient(0,dy+hh*.77,0,dy+hh+1);lower.addColorStop(0,middle+'00');lower.addColorStop(1,middle);rect(0,dy+hh*.77,390,hh*.23+2,lower);
 }
 // Separate small inked cloud/crystal silhouette band, the far layer moves more slowly than the actual terrain.
 for(let i=Math.floor(x*.09/211)-1;i<Math.floor(x*.09/211)+4;i++){const xx=i*211-x*.09, yy=H*(.15+(((i%3)+3)%3)*.055);if(n!==1){c.save();c.globalAlpha=n===0?.46:.23;const k=n===0?'#fff3c9':'#ffe0cf';pol([[xx-24,yy+11],[xx-9,yy+4],[xx+1,yy+4],[xx+14,yy-7],[xx+29,yy-5],[xx+36,yy+2],[xx+51,yy+3],[xx+67,yy+11],[xx+83,yy+13],[xx+3,yy+16]],k);c.restore();}else{pol([[xx-15,0],[xx+23,0],[xx+45,yy*.55],[xx+15,yy+14],[xx+5,yy*.64]],'#1224395c');}}
 // A separate band of distant architectural silhouettes scrolls at a slower depth.
 let dx=x*.34,cy=base+z*.4;
 for(let i=Math.floor(dx/144)-1;i<=Math.ceil((dx+390)/144)+1;i++){let xx=i*144-dx,seed=(i%5+5)%5,hh=[55,92,127,74,103][seed],k=n===0?'#905b826c':n===1?'#0c284d84':'#37244999';if(n===0){pol([[xx-7,cy],[xx,cy-hh],[xx+40,cy-hh-14],[xx+79,cy-hh],[xx+88,cy]],k);for(let j=1;j<4;j++)rect(xx+j*15,cy-hh+19,6,17,'#f8bc9588');}else if(n===1){pol([[xx,cy],[xx+23,cy-hh],[xx+44,cy-hh-15],[xx+65,cy-hh/2],[xx+88,cy]],k);line(xx+23,cy-hh,xx+44,cy-hh-15,'#82e5f23c',3);}else{pol([[xx,cy],[xx+12,cy-hh],[xx+26,cy-hh-10],[xx+46,cy-hh],[xx+48,cy-hh-42],[xx+55,cy-hh-70],[xx+63,cy-hh-42],[xx+69,cy-hh],[xx+83,cy]],k);}}
}
function surface(t,n,X,Y){let x=X(t.x),y=Y(t.top),p=cs[n],name=['roof','stone','deck'][n];if(x+t.w<0||x>390)return;let left=Math.max(-2,x),right=Math.min(392,x+t.w);c.save();c.beginPath();c.rect(left,y,right-left,Math.max(0,H-y+1));c.clip();
 const i=A[name],tileW=U,th=34;rect(left,y,right-left,H-y,p[2]);
 for(let xx=x+Math.max(0,Math.floor((left-x)/tileW))*tileW;xx<right;xx+=tileW){
  if(i?.naturalWidth){img(name,xx,y,tileW+.6,th);}else strokeTile(xx,y,tileW,th,p);}
 // Dense surface detail stays at the edge. Dark strata beneath it are continuous, staggered, and quieter.
 const yy0=y+th;
 if(H>yy0){let body=c.createLinearGradient(0,yy0,0,H);body.addColorStop(0,p[2]);body.addColorStop(1,n===1?'#061c34':n===2?'#211533':'#3a1e3c');rect(left,yy0,right-left,H-yy0,body);
  if(i?.naturalWidth){let sy=Math.floor(i.naturalHeight*.46),sh=i.naturalHeight-sy;c.save();c.globalAlpha=n===2?.39:.31;let tile=84;for(let iy=0,yy=yy0;yy<H;iy++,yy+=58){let shift=(iy%2)*tile*.50,xx0=x-shift+Math.floor((left-x+shift)/tile)*tile;for(let xx=xx0;xx<right;xx+=tile)c.drawImage(i,0,sy,i.naturalWidth,sh,xx,yy,tile+.7,58.8);}c.restore();}
  for(let k=yy0;k<H;k+=53)line(left,k,right,k,p[4]+'45',1.2);
 }
 rect(left,y,right-left,3,p[3]);rect(left,y+3,right-left,2,'#1e172c');let gr=c.createLinearGradient(0,y+32,0,H);gr.addColorStop(0,'#00000000');gr.addColorStop(1,'#090d286d');rect(left,y+32,right-left,Math.max(0,H-y-32),gr);c.restore();
 if(t.w>U*3&&n===2){const ax=x+U*.65,bx=x+t.w-U*.65;for(let k of [ax,bx])if(k>=-10&&k<400){line(k,y+28,k+18,y+70,'#1f1534',5);line(k,y+28,k+18,y+70,'#e6a85d',1);}}
}
function strokeTile(x,y,w,h,p){rect(x,y,w,h,p[4]);pol([[x+1,y+h],[x+1,y+1],[x+w-1,y+1],[x+w-1,y+5],[x+5,y+5],[x+5,y+h]],p[3]);line(x+w-1,y+4,x+w-1,y+h,p[2],2);}
function drawBlock(b,n,X,Y,t){if(!b.solid)return;let x=X(b.x),y=Y(b.top);if(x+b.w< -10||x>402)return;
 if(b.k==='ground'||b.k==='groundStep'){surface(b,n,X,Y);return;}
 if(b.k==='ledge'){let na=['roof','stone','deck'][n];img(na,x,y,b.w+.6,b.h);rect(x,y,b.w+.4,2,cs[n][3]);return;}
 if(b.k==='gift'&&b.used){c.save();c.globalAlpha=.55;img('brick',x,y,b.w,b.h);c.restore();}else img(b.k,x,y,b.w,b.h);
 if(b.k==='gift'&&!b.used&&motion){let f=.5+.5*Math.sin(t*5+b.x);ell(x+b.w*.54,y+b.h*.37,1.5+f*1.3,1.5+f*1.3,'#fff7bd');}
}
function foe(e,X,Y,now){if(e.gone&&now-e.deadT>.23)return;let x=X(e.x),z=Y(e.z),w=e.w*1.56,h=e.h*1.42,bob=e.spike?0:Math.sin(now*13+e.id)*1.7;if(x< -40||x>430)return;ell(x,z-1,w*.45,3,'#17132e70');if(e.gone){let t=clamp((now-e.deadT)/.23,0,1);h*=1-t*.85;c.save();c.globalAlpha=1-t;}
 img(e.spike?'spike':'enemy',x-w/2,z-h-bob,w,h);if(e.gone)c.restore();}
const cardColors=[['#671b3d','#ffb6c6','#cc3676'],['#073f55','#9aeee6','#11c6c6'],['#312035','#f4a9ff','#a050de'],['#701e27','#fff0b2','#ff7851']];
function card(o,X,Y,now,inFlight=false){let x=X(o.x),y=Y(o.z)+(inFlight?0:Math.sin(now*4.5+o.id)*1.7),w=inFlight?95:101,h=inFlight?38:42,p=cardColors[o.type??2];if(x< -85||x>475)return;
 c.save();c.translate(x,y);if(inFlight)c.rotate(Math.sin(now*23+o.id)*.6);
 pol([[-w/2,-h/2+3],[-w/2+12,-h/2],[w/2-1,-h/2],[w/2+2,h/2-9],[w/2-9,h/2],[-w/2+15,h/2],[-w/2+1,h/2+6],[-w/2,h/2-8]],'#130e23',p[1],1.8);
 pol([[-w/2+5,-h/2+6],[-w/2+14,-h/2+4],[w/2-5,-h/2+4],[w/2-8,h/2-4],[-w/2+5,h/2-5]],p[0]);line(-w/2+10,-h/2+5,w/2-13,-h/2+5,p[2],3);
 pol([[-w/2+5,5],[-w/2+12,2],[-w/2+9,14],[-w/2+3,11]],p[2]);txt(o.label||'アンチ',2,1,Math.min(inFlight?15:16,87/Math.max(3,(o.label||'アンチ').length)),p[1],'center','#190d23',900);
 c.restore();}
function projectiles(s,X,Y){for(const q of s.shots||[]){let trail=q.trail||[],x=X(q.x),y=Y(q.z);if(motion&&trail.length){for(let i=1;i<trail.length;i++){let p=trail[i-1],n=trail[i],f=i/trail.length;line(X(p.x),Y(p.z),X(n.x),Y(n.z),q.hops>=2?'#ffcf7999':'#fa68cca0',3+f*14);line(X(p.x),Y(p.z),X(n.x),Y(n.z),'#fff7c9da',1+f*3);}line(X(trail.at(-1).x),Y(trail.at(-1).z),x,y,'#fff8bc',4);}
 const angle=Math.atan2(-q.vz,q.vx);let dx=Math.cos(angle),dy=Math.sin(angle);if(motion){for(let k=0;k<3;k++){let off=(k-1)*9;line(x-dx*(32+k*8)-dy*off,y-dy*(32+k*8)+dx*off,x-dx*11-dy*off,y-dy*11+dx*off,k===1?'#fff4b1':'#f88fa6',1.8);}}
 if(q.kind==='comment')card({...q,type:q.type??2},X,Y,s.t,true);else{let n=q.kind==='enemy'?(q.spike?'spike':'enemy'):q.kind==='gift'?'gift':'brick',w=62,h=62;c.save();c.translate(x,y);c.rotate(s.t*20+q.id);cont(n,-w/2,-h/2,w,h);c.restore();}
 if(q.hops>0)txt('×'+(q.hops+1),x+19,y-29,14,'#ffe6a0','center','#4a1c47',900);
 }}
function coin(o,X,Y,t){if(o.got)return;let x=X(o.x),y=Y(o.z),r=o.k==='secret'?38:26;if(x< -40||x>430)return;let sx=motion?.56+.44*Math.abs(Math.cos(t*7+o.id*.26)):1;
 if(o.k==='secret'){ell(x,y,r*.55,r*.55,'#ff98be66',1.4);sx=Math.max(.8,sx);}
 cont(o.k==='secret'?'pink':'coin',x-r*sx/2,y-r/2,r*sx,r);}
function man(s,X,Y,now){let x=X(s.x),y=Y(s.z),name='run'+Math.floor(s.runCycle*1.45)%4,z=104,bounce=s.on&&motion?Math.sin(s.runCycle*2)*1.45:0;
 if(s.slam)name='fall';else if(s.wall&&!s.on)name='wall';else if(s.poseT>0){if(s.pose==='vault'||s.pose==='roll'||s.pose==='spin')name='spin';else if(s.pose==='land'||s.pose==='stomp')name='stomp';else if(s.pose==='wall')name='jump';else if(s.pose==='spring')name='jump';}
 if(!s.on&&name.startsWith('run'))name=s.vy>90?'jump':s.vy< -160?'fall':'tuck';if(s.phase==='bubble')name='tuck';if(s.phase==='clear'||s.phase==='won')name='win';
 if(s.slam&&motion){c.save();c.globalAlpha=.75;for(let j=0;j<6;j++){let dx=(j-2.5)*13,dy=(now*290+j*19)%80;line(x+dx,y-z*.74-dy,x+dx*.7,y-z*.40-dy,j%2?'#ffd789':'#fa5a9f',1.7+j*.25);}c.restore();}let im=A[name];if(motion&&s.spinT&&name==='spin'){c.save();c.globalAlpha=.20;cont(name,x-39,y-z-4,66,z);c.restore();}
 if(im?.naturalWidth){let width=z*im.naturalWidth/im.naturalHeight,sy=s.poseT>0&&['land','stomp'].includes(s.pose)?.91:1;
 c.save();c.translate(x,y-bounce);if(s.reverse>0)c.scale(-1,1);
 if(name==='spin'&&motion)c.rotate((s.spinT>0?1-s.spinT/.18:.32)*.15);
 c.drawImage(im,-width*.47,-z*sy,width,z*sy);c.restore();}
 if(s.phase==='bubble'){let r=51;let gg=c.createRadialGradient(x-12,y-60,3,x,y-36,43);gg.addColorStop(0,'#fff5e570');gg.addColorStop(.63,'#a7e8ff13');gg.addColorStop(1,'#f9c5fa64');ell(x,y-34,r,42,gg);ell(x,y-34,r,42,'#e8dcff',2);ell(x-17,y-60,5,2.5,'#fefefe');}
}
function ev(k,d){let t=d.t;after=after.filter(a=>t-a.t<.42);
 const hit=['stomp','enemyBreak','commentBreak','brick','gift','bonk','ricochet'].includes(k);
 if(hit||k==='coin'){let col=k==='ricochet'?'#fff2a3':k==='stomp'||k==='enemyBreak'?'#ff79b7':k==='brick'?'#de7598':k==='commentBreak'?'#ffcd83':k==='coin'?'#ffe37a':'#ffebaf';
 let count=k==='ricochet'?16:k==='brick'?20:k==='enemyBreak'||k==='stomp'?16:k==='commentBreak'?19:k==='coin'?5:7;
 for(let j=0;j<(motion?count:Math.min(4,count));j++){let a=j*2.4+Math.random()*.45,mag=(k==='coin'?42:125)+Math.random()*(k==='ricochet'?245:180);bits.push({t,x:d.x,z:d.z,vx:Math.cos(a)*mag,vz:Math.sin(a)*mag+68,col,life:k==='coin'?.32:.58,brick:k==='brick'&&j<8,rot:a,piece:j%3===0&&(k==='enemyBreak'||k==='commentBreak')?(k==='enemyBreak'?(d.spike?'spike':'enemy'):'card'):null});}
 if(k!=='coin'||d.k==='secret')rings.push({...d,k,col});if(k==='brick'||k==='stomp'||k==='commentBreak'||k==='enemyBreak')recentBreak={...d,k};
 if((k==='stomp'||k==='enemyBreak')&&t-popAt>2){comment={t,msg:'もち  ぶっ飛んだーー！'};popAt=t;}
 }
 if(k==='slam'){rings.push({...d,k,col:'#ffdf93'});after.push({...d,k});}
 if(k==='shock'){rings.push({...d,k,col:'#ffcf73'});impactAt=t;let c0=['もち  きたきた！！','すず  一撃で飛ばしたｗ','ねむポテ  ナイススマッシュ！'];comment={t,msg:c0[Math.floor(t)%3]};}
 if(k==='ricochetLaunch'){rings.push({...d,k,col:'#fff0bb'});}
 if(k==='combo'){comboArt={t,count:d.count};comment={t,msg:d.count>=5?'牛舎  '+d.count+'連鎖！？ すごっ！':'こむぎ  連鎖きたーっ！'};}
 if(k==='land'||k==='jump'||k==='vault'||k==='spin'||k==='wall'||k==='spring'){rings.push({...d,k,col:'#fff3cb'});if(k==='spin'||k==='wall')after.push(d);}
 if(k==='bubble'){comment={t,msg:'すず  まだいけるよ！'};rings.push({...d,k,col:'#dddbff'});}
 if(k==='goal'){goal=d;comment={t,msg:d.earned?'牛舎  最後まで神連鎖！！':'すず  ゴールきた！'};}if(k==='stage'){goal=null;comboArt=null;comment={t,msg:d.stage===1?'ねむポテ  地下コース！':'こむぎ  ラストコース！'};}
 if(bits.length>148)bits.splice(0,bits.length-148);if(rings.length>24)rings.splice(0,rings.length-24);
}
function fx(s,X,Y){for(let b of bits){let d=s.t-b.t;if(d<0||d>b.life)continue;let x=X(b.x+b.vx*d),y=Y(b.z+b.vz*d-290*d*d),a=clamp((b.life-d)*5,0,1);c.save();c.globalAlpha=a;c.translate(x,y);c.rotate(b.rot+d*8);
 if(b.piece&&b.piece!=='card'){let i=A[b.piece];if(i?.naturalWidth){let w=i.naturalWidth/2,h=i.naturalHeight/2;c.drawImage(i,w*(Math.floor(b.rot*4)%2+2)%2,h*(Math.floor(b.rot*3)%2+2)%2,w,h,-10,-9,20,18);}}else if(b.piece==='card'){pol([[-11,-7],[9,-7],[12,4],[-7,9]],'#25142b','#ffcf8f',1.5);}else if(b.brick){let i=A.brick;if(i?.naturalWidth){let w=i.naturalWidth/3,h=i.naturalHeight/3;c.drawImage(i,w*((Math.floor(b.rot*4)%3+3)%3),h*((Math.floor(b.rot*3)%3+3)%3),w,h,-7,-6,14,12);}}else{pol([[0,-5],[2,-1],[6,0],[2,2],[0,6],[-2,1],[-6,0],[-2,-1]],b.col);}c.restore();}
 for(let b of rings){let d=s.t-b.t;if(d<0||d>(b.k==='shock'?.60:.42))continue;let p=d/(b.k==='shock'?.60:.42),x=X(b.x),y=Y(b.z);c.save();c.globalAlpha=1-p;
 if(b.k==='shock'){let rr=b.radius||112,rd=12+rr*Math.min(1,p*2.1);c.globalAlpha=Math.max(0,1-p);ell(x,y,rd,9+rd*.24,'#ff5e9c',9*(1-p)+1);ell(x,y,rd,7+rd*.22,'#fff4b8',3.3*(1-p)+.6);
 if(p<.44){let k=150+95*p;cont('impactArt',x-k/2,y-k*.72,k,k);for(let j=0;j<13;j++){let a=j*TAU/13,dx=Math.cos(a),dy=Math.sin(a);line(x+dx*21,y+dy*17,x+dx*(42+rd*.58),y+dy*(35+rd*.45),j%2?'#fff3a6':'#f952ad',2.8*(1-p));}}
 }else if(b.k==='slam'){for(let j=0;j<7;j++){let dx=(j-3)*12;line(x+dx,y-22-(p*95),x+dx*.5,y+20+p*20,j%2?'#fff5c5':'#fc72bc',2.2);}}
 else if(['brick','stomp','gift','bonk','ricochet','enemyBreak','commentBreak'].includes(b.k)){let a=14+68*p;if(p<.3&&b.k!=='bonk'&&b.k!=='gift'){let k=b.k==='ricochet'?112:88;cont('impactArt',x-k/2,y-k/2,k,k);}for(let j=0;j<10;j++){let v=j*TAU/10,dx=Math.cos(v),dy=Math.sin(v);line(x+dx*a*.35,y+dy*a*.35,x+dx*a,y+dy*a,j%2?b.col:'#fff6bc',2.5*(1-p)+.8);}ell(x,y,8+22*p,8+19*p,b.col,1.7);}
 else if(b.k==='jump'||b.k==='land'||b.k==='vault'){ell(x,y,5+p*30,3+p*9,b.col,2*(1-p)+.4);}
 else{ell(x,y,6+30*p,6+23*p,b.col,2.2*(1-p)+.4);}c.restore();}
 if(recentBreak&&s.t-recentBreak.t<.55){let p=s.t-recentBreak.t,xx=X(recentBreak.x),yy=Y(recentBreak.z)-29-26*p;c.save();c.globalAlpha=Math.min(1,(.55-p)*7);c.translate(clamp(xx,48,342),yy);c.rotate(-.10);txt(recentBreak.k==='stomp'||recentBreak.k==='enemyBreak'?'+4':recentBreak.k==='commentBreak'?'BLOCK!':'CRACK!',0,0,17,'#fff1c3','center','#412238');c.restore();}}
function hud(s,w){let yy=safe+20;rect(0,0,390,safe+55,'#29193224');txt('0'+(s.stage+1),13,yy,22,'#ffebba');txt('/ 03',48,yy+1,11,'#fff6dc');txt(g.Run225.NAMES[s.stage],13,yy+25,11,'#ffeed1','left','#38233b',700);
 // Timer in the centre, collectible count and tiny bubble icons to its right.
 txt(Math.ceil(s.clock).toString().padStart(2,'0'),197,yy+5,26,s.clock<15?'#ff7b91':'#fff5cd','center');txt('TIME',196,yy+26,10,'#ffebd2','center');
 cont('coin',246,yy-8,24,25);txt(String(s.coins),273,yy+4,18,'#ffe9aa');for(let i=0;i<2;i++){ell(246+i*16,yy+30,6,6,i<s.bubbles?'#a8defc':'#151d39',1.5);if(i<s.bubbles)ell(244+i*16,yy+28,2,2,'#fffdf4');}for(let i=0;i<3;i++){c.save();c.globalAlpha=i<s.stagePinks?1:.24;cont('pink',286+15*i,yy+22,14,14);c.restore();}
 let l=12,total=132;rect(l,yy+40,318,3,'#19172b86');rect(l,yy+40,318*((s.stage+s.x/w.end)/3),3,'#fbc85f');
 let yy2=yy+65;pol([[0,yy2-12],[220,yy2-12],[205,yy2+13],[0,yy2+13]],'#20142be9','#ef9fbb',1.1);ell(13,yy2,4,4,'#ff587f');txt('LIVE',24,yy2,11,'#ffe2b5','left','#301a3b');txt('同接 '+s.fans.toLocaleString()+' 人',74,yy2,14,'#fff3e2','left','#20152b');if(comment&&s.t-comment.t<2.1){let wid=Math.min(264,Math.max(133,comment.msg.length*13+14));pol([[390-wid,yy2+19],[390,yy2+19],[390,yy2+45],[390-wid+13,yy2+45]],'#24182ce9','#eaafc8',1);txt(comment.msg,383,yy2+32,12.5,'#fff3db','right','#301d40');}if(s.chain>0&&s.chainUntil>s.t){c.save();c.translate(390-73,yy2+78);c.rotate(-.07);cont('plateArt',-66,-25,132,49);txt(s.chain+' HIT',0,1,24,'#fff0b9','center','#421a43',900);c.restore();}
}
function render(e){fit();let s=e.s,w=e.world,d=lastT===-1?.016:clamp(s.t-lastT,0,.15);lastT=s.t;let reset=lastStage!==s.stage;if(reset){cam=0;lx=0;lastStage=s.stage;bits=[];rings=[];after=[];recentBreak=null;}
 let goalY=0;for(let a of w.solid){if(a.k==='ground'&&a.x<s.x&&s.x<a.x+a.w)goalY=Math.max(-40,a.top*.55);}
 goalY=Math.max(goalY,(s.z-100)*.72);goalY=clamp(goalY,-40,145);cam+=(goalY-cam)*(reset?1:Math.min(1,d*5.4));
 let goalX=Math.max(0,s.x-98);if(s.phase==='bubble')goalX=Math.max(0,s.x-102);lx+=(goalX-lx)*(reset?1:Math.min(1,d*13));if(s.x-lx>165)lx=s.x-165;
 const X=x=>x-lx,Y=z=>base-z+cam,mul=u*dpr;c.setTransform(mul,0,0,mul,0,0);sky(s.stage,lx,cam);
 // The low region is genuinely a pit: sky/cliffs remain visible, no hidden safety deck.
 const p=cs[s.stage];if(s.stage===1){let q=c.createLinearGradient(0,H*.83,0,H);q.addColorStop(0,'#14283600');q.addColorStop(1,'#061a37');rect(0,H*.83,390,H*.17,q);for(let j=0;j<10;j++){let x=((j*71-lx*.7)%450+450)%450-30;pol([[x,H],[x+19,H*.87],[x+33,H*.83],[x+42,H]],'#19465c');}}
 for(let a of w.solid){if(a.x+a.w<lx-2)continue;if(a.x>lx+398)break;drawBlock(a,s.stage,X,Y,s.t);}
 for(let o of w.pads){let x=X(o.x),y=Y(o.z);if(x< -40||x>430)continue;img('spring',x-20,y-15,40,16);if(o.k==='pause'){rect(x-5,y-14,3,8,'#fff7dd');rect(x+2,y-14,3,8,'#fff7dd');}}
 for(let co of w.targets||[]){if(!co.gone)card(co,X,Y,s.t);}for(let o of w.coins){if(o.x<lx-42)continue;if(o.x>lx+430)break;coin(o,X,Y,s.t);}for(let o of w.foes)foe(o,X,Y,s.t);
 const fx1=X(w.end-U*1.35),ground=w.solid.filter(a=>a.k==='ground'&&a.x<w.end-56&&a.x+a.w>w.end-56).at(-1)?.top||0;if(fx1<445){img('flag',fx1-19,Y(ground)-180,64,180);if(s.phase==='clear'||s.phase==='won')ell(fx1+6,Y(ground)-148,22,22,'#ffdaa44e');}
 if(s.phase==='run'&&s.on&&!s.wall){ell(X(s.x),Y(s.z),25,4.6,'#26142f55');if(motion){for(let j=0;j<3;j++){let dx=(s.t*70+j*7)%24;ell(X(s.x)-16-dx,Y(s.z)-1-dx*.09,3.2-dx*.055,1.25,'#fff2ba99');}}}
 // Near-surface speed streaks give horizontal momentum without camera distortion.
 if(motion&&s.on&&s.vx>0){for(let j=0;j<5;j++){let dx=(s.t*240+j*19)%92,x=X(s.x)-13-dx,y=Y(s.z)-2-(j%3)*5;line(x-dx*.28,y,x,y,j%2?'#fff4bd99':'#ff9fc5bb',1.7+(j%3));}}
 man(s,X,Y,s.t);projectiles(s,X,Y);fx(s,X,Y);
 if(comboArt&&s.t-comboArt.t<.58){let t=(s.t-comboArt.t)/.58,k=1+.12*(1-t);c.save();c.translate(194,H*.285);c.rotate(-.105);c.scale(k,k);c.globalAlpha=Math.min(1,(1-t)*5);cont('crashArt',-125,-60,250,119);txt(comboArt.count+' CHAIN!',0,54,32,'#ffefb4','center','#3d1744',900);c.restore();}

 // At the first mandatory jump, the coin arc and an attached guide show what to do, not an extra button.
 if(!s.stage&&s.x<940&&s.x>595&&s.phase==='run'&&s.bubbles===2){let x=X(20*U)-18,y=Y(13);if(x>32&&x<370){pol([[x-44,y-42],[x+30,y-42],[x+26,y-20],[x+6,y-20],[x,y-13],[x-9,y-20],[x-47,y-20]],'#3a173b','#fce4bf',1.3);txt('長押し',x-9,y-30,13,'#ffebcd','center');}}
 hud(s,w);if(s.t<9.5&&s.phase==='run'&&s.slams===0){let msg=s.t<2.8?'タップでジャンプ　長押しで高く':'空中でもう一度タップ！';let yy=H*.89;pol([[18,yy-22],[372,yy-22],[360,yy+20],[6,yy+20]],'#25192eea','#eac18b',1.2);txt(msg,190,yy-3,18,'#fff1c7','center','#2a1933');if(s.t>=2.8)txt('踏みつけでコメント連鎖',190,yy+14,12,'#ffaccd','center','#2b192f');}
 if(s.phase==='bubble'&&s.bubbleT>.83){txt('タップで復帰！',195,base-125,22,'#fff4df','center');}
 if(s.phase==='clear'||s.phase==='won'){let a=clamp(s.phaseT/.16,0,1);c.save();c.globalAlpha=a;for(let i=0;i<24;i++){let t=s.phaseT,r=40+(i%8)*17,v=i*2.399,x=196+Math.sin(v)*r*t,y=H*.30+Math.cos(v)*r*t+55*t*t;c.save();c.translate(x,y);c.rotate(v+t);rect(-2,-5,4,10,i%2?'#ffd477':'#ff559e');c.restore();}if(s.phase==='won'){let h=H*.41;cont('finishArt',42,H*.20,306,152);if(goal?.earned){c.save();c.globalAlpha=Math.min(1,s.phaseT*6);cont('giantArt',65,H*.43,260,h);c.restore();txt('FEVER FINISH!',195,H*.43,30,'#fff0bc','center','#4c1945',900);}else txt('ALL CLEAR!',195,H*.42,32,'#fff2c2','center','#502345',900);txt(s.peakChain+' MAX CHAIN  /  '+s.coins+' HEART',195,H*.36,17,'#ffeac2','center','#3a163d');}else{txt('COURSE CLEAR!',195,H*.32,34,'#fff2c2','center','#502345',900);txt(s.flagHeight>2?'NICE FLAG!':'GOAL + '+(5+s.flagHeight*5),195,H*.32+38,18,'#ff9dc8','center');}c.restore();}
 if(s.phase==='lost'){txt('GAME OVER',195,H*.40,34,'#ffd5cf','center','#361629',900);}
 bits=bits.filter(b=>s.t-b.t<b.life);rings=rings.filter(b=>s.t-b.t<.63);
}
return{resize,render,ev};}
g.Run225Draw={init,preload,A};})(window);

