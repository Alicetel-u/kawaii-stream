/* Distinct pictures for acting cuts. A continuing exchange holds its camera
   until the next action; the same illustration does not reappear later. */
(() => {
  window.applyMilkReviewCuts=(packs)=>{
    const cut=(chapter,art,...keys)=>{
      for(const key of keys){
        const shot=packs[chapter].states[key];
        if(!shot)throw Error('Unknown visual cut: '+key);
        shot.art=art;
      }
    };
    const seq=(prefix,...indices)=>indices.map(i=>prefix+i);
    const line=(chapter,key,value)=>{packs[chapter].states[key].line=value;};
    cut(1,'c1-vow-wide','declaration-0','declaration-1');
    cut(1,'c1-job2','x1-job-2','x1-job-3');
    cut(1,'c1-clear-salute','x1-mute-2','x1-mute-3');
    cut(2,'c2-close-mic','x2-testclose-2');
    cut(2,'c2-mute-control','c2-clue','x2-choices-1','x2-choices-2','x2-choices-3','x2-choices-4');
    cut(3,'x3-live-1','x3-live-1');
    cut(3,'x3-live-2','x3-live-2');
    cut(3,'x3-live-3','x3-live-3','x3-live-4','x3-live-6','x3-live-7','x3-live-8');
    cut(3,'x3-hide-1','c3-bad2c');
    cut(4,'c4-job4','c4-shift-1','c4-shift-2','c4-shift-3');
    cut(4,'c4-job5','c4-shift-12','c4-shift-13');
    cut(4,'c4-live1','c4-clue','c4-frame-talk-1','c4-frame-talk-2');
    cut(4,'c4-live-reaction2','c4-frame-talk-4','c4-jam');
    cut(4,'c4-live3','c4-clip-turn-1','c4-clip-turn-2','c4-clip-turn-3','c4-good1b');
    cut(5,'c5-job4','c5-a','c5-b','c5-c','c5-d','c5-d2','c5-d3','c5-voice-3');
    cut(5,'c5-job6','c5-e','c5-f','c5-g','c5-shift','c5-book');
    cut(5,'c5-live1','c5-i','c5-collab-before-1','c5-collab-before-2');
    cut(5,'c5-live-reaction2','c5-j','c5-k');
    cut(5,'c5-live4','c5-winb3');
    // The viewer sees the still freeze, then a separate recovery, thank-you,
    // and close-up of the controls before the last three-way choice.
    cut(6,'c6-job4','c6-market-5','c6-market-6');
    line(6,'c6-market-5','いちばん上、滑った。……よし、間に合った。店頭行きだけ先に寄せます。台車が来てもここなら通れますね。');
    cut(6,'c6-job5','c6-market-12');
    cut(6,'c6-job6','c6-market-13');
    cut(6,'c6-live1','c6-d','c6-e',...seq('c6-welcome-',1,2,3,4),...seq('c6-stall-',1,2));
    cut(6,'c6-live-reaction2','c6-h','c6-choose');
    cut(6,'c6-good2','c6-winc3');
    const skip=(chapter,...keys)=>{
      const states=packs[chapter].states;
      for(const key of keys){
        const beat=states[key];
        if(!beat?.next||beat.choices||beat.gain)throw Error('Cut is not optional: '+key);
        for(const node of Object.values(states))if(node.next===key)node.next=beat.next;
        delete states[key];
      }
    };
    // Unclutter beats that repeated an immediately preceding explanation.
    skip(1,'x1-unload-3','x1-unload-6','x1-closework-2','x1-stream-2');
    skip(2,'x2-shop-1','c2-c','x2-testclose-1','x2-testclose-3','c2-jam');
    skip(3,'x3-arrive-2','x3-break-2','c3-jam','x3-live-5');
    skip(4,'c4-shop-contin-1','c4-shop-contin-2','c4-stand3','c4-books3','c4-show-setup-3','c4-frame-talk-3');
    skip(5,'c5-voice-1','c5-voice-2','c5-collab-before-3','c5-collab-before-4');
    skip(6,'c6-b2','c6-home-rhythm-2','c6-b6','c6-welcome-2','c6-letter-return-1','c6-end-live-long-1');
    line(1,'joke','共有は切った。さあ、通知さんは音だけのゲストです。次の枠からは出演料取るよ？');
    line(5,'c5-fail1','候補は明日、対面で！　時間だけ後で。先に告知カードを出したら、みんなも待てるよね？');

  };
})();
