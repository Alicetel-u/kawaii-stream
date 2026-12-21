(() => {
 const {create,LEVELS,WAVES,BOSS_SECONDS,clamp,runSpeed,tOrbit,OVERDRIVE}=window.Survival;
 const $=id=>document.getElementById(id),stage=$('game'),canvas=$('arena'),c=canvas.getContext('2d'),
 overlay=$('overlay'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const weaponFX=window.WeaponFX,blade=new Image();blade.src='./heart-blade.webp';
 const story=window.WaveStory.make(stage,$('wave-story'),advanceStory);
 const cutin=window.SkillCutin.make($('skill-cutin'),$('skill-note'));
 const files={sprite:new Image(),heart:new Image(),impact:new Image(),clip:new Image(),boss:new Image(),bomb:new Image(),bossstage:new Image()};files.sprite.src='./sprite.webp';files.heart.src='../heart.webp';files.impact.src='./impact-burst.webp';files.clip.src='./clip-threat.webp';files.boss.src='./boss-replay.webp';files.bomb.src='./bomb-orb.webp';files.bossstage.src='./arena-boss.webp';
 const mobs={};for(const k of ['dash','echo','pin','shard']){const img=new Image();img.src='./enemy-'+(k==='shard'?'echo':k)+'.webp';mobs[k]=img;}
 const attackArt=[null,new Image(),new Image()];attackArt[1].src='./attack-violet.webp';attackArt[2].src='./attack-gold.webp';
 const music=new Audio('./battle-mix12.mp3'); music.loop=true;music.preload='auto';
 const cracks=Array.from({length:3},()=>{const a=new Audio('./shatter-mix12.mp3');a.preload='auto';return a});
 const tag='kawaii-stream:comment-121', origin=location.origin;
 const embedded=parent!==window&&new URLSearchParams(location.search).get('mode')==='story';
 if(embedded)document.documentElement.dataset.embedded='yes';
 let externalPause=embedded;
 const report=type=>{if(embedded)parent.postMessage({tag,type},origin);};
 const mixer=window.BattleMixer.make(()=>audio&&!document.hidden&&!externalPause);
 let audio=!embedded;try{if(!embedded)audio=localStorage.getItem('survival7-audio')!=='off'}catch{}
 function audioLabel(){$('audio').textContent=audio?'音 ON':'音 OFF';$('audio').setAttribute('aria-pressed',String(audio));$('audio').setAttribute('aria-label',$('audio').textContent)}
 function resume(){if(audio&&!document.hidden&&!externalPause&&round?.s.phase==='play'){mixer.ready();if(music.paused)music.play().catch(()=>{});}}
 const storyTracks=window.STORY_VOICE||[];
 let voiceScene=0,voiceToken=0;
 function clearVoice(){
  voiceToken++;voiceScene=0;delete stage.dataset.spoken;delete stage.dataset.voiceStatus;
  mixer.stop();
 }
 function advanceStory(){
  const s=round?.s,meta=storyTracks[(s?.scene||0)-1];
  // Taps never cut the middle of an audible line. Muted plays retain normal tap advance.
  if(meta&&audio&&s.sceneClock<meta.duration+.24)return false;
  return round?.nextScene();
 }
 function storyVoice(s){
  if(!s.scene){if(voiceScene)clearVoice();return;}
  const track=storyTracks[s.scene-1];
  if(!track||!audio||voiceScene===s.scene||s.sceneClock<.15)return;
  const offset=Math.max(0,s.sceneClock-.15);
  if(offset>=track.duration-.17)return;
  const serial=++voiceToken;
  if(mixer.play(track.file,{voiceLevel:4,gap:0,offset,
   onStart:()=>{if(serial===voiceToken){stage.dataset.spoken=track.scene;stage.dataset.voiceStatus='playing';}},
   onEnd:()=>{if(serial===voiceToken)stage.dataset.voiceStatus='finished';}
  }))voiceScene=s.scene;
 }
 $('audio').addEventListener('click',e=>{e.stopPropagation();audio=!audio;try{localStorage.setItem('survival7-audio',audio?'on':'off')}catch{} audioLabel();if(audio)resume();else{music.pause();cracks.forEach(a=>a.pause());clearVoice();}});
 audioLabel();
 for(let i=0;i<3;i++){const img=document.createElement('img');img.src='../heart.webp';img.alt='';$('life').append(img);}
 let volleys=[],fans=[],damagePops=[],bossFlash=0,levelHalo=0;
 let vx=0,vy=0,chain=0,best=0,lastBreak=-10,trail=[],chips=[],pops=[],lastTrail=0;
 let round=null, bossCheckpoint=null, pointer=null, target=null, keys=new Set(),width=390,height=760,scale=1,drawLeft=0,clock=0,last=0,swing=0,burst=[],slashes=[],banner=null,damage=0,nextSound=0,soundIx=0;
 function size(reset=false){
  const r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(1000000/(r.width*r.height||1)));
  const w=Math.max(1,r.width),h=Math.max(1,r.height);
  if(reset||!round){width=390;height=clamp(Math.round(h/w*width),565,980);}
  scale=Math.min(w/width,h/height);drawLeft=(w-width*scale)/2;
  stage.dataset.dpr=dpr;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
  c.setTransform(scale*dpr,0,0,scale*dpr,drawLeft*dpr,0);
 }
 new ResizeObserver(()=>size()).observe(stage);
 function coords(e){const b=canvas.getBoundingClientRect();return {x:(e.clientX-b.left-drawLeft)/scale,y:(e.clientY-b.top)/scale};}
 function playing(){const s=round?.s;return !externalPause&&!!s&&s.phase==='play'&&!s.scene&&s.clearBeat==null;}
 function beginMove(id,e){
  const p=coords(e);target=null;pointer={id,x:p.x,y:p.y,ax:p.x,ay:p.y,drag:false};resume();
 }
 function move(e){
  const p=coords(e);pointer.x=p.x;pointer.y=p.y;
  const dx=p.x-pointer.ax,dy=p.y-pointer.ay,n=Math.hypot(dx,dy);
  if(n>5)pointer.drag=true;
  if(pointer.drag&&n>26){pointer.ax=p.x-dx/n*26;pointer.ay=p.y-dy/n*26;}
 }
 function endMove(e){
  move(e);
  if(!pointer.drag){
   const {left,right,top,bottom}=round.bounds;
   target={x:clamp(pointer.x,left,right),y:clamp(pointer.y,top,bottom)};
  }
  pointer=null;
 }
 const cancelDefault=e=>{if(e.cancelable)e.preventDefault()};
 // The arena owns a finger gesture from its first event; buttons are outside it.
 const touch={passive:false};
 canvas.addEventListener('touchstart',e=>{
  cancelDefault(e);
  if(!playing()||pointer||!e.changedTouches.length)return;
  const t=e.changedTouches[0];beginMove('t'+t.identifier,t);
 },touch);
 for(const kind of ['touchmove','touchend','touchcancel'])canvas.addEventListener(kind,e=>{
  cancelDefault(e);
  const t=Array.from(e.changedTouches).find(t=>pointer?.id==='t'+t.identifier);
  if(!t)return;
  if(kind==='touchcancel')pointer=null;
  else if(kind==='touchend')endMove(t);
  else move(t);
 },touch);
 canvas.addEventListener('contextmenu',cancelDefault);
 canvas.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch'||!playing()||pointer||e.button>0)return;
  cancelDefault(e);beginMove(e.pointerId,e);canvas.setPointerCapture(e.pointerId);
 });
 canvas.addEventListener('pointermove',e=>{if(pointer?.id===e.pointerId)move(e)});
 canvas.addEventListener('pointerup',e=>{if(pointer?.id===e.pointerId)endMove(e)});
 for(const kind of ['pointercancel','lostpointercapture'])canvas.addEventListener(kind,e=>{if(pointer?.id===e.pointerId)pointer=null});
 const controls=new Set(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d']);
 window.addEventListener('keydown',e=>{if(controls.has(e.key)&&playing()){target=null;keys.add(e.key);e.preventDefault();resume();}});
 window.addEventListener('keyup',e=>keys.delete(e.key));
 window.addEventListener('blur',()=>{pointer=null;target=null;vx=vy=0;keys.clear();});
 document.addEventListener('visibilitychange',()=>{last=0;pointer=null;target=null;vx=vy=0;keys.clear();if(document.hidden){music.pause();cracks.forEach(a=>a.pause());clearVoice()}else resume();});
 function start(retryBoss=false){
  size(true);round=create(width,height);cutin.reset();story.reset();clearVoice();volleys=[];fans=[];damagePops=[];bossFlash=0;levelHalo=0;$('result-art').hidden=true;stage.dataset.wave=1;stage.dataset.match=1;delete stage.dataset.boss;delete stage.dataset.cooling;chain=best=0;lastBreak=-10;trail=[];chips=[];pops=[];lastTrail=0;pointer=null;target=null;vx=vy=0;keys.clear();burst=[];slashes=[];banner=null;damage=swing=0;last=0;clock=0;nextSound=0;hudTick=0;
  stage.dataset.phase='play';delete overlay.dataset.outcome;overlay.hidden=true;$('hud').hidden=false;music.currentTime=0;if(retryBoss&&bossCheckpoint)round.retryBoss(bossCheckpoint);else bossCheckpoint=null;
  resume();hud();if(!retryBoss){announce('第1試合',1.35);}
 }
 overlay.addEventListener('click',()=>{
  if(externalPause)return;
  if(embedded&&overlay.dataset.outcome==='clear'){report('continue');return;}
  start(overlay.dataset.outcome==='fail'&&round?.s.boss===true);
 });
 if(embedded)window.addEventListener('message',e=>{
  if(e.source!==parent||e.origin!==origin||e.data?.tag!==tag||e.data?.type!=='configure')return;
  externalPause=e.data.paused===true;audio=!e.data.muted;last=0;audioLabel();
  if(externalPause||!audio){pointer=null;target=null;vx=vy=0;keys.clear();music.pause();cracks.forEach(a=>a.pause());clearVoice();}
  else resume();
 });
 $('begin').disabled=false;
 function shatter(){
  if(!audio||document.hidden||externalPause||clock<nextSound)return;
  nextSound=clock+.13;const a=cracks[soundIx++%cracks.length];a.playbackRate=chain>=6?1.1:chain>=3?1.045:1;a.currentTime=0;a.play().catch(()=>{});
 }
 function over(kind){
  stage.dataset.phase='end';cutin.reset();story.reset();$('result-art').hidden=kind!=='clear';overlay.dataset.outcome=kind;pointer=null;target=null;vx=vy=0;keys.clear();music.pause();
  overlay.hidden=false;$('hud').hidden=true;$('intro').hidden=true;$('outcome').hidden=false;overlay.setAttribute('aria-label','バトル結果');
  const s=round.s;
  if(kind==='clear')report('won');
  $('again').textContent=embedded&&kind==='clear'?'配信に戻る':kind==='fail'&&s.boss?'ボス戦をやり直す':'もう一回';
  $('result').textContent=kind==='clear'?'炎上鎮火！':s.reason==='spread'?'拡散が止まらない！':s.boss?'爆撃に押し切られた！':'コメントに埋もれた！';
  $('result-line').textContent=kind==='clear'?'拡散ボスをブロック！':s.reason==='spread'?'切り抜きを砕いて、火が広がるのを止めよう。':s.boss?'赤い範囲から逃げ、最後の爆発が終わったら反撃！':'ハートを拾うと、まとめてブロックできるよ。';
  $('stats').textContent=s.score+' BLOCK ・ LV. '+(s.lv+1)+(best>=2?' ・ MAX '+best+' CHAIN':'');
 }
 const colors={jab:['#fff1ed','#6c2044','#ff538e'],leak:['#fff1c3','#713212','#ffba54'],raid:['#f7e3ff','#4a2878','#b381ff'],boss:['#fff1b2','#781846','#ff569e'],dash:['#dcffff','#164059','#74e9ff'],echo:['#ffd1ff','#602878','#f670ff'],shard:['#ffedff','#592163','#f2a2ff'],pin:['#fff0b0','#684a14','#ffca57']};
 function parts(x,y,col,n,power=1){
  n=Math.max(0,Math.min(n,156-burst.length));
  for(let i=0;i<n;i++){
   const a=Math.random()*Math.PI*2,v=(45+Math.random()*200)*power,z=.18+Math.random()*.42;
   burst.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,a,r:(Math.random()-.5)*19,z,max:z,color:col[i%col.length],w:2+Math.random()*7*power});
  }
 }
 function effects(){
  let volley=null;
  for(const e of round.s.events.splice(0)){
   if(e.k==='slash'){
    const life=e.rank===3?.33:e.rank===2?.25:.22;
    fans.push({...e,life,max:life});
    if(fans.length>4)fans.shift();
    swing=Math.max(swing,.20);
    mixer.play('slash',{gap:.32});
   }
   if(e.k==='strike'){
    const style=weaponFX.get(e.match);
    if(e.mode==='chain'&&volley&&volley.mode==='chain'&&!e.lead){
     volley.hits.push(e);
    }else{
     const life=e.mode==='chain'?style.life:e.mode==='orb'?.22:.18;
     volley={x:e.fromX,y:e.fromY,clock,match:e.match,mode:e.mode,range:e.range,life,max:life,hits:[e]};
     if(volleys.length>=13)volleys.shift();volleys.push(volley);
    }
    if(e.mode==='chain'&&e.lead)mixer.play('charged',{gap:.50});
    if(!reduce&&e.kind!=='boss'&&e.mode==='orb')parts(e.x,e.y,[style.ink,style.lit],e.match*2,.51);
   }
   if(e.k==='boss-hit'){
    bossFlash=.19;
    const last=damagePops.at(-1);
    if(last&&clock-last.at<.085){last.amount+=e.damage;last.life=.62;}
    else damagePops.push({amount:e.damage,x:e.x,y:e.y,at:clock,life:.62});
    if(damagePops.length>6)damagePops.shift();
    parts(e.x,e.y,['#fff6ae','#ff7c91','#ffd449'],17+round.s.bossPhase*3,1.18);
    mixer.play('hit',{gap:.16});
   }
   if(e.k==='break'){
    const col=colors[e.type],rank=round.s.match;
    parts(e.x,e.y,col,e.cleanup?5:e.big?56:6+rank*6,e.big?1.65:.78+rank*.22);
    if(!e.cleanup&&rank>=2){const mx=rank===3?.49:.35;
     slashes.push({...e,life:mx,max:mx,shape:rank===3?'crush':'spark'});
    }
    slashes.push({...e,life:.32,max:.32,shape:'pop'});
    if(!e.cleanup){
     if(clock-lastBreak<.75)chain++;else chain=1;
     lastBreak=clock;best=Math.max(chain,best);
     if(!reduce)split(e);
     if(e.big||chain===1||chain%3===0){pops.push({...e,num:chain,life:e.big?.73:.42,max:e.big?.73:.42});if(pops.length>4)pops.shift();}
     shatter();
    }
   }
   if(e.k==='heart'){
    parts(e.x,e.y,['#ffc9e7','#fe3286','#fff3ab'],7,.65);
    mixer.play('heart',{gap:.11});
   }
   if(e.k==='guard'){
    parts(e.x,e.y,['#fff2ba','#ff64b0','#d580ff'],28,1.09);
    mixer.play('guard',{gap:.34});announce('シールドで防御！',.72);
    slashes.push({...e,life:.38,max:.38,shape:'ring'});
   }
   if(e.k==='nova'){
    parts(e.x,e.y,['#fff8b8','#ff72b6','#ffe167'],21,.83);
    mixer.play('charged',{gap:.28});
   }
   if(e.k==='hurt'){damage=.24;parts(e.x,e.y,['#ffc1c7','#fa155d','#fff9c5'],17);}
   if(e.k==='scene'){
    pointer=target=null;keys.clear();vx=vy=0;banner=null;trail=[];volleys=[];fans=[];damagePops=[];chain=0;lastBreak=-10;cutin.reset();clearVoice();
   }
   if(e.k==='match'){burst=[];slashes=[];chips=[];pops=[];damage=swing=0;announce('第'+e.match+'試合',1.35);mixer.play('charged',{gap:.3});}
   if(e.k==='wave'){announce('WAVE '+e.wave,.72);}
   if(e.k==='boss'){const {xp,lv,score,over,overXP}=round.s;bossCheckpoint={xp,lv,score,over,overXP};burst=[];slashes=[];chips=[];pops=[];damage=swing=0;announce('拡散ボス 襲来！',1.30);}
   if(e.k==='pulse'){
    parts(e.x,e.y,['#ffc175','#ff3a72','#fff0ca','#862654'],e.phase===3?35:25,1.18);
    slashes.push({...e,life:.62,max:.62,shape:'danger'});
    mixer.play('phase',{gap:.24});
   }
   if(e.k==='shield-hit'){parts(e.x,e.y,['#ca84ff','#ffdeff'],7,.58);mixer.play('guard',{gap:.32});}
   if(e.k==='open'){announce('反撃チャンス！',.76);mixer.play('charged',{gap:.25});}
   if(e.k==='boss-phase'){
    announce(e.phase===3?'最終形態！':'爆撃が増えた！',1.12);mixer.play('phase',{gap:.25});
    parts(e.x,e.y,['#ffd167','#ff3a78','#ac5aff'],36,1.08);
    slashes.push({...e,life:.60,max:.60,shape:'ring'});
   }
   if(e.k==='enemy-intro'){
    announce(({dash:'突進する切り抜き',echo:'増殖する転載ミラー',pin:'装甲つき 固定デマ'})[e.kind],1.55);
    mixer.play('charged',{gap:.3});
   }
   if(e.k==='split'){
    parts(e.x,e.y,['#ffd7ff','#e870ff','#8d56ff'],22,.92);
    mixer.play('hit',{gap:.16});
   }
   if(e.k==='level'||e.k==='over'){
    cutin.enqueue(e.k==='over'?{...e,level:6+e.level}:e);levelHalo=.72;
    parts(e.x,e.y,['#ffd169','#ffc1eb','#fffbe2'],36,1.14);
    mixer.play('skill',{gap:.28});
    slashes.push({...e,life:.57,max:.57,shape:'ring'});
   }
   if(e.k==='clear'){
    cutin.reset();pointer=target=null;keys.clear();vx=vy=0;stage.dataset.cooling='yes';
    banner={text:'炎上鎮火！',shape:'level',life:.85,max:.85};
    parts(e.x,e.y,['#fff7c9','#ff5baa','#bda3ff'],52,1.35);slashes.push({...e,life:.77,max:.77,shape:'ring'});
   }
   if(e.k==='result')over('clear');
   if(e.k==='fail')setTimeout(()=>over('fail'),420);
  }
 }
 function announce(text,time){banner={text,shape:'warning',life:time,max:time};}
 function hud(){
  const s=round.s,t=Math.max(0,Math.ceil((s.boss?BOSS_SECONDS:WAVES[s.match-1][s.wave-1])-s.waveClock));
  stage.dataset.wave=s.wave;stage.dataset.match=s.match;stage.dataset.boss=s.boss?'yes':'no';$('match-num').textContent=s.boss?'FINAL':'MATCH '+s.match+' / 3';$('wave-num').textContent=s.boss?'BOSS':'WAVE '+s.wave+' / 3';
  const b=s.boss&&s.enemies.find(e=>e.type==='boss');$('boss-meter').hidden=!b;
  if(b){
   const hpPct=(b.hp/b.max*100)+'%';
   $('boss-meter').querySelector('i').style.width=hpPct;
   $('boss-meter').querySelector('em').style.width=hpPct;
   stage.dataset.bossHit=bossFlash>0?'yes':'no';
   $('boss-name').textContent='拡散ボス '+b.hp+'/'+b.max;
   $('boss-mode').textContent=(s.bossOpen?'反撃チャンス':'シールド')+' · '+s.bossPhase+'/3';
   stage.dataset.guard=s.bossOpen?'open':'shield';stage.dataset.bossPhase=s.bossPhase;
  }
  $('clock').textContent=t;$('clock').dataset.urgent=t<=7?'yes':'no';
  $('lv').textContent=s.lv+1;$('score').textContent=s.score+' BLOCK';stage.dataset.chain=chain;
  $('life').setAttribute('aria-label','ライフ '+s.p.life);
  [...$('life').children].forEach((e,i)=>e.dataset.empty=i>=s.p.life?'yes':'no');
  const third=s.match===3&&!s.boss;
  const lv=third?OVERDRIVE[s.over]:LEVELS[s.lv],go=third?OVERDRIVE[s.over+1]:LEVELS[s.lv+1],xp=third?s.overXP:s.xp;
  const fill=go?clamp((xp-lv.need)/(go.need-lv.need),0,1):1;
  stage.dataset.over=String(s.over);stage.dataset.third=third?'yes':'no';
  $('over-count').textContent=(third||s.over>0)?'強化 '+s.over+'/3':'';

  const bar=$('charge');bar.firstElementChild.style.width=fill*100+'%';bar.setAttribute('aria-valuenow',Math.floor(fill*100));
  $('heart-count').textContent=third&&go&&xp>=go.need&&s.wave<s.over+1?'次のウェーブで強化':(third?'第3試合 ♥ ':'♥ ')+xp+(go?' / '+go.need:' MAX');$('heart-count').dataset.ready=go?'no':'yes';
  stage.dataset.sound=mixer.count();stage.dataset.kills=s.score;stage.dataset.level=s.lv+1;stage.dataset.x=Math.round(s.p.x);stage.dataset.y=Math.round(s.p.y);
 }
 const font=(px)=>px+'px KawaiiDisplay, sans-serif';
 function poly(points){c.beginPath();c.moveTo(...points[0]);for(let i=1;i<points.length;i++)c.lineTo(...points[i]);c.closePath();}
 function ellipse(x,y,rx,ry){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);}
 function label(str,x,y,px,color,stroke='#231025',line=4){c.font=font(px);c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=line;c.strokeStyle=stroke;c.strokeText(str,x,y);c.fillStyle=color;c.fillText(str,x,y);}
 function picture(img,x,y,w,h){if(img.complete&&img.naturalWidth){c.drawImage(img,x,y,w,h);return true}return false;}
 const plateCache=new Map();
 function art(type,text){
  const k=type+text;if(plateCache.has(k))return plateCache.get(k);
  const [fg,deep,hot]=colors[type];const boss=type==='boss',px=boss?19:14;
  c.font=font(px);const w=Math.ceil(c.measureText(text).width+(boss?49:35)),h=boss?50:36;
  const sheet=document.createElement('canvas');sheet.width=2*(w+16);sheet.height=2*(h+16);const g=sheet.getContext('2d');
  g.scale(2,2);g.translate(8,8);g.lineJoin='round';
  function face(y){g.beginPath();g.moveTo(0,9+y);g.lineTo(13,y);g.lineTo(w-2,y);g.lineTo(w,h-8+y);g.lineTo(w-12,h+y);g.lineTo(11,h+y);g.lineTo(9,h+5+y);g.lineTo(8,h+y);g.lineTo(0,h-1+y);g.closePath();}
  face(2);g.strokeStyle='#120b17';g.lineWidth=5;g.stroke();g.fillStyle='#120b17';g.fill();
  face(0);g.fillStyle=deep;g.fill();g.strokeStyle=hot;g.lineWidth=2.4;g.stroke();
  g.save();g.clip();g.fillStyle=hot;g.globalAlpha=.16;g.fillRect(0,0,w,11);
  g.globalAlpha=.52;g.fillRect(0,h-3,w,4);g.restore();
  g.strokeStyle=fg;g.lineWidth=1.25;g.beginPath();g.moveTo(18,3);g.lineTo(w-20,3);g.stroke();
  g.strokeStyle=fg;g.lineWidth=1;g.beginPath();g.moveTo(12,5);g.lineTo(7,10);g.lineTo(7,17);g.stroke();
  for(let i=0;i<3;i++)for(let j=0;j<2;j++)if((i+j)%2===0){g.fillStyle=hot;g.fillRect(w-5-i*4,3+j*4,3,3);}
  g.font=font(px);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#210c23';g.fillText(text,w/2,h/2+2, w-13);g.fillStyle=fg;g.fillText(text,w/2,h/2+1,w-13);
  const ob={sheet,w:w+16,h:h+16};plateCache.set(k,ob);return ob;
 }
 document.fonts?.load('16px KawaiiDisplay').then(()=>plateCache.clear()).catch(()=>{});
 function split(e){
  const a=objectArt(e.type)||art(e.type,e.text),center=[(-.18+Math.random()*.36)*a.w,(-.14+Math.random()*.28)*a.h];
  const w=a.w/2,h=a.h/2;
  const rim=[[-w,-h],[-.22*w,-h],[.49*w,-h],[w,-h],[w,h],[.20*w,h],[-.49*w,h],[-w,h]];
  for(let i=0;i<rim.length&&chips.length<72;i++){
   const b=rim[i],d=rim[(i+1)%rim.length],x=(center[0]+b[0]+d[0])/3,y=(center[1]+b[1]+d[1])/3;
   const ang=Math.atan2(y,x),speed=90+Math.random()*135;
   chips.push({a,tri:[center,b,d].map(([xx,yy])=>[xx-x,yy-y]),ox:x,oy:y,x:e.x+x,y:e.y+y,
    vx:Math.cos(ang)*speed,vy:Math.sin(ang)*speed-35,r:(Math.random()-.5)*15,angle:0,life:.44,max:.44});
  }
 }
 function drawChips(){
  for(const f of chips){
   c.save();c.translate(f.x,f.y);c.rotate(f.angle);c.globalAlpha=Math.min(1,2.6*f.life/f.max);
   poly(f.tri);c.clip();const {a}=f;c.drawImage(a.sheet,-a.w/2-f.ox,-a.h/2-f.oy,a.w,a.h);c.restore();
  }
 }
 function stamp(a){
  const q=1-a.life/a.max,t=a.big?142:96;
  c.save();c.translate(a.x,a.y);c.rotate((a.num%3-1)*.17);
  c.globalAlpha=(1-q)**1.65;
  const r=t*(.58+Math.min(1,q*6)*.60+q*.24);
  if(!reduce)picture(files.impact,-r/2,-r/2,r,r);
  c.restore();
 }
 function drawPop(a){
  const q=1-a.life/a.max;if(!a.big&&a.num<3)return;
  const x=clamp(a.x,78,width-78),y=clamp(a.y-24-24*q,137,height-74);
  c.save();c.translate(x,y);c.rotate(-.13);c.scale(1+Math.sin(Math.min(q*7,1)*Math.PI)*.17,1);
  c.globalAlpha=Math.min(1,a.life/a.max*2.6);
  label(a.big?'粉砕！':a.num+' CHAIN',0,0,a.big?30:23,'#fff2bc','#621344',8);c.restore();
 }
 function objectArt(type){
  if(type!=='leak'&&type!=='boss'&&!mobs[type])return null;
  const img=mobs[type]||(type==='boss'&&files.boss.complete&&files.boss.naturalWidth?files.boss:files.clip);
  if(!img.complete||!img.naturalWidth)return null;
  const w=({boss:159,dash:64,echo:71,pin:91,shard:36})[type]||65,h=w*img.naturalHeight/img.naturalWidth;
  return {sheet:img,w,h};
 }
 function enemy(e){
  const prop=objectArt(e.type),a=prop||art(e.type,e.text);
  c.save();c.translate(e.x,e.y+Math.sin(clock*6+e.angle)*(prop?3.5:1.6));
  if(e.born>round.s.t){const q=clamp(1-(e.born-round.s.t)/.22,0,1);c.globalAlpha=.46+.54*q;c.scale(.69+.31*q,.69+.31*q);}
  if(e.type==='dash'&&e.mode==='aim'){
   c.save();c.strokeStyle='#71dceaa8';c.lineWidth=2.8;c.setLineDash([8,5]);
   c.beginPath();c.moveTo(0,0);c.lineTo(e.dx*96,e.dy*96);c.stroke();c.restore();
  }
  if(e.type==='dash'&&e.mode==='dash'&&!reduce){
   c.save();c.globalAlpha=.43;c.strokeStyle='#64edff';c.lineWidth=6;
   c.beginPath();c.moveTo(-e.dx*52,-e.dy*52);c.lineTo(-e.dx*10,-e.dy*10);c.stroke();c.restore();
  }
  if(prop){
   c.fillStyle='#12081890';ellipse(0,a.h*.37,a.w*.36,5.5);c.fill();
  }
  c.rotate(e.type==='boss'?-.023+Math.sin(clock*2)*.05:Math.sin(e.angle+(prop?clock*4:0))*(prop?.105:.04));
  if(e.type==='boss'){
   const s=round.s,q=s.bossPhase,t=clock;
   if(!reduce){
    c.scale(1+Math.sin(t*(2+q))*.035,1+Math.sin(t*(2+q))*.035);
    c.shadowBlur=bossFlash>0?24:s.bossOpen?12:15+q*4;c.shadowColor=bossFlash>0?'#ffe5a6':s.bossOpen?'#ff8a63':'#f509805e';
   }
   if(!s.bossOpen){
    c.strokeStyle='#df94ff';c.lineWidth=2.4;
    ellipse(0,0,a.w*.54,a.w*.40);c.stroke();
    c.strokeStyle='#8f4cb990';c.lineWidth=5.8;
    ellipse(0,0,a.w*.51,a.w*.37);c.stroke();
   }
  }
  c.drawImage(a.sheet,-a.w/2,-a.h/2,a.w,a.h);
  if(e.type==='boss'&&bossFlash>0){
   c.save();c.globalAlpha=Math.min(.86,bossFlash/.19);
   const r=58+(1-bossFlash/.19)*23;
   picture(attackArt[2],-r/2,-r/2,r,r);
   c.restore();
  }
  if(e.flash>.11&&!reduce){
   c.globalAlpha=.5;c.fillStyle='#fff1b8';
   c.fillRect(-a.w*.36,-a.h*.31,a.w*.72,2);c.fillRect(-a.w*.32,a.h*.31,a.w*.64,2);c.globalAlpha=1;
  }
  if(e.max>1){
   const y=prop?a.h*.48+2:e.type==='boss'?26:19;
   c.fillStyle='#250f25';c.fillRect(-a.w*.31,y,a.w*.62,4);
   c.fillStyle=colors[e.type][2];c.fillRect(-a.w*.31,y,a.w*.62*e.hp/e.max,4);
   if(mobs[e.type]&&e.type!=='shard')label(e.text,0,y+13,12,colors[e.type][0],'#1d0c25',4);

  }
  c.restore();
 }
 function draw(dt){
  const dpr=Number(stage.dataset.dpr)||1;
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);
  c.setTransform(scale*dpr,0,0,scale*dpr,drawLeft*dpr,0);
  if(!round)return;
  const s=round.s,p=s.p;
  c.save();
  if(s.shield){
   c.strokeStyle='#ffb1e3';c.lineWidth=2.2;c.globalAlpha=.72;
   ellipse(p.x,p.y,35,36);c.stroke();c.globalAlpha=1;
  }
  if(levelHalo>0){
   c.save();c.globalAlpha=levelHalo*.85;c.strokeStyle='#ffe2a0';c.lineWidth=3;
   const r=39+(1-levelHalo/.72)*44;ellipse(p.x,p.y,r,r);c.stroke();c.restore();
  }
  for(const h of s.drops){const k=h.age<.21?.64+Math.sin(Math.min(1,h.age/.21)*1.7)*.45:1;const r=(9+Math.sin(clock*9+h.id)*1.5)*k;
   c.save();c.shadowColor='#fc269e';c.shadowBlur=7;
   if(!picture(files.heart,h.x-r,h.y-r,r*2,r*2))label('♥',h.x,h.y,16,'#f8439e','#3a1039',2);
   c.restore();}
  for(const h of s.hazards)if(!h.active){
   const f=clamp(1-h.left/h.delay,0,1),ease=1-(1-f)**2;
   c.save();
   ellipse(h.x,h.y,h.radius,h.radius);c.fillStyle=f>.76?'#b5224c99':'#9a15457d';c.fill();
   c.strokeStyle=f>.74?'#ffd09b':'#fc7098';c.lineWidth=3.1;c.stroke();
   ellipse(h.x,h.y,h.radius-7,h.radius-7);c.strokeStyle='#ffc5aa96';c.lineWidth=1.2;c.setLineDash([7,9]);c.stroke();c.setLineDash([]);
   c.beginPath();c.arc(h.x,h.y,h.radius,Math.PI*1.5,Math.PI*1.5+ease*Math.PI*2);c.strokeStyle='#fff0b1';c.lineWidth=4;c.stroke();
   const y=h.y-(reduce?0:Math.min(92,h.left*87));
   c.strokeStyle='#ffe6b0bb';c.lineWidth=1;c.beginPath();c.moveTo(h.x-8,h.y);c.lineTo(h.x+8,h.y);c.moveTo(h.x,h.y-8);c.lineTo(h.x,h.y+8);c.stroke();
   c.globalAlpha=.53+.47*f;
   if(!picture(files.bomb,h.x-24,y-26,48,48))label('！',h.x,y,27,'#fff0ce','#691537',7);
   c.restore();
  }
  for(const e of [...s.enemies].sort((a,b)=>a.y-b.y))enemy(e);
  for(const a of slashes){
   const q=a.life/a.max;c.save();c.globalAlpha=q;
    const color=a.shape==='ring'?'#ffe4a0':a.shape==='danger'?'#ff4a88':a.shape==='crush'?'#ffda58':a.shape==='spark'?'#eeb9ff':colors[a.type][2];
    c.strokeStyle=color;c.lineWidth=3.5*q;
    const r=a.shape==='danger'?a.radius*(.88+.12*(1-q)):a.shape==='ring'?30+(1-q)*170:11+(1-q)*(a.shape==='crush'?66:31);
    ellipse(a.x,a.y,r,r*(a.shape==='danger'?1:.8));c.stroke();
    if(a.shape==='danger'){
     const r2=a.radius*(.30+.56*(1-q));
     c.globalAlpha=q*.55;c.lineWidth=5*q+1;c.strokeStyle='#ffd292';ellipse(a.x,a.y,r2,r2);c.stroke();
     const p=1-q;if(!reduce&&p<.53)picture(files.impact,a.x-r2,a.y-r2,r2*2,r2*2);
    }
    if(!reduce&&a.shape==='crush'){
     c.globalAlpha=q*.70;c.strokeStyle='#fff0d6';c.lineWidth=1.5+q;
     for(let i=0;i<5;i++){
      const theta=i*Math.PI*.4+a.x*.021,cs=Math.cos(theta),sn=Math.sin(theta);
      c.beginPath();c.moveTo(a.x+cs*(.7*r),a.y+sn*(.7*r));c.lineTo(a.x+cs*(r+13),a.y+sn*(r+13));c.stroke();
     }
    }
   c.restore();
  }
  if(!s.scene){
   for(const a of fans)weaponFX.drawSlash(c,a,reduce);
   for(const a of s.shocks)weaponFX.drawNova(c,a,reduce);
   for(const v of volleys)weaponFX.drawVolley(c,v,attackArt[v.match-1],reduce);
   if(playing())weaponFX.drawOrbit(c,p,s.match,tOrbit(s),blade,false,reduce,s.lv,s.over);
  }
  for(const a of pops)stamp(a);
  drawChips();
  if(!reduce){
   for(const g of trail){
    c.save();c.translate(g.x,g.y-7);c.scale(g.dir,1);c.globalAlpha=g.life*.75;
    picture(files.sprite,-35,-38,70,70);c.restore();
   }
  }
  c.fillStyle='#120b18b8';ellipse(p.x,p.y+21,22,8);c.fill();
  {
   const pop=1+swing*.54, run=Math.hypot(vx,vy), b=reduce?0:Math.sin(clock*(run>.18?24:8))*(2+run*2.6);
   c.save();c.translate(p.x,p.y+b-7);if(p.inv>0&&!reduce)c.globalAlpha=.74+.26*Math.cos(clock*18);if(!reduce)c.rotate(vx*.16);c.scale(p.dir*pop,pop);
   if(!picture(files.sprite,-38,-43,76,76))label('みるく',0,0,16,'#fff2c1','#7f2754',7);
   c.restore();
  }
  if(playing())weaponFX.drawOrbit(c,p,s.match,tOrbit(s),blade,true,reduce,s.lv,s.over);
  for(const f of burst){c.save();c.translate(f.x,f.y);c.rotate(f.a);c.globalAlpha=clamp(f.z/f.max,0,1);c.fillStyle=f.color;poly([[0,-f.w],[f.w,0],[.33*f.w,f.w],[-f.w,0]]);c.fill();c.restore();}
  for(const a of pops)drawPop(a);
  for(const d of damagePops){
   const f=d.life/.62;
   c.save();c.globalAlpha=Math.min(1,3*f);
   const x=clamp(d.x-22,38,width-38),y=Math.max(155,d.y-34-(1-f)*51);
   label('−'+d.amount,x,y,35+(Math.max(0,f-.82)*28),'#fff0a4','#651743',7);
   c.restore();
  }
  c.restore();
  if(damage>0&&!reduce){c.strokeStyle='rgba(255,38,99,'+damage*2.4+')';c.lineWidth=14;c.strokeRect(0,0,width,height);}
  if(target&&s.phase==='play'){
   c.strokeStyle='#ffbcdfb8';c.lineWidth=2;ellipse(target.x,target.y,10+Math.sin(clock*8)*2,10+Math.sin(clock*8)*2);c.stroke();
  }
  if(pointer?.drag&&s.phase==='play'){const a=pointer,r=26,x=a.ax+clamp(a.x-a.ax,-20,20),y=a.ay+clamp(a.y-a.ay,-20,20);
   c.strokeStyle='#ffc2e58a';c.lineWidth=1.5;ellipse(a.ax,a.ay,r,r);c.stroke();c.fillStyle='#ffc2e571';ellipse(x,y,9,9);c.fill();}
  if(banner&&banner.life>0){
   const q=Math.min(1,banner.life*5,(banner.max-banner.life)*11);c.save();c.globalAlpha=q;c.translate(width*.5,Math.max(194,height*(banner.max<.8?.225:.275)));
   c.rotate(-.08);poly([[-157,-19],[-137,-23],[159,-23],[139,23],[-159,23]]);
   c.fillStyle=banner.shape==='warning'?'#5b173c':'#d52678';c.fill();c.strokeStyle='#ffe3ac';c.lineWidth=2;c.stroke();
   label(banner.text,0,0,banner.max<.8?19:25,'#fff5ce','#511d3e',6);c.restore();
  }
 }
 let hudTick=0;
 function frame(ts){
  requestAnimationFrame(frame);tick(ts);
 }
 function tick(ts){
  if(last&&ts<=last)return;
  const dt=last?Math.min(.05,(ts-last)/1e3):0;last=ts;
  if(document.hidden||externalPause||!round)return;
  if(stage.dataset.phase==='end')return;
  clock+=dt;let dx=0,dy=0;
  if(target){
   const x=target.x-round.s.p.x,y=target.y-round.s.p.y,n=Math.hypot(x,y);
   if(n<=3){target=null;vx=vy=0;}
   else {const factor=Math.min(1,n/26)/n;dx=x*factor;dy=y*factor;}
  }
  if(pointer?.drag){ const x=pointer.x-pointer.ax,y=pointer.y-pointer.ay,n=Math.hypot(x,y);if(n>3){const m=Math.min(1,(n-3)/14)/n;dx=x*m;dy=y*m;}}
  dx+=Number(keys.has('ArrowRight')||keys.has('d'))-Number(keys.has('ArrowLeft')||keys.has('a'));
  dy+=Number(keys.has('ArrowDown')||keys.has('s'))-Number(keys.has('ArrowUp')||keys.has('w'));
  const size=Math.max(1,Math.hypot(dx,dy));dx/=size;dy/=size;
  const blend=1-Math.exp(-dt*(Math.hypot(dx,dy)<.05?33:42));
  vx+=(dx-vx)*blend;vy+=(dy-vy)*blend;
  if(target&&Math.hypot(vx,vy)>.001){
   const remain=Math.hypot(target.x-round.s.p.x,target.y-round.s.p.y);
   const limit=remain/Math.max(1,runSpeed(round.s.lv)*dt);
   const k=Math.min(1,limit/Math.hypot(vx,vy));vx*=k;vy*=k;
  }
  cutin.tick(dt);round.step(dt,{dx:vx,dy:vy});effects();story.render(round.s);storyVoice(round.s);
  if(!reduce&&playing()&&Math.hypot(vx,vy)>.69&&clock>lastTrail+.039){
   trail.push({x:round.s.p.x,y:round.s.p.y,dir:round.s.p.dir,life:.18});lastTrail=clock;
  }
  for(const f of chips){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=300*dt;f.angle+=f.r*dt;f.life-=dt;}
  levelHalo=Math.max(0,levelHalo-dt);bossFlash=Math.max(0,bossFlash-dt);
  fans=fans.filter(a=>(a.life-=dt)>0);damagePops=damagePops.filter(a=>(a.life-=dt)>0);
  volleys=volleys.filter(v=>(v.life-=dt)>0);
  chips=chips.filter(f=>f.life>0);pops=pops.filter(f=>(f.life-=dt)>0);trail=trail.filter(f=>(f.life-=dt)>0);
  if(clock>hudTick){hud();hudTick=clock+.08;}
  for(const b of burst){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=200*dt;b.z-=dt;b.a+=b.r*dt;}
  burst=burst.filter(b=>b.z>0);slashes=slashes.filter(a=>(a.life-=dt)>0);if(banner)banner.life-=dt;
  swing=Math.max(0,swing-dt);damage=Math.max(0,damage-dt);
  draw(dt);
 }
 // Recover from nested-frame paint throttling in the desktop wrapper.
 // Normal mobile play stays on requestAnimationFrame; hidden or paused tabs do not step.
 if(embedded)setInterval(()=>{
  const t=performance.now();
  if(!document.hidden&&!externalPause&&round?.s.phase==='play'&&t-last>70)tick(t);
 },80);
 report('ready');
 requestAnimationFrame(frame);
})();
