(function(w){'use strict';
w.applyRun225=packs=>{let st=packs[4]?.states;if(!st?.['room221-4'])return;for(let k of Object.keys(st))if(/^rush224-|^diamond222-/.test(k))delete st[k];st['room221-4'].next='run225-live';const base={mode:'live',section:'run225-live',speaker:'みるく',run225:true,art:'holiday178-night',artAlt:'牛舎のみんなに呼びかけるみるく',music:'stream'};
st['run225-live']={...base,cut:'live',line:'牛舎ちゃん、今日はみるくと一緒に走ろう！ ハートを集めて、ゴールまで行くよ！',chat:[['すず','片手で遊べるやつ！'],['もち','ゴールまで行こ！']],voice:'run225-live',next:'run225-play'};
st['run225-play']={...base,line:'',cut:false,runGame:true,music:'commentBattle'};
st['run225-win']={...base,cut:false,art:'race212-win-3',artAlt:'笑顔でゴールを喜ぶみるく',line:'やったあ！ 最後まで走り切ったよ！ 牛舎ちゃん、応援ありがと♡',voice:'run225-win',chat:[['ねむポテ','最後のジャンプ良かった！'],['こむぎ','おめでとう！']],next:'title'};
st['run225-lose']={...base,cut:false,art:'race182-lose',artAlt:'悔しがるみるく',line:'あーっ、悔しい！ もう一回、行くよ！',voice:'run225-lose',chat:[['もち','今度こそ！'],['すず','ジャンプのタイミングだね']],next:'run225-play'};};
const sf={shock:['audio/decision48/answer-hit.mp3',.83],smash:['audio/heart97/monument-shatter97.mp3',.70],launch:['part3/survival/sound/slash.mp3',.50],bounce:['part3/survival/shatter-mix12.mp3',.76],climax:['part3/race/assets/perfect197.wav',.68],jump:['part3/survival/sound/slash.mp3',.29],vault:['part3/race/assets/tap197.wav',.31],land:['audio/decision48/answer-hit.mp3',.31],stomp:['audio/decision48/answer-hit.mp3',.71],brick:['part3/survival/shatter-mix12.mp3',.77],coin:['part3/survival/sound/heart.mp3',.56],spring:['part3/race/assets/perfect197.wav',.56],bubble:['part3/survival/sound/guard.mp3',.62],pop:['part3/survival/sound/skill.mp3',.41],goal:['part3/survival/sound/phase.mp3',.66],lose:['part3/survival/sound/hit.mp3',.64],stage:['audio/round74/start-up76.mp3',.39]};
w.makeRun225Host=({game,isMuted,audioContext,syncMusic,onFinish})=>{
 let root=document.createElement('section');root.id='run225';root.tabIndex=0;root.setAttribute('role','application');root.setAttribute('aria-label','みるくラン。どこでもタップでジャンプ、長押しで高くジャンプ、空中で追いタップすると踏みつけ連鎖。3コースの旗を目指す');const cv=document.createElement('canvas');cv.setAttribute('aria-label','ジャンプアクションのコース');const o=document.createElement('output');o.setAttribute('aria-live','polite');root.append(cv,o);game.append(root);
 let run=w.Run225.make(ev),s=run.s,draw=w.Run225Draw.init(cv,!matchMedia('(prefers-reduced-motion: reduce)').matches),ro=new ResizeObserver(draw.resize);ro.observe(cv);
 let closed=false,live=false,raf=0,last=0,held=null,bank=new Map(),bus=null,sources=new Set(),players=new Set(),lastCoin=-2,lastJump=-2,lastCrush=-2,lastLaunch=-2,lastCombo=-2;
 function paused(){return document.hidden||!!document.querySelector('#qa-settings-panel')?.open;}
 function prime(){let ctx=audioContext?.();if(!ctx||closed)return;if(ctx.state==='suspended')ctx.resume().catch(()=>{});if(bus===ctx)return;bus=ctx;for(let [k,[url]] of Object.entries(sf)){fetch(url).then(r=>r.ok?r.arrayBuffer():null).then(a=>a&&ctx.decodeAudioData(a)).then(b=>{if(b&&!closed)bank.set(k,b)}).catch(()=>{});}}
 function play(k,pitch=1,vol=1,len=0){if(closed||paused()||isMuted())return;let v=sf[k],b=bank.get(k);if(!v)return;if(bus?.state==='running'&&b){let n=bus.createBufferSource(),g=bus.createGain();n.buffer=b;n.playbackRate.value=pitch;g.gain.value=v[1]*vol;n.connect(g);g.connect(bus.destination);sources.add(n);n.onended=()=>{sources.delete(n);n.disconnect();g.disconnect();};let t=bus.currentTime+.003;if(len){let end=Math.min(len,b.duration);g.gain.setValueAtTime(v[1]*vol,t);g.gain.setValueAtTime(v[1]*vol,t+Math.max(0,end/pitch-.05));g.gain.linearRampToValueAtTime(0,t+end/pitch);n.start(t,0,end);}else n.start(t);}
 else{let a=new Audio(v[0]);a.volume=v[1]*vol;a.playbackRate=pitch;players.add(a);a.onended=a.onerror=()=>players.delete(a);a.play().catch(()=>players.delete(a));}}
 function ev(k,d){draw.ev(k,d);root.dataset.action=k;if(k==='bubble'||k==='lose')root.dataset.failure=d.reason||'';if(k==='goal')root.dataset.flag=String(d.height);
 if(['jump','wall','spin'].includes(k)&&d.t-lastJump>.09){lastJump=d.t;play('jump',k==='wall'?1.18:k==='spin'?1.24:1.03,.95,.25);}
 if(k==='vault')play('vault',1.12,.7,.10);
 if(k==='land')play('land',d.roll?.92:1.1,d.roll?.82:.54,.19);
 if(k==='coin'&&d.t-lastCoin>.065){lastCoin=d.t;play('coin',d.k==='secret'?.98:1.02+Math.min(9,d.run||1)*.049,d.k==='secret'?1:.72,d.k==='secret'?.34:.18);}
 if(k==='slam'){play('launch',.82,.92,.26);}
 if(k==='shock'){play('shock',.78,1,.37);play('smash',.85,.76,.48);lastCrush=d.t-.045;}
 if(k==='stomp'&&!d.slam){play('stomp',.93,1,.31);if(d.t-lastCrush>.10){lastCrush=d.t;play('bounce',1.16,.54,.23);}}
 if(k==='ricochetLaunch'&&d.t-lastLaunch>.10){lastLaunch=d.t;play('launch',1.12,1,.23);}
 if(['enemyBreak','commentBreak','ricochet'].includes(k)&&d.t-lastCrush>.075){lastCrush=d.t;play('bounce',.94+Math.min(s.chain,9)*.047,.92,.31);play('stomp',1.05+Math.min(s.chain,8)*.032,.57,.18);}
 if(k==='combo'&&d.t-lastCombo>.18){lastCombo=d.t;play('climax',1.05+Math.min(6,d.count)*.035,1,.42);o.textContent=d.count+'連鎖！';}

 if(k==='brick'&&d.t-lastCrush>.078){lastCrush=d.t;play('brick',1.0+Math.min(s.chain,8)*.04,1,.39);}if(k==='gift'){play('coin',.93,1,.34);}
 if(k==='spring')play('spring');if(k==='bubble'){play('bubble');o.textContent='泡で戻る。タップで復帰';}if(k==='pop'){play('pop');o.textContent='再開！';}if(k==='pause')o.textContent='タップで発進';if(k==='goal'){play('goal');if(d.earned){play('climax',.93,1);play('smash',.86,.8,.44);}o.textContent='コースクリア！ '+s.coins+' ハート';}if(k==='stage'){play('stage');o.textContent=w.Run225.NAMES[s.stage];}if(k==='lose'){play('lose');o.textContent='GAME OVER';}}
 function down(e){if(closed||held!==null||e.isPrimary===false||e.button>0||paused())return;prime();syncMusic?.();held=e.pointerId;try{root.setPointerCapture(e.pointerId)}catch{}if(live)run.press();e.preventDefault();}
 function up(e){if(e.pointerId!==held)return;held=null;run.release();e.preventDefault();}
 function cancel(){held=null;run.release();}
 function kb(e){if((e.code!=='Space'&&e.code!=='Enter')||e.repeat||paused()||closed)return;e.preventDefault();if(e.type==='keydown'&&held===null){held='kb';prime();syncMusic?.();if(live)run.press();}else if(e.type==='keyup'&&held==='kb')cancel();}
 function mute(){for(let n of sources){try{n.stop()}catch{}}sources.clear();for(let a of players)a.pause();players.clear();}
 function vis(){if(paused()){cancel();mute();}last=0;}
 root.addEventListener('pointerdown',down);root.addEventListener('pointerup',up);root.addEventListener('pointercancel',cancel);root.addEventListener('lostpointercapture',cancel);root.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('keydown',kb);document.addEventListener('keyup',kb);document.addEventListener('visibilitychange',vis);
 function frame(t){if(closed)return;let dt=last?Math.min(.22,Math.max(0,(t-last)/1000)):0;last=t;if(live&&!paused()){run.advance(dt);draw.render(run);Object.assign(root.dataset,{stage:s.stage+1,phase:s.phase,airSpin:s.airSpin?'yes':'no',clock:s.t.toFixed(3),x:s.x.toFixed(2),z:s.z.toFixed(1),on:s.on?'yes':'no',coins:s.coins,pinks:s.pinks,jumps:s.jumps,slam:s.slam?'yes':'no',slams:s.slams,ricochets:s.ricochets,chain:s.chain,peakChain:s.peakChain,shots:s.shots.length,commentKills:s.commentKills,stomps:s.stomps,bricks:s.bricks,vaults:s.vaults,bubbles:s.bubbles,wall:s.wall,pad:s.activePad?'yes':'no'});const ww=run.world,sp=ww.foes.find(e=>!e.gone&&e.spike&&e.x-s.x>8&&e.x-s.x<70&&Math.abs(e.z-s.z)<12),obs=ww.solid.find(a=>a.solid&&a.x-s.x>10&&a.x-s.x<(a.k==='pipe'?64:56)&&a.top>s.z+24&&a.z<s.z+w.Run225.H);
 let current=ww.solid.filter(a=>a.solid&&Math.abs(a.top-s.z)<1.5&&s.x>=a.x-10&&s.x<=a.x+a.w+10).sort((a,b)=>b.x+b.w-a.x-a.w)[0],edge=current?current.x+current.w:Infinity,next=ww.solid.some(a=>a.solid&&a.x<=edge+2&&a.x+a.w>edge+4&&a.top>=s.z-55);
 root.dataset.ahead=obs?obs.k:'';root.dataset.spike=sp?(sp.x-s.x).toFixed(1):'';root.dataset.edge=current&&!next?(edge-s.x).toFixed(1):'';root.dataset.coyote=s.coyote.toFixed(3);root.dataset.bubbleT=s.bubbleT.toFixed(3);
 if((s.phase==='won'&&s.phaseT>1.3)||(s.phase==='lost'&&s.phaseT>1.35)){onFinish(s.phase==='won'?'win':'lose');return;}}
 raf=requestAnimationFrame(frame);}
 prime();w.Run225Draw.preload().then(()=>{if(closed)return;live=true;last=0;play('stage');o.textContent='スタート！';if(held!==null)run.press();});raf=requestAnimationFrame(frame);
 return{stopAudio:mute,destroy(){if(closed)return;closed=true;cancelAnimationFrame(raf);mute();ro.disconnect();document.removeEventListener('keydown',kb);document.removeEventListener('keyup',kb);document.removeEventListener('visibilitychange',vis);root.remove();}};
};
})(window);

