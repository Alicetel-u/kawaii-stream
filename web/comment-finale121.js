/* Canonical Battle 3 bridge. The game is mounted on this origin and never navigates away. */
(() => {
  'use strict';
  const entry='cow104-hold', first='cow121-signoff', last='cow121-yui-3';
  const ending={
    'cow121-wrap':{mode:'live',cut:'stream-later121',art:'cow121-milk-signoff',cow104:'wrap',
      music:'live',speaker:'',line:'',cow104Auto:1500,next:first},
    [first]:{mode:'live',art:'cow121-milk-signoff',section:'battle3-after',speaker:'みるく',
      cow104:'signoff',music:'live',gain:420,line:'牛舎のみんな、今日もありがと！　今度こそ、おつみるくー！',
      displayLines:['牛舎のみんな、','今日もありがと！','今度こそ、おつみるくー！'],voice:first,chat:[['こむぎ','おつみるくー！'],['ねむポテ','また明日ね！'],['ツン','おつ。次の配信も見るよ']],next:'cow121-yui-1'},
    'cow121-yui-1':{mode:'room',cut:'off98',section:'room-2',art:'cow121-yui-offline',speaker:'ゆい',
      line:'……変な声が入ったとき、心臓止まるかと思った。',displayLines:['……変な声が入ったとき、','心臓止まるかと思った。'],voice:'cow121-yui-1',next:'cow121-yui-2'},
    'cow121-yui-2':{mode:'room',section:'room-2',art:'cow121-yui-offline',speaker:'ゆい',
      line:'マジでチョロくてかわいい人たち❤',displayLines:['マジでチョロくて','かわいい人たち❤'],voice:'cow121-yui-2',next:last},
    [last]:{mode:'room',section:'room-2',art:'cow121-yui-offline',speaker:'ゆい',
      line:'ありがと、牛舎。……よし、今日はもう寝よ。',displayLines:['ありがと、牛舎。','……よし、今日はもう寝よ。'],voice:last,next:'cow121-night'},
    'cow121-night':{mode:'room',cut:'sleep98',art:'cow121-yui-offline',section:'room-2',cow104:'end',
      speaker:'',line:'',choices:[['タイトルへ','title']]}
  };
  window.applyCommentFinale121=packs=>{
    const s=packs[2]?.states;if(!s?.[entry])return;
    s[entry]={...s[entry],music:'commentBattle',commentBattle:true};
    Object.assign(s,ending);
  };
  window.isCommentFinale121=key=>Object.hasOwn(ending,key);
  window.makeCommentBridge121=({game,scene,layer,frame,wait,retry,muted,streamStats=()=>null,onSound=()=>{},onWin,onContinue})=>{
    const origin=location.origin, tag='kawaii-stream:comment-121';
    let mounted=false, active=false, ready=false, won=false, timer=0, parked=false;
    const send=(type, extra={})=>frame.contentWindow?.postMessage({tag,type,...extra},origin);
    const touchScope=on=>document.documentElement?.classList.toggle('comment-touch162',on);
    function dropFrameSelection(){
      if(!active)return;
      const selected=window.getSelection?.();
      if(!selected||selected.isCollapsed)return;
      for(let i=0;i<selected.rangeCount;i++){
        if(selected.getRangeAt(i).intersectsNode(frame)){selected.removeAllRanges();break;}
      }
    }
    document.addEventListener?.('selectionchange',dropFrameSelection);
    for(const type of ['selectstart','contextmenu','dragstart']){
      layer.addEventListener?.(type,e=>{if(active)e.preventDefault();},{capture:true});
    }
    const settings=()=>!!document.querySelector('#qa-settings-panel[open]');
    const sync=()=>{if(active)onSound();if(active&&ready)send('configure',{start:true,muted:!!muted(),paused:settings(),hostAway:parked||document.hidden===true,stream:streamStats()});};
    const show=()=>{
      if(!active||!ready)return;
      clearTimeout(timer);
      wait.hidden=true;frame.inert=false;frame.style.visibility='visible';
      sync();
    };
    const timeout=()=>{
      clearTimeout(timer);
      timer=setTimeout(()=>{
        if(active&&!ready){
          retry.hidden=false;wait.firstElementChild.textContent='読み込みに時間がかかっています…';
        }
      },18000);
    };
    function load(){
      window.commentAudio160?.stop();
      ready=false;mounted=true;retry.hidden=true;wait.firstElementChild.textContent='バトルを準備中…';
      frame.src='part3/musou/?mode=story&campaign=3&rev=168.336';
    }
    retry.addEventListener('click',()=>{if(active){load();timeout();}});
    window.addEventListener('message',e=>{
      if(!mounted||e.origin!==origin||e.source!==frame.contentWindow||e.data?.tag!==tag)return;
      if(e.data.type==='ready'){ready=true;show();}
      if(active&&ready&&e.data.type==='won'&&!won){won=true;onWin();}
      if(active&&ready&&e.data.type==='continue'&&won){close();onContinue();}
    });
    const disappear=()=>{parked=true;sync();},appear=()=>{parked=false;sync();};
    document.addEventListener?.('visibilitychange',sync);
    window.addEventListener('pagehide',disappear);
    window.addEventListener('pageshow',appear);
    document.addEventListener?.('freeze',disappear);
    document.addEventListener?.('resume',appear);
    const controls=new MutationObserver(sync);
    const menu=document.querySelector('#qa-settings-panel');
    if(menu)controls.observe(menu,{attributes:true,attributeFilter:['open']});
    document.querySelector('#game-sound')?.addEventListener('click',()=>queueMicrotask(sync));
    function close(){
      if(!mounted)return;
      if(active)send('configure',{muted:true,paused:true});
      window.commentAudio160?.stop();
      clearTimeout(timer);mounted=active=ready=won=false;
      touchScope(false);
      delete game.dataset.commentBattle;if(scene)scene.inert=false;
      layer.hidden=true;frame.inert=true;frame.style.visibility='hidden';frame.removeAttribute('src');
    }
    return {prepare(){if(!mounted)load();},open(){
      if(!mounted)load();
      active=true;touchScope(true);game.dataset.commentBattle='yes';dropFrameSelection();layer.hidden=false;if(scene)scene.inert=true;
      wait.hidden=ready;
      if(ready)show();else timeout();
    },close};
  };
})();
