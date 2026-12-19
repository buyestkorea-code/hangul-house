// 직접 그린 SVG: 두더지 두리와 집 꾸미기 물건. 외곽선 색과 둥근 모서리로 한 세트처럼 보이게 한다.
(function (root) {
  'use strict';
  const INK = '#4a3358';
  const LINE = '#7d5a86';
  // 원색을 부드러운 색으로 바꾼다
  const SOFT = { '#e8503a': '#ff8593', '#ffc933': '#ffd76e', '#f2a900': '#ffc466', '#c98a4b': '#e3b48e', '#8a5a2b': '#bd8865', '#6fb7e8': '#9fd0fb', '#57b46f': '#8fd3a5',
    '#3e8e5a': '#72c093', '#7fd08f': '#b7e9be', '#e3a857': '#f2cc97', '#e07a4f': '#f5a98f', '#6a4c93': '#ab90d4', '#8a8398': '#bcb3ce', '#8b6f8f': '#c1a5c8', '#7a4f2b': '#bd9273', '#9aa': '#bbb' };
  // 색 하나를 흰색(+) 또는 어두운 보라(-) 쪽으로 섞는다
  const mix = (hex, k) => {
    const full = hex.length === 4 ? [...hex.slice(1)].map((ch) => ch + ch).join('') : hex.slice(1);
    const to = k > 0 ? [255, 255, 255] : [110, 60, 130];
    return `#${[0, 2, 4].map((i, n) => {
      const v = parseInt(full.slice(i, i + 2), 16);
      return Math.round(v + (to[n] - v) * Math.abs(k)).toString(16).padStart(2, '0');
    }).join('')}`;
  };
  // 납작한 색을 왼쪽 위에서 빛을 받는 둥근 면으로 바꾼다. 같은 색은 같은 이름을 써서 겹쳐도 모양이 같다.
  const shade = (body) => {
    const used = new Set();
    const out = body.replace(/fill="(#[0-9a-fA-F]{3}|#[0-9a-fA-F]{6})"/g, (all, raw) => {
      if (raw === INK) return all;
      const hex = SOFT[raw] || raw;
      used.add(hex);
      return `fill="url(#g${hex.slice(1)})"`;
    });
    const defs = [...used].map((hex) => `<radialGradient id="g${hex.slice(1)}" cx=".34" cy=".26" r=".92"><stop offset="0" stop-color="${mix(hex, 0.6)}"/><stop offset=".5" stop-color="${mix(hex, 0)}"/><stop offset="1" stop-color="${mix(hex, -0.16)}"/></radialGradient>`).join('');
    return (defs ? `<defs>${defs}</defs>` : '') + out;
  };
  const svg = (body, vb) =>
    `<svg viewBox="${vb || '0 0 100 100'}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" stroke="${LINE}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">${shade(body)}</svg>`;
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
    { id: 'sofa', name: '폭신 소파', price: 45, w: 34, art: r(14, 36, 72, 34, '#8fd6ff', 12) + r(4, 52, 18, 34, '#6fc3f0', 9) + r(78, 52, 18, 34, '#6fc3f0', 9) + r(20, 60, 60, 22, '#bfe8ff', 6) + p('M50 60 V82 M16 86 V94 M84 86 V94') },
    { id: 'wardrobe', name: '옷장', price: 40, w: 24, art: r(16, 8, 68, 82, '#ffb3cd', 8) + p('M50 8 V90') + c(43, 50, 3, '#ffd94d') + c(57, 50, 3, '#ffd94d') + p('M24 90 V96 M76 90 V96') },
    { id: 'slide', name: '미끄럼틀', price: 55, w: 32, art: p('M10 92 V26 M28 92 V26 M10 42 H28 M10 56 H28 M10 70 H28') + r(8, 18, 30, 12, '#ffd94d', 4) + p('M36 24 Q58 28 66 58 Q74 84 96 82 V94 Q64 98 54 66 Q48 40 36 38Z', '#ff8a7a') },
    { id: 'swing', name: '그네', price: 50, w: 28, art: p('M8 94 L24 10 H76 L92 94') + p('M38 12 V66 M62 12 V66') + r(32, 66, 36, 10, '#c9a7ff', 4) },
    { id: 'bath', name: '거품 욕조', price: 50, w: 30, art: c(30, 40, 9, '#fff') + c(46, 34, 12, '#fff') + c(64, 40, 10, '#fff') + p('M8 48 H92 Q90 84 66 86 H34 Q10 84 8 48Z', '#dff3ff') + p('M26 86 L22 96 M74 86 L78 96') },
    { id: 'kitchen', name: '소꿉 부엌', price: 55, w: 30, art: r(8, 46, 84, 46, '#a8e070', 6) + r(16, 56, 30, 28, '#fff', 4) + r(54, 56, 30, 28, '#fff', 4) + r(6, 38, 88, 12, '#fff1dc', 3) + r(24, 22, 22, 16, '#ff8fb4', 4) + c(68, 30, 8, '#ffd94d') },
    { id: 'garland', name: '깃발 장식', price: 20, w: 46, art: p('M2 30 Q50 56 98 30') + p('M10 34 L22 40 L13 56Z', '#ff8fb4') + p('M28 43 L40 45 L33 62Z', '#ffd94d') + p('M46 46 L58 46 L52 64Z', '#8fd6ff') + p('M64 44 L76 41 L71 59Z', '#a8e070') + p('M82 38 L92 33 L90 50Z', '#c9a7ff') },
    { id: 'moonlamp', name: '달 전등', price: 35, w: 16, art: p('M50 0 V18') + p('M62 18 A34 34 0 1 0 84 70 A28 28 0 0 1 62 18Z', '#fff6a8') + spark(78, 30, 9) + spark(18, 76, 6) },
  ].map((it) => ({ ...it, art: svg(it.art) }));

  const WALLS = [
    { id: 'wall-sky', name: '하늘 방', price: 0, css: 'linear-gradient(#cfe9ff, #eef8ff)' },
    { id: 'wall-mint', name: '풀잎 방', price: 25, css: 'repeating-linear-gradient(90deg,#cdeccd 0 28px,#bfe5c2 28px 56px)' },
    { id: 'wall-pink', name: '딸기 방', price: 0, css: 'radial-gradient(#fff 5px,transparent 6px) 0 0/46px 46px, #ffc9d3' },
    { id: 'wall-night', name: '별밤 방', price: 40, css: 'radial-gradient(#ffe58a 2px,transparent 3px) 0 0/53px 61px, radial-gradient(#fff 1px,transparent 2px) 20px 30px/37px 43px, #4a4580' },
  ];

  WALLS.push(
    { id: 'wall-ribbon', name: '리본 방', price: 35, css: 'radial-gradient(#ff8fb4 4px,transparent 5px) 0 0/30px 30px, repeating-linear-gradient(90deg,#ffe3ee 0 30px,#ffd1e2 30px 60px)' },
    { id: 'wall-magic', name: '마법 방', price: 45, css: 'radial-gradient(#fff 2px,transparent 3px) 0 0/41px 47px, linear-gradient(160deg,#c9a7ff,#ffb3cd 70%,#ffe3a8)' },
    { id: 'wall-cloud', name: '구름 방', price: 35, css: 'radial-gradient(ellipse 26px 15px,#fff 98%,transparent) 0 0/96px 62px, #cfeaff' },
  );

  const FLOORS = [
    { id: 'floor-wood', name: '나무 바닥', price: 0, css: 'linear-gradient(rgb(255 255 255 / .28), transparent 60%), repeating-linear-gradient(90deg, #f2d3ab 0 58px, #e2b98e 58px 61px)' },
    { id: 'floor-check', name: '체크 바닥', price: 20, css: 'repeating-conic-gradient(#ffd0e0 0 25%, #fff 0 50%) 0 0 / 52px 52px' },
    { id: 'floor-grass', name: '잔디 바닥', price: 25, css: 'radial-gradient(#fff 3px, #ffd94d 5px, transparent 6px) 0 0 / 66px 54px, #8fd05a' },
    { id: 'floor-star', name: '별빛 카펫', price: 35, css: 'radial-gradient(#fff6a8 3px, transparent 4px) 0 0 / 40px 36px, #8a6fd0' },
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

  // 친구 옷 입히기. 친구 그림(100×100) 위에 겹치고, 친구마다 머리·눈·목 높이를 맞춘다.
  const FIT = { byeol: { head: 6, eye: 49, neck: 68, gap: 10 }, mongsil: { head: 16, eye: 52, neck: 72, gap: 12 }, kong: { head: 10, eye: 55, neck: 78, gap: 11 }, duri: { head: 10, eye: 49, neck: 78, gap: 12 } };
  const heart = (x, y, k, fill) => p(`M${x} ${y + k} C${x - 2 * k} ${y - k * 0.2} ${x - k} ${y - k * 1.3} ${x} ${y - k * 0.4} C${x + k} ${y - k * 1.3} ${x + 2 * k} ${y - k * 0.2} ${x} ${y + k}Z`, fill);
  const WEAR = [
    { id: 'wear-ribbon', name: '분홍 리본', price: 0, slot: 'head', draw: (t) => p(`M70 ${t.head + 10} L54 ${t.head} V${t.head + 20}Z M70 ${t.head + 10} L86 ${t.head} V${t.head + 20}Z`, '#ff6fae') + c(70, t.head + 10, 5, '#ffd94d') },
    { id: 'wear-crown', name: '공주 왕관', price: 30, slot: 'head', draw: (t) => p(`M33 ${t.head + 14} L31 ${t.head - 6} L42 ${t.head + 4} L50 ${t.head - 9} L58 ${t.head + 4} L69 ${t.head - 6} L67 ${t.head + 14}Z`, '#ffd94d') + heart(50, t.head + 6, 4, '#ff6fae') },
    { id: 'wear-flower', name: '꽃핀', price: 15, slot: 'head', draw: (t) => [0, 72, 144, 216, 288].map((a) => c(30 + 7 * Math.sin(a * Math.PI / 180), t.head + 10 - 7 * Math.cos(a * Math.PI / 180), 6, '#fff')).join('') + c(30, t.head + 10, 5, '#ffd94d') },
    { id: 'wear-glasses', name: '하트 안경', price: 20, slot: 'face', draw: (t) => heart(50 - t.gap, t.eye, 8, 'rgba(255,111,174,.45)') + heart(50 + t.gap, t.eye, 8, 'rgba(255,111,174,.45)') + p(`M${50 - t.gap + 7} ${t.eye - 3} H${50 + t.gap - 7}`) },
    { id: 'wear-pearl', name: '구슬 목걸이', price: 20, slot: 'neck', draw: (t) => [-18, -9, 0, 9, 18].map((dx) => c(50 + dx, t.neck + 6 - (dx * dx) / 45, 4.5, dx ? '#fff' : '#8fd6ff')).join('') },
    { id: 'wear-skirt', name: '발레 치마', price: 35, slot: 'waist', draw: (t) => p(`M28 ${t.neck} H72 L90 ${t.neck + 18} Q80 ${t.neck + 26} 70 ${t.neck + 19} Q60 ${t.neck + 28} 50 ${t.neck + 20} Q40 ${t.neck + 28} 30 ${t.neck + 19} Q20 ${t.neck + 26} 10 ${t.neck + 18}Z`, '#ffb3d1') + heart(50, t.neck + 6, 4, '#fff') },
    { id: 'wear-wings', name: '요정 날개', price: 45, slot: 'back', draw: () => p('M36 52 Q2 14 3 44 Q4 64 30 62 Q8 70 14 84 Q24 92 40 68Z', '#d6f1ff') + p('M64 52 Q98 14 97 44 Q96 64 70 62 Q92 70 86 84 Q76 92 60 68Z', '#d6f1ff') },
  ];
  // wear = { head: id, face: id, ... }
  function dressed(friend, wear) {
    const on = WEAR.filter((w) => wear && wear[w.slot] === w.id);
    const layer = (list) => shade(list.map((w) => w.draw(FIT[friend.id])).join(''));
    return friend.art
      .replace(/(<svg[^>]*>)/, (open) => open + layer(on.filter((w) => w.slot === 'back')))
      .replace('</svg>', `${layer(on.filter((w) => w.slot !== 'back'))}</svg>`);
  }

  const heartAt = (x, y, k) => p(`M${x} ${y + k} C${x - 2 * k} ${y - k * 0.2} ${x - k} ${y - k * 1.3} ${x} ${y - k * 0.4} C${x + k} ${y - k * 1.3} ${x + 2 * k} ${y - k * 0.2} ${x} ${y + k}Z`, '#ff8fb4');
  const ICONS = {
    talk: svg(p('M10 22 Q10 10 24 10 H76 Q90 10 90 24 V56 Q90 68 76 68 H48 L28 90 L32 68 H24 Q10 68 10 54Z', '#c9a7ff') + c(32, 39, 6, '#fff') + c(50, 39, 6, '#fff') + c(68, 39, 6, '#fff')),
    pencil: svg(p('M62 10 L90 38 L38 90 L8 92 L10 62Z', '#ffd76e') + p('M62 10 L90 38 L80 48 L52 20Z', '#ff8fb4') + p('M10 62 L38 90 L8 92Z', '#f2d3ab') + p('M20 82 L11 91')),
    crayon: svg(p('M58 12 L88 42 L44 86 L14 56Z', '#ff8fb4') + p('M14 56 L44 86 L10 90Z', '#ffc2d6') + p('M32 38 L62 68 M46 24 L76 54')),
    puzzle: svg(p('M14 30 H38 Q30 8 50 8 Q70 8 62 30 H86 V54 Q64 46 66 64 Q68 80 86 72 V92 H14Z', '#8fd3a5')),
    book: svg(p('M50 24 Q28 8 8 18 V80 Q28 70 50 86 Q72 70 92 80 V18 Q72 8 50 24Z', '#9fd0fb') + p('M50 24 V86 M18 34 Q30 30 40 37 M18 50 Q30 46 40 53 M60 37 Q70 30 82 34') + heartAt(70, 54, 8)),
    cup: svg(r(30, 80, 40, 13, '#e3b48e') + r(43, 60, 14, 22, '#ffd76e') + p('M22 10 H78 V34 Q76 64 50 64 Q24 64 22 34Z', '#ffd76e') + p('M22 18 Q6 18 9 32 Q14 44 28 42 M78 18 Q94 18 91 32 Q86 44 72 42') + heartAt(50, 34, 10)),
    lock: svg(p('M32 46 V32 Q32 12 50 12 Q68 12 68 32 V46') + r(20, 44, 60, 46, '#d8d0e6', 14) + c(50, 64, 6, '#fff') + p('M50 68 V76')),
    picture: svg(r(8, 16, 84, 68, '#fff', 12) + r(18, 26, 64, 48, '#cfe9ff', 6) + c(64, 40, 8, '#ffd76e') + p('M18 74 L40 46 L56 64 L66 54 L82 74Z', '#8fd3a5')),
    cards: svg(p('M14 24 L50 14 L66 74 L30 84Z', '#c9a7ff') + r(40, 20, 46, 66, '#fff', 8) + heartAt(63, 52, 14)),
    again: svg(p('M80 40 A32 32 0 1 0 82 58', 'none') + p('M84 16 L82 44 L56 36Z', '#ff8fb4')),
  };

  root.Art = { ICONS, WEAR, dressed, FLOORS, PLACES, acorn, trophy, FRIENDS, ITEMS, WALLS };
})(this);
