/* QA entry points only. The caller owns game state and the isolated save. */
(() => {
  'use strict';
  // Every target has exactly one home; shortcuts never skip an earlier chapter's
  // handshake by using its iframe URL. Story links are chapter-local state IDs.
  const destinations=[
    ['ゲーム・バトル',[
      [5,'zombie231-preview','ゾンビバトル','防衛戦','zombie'],
      [4,'tower227-play','タワーブレイク','物理破壊','tower'],
      [5,'uncle289-slot-spin','パチスロ','ミニゲーム','slot'],
      [3,'holiday182-race','コメントレース','レース','race'],
      [2,'cow104-hold','みるく無双','サバイバル','musou'],
      [1,'c1c-pick-1-start','リノ対決','三択バトル','rino'],
      [1,'intro-choice','切り抜き炎上','三択バトル','opening']
    ]],
    // Top-level entry points only. All intermediate story IDs remain intact
    // in the novel graph and save migration; this is just the visible index.
    ['最新のストーリー',[
      [5,'stage308-opening','第7章・AIの解析'],
      [5,'uncle296-resolve','おじさんの決意'],
      [5,'uncle289-bonus','おじさんの休日・ボーナス'],
      [5,'uncle289-dawn','休日翌朝・配信アーカイブ']
    ]],
    // Chapter 6 is a new visible narrative chapter. Keep the established
    // internal chapter-5 state IDs so old saves and debug dispatch stay valid.
    ['第7章｜AIの正体',[[5,'stage308-records','並行世界の実験記録'],[5,'stage308-alert','接続検知']]],
    ['第6章｜おじさんの配信生活',[
      [5,'stage281-warehouse-in','最初のバイト・倉庫'],
      [5,'uncle280-mission-notice','リノ・オフコラボ阻止'],
      [5,'stage281-hotel-in','バイト・ホテル清掃'],
      [5,'stage281-call-live','配信開始・地声の流出'],
      [5,'uncle296-irony','おじさんの独白']
    ]],
    ['第5章｜世界崩壊と引き継ぎ',[
      [5,'zloop262-grief-1','ゾンビ戦のあと'],
      [5,'dm263-prelude','ゆいの過去・最初のDM'],
      [5,'reveal264-morning','最初のペナルティ'],
      [5,'reveal282-yui-shout','ゆいの告白'],
      [5,'uncle280-black','配信の引き継ぎ・権限譲渡']
    ]],
    ['第4章｜二連勤と配信',[
      [4,'work217-1','バイト開始'],[4,'work219-return','帰宅・おじさん'],
      [4,'tower227-live','配信開始'],[4,'tower243-collapse','世界崩壊']
    ]],
    ['第3章｜ゆいの休日とレース',[
      [3,'holiday170-noon','日常開始・休日'],[3,'holiday178-night','配信開始']
    ]],
    ['第2章｜ホテル清掃と声の流出',[
      [2,'x2-job-entry','バイト開始'],[2,'c2-start','配信開始']
    ]],
    ['第1章｜倉庫バイトとリノ',[
      [1,'day-setup','バイト開始'],[1,'c1-live-entry','配信開始・コラボ']
    ]],
    ['序章｜切り抜き炎上の朝',[
      [1,'hello','冒頭の配信'],[1,'intro-wake','日常開始・起床']
    ]]
  ];
  const allowedHost=host=>['127.0.0.1','localhost','kawaii-stream-qa.festivedrift128.chatgpt.site','miruku-qa.festivedrift128.chatgpt.site'].includes(host);
  const audioKey='kawaii-stream.audio-log82';
  let recent=[];
  if(allowedHost(window.location?.hostname)){
    try{recent=JSON.parse(window.sessionStorage.getItem(audioKey)||'[]').slice(-48);}catch{}
    window.qaAudioLog82=(type,details={})=>{
      recent.push({type,...details});
      if(recent.length>48)recent.shift();
      try{window.sessionStorage.setItem(audioKey,JSON.stringify(recent));}catch{}
    };
  }
  const triplePress=(maxGap=8000,maxTotal=16000)=>{
    let first=0,last=0,taps=0;
    return (now)=>{
      if(now===null){taps=0;return false;}
      if(!taps||now-last>maxGap||now-first>maxTotal||now<last){first=last=now;taps=1;return false;}
      last=now;
      if(++taps<3)return false;
      taps=0;return true;
    };
  };
  window.debugJump67Destinations=destinations;
  window.makeDebugJump67=({title,onJump,canJump=()=>true,game,onExit,onReturn,soundButton,
    hostname=window.location?.hostname, clock=()=>performance.now()}={})=>{
    if(!allowedHost(hostname)||!title||typeof onJump!=='function')return null;
    const doc=title.ownerDocument;
    if(!doc||title.querySelector('#debug-jump-corner'))return null;
    const elem=(tag,attrs={},content='')=>{
      const node=doc.createElement(tag);
      for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
      if(content)node.textContent=content;
      return node;
    };
    const corner=elem('button',{id:'debug-jump-corner',type:'button',
      'aria-label':'デバッグメニュー。続けて3回押す',
      'aria-haspopup':'dialog','aria-controls':'debug-jump-panel'});
    const dialog=elem('dialog',{id:'debug-jump-panel','aria-labelledby':'debug-jump-heading'});
    const head=elem('header',{class:'debug-jump-header'});
    const heading=elem('h2',{id:'debug-jump-heading'},'デバッグジャンプ');
    const headingStack=elem('div',{class:'dj259-headtype'});headingStack.append(elem('small',{'aria-hidden':'true'},'配信スタジオ ／ 確認用'),heading);
    const dismiss=elem('button',{class:'debug-jump-dismiss',type:'button',autofocus:'','aria-label':'閉じる'},'×');
    head.append(headingStack,dismiss);
    const list=elem('div',{class:'debug-jump-list'});
    let library,artPending=[];const chapterGroups=[];
    for(const [idx,[label,items]] of destinations.entries()){
      const shown=items.filter(([n,k])=>canJump(n,k));if(!shown.length)continue;
      if(idx>=2&&!library){library=elem('div',{class:'dj259-library'});library.append(elem('h3',{},'章から探す'));list.append(library);}
      const group=elem(idx>=2?'details':'div',{class:'dj259-group','data-kind':['games','recent'][idx]||'chapter'});
      const options=elem('div',{class:'debug-jump-options'});
      if(idx<2){
        const bar=elem('div',{class:'dj259-section-head'});bar.append(elem('h3',{},label),elem('small',{},idx===0?'直接プレイ':'第7章 ／ 最新の進行'));group.append(bar);
      }else{
        const [ch,name]=label.split('｜');
        const summary=elem('summary',{});summary.append(elem('small',{},ch),elem('strong',{},name),elem('i',{'aria-hidden':'true'}));group.append(summary);
        chapterGroups.push(group);
        // Keep the list compact even after exploring more than one chapter.
        group.addEventListener('toggle',()=>{
          if(!group.open)return;
          for(const sibling of chapterGroups)if(sibling!==group)sibling.open=false;
          if(dialog.open)group.scrollIntoView?.({block:'nearest',inline:'nearest'});
        });
      }
      for(const [i,[n,k,caption,genre,art]] of shown.entries()){
        const choice=elem('button',{type:'button','data-debug-key':k,'aria-label':caption});
        if(art){
          const img=elem('img',{alt:'',width:'52',height:'56',decoding:'async',draggable:'false'});
          artPending.push([img,art==='zombie'?'debug-art273/zombie.png?v=273':'debug-art259/'+art+'.png']);const stamp=elem('span',{class:'dj259-thumb','aria-hidden':'true'});stamp.append(img);
          const copy=elem('span',{class:'dj259-copy'});copy.append(elem('small',{},(art==='opening'?'序章':art==='slot'?'第6章':'第'+n+'章')+' ／ '+genre),elem('strong',{},caption));choice.append(stamp,copy);
        }else{
          if(idx===1)choice.append(elem('b',{'aria-hidden':'true'},String(i+1).padStart(2,'0')));
          choice.append(elem('span',{},caption),elem('i',{'aria-hidden':'true'}));
        }
        choice.addEventListener('click',()=>{
          if(title.hidden||title.inert||!dialog.open||!canJump(n,k))return;
          close();if(onJump(n,k)!==false)setActive(true);
        });
        options.append(choice);
      }
      group.append(options);(idx>=2?library:list).append(group);
    }
    function openMenu(){
      for(const [img,url] of artPending)img.setAttribute('src',url);artPending=[];
      for(const group of chapterGroups)group.open=false;
      dialog.showModal();list.scrollTop=0;
    }
    dialog.append(head,list);
    let settings;
    if(game&&window.qaAudioLog82){
      const gear=elem('button',{id:'qa-settings',type:'button','aria-label':'設定','aria-haspopup':'dialog',
        'aria-controls':'qa-settings-panel'});
      const gearArt=elem('img',{src:'battle-assets/settings-gear88.webp',alt:'','aria-hidden':'true',width:'128',height:'128',draggable:'false'});
      const gearFallback=elem('span',{'aria-hidden':'true'},'⚙');
      gear.append(gearFallback,gearArt);
      const gearLoaded=()=>{if(gearArt.naturalWidth)gear.setAttribute('data-art-ready','');};
      gearArt.addEventListener('load',gearLoaded);
      if(gearArt.complete)gearLoaded();
      settings=elem('dialog',{id:'qa-settings-panel','aria-labelledby':'qa-settings-title'});
      const settingsHead=elem('header',{class:'debug-jump-header'});
      const closeSettings=elem('button',{class:'debug-jump-dismiss',type:'button','aria-label':'設定を閉じる'},'✕');
      settingsHead.append(elem('h2',{id:'qa-settings-title'},'設定'),closeSettings);
      const body=elem('div',{class:'debug-jump-list'});
      if(soundButton){body.append(soundButton);soundButton.hidden=false;}
      const note=elem('p',{class:'qa-settings-note'},'ログは自動送信されません。');
      const copy=elem('button',{type:'button',class:'qa-settings-log'},'音声ログをコピー');
      const dump=elem('textarea',{'aria-label':'音声ログ',readonly:'',hidden:'',rows:'6'});
      copy.addEventListener('click',async()=>{
        const log=recent.map(entry=>JSON.stringify(entry)).join('\n')||'音声イベントなし';
        try{await window.navigator.clipboard.writeText(log);copy.textContent='コピーしました';}
        catch{dump.value=log;dump.hidden=false;dump.focus();dump.select();}
      });
      if(typeof onReturn==='function'){
        const toTitle=elem('button',{type:'button',class:'qa-settings-title-return'},'タイトルに戻る');
        toTitle.addEventListener('click',()=>{settings.close();onReturn();});
        body.append(toTitle);
      }
      body.append(copy,note,dump);settings.append(settingsHead,body);
      gear.addEventListener('click',()=>{
        copy.textContent='音声ログをコピー';dump.hidden=true;settings.showModal();
      });
      closeSettings.addEventListener('click',()=>settings.close());
      game.append(gear,settings);
    }
    title.append(corner,dialog);
    const exit=game&&typeof onExit==='function'
      ?elem('button',{id:'debug-jump-exit',type:'button',hidden:'',
        'aria-label':'デバッグを終了してタイトルへ戻る'},'タイトルへ')
      :null;
    if(exit){
      exit.addEventListener('click',()=>{
        if(exit.hidden)return;
        setActive(false);
        onExit();
      });
      game.append(exit);
    }
    function setActive(active){
      if(exit)exit.hidden=!active;
    }
    const count=triplePress();
    function close(){
      count(null);
      if(dialog.open)dialog.close();
      if(settings?.open)settings.close();
    }
    title.addEventListener('click',(event)=>{
      if(event.target!==corner)count(null);
    });
    corner.addEventListener('click',()=>{
      if(title.hidden||title.inert||dialog.open){count(null);return;}
      if(count(clock()))openMenu();
    });
    dismiss.addEventListener('click',close);
    dialog.addEventListener('cancel',()=>count(null));
    return {close,setActive,dialog,corner};
  };
  window.makeDebugJump67TapGate=triplePress;
})();
