window.applyMilkPrologue = packs => {
 const s=packs[1].states;
 const A={open:'prologue-fire',fight:'prologue-battle-final',clip:'prologue-spread-final',
   cancel:'prologue-cancel-final',drop:'prologue-drop-final',empty:'prologue-empty',
   wake:'prologue-wake',room:'prologue-coffee',alarm:'prologue-alarm-final'};
 const milk=(art,line,next,chat=[],extra={})=>({art,line,next,chat,mode:'live',speaker:'みるく',mood:'shock',...extra});
 const yui=(art,line,next,extra={})=>({art,line,next,mode:'room',speaker:'ゆい',mood:'relief',...extra});
 const critics=[['初見しずく','「初見は黙って」って言ったよね？'],
   ['ツン','なら元の配信を見せて'],['通り雨','常連だけの枠にすれば？']];
 s.hello=milk(A.open,'はぁ？炎上してるんだけど！','intro-clip',[
   ['ツン','切り抜きから来た'],['ねむポテ','みるく、何があったの？']]);
 s['intro-clip']=milk(A.open,'「初見は黙って」ってコメントを読んだ。そこだけ切り抜かれた。','intro-battle',critics);
 s['intro-battle']=milk(A.open,'私に言ってるなら、私が返す！','intro-choice',critics);
 s['intro-choice']=milk(A.fight,'',undefined,critics,{
   pro:'battle',duel:'challenge',music:'battle',cut:'battle',
   choices:[['引用だよ！','intro-reply-a'],['元の配信を見て！','intro-reply-b'],['初見の子をかばったの！','intro-reply-c']],
   choiceLook:{kind:'chat',rows:[[2,...critics[0]],[0,...critics[1]],[1,...critics[2]]]}
 });
 const replies=[
   ['読んだだけ！ そのあと「初見の子にそう言うの、やめて」って注意したの！',[['初見しずく','そこまで聞きたい'],['ねむポテ','そう。そこが切れてた']]],
   ['元の配信を見て！ ……待って、まだ「処理中」だ。私、消してないよ！',[['ハル','こっちも処理中'],['ツン','見られないと、まだ分からない']]],
   ['初見の子をかばったの！ あのコメントが出たあと、その子が黙っちゃったから。',[['通り雨','そういうこと？'],['ねむポテ','その子の名前は探さないで']]]
 ];
 replies.forEach(([line,chat],i)=>s['intro-reply-'+['a','b','c'][i]]=milk(A.fight,line,'intro-reclip',chat,
   {pro:'battle',duel:'answer',music:'battle',portrait:[6,9,10][i],mood:'evasive'}));
 s['intro-fix']=milk(A.fight,'元の配信が見られるようになったら、注意したところを貼るね。','intro-reclip',[],{music:'battle'});
 s['intro-reclip']=milk(A.clip,'え、今の配信も切り抜かれた？ また怒ってるところだけじゃん！','intro-cancel',[
   ['通り雨','新しい方も回ってきた'],['ハル','また最後まで入ってない'],['ねむポテ','みるく、いったん配信切ろう']],{pro:'reclip',music:'battle'});
 s['intro-cancel']=milk(A.cancel,'コラボ相手から連絡が来た。「明日の配信、やめよう」って。','intro-unsub',[],{pro:'cancel',mood:'fail'});
 s['intro-erased']=milk(A.cancel,'二人で練習したのに。もう一緒に配信できないのかな。','intro-unsub',[],{pro:'cancel',mood:'fail'});
 s['intro-unsub']=milk(A.drop,'登録者が減っていく。ずっと来てくれてた人まで「もう見ない」って。','intro-bad',[
   ['ハル','また話せるといいな']],{pro:'cancel',mood:'fail',demoSubs:8600});
 s['intro-bad']=milk(A.empty,'こんばんは、みるくです。……今日も、隣の席は空いたままです。','intro-gameover',[],{pro:'bad',mood:'fail',demoSubs:8600});
 s['intro-gameover']={art:A.empty,line:'',next:'intro-wake',mode:'room',pro:'gameover',mood:'fail'};
 s['intro-wake']=yui(A.wake,'……っ！','intro-phone',{pro:'wake',cut:'wake',mood:'shock'});
 s['intro-phone']=yui(A.wake,'夢か。コラボ相手から連絡は来てない。よかった。','intro-coffee');
 s['intro-coffee']=yui(A.room,'……熱っ。私はゆい。大学がない日はバイト。今日は倉庫。','intro-mug');
 s['intro-mug']=yui(A.room,'はじめまして！ 麦茶でできてる配信者、みるくです。','intro-name');
 s['intro-name']=yui(A.room,'夜はそう名乗って配信してる。登録者は1万人。目標は10万人。','intro-offline');
 s['intro-offline']=yui(A.room,'会ってコラボはしない。「電波の外だと溶けちゃうの」で通してる。','intro-alarm');
 s['intro-alarm']=yui(A.alarm,'おっ！ バイトの時間だっ！ 行ってきます！','day-setup',{pro:'alarm',sound:'alarm',mood:'shock'});
};
