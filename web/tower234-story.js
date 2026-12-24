/* Chapter 4 broadcast / Chapter 5 cold open. Keep script, art, and the game hosts
 * separate so the later Chapter 5 opening can be inserted before the same battle. */
(()=>{'use strict';
 const art1='tower234-live-1',art2='tower234-live-2',art3='tower234-live-3',win='tower227-win';
 const scene=(art,beat,line,next,more={})=>({mode:'live',section:'tower227-live',speaker:'みるく',tower227:true,tower234:beat,art,artAlt:({
  [art1]:'夜の配信画面、手を振って元気に挨拶するみるく',
  [art2]:'カメラを斜めからのぞき込み、いたずらっぽく笑うみるく',
  [art3]:'俯瞰気味の配信画面、楽しそうに拳を突き上げるみるく',
  [win]:'大きなハートのトロフィーを手にして笑うみるく'
 })[art],line,cut:false,displayLines:line?[line]:[],chat:[],music:'stream',next,...more});
 const c1=['すず','今日も配信えらい！'],c2=['こむぎ','たまには休んでもいいんだぞ'],c3=['ねむポテ','今日は何するの？'],c4=['もち','物騒で草'];
 const p1=['すず','888888'],p2=['こむぎ','今日もおつみるく！'];
 const comment=(art,beat,chats,next,ms)=>scene(art,beat,'',next,{speaker:'',chat:chats,tower234Auto:ms,tower234Comment:true});
 window.applyTower234=packs=>{
  const st=packs[4]?.states,p5=packs[5];if(!st?.['tower227-play']||!p5?.states)return;
  st['room221-4'].next='tower227-live';
  Object.assign(st,{
   'tower227-live':scene(art1,'hello','こんばんみるく〜♡','tower234-chat-1',{voice:'col56-opening-1-0',cut:'live'}),
   'tower234-chat-1':comment(art1,'chat-1',[c1],'tower234-chat-2',950),
   'tower234-chat-2':comment(art1,'chat-2',[c1,c2],'tower234-tease',1450),
   'tower234-tease':scene(art2,'tease','え〜？ みるくがいなかったら寂しいでしょ♡','tower234-chat-3',{displayLines:['え〜？ みるくがいなかったら','寂しいでしょ♡'],chat:[c1,c2]}),
   'tower234-chat-3':comment(art2,'chat-3',[c3],'tower234-announcement',1150),
   'tower234-announcement':scene(art3,'announcement','今日はね、なんか無性にぶっ壊したい気分なの♡','tower234-chat-4',{displayLines:['今日はね、なんか無性に','ぶっ壊したい気分なの♡'],chat:[c3]}),
   'tower234-chat-4':comment(art3,'chat-4',[c4],'tower234-launch',1080),
   'tower234-launch':scene(art3,'launch','みんなも一緒にストレス発散しよっか！','tower227-play',{displayLines:['みんなも一緒に','ストレス発散しよっか！'],chat:[c4]}),
   'tower227-win':scene(win,'win','全部ぶっ壊せて楽しかったよ〜♡','tower234-after-chat-1',{displayLines:['全部ぶっ壊せて','楽しかったよ〜♡']}),
   'tower234-after-chat-1':comment(win,'after-chat-1',[p1],'tower234-after-chat-2',900),
   'tower234-after-chat-2':comment(win,'after-chat-2',[p1,p2],'tower234-signoff',1260),
   'tower234-signoff':scene(win,'signoff','じゃあ、また明日ね♡','tower234-dropout',{chat:[p1,p2],tower234Auto:2450}),
   'tower234-dropout':scene(win,'dropout','','tower234-dark',{speaker:'',music:'',tower234Auto:780,tower234Fx:'glitch'}),
   'tower234-dark':{...scene(win,'dark','','advance',{speaker:'',music:'',tower234Auto:1700,tower234Fx:'black'}),mode:'room'}
  });
  st['tower227-play'].art=art3;
  // A canonical real chapter entrance, not merely the old hidden QA-only destination.
  // A later Chapter 5 story may change p5.entry and link into this stable key.
  p5.entry='zombie231-preview';
  p5.states['zombie231-preview']={mode:'room',cut:false,zombie231:true,section:'zombie231-preview',music:'commentBattle',art:'work221-screen',artAlt:'世界の様子が変わった',line:'',speaker:''};
 };
})();
