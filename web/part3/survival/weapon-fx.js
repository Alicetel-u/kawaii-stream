(function(make){
 const api=make(typeof module==='object'?require('./simulation.js'):window.Survival);
 if(typeof module==='object')module.exports=api;else window.WeaponFX=api;
})(function(sim){
 const STYLES=[
  {ink:'#ff388e',lit:'#fff0d2',trail:6,life:.39},
  {ink:'#bb56ff',lit:'#f8d5ff',trail:9,life:.48},
  {ink:'#ffbc36',lit:'#fff1c3',trail:13,life:.56}
 ];
 const get=match=>({...STYLES[match-1]||STYLES[0],...sim.orbitConfig(match)});
 const orbit=sim.orbitPoints;
 function lightning(c,x1,y1,x2,y2,shade,q,wide,seed=0){
  const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
  if(len<.5)return;
  const nx=-dy/len,ny=dx/len;
  c.beginPath();c.moveTo(x1,y1);
  const jumps=Math.max(3,Math.min(6,Math.round(len/19)));
  for(let i=1;i<jumps;i++){
   const k=(i%2===0?1:-1)*(5+Math.sin(seed+i*2)*4)*wide;
   c.lineTo(x1+dx*i/jumps+nx*k,y1+dy*i/jumps+ny*k);
  }
  c.lineTo(x2,y2);c.lineJoin='round';c.lineCap='round';
  c.globalAlpha=q*.52;c.strokeStyle=shade;c.lineWidth=10*wide;c.stroke();
  c.globalAlpha=q*.96;c.strokeStyle=shade;c.lineWidth=4.1*wide;c.stroke();
  c.strokeStyle='#fff3df';c.lineWidth=1.45*wide;c.stroke();
 }
 function drawOrbit(c,p,match,t,img,front,reduced=false,lv=null,over=0){
  const k={...get(match),...sim.orbitConfig(match,lv,over)},points=orbit(match,p.x,p.y,t,lv,over);
  if(!front&&!reduced){
   c.save();c.translate(p.x,p.y);c.scale(1,.72);c.rotate(t*.56);
   c.strokeStyle=k.ink;c.lineWidth=1.2;c.globalAlpha=.47;
   for(let i=0;i<k.n+1;i++){const a=i*Math.PI*2/(k.n+1);c.beginPath();c.arc(0,0,k.r,a,a+.35);c.stroke();}
   c.restore();
  }
  for(const v of points){
   if((v.y>=p.y)!==front)continue;
   c.save();
   if(!reduced){
    for(let j=k.trail;j>=1;j--){
     const a=v.a-j*.102,x=p.x+Math.cos(a)*k.r,y=p.y+Math.sin(a)*k.r*.72;
     c.globalAlpha=(1-j/(k.trail+1))*.7;c.fillStyle=j>2?k.ink:k.lit;
     const d=1.4+(1-j/(k.trail+1))*3.2;
     c.fillRect(x-d/2,y-d/2,d,d);
    }
   }
   c.translate(v.x,v.y);c.rotate(v.a+1.16);c.globalAlpha=1;
   const w=k.size;
   if(img.complete&&img.naturalWidth){const h=w*img.naturalHeight/img.naturalWidth;c.drawImage(img,-w/2,-h/2,w,h);}
   else{c.fillStyle=k.ink;c.fillRect(-4,-4,8,8);}
   c.restore();
  }
 }
 function drawVolley(c,v,img,reduced=false){
  const match=v.match||1,k=get(match),q=Math.max(0,v.life/v.max),t=1-q;
  const start={x:v.x,y:v.y},ends=v.hits, glow=Math.min(1,q*1.85);
  if(!ends.length||q<=0)return;
  const first=ends[0];
  c.save();
  if(v.mode==='orb'){
   drawImpact(c,img,first,match===3?67:50,glow*.83,Math.atan2(first.y-start.y,first.x-start.x));
   c.globalAlpha=q*.72;c.strokeStyle=k.lit;c.lineWidth=2;
   c.beginPath();c.arc(start.x,start.y,Math.min(v.range,10+t*11),Math.PI*.13,Math.PI*1.58);c.stroke();
  }else if(v.mode==='chain'){
   let from=start;
   for(const [i,e] of ends.entries()){
    const per=Math.max(0,1-Math.max(0,t-i*.025));
    lightning(c,from.x,from.y,e.x,e.y,match===3?'#e48aff':'#a96bff',per*glow,reduced?.65:1.22,v.clock+i);
    drawImpact(c,img,e,81+30*t,glow*.85,Math.atan2(e.y-from.y,e.x-from.x));
    from=e;
   }
  }else{
   for(const e of ends)drawImpact(c,img,e,v.mode==='nova'?104:63,glow*.69,Math.atan2(e.y-start.y,e.x-start.x));
  }
  c.restore();
 }
 function drawSlash(c,a,reduced){
  const k=get(a.rank),q=a.life/a.max,ang=a.angle,half=a.half,r=a.range;
  c.save();c.translate(a.x,a.y);
  c.beginPath();c.moveTo(0,0);c.arc(0,0,r,ang-half,ang+half);c.closePath();
  // This exact sector is also the weapon hitbox. Trails are clipped to it.
  c.save();c.clip();
  c.fillStyle=k.ink;c.globalAlpha=q*(a.rank===3?.25:.16);c.fill();
  for(let i=0;i<(reduced?1:a.rank+1);i++){
   c.beginPath();
   c.arc(0,0,r-3-i*(8+3*(1-q)),ang-half,ang+half);
   c.globalAlpha=q*(i?.55:.88);c.strokeStyle=i%2?k.ink:k.lit;
   c.lineWidth=i?4:7;c.stroke();
  }
  if(!reduced&&a.rank>1){
   for(let i=1;i<=5+a.rank*2;i++){
    const theta=ang-half+i*half*2/(6+a.rank*2),rr=r-15-(i%3)*7;
    c.globalAlpha=q*.80;c.strokeStyle=i%2?k.lit:k.ink;c.lineWidth=2;
    c.beginPath();c.moveTo(Math.cos(theta)*(rr-14),Math.sin(theta)*(rr-14));c.lineTo(Math.cos(theta)*rr,Math.sin(theta)*rr);c.stroke();
   }
  }
  c.restore();c.restore();
 }
 function drawNova(c,a,reduced){
  const p=a.r/a.max;
  c.save();c.translate(a.x,a.y);
  c.globalAlpha=.62-p*.26;c.fillStyle='#ffc94d';c.beginPath();c.arc(0,0,a.r,0,Math.PI*2);c.globalAlpha=.12;c.fill();
  c.globalAlpha=.94-p*.17;c.lineWidth=reduced?2.8:6.5;c.strokeStyle=a.echo?'#ff8bcf':'#ffdf77';
  c.beginPath();c.arc(0,0,a.r,0,Math.PI*2);c.stroke();
  if(!reduced){
   c.globalAlpha=.46;c.lineWidth=2.8;c.strokeStyle='#ff79ba';c.beginPath();c.arc(0,0,Math.max(2,a.r-15),0,Math.PI*2);c.stroke();
   for(let i=0;i<12;i++){
    const theta=i*Math.PI/6, x=Math.cos(theta),y=Math.sin(theta),s=Math.max(0,a.r-27);
    c.strokeStyle=i%2?'#fff3ae':'#ff90c9';c.beginPath();c.moveTo(x*s,y*s);c.lineTo(x*a.r,y*a.r);c.stroke();
   }
  }
  c.restore();
 }
 function drawImpact(c,img,e,w,q,a){
  if(!img?.complete||!img.naturalWidth)return;
  c.save();c.translate(e.x,e.y);c.rotate(a);c.globalAlpha=q;
  const h=w*img.naturalHeight/img.naturalWidth;c.drawImage(img,-w/2,-h/2,w,h);c.restore();
 }
 return {get,orbit,drawOrbit,drawVolley,drawSlash,drawNova};
});
