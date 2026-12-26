(() => {
  'use strict';
  const price = 1000;
  // アイムジャグラーEX 設定1の公表値を参考に、当選確率を各1/10にする。
  const big = {name:'BIG', symbol:0, odds:2731, rounds:8, pay:5000};
  const reg = {name:'REG', symbol:1, odds:4398, rounds:4, pay:3000};
  const symbols = ['赤7', '青7', '王冠', 'ダイヤ', '星'];
  const yen = n => n.toLocaleString('ja-JP') + '円';

  function draw(random = Math.random) {
    const roll = random();
    const bonus = roll < 1/big.odds ? big : roll < 1/big.odds + 1/reg.odds ? reg : null;
    if (bonus) return {bonus, reels:Array(3).fill(bonus.symbol)};
    const pick = () => Math.floor(random() * symbols.length);
    const different = n => (n + 1 + Math.floor(random() * (symbols.length - 1))) % symbols.length;
    const left = pick();
    const middle = left < 2 && random() < 0.3 ? left : different(left);
    return {bonus:null, reels:[left, middle, left === middle ? different(left) : pick()]};
  }

  function mount(root, {audio, done}) {
    const get = selector => root.querySelector(selector);
    const spin = get('[data-spin]');
    const auto = get('[data-auto]');
    const exit = get('[data-exit]');
    const ticket = get('.slot289-ticket');
    const status = get('[role=status]');
    const banner = get('[data-banner]');
    const windows = [...get('.slot289-reels').children];
    let credit = 100000, games = 0, paid = 0;
    let automatic = false, busy = false, checkpoint = false;
    let frame, previous, remaining = 0, pending = null;
    const sounds = new Set();

    function tone(frequency, duration = 0.09, type = 'triangle') {
      const ctx = audio();
      if (!ctx || ctx.state !== 'running') return;
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = type;
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      oscillator.connect(gain).connect(ctx.destination);
      sounds.add(oscillator);
      oscillator.onended = () => sounds.delete(oscillator);
      oscillator.start();
      oscillator.stop(ctx.currentTime + duration);
    }

    // One cancellable foreground clock for reel stops, payouts and auto play.
    function after(ms, action) {
      remaining = ms;
      pending = action;
    }
    function pause() {
      previous = null;
      root.classList.add('paused');
      for (const sound of sounds) sound.stop();
      sounds.clear();
    }
    function tick(now) {
      frame = requestAnimationFrame(tick);
      if (document.hidden || document.querySelector('dialog[open]')) {
        if (previous != null) pause();
        return;
      }
      if (previous == null) root.classList.remove('paused');
      remaining -= Math.min(100, now - (previous ?? now));
      previous = now;
      if (pending && remaining <= 0) {
        const action = pending;
        pending = null;
        action();
      }
    }

    function meters() {
      get('[data-credit]').textContent = yen(credit);
      get('[data-count]').textContent = games + ' 回転';
      get('[data-paid]').textContent = '払出　' + yen(paid);
    }
    function controls() {
      spin.disabled = busy || credit < price;
      spin.textContent = credit < price && !busy ? '残高不足' : checkpoint ? '継続' : '回す';
      auto.disabled = credit < price && !automatic;
      auto.textContent = automatic ? 'オート停止' : 'オート';
      auto.setAttribute('aria-pressed', String(automatic));
      exit.textContent = credit < price && !busy ? '終了して次へ' : '終了';
    }
    function show(reel, center, rolling = false) {
      reel.replaceChildren();
      // Five symbols plus a full window at either end for a seamless loop.
      const radius = rolling ? symbols.length + 1 : 1;
      for (let offset = -radius; offset <= radius; offset++) {
        const icon = document.createElement('i');
        icon.dataset.icon = (center + offset + 2 * symbols.length) % symbols.length;
        reel.append(icon);
      }
      reel.setAttribute('aria-label', rolling ? '回転中' : symbols[center]);
      reel.className = rolling ? 'rolling' : 'landed';
    }
    function finish() {
      busy = false;
      checkpoint = games % 10 === 0;
      if (checkpoint) {
        automatic = false;
        ticket.hidden = false;
        ticket.querySelector('strong').textContent = games === 10 ? 'おじさん「こんなもんか」' : 'コインサンドに1万円投入';
        tone(880, 0.4);
      }
      if (credit < price) status.textContent = '所持金がなくなった…';
      else if (checkpoint) status.textContent = '累計 ' + yen(games * price) + ' 使用　続ける？';
      else if (automatic) after(480, start);
      controls();
    }
    function payout(bonus, round = 1) {
      paid += bonus.pay;
      credit += bonus.pay;
      meters();
      tone([523,659,784,1047][(round - 1) % 4], 0.44);
      status.textContent = round + ' / ' + bonus.rounds + '　＋' + yen(bonus.pay);
      if (round < bonus.rounds) after(360, () => payout(bonus, round + 1));
      else {
        status.textContent = '合計 ＋' + yen(paid);
        after(1250, finish);
      }
    }
    function start() {
      if (busy || credit < price) return;
      busy = true;
      checkpoint = false;
      ticket.hidden = true;
      paid = 0;
      credit -= price;
      games++;
      meters();
      controls();
      const {bonus, reels} = draw();
      const reach = reels[0] === reels[1];
      root.dataset.phase = 'spin';
      banner.textContent = reach && Math.random() < 0.5 ? 'CHANCE!' : 'ROYAL SEVEN';
      status.textContent = '回転中';
      windows.forEach((reel, i) => show(reel, i, true));
      tone(125, 0.6, 'sawtooth');
      function stop(index) {
        show(windows[index], reels[index]);
        tone([330,440,660][index], 0.22);
        if (index === 1 && reach) {
          root.dataset.phase = 'reach';
          status.textContent = 'リーチ！';
          banner.textContent = 'LOCK ON';
          tone(988, 0.85);
        }
        if (index < 2) after(index === 1 && reach ? 1050 : 310, () => stop(index + 1));
        else if (bonus) {
          root.dataset.phase = 'bonus';
          banner.textContent = bonus.name + ' BONUS';
          status.textContent = bonus.rounds + ' 回連続払い出し！';
          tone(1318, 0.9);
          after(900, () => payout(bonus));
        } else {
          root.dataset.phase = 'idle';
          banner.textContent = 'ROYAL SEVEN';
          status.textContent = 'はずれ';
          after(games % 10 === 0 ? 650 : 120, finish);
        }
      }
      after(460, () => stop(0));
    }
    spin.onclick = start;
    auto.onclick = () => {
      automatic = !automatic;
      if (!busy) {
        pending = null;
        if (automatic) start();
      }
      controls();
    };
    exit.onclick = done;
    root.hidden = false;
    root.dataset.phase = 'idle';
    ticket.hidden = true;
    banner.textContent = 'ROYAL SEVEN';
    status.textContent = '中央に赤7か青7を揃えよう';
    windows.forEach((reel, i) => show(reel, [0, 2, 1][i]));
    meters();
    controls();
    frame = requestAnimationFrame(tick);
    return {pause, destroy() {
      cancelAnimationFrame(frame);
      pause();
      spin.onclick = auto.onclick = exit.onclick = null;
      root.hidden = true;
    }};
  }
  window.Slot289 = {mount, draw};
})();
