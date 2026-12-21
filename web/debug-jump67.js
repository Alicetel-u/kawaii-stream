/* Hidden debug entry. The caller owns game state and the isolated save. */
(() => {
  'use strict';
  // Move the four most-used scenes to the first group, without duplicating
  // any existing destination or changing which scenes are allowed.
  const destinations=[
    ['バトル',[
      [2,'cow104-hold','言い訳バトル'],[1,'c1c-opening-1','リノ戦・配信開始'],
      [1,'intro-choice','プロローグの三択'],[1,'h79-rino-gameover','リノ戦・GAME OVER']
    ]],
    ['プロローグ',[
      [1,'hello','冒頭・配信炎上'],[1,'intro-wake','朝の場面'],
      [1,'morning-invite','スマホのやり取り'],[1,'intro-coffee','コーヒー']
    ]],
    ['第1章｜バイトとコラボ',[
      [1,'day-setup','バイト1・倉庫'],[1,'c1-live-entry','コラボ配信の準備'],
      [1,'c1c-pick-1-start','第1ラウンドの三択'],
      [1,'h62-pressure-b','第2戦・スパチャ'],[1,'h62-vote-intro-bb','第3ラウンド・投票']
    ]],
    ['リノ戦後の切り抜き',[
      [1,'c1-yui-room-2-a','スパチャを全部読む'],
      [1,'c1-yui-room-2-b','コラボの企画費'],[1,'c1-yui-room-2-c','舌打ちが投げキッスに']
    ]],
    ['第2章｜バイトと配信',[
      [2,'x2-job-entry','バイト2・清掃の最初'],[2,'hotel101-check','先輩・ベッド点検'],
      [2,'hotel101-fun','ゆいと先輩・廊下'],[2,'hotel101-rotate','回転ベッド'],
      [2,'hotel101-home','バイト後の帰宅'],[2,'c2-start','言い訳バトルの導入'],
      [2,'cow121-signoff','配信終了 → ゆいの部屋']
    ]],
    ['第3章',[[3,'c3-a','バイト'],[3,'c3-start','配信']]],
    ['第4章',[[4,'c4-shift-1','バイト'],[4,'c4-start','配信']]],
    ['第5章',[[5,'c5-material-1','バイト'],[5,'c5-ls','配信']]],
    ['第6章',[[6,'c6-market-1','バイト'],[6,'c6-lp','配信']]]
  ];
  const productionHost='kawaii-stream.festivedrift128.chatgpt.site';
  const allowedHost=host=>['127.0.0.1','localhost','kawaii-stream-qa.festivedrift128.chatgpt.site',productionHost].includes(host);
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
    const heading=elem('h2',{id:'debug-jump-heading'});
    const titleText=elem('span',{},'デバッグジャンプ');
    const titleArt=elem('img',{src:'battle-assets/debug-jump-title165.webp',alt:'','aria-hidden':'true',width:'840',height:'224',draggable:'false'});
    const artReady=()=>{if(titleArt.naturalWidth)heading.setAttribute('data-art-ready','');};
    titleArt.addEventListener('load',artReady,{once:true});
    if(titleArt.complete)artReady();
    heading.append(titleText,titleArt);
    const dismiss=elem('button',{class:'debug-jump-dismiss',type:'button',autofocus:'','aria-label':'閉じる'},'✕');
    head.append(heading,dismiss);
    const list=elem('div',{class:'debug-jump-list'});
    for(const [label,items] of destinations){
      const shown=items.filter(([number,key])=>canJump(number,key));
      if(!shown.length)continue;
      const group=elem('div',{class:'debug-jump-group'});
      if(label==='バトル')group.setAttribute('data-featured','');
      group.append(elem('h3',{},label));
      const options=elem('div',{class:'debug-jump-options'});
      for(const [number,key,label] of shown){
        const choice=elem('button',{type:'button','data-debug-key':key},label);
        choice.addEventListener('click',()=>{
          if(title.hidden||title.inert||!dialog.open||!canJump(number,key))return;
          close();
          if(onJump(number,key)!==false)setActive(true);
        });
        options.append(choice);
      }
      group.append(options);list.append(group);
    }
    dialog.append(head,list);
    let settings,settingsBody,homeMarker;
    if(game&&window.qaAudioLog82){
      const gear=elem('button',{id:'qa-settings',type:'button','aria-label':'設定','aria-haspopup':'dialog',
        'aria-controls':'qa-settings-panel'});
      if(hostname===productionHost)gear.setAttribute('data-production-debug','');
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
      settingsBody=body;
      if(soundButton?.parentNode){
        homeMarker=doc.createComment('audio control on title');
        soundButton.before(homeMarker);
      }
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
      if(game?.dataset){if(active)game.dataset.debugJumpActive='yes';else delete game.dataset.debugJumpActive;}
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
      if(count(clock())){list.scrollTop=0;dialog.showModal();}
    });
    dismiss.addEventListener('click',close);
    dialog.addEventListener('cancel',()=>count(null));
    function setPlaying(playing){
      if(!homeMarker||!settingsBody)return;
      if(playing&&soundButton.parentNode!==settingsBody)settingsBody.prepend(soundButton);
      if(!playing&&soundButton.parentNode===settingsBody)homeMarker.after(soundButton);
    }
    return {close,setActive,setPlaying,dialog,corner};
  };
  window.makeDebugJump67TapGate=triplePress;
})();
