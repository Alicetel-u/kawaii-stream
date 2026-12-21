/* A fictional audience. Lines only describe things the player can actually see. */
((factory)=>{
 if(typeof module!=='undefined'&&module.exports)module.exports=factory;
 else window.makeMusouAudience=factory;
})((rng=Math.random)=>{
 const viewers=[
  ['こむぎ',3],['ねむポテ',2],['ツン',1],['もち',0],
  ['ハル',1],['らむね',0],['いちご',0],['ミル缶',3],['しらたま',2],['すず',1]
 ];
 const pool={
  start:['みるく、聞いてるよ','牛舎ここにいるよ','おかえり！','話の続き、待ってる'],
  second:['配信で聞くよ','空気変わったな','牛舎まだいるよ','助っ人に来たよ'],
  finalIntro:['いよいよだ','牛舎もいるよ'],
  third:['うわ、でっか','ここから本番か','みるくいける！','牛舎ついてるよ'],
  rest1:['ゆっくりで大丈夫','みるくの話聞こ','初見だけど応援','ここで見てるよ','牛舎、深呼吸な','焦らなくていいよ','置いてかんよ'],
  rest2:['目が追いつかんｗ','ここで見守る','まだ流れてくる','焦らずいこ','コメント速いな','応援してるぞ','一緒に見届ける'],
  rest3:['手に汗かくわ','見てるこっちが緊張','落ち着いていこ','みるくならいける','目が離せない','牛舎も祈ってる','みんな見てるよ'],
  block:['ナイスブロック！','割れる音すき','いいぞいいぞ','その調子！','すっきりしたｗ','良い音したｗ','見てて気持ちいい','ブロック速っ'],
  paid:['硬いの割れた！','金のやつ消えた！','今の通った！','硬かったのナイス'],
  combo:['一気に割れたｗ','うっま！','連続やばｗ','今のもう一回見たい','一掃きもちいい！','連続ブロックきた','そこ抜けるのすご'],
  hit:['だいじょぶ！','まだいける！','みるく落ち着いて','牛舎ついてる','持ち直せる！'],
  critical:['ハートあとひとつ！','まだ諦めてないぞ','あと少し、がんばれ','牛舎ここにいる'],
  evade:['よくかわした！','今の回避うま！','いま避けた！？','セーフ！','抜け方きれい'],
  heal:['ハート戻った！','よし、持ち直した','助かったー！','回復ナイス'],
  skill1:['ハート2発だ！','弾が増えた！'],
  skill2:['ミルク集まる！','ミルク吸い込んだ！'],
  skill3:['ハートぐるぐる！','回るのつよい！'],
  skill4:['奥まで抜けた！','3発きた！'],
  skill5:['爆発つながった！','今の連鎖すご！'],
  skill6:['フィーバーきた！','ハートの嵐だ！'],
  warning:['なんか来る…','画面まっかだ','牛舎、見てるぞ','まだ来るの！？'],
  bomb:['赤い丸から離れて！','足もと見て！','赤いとこ避けて！','爆弾くるぞ！'],
  rage:['攻撃変わった！','まだ暴れるの！？','落ち着いて避けよ','こっちも応援だ！'],
  win:['鎮火きたー！','牛舎のみんなおつ！','みるくよくやった！','よかったああ','手汗やばかったｗ','おかえりみるく！']
 };
 let next=0,currentStage=1,lastViewer=-1,used=new Set(),scheduled=null;
 const choose=xs=>xs[Math.min(xs.length-1,Math.floor(rng()*xs.length))];
 function read(key,now,hot=false,force=false){
  if(!force&&now+1e-6<next)return null;
  const all=pool[key];if(!all?.length)return null;
  let options=all.filter(x=>!used.has(x));
  if(!options.length){if(all.length>1)for(const x of all)used.delete(x);options=all;}
  const message=choose(options);used.add(message);
  const choices=viewers.map((_,i)=>i).filter(i=>i!==lastViewer);
  lastViewer=choose(choices);
  const [name,avatar]=viewers[lastViewer];
  next=now+(hot?1.04:1.32);
  scheduled=null;
  return {name,avatar,message,hot};
 }
 const loud=(key,now)=>read(key,now,true,true);
 function reset(stage,now){
  currentStage=stage;next=now;
  if(stage===1){used=new Set();lastViewer=-1;}
  scheduled={at:now+3.4};
  // read() clears the idle deadline; reset it just after the opening post.
  const first=loud(stage===1?'start':stage===2?'second':'finalIntro',now);
  scheduled={at:now+3.4};
  return first;
 }
 function pulse(now){
  if(!scheduled)scheduled={at:Math.max(next+.65,now+2.25+rng()*1.35)};
  if(now<scheduled.at)return null;
  return read('rest'+currentStage,now);
 }
 return {reset,read,loud,pulse};
});
