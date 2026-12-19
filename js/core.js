// 화면과 무관한 규칙: 글자 데이터, 글자 조합, 따라쓰기 판정, 보상.
(function (root) {
  'use strict';

  const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  const JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';

  // [글자, 이름, 소리]
  const CONSONANTS = [
    ['ㄱ', '기역', '그'], ['ㄴ', '니은', '느'], ['ㄷ', '디귿', '드'], ['ㄹ', '리을', '르'],
    ['ㅁ', '미음', '므'], ['ㅂ', '비읍', '브'], ['ㅅ', '시옷', '스'], ['ㅇ', '이응', '첫소리에서는 소리가 없어'],
    ['ㅈ', '지읒', '즈'], ['ㅊ', '치읓', '츠'], ['ㅋ', '키읔', '크'], ['ㅌ', '티읕', '트'],
    ['ㅍ', '피읖', '프'], ['ㅎ', '히읗', '흐'],
  ];
  const VOWELS = [
    ['ㅏ', '아', '아'], ['ㅑ', '야', '야'], ['ㅓ', '어', '어'], ['ㅕ', '여', '여'], ['ㅗ', '오', '오'],
    ['ㅛ', '요', '요'], ['ㅜ', '우', '우'], ['ㅠ', '유', '유'], ['ㅡ', '으', '으'], ['ㅣ', '이', '이'],
  ];

  // ---- 챕터: 앞 챕터에서 배운 글자만으로 낱말을 만든다 (test 가 지킨다) ----
  // cons/vows/batchim = 이 챕터에서 새로 배우는 글자, words = [낱말, 그림]
  const CHAPTERS = [
    { unit: '기본 글자', name: '모음 씨앗', cons: 'ㅇ', vows: 'ㅏㅓㅗㅜㅡㅣ', words: [['아이', '🧒'], ['오이', '🥒'], ['이', '🦷']] },
    { unit: '기본 글자', name: 'ㄱㄴㄷ 언덕', cons: 'ㄱㄴㄷ', words: [['아기', '👶'], ['고기', '🍖'], ['구두', '👞'], ['기도', '🙏'], ['누나', '👧']] },
    { unit: '기본 글자', name: 'ㄹㅁㅂ 냇가', cons: 'ㄹㅁㅂ', words: [['나비', '🦋'], ['거미', '🕷️'], ['나무', '🌳'], ['오리', '🦆'], ['비누', '🧼'], ['다리', '🦵']] },
    { unit: '기본 글자', name: 'ㅅㅈ 숲길', cons: 'ㅅㅈ', words: [['사자', '🦁'], ['버스', '🚌'], ['주스', '🧃'], ['소라', '🐚'], ['바지', '👖'], ['모자', '🧢'], ['가지', '🍆'], ['지도', '🗺️']] },
    { unit: '기본 글자', name: '거센 바람 고개', cons: 'ㅊㅋㅌㅍㅎ', words: [['포도', '🍇'], ['기차', '🚂'], ['치즈', '🧀'], ['코', '👃'], ['토마토', '🍅'], ['하마', '🦛'], ['피아노', '🎹'], ['파도', '🌊']] },
    { unit: '쉬운 이중모음', name: '야여요유 꽃밭', vows: 'ㅑㅕㅛㅠ', words: [['우유', '🥛'], ['여우', '🦊'], ['야구', '⚾'], ['요리', '🍳'], ['휴지', '🧻']] },
    { unit: '쉬운 이중모음', name: 'ㅐㅔ 바닷가', vows: 'ㅐㅔ', words: [['개', '🐶'], ['새', '🐦'], ['배', '🍐'], ['게', '🦀'], ['해', '☀️'], ['개미', '🐜'], ['카메라', '📷']] },
    { unit: '쌍자음', name: '쌍둥이 동굴', cons: 'ㄲㄸㅃㅆㅉ', words: [['토끼', '🐰'], ['코끼리', '🐘'], ['아빠', '👨'], ['뼈', '🦴'], ['찌개', '🍲'], ['쓰레기', '🗑️'], ['머리띠', '🎀']] },
    { unit: '대표 받침', name: '콧소리 받침 마을', batchim: 'ㄴㅁㅇ', words: [['산', '⛰️'], ['눈', '👀'], ['손', '✋'], ['곰', '🐻'], ['밤', '🌰'], ['문', '🚪'], ['공', '⚽'], ['사탕', '🍬'], ['우산', '☂️'], ['인형', '🧸']] },
    { unit: '대표 받침', name: '꾹 닫는 받침 마을', batchim: 'ㄱㄷㄹㅂ', words: [['달', '🌙'], ['발', '🦶'], ['물', '💧'], ['별', '⭐'], ['밥', '🍚'], ['집', '🏠'], ['컵', '🥤'], ['약', '💊'], ['숟가락', '🥄']] },
    { unit: '같은 소리 받침', name: '숨은 소리 골짜기', batchim: 'ㅅㅈㅊㅌㅋㅍ', words: [['옷', '👕'], ['꽃', '🌸'], ['붓', '🖌️'], ['잎', '🍃'], ['숲', '🏞️'], ['낮', '🌞'], ['밭', '🌾'], ['부엌', '🍽️']] },
    { unit: '어려운 이중모음', name: '무지개 꼭대기', vows: 'ㅘㅚㅝㅟ', words: [['과자', '🍪'], ['사과', '🍎'], ['귀', '👂'], ['쥐', '🐭'], ['가위', '✂️'], ['열쇠', '🔑'], ['왕관', '👑'], ['원숭이', '🐒']] },
  ];
  const WORDS = CHAPTERS.flatMap((ch) => ch.words);
  const STAGES = ['만나기', '따라쓰기', '글자 만들기', '낱말 찾기', '도전'];

  const JONG = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];

  // 받침 소리를 들려줄 때 읽는 글자
  const BATCHIM_SOUND = { 'ㄱ': '윽', 'ㅋ': '윽', 'ㄴ': '은', 'ㄷ': '읃', 'ㅅ': '읃', 'ㅈ': '읃', 'ㅊ': '읃', 'ㅌ': '읃', 'ㄹ': '을', 'ㅁ': '음', 'ㅂ': '읍', 'ㅍ': '읍', 'ㅇ': '응' };
  const EXTRA_NAMES = { 'ㄲ': ['쌍기역', '끄'], 'ㄸ': ['쌍디귿', '뜨'], 'ㅃ': ['쌍비읍', '쁘'], 'ㅆ': ['쌍시옷', '쓰'], 'ㅉ': ['쌍지읒', '쯔'], 'ㅐ': ['애', '애'], 'ㅔ': ['에', '에'], 'ㅘ': ['와', '와'], 'ㅚ': ['외', '외'], 'ㅝ': ['워', '워'], 'ㅟ': ['위', '위'] };

  // { name, sound }
  function letter(ch) {
    const base = CONSONANTS.concat(VOWELS).find((x) => x[0] === ch);
    if (base) return { name: base[1], sound: base[2] };
    if (EXTRA_NAMES[ch]) return { name: EXTRA_NAMES[ch][0], sound: EXTRA_NAMES[ch][1] };
    return { name: ch, sound: ch };
  }

  // 조사: josa('곰', '은', '는') → '곰은'
  function josa(word, withFinal, without) {
    const d = decompose(word[word.length - 1]);
    return word + (d && d.jong ? withFinal : without);
  }

  function stagesDone(state, c) {
    return (state.progress && state.progress[c]) || 0;
  }
  function chapterOpen(state, c) {
    return Boolean(state.openAll) || c === 0 || stagesDone(state, c - 1) >= STAGES.length;
  }
  function stageOpen(state, c, s) {
    return chapterOpen(state, c) && (Boolean(state.openAll) || s <= stagesDone(state, c));
  }
  // 챕터를 방금 처음 끝냈으면 true
  function completeStage(state, c, s) {
    const before = stagesDone(state, c);
    state.progress = state.progress || {};
    state.progress[c] = Math.max(before, s + 1);
    return before < STAGES.length && state.progress[c] >= STAGES.length;
  }

  function compose(cho, jung, jong) {
    const c = CHO.indexOf(cho);
    const v = JUNG.indexOf(jung);
    const f = JONG.indexOf(jong || '');
    if (c < 0 || v < 0 || f < 0) return null;
    return String.fromCharCode(0xac00 + (c * 21 + v) * 28 + f);
  }

  function decompose(syllable) {
    const n = syllable.charCodeAt(0) - 0xac00;
    if (n < 0 || n > 11171) return null;
    return { cho: CHO[Math.floor(n / 588)], jung: JUNG[Math.floor(n / 28) % 21], jong: JONG[n % 28] };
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

  Object.assign(STROKES, {
    'ㅐ': [L(28, 10, 28, 90), L(28, 50, 62, 50), L(66, 10, 66, 90)],
    'ㅔ': [L(16, 50, 40, 50), L(40, 10, 40, 90), L(68, 10, 68, 90)],
    'ㅘ': [L(34, 42, 34, 70), L(6, 70, 62, 70), L(74, 10, 74, 90), L(74, 50, 94, 50)],
    'ㅚ': [L(36, 42, 36, 70), L(6, 70, 66, 70), L(80, 10, 80, 90)],
    'ㅝ': [L(6, 52, 58, 52), L(30, 52, 30, 86), L(52, 70, 76, 70), L(76, 10, 76, 90)],
    'ㅟ': [L(6, 54, 66, 54), L(36, 54, 36, 86), L(80, 10, 80, 90)],
    'ㅒ': [L(28, 10, 28, 90), L(28, 36, 62, 36), L(28, 64, 62, 64), L(66, 10, 66, 90)],
    'ㅖ': [L(16, 36, 40, 36), L(16, 64, 40, 64), L(40, 10, 40, 90), L(68, 10, 68, 90)],
    'ㅙ': [L(26, 42, 26, 70), L(4, 70, 48, 70), L(62, 10, 62, 90), L(62, 50, 78, 50), L(90, 10, 90, 90)],
    'ㅞ': [L(4, 52, 44, 52), L(24, 52, 24, 86), L(40, 70, 60, 70), L(60, 10, 60, 90), L(86, 10, 86, 90)],
    'ㅢ': [L(6, 66, 66, 66), L(80, 10, 80, 90)],
  });

  const fit = (strokes, x, y, w, h) =>
    strokes.map((s) => s.map(([px, py]) => [x + (px / 100) * w, y + (py / 100) * h]));
  for (const [double, single] of [['ㄲ', 'ㄱ'], ['ㄸ', 'ㄷ'], ['ㅃ', 'ㅂ'], ['ㅆ', 'ㅅ'], ['ㅉ', 'ㅈ']]) {
    STROKES[double] = fit(STROKES[single], -2, 0, 56, 100).concat(fit(STROKES[single], 46, 0, 56, 100));
  }
  // 겹받침은 두 자음을 나란히
  for (const pair of ['ㄳㄱㅅ', 'ㄵㄴㅈ', 'ㄶㄴㅎ', 'ㄺㄹㄱ', 'ㄻㄹㅁ', 'ㄼㄹㅂ', 'ㄽㄹㅅ', 'ㄾㄹㅌ', 'ㄿㄹㅍ', 'ㅀㄹㅎ', 'ㅄㅂㅅ']) {
    const [both, a, b] = pair;
    STROKES[both] = fit(STROKES[a], -2, 0, 56, 100).concat(fit(STROKES[b], 46, 0, 56, 100));
  }

  const SIDE_VOWELS = 'ㅏㅑㅓㅕㅣ';
  const WIDE_SIDE_VOWELS = 'ㅐㅔㅒㅖ';
  const MIXED_VOWELS = 'ㅘㅙㅚㅝㅞㅟㅢ';

  // 글자의 획: 세로 모음은 좌우, 가로 모음은 위아래, 받침이 있으면 전체를 위로 올리고 아래에 쓴다.
  function strokesFor(ch) {
    if (STROKES[ch]) return STROKES[ch];
    const d = decompose(ch);
    if (!d || !STROKES[d.cho] || !STROKES[d.jung]) return null;
    let cho;
    let jung;
    if (SIDE_VOWELS.includes(d.jung)) {
      cho = fit(STROKES[d.cho], -1, 10, 62, 80);
      jung = fit(STROKES[d.jung], 38, 0, 62, 100);
    } else if (WIDE_SIDE_VOWELS.includes(d.jung)) {
      cho = fit(STROKES[d.cho], -1, 12, 52, 76);
      jung = fit(STROKES[d.jung], 34, 0, 66, 100);
    } else if (MIXED_VOWELS.includes(d.jung)) {
      cho = fit(STROKES[d.cho], 4, -2, 58, 44);
      jung = STROKES[d.jung];
    } else {
      cho = fit(STROKES[d.cho], 18, 0, 64, 52);
      jung = fit(STROKES[d.jung], 0, 42, 100, 60);
    }
    const body = cho.concat(jung);
    if (!d.jong) return body;
    if (!STROKES[d.jong]) return null;
    return fit(body, 0, 0, 100, 58).concat(fit(STROKES[d.jong], 17, 58, 66, 42));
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
    return { acorns: 30, stars: 0, giftsOpened: 0, owned: ['bed'], placed: [{ id: 'bed', x: 25, y: 72 }], wall: 'wall-pink', learned: {}, lastVisit: '', progress: {}, openAll: false,
      name: '', font: 'Jua', buddy: 'byeol', greeted: false, wear: {}, bag: { hint: 3, peek: 1, brush: 2, double: 1 }, doubleNext: false, daily: null, missed: {} };
  }

  // 서버에서 받은 기록은 아는 항목만, 같은 모양일 때만 받는다.
  function cleanState(raw) {
    const out = newState();
    if (!raw || typeof raw !== 'object') return out;
    const kind = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v);
    for (const key of Object.keys(out).concat(['walls', 'floors', 'savedAt'])) {
      const v = raw[key];
      if (v === undefined) continue;
      const want = key === 'daily' ? 'object' : key === 'walls' || key === 'floors' ? 'object' : key === 'savedAt' ? 'number' : kind(out[key]);
      if (kind(v) === want) out[key] = v;
    }
    if (!validName(out.name)) out.name = '';
    out.owned = out.owned.filter((x) => typeof x === 'string');
    out.placed = out.placed.filter((p) => p && typeof p.id === 'string' && Number.isFinite(p.x) && Number.isFinite(p.y))
      .map((p) => ({ id: p.id, x: p.x, y: p.y, s: Number.isFinite(p.s) ? p.s : 1, flip: p.flip === true, room: typeof p.room === 'string' ? p.room : 'living' }));
    return out;
  }

  function addReward(state, stars, key) {
    if (state.doubleNext) {
      stars *= 2;
      state.doubleNext = false;
    }
    state.stars += stars;
    state.acorns += stars * 5;
    if (key) state.learned[key] = (state.learned[key] || 0) + 1;
    return stars;
  }

  // ---- 이름 ----
  const validName = (name) => /^[가-힣]{1,5}$/.test(name);

  // ---- 도움 아이템: 도토리로 사고 놀이 중에 쓴다 ----
  const HELPERS = [
    { id: 'hint', name: '힌트 전구', price: 10, icon: '💡', info: '정답이 반짝여요' },
    { id: 'brush', name: '요술 붓', price: 10, icon: '🖌️', info: '어려운 획 하나를 대신 써 줘요' },
    { id: 'peek', name: '돋보기', price: 15, icon: '🔍', info: '짝 맞추기 카드를 잠깐 보여 줘요' },
    { id: 'double', name: '별 두 배 물약', price: 30, icon: '🧪', info: '다음 별을 두 배로 받아요' },
  ];
  function useHelper(state, id) {
    if (!(state.bag[id] > 0)) return false;
    state.bag[id]--;
    return true;
  }
  function buyHelper(state, id) {
    const item = HELPERS.find((h) => h.id === id);
    if (!item || state.acorns < item.price) return false;
    state.acorns -= item.price;
    state.bag[id] = (state.bag[id] || 0) + 1;
    return true;
  }

  // ---- 오늘의 할 일 ----
  const MISSION = [['trace', '따라쓰기', 3], ['word', '낱말 놀이', 3], ['build', '글자 만들기', 2]];
  function today(state, date) {
    if (!state.daily || state.daily.date !== date) state.daily = { date, trace: 0, word: 0, build: 0, claimed: false };
    return state.daily;
  }
  function tally(state, kind, date) {
    today(state, date)[kind]++;
  }
  // 다 했고 아직 안 받았으면 선물을 주고 true
  function claimMission(state, date) {
    const d = today(state, date);
    if (d.claimed || MISSION.some(([k, , n]) => d[k] < n)) return false;
    d.claimed = true;
    state.acorns += 20;
    state.bag.hint = (state.bag.hint || 0) + 2;
    state.bag.brush = (state.bag.brush || 0) + 1;
    return true;
  }

  // ---- 복습: 틀렸던 것을 모았다가 한 번에 맞히면 지운다 ----
  function miss(state, key) {
    state.missed[key] = Math.min(3, (state.missed[key] || 0) + 1);
  }
  function reviewed(state, key) {
    if (!state.missed[key]) return;
    if (--state.missed[key] <= 0) delete state.missed[key];
  }
  const reviewList = (state) => Object.keys(state.missed).sort((a, b) => state.missed[b] - state.missed[a]).slice(0, 5);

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
    CONSONANTS, VOWELS, WORDS, CHAPTERS, STAGES, STROKES, STARS_PER_GIFT, BATCHIM_SOUND,
    letter, josa, validName, HELPERS, useHelper, buyHelper, MISSION, today, tally, claimMission, miss, reviewed, reviewList, stagesDone, chapterOpen, stageOpen, completeStage,
    compose, decompose, strokesFor, resample, advance, sweep,
    newState, cleanState, addReward, giftsWaiting, openGift, buy, shuffle,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Core = api;
})(this);
