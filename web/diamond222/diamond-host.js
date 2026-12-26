(()=>{
'use strict';
const D=window.Diamond222;
const SFX={release:['part3/race/assets/tap197.wav',.57],hit:['audio/decision48/answer-hit.mp3',.71],metal:['diamond222/ball.mp3',.42],pocket:['diamond222/pocket.mp3',.58],whoosh:['part3/survival/sound/slash.mp3',.34],strong:['part3/race/assets/perfect197.wav',.62],change:['audio/round74/start-up76.mp3',.42],home:['part3/survival/sound/phase.mp3',.53]};
const VOICE={pitch:'ふふ、どの球が来ると思う？',bat:'さあ、打たせてもらうよ！',homer:'入ったー！ みるくの、ホームラン！',strike:'はい、三振いただき！',hit:'抜けたっ！',magic:'あれ？ 球、どこ行った？'};
const comments={pitch:[['もち','牛舎打線、いきまーす！'],['ねむポテ','長押し、さては魔球？'],['しぐれ','外の球、待ってるよ']],bat:[['初見もち','振る瞬間見せて！'],['すず','一発、見せて！'],['ハル','銀玉の反射きれい']],curve:[['おこめ','今の軌道、見た？'],['すず','え、そこで曲がるの！？']],trap:[['らむね','ちょ、球消えたｗ'],['ねむポテ','それ使うの反則〜！']],HR:[['こむぎ','天井まで飛んだｗｗ'],['らむね','特大ホームラン！！']],OUT:[['ツン','そこに守備いるんだよな〜'],['ハル','おもちゃのグラブ強い']],K:[['牛舎応援団','見逃したーー！'],['すず','その一球エグい']],hit:[['ねむポテ','穴に吸い込まれた！'],['もち','ランナー回って！']],rail:[['すず','フェンス直撃！'],['ハル','跳ね返った！']],change:[['こむぎ','次の回も見てる！'],['もち','まだいけるっ']]};
const outcome={K:['STRIKE OUT','三振'],OUT:['OUT','アウト'],HR:['HOME RUN','ホームラン'],'1B':['SINGLE','ヒット'],'2B':['DOUBLE','ツーベース'],'3B':['TRIPLE','スリーベース']};
const make=(tag,cls,txt)=>{let e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;};
window.applyDiamond222=packs=>{
 const st=packs[4]?.states;if(!st?.['room221-4'])return;st['room221-4'].next='diamond222-live';
 const common={mode:'live',section:'diamond-live',speaker:'みるく',diamond222:true,art:'holiday178-night',artAlt:'スタジオから牛舎のみんなに野球盤対決を呼びかけるみるく',music:'stream'};
 st['diamond222-live']={...common,cut:'live',line:'こんばんみるく！　今日は、牛舎ちゃんと野球盤で勝負！',voice:'diamond222-live',chat:[['もち','牛舎打線、準備できてるよ！'],['すず','消える魔球は禁止ねｗ']],next:'diamond222-play'};
 st['diamond222-play']={...common,music:'commentBattle',line:'',diamondGame:true,cut:false};
 for(const [id,line,chat] of [['win','見た？　今日のヒーローは、みるくだよ！','文句なしのヒーロー！'],['lose','むう、牛舎ちゃん、練習してきたでしょ。','こそ練バレたｗ'],['tie','引き分けかあ。次こそ決着ね！','これは再戦待ったなし！']]) st['diamond222-'+id]={...common,art:id==='lose'?'race182-lose':id==='win'?'race212-win-3':'holiday178-night',cut:false,line,voice:'diamond222-'+id,chat:[['すず',chat],['ねむポテ','この配信また見たい']],next:'title'};
};
window.makeDiamond222Host=({game,isMuted,onFinish,audioContext,syncMusic})=>{
 const root=make('section');root.id='diamond222';root.setAttribute('aria-label','牛舎対みるく 配信野球盤');game.append(root);
 const head=make('header','d-head');const brand=make('div','d-brand');brand.append(make('small','','DIAMOND LIVE  /  04'),make('b','','牛舎野球盤'));head.append(brand,make('small','','● ON AIR'));
 const scoreboard=make('div','d-score');scoreboard.setAttribute('aria-label','スコアボード');const left=make('div','d-team'),right=make('div','d-team last'),a=make('i','','0'),b=make('i','','0');left.append(make('span','','みるく'),a);right.append(b,make('span','','牛舎'));const center=make('div','d-inning'),inn=make('span'),strikes=make('small');center.append(inn,strikes);scoreboard.append(left,center,right);
 const live=make('div','d-broadcast'),pip=make('div','d-pip'),portrait=make('img');portrait.src='art/race212-win-3.webp';portrait.alt='みるくの実況ワイプ';pip.append(portrait,make('span','','MILK CAM'));
 const feed=make('div','d-feed'),comm=make('div','d-comment'),name=make('em'),msg=make('span'),reply=make('div','d-reply');comm.append(name,msg);feed.append(comm,reply);live.append(pip,feed);
 const field=make('div','d-field'),canvas=make('canvas');canvas.setAttribute('aria-label','銀玉の野球盤。攻撃時はタップで打つ');field.append(canvas);
 const guide=make('div','d-guide'), handIcon=make('span','d-hand'),handGlyph=document.createElementNS('http://www.w3.org/2000/svg','svg');handGlyph.setAttribute('viewBox','0 0 36 38');handGlyph.innerHTML='<path d="M9 19v-8a3 3 0 0 1 6 0v8-13a3 3 0 0 1 6 0v12-9a3 3 0 0 1 6 0v11-6a3 3 0 0 1 6 0v11c0 7-4 11-11 11h-2c-5 0-7-2-10-6l-7-8a3 3 0 0 1 4-4l4 3" fill="currentColor" stroke="#251220" stroke-width="2" stroke-linejoin="round"/>';handIcon.append(handGlyph);const tip=make('strong',''),detail=make('small',''),words=make('div','d-guidecopy');words.append(tip,detail);guide.append(handIcon,words);guide.setAttribute('aria-live','polite');
 const pulse=make('div','d-comet');pulse.setAttribute('aria-hidden','true');root.dataset.revision='223';root.tabIndex=0;root.setAttribute('role','application');
 const banner=make('div','d-banner');banner.setAttribute('role','status');const cinema=make('div','d-cinema');cinema.hidden=true;let ci=make('img'),cw=make('b','','HOME RUN!'),cs=make('small');ci.alt='';ci.src='art/diamond222-hr.webp';cinema.append(ci,cw,cs);root.append(field,head,scoreboard,live,guide,pulse,banner,cinema);
 const resize=new ResizeObserver(()=>{gfx?.resize?.()});const gfx=window.DiamondDraw222(canvas),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;let done=false,frame=0,last=0,pin=null,bannerUntil=-1,cinemaUntil=-1,lastSay=-30,finishAt=0,ending='',clock=0,chatIndex=0,chatTime=0,trail=[],fx=[],scorekey='',hand='',voice=null,active=new Set(),tok=0,locked=false;
 resize.observe(canvas);const sim=D.create((Date.now()^Math.floor(performance.now()*1000))>>>0,event),s=sim.s;s.coach=true;
 function quiet(){return document.hidden||document.querySelector('#qa-settings-panel')?.open;}
 function audio(url,gain,spoken=false){if(isMuted()||quiet()||done)return;
  if(spoken&&voice)voice.pause();let p=new Audio(url);p.volume=gain;p.preload='auto';active.add(p);if(spoken)voice=p;
  const clear=()=>{active.delete(p);if(p===voice)voice=null;};p.onended=p.onerror=clear;p.play().catch(clear);
 }
 const bank=new Map(),nodes=new Set();let bufferCtx=null;const prime=()=>{const c=audioContext?.();if(!c||done)return;if(c.state==='suspended')c.resume().catch(()=>{});if(c===bufferCtx)return;bufferCtx=c;
   for(const [key,[url]] of Object.entries(SFX)) fetch(url).then(r=>r.ok?r.arrayBuffer():null).then(a=>a&&c.decodeAudioData(a)).then(b=>{if(b&&!done)bank.set(key,b);}).catch(()=>{});};
 function fxSound(k,volume=1,delay=0,rate=1){if(isMuted()||done||quiet())return;const v=SFX[k],c=bufferCtx,b=bank.get(k);if(!v)return;
  if(c?.state==='running'&&b){const src=c.createBufferSource(),g=c.createGain();src.buffer=b;src.playbackRate.value=rate;g.gain.value=v[1]*volume;src.connect(g);g.connect(c.destination);nodes.add(src);src.onended=()=>{nodes.delete(src);src.disconnect();g.disconnect()};src.start(c.currentTime+delay);}
  else if(!delay)audio(v[0],v[1]*volume);}
 prime();
 function say(k,force=false){if(!VOICE[k]||!force&&s.clock-lastSay<2.1)return;reply.textContent='みるく「'+VOICE[k]+'」';audio('audio/diamond222/'+k+'.mp3',.91,true);lastSay=s.clock;}
 function chat(kind){const l=comments[kind]||comments.hit;const v=l[(chatIndex++)%l.length];name.textContent=v[0];msg.textContent=v[1];chatTime=s.clock;}
 function stamp(label,sub,secs=1.2){banner.replaceChildren(make('strong','',label),make('small','',sub));banner.classList.remove('d-pop');void banner.offsetWidth;banner.classList.add('d-pop');bannerUntil=s.clock+secs;}
 function bits(x,y,col='#ffd989',n=12){if(reduced)return;fx.push({x,y,ring:1,life:.32,total:.32,col});for(let i=0;i<n;i++){const a=i*6.28/n+Math.random()*.23,v=24+Math.random()*85;fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-12,col:i%4?col:'#fff5ce',size:1+Math.random()*4,life:.28+Math.random()*.27,total:.55});}}
 function change(){let n=1+Math.floor(s.half/2);stamp(sim.isBat()?'AT BAT':'ON THE MOUND',n+'回'+(sim.isBat()?'裏　みるくの攻撃':'表　みるくの守備'),1.55);say(sim.isBat()?'bat':'pitch',true);chat(sim.isBat()?'bat':'pitch');fxSound('change');}
 function event(type,info){
  if(type==='change')change();
  if(type==='ready'){trail=[];pin=null;s.armed=false;if(s.attempt===0&&s.at===2)chat(sim.isBat()?'bat':'pitch');}
  if(type==='throw'){fxSound('release');if(s.kind==='curve')chat('curve');bits(195,238,'#8de4db',8);}
  if(type==='trap'){fxSound('pocket');chat('trap');if(sim.isBat())say('magic');bits(195,375,'#f39ac0',7);}
  if(type==='whiff')fxSound('whoosh');
  if(type==='crack'){const power=info.quality>.75;fxSound('hit',1,0,power?1.08:1.17);fxSound('metal',.85,.008,1.12);fxSound('whoosh',power?.95:.62,.025,.85);root.dataset.contact=power?'sweet':'solid';pulse.classList.remove('burst');void pulse.offsetWidth;pulse.classList.add('burst');bits(s.ball.x,378,'#ffe9ad',power?33:18);}
  if(type==='bounce'||type==='peg'||type==='rail'){if(clock-(root._clink||-1)>.12){fxSound('metal');root._clink=clock;}if(type!=='bounce'){bits(s.ball.x,s.ball.y);if(type==='rail')chat('rail');}}
  if(type==='ball'){stamp('GOOD EYE','魔球を見送った',.75);}
  if(type==='strike'){stamp('STRIKE','あと一球',.65);}
  if(type==='result'){const [en,jp]=outcome[info.tag],add=info.runs?'　＋'+info.runs+'点':'';chat(comments[info.tag]?info.tag:'hit');
   if(info.tag==='HR'){ci.src=sim.isBat()?'art/diamond222-hr.webp':'art/race212-win-2.webp';ci.style.objectPosition=sim.isBat()?'58% 37%':'50% 26%';cw.textContent='HOME RUN!';cs.textContent=(sim.isBat()?'みるく':'牛舎')+add;cinema.hidden=false;cinemaUntil=s.clock+1.85;banner.replaceChildren();fxSound('home');if(sim.isBat())say('homer',true);}
   else {stamp(en,jp+add,1.05);if(info.b){fxSound('pocket');if(sim.isBat())say('hit');}else if(info.tag==='K'&&!sim.isBat()){say('strike',true);fxSound('strong');}}
  }
  if(type==='end'){ending=info.outcome;finishAt=clock+2.4;stamp(ending==='win'?'MILK WINS!':ending==='lose'?'COWSHED WINS!':'DRAW GAME',s.score[0]+' 対 '+s.score[1]+'　試合終了',10);fxSound('change');}
 }
 function sync(){let bat=sim.isBat(),scoreid=s.half+':'+s.strikes+':'+s.score.join(',')+':'+s.at;
  if(scoreid!==scorekey){scorekey=scoreid;a.textContent=s.score[0];b.textContent=s.score[1];inn.textContent=(1+Math.floor(s.half/2))+'回'+(bat?'裏':'表');strikes.textContent='S '+(s.strikes>=1?'●':'○')+(s.strikes>=2?'●':'○');}
  const time=pin?Math.max(0,(performance.now()-pin.time)/1000):0;const k=kind(time);
  root.dataset.holding=pin?'yes':'no';
  const nowBat=bat&&s.phase==='pitch',p=nowBat?s.t/s.span:0,sweet=nowBat&&p>=.785&&p<=1.18&&!s.hidden;
  const [h,sub]=s.phase==='end'?['試合終了','']:s.phase==='change'?[bat?'みるくの打席':'みるくの投球',bat?'銀玉が手元に来たらタップ':'画面のどこでも操作できるよ']:!bat&&s.phase==='ready'?(pin?[k==='drop'?'消える魔球':k==='curve'?'カーブ':'直球','指を離して投げる']:[s.pitchNo?'タップで投げる':'画面をタップして投げる','長押しすると変化球']):nowBat?(s.hidden?['消えた…！','見送っても大丈夫']:sweet?['いま！ タップ','画面のどこでもスイング'] :['銀玉を見て…','金の輪に来たらタップ']):bat&&s.phase==='ready'?['銀玉を待って…','手元に来たらタップ']:s.phase==='strike'?['ストライク','次の一球へ']:s.phase==='field'?['打球の行方は…','']:['',''];
  if(hand!==h+'|'+sub){hand=h+'|'+sub;tip.textContent=h;detail.textContent=sub;guide.hidden=!h;handIcon.hidden=!(s.phase==='ready'||nowBat&&!s.hidden);root.setAttribute('aria-label','配信野球盤　'+h+'　'+sub);}
  guide.dataset.hot=sweet||!!pin?'1':'0';root.dataset.clock=String(Math.floor(s.clock));
  root.dataset.phase=s.phase;root.dataset.side=bat?'bat':'pitch';root.dataset.inning=1+Math.floor(s.half/2);root.dataset.batter=s.at;root.dataset.strikes=s.strikes;root.dataset.score=s.score.join('-');root.dataset.pitch=s.kind;root.dataset.ball=s.hidden?'hidden':s.ball?'visible':'waiting';
 }
 function kind(sec){return sec>=.93&&s.magic?'drop':sec>=.38?'curve':'straight';}
 function press(e){if(done||quiet()||e.isPrimary===false||pin||e.button>0)return;prime();syncMusic?.();
   if(sim.isBat()){if(s.phase==='pitch')sim.swing();e.preventDefault();return;}if(s.phase!=='ready')return;
   pin={id:e.pointerId,time:performance.now()};s.armed=true;if(e.pointerId>=0)root.setPointerCapture?.(e.pointerId);e.preventDefault();}
 function release(e){if(!pin||pin.id!==e.pointerId)return;const p=pin;pin=null;s.armed=false;const sec=Math.max(0,(performance.now()-p.time)/1000),k=kind(sec);sim.pitch(k,k==='curve'?-.57:.06,sec<.2?.72:Math.min(1,.47+sec*.35));e.preventDefault();}
 function cancel(){pin=null;s.armed=false;}
 root.addEventListener('pointerdown',press);root.addEventListener('pointerup',release);root.addEventListener('pointercancel',cancel);root.addEventListener('lostpointercapture',cancel);
 root.addEventListener('contextmenu',e=>e.preventDefault());
 const keyEvent=e=>({pointerId:-1,button:0,preventDefault:()=>e.preventDefault()});
 function kb(e){if(quiet()||e.repeat||done||!['Enter','Space'].includes(e.code))return;press(keyEvent(e));}
 function ku(e){if(['Enter','Space'].includes(e.code))release(keyEvent(e));}
 document.addEventListener('keyup',ku);
 function stopAudio(){for(const src of nodes){try{src.stop()}catch{}}nodes.clear();for(let p of active){p.pause();}active.clear();voice=null;}
 function life(){if(quiet()){stopAudio();pin=null;s.armed=false;}last=0;}
 document.addEventListener('visibilitychange',life);document.addEventListener('keydown',kb);
 function tick(now){if(done)return;const dt=last?Math.max(0,Math.min((now-last)/1000,.38)):0;last=now;
  if(!quiet()){locked=false;clock+=dt;sim.advance(dt);if(finishAt&&clock>=finishAt){onFinish(ending);return;}if(s.clock>bannerUntil&&banner.childElementCount)banner.replaceChildren();if(s.clock>cinemaUntil)cinema.hidden=true;
   if(s.phase!=='end'&&s.clock-chatTime>4.4)chat(sim.isBat()?'bat':'pitch');fx=fx.filter(f=>{f.life-=dt;if(!f.ring){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=90*dt;}return f.life>0;});
   if(s.ball&&!s.hidden){trail.push({x:s.ball.x,y:s.ball.y-s.ball.z*.57,rawY:s.ball.y,z:s.ball.z});if(trail.length>8)trail.shift();}else trail=[];
   sync();gfx.draw(s,fx,trail,{reduced,hold:pin?Math.min(1,(now-pin.time)/930):0,aim:pin?-0.57:0});}
  else if(!locked){locked=true;stopAudio();pin=null;s.armed=false;}
  frame=requestAnimationFrame(tick);
 }
 change();sync();frame=requestAnimationFrame(tick);
 return {stopAudio,destroy(){done=true;cancelAnimationFrame(frame);resize.disconnect();stopAudio();document.removeEventListener('keydown',kb);document.removeEventListener('keyup',ku);document.removeEventListener('visibilitychange',life);root.remove();}};
};
})();
