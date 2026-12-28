// Tie is a replay of only the final selection, using the same pre-vote
// health and an explicit disabled answer. The old save signature stays stable.
(()=>{
 const tieKeys=new Map();
 function apply(packs){
  const s=packs[1]?.states;if(!s)return;
  tieKeys.clear();
  const ties=Object.entries(s).filter(([k,v])=>/^h62-vote-[abc]{3}$/.test(k)&&v.battle62?.kind==='vote'&&v.battle62.online===v.battle62.offline);
  for(const [key,vote] of ties){
   const path=key.slice('h62-vote-'.length),prefix=path.slice(0,2),i='abc'.indexOf(path[2]);
   const original=s['c1c-pick-3-'+prefix],retry='h62-draw335-'+path;
   if(!original||i<0)throw Error('Missing tie retry choice '+path);
   s[retry]={...original,collabTitle:'DRAW！ 別の選択肢で再挑戦',draw335:true,disabledChoices335:[i],
    battle62:{...original.battle62,hearts:[...original.battle62.hearts]}};
   vote.battle62={...vote.battle62,draw335:true,win:false};vote.next=retry;
   // Previously saved loss dialogue at a 50/50 vote resumes at the correct
   // retry instead of replaying a now-invalid defeat. Generic gameover stays.
   for(const suffix of [0,1,2])tieKeys.set('h62-bad-'+path+'-'+suffix,retry);
  }
 }
 window.RinoDraw335={apply,resolve:k=>tieKeys.get(k)??k};
})();
