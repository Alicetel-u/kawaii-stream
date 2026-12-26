/* Chapter 5: original fictional arcade three-lane zombie defense. No real-world weapon simulation. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.Zombie231=api;})(typeof globalThis!=='undefined'?globalThis:this,()=>{
'use strict';
const DUR=[29,31,34],BOSS_TYPES=['bossShield','bossRusher','boss'],BOSS_NAMES=['重装ゾンビ','俊敏変異体','巨大変異体'],NAMES=['商店街','地下通路','崩壊した大通り'],TRANSITION=1.64,FINAL_INTRO=2.55,FINAL_CHARGE=1.35,FINAL_BLAST=2.40,WEAPONS=[
 {name:'ハンドガン',interval:.34,damage:12,color:'#ffcf70'},
 {name:'連射銃',interval:.14,damage:11,color:'#ffde9d'},
 {name:'貫通銃',interval:.355,damage:34,pierce:2,color:'#a5f6ec'},
 {name:'重火器',interval:.245,damage:50,blast:1,color:'#ffdd70'}
],FOES={zombie:{hp:22,vel:.115,size:1,damage:1},runner:{hp:17,vel:.192,size:.81,damage:1},brute:{hp:67,vel:.086,size:1.34,damage:2},elite:{hp:290,vel:.122,size:1.72,damage:2},
bossShield:{hp:340,vel:.041,size:1.85,damage:2,boss:true},bossRusher:{hp:480,vel:.049,size:2.0,damage:2,boss:true},boss:{hp:950,vel:.035,size:2.32,damage:2,boss:true}};
const CASE_HP=[0,37,60,80],PROP_HP={drum:20,barrier:43,med:24},GUARD_MAX=3;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function create(emit=()=>{},seed=90231){
 let state={phase:'ready',stage:0,t:0,stageT:0,phaseT:0,hp:7,maxHp:7,guard:0,guards:[0,0,0],maxGuard:GUARD_MAX,guardsCollected:0,guardBlocks:0,guardDamage:0,guardAt:[-99,-99,-99],guardHitAt:[-99,-99,-99],weapon:0,lane:1,visualLane:1,facing:1,turnFrom:1,turnAt:-99,faceScale:1,shots:0,hits:0,kills:0,breaches:0,upgrades:0,boxesBroken:0,boxHits:0,heals:0,drumsBroken:0,barriersBroken:0,pierceHits:0,bossWarned:false,bossSeen:false,bossDead:false,bossHP:0,bossMaxHP:0,bossType:null,bossesKilled:0,bossDeadAt:-99,bossArmor:0,bossArmorMax:0,bossWeakUntil:0,bossStaggerUntil:0,bossDodges:0,bossAttackHits:0,bossKnockbacks:0,finalCaught:false,finalBoss:null,dangerLane:null,dangerLanes:[],safeLane:-1,dangerUntil:0,chain:0,lastKill:-99,totalWave:0};
 const enemies=[],pickups=[],shots=[],corpses=[];let id=0,spawnAt=.45,fireAt=0,nextSide=0,dropPlan=[],rushPlan=[],boss=null,worldT=0,acc=0,eliteAt=Infinity,eliteCount=0,finalBlastSource=null;
 const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 function event(k,d={}){emit(k,{...d,t:state.t,stage:state.stage})}
 function plan(){
  const lv=state.stage+1,st=state.stage,first=[12,10.3,9.6][st];
  // Barriers are fixed infrastructure of this area, not equipment carried onward.
  state.guards.fill(0);state.guard=0;state.guardAt.fill(-99);state.guardHitAt.fill(-99);
  state.bossWarned=false;state.bossSeen=false;state.bossDead=false;state.bossHP=state.bossMaxHP=0;state.bossType=null;state.bossDeadAt=-99;state.bossArmor=state.bossArmorMax=state.bossWeakUntil=state.bossStaggerUntil=0;clearDanger();
  dropPlan=[
    {at:first,target:lv,lane:st===0?0:2},{at:first+8.4,target:lv,lane:st===1?0:2},{at:DUR[st]-2,target:lv,lane:1},
    {at:14.3,med:true,lane:1},{at:26,med:true,lane:st===0?2:0},
    {at:5.2,prop:'drum',lane:st===0?2:0},{at:st===0?17.2:14,prop:'barrier',lane:st===1?2:1},
    ...(st>0?[{at:22.3,prop:'drum',lane:st===1?1:2}]:[]),
    ...(st===2?[{at:12.1,prop:'drum',lane:1},{at:27,prop:'barrier',lane:0}]:[])
   ].sort((a,b)=>a.at-b.at);spawnAt=.55;fireAt=0;nextSide=0;
  eliteAt=state.weapon===3?5.8:Infinity;eliteCount=0;
  rushPlan=st===0?[8.2,21.4]:st===1?[7.5,17.8,26.3]:[6.8,15.7,24.2];
 }
 plan();
 function lane(n){if(['finalIntro','finalDying','finalBlast','won','lost'].includes(state.phase))return;n=clamp(Math.round(n),0,2);if(n!==state.lane){let from=state.lane;const face=Math.sign(n-from);state.lane=n;if(face!==state.facing){state.turnFrom=state.faceScale;state.turnAt=state.t;state.facing=face;}event('move',{from,lane:n,facing:state.facing});}}
 function add(type,l,p=-.055){
  const def=FOES[type],mult=1+state.stage*.12,isBoss=!!def.boss,heavy=state.weapon===3,hard=heavy&&!isBoss&&type!=='elite',hp=type==='elite'?def.hp:isBoss?(type==='boss'&&heavy?Math.round(def.hp*1.24):def.hp):Math.round(def.hp*(1+state.stage*.22)*(hard?(type==='brute'?1.60:type==='runner'?2.32:1.90):1));
  let a={id:++id,type,boss:isBoss,lane:l,visualLane:l,p,hp,maxHp:hp,speed:def.vel*mult*(hard?1.09:1),size:def.size,age:0,hit:0,slow:0,lean:0,seed:rng()*100,nextAction:1.55,telegraph:null,cycle:0};
  if(isBoss){a.speed=def.vel;a.armor=type==='bossShield'?73:0;a.weakUntil=0;a.staggerUntil=0;a.lastKnock=-99;boss=a;state.bossSeen=true;state.bossHP=state.bossMaxHP=a.hp;state.bossArmor=state.bossArmorMax=a.armor;state.bossType=type;event('boss',{lane:l,hp:a.hp,type,name:BOSS_NAMES[state.stage],armor:a.armor});}
  enemies.push(a);return a;
 }
 function spawnGroup(){
  const st=state.stage,t=state.stageT,n=state.totalWave++,base=(nextSide+++(rng()<.20?1:0))%3,alt=(base+1+(n%2))%3,bossLive=!!boss&&!boss.dead;
  if(bossLive){
   // Pressure continues through the boss but the boss remains a distinct readable target.
   add(n%3===0?'runner':'zombie',base,-.035);if(n%2===0)add(st===2&&n%4===0?'brute':'zombie',alt,-.12);if(state.weapon===3&&n%3===0)add('runner',(base+2)%3,-.23);
   spawnAt+=st===2?1.19:st===1?1.51:1.73;return;
  }
  if(st===0){
   add(n>2&&n%4===1?'runner':'zombie',base);
   if(n%4!==1)add(n>4&&n%5===0?'runner':'zombie',alt,-.12);
   if(n%4===3)add('zombie',base,-.23);
   if(n>=3&&n%7===0)add('brute',(base+2)%3,-.17);
   spawnAt+=Math.max(1.25,2.08-t*.024);
  }else if(st===1){
   add(n%5===2?'brute':n%3===1?'runner':'zombie',base);
   add(n%4===0?'runner':'zombie',alt,-.085);
   if(n%3!==1)add('zombie',(base+2)%3,-.18);if(t>12&&n%5===0)add('runner',base,-.28);
   spawnAt+=Math.max(.84,1.54-t*.017);
  }else{
   add(n%4===1?'brute':n%2===0?'runner':'zombie',base);add(n%3===0?'runner':'zombie',alt,-.10);
   add(n%3===0?'brute':'zombie',(base+2)%3,-.20);
   if(t>6&&n%2===0){add('runner',base,-.28);add('zombie',alt,-.35);}if(state.weapon===3&&n%4===0)add('brute',(base+2)%3,-.32);
   spawnAt+=Math.max(.60,1.21-t*.018);
  }
 }
 function drop(q){
  if(!q.med&&!q.prop&&state.weapon>=q.target)return;
  if(q.med&&state.hp===state.maxHp)return;
  const target=q.med||q.prop?undefined:Math.min(q.target,state.weapon+1),type=q.med?'med':q.prop||'weapon',hp=q.med?PROP_HP.med:q.prop?PROP_HP[q.prop]:CASE_HP[target];
  let a={id:++id,type,target,lane:q.lane,p:-.015,speed:q.med?.17:q.prop==='drum'?.123:q.prop==='barrier'?.115:.142,age:0,dead:false,hp,maxHp:hp,hit:0};
  pickups.push(a);event('drop',{...a});
 }
 function bullet(dest,damage,kind){
  const w=WEAPONS[kind];
  shots.push({id:++id,lane:dest,from:state.visualLane,p:1.075,prev:1.075,v:[2.6,3.5,3.55,2.95][kind],damage,kind,ttl:1,age:0,pierce:w.pierce||0,touched:[],face:state.faceScale,facing:state.facing,extra:0,laneAtFire:state.lane});
 }
 function fire(){const w=WEAPONS[state.weapon],l=state.lane;state.shots++;bullet(l,w.damage,state.weapon);event('fire',{lane:l,from:state.visualLane,weapon:state.weapon,shots:state.shots});fireAt=state.stageT+w.interval;}
 function clearDanger(){state.dangerLane=null;state.dangerLanes=[];state.safeLane=-1;state.dangerUntil=0;}
 function stagger(a,reason,weak=0,depth=.07,duration=.43){if(!a||a.dead)return;a.p=Math.max(.20,a.p-depth);a.staggerUntil=Math.max(a.staggerUntil||0,worldT+duration);state.bossStaggerUntil=a.staggerUntil;a.hit=worldT+.18;state.bossKnockbacks++;event('bossKnockback',{id:a.id,lane:a.lane,p:a.p,type:a.type,reason,depth,duration});if(weak>0){a.weakUntil=worldT+weak;a.weakMult=reason==='evade'?1.63:1.28;state.bossWeakUntil=a.weakUntil;event('bossWeak',{lane:a.lane,p:a.p,type:a.type,reason,duration:weak,mult:a.weakMult});}}
 function hurt(a,d,b,source='bullet',origin=null){
  if(a.dead||a.boss&&a.age<.68)return false;
  if(a.boss&&a.armor>0){const absorbed=Math.min(a.armor,d);a.armor-=absorbed;state.bossArmor=a.armor;state.hits++;a.hit=worldT+.13;event('armorHit',{id:a.id,lane:a.lane,p:a.p,damage:absorbed,armor:a.armor});d-=absorbed;
   if(a.armor===0){event('armorBreak',{id:a.id,lane:a.lane,p:a.p,type:a.type});if(a.telegraph){a.telegraph=null;clearDanger();a.nextAction=a.age+.80;event('bossInterrupt',{lane:a.lane,p:a.p});}stagger(a,'armorBreak',2.3,.115,.48);}
   if(d===0)return false;
  }
  if(a.boss&&a.weakUntil>worldT)d=Math.round(d*(a.weakMult||1.28));
  a.hp=Math.max(0,a.hp-d);state.hits++;a.hit=worldT+.13;a.lean=(a.lane%2?-1:1)*.14;
  event('hit',{id:a.id,type:a.type,lane:a.lane,p:a.p,damage:d,weapon:b.kind,source,hp:a.hp});
  if(a.boss){state.bossHP=a.hp;if(a.hp>0&&worldT-a.lastKnock>.37){a.lastKnock=worldT;stagger(a,'hit',0,b.kind===3?.032:.016,.13);}}
  if(a.hp===0){
   a.dead=true;state.kills++;state.chain=worldT-state.lastKill<.55?state.chain+1:1;state.lastKill=worldT;
   const detonation=source==='bossDetonation',explosive=a.boss||detonation||source==='drum'||source==='blast'||b.kind===3,side=origin&&origin.lane!==a.lane?Math.sign(a.lane-origin.lane):a.lane===0?-1:a.lane===2?1:rng()<.5?-1:1;
   const final=a.boss&&state.stage===2;
   corpses.push({...a,finalHold:final,t:0,flight:final?8:a.boss?1.28:explosive?(detonation?1.24:source==='drum'?1.13:.86):.58,kick:side*(explosive?(detonation?.85:source==='drum'?.65:.43)+rng()*.22:.23+rng()*.22),power:b.kind,explosive,blastSource:source,depthKick:origin?Math.sign(a.p-origin.p||-.1):0});
   event('kill',{id:a.id,type:a.type,lane:a.lane,p:a.p,weapon:b.kind,source,explosive,chain:state.chain,kills:state.kills});
   if(a.boss){state.bossDead=true;state.bossesKilled++;state.bossDeadAt=worldT;clearDanger();if(boss)boss.dead=true;event('bossDown',{lane:a.lane,p:a.p,type:a.type,bosses:state.bossesKilled,final});
    if(final){state.finalBoss={lane:a.lane,p:a.p,type:a.type};finalBlastSource=b;state.phase='finalDying';state.phaseT=0;shots.length=0;event('finalCharge',{...state.finalBoss,duration:FINAL_CHARGE});}
    else {detonate(a,b);shots.length=0;}}
   return true;
  }return false;
 }
 function detonate(a,b){
  let count=0;for(let v of [...enemies])if(!v.dead&&!v.boss){if(hurt(v,v.hp,b,'bossDetonation',{lane:a.lane,p:a.p}))count++;}
  event('bossDetonation',{lane:a.lane,p:a.p,type:a.type,killed:count,final:state.stage===2});
 }
 function hurtProp(a,d,b,source='bullet',wave=null){
  if(a.dead)return false;a.hp=Math.max(0,a.hp-d);a.hit=worldT+.16;
  if(a.type==='weapon'){state.boxHits++;event('caseHit',{id:a.id,type:a.type,target:a.target,lane:a.lane,p:a.p,damage:d,weapon:b.kind,source,hp:a.hp,maxHp:a.maxHp});}
  else event('propHit',{id:a.id,type:a.type,lane:a.lane,p:a.p,damage:d,weapon:b.kind,source,hp:a.hp,maxHp:a.maxHp});
  if(a.hp>0)return false;
  a.dead=true;
  if(a.type==='weapon'){
   state.boxesBroken++;event('caseBreak',{id:a.id,lane:a.lane,p:a.p,target:a.target,weapon:b.kind,hp:0});
   if(a.target>state.weapon){state.weapon=a.target;state.upgrades++;if(state.weapon===3){eliteAt=state.stageT+1.8;eliteCount=0;}fireAt=Math.min(fireAt,state.stageT+.025);event('upgrade',{id:a.id,lane:a.lane,p:a.p,weapon:state.weapon,source:'caseBreak'});}
  }else if(a.type==='med'){
   const before=state.hp;state.hp=Math.min(state.maxHp,state.hp+2);const amount=state.hp-before;if(amount>0)state.heals++;
   event('heal',{id:a.id,lane:a.lane,p:a.p,hp:state.hp,amount,source});
  }else if(a.type==='drum'){
   state.drumsBroken++;explode(a,b,'drum',wave);
  }else {state.barriersBroken++;event('barrierBreak',{id:a.id,lane:a.lane,p:a.p,weapon:b.kind});
   // Place the defensive object permanently in the lane where it was obtained,
   // independently of later player movement. Reacquisition replenishes that lane only.
   const l=a.lane,before=state.guards[l];state.guards[l]=GUARD_MAX;state.guard=state.guards.reduce((x,y)=>x+y,0);state.guardAt[l]=state.t;state.guardsCollected++;event('guardEquip',{id:a.id,lane:l,p:a.p,guard:state.guards[l],before});}
  return true;
 }
 function explode(a,b,source='blast',wave=null){
  const drum=source==='drum',l=a.lane,loc=a.p,chain=wave||{seen:new Set(),origin:{lane:l,p:loc}};
  // The large drum consumes every visible non-boss enemy and destructible item in
  // all three lanes. Heavy projectiles cover all lanes within a generous local zone.
  // A single chain cannot repeatedly damage the same entity, including other drums.
  chain.seen.add(a.id);
  const targets=[...enemies,...pickups].filter(v=>v!==a&&!v.dead&&!chain.seen.has(v.id)&&v.p>=-.06&&v.p<=1.06&&(drum||Math.abs(v.p-loc)<=.26)&&!(v.boss&&v.age<.68));
  event(drum?'drumBlast':'blast',{id:a.id,lane:l,p:loc,weapon:b.kind,wide:drum,targets:targets.length,radius:drum?1.1:.26,depth:wave?1:0});
  let affected=0,killed=0;
  for(let v of targets){if(v.dead||chain.seen.has(v.id))continue;chain.seen.add(v.id);affected++;
   const delta=Math.abs(v.lane-l),near=Math.abs(v.p-loc)<.17&&delta<=1;
   const d=drum?(v.boss?Math.round(v.maxHp*.27):v.hp):(v.type==='elite'?(delta===0?24:delta===1?13:5):v.boss?(near?48:20):delta===0?(near?77:47):delta===1?(near?32:16):10);
   if(FOES[v.type]){if(hurt(v,d,b,source,{lane:l,p:loc}))killed++;else if(drum||(near&&delta===0&&v.type!=='elite')){v.slow=drum?.55:.14;v.p=Math.max(-.035,v.p-(drum?.075:.024));}}
   else hurtProp(v,d,b,source,chain);
  }
  event('blastResult',{lane:l,p:loc,source,affected,killed});
 }
 function impact(a,b){if(FOES[a.type])hurt(a,b.damage,b);else hurtProp(a,b.damage,b);
  if(state.phase==='finalDying')return;
  if(b.kind===3&&!(a.type==='drum'&&a.dead))explode(a,b);
 }
 function bullets(dt){
  for(let b of shots){if(b.dead)continue;b.age+=dt;b.prev=b.p;b.p-=b.v*dt;
   const targets=[...enemies,...pickups].filter(a=>!a.dead&&!b.touched.includes(a.id)&&a.lane===b.lane&&a.p>=b.p-.018&&a.p<=b.prev+.03).sort((a,c)=>c.p-a.p);
   for(let a of targets){if(a.dead)continue;b.touched.push(a.id);impact(a,b);if(state.phase==='finalDying')break;
    if(b.pierce>0){b.pierce--;state.pierceHits++;event('pierce',{lane:a.lane,p:a.p,remaining:b.pierce});b.damage=Math.max(12,Math.round(b.damage*.74));}
    else {b.dead=true;break;}
   }
   if(b.p<-.16||b.age>b.ttl)b.dead=true;
  }
  for(let i=shots.length-1;i>=0;i--)if(shots[i].dead)shots.splice(i,1);
 }
 function damagePlayer(a,l,amount,reason='breach'){
  const absorbed=Math.min(state.guards[l],amount),remainder=amount-absorbed;
  if(absorbed){state.guards[l]-=absorbed;state.guard=state.guards.reduce((x,y)=>x+y,0);state.guardHitAt[l]=state.t;state.guardBlocks++;state.guardDamage+=absorbed;
   event('guardHit',{id:a.id,type:a.type,lane:l,sourceLane:l,p:1,amount:absorbed,guard:state.guards[l],hp:state.hp});
   if(state.guards[l]===0)event('guardShatter',{lane:l,p:1,guard:0});}
  if(remainder){state.hp=Math.max(0,state.hp-remainder);event('damage',{id:a.id,type:a.type,lane:l,p:1,hp:state.hp,amount:remainder,reason});}
  if(!state.hp){state.phase='lost';state.phaseT=0;event('lose',{kills:state.kills});}
  return remainder;
 }
 function breach(a){
  if(a.dead)return;state.breaches++;damagePlayer(a,a.lane,FOES[a.type].damage);
  if(a.boss&&state.hp>0){a.p=.42;a.lane=(a.lane+1+(state.breaches%2))%3;a.hit=worldT+.2;a.telegraph=null;a.nextAction=a.age+1.5;clearDanger();event('bossCharge',{lane:a.lane,type:a.type,p:a.p});}else a.dead=true;
 }
 function pickupTick(dt){
  for(let a of pickups){if(a.dead)continue;a.age+=dt;a.p+=a.speed*dt;
   if(a.p>=1.16){a.dead=true;event('missPickup',{id:a.id,type:a.type,lane:a.lane,hp:a.hp});}
  }
  for(let i=pickups.length-1;i>=0;i--)if(pickups[i].dead)pickups.splice(i,1);
 }
 function bossActions(a){
  if(!a||a.dead)return;
  if(a.telegraph&&a.age>=a.telegraph.at){
   const q=a.telegraph;a.telegraph=null;a.lane=q.lane;clearDanger();for(const l of q.lanes)event('bossImpact',{lane:l,p:1,action:q.action,guard:state.guards[l]>0,player:state.lane===l});event('bossCharge',{lane:a.lane,lanes:q.lanes,p:a.p,type:a.type,action:q.action});
   if(q.action==='shieldRush'){a.p=Math.min(.87,a.p+.12);}
   else if(q.action==='sidestep'){a.p=Math.min(.87,a.p+.05);add('runner',(a.lane+2)%3,-.02);}
   else{a.p=Math.min(.87,a.p+.04);add('runner',(a.lane+1)%3,-.03);add('brute',(a.lane+2)%3,-.14);event('horde',{count:2});}
   if(q.lanes.includes(state.lane)){state.bossAttackHits++;const damage=damagePlayer(a,state.lane,q.action==='groundBurst'?2:1,'bossAttack');event('bossAttackHit',{lane:state.lane,lanes:q.lanes,damage,guard:state.guards[state.lane],action:q.action});}
   else{state.bossDodges++;event('bossEvade',{lane:state.lane,lanes:q.lanes,p:a.p,action:q.action});stagger(a,'evade',q.action==='groundBurst'?2.65:2.2,.07,.46);}
  }else if(a.telegraph&&a.age>=a.telegraph.launchAt&&!a.telegraph.launched){a.telegraph.launched=true;event('bossLaunch',{lane:a.lane,lanes:a.telegraph.lanes,p:a.p,action:a.telegraph.action});}
  else if(!a.telegraph&&a.age>=a.nextAction&&a.staggerUntil<=worldT){
   const st=state.stage,action=st===0?'shieldRush':st===1?'sidestep':'groundBurst',duration=st===0?1.02:st===1?1.12:1.28;
   const safe=st===0?-1:st===1?(state.lane===0?2:state.lane===2?0:a.cycle%2?0:2):(a.cycle+1)%3,lanes=st===0?[a.lane]:[0,1,2].filter(l=>l!==safe),target=st===0?a.lane:lanes[a.cycle%lanes.length];
   a.cycle++;a.telegraph={at:a.age+duration,launchAt:a.age+duration-.58,lane:target,lanes,action};a.nextAction=a.age+[4.1,3.25,3.65][st];
   state.dangerLane=target;state.dangerLanes=lanes;state.safeLane=safe;state.dangerUntil=worldT+duration;event('bossDanger',{lane:target,lanes,safe,p:a.p,type:a.type,action,duration});
  }
 }
 function switchStage(){state.phase='transition';state.phaseT=0;event('stageClear',{remaining:enemies.filter(e=>!e.dead).length,kills:state.kills,bosses:state.bossesKilled});for(let a of enemies)if(!a.dead){a.dead=true;event('withdraw',{id:a.id,type:a.type,lane:a.lane,p:a.p});}enemies.length=0;shots.length=0;pickups.length=0;}
 function step(dt){
  state.phaseT+=dt;state.t+=dt;worldT+=dt;state.visualLane+=(state.lane-state.visualLane)*Math.min(1,dt*24);
  const u=clamp((state.t-state.turnAt)/.135,0,1),q=u*u*(3-2*u);state.faceScale=state.turnFrom+(state.facing-state.turnFrom)*q;
  for(let c of corpses)c.t+=dt;for(let i=corpses.length-1;i>=0;i--)if(corpses[i].t>corpses[i].flight)corpses.splice(i,1);
  if(state.phase==='won'||state.phase==='lost')return;
  // Final cinematic phases freeze combat, input and the wave clock. They cannot be skipped.
  if(state.phase==='finalIntro'){if(state.phaseT>=FINAL_INTRO){state.phase='active';state.phaseT=0;event('finalIntroEnd',{...state.finalBoss});}return;}
  if(state.phase==='finalDying'){if(state.phaseT>=FINAL_CHARGE){
    const a=state.finalBoss;detonate(a,finalBlastSource);shots.length=0;pickups.length=0;enemies.length=0;
    state.finalCaught=true;state.phase='finalBlast';state.phaseT=0;event('finalDetonation',{...a,playerLane:state.lane,duration:FINAL_BLAST,caught:true});
   }return;}
  if(state.phase==='finalBlast'){if(state.phaseT>=FINAL_BLAST){state.phase='won';state.phaseT=0;event('victory',{kills:state.kills,hp:state.hp,bosses:state.bossesKilled,caught:true});}return;}
  if(state.phase==='ready'){if(state.phaseT>=1.50){state.phase='active';state.phaseT=0;event('ready',{weapon:state.weapon});}return;}
  if(state.phase==='transition'){if(state.phaseT>=TRANSITION){state.stage++;state.stageT=0;state.phase='active';state.phaseT=0;enemies.length=0;corpses.length=0;boss=null;plan();event('stage',{stage:state.stage,name:NAMES[state.stage]});}return;}
  state.stageT+=dt;
  // Heavy power draws an armored mid-boss into a different lane. The elite is deliberately
  // resistant to indirect splash; direct heavy shots are unchanged and drums still clear the field.
  if(state.weapon===3&&state.stageT>=eliteAt&&eliteCount<2&&!state.bossDead){
   const l=state.lane===0?2:state.lane===2?0:(eliteCount%2?2:0),a=add('elite',l,.015);eliteCount++;eliteAt=state.stageT+7.4;event('eliteArrival',{id:a.id,lane:l,p:a.p,hp:a.hp});
  }
  while(state.stageT>=spawnAt&&state.phase==='active'&&!state.bossDead)spawnGroup();
  while(rushPlan.length&&state.stageT>=rushPlan[0]){rushPlan.shift();let st=state.stage;for(let l=0;l<3;l++){add(st===2&&l===1?'brute':'zombie',l,-.014);add(st>0?'runner':'zombie',l,-.13);if(st===2){add('zombie',l,-.24);add(l===1?'brute':'runner',l,-.36);}}event('horde',{count:st===2?12:6});}
  while(dropPlan.length&&state.stageT>=dropPlan[0].at)drop(dropPlan.shift());
  const bossAt=DUR[state.stage];if(!state.bossWarned&&state.stageT>=bossAt-1.55){state.bossWarned=true;event('bossWarning',{lane:1,type:BOSS_TYPES[state.stage],name:BOSS_NAMES[state.stage]});}
  if(!state.bossSeen&&state.stageT>=bossAt){
   const a=add(BOSS_TYPES[state.stage],1,state.stage===0?.44:state.stage===1?.45:.40);
   if(state.stage===2){state.finalBoss={lane:a.lane,p:a.p,type:a.type};state.phase='finalIntro';state.phaseT=0;event('finalIntro',{...state.finalBoss,name:BOSS_NAMES[2],duration:FINAL_INTRO});return;}
  }
  bossActions(boss);if(state.phase==='lost')return;
  if(!state.bossDead&&state.stageT>=fireAt)fire();
  bullets(dt);if(state.phase==='finalDying'){for(let i=enemies.length-1;i>=0;i--)if(enemies[i].dead)enemies.splice(i,1);for(let i=pickups.length-1;i>=0;i--)if(pickups[i].dead)pickups.splice(i,1);return;}pickupTick(dt);
  for(let a of enemies){if(a.dead)continue;a.age+=dt;a.visualLane+=(a.lane-a.visualLane)*Math.min(1,dt*12);
   let pace=a.slow>0?.42:1;if(a.boss&&a.telegraph)pace=.33;if(a.boss&&a.staggerUntil>worldT)pace=.12;
   a.slow=Math.max(0,a.slow-dt);a.p+=a.speed*pace*dt;
   if(a.p>=1&&!state.bossDead)breach(a);if(state.phase==='lost')break;
  }
  for(let i=enemies.length-1;i>=0;i--)if(enemies[i].dead)enemies.splice(i,1);
  if(state.phase==='lost')return;
  if(state.bossDead&&worldT-state.bossDeadAt>1.37){
   if(state.stage<2)switchStage();
   else if(!state.finalCaught){throw new Error('Final boss must complete the self-detonation sequence');}
  }
 }
 function advance(dt){acc+=clamp(dt,0,.25);const d=1/120;while(acc>=d){acc-=d;step(d);}}
 return{state,enemies,pickups,shots,corpses,advance,lane,get duration(){return DUR[state.stage];},seed:()=>seed};
}
return{create,DUR,NAMES,WEAPONS,FOES,CASE_HP,PROP_HP,GUARD_MAX,BOSS_TYPES,BOSS_NAMES,TRANSITION,FINAL_INTRO,FINAL_CHARGE,FINAL_BLAST};
});
