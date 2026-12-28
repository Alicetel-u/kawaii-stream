/* Presentation and input for the fictional local-only arcade game. */
(()=>{'use strict';
 const {create,W,H,GOAL,TIME,MAX_LIVES,CHANCE_SHIELD,CHANCE_RAGE}=window.Bug310Engine,base='art/bug310/',names=['title','arena','combo','fever','clear','milk','tail','enemy','food','core','gold','burst','rush','hunter'];
 const imageCache={};function preload(){for(const n of names)if(!imageCache[n]){const i=new Image();i.src=base+n+'.webp?v='+(n==='title'?319:315);imageCache[n]=i;}return imageCache;}
 function mount({root,muted=()=>false,audioContext=()=>null,blocked=()=>false,voice=null,stopVoice=null,done=()=>{}}){
  const imgs=preload(),E=create(),LW=W,LH=H;
  root.hidden=false;root.dataset.bug310='yes';
  root.innerHTML='<div class="bug310-title" role="group" aria-label="BUG BUG！ ういるすバトル！"><img src="'+base+'title.webp?v=319" alt="BUG BUG！ ういるすバトル！"><div class="bug310-title-guide" aria-hidden="true"><b>パクッと成長！ ぐるっと包囲！</b><span>データを集めて、ウイルスをバキッと撃破！</span></div><button type="button" class="bug310-start" aria-label="DIVE IN！ 画面タップで突入" disabled><span>DIVE IN！</span><small>TOUCH SCREEN</small></button></div><div class="bug338-guide" hidden role="group" aria-label="操作説明"><img src="art/rev338/bug-guide.webp?v=338" alt="みるくがハートの軌跡でウイルスを囲むイラスト" draggable="false"><div class="bug338-guide-card"><small>みるく</small><b>ぐるっと囲んで、<br>バグをやっつけよう！</b><span>データを集めて、ハートで包囲！</span></div><button type="button" aria-label="説明を読み終えて突入" disabled><span>TAP TO DIVE!</span></button></div><div class="bug310-play" hidden><header class="bug310-hud"><div><small>撃破</small><b class="bug310-data">00 / 08</b></div><div><small>TIME</small><b class="bug310-time">85</b></div><div><small>LIFE</small><b class="bug310-life">' + '♥'.repeat(MAX_LIVES) + '</b></div></header><div class="bug310-meter" aria-hidden="true"><i></i></div><canvas class="bug310-canvas" role="img" aria-label="自動で前進します。指を滑らせて方向転換。指を離しても進み続けます。尻尾でウイルスを囲んで撃破します。" tabindex="0"></canvas><footer><div class="bug310-controls" aria-label="親指操作エリア"><div class="bug310-control-mark" aria-hidden="true"><i></i></div><div class="bug310-control-copy"><strong class="bug310-message">ぐるっと包囲！</strong><span>自動前進　スワイプで方向転換</span><small class="bug310-score">SCORE 000000</small></div></div></footer><div class="bug310-stick" hidden aria-hidden="true"><i></i></div></div><div class="bug310-cut" hidden><img alt="" draggable="false"><div class="bug310-cut-word"></div><small class="bug310-cut-sub"></small><button class="bug310-cut-button" type="button" hidden><span class="bug310-action-label">LINK OUT！</span><small>TOUCH SCREEN</small></button></div><div class="bug310-note" hidden></div><div class="bug310-flash" aria-hidden="true"></div>';
  const q=s=>root.querySelector(s),title=q('.bug310-title'),tutorial=q('.bug338-guide'),tutorialBtn=tutorial?.querySelector('button'),tutorialArt=tutorial?.querySelector('img'),play=q('.bug310-play'),canvas=q('canvas'),ctx=canvas.getContext('2d'),cut=q('.bug310-cut'),cutImg=cut.querySelector('img'),cutWord=q('.bug310-cut-word'),cutSub=q('.bug310-cut-sub'),cutBtn=q('.bug310-cut-button'),cutLabel=q('.bug310-action-label'),start=q('.bug310-start'),note=q('.bug310-note'),flash=q('.bug310-flash'),data=q('.bug310-data'),time=q('.bug310-time'),life=q('.bug310-life'),message=q('.bug310-message'),score=q('.bug310-score'),controlHint=q('.bug310-control-copy span'),meter=q('.bug310-meter i'),stick=q('.bug310-stick'),knob=q('.bug310-stick i');
  let active=true,paused=false,raf=0,last=performance.now(),acc=0,fx=[],bubbles=[],hold=0,cutKind='',phase='title',recovery=0,guideTime=0,pointer=null,oldHud='',headFlip=false,flashTime=0,dpr=1,winTime=0,winPoint=null,resultHold=0,pendingCut=null,loops=[],rings=[],bursts=[],titleDelay=1.2,bounce=0,tutorialAge=0,tutorialVoice=0,tutorialStarted=false,tutorialDone=false,tutorialToken=0,tutorialBlocked=false;
  const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const PC_QUERY='(hover: hover) and (pointer: fine)';
  let inputMode=window.matchMedia?.(PC_QUERY)?.matches?'pc':'touch',mouseAim=null,heldKeys=new Set();
  const footerControls=q('.bug310-controls'),footerMark=q('.bug310-control-mark'),guideHint=q('.bug338-guide-card span');
  const mouseHint='クリックで移動 / WASD・矢印キー';
  function presentInput(){
   root.dataset.input339=inputMode;
   const pc=inputMode==='pc';
   canvas.setAttribute?.('aria-label',pc?'自動で前進します。クリックした地点へ移動します。到着後も進み続けます。WASD・矢印キーでも方向転換できます。尻尾でウイルスを囲んで撃破します。':'自動で前進します。指を滑らせて方向転換。指を離しても進み続けます。尻尾でウイルスを囲んで撃破します。');
   footerControls?.setAttribute?.('aria-label',pc?'PC操作：クリック移動、WASD、矢印キー':'親指操作エリア');
   if(footerMark)footerMark.dataset.pcKeys=pc?'W A S D':'';
   if(guideHint)guideHint.textContent=pc?'クリックで行き先を選んで囲もう！':'データを集めて、ハートで包囲！';
   controlHint.textContent=pc?mouseHint:'自動前進　スワイプで方向転換';oldHud='';
  }
  function switchInput(mode){if(inputMode===mode)return;releaseStick();inputMode=mode;presentInput();}
  function clearDesktop(){mouseAim=null;heldKeys.clear();}
  presentInput();
  function layout(){const r=canvas.getBoundingClientRect();if(r.width>0){dpr=Math.min(1.5,window.devicePixelRatio||1);canvas.width=Math.round(r.width*dpr);canvas.height=Math.round(r.height*dpr);}}
  function sound(kind,combo=1){if(muted())return;const ac=audioContext();if(!ac?.createOscillator)return;try{if(ac.state==='suspended')ac.resume().catch(()=>{});const now=ac.currentTime;let tones=kind==='eat'?[[450+Math.min(combo,8)*55,920+Math.min(combo,8)*75,.1,'triangle',.1]]:kind==='hit'?[[150,42,.23,'sawtooth',.1]]:kind==='smash'?[[200,49,.24,'sawtooth',.11],[890,120,.18,'square',.04]]:kind==='win'?[[90,32,.36,'triangle',.16],[880,1760,.31,'triangle',.045],[1200,2400,.45,'sine',.035]]:kind==='bossWarn'?[[180,275,.22,'square',.045],[330,440,.36,'triangle',.08]]:kind==='bossDash'?[[420,58,.28,'sawtooth',.1]]:kind==='bossChance'?[[780,1400,.21,'triangle',.08]]:kind==='fever'?[[250,1500,.38,'sawtooth',.075],[1100,2200,.24,'triangle',.05]]:[[540,1080,.15,'triangle',.08]];
   for(const [a,b,d,t,v] of tones){const o=ac.createOscillator(),g=ac.createGain();o.type=t;o.frequency.setValueAtTime(a,now);o.frequency.exponentialRampToValueAtTime(b,now+d);g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(v,now+.012);g.gain.exponentialRampToValueAtTime(.0001,now+d);o.connect(g);g.connect(ac.destination);o.start(now);o.stop(now+d+.02);o.onended=()=>{o.disconnect();g.disconnect();};}}
   catch{}
  }
  function drawSprite(n,x,y,w,h=w,flip=false,rotation=0){let i=imgs[n];if(!i?.complete||!i.naturalWidth){ctx.fillStyle=n==='enemy'||n==='core'?'#f12b4b':n==='gold'?'#ffc854':n==='milk'||n==='tail'?'#fc52ad':'#53d9ed';ctx.fillRect(x-w*.32,y-h*.32,w*.64,h*.64);return;}const r=Math.min(w/i.naturalWidth,h/i.naturalHeight),iw=i.naturalWidth*r,ih=i.naturalHeight*r;ctx.save();ctx.translate(x,y);if(rotation)ctx.rotate(rotation);if(flip)ctx.scale(-1,1);ctx.drawImage(i,-iw/2,-ih/2,iw,ih);ctx.restore();}
  const center=p=>({x:p.x,y:p.y});
  function explode(x,y,color='#ff4da7',n=10,word=''){
   const p=center({x,y}),strong=n>=20;
   for(let i=0;i<n&&fx.length<96;i++){const a=i*Math.PI*2/n+Math.random()*.4,v=(strong?85:45)+Math.random()*(strong?190:100);
    fx.push({x:p.x,y:p.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:strong?.7:.45,ttl:strong?.7:.45,color,size:strong?4+Math.random()*10:2+Math.random()*5,rot:a,spin:(Math.random()-.5)*11,strong});}
   if(word){const priority=strong||word==='MAGNET！';if(priority)bubbles=bubbles.filter(b=>b.strong||Math.hypot(b.x-p.x,b.y-p.y)>40);
    if(priority||!bubbles.some(b=>Math.hypot(b.x-p.x,b.y-p.y)<34&&b.life>.25)){bubbles.push({x:p.x,y:p.y,word,life:priority?1.05:.7,ttl:priority?1.05:.7,strong:priority});}
    if(bubbles.length>8)bubbles.shift();
   }
   rings.push({x,y,life:strong?.72:.42,ttl:strong?.72:.42,color,strong});if(strong){bursts.push({x,y,life:.58,ttl:.58,size:n>=36?255:150,angle:Math.random()*.4-.2});if(bursts.length>5)bursts.shift();flashTime=.12;}
  }
  function label(text,x,y,size=12,color='#fff'){ctx.save();ctx.font='900 '+size+'px system-ui';ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=3;ctx.strokeStyle='#13061c';ctx.strokeText(text,x,y);ctx.fillStyle=color;ctx.fillText(text,x,y);ctx.restore();}
  function orbit(x,y,r,t,color,width=2){ctx.save();ctx.strokeStyle=color;ctx.lineWidth=width;for(let n=0;n<3;n++){const a=t+n*2*Math.PI/3;ctx.beginPath();ctx.arc(x,y,r,a,a+Math.PI*.43);ctx.stroke();}ctx.restore();}
  function strokeTrail(points,width,color){if(points.length<2)return;ctx.lineWidth=width;ctx.strokeStyle=color;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++)ctx.lineTo(points[i].x,points[i].y);ctx.stroke();}
  function draw(s,alpha,dt){
   if(!ctx||!canvas.width||!canvas.height)return;
   ctx.setTransform(canvas.width/LW,0,0,canvas.height/LH,0,0);ctx.clearRect(0,0,LW,LH);
   // A smooth, continuous luminous ribbon, not grid cells.
   if(s.magnet>0&&s.head){const a=s.head;orbit(a.x,a.y,87,-s.elapsed*3,'#6fedff80',2);orbit(a.x,a.y,75,s.elapsed*2,'#baf7ff55',1.5);}
   for(const p of s.food){const pulse=1+Math.sin(s.elapsed*5+p.x)*.10;
    if(s.magnet>0&&p.type==='food'&&Math.hypot(p.x-s.head.x,p.y-s.head.y)<92){ctx.strokeStyle='#9cf8ff77';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+(p.x-s.head.x)*.16,p.y+(p.y-s.head.y)*.16);ctx.stroke();}
ctx.globalAlpha=.20;ctx.fillStyle=p.type==='gold'?'#ffcf42':'#35e3ff';ctx.beginPath();ctx.ellipse(p.x,p.y+5,13,7,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;drawSprite(p.type,p.x,p.y,(p.type==='gold'?32:25)*pulse);}
   for(const e of s.enemies){
    const pulse=1+.065*Math.sin(s.elapsed*5+e.x),y=e.y+Math.sin(s.elapsed*6+e.id)*1.8,kind=e.motion||'idle',image=e.pattern==='rush'?'rush':e.pattern==='hunter'?'hunter':'enemy';
    if(kind==='warning'){ctx.save();ctx.globalAlpha=.65+.25*Math.sin(s.elapsed*24);ctx.strokeStyle='#ffdb70';ctx.lineWidth=3;ctx.setLineDash?.([6,5]);ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(e.dashX,e.dashY);ctx.stroke();ctx.restore();orbit(e.x,e.y,e.r+13,-s.elapsed*5,'#ffdf75',3);}
    if(kind==='dash'){ctx.save();ctx.globalAlpha=.22;drawSprite(image,e.x-(e.sign||1)*16,y,57);ctx.globalAlpha=.4;drawSprite(image,e.x-(e.sign||1)*8,y,57);ctx.restore();}
    ctx.fillStyle=kind==='stunned'?'#ffd2642a':e.pattern==='hunter'?'#10e7fe30':'#ff275824';ctx.beginPath();ctx.arc(e.x,e.y,e.r+8,0,Math.PI*2);ctx.fill();
    orbit(e.x,e.y,e.r+9,s.elapsed*(kind==='dash'?8:1.8)+e.x,kind==='stunned'?'#ffd879':kind==='warning'?'#ffcc57':e.pattern==='hunter'?'#63efff':'#ff395a',2.5);
    const tilt=kind==='dash'?(e.sign||1)*.22:Math.sin(s.elapsed*3+e.id)*.055;if(Math.sin(s.elapsed*8+e.id)>.91){ctx.save();ctx.globalAlpha=.3;drawSprite(image,e.x-4,y+1,59*pulse,59*pulse,false,tilt);drawSprite(image,e.x+3,y-2,59*pulse,59*pulse,false,-tilt);ctx.restore();}
    drawSprite(image,e.x,y,59*pulse,59*pulse,false,tilt);
    label(kind==='warning'?'DASH予告！':kind==='stunned'?'CHANCE！':e.pattern==='rush'?'RUSH':e.pattern==='hunter'?'CHASE':'VIRUS',e.x,e.y+37,10,kind==='warning'||kind==='stunned'?'#ffe48a':e.pattern==='hunter'?'#9af6ff':'#ffc1cd');
   }
   if(s.core){const c=s.core,rage=!c.shield,stun=c.motion==='stunned',warn=c.motion==='warning',dash=c.motion==='dash',alpha=stun?'#69f6ff':rage?'#ff554f':'#83f4ff';
    if(warn){
     const dx=c.dashX-c.x,dy=c.dashY-c.y,len=Math.max(1,Math.hypot(dx,dy)),nx=-dy/len,ny=dx/len;
     ctx.save();ctx.globalAlpha=.18+.12*Math.sin(s.elapsed*20);ctx.fillStyle='#ff283c';ctx.beginPath();ctx.moveTo(c.x+nx*43,c.y+ny*43);ctx.lineTo(c.dashX+nx*43,c.dashY+ny*43);ctx.lineTo(c.dashX-nx*43,c.dashY-ny*43);ctx.lineTo(c.x-nx*43,c.y-ny*43);ctx.closePath();ctx.fill();ctx.globalAlpha=.92;
     ctx.strokeStyle='#ffb45b';ctx.lineWidth=3;ctx.setLineDash?.([9,6]);ctx.lineDashOffset=-s.elapsed*55;ctx.beginPath();ctx.moveTo(c.x,c.y);ctx.lineTo(c.dashX,c.dashY);ctx.stroke();ctx.setLineDash?.([]);
     ctx.strokeStyle='#ff455b';ctx.lineWidth=3;ctx.beginPath();ctx.arc(c.dashX,c.dashY,42,0,Math.PI*2);ctx.stroke();ctx.restore();
    }
    if(dash){const dx=c.dashX-c.fromX,dy=c.dashY-c.fromY,n=Math.max(1,Math.hypot(dx,dy));ctx.save();for(let k=3;k>0;k--){ctx.globalAlpha=.42-k*.1;drawSprite('core',c.x-dx/n*17*k,c.y-dy/n*17*k,100);}ctx.restore();}
    if(!stun){
     // Big unmistakable, continuous force-field with a hexagonal lattice.
     const r=57,t=s.elapsed*(rage?1.25:.7),glow=rage?'#ff563f':'#45caff',edge=rage?'#ffb148':'#adfaff';
     ctx.save();ctx.fillStyle=rage?'#a322354f':'#3bcaff45';ctx.strokeStyle=glow;ctx.lineWidth=10;
     ctx.beginPath();ctx.arc(c.x,c.y,r,0,Math.PI*2);ctx.fill();ctx.stroke();
     ctx.strokeStyle=edge;ctx.lineWidth=3;ctx.beginPath();ctx.arc(c.x,c.y,r-2,0,Math.PI*2);ctx.stroke();
     ctx.strokeStyle=glow;ctx.lineWidth=2;ctx.globalAlpha=.78;
     for(let j=0;j<2;j++){const rr=r-(j?10:0);ctx.beginPath();for(let k=0;k<=6;k++){const a=t+k*Math.PI/3+(j?Math.PI/6:0);const x=c.x+Math.cos(a)*rr,y=c.y+Math.sin(a)*rr;k===0?ctx.moveTo(x,y):ctx.lineTo(x,y);}ctx.stroke();}
     ctx.globalAlpha=1;orbit(c.x,c.y,r+7,-t*2,edge,4);ctx.restore();
    }else{
     const remain=Math.max(0,1-c.motionTime/(rage?CHANCE_RAGE:CHANCE_SHIELD));
     ctx.save();ctx.strokeStyle='#65faff';ctx.lineWidth=4;ctx.beginPath();ctx.arc(c.x,c.y,56,-Math.PI/2,-Math.PI/2+Math.PI*2*remain);ctx.stroke();ctx.restore();
    }
    if(!stun&&Math.sin(s.elapsed*(rage?17:11))>.84){ctx.save();ctx.globalAlpha=.36;drawSprite('core',c.x-6,c.y+2,96);drawSprite('core',c.x+5,c.y-1,96);ctx.restore();}
    const size=94*(1+.055*Math.sin(s.elapsed*7)+(dash?.12:0));drawSprite('core',c.x,c.y,size,size,false,stun?Math.sin(s.elapsed*22)*.035:Math.sin(s.elapsed*(rage?5:2))*.065);
    const word=stun?'バリア解除！':warn?'バリア中・突進！':dash?'バリア中！':c.motion==='chain'?'連続攻撃！':c.motion==='evade'?'バリア中・回避！':'バリア中！';
    label(word,c.x,c.y-69,16,stun?'#a7f7ff':warn||dash||rage?'#ffd083':'#9af5ff');
    if(stun){const t=Math.max(0,1-c.motionTime/(rage?CHANCE_RAGE:CHANCE_SHIELD));ctx.fillStyle='#1b1231';ctx.fillRect(c.x-40,c.y+46,80,7);ctx.fillStyle='#7dfff5';ctx.fillRect(c.x-40,c.y+46,80*t,7);label('今だ！囲め！',c.x,c.y+66,13,'#b8ffff');}
   }
   const guide=s.progress===0?s.enemies[0]:s.core?.motion==='stunned'?s.core:null;
   // A small animated reticle marks the PC destination without obscuring characters.
   if(inputMode==='pc'&&mouseAim){const a=mouseAim;ctx.save();ctx.strokeStyle='#ffe6f5';ctx.lineWidth=1.8;ctx.globalAlpha=.92;ctx.beginPath();ctx.arc(a.x,a.y,9,0,Math.PI*2);ctx.stroke();ctx.strokeStyle='#ff4fa0';ctx.beginPath();for(let i=0;i<4;i++){const r=i*Math.PI/2;ctx.moveTo(a.x+Math.cos(r)*12,a.y+Math.sin(r)*12);ctx.lineTo(a.x+Math.cos(r)*17,a.y+Math.sin(r)*17);}ctx.stroke();ctx.restore();}
   if(guide){ctx.save();ctx.setLineDash?.([11,7]);ctx.lineDashOffset=-s.elapsed*26;ctx.strokeStyle=s.core?'#ffd273':'#ffaed9';ctx.lineWidth=2.4;ctx.globalAlpha=.85;ctx.beginPath();ctx.arc(guide.x,guide.y,s.core?67:57,0,Math.PI*2);ctx.stroke();ctx.restore();}
   const body=[s.head,...s.trail],width=15+Math.min(12,(s.length-340)*.020);
   strokeTrail(body,width+14,s.fever>0?'#ffd45031':'#ff43b52d');strokeTrail(body,width+7,'#1b0927');strokeTrail(body,width+3,s.fever>0?'#e78b26':'#f31083');strokeTrail(body,width,s.fever>0?'#ffcf53':'#ff91cd');strokeTrail(body,3,'#fff1fa');
   for(let i=body.length-1;i>3;i--)if(i%8===0){let p=body[i];const pulse=1+.07*Math.sin(s.elapsed*8-i*.22);drawSprite('tail',p.x,p.y,(width+10)*pulse,(width+10)*pulse,false,Math.sin(s.elapsed*5-i*.17)*.08);}
   for(let i=loops.length-1;i>=0;i--){const l=loops[i];l.life-=dt;if(l.life<=0){loops.splice(i,1);continue;}ctx.globalAlpha=Math.min(.56,l.life*1.25);ctx.fillStyle=l.core?'#ffe17c':'#ff4d9f';ctx.beginPath();ctx.moveTo(l.poly[0].x,l.poly[0].y);for(const p of l.poly)ctx.lineTo(p.x,p.y);ctx.closePath();ctx.fill();ctx.globalAlpha=Math.min(1,l.life*2);strokeTrail([...l.poly,l.poly[0]],12,l.core?'#ffca3b99':'#ff1c99a0');strokeTrail([...l.poly,l.poly[0]],5,'#fff2cb');ctx.globalAlpha=1;}
   for(let i=rings.length-1;i>=0;i--){const r=rings[i];r.life-=dt;if(r.life<=0){rings.splice(i,1);continue;}const t=1-r.life/r.ttl,max=r.strong?112:34;ctx.strokeStyle=r.color;ctx.globalAlpha=r.life/r.ttl;ctx.lineWidth=r.strong?4:2;ctx.beginPath();ctx.arc(r.x,r.y,8+t*max,0,Math.PI*2);ctx.stroke();if(r.strong){orbit(r.x,r.y,12+t*max*.66,t*5,'#fff4cf',3);}ctx.globalAlpha=1;}
   for(let i=bursts.length-1;i>=0;i--){const b=bursts[i];b.life-=dt;if(b.life<=0){bursts.splice(i,1);continue;}const t=1-b.life/b.ttl;ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.angle+t*.17);ctx.globalAlpha=Math.min(1,b.life*3.2);drawSprite('burst',0,0,b.size*(.35+Math.sqrt(t)*.85));ctx.restore();}
   if(s.head){const a=s.head;if(Math.cos(s.angle)<-.15)headFlip=true;else if(Math.cos(s.angle)>.15)headFlip=false;ctx.globalAlpha=s.invincible>0&&Math.floor(s.elapsed*10)%2===0?.62:1;bounce=Math.max(0,bounce-dt);const pulse=1+.12*Math.sin(Math.PI*Math.min(1,bounce/.22));let size=(69+Math.min(20,(s.length-340)*.028))*pulse;ctx.fillStyle='#210c38';ctx.beginPath();ctx.ellipse(a.x,a.y+12,size*.39,size*.25,0,0,Math.PI*2);ctx.fill();if(s.fever>0){ctx.strokeStyle='#ffd970';ctx.lineWidth=3;ctx.beginPath();ctx.arc(a.x,a.y,size*.54,0,Math.PI*2);ctx.stroke();}drawSprite('milk',a.x,a.y+Math.sin(s.elapsed*9)*1.5,size,size,headFlip,Math.sin(s.elapsed*5)*.045+Math.cos(s.angle)*.07);ctx.globalAlpha=1;}
   for(let i=fx.length-1;i>=0;i--){const f=fx[i];f.life-=dt;if(f.life<=0){fx.splice(i,1);continue;}f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=Math.pow(.5,dt);f.vy*=Math.pow(.5,dt);f.rot+=f.spin*dt;ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.rot);ctx.globalAlpha=f.life/f.ttl;ctx.fillStyle=f.color;ctx.beginPath();ctx.moveTo(-f.size,0);ctx.lineTo(0,-f.size*.55);ctx.lineTo(f.size,0);ctx.lineTo(0,f.size*.55);ctx.closePath();ctx.fill();if(f.strong){ctx.fillStyle='#fff8dc';ctx.fillRect(-f.size*.55,-.6,f.size,1.2);}ctx.restore();}ctx.globalAlpha=1;
   for(let i=bubbles.length-1;i>=0;i--){const b=bubbles[i];b.life-=dt;if(b.life<=0){bubbles.splice(i,1);continue;}let age=b.ttl-b.life;ctx.save();ctx.globalAlpha=Math.min(1,b.life*3.5);let x=Math.max(52,Math.min(LW-52,b.x)),y=Math.max(32,b.y-20-age*42);ctx.translate(x,y);if(b.strong){ctx.rotate(-.11);const pop=1+.22*Math.max(0,1-age*5);ctx.scale(pop,pop);}ctx.textAlign='center';ctx.font='900 '+(b.strong?25:16)+'px system-ui';ctx.lineJoin='round';ctx.lineWidth=b.strong?6:3.5;ctx.strokeStyle='#18061d';ctx.strokeText(b.word,0,0);if(b.strong){ctx.lineWidth=2;ctx.strokeStyle='#ff4b9d';ctx.strokeText(b.word,0,-1);}ctx.fillStyle=b.strong?'#fff0a3':'#e1fbff';ctx.fillText(b.word,0,0);ctx.restore();}ctx.globalAlpha=1;
   if(s.core){
    const c=s.core,open=c.motion==='stunned',max=c.shield?CHANCE_SHIELD:CHANCE_RAGE;
    ctx.save();ctx.globalAlpha=.91;ctx.fillStyle='#10091ee6';ctx.beginPath();ctx.moveTo(22,9);ctx.lineTo(338,9);ctx.lineTo(327,67);ctx.lineTo(33,67);ctx.closePath();ctx.fill();ctx.globalAlpha=1;
    ctx.strokeStyle=open?'#75fff4':c.shield?'#5bccff':'#ff8b63';ctx.lineWidth=2.2;ctx.stroke();
    if(open){
     label('CHANCE!!',180,35,27,'#fff4a2');label('今だ！ぐるっと囲め！',180,57,17,'#aafcff');
     ctx.fillStyle='#173b47';ctx.fillRect(44,69,272,5);ctx.fillStyle='#6effdb';ctx.fillRect(44,69,272*Math.max(0,1-c.motionTime/max),5);
    }else{
     label(c.shield?'BARRIER  1 / 2':'RAGE BARRIER  2 / 2',180,31,20,c.shield?'#a5edff':'#ffd099');
     label('突進を避けて CHANCE を待て！',180,55,15,'#fff2d6');
    }ctx.restore();
   }

  }
  function hud(s){const d=String(s.progress).padStart(2,'0')+' / '+GOAL,t=String(Math.max(0,Math.ceil(TIME-s.elapsed))).padStart(2,'0'),l='♥'.repeat(s.life)+'♡'.repeat(MAX_LIVES-s.life),m=s.core?(s.core.motion==='stunned'?'CHANCE！ 今だ、包囲！':s.core.motion==='warning'?'DANGER！ 突進を回避！':s.core.motion==='dash'||s.core.motion==='chain'?'DASH！ 逃げろ！':s.core.shield?'バリア中！':'暴走バリア中！'):s.fever>0?'FEVER！ 無敵で包囲！':s.magnet>0?'MAGNET！ パクパク吸引！':s.combo>=2?s.combo+' COMBO！':'ぐるっと包囲！',sc='SCORE '+String(s.score).padStart(6,'0'),key=[d,t,l,m,sc,Math.ceil(s.fever)].join('|');if(oldHud===key)return;oldHud=key;data.textContent=d;time.textContent=t;life.textContent=l;message.textContent=m;controlHint.textContent=s.core?(s.core.motion==='stunned'?'バリア解除中だけ包囲が有効':'突進を回避 → CHANCEで囲む'):(inputMode==='pc'?mouseHint:'自動前進　スワイプで方向転換');score.textContent=sc;meter.style.transform='scaleX('+s.progress/GOAL+')';play.dataset.fever=s.fever>0?'yes':'';play.dataset.urgent=Number(t)<=10?'yes':'';}
  function setCut(kind,word,sub,seconds=0){cutKind=kind;hold=seconds;releaseStick();cut.hidden=false;cut.dataset.kind=kind;cutImg.src=base+kind+'.webp?v=313';cutWord.textContent=word;cutSub.textContent=sub;cutBtn.hidden=true;cut.classList.remove('bug310-pop');void cut.offsetWidth;cut.classList.add('bug310-pop');}
  function closeCut(){cut.hidden=true;cutKind='';hold=0;acc=0;cutBtn.hidden=true;}
  function showNote(text,sec){guideTime=0;note.textContent=text;note.hidden=false;recovery=sec;releaseStick();acc=0;}
  function finish(win){phase='result';if(win){setCut('clear','CORE BREAK！','MISSION COMPLETE！');cutLabel.textContent='LINK OUT！';cutBtn.setAttribute?.('aria-label','LINK OUT！ 画面タップで接続終了');resultHold=1.5;}else{setCut('arena','SYSTEM DOWN！','もう一度、バグをぶっ飛ばせ！');sound('hit');cutLabel.textContent='RE：DIVE！';cutBtn.setAttribute?.('aria-label','RE：DIVE！ 画面タップで再挑戦');resultHold=1.2;}}
  function onEvents(){for(const e of E.events()){switch(e.kind){
    case 'eat':bounce=.22;sound('eat',e.combo);explode(e.x,e.y,e.amount===2?'#ffe385':'#75f5ff',9,e.combo>=2?e.combo+'連鎖！':'バクッ！');break;
    case 'combo':if(!cutKind){pendingCut={kind:'combo',word:'BUG BUG！',sub:'包囲成功！ 次は動くウイルス！',seconds:1.05,time:.55};releaseStick();sound('combo');}break;
    case 'fever':sound('fever');if(e.count===1){pendingCut={kind:'fever',word:'バグバグ暴走！',sub:'無敵！ まとめて囲め！',seconds:1.48,time:.55};releaseStick();}else{showNote('暴走モード！',.75);}break;
    case 'core':sound('fever');showNote('突進をよけろ！\nCHANCE中に囲め！',2.05);break;
    case 'bossWarn':sound('bossWarn');break;
    case 'bossDash':sound('bossDash');explode(e.x,e.y,e.rage?'#ff314b':'#ff9c48',14);break;
    case 'bossChance':sound('bossChance');explode(e.x,e.y,'#73faff',22,'バリア解除！');break;
    case 'bossEvade':explode(e.x,e.y,'#d75dff',9,'回避！');break;
    case 'bossGuard':sound('hit');explode(e.x,e.y,'#87b8ff',14,'バリア中！');break;
    case 'magnet':sound('eat',5);explode(e.x,e.y,'#75f5ff',14,'MAGNET！');break;
    case 'shield':sound('smash');explode(e.old.x,e.old.y,'#7ff3ff',36,'SHIELD BREAK！');explode(e.core.x,e.core.y,'#ffe19a',20,'CORE OPEN！');showNote('バリア破壊！\n次は２連続突進！',1.55);break;
    case 'loop':loops.push({poly:e.poly,core:e.core,life:.82});sound('smash');break;
    case 'smash':explode(e.x,e.y,'#ff4399',25,e.count>1?e.count+'体撃破！':'包囲撃破！');break;
    case 'hit':sound('hit');if(e.life>0)showNote('ダメージ！  残り '+e.life,.95);flashTime=.17;break;
    case 'recover':acc=0;break;
    case 'won':break;
    case 'win':explode(e.x,e.y,'#fff194',36,'バキィン！');winPoint=center(e);winTime=.85;phase='winning';releaseStick();flashTime=.2;sound('win');break;
    case 'lost':finish(false);break;
   }}}
  function begin(){if(!active)return;tutorialToken++;stopVoice?.();if(tutorial)tutorial.hidden=true;E.restart();phase='play';pendingCut=null;winTime=0;winPoint=null;resultHold=0;title.hidden=true;play.hidden=false;closeCut();fx=[];bubbles=[];loops=[];rings=[];bursts=[];bounce=0;releaseStick();oldHud='';acc=0;note.hidden=false;note.textContent=inputMode==='pc'?'AUTO DRIVE！\nクリックで方向転換！':'AUTO DRIVE！\nスワイプで方向転換！';guideTime=1.25;recovery=0;E.start();E.steerVector(.45,-1,1);layout();canvas.focus({preventScroll:true});sound('combo');}
  function openTutorial(){phase='tutorial';title.hidden=true;tutorial.hidden=false;tutorialAge=0;tutorialStarted=tutorialDone=false;tutorialVoice=0;tutorialBtn.disabled=true;}
  function loop(now){if(!active)return;raf=requestAnimationFrame(loop);const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;if(paused||blocked()){if(pointer||mouseAim||heldKeys.size)releaseStick();if(phase==='tutorial'&&!tutorialBlocked){tutorialBlocked=true;tutorialToken++;stopVoice?.();if(!tutorialDone)tutorialStarted=false;tutorialBtn.disabled=true;}return;}
   if(phase==='tutorial'){
    if(tutorialBlocked){tutorialBlocked=false;}
    tutorialAge+=dt;
    if(!tutorialStarted&&tutorialAge>.22&&(tutorialArt.complete&&tutorialArt.naturalWidth||tutorialAge>1.3)){tutorialStarted=true;tutorialVoice=tutorialAge;const id=++tutorialToken;if(muted()||!voice)tutorialDone=true;else voice('voice338-bug-instruct',()=>{if(active&&phase==='tutorial'&&id===tutorialToken)tutorialDone=true;});}
    tutorialBtn.disabled=!tutorialStarted||tutorialAge-tutorialVoice<2.05||(!tutorialDone&&tutorialAge-tutorialVoice<3.5);return;
   }
   if(phase==='title'){if(titleDelay>0){titleDelay=Math.max(0,titleDelay-dt);if(titleDelay===0){start.disabled=false;title.dataset.ready='yes';}}return;}
   let s=E.read();
   if(phase==='play'){
    if(pendingCut){pendingCut.time-=dt;if(pendingCut.time<=0){const c=pendingCut;pendingCut=null;setCut(c.kind,c.word,c.sub,c.seconds);}}
    else if(hold>0){hold-=dt;if(hold<=0)closeCut();}
    else if(recovery>0){recovery-=dt;if(recovery<=0){if(E.read().phase==='recover'){E.resume();E.steerVector(.45,-1,1);note.textContent='RE：DRIVE！';guideTime=.65;}else note.hidden=true;acc=0;}}
    else {if(inputMode==='pc'&&mouseAim)advanceMouseAim(s.head);E.tick(dt);onEvents();if(guideTime>0){guideTime=Math.max(0,guideTime-dt);if(guideTime===0&&recovery<=0)note.hidden=true;}}
    s=E.read();hud(s);draw(s,1,dt);
   }
   if(phase==='winning'){winTime-=dt;draw(E.read(),1,dt);if(winPoint){const t=1-Math.max(0,winTime)/.85;ctx.strokeStyle='#ffe9aa';ctx.globalAlpha=1-t;ctx.lineWidth=5;ctx.beginPath();ctx.arc(winPoint.x,winPoint.y,12+t*130,0,Math.PI*2);ctx.stroke();ctx.strokeStyle='#ff32a4';ctx.lineWidth=3;ctx.beginPath();ctx.arc(winPoint.x,winPoint.y,8+t*83,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;}if(winTime<=0)finish(true);}
   if(phase==='result'&&resultHold>0){resultHold-=dt;if(resultHold<=0){cutBtn.hidden=false;cutBtn.focus();}}
   if(flashTime>0){flashTime-=dt;flash.style.opacity=reduce?'0':String(Math.min(.45,flashTime*2.7));}else if(flash.style.opacity!=='0')flash.style.opacity='0';
  }
  function activate(){return phase==='play'&&!blocked()&&!paused&&!cutKind&&!pendingCut&&recovery<=0;}
  // Floating, relative analogue control: the touch origin never means
  // a world-space destination. The thumb may stay below the playfield.
  function releaseStick(){pointer=null;stick.hidden=true;clearDesktop();if(E.read().phase==='running')E.coast();}
  function advanceMouseAim(head){
   const a=mouseAim;if(!a||!head)return;
   const dx=a.x-head.x,dy=a.y-head.y,d=Math.hypot(dx,dy);
   // Once reached, consume the target. A stationary cursor never traps
   // Milk in an oscillation, and the engine always continues forward.
   if(d<12){mouseAim=null;E.coast();return;}
   E.steerVector(dx,dy,Math.max(.43,Math.min(1,d/42)));
  }
  function aimAtMouse(e){
   if(!activate()||(e.button!==undefined&&e.button!==0))return;
   const r=canvas.getBoundingClientRect();
   if(!r.width||!r.height||e.clientX<r.left||e.clientX>r.left+r.width||e.clientY<r.top||e.clientY>r.top+r.height){return;}
   switchInput('pc');if(heldKeys.size)heldKeys.clear();
   const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
   mouseAim={x:clamp((e.clientX-r.left)/r.width*LW,19,LW-19),y:clamp((e.clientY-r.top)/r.height*LH,19,LH-19)};
   advanceMouseAim(E.read().head);
  }
  // Leaving the arena with the cursor never cancels a clicked destination.
  function blurDrive(){if(inputMode==='pc')releaseStick();}
  // Safari long presses must not select HUD/text or summon the clipboard UI.
  // Do not suppress selection or native interaction anywhere outside this mounted game.
  const ownerDoc=root.ownerDocument;
  function clearGameSelection(){const sel=ownerDoc?.getSelection?.();if(sel&&!sel.isCollapsed&&(root.contains(sel.anchorNode)||root.contains(sel.focusNode)))sel.removeAllRanges();}
  function preventNative(e){if(e.cancelable!==false)e.preventDefault();clearGameSelection();}
  const nativeEvents=['selectstart','contextmenu','dragstart'];
  for(const name of nativeEvents)root.addEventListener(name,preventNative);
  ownerDoc?.addEventListener('selectionchange',clearGameSelection);
  // Gameplay uses pointer events rather than synthesized click. Title/result
  // taps retain normal click behavior, so only suppress touch defaults on play.
  play.addEventListener('touchstart',preventNative,{passive:false});
  play.addEventListener('touchmove',preventNative,{passive:false});
  function down(e){
   if(pointer||phase!=='play'||blocked()||paused||cutKind||pendingCut||recovery>0)return;
   if(e.pointerType==='mouse'){aimAtMouse(e);if(e.button===0||e.button===undefined){canvas.focus({preventScroll:true});e.preventDefault();}return;}
   if(e.pointerType==='touch'||e.pointerType==='pen')switchInput('touch');
   clearGameSelection();const r=play.getBoundingClientRect();
   pointer={id:e.pointerId,x:e.clientX,y:e.clientY,radius:Math.max(24,Math.min(41,r.width*.105))};
   stick.style.left=(e.clientX-r.left)+'px';stick.style.top=(e.clientY-r.top)+'px';knob.style.transform='translate(-50%,-50%)';stick.hidden=false;
   play.setPointerCapture?.(e.pointerId);e.preventDefault();
  }
  function motion(e){
   // Hovering has no steering effect; only a new left click changes target.
   if(e.pointerType==='mouse')return;
   if(!pointer||e.pointerId!==pointer.id)return;
   if(phase!=='play'||blocked()||paused||cutKind||pendingCut||recovery>0){releaseStick();return;}
   const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y,d=Math.hypot(dx,dy),radius=pointer.radius,dead=5;
   const scale=d>radius?radius/d:1;knob.style.transform='translate(calc(-50% + '+(dx*scale)+'px),calc(-50% + '+(dy*scale)+'px))';
   if(d<dead){e.preventDefault();return;}
   if(activate())E.steerVector(dx,dy,Math.max(.32,Math.min(1,(d-dead)/(radius-dead))));
   e.preventDefault();
  }
  function up(e){if(pointer?.id===e.pointerId){releaseStick();e.preventDefault();}}
  const keys={arrowup:'up',arrowdown:'down',arrowleft:'left',arrowright:'right',w:'up',a:'left',s:'down',d:'right'};
  function applyKeys(){
   const dirs=new Set([...heldKeys].map(k=>keys[k])),dx=Number(dirs.has('right'))-Number(dirs.has('left')),dy=Number(dirs.has('down'))-Number(dirs.has('up'));
   if(dx||dy)E.steerVector(dx,dy,1);else E.coast();
  }
  function key(e){const k=String(e.key||'').toLowerCase();if(!keys[k]||!activate()||e.altKey||e.ctrlKey||e.metaKey)return;
   e.preventDefault();if(pointer)releaseStick();switchInput('pc');if(heldKeys.has(k))return;mouseAim=null;heldKeys.add(k);applyKeys();
  }
  function keyup(e){const k=String(e.key||'').toLowerCase();if(!heldKeys.delete(k))return;if(activate()){e.preventDefault();applyKeys();}}

  start.addEventListener('click',(e)=>{if(phase==='title'&&titleDelay<=0&&!blocked()&&!paused){if(e?.pointerType==='touch')switchInput('touch');else if(e?.pointerType==='mouse')switchInput('pc');if(tutorial&&window.HTMLElement&&root instanceof window.HTMLElement)openTutorial();else begin();}});tutorialBtn?.addEventListener('click',()=>{if(phase==='tutorial'&&!tutorialBtn.disabled&&!blocked()&&!paused)begin();});cutBtn.addEventListener('click',()=>{if(phase!=='result'||resultHold>0||blocked()||paused)return;if(cutKind==='clear'){phase='finished';done();}else begin();});
  window.addEventListener('blur',blurDrive);play.addEventListener('pointerdown',down);play.addEventListener('pointermove',motion);play.addEventListener('pointerup',up);play.addEventListener('pointercancel',up);play.addEventListener('lostpointercapture',up);window.addEventListener('keydown',key);window.addEventListener('keyup',keyup);window.addEventListener('resize',layout);let ro=typeof ResizeObserver==='function'?new ResizeObserver(layout):null;ro?.observe(canvas);
  raf=requestAnimationFrame(loop);
  return{setPaused(v){paused=!!v;last=performance.now();releaseStick();},destroy(){if(!active)return;active=false;tutorialToken++;stopVoice?.();cancelAnimationFrame(raf);window.removeEventListener('blur',blurDrive);clearDesktop();window.removeEventListener('keydown',key);window.removeEventListener('keyup',keyup);window.removeEventListener('resize',layout);for(const name of nativeEvents)root.removeEventListener?.(name,preventNative);ownerDoc?.removeEventListener('selectionchange',clearGameSelection);play.removeEventListener?.('touchstart',preventNative);play.removeEventListener?.('touchmove',preventNative);ro?.disconnect();root.hidden=true;delete root.dataset.bug310;delete root.dataset.input339;root.innerHTML='';}};
 }
 window.Bug310={mount,preload};
})();
