/* Final confrontation: the earlier fight becomes a cinematic, the same game
   is played once in the final mission, and the return is a year later. */
(()=>{'use strict';
 window.applyFinale324=packs=>{
  const p=packs[5]?.states;if(!p?.['stage322-end']||!p['zintro258-breath'])return false;
  const D='dialog324-',S='stage324-',END='next-stream324';
  const base={mode:'room',cut:false,section:'finale324',music:'',dm263:'reaction',silentDialogue246:true,speaker:'',line:''};
  const alt={ambush:'崩壊した街でゆいをかばうおじさん',arrival:'一人で感染世界へ転送されたおじさん',rain:'雨の日、空いた椅子の隣で待つゆい',autumn:'秋の街を一人で歩くゆい',winter:'雪を眺めるゆい',year:'一年経っても帰りを待つゆい',portal:'背後に転送の光が現れて振り向くゆい',fall:'転送の光からゆいの上へ落ちてくるおじさん',fallen:'ゆいとおじさんが一緒に倒れ、おじさんが床に手をつく',apology:'床から起き上がり気まずそうに謝るおじさん',hug:'涙を流しおじさんを抱きしめるゆい',smile:'一年ぶりに再会した二人'};
  const shot=n=>n==='black'?'dialog321-black':'finale324-'+n;
  const rows=[
   // Ordinary chapter 5 story remains intact. Only its playable fight is removed.
   [S+'ambush','ambush',null,'',2200,'hold','ambush324','ambush'],
   [S+'ambush-black','black',null,'',1250,'black'],
   // The new entrance, after the approved teleport scene.
   [S+'arrival','arrival',null,'',2100,'fade-in','transfer322','arrival'],
   [D+'arrival','arrival','おじさん','……これが、ゆいがいた世界か。'],
   [D+'alone','arrival','おじさん','絶対に帰ってやる。'],
   [S+'launch','arrival',null,'',1900,'fade-out',null,'mission'],
   // On a real defeat, restart this mission, never jump back into chapter 5 grief.
   [S+'retry','black',null,'',2500,'hold','radio321','retry'],
   // The illustrated detonation is followed directly by Yui's world. Seasons tell the story without explanatory captions.
   [S+'time-cut','rain',null,'',3200,'fade-in',null,null,'piano281'],
   [S+'autumn','autumn',null,'',3000,'hold',null,null,'piano281'],
   [S+'winter','winter',null,'',3200,'hold',null,null,'piano281'],
   [S+'year','year',null,'',2100,'fade-in',null,null,'piano281'],
   [D+'year','year','ゆい','もう一年たったんだよ……',null,null,null,null,'piano281'],
   [S+'silence','year',null,'',1900,'hold',null,null,'piano281'],
   [S+'portal','portal',null,'',2300,'hold','transfer322','portal','piano281'],
   [S+'materialize','fall',null,'',1600,'hold','vanish322','materialize','piano281'],
   [S+'fallen','fallen',null,'',1800,'hold',null,'impact','piano281'],
   [D+'return','apology','おじさん','すまん、戻る座標がゆいになってたから。',null,null,null,null,'piano281'],
   [D+'uncle','hug','ゆい','おじさん！',null,null,null,null,'piano281'],
   [S+'hug','hug',null,'',3800,'hold',null,'hug','piano281'],
   [D+'height','smile','おじさん','少し背が伸びたか？',null,null,null,null,'piano281'],
   [S+'smile','smile',null,'',4500,'hold',null,'smile','piano281'],
   [S+'end','smile',null,'',2000,'fade-out',null,null,'piano281']
  ];
  const yuiStart=rows.findIndex(r=>r[0]===S+'time-cut');
  rows.forEach(([id,n,speaker,line,wait,kind,se,visual,music],i)=>{
   const q={...base,art:shot(n),artAlt:n==='black'?'暗転':alt[n],music:i>=yuiStart?'piano281':music||'',next:rows[i+1]?.[0]||END};
   if(wait){q.stage281=kind;q.tower234Auto=wait;if(se)q.stage281SE=se;if(visual)q.chapter308Visual='final324-'+visual;}
   else{q.speaker=speaker;q.line=line;q.displayLines=[line];q.voice=id;}
   p[id]=q;
  });
  p['zintro258-breath'].next=S+'ambush';
  p[S+'ambush-black'].next='zloop262-grief-1';
  p['stage322-end'].next=S+'arrival';
  p[S+'launch'].next='final324-zombie';
  p['final324-zombie']={...base,zombie231:true,final324Battle:true,section:'finale324',music:'commentBattle',art:'finale324-arrival',artAlt:alt.arrival,next:S+'time-cut'};
  p[S+'retry'].next='final324-zombie';
  p[END]={...p['next-stream322'],music:'',section:END};
  return true;
 };
})();
