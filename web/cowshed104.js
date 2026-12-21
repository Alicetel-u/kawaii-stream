(() => {
  'use strict';
  const hold='cow104-hold';
  const rows=[
    ['c2-start','greet','みるく','こんばんみるくー！',{cut:'live',music:'live',chat:[['ねむポテ','こんばんみるく！'],['ツン','きた'],['こむぎ','待ってたよー']]}],
    ['cow104-love','greet','みるく','大好きな牛舎のみんな、待っててくれたかな？',{music:'live',chat:[['こむぎ','待ってた！'],['初見もち','こんばんみるく！']]}],
    ['cow104-tease','tease','みるく','今日はね、みんなとやりたいことがあって……',{music:'live',cow104Auto:2200}],
    ['cow112-notice','tease','','',{music:'live',cow104Auto:820,cow112Notice:true}],
    ['cow104-man','man','','',{music:'live',cow104Auto:1100}],
    ['cow104-freeze','frozen','','',{music:'live',cow104Auto:5200,cow114StormVoice:['cow114-storm-man','cow114-storm-who','cow114-storm-behind']}],
    ['cow106-resume','react','みるく','あれ、止まってた？',{music:'live',chat:[['ハル','あ、映った'],['ねむポテ','いま戻ったよ']]}],
    ['cow106-voice-chat','react','','',{music:'live',cow104Auto:2900,chat:[['ツン','それより今、誰の声？ 「もう配信始まってる」って'],['初見もち','みるくのすぐ横から聞こえなかった？'],['こむぎ','今、部屋に入ってきた？']],cow113ChatVoice:['cow113-chat-tsun-voice','cow113-chat-mochi','cow113-chat-komugi']}],
    ['cow104-deny','react','みるく','違う違う！ 今の、そういうんじゃないから！',{music:'live'}],
    ['cow104-tsun','react','','',{music:'live',cow104Auto:1050,chat:[['ツン','どういうの？']],cow113ChatVoice:['cow113-chat-tsun-how']}],
    ['cow104-answer','react','みるく','……今から説明するところ！',{music:'live'}],
    ['cow104-cut','cut','','',{music:'commentBattle',cow104Auto:1630}],
    [hold,'hold','','',{music:'battle'}]
  ];
  const allowed=new Set(rows.map(r=>r[0]));
  const audio = Object.freeze({
    'c2-start':'col56-opening-1-0','cow104-man':'cow104-man',
    'cow104-love':'cow113-milk-love','cow104-tease':'cow113-milk-tease',
    'cow106-resume':'cow113-milk-resume','cow104-deny':'cow113-milk-deny',
    'cow104-answer':'cow113-milk-answer'
  });
  window.applyCowshed104=packs=>{
    const s=packs[2]?.states;
    if(!s?.['c2-start'])return;
    for(const [i,[key,phase,speaker,line,extra]] of rows.entries()){
      const art=key==='cow106-resume'||key==='cow106-voice-chat'?'cowshed108-resume'
        :phase==='react'||phase==='cut'||phase==='hold'?'c2-live2':'cowshed108-opening';
      s[key]={mode:'live',art,
        speaker,line,cow104:phase,...extra,...(audio[key]?{voice:audio[key]}:{}),
        ...(i<rows.length-1?{next:rows[i+1][0]}:{})};
    }
  };
  window.cowshed104ReviewKey=(chapter,key)=>chapter===1||
    chapter===2&&(key==='x2-job-entry'||key.startsWith('hotel101-')||allowed.has(key));
  window.cowshed104Hold=hold;

  const storm=[
    '男の声した','今の誰！？','え？','聞こえた','いまのもう一回','今日ソロだよね？',
    '切った！？','いきなり！？','映像だけ止まってる','声したよね','イヤホン取ってくる',
    '開始３秒だぞ','私も聞こえた','「もう配信始まってる」って','いま通知鳴った？',
    '誰か後ろにいる？','待って待って','おい今の','牛舎ざわざわ','開幕から何だよ',
    'わたしだけじゃなかった','画面止まった','無言で固まった','まだ笑ってる',
    '初見です何が起きてますか','常連ですこっちもわかりません','ちょっと待って聞き直す',
    'こっちはコメント見える','配信落ちた？','止まるタイミングよ','映像こっちも止まってる','ずっと同じ顔だ',
    'みるく聞こえてる？','今、部屋に入ってきた？','声だけ聞こえた','止まってるの私だけじゃない'
  ];
  const strike=[['誰！？',20],['男の声した！',34],['今切った？',50]];
  window.makeCowshed104=(scene)=>{
    const flood=scene.querySelector('#cow104-storm');
    const logo=scene.querySelector('#cow104-title');
    const back=scene.querySelector('#cow104-break');
    const impact=scene.querySelector('#cow118-impact');
    let storming=false,activePhase='';
    const clearImpact=()=>{if(impact){impact.hidden=true;impact.replaceChildren();}};
    function launchImpact(){
      if(!impact)return;
      const doc=scene.ownerDocument;
      impact.replaceChildren();
      const marks=[
        ['今の誰！？',17],['男の声した！',27],['誰か後ろにいる？',68],
        ['どういうの？',75],['配信止まってる？',82],['いまの聞いた？',34]
      ];
      for(const [i,[line,y]] of marks.entries()){
        const comment=doc.createElement('span');
        comment.className='cow118-echo';
        comment.textContent=line;
        comment.style.setProperty('--lane',y+'%');
        comment.style.setProperty('--lag',i*21+'ms');
        comment.style.setProperty('--side',i%2===0?'1':'-1');
        impact.append(comment);
      }
      const ring=doc.createElement('i'),glint=doc.createElement('i');
      ring.className='cow118-ring';glint.className='cow118-glint';impact.append(ring,glint);
      for(const side of ['upper','lower']){
        const piece=doc.createElement('img');
        piece.className='cow118-slice cow118-'+side;piece.alt='';piece.draggable=false;
        piece.src=logo.dataset.src;
        impact.append(piece);
      }
      for(let i=0;i<22;i++){
        const spark=doc.createElement('i');
        const angle=2*Math.PI*(i/22)+(i%3)*.033;
        const size=12+((i*11)%25);
        spark.className='cow118-spark';
        spark.style.setProperty('--dx',(Math.cos(angle)*size*1.65).toFixed(2)+'cqw');
        spark.style.setProperty('--dy',(Math.sin(angle)*size*1.10).toFixed(2)+'cqw');
        spark.style.setProperty('--spin',(angle*180/Math.PI).toFixed(2)+'deg');
        spark.style.setProperty('--spark-size',(1.05+(i%6)*.63)+'cqw');
        spark.style.setProperty('--stagger',i%4*11+'ms');
        impact.append(spark);
      }
      impact.hidden=false;
    }
    const clear=()=>{storming=false;flood.replaceChildren();flood.hidden=true;};
    function render(phase){
      scene.dataset.cow104=phase||'';
      back.hidden=phase!=='hold';
      logo.hidden=!['cut','hold'].includes(phase);
      if(phase==='cut'&&activePhase!=='cut'){
        clearImpact();
        logo.classList.remove('cow104-hit');void logo.offsetWidth;logo.classList.add('cow104-hit');
        launchImpact();
      }else if(phase!=='cut'){
        clearImpact();logo.classList.remove('cow104-hit');
      }
      activePhase=phase;
      if(phase!=='frozen'){if(storming||!flood.hidden)clear();return;}
      if(storming)return;
      storming=true;flood.hidden=false;
      const doc=scene.ownerDocument;
      for(let i=0;i<64;i++){
        const comment=doc.createElement('span');
        comment.className='cow104-fly';
        comment.textContent=storm[i%storm.length];
        const y=11+(i%11)*4.8+((i*7)%9)*.34;
        comment.style.setProperty('--lane',y.toFixed(2)+'%');
        comment.style.setProperty('--travel',(132+(i*29)%35)+'cqw');
        comment.style.setProperty('--dur',(1820+(i*137)%2140)+'ms');
        // First hit is dense, then another wave crosses while the feed is frozen.
        const delay=i<20?-((i*43)%370):i<48?(i-20)*54+(i*31)%175:2190+(i-48)*165+(i*31)%175;
        comment.style.setProperty('--delay',delay+'ms');
        comment.style.setProperty('--size',i%7===0?'large':i%3===0?'small':'normal');
        if(i%5===0)comment.classList.add('cow104-pink');
        flood.append(comment);
      }
      for(const [i,[line,y]] of strike.entries()){
        const comment=doc.createElement('strong');
        comment.className='cow104-strike';
        comment.textContent=line;
        comment.style.setProperty('--lane',y+'%');
        comment.style.setProperty('--delay',i*185+'ms');
        comment.style.setProperty('--left',(i===0?13:i===1?9:26)+'%');
        comment.style.setProperty('--tilt',(i===1?4:-6)+'deg');
        flood.append(comment);
      }
    }
    return {render};
  };
})();
