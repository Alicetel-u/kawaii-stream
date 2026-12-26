/* rev223: a full-height illustrated stadium with a projected, collision-accurate toy surface.
   HUD sits over the stands, never in the pitch lane. Render silver balls and actors in pixels rather than stretching them with the field. */
window.DiamondDraw222=canvas=>{
 const c=canvas.getContext('2d'),D=window.Diamond222,PI=Math.PI,clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
 let W=390,H=844,ratio=1,dirty=true,staticDirty=true;const plate=document.createElement('canvas');
 function asset(file){let i=new Image();i.onload=()=>staticDirty=true;i.src='diamond222/'+file;return i}
 const art=asset('stadium223.webp'),batImg=asset('batter223.webp'),armImg=asset('pitcher223.webp'),batFollow=asset('swing223.webp'),armFollow=asset('throw223.webp');
 const X=x=>x*W/390,cx=()=>W/390;
 function Y(x,y){const f=66+((x-195)/174)**2*81,wall=.273+Math.pow(Math.abs(x-195)/195,1.8)*.060;return H*(wall+(y-f)/(390-f)*(.812-wall))}
 function pos(x,y,z=0){return [X(x),Y(x,y)-z*.70*cx()]}
 function oval(q,x,y,rx,ry,ink){q.fillStyle=ink;q.beginPath();q.ellipse(x,y,Math.max(.12,rx),Math.max(.12,ry),0,0,2*PI);q.fill();}
 function path(q,p,fill,stroke,width=1){q.beginPath();p.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.closePath();if(fill){q.fillStyle=fill;q.fill()}if(stroke){q.lineWidth=width;q.strokeStyle=stroke;q.stroke()}}
 function stroke(q,p,col,width){q.beginPath();p.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.lineWidth=width;q.strokeStyle=col;q.stroke();}
 function star(q,x,y,r,col){const p=[];for(let i=0;i<8;i++){const a=i*PI/4,rr=i%2?r*.2:r;p.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr]);}path(q,p,col)}
 function txt(q,str,x,y,size,col,border=0){q.save();q.font='italic 1000 '+size+'px "Arial Black",Arial,sans-serif';q.textAlign='center';q.textBaseline='middle';q.lineJoin='round';if(border){q.strokeStyle='#151423';q.lineWidth=border;q.strokeText(str,x,y)}q.fillStyle=col;q.fillText(str,x,y);q.restore()}
 function bead(q,x,y,r){const g=q.createRadialGradient(x-r*.33,y-r*.51,0,x,y,r);for(const [v,b] of [[0,'#fff'],[.21,'#ffffff'],[.39,'#d3f8ff'],[.49,'#9ab8c8'],[.52,'#334356'],[.63,'#253645'],[.78,'#8c9aa6'],[.9,'#f9efe2'],[1,'#655665']])g.addColorStop(v,b);oval(q,x,y,r+1.6*cx(),r+1.6*cx(),'#162431');oval(q,x,y,r,r,g);star(q,x-r*.34,y-r*.45,.32*r,'#fff')}
 function cow(q,x,y,w,flip=false){q.save();q.translate(x,y);let v=w/38;q.scale(flip?-v:v,v);oval(q,0,1,19,6,'#04121caf');oval(q,0,0,16,4,'#d19c5d');
  path(q,[[-13,-2],[-10,-15],[8,-15],[13,-2]],'#11283a','#16171e',2);path(q,[[-10,-4],[-7,-17],[4,-17],[7,-5]],'#64cbd2');path(q,[[-13,-22],[-20,-29],[-15,-30],[-9,-27],[-5,-29],[4,-29],[11,-25],[18,-28],[19,-23],[12,-19],[10,-12],[1,-10],[-11,-13]],'#fff0d9','#151927',1.8);path(q,[[-12,-25],[-13,-29],[-11,-33],[-7,-26]],'#ffd57e','#161827',1);path(q,[[9,-24],[10,-32],[13,-30],[12,-25]],'#ffd57e','#161827',1);oval(q,-6,-22,3.8,4.2,'#212636');oval(q,5,-22,1.7,1.9,'#212636');oval(q,-1,-16.5,7.5,3.6,'#e4939d');oval(q,-4,-17,.9,.7,'#38323e');oval(q,2,-17,.9,.7,'#38323e');q.restore()}
 function board(){staticDirty=false;plate.width=canvas.width;plate.height=canvas.height;const q=plate.getContext('2d');q.setTransform(ratio,0,0,ratio,0,0);const sc=cx();
   if(art.naturalWidth)q.drawImage(art,0,0,W,H);else{q.fillStyle='#123e40';q.fillRect(0,0,W,H);}
   for(const [i,p] of D.pegs.entries()){const [x,y]=pos(p.x,p.y);cow(q,x,y,sc*(i>1?20:23),i%2===0)}
   for(const h of D.holes){const [x,y]=pos(h.x,h.y),r=h.r*sc;
    oval(q,x,y+2*sc,r+3*sc,r*.65+3*sc,'#071e28af');const g=q.createLinearGradient(x,y-r*.8,x,y+r*.8);g.addColorStop(0,'#6d5867');g.addColorStop(.33,'#ffda8d');g.addColorStop(.6,'#9a5b58');g.addColorStop(1,'#fff1c5');oval(q,x,y,r+1.3*sc,r*.65+1.5*sc,g);oval(q,x,y,r*.95,r*.56,'#152032');oval(q,x,y+2*sc,r*.80,r*.35,'#080d1c');txt(q,h.b+'B',x,y-r*.84-3*sc,11*sc,'#ffe7ad',3.2*sc);}
   // A real spring launch trough and an engraved strike ring line up with the displayed silver ball.
   const [mx,my]=pos(195,237);oval(q,mx,my+1,19*sc,6*sc,'#09202899');oval(q,mx,my,13*sc,4.5*sc,'#efc8a4');oval(q,mx,my,10*sc,2.8*sc,'#2f3341');
 }
 function fit(){if(!dirty)return;dirty=false;let r=canvas.getBoundingClientRect();W=Math.max(1,r.width);H=Math.max(1,r.height);ratio=Math.min(2.4,devicePixelRatio||1);canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio);staticDirty=true;}
 function actor(q,img,x,y,height,tilt=0,zoom=1,mirror=false){
   if(!img.naturalWidth)return;const w=height*img.naturalWidth/img.naturalHeight;oval(q,x+2,y+1,w*.36,4*cx(),'#10182492');q.save();q.translate(x,y);q.rotate(tilt);q.scale(mirror?-zoom:zoom,zoom);q.drawImage(img,-w/2,-height,w,height);q.restore();
 }
 function draw(s,fx,history,{reduced,hold}){
   fit();if(staticDirty)board();c.setTransform(1,0,0,1,0,0);c.drawImage(plate,0,0);c.setTransform(ratio,0,0,ratio,0,0);let sc=cx(),bat=!!(s.half%2),[hx,hy]=pos(195,390),[mx,my]=pos(195,237);const b=s.ball;
   const age=s.clock-(s.contactAt??-20),swing=s.swing>=0?s.clock-s.swing:10,p=s.phase==='pitch'?s.t/s.span:0;
   const firstSwing=swing>=0&&swing<.43?Math.sin(swing/.43*PI):0,throwPos=s.phase==='pitch'&&s.t<.4?Math.sin(s.t/.4*PI):0;
   // Plate markers sit on the art's actual printed bases.
   for(let k=0;k<3;k++)if(s.bases&(1<<k)){let x=[W*.816,W*.50,W*.184][k],y=H*[.628,.530,.628][k];oval(c,x,y,7*sc,4*sc,'#20212a');path(c,[[x,y-12*sc],[x+5*sc,y-8*sc],[x,y-4*sc],[x-5*sc,y-8*sc]],'#ffcf60','#331b2b',sc);}
   if(!bat){actor(c,throwPos>.08&&armFollow.naturalWidth?armFollow:armImg,mx+sc*(53-13*throwPos),my+3*sc,Math.min(152*sc,H*.195),reduced?0:(-.14*throwPos+.045*hold),1+hold*.045);cow(c,hx-32*sc,hy+2*sc,39*sc,true);}
   else{cow(c,mx+23*sc,my+2*sc,30*sc);actor(c,firstSwing>.06&&batFollow.naturalWidth?batFollow:batImg,hx-sc*(60-12*firstSwing),hy+sc*9,Math.min(178*sc,H*.235),reduced?0:.17*firstSwing);}
   if(bat&&(s.phase==='ready'||s.phase==='pitch')&&!s.hidden){
    const active=p>=.785&&p<=1.18,l=r=>sc*r,rx=active?23:Math.max(25,44-18*p);
    c.save();c.lineWidth=l(active?3:1.8);c.strokeStyle=active?'#fff1a7':'rgba(255,242,219,.76)';c.beginPath();c.ellipse(hx,hy,rx*sc,rx*.38*sc,0,0,2*PI);c.stroke();c.restore();
    if(active){star(c,hx+sc*30,hy,6*sc,'#ffc65e');star(c,hx-sc*30,hy,6*sc,'#ffc65e');}}
   if(!bat&&hold>0){c.lineWidth=sc*4;c.beginPath();c.arc(mx,my,19*sc,-PI/2,-PI/2+2*PI*hold);c.strokeStyle=hold>.97?'#ff69aa':hold>.40?'#7df4dc':'#ffe196';c.stroke();}
   if(s.hidden&&s.phase==='pitch'){const [x,y]=pos(195,375);oval(c,x,y,13*sc,6*sc,'#111421');stroke(c,[[x-14*sc,y-4*sc],[x+14*sc,y-4*sc]],'#edd7bb',sc);}
   if(!reduced&&swing<.29){const u=swing/.29;c.save();c.globalAlpha=Math.min(1,1.8*(1-u));for(let i=0;i<3;i++){c.beginPath();c.ellipse(hx-12*sc,hy-14*sc,(42+i*5)*sc,(12+i*3)*sc,-.17,-PI*.9+u*1.2,PI*.45+u*.7);c.lineWidth=(4-i)*sc;c.strokeStyle=['#ffc769','#ff3885','#fff5d9'][i];c.stroke();}c.restore();}
   if(b&&!s.hidden){let [x,y]=pos(b.x,b.y,b.z),rad=sc*(s.phase==='field'?9.2:10.1);if(s.phase==='pitch')rad*=.82+.18*Math.min(p,1);
    oval(c,x,Y(b.x,b.y)+2*sc,rad*.94,rad*.32,'#0718198f');
    if(!reduced&&s.phase==='field'&&history.length>1){let tr=history.map(v=>pos(v.x,v.rawY??v.y,v.z||0));c.lineCap='round';for(let i=1;i<tr.length;i++){let k=i/tr.length;c.globalAlpha=k*.78;stroke(c,[tr[i-1],tr[i]],'#ff2678',(3+12*k)*sc);stroke(c,[tr[i-1],tr[i]],'#fff3a2',(1+5*k)*sc);}c.globalAlpha=1;}
    bead(c,x,y,rad);}
   if(!reduced&&age>=0&&age<.27){const u=age/.27;c.save();c.translate(hx,hy-6*sc);c.globalAlpha=Math.min(1,(1-u)*1.7);
    for(let i=0;i<14;i++){const a=i*PI/7+.14,r=(17+u*43)*sc,L=(i%3===0?34:16)*(1-u*.35)*sc,w=(i%3===0?5:3)*sc;
     path(c,[[Math.cos(a)*r-Math.sin(a)*w,Math.sin(a)*r+Math.cos(a)*w],[Math.cos(a)*(r+L),Math.sin(a)*(r+L)],[Math.cos(a)*r+Math.sin(a)*w,Math.sin(a)*r-Math.cos(a)*w]],i%2?'#fff4b8':'#ff448c');}
    c.restore();}
   if(!reduced)for(let f of fx){const u=f.life/f.total,[x,y]=pos(f.x,f.y);c.globalAlpha=Math.max(0,Math.min(1,u*1.6));if(f.ring){c.beginPath();c.ellipse(x,y,sc*(4+(1-u)*39),sc*(3+(1-u)*17),0,0,PI*2);c.lineWidth=(.5+u*3)*sc;c.strokeStyle=f.col;c.stroke();}else star(c,x,y,sc*(1+u*f.size),f.col);}c.globalAlpha=1;
 }return{draw,resize(){dirty=true}};
};
