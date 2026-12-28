(() => {
 'use strict';
 const $=id=>document.getElementById(id), view=$('musou'), canvas=$('field'), c=canvas.getContext('2d');
 const packing=window.musouLayout128, positions=new Map();
 const labels={more:'弾数',rate:'速さ',wide:'範囲'};
 const fontFor=k=>k==='boss'?21:k==='spam'?15:18;
 const tag='kawaii-stream:comment-121',origin=location.origin;
 const embedded=parent!==window&&new URLSearchParams(location.search).get('mode')==='story';
 const campaign=new URLSearchParams(location.search).get('campaign')==='3';
 const survivor='../survival/';
 const countdownPics={ready:'ready.webp','3':'count-3.webp','2':'count-2.webp','1':'count-1.webp',go:'go.webp'};
 const scenes=['story-relief','wave-saved','story-raid','story-plea','wave-viral'];
 const skills=[['double','ツインハート','ハート弾を2発同時に発射','skill-double153'],['magnet','牛舎マグネット','ミルクパックを集めて回復','skill-magnet153'],['orbit','ハート・オービット','3つのハートが回って攻撃','skill-orbit153'],['twinnova','トリプルブレイク','貫通ハート弾を3発同時に発射','skill-twinnova153'],['chain','ラブ・ノヴァ','敵を狙って自動で連鎖爆発','skill-chain153'],['fever','みるくフィーバー','4発同時・6つの衛星・大爆発','skill-fever153']];
 const skillVO=skills.map(row=>row[3]).filter(Boolean);
 let panel=null,panelAt=0,skillAt=0,started=false,invited=false,startCount=null,launchVoiceAt=-1;
 if(campaign){view.dataset.campaign='3';$('intro').hidden=true;}
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const report=type=>{if(embedded)parent.postMessage({tag,type},origin);};
 let renderedFrames=0,peakCards=0,peakOverlap=0,lateFrames=0,lateTotal=0,latePeak=0;
 let muted=embedded,paused=embedded,parked=false,g=null,dtClock=0,scale=1,playW=390,playH=805,pad=0,ptr=null,fx=[],
  hurt=0,uiTick=0,clock=0,badNo=0,badStart=0,dodge=null,compactMode=false,clearAt=0,clearReason='',chatRows=4;
 const audience=window.makeMusouAudience();
 let victoryAt=-1,victoryAccent=false,victorySpoken=false,defeat=null;
 let lastBombCheer=-10,bossHitAt=-10,bossArriveAt=-10,hitFxAt=-10,approach=null;
 const battleFont='CastJP';
 const audioHost=window.commentFrameAudio160;
 const makeClip=deadline=>window.makeMusouClip160?.({deadline})??new Audio();
 document.fonts?.load('700 18px '+battleFont,'炎上コメ言い訳乙').catch(()=>{});
 const keys=new Set(), music=new Audio();
 music.loop=true;music.volume=.92;music.preload='none';
 const held=()=>paused||parked||document.hidden;
 const audioAllowed=()=>!muted&&!held();
 const musicOn=()=>!embedded&&audioAllowed()&&(campaign?started:['run','level'].includes(view.dataset.phase));
 const musicFlow=window.makeMusouMusic125(music,musicOn,(mode,position)=>{
   view.dataset.bgm=mode;view.dataset.musicTime=position.toFixed(2);
 });
 const silenceFX=()=>{for(const a of Object.values(bank).flatMap(q=>q[4]))a.pause();};
 const bank={
  glass:['assets/audio/glass.mp3',.78,3, .088],
  mobImpact:['../survival/sound/slash-mix256.mp3',.70,3,.082],
  fire:['assets/audio/heart-pop-mix256.mp3',.78,2,.13],
  hit:['../survival/sound/hit.mp3',.56,1,.16],
  level:['../survival/sound/skill.mp3',.6,1,.14],
  boss:['../survival/sound/phase-mix256.mp3',.69,1,.14],
  bossWarning:['assets/audio/approach-horn156.mp3',.78,1,.3],
  bossApproach:['../survival/sound/charged-mix256.mp3',.67,1,.3],
  victoryBreak:['../../audio/heart97/monument-shatter97.mp3',.96,1,.45],
  victorySeal:['../survival/sound/skill.mp3',.89,1,.45],
  victoryAccent:['../../audio/round74/start-up76.mp3',.74,1,.45],
  bossArrival:['../../audio/decision48/answer-hit.mp3',.9,1,.50],
  bossHit:['../survival/sound/guard-mix256.mp3',.86,2,.145],
  drop:['../survival/sound/charged-mix256.mp3',.46,2,.14],
  blast:['../survival/sound/hit.mp3',.64,2,.14],
  'count-ready':['assets/audio/count-ready.mp3',.82,1,.12],
  'count-go':['assets/audio/count-go.mp3',.82,1,.12],
  ...Object.fromEntries(['3','2','1'].map(key=>['count-'+key,['assets/audio/count-'+key+'.mp3',.82,1,.12]])),
 };
 for(const spec of Object.values(bank))spec[4]=Array.from({length:spec[2]},()=>{
  const a=makeClip(480);a.preload='none';a.volume=spec[1];return a;
 });
 let cursor=new Map(), lastSound=new Map();
 const spoken=Object.fromEntries(['block','hit','bad1','bad2','bad3','stop-the-clip150','victory158',...Array.from({length:scenes.length},(_,i)=>'story-'+String(i+1).padStart(2,'0')),...skillVO].map(k=>{
   const path=(window.STORY_VOICE||[]).find(row=>row.file===k)?.audioSrc||(k.startsWith('story-')?survivor+'sound/'+k+'.mp3':'voice/'+k+'.mp3');
   const el=makeClip(0);el.preload='none';el.volume=.98;el.dataset.file=path;return [k,el];
 }));
 const narrated=()=>isBad()||view.dataset.phase==='win'&&activeName==='victory158'||view.dataset.phase==='interlude'||(activeName.startsWith('skill-')&&clock<skillAt);

 let activeVoice=null,activeName='',lastExclaim=-100,voiceSerial=0,badSpoken=-1,voicePending=null;
 const isBad=()=>view.dataset.phase==='lose';
 function stopVoice(pauseOnly=false){
   voiceSerial++;voicePending=null;
   if(isBad()&&activeVoice)view.dataset.badVoiceTime=activeVoice.currentTime.toFixed(2);
   activeVoice?.pause();
   delete view.dataset.voice;
   if(!pauseOnly){activeVoice=null;activeName='';}
 }
 function playVoice(){
   if(!audioAllowed()||!activeVoice||!activeVoice.paused||voicePending)return;
   const clip=activeVoice,which=activeName,serial=++voiceSerial;
   voicePending=serial;
   clip.onended=()=>{if(activeVoice===clip&&serial===voiceSerial)stopVoice();};
   clip.play().then(()=>{
    if(serial!==voiceSerial){
      if(!audioAllowed()||activeVoice!==clip)clip.pause();return;
    }
    voicePending=null;
    if(audioAllowed()){view.dataset.voice=which;if(isBad())view.dataset.badVoiceTime=clip.currentTime.toFixed(2);}
    else clip.pause();
   }).catch(e=>{
    if(serial!==voiceSerial)return;
    if(e?.name!=='AbortError')view.dataset.audioError=e?.name||'Error';
    voicePending=null;
    // An interrupted BAD line retains the media position; a new user gesture retries it.
    if(!narrated())stopVoice();
   });
 }
 function voice(which){
   const clip=spoken[which];if(!clip||muted)return false;
   stopVoice();activeVoice=clip;activeName=which;
   if(!clip.getAttribute('src'))clip.src=clip.dataset.file;
   if(clip.readyState>0)clip.currentTime=0;
   playVoice();return true;
 }
 function resumeBadVoice(){
   if(!audioAllowed()||!isBad())return;
   if(activeVoice){playVoice();}
   else if(badSpoken!==badNo){badSpoken=badNo;voice('bad'+(badNo+1));}
 }
 for(const clip of Object.values(spoken))clip.addEventListener('playing',()=>{
   if(!audioAllowed()||activeVoice!==clip)clip.pause();
 });
 function se(k){
   const spec=bank[k],now=performance.now()/1000;
   if(!audioAllowed()||now-(lastSound.get(k)??-10)<spec[3])return;
   lastSound.set(k,now);
   const i=(cursor.get(k)||0)%spec[2],a=spec[4][i];cursor.set(k,i+1);
   if(!a.getAttribute('src'))a.src=spec[0];
   a.currentTime=0;a.play().then(()=>{if(!audioAllowed())a.pause();else if(audioHost?.context?.state==='running'){view.dataset.audioEngine='webaudio';view.dataset.lastSe=k;}}).catch(e=>{if(e?.name!=='AbortError')view.dataset.audioError=e?.name||'Error';});
 }
 function syncSound(){
   if(muted||held()){stopVoice(narrated());}
   else if(isBad())resumeBadVoice();
   else if(narrated()&&activeVoice?.paused)playVoice();
   if(!audioAllowed())silenceFX();
   if(musicOn()&&!music.getAttribute('src'))music.src='../survival/battle-mix12.mp3';
   musicFlow.sync(muted?'muted':'paused');
 }
 function clearInput(){
   const old=ptr;ptr=null;keys.clear();dtClock=0;
   if(old&&canvas.hasPointerCapture(old.id)){
     try{canvas.releasePointerCapture(old.id);}catch{}
   }
 }
 function restoreControl(){
   if(running()){canvas.focus({preventScroll:true});return;}
   if(view.dataset.phase==='level'){
     const first=$('levels').querySelector('[data-pick]');
     if(first&&!$('levels').contains(document.activeElement))first.focus({preventScroll:true});
   }
 }
 const publishPause=()=>{view.dataset.suspended=held()?'yes':'no';};
 window.addEventListener('message',e=>{
   if(!embedded||e.origin!==origin||e.source!==parent||e.data?.tag!==tag||e.data?.type!=='configure')return;
   const wasHeld=held();
   paused=!!e.data.paused||e.data.hostAway===true;muted=!!e.data.muted;
   if(typeof e.data.stream==='string')$('stream-stats').textContent=e.data.stream.replace(/人(?=登録者)/,'人　');
   if(wasHeld!==held())clearInput();
   publishPause();
   if(wasHeld&&!held())restoreControl();
   syncSound();
   if(e.data.start===true){invited=true;startWhenReady();}
 });
 document.addEventListener('visibilitychange',()=>{
   clearInput();publishPause();if(!held())restoreControl();syncSound();
 });
 const pageAway=()=>{parked=true;clearInput();publishPause();syncSound();};
 const pageBack=()=>{parked=false;clearInput();publishPause();if(!held())restoreControl();syncSound();};
 window.addEventListener('pagehide',pageAway);
 window.addEventListener('pageshow',pageBack);
 document.addEventListener('freeze',pageAway);
 document.addEventListener('resume',pageBack);
 window.addEventListener('blur',clearInput);
 // If autoplay is denied after a foreground transition, one ordinary new
 // gameplay/continuation gesture is enough; no modal or timer penalty.
 const audioGesture=e=>{
   if(!e.isTrusted||!audioAllowed())return;
   if(audioHost&&audioHost.context?.state!=='running')audioHost.prime();
   if(view.dataset.bgm==='retry'||isBad())syncSound();
 };
 for(const key of ['touchend','pointerup','click','keydown'])view.addEventListener(key,audioGesture,{capture:true,passive:true});
 // Observe a late unlock or iOS audio interruption without changing BGM.
 const ctx=audioHost?.context;
 const audioState=()=>{if(ctx?.state==='running'&&audioAllowed()){delete view.dataset.audioError;syncSound();}};
 ctx?.addEventListener('statechange',audioState);
 window.addEventListener('pagehide',()=>ctx?.removeEventListener('statechange',audioState),{once:true});
 
 for(const spec of Object.values(bank))for(const a of spec[4])a.addEventListener('playing',()=>{if(!audioAllowed())a.pause();});
 publishPause();
 const bit=(src)=>{let i=new Image();i.src=src;return i;};
 const art={
  milk:bit('../survival/sprite.webp'),heart:bit('../heart.webp'),pickup:bit('assets/pickup-milk164.webp'),
  anti:bit('assets/anti.webp'),spam:bit('assets/spam.webp'),paid:bit('assets/paid.webp'),boss:bit('assets/boss.webp'),
  marker:bit('assets/enemy-enter.webp'),blade:bit('../survival/heart-blade.webp'),broken:bit('assets/heart-broken.webp'),
  evade:bit('assets/evade-stamp.webp'),block:bit('assets/block.webp'),impact:bit('../survival/impact-burst.webp')
 };
 const eliteArt={rush:'eliteRush',guard:'eliteGuard',echo:'eliteEcho',lock:'eliteLock'};
 const eliteLooks={
  rush:['#71304f','#190f35','#74e6e8','#fff2f9'],
  guard:['#785130','#291529','#ffcf82','#fff1db'],
  echo:['#5c3779','#1f1339','#c6a0ff','#fff4ff'],
  lock:['#215f54','#102b2c','#8bfbc2','#e5fff4']
 };
 const col={anti:'#ea9aff',spam:'#ff527e',paid:'#ffcf65',boss:'#ff4a4f'};
 const storyArt=scenes.map(k=>survivor+k+'.webp');
 const skillArt=skills.map(([k])=>['orbit','twinnova','chain','fever'].includes(k)?'assets/skill-'+k+'153.webp':survivor+'skill-'+k+'.webp');
 const warmArt=new Map(), warmed=new Set();
 function warmImage(src){
   if(!src||warmArt.has(src))return;
   const img=bit(src);warmArt.set(src,img);
   img.decode?.().catch(()=>{warmArt.delete(src);});
 }
 function warmByStage(stage){
   if(warmed.has(stage))return;warmed.add(stage);
   skillArt.slice((stage-1)*2,stage*2).forEach(warmImage);
  for(const name of skillVO.slice((stage-1)*2,stage*2)){const clip=spoken[name];if(clip&&!clip.getAttribute('src')){clip.preload='auto';clip.src=clip.dataset.file;}}
   if(stage<=2){
    for(const [role,asset] of Object.entries(eliteArt))art[asset]??=bit('assets/elite-'+role+(role==='rush'||role==='guard'?'144':'146')+'.webp');
   }
   if(stage<3)storyArt.slice((stage-1)*3,stage*3).forEach(warmImage);
   else {const call=spoken.victory158;if(!call.getAttribute('src')){call.preload='auto';call.src=call.dataset.file;}for(const key of ['bossWarning','bossApproach','bossArrival','bossHit','victoryBreak','victorySeal','victoryAccent'])for(const a of bank[key][4])if(!a.getAttribute('src')){a.preload='auto';a.src=bank[key][0];}art.bossActor??=bit('assets/boss-avatar142.webp');warmImage('assets/boss-name146.webp');warmImage('assets/win.webp');for(const part of ['ribbon','confetti','button'])warmImage('assets/victory-'+part+'152.webp');warmImage('../survival/wave-clear.webp');warmImage('../survival/arena-boss.webp');}
 }
 const defaultArt=campaign?['warning']:['level','win','warning','card-more','card-rate','card-wide','bad-a','bad-b'];
 const critical=[...Object.values(art),...defaultArt.map(k=>bit('assets/'+k+'.webp'))];
 function startWhenReady(){
  if(campaign&&invited&&!held()&&!started&&view.dataset.artState==='ready'){started=true;begin();}
 }
 const decoded=new WeakSet();
 let countWarmed=false;
 function warmCount(){
  if(!campaign||countWarmed)return;countWarmed=true;
  const launch=spoken['stop-the-clip150'];launch.preload='auto';launch.src=launch.dataset.file;
  for(const [cue,asset] of Object.entries(countdownPics)){
   warmImage('../../battle-assets/'+asset);
   const [src,, , , slots]=bank['count-'+cue];const a=slots[0];a.preload='auto';a.src=src; a.load();
  }
 }
 let loadingArt=false;
 async function prepareBattle(retry=false){
   if(loadingArt)return;loadingArt=true;warmCount();
   const start=$('start');start.disabled=true;
   start.textContent='バトル開始';view.dataset.artState='loading';
   try{
     const pending=critical.filter(i=>!decoded.has(i));
     const results=await Promise.allSettled(pending.map(async i=>{
       if(retry){
         const url=new URL(i.src,location.href);url.searchParams.set('retry',''+Math.floor(performance.now()));
         i.src=url.href;
       }
       try{await i.decode();}
       catch{
         // Retry the failed resource, not the entire iframe; Safari can reject
         // decode transiently while the image is still being loaded.
         const url=new URL(i.src,location.href);url.searchParams.set('retry',''+Math.floor(performance.now()+1));
         i.src=url.href;await i.decode();
       }
       decoded.add(i);
     }));
     if(results.some(r=>r.status==='rejected'))throw new Error('Art decode failed');
     view.dataset.artState='ready';start.disabled=false;startWhenReady();
   }catch{
     view.dataset.artState='retry';start.textContent='もう一度読み込む';start.disabled=false;if(campaign)$('intro').hidden=false;
   }finally{loadingArt=false;}
 }
 function graphic(i,x,y,w,h,rot=0,opacity=1){
  if(!i?.naturalWidth)return;
  c.save();c.translate(x,y);c.rotate(rot);c.globalAlpha=Math.max(0,opacity);c.drawImage(i,-w/2,-h/2,w,h);c.restore();
 }
 const enemyPalette={
  anti:['#302044','#100b23','#c194ef','#f2dafc'],
  spam:['#4e183b','#230d29','#ff699a','#fff0f3'],
  paid:['#4b2a27','#261225','#ffc56f','#fff3ce'],
  boss:['#72152e','#220d21','#ff496e','#fff2d4']
 };
 function enemyInk(e,at,w,h,rotation,font,width,badge=true){
   const [hi,lo,edge,paper]=eliteLooks[e.elite]||enemyPalette[e.key],boss=e.key==='boss',paid=e.key==='paid',spam=e.key==='spam';
   const hw=w*.5,hh=h*.5-1,notch=Math.min(11,h*.18),sw=boss?2.1:1.25;
   c.save();c.translate(at.x,at.y);c.rotate(rotation);
   const ink=c.createLinearGradient(-hw,-hh,hw,hh);ink.addColorStop(0,hi);ink.addColorStop(1,lo);
   c.beginPath();c.moveTo(-hw+notch,-hh);c.lineTo(hw-2,-hh);
   c.lineTo(hw-2,hh-notch-4);c.lineTo(hw-notch,hh-3);
   c.lineTo(-hw*.28,hh-3);c.lineTo(-hw*.44,hh+1);
   c.lineTo(-hw*.49,hh-3);c.lineTo(-hw+2,hh-3);c.lineTo(-hw+2,-hh+notch);c.closePath();
   c.fillStyle=ink;c.fill();c.lineWidth=sw;c.strokeStyle=e.hit>0?paper:edge;c.stroke();
   c.save();c.clip();graphic(art[e.key],0,0,w,h,0,boss?.34:.17);c.restore();
   c.strokeStyle=edge;c.globalAlpha=.62;c.lineWidth=1;
   c.beginPath();c.moveTo(-hw+notch+3,-hh+4);c.lineTo(hw*(paid?.30:.47),-hh+4);c.stroke();
   if(!at.compact){
     c.fillStyle=edge;c.globalAlpha=.55;
     for(let q=0;q<(spam?3:2);q++){c.save();c.translate(hw-9-q*4,hh-7);c.rotate(-.65);c.fillRect(-1,-3,2,6);c.restore();}
   }
   c.globalAlpha=1;
   const elite=e.elite&&art[eliteArt[e.elite]],hasBadge=badge&&elite?.naturalWidth&&w>54;
   if(hasBadge){
    const badgeW=Math.min(e.elite==='guard'?42:32,w*.31),badgeH=Math.min(h-4,badgeW*elite.naturalHeight/elite.naturalWidth);
    graphic(elite,-hw+badgeW*.61,0,badgeW,badgeH,0,e.hit>0?.84:1);
    if(e.elite==='guard'&&e.hp>0){c.fillStyle='#160b18';c.fillRect(-hw+4,hh-8,badgeW*.81,3);c.fillStyle=e.hp>2?edge:'#f66c92';c.fillRect(-hw+4,hh-8,badgeW*.81*e.hp/e.max,3);}
   }
   const wear=e.max>1&&e.hp>0?e.max-e.hp:0;
   if(wear){
    c.lineWidth=Math.min(2.2,1.05+wear*.26);c.lineJoin='round';c.globalAlpha=Math.min(.85,.35+wear*.14);
    c.strokeStyle=e.hit>0?'#fff2b6':edge;
    for(const side of [-1,1]){
     if(side===1&&wear<2)continue;
     c.beginPath();c.moveTo(side*(hw-3),-hh*.75);c.lineTo(side*hw*.70,-hh*.20);
     c.lineTo(side*hw*.83,hh*.21);c.lineTo(side*hw*.55,hh*.52);c.stroke();
    }
    c.globalAlpha=1;
   }
   c.font='700 '+font+'px '+battleFont+', "Yu Gothic", sans-serif';
   c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
   c.fillStyle=e.hit>0?'#fff2b9':paper;c.strokeStyle='#100919';c.lineWidth=boss?3.2:2.5;
   // The fourth parameter constrains any unusual glyph width; the woff2
   // includes every label, so no glyph is rendered in another typeface.
   const inkX=hasBadge?w*.145:0,inkW=hasBadge?Math.min(width,w*.64-4):width;
   c.strokeText(e.txt,inkX,-1,inkW);c.fillText(e.txt,inkX,-1,inkW);
   c.restore();
 }
 const shardPolys=[
  [[-.53,-.52],[-.03,-.52],[-.17,-.02],[-.53,.19]],
  [[-.02,-.52],[.54,-.52],[.54,-.08],[.16,.02],[-.17,-.02]],
  [[-.53,.19],[-.17,-.02],[.02,.19],[-.10,.55],[-.53,.55]],
  [[.16,.02],[.54,-.08],[.54,.55],[-.10,.55],[.02,.19]]
 ];
 function launchMobShards(e){
  const slot=positions.get(e.id);
  const x=slot?.x??e.x,y=slot?.y??e.y, [tw,th]=g.layout.tiles[e.kind];
  const w=slot?Math.min(slot.w-3,tw*slot.scale):tw,h=slot?.compact?slot.h-4:Math.min(slot?.h??th,th);
  const tint=eliteLooks[e.elite]||enemyPalette[e.kind];
  const item={mobShards:true,x,y,w,h,tint,txt:e.txt,font:Math.max(12,Math.min(18,slot?.fontPx??fontFor(e.kind))),kind:e.kind,elite:e.elite,t:.46,life:.46};
  const prior=fx.filter(it=>it.mobShards);
  if(prior.length>=10)prior[0].t=0;
  fx.push(item);
  view.dataset.mobBreaks=String(1+Number(view.dataset.mobBreaks||0));
 }
 function paintMobShards(f,a){
  const age=1-a;
  if(age<.43)graphic(art.impact,f.x,f.y,f.w*(.68+age),f.h*(1.4+age),0,(.42-age)*1.38);
  if(reduce)return;
  const vectors=[[-34,-25,-.28],[39,-27,.24],[-33,25,-.35],[41,23,.42]];
  const [hi,lo,edge,paper]=f.tint;
  for(let i=0;i<shardPolys.length;i++){
   const [dx,dy,wobble]=vectors[i],pts=shardPolys[i];
   c.save();c.translate(f.x+dx*age,f.y+dy*age+age*age*25);c.rotate(wobble*age);
   c.globalAlpha=Math.min(1,a*1.62);c.beginPath();
   pts.forEach(([x,y],n)=>n?c.lineTo(x*f.w,y*f.h):c.moveTo(x*f.w,y*f.h));c.closePath();c.clip();
   const grad=c.createLinearGradient(-f.w/2,-f.h/2,f.w/2,f.h/2);grad.addColorStop(0,hi);grad.addColorStop(1,lo);
   c.fillStyle=grad;c.fillRect(-f.w*.56,-f.h*.56,f.w*1.12,f.h*1.12);
   c.strokeStyle=edge;c.lineWidth=3.1;c.stroke();
   c.font='700 '+f.font+'px '+battleFont+', sans-serif';c.textAlign='center';c.textBaseline='middle';
   c.fillStyle=paper;c.strokeStyle='#16091d';c.lineWidth=2.5;
   c.strokeText(f.txt||'',0,0,f.w*.80);c.fillText(f.txt||'',0,0,f.w*.80);c.restore();
  }
 }
 const paintLevels={
  pink:{bright:'#fff0e0',mid:'#ff85cc',shade:'#cf297d'},
  purple:{bright:'#fff1ff',mid:'#d89aff',shade:'#8b5df7'},
  gold:{bright:'#fff5cc',mid:'#ffd378',shade:'#f75194'}
 };
 const palette=n=>n>=6?paintLevels.gold:n>=3?paintLevels.purple:paintLevels.pink;
 function orbitFX(s){
   const {p,orbit,skill}=s,k=palette(skill),enhanced=skill>=4,fever=skill>=6;
   const rx=fever?74:61,ry=fever?55:46;
   c.save();c.translate(p.x,p.y);c.scale(1,ry/rx);
   c.strokeStyle=k.mid;c.lineWidth=1.2;c.globalAlpha=enhanced?.42:.27;
   c.beginPath();c.arc(0,0,rx,0,Math.PI*2);c.stroke();
   for(const o of orbit){
    const a=o.a,len=reduce?.19:fever?1.14:enhanced?.85:.49;
    if(enhanced&&!reduce){
     c.strokeStyle=k.shade;c.lineWidth=fever?11:7;c.globalAlpha=.31;
     c.beginPath();c.arc(0,0,rx,a-len,a);c.stroke();
    }
    c.strokeStyle=k.mid;c.lineWidth=fever?5.8:enhanced?4.4:2.5;c.globalAlpha=.79;
    c.beginPath();c.arc(0,0,rx,a-len*.73,a);c.stroke();
    c.strokeStyle=k.bright;c.lineWidth=fever?2.6:1.6;c.globalAlpha=.95;
    c.beginPath();c.arc(0,0,rx,a-len*.42,a);c.stroke();
   }
   if(fever&&!reduce){
    c.setLineDash([2,11]);c.lineWidth=1.2;c.strokeStyle=k.bright;c.globalAlpha=.65;
    c.beginPath();c.arc(0,0,rx+13,clock*.55,clock*.55+2*Math.PI);c.stroke();
   }
   c.restore();
   for(const o of orbit){
    const w=fever?30:enhanced?27:23;
    if(enhanced)graphic(art.blade,o.x,o.y,w*1.62,w*1.5,o.a+1.12,.92);
    graphic(art.heart,o.x,o.y,w,w,o.a+Math.PI/2,.97);
   }
 }
 function bulletFX(b,power){
   const k=palette(power),large=power>=4,len=power>=6?.093:large?.071:.037;
   c.save();
   c.lineCap='round';c.lineWidth=b.r*(large?1.03:.56);
   const fade=c.createLinearGradient(b.x-b.vx*len,b.y-b.vy*len,b.x,b.y);
   fade.addColorStop(0,'transparent');fade.addColorStop(.76,k.shade);fade.addColorStop(1,k.mid);
   c.strokeStyle=fade;c.globalAlpha=large?.70:.55;c.beginPath();c.moveTo(b.x,b.y);c.lineTo(b.x-b.vx*len,b.y-b.vy*len);c.stroke();
   if(large){
    c.strokeStyle=k.bright;c.lineWidth=power>=6?3:1.8;c.globalAlpha=.85;
    c.beginPath();c.moveTo(b.x,b.y);c.lineTo(b.x-b.vx*len*.56,b.y-b.vy*len*.56);c.stroke();
   }
   c.restore();
   const d=b.r*(power>=6?2.68:2.35);graphic(art.heart,b.x,b.y,d,d,b.a-1.57);
 }
 function burstFX(f,q){
   const hostile=f.k==='bomb',relayed=f.k==='relay',epic=f.k==='nova'||f.k==='awakening',fever=f.power>=6;
   const k=hostile?{bright:'#ffe299',mid:'#ff4d77',shade:'#ce1658'}:palette(f.power),
    age=1-q,r=f.r*(f.k==='charge'?(.46+q*.7):(.36+age*.78)),power=fever?1.25:1;
   c.save();
   if(relayed&&f.fromX!==undefined){
    const dx=f.x-f.fromX,dy=f.y-f.fromY,len=Math.hypot(dx,dy)||1;
    c.beginPath();c.moveTo(f.fromX,f.fromY);
    for(let j=1;j<=4;j++){const k=(j%2?1:-1)*(j===4?0:7);c.lineTo(f.fromX+dx*j/4-dy*k/len,f.fromY+dy*j/4+dx*k/len);}
    c.lineCap='round';c.lineJoin='round';c.strokeStyle=palette(f.power).mid;c.lineWidth=7;c.globalAlpha=q*.37;c.stroke();
    c.strokeStyle='#fff0db';c.lineWidth=2.2;c.globalAlpha=q*.87;c.stroke();
   }
   const ring=(radius,color,width,alpha)=>{c.beginPath();c.arc(f.x,f.y,radius,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=width;c.globalAlpha=alpha;c.stroke()};
   ring(r,k.shade,epic?10*power:5,q*.3);
   ring(r,k.mid,epic?4.6*power:2.5,q*.88);
   if(epic||hostile)ring(r*.79,k.bright,1.8*power,q*.77);
   if(epic&&!reduce)ring(r*1.1,k.bright,1.1,q*.54);
   if(epic&&!reduce){
    const n=fever?14:9;
    c.globalAlpha=q*.88;
    for(let j=0;j<n;j++){
     const a=j/n*Math.PI*2+f.y*.05,rr=r*(.72+(j%4)*.08),x=f.x+Math.cos(a)*rr,y=f.y+Math.sin(a)*rr,d=(fever?10:7)*(.6+q*.4);
     c.save();c.translate(x,y);c.rotate(a);c.fillStyle=j%3?k.mid:k.bright;
     c.beginPath();c.moveTo(d,0);c.lineTo(0,d*.22);c.lineTo(-d,0);c.lineTo(0,-d*.22);c.closePath();c.fill();c.restore();
    }
   }
   c.restore();
   if(epic&&q>.36){
    const a=Math.min(.78,(q-.36)*1.27);
    graphic(art.impact,f.x,f.y,r*1.62,r*1.62,age*1.4,a);
    if(fever&&!reduce)graphic(art.impact,f.x,f.y,r*1.29,r*1.29,-age*1.2,a*.61);
   } else if(!epic)graphic(art.impact,f.x,f.y,r*1.5,r*1.5,age*.68,q*.53);
 }
 const groundRing=(x,y,r,dash=false)=>{
   c.beginPath();c.setLineDash(dash?[4,5]:[]);c.arc(x,y,r,0,Math.PI*2);
 };
 function paintHazards(s){
   for(const z of s.flames){
    const age=Math.max(0,1-(z.end-s.t)/z.life),fade=Math.min(1,(1-age)*4),r=z.r;
    c.save();c.globalAlpha=fade;
    const smolder=c.createRadialGradient(z.x,z.y,3,z.x,z.y,r);
    smolder.addColorStop(0,'#fa4a7ab0');smolder.addColorStop(.73,'#bd163da8');smolder.addColorStop(1,'#3b101e15');
    c.fillStyle=smolder;c.strokeStyle='#ff7e73';c.lineWidth=2.2;groundRing(z.x,z.y,r);c.fill();c.stroke();
    for(let q=0;q<(reduce?4:7);q++){
     const a=q/7*Math.PI*2+z.id*2.2,rx=r*(.22+.11*(q%4)),xx=z.x+Math.cos(a)*rx,yy=z.y+Math.sin(a)*rx;
     const k=(1+Math.sin(s.t*17+q))*.5,hi=(10+(q*3)%13)*(reduce?1:.82+.34*k);
     c.beginPath();c.moveTo(xx-6,yy);c.bezierCurveTo(xx-8,yy-hi*.32,xx+3,yy-hi*.54,xx+2,yy-hi);
     c.bezierCurveTo(xx+11,yy-hi*.51,xx+9,yy-hi*.15,xx+6,yy);c.closePath();
     c.fillStyle=q%3?'#ff5973':'#ffcc79';c.fill();
     c.beginPath();c.moveTo(xx-2,yy);c.quadraticCurveTo(xx-1,yy-hi*.33,xx+3,yy-hi*.49);c.quadraticCurveTo(xx+6,yy-hi*.13,xx+3,yy);c.fillStyle='#ffe09c';c.fill();
    }
    c.restore();
   }
   for(const z of s.bombs){
    const q=Math.max(0,Math.min(1,1-(z.at-s.t)/z.tell)),f=Math.max(0,Math.min(1,(s.t-z.fall)/(z.at-z.fall)));
    c.save();
    c.fillStyle='rgba(219,29,73,'+(.10+q*.17)+')';c.lineWidth=2.7;c.strokeStyle='#ff738e';
    groundRing(z.x,z.y,z.r);c.fill();c.stroke();
    c.strokeStyle='#fff0a8';c.lineWidth=3.8;c.beginPath();c.arc(z.x,z.y,z.r-4,-Math.PI/2,-Math.PI/2+q*Math.PI*2);c.stroke();
    c.globalAlpha=.52;c.strokeStyle='#ffd8ae';c.lineWidth=1;groundRing(z.x,z.y,z.r*.61,true);c.stroke();c.setLineDash([]);c.globalAlpha=1;
    if(f>0){
      const height=(1-f*f)*Math.min(190,z.y-204), yy=z.y-height;
      const beam=c.createLinearGradient(z.x,Math.max(205,yy-82),z.x,yy);beam.addColorStop(0,'transparent');beam.addColorStop(1,'#ff597f');
      c.fillStyle=beam;c.globalAlpha=.74;c.beginPath();c.moveTo(z.x-11,yy+2);c.lineTo(z.x-6,yy-79);c.lineTo(z.x+9,yy-71);c.lineTo(z.x+15,yy+2);c.closePath();c.fill();
      c.globalAlpha=1;
      const body=c.createRadialGradient(z.x-5,yy-5,1,z.x,yy,17);
      body.addColorStop(0,'#fff9ca');body.addColorStop(.47,'#ffc146');body.addColorStop(1,'#e8385a');
      c.fillStyle=body;c.beginPath();c.arc(z.x,yy,14+f*5,0,Math.PI*2);c.fill();
      c.strokeStyle='#fff3b8';c.lineWidth=2.2;c.stroke();
    }else{
      c.strokeStyle='#ffd8a0';c.lineWidth=1.7;c.beginPath();c.moveTo(z.x-6,z.y);c.lineTo(z.x+6,z.y);c.moveTo(z.x,z.y-6);c.lineTo(z.x,z.y+6);c.stroke();
    }
    c.restore();
   }
 }
 function paintBoss(e,s){
   const pulse=reduce?.4:.5+.5*Math.sin(clock*(s.rage?8.7:5)), emergence=e.entrance>0?Math.max(.18,1-e.entrance/e.tell):1;
   const hit=Math.max(0,1-(clock-bossHitAt)/.18);
   const kick=reduce?0:hit*Math.sin((clock-bossHitAt)*105)*4.2;
   const x=e.x+kick,y=Math.max(285,e.y+5)-hit*4,w=(s.rage?165:153)*(1+hit*.10)*(.82+.18*emergence);
   c.save();
   const glow=c.createRadialGradient(x,y,12,x,y,92);
   glow.addColorStop(0,s.rage?'#ffd35db5':'#ff834484');glow.addColorStop(.55,'#fc4b254d');glow.addColorStop(1,'#a5103100');
   c.globalAlpha=(.56+pulse*.37)*emergence;c.fillStyle=glow;c.fillRect(x-99,y-89,198,178);c.restore();
   if(art.bossActor?.naturalWidth){
    const height=w*art.bossActor.naturalHeight/art.bossActor.naturalWidth;
    if(hit>.11){c.save();c.filter='brightness('+String(1+hit*.81)+') saturate(.86)';graphic(art.bossActor,x,y,w,height,reduce?0:Math.sin(clock*3.1)*.035,emergence);c.restore();}
    else graphic(art.bossActor,x,y,w,height,reduce?0:Math.sin(clock*3.1)*.035,emergence);
   }
   if(!reduce){
    c.save();c.fillStyle='#ffd38e';
    for(let i=0;i<(s.rage?10:5);i++){const a=i*2.423+clock*.45,k=(clock*1.5+i*.23)%1;c.globalAlpha=(1-k)*.68;c.fillRect(x+Math.cos(a)*(62+12*k),y+Math.sin(a)*49-k*37,2+k*2,3+k*2);}
    c.restore();
   }
 }
 function size(){
   const b=canvas.getBoundingClientRect();if(!b.width||!b.height)return;
   if(!g){playW=390;playH=Math.max(540,Math.min(965,Math.round(b.height/b.width*390)));}
   const ratio=Math.min(2,devicePixelRatio||1);
   scale=Math.min(b.width/playW,b.height/playH);pad=(b.width-playW*scale)/2;
   const top=(b.height-playH*scale)/2;
   const chatTop=Math.max(121,top+121*scale),rowHeight=Math.max(20,24*scale),gap=3*scale;
   chatRows=Math.max(0,Math.min(3,Math.floor((top+201*scale-chatTop+gap)/(rowHeight+gap))));
   const chat=$('chat');chat.hidden=chatRows===0;
   while(chat.children.length>chatRows)chat.lastChild.remove();
   view.style.setProperty('--field-scale',scale);
   view.style.setProperty('--chat-top',chatTop+'px');
   view.style.setProperty('--chat-row',rowHeight+'px');
   canvas.width=Math.round(b.width*ratio);canvas.height=Math.round(b.height*ratio);
   c.setTransform(ratio*scale,0,0,ratio*scale,pad*ratio,top*ratio);
 }
 new ResizeObserver(size).observe(view);
 const running=()=>!held()&&g?.st.phase==='run'&&view.dataset.phase==='run';
 function normKey(s){return s.length===1?s.toLowerCase():s;}
 const validKeys=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d'];
 window.addEventListener('keydown',e=>{const k=normKey(e.key);if(running()&&validKeys.includes(k)){if(!e.repeat&&view.dataset.bgm==='retry')syncSound();keys.add(k);e.preventDefault();}});
 window.addEventListener('keyup',e=>keys.delete(normKey(e.key)));
 canvas.addEventListener('pointerdown',e=>{
  if(!running()||e.button>0||ptr)return;
  e.preventDefault();ptr={id:e.pointerId,ax:e.clientX,ay:e.clientY,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);syncSound();
 });
 canvas.addEventListener('pointermove',e=>{
  if(!ptr||e.pointerId!==ptr.id)return;
  const x=e.clientX,y=e.clientY,dx=x-ptr.ax,dy=y-ptr.ay,d=Math.hypot(dx,dy);
  if(d>30){ptr.ax=x-dx/d*30;ptr.ay=y-dy/d*30;}
  ptr.x=x;ptr.y=y;
 });
 for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>{if(ptr?.id===e.pointerId)ptr=null;});
 // Stop native selection without intercepting taps on the result/settings UI.
 for(const type of ['selectstart','contextmenu','dragstart']){
  view.addEventListener(type,e=>e.preventDefault(),{capture:true});
 }
 document.addEventListener('selectionchange',()=>{
  const selection=window.getSelection?.();
  if(!selection||selection.isCollapsed)return;
  for(let i=0;i<selection.rangeCount;i++){
   if(selection.getRangeAt(i).intersectsNode(view)){selection.removeAllRanges();break;}
  }
 });
 canvas.addEventListener('touchmove',e=>{
  if(running()&&e.touches.length===1&&e.cancelable)e.preventDefault();
 },{passive:false});

 function line(post){
  if(!post||!chatRows)return;
  const {name,message,avatar,hot}=post;
  const item=document.createElement('li'),badge=document.createElement('span'),
    copy=document.createElement('span'),author=document.createElement('b'),words=document.createElement('span');
  badge.className='chat-avatar';badge.dataset.icon=avatar;badge.setAttribute('aria-hidden','true');
  copy.className='chat-copy';author.className='chat-name';words.className='chat-message';
  author.textContent=name;words.textContent=message;copy.append(author,words);
  item.title=name+'：'+message;item.setAttribute('aria-label',item.title);item.append(badge,copy);
  if(hot)item.className='hot';
  const rail=$('chat');rail.prepend(item);while(rail.children.length>chatRows)rail.lastChild.remove();
 }
 function bounce(el,cl){el.classList.remove(cl);void el.offsetWidth;el.classList.add(cl);}
 for(let i=0;i<3;i++){const el=document.createElement('img');el.alt='';el.src='../heart.webp';$('hp').append(el);}
 function status(){
  if(!g)return;const s=g.st,t=Math.max(0,Math.ceil((campaign?s.stageTime:30)-s.t-1e-6));
  $('time').textContent=t;$('time').classList.toggle('low',t<=10);
  $('act').hidden=!campaign;
  $('act').textContent='STAGE '+s.stage;
  $('power-count').hidden=!campaign;
  $('power-count').textContent='SKILL '+s.skill+' / 6';
  $('boss-life').hidden=!(campaign&&s.stage===3&&s.boss);
  $('boss-life').dataset.rage=s.rage===2?'full':s.rage?'yes':'no';view.dataset.bossPhase=s.stage===3?String((s.rage||0)+1):'0';
  view.dataset.bombs=s.bombs.length;view.dataset.flames=s.flames.length;
  const boss=s.enemies.find(x=>x.key==='boss');
  if(boss)$('boss-life').querySelector('i').style.transform='scaleX('+Math.max(0,boss.hp/boss.max)+')';
  $('boss-life').dataset.impact=clock-bossHitAt<.18?'yes':'no';
  $('boss-life').dataset.arrival=clock-bossArriveAt<.74?'yes':'no';
  view.dataset.stage=s.stage;view.dataset.power=s.skill;
  $('score').textContent=s.count+' BLOCK';$('hp').setAttribute('aria-label','残りハート '+s.hp);
  [...$('hp').children].forEach((h,i)=>{
   const lost=i>=s.hp?'yes':'no';
   if(h.dataset.lost!==lost){h.dataset.lost=lost;h.src=lost==='yes'?'assets/heart-broken.webp':'../heart.webp';}
  });
  const stock=$('evade-stock');stock.hidden=s.up.rate===0;
  stock.querySelector('b').textContent='×'+s.evades;stock.setAttribute('aria-label','残り回避 '+s.evades+'回');
  view.dataset.x=s.p.x.toFixed(1);view.dataset.y=s.p.y.toFixed(1);view.dataset.remaining=t;
  view.dataset.level=s.lvl;view.dataset.bossPresent=s.boss?'yes':'no';view.dataset.evades=s.evades;view.dataset.count=s.count;view.dataset.hp=s.hp;view.dataset.musicTime=music.currentTime.toFixed(2);
 }
 function resultScore(id){
   const {count,hp}=g.st,box=$(id),num=document.createElement('strong'),hearts=document.createElement('span');
   num.textContent=count+' BLOCK';hearts.className='result-hearts';
   hearts.setAttribute('aria-label','残りハート '+hp+'つ');hearts.setAttribute('role','img');
   for(let i=0;i<3;i++){
     const icon=document.createElement('img');icon.alt='';
     icon.src=i<hp?'../heart.webp':'assets/heart-broken.webp';
     icon.classList.toggle('spent',i>=hp);hearts.append(icon);
   }
   const left=document.createElement('b');left.textContent=hp;left.setAttribute('aria-hidden','true');
   hearts.append(left);box.replaceChildren(num,hearts);
 }
 function showCount(cue){
  const el=$('count-in'),img=$('count-art'),copy=$('count-copy');
  el.hidden=!cue;view.dataset.countIn=cue;
  if(!cue){delete el.dataset.cue;return;}
  const label=cue==='ready'?'READY':cue==='go'?'GO！':cue;
  const url='../../battle-assets/'+countdownPics[cue];
  el.dataset.cue=cue;copy.textContent=label;
  el.dataset.fallback=warmArt.get(url)?.naturalWidth?'no':'yes';
  img.onload=()=>{if(el.dataset.cue===cue)el.dataset.fallback='no';};
  img.onerror=()=>{if(el.dataset.cue===cue)el.dataset.fallback='yes';};
  img.src=url;img.style.animationName='none';void img.offsetWidth;img.style.animationName='';
  se('count-'+cue);
  // The original GO clip is 1.49 s and has its own vocal. Don't stack
  // the stage-one line over it, or stretch the gameplay countdown.
  if(cue==='go'&&g?.st.stage===1)launchVoiceAt=clock+1.52;
 }
 function stageStart(){
  clearInput();view.dataset.phase='run';
  status();restoreControl();syncSound();
  $('chat').replaceChildren();line(audience.reset(g.st.stage,clock));lastBombCheer=-10;
 }
 function readyStage(){
  if(!campaign){stageStart();return;}
  clearInput();view.dataset.phase='count-in';
  status();
  startCount??=window.makeMusouCountIn144({show:showCount,done:stageStart});
  startCount.start(g.st.stage);syncSound();
 }
 function begin(){
  if(held())return;
  stopVoice();launchVoiceAt=-1;lastExclaim=-100;badSpoken=-1;g=null;size();g=createMusou({height:playH,campaign});ptr=null;keys.clear();fx=[];positions.clear();dodge=null;compactMode=false;renderedFrames=peakCards=peakOverlap=lateFrames=lateTotal=latePeak=0;view.dataset.evadesUsed='0';view.dataset.maxCardOverlap='0';view.dataset.maxVisibleCards='0';view.dataset.checkedFrames='0';delete view.dataset.cardsOnResult;delete view.dataset.dodgeActive;delete $('evade-stock').dataset.dodgeActive;clock=0;dtClock=0;hurt=0;victoryAt=-1;victoryAccent=false;victorySpoken=false;defeat=null;$('finish-wave').hidden=true;bossHitAt=bossArriveAt=hitFxAt=-10;resetApproach();uiTick=0;
  $('intro').hidden=$('win').hidden=$('levels').hidden=$('bad').hidden=$('interlude').hidden=$('skill-cutin').hidden=true;panel=null;skillAt=0;$('hud').hidden=false;$('warning').hidden=true;delete view.dataset.warnAt;delete view.dataset.spawnAt;
  $('chat').replaceChildren();
  if(!embedded)music.currentTime=0;readyStage();
 }
 $('start').addEventListener('click',()=>view.dataset.artState==='ready'?begin():prepareBattle(true));
 for(const button of document.querySelectorAll('[data-pick]'))button.addEventListener('click',()=>{
  if(held()||!g?.upgrade(button.dataset.pick))return;
  $('levels').hidden=true;view.dataset.phase='run';canvas.focus({preventScroll:true});status();ptr=null;keys.clear();dtClock=0;syncSound();
 });
 $('continue').addEventListener('click',()=>embedded?report('continue'):begin());
 function splinter(x,y,k,n){
  const shade=col[k]||col.anti;
  for(let i=0;i<n;i++){
   const a=Math.random()*Math.PI*2,v=90+Math.random()*228, life=.2+Math.random()*.36;
   fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,turn:Math.random()*15,ang:a,size:3+Math.random()*13,t:life,life,shade});
  }
 }
 const badScripts=[
  ['bad-a','うわああ……追いつかない！　消しても消しても、同じコメントが増えてく。',3600],
  ['bad-a','違うって言うたび、また誰かがそこだけ切り抜いていく。……いったん、切るね。',3800],
  ['bad-b','もう配信は止めたのに、向こうではまだ私の配信が続いてるみたい。……今日は、戻れない。',4300]
 ];
 function showBad(n){
  publishCardChecks();view.dataset.cardsOnResult='0';
  badNo=n;badStart=clock;badSpoken=-1;stopVoice();resumeBadVoice();const [pic,txt]=badScripts[n],box=$('bad-comments');
  $('bad-art').src='assets/'+pic+'.webp';$('bad-line').textContent=txt;
  $('bad-next').disabled=true;$('bad-next').textContent=n===2?'バトルをやり直す':'次へ';
  box.replaceChildren();
  if(n===0){['なに今の','切り抜いた','待って説明して','本人きた？','消すのは草','嘘でしょ','拡散中','見にきた','牛舎どうした','まだ音した？','あっ止まった','消えた？','アーカイブは？','これは燃える'].forEach((txt,i)=>{
   const e=document.createElement('span');e.textContent=txt;e.style.top=(5+i*5.7)+'%';
   e.style.setProperty('--x',((i*23)%54)+'vw');e.style.animationDelay=i*52+'ms';box.append(e);
  });}
 }
 $('bad-next').addEventListener('click',()=>{if(held()||$('bad-next').disabled)return;if(badNo<2)showBad(badNo+1);else begin();});
 const subtitles=()=>window.STORY_VOICE||[];
 function showStory(act,index=0){
  const cutCount=act===1?3:scenes.length-3;
  if(index>=cutCount){
   stopVoice();panel=null;$('interlude').hidden=true;$('hud').hidden=false;$('warning').hidden=true;
   fx.length=0;positions.clear();compactMode=false;
   g.nextAct();readyStage();
   $('chat').replaceChildren();
   return;
  }
  const indexAll=(act-1)*3+index, data=subtitles()[indexAll];
  if(!data){showStory(act,cutCount);return;}
  panel={act,index,data};panelAt=clock;
  if(act===2&&index===1)updateViews(0);else $('interlude-views').hidden=true;
  $('interlude').dataset.cut=String(index+1);
  $('interlude-shot').src=storyArt[indexAll];
  const breaks=[['はいっ、荒らしはブロック！','これでやっと、','いつもの配信に……'],['保存って……さっきの声、','消したからセーフじゃ','なかったの！？'],['うそ、もう切り抜きから来てる！','こっちまで飛んでくるの早すぎ！'],['切り抜きから人が来てる……。','牛舎のみんな、絶対','見に行かなくていいからね！'],['なんで今ので','切り抜きの再生数が伸びるの！？','見に行くなって言ったじゃん！']];
  $('interlude-line').textContent=breaks[indexAll].join('\n');
  $('interlude').hidden=false;
  voice(data.file);
 }
 function updateViews(seconds){
  const node=$('interlude-views'),num=node.querySelector('strong');
  const p=Math.max(0,Math.min(1,seconds/2.7));
  const count=Math.floor(38+p*p*12450),value=count.toLocaleString('ja-JP');
  if(num.textContent!==value)num.textContent=value;
  const milestone=count>=10000?'viral':count>=1000?'rising':'start';
  if(node.dataset.milestone!==milestone)node.dataset.milestone=milestone;
  node.hidden=false;
 }
 function showSkill(n){
  const [key,title,desc,cue]=skills[n-1];const node=$('skill-cutin');skillAt=clock+(n>=5?2.23:1.77);
  node.hidden=true;void node.offsetWidth;node.dataset.skill=key;node.dataset.replay=String(n);node.hidden=false;
  $('skill-shot').src=skillArt[n-1];$('skill-title').textContent=title;$('skill-desc').textContent=desc;
  se('level');if(cue)voice(cue);
  const p=g.st.p;fx.push({k:'awakening',x:p.x,y:p.y,power:n,burst:true,r:52+n*16,t:.66,life:.66});
  line(audience.loud('skill'+n,clock));status();
 }
 const clampBossFx=x=>Math.min(346,Math.max(44,x));
 function resetApproach(){
  const el=$('warning');approach=null;delete el.dataset.approach;delete el.dataset.beat;
  el.style.removeProperty('--warning-progress');
 }
 function updateApproach(){
  if(!approach)return;
  const t=Math.max(0,Math.min(1,(g.st.t-approach.start)/approach.span));
  $('warning').style.setProperty('--warning-progress',t.toFixed(3));
 }
 function handle(e){
  if(e.k==='fire'){se('fire');return;}
  if(e.k==='skill'){showSkill(e.skill);return;}
  if(e.k==='interlude'){
   view.dataset.phase='interlude';$('hud').hidden=true;$('warning').hidden=true;$('skill-cutin').hidden=true;
   warmByStage(e.stage+1);clearInput();syncSound();showStory(e.stage);return;
  }
  if(e.k==='bomb-drop'){se('drop');return;}
  if(e.k==='heal'){se('level');bounce($('hp'),'bump');line(audience.loud('heal',clock));status();return;}
  if(e.k==='rage'){const b=g.st.enemies.find(v=>v.key==='boss');if(b)fx.push({k:'awakening',x:b.x,y:b.y,burst:true,power:6,r:103,t:.84,life:.84});se('boss');line(audience.loud('rage',clock));status();return;}
  if(e.k==='boss-arrive'){
   bossArriveAt=clock;se('bossArrival');
   view.dataset.bossArrivalSound='queued';
   fx.push({k:'awakening',x:e.x,y:Math.max(292,e.y+7),burst:true,power:5,r:99,t:.72,life:.72});
   status();return;
  }
  if(e.k==='boss-hit'){
   bossHitAt=clock;se('bossHit');
   view.dataset.bossHits=String(Number(view.dataset.bossHits||0)+1);
   const previous=fx.find(f=>f.bossDamage&&f.t>0);
   if(previous&&clock-hitFxAt<.15){
    previous.amount+=e.damage;previous.t=Math.min(previous.life,previous.t+.035);
   }else {
    hitFxAt=clock;
    const vx=clampBossFx(e.x+(e.x<195?62:-62));
    const vy=Math.max(233,e.y+10);
    fx.push({bossDamage:true,amount:e.damage,x:vx,y:vy,t:.42,life:.42});
    fx.push({bossImpact:true,x:e.x,y:Math.max(283,e.y+4),t:.24,life:.24});
    splinter(e.x,Math.max(280,e.y),'boss',6);
   }
   return;
  }
  if(e.k==='mob-impact'){
   se('mobImpact');const slot=positions.get(e.id),x=slot?.x??e.x,y=slot?.y??e.y;
   if(fx.filter(v=>v.mobHitFX&&v.t>0).length<8)fx.push({mobHitFX:true,x,y,t:.26,life:.26});
   view.dataset.mobImpacts=String(1+Number(view.dataset.mobImpacts||0));return;
  }
  if(e.k==='orbit-hit'){fx.push({...e,burst:true,r:27,t:.26,life:.26});return;}
  if(e.k==='nova'||e.k==='relay'||e.k==='bomb'||e.k==='charge'){
   const life=e.k==='charge'?.34:e.k==='relay'?.48:e.k==='nova'&&g.st.skill>=6?.85:.63;
   fx.push({...e,power:g.st.skill,burst:true,r:e.r||38,t:life,life});if(e.k!=='charge'&&e.k!=='relay')se(e.k==='nova'?'glass':'blast');return;
  }
  if(e.k==='block'){
   if(e.kind==='boss'&&campaign){
    defeat={x:e.x,y:Math.max(284,e.y+4),at:clock,burst:false};
    return;
   }
   if(e.kind!=='boss')launchMobShards(e);
   se('glass');splinter(e.x,e.y,e.kind,e.kind==='boss'?56:e.elite?17:10);
   fx.push({x:e.x,y:e.y,stamp:true,kind:e.kind,t:.46,life:.46});
   if(e.count%10===0&&clock-lastExclaim>1.4&&(!campaign||clock>skillAt+3)&&!activeVoice&&voice('block'))lastExclaim=clock;
   if(e.count%10===0||e.chain>=5&&e.chain%5===0){
     const banner=fx.find(z=>z.combo);
     if(banner){banner.word=e.count+' BLOCK!';banner.t=banner.life;}
     else fx.push({x:195,y:235,word:e.count+' BLOCK!',t:.64,life:.64,combo:true});
   }
   if(e.kind==='paid')fx.push({x:195,y:playH*.72,word:'スパチャ圧をブロック！',t:.68,life:.68,small:true});
   if(e.kind!=='boss'){
    const streak=e.chain>=4&&e.chain%4===0,category=streak?'combo':e.kind==='paid'?'paid':'block';
    line(audience.read(category,clock,streak));
   }
   bounce($('score'),'bump');status();
  }else if(e.k==='hit'){
   se('hit');hurt=.32;if(clock-lastExclaim>.65&&!activeVoice&&voice('hit'))lastExclaim=clock;splinter(g.st.p.x,g.st.p.y,'spam',15);
   const h=$('hp').children[e.hp];if(h)bounce(h,'break');
   if(e.hp>0)line(audience.loud(e.hp===1?'critical':'hit',clock));
   fx.push({x:g.st.p.x,y:g.st.p.y-53,word:'いたっ！',t:.45,life:.45,small:true});status();
  }else if(e.k==='level'){
   ptr=null;keys.clear();view.dataset.phase='level';$('levels').hidden=false;
   for(const button of $('levels').querySelectorAll('[data-pick]')){
     const k=button.dataset.pick,n=g.st.up[k];button.querySelector('.owned').textContent=labels[k]+'×'+n;
     button.dataset.owned=n;
   }
   restoreControl();se('level');
  }else if(e.k==='evade'){
   const p=g.st.p,origin={x:p.x,y:p.y,dir:p.dir};
   dodge={at:clock,origin};
   view.dataset.evadesUsed=1+Number(view.dataset.evadesUsed||0);
   $('evade-stock').dataset.dodgeActive=view.dataset.dodgeActive='yes';
   line(audience.loud('evade',clock));
   status();
  }else if(e.k==='boss-warning'){
   const banner=$('warning');banner.hidden=false;delete banner.dataset.rim;
   if(campaign){
    approach={start:e.at,span:e.until-e.at};banner.dataset.approach='yes';
    banner.dataset.beat='first';updateApproach();se('bossWarning');
   }else se('boss');
   view.dataset.warnAt=(campaign?g.st.stageTime:30)-e.at; line(audience.loud('warning',clock));status();
  }else if(e.k==='boss-approach'){
   if(!approach)return;
   $('warning').dataset.beat='second';se('bossApproach');
   view.dataset.approachBeat=e.at.toFixed(3);
  }else if(e.k==='boss'){
   resetApproach();$('warning').dataset.rim='yes';view.dataset.spawnAt=(campaign?g.st.stageTime:30)-e.at;
   line(audience.loud('third',clock));status();
  }else if(e.k==='win'){
   stopVoice();status();view.dataset.phase='finishing';clearReason=e.reason;clearAt=clock+(e.reason==='boss'&&campaign?1.25:e.reason==='boss'?.90:.78);
   $('warning').hidden=true;
   if(defeat){$('hud').hidden=true;$('skill-cutin').hidden=true;}
   line(audience.loud('win',clock));
  }else if(e.k==='lose'){
   status();view.dataset.phase='lose';$('warning').hidden=true;$('hud').hidden=true;$('bad').hidden=false;
   $('chat').replaceChildren();resultScore('bad-score');syncSound();showBad(0);
  }
 }
 function tickDefeat(){
  if(!defeat||defeat.burst||clock-defeat.at<.28)return;
  defeat.burst=true;
  const {x,y}=defeat;
  if(!reduce){
   const wave=$('finish-wave');wave.style.setProperty('--origin-x',(x/playW*100).toFixed(2)+'%');
   wave.style.setProperty('--origin-y',(y/playH*100).toFixed(2)+'%');
   wave.hidden=false;
  }
  se('victoryBreak');splinter(x,y,'boss',reduce?16:84);
  fx.push({k:'awakening',x,y,burst:true,power:6,r:162,t:.84,life:.84});
  fx.push({k:'charge',x,y,burst:true,power:5,r:106,t:.57,life:.57});
 }
 function paintDefeat(){
  if(!defeat)return;
  const {x,y,at,burst}=defeat,age=Math.max(0,clock-at);
  if(!burst){
   const p=Math.min(1,age/.28),w=157*(1-.075*p);
   if(art.bossActor?.naturalWidth){
    c.save();c.filter='brightness('+(1+1.25*p)+')';
    graphic(art.bossActor,x,y,w,w*art.bossActor.naturalHeight/art.bossActor.naturalWidth,reduce?0:-p*.055,1);c.restore();
   }
   c.save();c.translate(x,y);c.scale(Math.max(.10,p),Math.max(.10,p));
   c.shadowColor='#ff507a';c.shadowBlur=reduce?0:15;
   for(const [color,width] of [['#f84168',8],['#ffe5a5',3]]){
    c.strokeStyle=color;c.lineWidth=width;c.lineJoin='round';c.beginPath();
    c.moveTo(-80,36);c.lineTo(-38,11);c.lineTo(-15,16);c.lineTo(4,-9);c.lineTo(31,-3);c.lineTo(49,-24);c.lineTo(83,-37);
    c.moveTo(-15,16);c.lineTo(-4,34);c.lineTo(-12,49);
    c.moveTo(32,-3);c.lineTo(39,15);c.lineTo(58,24);c.stroke();
   }
   c.restore();
  }else if(age<.65){
   graphic(art.impact,x,y,147+(age-.28)*270,118+(age-.28)*270,reduce?0:(age-.28)*1.06,Math.max(0,1-(age-.28)/.37)*.86);
  }
 }
 function showWin(){
  view.dataset.phase='win';$('hud').hidden=true;publishCardChecks();view.dataset.cardsOnResult='0';
  resultScore('win-score');
  $('finish-wave').hidden=true;
  const win=$('win');win.hidden=false;victoryAt=clock;victoryAccent=false;victorySpoken=false;
  if(campaign){win.dataset.reveal='yes';se('victorySeal');}
  syncSound();report('won');
 }
 function publishCardChecks(){
  view.dataset.checkedFrames=renderedFrames;
  view.dataset.lateFrames=lateFrames;view.dataset.lateAverage=lateFrames?(lateTotal/lateFrames).toFixed(2):'0.00';view.dataset.latePeak=latePeak;
  view.dataset.maxCardOverlap=peakOverlap;
  view.dataset.maxVisibleCards=peakCards;
 }
 function draw(dt){
  if(!g)return;const s=g.st;
  const {arena,tiles,box,keep}=g.layout;
  c.clearRect(-playW,-playH,playW*3,playH*3);c.save();
  c.beginPath();c.rect(0,arena.top,playW,arena.bottom+5-arena.top);c.clip();
  const reserved=[{x:s.p.x,y:s.p.y-10,w:89,h:94,protect:true}];
  const banner=fx.find(f=>f.combo&&f.t>dt);
  if(banner)reserved.push({x:195,y:230,w:350,h:42,protect:true});
  const actor=campaign&&s.stage===3?s.enemies.find(e=>e.key==='boss'):null;
  const sorted=s.enemies.filter(e=>e!==actor).sort((a,b)=>Number(b.key==='boss')-Number(a.key==='boss')||a.id-b.id);
  const ash=dodge&&clock-dodge.at<.92;
  const dodgePt=ash?packing.place({x:dodge.origin.x,y:dodge.origin.y-65,w:132,h:48},arena,reserved,null,102):null;
  if(dodgePt)reserved.push({...dodgePt,w:132,h:48,protect:true});
  const inputs=sorted.map(e=>{
    const [w,h]=tiles[e.key];return {id:e.id,x:e.x,y:e.y,w:w+15,h:h+(e.elite?42:17),font:fontFor(e.key)};
  });
  if(sorted.length>=18&&playH<=760)compactMode=true;
  if(sorted.length<13)compactMode=false;
  const {occupied,placements:planned}=packing.packReadable(inputs,arena,reserved,positions,scale,compactMode);
  if(sorted.length>0&&[...planned.values()].every(p=>p.compact))compactMode=true;
  positions.clear();for(const [id,point] of planned)positions.set(id,point);
  if(view.dataset.phase==='run'){
   const cards=[...planned.values()];
   let overlap=0;
   for(let i=0;i<cards.length;i++)for(let j=0;j<i;j++)if(packing.intersects(cards[i],cards[j]))overlap++;
   renderedFrames++;peakOverlap=Math.max(peakOverlap,overlap);peakCards=Math.max(peakCards,cards.length);
   if(s.t>=20-1e-6){
    const active=s.enemies.filter(e=>e.entrance===0&&e.hp>0).length;
    lateFrames++;lateTotal+=active;latePeak=Math.max(latePeak,active);
   }
   if(clock-uiTick<.031){
    view.dataset.enemies=cards.length;view.dataset.elites=sorted.filter(e=>e.elite).length;view.dataset.enemyKinds=[...new Set(sorted.map(e=>e.elite||e.key))].sort().join(',');view.dataset.cardOverlap=overlap;publishCardChecks();
    view.dataset.leaderCross=packing.leaderCount(inputs,planned);
    if(cards.length)view.dataset.minFont=Math.min(...sorted.map(e=>{
     const at=planned.get(e.id);return (at.fontPx??fontFor(e.key)*at.scale)*scale;
    })).toFixed(2);
    else delete view.dataset.minFont;
   }
  }
  if(!reduce&&hurt>0)c.translate(Math.sin(hurt*119)*hurt*22,Math.sin(hurt*77)*hurt*15);
  // Paint guides below every card and sprite, with the linked edge as the
  // endpoint. Long guides stay readable without tinting the text above them.
  c.save();c.lineWidth=1.4;c.setLineDash([3,4]);
  for(const e of sorted){
   if(e.entrance>0||view.dataset.phase!=='run')continue;
   const link=packing.leaderSegment(e,planned.get(e.id));if(!link)continue;
   const [from,to]=link;
   if(e.key!=='boss'&&Math.hypot(from.x-to.x,from.y-to.y)<35)continue;c.strokeStyle=col[e.key];c.globalAlpha=e.key==='boss'?.55:.38;
   c.beginPath();c.moveTo(from.x,from.y);c.lineTo(to.x,to.y);c.stroke();
  }
  c.restore();
  if(campaign&&s.stage===3&&view.dataset.phase==='run'){
   paintHazards(s);if(actor)paintBoss(actor,s);
  }
  if(view.dataset.phase==='finishing'&&defeat)paintDefeat();
  if(campaign&&s.orbit.length&&(!defeat||view.dataset.phase!=='finishing'))orbitFX(s);
  const pickup=art.pickup, pickupH=27, pickupW=pickupH*pickup.naturalWidth/(pickup.naturalHeight||1);
  for(const d of s.drops)graphic(pickup,d.x,d.y,pickupW,pickupH,Math.sin(clock*5+d.x)*.13,.98);
  for(const b of s.bullets){
    if(!defeat||view.dataset.phase!=='finishing')bulletFX(b,s.skill);
  }
  if(view.dataset.phase==='run')for(const e of sorted){
    const at=planned.get(e.id),k=at.scale;
    const [w,h]=at.compact?[at.w-2,at.h-1]:tiles[e.key].map(n=>n*k);
    const rot=at.compact?0:Math.sin(clock*6+e.id)*.047;const fontSize=at.fontPx??fontFor(e.key)*k;
    const textW=Math.max(12,Math.min(at.w-8,w*(e.key==='boss'?.73:.81)));
    c.save();c.beginPath();c.rect(at.x-at.w/2,at.y-at.h/2,at.w,at.h);c.clip();
    if(e.entrance>0&&e.key!=='boss'){
      const age=1-e.entrance/e.tell,turn=[0,Math.PI/2,Math.PI,-Math.PI/2][e.edge];
      const inward=[[0,1],[-1,0],[0,-1],[1,0]][e.edge];
      const approach=reduce?0:14*(1-age);
      const cue=keep({x:at.x-inward[0]*approach,y:at.y-inward[1]*approach},box(56,56,4));
      const mark=Math.min(67+age*6,at.w-5,at.h-4);
      graphic(art.marker,cue.x,cue.y,mark,mark*.51,turn,age<.64?1:(1-age)/.36);
    }else{
      if(e.key==='boss'&&e.hit>0)graphic(art.impact,at.x,at.y,w*1.22,h*1.42,0,.65);
      const elite=e.elite&&art[eliteArt[e.elite]];
      if(elite?.naturalWidth&&!at.compact&&at.h>=68){
       const height=Math.min(at.h*.72,e.elite==='guard'?66:59),
         width=Math.min(at.w*.83,height*elite.naturalWidth/elite.naturalHeight),
         bob=reduce?0:Math.sin(clock*(e.elite==='rush'?15:6)+e.id)*2;
       if(e.hit>0){c.save();c.filter='brightness(1.35)';}
       graphic(elite,at.x,at.y-at.h*.125+bob,width,height,reduce?0:Math.sin(clock*8+e.id)*.035+Math.min(.15,e.hit*.9));
       if(e.hit>0)c.restore();
       const plateY=at.y+at.h*.29,plateH=Math.min(34,at.h*.32);
       enemyInk(e,{...at,y:plateY},w,plateH,rot,fontSize,textW,false);
       if(e.elite==='guard'&&e.hp>0){
        c.fillStyle='#241429';c.fillRect(at.x-15,plateY+plateH*.46,30,2.7);
        c.fillStyle=e.hp>2?'#ffc75e':'#fa70a9';c.fillRect(at.x-15,plateY+plateH*.46,30*e.hp/e.max,2.7);
       }
      }else enemyInk(e,at,w,h,rot,fontSize,textW);
    }
    c.restore();
  }
  const p=s.p,moving=ptr||keys.size;const splay=moving?Math.sin(clock*18)*3:Math.sin(clock*5)*1.5;
  if(ash&&!reduce){
    const age=(clock-dodge.at)/.92,fall=Math.min(1,(1-age)*2.8);
    for(let i=0;i<5;i++){
     const bearing=(-.15+i*.4)*Math.PI,r=29+age*35;
     const dx=Math.cos(bearing)*r,dy=Math.sin(bearing)*r*.8,side=i%2?-1:1;
     graphic(art.heart,dodge.origin.x+dx,dodge.origin.y-19+dy,20-i%3*2,20-i%3*2,side*.22,fall);
    }
  }
  if(s.skill>=6){
    const bloom=.18+Math.sin(clock*5)*.06;graphic(art.impact,p.x,p.y,147,144,clock*.62,bloom);
  }
  c.save();c.translate(p.x,p.y+splay-10);c.scale(p.dir<0?-1:1,1);
  if(ash||s.inv===0||reduce||Math.floor(clock*14)%2===0)graphic(art.milk,0,0,108,108,moving?Math.sin(clock*14)*.05:0);
  c.restore();
  if(dodgePt){
   const pop=reduce?1:1+.12*Math.max(0,1-(clock-dodge.at)/.16);
   graphic(art.evade,dodgePt.x,dodgePt.y,110*pop,41.6*pop,0,Math.min(1,(.92-clock+dodge.at)*8));
  }else if(dodge&&!ash){dodge=null;delete view.dataset.dodgeActive;delete $('evade-stock').dataset.dodgeActive;}
  for(const f of fx){
   f.t-=dt;if(f.t<=0)continue;
   const a=f.t/f.life;
   if(f.mobShards){paintMobShards(f,a);
   }else if(f.mobHitFX){graphic(art.impact,f.x,f.y,55+22*(1-a),44+19*(1-a),0,a*.76);
   }else if(f.bossImpact){
    graphic(art.impact,f.x,f.y,70+53*(1-a),65+52*(1-a),reduce?0:(1-a)*.42,a*.78);
   }else if(f.bossDamage){
    c.save();c.globalAlpha=Math.min(1,a*2.6);c.textAlign='center';c.textBaseline='middle';
    c.font='25px Dela, sans-serif';c.lineJoin='round';c.lineWidth=5.5;c.strokeStyle='#411129';c.fillStyle='#ffe6a8';
    const y=Math.max(229,f.y-22*(1-a)),word='−'+f.amount;
    c.strokeText(word,f.x,y);c.fillText(word,f.x,y);c.restore();
   }else if(f.burst){
    burstFX(f,a);
   }else if(f.stamp){
    c.save();c.filter=f.kind==='spam'?'hue-rotate(323deg)':f.kind==='paid'?'hue-rotate(60deg)':f.kind==='boss'?'hue-rotate(307deg) saturate(1.7)':'none';
    const w=f.kind==='boss'?177:93,h=f.kind==='boss'?76:40;
    const safe=packing.place({x:f.x,y:f.y-(1-a)*12,w:w+15,h:h+(f.kind==='boss'?32:21)},arena,occupied,f.slot,98,true);
    if(safe){occupied.push({...safe,protect:true});f.slot=safe;graphic(art.block,safe.x,safe.y,w,h,-.17,a);}
    c.restore();
    graphic(art.impact,f.x,f.y,57*(2-a),57*(2-a),0,a*.44);
   }else if(f.word){
    c.save();c.globalAlpha=Math.min(1,a*2);c.textAlign='center';c.font=(f.small?19:31)+'px Dela,MusouExtra,sans-serif';
    c.lineWidth=5;c.strokeStyle='#2c143e';c.fillStyle='#ffe1a4';
    const maxW=playW-50,w=Math.min(c.measureText(f.word).width,maxW);
    const safe=f.combo?{x:195,y:234-6*(1-a)}:
      packing.place({x:f.x,y:f.y-(1-a)*12,w:w+12,h:34},arena,occupied,f.slot,90,true);
    if(safe){
      if(!f.combo){occupied.push({...safe,protect:true});f.slot=safe;}
      if(f.combo&&!reduce){
       const punch=1+.15*Math.max(0,(a-.7)/.3);c.translate(safe.x,safe.y);c.scale(punch,punch);c.translate(-safe.x,-safe.y);
      }
      c.textBaseline='middle';c.strokeText(f.word,safe.x,safe.y,maxW);c.fillText(f.word,safe.x,safe.y,maxW);
    }
    c.restore();
   }else{
    f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=176*dt;f.ang+=f.turn*dt;
    c.save();c.translate(f.x,f.y);c.rotate(f.ang);c.globalAlpha=a;c.fillStyle=f.shade;
    c.beginPath();c.moveTo(f.size,0);c.lineTo(-f.size*.46,-3.5);c.lineTo(-f.size*.2,3);c.closePath();c.fill();c.restore();
   }
  }
  fx=fx.filter(f=>f.t>0);if(fx.length>290)fx=fx.slice(-290);
  c.restore();
 }
 function tick(now){
  if(dtClock&&now<=dtClock)return;
  const dt=dtClock?Math.min(.074,(now-dtClock)/1000):0;dtClock=now;
  if(!g||held())return;
  clock+=dt;
  if(view.dataset.phase==='count-in'){startCount.tick(dt);draw(dt);return;}
  if(campaign){
   if(view.dataset.phase==='run'&&g.st.t>1.3)warmByStage(g.st.stage);
   if(clock>=skillAt)$('skill-cutin').hidden=true;
   if(panel&&view.dataset.phase==='interlude'){
    const length=panel.data.duration||4;
    const elapsed=clock-panelAt;
    if(panel.act===2&&panel.index===1)updateViews(elapsed);
    // Let the line finish, leave one short breath, then cut. The cap handles a
    // lost/rejected media load without requiring any extra tap.
    if(elapsed>=length+.33&&(!activeVoice||muted||elapsed>length+1.75))
     showStory(panel.act,panel.index+1);
    return;
   }
  }
  if(view.dataset.phase==='lose'){
    if($('bad-next').disabled&&clock-badStart>badScripts[badNo][2]/1000&&(!activeVoice||clock-badStart>12))$('bad-next').disabled=false;
    return;
  }
  if(view.dataset.phase==='finishing'){tickDefeat();draw(dt);if(clock>=clearAt)showWin();return;}
  if(view.dataset.phase==='win'){
   if(campaign&&!victoryAccent&&victoryAt>=0&&clock-victoryAt>=.36){
    victoryAccent=true;se('victoryAccent');
   }
   if(campaign&&!victorySpoken&&victoryAt>=0&&clock-victoryAt>=.53){victorySpoken=true;voice('victory158');}
   return;
  }
  if(!running())return;
  if(launchVoiceAt>=0&&clock>=launchVoiceAt){
   launchVoiceAt=-1;
   if(g.st.stage===1)voice('stop-the-clip150');
  }
  let x=0,y=0;
  if(ptr){x=(ptr.x-ptr.ax)/19;y=(ptr.y-ptr.ay)/19;}
  x+=Number(keys.has('ArrowRight')||keys.has('d'))-Number(keys.has('ArrowLeft')||keys.has('a'));
  y+=Number(keys.has('ArrowDown')||keys.has('s'))-Number(keys.has('ArrowUp')||keys.has('w'));
  g.step(dt,{x,y});
  for(const e of g.st.events.splice(0))handle(e);
  updateApproach();
  if(running()){
   if(g.st.stage===3&&g.st.bombs.some(z=>!z.falling)&&clock-lastBombCheer>=5){
    const post=audience.read('bomb',clock,true);if(post){line(post);lastBombCheer=clock;}
   }
   line(audience.pulse(clock));
  }
  if(clock-uiTick>.1){uiTick=clock;status();}
  hurt=Math.max(0,hurt-dt);
  draw(dt);
 }
 function frame(ts){requestAnimationFrame(frame);tick(ts);}
 requestAnimationFrame(frame);
 setInterval(()=>{const now=performance.now();if(now-dtClock>73)tick(now);},75);
 // The interactive shell can be presented while art still decodes.
 // The start control itself stays locked until all game art is playable.
 report('ready');prepareBattle();
 if(campaign&&!embedded){invited=true;startWhenReady();}
})();
