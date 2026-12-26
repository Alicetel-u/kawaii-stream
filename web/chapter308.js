/* Chapter 7: actual story only. VIRUS SNAKE gameplay is a later task. */
(() => {
 'use strict';
 window.applyChapter308 = packs => {
  const p=packs[5]?.states;
  if (!p?.['uncle296-irony'] || !p['next-stream296']) return false;
  const C='uncle308-', S='stage308-', END='next-stream308';
  const common={mode:'room',section:'chapter308',cut:false,music:'',dm263:'reaction',silentDialogue246:true,speaker:'',line:''};
  const art=shot=>C+shot;
  const rows=[
   [S+'opening','analysis',null,'',1400,'fade-in','keyboard308'],
   [C+'done','analysis','おじさん','……随分、手間取ってしまったな。'],
   [S+'call','analysis',null,'',1600,'hold','chat-arrival','call'],
   [S+'knock','door',null,'',1250,'hold','knock308'],
   [C+'arrive','door','ゆい','おじさん？　どうしたの？'],
   [C+'invite','explain','おじさん','ちょっと、これを見てくれないか。'],
   [C+'question','explain','ゆい','……何これ？'],
   [C+'sender','explain','おじさん','例のDMの送り主を調べてたんだ。'],
   [C+'program','skeptic','おじさん','どうやら、元はストリーマー育成プログラムらしい。'],
   [C+'scheme','skeptic','おじさん','パッと見、怪しい情報商材だが……'],
   [C+'original','skeptic','おじさん','いや、実際そうだったんだろう。'],
   [C+'singularity','skeptic','おじさん','だが、AIが自己改良を繰り返し、シンギュラリティを起こしてしまっている。'],
   [C+'surprise','yui-surprise','ゆい','……え？'],
   [C+'inspect','records','おじさん','もう少し、中身を見てみよう。'],
   [S+'records','records',null,'',5100,'hold','chat-arrival','records'],
   [C+'parallel','astonished','おじさん','……並行世界？'],
   [C+'possible','astonished','おじさん','そんなことが、本当に可能なのか……？'],
   [C+'actual','astonished','ゆい','でも……私、実際にあっちの世界にいたよ。'],
   [C+'yes','astonished','おじさん','……そう、だよな。'],
   [C+'records','astonished','おじさん','だとすれば、ここに書かれていることは……'],
   [S+'silence','astonished',null,'',2350,'hold'],
   [S+'alert','alert',null,'',3600,'signal','alarm308','alert'],
   [C+'noticed','alert','ゆい','……バレた！？'],
   [C+'danger','alert','おじさん','まずい……！　向こうから仕掛けてきやがった！'],
   [C+'counter','launch','おじさん','……だったら、こっちも対抗するしかない！'],
   [S+'launch','launch',null,'',1300,'fade-out','cow104-radio']
  ];
  rows.forEach(([id,shot,speaker,line,wait,kind,se,visual],i)=>{
   const next=rows[i+1]?.[0]||END;
   // Each still is a continuous shot only, never borrowed from another chapter.
   const s={...common,art:art(shot),artAlt:({
    analysis:'夜の部屋でコンピューターの解析を終えたおじさん',
    door:'おじさんの部屋に入ってくるゆい',
    explain:'モニターの資料を指し示し、ゆいに説明するおじさん',
    skeptic:'資料を読み解きながら考えるおじさん',
    'yui-surprise':'AIの自己進化に驚きの表情を浮かべるゆい',
    launch:'赤い光を浴びながら対抗プログラムを起動するおじさん',
    records:'二人の背後から見た並行世界の解析資料',
    astonished:'実験資料に驚くゆいとおじさん',
    alert:'突然赤くなった画面を見て動揺するゆいとおじさん'
   })[shot],next};
   if(wait){s.tower234Auto=wait;s.stage281=kind;if(se)s.stage281SE=se;if(visual)s.chapter308Visual=visual;}
   else {s.speaker=speaker;s.line=line;s.voice=id;s.displayLines=[line];}
   // This story move is about disbelief until AI detects the connection.
   if(i>=21)s.music='tension281';
   p[id]=s;
  });
  p[END]={...common,art:art('launch'),artAlt:'赤い警告画面と対抗プログラムを起動するおじさん',nextStream245:true,virus308Frontier:true};
  p['uncle296-irony'].next=S+'opening';
  return true;
 };
})();
