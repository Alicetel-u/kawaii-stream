/* New post-reunion beat; old provisional endpoint remains a valid resume key. */
(()=>{'use strict';
 const A='next-stream324',END='next-stream332',D='dialog332-',S='stage332-';
 const rows=[
  [A,'emerge',null,'',1600,'link321'],
  [D+'milk','emerge','ゆい','みるく！？'],
  [D+'ai','explain','おじさん','あー、これか。あの時のAIだ。'],
  [D+'shock','explain','ゆい','えー！？'],
  [D+'partner','explain','おじさん','もう一年もサポートしてもらった。相棒みたいなもんだな。'],
  [S+'fly','fly',null,'',3200],
  [S+'glare','jealous',null,'',1100],
  [D+'jealous','jealous','ゆい','おじさんは私のみるくにガチ恋してたくせに！'],
  [D+'panic','jealous','おじさん','いやっ、えっと、それは！'],
  [S+'pull','choice',null,'',1100],
  [D+'choice','choice','ゆい','あっちのみるくと、わたしのみるく。どっちが好きなの？！'],
  [S+'wait-year','close',null,'',4800,'voice344-yui-wait'],
  [D+'final','close','ゆい','ねぇ…どっちが好きなの！？'],
  [S+'end','close',null,'',1200],
 ];
 const alt={emerge:'突如現れたミニみるくにびっくりするゆい',explain:'ミニみるくを相棒だと紹介するおじさん',fly:'部屋を飛び回るミニみるく',jealous:'険しい顔でおじさんをにらむゆい',choice:'おじさんの手を引っ張り嫉妬するゆい',close:'ゆいが顔を近づけ、嫉妬のこもった表情でおじさんを問い詰める極端な顔のアップ'};
 window.Reunion332={rows,advance:A,ending:END};
 window.applyReunion332=packs=>{
  const p=packs[5]?.states;if(!p?.[A]||!p['stage324-end']||!p[A].ending331)return false;
  p[END]={...p[A],art:'reunion343-close',section:'reunion332'};
  window.Ending331.KEY=END;
  const base={mode:'room',cut:false,section:'reunion332',music:'',dm263:'reaction',silentDialogue246:true,speaker:'',line:''};
  rows.forEach(([id,art,speaker,line,ms,se],i)=>{
   const q={...base,art:art==='close'?'reunion343-close':'reunion332-'+art,artAlt:alt[art],next:rows[i+1]?.[0]||END};
   if(ms){q.stage281=id===S+'end'?'fade-out':'hold';q.tower234Auto=ms;if(se)q.stage281SE=se;if(id===S+'fly')q.reunion332Visual='fly';if(id===S+'wait-year'){q.stage281='black';q.reunion344Caption='１年も待ったんだよ…';q.artAlt='暗闇に浮かぶゆいの言葉';}}
   else {q.speaker=speaker;q.line=line;q.displayLines=[line];q.voice=id;if(id===D+'final'){q.displayLines=['ねぇ…','どっちが好きなの！？'];q.voice='voice343-yui-final';}}
   p[id]=q;
  });
  // Same scene, no new time/place implied: leave the warm reunion on screen.
  p['stage324-end'].stage281='hold';p['stage324-end'].tower234Auto=1200;
  return true;
 };
})();
