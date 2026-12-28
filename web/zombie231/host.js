(function(w){'use strict';
// Deliberately registered AFTER the canonical story signature to retain every old save.
// Only the existing hidden QA jump launches this independently; no chapter 4 storyline edits.
w.addZombie231Debug=packs=>{if(packs[5]?.states)packs[5].states['zombie231-preview']={mode:'room',cut:false,zombie231:true,section:'zombie231-preview',music:'commentBattle',art:'work221-screen',artAlt:'第5章独立ゲーム検証',line:'',speaker:''};};
const RADIO=w.Zombie327Comms,VOICE=RADIO.voices;
// Approved AivisSpeech 阿井田茂 voice; supplied takes already use the chosen 1.1× rate.
const VOICE_ENABLED=true;
 // Once the burst illustration has completely faded, retain three seconds
 // of true silence in the final mission's existing, foreground-only clock.
 const FINAL_SILENCE339=3;
const SE={
 shot:['audio/decision48/answer-hit.mp3',.68,.15],rapid:['audio/work218/shift-3.mp3',.72,.12,1.05],spread:['audio/decision48/answer-hit.mp3',.82,.22],heavy:['audio/decision48/answer-hit.mp3',.87,.25],
 hit:['part3/survival/sound/guard-mix256.mp3',.48,.18],down:['audio/decision48/answer-hit.mp3',.80,.25],burst:['part3/survival/shatter-mix12-mix256.mp3',.72,.34],
 drum:['part3/survival/shatter-mix12-mix256.mp3',.95,.52],epicDrum:['audio/zombie238/drum-impact.mp3',.91,.98],epicBlast:['audio/zombie238/heavy-impact.mp3',.86,.61],barrier:['audio/decision48/answer-hit.mp3',.86,.22],pierce:['part3/survival/sound/skill.mp3',.72,.20],crateHit:['part3/survival/sound/guard-mix256.mp3',.67,.14],crateBreak:['part3/survival/shatter-mix12-mix256.mp3',.92,.46],equip:['part3/race/assets/perfect197.wav',.80,.54],heal:['part3/musou/assets/audio/heart-pop-mix256.mp3',1,.38],healAccent:['part3/survival/sound/heart-mix256.mp3',.90,.34],damage:['part3/survival/sound/hit.mp3',.87,.32],
 stage:['part3/survival/sound/phase-mix256.mp3',.84,.52],warning:['part3/musou/assets/audio/approach-horn156.mp3',.85,1.4],clear:['part3/survival/sound/phase-mix256.mp3',.91,.62],lose:['audio/outcome78/game-over.mp3',.70,1.2]
};
w.makeZombie231Host=({game,isMuted,audioContext,syncMusic,stopMusic,onExit,finalMission=false})=>{
 const root=document.createElement('section');root.id='zombie231';root.tabIndex=0;root.setAttribute('aria-label',(finalMission?'第7章 最終決戦。指定区画の感染者を排除。':'感染区画排除作戦。')+'左右フリックで隣のレーン、タップで指定のレーンへ移動、攻撃は自動。数字がゼロになるまで武器箱と敵を撃つ。箱を撃ち壊して強化、バリケードを撃ち壊すと3耐久のガード、回復箱を撃ち壊すとライフ回復。');root.setAttribute('role','application');
 const cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');let o=document.createElement('output');o.setAttribute('aria-live','polite');o.textContent='読み込み中';root.append(cv,o);game.append(root);root.dataset.voiceSuppressed=VOICE_ENABLED?'no':'yes';root.dataset.voicePlaying='no';
 const draw=w.Zombie231Draw.create(cv,matchMedia('(prefers-reduced-motion: reduce)').matches);
 const engine=w.Zombie231.create(ev),s=engine.state;let alive=true,ready=false,last=0,raf=0,held=null,gesture=null,terminalPress=false,paused0=false,ctx0=null,bank=new Map(),playing=new Set(),media=new Set(),soundAt={},lastSync=-999,endMusic=false,away=false;
 let terminalExited=false;
 const leave=()=>{if(!alive||terminalExited)return;terminalExited=true;onExit?.(s.phase);};
 let loadFailed=false,loadTicket=0,voiceNode=null,voiceMedia=null,voiceTicket=0;const voiceBank=new Map();
 const radio=RADIO.create({duration:k=>voiceBank.get(k)?.duration||RADIO.lines[k][2],onCue:c=>{draw.setRadio(c);root.dataset.radioCue=c.key;root.dataset.radioSpeaker=c.speaker;o.textContent=c.speaker+'：'+c.line;say(c.key);},onClear:()=>{stopVoice();draw.setRadio(null);root.dataset.radioCue='';root.dataset.radioSpeaker='';}});
 const paused=()=>away||document.hidden||!!document.querySelector('#qa-settings-panel')?.open;
 function prime(){const ctx=audioContext?.();if(!ctx||!alive||!ready)return;if(ctx.state==='suspended')ctx.resume().catch(()=>{});if(ctx===ctx0)return;ctx0=ctx;const loads=new Map();const decode=u=>{if(!loads.has(u))loads.set(u,fetch(u).then(r=>r.ok?r.arrayBuffer():null).then(b=>b&&ctx.decodeAudioData(b)).catch(()=>null));return loads.get(u);};for(let [k,[u]] of Object.entries(SE))decode(u).then(b=>{if(alive&&ctx===ctx0&&b)bank.set(k,b);});
  if(VOICE_ENABLED)for(let [k,u] of Object.entries(VOICE))decode(u).then(b=>{if(alive&&ctx===ctx0&&b)voiceBank.set(k,b);});}
 function stopVoice(){voiceTicket++;if(voiceNode){try{voiceNode.stop()}catch{}voiceNode=null;}if(voiceMedia){voiceMedia.pause();voiceMedia=null;}root.dataset.voicePlaying='no';}
 function say(k){if(!VOICE_ENABLED||!alive||paused()||isMuted?.()||!VOICE[k])return;stopVoice();const ticket=voiceTicket,b=voiceBank.get(k);root.dataset.voiceCue=k;root.dataset.voicePlaying='no';
  const finished=()=>{if(ticket===voiceTicket){voiceNode=voiceMedia=null;root.dataset.voicePlaying='no';}};
  if(ctx0?.state==='running'&&b){const n=ctx0.createBufferSource(),g=ctx0.createGain();n.buffer=b;n.playbackRate.value=1.0;g.gain.value=.95;n.connect(g);g.connect(ctx0.destination);voiceNode=n;n.onended=()=>{try{g.disconnect()}catch{}finished();};try{n.start();root.dataset.voicePlaying='yes';}catch{finished();}}
  else{const a=new Audio(VOICE[k]);voiceMedia=a;a.preload='auto';a.volume=.95;a.playbackRate=1.0;try{a.preservesPitch=true;}catch{}a.onended=finished;a.onerror=finished;a.play().then(()=>{if(ticket===voiceTicket&&alive){root.dataset.voicePlaying='yes';}else a.pause();}).catch(finished);}}
 function play(k,rate=1,vol=1,gap=.09){if(!alive||paused()||isMuted?.()||s.t-(soundAt[k]??-99)<gap)return;
  const v=SE[k],b=bank.get(k);if(!v)return;
  if(!['stage','warning','clear','equip','crateBreak','damage','lose','barrier','hit','epicDrum','epicBlast','heal','healAccent'].includes(k)&&playing.size+media.size>=8)return;
  soundAt[k]=s.t;
  if(ctx0?.state==='running'&&b){const n=ctx0.createBufferSource(),g=ctx0.createGain();n.buffer=b;n.playbackRate.value=rate;g.gain.value=Math.min(1,v[1]*vol);n.connect(g);g.connect(ctx0.destination);playing.add(n);
    n.onended=()=>{playing.delete(n);try{g.disconnect()}catch{}};try{n.start(0,v[3]||0);n.stop(ctx0.currentTime+Math.min(v[2],Math.max(.01,(b.duration-(v[3]||0))/rate)+.01))}catch{playing.delete(n);}
  }else{let a=new Audio(v[0]);a.volume=Math.min(1,v[1]*vol);a.playbackRate=rate;media.add(a);let finish=()=>{if(media.delete(a)){a.onended=a.onerror=null;a.pause();}};a.onended=a.onerror=finish;if(v[3]){try{a.currentTime=v[3]}catch{a.addEventListener('loadedmetadata',()=>{try{a.currentTime=v[3]}catch{}},{once:true});}}a.play().then(()=>{if(!alive||!media.has(a)||paused()||isMuted?.())a.pause();}).catch(finish);setTimeout(finish,v[2]*1000);}
  root.dataset.sound=k;
 }
 function mute(){stopVoice();for(let n of playing)try{n.stop()}catch{}playing.clear();for(let a of media){a.onended=a.onerror=null;a.pause();}media.clear();}
 function ev(k,d){
   draw.ev(k,d);radio.event(k,d);root.dataset.action=k;
   if(k==='ready'){play('stage',1.08,.80,.6);o.textContent='感染区画01　商店街';}
   if(k==='fire'){let kind=['shot','rapid','spread','heavy'][d.weapon],rate=[1.18,1.0,.88,.75][d.weapon],vol=[1,.75,.86,.70][d.weapon];play(kind,rate,vol,[.18,.13,.22,.20][d.weapon]);}
   if(k==='hit'&&d.source==='bullet')play('hit',1.05,.64,.12);
   if(k==='drumBlast'){play('epicDrum',1,1,.16);root.dataset.lastExplosion='drum';root.dataset.explosionTargets=d.targets;o.textContent='ドラム大爆発！ 全レーン';}
   if(k==='barrierBreak'){play('barrier',.88,1,.22);play('crateBreak',1.05,.78,.22);o.textContent='障害物破壊';}
   if(k==='guardEquip'){play('equip',1.08,1,.36);o.textContent='第'+(d.lane+1)+'レーンにバリケード設置　耐久 '+d.guard;}
   if(k==='guardHit'){play('barrier',.74,1,.10);play('hit',.88,.9,.10);o.textContent='第'+(d.lane+1)+'レーン　ガード成功　残り '+d.guard;}
   if(k==='guardShatter'){play('drum',1.05,.78,.20);o.textContent='バリケードが壊れた';}
   if(k==='propHit')play('crateHit',.92,.75,.12);
   if(k==='pierce')play('pierce',1.1,.62,.14);
   if(k==='caseHit'){play('crateHit',1.2+.1*(1-d.hp/d.maxHp),.82,.10);}
   if(k==='caseBreak'){play('crateBreak',.89,1,.22);o.textContent='武器箱破壊';}
   if(k==='kill'&&!d.explosive){play('down',Math.max(.8,1.03+(Math.min(4,d.chain)-1)*.045),d.type==='brute'?1:.72,.11);if(d.chain>=4)play('burst',1.18,.62,.19);}
   if(k==='blast'){play('epicBlast',1,1,.19);root.dataset.lastExplosion='heavy';root.dataset.explosionTargets=d.targets;}
   if(k==='blastResult'&&d.killed>=3){root.dataset.explosionKills=d.killed;o.textContent='爆発で '+d.killed+' 体撃破！';}
   if(k==='upgrade'){play('equip',1.02,1,.36);o.textContent=w.Zombie231.WEAPONS[s.weapon].name+'に強化';}
   if(k==='heal'){play('heal',1.0,1,.25);play('healAccent',1.02,.85,.25);o.textContent=d.amount?'ライフ '+d.amount+' 回復':'ライフ最大';root.dataset.lastHeal=d.amount;}
   if(k==='damage'){play('damage',.77,1,.21);o.textContent='感染者接近！ 残りライフ'+s.hp;}
   if(k==='stageClear'){play('clear',.89,.92,.45);o.textContent='エリアクリア';}
   if(k==='stage'){play('stage',1.13,.94,.45);o.textContent='ステージ'+(s.stage+1)+' '+w.Zombie231.NAMES[s.stage];}
   if(k==='eliteArrival'){play('warning',1.12,.66,.6);o.textContent='強化感染体接近！ 別レーンへ';}
   if(k==='bossWarning'){play('warning',.88,1,.6);o.textContent='DANGER '+(d.name||'ボス')+' 接近';}
   if(k==='bossDanger'){play('warning',1.09,.88,.80);o.textContent=d.safe>=0?'危険な'+d.lanes.length+'レーン！ 第'+(d.safe+1)+'レーンへ回避':'突進注意！ 別のレーンへ';}
   if(k==='armorHit')play('barrier',1.08,.70,.13);
   if(k==='armorBreak'){play('epicBlast',.90,1,.18);play('crateBreak',.83,1,.20);o.textContent='装甲破壊！ 弱点露出';}
   if(k==='bossKnockback')play('hit',d.reason==='hit'?.80:.65,.83,.28);
   if(k==='bossWeak'){play('equip',1.04,.78,.35);o.textContent='弱点露出！ 今が攻撃のチャンス';}
   if(k==='bossEvade'){play('healAccent',1.08,.85,.22);o.textContent='回避成功！';}
   if(k==='bossLaunch')play('epicBlast',1.08,.48,.36);
   if(k==='bossImpact')play(d.action==='groundBurst'?'epicDrum':'epicBlast',1.04,.82,.13);
   if(k==='boss'){if(d.stage<2){play('damage',.72,.62,.20);o.textContent=(d.name||'ボス')+' 出現';}}
   if(k==='finalIntro'){play('warning',.72,1,.10);play('epicDrum',.80,1,.06);o.textContent='FINAL BOSS 巨大変異体';root.dataset.finalCinematic='intro';}
   if(k==='finalIntroEnd'){root.dataset.finalCinematic='battle';o.textContent='巨大変異体 出現';}
   if(k==='finalCharge'){mute();cancel();endMusic=true;stopMusic?.();play('warning',.58,.78,.06);root.dataset.finalCinematic='charge';o.textContent='巨大変異体が不穏に輝く';}
   if(k==='finalDetonation'){mute();cancel();if(!endMusic){endMusic=true;stopMusic?.();}play('epicDrum',.80,1,.01);play('epicBlast',.72,1,.01);root.dataset.finalCinematic='blast';o.textContent='爆発がおじさんを巻き込む';}
   if(k==='bossDown'&&!d.final){play('epicDrum',.83,1,.12);o.textContent='ボス大爆発';}
   if(k==='bossDetonation'){root.dataset.bossBlastKills=d.killed;if(!d.final)o.textContent='ボス撃破　残敵全滅 '+d.killed+'体';}
   if(k==='victory'){mute();cancel();if(!endMusic){endMusic=true;stopMusic?.();}root.dataset.finalCinematic='black';o.textContent='暗転';}
   if(k==='lose'){stopVoice();endMusic=true;stopMusic?.();play('damage',.68,1,.01);o.textContent='暗転';}
 }
 // A horizontal flick moves exactly one lane once; a tap selects a lane.
 // Never interpret a pointer-down in a different lane as a move before the gesture is known.
 function select(e){const b=cv.getBoundingClientRect(),p=(e.clientX-b.left)/Math.max(1,b.width);engine.lane(Math.floor(Math.min(.999,Math.max(0,p))*3));}
 function down(e){if(!alive||held!==null||e.button>0||e.isPrimary===false||paused())return;if(!ready){if(loadFailed)startLoad(true);e.preventDefault();return;}held=e.pointerId;gesture={x:e.clientX,y:e.clientY,from:s.lane,flicked:false,vertical:false};terminalPress=false;if(['finalIntro','finalDying','finalBlast','won','lost'].includes(s.phase)){held=null;gesture=null;e.preventDefault();return;}
  prime();if(!endMusic)syncMusic?.();try{root.setPointerCapture(held)}catch{}e.preventDefault();}
 function classify(e){if(!gesture||gesture.flicked||gesture.vertical)return;let dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
  if(Math.abs(dx)>=24&&Math.abs(dx)>=Math.abs(dy)*1.25){gesture.flicked=true;engine.lane(gesture.from+Math.sign(dx));}
  else if(Math.abs(dy)>=27&&Math.abs(dy)>Math.abs(dx)*1.25)gesture.vertical=true;}
 function move(e){if(held===e.pointerId&&!terminalPress&&!paused()){classify(e);e.preventDefault();}}
 function up(e){if(held!==e.pointerId)return;let finish=terminalPress;if(!finish&&!paused()&&gesture){classify(e);if(!gesture.flicked&&!gesture.vertical&&Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)<24)select(e);}held=null;gesture=null;terminalPress=false;if(finish)leave();e.preventDefault();}
 function cancel(){held=null;gesture=null;terminalPress=false;}
 function keyboard(e){if(!alive||paused())return;if(!ready){if(loadFailed&&['Enter','Space'].includes(e.code)){e.preventDefault();startLoad(true);}return;}if(['finalIntro','finalDying','finalBlast','won','lost'].includes(s.phase))return;if(/^(?:ArrowLeft|ArrowRight|KeyA|KeyD)$/.test(e.code)){e.preventDefault();engine.lane(s.lane+(e.code==='ArrowLeft'||e.code==='KeyA'?-1:1));prime();if(!endMusic)syncMusic?.();}}
 root.addEventListener('pointerdown',down);root.addEventListener('pointermove',move);root.addEventListener('pointerup',up);root.addEventListener('pointercancel',cancel);root.addEventListener('lostpointercapture',cancel);
 document.addEventListener('keydown',keyboard);const ro=new ResizeObserver(()=>{draw.resize();if(ready)draw.render(engine)});ro.observe(cv);
 function vis(){last=0;if(paused()){cancel();mute();if(!endMusic)syncMusic?.();}else if(!endMusic){prime();syncMusic?.();}}
 const hide=()=>{away=true;vis();},show=()=>{away=false;vis();};
 document.addEventListener('visibilitychange',vis);w.addEventListener('pagehide',hide);w.addEventListener('pageshow',show);
 function frame(t){
  if(!alive)return;let dt=last?Math.min(.16,Math.max(0,(t-last)/1000)):0;last=t;
  const p=paused();if(p!==paused0){paused0=p;last=0;dt=0;root.dataset.paused=p?'yes':'no';if(p){mute();cancel();if(!endMusic)syncMusic?.();}else if(!endMusic){prime();syncMusic?.();} }
  if(ready&&!p){
   engine.advance(dt);radio.tick(s.t);draw.render(engine);
   if(!endMusic&&s.t-lastSync>.7){lastSync=s.t;syncMusic?.();}
   if(!endMusic&&['won','lost'].includes(s.phase)&&s.phaseT>.35){endMusic=true;stopMusic?.();}
   // Preserve the explosion CG and its fade. Only the real final-mission
   // victory holds the fully dark screen; no result, voice, or early tap can
   // consume this beat. engine.advance runs only on foreground frames.
   const winHold=finalMission&&s.finalCaught?FINAL_SILENCE339:.12;
   if((s.phase==='won'&&s.phaseT>=winHold)||(s.phase==='lost'&&s.phaseT>=1.25)){leave();if(!alive)return;}
   Object.assign(root.dataset,{phase:s.phase,stage:s.stage+1,clock:s.t.toFixed(3),stageClock:s.stageT.toFixed(2),hp:s.hp,guard:s.guard,guardLanes:s.guards.join(','),guardsCollected:s.guardsCollected,guardBlocks:s.guardBlocks,guardDamage:s.guardDamage,lane:s.lane+1,weapon:s.weapon+1,kills:s.kills,shots:s.shots,hits:s.hits,breaches:s.breaches,upgrades:s.upgrades,boxesBroken:s.boxesBroken,boxHits:s.boxHits,drumsBroken:s.drumsBroken,barriersBroken:s.barriersBroken,pierceHits:s.pierceHits,bossesKilled:s.bossesKilled,bossType:s.bossType||'',bossHP:s.bossHP,bossArmor:s.bossArmor,bossWeak:s.bossWeakUntil>s.t?'yes':'no',bossDodges:s.bossDodges,bossAttackHits:s.bossAttackHits,bossKnockbacks:s.bossKnockbacks,dangerLanes:s.dangerLanes.join(','),safeLane:s.safeLane,phaseClock:s.phaseT.toFixed(3),facing:s.facing,faceScale:s.faceScale.toFixed(3),heals:s.heals,boss:s.bossSeen?(s.bossDead?'defeated':'active'):'none',enemies:engine.enemies.length});
  }else if(!ready){let ctx=cv.getContext('2d');ctx.setTransform(cv.width/390,0,0,cv.height/draw.height,0,0);ctx.fillStyle='#151e25';ctx.fillRect(0,0,390,draw.height);ctx.fillStyle='#eab972';ctx.font='900 17px system-ui,sans-serif';ctx.textAlign='center';const count=w.Zombie231Draw.progress();ctx.fillText(loadFailed?'通信を確認して画面をタップで再試行':'戦闘準備  '+count+' / '+w.Zombie231Draw.total(),195,draw.height/2);
   ctx.fillStyle='#384047';ctx.fillRect(102,draw.height/2+20,186,4);ctx.fillStyle='#eab972';ctx.fillRect(102,draw.height/2+20,186*count/w.Zombie231Draw.total(),4);}
  raf=requestAnimationFrame(frame);
 }
 function startLoad(retry=false){const ticket=++loadTicket;loadFailed=false;root.dataset.loadState='loading';o.textContent='戦闘準備中';
  w.Zombie231Draw.preload(retry).then(()=>{if(!alive||ticket!==loadTicket)return;
    ready=true;last=0;root.dataset.loaded=w.Zombie231Draw.progress();root.dataset.loadState='playing';o.textContent='左右フリック・レーンタップ、武器箱は撃ち壊して強化';
    w.Zombie231Draw.stream();try{prime()}catch{}
  }).catch(()=>{if(!alive||ticket!==loadTicket)return;loadFailed=true;root.dataset.loadState='retry';o.textContent='画像を読み込めませんでした。通信を確認して画面をタップで再試行';});
 }
 startLoad();raf=requestAnimationFrame(frame);
 return {stopAudio:mute,destroy(){if(!alive)return;alive=false;cancelAnimationFrame(raf);mute();ro.disconnect();document.removeEventListener('keydown',keyboard);document.removeEventListener('visibilitychange',vis);w.removeEventListener('pagehide',hide);w.removeEventListener('pageshow',show);cv.width=cv.height=1;root.remove();}};
};
})(window);
