window.applyMilkPrologue=packs=>{
 const s=packs[1].states, vent='prologue-fire', bad='prologue-empty', bed='prologue-wake', mug='prologue-coffee';
 const live=(line,next,chat=[],extra={})=>({art:vent,speaker:'みるく',mode:'live',mood:'shock',line,next,chat,...extra});
 const room=(art,line,next,extra={})=>({art,speaker:'ゆい',mode:'room',mood:'relief',line,next,...extra});
 s.hello=live('はぁ？炎上してるんだけど！','intro-clip',[
  ['通り雨','切り抜きから来た'],['ツン','今めっちゃ回ってる'],['ねむポテ','みるく、一回落ち着こ'],['初見しずく','これ、本人の枠？']],{mark:'💢'});
 s['intro-clip']=live('「初見は黙って」って、私が言ったとこだけ回ってる。言ったよ。コメントを読み上げたんだから！','intro-context',[
  ['初見しずく','声、本人だよね？'],['ハル','前後も見たい']]);
 s['intro-context']=live('そのあと「そういうこと言わないで。初めての人も話していいよ」って言ったじゃん。なんでそこ切るの！','intro-battle',[
  ['ツン','じゃあ元配信どこ？'],['通り雨','常連だけ残したいんでしょ'],['初見しずく','今来たけど、どういうこと？'],['ねむポテ','聞くから順に話そう']],{mark:'💢'});
 s['intro-battle']=live('私に言ってるなら、私が返す。……どのコメントに反論する？',undefined,[
  ['初見しずく','どう聞いても本人の声じゃん'],['ツン','なんで元配信が見られないの？'],['通り雨','常連だけ残したいんでしょ'],['ハル','一人ずつ聞こうよ']
 ],{pro:'battle',duel:'challenge',music:'battle',cut:'battle',choices:[
  ['声は本人だという指摘','intro-reply-a'],['元配信が見えないという指摘','intro-reply-b'],['常連だけ残したいという指摘','intro-reply-c']
 ],choiceLook:{kind:'chat',rows:[
  [2,'初見しずく','どう聞いても本人の声じゃん'],[0,'ツン','なんで元配信が見られないの？'],[1,'通り雨','常連だけ残したいんでしょ']
 ]}});
 const replies=[
  ['私の声だよ！　でも私の意見じゃない。読み上げたあと、やめてって言ったの！',[['初見しずく','え、続きあるの？'],['ねむポテ','そう、そこが切れてる']]],
  ['私も今開いたら「処理中」って出た。消してないよ！　一番見せたい時に、なんで開けないの……。',[['ハル','こっちでも処理中だ'],['ツン','削除じゃないなら待つ']]],
  ['逆だよ！　初めて来てくれた子が黙っちゃったから、私が注意したの。その子にまで謝らせないで！',[['通り雨','守ろうとしてたの？'],['ねむポテ','その子の名前は探さなくていいよ']]]
 ];
 replies.forEach(([line,chat],i)=>s['intro-reply-'+['a','b','c'][i]]=live(line,'intro-fix',chat,{pro:'battle',duel:'answer',music:'battle',portrait:[6,9,10][i],mood:'evasive'}));
 s['intro-fix']=live('……元動画が見られたら、該当するところを固定する。ちょっと待って。','intro-reclip',[
  ['ハル','待ってる'],['ツン','え、いまの場面も切り抜かれてる'],['初見しずく','また？']],{pro:'battle',music:'battle'});
 s['intro-reclip']=live('え、もう一本？　「炎上中のみるく、初見にキレる」……これ、今の私だ。','intro-cancel',[
  ['通り雨','元の動画を探してたのに、こっちが先に出た'],['ねむポテ','いったん閉じよう']],{pro:'reclip',music:'battle',mark:'💧'});
 s['intro-cancel']=live('ごめん。明日のオンラインコラボ、延期させて。私の待機枠にも、みるくに謝らせろってコメントが来てる。','intro-erased',[],{art:bad,speaker:'しおり｜個別メッセージ',pro:'cancel',mood:'fail'});
 s['intro-erased']=live('二人で練習して、告知まで出したのに。……明日の待機枠、もう見られなくなってる。','intro-unsub',[],{art:bad,pro:'cancel',mood:'fail'});
 s['intro-unsub']=live('登録者が減り続けてる。昨日お祝いしてくれた常連さんまで、「もう見に来ない」って……。','intro-bad',[['ハル','戻ってきたら話そう']],{art:bad,pro:'cancel',mood:'fail',demoSubs:8600});
 s['intro-bad']=live('こんばんは、みるくです。……あ。画面の右半分、ゲスト窓のままだ。','intro-wake',[],{art:bad,pro:'bad',mood:'fail',demoSubs:8600});
 s['intro-wake']=room(bed,'……っ、しおりさん！　……あれ。枕、床に落ちてる。','intro-phone',{pro:'wake',cut:'wake',mood:'shock',mark:'💧'});
 s['intro-phone']=room(bed,'夢か。スマホに延期の連絡なんか来てない。……よかった。','intro-coffee');
 s['intro-coffee']=room(mug,'……熱い。コーヒーを飲んで、落ち着こう。私はゆい。大学の授業がない朝は、倉庫でバイトしてる。','intro-name');
 s['intro-name']=room(mug,'夜は「みるく」って名前で配信。いま一万人。目標は十万人。今夜は初めて来た人にちゃんと「こんばんは」って言おう。','intro-offline');
 s['intro-offline']=room(mug,'オフコラボはなし。聞かれたら、今日も「電波の外では溶けちゃう」で通そう。','intro-alarm');
 s['intro-alarm']=room(mug,'うわ、出勤のアラーム！　コーヒー半分残ってる。……ふたして持ってこ。軍手、鍵、よし。行ってきます！','day-setup',{pro:'alarm',sound:'alarm',mood:'shock',mark:'💧'});
};
