'use strict';
const test=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const engine=require('../web/bug310-engine.js');
const hostCode=fs.readFileSync('web/bug310-host.js','utf8');
const {W,H}=engine;
function harness(pc=true){
 const E=engine.create(()=>.37), nodes=new Map(), times=new Map();let i=0,now=0,blocked=false;
 const ctx=new Proxy({globalAlpha:1},{get(o,k){return o[k]??(()=>{});},set(o,k,v){o[k]=v;return true;}});
 const rect={left:7,top:90,width:300,height:510};
 function node(k){if(nodes.has(k))return nodes.get(k);const n={hidden:false,dataset:{},style:{},attrs:{},listeners:{},classList:{add(){},remove(){}},offsetWidth:10,querySelector:node,addEventListener(k,f){this.listeners[k]=f;},removeEventListener(k){delete this.listeners[k];},setAttribute(k,v){this.attrs[k]=v;},focus(){},getBoundingClientRect:()=>rect,getContext:()=>ctx,setPointerCapture(){}};nodes.set(k,n);return n;}
 const w={Bug310Engine:{...engine,create:()=>E},matchMedia:q=>({matches:pc&&q.includes('pointer: fine')}),addEventListener(k,f){this[k]=f;},removeEventListener(k){delete this[k];},devicePixelRatio:2};
 vm.runInNewContext(hostCode,{window:w,Image:class{constructor(){this.complete=true;this.naturalWidth=100;this.naturalHeight=100;}},performance:{now:()=>now},requestAnimationFrame:f=>{times.set(++i,f);return i;},cancelAnimationFrame:n=>times.delete(n)});
 const host=w.Bug310.mount({root:node('root'),blocked:()=>blocked});
 function frame(ms=16){for(let t=0;t<ms;t+=16){now+=16;const jobs=[...times];times.clear();for(const [,fn] of jobs)fn(now);}}
 const p=node('.bug310-play').listeners;
 function pointer(x,y,button=0){return {pointerType:'mouse',pointerId:1,button,clientX:rect.left+x/W*rect.width,clientY:rect.top+y/H*rect.height,preventDefault(){}};}
 function mouse(x,y,button=0){p.pointerdown(pointer(x,y,button));p.pointerup(pointer(x,y,button));}function hover(x,y){p.pointermove(pointer(x,y));}
 function key(k,release=false){w[release?'keyup':'keydown']({key:k,preventDefault(){}});}
 frame(1350);node('.bug310-start').listeners.click();
 return {E,node,host,w,p,frame,mouse,hover,key,block(v){blocked=v;}};
}
test('desktop click sets persistent destination; hover does not change course; WASD supports diagonals and recovers after blur',()=>{
 const h=harness(),{E,node,mouse,hover,frame,key,w}=h;
 a.equal(node('root').dataset.input339,'pc');a.match(node('canvas').attrs['aria-label'],/クリックした地点/);
 const p=E.read().head;mouse(260,530);hover(30,90);frame(200);let q=E.read().head;a(q.x>p.x+20&&Math.abs(p.y-q.y)<2);a.equal(node('.bug310-stick').hidden,true);
 mouse(q.x+2,q.y+2);frame(220);let r=E.read().head;a(Math.hypot(r.x-q.x,r.y-q.y)>24); // no stopping at a stationary cursor
 key('A');key('W');hover(330,520);frame(120);let t=E.read().head;a(t.x<r.x&&t.y<r.y);
 key('W',true);frame(100);let u=E.read().head;a(u.x<t.x-10&&Math.abs(u.y-t.y)<2);
 w.blur();frame(100);a(E.read().head.x<u.x-10);
 h.block(true);const e=E.read().elapsed;mouse(300,10);frame(500);a.equal(E.read().elapsed,e);
 h.block(false);mouse(330,300);frame(160);a(E.read().head.x>u.x-15);
 h.host.destroy();
});
test('sequential mouse clicks can encircle first virus and collect its data using the unmodified game engine',()=>{
 const h=harness(),{E,mouse,frame}=h;
 // Click waypoints around the food and virus; no cursor dragging required.
 for(let i=0;i<150;i++){const p=E.read().head;if(p.y<380)break;mouse(180,338);frame();}
 a(E.read().length>340);
 const c=E.read().enemies[0],r=63;
 // Click a series of waypoints around the enemy at movement speed.
 for(let i=0;i<270&&E.read().progress===0;i++){const theta=Math.PI/2+i*.033;mouse(c.x+r*Math.cos(theta),c.y+r*Math.sin(theta));frame();}
 a.equal(E.read().progress,1);a.equal(E.read().life,5);h.host.destroy();
});
test('coarse touchscreen retains relative joystick, even on hybrid after mouse input',()=>{
 const h=harness(false),{E,node,p,frame,mouse}=h;
 a.equal(node('root').dataset.input339,'touch');
 const ev=(x,y)=>({pointerType:'touch',pointerId:7,clientX:x,clientY:y,preventDefault(){}});
 p.pointerdown(ev(30,500));a.equal(node('.bug310-stick').hidden,false);
 p.pointermove(ev(65,540));const a0=E.read().head;frame(100);const a1=E.read().head;a(a1.x>a0.x&&a1.y>a0.y);
 p.pointerup(ev(65,540));a.equal(node('.bug310-stick').hidden,true);
 mouse(150,200);frame(80);a.equal(node('root').dataset.input339,'pc');
 p.pointerdown(ev(30,500));a.equal(node('root').dataset.input339,'touch');a.equal(node('.bug310-stick').hidden,false);h.host.destroy();
});
