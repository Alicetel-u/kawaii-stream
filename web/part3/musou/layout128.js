/* Presentation-only spacing. Coordinates used by the simulation never move. */
((make)=>{
 const api=make();if(typeof module!=='undefined'&&module.exports)module.exports=api;else window.musouLayout128=api;
})(()=>{
 const intersects=(a,b)=>Math.abs(a.x-b.x)<(a.w+b.w)/2&&Math.abs(a.y-b.y)<(a.h+b.h)/2;
 const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
 const clampRect=(r,b)=>({...r,x:clamp(r.x,b.left+r.w/2,b.right-r.w/2),y:clamp(r.y,b.top+r.h/2,b.bottom-r.h/2)});
 const dist=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
 function packEnemies(items,b,reserved,previous){
  const occupied=[...reserved],out=new Map();
  function tryOne(item,scale,global){
   // Rotation, knock-back flash, and stroke are inside these padded boxes.
   const r={x:item.x,y:item.y,w:item.w*scale,h:item.h*scale,scale};
   const last=previous.get(item.id);
   if(last&&last.scale===scale){
    const hold=clampRect({...r,x:item.x+last.x-last.originX,y:item.y+last.y-last.originY},b);
    if(occupied.every(o=>!intersects(o,hold)))return hold;
   }
   const candidate=place(r,b,occupied,last?.scale===scale?last:null,102,true);
   if(candidate||!global)return candidate;
   // Search across the arena only for a crowded, otherwise unplaceable card.
   let best=null,score=Infinity;
   for(let y=b.top+r.h/2;y<=b.bottom-r.h/2;y+=11)for(let x=b.left+r.w/2;x<=b.right-r.w/2;x+=11){
    const p={...r,x,y},d=dist(p,r);
    if(d<score&&occupied.every(o=>!intersects(o,p))){best=p;score=d;}
   }
   return best;
  }
  for(const item of items){
   let next=null;
   for(const scale of [1,.94,.87,.78,.68,.58,.48]){
    next=tryOne(item,scale,scale<.94);
    if(next)break;
   }
   if(!next)break;
   Object.assign(next,{originX:item.x,originY:item.y,id:item.id});
   occupied.push(next);out.set(item.id,next);
  }
  if(out.size===items.length)return {placements:out,occupied};
  // Extremely short viewports can exhaust local space with all 30 labels.
  // Repack into the nearest available grid cell for every card, never dropping
  // an enemy or drawing labels on top of one another.
  const pool=items.slice(),keep=[...reserved];
  out.clear();occupied.splice(reserved.length);
  // Keep the boss full-size whenever possible, even during fallback.
  const big=pool[0]?.w>180?pool.shift():null;
  if(big){
   const p=place({...big,scale:1},b,keep,null,250,true);
   if(p){Object.assign(p,{originX:big.x,originY:big.y});keep.push(p);occupied.push(p);out.set(big.id,p);}
   else pool.unshift(big);
  }
  const widest=Math.max(1,...pool.map(p=>p.w)),highest=Math.max(1,...pool.map(p=>p.h));
  let best=null;
  for(let cols=3;cols<=7;cols++)for(let rows=5;rows<=15;rows++){
   const cw=(b.right-b.left)/cols,ch=(b.bottom-b.top)/rows;
   const scale=Math.min((cw-4)/widest,(ch-4)/highest);
   if(best&&best.scale>=scale)continue;
   const cells=[];
   for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
    const r={x:b.left+(col+.5)*cw,y:b.top+(row+.5)*ch,w:cw,h:ch};
    if(keep.every(z=>!intersects(r,z)))cells.push(r);
   }
   if(cells.length>=pool.length)best={cells,scale};
  }
  if(!best)throw new Error('Battle display grid capacity exceeded');
  for(const item of pool){
   best.cells.sort((a,c)=>dist(a,item)-dist(c,item));
   const slot=best.cells.shift(),scale=best.scale;
   const r={...slot,w:item.w*scale,h:item.h*scale,originX:item.x,originY:item.y,scale,id:item.id};
   occupied.push(r);out.set(item.id,r);
  }
  return {placements:out,occupied};
 }
 function place(r,b,used,previous,maxShift=130,strict=false){
  const anchor=clampRect(r,b),free=p=>used.every(q=>!intersects(p,q));
  if(free(anchor)&&(!previous||dist(anchor,previous)<55**2))return anchor;
  const tries=[],dx=Math.max(27,r.w*.40),dy=Math.max(20,r.h*.75);
  for(let i=-3;i<=3;i++)for(let j=-5;j<=5;j++){
    const p=clampRect({...r,x:anchor.x+i*dx,y:anchor.y+j*dy},b);
    if(dist(p,anchor)<=maxShift**2)tries.push(p);
  }
  if(previous)tries.push(clampRect({...r,x:previous.x,y:previous.y},b));
  tries.sort((a,c)=>dist(a,anchor)-dist(c,anchor)+(previous?(dist(a,previous)-dist(c,previous))*.72:0));
  for(const p of tries)if(free(p))return p;
  if(strict){
   // Try a smaller grid only after the cheap search fails.
   for(let radius=18;radius<=maxShift;radius+=18){
    for(let i=-radius;i<=radius;i+=18)for(const j of [-radius,radius]){
     const a=clampRect({...r,x:anchor.x+i,y:anchor.y+j},b);
     const c=clampRect({...r,x:anchor.x+j,y:anchor.y+i},b);
     if(free(a))return a;if(free(c))return c;
    }
   }
   return null;
  }
  // Dense packs may share image edges; first seek another spot where the
  // actual lettering can still be read. Keep every target and its hitbox.
  const textBox=p=>({...p,w:p.textW??p.w*.72,h:p.textH??p.h*.48});
  const labels=used.map(p=>p.protect?p:textBox(p));
  let fallback=null;
  for(const p of tries)if(labels.every(q=>!intersects(textBox(p),q))){fallback=p;break;}
  if(fallback)return fallback;
  let min=Infinity;
  for(const p of tries){
   const t=textBox(p), penalty=labels.reduce((n,q)=>n+(intersects(t,q)?1:0),0)*18000+dist(p,anchor);
   if(penalty<min){min=penalty;fallback=p;}
  }
  return fallback||anchor;
 }
 const orient=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
 const leaderCross=(a,b,c,d)=>orient(a,b,c)*orient(a,b,d)<-1e-6&&orient(c,d,a)*orient(c,d,b)<-1e-6;
 function leaderSegment(e,slot){
  const dx=e.x-slot.x,dy=e.y-slot.y;
  if(Math.hypot(dx,dy)<=23)return null;
  const f=1/Math.max(Math.abs(dx)/(slot.w/2),Math.abs(dy)/(slot.h/2));
  if(f>=1)return null;
  return [e,{x:slot.x+dx*f,y:slot.y+dy*f}];
 }
 function cross(a,b){return Number(!!a&&!!b&&leaderCross(...a,...b));}
 function leaderCount(items,positions){
  const links=items.map(e=>leaderSegment(e,positions.get(e.id)));
  let sum=0;
  for(let i=0;i<links.length;i++)for(let j=0;j<i;j++)sum+=cross(links[i],links[j]);
  return sum;
 }
 function untangle(items,placements){
  const slots=items.map(e=>placements.get(e.id)),links=items.map((e,i)=>leaderSegment(e,slots[i]));
  // Swaps are legal only between equal-sized compact slots. Actual enemy
  // coordinates are unchanged, and a swap must reduce the global crossings.
  for(let pass=0;pass<3;pass++){
   let moved=false;
   for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){
    const a=links[i],b=links[j];
    if(!cross(a,b))continue;
    const x=slots[i],y=slots[j];
    if(x.w!==y.w||x.h!==y.h)continue;
    const e=items[i],f=items[j],xx=leaderSegment(e,y),yy=leaderSegment(f,x);
    const d=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
    if(d(e,y)+d(f,x)>d(e,x)+d(f,y)+4)continue;
    let gain=1-cross(xx,yy);
    for(let k=0;k<links.length;k++)if(k!==i&&k!==j){
     const t=links[k];gain+=cross(a,t)+cross(b,t)-cross(xx,t)-cross(yy,t);
    }
    if(gain<=0)continue;
    slots[i]=y;slots[j]=x;links[i]=xx;links[j]=yy;moved=true;
   }
   if(!moved)break;
  }
  return new Map(items.map((e,i)=>[e.id,{...slots[i],id:e.id,originX:e.x,originY:e.y}]));
 }
 function packReadable(items,b,reserved,previous,viewScale,useCompact=false,route=true){
  const normal=useCompact?null:packEnemies(items,b,reserved,previous);
  if(normal&&items.every(item=>item.font*normal.placements.get(item.id).scale*viewScale>=12-1e-6))return normal;
  const floor=12/viewScale;
  const cols=4,cw=(b.right-b.left)/cols,ch=Math.max(23,floor+11);
  // Independent raster dimensions and type: boxes can compress in height,
  // while the alphabet and Japanese characters stay at the 12px floor.
  const cells=[];
  for(let y=b.top+ch/2;y+ch/2<=b.bottom;y+=ch)for(let col=0;col<cols;col++){
   const x=b.left+(col+.5)*cw;
   const slot={x,y,w:cw-3,h:ch-3};
   if(reserved.every(z=>!intersects(slot,z)))cells.push(slot);
  }
  if(cells.length<items.length)return normal??packEnemies(items,b,reserved,previous);
  const placements=new Map(),occupied=[...reserved];
  for(const item of items){
   // Hang on to a nearby free slot across frames; no changing hitboxes.
   const prior=previous.get(item.id),last=prior?.compact?prior:null;
   cells.sort((a,b)=>dist(a,item)-dist(b,item)+(last?(dist(a,last)-dist(b,last))*.8:0));
   const slot=cells.shift();
   const p={...slot,compact:true,fontPx:floor,scale:1,originX:item.x,originY:item.y,id:item.id};
   placements.set(item.id,p);occupied.push(p);
  }
  if(!route)return {placements,occupied};
  const routed=untangle(items,placements);
  return {placements:routed,occupied:[...reserved,...routed.values()]};
 }
 const jp=typeof Intl.Segmenter==='function'?new Intl.Segmenter('ja',{granularity:'word'}):null;
 function shorten(txt,maxWidth,measure){
  if(measure(txt)<=maxWidth)return txt;
  const parts=jp?[...jp.segment(txt)].map(q=>q.segment):txt.split(/(\s+|[、。！？])/u);
  let out='';
  for(const p of parts){
   if(measure(out+p+'…')>maxWidth)break;
   out+=p;
  }
  return out.trimEnd()+'…';
 }
 return {place,intersects,shorten,packEnemies,packReadable,leaderSegment,leaderCount};
});
