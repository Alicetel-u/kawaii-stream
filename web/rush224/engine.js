(function(g,f){const m=f();if(typeof module==='object'&&module.exports)module.exports=m;g.Rush224=m;})(typeof window!=='undefined'?window:globalThis,()=>{
'use strict';const CUT=[0,6850,15900,28550],NAMES=['配信デスク','切り抜き印刷所','牛舎ライブドーム'];
function course(){let blocks=[],gaps=[],plats=[],items=[],markers=[],id=0;function ob(x,z,w,h,k){blocks.push({id:++id,x,z,w,h,k,gone:false,passed:false});}function item(x,z,k){items.push({id:++id,x,z,k,got:false});}
ob(345,0,50,36,'paper');for(let n=0;n<3;n++){let a=CUT[n],end=CUT[n+1],i=0,x=a+(n?530:570);while(x<end-300){let m=i%7,b=['key','press','speaker'][n];
if(m===0||m===4){ob(x,0,57+n*5,42+m*2,b);if(m===4)ob(x+70,0,47,57,'wall');item(x+24,109,'chip');}
else if(m===1){let width=115+n*10;gaps.push([x,x+width]);item(x+width*.56,100,'chip');}
else if(m===2){plats.push([x,x+170,65]);ob(x+85,65,55,48,'wall');item(x+150,144,'chip');}
else if(m===3){ob(x,0,68,55,'wall');ob(x+2,55,64,46,b);item(x+60,145,'chip');}
else if(m===5){gaps.push([x,x+148]);plats.push([x+14,x+108,74]);item(x+68,141,'chip');}
else{ob(x,0,50,49,b);ob(x+61,0,68,57,'wall');ob(x+70,57,50,40,b);item(x+70,150,'chip');}
i++;x+=[420,442,465,397,488,448,420][i%7]*(1+n*.13);}
item(a+[3770,4910,5430][n],167+n*6,'star');const gs=a+[2700,2960,960][n];markers.push({x:gs,duration:[6.1,7.3,36.0][n]});for(let j=0;j<(n===2?12:6);j++){let bx=gs+195+j*(165+10*n);ob(bx,0,67,57,['key','press','speaker'][n]);ob(bx+5,57,58,48,'wall');if(j%3===2)ob(bx+10,105,51,42,'wall');}}
const gate=CUT[3]-200;for(let j=0;j<3;j++){ob(gate,53*j,66,54,'speaker');ob(gate+95,53*j,66,54,'speaker');}for(let k=0;k<3;k++)ob(gate+53*k,159,57,54,'wall');ob(gate+41,220,77,52,'key');return{blocks:blocks.sort((a,b)=>a.x-b.x),gaps:gaps.sort((a,b)=>a[0]-b[0]),plats:plats.sort((a,b)=>a[0]-b[0]),items:items.sort((a,b)=>a.x-b.x),markers};}
function make(emit=()=>{}){let world=course(),s={x:0,z:0,vy:0,t:0,stage:0,v:245,ground:true,hold:false,holdT:0,buffer:0,coyote:.09,low:false,giant:0,scale:1,charge:0,combo:0,maxCombo:0,comboT:0,breaks:0,stars:0,score:0,done:false,doneT:0,hitT:0,poseT:0,step:0,guide:1,jumps:0,land:0};let m=0;
function e(k,d={}){emit(k,{...d,t:s.t,x:d.x??s.x,z:d.z??s.z,stage:s.stage});}
function boost(d){let was=s.giant>0;s.giant=Math.max(s.giant,d);s.charge=0;if(!was||s.stage===2&&d>=24)e('giant',{final:s.stage===2});}
function jump(){s.playerAir=true;s.ground=false;s.coyote=0;s.buffer=0;s.holdT=0;s.vy=s.giant?555:525;s.jumps++;s.guide=0;e('jump');}
function press(){if(s.done||s.hold)return false;s.hold=true;s.buffer=.14;if(s.ground||s.coyote>0)jump();return true;}
function release(){if(!s.hold)return false;s.hold=false;if(s.vy>449)s.vy=449;return true;}
function bust(o,slam=false){if(o.gone)return;o.gone=true;s.breaks++;s.combo=s.comboT>0?s.combo+1:1;s.maxCombo=Math.max(s.maxCombo,s.combo);s.comboT=1.6;s.score+=100+Math.min(10,s.combo)*25+(slam&&s.playerAir?350:0);if(!s.giant)s.charge+=.7;e('break',{x:o.x+o.w*.5,z:o.z+o.h*.51,ob:o,combo:s.combo,slam});}
function floorAt(x){let h=0;for(let g of world.gaps){if(g[0]>x+1)break;if(x>=g[0]&&x<=g[1])return -72;if(x>g[1]&&x<g[1]+155)h=Math.min(h,-72*(1-(x-g[1])/155));}return h;}
function next(dt){if(s.done){s.doneT+=dt;return;}s.t+=dt;s.comboT-=dt;if(s.comboT<=0)s.combo=0;s.hitT=Math.max(0,s.hitT-dt);s.poseT=Math.max(0,s.poseT-dt);s.giant=Math.max(0,s.giant-dt);s.scale+=((s.giant>0?1.92:1)-s.scale)*Math.min(1,dt*(s.giant?10:7));s.buffer-=dt;s.holdT+=dt;s.coyote-=dt;
let vGoal=([259,302,346][s.stage]+Math.min(10,s.x/310))*(s.giant>0?1.23:1)*(s.hitT>.17?.84:1);s.v+=(vGoal-s.v)*Math.min(1,dt*8);let prevX=s.x,prev=s.z;s.x+=s.v*dt;s.step+=dt*(s.giant?12:15);
if(s.x>=CUT[s.stage+1]&&s.stage<2){s.stage++;e('stage');}while(m<world.markers.length&&s.x>=world.markers[m].x)boost(world.markers[m++].duration);if(s.charge>=3&&!s.giant)boost(4.4);
let floor=floorAt(s.x),landing=floor;if(floor<-.1&&s.z< -3)s.low=true;if(floor>=0&&s.z>=-.1)s.low=false;
for(let p of world.plats){if(p[0]>s.x+12)break;if(s.x>=p[0]-9&&s.x<p[1]+9&&prev>=p[2]-1.2&&s.vy<=0)landing=Math.max(landing,p[2]);}
if(s.ground){s.playerAir=false;if(s.z>landing+1.1){s.ground=false;s.coyote=.09;}else{s.z=landing;s.coyote=.08;}}
if(!s.ground){s.vy-=((s.hold&&s.holdT<.25&&s.vy>0)?960:2170)*dt;s.z+=s.vy*dt;if(s.vy<=0&&s.z<=landing){let impact=-s.vy;s.z=landing;s.vy=0;s.ground=true;s.coyote=.09;s.land++;s.poseT=impact>210?.12:0;if(impact>210){e('land',{heavy:s.giant>0,impact});if(s.giant>0){for(let o of world.blocks){if(o.x>s.x+161)break;if(!o.gone&&o.x+o.w>s.x-62&&o.z<s.z+141)bust(o,true);}}}}}
let rad=s.giant?33:13;for(let o of world.blocks){if(o.x>s.x+rad)break;if(o.gone||o.passed||s.x-rad>o.x+o.w)continue;if(s.z>o.z+o.h+3||s.z+(s.giant?159:77)<o.z)continue;
if(s.giant>0||o.k==='paper'){bust(o);continue;}if(s.vy<0&&prev>=o.z+o.h-8&&s.z<=o.z+o.h+3){bust(o,true);s.z=o.z+o.h;s.vy=s.hold?365:190;s.holdT=.24;s.ground=false;s.poseT=.06;e('stomp');}
else if(!s.hitT&&s.x+rad>=o.x&&prevX<o.x+o.w){o.passed=true;s.hitT=.36;s.comboT=0;s.vy=Math.max(s.vy,225);s.z=Math.max(s.z,o.z+o.h-13);s.ground=false;e('vault',{x:o.x,z:o.z+o.h});}}
for(let o of world.items){if(o.x>s.x+68)break;if(o.got||o.x<s.x-69||o.k==='star'&&(!s.playerAir||s.ground))continue;const r=o.k==='star'?34:s.giant?68:39;if(Math.abs(o.x-s.x)<r&&o.z>=s.z-7&&o.z<=s.z+(s.giant?177:99)){o.got=true;s.score+=o.k==='star'?1200:95;if(o.k==='star')s.stars++;else if(!s.giant)s.charge+=.75;e('pickup',{x:o.x,z:o.z,k:o.k});}}
if(s.ground&&s.buffer>0)jump();if(s.x>=CUT[3]){s.x=CUT[3];s.done=true;s.score+=1500;e('finish');}}
function advance(sec){for(let rem=Math.min(.5,Math.max(0,sec));rem>1e-6;){const h=Math.min(1/120,rem);next(h);rem-=h;}}
return{s,world,press,release,advance,floorAt};}return{make,course,CUT,NAMES};});
