(function(api) {
 if (typeof module==='object') module.exports=api; else window.Survival=api;
})((function(){
 const WAVES=[[12,13,14],[14,14,16],[15,16,17]], STORY_SECONDS=[5.36,5.4,5.2,6.0,5.1,6.06,6.38,6.19,6.22], BOSS_SECONDS=64, TYPES={
  jab:{words:['今の誰？','声ちがくね？','怪しすぎｗ','男の声した','説明まだ？'],hp:1,speed:72},
  leak:{words:['切り抜くわ','拡散しといた','もうスクショした'],hp:2,speed:88},
  raid:{words:['彼氏確定ｗ','同棲バレた？','言い訳はよ'],hp:3,speed:64},
  dash:{words:['早送り切り抜き'],hp:4,speed:65},
  echo:{words:['転載ミラー'],hp:5,speed:72},
  shard:{words:['再転載'],hp:1,speed:104},
  pin:{words:['固定デマ'],hp:14,speed:48},
  boss:{words:['同棲確定!?'],hp:204,speed:49},
 };
 const LEVELS=[
  {need:0,n:1,range:85,rate:.58,damage:1,name:'',desc:''},
  {need:4,n:3,range:92,rate:.55,damage:1,name:'ワイドスラッシュ！',desc:'扇の中を最大3体まとめて斬る'},
  {need:12,n:3,range:95,rate:.51,damage:1,name:'ツインハート！',desc:'触れて壊す回転刃が2枚に'},
  {need:22,n:3,range:100,rate:.49,damage:2,name:'チェイン雷撃！',desc:'雷が近い敵に次々伝わる'},
  {need:36,n:4,range:106,rate:.46,damage:2,name:'ハートマグネット！',desc:'離れたハートも引き寄せる'},
  {need:56,n:5,range:110,rate:.44,damage:3,name:'ハートノヴァ！',desc:'広がる衝撃波で全方向を攻撃'},
  {need:80,n:6,range:114,rate:.41,damage:3,name:'ハートシールド！',desc:'各試合で攻撃を1回防ぐ'}
 ];
 const OVERDRIVE=[
  {need:0,name:'',desc:''},
  {need:4,name:'ファントムブレード！',desc:'回転刃がもう1枚追加'},
  {need:11,name:'ツインノヴァ！',desc:'衝撃波が時間差で2連発'},
  {need:20,name:'ハートフィーバー！',desc:'雷撃が5体へ連鎖、遠くのハートも引き寄せる'}
 ];
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const runSpeed=lv=>211+lv*7;
 const ORBITS=[
  {n:1,r:49,speed:3.45,size:41,hit:16},
  {n:2,r:65,speed:4.12,size:48,hit:19},
  {n:3,r:79,speed:4.87,size:54,hit:22}
 ];
 const tOrbit=s=>s.t;
 const orbitConfig=(m,lv=null,over=0)=>{
  const q=ORBITS[m-1]||ORBITS[0];
  return lv==null?q:{...q,n:(lv<2?1:lv<5?2:3)+(over>=1?1:0),hit:lv<2?16:lv<5?19:22,size:lv<2?41:lv<5?48:54};
 };
 const attackRadius=(lv,match)=>LEVELS[lv].range+(match-1)*8;
 function orbitPoints(match,x,y,t,lv=null,over=0){
  const ob=orbitConfig(match,lv,over);
  return Array.from({length:ob.n},(_,i)=>{
   const a=t*ob.speed+Math.PI*2*i/ob.n;
   return {a,x:x+Math.cos(a)*ob.r,y:y+Math.sin(a)*ob.r*.72,i};
  });
 }
 const slashHalf=lv=>lv===0?.69:lv<4?.96:1.07;
 const angleDelta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
 const inSlash=(p,e,a,r,half)=>dist(p,e)<=r&&Math.abs(angleDelta(Math.atan2(e.y-p.y,e.x-p.x),a))<=half;
 const NOVA_RANGE=151;
 function bombPatterns(w,h,p,phase,cycle){
  const lockX=clamp(p.x,38,w-38),lockY=clamp(p.y,155,h-42),front=cycle%2===0?1:-1;
  const zones=[{x:lockX,y:lockY,radius:[72,84,93][phase-1],delay:1.15}];
  if(phase===2){
   zones.push({x:w*.23,y:h*.60+(cycle%2?-.14:.15)*h,radius:84,delay:1.56});
   zones.push({x:w*.77,y:h*.60+(cycle%2?.15:-.14)*h,radius:84,delay:1.78});
  }
  if(phase===3){
   zones.push({x:w*(front>0?.24:.76),y:h*.39,radius:101,delay:1.54});
   zones.push({x:w*(front>0?.76:.24),y:h*.70,radius:106,delay:1.86});
   zones.push({x:w*.50,y:h*.56,radius:94,delay:2.23});
  }
  return zones;
 }
 function create(w,h,rng=Math.random){
  let serial=0,spawnCount=0,side0=Math.floor(rng()*4);
  const s={w,h,rng,t:0,match:1,wave:1,waveClock:0,scene:0,sceneClock:0,phase:'play',p:{x:w/2,y:h*.54,dir:1,life:3,inv:0},lv:0,xp:0,score:0,enemies:[],drops:[],events:[],launch:1.32,cool:.12,boss:false,bossDown:false,volleyClock:0,hazards:[],bossPhase:0,bossOpen:false,openLeft:0,cycles:0,sceneGroupEnd:0,shockCool:0,chainCool:0,shocks:[],shield:0,over:0,overXP:0,novaEcho:null};
  const bounds={left:20,right:w-20,top:133,bottom:h-31};
  function add(type,side,xOff=null,yOff=null){
   const data=TYPES[type], x=xOff??(side===1?w+42:side===3?-42:27+rng()*(w-54)), y=yOff??(side===0?104:side===2?h+22:154+rng()*(h-194));
   const text=data.words[Math.floor(rng()*data.words.length)];
   const enemy={id:++serial,x,y,text,type,hp:data.hp,max:data.hp,rad:type==='boss'?46:type==='pin'?30:type==='echo'?22:type==='dash'?18:type==='shard'?12:15,
    flash:0,angle:rng()*2*Math.PI,baseSpeed:data.speed+rng()*9,orbHitAt:0,mode:'track',moveClock:.43+rng()*.46,dx:0,dy:0,born:type==='shard'?s.t+.22:0};
   s.enemies.push(enemy);
   return enemy;
  }
  function thirdType(wave,n,first){
   const decks=[
    ['dash','jab','dash','leak','dash'],
    ['echo','dash','echo','leak','echo','pin'],
    ['pin','dash','echo','raid','dash','echo','pin']
   ];
   const deck=decks[wave-1];
   return deck[(n+first)%deck.length];
  }
  function cueThird(wave){
   const type=['dash','echo','pin'][wave-1];
   const x=s.p.x>w/2?w*.24:w*.76,y=clamp(s.p.y-145,148,h-125);
   add(type,0,x,y);s.events.push({k:'enemy-intro',kind:type,wave});
  }
  // Three slow, exposed first targets teach auto-attack and where hearts come from.
  add('jab',0,s.p.x-77,s.p.y-94); add('jab',1,s.p.x+125,s.p.y+68); add('jab',3,s.p.x-133,s.p.y+75);
  function destroy(e){
   if(e.hp>0)return;
   s.score++;s.events.push({k:'break',x:e.x,y:e.y,type:e.type,text:e.text,big:e.type==='boss'});
   if(e.type==='boss'){s.bossDown=true;s.bossAt={x:e.x,y:e.y};}
   if(e.type==='echo'&&s.enemies.length<33){
    for(const sign of [-1,1])add('shard',1,e.x+sign*29,e.y+sign*13);
    s.events.push({k:'split',x:e.x,y:e.y});
   }
   const n=e.type==='boss'?8:e.type==='pin'?5:e.type==='echo'?2:e.type==='raid'?2:1;
   for(let i=0;i<n;i++){
    const a=rng()*Math.PI*2, radius=n===1?0:15+rng()*24;
    s.drops.push({id:++serial,x:clamp(e.x+Math.cos(a)*radius,bounds.left,bounds.right),y:clamp(e.y+Math.sin(a)*radius,bounds.top,bounds.bottom),age:0});
   }
  }
  function showScene(first,last){
   s.scene=first;s.sceneClock=0;s.sceneGroupEnd=last;s.enemies=[];s.drops=[];s.hazards=[];s.shocks=[];s.novaEcho=null;
   s.events.push({k:'scene',scene:first,index:1});
  }
  function startSession(boss=false){
   s.waveClock=0;s.launch=1.35;s.cool=.12;spawnCount=0;
   s.p.x=w/2;s.p.y=h*.56;s.p.life=3;s.p.inv=.65;s.shield=s.lv>=6?1:0;s.shockCool=0;s.chainCool=.6;
   if(boss){
    s.boss=true;s.bossPhase=1;s.bossOpen=false;s.openLeft=0;s.cycles=0;s.volleyClock=1.7;
    add('boss',0,w/2,193);
    s.events.push({k:'boss'});
   }else{
    s.match++;s.wave=1;
    add('jab',0,s.p.x-66,s.p.y-118);
    add('leak',1,s.p.x+127,s.p.y+68);
    add('jab',3,s.p.x-133,s.p.y+75);
    s.events.push({k:'match',match:s.match});
    if(s.match===3)cueThird(1);
   }
  }
  function nextScene(){
   if(!s.scene||s.sceneClock<.42)return false;
   const current=s.scene;
   if(current<s.sceneGroupEnd){s.scene++;s.sceneClock=0;s.events.push({k:'scene',scene:s.scene});return true;}
   s.scene=0;s.sceneClock=0;
   if(current===9){s.phase='clear';s.events.push({k:'result'});}
   else startSession(current===7);
   return true;
  }
  function hurt(p,x=p.x,y=p.y){
   if(p.inv>0)return false;
   if(s.shield){s.shield--;p.inv=.85;s.events.push({k:'guard',x,y});return false;}
   p.inv=1.02;p.life--;s.events.push({k:'hurt',x,y});
   if(p.life===0){s.phase='fail';s.events.push({k:'fail'});return true;}
   return false;
  }
  function step(dt,input={}){
   if(s.phase!=='play')return;
   dt=clamp(dt,0,.05);
   if(s.scene){
    s.sceneClock+=dt;
    if(s.sceneClock>=STORY_SECONDS[s.scene-1]-1e-6)nextScene();
    return;
   }
   if(s.clearBeat!=null){
    s.clearBeat-=dt;
    if(s.clearBeat<=0){s.clearBeat=null;showScene(8,9);}
    return;
   }
   s.t+=dt;s.waveClock+=dt;
   const p=s.p; p.inv=Math.max(0,p.inv-dt);
   let dx=input.dx||0,dy=input.dy||0,m=Math.hypot(dx,dy);
   if(m>1){dx/=m;dy/=m}
   if(Math.abs(dx)>.12)p.dir=dx<0?-1:1;
   const speed=runSpeed(s.lv);
   p.x=clamp(p.x+dx*speed*dt,bounds.left,bounds.right);p.y=clamp(p.y+dy*speed*dt,bounds.top,bounds.bottom);
   s.launch-=dt;
   if(s.launch<=0){
    const n=++spawnCount;
    const type=s.boss?(n%3===0?'raid':'leak'):s.match===3?thirdType(s.wave,n,side0):s.match===1?(s.wave===3&&n%4===1?'leak':'jab'):n%(s.match===3?3:5)===0?'raid':n%3===1?'leak':'jab';
    const side=(side0+Math.floor(rng()*2)+n+s.wave-1)%4;
    if(s.enemies.length<26)add(type,side);
    if(!s.boss&&s.enemies.length<25&&s.match>1&&n%3===0)add(s.match===3?'shard':'jab',(side+2)%4);
    s.launch=s.boss?1.80-(s.bossPhase-1)*.14:Math.max(.53,1.09-(s.match-1)*.16-(s.wave-1)*.065);
   }
   if(s.boss){
    const boss=s.enemies.find(e=>e.type==='boss');
    s.openLeft=Math.max(0,s.openLeft-dt);
    if(s.bossOpen&&!s.openLeft){s.bossOpen=false;s.events.push({k:'shield'});}
    s.volleyClock-=dt;
    if(boss&&!s.hazards.length&&s.volleyClock<=0){
     s.hazards=bombPatterns(w,h,p,s.bossPhase,++s.cycles).map(z=>({...z,left:z.delay,active:false}));
     s.volleyClock=[6.6,6.9,7.2][s.bossPhase-1];
     s.events.push({k:'bomb-volley',phase:s.bossPhase});
    }
    const pending=s.hazards.some(z=>!z.active);
    for(const z of s.hazards){
     z.left-=dt;
     if(!z.active&&z.left<=0){
      z.active=true;z.left=.47;
      s.events.push({k:'pulse',x:z.x,y:z.y,radius:z.radius,phase:s.bossPhase});
      if(dist(p,z)<=z.radius&&hurt(p))return;
     }
    }
    if(pending&&s.hazards.every(z=>z.active)){
     s.openLeft=3.4;s.bossOpen=true;s.events.push({k:'open'});
    }
    s.hazards=s.hazards.filter(z=>z.left>0);
   }
   const weapon=LEVELS[s.lv],radius=attackRadius(s.lv,s.match);
   function strike(e,damage,fromX,fromY,mode,lead,range){
    const shield=e.type==='boss'&&!s.bossOpen;
    if(shield){
     if(e.flash<=.02){s.events.push({k:'shield-hit',x:e.x,y:e.y});e.flash=.12;}
     return;
    }
    const d=Math.max(1,Math.hypot(e.x-fromX,e.y-fromY)),x=e.x,y=e.y;
    const before=e.hp,threshold=e.type==='boss'&&s.bossPhase<3?e.max*(3-s.bossPhase)/3:0;
    e.hp=Math.max(threshold,e.hp-damage);e.flash=.15;
    if(e.type==='boss'&&before>e.hp)s.events.push({k:'boss-hit',x,y,damage:before-e.hp,hp:e.hp,max:e.max});
    s.events.push({k:'strike',x,y,fromX,fromY,kind:e.type,match:s.match,mode,lead,range});
    if(e.hp>0&&e.type!=='boss'){e.x+=(e.x-fromX)/d*(mode==='orb'?11:16);e.y+=(e.y-fromY)/d*(mode==='orb'?11:16);}
    if(threshold&&e.hp===threshold){
     s.bossPhase++;s.hazards=[];s.openLeft=0;s.bossOpen=false;s.volleyClock=1.3;
     s.events.push({k:'boss-phase',phase:s.bossPhase,x:e.x,y:e.y});
    }
    destroy(e);
   }
   const orbit=orbitConfig(s.match,s.lv,s.over);
   const blades=orbitPoints(s.match,p.x,p.y,tOrbit(s),s.lv,s.over);
   for(const e of [...s.enemies]){
    if(e.hp<=0||e.born>s.t||e.orbHitAt>s.t||(e.type==='boss'&&!s.bossOpen))continue;
    const b=blades.find(b=>dist(b,e)<=orbit.hit+Math.min(e.rad,e.type==='boss'?19:11));
    if(b){e.orbHitAt=s.t+(e.type==='boss'?.50:.31);strike(e,weapon.damage,b.x,b.y,'orb',true,orbit.hit);}
   }
   const near=s.enemies.filter(e=>e.hp>0&&!(e.born>s.t)&&dist(p,e)<=radius).sort((a,b)=>dist(p,a)-dist(p,b));
   s.cool-=dt;s.chainCool-=dt;s.shockCool-=dt;
   if(s.cool<=0&&near.length){
    const target=near[0],angle=Math.atan2(target.y-p.y,target.x-p.x),half=slashHalf(s.lv);
    const points=near.filter(e=>inSlash(p,e,angle,radius,half)).slice(0,weapon.n);
    s.events.push({k:'slash',x:p.x,y:p.y,angle,half,range:radius,rank:s.match,level:s.lv});
    for(const [i,e] of points.entries())strike(e,weapon.damage,p.x,p.y,'pulse',i===0,radius);
    s.cool=weapon.rate;
   }
   if((s.lv>=3||s.over>=3)&&s.chainCool<=0){
    const first=near.find(e=>e.hp>0),seen=new Set();
    let from={x:p.x,y:p.y},next=first;
    for(let i=0;next&&i<(s.over>=3?5:s.lv>=6?4:3);i++){
     const e=next,here={x:e.x,y:e.y};seen.add(e.id);
     strike(e,e.type==='boss'?2:weapon.damage,from.x,from.y,'chain',i===0, i===0?radius:s.over>=3?104:88);
     from=here;
     next=s.enemies.filter(z=>z.hp>0&&!(z.born>s.t)&&!seen.has(z.id)&&dist(z,here)<=(s.over>=3?104:88)).sort((a,b)=>dist(a,here)-dist(b,here))[0];
    }
    if(first)s.chainCool=s.lv>=6?1.23:1.52;
   }
   if(s.novaEcho){
    s.novaEcho.left-=dt;
    if(s.novaEcho.left<=0){const a=s.novaEcho;s.novaEcho=null;s.shocks.push({x:a.x,y:a.y,r:7,max:164,hit:new Set(),rank:s.match,echo:true});s.events.push({k:'nova',x:a.x,y:a.y,echo:true});}
   }
   if((s.lv>=5||s.over>=2)&&s.shockCool<=0&&s.enemies.some(e=>e.hp>0&&dist(p,e)<=NOVA_RANGE&& (e.type!=='boss'||s.bossOpen))){
    s.shocks.push({x:p.x,y:p.y,r:7,max:NOVA_RANGE,hit:new Set(),rank:s.match});s.shockCool=2.25;
    if(s.over>=2)s.novaEcho={x:p.x,y:p.y,left:.43};
    s.events.push({k:'nova',x:p.x,y:p.y});
   }
   for(const a of s.shocks){
    a.r=Math.min(a.max,a.r+480*dt);
    for(const e of [...s.enemies]){
     if(e.hp<=0||e.born>s.t||a.hit.has(e.id)||dist(a,e)>a.r)continue;
     a.hit.add(e.id);strike(e,e.type==='boss'?(a.echo?2:3):weapon.damage,a.x,a.y,'nova',true,a.max);
    }
   }
   s.shocks=s.shocks.filter(a=>a.r<a.max);
   s.enemies=s.enemies.filter(e=>e.hp>0);
   if(s.bossDown){
    s.clearBeat=.88;s.hazards=[];s.events.push({k:'clear',...s.bossAt});
    for(const e of s.enemies)s.events.push({k:'break',x:e.x,y:e.y,type:e.type,text:e.text,big:false,cleanup:true});
    s.enemies=[];
    return;
   }
   for(let i=0;i<s.enemies.length;i++){
    const e=s.enemies[i], d=Math.max(1,dist(e,p));
    e.flash=Math.max(e.flash-dt,0);
    let vx=(p.x-e.x)/d,vy=(p.y-e.y)/d;
    // Keep a swarm readable instead of stacking all comments at the same pixel.
    for(let j=Math.max(0,i-17);j<i;j++){
     const other=s.enemies[j], separation=e.rad+other.rad+4, r=dist(e,other);
     if(r>0.01&&r<separation){const f=(1-r/separation)*.57;vx+=(e.x-other.x)/r*f;vy+=(e.y-other.y)/r*f;}
    }
    let speed=e.baseSpeed*(1+Math.min(.19,s.t*.006))*(e.flash>0?.54:1);
    if(e.type==='dash'){
     e.moveClock-=dt;
     if(e.moveClock<=0){
      if(e.mode==='track'){e.mode='aim';e.moveClock=.60;e.dx=(p.x-e.x)/d;e.dy=(p.y-e.y)/d;}
      else if(e.mode==='aim'){e.mode='dash';e.moveClock=.36;}
      else if(e.mode==='dash'){e.mode='rest';e.moveClock=.54;}
      else{e.mode='track';e.moveClock=.66;}
     }
     if(e.mode==='aim'||e.mode==='rest')speed=0;
     if(e.mode==='dash'){vx=e.dx;vy=e.dy;speed=258;}
    }
    if(e.type==='pin'){
     const pulse=e.hp<=e.max/2;
     if(pulse)speed*=1.38;
     if(d>115&&d<161)speed*=1.18;
    }
    if(e.type==='boss'){
     const tx=clamp(p.x*.57+w*.215+Math.sin(s.waveClock*.81)*42,62,w-62),ty=clamp(p.y-108,172,h*.61);
     const dd=Math.max(1,Math.hypot(tx-e.x,ty-e.y));vx=(tx-e.x)/dd;vy=(ty-e.y)/dd;
    }
    e.x+=vx*speed*dt;e.y+=vy*speed*dt;
    if(e.type==='dash'&&e.mode==='dash'){
     e.x=clamp(e.x,-29,w+29);e.y=clamp(e.y,94,h+24);
    }
    if(!(e.born>s.t)&&d<e.rad+12&&hurt(p))return;
   }
   const still=[];
   for(const o of s.drops){
    o.age+=dt;const d=dist(p,o);
    if(d<21){s.xp++;if(s.match===3&&!s.boss)s.overXP++;s.events.push({k:'heart',x:o.x,y:o.y});}
    else {
     if(o.age>.17&&d<(s.over>=3?152:s.lv>=4?110:40+5*s.lv)){const m=Math.min(d,dt*(s.lv>=4?295:198)+(s.lv>=4?.05:.02)*Math.max(0,100-d)); o.x+=(p.x-o.x)*m/d;o.y+=(p.y-o.y)*m/d;}
     still.push(o);
    }
   }
   s.drops=still;
   while(LEVELS[s.lv+1]&&s.xp>=LEVELS[s.lv+1].need){s.lv++;s.cool=Math.min(s.cool,.15);if(s.lv===6)s.shield=1;s.events.push({k:'level',level:s.lv,text:LEVELS[s.lv].name,desc:LEVELS[s.lv].desc,x:p.x,y:p.y});}
   while(s.match===3&&!s.boss&&s.wave>=s.over+1&&OVERDRIVE[s.over+1]&&s.overXP>=OVERDRIVE[s.over+1].need){
    s.over++;const buff=OVERDRIVE[s.over];
    s.events.push({k:'over',level:s.over,text:buff.name,desc:buff.desc,x:p.x,y:p.y});
   }
   const limit=s.boss?BOSS_SECONDS:WAVES[s.match-1][s.wave-1];
   if(s.waveClock+1e-6>=limit){
    if(s.boss){s.phase='fail';s.reason='spread';s.events.push({k:'fail'});return;}
    if(s.wave<3){
     s.wave++;s.waveClock=0;
     // Keep enemies, movement, drops and combos alive between the three waves.
     s.launch=Math.min(s.launch,.45);
     s.events.push({k:'wave',match:s.match,wave:s.wave});
     if(s.match===3)cueThird(s.wave);
    }else if(s.match===1)showScene(1,3);
    else if(s.match===2)showScene(4,6);
    else showScene(7,7);
   }
  }
  function retryBoss(snapshot){
  if(!snapshot)return;
  s.match=3;s.wave=3;s.scene=0;s.sceneClock=0;s.phase='play';s.enemies=[];s.drops=[];
  s.events=[];s.hazards=[];s.bossDown=false;s.clearBeat=null;s.reason=null;
  s.xp=snapshot.xp;s.lv=snapshot.lv;s.score=snapshot.score;s.over=snapshot.over||0;s.overXP=snapshot.overXP||0;
  startSession(true);
 }
 return {s,step,bounds,nextScene,retryBoss};
 }
 return {create,LEVELS,WAVES,STORY_SECONDS,BOSS_SECONDS,TYPES,clamp,dist,runSpeed,orbitConfig,orbitPoints,tOrbit,attackRadius,bombPatterns,inSlash,slashHalf,NOVA_RANGE,OVERDRIVE};
})());
