// 직접 그린 SVG: 두더지 두리와 집 꾸미기 물건. 외곽선 색과 둥근 모서리로 한 세트처럼 보이게 한다.
(function (root) {
  'use strict';
  const INK = '#2d2440';
  const svg = (body, vb) =>
    `<svg viewBox="${vb || '0 0 100 100'}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
  const r = (x, y, w, h, fill, rx) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx === undefined ? 5 : rx}" fill="${fill}"/>`;
  const c = (x, y, rad, fill) => `<circle cx="${x}" cy="${y}" r="${rad}" fill="${fill}"/>`;
  const e = (x, y, rx, ry, fill) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
  const p = (d, fill) => `<path d="${d}" fill="${fill || 'none'}"/>`;

  const mole = svg(
    e(50, 62, 34, 32, '#8b6f8f') +
    e(50, 72, 20, 19, '#e9d7df') +
    p('M22 34 Q24 6 50 6 Q76 6 78 34 Z', '#ffc933') + r(16, 30, 68, 9, '#f2a900', 4) + c(50, 18, 7, '#fff7d6') +
    c(38, 49, 3.5, INK) + c(62, 49, 3.5, INK) +
    e(50, 59, 9, 7, '#ff8fa3') +
    p('M43 70 Q50 76 57 70') +
    e(18, 72, 9, 7, '#ff8fa3') + e(82, 72, 9, 7, '#ff8fa3') +
    e(36, 93, 11, 5, '#ff8fa3') + e(64, 93, 11, 5, '#ff8fa3')
  );

  // w = 방 너비에 대한 %, price = 도토리
  const ITEMS = [
    { id: 'bed', name: '침대', price: 30, w: 32, art: r(6, 30, 12, 62, '#c98a4b') + r(14, 56, 80, 24, '#fff') + r(36, 52, 58, 30, '#6fb7e8', 9) + e(29, 56, 13, 8, '#fff7d6') + r(84, 62, 10, 30, '#c98a4b') },
    { id: 'lamp', name: '전등', price: 20, w: 13, art: r(46, 34, 8, 54, '#8a8398') + p('M26 40 L36 8 H64 L74 40 Z', '#ffc933') + e(50, 90, 22, 7, '#8a8398') },
    { id: 'chair', name: '의자', price: 20, w: 16, art: r(24, 8, 12, 58, '#e8503a') + r(24, 56, 54, 13, '#e8503a') + r(27, 68, 8, 26, '#c98a4b', 3) + r(66, 68, 8, 26, '#c98a4b', 3) },
    { id: 'table', name: '책상', price: 25, w: 24, art: r(6, 40, 88, 13, '#e3a857') + r(14, 52, 9, 42, '#c98a4b', 3) + r(77, 52, 9, 42, '#c98a4b', 3) + c(62, 30, 10, '#e8503a') + p('M62 20 Q66 12 72 14') },
    { id: 'plant', name: '화분', price: 15, w: 14, art: p('M50 62 Q12 52 20 22 Q48 26 50 62Z', '#57b46f') + p('M50 62 Q88 50 80 18 Q52 24 50 62Z', '#3e8e5a') + p('M50 62 Q34 28 50 6 Q66 28 50 62Z', '#7fd08f') + p('M28 62 H72 L65 94 H35 Z', '#e07a4f') },
    { id: 'rug', name: '깔개', price: 20, w: 34, art: e(50, 72, 47, 20, '#ff8fa3') + e(50, 72, 31, 12, '#fff7d6') + e(50, 72, 14, 5, '#6fb7e8') },
    { id: 'window', name: '창문', price: 35, w: 22, art: r(8, 8, 84, 84, '#fff', 8) + r(18, 18, 64, 64, '#bfe3f5', 3) + c(64, 36, 10, '#ffc933') + p('M18 82 Q40 50 62 82Z', '#57b46f') + p('M50 18 V82 M18 50 H82') },
    { id: 'frame', name: '그림', price: 15, w: 14, art: r(10, 16, 80, 68, '#c98a4b') + r(20, 26, 60, 48, '#fff', 2) + p('M50 66 C20 46 34 26 50 42 C66 26 80 46 50 66Z', '#e8503a') },
    { id: 'clock', name: '시계', price: 25, w: 13, art: c(50, 50, 40, '#e8503a') + c(50, 50, 31, '#fff') + p('M50 30 V50 L66 58') },
    { id: 'shelf', name: '책장', price: 40, w: 22, art: r(14, 6, 72, 88, '#c98a4b') + r(22, 14, 56, 32, '#7a4f2b', 2) + r(22, 54, 56, 32, '#7a4f2b', 2) + r(26, 18, 9, 28, '#e8503a', 2) + r(37, 22, 9, 24, '#ffc933', 2) + r(48, 17, 9, 29, '#6fb7e8', 2) + r(28, 60, 24, 8, '#57b46f', 2) + r(28, 70, 30, 8, '#ff8fa3', 2) },
    { id: 'ball', name: '공', price: 10, w: 10, art: c(50, 60, 34, '#fff') + p('M16 60 Q50 40 84 60') + p('M50 26 Q70 60 50 94') + c(50, 60, 9, '#e8503a') },
    { id: 'bear', name: '곰 인형', price: 30, w: 16, art: c(30, 22, 11, '#c98a4b') + c(70, 22, 11, '#c98a4b') + e(50, 72, 27, 23, '#c98a4b') + c(50, 37, 25, '#c98a4b') + e(50, 46, 12, 9, '#fff1dc') + c(41, 33, 3, INK) + c(59, 33, 3, INK) + c(50, 43, 3, INK) + e(27, 90, 12, 8, '#c98a4b') + e(73, 90, 12, 8, '#c98a4b') },
    { id: 'blocks', name: '쌓기 나무', price: 15, w: 15, art: r(10, 58, 36, 36, '#6fb7e8') + r(52, 58, 36, 36, '#ffc933') + r(31, 20, 36, 36, '#e8503a') + p('M41 28 H57 V48 M20 68 H36 V84 M62 68 V84 H78', 'none') },
    { id: 'train', name: '장난감 기차', price: 40, w: 24, art: r(8, 34, 34, 40, '#e8503a') + r(16, 42, 18, 14, '#bfe3f5', 2) + r(40, 48, 52, 26, '#3e8e5a') + r(70, 24, 12, 24, '#2d2440', 2) + c(24, 78, 12, '#ffc933') + c(58, 80, 10, '#ffc933') + c(82, 80, 10, '#ffc933') },
    { id: 'piano', name: '피아노', price: 60, w: 26, art: r(8, 22, 84, 68, '#6a4c93') + r(14, 54, 72, 18, '#fff', 2) + p('M26 54 V72 M38 54 V72 M50 54 V72 M62 54 V72 M74 54 V72') + r(23, 54, 6, 10, INK, 1) + r(35, 54, 6, 10, INK, 1) + r(59, 54, 6, 10, INK, 1) + r(71, 54, 6, 10, INK, 1) },
    { id: 'fishbowl', name: '어항', price: 45, w: 17, art: p('M28 16 H72 Q96 44 84 74 Q74 92 50 92 Q26 92 16 74 Q4 44 28 16Z', '#bfe3f5') + e(46, 58, 15, 10, '#ff9f43') + p('M60 58 L74 48 V68Z', '#ff9f43') + c(40, 55, 2, INK) + c(66, 34, 4, '#fff') },
    { id: 'cat', name: '고양이 친구', price: 70, w: 16, art: p('M74 82 Q96 76 88 52') + e(50, 74, 24, 20, '#ffc933') + p('M26 40 L28 10 L46 26Z M74 40 L72 10 L54 26Z', '#ffc933') + c(50, 40, 25, '#ffc933') + c(41, 38, 3, INK) + c(59, 38, 3, INK) + p('M45 50 Q50 54 55 50') + p('M22 44 L36 47 M78 44 L64 47') },
    { id: 'rabbit', name: '토끼 친구', price: 70, w: 15, art: e(38, 22, 9, 21, '#fff') + e(62, 22, 9, 21, '#fff') + e(38, 24, 4, 13, '#ff8fa3') + e(62, 24, 4, 13, '#ff8fa3') + e(50, 77, 23, 18, '#fff') + c(50, 52, 23, '#fff') + c(42, 50, 3, INK) + c(58, 50, 3, INK) + e(50, 59, 4, 3, '#ff8fa3') },
    { id: 'balloon', name: '풍선', price: 20, w: 12, art: p('M50 66 Q40 80 52 96') + e(50, 36, 27, 31, '#e8503a') + e(40, 26, 6, 9, '#ff9c8c') },
    { id: 'cake', name: '케이크', price: 35, w: 16, art: r(18, 52, 64, 38, '#ff8fa3') + p('M18 62 Q26 74 34 62 T50 62 T66 62 T82 62 V52 H18Z', '#fff') + r(46, 26, 8, 26, '#6fb7e8', 2) + p('M50 8 Q60 20 50 26 Q40 20 50 8Z', '#ffc933') },
    { id: 'tent', name: '놀이 텐트', price: 55, w: 27, art: p('M50 8 L94 92 H6 Z', '#6fb7e8') + p('M50 34 L70 92 H30 Z', '#2d2440') + p('M50 8 V0') + p('M50 2 L68 7 L50 13Z', '#e8503a') },
    { id: 'star', name: '별 장식', price: 15, w: 9, art: p('M50 8 L62 36 L92 39 L69 59 L76 90 L50 73 L24 90 L31 59 L8 39 L38 36Z', '#ffc933') },
  ].map((it) => ({ ...it, art: svg(it.art) }));

  const WALLS = [
    { id: 'wall-sky', name: '하늘 방', price: 0, css: '#bfe3f5' },
    { id: 'wall-mint', name: '풀잎 방', price: 25, css: 'repeating-linear-gradient(90deg,#cdeccd 0 28px,#bfe5c2 28px 56px)' },
    { id: 'wall-pink', name: '딸기 방', price: 25, css: 'radial-gradient(#fff 5px,transparent 6px) 0 0/46px 46px, #ffc9d3' },
    { id: 'wall-night', name: '별밤 방', price: 40, css: 'radial-gradient(#ffe58a 2px,transparent 3px) 0 0/53px 61px, radial-gradient(#fff 1px,transparent 2px) 20px 30px/37px 43px, #4a4580' },
  ];

  const acorn = svg(e(50, 62, 30, 32, '#d8934a') + p('M50 94 V99') + p('M16 48 Q18 18 50 18 Q82 18 84 48 Z', '#8a5a2b') + p('M50 18 Q50 8 60 5') + e(38, 68, 5, 9, '#f2bd7a'));

  // 챕터를 끝내면 받는 트로피. 가게와 선물 상자에는 나오지 않는다.
  const TROPHY_COLORS = ['#ffc933', '#ff9f43', '#6fb7e8', '#57b46f', '#e8503a', '#ff8fa3', '#7fd0d0', '#b79be8', '#f2a900', '#8fd05a', '#6a8fe8', '#ff6fae'];
  const trophy = (i, letter) => ({
    id: `trophy-${i}`, name: `${letter} 트로피`, price: 0, w: 14,
    art: svg(r(30, 82, 40, 12, '#c98a4b') + r(44, 62, 12, 22, TROPHY_COLORS[i]) + p('M22 12 H78 V36 Q76 66 50 66 Q24 66 22 36 Z', TROPHY_COLORS[i]) +
      p('M22 20 Q4 20 8 34 Q12 46 28 44 M78 20 Q96 20 92 34 Q88 46 72 44') +
      `<text x="50" y="50" font-size="32" text-anchor="middle" stroke="none" fill="${INK}" font-family="Jua, sans-serif">${letter}</text>`),
  });

  root.Art = { mole, acorn, trophy, ITEMS, WALLS };
})(this);
