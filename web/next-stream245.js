/* The current published story frontier always terminates in this reusable
   broadcast waiting card. When adding the next chapter, move FRONTIER to the
   new final beat and bridge existing saves at KEY to the new story. */
(()=>{'use strict';
 const KEY='next-stream245',FRONTIER={chapter:5,from:'zombie231-preview'};
 // The playable reveal changed after the three penalty loops. A saved older
 // ID or legacy QA link resumes the same narrative moment, not a removed take.
 const retired275=Object.freeze({
  'reveal264-scream':'hug-yui','reveal264-rush':'hug-uncle','loop271-recognition':'monitor-uncle',
  'reveal264-recognize':'monitor-uncle','reveal264-seen':'monitor-yui','loop271-confirm-real':'shock-uncle',
  'loop271-confess':'monitor-yui','loop271-disbelief':'shock-uncle','reveal264-offer':'offer',
  'reveal264-confused':'disgust','reveal264-silence':'disgust','reveal264-afraid':'plea-fear',
  'reveal264-entrust':'plea-request','reveal264-question':'accept','reveal264-decide':'accept',
  'reveal264-start':'inherit267-memory'
 });
 const resolveHandoff275=key=>Object.hasOwn(retired275,key)
   ?(retired275[key].startsWith('inherit267-')?retired275[key]:'reveal275-'+retired275[key]):key;
 window.NextStream245={
  key:KEY,frontier:FRONTIER,
  attach(packs,frontier=FRONTIER){
   const pack=packs[frontier.chapter],from=pack?.states?.[frontier.from];if(!from)return false;
   pack.states[KEY]={mode:'room',cut:false,section:'next-stream245',nextStream245:true,art:'next-stream245',artAlt:'配信終了、笑顔で手を振るみるく',line:'',speaker:'',music:''};
   from.next=KEY;return true;
  },
  // A completed battle and a failed defense both reveal the same temporary
  // narrative end. This selects story content only; never changes simulation.
  attachLoop262(packs){
   const p=packs[5]?.states,battle=p?.['zombie231-preview'];if(!battle||!p[KEY])return false;
   const base={mode:'room',cut:false,music:'',section:'after-defense',zintro258:'grief',silentDialogue246:true};
   const rows=[
    ['grief-1','ゆい','……おじさん……？','loop262-grief','grief-2'],
    ['grief-2','ゆい','お願い……目を開けて……','loop262-grief','grief-3'],
    ['grief-3','ゆい','いやだよ……','loop262-grief','glitch'],
   ];
   for(const [beat,speaker,line,art,next] of rows){const id='zloop262-'+beat;p[id]={...base,music:'piano281',zintro258Beat:beat,speaker,line,displayLines:[line],voice:id,art,artAlt:'崩れた街で、ゆいが倒れたおじさんを抱きしめる',next:'zloop262-'+next};}
   p['zloop262-glitch']={...base,speaker:'',line:'',art:'loop262-grief',artAlt:'時が途切れる',tower234Fx:'glitch',tower234Auto:800,next:'zloop262-black'};
   p['zloop262-black']={...base,speaker:'',line:'',art:'loop262-rewind',artAlt:'暗転',tower234Fx:'black',tower234Auto:1050,next:'zloop262-rewind'};
   p['zloop262-rewind']={...base,zintro258:'resolve',zintro258Beat:'rewind',speaker:'おじさん',line:'……え？',displayLines:['……え？'],voice:'zloop262-rewind',art:'loop262-rewind',artAlt:'崩壊直前のパソコンの前へ戻り、隣にいるゆいを見る',next:KEY};
   battle.postBattleLoop262='zloop262-grief-1';return true;
  },
  attachPast263(packs){
   const p=packs[5]?.states;if(!p?.['zloop262-rewind']||!p[KEY])return false;
   const root='dm263-',base={mode:'room',cut:false,music:'',section:'past-dm263',silentDialogue246:true,art:'dm263-phone',artAlt:'ゆいがスマホで届いたDMを読む'};
   const text=(key,line,next,more={})=>p[root+key]={...base,dm263:key,speaker:'',line,displayLines:[line],next:root+next,...more};
   p['zloop262-rewind'].next=root+'prelude';
   text('prelude','少し前','narration',{tower234Auto:2100});
   text('narration','すべては、一通のDMから始まった。','message',{voice:root+'narration',tower234Auto:2550});
   const dm=['あなたは対象者に選出されました。','途中辞退は認められません。'];
   text('message',dm.join('\n'),'reaction',{displayLines:dm,dm263Message:true});
   text('reaction','……は？ 何それ？','live-1',{speaker:'ゆい',voice:root+'reaction'});
   const c1=['すず','こんばんみるくー！'],c2=['もち','今日も来たよ♡'],c3=['ねむポテ','今日の牛舎元気すぎwww'],c4=['こむぎ','みるくも笑いすぎwww'],c5=['すず','時間たつの早い！'],c6=['もち','今日も楽しかった！'],c7=['ねむポテ','おつみるくー！'],c8=['こむぎ','また明日！'];
   const live=[
    ['こんばんみるくー！ 今日も来てくれてありがと♡',['こんばんみるくー！','今日も来てくれてありがと♡'],[c1,c2],'hello'],
    ['ちょっと！ それ、面白すぎるでしょ！',['ちょっと！','それ、面白すぎるでしょ！'],[c3,c4],'tease'],
    ['みんなと話してると、あっという間だね♡',['みんなと話してると、','あっという間だね♡'],[c5,c6],'tease'],
    ['今日も楽しかった！ また明日、おつみるくー！',['今日も楽しかった！','また明日、おつみるくー！'],[c7,c8],'signoff']
   ];
   // Rev277: four distinct poses in the same broadcast setting; one new
   // cut for each existing line. The script, timing and sound remain intact.
   const liveArt=[
    ['dm277-start','配信の始まりに拳を上げて元気に挨拶するみるく'],
    ['dm277-laugh','リスナーのコメントがおかしくて笑い出すみるく'],
    ['dm277-talk','楽しそうにコメントを読みながら話すみるく'],
    ['dm277-end','両手でハートを作って配信を締めるみるく']
   ];
   live.forEach(([line,displayLines,chat,phase],i)=>{const id=root+'live-'+(i+1);p[id]={...base,dm263:'live',dm263Beat:i+1,mode:'live',section:'past-stream263',speaker:'みるく',line,displayLines,voice:id,art:liveArt[i][0],artAlt:liveArt[i][1],tower234:phase,chat,music:'stream',next:i===3?root+'sleep-cut':root+'live-'+(i+2)};});
   p[root+'sleep-cut']={...base,dm263:'sleep-cut',art:'dm263-sleep',artAlt:'配信を終えて眠るゆい',speaker:'',line:'',tower234Fx:'black',tower234Auto:720,next:root+'sleep'};
   p[root+'sleep']={...base,dm263:'sleep',art:'dm263-sleep',artAlt:'穏やかに眠るゆい',speaker:'',line:'',tower234Auto:3100,next:'next-stream263'};
   p['next-stream263']={...p[KEY]};
   return true;
  },
  // Provisional past arc, independent editable beats. Do not add a numeric
  // achievement target, a rule for curse transfer, or a second game.
  attachReveal264(packs){
   const p=packs[5]?.states;if(!p?.['dm263-reaction']||!p['next-stream263'])return false;
   const root='reveal264-',base={mode:'room',cut:false,music:'',section:'past-reveal264',silentDialogue246:true,speaker:'',line:''};
   const alt={
    'dm263-phone':'条件が届いたスマホを見るゆい','dm263-stream':'いつもの配信画面',
    'tower243-collapse':'崩れた街の光景','reveal264-scream':'何度も配信を続け疲れ切ったゆいが悲鳴をあげる',
    'reveal264-doorway':'ゆいの悲鳴に駆け込んだおじさんが配信画面を見る',
    'reveal264-money':'おじさんが震える手で財布から一万円を取り出し、ゆいに差し出す',
    'reveal264-entrust':'ゆいがおじさんに頼み、おじさんが決意する',
    'work221-screen':'おじさんがパソコンの前に向かう',
    'loop271-zombie':'見知らぬ崩壊した街でゾンビに追い詰められるゆい',
    'loop271-wake':'同じ朝に戻され、目を覚まして息を詰まらせるゆい',
    'loop271-uncle-shock':'配信者の正体を知り、動揺するおじさん',
    'loop272-morning':'翌日の街に突然の異変が起きる',
    'loop272-phone1':'初回の巻き戻り直後、スマホの条件通知を確認するゆい',
    'loop272-live1':'一度目の巻き戻りの後、動揺を隠して再配信するみるく',
    'loop272-zombie2':'二度目の崩壊した街で同じ運命に直面するゆい',
    'loop272-wake2':'二度目の覚醒、恐怖と疲れが浮かぶゆい',
    'loop272-phone2':'二度目の巻き戻り直後、また届いた条件通知を見つめるゆい',
    'loop272-live2':'二度目の巻き戻りの後、疲弊しながらも配信を続けるみるく',
    'loop272-zombie3':'三度目の崩壊した街、絶望し追い詰められたゆい',
    'loop272-wake3':'三度目の覚醒、憔悴しているゆい',
    'loop272-uncle-start':'みるくを託されたおじさんがパソコンへ向かう',
    'loop272-exhausted':'繰り返す死と配信で限界を迎え、目の光を失ったゆい',
    'loop272-confess':'みるくの正体を明かすゆいの力ない表情'
   };
   const add=(beat,art,next,extra={})=>{p[root+beat]={...base,reveal264:beat,art,artAlt:alt[art],next:root+next,...extra};};
   const speak=(beat,speaker,line,art,next,display=[line])=>add(beat,art,next,{dm263:'reaction',speaker,line,displayLines:display,voice:root+beat});
   const title=(beat,words,art,next,ms)=>add(beat,art,next,{dm263:'prelude',line:words,displayLines:[words],tower234Auto:ms});
   const glitch=(beat,art,next,ms=660)=>add(beat,art,next,{tower234Fx:'glitch',tower234Auto:ms});
   const ordinary=(beat,art,next,ms)=>add(beat,art,next,{dm263:'montage',mode:'live',tower234:'hello',chat:[['すず','こんばんみるくー！'],['もち','待ってたよ！']],tower234Auto:ms});
   p['dm263-reaction'].next=root+'condition';
   add('condition','dm263-phone','unused',{dm263:'message',line:'配信の達成条件が届きました',displayLines:['配信の達成条件が届きました'],dm263Message:true,tower234Auto:1800,next:'dm263-live-1'});
   p['dm263-sleep'].next=root+'morning';
   title('morning','翌日','loop272-morning','first-glitch',950);
   glitch('first-glitch','loop272-morning','penalty-notice',780);
   add('penalty-notice','loop272-morning','penalty',{dm263:'message',line:'ペナルティ',displayLines:['ペナルティ'],dm263Message:true,tower234Auto:1500});
   speak('penalty','ゆい','……何、これ……？','loop272-morning','repeat-1');
   // Two quick repeats imply the recurring disaster without stating rules. Each distinct moment has its own composition.
   ordinary('repeat-1','loop272-live1','repeat-glitch-1',950);
   glitch('repeat-glitch-1','loop272-zombie2','repeat-2',630);
   ordinary('repeat-2','loop272-live2','repeat-glitch-2',780);
   glitch('repeat-glitch-2','loop272-zombie3','days',720);
   add('days','loop272-exhausted','scream',{dm263:'narration',line:'あの日から、配信は楽しいだけのものじゃなくなった。',displayLines:['あの日から、','配信は楽しいだけのものじゃなくなった。'],voice:root+'days',tower234Auto:2800});
   speak('scream','ゆい','もう無理っ！','reveal264-scream','rush');
   speak('rush','おじさん','ゆい！？　どうした！','reveal264-doorway','recognize');
   speak('recognize','おじさん','……え、みるく……？','reveal264-doorway','seen');
   speak('seen','ゆい','……見たの？','reveal264-doorway','offer');
   speak('offer','おじさん','こ、これで、おいしいもの食べてください……！','reveal264-money','confused',['こ、これで、','おいしいもの食べてください……！']);
   speak('confused','ゆい','……は？','reveal264-money','silence');
   add('silence','reveal264-money','afraid',{dm263:'sleep',tower234Auto:950});
   speak('afraid','ゆい','もう、配信するのが怖い……','reveal264-entrust','entrust');
   speak('entrust','ゆい','ねえ、おじさん。私の代わりに……みるくをやってくれない？','reveal264-entrust','question',['ねえ、おじさん。私の代わりに……','みるくをやってくれない？']);
   speak('question','おじさん','……私が、みるくを？','reveal264-entrust','decide');
   // The take's key is repeat (the beat is question to avoid the montage keys).
   p[root+'question'].voice=root+'repeat';p[root+'question'].displayLines=['……私が、みるくを？'];
   speak('decide','おじさん','……わかった。私がやるよ。','reveal264-entrust','start');
   add('start','loop272-uncle-start','end',{dm263:'sleep',tower234Auto:2100,next:'next-stream264'});
   // Rev271: two full deaths and rewinds. Rev272: use independent CGs
   // for every distinct time and scene. The repeated notification text,
   // impact and noise make the curse legible without recycling artwork.
   const L='loop271-',z='loop271-zombie',wake='loop271-wake',shock='loop271-uncle-shock',z2='loop272-zombie2',wake2='loop272-wake2',z3='loop272-zombie3',wake3='loop272-wake3';
   const loop=(beat,art,next,extra={})=>p[L+beat]={...base,loop271:beat,art,artAlt:alt[art],next,...extra};
   const line=(beat,speaker,words,art,next,display=[words])=>loop(beat,art,next,{dm263:'reaction',speaker,line:words,displayLines:display,voice:L+beat});
   const cut=(beat,art,next,ms,kind,death=false)=>loop(beat,art,next,{tower234Fx:kind,tower234Auto:ms,loop271Death:death});
   const notice=(beat,art,next)=>loop(beat,art,next,{dm263:'message',line:'ペナルティ',displayLines:['ペナルティ'],dm263Message:true,tower234Auto:1500});
   const condition=(beat,art,next)=>loop(beat,art,next,{dm263:'message',line:'配信の達成条件が届きました',displayLines:['配信の達成条件が届きました'],dm263Message:true,tower234Auto:1800});
   p[root+'penalty'].next=L+'first-threat';
   line('first-threat','ゆい','……何なの、あれ……？',z,L+'first-flee');
   line('first-flee','ゆい','来ないでっ！　いやっ！',z,L+'first-death');
   cut('first-death',z,L+'first-rewind',1050,'black',true);
   cut('first-rewind',wake,L+'wake1',760,'glitch');
   line('wake1','ゆい','……夢？　私、さっきまで……',wake,L+'wake1-condition');
   condition('wake1-condition','loop272-phone1',L+'wake1-time');
   line('wake1-time','ゆい','昨日に戻ってる……？','loop272-phone1',root+'repeat-1');
   p[root+'repeat-glitch-1'].next=L+'second-penalty';
   notice('second-penalty',z2,L+'second-threat');
   line('second-threat','ゆい','また……。同じ場所……！',z2,L+'second-flee');
   line('second-flee','ゆい','いやっ、もう死にたくない……！',z2,L+'second-death');
   cut('second-death',z2,L+'second-rewind',1050,'black',true);
   cut('second-rewind',wake2,L+'wake2',760,'glitch');
   line('wake2','ゆい','……また、戻ってきた……',wake2,L+'wake2-condition');
   condition('wake2-condition','loop272-phone2',root+'repeat-2');
   p[root+'repeat-glitch-2'].next=L+'third-penalty';
   notice('third-penalty',z3,L+'third-zombie');
   loop('third-zombie',z3,L+'third-death',{dm263:'montage',tower234Auto:850});
   cut('third-death',z3,L+'third-rewind',650,'black',true);
   cut('third-rewind',wake3,L+'third-wake',560,'glitch');
   loop('third-wake',wake3,L+'exhausted',{dm263:'montage',tower234Auto:800});
   line('exhausted','ゆい','何回やり直しても、終わらない……','loop272-exhausted',root+'days');

   // The uncle sees Milk on Yui's screen and hears her voice; give the
   // realization room to breathe before the existing comic 10,000-yen beat.
   p[root+'rush'].next=L+'recognition';
   line('recognition','おじさん','ま、待って。今の声……',shock,root+'recognize');
   p[root+'recognize'].art=shock;p[root+'recognize'].artAlt=alt[shock];
   p[root+'seen'].next=L+'confirm-real';
   line('confirm-real','おじさん','ゆいが……みるく、なのか？',shock,L+'confess');
   line('confess','ゆい','……うん。私が、みるく。','loop272-confess',L+'disbelief');
   line('disbelief','おじさん','えっ、嘘だろ……。あの、みるくが……？',shock,root+'offer',['えっ、嘘だろ……。','あの、みるくが……？']);
   p['next-stream264']={...p['next-stream263']};return true;
  },
  // A self-contained bookend: render the exact opening stream without jumping
  // back to Chapter 1 or touching the real subscriber/save counters.
  attachInheritance267(packs){
   const p=packs[5]?.states,opening=packs[1]?.states?.hello;
   if(!p?.['reveal264-start']||!p['next-stream264']||!opening)return false;
   const root='inherit267-',base={mode:'room',cut:false,music:'',section:'inherit267',silentDialogue246:true,inherit267:true};
   p['reveal264-start'].next=root+'memory';
   p[root+'memory']={...base,dm263:'reaction',speaker:'おじさん',art:'inherit267-memory',artAlt:'配信活動をずっと見守ってきたおじさんが、過去の配信を思い返す',line:'初配信から、ずっと見てきた。口調も、仕草も、好きなものも……全部、知ってる',
     displayLines:['初配信から、ずっと','見てきた。','口調も、仕草も、','好きなものも……','全部、知ってる'],voice:root+'memory',next:root+'start'};
   p[root+'start']={...base,dm263:'reaction',speaker:'おじさん',art:'inherit267-start',artAlt:'パソコンの配信開始へ手を伸ばすおじさん',line:'……これなら、できるか？',displayLines:['……これなら、できるか？'],voice:root+'start',next:root+'press'};
   p[root+'press']={...base,dm263:'sleep',speaker:'',line:'',art:'inherit267-start',artAlt:'配信開始を押す',tower234Auto:620,next:root+'black'};
   p[root+'black']={...base,art:'inherit267-start',artAlt:'配信画面への切り替え',speaker:'',line:'',tower234Fx:'black',tower234Auto:420,next:root+'opening'};
   // This is the original opening state, art, soundtrack and voice, with only
   // its continuation and displayed counter changed for safe local playback.
   p[root+'opening']={...opening,inherit267:true,inherit267Opening:true,voice:'hello',demoSubs:opening.demoSubs??10000,gain:0,silentDialogue246:true,next:'next-stream267'};
   p['next-stream267']={...p['next-stream264']};return true;
  },
  // A quiet in-room conversation, outside the stream. Shots remain on a
  // continuous exchange only; every new camera setup has its own new art.
  resolveHandoff275,
  attachReveal275(packs){
   const p=packs[5]?.states;
   if(!p?.['reveal264-days']||!p['inherit267-memory'])return false;
   const prefix='reveal275-', base={mode:'room',section:'past-reveal275',cut:false,music:'',silentDialogue246:true};
   const artAlt={
    hug:'ゆいがおじさんの服を両手でつかみ、顔を伏せて泣きじゃくる',
    calm:'ゆいと目線を合わせて待つおじさん。ゆいの手から少しずつ力が抜ける',
    monitor:'モニターのみるくが、ゆいと同じタイミングで瞬きをする。おじさんが画面を見る',
    shock:'ゆいと画面を交互に見るおじさん。息を吸ったまま言葉に詰まる',
    offer:'震える手で財布から一万円札を出し、ゆいに差し出すおじさん',
    disgust:'ゆいが無言で札から顔へ目線を移す。おじさんの肩がびくっと跳ねる',
    smile:'一万円札はゆいの手の中。涙の跡を残したまま、久しぶりに笑う',
    aside:'おじさんが眼鏡を直すふりをしてゆいから目をそらす',
    explain:'ゆいとおじさんが椅子を寄せ、パソコンに表示された配信条件を一緒に読む',
    plea:'ゆいが涙をこぼしながら下からおじさんを見上げ、引き受けてほしいと訴える',
    accept:'おじさんはゆいと目を合わせ、迷いながらも配信を引き受ける',
   };
   const rows=[
    ['hug-yui','hug','ゆい','おじさんっ……！'],
    ['hug-uncle','hug','おじさん','ゆい！？　どうした！'],
    ['hug-fear','hug','ゆい','もう嫌だ……！　怖いよ……！'],
    ['calm-uncle','calm','おじさん','大丈夫だ。ここにいるから。'],
    ['calm-yui','calm','ゆい','……うん……'],
    ['monitor-uncle','monitor','おじさん','これって、みるくなのか？'],
    ['monitor-yui','monitor','ゆい','おじさん、知ってるの？'],
    ['shock-uncle','shock','おじさん','マジかよ……マジなのかよ……'],
    ['shock-yui','shock','ゆい','おじさん？'],
    ['offer','offer','おじさん','あっ、みるくさん。コレ、活動費にしてください！',['あっ、みるくさん。','コレ、活動費にしてください！']],
    ['disgust','disgust','',''],
    ['apologize','disgust','おじさん','す、すまない……'],
    ['smile','smile','ゆい','ふふっ……おじさん、わたしのファンだったんだ。',['ふふっ……おじさん、','わたしのファンだったんだ。']],
    ['aside','aside','おじさん','ガチ恋してたなんて絶対言えねぇ……',['（ガチ恋してたなんて','絶対言えねぇ……）']],
    ['transition','','',''],
    ['explain-uncle','explain','おじさん','そんなことがあり得るのか？'],
    ['explain-yui','explain','ゆい','おじさんっ！　信じて！'],
    ['plea-fear','plea','ゆい','もうみるくを……配信をする勇気がない。',['もうみるくを……','配信をする勇気がない。']],
    ['plea-request','plea','ゆい','おねがい！　おじさんがみるくをやってよ！',['おねがい！','おじさんがみるくをやってよ！']],
    ['accept','accept','おじさん','わ、わかったよ。できる限りやってみる。',['わ、わかったよ。','できる限りやってみる。']],
   ];
   rows.forEach(([slug,shot,speaker,line,display],i)=>{
    const id=prefix+slug, next=rows[i+1]?prefix+rows[i+1][0]:'inherit267-memory';
    const state=p[id]={...base,reveal275:slug,speaker,line,next};
    if(shot){state.art=prefix+shot;state.artAlt=artAlt[shot];}
    if(line){state.dm263='reaction';state.displayLines=display||[line];state.voice=id;}
    else if(slug==='transition'){state.tower234Fx='black';state.tower234Auto=800;}
    else {state.dm263='still';state.tower234Auto=800;}
   });
   // Rev276: give the plea a beat to land. No invented line or audio;
   // one distinct portrait follows Yui's spoken request before agreement.
   p[prefix+'plea-request'].next='reveal276-think';
   p['reveal276-think']={...base,reveal275:'think',art:'reveal276-think',artAlt:'おじさんは少し険しい顔で考え込み、ゆいの願いに答えるか迷う',speaker:'',line:'',dm263:'still',tower234Auto:1500,next:prefix+'accept'};
   p['reveal264-days'].next=prefix+'hug-yui';
   Object.keys(retired275).forEach(key=>delete p[key]);
   return true;
  },
  // Rev279 omits only the shock reaction after the zombie battle. Retain
  // the existing 1.05s blackout and the retrospective's original entrance.
  removeRewind279(packs){
   const p=packs[5]?.states;
   if(!p?.['zloop262-black']||!p['dm263-prelude']||!p['zloop262-grief-3'])return false;
   p['zloop262-black'].next='dm263-prelude';
   p['zloop262-black'].art=p['zloop262-grief-3'].art;
   delete p['zloop262-rewind'];
   return true;
  },
  // The player already experienced these events as Milk. Reveal the
  // uncle's private reasons with a concise, separately shot retrospective;
  // no Chapter 1/2 replay, game launch, score gains or choice reconstruction.
  attachUncle280(packs){
   const p=packs[5]?.states;if(!p?.['inherit267-opening']||!p['next-stream267'])return false;
   const root='uncle280-', base={mode:'room',cut:false,music:'',section:'after-inheritance280',silentDialogue246:true};
   const alts={
    transfer:'スマホを見つめるおじさん。新たな通知が届く',
    'warehouse-entry':'倉庫の集合場所で挨拶するおじさん',
    'warehouse-work':'倉庫で段ボールを運び、汗をかくおじさん',
    'mission-rino':'配信前のパソコンで新しい達成条件を読むおじさん',
    'rino-refusal':'配信中のモニターにみるくが映り、必死に応対するおじさん',
    'hotel-outside':'山あいの小さなラブホテルを訪れたおじさん',
    'hotel-counter':'ホテルの年配の受付女性が鍵と清掃業務を案内する',
    'hotel-bed':'客室の回転ベッドに驚くおじさん',
    'call-live':'配信中に携帯へゆいから連絡が来て、思わず応答するおじさん',
    'call-panic':'配信画面のみるくが、漏れた男声に戸惑うリスナーへ慌てて釈明する',
    'call-resolve':'モニターにみるくを映したまま配信を終えて、ほっとするおじさん'
   };
   const inner=new Set(['warehouse-thought','mission-panic','rino-inner','call-realize','call-thought']);
   const rows=[
    ['black','transfer','',''],
    ['transfer-notice','transfer','','権限が譲渡されました'],
    ['transfer-uncle','transfer','おじさん','……譲渡、されたのか。'],
    ['warehouse-greet','warehouse-entry','おじさん','すみません、今日のバイトの者です。',['すみません、','今日のバイトの者です。']],
    ['warehouse-thought','warehouse-entry','おじさん','配信までに、帰らなきゃな。'],
    ['warehouse-heavy','warehouse-work','おじさん','よっ……と！'],
    ['warehouse-done','warehouse-work','おじさん','ふぅ……慣れない仕事は疲れるな。'],
    ['mission-notice','mission-rino','','オフコラボを防げ'],
    ['mission-read','mission-rino','おじさん','オフコラボ？　監視されてるのか？',['オフコラボ？','監視されてるのか？']],
    ['mission-panic','mission-rino','おじさん','ゆいがあの状態じゃあオフコラボなんて……おじさんがリアルで逢ったら終わるじゃないか！',['ゆいがあの状態じゃあ','オフコラボなんて……','おじさんがリアルで逢ったら','終わるじゃないか！']],
    ['rino-refuse','rino-refusal','みるく','ごめん！　オフコラボだけは無理なのっ！',['ごめん！','オフコラボだけは無理なのっ！']],
    ['rino-inner','rino-refusal','おじさん','何が何でも、阻止しないと……！'],
    ['rino-success','rino-refusal','','オフコラボを防げ\n達成：次もオンライン',['オフコラボを防げ','達成：次もオンライン']],
    ['rino-clear','rino-refusal','おじさん','……よし。条件クリアだ。'],
    ['hotel-arrive','hotel-outside','おじさん','えっ、ここ……今日のバイト先？'],
    ['hotel-surprise','hotel-outside','おじさん','周り、山ばっかりじゃないか。'],
    ['hotel-greet','hotel-counter','おじさん','あ、今日の清掃バイトで来ました。よろしくお願いします。',['あ、今日の清掃バイトで','来ました。','よろしくお願いします。']],
    ['hotel-key','hotel-counter','おじさん','はい。客室清掃ですね。'],
    ['hotel-spin','hotel-bed','おじさん','うわっ！？　ベッドが回ってる！',['うわっ！？','ベッドが回ってる！']],
    ['hotel-calm','hotel-bed','おじさん','なんだこのベッド……。'],
    ['call-yui','call-live','ゆい','おじさん、聞こえる？'],
    ['call-mistake','call-live','おじさん','あ、もう配信始まってる'],
    ['call-realize','call-live','おじさん','……あっ。今、地声で……！'],
    ['call-denial','call-panic','みるく','えっ？　今の声？　なんでもないよ！',['えっ？　今の声？','なんでもないよ！']],
    ['call-fire','call-panic','みるく','ちょ、ちょっと待って！　落ち着いて！',['ちょ、ちょっと待って！','落ち着いて！']],
    ['call-recover','call-resolve','みるく','ごめんねっ、びっくりさせちゃって！',['ごめんねっ、','びっくりさせちゃって！']],
    ['call-end','call-resolve','みるく','今日はここまで！　おつみるくー！',['今日はここまで！','おつみるくー！']],
    ['call-thought','call-resolve','おじさん','……危なかった。']
   ];
   rows.forEach(([slug,shot,speaker,line,display],i)=>{
    const id=root+slug, next=rows[i+1]?root+rows[i+1][0]:'next-stream280';
    const s=p[id]={...base,uncle280:slug,art:root+shot,artAlt:alts[shot],speaker,line,next};
    if(slug==='black'){s.tower234Fx='black';s.tower234Auto=800;return;}
    if(!speaker){s.dm263='message';s.dm263Message=true;s.uncle280Notice=true;s.displayLines=display||[line];return;}
    s.dm263='reaction';s.voice=slug==='call-mistake'?'cow104-man':slug==='hotel-greet'?'uncle286-hotel-greet':['mission-read','mission-panic'].includes(slug)?'uncle287-'+slug:id;
    s.displayLines=display||[line];
    if(inner.has(slug)){s.uncle280Inner=true;s.displayLines=[...s.displayLines];s.displayLines[0]='（'+s.displayLines[0];s.displayLines[s.displayLines.length-1]+='）';}
    if(slug==='call-denial'||slug==='call-fire'){
      s.mode='live';s.dm263='live';s.music='stream';
      s.chat=slug==='call-denial'?[['すず','今の声なに？'],['もち','男の声だった？']]:[['ねむポテ','誰かいるの？'],['こむぎ','ちょっと待って']];
    }
   });
   // Show the established opening screen briefly as a visual echo, without
   // replaying the prior line or a Chapter 1 event. Foreground-clock blackout.
   const echo=p['inherit267-opening'];
   echo.next=root+'black';echo.uncle280OpeningEcho=true;echo.tower234Auto=900;
   echo.line='';echo.speaker='';echo.music='';delete echo.voice;delete echo.voicePages;delete echo.displayLines;
   p['next-stream280']={...p['next-stream267'],section:'next-stream280'};
   return true;
  },
  // Rev281 cinematic spacing is a late, reversible overlay. Every original
  // dialogue/checkpoint remains playable and every added beat is a quiet
  // foreground-timed bridge, never another forced speech/choice.
  polish281(packs){
   const p=packs[5]?.states;if(!p?.['uncle280-call-thought']||!p['dm263-reaction']||!p['reveal275-accept'])return false;
   const stage='stage281-';
   // Each hold belongs to its neighboring continuous shot. No new story
   // illustration is borrowed for a different location, time or action.
   function addAfter(from,name,kind,ms,incoming=false,music='',se=''){
    const prior=p[from],next=prior?.next,target=p[next];if(!prior||!target)return false;
    const shot=incoming?target:prior;
    const id=stage+name,cut={work:'work',live:'live',off:'off98'}[kind]||false;
    p[id]={mode:'room',cut,music,section:'cinema281',silentDialogue246:true,stage281:kind,art:shot.art,artAlt:shot.artAlt,speaker:'',line:'',tower234Auto:ms,next};
    if(kind==='black')p[id].tower234Fx='black';
    if(se)p[id].stage281SE=se;
    prior.next=id;
    return true;
   }
   // Yui's curse and handoff: the normal stream feels like life; the
   // aftershock, grief, comedy and plea each get a separate breathing beat.
   const y=[
    ['reveal264-condition','yui-live-in','live',1200,true,'stream'],
    ['dm263-live-4','yui-live-off','off',1100,false,''],
    ['loop271-exhausted','yui-exhausted','hold',950],
    ['reveal275-hug-fear','yui-breath','hold',850],
    ['reveal275-calm-yui','yui-calm','hold',700],
    ['reveal275-shock-yui','yui-gag','hold',650],
    ['reveal275-smile','yui-smile','hold',700,false,'morning'],
    ['reveal275-explain-yui','yui-plea','hold',700],
    ['reveal275-accept','yui-accept','hold',1000],
   ];
   // The hidden half of earlier chapters has ordinary, recognizable shifts,
   // not another game run. Use native violet/gold work, pink live and off
   // wipes, brief fades for rooms, and crucial moments of intentional quiet.
   const u=[
    ['uncle280-transfer-uncle','transfer-breath','hold',700],
    [stage+'transfer-breath','warehouse-in','work',1300,true,'work'],
    ['uncle280-warehouse-thought','warehouse-reveal','fade-in',500,true,'work'],
    ['uncle280-warehouse-done','warehouse-out','fade-out',500],
    [stage+'warehouse-out','mission-in','fade-in',550,true],
    ['uncle280-mission-panic','mission-breath','hold',800],
    [stage+'mission-breath','rino-live','live',1200,true,'stream'],
    ['uncle280-rino-inner','rino-result','hold',850],
    ['uncle280-rino-clear','rino-off','off',1100],
    [stage+'rino-off','hotel-in','work',1300,true,'work'],
    ['uncle280-hotel-surprise','hotel-door','fade-in',550,true,'work'],
    ['uncle280-hotel-key','hotel-bed','bed',1250,true,'','hotel101-motor'],
    ['uncle280-hotel-calm','hotel-out','fade-out',600],
    [stage+'hotel-out','call-live','live',1200,true,'stream'],
    [stage+'call-live','call-ring','hold',700,true,'stream','chat-arrival'],
    ['uncle280-call-mistake','leak-silence','hold',950],
    ['uncle280-call-realize','call-reaction','fade-in',650,true],
    ['uncle280-call-fire','recover','fade-in',550,true],
    ['uncle280-call-end','call-off','off',1200],
    ['uncle280-call-thought','final-hold','hold',1000],
    [stage+'final-hold','final-black','black',650],
   ];
   // Town correction is deliberately narrow: only this one voice/line is
   // replaced, no other spoken words or existing state IDs change.
   for(const key of ['uncle280-hotel-arrive','uncle280-hotel-surprise'])p[key].artAlt='地方の小さな町にある古いラブホテルを訪れたおじさん';
   const hotel=p['uncle280-hotel-surprise'];
   hotel.line='なんだか、ずいぶん年季が入ってるな。';hotel.displayLines=['なんだか、','ずいぶん年季が入ってるな。'];hotel.voice='uncle281-hotel-surprise';
   for(const row of [...y,...u])if(!addAfter(...row))return false;
   p['reveal275-disgust'].tower234Auto=1050;
   p['reveal275-transition'].tower234Auto=1050;
   // These are existing adopted music moods, not a new mix or soundtrack.
   // Their fixed volume and continuity are handled by the existing player.
   const track=(music,keys)=>{for(const key of keys)if(p[key])p[key].music=music;};
   track('morning',['reveal275-smile','reveal275-aside']);
   track('work',['warehouse-greet','warehouse-thought','warehouse-heavy','warehouse-done','hotel-arrive','hotel-surprise','hotel-greet','hotel-key','hotel-calm'].map(n=>'uncle280-'+n));
   // Remain on the show's own music during live responses, including the
   // caller's public-facing recovery. Private dread is scored separately.
   track('stream',['rino-refuse','rino-inner','call-yui','call-denial','call-fire','call-recover','call-end'].map(n=>'uncle280-'+n));
   track('stream',[stage+'rino-result',stage+'call-reaction',stage+'recover']);
   track('', ['uncle280-call-mistake','uncle280-call-realize','uncle280-call-thought']);
   // Future user-supplied underscore cues: safe metadata only until the
   // actual music masters have been received and registered. Death impacts,
   // blackouts, the leaked voice, recognition and the final silence stay dry.
   const cue=(mood,keys)=>{for(const key of keys)if(p[key]){p[key].cue281Mood=mood;p[key].music='';}};
   cue('tension',['dm263-message','dm263-reaction','reveal264-condition','reveal264-penalty-notice','reveal264-penalty',
     'loop271-first-threat','loop271-first-flee','loop271-wake1','loop271-wake1-time','loop271-second-penalty','loop271-second-threat','loop271-second-flee',
     'loop271-wake2','loop271-third-penalty','loop271-third-zombie','uncle280-transfer-notice','uncle280-transfer-uncle',
     'uncle280-mission-notice','uncle280-mission-read','uncle280-mission-panic',stage+'mission-breath']);
   // Begin the piano with Yui's reflection, never during the preceding quiet suffering.
   cue('piano',['reveal264-days','reveal275-hug-yui','reveal275-hug-uncle','reveal275-hug-fear',stage+'yui-breath','reveal275-calm-uncle','reveal275-calm-yui',stage+'yui-calm',
     stage+'yui-plea','reveal275-plea-fear','reveal275-plea-request','reveal276-think','reveal275-accept',stage+'yui-accept','inherit267-memory','inherit267-start']);
   return true;
  },
  // Rev282 extends only the two previously abrupt passages. The original
  // voiced scene IDs remain valid checkpoints, the first-run events are not
  // replayed, and the one publicly leaked male line keeps its exact take.
  expand282(packs){
   const p=packs[5]?.states;
   if(!p?.['reveal264-days']||p['reveal264-days'].next!=='reveal275-hug-yui'||
      p['stage281-call-live']?.next!=='stage281-call-ring'||p['stage281-call-ring']?.next!=='uncle280-call-yui'||
      p['uncle280-call-mistake']?.voice!=='cow104-man'||p['uncle280-call-mistake']?.next!=='stage281-leak-silence'||
      p['uncle280-call-realize']?.next!=='stage281-call-reaction')return false;
   const base={mode:'room',cut:false,music:'',section:'reveal282',silentDialogue246:true};
   const art={
    scream:['reveal282-scream','一人で部屋にいるゆいが限界を迎え、声を上げる'],
    outside:['reveal282-outside','廊下で部屋の中から叫びを聞き、ドアへ向くおじさん'],
    door:['reveal282-door-open','おじさんがドアを開け、部屋で泣いているゆいを見つける'],
    incoming:['uncle282-call-incoming','配信中のおじさんの机で、携帯にゆいから着信が来る'],
    answer:['uncle280-call-live',p['uncle280-call-yui'].artAlt],
    leaked:['uncle282-call-leaked','配信中に地声を出してしまい、コメントの反応に凍りつくおじさん']
   };
   const picture=shot=>({art:art[shot][0],artAlt:art[shot][1]});
   function spoken(key,shot,speaker,line,next,extras={}){
    p[key]={...base,...picture(shot),dm263:'reaction',speaker,line,voice:key,displayLines:[line],next,...extras};
   }
   function quiet(key,shot,ms,next,extras={}){
    p[key]={...base,...picture(shot),section:'cinema281',stage281:'hold',speaker:'',line:'',tower234Auto:ms,next,...extras};
   }
   // From the exhausted confession's narration to the existing embrace.
   p['reveal264-days'].next='reveal282-yui-shout';
   spoken('reveal282-yui-shout','scream','ゆい','もう嫌！','stage281-282-hears');
   quiet('stage281-282-hears','outside',650,'reveal282-uncle-hears');
   spoken('reveal282-uncle-hears','outside','おじさん','……ゆい？','reveal282-open-call');
   spoken('reveal282-open-call','outside','おじさん','ゆい！　開けるぞ！','stage281-282-door-open',{displayLines:['ゆい！','開けるぞ！']});
   quiet('stage281-282-door-open','door',1900,'reveal275-hug-yui',{cue281Mood:'piano'});
   // A genuine live -> incoming call -> answering sequence before the same
   // accidental recording that the audience heard in the earlier chapter.
   Object.assign(p['stage281-call-live'],picture('incoming'),{next:'uncle282-live-before'});
   spoken('uncle282-live-before','incoming','みるく','今日もコメントありがとっ♡','stage281-call-ring',{section:'after-inheritance282',uncle282:'live-before',music:'stream'});
   Object.assign(p['stage281-call-ring'],picture('incoming'),{tower234Auto:900,stage282Caller:'ゆい',next:'uncle282-call-notice'});
   spoken('uncle282-call-notice','incoming','おじさん','……ゆいから？','stage281-282-call-answer',{section:'after-inheritance282',uncle282:'call-notice',uncle282Inner:true,displayLines:['（……ゆいから？）'],music:'stream'});
   quiet('stage281-282-call-answer','answer',550,'uncle280-call-yui',{music:'stream'});
   // The silent shock is real-world, followed by the public-facing excuses.
   // No extra notification or speech is played while the leaked line settles.
   Object.assign(p['stage281-leak-silence'],picture('leaked'));
   Object.assign(p['uncle280-call-realize'],picture('leaked'),{next:'uncle282-comment-panic'});
   spoken('uncle282-comment-panic','leaked','おじさん','まずい……！　コメント欄が……！','stage281-call-reaction',{section:'after-inheritance282',uncle282:'comment-panic',uncle282Inner:true,displayLines:['（まずい……！','コメント欄が……！）'],cue281Mood:'tension'});
   // The previously reserved cue metadata now has the user's two supplied
   // music masters. Explicit assignment, never a fallback at a quiet beat.
   // The scream, male leak, shocked pause, deaths and blackouts stay dry.
   for(const state of Object.values(p)){
    if(state.cue281Mood==='tension')state.music='tension281';
    else if(state.cue281Mood==='piano')state.music='piano281';
   }
   return true;
  },
  // Rev283: linger on the unsolicited message before the ordinary stream.
  // Only splice two next edges; preserve the original DM text, read lock,
  // reaction, condition notification, CGs, cues, and existing live wipe.
  expand283(packs){
   const p=packs[5]?.states;
   if(p?.['dm263-reaction']?.next!=='reveal264-condition'||p['reveal264-condition']?.next!=='stage281-yui-live-in'||
      p['reveal275-transition']?.next!=='reveal275-explain-uncle')return false;
   const base={mode:'room',cut:false,section:'past-dm283',silentDialogue246:true};
   const pictures={
    reread:{art:'dm283-reread',artAlt:'ゆいがスマホで不審なDMの送信者をもう一度確かめる'},
    prepare:{art:'dm283-prepare',artAlt:'夜になり、ゆいがいつもの配信の準備をする'}
   };
   const spoken=(id,shot,line,next,music)=>p[id]={...base,...pictures[shot],dm263:'reaction',speaker:'ゆい',line,displayLines:[line],voice:id,music,next};
   const quiet=(id,shot,ms,next,music,kind='hold')=>{
    p[id]={...base,...pictures[shot],section:'cinema281',stage281:kind,speaker:'',line:'',tower234Auto:ms,music,next};
    if(kind==='black')p[id].tower234Fx='black';
   };
   p['dm263-reaction'].next='stage283-reread';
   quiet('stage283-reread','reread',1000,'dm283-sender','tension281');
   spoken('dm283-sender','reread','……誰から？','dm283-unknown','tension281');
   spoken('dm283-unknown','reread','見覚えのないアカウント……。','dm283-dismiss','tension281');
   spoken('dm283-dismiss','reread','……イタズラでしょ。放っとこ。','stage283-evening','tension281');
   quiet('stage283-evening','reread',850,'stage283-prepare','','black');
   quiet('stage283-prepare','prepare',800,'dm283-routine','morning');
   spoken('dm283-routine','prepare','そろそろ配信の時間だ。','reveal264-condition','morning');
   p['reveal264-condition'].next='dm283-ignore';
   spoken('dm283-ignore','prepare','……また来た。後でいいや。','stage281-yui-live-in','tension281');
   // Keep the existing blackout after his private joke. Only then add a
   // silent editorial ellipsis, followed by the existing conversation CG.
   const explain=p['reveal275-explain-uncle'];
   const interlude={mode:'room',cut:false,section:'cinema281',silentDialogue246:true,
    art:explain.art,artAlt:explain.artAlt,speaker:'',line:'',music:''};
   p['reveal275-transition'].next='stage283-handoff-caption';
   p['stage283-handoff-caption']={...interlude,stage281:'hold',tower234Auto:3800,
    stage283Caption:'ゆいは、これまでに起きたことを\nおじさんに話した。',next:'stage283-handoff-in'};
   p['stage283-handoff-in']={...interlude,stage281:'fade-in',tower234Auto:450,next:'reveal275-explain-uncle'};
   // Make the opening genuinely recognizable, without navigating into the
   // first chapter or replaying any of its gains, choices, or following plot.
   const echo=p['inherit267-opening'],first=packs[1]?.states?.hello;
   if(echo?.uncle280OpeningEcho&&first?.line){
    echo.line=first.line;echo.speaker=first.speaker;echo.displayLines=first.displayLines?[...first.displayLines]:[first.line];
    echo.voice='hello';echo.music='echo286';echo.tower234Auto=5600;
   }
   return true;
  },

  // Latest music direction: keep this exact narrative underscoring as one
  // uninterrupted piano cue until the old prologue's battle echo begins.
  sustain291(packs){
   const p=packs[5]?.states,first='reveal264-days',end='inherit267-opening';
   if(!p?.[first]||!p[end])return false;
   let key=first;const chain=[],seen=new Set();
   while(key!==end&&p[key]&&!seen.has(key)){
    seen.add(key);chain.push(key);key=p[key].next;
   }
   if(key!==end)return false;
   for(const id of chain)p[id].music='piano281';
   // Once the transfer notice has finished, preserve the uncle's everyday
   // comedy, the pressure of an exposed line in silence, and the actual
   // streaming music. Don't make the reward or each new DM an ominous cue.
   for(const id of ['uncle280-transfer-notice','uncle280-transfer-uncle','uncle280-mission-notice','uncle280-mission-read','uncle280-mission-panic','stage281-mission-breath','uncle282-comment-panic']){
    if(p[id])p[id].music='';
   }
   for(const id of ['uncle289-bonus','uncle289-bonus-read'])if(p[id])p[id].music='morning';
   return true;
  },
  // Uncle's next day reveals the same holiday from the person actually
  // behind the stream. No replay of Chapter 3's game or subscriber gains.
  expand289(packs){
   const p=packs[5]?.states,first=packs[3]?.states;
   if(!p?.['stage281-final-black']||!p['next-stream280']||!first?.['holiday182-win'])return false;
   const R='uncle289-',end='next-stream289';
   const alt={
    bonus:'朝、突然届いた配信休暇の通知と入金を確認し、頭を抱えるおじさん',
    beer:'昼、冷蔵庫の脇で真顔でビール缶を開けるおじさん',
    slot:'昼のパチスロ店内、遊技機を前に見入るおじさん',
    bar:'夕暮れの立ち飲み屋でグラスを持つおじさん',
    snack:'夜のスナックでマイクを握ってご機嫌なおじさん',
    dawn:'翌朝、配信履歴をスマホで見て青ざめるおじさん',
    archive:'昨夜の配信アーカイブで酔ってマイクへ顔を近づけるみるく',
    live:'その夜の配信でぎこちない笑顔を浮かべるみるく'
   };
   const room=(id,shot,music,next,attrs={})=>p[R+id]={mode:'room',cut:false,music,section:'uncle-holiday289',
    silentDialogue246:true,art:R+shot,artAlt:alt[shot],speaker:'',line:'',next:next===end?end:R+next,uncle289:id,...attrs};
   const say=(id,shot,music,next,line,display,attrs={})=>room(id,shot,music,next,{dm263:'reaction',speaker:'おじさん',line,displayLines:display,voice:R+id,...attrs});
   const played=(id,old,shot,next,attrs={})=>{
    // For a replay of the same broadcast, preserve the precise adopted
    // performance heard before. Only the new point of view has new CGs.
    const q=first[old];
    if(!q?.line||!q.voice)throw new Error('Missing prior broadcast beat '+old);
    return room(id,shot,attrs.music??q.music??'',next,{mode:'live',dm263:'live',speaker:'みるく',
     line:q.line,displayLines:q.displayLines||[q.line],voice:q.voice,chat:q.chat||[],...attrs});
   };
   p['stage281-final-black'].next=R+'bonus';
   room('bonus','bonus','tension281','bonus-read',{dmNotice:true,dm263:'message',line:'配信ボーナス：10万円\n本日の配信は免除されました。',displayLines:['配信ボーナス：10万円','本日の配信は免除されました。']});
   say('bonus-read','bonus','tension281','beer','マジかよ。口座に入ってる。なんでわかるんだよ……！',['マジかよ。口座に入ってる。','なんでわかるんだよ……！']);
   say('beer','beer','morning','slot-in','休んでいいんだよな？',['休んでいいんだよな？']);
   say('slot-in','slot','work','slot-spin','……久しぶりだな、ここ。',['……久しぶりだな、ここ。'],{cut:'outing176'});
   room('slot-spin','slot','battle','slot-out',{slot289:true,slot294:true});
   say('slot-out','slot','work','bar','おっ、もうこんな時間か。',['おっ、もうこんな時間か。']);
   say('bar','bar','work','cheers','すみませーん。俺も、それください。',['すみませーん。','俺も、それください。'],{cut:'outing176'});
   say('cheers','bar','work','snack','うまっ。今日は気楽でいいなあ。',['うまっ。','今日は気楽でいいなあ。']);
   say('snack','bar','work','karaoke','え、そこのスナック？　一曲だけなら……。',['え、そこのスナック？','一曲だけなら……。']);
   say('karaoke','snack','work','dawn','もう一曲？　よーし！　まだ帰らないぞー！',['もう一曲？　よーし！','まだ帰らないぞー！'],{cut:'outing176'});
   say('dawn','dawn','','archive','……あれ。昨日、どうやって帰ってきたっけ。',['……あれ。','昨日、どうやって','帰ってきたっけ。'],{cut:'dawn98'});
   say('archive','dawn','','play','……配信、休んでいい日だったよな？',['……配信、','休んでいい日だったよな？'],{archive178Fx:'viral'});
   played('play','holiday178-play','archive','delete',{mode:'room',holiday178:'play',music:'',archive178Fx:'playback',dm263:'reaction'});
   room('delete','dawn','','deleted',{holiday178:'delete',archive178Fx:'confirm',archive179Action:R+'deleted',next:undefined});
   room('deleted','dawn','','regret',{holiday178:'deleted',archive178Fx:'deleted',tower234Auto:1100});
   say('regret','dawn','','skip','あぁぁ、やっちまった……！',['あぁぁ、','やっちまった……！']);
   say('skip','dawn','','night','今日のバイト、休もう。……夜の配信、どうすんだよ。',['今日のバイト、休もう。','……夜の配信、どうすんだよ。']);
   played('night','holiday178-night','live','reply',{cut:'stream-later121',music:'stream',chat:[['すず','こんばんみるく！'],['もち','昨日の切り抜き見たよ！']]});
   played('reply','holiday178-reply','live','deflect',{art:'uncle292-deflect',artAlt:'昨夜のコメントにあわてて赤くなるみるく',music:'stream',chat:[['ねむポテ','チュキチュキ♡'],['こむぎ','昨日かわいすぎたｗ']]});
   played('deflect','holiday182-deflect','live','challenge',{art:'uncle292-deflect',artAlt:'昨日の配信を思い出して照れ隠しするみるく',music:'stream'});
   played('challenge','holiday182-challenge','live','bet',{art:'uncle292-challenge',artAlt:'レース勝負を前に自信満々のみるく',music:'stream'});
   played('bet','holiday182-bet','live','race-recap',{art:'uncle292-challenge',artAlt:'レース勝負を提案するみるく',music:'stream',displayLines:['じゃあ、レースで勝負！','みるくが負けたら、','言ってあげる♡']});
   // The same race was already played in Chapter 3. The actual checked-cloth
   // race transition, not another explanation or gameplay replay, joins the
   // challenge and its result. Keep the old checkpoint ID for existing saves.
   room('race-recap','live','stream','win',{art:'uncle292-challenge',artAlt:'レースのチェッカーフラッグで配信の場面を切り替える',mode:'live',dm263:'live',raceWipe292:true,tower234Auto:720});
   played('win','holiday182-win','live','win-4',{art:'uncle292-win',artAlt:'レースを制して得意げに胸を張るみるく',music:'stream',displayLines:['ふふん、見た？','これがみるくの本気♡']});
   played('win-4','holiday182-win-4','live','win-5',{art:'uncle292-win',artAlt:'勝利の余勢でうっかりチュキチュキと言うみるく',music:'stream',chat:[['もち','出た！ｗ'],['ハル','チュキチュキいただきました！']]});
   played('win-5','holiday182-win-5','live','win-6',{art:'uncle292-slip',artAlt:'勝利後に口が滑ってあわてて弁解するみるく',music:'stream'});
   played('win-6','holiday182-win-6','live','offline',{art:'uncle292-slip',artAlt:'焦って切り抜きを止めようとするみるく',music:'stream'});
   // The real man behind the stream, seen from directly above, finally
   // shouts his embarrassment. This is a new private-room shot, never black.
   say('offline','live','',end,'……結局、今日もチュキチュキって言っちまった。',['……結局、今日も','チュキチュキって','言っちまった。'],{art:'uncle292-offline',artAlt:'配信を終え、椅子で両手で頭を抱えて叫ぶおじさん。真上からの構図',cut:'off98',voice:'uncle292-offline'});
   p[end]={...p['next-stream280'],section:end};
   return true;
  },
  // A new story continuation. The former waiting checkpoint migrates to this
  // reflective monologue, and the shared waiting card remains the frontier.
  extend296(packs){
   const p=packs[5]?.states;if(!p?.['uncle289-offline']||!p['next-stream289'])return false;
   const R='uncle296-',end='next-stream296',base={mode:'room',cut:false,music:'',section:'uncle296-reflection',speaker:'おじさん',dm263:'reaction',silentDialogue246:true};
   const rows=[
    ['resolve','ずっと恥ずかしがっても仕方がない。',['ずっと恥ずかしがっても','仕方がない。'],'配信を終え、少し照れた笑顔で気持ちを切り替えるおじさん'],
    ['missions','これまでのミッションは、基本的に「再生数と登録者を増やせ」だった。',['これまでのミッションは、','基本的に「再生数と登録者を','増やせ」だった。'],'これまでの配信の成果とミッションを思い返すおじさん'],
    ['know','みるくのすべてを知っている私は、ミルク信者を喜ばせる術をすでに心得ている。',['みるくのすべてを知っている私は、','ミルク信者を喜ばせる術を','すでに心得ている。'],'みるくのことを知り尽くし、照れくさそうに頭をかくおじさん'],
    ['irony','ゆいよりも簡単にミッションをクリアできるとは、何とも皮肉なもんだな。',['ゆいよりも簡単にミッションを','クリアできるとは、','何とも皮肉なもんだな。'],'マグカップを包むように持ち、複雑な苦笑を浮かべるおじさん']
   ];
   rows.forEach(([slug,line,displayLines,artAlt],i)=>{const id=R+slug;p[id]={...base,line,displayLines,voice:id,art:id,artAlt,next:rows[i+1]?R+rows[i+1][0]:end};});
   p['uncle289-offline'].next=R+'resolve';p[end]={...p['next-stream289'],section:end};return true;
  },
  exit(state,phase){if((phase==='won'||phase==='lost')&&state?.postBattleLoop262)return state.postBattleLoop262;return phase==='won'?(state?.next||KEY):'title';}
 };
})();
