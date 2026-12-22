/* Continue Chapter 3 from the archived stream. This changes the game's story,
   not an actual account or an external piece of media. */
(() => {
  'use strict';
  const prefix='holiday178-';
  const dawn='holiday170-dawn';
  const archiveArt='holiday178-play';
  const nightArt='holiday178-night';
  const newScenes={
    play:{mode:'room',art:archiveArt,artAlt:'昨夜の配信映像。頬を染めたみるくがマイクに身を寄せる。',speaker:'みるく',
      line:'牛舎ちゃん、チュキチュキ♡',displayLines:['牛舎ちゃん、','チュキチュキ♡'],voice:'holiday178-play',archive178Fx:'playback',next:'delete'},
    delete:{mode:'room',art:dawn,artAlt:'翌朝。スマホを手に、ゆいが配信履歴を消そうとする。',archive178Fx:'confirm',archive179Action:'holiday178-deleted'},
    deleted:{mode:'room',art:dawn,artAlt:'ゆいがスマホを見つめる。',archive178Fx:'deleted',holiday178Auto:1100,next:'regret'},
    regret:{mode:'room',art:'holiday178-regret',artAlt:'スマホを脇に置き、ゆいが枕に顔をうずめる。',speaker:'ゆい',
      line:'……あー、やっちゃったー！',voice:'holiday178-regret',next:'skip'},
    skip:{mode:'room',art:'holiday178-regret',artAlt:'ゆいが枕を抱えたまま、夜の配信のことを考える。',speaker:'ゆい',
      line:'今日のバイト、休も。……夜の配信、どうしよ。',displayLines:['今日のバイト、休も。','……夜の配信、どうしよ。'],
      voice:'holiday178-skip',next:'night'},
    night:{mode:'live',music:'stream',art:'holiday181-night-awkward',artAlt:'その夜。みるくがマイクを握り、ぎこちない笑顔で配信を始める。',speaker:'みるく',
      line:'こんばんみるく！',voice:'col56-opening-1-0',holiday178Night:'hello',cut:'stream-later121',next:'reply'},
    reply:{mode:'live',music:'stream',art:nightArt,artAlt:'みるくがいつもの笑顔のまま、コメント欄を見て固まる。',speaker:'みるく',
      line:'……えっ。',voice:'holiday178-reply',holiday178Night:'reply',next:'end'},
    end:{mode:'live',music:'stream',art:nightArt,artAlt:'コメント欄が「チュキチュキ♡」で沸く。',holiday178Night:'end',line:'タイトルへ',next:'title'}
  };
  window.isHoliday178=key=>typeof key==='string'&&key.startsWith(prefix)&&Object.hasOwn(newScenes,key.slice(prefix.length));
  window.isHoliday178Night=key=>['night','reply','end'].some(name=>key===prefix+name);
  window.applyHoliday178=packs=>{
    const states=packs[3]?.states;
    if(!states?.['holiday170-archive']||!states['holiday170-end'])return;
    states['holiday170-archive']={...states['holiday170-archive'],holiday170Archive:false,archive178Fx:'viral',next:prefix+'play'};
    states['holiday170-end']={...states['holiday170-archive']};
    for(const [name,definition] of Object.entries(newScenes)){
      const s={section:'holiday-archive',holiday178:name,music:'',speaker:'',line:'',...definition};
      if(s.next&&s.next!=='title')s.next=prefix+s.next;
      states[prefix+name]=s;
    }
  };
})();
