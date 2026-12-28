/* MILK PANIC: fictional in-story pachislot, local virtual cash and medals only.
 * No real money, cash redemption, network, accounts, or game-state persistence.
 */
(()=>{'use strict';
 const symbols=['seven','blue7','replay','bell','cherry','bar','watermelon'];
 const labels={seven:'赤7',blue7:'青7',replay:'リプレイ',bell:'ベル',cherry:'チェリー',bar:'BAR',watermelon:'スイカ'};
 const config=Object.freeze({cash:100000,cashCost:1000,coinCost:50,bill:10000,bigOdds:27.31,regOdds:43.98,bigCoins:250,regCoins:100});
 const bool=x=>!!x;
 // Five active lines, three independently ordered cyclic strips. Render and score the same windows.
 const paylines=Object.freeze([[1,1,1],[0,0,0],[2,2,2],[0,1,2],[2,1,0]].map(Object.freeze));
 const strips=Object.freeze([
  ['bar','bell','watermelon','seven','replay','cherry','blue7','bell','replay','watermelon','bar','cherry','bell','seven','watermelon','replay','blue7','cherry','bell','replay','watermelon'],
  ['watermelon','replay','blue7','bell','cherry','seven','bar','replay','bell','watermelon','cherry','bar','seven','bell','replay','blue7','watermelon','cherry','replay','bell','bar'],
  ['replay','cherry','bell','bar','watermelon','blue7','seven','replay','bell','watermelon','cherry','bell','bar','blue7','replay','seven','cherry','replay','watermelon','bar','bell']
 ].map(Object.freeze));
 const roles={seven:{tone:'big',name:'BIG BONUS!',payout:config.bigCoins},blue7:{tone:'big',name:'BIG BONUS!',payout:config.bigCoins},bar:{tone:'reg',name:'REG BONUS!',payout:config.regCoins},replay:{tone:'replay',name:'REPLAY',payout:0,replay:true},bell:{tone:'bell',name:'ベル',payout:15},cherry:{tone:'small',name:'チェリー',payout:5},watermelon:{tone:'small',name:'スイカ',payout:10}};
 function windowAt(i,k){const st=strips[i],n=st.length;return[st[(k+n-1)%n],st[k],st[(k+1)%n]];}
 function evaluate(windows){
  const wins=paylines.flatMap((rows,line)=>{const x=rows.map((r,i)=>windows[i][r]);return x.every(v=>v===x[0])?[{line,symbol:x[0],...roles[x[0]]}]:[];});
  // Corner cherries are single-left-reel small roles; a cherry triple already
  // earning the same corner is not counted a second time.
  for(const row of [0,2])if(windows[0][row]==='cherry'&&!wins.some(w=>w.symbol==='cherry'&&paylines[w.line]?.[0]===row))wins.push({line:null,row,corner:true,symbol:'cherry',tone:'small',name:'角チェリー',payout:5});
  return wins;
 }
 function outcome(positions){
  const windows=positions.map((k,i)=>windowAt(i,k)),wins=evaluate(windows),bonus=wins.filter(w=>['big','reg'].includes(w.tone)),replays=wins.filter(w=>w.replay),small=wins.filter(w=>w.payout&&!['big','reg'].includes(w.tone));
  // No overlapping bonus or mixed bonus/replay; simple consistent real-visible outcome.
  if(bonus.length>1||bonus.length&&wins.length>1||replays.length&&small.length)return null;
  const r=bonus[0]||replays[0]||small[0],tone=r?.tone||'miss',name=small.length>1?'複合当選！':r?.name||'はずれ';
  return{positions,windows,symbols:windows.map(w=>w[1]),wins,tone,name,payout:wins.reduce((a,w)=>a+w.payout,0),replay:!!replays.length};
 }
 const pools={big:[],reg:[],replay:[],bell:[],cherry:[],watermelon:[],miss:[]};
 for(let i=0;i<strips[0].length;i++)for(let j=0;j<strips[1].length;j++)for(let k=0;k<strips[2].length;k++){
  const r=outcome([i,j,k]);if(r)pools[r.tone==='small'?r.wins[0].symbol:r.tone].push(r);
 }
 const choose=(list,random)=>list[Math.min(list.length-1,Math.floor(random()*list.length))];
 function draw(random=Math.random,firstBonusGuarantee=false){
  const roll=random(),big=1/config.bigOdds,reg=1/config.regOdds;
  let key=firstBonusGuarantee?(roll<big/(big+reg)?'big':'reg'):roll<big?'big':roll<big+reg?'reg':null;
  if(!key){const r=random();key=r<.08?'replay':r<.18?'bell':r<.23?'cherry':r<.265?'watermelon':'miss';}
  // Each category has its own valid physical stop triples. Same independent strips used for movement.
  return choose(pools[key],random);
 }
 const timing=Object.freeze({start:700,between:700,reach:1350,miss:650,small:1250,replay:1250,align:1450,flare:1050,bonus:2700,medal:430,finalBonus:1550,deposit:900});
 const checkpointLines=['こんなもんか。','えっ、もう二万？','三万……ちょっと使いすぎたか。','四万か……さすがに笑えないな。','半分、消えたのか……。','六万……何やってんだ、俺。','七万……頭が痛い。','八万……財布を見るのが怖い。','もう九万……。','全部、使っちまった……。'];
 const checkpointCue=n=>n===1?'reaction':'reaction-'+String(n).padStart(2,'0');
 const checkpointArt=n=>n===1?'reaction':'reaction-'+String(n).padStart(2,'0');
  function create(random=Math.random){
  const s={phase:'deposit',cash:config.cash,coins:0,wonCoins:0,cashSpent:0,cashSpins:0,coinSpins:0,replaySpins:0,autoSpins:0,cornerWins:0,cashAfterBonus:0,spins:0,completed:0,big:0,reg:0,pending:0,payout:0,replay:false,billOpen:false,bills:0,checkpointDue:false,checkpoints:0,round:null,stopped:[false,false,false],source:null};
  const usable=()=>s.replay||s.coins>=config.coinCost||s.cash>=config.cashCost;
  const snapshot=()=>({...s,stopped:[...s.stopped],round:s.round?{...s.round,symbols:[...s.round.symbols],positions:[...s.round.positions],windows:s.round.windows.map(w=>[...w]),wins:s.round.wins.map(w=>({...w}))}:null,canSpin:usable()});
  const settled=()=>{if(s.checkpointDue){s.checkpointDue=false;s.checkpoints++;s.phase='checkpoint';return;}s.phase=usable()?'result':'exhausted';};
  return{
   read:snapshot,
   deposit(){if(s.phase!=='deposit'||s.cash<config.cashCost)return false;s.billOpen=true;s.bills++;s.phase='idle';return true;},
   spin(automatic=false){if(!['idle','result'].includes(s.phase))return false;if(!usable()){s.phase='exhausted';return false;}
    if(!s.replay&&s.coins<config.coinCost&&!s.billOpen){s.phase='deposit';return false;}
    s.source=s.replay?'replay':s.coins>=config.coinCost?'coin':'cash';s.replay=false;
    if(s.source==='coin'){s.coins-=config.coinCost;s.coinSpins++;}else if(s.source==='replay')s.replaySpins++;if(automatic)s.autoSpins++;
    if(s.source==='cash'){if(s.big+s.reg>0)s.cashAfterBonus+=config.cashCost;s.cash-=config.cashCost;s.cashSpent+=config.cashCost;s.cashSpins++;
      if(s.cashSpent%config.bill===0){s.billOpen=false;s.checkpointDue=true;}}
    s.spins++;s.phase='rolling';s.stopped=[false,false,false];s.payout=0;s.pending=0;/* One scripted first-session safety net; no changes to ordinary odds after spin 9. */s.round=draw(random,s.spins===9&&s.big+s.reg===0);return true;},
   stop(i){if(s.phase!=='rolling'||!Number.isInteger(i)||i<0||i>2||s.stopped[i])return null;s.stopped[i]=true;
    const last=s.stopped.every(Boolean),r=s.round;
    if(last){s.completed++;s.cornerWins+=r.wins.filter(w=>w.corner).length;
     if(r.tone==='big'||r.tone==='reg'){s[r.tone]++;s.pending=r.payout;s.phase='bonus';}
     else{if(r.payout){s.coins+=r.payout;s.wonCoins+=r.payout;s.payout=r.payout;}s.replay=!!r.replay;settled();}}
    return{symbol:r.symbols[i],position:r.positions[i],window:r.windows[i],result:r,last};},
   payoutStep(){if(s.phase!=='bonus'||s.pending<=0)return 0;const n=Math.min(50,s.pending);s.pending-=n;s.coins+=n;s.wonCoins+=n;s.payout+=n;if(!s.pending)settled();return n;},
   proceed(){if(s.phase!=='checkpoint')return false;if(!usable()){s.phase='exhausted';return true;}
    s.phase=(!s.replay&&s.coins<config.coinCost&&!s.billOpen)?'deposit':'idle';return true;},
   finish(){if(s.phase==='done'||(s.checkpoints<1&&s.phase!=='exhausted'))return false;s.phase='done';return true;}
  };
 }
 function diagnose(s){
  const spent=s.cashSpent,autoRate=s.spins?Math.round(s.autoSpins/s.spins*100):0;
  let profile=spent<=10000?{rank:'A',title:'引き際マスター',line:'最初の区切りでスパッと終了！ 冷静にストップできたね。',tag:'即撤退タイプ'}:spent<=30000?{rank:'B',title:'マイペース派',line:'少し遊んで、ちゃんと区切りを付けられたね。',tag:'ほどほどタイプ'}:spent<=60000?{rank:'C',title:'熱中しがち派',line:'気づけば予算のかなりの部分を使っていたね。区切りを意識しよう。',tag:'熱中タイプ'}:spent<100000?{rank:'D',title:'深追い注意！',line:'予定より長く続けてしまったかも。次は先に上限を決めよう。',tag:'深追いタイプ'}:{rank:'E',title:'財布、限界です！',line:'ゲーム内の現金を全部使用。遊び始める前に、終える金額を決めよう。',tag:'予算全消費タイプ'};
  if(spent>10000&&spent<=60000&&autoRate>=70)profile={rank:profile.rank,title:'オートにおまかせ派',line:'自動回転を多く使ったね。続ける時間と予算は意識しておこう。',tag:'おまかせタイプ'};
  else if(spent>30000&&spent<70000&&s.cashAfterBonus>=10000)profile={rank:'C',title:'当たりを追いがち派',line:'ボーナス後も現金を追加していたね。次は早めに区切ってみよう。',tag:'追いかけタイプ'};
  return{...profile,autoRate,spent,remaining:s.cash,coins:s.coins,spins:s.spins,big:s.big,reg:s.reg,cornerWins:s.cornerWins,autoSpins:s.autoSpins,replaySpins:s.replaySpins};
 }
 const ART='art/slot303/', SOUND='audio/slot303/', OLD='audio/slot297/';
 const asset=n=>ART+n+'.webp?v=303';
 const premium=n=>'art/slot307/'+n+'.webp?v=307';
 const sounds=['lever','reel-loop','stop-left','stop-middle','stop-right','reach','replay','bell','bonus','miss','deposit','coin','reg','reaction',...Array.from({length:9},(_,i)=>checkpointCue(i+2))];
 const symbol=n=>'<span class="slot303-symbol" aria-label="'+labels[n]+'"><img src="'+asset('symbol-'+n)+'" alt="" draggable="false"></span>';
 const yen=n=>n.toLocaleString('ja-JP')+'円';
 function makeFoley(muted,blocked){
  const bank=new Map(),fresh=new Set(['deposit','coin','reg','reaction']);let running=false,attempt=false;
  if(typeof Audio==='function')for(const n of sounds){const a=new Audio(n==='reaction'?'audio/voice303/slot303-first-checkpoint.mp3?v=303':n.startsWith('reaction-')?'audio/voice305/slot305-checkpoint-'+n.slice(-2)+'.mp3?v=305':(fresh.has(n)?SOUND:OLD)+n+'.mp3?v='+ (fresh.has(n)?'303':'297'));a.preload=n==='reaction'?'auto':'auto';a.volume=n==='reel-loop'?.22:n.startsWith('reaction')?.86:n==='bonus'?.86:.76;a.loop=n==='reel-loop';bank.set(n,a);}
  function stop(n){const a=bank.get(n);if(!a)return;try{a.pause();a.currentTime=0;}catch{}}
  function play(n){const a=bank.get(n);if(!a||blocked()||muted())return;try{a.pause();a.currentTime=0;a.play()?.catch?.(()=>{});}catch{}}
  function silence(){for(const n of sounds)stop(n);attempt=false;}
  return{play,spin(){running=true;attempt=true;play('reel-loop');},end(){running=false;attempt=false;stop('reel-loop');},refresh(rolling){if(blocked()||muted()){silence();return;}if(running&&rolling){if(!attempt){attempt=true;play('reel-loop');}}else{attempt=false;stop('reel-loop');}},silence,destroy(){running=false;silence();bank.clear();}};
 }
 function mount({root,done,muted=()=>false,blocked=()=>false,random=Math.random}){
  const engine=create(random), reduce=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  let alive=true,paused=false,auto=false,frame=0,last=performance.now(),delay=0,autoWait=0,bonusWait=0,bonusShown=false,bonusStage='',exitQueued=false,resultShown=false,phaseSeen='',lastTone='',lastName='',drag=null,stopsThis=0,depositPlayed=false,checkpointPlayed=0,autoAfterDeposit=false;
  const fx=makeFoley(muted,()=>paused||blocked());
  root.hidden=false;root.removeAttribute('aria-hidden');root.dataset.slot303='yes';
  root.innerHTML='<section class="slot303-layout" aria-label="MILK PANIC パチスロ"><header class="slot303-ledger"><div class="slot305-counter"><small>GAME</small><b data-spins></b></div><div class="slot305-counter slot305-big"><small>BIG</small><b data-big></b></div><div class="slot305-counter slot305-reg"><small>REG</small><b data-reg></b></div><div class="slot305-wallet"><span>現金 <b data-cash></b></span><span>MEDAL <b data-coins></b></span><small data-spent></small></div></header><div class="slot303-cabinet"><img class="slot303-body" src="'+asset('cabinet')+'" alt="" draggable="false"><div class="slot303-lcd" hidden><img alt="" draggable="false"></div><div class="slot303-reels">'+[0,1,2].map(i=>'<div class="slot303-window" data-no="'+i+'"><div class="slot303-strip"></div></div>').join('')+'<svg class="slot305-paylines" viewBox="0 0 300 300" preserveAspectRatio="none" aria-hidden="true">'+paylines.map((rows,i)=>'<polyline data-payline="'+i+'" points="'+rows.map((r,j)=>(50+100*j)+','+(50+100*r)).join(' ')+'"/>').join('')+'<rect data-corner="0" x="5" y="4" width="90" height="92" rx="8"/><rect data-corner="2" x="5" y="204" width="90" height="92" rx="8"/></svg></div><button class="slot303-lever" type="button" aria-label="レバーを引く"><i></i></button>'+[0,1,2].map(i=>'<button class="slot303-stop" type="button" data-no="'+i+'" aria-label="'+['左','中','右'][i]+'リール停止"><i></i></button>').join('')+'<div class="slot303-panel" aria-live="polite"><b data-message>レバーを引け！</b><span data-small></span></div><div class="slot303-tray" aria-hidden="true"></div><div class="slot303-payout" hidden><img src="'+asset('coin')+'" alt=""><strong data-payout>0</strong><small>枚 払出</small></div></div><footer class="slot303-controls"><button data-auto type="button" aria-pressed="false" hidden>オート</button><button data-exit type="button" hidden>ギャンブルはやめる</button></footer><aside class="slot303-story" hidden><img alt="" draggable="false"><div class="slot303-story-caption"><small class="slot338-caption-tag" data-story-tag></small><b data-story-title></b><p data-story-line></p><div><button data-story-next type="button"></button><button data-story-exit type="button" hidden>ギャンブルはやめる</button></div></div></aside><div class="slot307-flare" hidden aria-hidden="true"><img src="'+premium('flare')+'" alt="" draggable="false"><strong data-flare-title></strong></div><div class="slot303-impact" hidden aria-hidden="true"><img class="slot303-impact-echo" alt="" draggable="false"><img class="slot303-impact-main" alt="" draggable="false"></div><aside class="slot307-result" hidden aria-label="ギャンブル診断リザルト"><img class="slot307-result-art" src="'+premium('result')+'" alt="診断するみるく" draggable="false"><div class="slot307-result-heading"><small>MILK PANIC</small><b>ギャンブル診断</b></div><div class="slot307-result-card"><span class="slot307-result-tag" data-result-tag></span><h2 data-result-title></h2><p data-result-line></p><div class="slot307-result-grid"><div><small>総回転数</small><b data-result-spins></b></div><div><small>現金使用</small><b data-result-spent></b></div><div><small>現金残高</small><b data-result-cash></b></div><div><small>残りメダル</small><b data-result-medal></b></div><div><small>BIG / REG</small><b data-result-bonus></b></div><div><small>オート回転率</small><b data-result-auto></b></div></div><small class="slot307-result-note">ゲーム内の遊び方の評価です。</small><button type="button" data-result-next>ストーリーへ戻る　›</button></div></aside></section>';
  const q=s=>root.querySelector(s),cab=q('.slot303-cabinet'),lever=q('.slot303-lever'),stops=[...root.querySelectorAll('.slot303-stop')],windows=[...root.querySelectorAll('.slot303-window')],lcd=q('.slot303-lcd'),lcdArt=lcd.querySelector('img'),tray=q('.slot303-tray'),impact=q('.slot303-impact'),story=q('.slot303-story'),storyArt=story.querySelector('img'),next=q('[data-story-next]'),autoButton=q('[data-auto]'),flare=q('.slot307-flare'),resultView=q('.slot307-result'),resultNext=q('[data-result-next]');
  const wr=(el,value)=>{if(el.textContent!==String(value))el.textContent=String(value);};
  function animate(node,frames,duration){if(reduce||!node?.animate)return;try{node.getAnimations?.().forEach(a=>a.cancel());node.animate(frames,{duration,easing:'cubic-bezier(.16,.75,.25,1)',fill:'none'});}catch{}}
  function kick(power=1){animate(cab,[{transform:'translate(0,0)'},{transform:'translate('+(-3*power)+'px,'+(2*power)+'px)'},{transform:'translate('+(3*power)+'px,'+(-2*power)+'px)'},{transform:'translate(-1px,0)'},{transform:'translate(0,0)'}],220+power*65);}
  function lcdShow(n){lcdArt.src=asset(n);lcdArt.alt=n==='reach'?'激アツ！':n==='replay'?'REPLAY':n==='reg'?'REG BONUS!':'BIG BONUS!';lcd.dataset.kind=n;lcd.hidden=false;animate(lcdArt,[{transform:'scale(1.2)',opacity:0},{transform:'scale(1.04)',opacity:1},{transform:'scale(1)',opacity:1}],350);}
  function lcdClear(){lcd.hidden=true;delete lcd.dataset.kind;}
  function impactShow(n){const src=asset(n==='big'?'bonus':'reg');impact.hidden=false;impact.setAttribute('aria-hidden','false');const echo=impact.querySelector('.slot303-impact-echo'),main=impact.querySelector('.slot303-impact-main');echo.src=main.src=src;main.alt=n==='big'?'BIG BONUS!':'REG BONUS!';animate(echo,[{transform:'scale(.9)',opacity:1},{transform:'scale(1.4)',opacity:0}],800);animate(main,[{transform:'scale(1.35) rotate(-2deg)',opacity:0},{transform:'scale(.96)',opacity:1},{transform:'scale(1.03)'},{transform:'scale(1)'}],670);}
  function impactClear(){impact.hidden=true;impact.setAttribute('aria-hidden','true');}
  function flareShow(tone){flare.hidden=false;flare.dataset.tone=tone;wr(q('[data-flare-title]'),tone==='big'?'BIG BONUS':'REG BONUS');animate(flare.querySelector('img'),[{transform:'scale(.72)',opacity:0},{transform:'scale(1.13)',opacity:1},{transform:'scale(1)',opacity:1}],timing.flare);}
  function flareClear(){flare.hidden=true;delete flare.dataset.tone;}
  function showResult(){
   if(resultShown||!engine.finish())return;resultShown=true;auto=false;exitQueued=false;autoAfterDeposit=false;fx.silence();impactClear();flareClear();story.hidden=true;clearLines();
   const d=diagnose(engine.read());resultView.hidden=false;for(const e of [cab,q('.slot303-ledger'),q('.slot303-controls')]){e.inert=true;e.setAttribute('aria-hidden','true');}resultView.dataset.rank=d.rank;wr(q('[data-result-tag]'),d.tag);wr(q('[data-result-title]'),d.title);wr(q('[data-result-line]'),d.line);wr(q('[data-result-spins]'),d.spins+' G');wr(q('[data-result-spent]'),yen(d.spent));wr(q('[data-result-cash]'),yen(d.remaining));wr(q('[data-result-medal]'),d.coins+' 枚');wr(q('[data-result-bonus]'),d.big+' / '+d.reg);wr(q('[data-result-auto]'),d.autoRate+'%');delay=900;resultNext.disabled=true;animate(resultView.querySelector('.slot307-result-card'),[{transform:'translateY(15px)',opacity:0},{transform:'translateY(0)',opacity:1}],600);
  }
  function still(i,k){const n=strips[i][k];windows[i].dataset.rolling='no';windows[i].setAttribute('aria-label',labels[n]);const seq=windowAt(i,k);const el=windows[i].querySelector('.slot303-strip');el.removeAttribute('aria-hidden');el.innerHTML=seq.map(symbol).join('');animate(el,[{transform:'translateY(-10%)'},{transform:'translateY(3%)'},{transform:'translateY(0)'}],170);}
  function roll(i){const seq=strips[i];windows[i].querySelector('.slot303-strip').innerHTML=[...seq,...seq,...seq.slice(0,3)].map(symbol).join('');windows[i].querySelector('.slot303-strip').style.setProperty('--reel-offset',(-100*seq.length/3)+'%');windows[i].dataset.rolling='yes';windows[i].setAttribute('aria-label','回転中');windows[i].querySelector('.slot303-strip').setAttribute('aria-hidden','true');}
  let medalSerial=0;
  function medals(n){if(!n)return;q('.slot303-payout').hidden=false;wr(q('[data-payout]'),engine.read().payout);fx.play('coin');const count=Math.min(16,Math.max(4,Math.ceil(n/4)));
   for(let j=0;j<count;j++){const coin=document.createElement('img');coin.src=asset('coin');coin.alt='';coin.className='slot303-medal';const id=++medalSerial;coin.style.left=(13+(id*37)%75)+'%';coin.style.setProperty('--medal-angle',(-50+(id*43)%101)+'deg');coin.style.setProperty('--medal-drop',(3+id%6)+'px');coin.style.animationDelay=(j*17)+'ms';tray.append(coin);}
   while(tray.children.length>50)tray.firstElementChild?.remove();
  }
  function safeCheckpoint(){return Math.min(10,engine.read().checkpoints);}
  function showStory(phase){
   story.dataset.phase338=phase;
   const state=engine.read(),exit=q('[data-story-exit]');
   const titleTag=q('[data-story-tag]');
   if(titleTag)wr(titleTag,phase==='checkpoint'?'CHECK POINT':phase==='deposit'?'COIN SAND':'PLAY END');
   const buttonMode=phase==='deposit'?'continue':phase==='checkpoint'&&state.canSpin?'auto':'exit';
   next.dataset.action338=buttonMode;
   next.dataset.detail338=buttonMode==='auto'?'自動で回す':buttonMode==='continue'?'次のゲームへ':'診断結果へ';
   exit.dataset.action338='exit';exit.dataset.detail338='診断結果へ';
   next.setAttribute('aria-label',buttonMode==='auto'?'オート｜自動で回す':buttonMode==='continue'?'投入して続ける':'ギャンブルはやめる｜診断結果へ');
   exit.setAttribute('aria-label','ギャンブルはやめる｜診断結果へ');
   if(phase==='deposit'){
    storyArt.src=asset('sand');storyArt.alt='一万円札をコインサンドへ入れるおじさん';wr(q('[data-story-title]'),'一万円投入');wr(q('[data-story-line]'),'次の1万円分を準備する。');wr(next,'投入して続ける');
    if(!depositPlayed){depositPlayed=true;fx.play('deposit');}
   }else if(phase==='checkpoint'){
    const s=engine.read();storyArt.src=asset(checkpointArt(s.checkpoints));storyArt.alt='現金を使うほど憔悴したおじさん';
    wr(q('[data-story-title]'),'現金使用 '+yen(s.cashSpent));wr(q('[data-story-line]'),checkpointLines[s.checkpoints-1]);wr(next,s.canSpin?'オート':'ギャンブルはやめる');
    if(checkpointPlayed!==s.checkpoints){checkpointPlayed=s.checkpoints;fx.play(checkpointCue(s.checkpoints));}
   }else{
    storyArt.src=asset(checkpointArt(Math.max(1,safeCheckpoint())));storyArt.alt='遊技を終えるおじさん';wr(q('[data-story-title]'),'残高不足');wr(q('[data-story-line]'),'使える現金とコインがありません。');wr(next,'ギャンブルはやめる');
   }
   story.hidden=false;for(const e of [cab,q('.slot303-ledger'),q('.slot303-controls')])e.inert=true;delay=Math.max(delay,phase==='checkpoint'?1600:timing.deposit);animate(storyArt,[{transform:'scale(1.07)',opacity:0},{transform:'scale(1)',opacity:1}],500);
  }
  function clearStory(){story.hidden=true;delete story.dataset.phase338;for(const e of [cab,q('.slot303-ledger'),q('.slot303-controls')])e.inert=false;}
  function update(){
   const s=engine.read(),gate=paused||blocked()||delay>0||resultShown;root.dataset.paused=paused||blocked()?'yes':'no';cab.dataset.phase=s.phase;cab.dataset.effect=lastTone||'none';cab.dataset.paused=paused||blocked()?'yes':'no';
   wr(q('[data-cash]'),yen(s.cash));wr(q('[data-coins]'),s.coins.toLocaleString('ja-JP')+' 枚');wr(q('[data-spins]'),s.spins);wr(q('[data-spent]'),'現金使用 '+yen(s.cashSpent));wr(q('[data-big]'),s.big);wr(q('[data-reg]'),s.reg);
   lever.disabled=gate||exitQueued||!['idle','result'].includes(s.phase);
   stops.forEach((b,i)=>{b.disabled=gate||s.phase!=='rolling'||s.stopped[i];b.dataset.stopped=s.stopped[i]?'yes':'no';});
   autoButton.hidden=s.checkpoints<1;q('[data-exit]').hidden=s.checkpoints<1;q('[data-story-exit]').hidden=s.checkpoints<1||!s.canSpin;autoButton.disabled=paused||blocked()||s.checkpoints<1||['deposit','checkpoint','exhausted','done'].includes(s.phase)||exitQueued;autoButton.setAttribute('aria-pressed',String(auto));wr(autoButton,auto?'オート停止':'オート');
   wr(q('[data-message]'),s.phase==='rolling'?(lcd.dataset.kind==='reach'?'激アツ！ 最後のリールを止めろ！':'リールを止めろ！'):s.phase==='bonus'?(bonusStage==='align'?(lastTone==='big'?'7揃い！':'BAR揃い！'):lastName):s.phase==='result'?lastName||'次のゲームへ！':s.phase==='idle'?'レバーを引け！':s.phase==='checkpoint'?'一万円使用':s.phase==='deposit'?'コインサンドへ投入':'遊技終了');
   wr(q('[data-small]'),s.phase==='rolling'?(s.source==='coin'?'コイン50枚で回転中':s.source==='replay'?'リプレイ・消費なし':'現金1000円で回転中'):s.replay?'次回リプレイ・消費なし':s.phase==='bonus'?(bonusStage==='align'?'ボーナス確定':bonusStage==='payout'?s.pending+' 枚 払出中':'ボーナス演出中'):s.coins>=config.coinCost?'コイン50枚で回転':'現金1000円で回転');
   if(s.phase!==phaseSeen&&(!['checkpoint','exhausted'].includes(s.phase)||delay<=0)){
    phaseSeen=s.phase;
    if(['deposit','checkpoint','exhausted'].includes(s.phase)){if(s.phase==='deposit'&&auto)autoAfterDeposit=true;auto=false;autoWait=0;depositPlayed=false;showStory(s.phase);}
    else if(!story.hidden)clearStory();
   }
   next.disabled=paused||blocked()||delay>0||resultShown;q('[data-story-exit]').disabled=paused||blocked()||delay>0;resultNext.disabled=!resultShown||delay>0||paused||blocked();
  }
  function clearLines(){for(const n of root.querySelectorAll('[data-payline],[data-corner]')){n.removeAttribute('data-lit');n.removeAttribute('data-tone');}for(const n of root.querySelectorAll('.slot303-symbol[data-hit]'))n.removeAttribute('data-hit');}
  function showLines(wins){
   clearLines();for(const w of wins){
    const n=w.corner?q('[data-corner="'+w.row+'"]'):q('[data-payline="'+w.line+'"]');if(n){n.dataset.lit='yes';n.dataset.tone=w.tone;}
    if(w.tone!=='reach'){
     const cells=w.corner?[[0,w.row]]:paylines[w.line].map((r,i)=>[i,r]);
     for(const [i,r] of cells){const cell=windows[i].querySelectorAll('.slot303-symbol')[r];if(cell)cell.dataset.hit=w.tone;}
    }
   }
  }
  function begin(){
   if(!alive||paused||blocked()||delay>0||exitQueued||resultShown)return;
   const spun=engine.spin(auto);if(!spun){update();return;}
   lastTone='';lastName='';bonusShown=false;bonusStage='';bonusWait=0;stopsThis=0;autoWait=timing.start;impactClear();flareClear();lcdClear();clearLines();q('.slot303-payout').hidden=true;
   for(let i=0;i<3;i++)roll(i);delay=280;fx.play('lever');fx.spin();kick(.8);update();
  }
  function stop(i){
   if(!alive||paused||blocked()||delay>0)return;const out=engine.stop(i);if(!out)return;
   stopsThis++;still(i,out.position);fx.play(['stop-left','stop-middle','stop-right'][i]);kick(.45);
   const s=engine.read(),r=out.result;
   if(!out.last&&stopsThis===2){const ix=s.stopped.map((v,j)=>v?j:-1).filter(j=>j>=0),possible=paylines.flatMap((rows,line)=>{const a=r.windows[ix[0]][rows[ix[0]]],b=r.windows[ix[1]][rows[ix[1]]];return a===b&&['seven','blue7','bar'].includes(a)?[{line,tone:'reach'}]:[];});if(possible.length){showLines(possible);lcdShow('reach');lastTone='reach';delay=timing.reach;fx.play('reach');kick(2.1);}}
   if(out.last){
    fx.end();showLines(r.wins);lastTone=r.tone;lastName=r.name;
    if(['big','reg'].includes(r.tone)){lcdClear();bonusStage='align';delay=timing.align;bonusWait=timing.align;fx.play('bell');kick(.75);}
    else {if(r.tone==='replay'){lcdShow('replay');fx.play('replay');delay=timing.replay;}else if(r.payout){lcdClear();fx.play('bell');medals(r.payout);delay=timing.small;}else{lcdClear();fx.play('miss');delay=timing.miss;}}
   }
   autoWait=timing.between;update();
  }
  function finish(){
   const state=engine.read();if(!alive||resultShown||state.checkpoints<1&&state.phase!=='exhausted')return;
   auto=false;autoAfterDeposit=false;
   if(delay>0||['rolling','bonus'].includes(state.phase)){exitQueued=true;update();return;}
   showResult();update();
  }
  resultNext.addEventListener('click',()=>{if(!alive||!resultShown||delay>0||paused||blocked())return;fx.destroy();done();});
  q('[data-exit]').addEventListener('click',finish);q('[data-story-exit]').addEventListener('click',finish);
  next.addEventListener('click',()=>{if(paused||blocked()||delay>0)return;const p=engine.read().phase;if(p==='deposit'){if(engine.deposit()){auto=autoAfterDeposit;autoAfterDeposit=false;autoWait=0;}}else if(p==='checkpoint'){if(!engine.read().canSpin)return finish();if(engine.proceed()){const n=engine.read().phase;if(n==='deposit'){autoAfterDeposit=true;auto=false;}else{auto=n!=='exhausted';autoWait=0;}}}else if(p==='exhausted')return finish();update();});
  autoButton.addEventListener('click',()=>{if(paused||blocked()||exitQueued||resultShown||engine.read().checkpoints<1||['deposit','checkpoint','exhausted','done'].includes(engine.read().phase))return;auto=!auto;autoAfterDeposit=false;autoWait=0;update();});
  lever.addEventListener('click',begin);lever.addEventListener('pointerdown',e=>{drag=e.clientY;lever.setPointerCapture?.(e.pointerId);});lever.addEventListener('pointerup',e=>{if(drag!==null&&e.clientY-drag>=10)begin();drag=null;});lever.addEventListener('pointercancel',()=>{drag=null;});stops.forEach((b,i)=>b.addEventListener('click',()=>stop(i)));
  function tick(){
   if(!alive)return;const now=performance.now(),dt=Math.min(100,Math.max(0,now-last));last=now;const waiting=paused||blocked();
   if(!waiting){
    delay=Math.max(0,delay-dt);autoWait=Math.max(0,autoWait-dt);bonusWait=Math.max(0,bonusWait-dt);
    const s=engine.read();
    if(s.phase==='bonus'&&bonusWait<=0&&delay<=0){
     if(bonusStage==='align'){bonusStage='flare';flareShow(lastTone);fx.play('reach');kick(2.2);delay=bonusWait=timing.flare;}
     else if(bonusStage==='flare'){bonusStage='milk';flareClear();impactShow(lastTone);bonusShown=true;fx.play(lastTone==='big'?'bonus':'reg');kick(2.6);delay=bonusWait=timing.bonus;}
     else{
      if(bonusShown){impactClear();lcdShow(lastTone==='big'?'bonus':'reg');bonusShown=false;bonusStage='payout';}
      const n=engine.payoutStep();medals(n);kick(.7);bonusWait=timing.medal;delay=engine.read().phase==='bonus'?0:timing.finalBonus;autoWait=timing.between;
     }
    }else if(exitQueued&&delay<=0&&!['rolling','bonus'].includes(s.phase))showResult();
    else if((auto||exitQueued)&&delay<=0&&autoWait<=0){
     if(s.phase==='rolling'){const idx=s.stopped.indexOf(false);if(idx>=0)stop(idx);}
     else if(auto&&['idle','result'].includes(s.phase))begin();
    }
   }
   fx.refresh(engine.read().phase==='rolling');update();frame=setTimeout(tick,45);
  }
  const idlePositions=pools.miss[0].positions;idlePositions.forEach((pos,i)=>still(i,pos));update();frame=setTimeout(tick,45);
  return {read:engine.read,setPaused(v){paused=bool(v);last=performance.now();if(v)fx.silence();update();},destroy(){if(!alive)return;alive=false;clearTimeout(frame);fx.destroy();root.hidden=true;root.setAttribute('aria-hidden','true');delete root.dataset.slot303;root.replaceChildren();}};
 }
 const api={create,draw,config,symbols,labels,sounds,mount,paylines,strips,windowAt,evaluate,outcome,pools,timing,checkpointLines,diagnose};if(typeof module!=='undefined'&&module.exports)module.exports=api;if(typeof window!=='undefined')window.Slot303=api;
})();
