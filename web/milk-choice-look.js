/* Choice text belongs to the opponent; actual outcome targets stay unchanged. */
window.applyMilkChoiceLook=(packs)=>{
 const proposed=[
  {kind:'chat',by:{
   joke:[0,'ツン','通知音、ゲストにしよ！'],
   mute:[1,'こはる餅','共有を切って本編に戻ろ！'],
   'bad-start':[2,'ハル','待機にして通知を見よう']}},
  {kind:'chat',by:{
   'c2-bad1':[0,'ツン','開幕前の設定に戻しちゃえ'],
   'c2-test':[1,'ねむポテ','マイクは一語ずつ試そ！'],
   'c2-quiz':[2,'いと','音が戻る瞬間をクイズに！']}},
  {kind:'chat',by:{
   'c3-good1':[1,'こはる餅','元動画の前後だけ見せて'],
   'c3-bad1':[0,'ツン','この枠から本人に相談しよ'],
   'c3-good2':[2,'初見レモン','今の言葉で聞かせてほしい']}},
  {kind:'chat',by:{
   'c4-good1':[1,'こはる餅','この画角で用途当てしよ！'],
   'c4-good2':[2,'こむぎ','机の上だけ別アングルで！'],
   'c4-bad1':[0,'ツン','一瞬だけ部屋も見せてよ']}},
  {kind:'collab',by:{
   'c5-fail1':[4,'しおり','明日会うって、仮で告知する？'],
   'c5-winb':[3,'しおり','オンラインで短い一戦、どう？'],
   'c5-winc':[5,'しおり','今日はゲームだけ決めようか']}},
  {kind:'collab',by:{
   'c6-wina':[3,'しおり','初見にひと言。あとは配信終了ね'],
   'c6-fail1':[4,'しおり','通話を切ったら、一緒に退席する？'],
   'c6-winc':[5,'しおり','予定通り締めて、返事は次回にする？']}}
 ];
 proposed.forEach(({kind,by},i)=>{
  const states=packs[i+1].states;
  for(const name of ['talk20-'+i+'-judge-0','talk20-'+i+'-judge-1']){
   const s=states[name];
   if(s?.choices?.length!==3)throw Error('Missing option art decision '+name);
   const rows=s.choices.map(([,target])=>by[target]);
   if(rows.some(x=>!x))throw Error('Missing option label '+name);
   s.choiceLook={kind,rows};
  }
 });
};
