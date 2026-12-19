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

test('어떤 이름 글자도 따라 쓸 수 있다 (한글 음절 전부)', () => {
  for (let code = 0xac00; code <= 0xd7a3; code++) {
    const ch = String.fromCharCode(code);
    const s = C.strokesFor(ch);
    assert.ok(s && s.length, ch);
    for (const [x, y] of s.flat()) assert.ok(x >= -3 && x <= 103 && y >= -3 && y <= 103, `${ch} ${x},${y}`);
  }
});

test('이름은 한글 1~5글자', () => {
  assert.ok(C.validName('김하늘'));
  for (const bad of ['', 'kim', '김 하늘', 'ㄱㅎㄴ', '가나다라마바']) assert.ok(!C.validName(bad), bad);
});

test('도움 아이템은 있어야 쓰고 도토리가 있어야 산다', () => {
  const s = C.newState();
  assert.ok(C.useHelper(s, 'double') && !C.useHelper(s, 'double'));
  assert.ok(C.buyHelper(s, 'double'));
  assert.strictEqual(s.acorns, 0);
  assert.ok(!C.buyHelper(s, 'hint'));
});

test('별 두 배는 한 번만', () => {
  const s = C.newState();
  s.doubleNext = true;
  assert.strictEqual(C.addReward(s, 2), 4);
  assert.strictEqual(C.addReward(s, 2), 2);
});

test('오늘의 할 일은 하루에 한 번 선물', () => {
  const s = C.newState();
  for (const [kind, , n] of C.MISSION) for (let i = 0; i < n; i++) {
    assert.ok(!C.claimMission(s, 'd1'));
    C.tally(s, kind, 'd1');
  }
  assert.ok(C.claimMission(s, 'd1'));
  assert.ok(!C.claimMission(s, 'd1'));
  C.tally(s, 'word', 'd2');
  assert.strictEqual(s.daily.word, 1);
});

test('틀린 것은 복습에 모이고 맞히면 빠진다', () => {
  const s = C.newState();
  C.miss(s, '나비');
  C.miss(s, '곰');
  C.miss(s, '곰');
  assert.deepStrictEqual(C.reviewList(s), ['곰', '나비']);
  C.reviewed(s, '나비');
  assert.deepStrictEqual(C.reviewList(s), ['곰']);
});

test('챕터마다 새로 배우는 자음과 받침은 낱말에 한 번 이상 나온다', () => {
  for (const ch of C.CHAPTERS) {
    const parts = ch.words.flatMap(([w]) => [...w]).map((x) => C.decompose(x));
    for (const x of ch.cons || '') assert.ok(parts.some((d) => d.cho === x), `${ch.name} ${x}`);
    for (const x of ch.batchim || '') assert.ok(parts.some((d) => d.jong === x), `${ch.name} 받침 ${x}`);
  }
});

test('서버에서 받은 기록은 모양이 맞는 것만 받는다', () => {
  const clean = C.cleanState({ name: '<img>', acorns: 'x', stars: 7, placed: [{ id: 'bed', x: 1, y: 2 }, { id: 3 }, null], walls: { living: 'wall-sky' }, savedAt: 5, extra: 1 });
  assert.strictEqual(clean.name, '');
  assert.strictEqual(clean.acorns, 30);
  assert.strictEqual(clean.stars, 7);
  assert.strictEqual(clean.placed.length, 1);
  assert.strictEqual(clean.walls.living, 'wall-sky');
  assert.strictEqual(clean.savedAt, 5);
  assert.strictEqual(clean.extra, undefined);
});

test('저장 서버: 코드가 맞아야 읽고 쓰고, 옛 기록은 새 기록을 덮지 못한다', async () => {
  const worker = (await import('../worker/index.mjs')).default;
  const kv = new Map();
  const env = {
    FAMILY_HASH: require('node:crypto').createHash('sha256').update('abcd-efgh-jkmn').digest('hex'),
    SAVE: { get: async (k, type) => (kv.has(k) ? (type === 'json' ? JSON.parse(kv.get(k)) : kv.get(k)) : null), put: async (k, v) => { kv.set(k, v); } },
  };
  const call = async (method, code, body) => {
    const res = await worker.fetch(new Request('https://x.test/save', { method, body, headers: { 'x-family': code } }), env);
    return { status: res.status, data: await res.json() };
  };
  assert.strictEqual((await call('GET', 'wrong-code-0000')).status, 401);
  assert.strictEqual((await call('GET', 'abcd-efgh-jkmn')).data.state, null);
  assert.strictEqual((await call('PUT', 'abcd-efgh-jkmn', '{"savedAt":10,"stars":1}')).status, 200);
  assert.strictEqual((await call('PUT', 'abcd-efgh-jkmn', '{"savedAt":5,"stars":0}')).status, 409);
  assert.strictEqual((await call('GET', 'abcd-efgh-jkmn')).data.state.stars, 1);
  assert.strictEqual((await call('PUT', 'abcd-efgh-jkmn', '[1]')).status, 400);
  assert.strictEqual((await call('PUT', 'abcd-efgh-jkmn', `{"savedAt":11,"x":"${'a'.repeat(50000)}"}`)).status, 413);
  await call('PUT', 'abcd-efgh-jkmn', '{"savedAt":12,"stars":2}');
  assert.ok([...kv.keys()].some((k) => k.startsWith('backup:')));
});
