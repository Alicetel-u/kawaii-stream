(function(w){'use strict';
w.applyTower227=packs=>{let st=packs[4]?.states;if(!st?.['room221-4'])return;for(let k of Object.keys(st))if(/^rush224-|^diamond222-|^run225-/.test(k))delete st[k];
 st['room221-4'].next='tower227-live';const base={mode:'live',section:'tower227-live',speaker:'みるく',tower227:true,art:'holiday178-night',artAlt:'牛舎のみんなに呼びかけるみるく',music:'stream'};
 st['tower227-live']={...base,cut:'live',line:'牛舎ちゃん！ 今日は、この塔をぜーんぶぶっ壊しちゃうよ！',displayLines:['牛舎ちゃん！','今日は、この塔をぜーんぶ','ぶっ壊しちゃうよ！'],chat:[['すず','デカい塔きた！'],['もち','一緒にぶっ壊そー！']],voice:'tower227-live',next:'tower227-play'};
 st['tower227-play']={...base,line:'',cut:false,towerGame:true,music:'commentBattle'};
 st['tower227-win']={...base,cut:false,art:'tower227-win',artAlt:'宝石を抱えて笑うみるく',line:'やったあ！ 全部ぶっ壊しちゃった！ 牛舎ちゃん、応援ありがと♡',displayLines:['やったあ！','全部ぶっ壊しちゃった！','牛舎ちゃん、応援ありがと♡'],voice:'tower227-win',chat:[['ねむポテ','全部壊したｗｗｗ'],['こむぎ','おめでとう！']],next:'title'};
 st['tower227-lose']={...base,cut:false,art:'race182-lose',artAlt:'悔しがるみるく',line:'あーっ、もう一回、行くよ！',displayLines:['あーっ、','もう一回、行くよ！'],chat:[['もち','今度こそ！'],['すず','支柱から狙おう']],next:'tower227-play'};
};
// Attach after the old story signature has been captured, preserving existing saves.
w.attachTowerAmmo246=packs=>{const st=packs[4]?.states;if(!st?.['tower227-lose'])return;
 st['tower227-ammo-lose']={...st['tower227-lose'],line:'弾使い切っちゃった、もう一回！',displayLines:['弾使い切っちゃった、','もう一回！'],silentDialogue246:true};delete st['tower227-ammo-lose'].voice;
};
const sf={
 fire:['part3/survival/sound/slash-mix256.mp3',.54],glass:['part3/survival/shatter-mix12-mix256.mp3',.93],breakGlass:['part3/survival/shatter-mix12-mix256.mp3',1],metal:['audio/decision48/answer-hit.mp3',.83],clank:['diamond222/ball.mp3',.68],metalDrop:['diamond222/pocket.mp3',.61],
 crack:['audio/heart97/monument-shatter97.mp3',.86],thud:['audio/decision48/answer-hit.mp3',.7],
 smash:['part3/survival/shatter-mix12-mix256.mp3',.9],chargeReady:['part3/survival/sound/charged-mix256.mp3',.90],chargeHold:['part3/survival/sound/charged-mix256.mp3',.88],chargeMax:['part3/race/assets/perfect197.wav',.82],blast:['audio/decision48/answer-hit.mp3',.94],
 voiceFirst:['audio/tower230/first.mp3',.92],voiceChain:['audio/tower230/chain.mp3',.92],voiceFinal:['audio/tower230/final.mp3',.92],voiceCharge:['audio/tower230/charge.mp3',.92],voiceBomb:['audio/tower230/bomb.mp3',.92],core:['part3/race/assets/perfect197.wav',.88],
 chain:['part3/race/assets/perfect197.wav',.64],finish:['part3/race/assets/perfect197.wav',.86],clear:['part3/survival/sound/phase-mix256.mp3',.72],stage:['audio/round74/start-up76.mp3',.45],lose:['part3/survival/sound/hit.mp3',.62]
};
w.makeTower227Host=({game,isMuted,audioContext,syncMusic,prepareWinFrame,onFinish})=>{
 let root=document.createElement('section');root.id='tower227';root.tabIndex=0;root.setAttribute('role','application');root.setAttribute('aria-label','みるくタワーブレイク。タッチまたはマウスで照準を動かして離す。スマホは指の真上が破壊ポイント。長押しで強攻撃。残弾内で全5会場を破壊');let cv=document.createElement('canvas');cv.setAttribute('aria-label','全画面の塔破壊ゲーム');let o=document.createElement('output');o.setAttribute('aria-live','polite');const loading=document.createElement('div');loading.className='tower254-loading';loading.textContent='LOADING…';root.append(cv,o,loading);game.append(root);root.dataset.phase='loading';
 let rect=cv.getBoundingClientRect(),H=Math.max(640,Math.min(980,rect.height/Math.max(1,rect.width)*390)),draw=w.Tower227Draw.init(cv,matchMedia('(prefers-reduced-motion: reduce)').matches),tower=w.Tower227.make(H,ev),s=tower.s,ro=new ResizeObserver(draw.resize);ro.observe(cv);
 let winFrameReady=null,waiting254=false,loadFailed254=false,closed=false,live=false,raf=0,last=0,held=null,facing247=null,pointerType252="mouse",bank=new Map(),bus=null,sources=new Set(),players=new Set(),soundsAt=new Map(),spoken=new Set(),voiceUntil=-99,voiceQueue=null,impactQueue=-99,chargeTier250=0;
 function paused(){return document.hidden||!!document.querySelector('#qa-settings-panel')?.open;}
 function prime(){let ctx=audioContext?.();if(!ctx||closed)return;if(ctx.state!=='running'&&ctx.state!=='closed')ctx.resume().catch(()=>{});if(bus===ctx)return;bus=ctx;const audioLoads=new Map();for(let [k,[url]] of Object.entries(sf)){if(!audioLoads.has(url))audioLoads.set(url,fetch(url).then(r=>r.ok?r.arrayBuffer():null).then(a=>a&&ctx.decodeAudioData(a)).catch(()=>null));audioLoads.get(url).then(b=>{if(b&&!closed)bank.set(k,b)});}}
 const priority250=new Set(['breakGlass','crack','blast','chargeHold','chargeReady','chargeMax','core','clear','finish','chain']);
 const sourceKeys250=new Map(),playerKeys250=new Map();
 function noteSE250(k){if(k==='breakGlass'||k==='chargeHold'||k==='chargeMax'){const key=k==='breakGlass'?'seBreak':k==='chargeHold'?'seCharging':'seChargeMax';root.dataset[key]=String(Number(root.dataset[key]||0)+1);}}
 function play(k,pitch=1,vol=1,len=.35,interval=.07){
  if(closed||paused()||isMuted()||s.t-(soundsAt.get(k)??-99)<interval)return false;let v=sf[k],b=bank.get(k);if(!v)return false;
  const important=priority250.has(k)||k.startsWith('voice');
  if(bus?.state==='running'&&b){
   if(!important&&sources.size>=7)return false;
   if(important&&sources.size>=14){let old=[...sources].find(n=>!priority250.has(sourceKeys250.get(n))&&!String(sourceKeys250.get(n)).startsWith('voice'));if(old){try{old.stop()}catch{}sources.delete(old);sourceKeys250.delete(old);}else if(sources.size>=18)return false;}
   try{let n=bus.createBufferSource(),g=bus.createGain();n.buffer=b;n.playbackRate.value=pitch;n.connect(g);g.connect(bus.destination);sources.add(n);sourceKeys250.set(n,k);n.onended=()=>{sources.delete(n);sourceKeys250.delete(n);n.disconnect();g.disconnect();};let t=bus.currentTime+.003,end=Math.min(len,b.duration);g.gain.setValueAtTime(v[1]*vol,t);g.gain.setValueAtTime(v[1]*vol,t+Math.max(0,end/pitch-.055));g.gain.linearRampToValueAtTime(0,t+end/pitch);n.start(t,0,end);soundsAt.set(k,s.t);noteSE250(k);return true;}catch(_){}
  }
  if(!important&&players.size>=4)return false;
  if(important&&players.size>=10){let old=[...players].find(a=>!priority250.has(playerKeys250.get(a))&&!String(playerKeys250.get(a)).startsWith('voice'));if(old){old.pause();players.delete(old);playerKeys250.delete(old);}else if(players.size>=14)return false;}
  let a=new Audio(v[0]);a.volume=Math.min(1,v[1]*vol);a.playbackRate=pitch;players.add(a);playerKeys250.set(a,k);let stop=()=>{if(players.delete(a)){playerKeys250.delete(a);a.pause();}};
  a.onended=a.onerror=stop;soundsAt.set(k,s.t);a.play().then(()=>{if(!closed&&players.has(a)){noteSE250(k);setTimeout(stop,len*1000/pitch);}}).catch(()=>{stop();soundsAt.delete(k);});return true;
 }
 function speakOnce(key,voice,len){
  if(spoken.has(key))return;spoken.add(key);if(s.t>=voiceUntil){play(voice,1,1,len,.75);voiceUntil=s.t+len+.15;}
  else voiceQueue={voice,len,until:s.t+1.7};
 }
 function react(name,text){draw.comment(name,text,s.t);}
 function updateEffects(){
  const p=s.charge?.p||0,tier=s.charge&&p<.99?Math.floor(p*4+.5):0;if(!s.charge)chargeTier250=0;else if(tier>chargeTier250){chargeTier250=tier;play('chargeHold',.78+tier*.12,.92,.19,.13);}
  if(impactQueue>=0&&s.t>=impactQueue){impactQueue=-99;play('blast',.79,.74,.24,.12);}
  if(voiceQueue){if(s.t>voiceQueue.until)voiceQueue=null;else if(s.t>=voiceUntil){let q=voiceQueue;voiceQueue=null;play(q.voice,1,1,q.len,.75);voiceUntil=s.t+q.len+.15;}}
 }
 function ev(k,d){
  const cutin=draw.ev(k,d);root.dataset.action=k;if(cutin){play('chain',1.08,.78,.44,.7);react('ねむポテ','気持ちよすぎｗ');speakOnce('chain','voiceChain',1.7);}
  if(k==='chargeReady')play('chargeReady',1,.92,.32,.25);
  if(k==='chargeMax'){play('chargeMax',1.04,1,.48,.6);speakOnce('charge','voiceCharge',1.8);}
  if(k==='explosion'){play('blast',d.source==='bomb'?.68:.82,1,.40,.14);play('glass',.91,.72,.35,.14);if(d.source==='bomb'){react('こむぎ','爆弾きたー！');speakOnce('bomb','voiceBomb',1.6);}}
  if(k==='fire'){play('fire',d.charge>0?.82:1.09,1,d.charge>0?.31:.20,.07);if(d.charge>0)play('metal',.90,.72,.22,.12);}
  if(k==='strike'&&d.strong){if(d.mat==='glass'){play('glass',1.20,.83,.20,.075);}else{play('metal',.83,.87,.24,.09);if(d.mat==='steel'||d.mat==='orb'||d.mat==='crown')play('clank',1.05,.74,.22,.115);}}
  if(k==='break'){
   let pitch=1+Math.min(10,s.combo)*.028;
   play('breakGlass',pitch,d.mat==='glass'?1:.92,.64,.075);if(impactQueue<0)impactQueue=s.t+.065;
   if(d.mat!=='glass'){play('metal',.76+Math.min(6,s.combo)*.022,.82,.31,.075);play('metalDrop',.87,.75,.30,.12);}
   if(d.cause==='finish-wave'||d.core||d.w*d.h>5000)play('crack',.91,.80,.43,.15);
   if(!spoken.has('first')){react('すず','うおっ、崩れた！');speakOnce('first','voiceFirst',1.8);}
   if(s.combo>=3)o.textContent=s.combo+'連鎖！';
  }
  if(k==='collision'&&d.force>3.2){play('thud',d.force>6?.73:.96,Math.min(.92,.2+d.force*.065),.28,.085);if((d.mat==='steel'||d.mat==='orb')&&d.force>4.3)play('clank',.88,.67,.20,.13);}
  if(k==='core')play('core',.93,1,.5,.16);
  if(k==='collapseWarning'){play('thud',.58,1,.5,.3);react('こむぎ','上から降ってくる！？');}
  if(k==='overheadDrop'){play('metalDrop',.65,.90,.35,.12);}
  if(k==='ammoEmpty'){o.textContent='残弾ゼロ、崩落を待って！';play('chargeReady',.72,.7,.25,.3);}
  if(k==='heartCrash'){
   play('breakGlass',.73,1,.72,.04);play('blast',.57,1,.60,.04);play('crack',.71,1,.58,.04);
   play('core',.91,1,.70,.06);react('ねむポテ','ハート落ちたー！！');o.textContent='ハートブレイク！！';
  }
  if(k==='finishStart'){play('finish',.91,1,.55,.3);o.textContent='ファイナルブレイク！';if(s.stage===w.Tower227.NAMES.length-1&&s.section===1){react('もち','全部いけー！');speakOnce('final','voiceFinal',1.9);}}
  if(k==='clear'){play('clear',1,.92,.62,.3);play('smash',.76,.88,.43,.12);o.textContent='塔を破壊！';}
  if(k==='stage'){play('stage',1.15,.87,.35,.12);}
  if(k==='ready'){o.textContent=w.Tower227.JP[s.stage]+' '+(s.section?'奥の塔':'前の塔');if(!s.section&&s.stage>0)react('すず',s.stage===4?'ラスト、いけー！':'次の塔デカい！');}
  if(k==='victory'){winFrameReady=prepareWinFrame?.()||null;play('clear',1.08,.95,.65,.25);play('core',1.05,.85,.60,.25);o.textContent='全塔破壊！ '+s.score+'点';}
  if(k==='lose'){play('lose',.82,.9,.4);o.textContent=d.reason==='ammo'?'弾切れ':'時間切れ';}
 }
 function point(e){let b=cv.getBoundingClientRect();return{x:(e.clientX-b.left)*390/b.width,y:(e.clientY-b.top)*H/b.height};}
 function down(e){if(live&&s.phase==='transition'&&loadFailed254){loadFailed254=false;e.preventDefault();return;}if(!live&&!waiting254&&!closed){start254();e.preventDefault();return;}if(!live||closed||held!==null||e.isPrimary===false||e.button>0||paused())return;prime();syncMusic?.();held=e.pointerId;pointerType252=e.pointerType||"mouse";try{root.setPointerCapture(e.pointerId)}catch{}let p=point(e);facing247=w.Tower227.facing253(p.x);if(live){let q=w.Tower227.directAim253(p.x,p.y,H,facing247.flip,pointerType252);tower.press(q.x,q.y,q.pose);}e.preventDefault();}
 function move(e){if(held===e.pointerId&&live){let p=point(e),q=w.Tower227.directAim253(p.x,p.y,H,facing247.update(p.x),pointerType252);tower.move(q.x,q.y,q.pose);e.preventDefault();}}
 function up(e){if(e.pointerId!==held)return;prime();syncMusic?.();if(live&&s.charge&&Number.isFinite(e.clientX)&&Number.isFinite(e.clientY)){let p=point(e),q=w.Tower227.directAim253(p.x,p.y,H,facing247.update(p.x),pointerType252);tower.move(q.x,q.y,q.pose);}held=null;tower.release();e.preventDefault();}
 function cancel(){held=null;tower.cancel();}
 function kb(e){if(!['Space','Enter'].includes(e.code)||e.repeat||paused()||closed)return;e.preventDefault();if(e.type==='keydown'&&held===null){held='kb';prime();syncMusic?.();let a=tower.world.items.find(a=>!a.dead);if(live&&a)tower.press(a.b.position.x,a.b.position.y);}else if(e.type==='keyup'&&held==='kb'){held=null;tower.release();}}
 function mute(){impactQueue=-99;voiceQueue=null;for(let n of sources){try{n.stop()}catch{}}sources.clear();sourceKeys250.clear();for(let a of players)a.pause();players.clear();playerKeys250.clear();chargeTier250=0;}
 function vis(){if(paused()){cancel();mute();}last=0;}
 root.addEventListener('pointerdown',down);root.addEventListener('pointermove',move);root.addEventListener('pointerup',up);root.addEventListener('pointercancel',cancel);root.addEventListener('lostpointercapture',cancel);root.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('keydown',kb);document.addEventListener('keyup',kb);document.addEventListener('visibilitychange',vis);
 function frame(t){if(closed)return;let dt=last?Math.min(.16,Math.max(0,(t-last)/1000)):0;last=t;if(live&&!paused()){
   const nextStage=s.section===0?s.stage:s.stage+1,nextSection=s.section===0?1:0;
   if(s.phase==='transition'&&s.phaseT>=(s.section===0?1.12:1.57)&&w.Tower227Draw.readyFor254&&!w.Tower227Draw.readyFor254(nextStage,nextSection)){
    loading.hidden=false;loading.textContent=loadFailed254?'タップして再読み込み':'NEXT STAGE…';if(!waiting254&&!loadFailed254){waiting254=true;w.Tower227Draw.ensure254(nextStage,nextSection).then(ok=>{loadFailed254=!ok;},()=>{loadFailed254=true;}).finally(()=>{waiting254=false;});}dt=0;
   }else loading.hidden=true;
   tower.advance(dt);updateEffects();draw.render(tower);
   Object.assign(root.dataset,{stage:s.stage+1,section:s.section+1,phase:s.phase,clock:s.t.toFixed(3),stageClock:s.stageT.toFixed(2),shots:s.shots,ammo:s.ammo,ammoMax:s.ammoMax,overheadDropped:s.dropped,overheadTotal:tower.world.overhead.length,hits:s.hits,misses:s.misses,broken:s.broken,fallBroken:s.fallBroken,remaining:tower.world.items.filter(a=>!a.dead).length,cores:s.cores,combo:s.combo,peak:s.peak,score:s.score,rotation:s.maxAngle.toFixed(3),progress:Math.floor(s.brokenWeight/tower.world.total*100),heartCrashes:s.heartCrashes,heartLanded:s.heartCrashAt!==null?"yes":"no",finishing:s.finishing?'yes':'no',finishBroken:s.finishBroken,ejected:s.ejected,finishStarts:s.finishStarts,chargedShots:s.chargedShots,bombs:s.bombs,bombBroken:s.bombBroken,blastHits:s.blastHits,chargeProgress:(s.charge?.p||0).toFixed(3),aimTipX:(s.charge||s.aim)?.x?.toFixed(1)||'',aimTipY:(s.charge||s.aim)?.y?.toFixed(1)||'',aimBodyX:(s.charge||s.aim)?.pose?.bodyX?.toFixed(1)||'',aimBodyY:(s.charge||s.aim)?.pose?.bodyY?.toFixed(1)||'',aimFacing:(s.charge||s.aim)?.pose?.flip===true?'left':'right',aimWidth:(s.charge||s.aim)?.pose?.width||'',aimTouchGap:(s.charge||s.aim)?.pose?.touchGap||0,comment:draw.commentActive(s.t),cutin:draw.cutinActive(s.t)&&s.phase==='play'?'yes':'no'});
   if((s.phase==='won'&&s.phaseT>2.10&&(!winFrameReady||winFrameReady()||s.phaseT>=6.10))||(s.phase==='lost'&&s.phaseT>1.25)){onFinish(s.phase==='won'?'win':'lose',s.loseReason);return;}
 }raf=requestAnimationFrame(frame);}
 function start254(){if(waiting254||closed||live)return;waiting254=true;loading.hidden=false;loading.textContent='LOADING…';w.Tower227Draw.preload().then(ok=>{waiting254=false;if(closed)return;if(ok===false){loading.textContent='タップして再読み込み';return;}live=true;last=0;loading.hidden=true;play('stage',1,.9,.42);o.textContent='スタート！';}).catch(()=>{waiting254=false;if(!closed)loading.textContent='タップして再読み込み';});}
 prime();start254();raf=requestAnimationFrame(frame);
 return{stopAudio:mute,destroy(){if(closed)return;closed=true;cancelAnimationFrame(raf);mute();ro.disconnect();document.removeEventListener('keydown',kb);document.removeEventListener('keyup',kb);document.removeEventListener('visibilitychange',vis);root.remove();}};
};
})(window);

