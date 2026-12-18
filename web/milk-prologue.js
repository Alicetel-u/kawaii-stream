window.applyMilkPrologue=packs=>{
 const s=packs[1].states;
 // Owner's assignment table, by scene rather than by matching on dialogue.
 // Null means a dedicated source is missing. Do not borrow from another scene.
 const art=Object.freeze({opening:'prologue-fire', battle:null, spread:null,
   postpone:null, unsub:null, empty:'prologue-empty', wake:'prologue-wake', coffee:'prologue-coffee'});
 const script={
 "hello": "はぁ？炎上してるんだけど！",
 "intro-clip": "切り抜き動画が回ってる。私が『初見は黙って』って言ったところだけ切り取られてる",
 "intro-battle": "私に言ってるなら、私が返す！",
 "choice1": "コメントを読み上げただけ。私の意見じゃない",
 "choice2": "元動画を見て。前後があるから",
 "choice3": "初見の子を守るために注意した",
 "intro-reply-a": "コメントを読み上げただけ。私の意見じゃない。読み上げたあと、やめてって言った",
 "intro-reply-b": "元動画を見て。前後があるから。……あれ、今開いたら『処理中』って出る。消してないのに",
 "intro-reply-c": "初見の子を守るために注意した。その子が黙っちゃったから、私が言ったの",
 "intro-fix": "元動画が見られるようになったら、該当するところを固定する。ちょっと待って",
 "intro-reclip": "え、もう一本？　『炎上中のみるく、初見にキレる』……今の私じゃん",
 "intro-cancel": "ごめん。明日のコラボ配信、延期させて",
 "intro-erased": "二人で練習して、告知も出したのに……",
 "intro-unsub": "登録者が減ってる。常連さんまで『もう見に来ない』って言ってる",
 "intro-bad": "こんばんは、みるくです。……あれ、隣の席、空っぽのまま",
 "intro-wake": "……っ！",
 "intro-phone": "夢か。スマホを見ても、コラボ延期の連絡なんて来てない。よかった",
 "intro-coffee": "コーヒー熱い。落ち着こう。私はゆい。大学がない日はバイトしてる。今日は倉庫",
 "intro-name": "夜は『みるく』って名前で配信してる。登録者は1万人。目標は10万人",
 "intro-offline": "オフコラボはしない。聞かれたら『電波の外では溶けちゃう』って答える",
 "intro-alarm": "うわ、バイトのアラーム！　軍手、鍵、よし。行ってきます！"
};
 const live=(line,next,chat=[],extra={})=>({art:art.opening,speaker:'みるく',mode:'live',mood:'shock',line,next,chat,...extra});
 const room=(art,line,next,extra={})=>({art,speaker:'ゆい',mode:'room',mood:'relief',line,next,...extra});
 s.hello=live(script["hello"],'intro-clip',[
  ['通り雨','切り抜きから来た'],['ツン','今めっちゃ回ってる'],['ねむポテ','みるく、一回落ち着こ'],['初見しずく','これ、本人の枠？']],{mark:'💢'});
 s['intro-clip']=live(script["intro-clip"],'intro-battle',[
  ['初見しずく','声、本人だよね？'],['ハル','前後も見たい'],['ツン','じゃあ元配信どこ？'],['通り雨','常連だけ残したいんでしょ']]);
 s['intro-battle']=live(script["intro-battle"],'intro-choice',[
  ['初見しずく','どう聞いても本人の声じゃん'],['ツン','なんで元配信が見られないの？'],['通り雨','常連だけ残したいんでしょ'],['ハル','一人ずつ聞こうよ']
 ]);
 s['intro-choice']=live('',undefined,s['intro-battle'].chat,{art:art.battle,pro:'battle',duel:'challenge',music:'battle',cut:'battle',choices:[
  [script.choice1,'intro-reply-a'],[script.choice2,'intro-reply-b'],[script.choice3,'intro-reply-c']
 ],choiceLook:{kind:'chat',rows:[
  [2,'初見しずく','どう聞いても本人の声じゃん'],[0,'ツン','なんで元配信が見られないの？'],[1,'通り雨','常連だけ残したいんでしょ']
 ]}});
 const replies=[
  [script["intro-reply-a"],[['初見しずく','え、続きあるの？'],['ねむポテ','そう、そこが切れてる']]],
  [script["intro-reply-b"],[['ハル','こっちでも処理中だ'],['ツン','削除じゃないなら待つ']]],
  [script["intro-reply-c"],[['通り雨','守ろうとしてたの？'],['ねむポテ','その子の名前は探さなくていいよ']]]
 ];
 replies.forEach(([line,chat],i)=>s['intro-reply-'+['a','b','c'][i]]=live(line,'intro-fix',chat,{art:art.battle,pro:'battle',duel:'answer',music:'battle',portrait:[6,9,10][i],mood:'evasive'}));
 s['intro-fix']=live(script["intro-fix"],'intro-reclip',[
  ['ハル','待ってる'],['ツン','え、いまの場面も切り抜かれてる'],['初見しずく','また？']],{art:art.battle,pro:'battle',music:'battle'});
 s['intro-reclip']=live(script["intro-reclip"],'intro-cancel',[
  ['通り雨','元の動画を探してたのに、こっちが先に出た'],['ねむポテ','いったん閉じよう'],['ツン','また切り抜かれてる'],['初見しずく','今の配信まで回ってきた']],{art:art.spread,pro:'reclip',music:'battle',mark:'💧'});
 s['intro-cancel']=live(script["intro-cancel"],'intro-erased',[],{art:art.postpone,pro:'cancel',mood:'fail'});
 s['intro-erased']=live(script["intro-erased"],'intro-unsub',[],{art:art.postpone,pro:'cancel',mood:'fail'});
 s['intro-unsub']=live(script["intro-unsub"],'intro-bad',[['ハル','戻ってきたら話そう']],{art:art.unsub,pro:'cancel',mood:'fail',demoSubs:8600});
 s['intro-bad']=live(script["intro-bad"],'intro-wake',[],{art:art.empty,pro:'bad',mood:'fail',demoSubs:8600});
 s['intro-wake']=room(art.wake,script["intro-wake"],'intro-phone',{pro:'wake',cut:'wake',mood:'shock',mark:'💧'});
 s['intro-phone']=room(art.wake,script["intro-phone"],'intro-coffee');
 s['intro-coffee']=room(art.coffee,script["intro-coffee"],'intro-name');
 s['intro-name']=room(art.coffee,script["intro-name"],'intro-offline');
 s['intro-offline']=room(art.coffee,script["intro-offline"],'intro-alarm');
 s['intro-alarm']=room(art.coffee,script["intro-alarm"],'day-setup',{pro:'alarm',sound:'alarm',mood:'shock',mark:'💧'});
};
