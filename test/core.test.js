const test = require('node:test');
const assert = require('node:assert');
const C = require('../js/core.js');

test('자음+모음 조합과 분해', () => {
  assert.strictEqual(C.compose('ㄱ', 'ㅏ'), '가');
  assert.strictEqual(C.compose('ㅎ', 'ㅣ'), '히');
  assert.deepStrictEqual(C.decompose('노'), { cho: 'ㄴ', jung: 'ㅗ', jong: '' });
  for (const [c] of C.CONSONANTS) for (const [v] of C.VOWELS) assert.ok(C.compose(c, v));
});

test('모든 글자에 획이 있고 칸 안에 있다', () => {
  const all = C.CONSONANTS.concat(C.VOWELS).map((x) => x[0]).concat(['가', '고', '두', '이']);
  for (const ch of all) {
    const s = C.strokesFor(ch);
    assert.ok(s && s.length, ch);
    for (const [x, y] of s.flat()) assert.ok(x >= -2 && x <= 102 && y >= 0 && y <= 102, `${ch} ${x},${y}`);
  }
});

test('획을 순서대로 따라가면 끝까지 간다', () => {
  for (const ch of Object.keys(C.STROKES)) {
    for (const stroke of C.strokesFor(ch)) {
      const pts = C.resample(stroke, 4);
      let next = 0;
      let last = pts[0];
      for (const p of pts) { next = C.sweep(pts, next, last, p, 12); last = p; }
      assert.strictEqual(next, pts.length, ch);
    }
  }
});

test('거꾸로 긋거나 시작점만 눌러서는 끝나지 않는다', () => {
  for (const ch of ['ㅣ', 'ㅡ', 'ㄱ', 'ㅇ']) {
    const pts = C.resample(C.STROKES[ch][0], 4);
    assert.ok(C.advance(pts, 0, pts[0][0], pts[0][1], 12) < pts.length / 2, `${ch} 시작점`);
    if (ch === 'ㅇ') continue;
    const end = pts[pts.length - 1];
    assert.strictEqual(C.advance(pts, 0, end[0], end[1], 12), 0, `${ch} 끝점`);
  }
});

test('별 5개마다 선물, 없는 물건만 나온다', () => {
  const s = C.newState();
  C.addReward(s, 4, '가');
  assert.strictEqual(C.giftsWaiting(s), 0);
  assert.strictEqual(C.openGift(s, [{ id: 'bed' }]), null);
  C.addReward(s, 1);
  assert.strictEqual(C.openGift(s, [{ id: 'bed' }, { id: 'ball' }], () => 0).item.id, 'ball');
  C.addReward(s, 5);
  assert.deepStrictEqual(C.openGift(s, [{ id: 'bed' }]), { acorns: 20 });
});

test('도토리가 모자라거나 이미 있으면 살 수 없다', () => {
  const s = C.newState();
  assert.strictEqual(C.buy(s, { id: 'piano', price: 60 }), false);
  assert.strictEqual(C.buy(s, { id: 'bed', price: 1 }), false);
  assert.strictEqual(C.buy(s, { id: 'ball', price: 10 }), true);
  assert.strictEqual(s.acorns, 20);
});

test('낱말은 겹치지 않고 첫 글자 문제를 낼 수 있다', () => {
  assert.strictEqual(new Set(C.WORDS.map((w) => w[0])).size, C.WORDS.length);
  for (const [w] of C.WORDS) assert.ok(C.decompose(w[0]), w);
});

test('챕터 낱말은 그때까지 배운 글자만 쓴다', () => {
  const seen = { cho: new Set(), jung: new Set(), jong: new Set() };
  for (const [i, ch] of C.CHAPTERS.entries()) {
    for (const c of ch.cons || '') seen.cho.add(c);
    for (const v of ch.vows || '') seen.jung.add(v);
    for (const b of ch.batchim || '') seen.jong.add(b);
    assert.ok(ch.words.length >= 3, ch.name);
    for (const [w] of ch.words) {
      for (const syl of w) {
        const d = C.decompose(syl);
        assert.ok(seen.cho.has(d.cho) && seen.jung.has(d.jung) && (!d.jong || seen.jong.has(d.jong)), `${i + 1}챕터 ${w}: ${syl}`);
      }
    }
  }
});

test('모든 챕터의 글자와 낱말은 따라 쓸 수 있고 획이 칸 안에 있다', () => {
  const all = C.CHAPTERS.flatMap((ch) => [...(ch.cons || ''), ...(ch.vows || ''), ...(ch.batchim || ''), ...ch.words.flatMap(([w]) => [...w])]);
  for (const ch of new Set(all)) {
    const s = C.strokesFor(ch);
    assert.ok(s && s.length, ch);
    for (const [x, y] of s.flat()) assert.ok(x >= -3 && x <= 103 && y >= -3 && y <= 103, `${ch} ${x},${y}`);
    for (const stroke of s) {
      const pts = C.resample(stroke, 4);
      let next = 0;
      let last = pts[0];
      for (const p of pts) { next = C.sweep(pts, next, last, p, 12); last = p; }
      assert.strictEqual(next, pts.length, ch);
    }
  }
});

test('챕터와 단계는 순서대로 열린다', () => {
  const s = C.newState();
  assert.ok(C.stageOpen(s, 0, 0));
  assert.ok(!C.stageOpen(s, 0, 1));
  assert.ok(!C.chapterOpen(s, 1));
  for (let i = 0; i < C.STAGES.length - 1; i++) assert.strictEqual(C.completeStage(s, 0, i), false);
  assert.strictEqual(C.completeStage(s, 0, C.STAGES.length - 1), true);
  assert.strictEqual(C.completeStage(s, 0, 2), false);
  assert.ok(C.chapterOpen(s, 1) && !C.chapterOpen(s, 2));
  s.openAll = true;
  assert.ok(C.stageOpen(s, 11, 4));
});

test('받침 글자 조합, 조사, 글자 이름', () => {
  assert.strictEqual(C.compose('ㄱ', 'ㅗ', 'ㅁ'), '곰');
  assert.strictEqual(C.josa('곰', '은', '는'), '곰은');
  assert.strictEqual(C.josa('나비', '은', '는'), '나비는');
  assert.deepStrictEqual(C.letter('ㄲ'), { name: '쌍기역', sound: '끄' });
  for (const ch of C.CHAPTERS) for (const b of ch.batchim || '') assert.ok(C.BATCHIM_SOUND[b], b);
});
