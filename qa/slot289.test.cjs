const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const source = fs.readFileSync(require.resolve('../web/slot289.js'), 'utf8');

function fixture(roll = 0.8) {
  const elements = new Map();
  function element() {
    return {
      dataset:{}, classList:{add(){}, remove(){}},
      querySelector: get, append(){}, replaceChildren(){}, setAttribute(){}
    };
  }
  function get(selector) {
    if (!elements.has(selector)) elements.set(selector, element());
    return elements.get(selector);
  }
  get('.slot289-reels').children = [element(), element(), element()];
  let frame, now = 0;
  const document = {createElement:element, querySelector:()=>null};
  const window = {};
  vm.runInNewContext(source, {
    window, document, Math:Object.assign(Object.create(Math), {random:()=>roll}),
    requestAnimationFrame(fn){ frame = fn; return 1; },
    cancelAnimationFrame(){ frame = null; }
  });
  const run = window.Slot289.mount(get('root'), {audio:()=>null, done:()=>run.destroy()});
  return {
    get, document, draw:window.Slot289.draw,
    advance(ms){ for (let i=0; i<ms && frame; i+=50) frame(now+=50); },
    click(name){ get('[data-' + name + ']').onclick(); }
  };
}

test('one exclusive draw, exact BIG and REG boundaries, misses cannot align', () => {
  const {draw} = fixture();
  const end = 1/2731 + 1/4398;
  for (const [roll, expected] of [[0,'BIG'],[1/2731,'REG'],[end-1e-12,'REG']]) {
    const {bonus, reels} = draw(()=>roll);
    assert.equal(bonus.name, expected);
    assert.ok(reels.every(n=>n === bonus.symbol));
  }
  for (const roll of [end, 0.01, 0.21, 0.55, 0.99]) {
    const {bonus, reels} = draw(()=>roll);
    assert.equal(bonus, null);
    assert.ok(new Set(reels).size > 1);
  }
});

test('auto pauses at each 10,000 spent, first line once, no overdraft', () => {
  const {get, click, advance} = fixture();
  assert.equal(get('[data-credit]').textContent, '100,000円');
  for (let i=1; i<=10; i++) {
    click('auto');
    assert.ok(get('.slot289-ticket').hidden);
    advance(30000);
    assert.equal(get('[data-count]').textContent, (i*10)+' 回転');
    assert.equal(get('.slot289-ticket').hidden, false);
    assert.equal(get('strong').textContent.includes('こんなもんか'), i===1);
    assert.equal(get('[data-spin]').disabled, i===10);
  }
  click('spin');
  assert.equal(get('[data-credit]').textContent, '0円');
  assert.ok(get('[data-auto]').disabled);
});

test('auto stop, foreground clock, double spin and exit during play', () => {
  const {get, click, document, advance} = fixture();
  click('auto');
  click('auto');
  click('spin');
  document.hidden = true;
  advance(5000);
  assert.equal(get('root').dataset.phase, 'spin');
  document.hidden = false;
  advance(5000);
  assert.equal(get('[data-credit]').textContent, '99,000円');
  click('auto');
  click('exit');
  advance(5000);
  assert.ok(get('root').hidden);
  assert.equal(get('[data-credit]').textContent, '98,000円');
});

test('bonus pays all rounds without extra charges and gross spend triggers cut-in', () => {
  for (const [roll, balance, pay] of [[0,'139,000円','40,000円'],[0.0004,'111,000円','12,000円']]) {
    const {get, click, advance} = fixture(roll);
    click('spin');
    advance(9000);
    assert.equal(get('[data-credit]').textContent, balance);
    assert.equal(get('[data-paid]').textContent, '払出　'+pay);
    click('auto');
    advance(90000);
    assert.equal(get('[data-count]').textContent, '10 回転');
    assert.equal(get('.slot289-ticket').hidden, false);
  }
});
