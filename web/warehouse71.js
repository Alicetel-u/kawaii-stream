(() => {
  // One page per recorded line. Existing warehouse save points remain valid.
  const rows=[
    ['day-setup','ゆい','すみません、今日の担当の方ですか？','entry','arrival'],
    ['w71-temp-a','作業員','え、違います。タイムーで来ました。','entry','arrival'],
    ['w71-yui-same','ゆい','あ、私もです。','entry','arrival'],
    ['x1-unload-8','作業員B','私も。……じゃあ、誰待ちなんですかね、私たち。','entry','arrival'],
    ['x1-job-2','ゆい','箱と台車、番号が同じです。','tags','sorting'],
    ['w71-yui-plan','ゆい','先に仕分けだけしません？','tags','sorting'],
    ['w71-temp-help','作業員','じゃ、私２番やります。','tags','sorting'],
    ['day-lift','ゆい','ゆいです。私、１番やりますね。','tags','sorting'],
    ['x1-job-5','ゆい','重い箱は一人で持たないで、声かけてください。','team','lift'],
    ['w71-temp-heavy','作業員B','ゆいさん、これ、一緒にお願いできます？','team','lift'],
    ['day-react','ゆい','はい。せーのっ！','team','lift'],
    ['w71-temp-next','作業員','ゆいさん、明日も来ます？','done','finish'],
    ['w71-yui-no','ゆい','来ないです。','done','finish'],
    ['w71-temp-need','作業員','えっ、困る。','done','finish'],
    ['shift-1','ゆい','私も今日だけなんで。','done','finish'],
    ['w71-back-home','ゆい','ただいま。','home','home']
  ];
  const art={entry:'warehouse71-arrival',tags:'warehouse71-sort',team:'warehouse71-team',done:'warehouse71-finish',home:'warehouse71-home'};
  const mood={entry:'evasive',tags:'relief',team:'joy',done:'relief',home:'relief'};
  window.warehouseVoice71=rows;
  window.applyWarehouse71=packs=>{
    const s=packs[1].states;
    for(const [i,[key,role,line,picture,phase]] of rows.entries()){
      const speaker=role==='作業員B'?'作業員B':role==='作業員'?'作業員A':role;
      const home=phase==='home',cue='w71-line-'+String(i+1).padStart(2,'0');
      s[key]={art:art[picture],mode:home?'room':'work',mood:mood[picture],speaker,line,voice:cue,
        voicePages:[{text:line,cue}],next:rows[i+1]?.[0]||'set-paper',shift71:phase,
        ...(home?{cut:'home71',voiceStartDelay:780,shift71Fx:'w71-fx-home'}:{}),
        ...(key==='w71-temp-next'?{voiceStartDelay:285,shift71Fx:'w71-fx-setdown'}:{}),
        ...(key==='day-setup'?{shift71Phone:false}:{})};
    }
  };
})();
