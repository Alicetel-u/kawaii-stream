/* Diamond Live • 390x460 tabletop, dimensionless physics, 120Hz input-time simulation. */
((root,factory)=>{const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.Diamond222=api;})(globalThis,()=>{
'use strict';
const pi=Math.PI, clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const home={x:195,y:390}, mound={x:195,y:237};
const holes=[{x:48,y:172,r:16,b:2},{x:96,y:126,r:15,b:1},{x:157,y:103,r:15,b:3},{x:235,y:103,r:15,b:2},{x:291,y:124,r:15,b:1},{x:344,y:173,r:16,b:2},{x:87,y:231,r:14,b:1},{x:305,y:224,r:14,b:1}];
const pegs=[{x:135,y:264},{x:259,y:260},{x:105,y:175},{x:276,y:172},{x:191,y:137}];
function rand(seed=1){let a=seed|0;return()=>((a=Math.imul(1664525,a)+1013904223|0)>>>0)/4294967296;}
function create(seed,emit=()=>{}){
 const rng=rand(seed),s={half:0,at:0,score:[0,0],bases:2,strikes:1,magic:1,phase:'change',t:0,clock:0,ball:null,flight:0,swing:-5,kind:'straight',quiet:0,tag:'',batStart:0,pitchNo:0,heat:0,within:0,batterCount:0};
 const bat=()=>s.half%2===1,who=()=>bat()?0:1;
 function phase(k){s.phase=k;s.t=0;}
 function fire(k,o={}){emit(k,{...o,phase:s.phase,half:s.half,bat:bat(),score:[...s.score]});}
 function setup(){s.ball=null;s.strikes=1;s.at++;s.batterCount++;s.batStart=s.clock;s.attempt=0;s.lastFoul=false;newPitch();}
 function newPitch(){s.ball=null;s.swing=-5;s.contact=false;s.hidden=false;s.armed=false;s.tidy=0;s.aim=0;s.choice='straight';phase('ready');fire('ready');}
 function startPitch(kind='straight',aim=0,pace=.65){
  if(s.phase!=='ready')return false;
  if(!bat()&&kind==='drop'&&!s.magic)kind='straight';
  if(bat()&&kind==='drop'&&s.lastDrop)kind='curve'; // no successive hidden deliveries
  if(kind==='drop'){if(!bat())s.magic--;s.lastDrop=true;}else s.lastDrop=false;
  s.kind=kind;s.aim=clamp(aim,-1,1);s.pitchNo++;s.attempt++;s.swing=-5;s.contact=false;
  const speed=clamp(pace,0,1);s.span=(kind==='straight'?1.11:kind==='curve'?1.28:1.34)-.22*speed;
  s.endX=195+s.aim*13+(kind==='curve'?(s.aim<0?-12:12):0);
  s.curve=(kind==='curve'?(s.aim<=0?-43:43):0);
  s.ball={x:195,y:237,z:0,spin:0};s.trail=[];s.cpuGuess=rng();s.hidden=false;s.releaseSkill=1-Math.min(1,Math.abs(speed-.78)*2.8);
  s.aiTime=(s.kind==='drop'?.91:1)+((s.cpuGuess-.5)*(.49+.31*s.releaseSkill)) + (kind==='curve'?.035:0);
  phase('pitch');fire('throw',{kind});return true;
 }
 function swing(){if(s.phase!=='pitch'||s.swing>=0)return false;s.swing=s.clock;if(bat())s.guidedBat=true;
  const p=s.t/s.span;if(p<.60||p>1.24||s.hidden||s.kind==='drop'&&p>=.88){fire('whiff');return false;}
  const d=p-.983;
  const window=bat()?.199:.14;if(Math.abs(d)>window){fire('whiff');return false;}
  const quality=1-Math.abs(d)/window;
  const theta=clamp(d/window*1.12+(s.endX-195)*.010+(rng()-.5)*.085,-1.12,1.12);
  s.ball={x:s.ball.x,y:382,z:2,vx:Math.sin(theta)*(180+210*quality),vy:-Math.cos(theta)*(182+218*quality),vz:quality>.79?99+quality*135:24+quality*75,spin:0};
  s.quality=quality;s.contactAt=s.clock;s.trail=[];s.flight=0;s.contact=true;phase('field');fire('crack',{quality});return true;
 }
 function score(b){let runs=0,n=0;for(let i=0;i<3;i++)if((s.bases>>i)&1){if(i+b>=3)runs++;else n|=1<<(i+b);}
  if(b===4)runs++;else n|=1<<(b-1);s.bases=n;s.score[who()]+=runs;return runs;}
 function result(b,tag){if(s.phase==='result'||s.phase==='ready'||s.phase==='change')return;
  const runs=b>0?score(b):0;s.tag=tag;s.lastRuns=runs;s.tagBases=b;s.lastOut=b===0;phase('result');fire('result',{tag,b,runs});}
 function miss(){s.ball=null;s.strikes++;if(s.strikes>=3)result(0,'K');else{phase('strike');fire('strike',{drop:s.kind==='drop'});}}
 function next(){if(s.at<2){setup();return;}if(s.half===5){s.ball=null;phase('end');fire('end',{outcome:s.score[0]>s.score[1]?'win':s.score[0]===s.score[1]?'tie':'lose'});return;}
  s.half++;s.bases=2;s.at=0;s.magic=1;s.lastDrop=false;s.ball=null;phase('change');fire('change');}
 function step(dt){if(s.phase==='end')return;s.clock+=dt;s.t+=dt;let b=s.ball;
  if(s.phase==='change'){if(s.t>=2)setup();return;}
  if(s.phase==='ready'){if(bat()&&s.t>=1.20){let r=rng();startPitch(!s.guidedBat&&s.half===1?'straight':r<.14&&s.strikes<2?'drop':r<.52?'curve':'straight',rng()*2-1,rng());}return;}
  if(s.phase==='strike'){if(s.t>=.87)newPitch();return;}
  if(s.phase==='result'){if(s.t>(s.tag==='HR'?2.25:1.22)&&s.clock-s.batStart>4.45)next();return;}
  if(s.phase==='pitch'){if(bat()&&s.coach&&!s.guidedBat&&s.half===1&&s.t>s.span*.983)s.t=s.span*.983;let u=s.t/s.span;
   b.x=195+(s.endX-195)*u+s.curve*Math.sin(Math.min(u,1)*pi);b.y=237+153*u;b.spin+=dt*18;
   if(s.kind==='drop'&&u>.875&&!s.hidden){s.hidden=true;fire('trap');}
   if(!bat()&&u>=s.aiTime&&s.swing<0&&!(s.kind==='drop'&&s.cpuGuess>.83))swing();if(s.phase!=='pitch')return;
   if(u>=(bat()?1.205:1.17)){if(s.kind==='drop'&&s.swing<0){s.ball=null;phase('strike');fire('ball');}else miss();}return;
  }
  if(s.phase!=='field')return;
  if(s.clock-s.contactAt<.038)return;
  // Compress field-space time, not pitch timing. Same arc, aperture and scoring geometry.
  dt*=s.flight<.85?(2.90+s.quality*1.40):2.15;s.flight+=dt;const prevY=b.y;
  b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.vz-=385*dt;b.spin+=dt*21;
  if(b.z<=0){if(b.vz< -24)fire('bounce');b.z=0;b.vz=Math.max(0,-b.vz*.33);b.vx*=Math.exp(-1.45*dt);b.vy*=Math.exp(-1.45*dt);b.vy-=13*dt;}
  if(b.x<24||b.x>366){b.x=clamp(b.x,24,366);b.vx*=-.69;fire('rail');}
  const wall=66+Math.pow((b.x-195)/174,2)*81;
  if(b.y<=wall){if(b.z>21&&s.quality>.80){result(4,'HR');return;}
   b.y=wall+1;b.vy=Math.abs(b.vy)*.46;b.vx+=(195-b.x)*.085;fire('rail');}
  if(b.z<11)for(const h of holes){if(Math.hypot(b.x-h.x,b.y-h.y)<h.r){b.x=h.x;b.y=h.y;b.z=-4;result(h.b,['','1B','2B','3B'][h.b]);return;}}
  if(b.z<18&&s.tidy<=0)for(const p of pegs){if(Math.hypot(b.x-p.x,b.y-p.y)<14){if(Math.abs(b.vx)+Math.abs(b.vy)<245){result(0,'OUT');return;}const a=Math.atan2(b.y-p.y,b.x-p.x),v=Math.hypot(b.vx,b.vy)*.58;b.vx=Math.cos(a)*v;b.vy=Math.sin(a)*v;s.tidy=.18;fire('peg');break;}}
  s.tidy-=dt;if(b.y>402||s.flight>2.25||s.flight>.65&&Math.hypot(b.vx,b.vy)<16){result(0,'OUT');}
 }
 function advance(dt){let n=Math.max(1,Math.ceil(dt*300));for(let i=0;i<n;i++)step(dt/n);}
 return {s,advance,swing,pitch:startPitch,isBat:bat};
}
return {create,rand,clamp,holes,pegs,home,mound};
});
