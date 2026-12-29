/* QA entry points and opt-in production debugging. The caller owns game state and the isolated save. */
(() => {
  'use strict';
  // Every target has exactly one home; shortcuts never skip an earlier chapter's
  // handshake by using its iframe URL. Story links are chapter-local state IDs.
  const destinations=[
    ['ゲーム・バトル',[
      [5,'next-stream308','ういるすバトル','ミニゲーム','bug'],
      [5,'final324-zombie','ゾンビバトル・最終決戦','指定区画','zombie'],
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
      [5,'next-stream332','第7章・エンドロール'],
      [5,'dialog332-final','第7章・ゆいの最後の問い'],
      [5,'stage332-wait-year','第7章・１年も待ったんだよ…'],
      [5,'dialog332-choice','第7章・どっちのみるくが好き？'],
      [5,'next-stream324','第7章・ミニみるく登場'],
      [5,'stage324-arrival','第7章・最終決戦'],
      [5,'stage324-time-cut','第7章・一年越しの再会'],
      [5,'stage322-begin','第7章・AIとの取引と転送'],
      [5,'stage321-clear','第7章・AIとの対話'],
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
  // This is an opt-in gameplay convenience, not authentication. Production
  // players get no debug controls unless the exact game URL opts in.
  const productionDebug=host=>{
    if(host!=='alicetel-u.github.io'||!/^\/kawaii-stream(?:\/|$)/.test(window.location?.pathname||''))return false;
    return new URLSearchParams(window.location?.search||'').get('debug')==='1';
  };
  const allowedHost=host=>['127.0.0.1','localhost','kawaii-stream-qa.festivedrift128.chatgpt.site','miruku-qa.festivedrift128.chatgpt.site'].includes(host)||productionDebug(host);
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
    const corner=elem('button',{id:'debug-jump-corner',type:'button','aria-label':'デバッグメニュー。続けて3回押す',
      'aria-haspopup':'dialog','aria-controls':'debug-jump-panel'});
    const production=productionDebug(hostname);
    if(production){
      corner.textContent='DEBUG';corner.setAttribute('aria-label','デバッグジャンプを開く');
      corner.setAttribute('style','width:auto;min-width:82px;height:42px;min-height:42px;padding:0 12px;background:#211123eb;border:1px solid #ff91c8;border-radius:12px;color:#fff3f9;font:800 13px system-ui,sans-serif;box-shadow:0 2px 6px #180b24;');
    }
    const dialog=elem('dialog',{id:'debug-jump-panel','aria-labelledby':'debug-jump-heading'});
    const head=elem('header',{class:'debug-jump-header'});
    const heading=elem('h2',{id:'debug-jump-heading'},'デバッグジャンプ');
    const headingStack=elem('div',{class:'dj259-headtype'});headingStack.append(elem('small',{'aria-hidden':'true'},production?'デバッグ専用 ／ セーブデータに影響しません':'確認版専用 ／ セーブデータに影響しません'),heading);
    const dismiss=elem('button',{class:'debug-jump-dismiss',type:'button',autofocus:'','aria-label':'閉じる'},'×');
    head.append(headingStack,dismiss);
    const controls=elem('div',{class:'dj325-controls'});
    const searchBox=elem('div',{class:'dj325-search'});
    const searchIcon=elem('span',{'aria-hidden':'true',class:'dj325-search-icon'},'⌕');
    const search=elem('input',{type:'search',placeholder:'シーン名・章・キーワード','aria-label':'シーンを検索',autocomplete:'off',spellcheck:'false'});
    const clear=elem('button',{type:'button',class:'dj325-clear','aria-label':'検索をクリア',hidden:''},'×');
    searchBox.append(searchIcon,search,clear);
    const tabs=elem('div',{class:'dj325-tabs',role:'group','aria-label':'表示カテゴリ'});
    const list=elem('div',{class:'debug-jump-list'});
    const latest=elem('div',{class:'dj325-panel','data-panel':'latest'});
    const chapters=elem('div',{class:'dj325-panel','data-panel':'chapters'});
    const games=elem('div',{class:'dj325-panel','data-panel':'games'});
    const results=elem('div',{class:'dj325-panel','data-panel':'results',hidden:''});
    const resultStatus=elem('p',{class:'dj325-count','aria-live':'polite'});
    const resultRows=elem('div',{class:'debug-jump-options'});
    results.append(resultStatus,resultRows);
    const empty=elem('p',{class:'dj325-empty',hidden:''},'該当するシーンがありません。別のキーワードで検索してください。');results.append(empty);
    let activeTab='latest',query='',artPending=[];const chapterGroups=[],tabButtons={};
    const fields=[
      ['第7章','AIの正体・最終決戦'],['第6章','おじさんの配信生活'],['第5章','世界崩壊と引き継ぎ'],
      ['第4章','二連勤と配信'],['第3章','ゆいの休日とレース'],['第2章','ホテル清掃と声の流出'],
      ['第1章','倉庫バイトとリノ'],['序章','切り抜き炎上の朝']
    ];
    const chapterOf=k=>{
      if(/^(?:next-stream332|dialog332|stage332|next-stream324|stage324|final324|stage322|stage321|stage308|next-stream308)/.test(k))return '第7章';
      if(/^(?:uncle296|uncle289|stage281-(?:warehouse|hotel|call)|uncle280-mission)/.test(k))return '第6章';
      if(/^(?:zloop|dm263|reveal264|reveal282|uncle280-black)/.test(k))return '第5章';
      if(k==='intro-choice'||k==='hello'||k==='intro-wake')return '序章';
      const group=destinations.find(([label,rs],i)=>i>=2&&rs.some(r=>r[1]===k));
      if(group)return group[0].split('｜')[0];
      if(k==='tower227-play')return '第4章';
      if(k==='holiday182-race')return '第3章';
      if(k==='cow104-hold')return '第2章';
      return '第1章';
    };
    const aliases={
      'next-stream332':'エンディング エンドロール クリア後 クレジット',
      'dialog332-final':'ヤンデレ 狂気 最後 ゆい 顔アップ ねぇ どっちが好き',
      'stage332-wait-year':'暗転 一年 1年 待った エモい',
      'dialog332-choice':'嫉妬 ゆい みるく どっち 選択',
      'next-stream324':'ミニみるく AI 再会 相棒 嫉妬',
      'stage324-arrival':'ゾンビ 感染世界 転送 最終章 ラスボス',
      'stage324-time-cut':'帰還 再会 ゆい 一年 1年 抱きしめる エンディング',
      'final324-zombie':'感染者 防衛 ラスボス 最終決戦 ミニゲーム',
      'stage322-begin':'願い 呪い 権限 委譲 取引 転送',
      'stage321-clear':'会話 AI 対話 夢',
      'stage308-opening':'ハッカー 解析 AI 正体 シンギュラリティ',
      'next-stream308':'スネーク バグバグ ウイルス ミルク みるく',
      'uncle289-slot-spin':'スロット パチンコ ギャンブル',
      'dm263-prelude':'メール DM 過去 ゆい',
      'reveal264-morning':'ゾンビ ループ ペナルティ タイムリープ',
      'zloop262-grief-1':'ゾンビ 世界崩壊 おじさん 死 泣く',
      'reveal282-yui-shout':'ゆい みるく ミルク 正体 泣く',
      'uncle280-black':'権限譲渡 プロローグ',
      'stage281-call-live':'男声 炎上 通話',
      'intro-choice':'炎上 切り抜き バトル'
    };
    const normalize=v=>String(v??'').normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60)).replace(/[　・｜／]/g,' ');
    const entries=destinations.flatMap(([label,rs],idx)=>rs.filter(([n,k])=>canJump(n,k)).map(row=>({row,idx,chapter:chapterOf(row[1]),label})));
    const matches=e=>query.split(/\s+/).filter(Boolean).every(word=>normalize([e.row[2],e.chapter,e.label,e.row[3],aliases[e.row[1]]||''].join(' ')).includes(word));
    function jump(e){const [n,k]=e.row;if(title.hidden||title.inert||!dialog.open||!canJump(n,k))return;close();if(onJump(n,k)!==false)setActive(true);}
    function button(e,{quick=false,result=false}={}){
      const [n,k,caption,genre,art]=e.row;
      const choice=elem('button',{type:'button',[quick||result?'data-shortcut-key':'data-debug-key']:k,'aria-label':caption});
      if(art&&e.idx===0&&!result){
        const img=elem('img',{alt:'',width:'52',height:'56',decoding:'async',draggable:'false'});
        artPending.push([img,art==='bug'?'art/bug310/title.webp?v=319':art==='zombie'?'debug-art273/zombie.png?v=273':'debug-art259/'+art+'.png']);
        const stamp=elem('span',{class:'dj259-thumb','aria-hidden':'true'});stamp.append(img);
        const copy=elem('span',{class:'dj259-copy'});copy.append(elem('small',{},e.chapter+' ／ '+genre),elem('strong',{},caption));choice.append(stamp,copy);
      }else{
        const copy=elem('span',{class:'dj325-rowcopy'});
        if(quick||result)copy.append(elem('small',{},e.chapter+(e.idx===0?' ／ ゲーム':'')));
        const title=caption.replace(/^第[0-9]+章・/,'');
        copy.append(elem('strong',{},title));choice.append(copy,elem('i',{'aria-hidden':'true'}));
        if(quick&&['next-stream332','dialog332-final','stage332-wait-year','dialog332-choice'].includes(k)){choice.setAttribute('data-new','');choice.append(elem('span',{class:'dj325-newbadge','aria-hidden':'true'},'NEW'));}
      }
      choice.addEventListener('click',()=>jump(e));return choice;
    }
    const allCount=entries.length;
    const menuHeader=(title,sub)=>{const h=elem('div',{class:'dj259-section-head'});h.append(elem('h3',{},title),elem('small',{},sub));return h;};
    latest.append(menuHeader('最新のストーリー','新しい順・すぐ確認'));
    const recentOptions=elem('div',{class:'debug-jump-options','data-kind':'recent'});
    for(const e of entries.filter(e=>e.idx===1))recentOptions.append(button(e,{quick:true}));
    latest.append(recentOptions);
    chapters.append(menuHeader('ストーリー全章','序章から順番に'));
    const library=elem('div',{class:'dj259-library'});
    for(const [ch,name] of fields.slice().reverse()){
      const rows=entries.filter(e=>e.chapter===ch&&e.idx!==0);if(!rows.length)continue;
      // The recent shelf is a shortcut, not a separate chapter.
      if(ch==='第7章')rows.sort((a,b)=>['stage308-opening','stage308-records','stage308-alert','stage321-clear','stage322-begin','stage324-arrival','stage324-time-cut','next-stream324','dialog332-choice','stage332-wait-year','dialog332-final','next-stream332'].indexOf(a.row[1])-['stage308-opening','stage308-records','stage308-alert','stage321-clear','stage322-begin','stage324-arrival','stage324-time-cut','next-stream324','dialog332-choice','stage332-wait-year','dialog332-final','next-stream332'].indexOf(b.row[1]));
      if(ch==='第6章')rows.sort((a,b)=>['stage281-warehouse-in','uncle280-mission-notice','stage281-hotel-in','stage281-call-live','uncle289-bonus','uncle289-dawn','uncle296-resolve','uncle296-irony'].indexOf(a.row[1])-['stage281-warehouse-in','uncle280-mission-notice','stage281-hotel-in','stage281-call-live','uncle289-bonus','uncle289-dawn','uncle296-resolve','uncle296-irony'].indexOf(b.row[1]));
      const group=elem('details',{class:'dj259-group','data-kind':'chapter'});
      const summary=elem('summary',{});summary.append(elem('small',{},ch),elem('strong',{},name),elem('span',{class:'dj325-badge'},String(rows.length)),elem('i',{'aria-hidden':'true'}));group.append(summary);
      const options=elem('div',{class:'debug-jump-options'});for(const e of rows)options.append(button(e));
      group.append(options);chapterGroups.push(group);library.append(group);
      group.addEventListener('toggle',()=>{if(!group.open)return;for(const sibling of chapterGroups)if(sibling!==group)sibling.open=false;if(dialog.open)group.scrollIntoView?.({block:'nearest',inline:'nearest'});});
    }
    chapters.append(library);
    games.append(menuHeader('ゲーム・バトル','直接プレイ'));
    const gameGroup=elem('div',{class:'dj259-group','data-kind':'games'});
    const gameOptions=elem('div',{class:'debug-jump-options'});
    for(const e of entries.filter(e=>e.idx===0))gameOptions.append(button(e));
    gameGroup.append(gameOptions);games.append(gameGroup);
    function refresh(){
      const searching=query.trim().length>0;clear.hidden=!searching;
      latest.hidden=searching||activeTab!=='latest';chapters.hidden=searching||activeTab!=='chapters';games.hidden=searching||activeTab!=='games';results.hidden=!searching;
      if(!games.hidden){for(const [img,url] of artPending)img.setAttribute('src',url);artPending=[];}
      for(const [key,node] of Object.entries(tabButtons))node.setAttribute('aria-pressed',String(!searching&&activeTab===key));
      if(searching){const found=entries.filter(matches);resultStatus.textContent=found.length+'件 ／ '+allCount+'シーン';resultRows.replaceChildren(...found.map(e=>button(e,{result:true})));empty.hidden=found.length!==0;}
      else{resultRows.replaceChildren();empty.hidden=true;}
      list.scrollTop=0;
    }
    for(const [key,label,n] of [['latest','最新',entries.filter(e=>e.idx===1).length],['chapters','章別',entries.filter(e=>e.idx!==0).length],['games','ゲーム',entries.filter(e=>e.idx===0).length]]){
      const b=elem('button',{type:'button','aria-pressed':'false','data-tab':key});b.append(elem('strong',{},label),elem('small',{},String(n)));b.addEventListener('click',()=>{activeTab=key;query='';search.value='';refresh();});tabs.append(b);tabButtons[key]=b;
    }
    search.addEventListener('input',()=>{query=normalize(search.value).trim();refresh()});
    clear.addEventListener('click',()=>{search.value='';query='';refresh();search.focus?.()});
    controls.append(searchBox,tabs);list.append(latest,chapters,games,results);
    function openMenu(){
      refresh();dialog.showModal();list.scrollTop=0;
    }
    dialog.append(head,controls,list);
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
      if(production||count(clock()))openMenu();
    });
    dismiss.addEventListener('click',close);
    dialog.addEventListener('cancel',()=>count(null));
    return {close,setActive,dialog,corner};
  };
  window.makeDebugJump67TapGate=triplePress;
})();
