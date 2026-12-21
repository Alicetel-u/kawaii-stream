/* Chapter 2 daytime only. The existing nighttime stream still begins at c2-start. */
window.applyHotel101=packs=>{
  const pack=packs[2],s=pack?.states;
  if(!s?.['x2-job-entry']||!s['c2-start'])return;
  const beats=[
    ['x2-job-entry','arrival','ゆい','「ホテルの客室清掃」……住所、ここで合ってる。'],
    ['hotel101-hello','arrival','ゆい','おはようございます。タイムーで来た……'],
    ['hotel101-realize','arrival','ゆい（心の声）','「休憩／宿泊」って……ホテルって聞いてたけど、ラブホ！？',{hotel101Phase:'reveal'}],
    ['hotel101-lead','arrival','先輩','あ、清掃の方ですね。こっちです。'],
    ['hotel101-greet','arrival','ゆい','……はい！ よろしくお願いします。'],
    ['hotel101-empty','prep','先輩','フロントから退室の連絡が来た部屋ね。窓を開けて、ゴミと使ったシーツ、タオルを先に回収して。'],
    ['hotel101-coworker','prep','同僚','私もタイムーです。こういう清掃、初めてで。'],
    ['hotel101-split','prep','ゆい','じゃあ私ベッドやるんで、お風呂と洗面お願いできます？'],
    ['hotel101-strip','prep','ゆい','先にこれ、回収袋へ。新しいシーツは台車の上ですね。'],
    ['hotel101-sheet','make','同僚','え、ベッドもうできたんですか？'],
    ['hotel101-wipe','make','ゆい','はい。テーブルとリモコンも拭いたんで、新しいタオル持っていきますね。'],
    ['hotel101-bath','bath','ゆい','お風呂、広っ。'],
    ['hotel101-bath2','bath','ゆい','……タオル、ここに置いときます。歯ブラシも補充しておきました。'],
    ['hotel101-check','make','先輩','床も洗面も大丈夫。最後に、ベッドが回るか確認して。'],
    ['hotel101-which','make','ゆい','……何が回るんですか？'],
    ['hotel101-rotate','react','ゆい','わっ、ほんとに回った。……ほえー……。',{hotel101Phase:'rotate'}],
    ['hotel101-stare','react','同僚','ゆいさん？'],
    ['hotel101-reset','react','ゆい','……あっ。点検、異常なしです。'],
    ['hotel101-report','hall','ゆい','清掃終わりました。'],
    ['hotel101-corridor','hall','同僚','次も丸いベッドですかね。'],
    ['hotel101-fun','hall','ゆい','……ちょっと楽しみにしてるじゃないですか。'],
    ['hotel101-same','hall','同僚','ゆいさんもでしょ。'],
    ['hotel101-last','hall','ゆい','……先にシーツ回収します。'],
    ['hotel101-home','chair115','ゆい','ただいま。……あー、やっと座れた。',{mode:'room',cut:'hotelHome115',hotel101Phase:'home'}],
    ['hotel101-chair','chair115','ゆい','わっ。……家に帰ってまで回るとは思わなかった。',{mode:'room',hotel101Phase:'home'}],
    ['hotel101-live-ready','chair115','ゆい','よし。牛舎のみんなに会いにいこ。',{mode:'room',hotel101Phase:'home'}],
  ];
  beats.forEach(([key,slot,speaker,line,extra],i)=>{
    s[key]={art:'hotel101-'+slot,mode:'work',speaker,line,voice:'h154-'+key,hotel101Phase:'work',
      next:beats[i+1]?.[0]||'c2-start',...extra};
  });
  // Older local saves should never enter an obsolete industry mid-shift.
  for(const k of Object.keys(s)){
    if(/^x2-job-(?!entry$)/.test(k))s[k]=s['x2-job-entry'];
  }
};
