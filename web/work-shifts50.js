/* Six short first-run shifts. Apply after the original chapter expansion so
   the existing chapter entries, live entry points, and choice targets stay put. */
window.applyWorkShifts50 = packs => {
  const shifts = [
    {
      chapter:1, next:'set-paper', beats:[
        ['day-setup','day-setup','まき','集荷、もう来てる。赤い札が発送、白い札が入荷。出すのは赤の箱、あと二つね。','entrance'],
        ['x1-unload-8','c1-job1','ゆい','待ってください。この箱、赤い札なのに宛先がないです。','evasive'],
        ['x1-job-2','c1-job2','まき','え。……それ、さっき入ってきた鍋だ。隣の箱、伝票見せて。','shock'],
        ['day-lift','day-lift','ゆい','こっちの白い箱には宛先があります。札、逆ですね。','joy'],
        ['x1-job-5','c1-job3','まき','貼り直した！ ……あ、運転手さん、まだ閉めないで！ ゆいちゃん、台車取ってくる。','shock'],
        ['day-react','day-react','ゆい','二つとも持ちました。まきさん、先にドア開けてもらえます？','relief'],
        ['shift-1','c1-job4','まき','二つとも！？ ……分かった、ドアね。……間に合った。明日も一緒に伝票見て。私一人だとまた鍋を返しちゃう。','joy']
      ]
    },
    {
      chapter:2, next:'c2-a', beats:[
        ['x2-job-entry','c2-job1','店員','開店前に、中古のスピーカーを試そう。台車、そこにあるから使って。','entrance'],
        ['x2-job-1','c2-job1','ゆい','この二つで一組ですね。試聴台に運びます。','relief'],
        ['x2-job-4','c2-job2','店員','台車は一台ずつ……って、もう両方持ってる。ごめん、一回止まって。','shock'],
        ['x2-job-5','c2-job2','ゆい','あ、片方のコードが棚に引っかかってますね。私、このまま持ってるんで、外してもらえます？','evasive'],
        ['x2-job-6','c2-job3','店員','取れたよ。……え、まだ普通に持ってる。こっちの腕が先につりそう。','joy'],
        ['x2-job-10','c2-job4','ゆい','左右とも音、出ました。店開ける前に、配信用のマイクも見てもいいですか？','relief']
      ]
    },
    {
      chapter:3, next:'c3-context', beats:[
        ['c3-a','c3-job1','まき','新しい冷蔵庫が来るから、古いのを奥に寄せよう。青いテープの所ね。','entrance'],
        ['x3-arrive-3','c3-job1','ゆい','ここの角、ぎりぎりですね。扉が開かないよう、先にベルトで留めます。','relief'],
        ['x3-arrive-6','c3-day','まき','台車、こっちに……って、ちょっと待って。なんで冷蔵庫が先に浮いてるの？','shock'],
        ['c3-b','c3-day','ゆい','下に台車、入ります？ あ、そこです。はい、下ろします。','relief'],
        ['c3-hold','c3-job3','まき','青いテープまで来た。はい、そこで止まって！ ……外の運転手さんはそのままで大丈夫です！','shock'],
        ['c3-d','c3-day2','ゆい','休憩だ。おにぎり、おにぎり。……ん？ 昨日の配信、切り抜かれてる。','shock'],
        ['c3-e','c3-day2','ゆい','「無理して来なくていいよ」って言ったのに、「来なくていい」だけになってる。','evasive'],
        ['c3-f','c3-day2','まき','ゆいちゃん、それ大丈夫？ おにぎり、開ける前に潰れそう。','relief'],
        ['c3-daychoose','c3-day2','ゆい','配信で話す前に、家で元の動画を見ておこう。','evasive']
      ]
    },
    {
      chapter:4, next:'c4-a', beats:[
        ['c4-shift-1','c4-job4','先輩','今日はライブ会場の搬入ね。黒い音響ケースは舞台の袖へ。非常口の前は空けといて。','entrance'],
        ['c4-shift-4','c4-job1','ゆい','あの、新人さん。その黒い箱も運びます。段取り表、そこからどけてもらえます？','evasive'],
        ['c4-shift-5','c4-job2','新人','あ、ケースか！ ずっと机だと思ってました。取っ手がついてる机って珍しいなって。','shock'],
        ['c4-shift-7','c4-job2','ゆい','こっちは私が押します。先輩、曲がり角の向こうに人がいないか見てもらえます？','relief'],
        ['c4-shift-9','c4-job3','先輩','はい、置けた。搬入完了の写真撮るよ。新人くん、しゃがんでもガラスに映ってるよ。ピースも見えてる。','evasive'],
        ['c4-shift-13','c4-job5','ゆい','ガラスか。今夜の手元配信も、映り込みチェックしとこ。','joy']
      ]
    },
    {
      chapter:5, next:'c5-book', beats:[
        ['c5-material-1','c5-job1','先輩','今日使う板だけ、右の棚に運んで。白い札がついてるやつね。','entrance'],
        ['c5-material-2','c5-job1','ゆい','この束ですね。あ、先輩。札、裏返ってますよ。','relief'],
        ['c5-material-6','c5-job2','作業員','昨日それで一往復したよ。運んだ板、全部ここに戻ってきた。','evasive'],
        ['c5-b','c5-job4','ゆい','奥の右の班さーん！ 今日の板、右の棚に置きましたー！','joy'],
        ['c5-c','c5-job4','先輩','右の班も左の班も返事したね。……拡声器、まだ私が持ってるけど。','shock'],
        ['c5-material-10','c5-job3','ゆい','あ、なしで聞こえました？ よかった。じゃ、ちょっと水飲んできます。','relief'],
        ['c5-f','c5-job6','先輩','水飲んでおいで。あと相談。明日のシフト、後半だけ代われる？ 無理なら他の人に聞くよ。','evasive'],
        ['c5-g','c5-job6','ゆい','明日の後半は先約があって。すみません、別の人に聞いてもらえますか？','relief']
      ]
    },
    {
      chapter:6,next:'c6-a',beats:[
        ['c6-market-1','c6-job1','市場の人','店に出す箱は白札、配達は色札ね。……あれ。箱は合ってるのに、色札が一枚余った。','entrance'],
        ['c6-market-2','c6-job4','ゆい','この箱、札はついてますけど、日付が昨日です。今日の札、まだ貼ってないですね。','relief'],
        ['c6-market-7','c6-job2','新人','あ、昨日のを今日の札だと思って、飛ばしました。余ってたの、この箱のですね。','shock'],
        ['c6-market-8','c6-job2','ゆい','その箱は食堂行きです。底がふやけてるので、下に板を入れてもらえます？','evasive'],
        ['c6-market-9','c6-job3','新人','入れました。……俺、白菜が落ちるより先に、ゆいさんの腰が心配です。','shock'],
        ['c6-market-12','c6-job5','ゆい','大丈夫です。板、入りましたね。じゃあこれ、配達の台車に載せます。','joy'],
        ['c6-market-13','c6-job6','ゆい','伝票に済のハンコ、よし。押したつもりで帰ると電話くるからね。……配信の終了ボタンも一緒か。','relief']
      ]
    }
  ];
  for (const {chapter,next,beats} of shifts) {
    const pack=packs[chapter];
    const S=pack.states;
    if(pack.entry!==beats[0][0] || (next!=='set-paper'&&!S[next])) {
      throw Error('Cannot wire shortened work shift '+chapter);
    }
    beats.forEach(([key,art,speaker,line,mood],i)=>{
      if(!S[key]) throw Error('Unknown work scene '+chapter+':'+key);
      const end=i===beats.length-1;
      const beat={art,mode:'work',speaker,line,mood};
      if(speaker==='ゆい')beat.workVoice='w50-c'+chapter+'-'+String(i+1).padStart(2,'0');
      beat.next=end?next:beats[i+1][0];
      S[key]=beat;
    });
  }
  // Work and its immediate off-stream preparation are linear. Keep old
  // alternative nodes so compatible saves still load rather than restart.
  const daily=[
    [2,'c2-daychoose','c2-home','今日は家のマイクでやろう。口との距離を変えて試してみる。'],
    [4,'c4-daychoose','c4-books','今日は新しい道具なし。家にある本で、手元だけ映るようにしよう。'],
    [6,'c6-c','c6-check','始める前に届いたおたよりを読んでおこう。終わるときは、配信を切ったか確認する。'],
  ];
  for(const [chapter,key,next,line] of daily){
    const beat=packs[chapter].states[key];
    if(beat)Object.assign(beat,{line,next,choices:undefined});
  }
};
