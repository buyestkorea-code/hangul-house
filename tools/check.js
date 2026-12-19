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
  const moleSvg = await icon.evaluate(() => window.Art.FRIENDS[0].art);
  fs.mkdirSync(path.join(root, 'icons'), { recursive: true });
  for (const size of [180, 192, 512]) {
    await icon.setViewportSize({ width: size, height: size });
    await icon.setContent(`<body style="margin:0;background:#ffb8d2;height:100vh;display:grid;place-items:center"><div style="width:80%;height:80%">${moleSvg.replace('<svg ', '<svg width="100%" height="100%" ')}</div></body>`);
    await icon.screenshot({ path: path.join(root, 'icons', `icon-${size}.png`) });
  }
  await icon.close();

  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 }, hasTouch: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  const shot = (n) => shots && page.screenshot({ path: path.join(shots, `${n}.png`) });
  const button = (name) => page.getByRole('button', { name, exact: true });
  const INSIDE = { '소리 놀이': '자유 놀이', '따라쓰기': '자유 놀이', '낱말 놀이': '자유 놀이', };
  const HUB = ['내 이름 쓰기', '글자 여행 떠나기', '글씨·이름 바꾸기', '복습하기', '자유 놀이', '우리 집'];
  const found = (name) => button(name).count();
  const back = async (until) => { while (!(await found(until)) && (await found('뒤로'))) await button('뒤로').click(); };
  const click = async (name) => {
    if (name === '뒤로' && !(await found(name))) return; // 이미 마을
    // 집 꾸미기는 이제 우리 집 화면 안에서 바로 한다
    if (name === '집 꾸미기' || (name === '집으로 가기' && !(await found(name)))) {
      if (!(await page.locator('.tray').count())) { await back('우리 집'); await button('우리 집').click(); }
      return;
    }
    if (name.startsWith('친구 ')) {
      if (!(await page.locator('.tray').count())) { await back('우리 집'); await button('우리 집').click(); }
      await button('친구 바꾸기').click();
    }
    const via = INSIDE[name];
    if (via && !(await found(name))) {
      await back(via);
      await button(via).click();
    } else if (HUB.includes(name)) await back(name);
    await button(name).click();
  };
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('geuljajip-v1')));
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  const result = {};
  const seen = new Set();
  const once = async (n) => { if (!seen.has(n)) { seen.add(n); await shot(n); } };

  // 오늘의 할 일 선물 창은 뜨면 바로 닫는다
  await page.addLocatorHandler(page.getByRole('button', { name: '받았어요' }), (b) => b.click());
  await page.goto(URL_);
  await shot('1-start');
  await page.getByRole('textbox', { name: '아이 이름' }).fill('kim');
  await click('시작하기');
  result.badNameRejected = (await page.getByRole('textbox', { name: '아이 이름' }).count()) === 1;
  await page.getByRole('textbox', { name: '아이 이름' }).fill('김하원');
  await click('시작하기');
  result.title = await page.title();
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

  // 글자 여행: 12챕터 × 5단계를 실제로 눌러 끝까지 간다 (시계를 빨리 돌린다)
  await page.clock.install();
  await page.reload();
  await click('시작하기');
  const tick = () => page.clock.runFor(6000);
  const press = (sel) => page.locator(sel).click({ force: true });
  const has = async (sel) => (await page.locator(sel).count()) > 0;
  const closeModals = async () => {
    await openGifts();
    for (const n of ['다음 여행', '지도 보기']) {
      if (await page.getByRole('button', { name: n }).count()) { await once('15b-chapter-clear'); await click(n); }
    }
  };
  const playStage = async (c, i) => {
    await press(`.stage >> nth=${i}`);
    if (i === 0) {
      for (const t of await page.locator('.meet button').all()) await t.click({ force: true });
      await once('12-meet');
    } else if (i < 4) {
      for (let guard = 0; guard < 20 && !(await has('.stage')) && !(await has('.modal')); guard++) {
        if (await has('.board')) {
          const label = await page.getByRole('button', { name: '소리 듣기' }).textContent();
          const ch = await page.evaluate(([text, n]) => {
            const C = window.Core;
            const x = C.CHAPTERS[n];
            const all = [...(x.cons || ''), ...(x.vows || ''), ...x.words.flatMap(([w]) => [...w])];
            return all.find((y) => `🔊 ${C.letter(y).name}` === text);
          }, [label, c]);
          await once(c >= 8 ? '13b-trace-batchim' : c >= 7 ? '13a-trace-double' : '13-trace');
          await traceChar(ch);
        } else if (await has('.tiles.pick')) {
          const goal = (await page.getByRole('button', { name: '문제 다시 듣기' }).textContent()).replace('🔊 ', '');
          const d = await page.evaluate((g) => window.Core.decompose(g), goal);
          if (c >= 8) await once('14b-build-batchim'); else await once('14-build');
          for (const k of ['cho', 'jung', 'jong']) if (d[k]) await page.locator(`.tiles.pick.${k} button`, { hasText: d[k] }).click();
        } else if (await has('.choices')) {
          await click((await page.locator('.ask').textContent()).replace('🔊 ', ''));
        } else break;
        await tick();
      }
    } else {
      const n = await page.locator('.flip').count();
      const labels = [];
      for (let k = 0; k + 1 < n; k += 2) {
        await press(`.flip >> nth=${k}`);
        await press(`.flip >> nth=${k + 1}`);
        labels[k] = await page.locator('.flip').nth(k).getAttribute('aria-label');
        labels[k + 1] = await page.locator('.flip').nth(k + 1).getAttribute('aria-label');
        await tick();
      }
      for (const w of new Set(labels)) {
        const pair = labels.map((x, k) => (x === w ? k : -1)).filter((k) => k >= 0);
        if (!(await has('.flip'))) break;
        if ((await page.locator('.flip').nth(pair[0]).getAttribute('class')).includes('right')) continue;
        await press(`.flip >> nth=${pair[0]}`);
        await press(`.flip >> nth=${pair[1]}`);
      }
    }
    await tick();
    await closeModals();
  };
  await page.getByRole('button', { name: '글자 여행 떠나기' }).click();
  await shot('11-map');
  result.lockedAtStart = await page.locator('.stop.locked').count();
  for (let c = 0; c < 12; c++) {
    await press(`.stop >> nth=${c}`);
    if (c === 0) await shot('15-chapter');
    for (let i = 0; i < 5; i++) {
      await playStage(c, i);
      const done = (await state()).progress[c];
      if (done !== i + 1) throw new Error(`챕터 ${c + 1} 단계 ${i + 1} 진행 안 됨 (${done})`);
    }
    if (!(await has('.stop'))) throw new Error(`챕터 ${c + 1} 끝난 뒤 지도가 안 나옴`);
  }
  result.chaptersCleared = Object.values((await state()).progress).filter((v) => v === 5).length;
  result.trophies = (await state()).owned.filter((x) => x.startsWith('trophy-')).length;
  await shot('16-map-clear');
  await click('뒤로');
  await shot('17-home-trophies');
  await page.clock.resume();

  // 이름 쓰기, 아이템, 글씨 모양, 복습
  const goHome = async () => {
    await page.reload();
    await click('시작하기');
  };
  const gifts = async () => {
    for (let i = 0; i < 10 && await page.getByRole('button', { name: '선물 열기' }).count(); i++) {
      await openGifts();
      await page.waitForTimeout(100);
    }
  };
  await goHome();
  await shot('20-home-name');
  await click('내 이름 쓰기');
  await shot('21-name-menu');
  await click('이름 따라쓰기');
  for (const [i, ch] of [...'김하원'].entries()) {
    await once('22-name-trace');
    if (i === 2) await shot('23-name-trace-won');
    await traceChar(ch);
    await page.waitForTimeout(1300);
  }
  await page.waitForTimeout(1500);
  await gifts();
  result.nameWritten = (await state()).learned['쓰기 김하원'] === 1;
  await shot('24-name-card');
  await click('좋아요');
  await click('이름 순서 맞추기');
  await shot('25-name-order');
  for (const ch of '김하원') await click(`${ch} 글자`);
  await page.waitForTimeout(2500);
  await gifts();
  await click('좋아요');

  await goHome();
  const bagCount = async (id) => (await state()).bag[id];
  await click('낱말 놀이');
  await click('듣고 그림 찾기');
  let before2 = await bagCount('hint');
  await click('힌트 전구');
  result.hintUsed = before2 - (await bagCount('hint')) === 1 && (await page.locator('.glow').count()) === 1;
  await shot('26-hint');
  const answerWord = (await page.locator('.ask').textContent()).replace('🔊 ', '');
  const wrongName = await page.locator('.choice').evaluateAll((list, a) => list.map((b) => b.getAttribute('aria-label')).find((n) => n !== a), answerWord);
  await click(wrongName);
  result.missRecorded = (await state()).missed[answerWord] === 1;
  await goHome();
  await shot('27-home-review');
  await click('복습하기');
  await click(answerWord);
  await page.waitForTimeout(2500);
  await gifts();
  result.reviewCleared = !(answerWord in (await state()).missed);

  await goHome();
  await click('따라쓰기');
  await click('미음');
  await click('시범 보기');
  await page.waitForTimeout(700);
  result.demoShown = (await page.locator('.demo').getAttribute('d')).length > 0;
  before2 = await bagCount('brush');
  await click('요술 붓');
  result.brushUsed = before2 - (await bagCount('brush')) === 1 && (await page.locator('.num').textContent()) === '2';

  await goHome();
  await click('낱말 놀이');
  await click('짝 맞추기');
  before2 = await bagCount('peek');
  if (before2 > 0) {
    await click('돋보기');
    result.peekOpened = await page.locator('.flip.open').count();
    await page.waitForTimeout(3000);
    result.peekClosed = await page.locator('.flip.open').count();
  }

  await goHome();
  await click('집 꾸미기');
  await click('아이템');
  before2 = await bagCount('hint');
  await click('힌트 전구 사기');
  result.helperBought = (await bagCount('hint')) - before2 === 1;
  await click('물약 마시기');
  result.doubleOn = (await state()).doubleNext;
  await shot('28-bag');
  await click('집으로 가기');

  await click('글씨·이름 바꾸기');
  await click('손글씨');
  result.font = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--display').split(',')[0]);
  await shot('29-fonts');
  await page.getByLabel('내 글꼴 파일').setInputFiles('C:/Windows/Fonts/malgun.ttf');
  await page.getByRole('button', { name: '내 글꼴', exact: true }).waitFor();
  await goHome();
  await click('글씨·이름 바꾸기');
  result.myFontKept = (await state()).font === 'MyFont' && (await page.getByRole('button', { name: '내 글꼴', exact: true }).count()) === 1;
  await click('동글 글씨');
  result.missionClaimed = (await state()).daily.claimed;
  await goHome();

  await page.reload();
  await click('시작하기');
  await click('친구 콩콩');
  result.buddy = (await state()).buddy;
  await click('집 꾸미기');
  await click('내 스티커');
  await page.getByLabel('스티커 그림 넣기').setInputFiles('icons/icon-512.png');
  await click('내 스티커 1');
  await page.reload();
  await click('시작하기');
  await click('우리 집');
  await page.locator('.thing img').waitFor();
  result.stickerKept = (await page.locator('.thing img').count()) === 1;
  await shot('30-home-sticker');
  await click('집 꾸미기');
  await click('내 스티커');
  await click('스티커 지우기');
  await click('내 스티커 1');
  result.stickerRemoved = (await state()).placed.every((p) => !p.id.startsWith('my-')) && (await page.locator('.cell').count()) === 0;
  await click('벽지');
  await shot('31-walls');
  await click('물건');
  await shot('32-items');
  await click('집으로 가기');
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
