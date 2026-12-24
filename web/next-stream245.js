/* The current published story frontier always terminates in this reusable
   broadcast waiting card. When adding the next chapter, move FRONTIER to the
   new final beat and bridge existing saves at KEY to the new story. */
(()=>{'use strict';
 const KEY='next-stream245',FRONTIER={chapter:5,from:'zombie231-preview'};
 window.NextStream245={
  key:KEY,frontier:FRONTIER,
  attach(packs,frontier=FRONTIER){
   const pack=packs[frontier.chapter],from=pack?.states?.[frontier.from];if(!from)return false;
   pack.states[KEY]={mode:'room',cut:false,section:'next-stream245',nextStream245:true,art:'next-stream245',artAlt:'配信終了、笑顔で手を振るみるく',line:'',speaker:'',music:''};
   from.next=KEY;return true;
  },
  exit(state,phase){return phase==='won'?(state?.next||KEY):'title';}
 };
})();
