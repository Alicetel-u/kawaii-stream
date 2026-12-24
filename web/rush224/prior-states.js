// Reproduce older save signatures exactly; never entered by the player.
window.applyOldDiamond224=packs=>{
 const st=packs[4]?.states;if(!st?.['room221-4'])return;st['room221-4'].next='diamond222-live';
 const common={mode:'live',section:'diamond-live',speaker:'みるく',diamond222:true,art:'holiday178-night',artAlt:'スタジオから牛舎のみんなに野球盤対決を呼びかけるみるく',music:'stream'};
 st['diamond222-live']={...common,cut:'live',line:'こんばんみるく！　今日は、牛舎ちゃんと野球盤で勝負！',voice:'diamond222-live',chat:[['もち','牛舎打線、準備できてるよ！'],['すず','消える魔球は禁止ねｗ']],next:'diamond222-play'};
 st['diamond222-play']={...common,music:'commentBattle',line:'',diamondGame:true,cut:false};
 for(const [id,line,chat] of [['win','見た？　今日のヒーローは、みるくだよ！','文句なしのヒーロー！'],['lose','むう、牛舎ちゃん、練習してきたでしょ。','こそ練バレたｗ'],['tie','引き分けかあ。次こそ決着ね！','これは再戦待ったなし！']]) st['diamond222-'+id]={...common,art:id==='lose'?'race182-lose':id==='win'?'race212-win-3':'holiday178-night',cut:false,line,voice:'diamond222-'+id,chat:[['すず',chat],['ねむポテ','この配信また見たい']],next:'title'};
};
