// 화면과 무관한 규칙: 글자 데이터, 글자 조합, 따라쓰기 판정, 보상.
(function (root) {
  'use strict';

  const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  const JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';

  // [글자, 이름, 소리]
  const CONSONANTS = [
    ['ㄱ', '기역', '그'], ['ㄴ', '니은', '느'], ['ㄷ', '디귿', '드'], ['ㄹ', '리을', '르'],
    ['ㅁ', '미음', '므'], ['ㅂ', '비읍', '브'], ['ㅅ', '시옷', '스'], ['ㅇ', '이응', '응'],
    ['ㅈ', '지읒', '즈'], ['ㅊ', '치읓', '츠'], ['ㅋ', '키읔', '크'], ['ㅌ', '티읕', '트'],
    ['ㅍ', '피읖', '프'], ['ㅎ', '히읗', '흐'],
  ];
  const VOWELS = [
    ['ㅏ', '아', '아'], ['ㅑ', '야', '야'], ['ㅓ', '어', '어'], ['ㅕ', '여', '여'], ['ㅗ', '오', '오'],
    ['ㅛ', '요', '요'], ['ㅜ', '우', '우'], ['ㅠ', '유', '유'], ['ㅡ', '으', '으'], ['ㅣ', '이', '이'],
  ];

  // [낱말, 그림]
  const WORDS = [
    ['나비', '🦋'], ['오리', '🦆'], ['바나나', '🍌'], ['포도', '🍇'], ['기차', '🚂'], ['우유', '🥛'],
    ['모자', '🧢'], ['바지', '👖'], ['나무', '🌳'], ['거미', '🕷️'], ['사자', '🦁'], ['여우', '🦊'],
    ['하마', '🦛'], ['소라', '🐚'], ['두부', '🧈'], ['구두', '👞'], ['버스', '🚌'], ['도토리', '🌰'],
    ['고구마', '🍠'], ['피아노', '🎹'], ['아기', '👶'], ['오이', '🥒'], ['가지', '🍆'], ['파도', '🌊'],
    ['치즈', '🧀'], ['커피', '☕'], ['라디오', '📻'], ['너구리', '🦝'], ['주스', '🧃'], ['비누', '🧼'],
  ];

  function compose(cho, jung) {
    const c = CHO.indexOf(cho);
    const v = JUNG.indexOf(jung);
    if (c < 0 || v < 0) return null;
    return String.fromCharCode(0xac00 + (c * 21 + v) * 28);
  }

  function decompose(syllable) {
    const n = syllable.charCodeAt(0) - 0xac00;
    if (n < 0 || n > 11171) return null;
    return { cho: CHO[Math.floor(n / 588)], jung: JUNG[Math.floor(n / 28) % 21], jong: n % 28 };
  }

  // ---- 획순 (100×100 칸 안의 꺾은선, 쓰는 순서대로) ----
  function circle(cx, cy, r) {
    const pts = [];
    for (let i = 0; i <= 24; i++) {
      const a = -Math.PI / 2 - (i / 24) * Math.PI * 2; // 위에서 시작해 왼쪽으로
      pts.push([+(cx + r * Math.cos(a)).toFixed(1), +(cy + r * Math.sin(a)).toFixed(1)]);
    }
    return pts;
  }
  const L = (...n) => {
    const pts = [];
    for (let i = 0; i < n.length; i += 2) pts.push([n[i], n[i + 1]]);
    return pts;
  };

  const STROKES = {
    'ㄱ': [L(22, 25, 76, 25, 72, 80)],
    'ㄴ': [L(26, 20, 26, 76, 80, 76)],
    'ㄷ': [L(24, 24, 78, 24), L(24, 24, 24, 76, 78, 76)],
    'ㄹ': [L(22, 18, 76, 18, 76, 48), L(22, 48, 76, 48), L(22, 48, 22, 80, 78, 80)],
    'ㅁ': [L(24, 24, 24, 78), L(24, 24, 76, 24, 76, 78), L(24, 78, 76, 78)],
    'ㅂ': [L(26, 18, 26, 80), L(74, 18, 74, 80), L(26, 48, 74, 48), L(26, 80, 74, 80)],
    'ㅅ': [L(52, 18, 45, 48, 20, 80), L(47, 45, 80, 80)],
    'ㅇ': [circle(50, 50, 31)],
    'ㅈ': [L(22, 24, 76, 24, 58, 52, 20, 80), L(52, 56, 82, 80)],
    'ㅊ': [L(50, 6, 50, 18), L(22, 30, 76, 30, 58, 56, 20, 84), L(52, 60, 82, 84)],
    'ㅋ': [L(22, 22, 76, 22, 70, 82), L(24, 50, 72, 50)],
    'ㅌ': [L(24, 22, 78, 22), L(24, 49, 74, 49), L(24, 22, 24, 78, 80, 78)],
    'ㅍ': [L(20, 24, 80, 24), L(37, 24, 37, 76), L(63, 24, 63, 76), L(18, 76, 82, 76)],
    'ㅎ': [L(50, 6, 50, 19), L(22, 31, 78, 31), circle(50, 64, 20)],
    'ㅏ': [L(44, 10, 44, 90), L(44, 50, 74, 50)],
    'ㅑ': [L(44, 10, 44, 90), L(44, 36, 74, 36), L(44, 64, 74, 64)],
    'ㅓ': [L(26, 50, 56, 50), L(56, 10, 56, 90)],
    'ㅕ': [L(26, 36, 56, 36), L(26, 64, 56, 64), L(56, 10, 56, 90)],
    'ㅗ': [L(50, 24, 50, 62), L(14, 62, 86, 62)],
    'ㅛ': [L(36, 24, 36, 62), L(64, 24, 64, 62), L(14, 62, 86, 62)],
    'ㅜ': [L(14, 40, 86, 40), L(50, 40, 50, 78)],
    'ㅠ': [L(14, 40, 86, 40), L(36, 40, 36, 78), L(64, 40, 64, 78)],
    'ㅡ': [L(14, 50, 86, 50)],
    'ㅣ': [L(50, 10, 50, 90)],
  };

  const SIDE_VOWELS = 'ㅏㅑㅓㅕㅣ';

  // 받침 없는 글자의 획: 세로 모음은 좌우, 가로 모음은 위아래로 놓는다.
  function strokesFor(ch) {
    if (STROKES[ch]) return STROKES[ch];
    const d = decompose(ch);
    if (!d || d.jong || !STROKES[d.cho] || !STROKES[d.jung]) return null;
    const fit = (strokes, x, y, w, h) =>
      strokes.map((s) => s.map(([px, py]) => [x + (px / 100) * w, y + (py / 100) * h]));
    const side = SIDE_VOWELS.includes(d.jung);
    const cho = side ? fit(STROKES[d.cho], -1, 10, 62, 80) : fit(STROKES[d.cho], 18, 0, 64, 52);
    const jung = side ? fit(STROKES[d.jung], 38, 0, 62, 100) : fit(STROKES[d.jung], 0, 42, 100, 60);
    return cho.concat(jung);
  }

  // ---- 따라쓰기 판정 ----
  function resample(stroke, step) {
    const out = [stroke[0]];
    for (let i = 1; i < stroke.length; i++) {
      const [ax, ay] = stroke[i - 1];
      const [bx, by] = stroke[i];
      const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / step));
      for (let k = 1; k <= n; k++) out.push([ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n]);
    }
    return out;
  }

  // next = 아직 지나가지 않은 첫 점. 손가락이 그 점(또는 바로 앞 몇 점) 근처면 전진한다.
  // 건너뛰기를 3점으로 막아야 시작과 끝이 겹치는 ㅇ 도 순서대로만 써진다.
  function advance(points, next, x, y, radius) {
    let moved = true;
    while (moved && next < points.length) {
      moved = false;
      for (let j = Math.min(next + 2, points.length - 1); j >= next; j--) {
        if (Math.hypot(points[j][0] - x, points[j][1] - y) <= radius) {
          next = j + 1;
          moved = true;
          break;
        }
      }
    }
    return next;
  }

  // 빠르게 그으면 pointer 이벤트가 듬성듬성하므로 사이를 잘게 나눠 판정한다.
  function sweep(points, next, from, to, radius) {
    const n = Math.max(1, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / 2));
    for (let k = 1; k <= n; k++) {
      next = advance(points, next, from[0] + ((to[0] - from[0]) * k) / n, from[1] + ((to[1] - from[1]) * k) / n, radius);
    }
    return next;
  }

  // ---- 보상 ----
  const STARS_PER_GIFT = 5;

  function newState() {
    return { acorns: 30, stars: 0, giftsOpened: 0, owned: ['bed'], placed: [{ id: 'bed', x: 25, y: 72 }], wall: 'wall-sky', learned: {}, lastVisit: '' };
  }

  function addReward(state, stars, key) {
    state.stars += stars;
    state.acorns += stars * 5;
    if (key) state.learned[key] = (state.learned[key] || 0) + 1;
  }

  function giftsWaiting(state) {
    return Math.floor(state.stars / STARS_PER_GIFT) - state.giftsOpened;
  }

  // 아직 없는 물건 하나. 다 모았으면 도토리 20개.
  function openGift(state, items, rand) {
    if (giftsWaiting(state) <= 0) return null;
    state.giftsOpened++;
    const left = items.filter((it) => !state.owned.includes(it.id));
    if (!left.length) {
      state.acorns += 20;
      return { acorns: 20 };
    }
    const item = left[Math.floor((rand || Math.random)() * left.length)];
    state.owned.push(item.id);
    return { item };
  }

  function buy(state, item) {
    if (state.owned.includes(item.id) || state.acorns < item.price) return false;
    state.acorns -= item.price;
    state.owned.push(item.id);
    return true;
  }

  function shuffle(list, rand) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor((rand || Math.random)() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  const api = {
    CONSONANTS, VOWELS, WORDS, STROKES, STARS_PER_GIFT,
    compose, decompose, strokesFor, resample, advance, sweep,
    newState, addReward, giftsWaiting, openGift, buy, shuffle,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Core = api;
})(this);
