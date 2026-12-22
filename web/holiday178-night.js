/* The audience remembers. This is a foreground-only, noninteractive performance:
   no global chat, save data, dialogue or sound channel is mutated. */
(()=>{
  'use strict';
  const first=['もち',0,'みるくちゃん、チュキチュキ♡'];
  const joins=[
    ['こむぎ',3,'こっちもチュキ♡'],
    ['すず',1,'昨日の牛舎、全員集合w'],
    ['ねむポテ',2,'チュキチュキ返しに来た'],
    ['らむね',0,'みるく、顔止まってるよ'],
    ['ハル',1,'牛舎もチュキチュキ♡']
  ];
  const times=[1.05,1.47,1.93,2.46,3.08];
  const runs=new WeakMap();
  function role(scene){return scene.dataset.holiday178Night;}
  function build(scene){
    const doc=scene.ownerDocument, o=doc.defaultView;
    const rail=doc.createElement('aside'), summary=doc.createElement('span'), list=doc.createElement('ul');
    rail.className='h178-audience'; rail.setAttribute('aria-label','夜の配信コメント');
    summary.className='h178-audience-summary';summary.setAttribute('role','status');summary.setAttribute('aria-atomic','true');
    rail.append(summary,list);scene.append(rail);
    const row=(data,lead=false)=>{
      const li=doc.createElement('li'),badge=doc.createElement('i'),name=doc.createElement('b'),copy=doc.createElement('span');
      li.className='h178-chat-row'+(lead?' is-first':'');li.dataset.fan=data[1];
      badge.className='h178-fan-badge';badge.setAttribute('aria-hidden','true');
      name.className='h178-fan-name';name.textContent=data[0];copy.className='h178-fan-line';copy.textContent=data[2];
      li.append(badge,name,copy);return li;
    };
    let mode='',index=0,t=0,last=0,anim=0,dock=0,activeJoins=joins,activeTimes=times;
    const dialogue=scene.querySelector('#dialogue'), choices=scene.querySelector('#choices');
    function layout(){
      const r=scene.getBoundingClientRect();
      if(!r.height)return;
      // The comment strip sits directly above the real frame, not over the
      // actor's eyes or the upper-right gear. Keep the same dock on the end card.
      const baseline=Math.round(Math.min(r.width*.9436,550,r.height*.44*368/274)*274/368)+28;
      const frame=dialogue&&!dialogue.hidden&&dialogue.getBoundingClientRect();
      let proposed=mode==='end'?dock||baseline:baseline;
      if(frame&&frame.height>10)
        proposed=Math.max(proposed,Math.ceil(r.bottom-frame.top)+5);
      if(mode==='end'&&choices&&!choices.hidden){
        const pick=choices.getBoundingClientRect();if(pick.height>8)proposed=Math.max(proposed,Math.ceil(r.bottom-pick.top)+8);
      }
      if(r.width>r.height){proposed=22;rail.style.removeProperty('--h178-dock');}
      else{
        dock=proposed;rail.style.setProperty('--h178-dock',proposed+'px');
      }
    }
    function append(data,lead=false){ if(!lead&&list.children.length>=3)list.children[1].remove();list.append(row(data,lead)); }
    function tick(now){
      if(!rail.isConnected)return;
      const dt=last?Math.min(.12,(now-last)/1000):0;last=now;
      if(!doc.hidden&&!scene.hidden&&!doc.querySelector('dialog[open]'))t+=Math.max(0,dt);
      if(index<activeTimes.length&&t>=activeTimes[index]){
        append(activeJoins[index]);index++;
        if(mode.startsWith('race-'))summary.textContent=activeJoins.slice(0,index).map(([n,_,m])=>n+'：'+m).join('、');
        else if(index===2)summary.textContent='牛舎から続々と返信。「こっちもチュキ♡」「昨日の牛舎、全員集合」。';
      }
      if(index<activeTimes.length)anim=o.requestAnimationFrame(tick);
    }
    const observe=typeof o.ResizeObserver==='function'&&new o.ResizeObserver(layout);
    if(observe){observe.observe(scene);if(dialogue)observe.observe(dialogue);if(choices)observe.observe(choices);}
    const stop=()=>{o.cancelAnimationFrame(anim);last=0;};
    const redraw=()=>{layout();o.requestAnimationFrame(()=>{if(rail.isConnected)layout();});};
    return {
      set(next,custom){
        if(mode===next)return;
        // A quick advance reveals the existing title action without cutting
        // off the livestream wave, replaying the first post or repeating it to AT.
        if((mode==='reply'||mode.startsWith('race-'))&&next==='end'){
          mode=next;redraw();return;
        }
        stop();mode=next;
        list.replaceChildren();index=0;t=0;activeJoins=joins;activeTimes=times;
        rail.classList.toggle('is-settled',next==='end');
        if(next==='hello'){
          // Don't let the viewer give away the joke before Milk finishes greeting.
          rail.hidden=true;summary.textContent='';
        }else if(next.startsWith('race-')&&custom?.length){
          const posts=custom.slice(0,3).map(([name,msg],i)=>[name,i%4,msg]);
          rail.hidden=false;append(posts[0],true);
          summary.textContent=posts[0][0]+'：'+posts[0][2];
          activeJoins=posts.slice(1);activeTimes=activeJoins.map((_,i)=>.62+i*.52);
          if(activeJoins.length)anim=o.requestAnimationFrame(tick);
        }else{
          rail.hidden=false;append(first,true);
          if(next==='end'){
            append(joins[joins.length-2]);append(joins[joins.length-1]);
            summary.textContent='牛舎のコメント：みるくちゃん、チュキチュキ♡　牛舎もチュキチュキ♡';
          }else{
            summary.textContent='もち：みるくちゃん、チュキチュキ♡';
            anim=o.requestAnimationFrame(tick);
          }
        }
        redraw();
      },
      destroy(){stop();if(observe)observe.disconnect();rail.remove();}
    };
  }
  window.renderHoliday178Night=(scene,state)=>{
    if(!scene?.ownerDocument?.defaultView||!scene.append)return;
    const phase=state?.holiday182&&state.holiday182!=='race'&&state.chat?.length?'race-'+state.holiday182:state?.holiday178Night;
    if(!['hello','reply','end'].includes(phase)&&!phase?.startsWith('race-')){
      const old=runs.get(scene);if(old){old.destroy();runs.delete(scene);}
      if(role(scene))delete scene.dataset.holiday178Night;
      return;
    }
    scene.dataset.holiday178Night=phase;
    let run=runs.get(scene);if(!run){run=build(scene);runs.set(scene,run);}run.set(phase,state?.chat);
  };
})();
