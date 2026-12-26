/* A presentation score, not another story graph. Reads the current beat only.
   Never queues navigation, opens a panel, rewrites dialogue or touches a save. */
(()=>{'use strict';
 const score=new Map(Object.entries({
  'dm263-message':'selection','stage283-reread':'reread',
  'dm263-live-1':'welcome','dm263-live-2':'banter','dm263-live-3':'banter','dm263-live-4':'signoff',
  'reveal264-repeat-2':'repeat-live','loop271-first-threat':'stranger','loop271-first-flee':'stranger',
  'loop271-wake1':'wake-once','loop271-wake2':'wake-twice','loop271-third-wake':'wake-last','loop271-exhausted':'spent','stage281-yui-exhausted':'spent',
  'reveal275-monitor-uncle':'recognition','reveal275-monitor-yui':'recognition',
  'reveal275-smile':'smile','reveal275-accept':'promise','uncle280-call-thought':'exhale','reveal275-disgust':'recoil','stage281-yui-gag':'gag-rest','reveal276-think':'thinking',
  'uncle280-rino-refuse':'collab','uncle280-call-denial':'heard','uncle280-call-fire':'pileup',
  'stage281-final-hold':'offair','stage281-final-black':'dark'
 }));
 const extraChat={
  // The player has already lived through Rino's invitation. On the replay it
  // is the listeners' perfectly innocent enthusiasm that corners the uncle.
  collab:[['もち','ふたりで会えたら何したい？'],['すず','みるく、返事待ってるよ']],
  'repeat-live':[['こむぎ','みるく、寝てない？']],
  pileup:[['すず','待って。みるくが話してる']]
 };
 function mark(scene,key){const cue=score.get(key);if(cue)scene.dataset.cut284=cue;else delete scene.dataset.cut284;return cue;}
 function chatFor(key,rows){const cue=score.get(key);return extraChat[cue]?[...rows,...extraChat[cue]]:rows;}
 // Two adjacent waking scenes used to rewind the same music to its first
 // sample on the intermediate condition. Keep the threat unbroken across
 // the phone, never across a death, rewind, blackout, or Yui's scream.
 function mixFor(s,key){return ['loop271-wake1-condition','loop271-wake2-condition'].includes(key)?{...s,music:'tension281'}:s;}
 // On these four first encounters, look BEFORE speaking. No new input lock:
 // clicking through the shot invalidates its voice just like an ordinary line.
 // Only readable, decoded foreground exposure counts; use a bounded wait for
 // a failed image. Reduced motion and non-decoding readers get the line immediately.
 const lead=new Map([['reveal275-monitor-uncle',330],['reveal275-smile',200],
  ['reveal275-accept',220],['uncle280-call-thought',420]]);
 function take(key,{art,initial,now,later,valid,visible,speak}){
  const ms=lead.get(key);if(!ms||!initial||typeof art?.decode!=='function')return false;
  let last=now(),exposure=0,loading=0,seen=false,wasVisible=false;
  const step=()=>{if(!valid())return;const at=now(),dt=Math.min(70,Math.max(0,at-last));last=at;
   const fg=visible();if(fg&&wasVisible&&art.hasAttribute('data-loading'))loading+=dt;
   const ready=fg&&(!art.hasAttribute('data-loading')||loading>=1500);
   if(ready&&seen)exposure+=dt;
   wasVisible=fg;seen=ready;
   if(exposure>=ms){speak();return;}later(step,35);
  };step();return true;
 }
 // The two clauses are one accessible sentence pair. Only the second ink
 // impression is delayed, within the existing notice lock, not by a new wait.
 function typeset(key,node,doc){
  if(key!=='dm263-message')return;
  const txt=node.textContent,lines=String(txt).split('\n');if(lines.length!==2)return;
  const a=doc.createElement('span'),b=doc.createElement('span');a.textContent=lines[0];b.textContent=lines[1];b.className='cut284-clause';
  node.replaceChildren(a,doc.createTextNode('\n'),b);
 }
 window.StoryCut284={mark,chatFor,mixFor,take,typeset};
})();
