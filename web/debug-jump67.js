/* QA entry points only. The caller owns game state and the isolated save. */
(() => {
  'use strict';
  const destinations=[
    ['プロローグ',[
      [1,'hello','冒頭'],[1,'intro-choice','コメントバトル'],
      [1,'intro-wake','朝の場面'],[1,'morning-invite','スマホのやり取り'],
      [1,'intro-coffee','コーヒー']
    ]],
    ['第1章',[
      [1,'day-setup','バイト'],[1,'c1-live-entry','コラボ配信の準備'],
      [1,'h62-setup-1','第1ラウンドの導入'],[1,'c1c-pick-1-start','第1ラウンドの三択'],
      [1,'h62-pressure-b','第2ラウンド'],
      [1,'h62-vote-intro-bb','第3ラウンド']
    ]],
    ['第2章',[[2,'x2-job-entry','バイト'],[2,'c2-start','配信']]],
    ['第3章',[[3,'c3-a','バイト'],[3,'c3-start','配信']]],
    ['第4章',[[4,'c4-shift-1','バイト'],[4,'c4-start','配信']]],
    ['第5章',[[5,'c5-material-1','バイト'],[5,'c5-ls','配信']]],
    ['第6章',[[6,'c6-market-1','バイト'],[6,'c6-lp','配信']]]
  ];
  const allowedHost=host=>['127.0.0.1','localhost'].includes(host);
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
  const triplePress=(ms=2200)=>{
    let first=0,taps=0;
    return (now)=>{
      if(now===null){taps=0;return false;}
      if(!taps||now-first>ms||now<first){first=now;taps=1;return false;}
      if(++taps<3)return false;
      taps=0;
      return true;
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
    const dialog=elem('dialog',{id:'debug-jump-panel','aria-labelledby':'debug-jump-heading','aria-describedby':'debug-jump-desc'});
    const head=elem('header',{class:'debug-jump-header'});
    const heading=elem('h2',{id:'debug-jump-heading'},'デバッグジャンプ');
    const dismiss=elem('button',{class:'debug-jump-dismiss',type:'button',autofocus:'','aria-label':'閉じる'},'✕');
    head.append(heading,dismiss);
    const description=elem('p',{id:'debug-jump-desc'},'確認版専用。移動先を選んでください。');
    const list=elem('div',{class:'debug-jump-list'});
    for(const [label,items] of destinations){
      const shown=items.filter(([number,key])=>canJump(number,key));
      if(!shown.length)continue;
      const group=elem('div',{class:'debug-jump-group'});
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
    dialog.append(head,description,list);
    let settings,settingsBody,homeMarker;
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
      if(count(clock()))dialog.showModal();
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
