/* Chapter 3: yesterday's embarrassed stream turns into a friendly race. */
(()=>{
 'use strict';
 const prefix='holiday182-';
 const live=(name,art,line,chat,next)=>({section:'holiday-race',holiday182:name,mode:'live',music:'stream',art,artAlt:'配信中のみるく',speaker:'みるく',line,voice:prefix+name,chat,next});
 const states={
  deflect:live('deflect','holiday181-night-awkward','き、昨日のことは忘れてってば！',[['初見もち','昨日の切り抜きから来ました！'],['こむぎ','アーカイブ消えてるｗ'],['ツン','昨日のことしか覚えてない']],prefix+'challenge'),
  challenge:live('challenge','holiday178-night','今日は絶対、チュキチュキって言わないから！',[['すず','今日はしらふ？'],['らむね','もう一回言って♡'],['ハル','今チュキチュキって言ったｗ']],prefix+'bet'),
  bet:live('bet','holiday178-night','じゃあ、レースで勝負！　みるくが負けたら、言ってあげる♡',[['ツン','よし、牛舎代表で勝負だ！'],['もち','本気で行くよー！'],['こむぎ','罰ゲームいただきます']],prefix+'race'),
  race:{section:'holiday-race',holiday182:'race',race182:true,mode:'live',music:'commentBattle',art:'holiday178-night',artAlt:'配信レース開始',line:'',speaker:''},
  win:{...live('win','race182-win','はい、みるくの勝ち！　続きは夢の中でね♡',[['すず','速すぎるｗｗｗ'],['ねむポテ','8888888'],['こむぎ','かっこよかった！']],'holiday178-end'),music:'commentBattle',artAlt:'レースで勝利したみるく'},
  lose:{...live('lose','race182-lose','……負けは負け。牛舎ちゃん、チュキチュキ♡',[['もち','約束！ 約束！'],['ハル','録音したｗ'],['こむぎ','牛舎大勝利♡']],'holiday178-end'),music:'commentBattle',artAlt:'照れながら罰ゲームに応じるみるく'},
  // A full anger meter is its own interruption, not the race's ordinary loss.
  anger:{section:'holiday-race',holiday182:'anger',mode:'end',music:'',cut:false,
   art:'race188-anger',artAlt:'配信で怒るみるく',speaker:'みるく',line:'もういやだ！しばらく配信しませんっ！',
   displayLines:['もういやだ！','しばらく配信しませんっ！'],voice:'holiday188-anger',next:prefix+'gameover'},
  gameover:{section:'holiday-race',mode:'end',music:'',art:'race188-anger',artAlt:'配信で怒るみるく',
   line:'',pro:'gameover',gameoverChoices:true,choices:[['レースをやり直す',prefix+'race'],['タイトルへ','title']]}
 };
 window.isHoliday182=key=>typeof key==='string'&&key.startsWith(prefix)&&Object.hasOwn(states,key.slice(prefix.length));
 window.applyHoliday182=packs=>{
  const d=packs[3]?.states;
  if(!d?.['holiday178-reply']||!d['holiday178-end'])return;
  d['holiday178-reply']={...d['holiday178-reply'],next:prefix+'deflect'};
  for(const [key,value] of Object.entries(states))d[prefix+key]={...value};
 };
})();
