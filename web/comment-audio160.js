/* Comment battle only: native music stays in the host. Short clips use a
 * context unlocked by an actual game gesture, not by the iframe's postMessage. */
(() => {
  'use strict';
  if(typeof location==="undefined"||!window.addEventListener)return;
  const Engine=window.AudioContext||window.webkitAudioContext;
  const frameMode=new URLSearchParams(location.search).get('mode')==='story';
  const hosted=frameMode&&window.parent!==window;
  if(!hosted&&Engine){
    let ctx,resume,dead=false;
    const decoded=new Map(),active=new Set();
    const prime=()=>{
      if(document.hidden||dead)return;
      try{ctx??=new Engine();}catch{dead=true;return;}
      if(ctx.state!=='running'&&!resume){
        try{resume=Promise.resolve(ctx.resume()).catch(()=>{}).finally(()=>{resume=null;});}catch{}
      }
    };
    // This also covers /desktop: the first real tap is inside the game frame.
    if(!frameMode){
      for(const type of ['click','touchend','pointerup','keydown']){
        document.addEventListener(type,e=>{if(e.isTrusted&&(!ctx||ctx.state!=='running'))prime();},{capture:true,passive:true});
      }
    }
    window.commentAudio160={
      prime,get context(){return ctx;},get unavailable(){return dead;},
      fetch(url){
        if(!decoded.has(url)){
          const request=fetch(url,{credentials:'same-origin'}).then(r=>{
            if(!r.ok)throw Error('battle audio HTTP '+r.status);
            return r.arrayBuffer();
          }).then(bytes=>ctx.decodeAudioData(bytes)).catch(e=>{decoded.delete(url);throw e;});
          decoded.set(url,request);
        }
        return decoded.get(url);
      },
      track(clip){active.add(clip);},untrack(clip){active.delete(clip);},
      stop(){for(const clip of active)clip.pause();}
    };
    return;
  }
  let host;
  if(hosted)try{host=window.parent.commentAudio160;}catch{}
  if(!host)return;
  function mediaFallback(clip){
    const a=new Audio();a.volume=clip.volume;a.src=clip.src;
    if(clip.currentTime>0)try{a.currentTime=clip.currentTime;}catch{}
    return a;
  }
  window.makeMusouClip160=({deadline=0}={})=>{
    const clip=new EventTarget();
    let path='',pcm=null,node=null,level=null,media=null,serial=0,position=0,origin=0;
    let pending=false;
    const disconnect=()=>{
      const old=node,gain=level;node=level=null;
      if(old){old.onended=null;try{old.stop();}catch{}old.disconnect();gain?.disconnect();}
    };
    const fire=()=>{
      clip.dispatchEvent(new Event('playing'));
    };
    const end=()=>{
      disconnect();host.untrack(clip);
      clip.onended?.();
    };
    Object.assign(clip,{volume:1,preload:'none',dataset:{},onended:null,
      getAttribute:key=>key==='src'&&path?path:null,
      load(){
        if(!path||!host.context)return Promise.resolve();
        const src=path,url=new URL(src,document.baseURI).href;
        return host.fetch(url).then(b=>{if(path===src)pcm=b;}).catch(()=>{});
      },
      pause(){
        position=clip.currentTime;serial++;pending=false;disconnect();host.untrack(clip);
        if(media){media.onended=null;media.pause();media=null;}
      },
      async play(){
        const ctx=host.context;
        if(!path)throw new DOMException('No audio source','NotSupportedError');
        const asked=performance.now(),ticket=++serial;
        pending=true;host.track(clip);
        try{
          if(!ctx||host.unavailable){
            const player=mediaFallback(clip);media=player;
            player.onended=()=>{if(media===player)end();};
            await player.play();
            if(ticket!==serial){player.pause();throw new DOMException('Audio cancelled','AbortError');}
            fire();return;
          }
          if(!pcm)await clip.load();
          if(ticket!==serial)throw new DOMException('Audio cancelled','AbortError');
          if(deadline&&performance.now()-asked>deadline)throw new DOMException('Old sound cue','AbortError');
          if(ctx.state!=='running')throw new DOMException('Audio awaits a game gesture','NotAllowedError');
          if(!pcm)throw Error('Battle audio could not be decoded');
          if(position>=pcm.duration)position=0;
          node=ctx.createBufferSource();level=ctx.createGain();
          node.buffer=pcm;level.gain.value=clip.volume;
          node.connect(level);level.connect(ctx.destination);
          origin=ctx.currentTime-position;
          node.onended=()=>{if(ticket===serial){position=pcm.duration;end();}};
          node.start(0,position);fire();
        }catch(e){
          if(ticket===serial){disconnect();if(media){media.pause();media=null;}host.untrack(clip);}
          throw e;
        }finally{if(ticket===serial)pending=false;}
      }
    });
    Object.defineProperties(clip,{
      src:{get:()=>path,set(value){clip.pause();path=value;position=0;pcm=null;if(clip.preload==='auto')clip.load();}},
      readyState:{get:()=>pcm||media?.readyState?2:0},
      paused:{get:()=>!pending&&!node&&(!media||media.paused)},
      currentTime:{get:()=>media?.currentTime??(node?Math.max(0,host.context.currentTime-origin):position),
        set(value){clip.pause();position=Math.max(0,Number(value)||0);}}
    });
    return clip;
  };
  window.commentFrameAudio160=host;
})();
