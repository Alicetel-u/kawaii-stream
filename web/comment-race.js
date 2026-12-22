/* Classic script; requires comment-race-engine.js. The host retains music, settings and story. */
(function(g){
'use strict';
const cap=(n,a,b)=>Math.max(a,Math.min(b,n)), mix=(a,b,t)=>a+(b-a)*t;
const PAPER='#fff3d8', INK='#181623', PINK='#ff5989', GOLD='#efbb73', TEAL='#90e6d9';
const cheers=[['もち','牛舎代表、ほんとに出てきたｗ'],['こむぎ','そのバイクかわいすぎ'],['すず','みるくー！'],['らむね','牛舎も負けるなー'],['あずき','ヘルメットのハートおそろだ'],['すず','応援で寝られんｗ'],['もち','どっちもがんばれ！'],['ハル','手に汗かいてきた'],['こむぎ','いっけえええ！'],['もち','８８８８８８！']];
function poly(c,points,fill,stroke,line){c.beginPath();c.moveTo(points[0],points[1]);for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=line||1;c.stroke()}}
function line(c,a,b,d,e,color,width){c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
function cover(c,img,x,y,w,h,fx,fy){if(!img||!img.naturalWidth||w<=0||h<=0)return;const s=Math.max(w/img.naturalWidth,h/img.naturalHeight),sw=w/s,sh=h/s;c.drawImage(img,(img.naturalWidth-sw)*(fx==null?.5:fx),(img.naturalHeight-sh)*(fy==null?.5:fy),sw,sh,x,y,w,h)}
function mount(a,b){
 const cfg=b?Object.assign({},b,{host:a}):a||{};const host=cfg.host;if(!host||!host.appendChild)throw Error('CommentRace: host missing');
 if(!g.CommentRaceEngine||typeof g.CommentRaceEngine.create!=='function')throw Error('CommentRaceEngine missing');
 const engine=g.CommentRaceEngine.create({seed:Number.isFinite(cfg.seed)?cfg.seed:182});let S=engine.state;
 const el=document.createElement('div');el.className='cr182';el.setAttribute('role','region');el.setAttribute('aria-label','コメントレース。自動で走ります。ジャンプ台で自動超加速。空中で車体が傾き、危険の合図が出たらタップでブレイク着地。空中加速中はコメントを破壊。通常時はコメントに触れるたび怒りが増え、5つでゲームオーバー。上下スライドで車線変更。転倒したらタップ連打。キーボードはスペースと上下キー。');el.tabIndex=0;
 el.innerHTML='<canvas aria-hidden="true"></canvas><div class="cr-hud" aria-hidden="true"><div class="cr-fan"><small></small><span></span></div><div class="cr-bottom"><div class="cr-tele"><div class="cr-rank"><b>2</b><small> / 2 位</small><em>±0 m</em></div><div class="cr-anger" role="img" aria-label="怒り 0 / 5"><i class="cr-ang0"></i><i class="cr-ang1"></i><i class="cr-ang2"></i><i class="cr-ang3"></i><i class="cr-ang4"></i></div><div class="cr-speed"><b>0</b><small>km/h</small></div></div><div class="cr-roadbar"><b></b><span></span><i class="cr-theirs"></i><i class="cr-mine"></i></div><div class="cr-foot"><span class="cr-binding"><b></b><em></em><i></i></span><strong class="cr-route"><small class="cr-stage-id">STAGE 1/3</small><span class="cr-metres">0 m</span></strong></div></div><div class="cr-cue" data-visible="no"><b></b><i></i></div></div><div class="cr-wipe" aria-hidden="true"><i></i><b></b></div><span class="cr-a11y" aria-live="polite"></span>';
 host.appendChild(el);const $=s=>el.querySelector(s),can=$('canvas'),c=can.getContext('2d',{alpha:false});if(!c){el.remove();throw Error('Canvas unavailable')}
 const boardSeen=new Set(),shatters=[],angerSeg=Array.from({length:5},(_,i)=>$('.cr-ang'+i));let pickup=null,damageLeft=0,lastAngerDraw=0,breakFx=0,breakPerfect=false,breakBurst=[],sparkleTrail=[],sparkleTick=0,angerAge=0,angerBump=0,gaugeLevel=-1;
 const ui={bottom:$('.cr-bottom'),anger:$('.cr-anger'),wipe:$('.cr-wipe'),speed:$('.cr-speed b'),fan:$('.cr-fan span'),who:$('.cr-fan small'),rank:$('.cr-rank b'),gap:$('.cr-rank em'),other:$('.cr-theirs'),mine:$('.cr-mine'),foot:$('.cr-binding b'),laneHelp:$('.cr-binding em'),tiltHelp:$('.cr-binding i'),dist:$('.cr-metres'),sector:$('.cr-stage-id'),bar:$('.cr-roadbar'),road:$('.cr-roadbar b'),cue:$('.cr-cue'),cue1:$('.cr-cue b'),cue2:$('.cr-cue i'),sr:$('.cr-a11y')};
 const abort=new AbortController(),listeners={signal:abort.signal};const reasons=new Set(), images={},imgTasks=[];
 let w=390,h=667,dpr=1,fic=0,dead=false,ready=false,broken=false,mode='loading',raceAge=0,elapsed=0,finishAge=0,finishResult=null,delivered=false;
 let controlMode=g.matchMedia?.('(pointer: coarse)')?.matches?'touch':'mouse',last=0,goClock=0,nextUi=0,landPulse=0,hitPulse=0,cut=0,cutStarted=-20,cutCount=0,pulseAge=0,pulseText='',cant=0;
 const keys=new Set(),laneEdges=[];let gesture=null,keyPress=null,tapEdges=0,driveWasActive=false,lastInput={tap:false,lane:0},guideAir=0,airHints=0,goUntil=0,lastFeedbackAt=-3,landingGrade='safe',pendingRadio=null; let localBoost=0,superAir=false,ribbon=[],activeFx=[],trailTick=0;const milkWheels=[[.16,.17,.108],[.85,.17,.108]],rivalWheels=[[.174,.160,.13],[.834,.160,.13]];let dust=[],paintClock=0,fanUntil=0,fanTick=-1,celebrated=0,lastBoost=-5,prevBoost=false,finArtRequested=false;
 const radio190={2:[['こむぎ','橋の明かりきれい…！'],['らむね','牛舎代表まだついてるｗ'],['ハル','高架だ、こっちから見える！']],3:[['もち','ドームでみるくコールきた！'],['ハル','うちのペンラ見えてるー？'],['すず','ゴールで待ってるよー！']]};
 const sectorName=['','屋上','高架','満員ドーム'],stageLoaded=new Set();let stageDrawn=0,entranceWidth=0,markersReady=false;
 const sector=()=>cap(Number(S.stage)||1,1,3),bounds=()=>Array.isArray(S.stageBounds)?S.stageBounds:[0,S.distance];
 const mq=g.matchMedia?.('(prefers-reduced-motion: reduce)');let reduced=!!mq?.matches;const onMotion=e=>{reduced=!!e.matches};mq?.addEventListener?.('change',onMotion);
 function emit(k,d){if(dead||broken)return;const cb=cfg.onCue;if(cb)try{cb(k,d||{})}catch(_){}}
 function cue(t,sub){ui.cue.dataset.visible=t?'yes':'no';ui.cue1.textContent=t||'';ui.cue2.textContent=sub||''}
 function showFan(name,msg,hold){ui.who.textContent='● LIVE　'+name;ui.fan.textContent=msg;fanUntil=S.time+(hold||3.4)}
 function announce(t){ui.sr.textContent=t}
 function setNotice(s){pulseText=s;pulseAge=1}

 function syncGuide(){const k=controlMode==='key',mouse=controlMode==='mouse';ui.foot.textContent=k?'Space ブレイク':mouse?'クリックでブレイク':'タップでブレイク';ui.laneHelp.textContent=k?'↑↓ 車線':mouse?'↕ 上下ドラッグで車線':'↕ 上下スライドで車線';ui.tiltHelp.textContent='';el.dataset.input=controlMode;el.dataset.air=S.player.grounded?'no':'yes'}
 function queueLane(n){if(n&&laneEdges.length<2)laneEdges.push(n)}
 function pulseTap(){tapEdges=Math.min(8,tapEdges+1)}
 function inactiveDrive(){if(driveWasActive){driveWasActive=false;cfg.onDrive?.({racing:false,speed:0,maxSpeed:80.4,throttle:false,turbo:false,brake:true,airborne:false,disabled:true})}}
 function clearControls(){keys.clear();gesture=null;keyPress=null;tapEdges=0;laneEdges.length=0;lastInput={lane:0,tap:false};syncGuide()}
 function blocked(){return dead||reasons.size!==0||document.hidden||!!cfg.isPaused?.()}
 function size(){const r=el.getBoundingClientRect();if(!(r.width>0&&r.height>0))return;w=r.width;h=r.height;dpr=Math.min(2,g.devicePixelRatio||1,Math.sqrt(2050000/(w*h)));can.width=Math.round(w*dpr);can.height=Math.round(h*dpr);c.setTransform(dpr,0,0,dpr,0,0)}
 const ro=g.ResizeObserver?new ResizeObserver(size):null;ro?.observe(el);g.addEventListener('resize',size,listeners);size();
 function on(el1,n,f){el1.addEventListener(n,f,listeners)}
 function stopEvent(e){e.preventDefault?.();e.stopPropagation?.()}
 function inputOK(){return ready&&!blocked()&&mode==='race'}
 function startPress(){return {since:S.time,consumed:false,downMash:!!S.player.crashLeft}}
 function finishPress(p){if(p&&!p.downMash&&!p.consumed&&S.time-p.since<.52)pulseTap()}
 on(el,'pointerdown',e=>{if(e.button!==0||gesture||!inputOK())return;stopEvent(e);controlMode=e.pointerType==='mouse'?'mouse':'touch';gesture={...startPress(),id:e.pointerId,x:e.clientX,y:e.clientY};if(gesture.downMash)pulseTap();syncGuide();try{el.setPointerCapture(e.pointerId)}catch(_){}});
 on(el,'pointermove',e=>{if(!gesture||gesture.id!==e.pointerId||!inputOK())return;stopEvent(e);
  const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y,threshold=cap(h*.031,17,24);
  if(Math.abs(dy)>=threshold&&Math.abs(dy)>=Math.abs(dx)*.70&&!gesture.didLane){queueLane(Math.sign(dy));gesture.didLane=true;gesture.consumed=true}
 });
 function endPointer(e,cancel){if(!gesture||e.pointerId!==gesture.id)return;stopEvent(e);if(!cancel&&inputOK())finishPress(gesture);gesture=null}
 on(el,'pointerup',e=>endPointer(e,false));on(el,'pointercancel',e=>endPointer(e,true));on(el,'lostpointercapture',e=>endPointer(e,true));on(el,'contextmenu',stopEvent);on(el,'selectstart',stopEvent);on(el,'dragstart',stopEvent);on(el,'click',stopEvent);
 on(g,'keydown',e=>{if(!inputOK()||e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented)return;const t=e.target;if(t&&t!==document.body&&t!==document.documentElement&&!el.contains(t))return;
  const key=e.code;if(key!=='Space'&&key!=='ArrowUp'&&key!=='ArrowDown')return;stopEvent(e);if(e.repeat||keys.has(key))return;keys.add(key);controlMode='key';
  if(key==='Space'){keyPress=startPress();pulseTap()}else{queueLane(key==='ArrowUp'?-1:1);}syncGuide()
 });on(g,'keyup',e=>{if(!keys.delete(e.code))return;stopEvent(e);if(e.code==='Space')keyPress=null});
 on(g,'blur',()=>{clearControls();inactiveDrive();last=0});on(document,'visibilitychange',()=>{clearControls();if(document.hidden)inactiveDrive();last=0});
 const base=(cfg.assetBase||'part3/race/assets/').replace(/\/?$/,'/');const urls={crest2:base+'race-crest190-2.webp',crest3:base+'race-crest190-3.webp',course2:base+'race-skyline190-highway.webp',course3:base+'race-skyline190-dome.webp',entrance2:base+'race-stage190-2.webp',entrance3:base+'race-stage190-3.webp',mud:base+'race-mud186.webp',fallenRival:base+'race-fallen-rival187.webp',fallenRivalBike:base+'race-fallen-rival-bike187.webp',tap:base+'race-tap188.webp',push:base+'race-push187.webp',gauge:base+'race-anger-gauge188.webp',segment:base+'race-anger-segment188.webp',fallenMilk:base+'race-fallen-milk187.webp',fallenBike:base+'race-fallen-bike187.webp',course:base+'race-skyline184.webp',track:base+'race-asphalt184.webp',ramp:base+'race-crest187.webp',barrier:base+'race-barrier184.webp',boost:base+'race-boost184.webp',rider:base+'race-rider183.webp',cutin:base+'race-cutin184.webp',win:'art/race182-win-milk189.webp',lose:'art/race182-lose-milk189.webp',ready:'battle-assets/ready.webp','3':'battle-assets/count-3.webp','2':'battle-assets/count-2.webp','1':'battle-assets/count-1.webp',go:'battle-assets/go.webp'};
 function load(name,tryNo){const im=new Image();im.decoding='async';imgTasks.push(im);return new Promise((resolve,reject)=>{im.onload=()=>{if(!dead)images[name]=im;resolve()};im.onerror=()=>{if(dead){resolve();return}if(tryNo===0)load(name,1).then(resolve,reject);else reject(Error('レース画像を読み込めませんでした: '+name))};im.src=(urls[name]||base+'race-'+name+'.webp')+(tryNo?'?retry=1':'')})}
 function warmSector(n){if(n<2||n>3||stageLoaded.has(n))return;stageLoaded.add(n);Promise.allSettled([load('course'+n,0),load('entrance'+n,0),load('crest'+n,0)])}
 function enterSector(n,e){if(n<2||n>3||activeStage===n)return;priorStage=activeStage;activeStage=n;stageAt=S.time;warmSector(n);if(n===2)warmSector(3);showFan(n===2?'すず':'ハル',n===2?'高架に出た！':'牛舎のみんな、ペンラ上げてー！',2.3);emit('stage',e||{stage:n,from:priorStage});announce('ステージ'+n+'　'+sectorName[n])}
 const critical=Promise.all(['course','track','rider','rival','ramp','barrier','tap','push','gauge','segment','fallenMilk','fallenBike','fallenRival','fallenRivalBike','ready','3','2','1','go'].map(n=>load(n,0)));Promise.allSettled(['cutin','title','stamp','boost','mud'].map(n=>load(n,0)));
 critical.then(()=>{if(dead)return;ready=true;warmSector(2);ui.anger.style.backgroundImage='url("'+urls.gauge+'")';for(const seg of angerSeg)seg.style.backgroundImage='url("'+urls.segment+'")';mode='countdown';last=0;el.focus({preventScroll:true});showFan(...cheers[0],2.8)}).catch(e=>{if(dead)return;broken=true;mode='error';cue('通信待ち','画像を読み込めませんでした');cfg.onError?.(e)});
 const countdown=cfg.shortCountdown?[['READY',1.348,'ready'],['GO!',.610,'go']]:[['READY',1.348,'ready'],['3',1.020,'3'],['2',.905,'2'],['1',.835,'1'],['GO!',.610,'go']];let countIndex=-1,countBeat=0;
 function clock(dt){goClock+=dt;let start=0,at=0;while(at<countdown.length-1&&goClock>=start+countdown[at][1]){start+=countdown[at][1];at++}countBeat=goClock-start;
 if(countIndex!==at){countIndex=at;const [word,,sound]=countdown[at];if(sound==='go'){mode='race';goUntil=.61}cue('');announce(word);emit(sound,{phase:'start'})}
 return mode==='race'?Math.min(dt,Math.max(1/120,countBeat)):0}
 function requestRadio(name,msg,priority){if(!pendingRadio||pendingRadio.priority<priority)pendingRadio={name,msg,priority}}
 function event(e){const p=e.rider==='player';if(e.type==='stage'){enterSector(Number(e.stage),e);return}
 if(e.type==='heart'){
 pickup={time:S.time,x:mapX(e.sourceX),y:roadY(e.sourceLane)-riderWidth(S.rival,false)*.65};
 damageLeft=0;angerBump=1;emit('heart',e);announce('ハートで怒りがひとつ減った！');return}
 if(e.type==='comment'||e.type==='smash'){if(p&&!boardSeen.has(e.objectId)){
 boardSeen.add(e.objectId);
 const o=S.objects.find(v=>v.id===e.objectId),boost=e.type==='smash';
 if(o)shatters.push({o,boost,x:mapX(o.x),y:roadY(o.lane),age:0});
 if(boost){damageLeft=0;emit('smash',e);announce('コメントを突破！');return}
 damageLeft=.92;angerBump=1;emit('comment',e);announce('怒り '+(e.anger??S.anger)+'／5');if((e.anger??0)===4)requestRadio('もち','みるく、あと一言でキレそう…',4)}return}
 if(e.type==='angerMax'){if(mode!=='race')return;mode='anger';angerAge=lastAngerDraw=0;finishResult={won:false,win:false,reason:'anger',anger:true,time:S.time,distance:S.player.x,position:S.player.x>=S.rival.x?1:2};clearControls();inactiveDrive();pulseAge=0;cue('');emit('angerMax',e);announce('怒りが限界！');return}
 if(e.type==='break'){if(p){breakFx=1;breakPerfect=!!e.perfect;spawnBreakBurst(breakPerfect);emit('break',e);announce(e.perfect?'ブレイク成功！':'姿勢を戻した');if(e.perfect)requestRadio('らむね','そのブレイク、神！',3)}return}
 if(e.type==='lane'){if(p)emit('lane',e);return}if(e.type==='pass'){const ahead=S.player.x>=S.rival.x;emit('pass',{...e,ahead});if(ahead){setNotice('PASS!');requestRadio('あずき','そこで前に出た！',2)}return}if(!p&&e.type==='crash'){emit('rivalCrash',e);requestRadio('もち','牛舎代表、ころんだ！？',3);return}
 if(e.type==='finish'){if(mode==='finish')return;const won=!!(e.won??S.won);finishResult={won,position:won?1:2,time:S.time,distance:S.distance};mode='finish';finishAge=0;clearControls();inactiveDrive();cut=0;cue(won?'FINISH!':'FINISH',won?'１位でゴール！':'牛舎先着！');announce(won?'１位でゴール':'牛舎が先にゴール');emit('finish',finishResult);showFan('牛舎一同',won?'優勝だあああ！':'牛舎が勝った！',6);return}
 if(!p)return;emit(e.type,e);if(e.type==='mash'){guideKick=1;return}if(e.type==='danger'){announce('タップでブレイク！');return}if(e.type==='slip'){dustBurst(12,'#dfc8aa');requestRadio('もち','今、タイヤ滑った！？',3)}
 if(e.type==='crash'){landingGrade='crash';landPulse=.96;hitPulse=.9;dustBurst(20,'#efcda1');requestRadio('もち','うわ、ひっくり返った！',6)}
 if(e.type==='launch'){superAir=!!e.super;ribbon=[];trailTick=0;worldBurst('launch',e);if(e.super)requestRadio('すず','えっ、そこまで飛ぶ！？',1);pulseAge=0}
 if(e.type==='land'){guideAir=0;landingGrade=e.grade||(e.clean?'perfect':'safe');
  landPulse=landingGrade==='rough'?.92:landingGrade==='perfect'?.84:.44;worldBurst('land',e);
  if(e.final&&landingGrade==='perfect'){finalLightAt=S.time;requestRadio('牛舎一同','決めたー！　みるくー！！',5)}
  if(landingGrade==='perfect'){dustBurst(e.super?21:14,'#ff99c0');requestRadio('もち','今の着地、音まで気持ちいい！',3)}
  else if(landingGrade==='rough'){dustBurst(14,'#d6b596');requestRadio('もち','跳ねたｗ　まだ走れてる！',3)}
  else if(landingGrade==='safe'&&e.super){dustBurst(6,'#dfd0b2');requestRadio('すず','おかえり、みるくー！',1)}
 }
 if(e.type==='hit'){hitPulse=.75;dustBurst(13,'#ff936f');requestRadio('こむぎ','まだいける、みるく！',4)}
 if(e.type==='mud'&&e.enter){dustBurst(10,'#ad785c');requestRadio('すず','そこ、ぬかるんでる！',2)}

 if(e.type==='contact'&&e.fromBehind){dustBurst(8,'#e0b795');requestRadio('もち','タイヤ、当たったｗ',2)}
 }
 function update(dt){if(mode==='anger'){angerAge+=dt;if(angerAge>=.82&&!delivered){delivered=true;cfg.onFinish?.(finishResult)}return}paintClock+=dt;if(mode==='countdown'){dt=clock(dt);if(mode==='countdown')return}if(mode==='finish'){finishAge+=dt;if(finishAge>1.16&&celebrated===0){celebrated=1;cue('');announce('レース結果')}if(finishAge>=3.25&&!delivered){delivered=true;cfg.onFinish?.(finishResult)}return}if(mode!=='race')return;
 lastInput={tap:tapEdges>0,lane:laneEdges.shift()||0};
 if(dt>0&&tapEdges>0)tapEdges--;const es=engine.step(dt,lastInput)||[];S=engine.state;
 driveWasActive=true;cfg.onDrive?.({speed:S.player.speed,maxSpeed:S.airTop||g.CommentRaceEngine.maxSpeed||80.4,throttle:true,turbo:!!S.player.airBoost,brake:false,airborne:!S.player.grounded,disabled:!!S.player.crashLeft,racing:true});
 raceAge+=dt;if(!finArtRequested&&S.player.x/S.distance>.61){finArtRequested=true;Promise.allSettled(['win','lose'].map(n=>load(n,0)))}for(const e of es){if(mode!=='race')break;event(e)}if(mode==='race'&&sector()!==activeStage)enterSector(sector());if(mode==='race'&&S.status==='gameover')event({type:'angerMax',anger:S.anger,reason:S.reason});if(mode==='anger')return;if(mode==='race'&&S.status==='finished')event({type:'finish',won:S.won});
 if(mode==='race'&&pendingRadio){if(S.time>=lastFeedbackAt+2&&S.time>=fanUntil){showFan(pendingRadio.name,pendingRadio.msg,2.15);lastFeedbackAt=S.time}pendingRadio=null}
 if(S.time>fanUntil){const seq=Math.floor(S.time/4.1);if(seq!==fanTick){fanTick=seq;const venue=radio190[activeStage],msg=venue&&seq%2?venue[Math.floor(seq/2)%venue.length]:cheers[seq%cheers.length];showFan(...msg,2.2)}}
 }
 function stats(){const n=sector(),cuts=bounds();if(stageDrawn!==n){stageDrawn=n;ui.sector.textContent='STAGE '+n+'/3';el.dataset.stage=String(n)}
 if(!markersReady&&cuts.length>=4){markersReady=true;ui.bar.style.setProperty?.('--stage2at',(100*cuts[1]/S.distance)+'%');ui.bar.style.setProperty?.('--stage3at',(100*cuts[2]/S.distance)+'%');ui.bar.dataset.staged='yes'}const level=cap(S.anger||0,0,5);if(gaugeLevel!==level){gaugeLevel=level;ui.anger.setAttribute('aria-label','怒り '+level+' / 5');ui.anger.dataset.level=String(level);for(let i=0;i<5;i++)angerSeg[i].dataset.lit=i<level?'yes':'no'}const p=S.player,r=S.rival,f=cap((p.x||0)/(S.distance||1500),0,1);const gap=Math.round(p.x-r.x);ui.speed.textContent=String(mode==='race'||mode==='finish'||mode==='anger'?Math.round(p.speed*3.6):0);ui.rank.textContent=(p.x>=r.x)?'1':'2';ui.gap.textContent=(gap===0?'±0':(gap>0?'+':'−')+Math.abs(gap))+' m';ui.mine.style.left=(f*100)+'%';ui.other.style.left=(cap(r.x/Math.max(1,S.distance),0,1)*100)+'%';el.dataset.crash=p.crashLeft>0?'yes':'no';el.dataset.danger=p.danger?'yes':'no';ui.road.style.transform='scaleX('+f+')';ui.dist.textContent=Math.ceil(Math.max(0,S.distance-p.x))+' m';syncGuide()}
// World camera uses metres for hit geometry and pixel anchors only for presentation.
 const stride=()=>h*(h/w<1.05?.094:.105);
 const y0=()=>h*(h/w<1.05?.452:.492);
 const roadY=l=>y0()+l*stride();
 const worldScale=()=>w/(w/h>1.17?70:52);
 const heightScale=()=>Math.min(worldScale()*1.39,h*.0195);
 // Fixed world projection, identical for both racers. Course and its tire contact stay 1:1.
 // The sky above the tallest hill uses a continuous vanishing-point projection on short screens.
 function altitude(z){const hs=heightScale(),k=12.25*hs,v=Math.max(0,z)*hs;if(v<=k)return v;const room=Math.max(22,roadY(0)-Math.min(w*.36,180)*.92-9-k);return k+room*-Math.expm1(-(v-k)/room)}
 const playerX=()=>w*.303;
 const mapX=x=>playerX()+(x-S.player.x)*worldScale();
 const riderWidth=(r,me)=>Math.min(w*(me?.36:.25),stride()*(me?2.03:1.66),me?180:152)*(1+(r.lanePos-1)*.018);
 function inkText(t,x,y,px,color,weight,align){c.save();c.font=(weight||850)+' '+px+'px system-ui,"Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif';c.textAlign=align||'center';c.textBaseline='middle';c.fillStyle=color;c.fillText(t,x,y);c.restore()}
 function gradient(y,yy,a,b){const gr=c.createLinearGradient(0,y,0,yy);gr.addColorStop(0,a);gr.addColorStop(1,b);return gr}
 function dustBurst(q,color){const p=S.player,xx=playerX()-riderWidth(p,true)*.22,yy=roadY(p.lanePos)-altitude(p.height);for(let i=0;i<(reduced?3:q);i++){const life=.30+i*.013;dust.push({x:xx+(i%4)*2,y:yy-1,u:-w*(.18+(i%5)*.10),v:-18-(i%7)*10+(i%2)*15,l:life,life,color})}if(dust.length>34)dust.splice(0,dust.length-34)}
 function worldBurst(tag,e){if(!e)return;const big=!!e.super;activeFx.push({tag,stage:sector(),x:e.x,lane:e.lane,ground:terrainHeight(e.x,e.lane),grade:e.grade||(e.clean?'perfect':'safe'),final:!!e.final,age:0,big,life:reduced?.32:tag==='land'?(big?.66:.46):(big?.65:.45)});while(activeFx.length>7)activeFx.shift()}
 function tickEffects(dt){const p=S.player;localBoost=p.airBoost?Math.min(1,Math.max(.64,localBoost+(1-localBoost)*(1-Math.exp(-17*dt)))):0;
 if(mode==='race'&&!p.grounded&&!reduced){const now=S.time;if(now>=trailTick){ribbon.push({x:p.x,height:p.height,lane:p.lanePos,t:now});trailTick=now+1/36}}
 const now=S.time;while(ribbon.length&&(now-ribbon[0].t>.68||ribbon.length>27))ribbon.shift();for(const fx of activeFx)fx.age+=dt;while(activeFx.length&&activeFx[0].age>activeFx[0].life)activeFx.shift()
 }
 // The only world projection. World-fixed paint, posts and obstacles share THIS origin
 // and the same distance-to-pixel conversion. No throttle, clock, y or lane in it.
 const horizon=()=>y0()-stride()*.56;
 let activeStage=1,priorStage=1,stageAt=-10,finalLightAt=-10;
 function backdrop(n){return (n>1&&images['course'+n])||(n===3&&images.course2)||images.course}
 function panoramaW(im=backdrop(activeStage)){return im?Math.max(w,im.naturalWidth/im.naturalHeight*(horizon()+1)):w}
 const skyOffset=(im=backdrop(activeStage))=>Math.max(0,panoramaW(im)-w)*(reduced?.35:cap(S.player.x/S.distance,0,1));
 function landscape(img,y,hh,offset){if(!img)return;const tw=panoramaW(img),ih=tw*img.naturalHeight/img.naturalWidth;c.save();c.beginPath();c.rect(0,y,w,hh);c.clip();c.drawImage(img,-offset,y+hh-ih,tw,ih);c.restore()}
 function ticksEvery(spacing,phase,draw){const sc=worldScale(),lo=S.player.x-playerX()/sc,hi=lo+w/sc;
 const first=Math.floor((lo-phase)/spacing)-1,last=Math.ceil((hi-phase)/spacing)+1;
 for(let i=first;i<=last;i++){const xm=i*spacing+phase;draw(mapX(xm),i,xm)}}
 function surface(im,top,bottom){if(!im)return;const tileMetres=122,tw=tileMetres*worldScale();c.save();c.beginPath();c.rect(0,top,w,bottom-top);c.clip();
 ticksEvery(tileMetres,0,x=>{if(x+tw>=-.5&&x<=w)c.drawImage(im,x,top,tw+.4,bottom-top)});c.restore()}
 // Fully world-anchored split timing gantries. All beams are in the distant verge or on the near curb,
 // never across the three riding lanes. They are scenery only, not simulator objects.
 function splitGate(rail,bottom,step){const cuts=S.stageBounds;if(!cuts||cuts.length<4)return;
  for(const n of [2,3]){const bx=mapX(cuts[n-1]),gap=cuts[n-1]-S.player.x;
   if(bx< -w*.22||bx>w+w*.12)continue;const final=n===3,metal=final?'#e8b272':'#90b8c5',ink='#1c222d',hot=final?'#ff85ac':'#9de5df';
   const y=rail-1,ht=step*(final?1.0:.82),arm=w*(final?.115:.094),bw=Math.max(5,step*.095),energy=cap((30-gap)/30,0,1);
   c.save();poly(c,[bx-bw,y,bx-bw,y-ht+6,bx-1,y-ht,bx+bw*.66,y-ht+3,bx+bw*.66,y],ink,metal,1.3);
   for(let j=0;j<3;j++){const yy=y-ht*.20-j*ht*.21;line(c,bx-bw+1,yy,bx+bw*.52,yy-4,'#686d76',1)}
   poly(c,[bx-bw,y-ht+4,bx-1,y-ht-4,bx+arm,y-ht-4,bx+arm+6,y-ht,bx+arm-2,y-ht+6,bx+5,y-ht+6,bx-bw,y-ht+14],ink,metal,1.4);
   line(c,bx+3,y-ht-2,bx+arm,y-ht-2,metal,1.7);
   for(let k=0;k<(final?4:3);k++){const xx=bx+4+k*arm*.18,lit=energy>(k+.3)/(final?4:3);poly(c,[xx,y-ht-.5,xx+arm*.11,y-ht-.5,xx+arm*.08,y-ht+3,xx-arm*.03,y-ht+3],lit?hot:'#6a6875')}
   if(final){line(c,bx-bw+1,y-ht*.61,bx+arm*.36,y-ht+6,metal,2);line(c,bx+bw*.41,y-ht*.71,bx+arm*.43,y-ht+6,ink,2)}
   // The two light pickups line up exactly with the physical split, including during acceleration.
   line(c,bx,rail,bx,rail+step*.12,energy>.93?'#ffefce':metal,3.0);line(c,bx,bottom+2,bx,bottom+8,hot,3.2);
   poly(c,[bx-bw,bottom+9,bx+bw*.7,bottom+9,bx+bw*.7+4,bottom+12,bx-bw-3,bottom+12],ink,metal,1);
   c.restore()
  }
 }
 function paintSectorSky(n,rail){const next=backdrop(n),t=S.time-stageAt;if(n===1||t<0||t>=(reduced?.18:.55)){landscape(next,0,rail+1,skyOffset(next));return}
  const before=backdrop(priorStage);landscape(before,0,rail+1,skyOffset(before));
  if(reduced){c.save();c.globalAlpha=cap(t/.18,0,1);landscape(next,0,rail+1,skyOffset(next));c.restore();return}
  const v=cap(t/.55,0,1),ease=v*v*(3-2*v),skew=Math.min(w*.19,rail*.47),thick=cap(w*(n===3?.062:.048),12,38);
  const hi=w+skew+thick*2,lo=-thick*2,xt=hi+(lo-hi)*ease,xb=xt-skew;
  c.save();c.beginPath();c.rect(0,0,w,rail+1);c.clip();c.save();c.beginPath();c.moveTo(xt,0);c.lineTo(w+4,0);c.lineTo(w+4,rail+1);c.lineTo(xb,rail+1);c.closePath();c.clip();
  landscape(next,0,rail+1,skyOffset(next));c.restore();
  // A few narrow racing blades, no flash or blackout. The street, riders, inputs and UI remain live.
  const blade=(offset,ww,col)=>poly(c,[xt+offset,0,xt+offset+ww,0,xb+offset+ww,rail+1,xb+offset,rail+1],col);
  blade(-thick*.61,thick*1.48,'#211f2a');blade(-thick*.57,2,n===3?'#ffbed3':'#b5f9f1');
  blade(-thick*.38,thick*.41,n===3?'#d34478':'#458e9f');blade(thick*.48,thick*.26,n===3?'#edbf72':'#c5a584');blade(thick*.92,1.6,'#ffe5b6');
  const tile=cap(w*.016,4.5,8);for(let j=0;j<Math.ceil((rail+1)/tile);j++){if(j%3===2)continue;const yy=j*tile,bb=xt-skew*yy/(rail+1),lean=skew*tile/(rail+1);
   poly(c,[bb,yy,bb+tile*.78,yy,bb-lean+tile*.78,yy+tile,bb-lean,yy+tile],j%3?'#5f5663':'#f0d6b7')}
  c.restore()
 }
 function stage(){const rail=horizon(),step=stride(),bottom=roadY(2)+step*.47,sc=worldScale(),n=activeStage;
 // One continuous, unflipped side-on skyline. No split band, motion filtering or optical zoom.
 c.fillStyle='#273546';c.fillRect(0,0,w,h);const scene=backdrop(n);paintSectorSky(n,rail);
 // Final perfect touchdown only: a single, soft stadium penlight wave tied to physical contact.
 const ft=S.time-finalLightAt;if(n===3&&!reduced&&ft>=0&&ft<1.22){const pan=skyOffset(scene);c.save();c.lineCap='round';
  for(let j=0;j<24;j++){const cx=(j+.35)*w/23.5-(pan%13)*.16,ph=cap((ft-j*.018)/.68,0,1);if(ph<=0||ph>=1)continue;
   const wave=Math.sin(Math.PI*ph),baseY=rail-6-(j%3)*3.8,clr=j%3===0?'#ffd79b':j%3===1?'#ff95bc':'#b6f5e3';
   c.globalAlpha=wave*.77;line(c,cx,baseY,cx+2.8,baseY-(3.8+wave*7.4),clr,2.3)}c.restore()}
 // The parapet is part of the world track; its metal posts form one spatial ruler.
 c.fillStyle='#18242b';c.fillRect(0,rail,w,step*.16);line(c,0,rail,w,rail,'#9badad',1.3);
 ticksEvery(18,4,x=>{if(x< -12||x>w+2)return;const y=rail+1;poly(c,[x,y,x+7,y,x+7,y+step*.103,x+3,y+step*.14,x,y+step*.13],'#5a7074');line(c,x+1,y+1,x+6,y+1,'#c6dcce',1.5)});
 // One quiet riding surface across all three lanes. The illustration contains no lane lines.
 c.fillStyle='#27343d';c.fillRect(0,rail+step*.13,w,bottom-rail);surface(images.track,rail+step*.13,bottom);
 const sheen=gradient(rail,bottom,'#6a839016','#111b2324');c.fillStyle=sheen;c.fillRect(0,rail+step*.13,w,bottom-rail-step*.13);
 const upper=rail+step*.145;line(c,0,upper,w,upper,n===1?'#dcab9e':n===2?'#a7e6e9':'#fbd696',n===1?1.7:2.2);
 // Painted, metre-anchored infrastructure. Uniform motion, no pulsing strips or independent foreground.
 if(n>1){const aqua=n===2;c.fillStyle=gradient(upper,bottom,aqua?'#36769b20':'#a7415b20',aqua?'#1a455311':'#72562814');c.fillRect(0,upper,w,bottom-upper);
  line(c,0,upper+3,w,upper+3,aqua?'#4c8c9a':'#b87377',1);
  ticksEvery(aqua?30:24,aqua?8:3,x=>{const ww=sc*(aqua?5.4:3.8),y=upper+2;if(x+ww<0||x>w)return;
   line(c,x,y,x+ww,y,aqua?'#a0dcf1':'#ffe29a',2.2);if(!aqua)line(c,x+ww*.24,y+2,x+ww*.85,y+2,'#ec85a1',1)})}
 for(let i=0;i<2;i++){const by=roadY(i)+step*.49;
 ticksEvery(12.4,0,xx=>{const len=3.5*sc;if(xx+len>=0&&xx<w)line(c,xx,by,xx+len,by,n===2?'#b4dde2be':n===3?'#f8d4b9c4':'#c2c7baae',1.7)})}
 // Meter boards sit beyond the racing line, never read as a fourth lane or an obstacle.
 ticksEvery(100,0,(xx,i,metres)=>{if(metres<100||metres>S.distance||xx< -25||xx>w+25)return;
 const tall=step*.235,x=xx,y=rail+1;
 line(c,x,y,x,y-tall,'#26333b',3);
 poly(c,[x-10,y-tall-9,x+18,y-tall-9,x+21,y-tall-6,x+19,y-tall+5,x-10,y-tall+5],'#20323a','#b8bcb1',1);
 line(c,x-8,y-tall-8,x+5,y-tall-8,'#f4aaa4',2);
 inkText(String(Math.round(metres)),x+4,y-tall-1,11,'#f4e9d2',700)});
 // Paired curb inlays are another identifiable object, not a second speed layer.
 line(c,0,bottom,w,bottom,'#e3a4a1',2.1);c.fillStyle='#27343a';c.fillRect(0,bottom+2,w,h-bottom-2);
 ticksEvery(28,7,xx=>{const len=4.2*sc;if(xx+len<0||xx>w)return;line(c,xx,bottom+3,xx+len,bottom+3,'#edd9c3',2.4)});
 // Short reflective edge inlays and occasional cones occupy physical metre positions; no extra parallax.
 ticksEvery(14,6,xx=>{if(xx< -8||xx>w)return;poly(c,[xx,bottom+4,xx+7,bottom+4,xx+5,bottom+7,xx-2,bottom+7],'#e5bf88')});
 if(n>1){const teal=n===2;line(c,0,bottom+8,w,bottom+8,teal?'#578596':'#a87579',1.4);
  ticksEvery(teal?26:21,9,x=>{const y=bottom+9,ww=sc*(teal?3.6:4.8);if(x+ww<0||x>w)return;
   poly(c,[x,y,x+ww,y,x+ww-3,y+3,x-3,y+3],teal?'#83bcca':'#e5b773');
   if(!teal)line(c,x+1,y+4.5,x+ww*.6,y+4.5,'#ed87a3',1.2)})}
 splitGate(rail,bottom,step);
 const finish=mapX(S.distance);if(finish>=-12&&finish<=w+12){line(c,finish,upper,finish,bottom,'#fff1d2',4.5);line(c,finish+6,upper,finish+6,bottom,'#db8c92',1.5)}
 }
 function label(o,x,y,ww,hh){const txt=o.label;if(!txt||o.type!=='block')return;let fs=cap(w*.0382,13,20);const at=x+ww*.48,ty=y-hh*.50,maxw=Math.max(ww*.61,Array.from(txt).length*12.65),jp='"Noto Sans CJK JP","Hiragino Kaku Gothic ProN","Yu Gothic",system-ui,sans-serif';
 c.save();c.font='900 '+fs+'px '+jp;c.textBaseline='middle';c.textAlign='center';while(fs>13&&c.measureText(txt).width>maxw){fs=Math.max(13,fs-.5);c.font='900 '+fs+'px '+jp}c.lineJoin='round';c.strokeStyle='#1a1422';c.lineWidth=2.2;c.strokeText(txt,at,ty,maxw+1);c.fillStyle='#fff2cc';c.fillText(txt,at,ty,maxw);c.restore()
 }
 // Landings have their OWN world range, often visible after their takeoff leaves the screen.
 let localHills=[],poseClock=Object.create(null);
 function terrainHeight(wx,l){let ht=0;for(const o of localHills){if(wx<o.x||wx>o.landingX+o.landingW)continue;
 const blend=cap(1-Math.abs(l-o.lane)*1.30,0,1),u=wx-o.x;
 const value=blend*(u<o.w?o.h*u/o.w:o.landingH*(1-(wx-o.landingX)/o.landingW));ht=Math.max(ht,value)}return ht}
 const rimSteps=Array.from({length:19},(_,i)=>[-Math.cos(Math.PI*i/18),Math.sin(Math.PI*i/18)]);
 function contactPose(r,me,sz,sh){
 const wpm=worldScale(),hs=heightScale(),floor=roadY(r.lanePos),xx=mapX(r.x),half=sz*(me?232.5/680:152.5/464),
 rr=sz*(me?100/680:73.6/464),ax=(me?-.5+339.5/680:-.5+233/464)*sz,ay=(me?459/560-1:405/480-1)*sh;
 const tangent=(center,rad)=>{let cy=floor-rad;if(!localHills.length)return cy;for(const [ux,uy] of rimSteps){const road=floor-terrainHeight(r.x+(center-xx+rad*ux)/wpm,r.lanePos)*hs;cy=Math.min(cy,road-rad*uy)}return cy};
 const limits=(ang)=>{const dx=half*Math.cos(ang),dy=half*Math.sin(ang);return [tangent(xx-dx,rr)-dy,tangent(xx+dx,rr)+dy]};
 const nearHill=localHills.some(o=>Math.abs(r.lanePos-o.lane)<.77&&r.x+sz*.56/wpm>=o.x&&r.x-sz*.56/wpm<=o.landingX+o.landingW);
 let groundAngle=0;
 if(nearHill&&(r.grounded||r.airTime<.16)){let lo=-1.28,hi=1.28;for(let k=0;k<12;k++){const mid=(hi+lo)*.5,lr=limits(mid);if(lr[0]>lr[1])lo=mid;else hi=mid}groundAngle=(lo+hi)*.5}
 const proj=t=>Math.atan2(Math.sin(t)*hs,Math.cos(t)*wpm),id=me?'player':'rival';let st=poseClock[id];if(!st)st=poseClock[id]={lastAngle:0,lastY:floor-rr,air:false,entryA:0,entryY:0};
 let angle,y;if(r.grounded){angle=groundAngle+proj(Math.max(0,r.pitch-(r.surfaceSlope||0)));
 const lim=nearHill?limits(angle):[floor-rr-half*Math.sin(angle),floor-rr+half*Math.sin(angle)];
 y=Math.min(lim[0],lim[1]);st.air=false;
 }else{const target=proj(r.pitch),rawY=floor-altitude(r.height)-rr;
 if(!st.air){st.air=true;st.entryA=st.lastAngle-target;st.entryY=st.lastY-rawY}
 const blend=1-cap(r.airTime/.16,0,1);angle=target+st.entryA*blend*blend;y=rawY+st.entryY*blend*blend;
 if(nearHill){const lr=limits(angle);y=Math.min(y,lr[0],lr[1])}
 }st.lastAngle=angle;st.lastY=y;return {x:xx,y,angle,ax,ay}
 }
 // A crest is a single physical mountain with two independently projected halves.
 function crest(o){const y=roadY(o.lane),sc=worldScale(),a=mapX(o.x),b=mapX(o.landingX??(o.x+o.w)),d=b+(o.landingW||o.w)*sc,hh=o.h*heightScale(),cuts=S.stageBounds||[],sectorAt=o.x>=cuts[2]?3:o.x>=cuts[1]&&cuts.length>2?2:1,im=(sectorAt>1&&images['crest'+sectorAt])||images.ramp;if(!im||d<-1||a>w+1||b<=a||d<=b)return;
 const mid=im.naturalWidth*.5,ih=im.naturalHeight;
 c.save();c.beginPath();c.moveTo(a,y+.7);c.lineTo(b,y-hh);c.lineTo(d,y+.7);c.closePath();c.clip();
 c.fillStyle='#27343a';c.fillRect(a,y-hh,d-a,hh+1);
 c.drawImage(im,0,0,mid,ih,a,y-hh,b-a+.2,hh+1);c.drawImage(im,mid,0,im.naturalWidth-mid,ih,b,y-hh,d-b,hh+1);c.restore();
 // Short painted safety edge on both faces, exactly under the tires; no text or billboard.
 line(c,a,y,b,y-hh,'#fae8be',1.2);line(c,b,y-hh,d,y,'#f0c29c',1.2)
 }
 function mud(o){const x=mapX(o.x),ww=o.w*worldScale(),y=roadY(o.lane)+1,hh=cap(stride()*.24,10,20);if(x+ww<0||x>w)return;
  if(images.mud){c.drawImage(images.mud,x,y-hh*.62,ww,hh*1.24);return}
  c.save();const edges=[[0,.52],[.06,.10],[.20,.17],[.29,0],[.49,.13],[.66,.06],[.84,.22],[.93,.09],[1,.41],[.96,.73],[.78,.84],[.57,1],[.39,.8],[.18,.93],[.04,.72]].flatMap(([u,v])=>[x+u*ww,y+(v-.55)*hh]);poly(c,edges,'#6d4d40','#382f32',1.3);
  line(c,x+ww*.12,y+1,x+ww*.39,y-1,'#bb9874',1.8);line(c,x+ww*.56,y-2,x+ww*.78,y-3.5,'#d2b796',1.4);
  for(const u of [.20,.48,.80])line(c,x+ww*u,y+2,x+ww*(u+.08),y+1,'#493c36',2);c.restore()}
 function item(o){if(o.type==='mud'){mud(o);return}if(o.type==='ramp'){crest(o);return}if(o.type!=='block'||boardSeen.has(o.id))return;const sc=worldScale(),origin=mapX(o.x),solid=o.w*sc,ramp=o.type==='ramp',hh=o.h*heightScale(),y=roadY(o.lane)+1,im=ramp?images.ramp:images.barrier;if(!im)return;
 const ww=ramp?solid*1.045:Math.max(solid+Math.min(32,w*.075),((Array.from(o.label||'').length)*12.65+2)/.61),x=origin-(ww-solid)*.5;if(x+ww<-8||x>w+3)return;
 c.save();c.fillStyle='#10121d85';c.beginPath();c.ellipse(x+ww*.52,y+2,ww*.56,Math.max(2,hh*.095),0,0,Math.PI*2);c.fill();c.restore();
 // The transparent image bounds hug the real ride surface; annotations never shift the collider.
 c.drawImage(im,x,y-hh,ww,hh);if(!ramp){line(c,origin,y+.4,origin+solid,y+.4,'#fff1c58c',1.5)}label(o,x,y,ww,hh)
 }
 function flake(x,y,size,rot,color){c.save();c.translate(x,y);c.rotate(rot);poly(c,[0,-size,size*.32,-size*.27,size*.82,0,size*.3,size*.25,0,size,-size*.25,size*.24,-size*.75,0,-size*.3,-size*.26],color);c.restore()}
 function heart(x,y,s,rot,color){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.beginPath();c.moveTo(0,1);c.bezierCurveTo(-1.7,-.05,-.61,-1.16,0,-.48);c.bezierCurveTo(.73,-1.16,1.65,.02,0,1);c.fillStyle=color;c.fill();c.restore()}
 function effectsAt(lane){for(const e of activeFx){if(e.lane!==lane||e.age>=e.life)continue;
 const u=e.age/e.life,land=e.tag==='land',xx=mapX(e.x),yy=roadY(lane)+1-e.ground*heightScale(),sz=cap(w*(e.big?.225:.16),75,168),alpha=Math.sin(Math.min(1,u*7)*Math.PI*.5)*(1-u);
 if(xx< -sz*1.3||xx>w+sz*.6)continue;c.save();c.globalAlpha=alpha*(reduced?.46:.92);c.lineCap='round';
 const reach=sz*(.14+Math.sin(u*Math.PI*.5)*(e.big?1.13:.88));
 // Concentric shock rings ride across the surface rather than whitewashing the landing lane.
 for(let n=0;n<(reduced?1:land?3:2);n++){
 const rr=reach*(1-n*.19);c.strokeStyle=land&&(e.grade==='rough'||e.grade==='crash')?(n?'#977f71':'#dccab6'):e.grade==='perfect'?(n?'#ff65a2':'#fff4df'):n===0?'#fff1bc':n===1?'#ff77b3':'#8ffcf2';c.lineWidth=(land?3.5:2.4)*(1-u)+.7;
 c.beginPath();c.ellipse(xx,yy+1,rr,Math.max(2,rr*.19),-.025,Math.PI*1.04,Math.PI*2.92);c.stroke()}
 if(land&&e.stage>=2&&e.grade!=='crash'&&e.grade!=='rough'){
 const goal=e.stage===3,perfect=e.grade==='perfect',final=goal&&perfect&&e.final,r2=reach*(final?1.35:goal?1.15:1.02);
 // Narrow floor reflections ground the impact. Deliberately avoid the forward part of the next lane.
 c.save();c.globalAlpha=alpha*(reduced?.35:.65);c.fillStyle=goal?'#ffe4a8':'#a2e9f1';
 c.beginPath();c.ellipse(xx-r2*.22,yy+2,r2*(perfect?.97:.64),Math.max(1.2,r2*.058)*(1-u*.45),0,0,Math.PI*2);c.fill();c.restore();
 if(perfect&&!reduced){for(let j=0;j<(final?10:goal?7:4);j++){const a=Math.PI*(.54+j*.069),rr=sz*(.22+.48*u),tx=xx+Math.cos(a)*rr,ty=yy-Math.sin(a)*rr*.65+u*u*sz*.14;
  if(goal&&j%3===0)heart(tx,ty,3.5*(1-u)+1,u+j*.22,'#ff97c0');else flake(tx,ty,3.4*(1-u)+.6,j*.65+u,goal?(j%2?'#ffafcb':'#fff0ba'):'#c2fbfb')}
  c.strokeStyle=goal?'#ffc3d4':'#8be8ec';c.lineWidth=1.6*(1-u)+.55;c.beginPath();c.ellipse(xx-reach*.12,yy+2,r2*1.17,Math.max(2,r2*.16),0,Math.PI*.88,Math.PI*1.9);c.stroke()}
 }
 if(land&&e.grade==='perfect'){const flash=sz*(.20+.65*u);for(let n=0;n<3;n++){const yy1=yy-3-n*3;line(c,xx-2,yy1,xx-flash*(1-n*.18),yy1-2-n,'#ff77b3',2.8-n*.45)}}
 if(!reduced){const count=land&&e.grade==='rough'?3:e.big?11:7;for(let i=0;i<count;i++){
 const a=Math.PI*(.10+.8*i/(count-1)),d=sz*(.18+(i%5)*.12)*(Math.min(1,u*2.2));
 const px=xx+Math.cos(a)*d*1.30-6*u,py=yy-Math.sin(a)*d+u*u*sz*.21;
 if(i%7===0)heart(px,py,4.7*(1-u)+.8,u*(i%2?2:-2),i%2?'#ff9cc5':'#f8c281');
 else if(i%4===0)flake(px,py,4*(1-u)+1,i+u,'#fff5d6');else{const ll=4+(i%3)*3;line(c,px,py,px+Math.cos(a)*ll,py-Math.sin(a)*ll,i%2?'#ff70a1':'#fbe6a9',1.5+(i%2))}}
 }
 c.restore()}}
 function trailPath(samples,back,down){let started=false;c.beginPath();for(const s of samples){const xx=mapX(s.x)-back,yy=roadY(s.lane)-altitude(s.height)+down;if(!started){c.moveTo(xx,yy);started=true}else{c.lineTo(xx,yy)}}}
 function jetTrail(r,lane){if(Math.round(r.lanePos)!==lane)return;const wR=riderWidth(r,true);
 if(!reduced&&ribbon.length>1){const last=ribbon.at(-1),age=S.time-last.t;const endAlpha=cap(1-age/.55,0,1);
 if(endAlpha>.01){c.save();c.lineJoin='round';c.lineCap='round';c.globalAlpha=endAlpha*.52;trailPath(ribbon,wR*.35,-wR*.16);c.strokeStyle='#ff508b';c.lineWidth=superAir?17:13;c.stroke();c.globalAlpha=endAlpha*.86;trailPath(ribbon,wR*.35,-wR*.18);c.strokeStyle='#ffdaaa';c.lineWidth=superAir?6:4;c.stroke();c.globalAlpha=endAlpha*.84;trailPath(ribbon,wR*.30,-wR*.115);c.strokeStyle='#86f7e2';c.lineWidth=2.6;c.stroke();
 for(let i=1;i<ribbon.length;i+=4){const s=ribbon[i],tw=.55+.45*Math.sin(S.time*18+i*1.7),sz=((i%3)+3.2)*tw;const sx=mapX(s.x)-wR*.34,sy=roadY(s.lane)-altitude(s.height)-wR*.20+Math.sin(i*1.9)*wR*.09;c.globalAlpha=endAlpha*tw;if(i%8===1)heart(sx,sy,sz*.95,Math.sin(s.t*4)*.4,i%2?'#ff78b4':'#ffd97d');else flake(sx,sy,sz*1.15,s.t*3+i,i%3===0?'#8efcf4':i%2?'#ffacd0':'#fff4c2')}c.restore()}}
 if(!r.grounded&&!reduced&&superAir&&(r.vy||0)<1&&(r.vy||0)>-5){const cx=mapX(r.x),cy=roadY(r.lanePos)-r.height*heightScale()-wR*.37,fade=Math.sin(Math.PI*cap((2-r.vy)/7,0,1));c.save();c.globalAlpha=fade*.9;for(let i=0;i<7;i++){const a=-Math.PI*(.1+i*.135),rr=wR*(.49+(i%2)*.10);if(i===1||i===5)heart(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr,4.4,i*.27,'#ff8cb2');else flake(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr,4+(i%2)*2,i*.13,'#fff2b8')}c.restore()}
 }
 function tireSheen(cx,cy,rad,spin,me,reduced){
 if(reduced)return;c.save();c.lineWidth=1.4;c.lineCap='round';
 // One muted spoke and one bright rim segment: no sparkling opposing flicker on the spokes.
 c.strokeStyle=me?'#ffe4ca':'#c3f0da';c.globalAlpha=.66;
 c.beginPath();c.arc(cx,cy,rad,spin,spin+.78);c.stroke();
 c.globalAlpha=.32;line(c,cx+Math.cos(spin+.2)*rad*.40,cy+Math.sin(spin+.2)*rad*.40,cx+Math.cos(spin+.2)*rad*.78,cy+Math.sin(spin+.2)*rad*.78,me?'#f9b8ca':'#bde7d6',1.3);c.restore()}
 function wreck(r,me,x,cy,sz){const body=me?images.fallenMilk:images.fallenRival,bike=me?images.fallenBike:images.fallenRivalBike;if(!body||!bike)return;
 const u=cap(Number.isFinite(r.crashProgress)?r.crashProgress:1-r.crashLeft/(r.crashDuration||2.4),0,1),burst=Math.min(1,u/.19),back=1-cap((u-.59)/.39,0,1);
 const gap=(1-Math.pow(1-burst,2))*back,arm=sz*(.38+.10*Math.sin(u*4)),bx=x+arm*.52*gap,rx=x-arm*gap;
 const hop=reduced?0:sz*(r.crashReason==='ram'?.56:.165)*Math.abs(Math.sin(Math.PI*Math.min(1,u/.65)*2))*(1-u);
 function piece(im,xx,y,ww,rad){const hh=ww*im.naturalHeight/im.naturalWidth,halfx=(Math.abs(Math.cos(rad))*ww+Math.abs(Math.sin(rad))*hh)*.5,halfy=(Math.abs(Math.cos(rad))*hh+Math.abs(Math.sin(rad))*ww)*.5;c.save();c.translate(cap(xx,halfx+2,w-halfx-2),cap(y,halfy+2,h-halfy-2));c.rotate(rad);c.drawImage(im,-ww*.5,-hh*.5,ww,hh);c.restore()}
 const bw=sz*.88,bh=bw*bike.naturalHeight/bike.naturalWidth,rw=sz*.52,rh=rw*body.naturalHeight/body.naturalWidth;
 const settle=Math.sin(Math.PI*cap((u-.60)/.40,0,1));piece(bike,bx,cy-bh*.45-hop*.22,bw,(reduced?-.09:-.35*Math.sin(Math.PI*u*2))*back);
 const spin=reduced?-.19:-Math.PI*(r.crashReason==='ram'?4:2.15)*Math.min(1,u/.59)*back;
 piece(body,rx,cy-rh*.52-hop-settle*sz*.28-(1-back)*sz*.21,rw,spin);
 if(!reduced){for(let i=0;i<4;i++){const ph=(u*2+i*.21)%1,xx=rx-sz*(.12+.27*ph),yy=cy-4-sz*.09*Math.sin(ph*Math.PI);c.save();c.globalAlpha=(1-ph)*back*.68;c.fillStyle=i%2?'#eed7b2':'#b99587';c.beginPath();c.ellipse(xx,yy,3+4*ph,2+2*ph,0,0,Math.PI*2);c.fill();c.restore()}}}
 function sprite(r,me){const x=mapX(r.x),floor=roadY(r.lanePos),lift=altitude(r.height),sz=riderWidth(r,me),sx=cap(1-lift/(stride()+135),.4,1);let cy=floor-lift;
 if(x+sz*.65<0||x-sz*.72>w)return;
 if(!me&&r.crashReason==='ram'&&r.crashLeft>0){
     const t=cap((r.crashDuration-r.crashLeft)/.95,0,1);
     if(t<1){
       c.save();c.globalAlpha=cap((1-t)*3,0,1);
       if(!reduced)c.translate(-(x+sz)*t*t,0);
       wreck({...r,crashProgress:t*.59},false,x,cy,sz);c.restore()
     }
     return
 }
 const returning=!me&&r.crashReason==='ram'&&!r.crashLeft&&r.invuln>.44;
 if(returning){c.save();const t=cap((1.04-r.invuln)/.6,0,1);c.globalAlpha=t;if(!reduced)c.translate(-(x+sz)*(1-t)**2,0)}
 c.save();c.globalAlpha*=.33*sx;c.fillStyle='#101820';c.beginPath();c.ellipse(x,floor+1-terrainHeight(r.x,r.lanePos)*heightScale(),sz*.432*sx,sz*.060*sx,0,0,Math.PI*2);c.fill();c.restore();
 if(r.crashLeft>0){wreck(r,me,x,cy,sz);return}
 const art=me?images.rider:images.rival;if(!art){if(returning)c.restore();return}
 const sh=sz*art.naturalHeight/art.naturalWidth,phase=r.x*.49;
 const bounce=!reduced&&r.grounded&&mode==='race'?Math.sin(phase)*.75:0;
 const drive=cap((r.speed-17)/23,0,1),comp=!reduced&&me?landPulse:0;
 const crashed=false,pose=contactPose(r,me,sz,sh),surfaceAngle=pose.angle;
 const invActive=me&&mode==='race'&&!r.crashLeft&&(r.invuln>0||r.landInvuln>0||(!r.grounded&&r.airBoost));
 if(invActive){
  // Glowing sparkle aura behind Milk during air-boost flight, post-landing carry-over, or recovery invulnerability.
  const isRecovery=r.invuln>0,isLand=!isRecovery&&r.grounded&&r.landInvuln>0;
  const invFade=isRecovery?cap(r.invuln/.28,0,1):isLand?cap(r.landInvuln/.35,0,1):1,auraStr=isRecovery||isLand||r.airBroken?1:.76;
  const cx=x,ay=cy-sh*.48,t=S.time,pulse=reduced?.85:.82+.18*Math.sin(t*14);
  c.save();c.globalCompositeOperation='lighter';
  c.globalAlpha=.20*invFade*auraStr*pulse;c.fillStyle=isRecovery?'#8efcf2':'#ff7db8';
  c.beginPath();c.ellipse(cx,ay,sz*.62,sh*.58,0,0,Math.PI*2);c.fill();
  c.globalAlpha=.18*invFade*auraStr;c.fillStyle=isRecovery?'#fff4b8':'#ffe5a3';
  c.beginPath();c.ellipse(cx,ay,sz*.46,sh*.44,0,0,Math.PI*2);c.fill();
  if(!reduced){
   for(let k=0;k<2;k++){
    const a0=t*(k?5.6:-4.4)+k*Math.PI;
    c.globalAlpha=(.58-k*.16)*invFade*auraStr;
    c.strokeStyle=k?(isRecovery?'#ff86c0':'#8efcf2'):(isRecovery?'#9afcf5':'#ffe89a');
    c.lineWidth=2.6-k*.6;c.lineCap='round';
    c.beginPath();c.ellipse(cx,ay,sz*(.58+k*.07),sh*(.53+k*.06),k?.18:-.18,a0,a0+2.1);c.stroke();
   }
  }
  c.restore();
 }
 if(me&&r.danger&&!r.crashLeft){c.save();const dx=x,dy=cy-sh*.50;const pulse=reduced?.8:.83+.10*Math.sin(S.time*4);
 c.strokeStyle='rgba(255,78,97,'+pulse+')';c.lineWidth=3.5;c.beginPath();c.ellipse(dx,dy,sz*.53,sh*.54,0,-1.08,3.70);c.stroke();
 c.strokeStyle='#ffb58f';c.lineWidth=1.4;c.beginPath();c.ellipse(dx,dy,sz*.56,sh*.58,0,1.68,3.25);c.stroke();
 c.restore()}
 // Brief trailing afterimages when Milk snaps a mid-air break.
 if(me&&breakFx>.35&&!reduced){
  const u=1-breakFx;
  for(let g=2;g>=1;g--){
   c.save();c.globalAlpha=cap((breakFx-.35)/.65,0,1)*(g===1?.32:.17);
   c.translate(pose.x-g*sz*(.11+.12*u),pose.y+g*sz*.025);c.rotate(-pose.angle-g*.09);c.translate(-pose.ax,-pose.ay);
   c.drawImage(art,-sz*.5,-sh,sz,sh);c.restore();
  }
 }
 c.save();if(r.slipLeft>0&&!reduced){const slip=cap(r.slipLeft/(r.slipDuration||.52),0,1);c.translate(0,Math.sin(slip*Math.PI*2)*sz*.023);c.translate(x,pose.y);c.transform(1,0,.12*Math.sin(slip*Math.PI),1,0,0);c.translate(-x,-pose.y)}
 c.translate(pose.x,pose.y);c.rotate(-pose.angle);c.translate(-pose.ax,-pose.ay);
 // Local throttle feedback only: the tires stay on the same world line; the rider leans into the pull.
 if(me&&r.grounded&&!crashed&&mode==='race'&&r.speed>1){
  const ox=-sz*.30,oy=-sh*.235,rr=sz*(.075+.047*Math.min(r.speed/31,1));poly(c,[ox,oy-2,ox-rr,oy+1,ox-rr*.40,oy+2,ox,oy+1.7],'#ffbf90')}
 if(me&&r.inMud&&!reduced&&!crashed){for(let z=0;z<4;z++){const t=(r.x*.14+z*.26)%1,xx=-sz*(.36+t*.26),yy=-sz*.05-Math.sin(t*Math.PI)*sz*(.06+.04*(z%2));c.fillStyle=z%2?'#b48965':'#745745';c.fillRect(xx,yy,2.6,1.8)}}
 if(me&&localBoost>0&&!crashed){const power=localBoost,extra=activeStage>=2?cap((r.speed-80.4)/9.6,0,1):0,tail=sz*(.63+.60*drive+.23*extra)*power,hh=sz*(.18+.24*power+.045*extra),ox=-sz*.26,oy=-sh*.22;
  c.save();c.globalAlpha=(reduced?.78:.98)*power;const flameBeat=reduced?1:1+.045*Math.sin(r.x*.18);c.translate(ox,oy);c.scale(flameBeat,1);c.translate(-ox,-oy);
  if(images.boost)c.drawImage(images.boost,ox-tail,oy-hh*.52,tail,hh);
  poly(c,[ox-2,oy-2,ox-tail*.84,oy+1.1,ox-tail*.39,oy+2.9,ox,oy+2.7],'#ffeada');
  if(!reduced&&extra>.015){c.save();c.globalAlpha=extra*.82;const glow=activeStage===3?'#fff0b4':'#c6fff7';
   poly(c,[ox-3,oy+hh*.12,ox-tail*.30,oy+hh*.04,ox-tail*.59,oy+hh*.14,ox-tail*.77,oy+hh*.035,ox-tail*.36,oy+hh*.01,ox,oy-hh*.035],glow);
   line(c,ox-tail*.7,oy-hh*.24,ox-tail*.12,oy-hh*.16,glow,1.7);c.restore()}
  if(!reduced){for(let i=0;i<3;i++){const long=tail*(.54+i*.105),yy=oy+sz*(.076+i*.044);line(c,ox-long,yy,ox-4-i*3,yy,'#ff8caf',1.7-i*.28)}}
  c.restore()
 }
 // Crisp squash-and-stretch pop on mid-air break.
 if(me&&breakFx>.52&&!reduced){
  const bt=(1-breakFx)/.48;
  const pop=Math.exp(-bt*5.5)*Math.sin(bt*Math.PI*2.2);
  c.translate(0,-sh*.42);c.scale(1+.14*pop,1-.11*pop);c.translate(0,sh*.42);
 }
 // Compress vertically at the tire contact line. No horizontal displacement or speed loss.
 if(me&&damageLeft>0&&!reduced){
 const t=.92-damageLeft;
 const squash=t<.09?Math.sin(t/.09*Math.PI/2):Math.exp(-(t-.09)*11)*Math.cos((t-.09)*22);
 c.translate(0,-sh*.17);c.scale(1,1-.15*squash);c.translate(0,sh*.17)
 }
 if(me&&r.invuln>0&&!reduced){c.globalAlpha=.86+.14*Math.sin(S.time*26)}
 c.drawImage(art,-sz*.5,-sh,sz,sh);
 if(me&&damageLeft>0)embarrassed(sz,sh);
 if(crashed&&me){for(let n=0;n<(reduced?1:3);n++){const ph=r.x*.16+n*2.1;flake(Math.cos(ph)*sz*.47,-sh*.56+Math.sin(ph)*sh*.32,3+n*.8,ph,'#fff0af')}}
 const wheel=me?milkWheels:rivalWheels;
 if(mode==='race')for(const v of wheel){
 const rad=v[2]*sz,spin=r.x*worldScale()/rad;tireSheen((v[0]-.5)*sz,-v[1]*sh,rad,spin,me,reduced);
  if(me&&activeStage===3&&r.airBoost&&r.speed>83&&!reduced&&v===wheel[0]){c.save();c.globalAlpha=.63*cap((r.speed-83)/7,0,1);c.lineWidth=2.25;c.strokeStyle='#ffdb96';c.beginPath();c.arc((v[0]-.5)*sz,-v[1]*sh,rad*1.07,spin+.93,spin+2.08);c.stroke();c.restore()}}
 if(me&&hitPulse>.34){c.save();c.globalAlpha=(hitPulse-.33)*.85;flake(sz*.35,-sh*.36,5,0,'#ffb994');c.restore()}c.restore();
 // Foreground orbiting sparkles and hearts for invincible states (post-recovery, post-landing carry-over, and air-boost flight).
 if(invActive&&!reduced){
  const isRecovery=r.invuln>0,isLand=!isRecovery&&r.grounded&&r.landInvuln>0;
  const invFade=isRecovery?cap(r.invuln/.28,0,1):isLand?cap(r.landInvuln/.35,0,1):1,t=S.time,cx=x,ay=cy-sh*.48;
  const count=isRecovery||isLand||r.airBroken?10:7;
  c.save();c.globalCompositeOperation='lighter';
  for(let i=0;i<count;i++){
   const ang=t*(isRecovery?4.2:isLand?4.0:3.6)+i*(Math.PI*2/count),tw=.32+.68*Math.abs(Math.sin(t*13+i*1.9));
   const rx=sz*(.50+.13*Math.sin(t*5+i)),ry=sh*(.46+.11*Math.cos(t*4+i));
   const sx=cx+Math.cos(ang)*rx,sy=ay+Math.sin(ang)*ry,size=(3.2+(i%3)*2.1)*(.7+.55*tw);
   c.globalAlpha=tw*invFade*(isRecovery||isLand||r.airBroken?.95:.78);
   const col=i%4===0?'#ffffff':i%4===1?'#fff1a8':i%4===2?'#ff7db8':'#88fff4';
   if(i%3===0&&(isRecovery||isLand||r.airBroken))heart(sx,sy,size*.78,Math.sin(t*5+i)*.45,i%2?'#ff7db8':'#ffd87a');
   else flake(sx,sy,size,t*2.4+i,col);
  }
  if(isRecovery||isLand){
   // Crisp shimmering shield contour + soft sweeping highlight while grounded invincibility is active.
   c.globalAlpha=(isRecovery?.48:.40)*invFade;c.strokeStyle=isRecovery?'#b4fff8':'#ffd6ea';c.lineWidth=2.2;
   c.beginPath();c.ellipse(cx,ay,sz*.56,sh*.53,0,0,Math.PI*2);c.stroke();
   const sw=((t*2.4)%1)*2-1;
   c.globalAlpha=.24*invFade*(1-Math.abs(sw));
   c.save();c.beginPath();c.ellipse(cx,ay,sz*.55,sh*.52,0,0,Math.PI*2);c.clip();
   const sx0=cx+sw*sz*.52;
   poly(c,[sx0-sz*.16,ay-sh*.55,sx0+sz*.02,ay-sh*.55,sx0-sz*.14,ay+sh*.55,sx0-sz*.32,ay+sh*.55],'#ffffff');
   c.restore();
  }
  c.restore();
 }
 if(returning)c.restore()
 } function particles(dt){for(const p of dust){p.x+=p.u*dt;p.y+=p.v*dt;p.v+=80*dt;p.l-=dt;if(p.l<=0)continue;c.save();c.globalAlpha=cap(p.l/p.life,0,1);line(c,p.x,p.y,p.x+3+p.l*5,p.y-1,p.color,1.8);c.restore()}dust=dust.filter(p=>p.l>0)}
 // Draw in rider183 art coordinates so the expression follows the bike's pitch.
 function embarrassed(sz,sh){
 c.save();c.translate(-sz*.5,-sh);c.scale(sz/680,sh/560);
 c.globalAlpha=Math.min(1,damageLeft/.13);
 poly(c,[375,161,405,166,433,182,437,200,443,213,433,239,417,244,390,226,382,217,391,216,379,200],'#ffe1d9');
 c.lineJoin=c.lineCap='round';
 c.fillStyle='#ff7890';c.beginPath();c.ellipse(400,211,21,12,.22,0,Math.PI*2);c.fill();
 for(let i=0;i<3;i++)line(c,394+9*i,204,388+9*i,215,'#ce274b',3.5);
 // Scrunched eye and a tight, wavering mouth replace the racing grin.
 poly(c,[375,165,426,192,386,200,407,190],'#240d22');
 line(c,411,228,418,224,'#53132d',5);
 line(c,418,224,425,231,'#53132d',5);
 line(c,425,231,433,227,'#53132d',5);
 const dy=reduced?0:Math.min(1,(.92-damageLeft)*4)*26;
 c.translate(0,dy);
 c.beginPath();c.moveTo(317,110);c.bezierCurveTo(309,131,277,156,303,171);
 c.bezierCurveTo(334,187,344,150,317,110);c.fillStyle='#76deff';c.fill();
 c.strokeStyle='#321530';c.lineWidth=6;c.stroke();
 line(c,307,145,303,154,'#fff',7);
 c.restore()
 }
 function debris(dt){const im=images.barrier;if(!im)return;
 for(const fx of shatters){fx.age+=dt;const u=cap(fx.age/(fx.boost?.53:.32),0,1);if(u>=1)continue;const o=fx.o,solid=o.w*worldScale(),hh=o.h*heightScale(),ww=Math.max(solid+Math.min(32,w*.075),((Array.from(o.label||'').length)*12.65+2)/.61);
 const left=fx.x-(ww-solid)*.5,top=fx.y-hh,ox=left+ww*.5,oy=top+hh*.52,alpha=Math.min(1,(1-u)*3);
 // Every shard contains the corresponding piece of the actual sign and lettering, not confetti substituted for it.
 c.save();c.globalAlpha=alpha;for(let j=0;j<6;j++){const col=j%3,row=(j/3)|0,phase=j*2.15+.3;
 const x0=ww*col/3,x1=ww*(col+1)/3,y0=hh*row*.5,y1=hh*(row+1)*.5,midX=(x0+x1)*.5,midY=(y0+y1)*.5;
 const lean=(v)=>v>0&&v<ww?(row?1:-1)*ww*.045:0;
 const dx=!fx.boost?(col-1)*10*u:reduced?(col-1)*u*7:(col-1)*(56+16*Math.cos(phase))*u-24*u,dy=reduced?0:!fx.boost?36*u*u:(row-.7)*51*u-43*Math.sin(u*Math.PI)+25*u*u;
 c.save();c.translate(left+midX+dx,top+midY+dy);c.rotate((reduced?.10:fx.boost?1.6:.32)*Math.sin(phase)*u);c.scale(1-.18*u,1-.18*u);c.translate(-midX,-midY);
 c.beginPath();c.moveTo(x0+lean(x0),y0);c.lineTo(x1+lean(x1),y0);c.lineTo(x1-lean(x1),y1+.5);c.lineTo(x0-lean(x0),y1+.5);c.closePath();c.clip();c.drawImage(im,0,0,ww,hh);label(o,0,hh,ww,hh);c.restore()}
 if(fx.boost&&!reduced){
 const r=12+u*68;
 c.lineWidth=5*(1-u)+1;c.strokeStyle='#91ffff';c.beginPath();c.ellipse(ox,oy,r,r*.76,0,0,Math.PI*2);c.stroke();
 for(let n=0;n<14;n++){
 const a=n*Math.PI/7,dx=Math.cos(a),dy=Math.sin(a)*.76,len=(n%2?23:14)*(1-u);
 const tint=n%2?'#fff596':'#79ffff';
 line(c,ox+dx*r,oy+dy*r,ox+dx*(r+len),oy+dy*(r+len),tint,3*(1-u)+.8);
 if(n%2)flake(ox+dx*(r+len+7),oy+dy*(r+len+7),8*(1-u),a+u,tint)
 }}
 c.restore()}
 while(shatters.length&&shatters[0].age>=.53)shatters.shift()}
 function pickupArt(){
 if(!pickup)return;
 const age=S.time-pickup.time;
 if(age>=.8||mode!=='race'){pickup=null;return}
 const t=cap(age/.58,0,1),u=t*t*(3-2*t),p=S.player;
 const tx=playerX(),ty=roadY(p.lanePos)-altitude(p.height)-riderWidth(p,true)*.55;
 const x=reduced?tx:mix(pickup.x,tx,u),y=reduced?ty:mix(pickup.y,ty,u)-Math.sin(Math.PI*t)*Math.min(96,h*.13);
 const size=cap(w*.042,13,22)*(reduced?1:1+.22*Math.sin(t*Math.PI));
 c.save();c.globalAlpha=cap((.8-age)/.22,0,1);
 heart(x,y,size+3,0,'#fff9e1');heart(x,y,size,0,'#ff287e');
 heart(x-size*.32,y-size*.37,size*.24,-.3,'#ffbedc');
 if(!reduced)for(let j=0;j<6;j++){
 const a=j*Math.PI/3+age*2,r=size*(1.45+Math.max(0,age-.58)*8);
 flake(x+Math.cos(a)*r,y+Math.sin(a)*r,4,age,'#fff3a6')}
 c.restore()
 }
 function damageFeedback(dt){
 if(damageLeft<=0)return;
 const p=S.player,age=.92-damageLeft,sz=riderWidth(p,true);
 damageLeft=Math.max(0,damageLeft-dt);
 if(p.crashLeft>0||mode!=='race'||p.danger&&!p.airBroken)return;
 const px=cap(w*.043,14,21),bw=px*6.2,bh=px*2.05;
 const x=Math.min(w-bw-8,playerX()+sz*.24);
 const y=cap(roadY(p.lanePos)-altitude(p.height)-sz*.72-bh,h*.21,h*.75-bh);
 c.save();c.globalAlpha=Math.min(1,damageLeft/.16);
 c.translate(x,y+bh);
 if(!reduced){const pop=1-.24*Math.exp(-age*18)*Math.cos(age*26);c.scale(pop,pop)}
 c.beginPath();c.roundRect(0,-bh,bw,bh,bh*.47);
 c.fillStyle='#fff6f9';c.strokeStyle='#63163f';c.lineWidth=px*.15;c.fill();c.stroke();
 poly(c,[px*.78,-px*.22,px*.4,px*.47,px*1.85,-px*.09],'#fff6f9');
 line(c,px*.78,-px*.12,px*.4,px*.47,'#63163f',px*.15);
 line(c,px*.4,px*.47,px*1.85,0,'#63163f',px*.15);
 inkText('ひゃっ…！',bw*.51,-bh*.50,px,'#b12060',900);
 c.restore()
 }
 function spawnBreakBurst(perfect){
 if(reduced)return;
 const p=S.player,sz=riderWidth(p,true),ox=playerX(),oy=roadY(p.lanePos)-altitude(p.height)-sz*.46;
 const n=perfect?28:18,cols=perfect?['#ffffff','#fff3a6','#ff5fa2','#82fff6','#ffc66d','#ff9bd0']:['#ffffff','#fff4c4','#82fff6','#ff88be'];
 for(let i=0;i<n;i++){
  const a=i*(Math.PI*2/n)+(i%3)*.17,spd=sz*(1.35+(i%5)*.48)*(perfect?1.22:1),life=.38+(i%4)*.085;
  breakBurst.push({x:ox+Math.cos(a)*sz*.12,y:oy+Math.sin(a)*sz*.09,vx:Math.cos(a)*spd-sz*.55,vy:Math.sin(a)*spd*.82-sz*.18,life,max:life,sz:(perfect?5.2:4.1)+(i%4)*2.1,kind:i%4===0?'heart':i%3===0?'dot':'star',rot:a,spin:(i%2?1:-1)*(5+i%4),col:cols[i%cols.length]});
 }
 if(breakBurst.length>48)breakBurst.splice(0,breakBurst.length-48);
 }
 function airBrake(dt){const p=S.player,sz=riderWidth(p,true),x=playerX(),y=roadY(p.lanePos)-altitude(p.height)-sz*.45;
 const invSparkle=mode==='race'&&!p.crashLeft&&(p.invuln>0||p.landInvuln>0||(!p.grounded&&p.airBoost));
 if(invSparkle&&!reduced&&dt>0){
  sparkleTick-=dt;
  if(sparkleTick<=0){
   const isRecovery=p.invuln>0,heavy=isRecovery||p.landInvuln>0||p.airBroken;
   sparkleTick=heavy?.026:.040;
   const cnt=heavy?3:2,cols=isRecovery?['#ffffff','#9cfff8','#fff2a8','#ff86c4']:['#ffffff','#fff1a8','#ff72b2','#84fff4'];
   for(let k=0;k<cnt;k++){
    const phase=(S.time*19+k*2.3+sparkleTrail.length*.7);
    const ox=x+(Math.cos(phase)*.44-.12)*sz,oy=y+(Math.sin(phase*1.3)*.42)*sz,life=.36+(k%2)*.14;
    sparkleTrail.push({x:ox,y:oy,vx:-sz*(1.35+k*.35),vy:(Math.sin(phase*2.1)-.25)*sz*.38,life,max:life,sz:(heavy?4.5:3.5)+(k%3)*1.8,kind:(heavy&&k===0&&Math.floor(S.time*20)%2===0)?'heart':'star',rot:phase,col:cols[(sparkleTrail.length+k)%cols.length]});
   }
   if(sparkleTrail.length>56)sparkleTrail.splice(0,sparkleTrail.length-56);
  }
 }
 if(sparkleTrail.length){
  c.save();c.globalCompositeOperation='lighter';
  for(const s of sparkleTrail){
   s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;
   if(s.life<=0)continue;
   const f=cap(s.life/s.max,0,1),tw=.45+.55*Math.abs(Math.sin(s.life*26+s.rot));
   c.globalAlpha=f*tw*.95;
   const cur=s.sz*(.45+.75*f);
   if(s.kind==='heart')heart(s.x,s.y,cur*.82,Math.sin(s.life*9)*.4,s.col);
   else flake(s.x,s.y,cur,s.rot+s.life*5,s.col);
  }
  c.restore();sparkleTrail=sparkleTrail.filter(s=>s.life>0);
 }
 if(mode==='race'&&!p.crashLeft&&((!p.grounded&&p.airBoost)||p.landInvuln>0)&&!reduced){
 const v=cap((p.speed-49)/31,0,1),lf=p.grounded?cap(p.landInvuln/.35,0,1):1;if(v>.05){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=(.34+.58*v)*lf;for(let j=0;j<7;j++){const f=(p.x*.031+j*.154)%1;
 const yy=y+sz*(j%2?-.54-j*.026:.44+j*.024),xx=x+sz*(.68-f*1.12);line(c,xx,yy,xx+sz*(.18+.22*f),yy-(j%2?1.2:-1.2),j%3===0?'#88fff4':j%2?'#ffe6a7':'#ff75b2',j%3?1.5:3)}c.restore()}}
 if(breakBurst.length){
  c.save();c.globalCompositeOperation='lighter';
  for(const b of breakBurst){
   b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=Math.exp(-dt*2.4);b.vy=b.vy*Math.exp(-dt*2.2)+sz*.45*dt;b.rot+=b.spin*dt;b.life-=dt;
   if(b.life<=0)continue;
   const f=cap(b.life/b.max,0,1),tw=.55+.45*Math.abs(Math.sin(b.life*28+b.rot)),cur=b.sz*(.35+.85*Math.sin(Math.min(1,(1-f)*3.5)*Math.PI*.5))*f;
   c.globalAlpha=cap(f*1.6,0,1)*tw;
   if(b.kind==='heart')heart(b.x,b.y,cur*.9,Math.sin(b.rot)*.45,b.col);
   else if(b.kind==='dot'){c.fillStyle=b.col;c.beginPath();c.arc(b.x,b.y,Math.max(1.5,cur*.45),0,Math.PI*2);c.fill()}
   else flake(b.x,b.y,cur*1.15,b.rot,b.col);
  }
  c.restore();breakBurst=breakBurst.filter(b=>b.life>0);
 }
 if(breakFx<=0)return;
 const u=1-breakFx,perf=breakPerfect,scaleMul=perf?1.24:1.0,r=sz*(.36+.88*Math.sin(Math.min(1,u*1.35)*Math.PI*.5))*scaleMul;
 c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
 // 1. Initial starburst flash + giant 4-point cross glints on the break snap.
 if(u<.34){
  const fl=1-u/.34,fl2=fl*fl;
  c.globalAlpha=.48*fl2;c.fillStyle=perf?'#fff4c2':'#d4fffc';
  c.beginPath();c.ellipse(x,y,sz*(.88+.35*u)*scaleMul,sz*(.66+.25*u)*scaleMul,0,0,Math.PI*2);c.fill();
  c.globalAlpha=.88*fl;
  flake(x,y,sz*(.92+.42*u)*scaleMul,u*.55,perf?'#fff9d6':'#e6ffff');
  if(perf&&!reduced)flake(x,y,sz*(.66+.38*u),Math.PI*.25-u*.7,'#ff66ab');
 }
 // 2. Layered expanding shock rings + fast spinning light arcs.
 const ringCols=perf?['#ffffff','#ff599e','#ffe17d','#7efdf2']:['#ffffff','#7efdf2','#ff86bc'];
 for(let i=0;i<(reduced?2:ringCols.length);i++){
  const delay=i*.09,ru=cap((u-delay)/(1-delay),0,1);if(ru<=0)continue;
  const rr=sz*(.32+(.78+i*.16)*Math.sin(ru*Math.PI*.5))*scaleMul;
  c.globalAlpha=cap((1-ru)*1.35,0,1)*(i===0?.92:.78);
  c.strokeStyle=ringCols[i];c.lineWidth=(perf?5.2:4.0)*(1-ru)+.9;
  c.beginPath();c.ellipse(x,y,rr,rr*.66,-.16,0,Math.PI*2);c.stroke();
 }
 for(let i=0;i<(reduced?2:4);i++){
  c.globalAlpha=cap(breakFx*1.5,0,1)*.92;
  c.strokeStyle=['#fff7d5','#ff529a','#ffd870','#7efdf2'][i];c.lineWidth=(4.2-i*.5)*breakFx+.9;
  const start=i*1.57+u*2.8;c.beginPath();c.ellipse(x,y,r*(.76+i*.06),r*.52,-.19,start,start+1.35);c.stroke();
 }
 // 3. Radial speed-slash rays bursting outward.
 if(!reduced&&u<.68){
  const rf=1-u/.68,rays=perf?16:12;
  for(let j=0;j<rays;j++){
   const a=j*(Math.PI*2/rays)+.18,r0=sz*(.28+.32*u)*scaleMul,r1=r0+sz*(.30+(j%3)*.14)*rf*scaleMul;
   c.globalAlpha=.88*rf;
   line(c,x+Math.cos(a)*r0,y+Math.sin(a)*r0*.72,x+Math.cos(a)*r1,y+Math.sin(a)*r1*.72,j%3===0?'#ffffff':j%2?'#ff70b0':'#82fff6',j%2?2.4:3.4);
  }
 }
 c.restore();
 // 4. Snappy celebratory callout pop above/beside Milk.
 if(!reduced&&u<.88){
  const popU=cap(u/.16,0,1),popScale=popU<.65?mix(.55,1.22,1-Math.pow(1-popU/.65,3)):mix(1.22,1,(popU-.65)/.35);
  const fade=u>.58?cap((.88-u)/.30,0,1):1,txt=perf?'PERFECT!!':'BREAK!';
  const tx=cap(x+sz*.38,w*.22,w*.78),ty=cap(y-sz*.42-u*sz*.26,28,h*.72);
  const fs=cap(w*(perf?.062:.052),18,28);
  c.save();c.globalAlpha=fade;c.translate(tx,ty);c.rotate(-.09);c.scale(popScale,popScale);
  c.font='950 italic '+fs+'px system-ui,"Hiragino Kaku Gothic ProN",sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  c.lineWidth=6;c.strokeStyle=perf?'#5d1038':'#143344';c.strokeText(txt,0,0);
  c.lineWidth=2.5;c.strokeStyle='#ffffff';c.strokeText(txt,0,0);
  c.fillStyle=perf?'#ffe57f':'#92fff8';c.fillText(txt,0,0);
  c.restore();
 }
 breakFx=Math.max(0,breakFx-dt*(perf?1.45:1.75));
 }
 function angerTransition(){if(mode!=='anger'){return}const u=angerAge;
 // Hold the fifth lit socket before an ink cut wipes into the furious-Milk story CG.
 const z=cap((u-.18)/.52,0,1),s=reduced?z:z*z*(3-2*z);
 ui.wipe.style.opacity=reduced?String(s):'1';ui.wipe.style.setProperty?.('--travel',String(reduced?0:-131+131*s)+'%');
 if(u>=.69)ui.wipe.dataset.closed='yes'
 }
 // Anchor the reaction cue directly above Milk so it follows the bike through jumps and crashes.
 let guideKind='',guideSince=-1,guideKick=0;
 function reactionGuide(nearRadio,dt){
 const p=S.player,down=p.crashLeft>0;
 const show=mode==='race'&&(down||(!p.grounded&&p.danger&&!p.airBroken));
 if(!show){guideKind='';guideSince=-1;guideKick=0;el.dataset.highAir=nearRadio?'yes':'no';return}
 const art=down?images.push:images.tap;
 if(!art){el.dataset.highAir=nearRadio?'yes':'no';return}
 const kind=down?'push':'tap';
 if(guideKind!==kind){guideKind=kind;guideSince=S.time;guideKick=0}
 const age=Math.max(0,S.time-guideSince);
 guideKick=Math.max(0,guideKick-(dt||0)*6.5);
 const aspect=art.naturalWidth/art.naturalHeight;
 const safeTop=Math.max(6,h*.012);
 const margin=Math.max(8,w*.03);
 const bike=riderWidth(p,true);
 const maxW=down?Math.min(w*.60,Math.max(bike*2.05,186),280):Math.min(w*.44,Math.max(bike*1.38,136),210);
 const sh=Math.min(maxW/aspect,h*(down?.125:.15));
 const sw=sh*aspect;
 const cy=roadY(p.lanePos)-altitude(p.height);
 const crown=cy-bike*(down?.80:.86);
 const gap=Math.max(4,bike*.04);
 const x=cap(playerX()-sw*.5,margin,w-margin-sw);
 const maxY=Math.max(safeTop,h*(h/w<1.05?.82:.84)-sh);
 const y=cap(crown-gap-sh,safeTop,maxY);
 const fanEl=ui.fan.parentElement,fanBottom=Math.max(h*.04,fanEl?.offsetTop||0)+(fanEl?.offsetHeight||52)+6;
 el.dataset.highAir=nearRadio||y<fanBottom?'yes':'no';
 let sc=1,bobY=0,rot=0,alpha=1;
 if(!reduced){
  const intro=cap(age/.14,0,1);
  const pop=intro<.65?mix(.82,1.07,1-Math.pow(1-intro/.65,3)):mix(1.07,1,(intro-.65)/.35);
  alpha=mix(.35,1,cap(age/.06,0,1));
  if(down){
   const wave=Math.abs(Math.sin(age*17.5)),kick=Math.sin(Math.min(1,guideKick)*Math.PI);
   sc=pop*(1+.035*wave+.11*kick);
   bobY=-wave*3.5-kick*7;
   rot=Math.sin(age*17.5)*.024+(guideKick>0?Math.sin(age*45)*.035*guideKick:0);
  }else{
   const beat=Math.sin(age*13);
   sc=pop*(1+.042*beat);
   bobY=-Math.abs(beat)*3.5;
   rot=beat*.032;
  }
 }
 const maxFitW=w-margin*2,maxFitH=Math.max(0,h*(h/w<1.05?.82:.84)-safeTop);
 const dw=Math.min(sw*sc,maxFitW,maxFitH*aspect),dh=dw/aspect;
 const dx=cap(x+(sw-dw)*.5,margin,w-margin-dw);
 const dy=cap(y+(sh-dh)*.5+bobY,safeTop,Math.max(safeTop,h*(h/w<1.05?.82:.84)-dh));
 if(dw>0){
  c.save();c.globalAlpha=alpha;
  if(rot){const rcx=dx+dw*.5,rcy=dy+dh*.5;c.translate(rcx,rcy);c.rotate(rot);c.translate(-rcx,-rcy)}
  c.drawImage(art,dx,dy,dw,dh);c.restore()
 }
 }
 function entrance(){entranceWidth=0;if(mode!=='race'||activeStage<2)return;const t=S.time-stageAt;if(t<0||t>=1.06)return;
 const im=images['entrance'+activeStage];if(!im)return;
 // Both racelines and the fan feed are protected. The engine puts a clear runway at each entrance.
 const p=S.player,r=S.rival;if(!p.grounded||!r.grounded||p.crashLeft>0||p.danger&&!p.airBroken)return;
 const fanEl=$('.cr-fan'),safeTop=Math.max(h*.04,fanEl.offsetTop||0)+(fanEl.offsetHeight||48)+7;
 const crown=(rider,me)=>roadY(rider.lanePos)-altitude(rider.height)-riderWidth(rider,me)*.98-7;
 const floor=Math.min(horizon()-6,crown(p,true),crown(r,false)),open=floor-safeTop;
 if(open<18)return;const sw=Math.min(w*.84,348,(open-2)*im.naturalWidth/im.naturalHeight),sh=sw*im.naturalHeight/im.naturalWidth;
 entranceWidth=sw;
 const fade=Math.min(1,t/.10,(1.06-t)/.19),cx=(w-sw)*.5,cy=safeTop+(open-sh)*.48;
 if(reduced){c.save();c.globalAlpha=cap(fade,0,1);c.drawImage(im,cx,cy,sw,sh);c.restore();return}
 // Inertia belongs to the title art only. Clip its entrance/exit to the safe sky pocket.
 const rise=cap(t/.25,0,1),tail=cap((t-.82)/.24,0,1),recoil=rise<.72?(1-Math.pow(1-rise/.72,3))*1.065:1+.065*(1-(rise-.72)/.28);
 const dx=sw*((1-recoil)*(activeStage===3?.36:.28)-tail*tail*.32),dy=(1-rise)*5-tail*tail*9;
 c.save();c.beginPath();c.rect(4,safeTop,w-8,open);c.clip();c.globalAlpha=cap(fade,0,1);
 if(rise<1&&activeStage===3){const jj=(1-rise)*.35;c.save();c.globalAlpha=jj;line(c,cx+sw*.16,cy+sh*.85,cx+sw*.89,cy+sh*.72,'#ffadce',3);c.restore()}
 // A trailing sheared edge trims the departure without sending the plate across the rider.
 if(tail>0){const clipRight=cx+sw*(1.16-tail*1.26);c.beginPath();c.moveTo(0,safeTop);c.lineTo(clipRight+sw*.16,safeTop);c.lineTo(clipRight-sw*.035,safeTop+open);c.lineTo(0,safeTop+open);c.closePath();c.clip()}
 c.drawImage(im,cx+dx,cy+dy,sw,sh);c.restore()
 }
 function finishArt(){if(mode!=='finish'||finishAge<.98)return;const t=cap((finishAge-.98)/.48,0,1),won=!!finishResult?.won;const left=0;c.save();c.globalAlpha=t;
 const selected=won?images.win:images.lose;if(selected){cover(c,selected,left,0,w,h,.52,.38)}else{cover(c,images.course,left,0,w,h,.5,.5)}
 c.fillStyle=gradient(h*.55,h,'rgba(14,16,26,0)','#141521');c.fillRect(0,h*.55,w,h*.45);
 const stamp=images.stamp;
 if(won&&stamp){const pop=reduced?1:1+.13*Math.sin(Math.min(1,t)*Math.PI),sw=Math.min(w*.8*pop,h*.2*stamp.naturalWidth/stamp.naturalHeight),sh=sw*stamp.naturalHeight/stamp.naturalWidth;c.drawImage(stamp,left+(w-sw)/2,h*.76,sw,sh);}
 else{inkText(won?'１位':'２位',left+w*.5,h*.84,cap(w*.13,36,64),PAPER,950,'center');}
 if(won&&!reduced)for(let i=0;i<28;i++){const px=(i*61.7+Math.sin(i+finishAge*1.2)*15)%w,py=((i*67+finishAge*(31+i%4*13))%(h*.73));c.save();c.translate(px,py);c.rotate(finishAge+i);c.fillStyle=i%3===0?PINK:i%3===1?GOLD:'#faeacc';c.fillRect(-1,-3,2+(i%3),5+i%4);c.restore()}
 c.restore();ui.cue.style.opacity=String(1-t);el.querySelector('.cr-fan').style.opacity=String(1-t);el.querySelector('.cr-bottom').style.opacity=String(1-t)
 }
 function stamps(){if((mode!=='countdown'&&!(mode==='race'&&S.time<goUntil))||countIndex<0)return;if(mode==='race')countBeat=S.time;
 const key=countdown[countIndex][2],im=images[key];if(!im)return;
 const frac=cap(countBeat/countdown[countIndex][1],0,1),pop=reduced?1:1+Math.max(0,.19-frac)*.55;
 const bandH=h*.235,iw=Math.min(w*(key==='ready'?.72:key==='go'?.64:.33)*pop,bandH*im.naturalWidth/im.naturalHeight),ih=iw*im.naturalHeight/im.naturalWidth;
 const cy=h*.375;const a=frac>.91?cap((1-frac)/.09,.05,1):1;c.save();c.globalAlpha=a;c.drawImage(im,(w-iw)/2,cy-ih*.5,iw,ih);c.restore();
 if(key==='ready'&&images.title){const ti=images.title,tw=Math.min(w*.50,h*.16*ti.naturalWidth/ti.naturalHeight),th=tw*ti.naturalHeight/ti.naturalWidth;c.drawImage(ti,(w-tw)/2,h*.17,tw,th)}
 }
 function draw(dt){el.dataset.phase=mode;if(mode==='anger'&&gaugeLevel!==5)stats();tickEffects(dt);c.setTransform(dpr,0,0,dpr,0,0);c.save();
 stage();localHills=(S.objects||[]).filter(o=>o.type==='ramp'&&o.x<S.player.x+61&&o.landingX+o.landingW>S.player.x-36);
 const hero=S.player;const upperBound=roadY(hero.lanePos)-altitude(hero.height)-riderWidth(hero,true)*.98;
 const nearRadio=mode==='race'&&!hero.grounded&&upperBound<Math.max(h*.04,24)+70;
 const list=S.objects||[],pl=S.player,rv=S.rival;
 for(let i=0;i<3;i++){for(const o of list){if(o.lane!==i)continue;if(o.type==='ramp'||(o.x>=pl.x-Math.max(39,o.w+21)&&o.x<=pl.x+105))item(o)}
 effectsAt(i);jetTrail(pl,i);const riders=[{r:rv,me:false},{r:pl,me:true}].filter(z=>Math.round(z.r.lanePos)===i).sort((a,b)=>a.r.lanePos-b.r.lanePos||a.me-b.me);for(const z of riders){
 if(!z.me&&rv.crashReason==='ram'&&rv.crashLeft>0)continue;
 sprite(z.r,z.me)}}
 // The tumbling rival must remain visible when both bikes occupy one lane.
 if(rv.crashReason==='ram'&&rv.crashLeft>0)sprite(rv,false);
 const decorativeDt=mode==='anger'?Math.max(0,angerAge-lastAngerDraw):dt;if(mode==='anger')lastAngerDraw=angerAge;debris(decorativeDt);pickupArt();damageFeedback(decorativeDt);airBrake(dt);particles(dt);c.restore();entrance();reactionGuide(nearRadio,dt);stamps();

 if(pulseAge>.38&&mode==='race'){c.save();c.globalAlpha=cap((pulseAge-.38)/.2,0,1);c.translate(w*.06,h*.326);c.transform(1,0,-.12,1,0,0);c.font='950 italic '+cap(w*.052,17,27)+'px system-ui';c.textAlign='left';c.lineWidth=4;c.strokeStyle=INK;c.strokeText(pulseText,0,0);c.fillStyle='#ffe9a5';c.fillText(pulseText,0,0);c.restore()}
 if(mode==='loading'){c.fillStyle='#151521b0';c.fillRect(0,0,w,h);inkText('コース中継を接続中…',w*.5,h*.45,15,PAPER,800)}
 finishArt();angerTransition();angerBump=Math.max(0,angerBump-decorativeDt*4.2);ui.anger.style.transform=reduced?'none':'scale('+((1+.055*Math.sin(angerBump*Math.PI)).toFixed(3))+')';landPulse=Math.max(0,landPulse-dt*3);hitPulse=Math.max(0,hitPulse-dt*2.1);cut=Math.max(0,cut-dt);pulseAge=Math.max(0,pulseAge-dt*.9)
 }
 function frame(now){if(dead||delivered)return;
 if(blocked()){clearControls();inactiveDrive();last=0;fic=g.requestAnimationFrame(frame);return}
 const dt=last?Math.min(.10,Math.max(0,(now-last)/1000)):0;last=now;
 if(!broken){update(dt);if(dead||delivered)return;nextUi-=dt;if(nextUi<=0){stats();nextUi=.09}draw(mode==='anger'?0:dt)}
 fic=g.requestAnimationFrame(frame)
 }
 function destroy(){if(dead)return;inactiveDrive();dead=true;ribbon.length=0;activeFx.length=0;breakBurst.length=0;sparkleTrail.length=0;clearControls();g.cancelAnimationFrame(fic);abort.abort();ro?.disconnect();mq?.removeEventListener?.('change',onMotion);for(const im of imgTasks){im.onload=null;im.onerror=null}dust.length=0;el.remove()}
 function pause(reason='host'){reasons.add(reason);clearControls();inactiveDrive();last=0}
 function resume(reason='host'){reasons.delete(reason);last=0}
 function snapshot(){const boundaries=bounds(),age=activeStage>1?S.time-stageAt:-1,pickups=boundaries.slice(1,-1).map((metres,i)=>({stage:i+2,metres,x:mapX(metres),remaining:metres-S.player.x,approach:cap((30-metres+S.player.x)/30,0,1)})),visibleGate=pickups.find(a=>a.remaining<=30&&a.x>=-w*.22&&a.x<=w+w*.12)||null;
 return{mode,transition:{age,gate:visibleGate,wipe:age>=0?cap(age/(reduced?.18:.55),0,1):0,logo:age>=0?cap(age/1.06,0,1):0,reduced},stage:activeStage,stageBounds:bounds().slice(),stageEntranceWidth:entranceWidth,stageEntrance:mode==='race'&&activeStage>1&&S.time-stageAt<1.06,controls:{device:controlMode,accelerating:!!S.player.airBoost,input:{...lastInput},pitch:S.player.pitch,guide:[ui.foot.textContent,ui.laneHelp.textContent,ui.tiltHelp.textContent],grounded:S.player.grounded,grade:landingGrade,crashLeft:S.player.crashLeft||0,danger:!!S.player.danger,slipLeft:S.player.slipLeft||0},anger:S.anger||0,maxAnger:S.maxAnger||5,reason:S.reason||finishResult?.reason||null,paused:blocked(),time:S.time,distance:S.player.x,length:S.distance,lane:S.player.lane,position:S.player.x>=S.rival.x?1:2,countdown:countIndex>=0?countdown[countIndex][0]:null,won:finishResult?.won??null,art:Object.keys(images),finished:delivered,jump:S.player.grounded?null:{super:!!S.player.superAir,height:S.player.height,vy:S.player.vy},presentation:{riderWidth:riderWidth(S.player,true),worldPx:worldScale(),heightPx:heightScale(),playerX:playerX(),horizon:horizon(),roadOffset:S.player.x*worldScale(),panoramaOffset:skyOffset(),landmarkX:mapX(200),lane0:roadY(0),lane1:roadY(1),lane2:roadY(2),fx:activeFx.length}}}
 stats();draw(0);fic=g.requestAnimationFrame(frame);return{pause,resume,destroy,teardown:destroy,snapshot,element:el}
 }
 g.CommentRace=Object.freeze({mount});
})(window);
