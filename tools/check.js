// 브라우저에서 처음부터 끝까지 눌러 보는 점검 + 아이콘 만들기.
// 사용: node tools/serve.js 를 켠 뒤  node tools/check.js <playwright 경로> <스크린샷 폴더>
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require(process.argv[2] || 'playwright');
const shots = process.argv[3];
const URL_ = 'http://127.0.0.1:4173/';

(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const root = path.join(__dirname, '..');

  // 아이콘
  const icon = await browser.newPage();
  await icon.goto(URL_);
  const moleSvg = await icon.evaluate(() => window.Art.mole);
  fs.mkdirSync(path.join(root, 'icons'), { recursive: true });
  for (const size of [180, 192, 512]) {
    await icon.setViewportSize({ width: size, height: size });
    await icon.setContent(`<body style="margin:0;background:#bfe3f5;height:100vh;display:grid;place-items:center"><div style="width:80%;height:80%">${moleSvg.replace('<svg ', '<svg width="100%" height="100%" ')}</div></body>`);
    await icon.screenshot({ path: path.join(root, 'icons', `icon-${size}.png`) });
  }
  await icon.close();

  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  const shot = (n) => shots && page.screenshot({ path: path.join(shots, `${n}.png`) });
  const click = (name) => page.getByRole('button', { name, exact: true }).click();
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('geuljajip-v1')));
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  const result = {};

  await page.goto(URL_);
  await shot('1-start');
  await click('시작하기');
  await shot('2-home');
  result.overflowHome = await overflow();

  await click('소리 놀이');
  await click('니은');
  await click('오');
  result.composed = await page.locator('.syllable').textContent();
  await shot('3-sounds');
  await click('뒤로');

  // 따라쓰기: 실제 마우스로 ㄱ, ㅎ, 고 를 긋는다
  await click('따라쓰기');
  const traceChar = async (ch) => {
    const paths = await page.evaluate((c) => {
      const m = document.querySelector('.board').getScreenCTM();
      return window.Core.strokesFor(c).map((s) => window.Core.resample(s, 4).map(([x, y]) => {
        const p = new DOMPoint(x, y).matrixTransform(m);
        return [p.x, p.y];
      }));
    }, ch);
    for (const s of paths) {
      await page.mouse.move(...s[0]);
      await page.mouse.down();
      for (const p of s) await page.mouse.move(...p);
      await page.mouse.up();
    }
  };
  await click('기역');
  await shot('4-trace');
  await traceChar('ㄱ');
  await page.waitForTimeout(2200);
  result.tracedG = (await state()).learned['쓰기 ㄱ'];
  await click('뒤로');
  await click('모음');
  await click('뒤로');
  await click('따라쓰기');
  await click('히읗');
  await traceChar('ㅎ');
  await page.waitForTimeout(2200);
  result.tracedH = (await state()).learned['쓰기 ㅎ'];
  await click('뒤로');
  await click('글자');
  await page.locator('.letters button', { hasText: '고' }).click();
  await traceChar('고');
  await page.waitForTimeout(2200);
  result.tracedGo = (await state()).learned['쓰기 고'];
  await click('뒤로');
  await click('뒤로');

  // 낱말 놀이: 다섯 문제를 모두 맞히며 선물도 연다
  await click('낱말 놀이');
  await click('듣고 그림 찾기');
  const openGifts = async () => {
    if (await page.getByRole('button', { name: '선물 열기' }).count()) {
      await page.getByRole('button', { name: '선물 열기' }).click({ force: true });
      await shot('6-gift');
      await click('좋아요');
    }
  };
  for (let i = 0; i < 5; i++) {
    const word = (await page.locator('.ask').textContent()).replace('🔊 ', '');
    if (i === 0) await shot('5-listen');
    await click(word);
    await page.waitForTimeout(2200);
    await openGifts();
  }

  // 첫 글자 찾기 1문제
  await click('첫 글자 찾기');
  const answer = await page.evaluate(() => {
    const pic = document.querySelector('.picture b').textContent;
    return window.Core.WORDS.find((w) => w[1] === pic)[0][0];
  });
  await click(answer);
  await page.waitForTimeout(2400);
  await openGifts();
  await click('뒤로');

  // 짝 맞추기 끝까지
  await click('짝 맞추기');
  const faces = [];
  const cards = page.locator('.flip');
  const count = await cards.count();
  const words = await page.evaluate(() => window.Core.WORDS);
  for (let i = 0; i < count; i += 2) {
    await cards.nth(i).click();
    await cards.nth(i + 1).click();
    faces[i] = await cards.nth(i).getAttribute('aria-label');
    faces[i + 1] = await cards.nth(i + 1).getAttribute('aria-label');
    await page.waitForTimeout(1500);
  }
  for (const [w] of words) {
    const pair = faces.map((f, i) => (f === w ? i : -1)).filter((i) => i >= 0);
    if (pair.length === 2 && !(await cards.nth(pair[0]).getAttribute('class')).includes('right')) {
      await cards.nth(pair[0]).click();
      await cards.nth(pair[1]).click();
    }
  }
  result.memoryMatched = await page.locator('.flip.right').count();
  await shot('7-memory');
  await page.waitForTimeout(2400);
  await openGifts();
  await click('뒤로');

  // 만들기 문제
  await click('소리 놀이');
  await click('글자 만들기 문제');
  const goal = (await page.locator('.ask').textContent()).replace('🔊 ', '');
  const parts = await page.evaluate((g) => window.Core.decompose(g), goal);
  await page.locator('.tiles.cho button', { hasText: parts.cho }).click();
  await page.locator('.tiles.jung button', { hasText: parts.jung }).click();
  await page.waitForTimeout(2500);
  await openGifts();
  result.quizSolved = (await state()).learned[goal] >= 1;
  await click('뒤로');
  await click('뒤로');

  // 가게: 사고, 집에서 끌어 옮기고, 새로고침 뒤에도 남는지
  await click('집 꾸미기');
  const before = await state();
  const target = await page.evaluate((owned) => window.Art.ITEMS.find((i) => !owned.includes(i.id) && i.price <= 30), before.owned);
  await page.getByRole('button', { name: target.name, exact: true }).click();
  result.bought = (await state()).owned.includes(target.id);
  await shot('8-shop');
  await click('집으로 가기');
  const thing = page.getByRole('img', { name: target.name });
  const box = await thing.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(120, 250, { steps: 8 });
  await page.mouse.up();
  const moved = (await state()).placed.find((p) => p.id === target.id);
  await page.reload();
  await click('시작하기');
  const kept = (await state()).placed.find((p) => p.id === target.id);
  result.dragKept = kept.x === moved.x && kept.y === moved.y;
  await shot('9-home-decorated');

  result.stars = (await state()).stars;
  result.gifts = (await state()).giftsOpened;
  await page.setViewportSize({ width: 320, height: 640 });
  result.overflow320 = await overflow();
  await page.setViewportSize({ width: 1180, height: 820 });
  await shot('10-wide');
  result.errors = errors;
  console.log(JSON.stringify(result, null, 1));
  await browser.close();
})();
