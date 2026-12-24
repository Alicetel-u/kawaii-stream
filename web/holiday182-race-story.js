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
  'win':{...live('win','race212-win-3','ふふん、見た？ これがみるくの本気♡',[],prefix+'win-2'),music:'commentBattle',voice:'race212-win-1',artAlt:'顔を近づけて得意げに笑うみるく'},
  'win-2':{...live('win-2','race212-win-3','昨日の配信は、忘れる約束だよ？',[],prefix+'win-3'),music:'commentBattle',voice:'race212-win-2',artAlt:'顔を近づけて得意げに笑うみるく'},
  'win-3':{...live('win-3','race212-win-1','……あ、登録者増えてる。みんな、ありがと',[],prefix+'win-4'),music:'commentBattle',voice:'race212-win-3',artAlt:'胸元に両手を寄せるみるく'},
  'win-4':{...live('win-4','race212-win-1','牛舎ちゃん、チュキチュキ♡ ……あ',[],prefix+'win-5'),music:'commentBattle',voice:'race212-win-4',artAlt:'胸元に両手を寄せるみるく'},
  'win-5':{...live('win-5','race212-win-2','ち、違う！ 今のは感謝のチュキチュキ！',[],prefix+'win-6'),music:'commentBattle',voice:'race212-win-5',artAlt:'顔を赤くして両手を突き出すみるく'},
  'win-6':{...live('win-6','race212-win-2','切り抜き禁止！ 絶対だよ！',[],prefix+'yui-1'),music:'commentBattle',voice:'race212-win-6',artAlt:'顔を赤くして両手を突き出すみるく'},
  'yui-1':{section:'after-race-room',holiday182:'yui-1',yui213:1,mode:'room',cut:'off98',music:'morning',speaker:'ゆい',art:'race213-yui-1',artAlt:'配信を終え、両手を頭に当ててベッドに座るゆい',line:'……終わった',voice:'race213-yui-1',next:prefix+'yui-2'},
  'yui-2':{section:'after-race-room',holiday182:'yui-2',yui213:2,mode:'room',music:'morning',speaker:'ゆい',art:'race213-yui-1',artAlt:'配信を終え、両手を頭に当ててベッドに座るゆい',line:'今日も、チュキチュキって言っちゃった',voice:'race213-yui-2',next:prefix+'yui-3'},
  'yui-3':{section:'after-race-room',holiday182:'yui-3',yui213:3,mode:'room',music:'morning',speaker:'ゆい',art:'race213-yui-1',artAlt:'配信を終え、両手を頭に当ててベッドに座るゆい',line:'登録者、増えたのは嬉しいけど',voice:'race213-yui-3',next:prefix+'yui-4'},
  'yui-4':{section:'after-race-room',holiday182:'yui-4',yui213:4,mode:'room',music:'',speaker:'ゆい',art:'race213-yui-2',artAlt:'部屋の夕暮れに目を閉じるゆいの横顔',line:'みるくじゃない私を、誰も知らない',voice:'race213-yui-4',next:prefix+'yui-5'},
  'yui-5':{section:'after-race-room',holiday182:'yui-5',yui213:5,mode:'room',music:'',speaker:'ゆい',art:'race213-yui-2',artAlt:'部屋の夕暮れに目を閉じるゆいの横顔',line:'……明日も、みるくでいなきゃ',voice:'race213-yui-5',next:'title'},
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
