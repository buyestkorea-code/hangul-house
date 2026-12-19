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

  // 친구들: 직접 만든 캐릭터. 고른 친구가 방에서 함께 지낸다.
  const eyes = (x1, x2, y) => [x1, x2].map((x) => `<ellipse cx="${x}" cy="${y}" rx="4" ry="5" fill="${INK}" stroke="none"/><circle cx="${x + 1.5}" cy="${y - 2}" r="1.5" fill="#fff" stroke="none"/>`).join('');
  const blush = (x1, x2, y) => [x1, x2].map((x) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="3" fill="#ff8fb4" stroke="none"/>`).join('');
  const smile = (y) => p(`M45 ${y} Q50 ${y + 5} 55 ${y}`);
  const spark = (x, y, k, fill) => p(`M${x} ${y - k} Q${x} ${y} ${x + k} ${y} Q${x} ${y} ${x} ${y + k} Q${x} ${y} ${x - k} ${y} Q${x} ${y} ${x} ${y - k}Z`, fill || '#fff6a8');
  const FRIENDS = [
    { id: 'byeol', name: '별이', hello: ['안녕! 나는 별이야.', '반짝반짝, 오늘도 잘할 거야!', '내 요술봉 예쁘지?'],
      art: svg(p('M50 4 L63 33 L95 36 L71 58 L79 91 L50 74 L21 91 L29 58 L5 36 L37 33 Z', '#ffd94d') + eyes(40, 60, 49) + blush(31, 69, 59) + smile(58) +
        p('M78 70 L94 94') + spark(78, 68, 11, '#ff8fb4') + spark(14, 16, 8) + spark(87, 14, 6)) },
    { id: 'mongsil', name: '몽실', hello: ['안녕! 나는 몽실이야.', '구름처럼 폭신폭신!', '우리 같이 놀자!'],
      art: svg(p('M20 82 Q2 78 8 62 Q0 46 18 40 Q16 20 36 22 Q46 6 64 18 Q86 14 84 38 Q102 46 92 62 Q98 80 78 82 Q68 96 50 86 Q32 96 20 82Z', '#e6d9ff') +
        eyes(38, 62, 52) + blush(27, 73, 62) + smile(61) + p('M28 88 V94 M72 88 V94') +
        p('M50 30 L36 22 V38 Z M50 30 L64 22 V38 Z', '#6fd3c0') + c(50, 30, 5, '#6fd3c0')) },
    { id: 'kong', name: '콩콩', hello: ['삐약! 나는 콩콩이야.', '왕관 멋지지? 삐약!', '한 글자 더 해 볼까?'],
      art: svg(p('M38 92 L34 98 M38 92 L42 98 M62 92 L58 98 M62 92 L66 98') + e(50, 62, 34, 31, '#ffe066') +
        e(17, 64, 9, 15, '#ffcf33') + e(83, 64, 9, 15, '#ffcf33') +
        p('M32 34 L30 10 L41 22 L50 6 L59 22 L70 10 L68 34 Z', '#ff8fb4') + c(50, 27, 4, '#8fd6ff') +
        eyes(39, 61, 55) + blush(29, 71, 67) + p('M43 64 L50 60 L57 64 L50 72 Z', '#ff9f43')) },
    { id: 'duri', name: '두리', hello: ['안녕! 나는 두리야.', '같이 글자 놀이 하자!', '간지러워, 히히!'], art: mole },
  ];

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
    { id: 'canopy', name: '공주 침대', price: 60, w: 36, art: p('M8 40 Q50 -8 92 40', '#ffb3cd') + p('M8 40 Q18 56 10 70 M92 40 Q82 56 90 70') + r(10, 66, 80, 22, '#fff') + r(36, 62, 54, 24, '#c9a7ff', 9) + e(27, 66, 12, 8, '#ffb3cd') + p('M10 40 V96 M90 40 V96') + spark(50, 14, 9) },
    { id: 'vanity', name: '화장대', price: 45, w: 22, art: e(50, 30, 24, 28, '#ffb3cd') + e(50, 30, 17, 21, '#dff3ff') + p('M42 24 L52 14 M44 34 L60 18') + r(12, 58, 76, 18, '#c9a7ff') + p('M22 76 L18 96 M78 76 L82 96') + c(50, 67, 3, '#ffd94d') },
    { id: 'wand', name: '요술봉', price: 25, w: 12, art: p('M22 92 L58 46', 'none') + p('M62 6 L71 26 L93 29 L77 44 L81 66 L62 55 L43 66 L47 44 L31 29 L53 26 Z', '#ffd94d') + c(62, 39, 8, '#ff8fb4') + spark(20, 26, 9) + spark(90, 78, 7) },
    { id: 'tiara', name: '왕관', price: 30, w: 14, art: p('M10 74 L8 34 L30 52 L50 18 L70 52 L92 34 L90 74 Q50 88 10 74Z', '#ffd94d') + c(50, 62, 8, '#ff8fb4') + c(27, 66, 5, '#8fd6ff') + c(73, 66, 5, '#8fd6ff') + c(50, 16, 5, '#fff') },
    { id: 'ribbon', name: '큰 리본', price: 20, w: 14, art: p('M50 44 Q14 12 8 34 Q4 60 50 52 Q96 60 92 34 Q86 12 50 44Z', '#c9a7ff') + p('M46 54 L30 90 L44 82 L52 92 L54 54Z', '#c9a7ff') + c(50, 48, 11, '#ffd94d') },
    { id: 'cushion', name: '하트 방석', price: 20, w: 17, art: p('M50 88 C2 60 10 14 36 20 Q46 22 50 34 Q54 22 64 20 C90 14 98 60 50 88Z', '#ff8fb4') + p('M26 38 Q28 28 38 30') },
    { id: 'rainbow', name: '무지개', price: 50, w: 34, art: p('M6 78 Q50 -4 94 78 H80 Q50 24 20 78Z', '#ff8fb4') + p('M20 78 Q50 24 80 78 H68 Q50 46 32 78Z', '#ffd94d') + p('M32 78 Q50 46 68 78 H58 Q50 64 42 78Z', '#8fd6ff') + c(12, 80, 10, '#fff') + c(88, 80, 10, '#fff') },
  ].map((it) => ({ ...it, art: svg(it.art) }));

  const WALLS = [
    { id: 'wall-sky', name: '하늘 방', price: 0, css: '#bfe3f5' },
    { id: 'wall-mint', name: '풀잎 방', price: 25, css: 'repeating-linear-gradient(90deg,#cdeccd 0 28px,#bfe5c2 28px 56px)' },
    { id: 'wall-pink', name: '딸기 방', price: 25, css: 'radial-gradient(#fff 5px,transparent 6px) 0 0/46px 46px, #ffc9d3' },
    { id: 'wall-night', name: '별밤 방', price: 40, css: 'radial-gradient(#ffe58a 2px,transparent 3px) 0 0/53px 61px, radial-gradient(#fff 1px,transparent 2px) 20px 30px/37px 43px, #4a4580' },
  ];

  WALLS.push(
    { id: 'wall-ribbon', name: '리본 방', price: 35, css: 'radial-gradient(#ff8fb4 4px,transparent 5px) 0 0/30px 30px, repeating-linear-gradient(90deg,#ffe3ee 0 30px,#ffd1e2 30px 60px)' },
    { id: 'wall-magic', name: '마법 방', price: 45, css: 'radial-gradient(#fff 2px,transparent 3px) 0 0/41px 47px, linear-gradient(160deg,#c9a7ff,#ffb3cd 70%,#ffe3a8)' },
    { id: 'wall-cloud', name: '구름 방', price: 35, css: 'radial-gradient(ellipse 26px 15px,#fff 98%,transparent) 0 0/96px 62px, #cfeaff' },
  );

  const acorn = svg(e(50, 62, 30, 32, '#d8934a') + p('M50 94 V99') + p('M16 48 Q18 18 50 18 Q82 18 84 48 Z', '#8a5a2b') + p('M50 18 Q50 8 60 5') + e(38, 68, 5, 9, '#f2bd7a'));

  // 챕터를 끝내면 받는 트로피. 가게와 선물 상자에는 나오지 않는다.
  const TROPHY_COLORS = ['#ffc933', '#ff9f43', '#6fb7e8', '#57b46f', '#e8503a', '#ff8fa3', '#7fd0d0', '#b79be8', '#f2a900', '#8fd05a', '#6a8fe8', '#ff6fae'];
  const trophy = (i, letter) => ({
    id: `trophy-${i}`, name: `${letter} 트로피`, price: 0, w: 14,
    art: svg(r(30, 82, 40, 12, '#c98a4b') + r(44, 62, 12, 22, TROPHY_COLORS[i]) + p('M22 12 H78 V36 Q76 66 50 66 Q24 66 22 36 Z', TROPHY_COLORS[i]) +
      p('M22 20 Q4 20 8 34 Q12 46 28 44 M78 20 Q96 20 92 34 Q88 46 72 44') +
      `<text x="50" y="50" font-size="32" text-anchor="middle" stroke="none" fill="${INK}" font-family="Jua, sans-serif">${letter}</text>`),
  });

  // 반짝 마을의 장소 그림
  const PLACES = {
    course: svg(c(18, 70, 15, '#8fd05a') + c(38, 64, 17, '#a8e070') + c(60, 66, 17, '#8fd05a') + c(80, 50, 19, '#a8e070') +
      p('M72 34 Q66 14 58 14 M88 34 Q94 14 100 16') + c(58, 14, 4, '#ff8fb4') + c(96, 16, 4, '#ff8fb4') + eyes(74, 87, 47) + smile(57) +
      p('M10 88 V94 M24 88 V94 M38 84 V92 M58 85 V93'), '0 0 104 100'),
    free: svg(p('M30 58 Q34 80 50 90 M70 54 Q66 78 50 90 M50 64 V90') + e(28, 36, 18, 22, '#8fd6ff') + e(72, 32, 18, 22, '#ffd94d') +
      e(50, 42, 19, 24, '#ff8fb4') + e(43, 34, 4, 6, '#ffd0e0') + r(40, 88, 20, 10, '#c98a4b', 3)),
    dictate: svg(r(46, 60, 8, 36, '#c98a4b', 2) + p('M14 62 V36 Q14 16 36 16 H64 Q86 16 86 36 V62Z', '#ff8a7a') + r(26, 34, 32, 8, INK, 3) +
      p('M72 40 V14 H92 L86 21 L92 28 H72', '#ffd94d') + r(30, 46, 28, 20, '#fff', 3) + p('M30 48 L44 58 L58 48')),
    myname: svg(p('M50 6 L63 35 L95 38 L71 59 L78 92 L50 75 L22 92 L29 59 L5 38 L37 35 Z', '#c9a7ff') + r(27, 44, 46, 24, '#fff', 8) + p('M36 53 H64 M36 61 H54') + spark(86, 16, 9)),
    house: svg(p('M10 50 L50 14 L90 50Z', '#ff8fb4') + r(20, 48, 60, 46, '#fff1dc', 4) + p('M42 94 V70 Q50 60 58 70 V94Z', '#c98a4b') + r(27, 58, 11, 12, '#8fd6ff', 2) + r(63, 58, 11, 12, '#8fd6ff', 2) + p('M50 34 C40 26 44 20 50 26 C56 20 60 26 50 34Z', '#fff')),
  };

  root.Art = { PLACES, acorn, trophy, FRIENDS, ITEMS, WALLS };
})(this);
