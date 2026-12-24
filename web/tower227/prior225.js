// Historical graph for old QA save migration only.
window.applyOldRun227=packs=>{let st=packs[4]?.states;if(!st?.['room221-4'])return;for(let k of Object.keys(st))if(/^rush224-|^diamond222-/.test(k))delete st[k];st['room221-4'].next='run225-live';const base={mode:'live',section:'run225-live',speaker:'みるく',run225:true,art:'holiday178-night',artAlt:'牛舎のみんなに呼びかけるみるく',music:'stream'};
st['run225-live']={...base,cut:'live',line:'牛舎ちゃん、今日はみるくと一緒に走ろう！ ハートを集めて、ゴールまで行くよ！',chat:[['すず','片手で遊べるやつ！'],['もち','ゴールまで行こ！']],voice:'run225-live',next:'run225-play'};
st['run225-play']={...base,line:'',cut:false,runGame:true,music:'commentBattle'};
st['run225-win']={...base,cut:false,art:'race212-win-3',artAlt:'笑顔でゴールを喜ぶみるく',line:'やったあ！ 最後まで走り切ったよ！ 牛舎ちゃん、応援ありがと♡',voice:'run225-win',chat:[['ねむポテ','最後のジャンプ良かった！'],['こむぎ','おめでとう！']],next:'title'};
st['run225-lose']={...base,cut:false,art:'race182-lose',artAlt:'悔しがるみるく',line:'あーっ、悔しい！ もう一回、行くよ！',voice:'run225-lose',chat:[['もち','今度こそ！'],['すず','ジャンプのタイミングだね']],next:'run225-play'};};
