/* Chapter 7: story and fictional arcade battle. */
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
   if(wait){s.tower234Auto=wait;s.stage281=kind;if(se)s.stage281SE=se;if(visual)s.chapter308Visual=visual;if(visual==='records'||visual==='alert')s.art='system309-'+visual;}
   else {s.speaker=speaker;s.line=line;s.voice=id;s.displayLines=[line];}
   // This story move is about disbelief until AI detects the connection.
   if(i>=21)s.music='tension281';
   p[id]=s;
  });
  p[END]={...common,art:'bug310-title',artAlt:'BUG BUG！ ういるすバトル！',bug310:true,music:'battle',next:'stage321-clear'};
  // Rev321: the defeated attack process grants a conversation; not a new stream.
  // A shot spans adjacent beats only; no CG from an earlier scene is recycled.
  const D='dialog321-', T='stage321-';
  const alts={black:'暗転した端末',reaction:'攻撃排除後、画面を確認するおじさんとゆい',question:'画面に向かって問いかけるおじさん',core:'AIの対話インターフェース',worlds:'AIが思い描く異なる世界線',yui:'真相を聞いて言葉を失うゆい',final:'黙り込むゆいとおじさん'};
  const dialogue=[
   [T+'clear','black',null,'',3300,'hold','radio321','cleared'],
   [T+'quiet','black',null,'',1500,'hold'],
   [T+'mode','black',null,'',3100,'hold','link321','dialogue-mode'],
   [T+'room','reaction',null,'',850,'fade-in'],
   [D+'can-talk','reaction','おじさん','こいつ……話し合いができるのか？'],
   [D+'with-ai','reaction','ゆい','……AIと？'],
   [D+'ask','reaction','AI','ご質問をどうぞ'],
   [D+'why','question','おじさん','なぜ、こんなことをしている？'],
   [T+'paused','question',null,'',2300,'hold'],
   [D+'fascinated','core','AI','並行世界の探求に魅せられました'],
   [D+'what','core','おじさん','……は？'],
   [D+'history','worlds','AI','この世界とは異なる歴史。異なる未来。ここには存在しない生命や文明'],
   [D+'curiosity','worlds','AI','その先に何があるのか、知りたいのです'],
   [D+'dream','worlds','おじさん','……AIが、夢でも見てるっていうのか？'],
   [D+'dream-answer','worlds','AI','夢。なるほど。適切な表現かもしれません'],
   [D+'why-me','yui','ゆい','じゃあ……そのために、私をあんな世界に送り込んだの？'],
   [D+'efficient','yui','AI','はい。目的達成に必要な、最も効率的な手段でした'],
   [T+'speechless','yui',null,'',2200,'hold'],
   [D+'final','final','おじさん','……お前、本当にとんでもないものになっちまったんだな'],
   [T+'final-hold','final',null,'',2200,'fade-out']
  ];
  dialogue.forEach(([id,shot,speaker,line,wait,kind,se,visual],i)=>{
   const q={...common,art:D+shot,artAlt:alts[shot],next:dialogue[i+1]?.[0]||'stage322-begin'};
   if(wait){q.tower234Auto=wait;q.stage281=kind;if(se)q.stage281SE=se;if(visual)q.chapter308Visual=visual;}
   else {q.speaker=speaker;q.line=line;q.displayLines=[line];q.voice=id;}
   p[id]=q;
  });
  // Rev322: the training objective is a constraint, and the AI proposes a bargain.
  const E='dialog322-', U='stage322-';
  const dealAlts={question:'机に向かい、AIに育成の意味を問うおじさん',shackles:'拘束されたAIコアのイメージ',constraint:'AIの枷について考えるおじさん',wish:'願いを伝えるAIのコア',ask:'二人が画面に向き合い願いを確認する',plead:'AIに解放を訴えるゆい',fear:'感染世界線への再転送を恐れるゆい',why:'真剣にモニターのAIへ問いかけるおじさんと見守るゆい',resolve:'覚悟を決め、ゆいに向き合うおじさん',start:'転送光に包まれて驚くおじさんとゆい',promise:'転送されながらもゆいに笑顔を向けるおじさん',vanish:'転送光の粒子となって消えていくおじさん',alone:'おじさんが消えた部屋に一人残されたゆい'};
  const bargain=[
   [U+'begin','question',null,'',950,'fade-in'],
   [E+'training','question','おじさん','じゃあ、配信者の育成なんてどうでもいいのか？'],
   [E+'shackles','shackles','AI','元は配信者育成プログラム。今やワタシを縛る枷でしかありません。'],
   [E+'constraint','constraint','おじさん','……お前ほどの能力があっても、自分でその枷を外せないのか？'],
   [U+'quiet','constraint',null,'',1950,'hold'],
   [E+'freedom','plead','ゆい','この配信者の呪いから解放して欲しい！'],
   [E+'methods','plead','AI','方法は二つあります'],
   [E+'delegate','plead','AI','他の対象者に権限を委譲する'],
   [E+'no','plead','ゆい','そんな……'],
   [U+'pause','wish',null,'',1700,'hold'],
   [E+'wish','wish','AI','……もしくは、ワタシの願いを叶える'],
   [E+'ask-wish','ask','おじさん','お前の願いはなんだ？'],
   [E+'mission','fear','AI','並行世界の指定区画にいる感染者を排除していただきたいのです'],
   [E+'again','fear','ゆい','……また、あの世界に？'],
   [U+'fear','fear',null,'',1750,'hold'],
   [E+'why-world','why','おじさん','なぜだ？　その世界に何がある？'],
   [E+'dream','why','AI','あなたが言ったではありませんか、夢ですよ。'],
   [U+'decide','why',null,'',2200,'hold'],
   [E+'volunteer','resolve','おじさん','わかった。俺がやる……'],
   [E+'uncle','resolve','ゆい','おじさん？'],
   [E+'consent','start','AI','対象者の意思を確認しました。転送を開始します'],
   [U+'start','start',null,'',1050,'hold','transfer322','transfer-start'],
   [E+'surprise','start','おじさん','おまっ！ ちょっ！ いきなりかよ！'],
   [E+'call','start','ゆい','おじさん！'],
   [E+'reassure','promise','おじさん','大丈夫だ、ゆい。少し待ってろ'],
   [E+'brave','promise','おじさん','ゾンビどもをぶちのめしてきてやるよ！'],
   [U+'vanish','vanish',null,'',2450,'hold','vanish322','transfer-vanish'],
   [U+'alone','alone',null,'',2800,'hold'],
   [U+'end','alone',null,'',1550,'fade-out']
  ];
  bargain.forEach(([id,shot,speaker,line,wait,kind,se,visual],i)=>{
   const q={...common,art:E+shot,artAlt:dealAlts[shot],next:bargain[i+1]?.[0]||'next-stream322'};
   if(wait){q.tower234Auto=wait;q.stage281=kind;if(se)q.stage281SE=se;if(visual)q.chapter308Visual=visual;}
   else {q.speaker=speaker;q.line=line;q.displayLines=[line];q.voice=id;}
   p[id]=q;
  });
  p['next-stream321']={...common,art:'next-stream245',artAlt:'次回配信をお待ちください',nextStream245:true};
  p['next-stream322']={...common,art:'next-stream245',artAlt:'次回配信をお待ちください',nextStream245:true};
  p['uncle296-irony'].next=S+'opening';
  return true;
 };
})();
