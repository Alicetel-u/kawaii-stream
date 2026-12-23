// Original fixed-step time/track simulation. One finger: tap to air-break, swipe one lane.
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.CommentRaceEngine=factory();})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const STAGES=Object.freeze([0,1120,2520,4590]),AIR_CAP=Object.freeze([80.4,85,90]),DIST=STAGES[3],H=1/120,BASE=46.8,TOP=80.4,G=30;
 const clamp=(n,a,b)=>Math.min(b,Math.max(a,n)),toward=(a,b,v)=>a<b?Math.min(b,a+v):Math.max(b,a-v);
 function rng(s){return ()=>{s=(s+0x6D2B79F5)>>>0;let t=Math.imul(s^(s>>>15),s|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
 function course(seed){const rand=rng(seed),os=[],a=Math.floor(rand()*3),b=(a+1)%3,c=(a+2)%3;let k=0;
   const comments=['チュキ♡','昨日の声','もう一回！','見てるぞ','草草草','酔ってた？'];
   const s2Comments=['高架だー！','速すぎｗ','空飛んだ！？','神回確定','夜景きれい','止まらんｗ'];
   const s3Comments=['みるくー！！','ペンラ振ってる','優勝確定♡','かわいすぎ！','アンコール！','神ライブ！！'];
   const add=(type,lane,x,w,h,label)=>{const o={type,id:k++,lane,x,w,h,label,super:false};os.push(o);return o;};
   function board(l,x,w=9.4,h=4.7,pool=comments){return add('block',l,x,Math.max(w,9.4),Math.max(h,4.7),pool[k%pool.length]);}
   function hill(l,x,w,h,dw,large=false){const o=add('ramp',l,x,w,h,'飛べっ');Object.assign(o,{landingX:x+w,landingW:dw,landingH:h,landingLead:0,super:large});return o;}
   const mud=(l,x,w)=>add('mud',l,x,Math.max(23,w),0,'泥');
   board(2,29);board(0,64);hill(1,119,9.0,5.7,14);hill(0,125,8.8,5.55,14);
   mud(2,160,15);board(0,233);hill(2,262,10.5,6.6,17);
   board(c,354);hill(a,409,11,7.0,18);mud(c,453,15);
   hill(b,548,11.5,7.45,16);board(b,582,7.3,3.8);board(c,598);
   board(a,680);hill(c,756,14.6,9.4,23,true);mud(b,786,17);
   board(b,883);hill(a,917,10.8,6.8,17);board(b,957);
   for(const x of [307,501,827])board(1,x);
   // Stage 2: Neon Highway. Big jumps line up directly into multi-comment smash chains
   // so post-landing invincibility lets players tear through rows in a burst, while
   // ground lines always keep a clean dodge lane.
   const b2=(l,x,w=11.8,h=5.1)=>board(l,x,w,h,s2Comments);
   hill(1,1280,14.0,9.0,22,true);b2(a===1?b:a,1345,11.6,5.0);mud(c===1?b:c,1390,32);
   b2(1,1485,11.8,5.1);
   // Twin highway launch gates (lanes 0 & 2) feeding dual landing smash chains.
   hill(0,1595,15.6,10.0,25,true);hill(2,1612,15.6,10.0,25,true);
   mud(1,1680,34);b2(1,1745,12.0,5.2);
   b2(0,1805,12.0,5.2);b2(0,1840,12.0,5.2);
   // Mid-highway slalom into center super ramp -> 3-comment smash rush.
   b2(b===1?c:b,1925,12.0,5.1);hill(1,1968,16.7,10.7,26,true);
   mud(b===1?c:b,2045,32);b2(c===1?a:c,2098,12.2,5.2);
   b2(1,2178,12.4,5.3);b2(1,2210,12.4,5.3);b2(1,2242,12.4,5.3);
   // Final highway boost leap toward the Dome gate.
   hill(a,2285,17.2,11.0,27,true);b2(b,2365,12.2,5.2);b2(c,2435,12.4,5.2);
   // Stage 3: Packed Dome Climax. Escalating encore jump waves with 3-comment smash chains
   // and a full-width finale triple leap into a victory smash gauntlet before the finish.
   const b3=(l,x,w=14.0,h=5.9)=>board(l,x,w,h,s3Comments);
   hill(1,2683,17.0,10.9,27,true);hill(b===1?c:b,2701,16.0,10.2,25,true);
   b3(a===1?c:a,2790,13.6,5.7);mud(a===1?c:a,2845,34);
   b3(1,2902,13.8,5.8);b3(1,2936,13.8,5.8);b3(1,2970,13.8,5.8);
   // Encore jump wave 2 -> 3-hit smash chain on lane c.
   hill(c,3020,17.9,11.45,28,true);b3(1,3095,14.2,5.9);b3(b===1?a:b,3155,14.0,5.8);
   b3(c,3242,14.4,6.0);b3(c,3278,14.4,6.0);b3(c,3314,14.4,6.0);mud(a===c?b:a,3340,35);
   // Twin wing dome spotlights (lanes 0 & 2) -> paired landing smash rows (center open).
   hill(0,3390,18.2,11.65,29,true);hill(2,3408,18.2,11.65,29,true);
   b3(1,3495,14.5,6.0);mud(1,3545,32);
   b3(0,3615,14.6,6.1);b3(2,3632,14.6,6.1);b3(0,3668,14.6,6.1);b3(2,3685,14.6,6.1);
   // Pre-finale double wall -> center mega ramp at 4003 -> smash into the finale triple leap.
   b3(0,3755,14.8,6.0);b3(1,3755,14.8,6.0);mud(1,3845,30);b3(0,3910,14.8,6.0);b3(1,3910,14.8,6.0);
   hill(1,4003,18.8,12.0,30,true);b3(1,4080,15.2,6.3);b3(c===1?b:c,4080,15.2,6.3);b3(a,4166,14.5,6.15);
   // Finale triple dome leap -> staggered victory smash gauntlet to the finish line.
   for(const [l,x,w,h] of [[0,4264,18.65,12.00],[1,4294,19.0,12.2],[2,4324,18.8,12.1]]){
     const o=hill(l,x,w,h,30,true);o.final=l===1;
   }
   b3(0,4490,14.8,6.1);b3(1,4520,14.8,6.1);b3(2,4550,14.8,6.1);
   b3(0,4526,14.8,6.1);b3(1,4556,14.8,6.1);
   return os.sort((x,y)=>x.x-y.x||x.id-y.id);
 }
 function rider(name,lane,x){return {name,lane,lanePos:lane,x,speed:BASE,grounded:true,height:0,vy:0,pitch:0,surfaceSlope:0,wheelie:0,wheelTime:0,airTime:0,airHold:0,airApex:0,airEntry:0,airBoost:false,airBroken:false,perfectBreak:false,settling:0,boosting:true,superAir:false,ramp:null,section:null,danger:false,warningAge:0,everDanger:false,spinRate:0,tumbling:false,slipLeft:0,inMud:false,crashLeft:0,crashDuration:0,crashProgress:0,crashSpin:0,crashAngle:0,crashReason:null,riderThrow:0,mashWait:0,invuln:0,landInvuln:0,smashChain:0,heat:0,rearm:false,overheated:false,stun:0,boostKick:0,hits:0,crashes:0,jumps:0,cleanLandings:0,muds:0,bumps:0,contacts:0,_touched:new Set()};}
 function create(opt){let seed=Number.isFinite(opt)?opt:Number.isFinite(opt?.seed)?opt.seed:182;
   let S={},ai,carry,queue,signals,tapWas,tapQ,source,hills,gates;
   function refresh(){if(source!==S.objects){source=S.objects;hills=source.filter(o=>o.type==='ramp');gates=source.filter(o=>o.type!=='ramp');}}
   function reset(n){if(Number.isFinite(n))seed=n;seed>>>=0;
     Object.assign(S,{seed,objects:course(seed),time:0,player:rider('player',1,0),rival:rider('rival',0,7.4),distance:DIST,stage:1,stageBounds:STAGES,airTop:AIR_CAP[0],status:'racing',anger:0,heartStage:0,maxAnger:5,reason:null,finishTime:null,won:null,winner:null,lead:-7.4,modifiers:{},angerCarry:0,heartExtraLeft:0});
     const roll=rng(seed^0xa9d9a);ai={roll,think:0,first:0,aim:0,airFor:.32,velocity:44.1+1.35*roll(),cruise2:44.25+3.8*roll(),ace:roll()<0.42,seen:-1,contactLock:false,leadSign:-1};
     carry=0;queue=[];signals=[];tapWas=false;tapQ=0;refresh();return S;}
   const fire=(type,r,detail)=>signals.push({...detail,type,rider:r.name,time:S.time,x:r.x,lane:r.lane});
   function terrain(x,l){
     let y=0,slope=0,obj=null;
     for(const o of hills){if(o.x>x)break;const f=x-o.x,dw=o.landingW;if(f>o.w+dw)continue;
       const fac=clamp(1-Math.abs(l-o.lane)*1.30,0,1),rise=f<o.w;
       if(!fac)continue;
       const plane=(rise?f*o.h/o.w:o.h*(1-(f-o.w)/dw))*fac;
       if(plane>=y){y=plane;slope=Math.atan((rise?o.h/o.w:-o.h/dw)*fac);obj=o;}
     }return {y,slope,obj};}
   function steer(r,d){if(!d||r.slipLeft>0)return;const l=clamp(r.lane+Math.sign(d),0,2);if(l===r.lane)return;r.lane=l;fire('lane',r,{direction:Math.sign(d)});}
   function trip(r,reason,angle,extra={}){
     if(r.crashLeft||r.invuln>0)return false;
     r.crashes++;r.crashLeft=r.crashDuration=reason==="ram"?10:1.72;r.crashProgress=0;r.riderThrow=0;r.crashReason=reason;r.crashAngle=angle;r.crashSpin=angle;
     r.speed=Math.min(r.speed,13.5);r.mashWait=.065;r.stun=r.crashLeft;
     r.danger=false;r.warningAge=0;r.wheelTime=r.wheelie=0;r.boosting=false;r.airBoost=false;r.tumbling=false;r.slipLeft=0;r.landInvuln=0;r.smashChain=0;
     r.grounded=true;r.ramp=null;r.superAir=false;r.vy=0;r.height=terrain(r.x,r.lanePos).y;
     fire('crash',r,{...extra,reason,angle,duration:r.crashDuration});return true;
   }
   function pulse(r){if(r.crashLeft>0){
       if(r.mashWait<=0){r.crashLeft=Math.max(.03,r.crashLeft-.155);r.mashWait=.095;fire('mash',r,{remaining:r.crashLeft});}return;
     }
     if(!r.grounded&&!r.airBroken){
       const perfect=r.everDanger;r.airBroken=true;r.perfectBreak=perfect;r.danger=false;r.tumbling=false;
       fire('break',r,{perfect,angle:r.pitch,airTime:r.airTime});
     }
   }
   function solve(r,input,pace){
     const ox=r.x,oy=r.height;
     if(input.tap)pulse(r);if(input.lane&&!(r.crashReason==='ram'&&(r.crashLeft||r.invuln>.44)))steer(r,input.lane);
     r.invuln=Math.max(0,r.invuln-H);r.landInvuln=Math.max(0,r.landInvuln-H);if(r.grounded&&r.landInvuln===0)r.smashChain=0;r.mashWait=Math.max(0,r.mashWait-H);r.slipLeft=Math.max(0,r.slipLeft-H);
     r.inMud=r.slipLeft>0;r.wheelTime=Math.max(0,r.wheelTime-H);
     if(!r.slipLeft)r.lanePos=toward(r.lanePos,r.lane,4.6*H);
     const crashed=r.crashLeft>0;
     if(crashed){r.crashLeft=r.crashLeft<=H+1e-9?0:r.crashLeft-H;r.crashProgress=1-r.crashLeft/r.crashDuration;
       const u=r.crashProgress;r.crashSpin=r.crashAngle*(1-u)+4.0*Math.sin(Math.PI*u);r.riderThrow=Math.sin(Math.PI*u);
       r.stun=r.crashLeft;
       if(r.crashLeft===0){
         if(r.crashReason==='ram'){
           // Rejoin beside the player so revival itself cannot trigger another hit.
           r.lanePos=r.lane=ai.aim=S.player.lanePos<1?2:0;
           ai.think=.8;
         }
         r.riderThrow=r.crashSpin=0;r.invuln=1.04;fire('recover',r,{reason:r.crashReason});}
     }
     const flying=!r.grounded;
     r.airBoost=flying&&!crashed;r.boosting=!crashed;
     let target=crashed?14:r.name==='player'?BASE:(S.stage===1?ai.velocity:ai.cruise2)*(S.modifiers.enemySpeedMul||1)*(S.modifiers.rivalSlow||1);
     if(r.airBoost){const stageCap=r.superAir?S.airTop:TOP;target=r.name==='player'?stageCap+(S.modifiers.playerAirBonus||0):Math.min(stageCap,(S.stage===1?74:S.stage===2?82:88))*(S.modifiers.enemySpeedMul||1)*(S.modifiers.rivalSlow||1);}
     // The rival stays in the broadcast. Only longitudinal velocity is matched
     // at the edge; front wheel, lane, jump inputs, contacts and finish stay real.
     if(pace){
       target+=(Math.max(target,pace.v-1.5)-target)*clamp((-1.6-pace.gap)/4.8,0,1);
       target+=(Math.min(target,pace.v-1.7)-target)*clamp((pace.gap-8)/11,0,1);
     }
     r.speed=toward(r.speed,target,H*(crashed?31:r.speed<target?(flying?112:47):23));
     if(pace){
       const low=Math.max(0,pace.v-1.4*(pace.gap+4.4)),high=Math.min(S.airTop,Math.max(0,pace.v+1.25*(20.2-pace.gap)));
       r.speed=clamp(r.speed,Math.min(low,high),high);
       // While knocked out, fall behind promptly and never pass the camera bike.
       if(crashed&&r.crashReason==='ram')r.speed=clamp(pace.v-5*(pace.gap+4.4),0,Math.min(pace.v,S.airTop));
     }r.x+=r.speed*H;
     const surf=terrain(r.x,r.lanePos);r.surfaceSlope=surf.slope;
     if(crashed){r.height=surf.y;r.pitch=surf.slope;return ox;}
     if(r.grounded){
       const prev=terrain(ox,r.lanePos);
       r.wheelie=0;r.height=surf.y;r.pitch=r.settling>0?toward(r.pitch,surf.slope,H*9.0):surf.slope;r.settling=Math.max(0,r.settling-H);r.ramp=surf.obj&&r.x<surf.obj.x+surf.obj.w?surf.obj:null;
       if(prev.obj&&ox<prev.obj.x+prev.obj.w&&r.x>=prev.obj.x+prev.obj.w&&Math.abs(prev.obj.lane-r.lanePos)<.68){
         const o=prev.obj,top=terrain(o.x+o.w,r.lanePos);
         r.ramp=null;r.section=o;r.superAir=!!o.super;r.airTime=r.airHold=0;r.airEntry=r.speed;
         r.airApex=r.height=top.y;r.vy=clamp(15.4+r.speed*.26*(o.h/o.w)+(o.super?5.1:0)+(o.final?1.9:0),19.8,30.4);
         r.grounded=false;r.jumps++;r.pitch=prev.slope+r.wheelie*.20;r.wheelie=r.wheelTime=0;
         r.everDanger=r.danger=r.tumbling=r.airBroken=r.perfectBreak=false;r.airBoost=true;r.settling=r.warningAge=r.spinRate=0;
         fire('launch',r,{stage:S.stage,final:!!o.final,super:o.super,objectId:o.id,verticalSpeed:r.vy,speed:r.speed});}
     }else{
       r.airTime+=H;r.vy-=H*G;r.height+=r.vy*H;r.airApex=Math.max(r.airApex,r.height);
       if(!r.airBroken){
         const pressure=clamp(r.airTime/.95,0,1);
         r.spinRate=toward(r.spinRate,.16+1.53*pressure,H*2.55);
         r.pitch=Math.min(Math.PI+.13,r.pitch+r.spinRate*H);
       }else{
         r.spinRate=toward(r.spinRate,0,H*8.2);
         // Ease the rotation toward flight/landing attitude. Horizontal thrust
         // stays active even after a break; the break is NOT an air brake.
         r.pitch=toward(r.pitch,clamp(r.vy*.012,-.21,.19),H*6.2);
       }
       const angle=r.pitch-surf.slope;
       if(!r.airBroken&&r.pitch>=1.03&&!r.everDanger){
         r.everDanger=true;r.warningAge=0;fire('danger',r,{angle,warning:true});}
       if(r.everDanger)r.warningAge+=H;
       r.danger=!r.airBroken&&r.everDanger;r.tumbling=!r.airBroken&&r.pitch>1.65;
       // If a lane change approaches a higher hill face, match it on contact.
       // Crossing below it is treated as a touchdown, never a pass-through.
       if(r.height<=surf.y+1e-7&&(r.vy<=0||surf.y>=oy)){
         const error=Math.abs(r.pitch-surf.slope);
         const crash=!r.airBroken&&r.everDanger&&r.warningAge>=.50&&r.pitch>1.59&&error>1.32;
         const safe=!crash;r.height=surf.y;r.vy=0;r.grounded=true;r.ramp=null;r.airBoost=false;
         if(safe){r.cleanLandings++;if(r.name==='player')r.landInvuln=(r.perfectBreak?1.35:.95)+(S.modifiers.smashInvuln||0);}
         fire('land',r,{stage:S.stage,final:!!r.section?.final,objectId:r.section?.id,grade:crash?'crash':r.perfectBreak?'perfect':'clean',manual:r.airBroken,clean:safe,kick:0,slope:surf.slope,angleError:error,super:r.superAir,airTime:r.airTime,apex:r.airApex});
         if(crash)trip(r,'overturn',r.pitch-surf.slope,{objectId:r.section?.id,super:r.superAir});
         if(crash)r.pitch=surf.slope;else r.settling=.55;r.tumbling=r.danger=r.everDanger=r.superAir=false;r.spinRate=r.airHold=0;
       }
     }
     if(!r.crashLeft)for(const o of gates){
       if(o.x>r.x+1.05)break;
       if(ox>o.x+o.w||r._touched.has(o.id)||Math.abs(r.lanePos-o.lane)>.41)continue;
       if(o.type==='mud'&&r.grounded&&r.height<.75&&r.x>=o.x){if(r.name==='player'&&r.landInvuln>0)continue;r._touched.add(o.id);r.muds++;r.slipLeft=.52*(S.modifiers.mudMul||1);r.inMud=true;r.lane=r.lanePos<.5?0:r.lanePos<1.5?1:2;fire('slip',r,{duration:r.slipLeft,objectId:o.id});}
       else if(o.type==='block'&&r.height<o.h+.15){
         r._touched.add(o.id);
         if(r.name==='player'&&((r.airBoost&&!r.grounded)||r.landInvuln>0)){
           r.smashChain++;
           fire('smash',r,{objectId:o.id,chain:r.smashChain,stage:S.stage});continue;
         }
         r.hits++;
         if(r.name==='player'){const every=S.modifiers.angerEvery||1;S.angerCarry++;if(S.angerCarry>=every){S.angerCarry=0;S.anger=Math.min(S.maxAnger,S.anger+1);}}
         fire('comment',r,{objectId:o.id,label:o.label,anger:S.anger,maxAnger:S.maxAnger});
         if(r.name==='player'&&S.anger===S.maxAnger){
           S.status='gameover';S.reason='anger';S.won=false;S.winner=null;
           fire('angerMax',r,{reason:'anger',anger:S.anger,maxAnger:S.maxAnger});break;
         }
       }
     }return ox;
   }
   function cpu(){const r=S.rival,p=S.player;
     if((ai.think-=H)<=0){
       ai.think=.16+.18*ai.roll();
       const hot=gates.find(o=>!r._touched.has(o.id)&&o.x>r.x+2&&o.x<r.x+36&&o.lane===r.lane);
       if(hot&&ai.seen!==hot.id){ai.seen=hot.id;if(ai.roll()<.64){
         const options=[0,1,2].filter(l=>l!==r.lane&&!gates.some(o=>o.lane===l&&o.x>r.x&&o.x<r.x+41));
         ai.aim=options.sort((x,y)=>Math.abs(x-r.lane)-Math.abs(y-r.lane))[0]??r.lane;
       }}else if(Math.abs(p.x-r.x)<12&&p.lane===r.lane&&ai.roll()<.36){
         const options=[0,1,2].filter(l=>l!==p.lane&&!gates.some(o=>o.lane===l&&o.x>r.x&&o.x<r.x+35));
         if(options.length)ai.aim=options[0];
       }else if(ai.roll()<.035)ai.aim=Math.floor(ai.roll()*3);
       if(r.grounded)ai.airFor=.28+ai.roll()*.60;
     }
     // Prefer the opening slalom, yielding to the player's lane below.
     if(r.x<212&&gates[0]?.x===29&&gates[1]?.x===64)ai.aim=r.x<13?0:r.x<37?1:2;
     // Skilled rivals line up for the middle finale before its takeoff. This is a lane target, not a warp.
     if(ai.ace&&r.x>4195&&r.x<4320)ai.aim=1;
     const next=Math.sign(ai.aim-r.lane);
     // Avoid steering into Milk on purpose. A player lane change still connects.
     const edge=Math.abs(r.x-p.x)<13&&r.lane+next===p.lane?0:next;
     return {lane:Math.abs(r.lanePos-r.lane)<.08?edge:0,tap:!r.grounded&&!r.airBroken&&r.danger&&ai.airFor<.78&&r.warningAge>.07};
   }
   function tick(input){refresh();const p=S.player,r=S.rival,gap=r.x-p.x,oldP=solve(p,input);if(S.status!=='racing'){
       // Freeze at this fixed tick's boundary for both racers, not before the
       // rival's final inertial displacement (otherwise its gap jumps by one tick).
       const v=(p.x-oldP)/H,low=Math.max(0,v-1.4*(gap+4.4)),high=Math.min(S.airTop,Math.max(0,v+1.25*(20.2-gap)));
       r.x+=H*clamp(r.speed,Math.min(low,high),high);S.time+=H;S.lead=p.x-r.x;return;
     }const oldR=solve(r,cpu(),{gap,v:(p.x-oldP)/H});S.time+=H;
     // The visible bikes span about 19 and 13 metres. Use the solid body
     // inside the wheels, with separate lane and jump-height gates.
     const touching=Math.abs(p.x-r.x)<=12.8&&Math.abs(p.lanePos-r.lanePos)<.5&&Math.abs(p.height-r.height)<3.5;
     if(!touching)ai.contactLock=false;
     if(touching&&!ai.contactLock&&!p.crashLeft&&!r.crashLeft&&!p.invuln&&!r.invuln){
       ai.contactLock=true;
       p.contacts++;fire('contact',p,{other:r.name,fromBehind:gap>=0});
       trip(r,'ram',.64,{other:p.name});
       if(S.anger>0&&!S.modifiers.noHeart&&(S.heartStage!==S.stage||S.heartExtraLeft>0)){
         if(S.heartStage===S.stage)S.heartExtraLeft--;S.heartStage=S.stage;S.anger=Math.max(0,S.anger-(S.modifiers.heartHeal||1));
         fire('heart',p,{stage:S.stage,anger:S.anger,sourceX:r.x,sourceLane:r.lanePos});
       }
     }
     S.lead=p.x-r.x;
     // Stage gate: host may pause for the inter-story (no countdown on
     // resume). Position, anger and AI are kept; stage modifiers expire here.
     while(S.stage<3&&p.x>=STAGES[S.stage]){
       const from=S.stage;S.stage++;S.airTop=AIR_CAP[S.stage-1];S.modifiers={};S.angerCarry=0;S.heartExtraLeft=0;
       fire('stage',p,{stage:S.stage,from,start:STAGES[from],end:STAGES[S.stage],anger:S.anger});
     }
     if(Math.abs(S.lead)>1.4){const sign=Math.sign(S.lead);if(ai.leadSign!==sign){fire('pass',sign>0?p:r,{});ai.leadSign=sign;}}
     if(p.x>=DIST||r.x>=DIST){
       const pf=p.x>=DIST?(DIST-oldP)/(p.x-oldP):Infinity,rf=r.x>=DIST?(DIST-oldR)/(r.x-oldR):Infinity,f=clamp(Math.min(pf,rf),0,1);
       p.x=oldP+(p.x-oldP)*f;r.x=oldR+(r.x-oldR)*f;S.lead=p.x-r.x;
       S.time-=H*(1-f);S.finishTime=S.time;S.won=pf<=rf;S.winner=S.won?'player':'rival';S.status='finished';fire('finish',S.won?p:r,{won:S.won});
     }
   }
   function step(dt,input={}){signals=[];if(S.status!=='racing'||!Number.isFinite(dt)||dt<=0)return signals;
     if(input?.lane&&Number.isFinite(input.lane)&&queue.length<2)queue.push(Math.sign(input.lane));
     if(input?.tap&&!tapWas)tapQ=Math.min(2,tapQ+1);tapWas=!!input?.tap;carry+=Math.min(.25,dt);
     while(carry+1e-10>=H&&S.status==='racing'){carry-=H;tick({tap:tapQ>0,lane:queue.shift()||0});if(tapQ)tapQ--;}
     return signals;}
   function applyModifiers(m){if(!m)return S.modifiers;S.modifiers={...S.modifiers,...m};
     if(m.angerDelta)S.anger=Math.max(0,Math.min(S.maxAnger,S.anger+m.angerDelta));
     if(m.heartExtra)S.heartExtraLeft=(S.heartExtraLeft||0)+m.heartExtra;
     return S.modifiers;}
   reset(seed);return {state:S,step,reset,applyModifiers};
 }
 return {create,distance:DIST,stageBounds:STAGES,tick:H,baseSpeed:BASE,maxSpeed:TOP,stageAirSpeeds:AIR_CAP};
});
