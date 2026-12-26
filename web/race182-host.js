/* Scoped host for race audio and lifecycle. No new controls or story mutations. */
(()=>{
 'use strict';
 const soundMap={
  slip:['part3/race/assets/skid197.wav',.72],
  breakEarly:['part3/race/assets/tap197.wav',.72],
  breakPerfect:['part3/race/assets/perfect197.wav',.82],
  ready:['part3/musou/assets/audio/count-ready.mp3',.82],
  '3':['part3/musou/assets/audio/count-3.mp3',.82],
  '2':['part3/musou/assets/audio/count-2.mp3',.82],
  '1':['part3/musou/assets/audio/count-1.mp3',.82],
  go:['part3/musou/assets/audio/count-go.mp3',.90],
  launch:['part3/survival/sound/slash-mix256.mp3',.68],
  superLaunch:['part3/survival/sound/phase-mix256.mp3',.83],
  land:['part3/survival/sound/hit.mp3',.66],
  superLand:['audio/decision48/answer-hit.mp3',.65],
  hit:['part3/musou/assets/audio/glass.mp3',.67],
  koDebris:['audio/heart97/monument-shatter97.mp3',.54],
  overheat:['part3/survival/sound/charged-mix256.mp3',.58],
  pass:['part3/survival/sound/guard-mix256.mp3',.41],
  boost:['part3/race/assets/boost.mp3',.60],
  finish:['audio/round74/start-up76.mp3',.84],
  // The second/final round stings are previously adopted recordings from Rino.
  // They punctuate a moving race: no new countdown, score, or voice playback.
  stageTwo:['audio/round74/second.mp3',.49],
  stageThree:['audio/round74/fate.mp3',.56],
  danger:['part3/musou/assets/audio/approach-horn156.mp3',.46],
  pop:['part3/musou/assets/audio/heart-pop-mix256.mp3',.84],
  select:['audio/decision48/selected.mp3',.50],
  lift:['part3/survival/sound/skill.mp3',.79],
  loss:['audio/outcome78/game-over.mp3',.61]
 };
 // Only these event names are consumed; no new sounds, platform synth or music mixing.
 // Aliases share decoded source buffers: each unique recording is fetched once.
 const aliases={wheelie:'pop',bumpClear:'pass',lane:'launch',perfectLand:'superLand',roughLand:'land',recover:'lift',mash:'select',rivalCrash:'hit',rivalRam:'koDebris',ramCrack:'superLand',ramWake:'launch',pass:'lift',heart:'pop',smash:'hit',comment:'land',angerMax:'land',finalLand:'superLand',finalShine:'lift',stageSweep:'launch'};
 const soundKey=key=>aliases[key]||key;
 // Vary the performance of the same adopted recordings, not the soundtrack or voices.
 // Danger is part of the recorded boss horn, not a generated sine/beep; one short
 // swell per airborne alert. Skid stretches the noise/whoosh rather than playing
 // a success ding. Local operation and opponent cues have different weights.
 const mix={wheelie:[.92,1.08],bumpClear:[.96,1.13],lane:[.82,1.29],launch:[.84,.97],mash:[.29,1.25],recover:[.76,1.15],rivalCrash:[.40,.86],rivalRam:[.54,1.04],ramCrack:[.62,.91],ramWake:[.31,1.20],pass:[.68,1.21],roughLand:[.73,.83],perfectLand:[.50,1],heart:[.78,1.08],smash:[.76,1.22],comment:[.86,.66],angerMax:[.94,.53],finalLand:[.61,.97],finalShine:[.23,1.09],stageSweep:[.84,1.03]};
 const excerpt={rivalRam:[0,.44],ramCrack:[.010,.30],ramWake:[.018,.19],danger:[.21,.52],mash:[.005,.12],smash:[.01,.35],comment:[0,.19],angerMax:[0,.19],finalShine:[.013,.212],stageSweep:[0,.113]};
 const ranks={stageTwo:70,stageThree:70,finalLand:80,angerMax:105,breakPerfect:92,breakEarly:86,heart:89,smash:79,comment:76,ready:95,'3':95,'2':95,'1':95,go:95,finish:100,loss:100,hit:88,slip:81,danger:83,superLand:77,perfectLand:75,roughLand:73,land:71,recover:78,superLaunch:68,launch:64,rivalCrash:66,rivalRam:97,bumpClear:61,wheelie:43,lane:30,pass:52,mash:50};
 const holds={stageTwo:315,stageThree:360,finalLand:230,angerMax:490,breakPerfect:200,breakEarly:115,heart:230,smash:155,comment:120,ready:1,'3':1,'2':1,'1':1,go:270,finish:380,loss:380,hit:165,danger:210,slip:170,superLand:225,perfectLand:175,roughLand:130,land:100,recover:195,superLaunch:150,launch:85,rivalCrash:125,rivalRam:445,bumpClear:95,wheelie:65,lane:60,pass:110,mash:52};
 const coolMs={finalLand:1800,breakEarly:150,breakPerfect:180,heart:300,smash:90,comment:95,wheelie:130,bumpClear:150,lane:105,danger:620,mash:85,slip:390,rivalCrash:320,rivalRam:440,recover:460,pass:580};
 const warm=new Map(), decoded=new Map(), decoding=new Map();let fxContext;
 let engineLoop=null;
  function loopBody(src){
   if(engineLoop)return engineLoop;
   if(!src?.getChannelData||!fxContext?.createBuffer)return null;
   const rate=src.sampleRate,wave=src.getChannelData(0),start=Math.round(.353*rate),end=Math.min(wave.length,Math.round(.879*rate)),blend=Math.round(.072*rate),n=end-start-blend;
   if(n<blend*2)return null;
   const out=fxContext.createBuffer(1,n,rate),dst=out.getChannelData(0);
   // The tails differ in level. Match local RMS gently rather than compressing
   // the game bus. All spectral detail and irregularities are from the recording.
   const prof=new Float32Array(end-start),win=Math.round(.05*rate),prefix=new Float64Array(end-start+1);
   for(let i=0;i<prof.length;i++)prefix[i+1]=prefix[i]+wave[start+i]*wave[start+i];
   for(let i=0;i<prof.length;i++){const a=Math.max(0,i-win),b=Math.min(prof.length,i+win+1);prof[i]=wave[start+i]*Math.max(.67,Math.min(1.16,.205/Math.sqrt((prefix[b]-prefix[a])/(b-a)+1e-8)));}
   for(let i=0;i<n;i++){
    let v=prof[i+blend];if(i>=n-blend){const q=i-(n-blend),a=(q+.5)/blend*Math.PI/2;v=v*Math.cos(a)+prof[q]*Math.sin(a);}
    dst[i]=v;
   }
   return engineLoop=out;
  }
 function warmMotorBody(buffer){
  if(engineLoop||!buffer?.getChannelData)return;
  const run=()=>{try{loopBody(buffer);}catch{}};
  if(typeof window.requestIdleCallback==='function')window.requestIdleCallback(run,{timeout:350});
  else if(typeof setTimeout==='function')setTimeout(run,0);else run();
 }
 function unlock(){
  const Engine=window.AudioContext||window.webkitAudioContext;if(!Engine)return;
  try{fxContext??=new Engine();if(fxContext.state!=='running')fxContext.resume().catch(()=>{});}catch{}
 }
 window.unlockRace182=unlock;
 function prepareBuffer(key){
  if(!fxContext||decoded.has(key)||decoding.has(key))return;
  const context=fxContext;
  const job=fetch(soundMap[key][0]).then(r=>{if(!r.ok)throw Error('Race SFX unavailable');return r.arrayBuffer();}).then(b=>context.decodeAudioData(b)).then(b=>{if(context===fxContext){decoded.set(key,b);if(key==='boost')warmMotorBody(b);}}).catch(()=>{}).finally(()=>decoding.delete(key));
  decoding.set(key,job);
 }
 function warmCue(key){
  prepareBuffer(key);
  if(warm.has(key)||typeof Audio!=='function')return;
  const [src,volume]=soundMap[key],clip=new Audio(src);
  clip.preload='auto';clip.volume=volume;warm.set(key,clip);
 }
 window.prewarmRace182=()=>{
  if(typeof Audio!=='function'||navigator.connection?.saveData||/^(?:slow-)?2g$/.test(navigator.connection?.effectiveType||''))return;
  unlock();for(const key of Object.keys(soundMap))warmCue(key);
  for(const name of ['rider183','rival','skyline184','asphalt184','cutin184','ramp184','barrier184','boost184']){const a=new Image();a.src='part3/race/assets/race-'+name+'.webp';}
 };
 window.makeRace182Host=({game,isMuted,syncMusic,onAngerMax,onFinish,onError,onInterStory})=>{
  if(!game?.ownerDocument||typeof window.CommentRace?.mount!=='function')return null;
  const doc=game.ownerDocument, w=doc.defaultView;
  const host=doc.createElement('div');host.id='comment-race182';
  host.setAttribute('aria-label','コメントレース');host.setAttribute('role','region');
  host.style.cssText='position:absolute;inset:0;z-index:10;overflow:hidden;isolation:isolate;touch-action:none;';
  game.append(host);
  const active=new Map(), cooling=new Map();
  const bank=new Map();for(const key of Object.keys(soundMap)){warmCue(key);const clip=warm.get(key);if(clip)bank.set(key,clip);}warm.clear();
  let interlude=null,courseStage=1,accentTimer=null,race=null,destroyed=false,angerFrozen=false,paused=false,parked=false,observer,impactUntil=0,playingKey=null,queued=null,queueTicket=0;const nodes=new Set(),mediaClean=new Map();
  function stopCues(){if(accentTimer!==null){clearTimeout(accentTimer);accentTimer=null;}queued=null;++queueTicket;playingKey=null;impactUntil=0;for(const fn of mediaClean.values())fn();mediaClean.clear();for(const a of active.values()){a.pause();try{a.currentTime=0;}catch{}}active.clear();for(const n of nodes){try{n.stop();n.disconnect();}catch{}}nodes.clear();}

  // The motor is not a synthesized oscillator, a one-shot or a music gain.
  // Re-use the approved mono motorcycle take. Its 1.12s is a start and tail:
  // loop only the open throttle body, with a short equal-power seam and gentle
  // level matching so holding still doesn't repeatedly sound like restarting.
  let motor=null,nextMotorTry=0,lastMotorAt=0;
  const sat=n=>Math.max(0,Math.min(1,n));
  function stopMotor(){const old=motor;motor=null;lastMotorAt=0;if(!old)return;
   if(old.clip){old.clip.pause();old.clip.loop=false;try{old.clip.currentTime=0;}catch{}return;}
   try{old.src.stop();old.src.disconnect();old.gain.disconnect();}catch{}
  }
  function smooth(param,value,seconds){const t=fxContext.currentTime;
   if(typeof param.setTargetAtTime==='function'){param.cancelScheduledValues(t);param.setTargetAtTime(value,t,seconds);}else param.value=value;
  }
  function drive(d){
   if(!d?.racing||destroyed||angerFrozen||paused||externalPause()||isMuted?.()||d.disabled){stopMotor();return;}
   const speed=Math.max(0,Number(d.speed)||0),top=Math.max(47,Number(d.maxSpeed)||80.4);
   // RPM follows actual speed. Takeoff accelerates automatically; an attitude
   // break never switches off engine thrust. One recorded loop across both states.
   const airBoost=!!(d.airborne&&d.turbo);
   const extra=sat((speed-46.8)/(top-46.8)),v=sat(speed/46.8);
   const rpm=airBoost?1.39+.44*extra:1.00+.25*v+.11*extra;
   const level=airBoost?.302+.044*extra:.255+.022*v;
   const now=performance.now();if(!motor&&now<nextMotorTry)return;
   const b=decoded.get('boost');
   if(!b&&fxContext&&!decoding.has('boost')&&now>=nextMotorTry){prepareBuffer('boost');nextMotorTry=now+800;}
   if(engineLoop&&fxContext?.state==='running'&&motor?.clip)stopMotor();
   if(!motor&&engineLoop&&fxContext?.state==='running'){
    try{const loop=engineLoop;if(loop){
     const src=fxContext.createBufferSource(),gain=fxContext.createGain();src.buffer=loop;src.loop=true;src.playbackRate.value=rpm;gain.gain.value=0;
     src.connect(gain);gain.connect(fxContext.destination);src.start();motor={src,gain,rate:0,level:0};
    }}catch{}
   }
   if(!motor&&typeof Audio==='function'){
    const clip=bank.get('boost')||new Audio(soundMap.boost[0]);const obj={clip,rate:0,level:0};
    try{clip.loop=true;clip.preservesPitch=false;clip.webkitPreservesPitch=false;clip.playbackRate=rpm;clip.volume=level;
     if(clip.readyState>=1)clip.currentTime=.353;motor=obj;clip.play().catch(()=>{if(motor===obj){stopMotor();nextMotorTry=performance.now()+800;}});
    }catch{stopMotor();nextMotorTry=now+800;return;}
   }
   if(!motor)return;
   const m=motor,dt=lastMotorAt?Math.min(.12,Math.max(.001,(now-lastMotorAt)/1000)):.04;lastMotorAt=now;
   if(m.src){
    if(Math.abs(rpm-m.rate)>.006){smooth(m.src.playbackRate,rpm,airBoost?.029:.052);m.rate=rpm;}
    if(Math.abs(level-m.level)>.003){smooth(m.gain.gain,level,.027);m.level=level;}
   }else{
    // Media-only fallback uses the same uninterrupted middle stretch. Never
    // issue play() every frame; in particular it would restart in mobile Safari.
    const c=m.clip;if(c.readyState>=1&&(c.currentTime<.345||c.currentTime>=.877)){try{c.currentTime=.353;}catch{}}
    const a=1-Math.exp(-dt/.055);try{c.playbackRate+=(rpm-c.playbackRate)*a;c.volume+=(level-c.volume)*a;}catch{}
   }
  }
  // Non-competing receipt lane. Reuse the already-warm, recorded heart pop;
  // a course cue cannot eat/shut off this 126 ms acquisition transient.
  let receiptStage=0,receiptStop=null;
  function stopReceipt(){const release=receiptStop;receiptStop=null;release?.()}
  function collectHeart(e){
   if(destroyed||angerFrozen||externalPause()||isMuted?.()||e?.rider!=='player'||!Number.isInteger(e.stage)||e.stage<1||e.stage>3||e.stage<=receiptStage)return;
   receiptStage=e.stage;stopReceipt();const sample='pop',gainLevel=.86,rate=1.10,b=decoded.get(sample);
   if(b&&fxContext?.state==='running'){try{
    const src=fxContext.createBufferSource(),level=fxContext.createGain();src.buffer=b;src.playbackRate.value=rate;level.gain.value=gainLevel;src.connect(level);level.connect(fxContext.destination);
    const release=()=>{try{src.stop()}catch{}},ended=()=>{if(receiptStop===release)receiptStop=null;src.disconnect();level.disconnect()};receiptStop=release;src.onended=ended;src.start(0);return;
   }catch{receiptStop=null}}
   if(typeof Audio!=='function')return;const a=new Audio(soundMap[sample][0]);a.volume=gainLevel;a.playbackRate=rate;
   const release=()=>{a.pause();a.onended=a.onerror=null},end=()=>{if(receiptStop===release)receiptStop=null};receiptStop=release;a.onended=a.onerror=end;a.play().catch(end)
  }
  function stopAudio(){stopReceipt();stopMotor();stopCues();}
  const externalPause=()=>parked||doc.hidden||!!doc.querySelector('dialog[open]');
  function settle(){
   const next=externalPause();interlude?.setPaused?.(next);
   if(!angerFrozen)syncMusic?.();
   if(next!==paused){paused=next;if(next){stopAudio();race?.pause?.('host');}else {unlock();race?.resume?.('host');}}
  }
  function cue(key,detail){
   // Actual throttle/boost is continuously rendered by drive, never layered with the old one-shot.
   if(destroyed)return;
   if(key==='angerMax'){
    // Critical game-state callback even if audio is muted, suspended, or absent.
    // Reject other effects and never let visibility recovery restart race music.
    if(angerFrozen)return;angerFrozen=true;stopAudio();
    try{onAngerMax?.(detail);}catch(error){window.qaAudioLog82?.('怒りMAX時の楽曲停止',{message:String(error)});}
    if(!externalPause()&&!isMuted?.())playOne('angerMax');return;
   }
   if(angerFrozen||key==='boost')return;
   if(key==='heart'){collectHeart(detail);return}
   if(key==='stage'){
    const incoming=detail?.stage;
    if((incoming!==2&&incoming!==3)||incoming<=courseStage||detail?.rider==='rival')return;
    courseStage=incoming;key=incoming===3?'stageThree':'stageTwo';
   }
   if(key==='break')key=detail?.perfect?'breakPerfect':'breakEarly';
   if(key==='comment'&&detail?.rider==='rival')return;
   if(key==='finish'&&detail?.won===false)key='loss';
   if(key==='pass'&&(detail?.ahead===false||detail?.rider==='rival'))return;
   if(key==='crash'&&detail?.rider==='rival')key='rivalCrash';
   if(key==='rivalCrash'&&detail?.reason==='ram')key='rivalRam';
   if(key==='recoverTap')key='mash';
   if(key==='bump'){if(!detail?.cleared)return;key='bumpClear';}
   if(key==='land'&&detail?.grade==='slip')key='slip';
   // The engine emits the landing and its tumble in one tick; give the
   // tumble exactly one existing collision sound, never a landing flourish.
   if(key==='land'&&detail?.grade==='crash')return;
   if(key==='crash')key='hit';
   if(detail?.super&&key==='launch')key='superLaunch';
   // A safe or rough touchdown is a dry thud. Only a manually aligned landing
   // gets the established impact accent; a regular ramp uses the softer take.
   else if(key==='land'&&detail?.grade==='perfect'){
    key=courseStage===3&&detail.final===true&&detail.rider!=='rival'?'finalLand':detail.super?'superLand':'perfectLand';
   }
   else if(key==='land'&&detail?.grade==='rough')key='roughLand';
   else if(key==='land'&&!detail?.grade&&detail?.super)key='superLand';
   if(destroyed||externalPause()||isMuted?.()||!Object.hasOwn(ranks,key))return;
   // A takeoff, lane shift, contact, slide and finish can arrive in one step.
   // Select one audible event before touching the audio device, irrespective of their order.
   if(key==='finish'||key==='loss'||['ready','3','2','1','go'].includes(key)){queued=null;++queueTicket;playOne(key);return;}
   if(queued){if(ranks[key]>ranks[queued])queued=key;return;}
   queued=key;const ticket=++queueTicket;
   Promise.resolve().then(()=>{if(ticket!==queueTicket||!queued)return;const picked=queued;queued=null;playOne(picked);});
  }
  function playOne(key){
   if(destroyed||(angerFrozen&&key!=='angerMax')||externalPause()||isMuted?.())return;
   const now=performance.now();
   if(cooling.has(key)&&now-cooling.get(key)<(coolMs[key]||115))return;
   if(playingKey&&(active.size||nodes.size)){
    const instant=key==='finish'||key==='loss'||['ready','3','2','1','go'].includes(key);
    if(!instant&&now<impactUntil&&ranks[key]<=ranks[playingKey])return;
   }
   stopCues();cooling.set(key,now);playingKey=key;impactUntil=now+(holds[key]||0);
   if((key==='stageTwo'||key==='stageThree')&&typeof setTimeout==='function'){
    // One gate event = one joined gesture. The render's logo reaches its
    // slight overshoot at +180ms. Place the existing recorded stings early
    // enough for their attacks, not the silent start of their MP3s, to land
    // on that frame (second: ~70ms attack; fate: ~20ms first accent).
    playRecording('stageSweep');
    accentTimer=setTimeout(()=>{accentTimer=null;
     if(playingKey===key&&!destroyed&&!angerFrozen&&!externalPause()&&!isMuted?.())playRecording(key);
    },key==='stageTwo'?110:160);
    return;
   }
   playRecording(key);
   if(key==='rivalRam'&&typeof setTimeout==='function'){
    // First the adopted break/shards sample, then a body hit and the pass-by tail.
    // This single tracked chain cancels cleanly on menu, hidden tab, goal or anger.
    const valid=()=>playingKey==='rivalRam'&&!destroyed&&!angerFrozen&&!externalPause()&&!isMuted?.();
    accentTimer=setTimeout(()=>{accentTimer=null;if(!valid())return;playRecording('ramCrack');
     accentTimer=setTimeout(()=>{accentTimer=null;if(valid())playRecording('ramWake')},153);
    },65);
   }
   if(key==='finalLand'&&typeof setTimeout==='function'){
    // Only a perfect in the actual last stadium jump earns this second note.
    // Let the tire's transient speak first. The quieter sparkle is canceled
    // by the very next action, finish, pause, mute, or anger story transition.
    accentTimer=setTimeout(()=>{accentTimer=null;
     if(playingKey==='finalLand'&&!destroyed&&!angerFrozen&&!externalPause()&&!isMuted?.())playRecording('finalShine');
    },175);
   }
  }
  function playRecording(key){
   const sample=soundKey(key),volume=mix[key]?.[0]??soundMap[sample][1],rate=mix[key]?.[1]||1,cut=excerpt[key];
   const buffer=decoded.get(sample);
   if(buffer&&fxContext?.state==='running'){
    try{const node=fxContext.createBufferSource(),gain=fxContext.createGain();node.buffer=buffer;if(node.playbackRate)node.playbackRate.value=rate;gain.gain.value=volume;node.connect(gain);gain.connect(fxContext.destination);nodes.add(node);node.onended=()=>{nodes.delete(node);node.disconnect();gain.disconnect();};
      if(cut){const onset=fxContext.currentTime,dur=cut[1]/rate;if(gain.gain.setValueAtTime){gain.gain.setValueAtTime(0,onset);gain.gain.linearRampToValueAtTime(volume,onset+.009);gain.gain.setValueAtTime(volume,onset+dur-.025);gain.gain.linearRampToValueAtTime(0,onset+dur);}node.start(0,cut[0],cut[1]);}
      else node.start();return;}catch{}
   }
   if(typeof Audio!=='function')return;
   const old=active.get(key);if(old){old.pause();active.delete(key);}
   const src=soundMap[sample][0], clip=bank.get(sample)||new Audio(src);
   clip.volume=volume;try{clip.playbackRate=rate;clip.preservesPitch=false;clip.currentTime=cut?.[0]||0;}catch{}active.set(key,clip);
   let tailTimer;const detach=()=>{if(tailTimer)clearTimeout(tailTimer);clip.removeEventListener('ended',clean);clip.removeEventListener('error',clean);};
   const clean=()=>{if(mediaClean.get(clip)!==detach)return;detach();mediaClean.delete(clip);if(active.get(key)===clip)active.delete(key);};
   mediaClean.set(clip,detach);clip.addEventListener('ended',clean,{once:true});clip.addEventListener('error',clean,{once:true});
   clip.play().then(()=>{if(cut&&mediaClean.get(clip)===detach&&typeof setTimeout==='function')tailTimer=setTimeout(()=>{if(mediaClean.get(clip)!==detach)return;clip.pause();clean();},Math.round(cut[1]/rate*1000));}).catch(clean);
  }
  const park=()=>{parked=true;settle();};const unpark=()=>{parked=false;settle();};
  function teardown(){
   if(destroyed)return;destroyed=true;
   observer?.disconnect();doc.removeEventListener('visibilitychange',settle);
   w?.removeEventListener('pagehide',park);w?.removeEventListener('pageshow',unpark);doc.removeEventListener('freeze',park);doc.removeEventListener('resume',unpark);
   interlude?.destroy?.();interlude=null;stopAudio();race?.destroy?.();host.remove();
  }
  try{
   race=window.CommentRace.mount({host,assetBase:'part3/race/assets/',seed:182,
    isPaused:externalPause,onCue:cue,onDrive:drive,
    onInterStory(info){
     stopReceipt();stopMotor();
     const done=()=>{interlude=null;if(destroyed)return;syncMusic?.();info.resume?.();};
     if(window.Race182Interstory?.show){interlude=window.Race182Interstory.show({host,stage:info.stage,lead:info.lead,initiallyPaused:externalPause(),isMuted,onDone:done});}
     else if(onInterStory)onInterStory({...info,onDone:done});
     else done();
    },
    onFinish(result){if(!destroyed){teardown();onFinish(result);}},
    onError(error){window.qaAudioLog82?.('コメントレース読み込み失敗',{message:String(error)});teardown();onError?.(error);}
   });
  }catch(e){teardown();throw e;}
  if(typeof MutationObserver==='function'){
   observer=new MutationObserver(settle);observer.observe(game,{attributes:true,subtree:true,attributeFilter:['open']});
  }
  doc.addEventListener('visibilitychange',settle);w?.addEventListener('pagehide',park);w?.addEventListener('pageshow',unpark);doc.addEventListener('freeze',park);doc.addEventListener('resume',unpark);
  settle();
  return {destroy:teardown,stopAudio,snapshot(){return race?.snapshot?.();},
   debugInterstory(stage){
    if(destroyed||!window.Race182Interstory?.show)return false;
    stopMotor();race?.pause?.('interstory');
    interlude?.destroy?.();interlude=window.Race182Interstory.show({host,stage,lead:1,initiallyPaused:externalPause(),isMuted,onDone(){
      interlude=null;
      if(destroyed)return;syncMusic?.();race?.resumeDebugInterstory?.(stage);
    }});
    return true;
   }};
 };
})();
