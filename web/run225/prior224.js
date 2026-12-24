// Historical graph only, to migrate old save signatures.
window.applyOldRush225=packs=>{let st=packs[4]?.states;if(!st?.['room221-4'])return;for(const id of Object.keys(st))if(/^diamond222-/.test(id))delete st[id];st['room221-4'].next='rush224-live';
let common={mode:'live',section:'rush-live',speaker:'みるく',rush224:true,art:'holiday178-night',artAlt:'みるくのライブ配信',music:'stream'};
st['rush224-live']={...common,cut:'live',line:'牛舎ちゃん、見ててね。今日は、みるくが全部ぶっ壊すよ！',chat:[['もち','でっかい声出たｗ'],['すず','何が始まるの！？']],voice:'rush224-live',next:'rush224-play'};
st['rush224-play']={...common,cut:false,music:'commentBattle',rushGame:true,line:''};
st['rush224-win']={...common,cut:false,art:'race212-win-3',artAlt:'ゴールで笑顔を見せるみるく',line:'ふふん。ステージごと壊しちゃった。……これ、弁償とかないよね？',voice:'rush224-win',chat:[['ねむポテ','最後、ドーム揺れたｗ'],['もち','請求書も踏んじゃえ']],next:'title'};};
