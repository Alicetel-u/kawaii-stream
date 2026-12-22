/* Chapter 3 starts with the day off after the Chapter 2 sleep scene. Every playable beat keeps the main novel's advance,
   save/load, sound and settings controls. Nothing from the archived stream plays. */
(() => {
  'use strict';
  const prefix='holiday170-', first=prefix+'noon', final=prefix+'end';
  const script=[
    ['noon','noon','ゆい',['……もう昼？','休みの日って、起きただけで半分終わる。'],'fridge','morning'],
    ['beer','noon','ゆい',['休みの日は、配信のこと考えない。','大事だからね、こういうの。'],'','morning'],
    ['bar','bar','ゆい',['……あれ、おいしそう。','すみませーん、私もそれください。'],'noren','work'],
    ['cheers','bar','ゆい',['うまっ。……教えてくれて、ありがとうございます。'],'','work'],
    ['snack','bar','ゆい',['え、そこのスナック？','……一曲だけなら。'],'','work'],
    ['karaoke','snack','ゆい',['グラスの底にお月さま。','ゆら、ゆら、まだ帰らなーい。'],'snack','work'],
    ['dawn','dawn','ゆい',['……あれ。昨日、どうやって帰ってきたっけ。'],'blinds',''],
    ['archive','dawn','ゆい',['……休んだよね、私？'],'record',''],
  ];
  const alt={noon:'昼の光が差す台所。ゆいが冷蔵庫の前でビールの缶を開ける。',bar:'夕暮れの立ち飲み屋。カウンターでゆいが笑ってグラスを持ち上げる。',snack:'二軒目のスナック。頬を染めたゆいが、マイクを握ってご機嫌で歌う。',dawn:'翌朝。昨日の服のままベッドに腰掛け、ゆいがスマホを見て固まる。'};
  window.applyHoliday170=packs=>{
    const states=packs[2]?.states, chapter=packs[3], holiday=chapter?.states;
    if(!states?.['cow121-night']||!holiday)return;
    chapter.entry=first;
    const night={...states['cow121-night'],next:first,cow104Auto:1120};
    delete night.choices;states['cow121-night']=night;
    script.forEach(([id,art,speaker,lines,cut,music],i)=>{
      holiday[prefix+id]={mode:'room',section:'holiday',holiday170:art,holiday170Cut:cut,
        holiday170Archive:id==='archive',art:art==='snack'?'holiday174-snack':prefix+art,artAlt:alt[art],speaker,line:lines.join(''),displayLines:lines,music,
        // A clip is used only when the verified matching take was installed.
        ...(window.holiday170Voices?.includes(id)?{voice:prefix+id}:{}),
        next:prefix+(script[i+1]?.[0]||'end')};
    });
    holiday[final]={mode:'room',section:'holiday',holiday170:'dawn',holiday170Archive:true,holiday170End:true,
      art:prefix+'dawn',artAlt:alt.dawn,music:'',speaker:'',line:'',choices:[['タイトルへ','title']]};
  };
  window.isHoliday170=key=>key?.startsWith(prefix)===true&&
    (key===final||script.some(([id])=>key===prefix+id));
  // Resolve visual cuts separately so Chapter 3 save signatures remain stable.
  const sharedCuts=Object.freeze({'holiday170-noon':'dawn98','holiday170-bar':'outing176',
    'holiday170-karaoke':'outing176','holiday170-dawn':'dawn98'});
  window.holiday176CutFor=key=>Object.hasOwn(sharedCuts,key)?sharedCuts[key]:'';
  window.renderHoliday170=(scene,state)=>{
    const pack=scene.querySelector?.('#holiday170-record');
    if(!pack)return;
    const art=state?.holiday170||'';
    const newArchive=!!state?.holiday170Archive&&pack.hidden;
    // Warm the dedicated raster only at the morning reveal, never from the title.
    if(art==='dawn'){
      const image=pack.querySelector('.holiday175-record-art');
      const fallback=pack.querySelector('.holiday175-record-fallback');
      if(image&&!image.getAttribute('src')){
        image.addEventListener('error',()=>{
          image.hidden=true;
          fallback.hidden=false;
          if(!pack.hidden)pack.classList.add('is-arriving');
        },{once:true});
        image.addEventListener('load',()=>{
          if(!pack.hidden)pack.classList.add('is-arriving');
        },{once:true});
        image.src=image.dataset.src;
      }
    }
    scene.dataset.holiday170=art;
    scene.setAttribute('aria-label',art?'ゆいの休日':'配信・通知事故');
    scene.dataset.holiday170End=state?.holiday170End?'yes':'';
    pack.hidden=!state?.holiday170Archive;
    if(newArchive){
      pack.classList.remove('is-arriving');
      const image=pack.querySelector('.holiday175-record-art');
      if(image?.naturalWidth||image?.hidden)pack.classList.add('is-arriving');
    }else if(pack.hidden)pack.classList.remove('is-arriving');
  };
})();
