/* Movement-only comment battle. The story campaign shares collision and input with the legacy test mode. */
((create)=>{
 if(typeof module!=='undefined'&&module.exports)module.exports=create;
 else window.createMusou=create;
})((options={})=>{
 const W=390,H=options.height||806, rng=options.rng||Math.random;
 const R=21,CAP=30,STEP=.025,END=30,BOSS_CUE=18,BOSS_AT=20;
 const campaign=!!options.campaign,durations=[28,36,48],denseCap=H<=690?12:H<=745?14:17;
 const stageTwoCap=H<=700?7:H<=745?8:9;
 let stageTwoOrder=[], orbitAt=0,blastAt=0,blastPending=null,bombAt=5.05,bombPattern=0,bombId=0;
 // Reserve the top strip for the HUD and comments. Keep the original 108px
 // character, with room for the pose, rotation, and global hit shake.
 const arena={left:9,right:W-9,top:205,bottom:H-72};
 const playerBox={left:65,right:W-65,top:arena.top+(campaign&&H<=745?57:78),bottom:arena.bottom-(campaign&&H<=745?49:57)};
 const tiles={anti:[111,47],spam:[91,43],paid:[129,55],boss:[184,82]};
 function box(w,h,extra=0){
   return {left:arena.left+w/2+extra,right:arena.right-w/2-extra,
    top:arena.top+h/2+extra,bottom:arena.bottom-h/2-extra};
 }
 function keep(p,b){
   p.x=clamp(p.x,b.left,b.right);p.y=clamp(p.y,b.top,b.bottom);return p;
 }
 const tileBox=key=>box(...tiles[key],9);
 const layout={arena,playerBox,tiles,tileBox,box,keep};
 const variants={
  anti:{hp:1,v:66,r:20,labels:['言い訳乙','説明は？','誰の声？']},
  spam:{hp:1,v:111,r:15,labels:['声した','切り抜き','拡散中']},
  paid:{hp:3,v:47,r:26,labels:['名前は？','説明して']},
  boss:{hp:20,v:51,r:57,labels:['炎上コメント']}
 };
 const eliteKinds={
   rush:{key:'spam',hp:2,v:101,labels:['拡散中','速報班','再投稿']},
   guard:{key:'paid',hp:5,v:51,labels:['説明しろ','証拠まだ','逃げんな']},
   echo:{key:'anti',hp:3,v:76,labels:['再検証','切り抜き','再生中']},
   lock:{key:'anti',hp:4,v:65,labels:['監視中','見てるぞ','まだかよ']}
 };
 function nextElite(){
   if(!stageTwoOrder.length){
     stageTwoOrder=['rush','guard','echo','lock'];
     for(let i=3;i>0;i--){const j=Math.floor(rng()*(i+1));[stageTwoOrder[i],stageTwoOrder[j]]=[stageTwoOrder[j],stageTwoOrder[i]];}
   }
   return stageTwoOrder.pop();
 }
 const st={t:0,hp:3,p:{x:W/2,y:H*.53,dir:1},enemies:[],bullets:[],drops:[],events:[],
   stage:1,approachBeat:false,stageTime:campaign?durations[0]:END,skill:0,orbit:[],bomb:null,bombs:[],flames:[],
   count:0,xp:0,lvl:0,chain:0,evades:0,inv:0,phase:'run',boss:false,bossWarned:false,up:{more:0,rate:0,wide:0}};
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const spawnLog={quiet:0,crowd:0,bossPhase:0};
 const touches=(p,e,r)=>((p.x-e.x)/(e.r*1.24+r))**2+((p.y-e.y)/(e.r*.67+r))**2<1;
 let accum=0,cool=.22,spawnAt=.18,seq=0,ticket=0,chainAt=-10;
 function entryPoint(key,edge,f){
   const b=tileBox(key),sx=b.left+(b.right-b.left)*f,sy=b.top+(b.bottom-b.top)*f;
   if(edge===0)return {x:sx,y:b.top,edge};
   if(edge===1)return {x:b.right,y:sy,edge};
   if(edge===2)return {x:sx,y:b.bottom,edge};
   return {x:b.left,y:sy,edge};
 }
 function spacedEntry(key,edge,f){
   const initial=entryPoint(key,edge,f),room=key==='spam'?144:key==='paid'?136:124;
   if(d(initial,st.p)>=room)return initial;
   // Prefer sliding the same edge to reversing the threat's direction.
   // The marker and enemy use this same immutable position.
   for(const side of [edge,(edge+1)%4,(edge+3)%4,(edge+2)%4]){
    const options=[f,.12,.34,.66,.88].map(t=>entryPoint(key,side,t))
      .filter(p=>d(p,st.p)>=room).sort((a,b)=>d(a,initial)-d(b,initial));
    if(options.length)return options[0];
   }
   return entryPoint(key,(edge+2)%4,.5);
 }
 function spawn(key,pos,role){
   const k=variants[key],edge=Math.floor(rng()*4),f=.10+rng()*.80;
   if(campaign&&st.stage===3&&key!=='boss')return;
   if(st.enemies.length>=(campaign?st.stage===2?stageTwoCap:denseCap:CAP)){
    if(key!=='boss')return;
    st.enemies.shift();
   }
   const b=tileBox(key),point=pos?{...pos,edge}:key==='boss'?
    (campaign?{x:W*.5,y:b.top+12,edge:0}:{x:st.p.x>W*.5?b.left:b.right,y:st.p.y>H*.53?b.top:b.bottom,edge}):
    spacedEntry(key,edge,f);
   const tell=pos?0:key==='boss'?.82:.52;
   const elite=campaign&&st.stage===2?(role||(key==='paid'?'guard':key==='spam'?'rush':'echo')):null;
   const profile=eliteKinds[elite]||k;
   const health=campaign&&key==='boss'?310:profile.hp;
   const names=profile.labels;
   const speed=campaign&&key==='boss'&&H<=745?42:profile.v;
   const e={id:++ticket,key,elite,x:point.x,y:point.y,hp:health,max:health,v:speed,r:campaign&&key==='boss'&&H<=745?47:k.r,txt:names[seq++%names.length],hit:0,edge:point.edge,entrance:tell,tell};
   st.enemies.push(e);
   if(key!=='boss')spawnLog[st.t<10?'quiet':st.t<20?'crowd':'bossPhase']++;
   return e;
 }
 function finish(ok,reason){
   if(st.phase!=='run')return;
   st.phase=ok?'win':'lose';
   st.reason=reason;
   st.events.push({k:st.phase,reason});
 }
 function crushed(e){
   st.count++;st.chain=st.t-chainAt<1.35?st.chain+1:1;chainAt=st.t;
   st.events.push({k:'block',id:e.id,txt:e.txt,elite:e.elite,max:e.max,x:e.x,y:e.y,kind:e.key,chain:st.chain,count:st.count});
   if(e.key==='boss'){finish(true,'boss');return;}
   st.drops.push({x:e.x,y:e.y,n:e.key==='paid'?2:1,age:0});
 }
 function fire(){
   const p=st.p;
   let target=null,near=Infinity;
   for(const e of st.enemies){if(e.entrance>0)continue;const v=d(p,e);if(v<near){near=v;target=e;}}
   if(!target)return false;
   const boss=campaign&&st.enemies.find(e=>e.key==='boss'&&!e.entrance&&e.hp>0&&d(e,p)<158);
   if(boss)target=boss;
   const a=Math.atan2(target.y-p.y,target.x-p.x),n=st.up.more+1,wide=st.up.wide;
   for(let i=0;i<n;i++){
    const heading=a+(i-(n-1)/2)*.19, speed=510;
    st.bullets.push({x:p.x,y:p.y,a:heading,vx:Math.cos(heading)*speed,vy:Math.sin(heading)*speed,r:9+wide*7,ttl:.91+wide*.06,wide,pierce:wide+1,hit:new Set(),target:target.id});
   }
   st.events.push({k:'fire',target:target.id,n});return true;
 }
 function upgrade(which){
   if(st.phase!=='level'||!Object.hasOwn(st.up,which))return false;
   st.up[which]++;if(which==="rate")st.evades++;st.lvl++;st.phase='run';accum=0;st.events.push({k:'chosen',which});return true;
 }
 function nextAct(){
   if(!campaign||st.phase!=='interlude'||st.stage>=3)return false;
   st.stage++;st.stageTime=durations[st.stage-1];st.t=0;st.phase='run';st.inv=0;st.chain=0;
   st.p.x=W/2;st.p.y=H*.53;keep(st.p,playerBox);
   st.hp=Math.min(3,st.hp+1);st.evades=Math.max(st.evades,1);if(st.stage===3)st.hp=3;st.enemies=[];st.bullets=[];st.drops=[];st.orbit=[];st.bomb=null;st.bombs=[];st.flames=[];bombAt=5.05;bombPattern=0;
   cool=.15;spawnAt=.42;accum=0;chainAt=-10;orbitAt=0;blastAt=0;blastPending=null;
   return true;
 }
 function damageEnemy(e,amount=1,flash=.15){
   if(e.hp<=0||e.entrance>0||st.phase!=='run')return;
   const damage=Math.min(e.hp,amount);e.hp-=damage;e.hit=flash;
   if(campaign&&e.key==='boss'&&damage>0)st.events.push({k:'boss-hit',damage,hp:e.hp,x:e.x,y:e.y});
   if(e.key!=='boss'&&e.hp>0)st.events.push({k:'mob-impact',id:e.id,kind:e.key,x:e.x,y:e.y,hp:e.hp,max:e.max});
   if(e.hp===0)crushed(e);
 }
 function earnSkill(n){
   if(st.skill>=n)return;
   st.skill=n;st.lvl=n;st.up.more=n>=6?3:n>=4?2:1;st.up.rate=n>=6?2:n>=3?1:0;st.up.wide=n>=4?1:0;
   if(n===2){st.hp=Math.min(3,st.hp+1);st.evades=Math.max(st.evades,1);}
   st.events.push({k:'skill',skill:n});
 }
 function powerTick(){
   const milestones=[[6,18],[5,20],[6,14]][st.stage-1];
   for(let i=0;i<2;i++)if(st.t>=milestones[i])earnSkill((st.stage-1)*2+i+1);
   if(st.skill>=3){
    const a=st.t*(st.skill>=6?4.65:3.25),n=st.skill>=6?6:st.skill>=4?4:3;
    st.orbit=Array.from({length:n},(_,i)=>{
     const q=a+i*Math.PI*2/n;
     return {x:st.p.x+Math.cos(q)*(st.skill>=6?74:61),y:st.p.y+Math.sin(q)*(st.skill>=6?55:46),a:q};
    });
    if(st.t>=orbitAt){
     orbitAt=st.t+.24;
     for(const e of st.enemies)if(st.orbit.some(o=>touches(o,e,11))&&st.t>=(e.orbitAt||0)){
      e.orbitAt=st.t+(e.key==='boss'?.69:.4);
      damageEnemy(e);st.events.push({k:'orbit-hit',x:e.x,y:e.y});
     }
    }
   }
   if(st.skill>=5&&st.t>=blastAt){
    const target=st.enemies.filter(e=>e.entrance===0&&e.hp>0).sort((a,b)=>d(a,st.p)-d(b,st.p))[0];
    if(target){blastAt=st.t+(st.skill>=6?1.1:1.65);blastPending=target.id;st.events.push({k:'charge',x:target.x,y:target.y});}
   }
   if(blastPending!==null&&st.t>=blastAt-(st.skill>=6?.84:1.39)){
    const hit=st.enemies.find(e=>e.id===blastPending&&e.hp>0)||st.enemies.find(e=>e.hp>0&&!e.entrance);
    blastPending=null;
    if(hit){
     const radius=st.skill>=6?120:85;
     st.events.push({k:'nova',x:hit.x,y:hit.y,r:radius});
     const near=st.enemies.filter(e=>!e.entrance&&e.hp>0&&d(e,hit)<=radius);
     const flashed=new Set(near.map(e=>e.id));
     const relays=near.filter(e=>e.id!==hit.id&&e.key!=='boss').slice(0,2);
     for(const e of near)damageEnemy(e,e.key==='boss'?(st.skill>=6?7:5):3);
     for(const relay of relays){
      st.events.push({k:'relay',x:relay.x,y:relay.y,fromX:hit.x,fromY:hit.y,r:44});
      for(const e of st.enemies)if(!flashed.has(e.id)&&e.key!=='boss'&&d(e,relay)<=44){
       flashed.add(e.id);damageEnemy(e);
      }
     }
    }
   }
 }
 function takeHazard(){
   if(st.inv>0)return;
   st.inv=2.05;
   if(st.evades>0){st.evades--;st.events.push({k:'evade'});}
   else {st.hp--;st.events.push({k:'hit',hp:st.hp});}
   if(st.hp<=0)finish(false,'hp');
 }
 function bossHazards(p,dx,dy){
   const boss=st.enemies.find(e=>e.key==='boss'&&e.hp>0);
   if(!boss||boss.entrance>0)return;
   const ratio=boss.hp/boss.max, rage=ratio<=.31?2:ratio<=.66?1:0;
   if(rage>(st.rage||0)){st.rage=rage;st.events.push({k:'rage',level:rage});}
   if(st.t>=bombAt){
     const pattern=bombPattern++%(rage===2?3:2);
     const short=H<=745, r=(short?47:56)+rage*3, tell=(short?1.48:1.34)-rage*.06;
     let spots=[[p.x,p.y]];
     if(rage===0&&pattern===1){
       const dir=p.x<W*.5?-1:1;spots.push([p.x-dir*r*1.65,p.y+(dy<-.25?-r*.56:r*.56)]);
     }
     if(rage>0&&pattern===1){
       // Sweep a row in sequence, leaving a clearly visible exit above or below.
       const preferred=p.y>(playerBox.top+playerBox.bottom)/2?-1:1;
       const row=p.y+preferred*(rage===2?10:0),side=bombPattern%2?1:-1;
       spots=[.2,.5,.8].sort((a,b)=>(a-b)*side).map(x=>[W*x,row]);
     }
     if(rage>0&&pattern===0){
       // The second mark anticipates one step, not the player's entire path.
       const aheadX=Math.abs(dx)>.13?dx:(p.x<W*.5?.72:-.72),aheadY=Math.abs(dy)>.13?dy:(p.y>H*.55?-.48:.48);
       spots.push([p.x+aheadX*r*1.58,p.y+aheadY*r*1.62]);
     }
     if(pattern===2){
       const dir=p.y>(playerBox.top+playerBox.bottom)/2?-1:1;
       spots=[[p.x,p.y],[W*.24,p.y+dir*r*1.36],[W*.76,p.y+dir*r*1.36]];
     }
     for(const [i,[xx,yy]] of spots.entries()){
       const x=clamp(xx,arena.left+r+4,arena.right-r-4),y=clamp(yy,arena.top+r+12,arena.bottom-r-4);
       const at=st.t+tell+i*(rage===2?.19:.25);
       st.bombs.push({id:++bombId,x,y,r,at,tell:at-st.t,fall:at-(short?.40:.45),falling:false});
     }
     bombAt=st.t+(short?[3.19,2.74,2.39][rage]:[2.98,2.50,2.16][rage]);
     st.events.push({k:'bomb-cue',pattern});
   }
   const pending=[];
   for(const z of st.bombs){
     if(st.t<z.at){pending.push(z);if(!z.falling&&st.t>=z.fall){z.falling=true;st.events.push({k:'bomb-drop',x:z.x,y:z.y,r:z.r});}continue;}
     st.events.push({k:'bomb',x:z.x,y:z.y,r:z.r});
     const lifespan=[1.33,1.84,2.13][rage];
     st.flames.push({x:z.x,y:z.y,r:z.r*.73,id:z.id,end:st.t+lifespan,life:lifespan});
     if(d(p,z)<z.r)takeHazard();
   }
   st.bombs=pending;st.bomb=pending.reduce((near,z)=>!near||d(p,z)<d(p,near)?z:near,null);
   st.flames=st.flames.filter(z=>z.end>st.t);
   for(const z of st.flames)if(d(p,z)<z.r)takeHazard();
 }
 function sub(dt,input){
   const limit=campaign?st.stageTime:END;
   st.t=Math.min(limit,st.t+dt);
   if(st.t>=limit-1e-6){
    st.t=limit;
    if(campaign&&st.stage<3){st.phase='interlude';st.events.push({k:'interlude',stage:st.stage});}
    else if(campaign)finish(false,'time');
    else finish(true,'survived');
    return;
   }
   const p=st.p;st.inv=Math.max(0,st.inv-dt);
   let dx=input.x||0,dy=input.y||0,m=Math.max(1,Math.hypot(dx,dy));
   if(Math.abs(dx)>.07)p.dir=Math.sign(dx);
   p.x+=dx/m*213*(1+0.18*st.up.rate)*dt;p.y+=dy/m*213*(1+0.18*st.up.rate)*dt;keep(p,playerBox);
   const due=st.t>=spawnAt-1e-6, hasBoss=!campaign||st.stage===3;
   const cue=campaign?1.05:BOSS_CUE, bossAt=campaign?3.25:BOSS_AT;
   if(hasBoss&&!st.bossWarned&&st.t>=cue-1e-6){st.bossWarned=true;st.events.push({k:'boss-warning',at:cue,until:bossAt});}
   const riseAt=cue+(bossAt-cue)*.69;
   if(campaign&&hasBoss&&st.bossWarned&&!st.approachBeat&&!st.boss&&st.t>=riseAt-1e-6){
    st.approachBeat=true;st.events.push({k:'boss-approach',at:riseAt});
   }
   if(hasBoss&&!st.boss&&st.t>=bossAt-1e-6){st.boss=true;spawn('boss');st.events.push({k:'boss',at:bossAt});}
   if(due&&campaign&&st.stage===2){
    const crowd=st.enemies.length;
    if(crowd<stageTwoCap){
     const role=nextElite();spawn(eliteKinds[role].key,undefined,role);
     // One arrival at a time. Ease off before the floor fills; no backlog or burst.
     spawnAt=st.t+(crowd>=stageTwoCap-2?1.12:st.t<6?1.05:st.t<24?.91:.82);
    }else spawnAt=st.t+.64;
   }else if(due&&!(campaign&&st.stage===3)){
    const phase=campaign?st.stage-1:st.t<10?0:st.t<20?1:2;
    const v=rng();
    spawn(phase===0?(campaign&&st.t>7&&v>.63?'spam':'anti'):v<.41?'spam':v>.71?'paid':'anti');
    if(phase&&seq%3===0&&(!campaign||st.t>6))spawn('spam');
    if(campaign&&phase&&st.t>12&&seq%5===0)spawn('spam');
    spawnAt=st.t+(campaign?.99:[1.18,.56,st.t<21.75?.50:.35][phase]);
   }
   if(campaign)powerTick();
   if(st.phase!=='run')return;
   cool-=dt;
   if(cool<=0){if(fire())cool=.57*Math.pow(.74,st.up.rate);else cool=.06;}
   for(const e of st.enemies){
    if(e.entrance>0){
     e.entrance=Math.max(0,e.entrance-dt);
     if(campaign&&e.key==='boss'&&e.entrance===0)st.events.push({k:'boss-arrive',x:e.x,y:e.y});
     continue;
    }
    e.hit=Math.max(0,e.hit-dt);e.snare=Math.max(0,(e.snare||0)-dt);
    if(campaign&&e.key==='boss'){
     const b=tileBox(e.key),c=(st.rage?1.01:.68)*st.t;
     e.x=clamp(W*.5+Math.sin(c)*63,b.left,b.right);e.y=b.top+22+Math.cos(c*1.16)*8;
     continue;
    }
    const distance=d(e,p)||1,cycle=(st.t+e.id*.37)%2.4;
    const surge=e.elite==='rush'?(cycle>1.75?1.52:.83):e.elite==='lock'?(cycle<.42?.48:cycle<.93?1.60:.93):1;
    const pace=e.v*surge*(e.snare?.25:1),dx=(p.x-e.x)/distance,dy=(p.y-e.y)/distance;
    const flank=e.elite==='echo'?Math.sin(st.t*4.8+e.id)*.77:0;
    e.x+=(dx-dy*flank)*pace*dt;e.y+=(dy+dx*flank)*pace*dt;keep(e,tileBox(e.key));
   }
   if(campaign&&st.stage===3&&st.boss){bossHazards(p,dx/m,dy/m);if(st.phase!=='run')return;}
   for(const e of st.enemies)if(st.inv===0&&e.hp>0&&e.entrance===0&&!(campaign&&e.key==='boss')&&touches(p,e,R)){
    st.inv=2.05;
    if(st.evades>0){st.evades--;st.events.push({k:'evade'});}
    else {st.hp--;st.events.push({k:'hit',hp:st.hp});}
    if(st.hp<=0){finish(false,'hp');return;}
    // Open a brief escape lane without converting a hit into points or removing enemies.
    for(const n of st.enemies){
     const dist=d(p,n);
     if(n!==e&&dist>115)continue;
     const vx=n.x-p.x,vy=n.y-p.y,a=Math.atan2(vy,vx);
     const push=n.key==='boss'?74:n===e?125:Math.max(0,88-dist*.56);
     n.x+=Math.cos(a)*push;n.y+=Math.sin(a)*push;keep(n,tileBox(n.key));
     if(n.key!=='boss')n.snare=Math.max(n.snare||0,.7);
    }
    break;
   }
   for(const b of st.bullets){
    b.ttl-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
    for(const e of st.enemies){
     if(e.hp<=0||e.entrance>0||b.pierce<=0||b.hit.has(e.id)||!touches(b,e,b.r))continue;
     b.hit.add(e.id);b.pierce--;if(b.wide)e.snare=.55+b.wide*.13;damageEnemy(e,1,.12);
     if(st.phase==='win')break;
     if(b.wide)for(const near of st.enemies){
      if(near.hp<=0||near.entrance>0||near.key==='boss'||b.hit.has(near.id)||d(e,near)>30+b.wide*18)continue;
      b.hit.add(near.id);near.snare=.55+b.wide*.13;damageEnemy(near,1,.12);
     }

    }
    if(st.phase==='win')break;
   }
   st.enemies=st.enemies.filter(e=>e.hp>0);
   st.bullets=st.bullets.filter(b=>b.ttl>0&&b.pierce>0);
   if(st.phase!=='run')return;
   for(const h of st.drops){
    h.age+=dt;const delta=d(h,p)||1;
    const magnet=campaign&&st.skill>=2;
    if(delta<(magnet?180:100)||h.age>(magnet?1.8:3.8)){const speed=h.age>3.8?240:345;h.x+=(p.x-h.x)/delta*speed*dt;h.y+=(p.y-h.y)/delta*speed*dt;}
    if(delta<25){st.xp+=h.n;h.take=true;st.events.push({k:'heart'});
     if(magnet&&st.xp-(st.healedAt||0)>=15){st.healedAt=st.xp;if(st.hp<3){st.hp++;st.events.push({k:'heal'});}}
    }
   }
   st.drops=st.drops.filter(h=>!h.take&&h.age<9);
   if(!campaign&&st.lvl<3&&st.t<28&&st.xp>=[3,8,16][st.lvl]){
    st.phase='level';accum=0;st.events.push({k:'level',level:st.lvl+1});
   }
 }
 function step(dt,input={}){
   if(st.phase!=='run')return;
   accum+=clamp(dt,0,.12);
   while(accum+1e-7>=STEP&&st.phase==='run'){accum-=STEP;sub(STEP,input);}
 }
 keep(st.p,playerBox);
 return {W,H,st,step,upgrade,nextAct,spawnLog,spawn,layout};
});
