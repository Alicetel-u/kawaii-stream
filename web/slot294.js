/* Fictional story-only pachislot cabinet. Five authored spins, no stakes, no payout, no network. */
(()=>{'use strict';
 const order=['seven','replay','bell','cherry','bar','watermelon'];
 const labels={seven:'7',replay:'リプレイ',bell:'ベル',cherry:'チェリー',bar:'BAR',watermelon:'スイカ'};
 const rounds=[
  {symbols:['replay','replay','replay'],result:'REPLAY',tone:'replay'},
  {symbols:['cherry','bar','bell'],result:'—',tone:'miss'},
  {symbols:['bell','bell','bell'],result:'ベル',tone:'bell'},
  {symbols:['seven','seven','watermelon'],result:'チャンス！？',tone:'reach'},
  {symbols:['seven','seven','seven'],result:'BIG BONUS!',tone:'big'}
 ];
 function create(){
  let completed=0,phase='idle',stopped=[false,false,false];
  const read=()=>({completed,phase,stopped:[...stopped],round:rounds[Math.min(completed,4)],total:5});
  return {
   read,
   spin(){if(!['idle','result'].includes(phase)||completed>=5)return false;phase='rolling';stopped=[false,false,false];return true;},
   stop(i){if(phase!=='rolling'||!Number.isInteger(i)||i<0||i>2||stopped[i])return null;stopped[i]=true;const r=rounds[completed],last=stopped.every(Boolean);if(last){completed++;phase=completed===5?'finished':'result';}return {symbol:r.symbols[i],result:r.result,tone:r.tone,last,completed};},
   finish(){if(phase!=='finished')return false;phase='done';return true;}
  };
 }
 const ART='art/slot297/', SOUND='audio/slot297/';
 const asset=n=>ART+n+'.webp?v=297';
 function symbol(n){return '<span class="slot294-symbol" aria-label="'+labels[n]+'"><img src="'+asset('symbol-'+n)+'" alt="" draggable="false"></span>';}
 const sounds=['lever','reel-loop','stop-left','stop-middle','stop-right','reach','replay','bell','bonus','miss'];
 function makeFoley({muted,blocked}){
  const bank=new Map();let running=false,loopAttempt=false;
  if(typeof Audio==='function')for(const key of sounds){const a=new Audio(SOUND+key+'.mp3?v=297');a.preload='auto';a.volume=key==='reel-loop'?.19:key==='bonus'?.88:.72;a.loop=key==='reel-loop';bank.set(key,a);}
  function stop(key){const a=bank.get(key);if(!a)return;try{a.pause();a.currentTime=0;}catch{}}
  function play(key){const a=bank.get(key);if(!a||muted()||blocked())return;try{a.pause();a.currentTime=0;const playing=a.play();playing?.catch?.(()=>{});}catch{}}
  return {play,spin(){running=true;loopAttempt=true;play('reel-loop');},end(){running=false;loopAttempt=false;stop('reel-loop');},refresh(rolling){if(muted()||blocked()){for(const k of sounds)stop(k);loopAttempt=false;return;}if(rolling&&running){if(!loopAttempt){loopAttempt=true;play('reel-loop');}}else{loopAttempt=false;stop('reel-loop');}},silence(){for(const k of sounds)stop(k);loopAttempt=false;},destroy(){running=false;for(const k of sounds)stop(k);bank.clear();}};
 }
 function mount({root,done,muted=()=>false,blocked=()=>false}){
  const game=create();let alive=true,paused=false,blockedLast=false,fxTimer=0,delay=0,bonusMoment=0,lastResult='',lastTone='',drag=null,lastTime=performance.now(),bonusPresented=false;
  const reduce=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fx=makeFoley({muted,blocked:()=>paused||blocked()});
  root.hidden=false;root.removeAttribute('aria-hidden');
  root.innerHTML='<div class="slot294-cabinet" role="group" aria-label="ミルクパニック パチスロ"><img class="slot294-body" src="art/slot294/cabinet.webp?v=297" alt="" draggable="false"><div class="slot297-lcd" hidden><img alt="" draggable="false"></div><div class="slot294-display"><div class="slot294-panel"><b class="slot294-count">01 / 05</b><span class="slot294-title">3 BET</span><span class="slot294-lamp">START</span></div><div class="slot294-windows">'+[0,1,2].map(i=>'<div class="slot294-window" data-no="'+i+'"><div class="slot294-strip"></div></div>').join('')+'<i class="slot294-line"></i></div></div><button class="slot294-lever" type="button" aria-label="レバーを引く"><span>レバー</span><i></i></button>'+[0,1,2].map(i=>'<button class="slot294-stop" type="button" data-no="'+i+'" aria-label="'+['左','中','右'][i]+'リール停止"><i></i></button>').join('')+'<div class="slot294-prompt" aria-live="polite">レバーを引け！</div><button class="slot294-finish" type="button" hidden>演出終了　›</button><div class="slot294-footer">MILK PANIC　<span>5 GAME</span></div></div><div class="slot297-impact" hidden aria-hidden="true"><img class="slot297-echo" src="'+asset('bonus')+'" alt="" draggable="false"><img class="slot297-bonus" src="'+asset('bonus')+'" alt="BIG BONUS!" draggable="false"></div>';
  const cab=root.querySelector('.slot294-cabinet'),lever=root.querySelector('.slot294-lever'),stops=[...root.querySelectorAll('.slot294-stop')],windows=[...root.querySelectorAll('.slot294-window')],count=root.querySelector('.slot294-count'),title=root.querySelector('.slot294-title'),lamp=root.querySelector('.slot294-lamp'),prompt=root.querySelector('.slot294-prompt'),lcd=root.querySelector('.slot297-lcd'),lcdArt=lcd.querySelector('img'),impact=root.querySelector('.slot297-impact'),finish=root.querySelector('.slot294-finish');
  const el=i=>windows[i].querySelector('.slot294-strip'), write=(node,value)=>{if(node.textContent!==value)node.textContent=value;};
  function anim(node,frames,duration){
   if(reduce||!node.animate)return;try{node.getAnimations?.().forEach(a=>a.cancel());node.animate(frames,{duration,easing:'cubic-bezier(.18,.72,.25,1)',fill:'none'});}catch{}
  }
  function kick(power=1){if(reduce)return;anim(cab,[{transform:'translate(0,0)'},{transform:'translate('+(-3*power)+'px,'+(2*power)+'px)'},{transform:'translate('+(3*power)+'px,'+(-2*power)+'px)'},{transform:'translate(-1px,0)'},{transform:'translate(0,0)'}],240+power*50);}
  function lcdShow(name){lcdArt.src=asset(name);lcdArt.alt=name==='reach'?'激アツ！':name==='replay'?'REPLAY':'BIG BONUS!';lcd.dataset.kind=name;lcd.hidden=false;anim(lcdArt,[{transform:'scale(1.26) translateX(-5%)',opacity:0},{transform:'scale(1.03)',opacity:1},{transform:'scale(1)',opacity:1}],350);}
  function lcdClear(){lcd.hidden=true;delete lcd.dataset.kind;}
  function impactShow(){bonusPresented=true;impact.hidden=false;impact.setAttribute('aria-hidden','false');anim(impact.querySelector('.slot297-echo'),[{transform:'scale(.85)',opacity:1},{transform:'scale(1.24)',opacity:.3},{transform:'scale(1.55)',opacity:0}],800);anim(impact.querySelector('.slot297-bonus'),[{transform:'scale(1.34) rotate(-2deg)',opacity:0},{transform:'scale(.98) rotate(1deg)',opacity:1},{transform:'scale(1.035) rotate(0deg)',opacity:1},{transform:'scale(1)',opacity:1}],660);}
  function impactClear(){impact.hidden=true;impact.setAttribute('aria-hidden','true');}
  function neighbors(n,i){const k=order.indexOf(n);return [order[(k+5-i+order.length)%order.length],n,order[(k+1+i)%order.length]];}
  function still(i,n){windows[i].dataset.rolling='no';el(i).innerHTML=neighbors(n,i).map(symbol).join('');anim(el(i),[{transform:'translateY(-12%)'},{transform:'translateY(2%)'},{transform:'translateY(0)'}],170);}
  function roll(i){const seq=[...order.slice(i),...order.slice(0,i)];el(i).innerHTML=[...seq,...seq,...seq.slice(0,3)].map(symbol).join('');windows[i].dataset.rolling='yes';}
  function update(){
   const s=game.read(),gate=paused||blocked()||delay>0;
   cab.dataset.phase=s.phase;cab.dataset.paused=paused?'yes':'no';
   write(count,String(Math.min(s.phase==='result'?s.completed:s.completed+1,5)).padStart(2,'0')+' / 05');
   lever.disabled=gate||!['idle','result'].includes(s.phase);
   stops.forEach((b,i)=>{b.disabled=gate||s.phase!=='rolling'||s.stopped[i];b.dataset.stopped=s.stopped[i]?'yes':'no';});
   finish.hidden=s.phase!=='finished'||!impact.hidden;finish.disabled=gate;
   write(title,s.phase==='rolling'?'STOP':s.phase==='idle'?'3 BET':lastTone==='replay'?'REPLAY':'RESULT');
   write(lamp,s.phase==='rolling'?'回転中':s.phase==='finished'?'BONUS':'START');
   write(prompt,s.phase==='rolling'?(lcd.dataset.kind==='reach'?'最後のリールを止めろ！':'リールを止めろ！'):s.phase==='finished'?'BIG BONUS！':s.phase==='result'?lastTone==='replay'?'リプレイ！ もう一度レバーを引け！':lastTone==='miss'?'次のゲームへ！':lastTone==='reach'?'惜しい！ 次のゲームへ！':lastResult+'　次のゲームへ！':'レバーを引け！');
  }
  function begin(){
    if(!alive||paused||blocked()||delay>0||!game.spin())return;
    lastResult='';lastTone='';bonusPresented=false;bonusMoment=0;impactClear();lcdClear();cab.dataset.effect='spin';
    for(let i=0;i<3;i++)roll(i);delay=300;fx.play('lever');fx.spin();kick();update();
  }
  function stop(i){
   if(!alive||paused||blocked()||delay>0)return;const r=game.stop(i);if(!r)return;
   still(i,r.symbol);cab.dataset.effect='stop';fx.play(['stop-left','stop-middle','stop-right'][i]);kick(.4);
   const now=game.read();
   if(!r.last&&now.stopped.filter(Boolean).length===2){
     const ix=now.stopped.map((v,j)=>v?j:-1).filter(j=>j>=0);
     if(ix.every(j=>now.round.symbols[j]==='seven')){lcdShow('reach');cab.dataset.effect='reach';delay=420;fx.play('reach');kick(2);}
   }
   if(r.last){
    fx.end();lastResult=r.result;lastTone=r.tone;cab.dataset.effect=r.tone;
    if(r.tone==='big'){delay=2600;bonusMoment=2240;bonusPresented=false;fx.play('bonus');kick(2.5);}
    else if(r.tone==='replay'){lcdShow('replay');delay=760;fx.play('replay');kick(.8);}
    else if(r.tone==='bell'){lcdClear();delay=620;fx.play('bell');}
    else{lcdClear();delay=500;fx.play('miss');}
   }
   update();
  }
  const act=()=>{if(!alive||paused||blocked()||delay>0||!game.finish())return;fx.destroy();done();};
  lever.addEventListener('click',begin);
  lever.addEventListener('pointerdown',e=>{drag=e.clientY;lever.setPointerCapture?.(e.pointerId);});lever.addEventListener('pointerup',e=>{if(drag!==null&&e.clientY-drag>=10)begin();drag=null;});lever.addEventListener('pointercancel',()=>{drag=null;});stops.forEach((b,i)=>b.addEventListener('click',()=>stop(i)));finish.addEventListener('click',act);
  function tick(){
    if(!alive)return;const now=performance.now(),dt=Math.min(100,Math.max(0,now-lastTime));lastTime=now;const b=!!blocked();
    if(b!==blockedLast){blockedLast=b;if(b){paused=true;fx.silence();}else paused=false;}
    if(!paused&&!b&&delay>0){delay=Math.max(0,delay-dt);if(lastTone==='big'){if(!bonusPresented&&delay<=bonusMoment)impactShow();if(bonusPresented&&delay<=150&&!impact.hidden){impactClear();lcdShow('bonus');}}}
    fx.refresh(game.read().phase==='rolling');update();fxTimer=setTimeout(tick,50);
  }
  // Warm the locally bundled LCD art while the cabinet is visible.
  if(typeof Image==='function')for(const k of ['reach','replay','bonus',...order.map(n=>'symbol-'+n)]){const im=new Image();im.src=asset(k);}
  still(0,'bar');still(1,'cherry');still(2,'replay');update();fxTimer=setTimeout(tick,50);
  return {destroy(){if(!alive)return;alive=false;clearTimeout(fxTimer);fx.destroy();root.hidden=true;root.setAttribute('aria-hidden','true');root.replaceChildren();},setPaused(v){paused=!!v;lastTime=performance.now();if(v)fx.silence();update();},read:game.read};
 }
 const api={create,mount,rounds,labels,sounds};if(typeof module!=='undefined'&&module.exports)module.exports=api;if(typeof window!=='undefined')window.Slot294=api;
})();
