/* Temporary Chapter 4 ending: ordinary signoff -> abrupt interruption -> silent disaster -> existing fight.
   Leave Chapter 5 story as a separate insertion point; do not add new lore or chapter headings. */
(()=>{'use strict';
 window.applyTower243=packs=>{
  const st=packs[4]?.states;
  if(!st?.['tower234-signoff']||!packs[5]?.states?.['zombie231-preview'])return;
  const p1=['すず','88888888'],p2=['ねむポテ','全部ぶっ壊したwww'],p3=['こむぎ','おつみるくー！'],p4=['もち','また明日ね！'];
  // The recorded win take and the matching clean signoff are already adopted Milk voice assets.
  Object.assign(st['tower227-win'],{
   line:'やったあ！ 全部ぶっ壊しちゃった！ 牛舎ちゃん、応援ありがと♡',
   displayLines:['やったあ！','全部ぶっ壊しちゃった！','牛舎ちゃん、','応援ありがと♡'],voice:'tower227-win'
  });
  Object.assign(st['tower234-after-chat-1'],{chat:[p1,p2],tower234Auto:1250});
  Object.assign(st['tower234-after-chat-2'],{art:'tower234-live-1',artAlt:'いつもの夜の配信へ戻って手を振るみるく',chat:[p1,p2,p3,p4],tower234Auto:1600});
  Object.assign(st['tower234-signoff'],{
   art:'tower234-live-1',artAlt:'手を振って挨拶するみるく',line:'みんなも、おつみるく！',displayLines:['みんなも、おつみるく！'],
   voice:'col62-win-1-p1',chat:[p3,p4],tower234Auto:2500
  });
  Object.assign(st['tower234-dropout'],{art:'tower234-live-1',artAlt:'配信映像の途絶',tower234Auto:1050});
  Object.assign(st['tower234-dark'],{tower234Auto:1350,next:'tower243-collapse'});
  st['tower243-collapse']={
   ...st['tower234-dark'],art:'tower243-collapse',artAlt:'崩壊した日本の街、煙の向こうに迫る異形の影',
   tower234:'collapse',tower234Fx:'collapse',tower234Auto:3600,music:'',next:'advance'
  };
 };
})();
