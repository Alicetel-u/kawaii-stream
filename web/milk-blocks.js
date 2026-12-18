/* Presentation and handoffs for the playable first-loop review. */
window.applyMilkBlocks = (packs, liveStarts) => {
  const p = packs[1].states;
  const milk = (line,chat,next,art='hello') => ({art,speaker:'みるく',line,chat,next,mode:'live'});
  const room = (line,next,speaker='ゆい') => ({art:'prologue-yui-room',speaker,line,next,mode:'room'});
  Object.assign(p,{
    hello:milk('せーの、最後に残った人の勝ち！ ……って、みんな残る気じゃん！',
      [['ねむポテ','勝ちです'],['ツン','終われない枠きた'],['こむぎ','初見だけど残ります'],['ハル','アンコール！']],'flow1-intro'),
    'flow1-intro':milk('お、初見さん！ ピンクのドリルが目印、みるくです。帰る前の一杯ぶんだけ、付き合ってね。',
      [['こむぎ','こんばんは！'],['ツン','一杯で終わるとは言っていない']],'declaration-0'),
    'declaration-0':milk('みんなのおかげで登録者一万人！ で、次の目標も今言っちゃう。みるく、十万人を目指します！',
      [['ねむポテ','おめでとう！'],['ハル','十万人宣言きた'],['こはる餅','記念コラボやる？']],'declaration-1'),
    'declaration-1':milk('記念コラボいいね。画面を二つ並べて、勝ったほうが相手のおやつを決めるとか！',
      [['ハル','いつかオフで対戦してほしい'],['ツン','対面だったらおやつ即没収']],'prologue'),
    prologue:milk('オフで？ みるくは電波の外に出ると、ふにゃっと溶けちゃうので……画面の中で待ち合わせね♡',
      [['ツン','じゃあ冷蔵庫で集合'],['ねむポテ','オンラインでも会えるよ']],'overture-0','prologue'),
    'overture-0':milk('冷蔵庫は扉を閉めたら真っ暗だからダメ！ ……あ、もうこんな時間。明日は朝からバイトなんだった。',
      [['こむぎ','じゃあ寝て！'],['ツン','冷蔵庫コラボ閉店']],'overture-1','prologue'),
    'overture-1':milk('今夜はここまで。十万人まで、一緒に来てくれたらうれしいな。おつみる！',
      [['ねむポテ','おつみる！'],['ハル','明日の朝がんばって'],['こむぎ','次も来る！']],'prologue-room','prologue'),
    'prologue-room':room('配信終了。モニターの赤いランプが消え、ヘッドホンを外すと、部屋には時計の音だけが残った。','prologue-yui',''),
    'prologue-yui':room('……ふう。こっちでは、ゆい。昼はバイト、夜はみるく。さっきの十万人、最後まで聞いてくれてよかった。','prologue-goal'),
    'prologue-goal':room('十万人、言ったからには目指す。でも今の私にいちばん近い目標は……明日の早番に寝坊しないこと！','prologue-morning'),
    'prologue-morning':room('目覚まし、よし。軍手、よし。……これ、配信の前より真剣に指差し確認してる。','day-setup')
  });
  const exits = [
    null,
    [['ねむポテ','おつみる！ 荷ほどきいってらっしゃい'],['ツン','マイクより先に出勤な']],
    [['ハル','おつみる！ 倉庫の応援がんばって'],['ツン','明日はミュートなしで挨拶ね']],
    [['こむぎ','いってらっしゃい！ 明日の手元回も来る'],['ツン','荷物は画面に収めなくていいぞ']],
    [['こはる餅','バイトいってらっしゃい！'],['ねむポテ','帰ったらまたこの机で']],
    [['ねむポテ','市場いってらっしゃい！'],['ツン','次の約束は起きてからなｗ']]
  ];
  for (const [chapter,pak] of Object.entries(packs)) {
    const states=pak.states, n=Number(chapter);
    // Mark complete broadcast stretches, including replies without a new comment.
    const seen=new Set();
    const visit=(k)=>{
      if(!states[k]||seen.has(k)||k===pak.ending)return;
      seen.add(k); const s=states[k]; s.mode='live';
      for(const to of [s.next,...(s.choices||[]).map(c=>c[1])])if(to)visit(to);
    };
    for(const k of liveStarts)visit(k);
    for(const [k,s] of Object.entries(states)){
      if(s.mode)continue;
      const privateArt=/^(c[246]-day2|c[246]-day|epilogue)$/;
      s.mode=privateArt.test(s.art||'')?'room':'work';
    }
    // Every successful route into another shift gets a live sendoff, not just a jump.
    const signoffs={
      1:'明日は機材屋で早番。今から名札を出しておかないと、朝ぜったい探すやつ！ おつみる！',
      2:'明日は朝から倉庫の応援。軍手をそろえてきます。聞こえる声で、おつみる！',
      3:'また朝から荷物の仕事。明日の集合場所を見直して寝ます。次は手元回でね、おつみる！',
      4:'明日の現場、朝イチで集合だった！ カップは机に、軍手はかばんに。じゃあ、おつみる！',
      5:'明け方から市場。寝坊したら、オンライン対戦の前に野菜に負ける！ おつみる！'
    };
    if(n<6)for(const [k,s] of Object.entries(states)){
      if(s.next!=='advance'||s.mode!=='live')continue;
      const id=k+'-shift-signoff';s.next=id;
      // Shifts following the late-night broadcasts are the following morning.
      states[id]=milk('おっ！バイトの時間だっ！ ……の前に寝る時間！ '+signoffs[n],exits[n],'advance',s.art);
    }
    if(n===6&&pak.ending){
      let k=pak.ending;
      for(const seenEnding=new Set();states[k]&&!seenEnding.has(k);k=states[k].next){
        seenEnding.add(k);states[k].mode='room';
      }
    }
  }
};
