window.applyMilkPrologue = packs => {
 const s=packs[1].states;
 const A={open:'prologue-fire',fight:'prologue-battle-final',clip:'prologue-spread-final',
   cancel:'prologue-cancel-final',drop:'prologue-drop-final',empty:'prologue-empty',
   wake:'prologue-wake',room:'prologue-coffee',alarm:'prologue-alarm-final'};
 const milk=(art,line,next,chat=[],extra={})=>({art,line,next,chat,mode:'live',speaker:'みるく',mood:'shock',...extra});
 const yui=(art,line,next,extra={})=>({art,line,next,mode:'room',speaker:'ゆい',mood:'relief',...extra});
 // Only the dream battle is revised. The wake and day paths keep their v6 lines.
 const headline={type:'news',label:'切り抜き',title:'みるく、初見を出禁に',thumb:'arashi-prior-clip'};
 const critics=[['初見しずく','初見って出禁になるの？'],['ツン','どうせ言い訳でしょ'],['通り雨','切り抜き見て来た']];
 s.hello=milk(A.open,'はぁ？炎上してるんだけど！','intro-clip',[],{mark:'💢',music:'battle'});
 s['intro-clip']=milk(A.open,'出禁にしたの、荒らしだよ！\n初見さんじゃない！','intro-choice',[],{storyFlash:headline,music:'battle'});
 s['intro-battle']={...s['intro-clip']}; // Existing saves at the old setup line.
 s['intro-choice']=milk(A.fight,'',undefined,critics,{
   pro:'battle',duel:'challenge',music:'battle',cut:'battle',
   choices:[['元動画をぶつける！','intro-reply-a'],['煽りに噛みつく！','intro-reply-b'],['出禁をネタにする！','intro-reply-c']],
   choiceLook:{kind:'chat',rows:[[2,...critics[0]],[0,...critics[1]],[1,...critics[2]]]}
 });
 const replies=[
   {id:'a',line:'元動画、今から流すから。おまえら逃げんなよ！',quote:'おまえら逃げんなよ！',headline:'みるく、リスナーに「おまえら逃げんなよ！」',chat:[['ハル','元動画きた'],['ツン','え、こっち見た？']]},
   {id:'b',line:'まだ何も見てないだろ！ 一回黙って見ろ！',quote:'一回黙って見ろ！',headline:'みるく、意見したリスナーに「黙って見ろ！」',chat:[['ツン','どうせ言い訳でしょ'],['ねむポテ','おお、真正面から返した']]},
   {id:'c',line:'本日、出禁祭りでーす！ 荒らし限定ね！',quote:'本日、出禁祭りでーす！',headline:'みるく、炎上中に「出禁祭り」開催',chat:[['初見しずく','初見だけど残るｗ'],['ハル','荒らし限定なの草']]}
 ];
 for(const reply of replies){
   const k='intro-reclip-'+reply.id;
   s['intro-reply-'+reply.id]=milk('arashi-reply-'+reply.id,reply.line,k,reply.chat,{pro:'battle',duel:'answer',music:'battle',replyImpact:true});
   s[k]=milk('arashi-reclip','切り抜き早すぎんだろ！','stage344-rino-spill',[
     ['ねむポテ','今の配信も切られた'],['通り雨','もう回ってる'],
   ],{pro:'rapid-clip',music:'battle',storyFlash:{type:'news',label:'新着の切り抜き',title:reply.headline,quote:reply.quote,thumb:'arashi-reply-'+reply.id}});
 }
 s['intro-timeout']=milk('arashi-reclip','黙ってても切り抜くの！？','stage344-rino-spill',[
   ['ツン','返事なし？'],['ねむポテ','まだ話してないよ'],
 ],{pro:'rapid-clip',music:'battle',storyFlash:{type:'news',label:'新着の切り抜き',title:'みるく、炎上にだんまり',thumb:A.fight}});
 // Show the collateral backlash in Rino's own broadcast before Milk reacts.
 // All four response branches converge here, without changing any response voice.
 s['stage344-rino-spill']={art:'rino344-spill',artAlt:'切り抜きの炎上コメントに困惑するリノの配信',mode:'room',music:'battle',line:'',speaker:'',next:'intro-spill',stage281:'hold',tower234Auto:3700,cut:false};
 s['intro-spill']=milk('arashi-spill','待って。あの子は関係ないでしょ！','intro-cancel',[
   ['通り雨','さっきのも切り抜かれてる'],
   ['初見しずく','コラボ相手の枠まで荒れてる'],
   ['ねむポテ','なんで相手まで叩くの？'],
 ],{pro:'spill',music:'battle',mood:'shock'});
 // The next scene intentionally has no music: cut the battle track as the mail appears.
 const cancelled={type:'dm',label:'リノからの通知',title:'ごめん。明日の配信、いったんなしで'};
 s['intro-cancel']=milk('arashi-cancel','……え。明日、楽しみにしてたのに','intro-gameover',[],{pro:'cancel',mood:'fail',storyFlash:cancelled});
 // Safely resume old saves without reintroducing obsolete story sentences.
 for(const k of ['intro-erased','intro-unsub','intro-bad'])s[k]={...s['intro-cancel']};
 for(const k of ['intro-fix','intro-reclip'])s[k]={...s['intro-reclip-a']};
 s['intro-gameover']={art:'arashi-cancel',line:'',next:'intro-wake',mode:'room',pro:'gameover',mood:'fail'};
 const room={wake:'yui-morning-wake56',relief:'yui-morning-relief56',desk:'yui-morning-desk56',alarm:'yui-morning-alarm56',
   phone:'yui-morning-chat-phone',goal:'yui-morning-goal-written',door:'prologue-alarm-final'};
 const beat=(art,line,next,more={})=>yui(art,line,next,{morning:true,...more});
 const collabGreeting='今日のコラボ、よろしく！\n夜に通話つなぐね';
 const collabAsk='そうだ、今度オフコラボしない？';
 const collabAnswer='オフはごめん！\nみるく、電波の外だと溶けちゃうから。\n今日みたいに通話で遊ぼ！';
 const collabYes='じゃあ電波で！ 夜ね〜';
 const fromRino=line=>['collab',line];
 const inbox=[fromRino(collabGreeting),fromRino(collabAsk)];
 const phone=(kind,messages,history,arrivals)=>({kind,label:'リノ',messages,history,arrivals});
 s['intro-wake']=beat(room.wake,'……っ！ スマホ、どこ！？','intro-phone',{
   pro:'wake',cut:'wake',mood:'shock'});
 s['intro-phone']=beat(room.phone,'……よかった。中止になってない。夢か……','morning-invite',{
   insert:phone('phone',[inbox[0]],0,[0])});
 s['morning-invite']=beat(room.phone,'','morning-hesitate',{insert:phone('thread',inbox,1,[560])});
 s['morning-hesitate']=beat('yui-morning-hesitate56','オフコラボ、かぁ……。どう返そ。','morning-reply-thread',{
   voice:'morning53-hesitate',mood:'evasive'});
 s['morning-reply-thread']=beat(room.phone,'','morning-okay',{insert:phone('thread',
   [...inbox,['yui',collabAnswer],fromRino(collabYes)],2,[250,1100])});
 s['morning-okay']=beat(room.relief,'……ごまかせたかな。よかった。','intro-coffee',{voice:'morning53-relief'});
 s['intro-coffee']=beat(room.desk,'……熱っ。\nはぁ、やっと目ぇ覚めた。','morning-sticky');
 s['morning-sticky']=beat(room.goal,'十万人。……口に出すと、まだ遠いな','intro-alarm',{artAlt:'モニターの付箋に、手書きで登録者10万人と書いてある。'});
 s['intro-alarm']=beat(room.alarm,'おっ！ バイトの時間だっ！','morning-go',{
   pro:'morning-alarm',sound:'alarm',mood:'shock'});
 s['morning-go']=beat(room.door,'軍手、鍵、よし。行ってきます！','day-setup',{pro:'morning-door'});
 // Map outgoing beat keys to the revised scene instead of restoring deleted narration.
 const retired={
   'morning-relief':'intro-phone','morning-type':'morning-hesitate','morning-reply':'morning-reply-thread',
   'morning-agree':'morning-reply-thread','intro-offline':'morning-invite','intro-mug':'intro-coffee',
   'intro-name':'morning-sticky','morning-count':'morning-sticky',
   'morning-entry':'morning-go','morning-promise':'morning-go',
 };
 for(const [old,current] of Object.entries(retired))s[old]={...s[current],restoreAs:current};

};
