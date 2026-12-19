(function () {
  'use strict';
  const C = window.Core;
  const { mole, acorn, trophy, ITEMS, WALLS } = window.Art;
  const TROPHIES = C.CHAPTERS.map((ch, i) => trophy(i, (ch.batchim || (i > 0 && ch.cons) || ch.vows)[0]));
  const THINGS = ITEMS.concat(TROPHIES);
  const HIGH = ['window', 'frame', 'clock', 'star', 'balloon'];
  const acornIcon = () => el('i', { class: 'acorn', html: acorn });
  const KEY = 'geuljajip-v1';
  const app = document.getElementById('app');

  // ---- 저장 ----
  let state = C.newState();
  try { Object.assign(state, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (_) { /* 저장 못 쓰면 이번만 */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (_) { /* 사생활 보호 모드 */ } };

  // ---- 소리 ----
  let voice = null;
  const synth = window.speechSynthesis;
  const pickVoice = () => { voice = synth.getVoices().find((v) => v.lang.replace('_', '-').startsWith('ko')) || null; };
  if (synth) { pickVoice(); synth.onvoiceschanged = pickVoice; }
  function say(text) {
    if (!synth) return;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ko-KR';
    u.rate = 0.8;
    u.pitch = 1.15;
    if (voice) u.voice = voice;
    synth.speak(u);
  }
  let audio = null;
  function chime(notes) {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      notes.forEach((f, i) => {
        const o = audio.createOscillator();
        const g = audio.createGain();
        const t = audio.currentTime + i * 0.11;
        o.type = 'triangle';
        o.frequency.value = f;
        g.gain.setValueAtTime(0.18, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
        o.connect(g).connect(audio.destination);
        o.start(t);
        o.stop(t + 0.26);
      });
    } catch (_) { /* 소리 없이 진행 */ }
  }
  const good = () => chime([523, 659, 784]);
  const soft = () => chime([294, 262]);

  // ---- 화면 도우미 ----
  function el(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else if (k === 'html') n.innerHTML = v;
      else n.setAttribute(k, v);
    }
    n.append(...kids.flat().filter((x) => x !== null && x !== undefined && x !== false));
    return n;
  }
  const button = (cls, label, onclick, kids) => el('button', { type: 'button', class: cls, 'aria-label': label, onclick }, kids === undefined ? label : kids);

  let screenId = 0; // 화면이 바뀐 뒤 남은 타이머가 끼어들지 않게
  const later = (fn, ms) => { const id = screenId; setTimeout(() => id === screenId && fn(), ms); };

  function wallet() {
    return el('div', { class: 'wallet' },
      el('span', { 'aria-label': `별 ${state.stars}개` }, `⭐ ${state.stars}`),
      el('span', { 'aria-label': `도토리 ${state.acorns}개` }, acornIcon(), ` ${state.acorns}`));
  }
  function screen(title, back, ...body) {
    screenId++;
    app.replaceChildren(
      el('header', { class: 'top' },
        back ? button('round', '뒤로', back, '◀') : el('span', { class: 'round ghost' }),
        el('h1', null, title),
        wallet()),
      el('main', null, ...body));
    window.scrollTo(0, 0);
  }
  const refreshWallet = () => app.querySelector('.wallet')?.replaceWith(wallet());

  // 잘했어요 → 별. 선물이 쌓이면 상자를 연다.
  function reward(stars, key, then) {
    C.addReward(state, stars, key);
    save();
    refreshWallet();
    good();
    const pop = el('div', { class: 'cheer', role: 'status' }, '⭐'.repeat(stars));
    app.append(pop);
    later(() => {
      pop.remove();
      if (C.giftsWaiting(state) > 0) gift(then); else then();
    }, 1100);
  }

  function modal(...kids) {
    const box = el('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true' }, el('div', { class: 'card' }, ...kids));
    app.append(box);
    box.querySelector('button')?.focus();
    return box;
  }

  function gift(then) {
    say('선물 상자가 왔어요! 눌러 보세요.');
    const box = modal(
      el('p', null, '선물이 왔어요'),
      button('gift', '선물 열기', () => {
        const got = C.openGift(state, ITEMS);
        save();
        refreshWallet();
        chime([523, 659, 784, 1047]);
        const name = got.item ? got.item.name : `도토리 ${got.acorns}개`;
        say(`${name}! 집에 놓아 보세요.`);
        box.firstChild.replaceChildren(
          el('div', { class: 'prize', html: got.item ? got.item.art : acorn }),
          el('p', null, name),
          button('big', '좋아요', () => { box.remove(); then(); }));
      }, '🎁'));
  }

  // ---- 집 ----
  function home() {
    const room = el('div', { class: 'room' });
    const wall = WALLS.find((w) => w.id === state.wall) || WALLS[0];
    const back = el('div', { class: 'wall' });
    back.style.background = wall.css;
    room.append(back, el('div', { class: 'floor' }));

    for (const spot of state.placed) {
      const item = THINGS.find((it) => it.id === spot.id);
      if (item) room.append(furniture(item, spot, room));
    }
    const duri = button('mole', '두리', () => {
      say(['안녕! 나는 두리야.', '같이 글자 놀이 하자!', '집이 점점 멋져지네!', '간지러워, 히히!'][Math.floor(Math.random() * 4)]);
      duri.classList.remove('hop');
      void duri.offsetWidth;
      duri.classList.add('hop');
    }, el('span', { html: mole }));
    room.append(duri);

    const menu = (cls, icon, label, go) => button(`menu ${cls}`, label, () => { say(label); go(); }, [el('b', null, icon), el('span', null, label)]);
    screen('두리네 글자집', null,
      room,
      button('adventure', '글자 여행 떠나기', () => { say('글자 여행을 떠나자!'); map(); },
        [el('b', null, '🗺️'), el('span', null, '글자 여행 떠나기'), el('small', null, `${currentChapter() + 1}. ${C.CHAPTERS[currentChapter()].name}`)]),
      el('nav', { class: 'menus' },
        menu('m1', '가', '소리 놀이', sounds),
        menu('m2', '✏️', '따라쓰기', traceList),
        menu('m3', '🖼️', '낱말 놀이', wordMenu),
        menu('m4', '🪑', '집 꾸미기', decorate)),
      button('tiny', '부모님 메뉴', parents));
  }

  // 물건: 끌어서 옮기기
  function furniture(item, spot, room) {
    const node = el('div', { class: 'thing', html: item.art, role: 'img', 'aria-label': item.name });
    node.style.cssText = `width:${item.w}%;left:${spot.x}%;top:${spot.y}%;z-index:${item.id === 'rug' ? 1 : Math.round(spot.y) + 10}`;
    node.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      node.setPointerCapture(ev.pointerId);
      node.classList.add('lifted');
      const move = (m) => {
        const b = room.getBoundingClientRect();
        spot.x = Math.min(94, Math.max(6, ((m.clientX - b.left) / b.width) * 100));
        spot.y = Math.min(90, Math.max(10, ((m.clientY - b.top) / b.height) * 100));
        node.style.left = `${spot.x}%`;
        node.style.top = `${spot.y}%`;
        if (item.id !== 'rug') node.style.zIndex = Math.round(spot.y) + 10;
      };
      const up = () => {
        node.classList.remove('lifted');
        node.removeEventListener('pointermove', move);
        node.removeEventListener('pointerup', up);
        node.removeEventListener('pointercancel', up);
        save();
      };
      node.addEventListener('pointermove', move);
      node.addEventListener('pointerup', up);
      node.addEventListener('pointercancel', up);
    });
    return node;
  }

  // ---- 꾸미기 / 가게 ----
  function decorate(tab) {
    tab = tab === 'walls' ? 'walls' : 'items';
    const list = tab === 'items' ? TROPHIES.filter((t) => state.owned.includes(t.id)).concat(ITEMS) : WALLS;
    const owned = (it) => state.owned.includes(it.id) || (tab === 'walls' && it.price === 0);
    const isOn = (it) => (tab === 'items' ? state.placed.some((p) => p.id === it.id) : state.wall === it.id);

    function tap(it) {
      if (!owned(it)) {
        if (!C.buy(state, it)) {
          soft();
          say(`도토리가 ${it.price - state.acorns}개 더 필요해. 글자 놀이를 하면 생겨!`);
          return;
        }
        good();
        say(`${it.name} 샀다!`);
      }
      if (tab === 'walls') state.wall = it.id;
      else if (isOn(it)) { state.placed = state.placed.filter((p) => p.id !== it.id); say(`${it.name} 치웠어.`); }
      else {
        const n = state.placed.length;
        state.placed.push({ id: it.id, x: 18 + ((n * 23) % 66), y: HIGH.includes(it.id) ? 26 : 70 + (n % 3) * 6 });
        say(`${it.name} 놓았어.`);
      }
      save();
      decorate(tab);
    }

    screen('집 꾸미기', home,
      el('div', { class: 'tabs' },
        button(tab === 'items' ? 'tab on' : 'tab', '물건', () => decorate('items')),
        button(tab === 'walls' ? 'tab on' : 'tab', '벽지', () => decorate('walls'))),
      el('div', { class: 'grid shop' }, list.map((it) => {
        const pic = el('div', { class: 'pic', html: it.art || '' });
        if (it.css) pic.style.background = it.css;
        return button(`cell${isOn(it) ? ' on' : ''}`, it.name, () => tap(it), [pic, el('span', null, it.name),
          el('small', null, isOn(it) ? '집에 있어요' : owned(it) ? '놓기' : [acornIcon(), ` ${it.price}`])]);
      })),
      button('big', '집으로 가기', home));
  }

  // ---- 소리 놀이: 자음 + 모음 = 글자 ----
  function sounds() {
    let cho = 'ㄱ';
    let jung = 'ㅏ';
    const big = button('syllable', '글자 소리 듣기', () => say(C.compose(cho, jung)), '');
    const parts = el('div', { class: 'parts' });
    const tiles = { cho: {}, jung: {} };
    const show = () => {
      big.textContent = C.compose(cho, jung);
      parts.textContent = `${cho} + ${jung}`;
      for (const [k, t] of Object.entries(tiles.cho)) t.setAttribute('aria-pressed', k === cho);
      for (const [k, t] of Object.entries(tiles.jung)) t.setAttribute('aria-pressed', k === jung);
    };
    const row = (list, kind) => el('div', { class: `tiles ${kind}` }, list.map(([ch, name, sound]) => {
      tiles[kind][ch] = button('tile', name, () => {
        if (kind === 'cho') cho = ch; else jung = ch;
        show();
        say(sound);
        later(() => say(C.compose(cho, jung)), 1000);
      }, ch);
      return tiles[kind][ch];
    }));
    screen('소리 놀이', home,
      el('div', { class: 'maker' }, parts, big),
      row(C.CONSONANTS, 'cho'),
      row(C.VOWELS, 'jung'),
      button('big', '글자 만들기 문제', () => quiz()));
    show();
    say('자음과 모음을 눌러서 글자를 만들어 봐.');
  }

  // 자유 놀이 만들기 문제
  function quiz() {
    const pool = C.CONSONANTS.flatMap(([c]) => C.VOWELS.map(([v]) => C.compose(c, v)));
    const goal = C.shuffle(pool)[0];
    buildGame({ goal, pool, title: '글자 만들기', back: sounds, done: () => reward(1, goal, quiz) });
  }

  function wiggle(node) {
    soft();
    node.classList.remove('wiggle');
    void node.offsetWidth;
    node.classList.add('wiggle');
  }

  // 놀이는 모두 { title, back, done } 을 받아 챕터와 자유 놀이가 같이 쓴다.
  // ---- 글자 만들기 ----
  function buildGame({ goal, pool, title, back, done }) {
    const want = C.decompose(goal);
    const kinds = want.jong ? ['cho', 'jung', 'jong'] : ['cho', 'jung'];
    const spare = { cho: [...'ㄱㄴㄷㅁㅅㅇ'], jung: [...'ㅏㅓㅗㅜㅣ'], jong: [...'ㄱㄴㅁㄹㅇ'] };
    const got = {};
    let solved = false;
    let missed = false;
    const out = el('div', { class: 'syllable' }, '?');
    const ask = () => say(`${goal}. ${goal}를 만들어 봐.`);
    const rows = kinds.map((kind) => {
      const others = C.shuffle([...new Set(pool.map((x) => C.decompose(x)[kind]).concat(spare[kind]))].filter((x) => x && x !== want[kind]));
      return el('div', { class: `tiles pick ${kind}` }, C.shuffle([want[kind], ...others.slice(0, 2)]).map((ch) => {
        const b = button('tile', `${C.letter(ch).name}${kind === 'jong' ? ' 받침' : ''}`, () => {
          if (solved) return;
          if (ch !== want[kind]) { missed = true; wiggle(b); return; }
          got[kind] = ch;
          b.setAttribute('aria-pressed', 'true');
          chime([659]);
          const full = kinds.every((k) => got[k]);
          out.textContent = full ? goal : got.cho && got.jung ? C.compose(got.cho, got.jung) : got.cho || got.jung || got.jong;
          if (!full) return;
          solved = true;
          say(goal);
          later(() => done(missed), 1100);
        }, ch);
        return b;
      }));
    });
    screen(title, back,
      el('div', { class: 'maker' }, button('ask', '문제 다시 듣기', ask, `🔊 ${goal}`), out),
      ...rows);
    ask();
  }

  // ---- 따라쓰기 ----
  const SYLLABLES = ['가', '나', '다', '라', '마', '바', '사', '아', '자', '차', '카', '타', '파', '하', '고', '노', '구', '두', '우', '이'];
  const TRACE_SETS = {
    '자음': C.CONSONANTS.map((c) => c[0]),
    '모음': C.VOWELS.map((v) => v[0]),
    '글자': SYLLABLES,
  };
  const spoken = (ch) => C.letter(ch).name;

  function traceList(set) {
    set = TRACE_SETS[set] ? set : '자음';
    const free = (i) => {
      const ch = TRACE_SETS[set][i % TRACE_SETS[set].length];
      traceGame({ ch, title: '따라쓰기', back: () => traceList(set), done: () => reward(1, `쓰기 ${ch}`, () => free(i + 1)) });
    };
    screen('따라쓰기', home,
      el('div', { class: 'tabs' }, Object.keys(TRACE_SETS).map((k) => button(k === set ? 'tab on' : 'tab', k, () => traceList(k)))),
      el('div', { class: 'grid letters' }, TRACE_SETS[set].map((ch, i) =>
        button(`tile${state.learned[`쓰기 ${ch}`] ? ' done' : ''}`, spoken(ch), () => free(i), ch))));
    say('어떤 글자를 써 볼까?');
  }

  function traceGame(opts) {
    const { ch, title, back, done } = opts;
    const strokes = C.strokesFor(ch).map((s) => C.resample(s, 4));
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '-10 -10 120 120');
    svg.setAttribute('class', 'board');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', `${spoken(ch)} 따라쓰기 칸`);
    const shape = (name, attrs) => {
      const n = document.createElementNS(NS, name);
      for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
      svg.append(n);
      return n;
    };
    const d = (pts) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join('');
    strokes.forEach((s) => shape('path', { d: d(s), class: 'guide' }));
    const inks = strokes.map(() => shape('path', { d: '', class: 'ink' }));
    const dots = shape('path', { d: '', class: 'dots' });
    const dot = shape('circle', { r: 6.5, class: 'start' });
    const num = shape('text', { class: 'num' });

    let si = 0;
    let next = 0;
    let last = null;
    let pen = null; // 처음 닿은 손가락만 따라간다
    const RADIUS = 12;
    const draw = () => {
      if (si >= strokes.length) { dots.setAttribute('d', ''); dot.remove(); num.remove(); return; }
      const s = strokes[si];
      inks[si].setAttribute('d', next > 1 ? d(s.slice(0, next)) : '');
      dots.setAttribute('d', d(s.slice(Math.max(0, next - 1))));
      const [x, y] = s[Math.max(0, next - 1)];
      dot.setAttribute('cx', x);
      dot.setAttribute('cy', y);
      num.setAttribute('x', x);
      num.setAttribute('y', y);
      num.textContent = si + 1;
    };
    const at = (ev) => {
      const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(svg.getScreenCTM().inverse());
      return [p.x, p.y];
    };
    const feed = (to) => {
      if (si >= strokes.length) return;
      const s = strokes[si];
      next = C.sweep(s, next, last, to, RADIUS);
      last = to;
      if (next >= s.length) {
        inks[si].setAttribute('d', d(s));
        si++;
        next = 0;
        last = null; // 다음 획은 손을 떼고 새로 시작
        pen = null;
        draw();
        if (si >= strokes.length) { say(spoken(ch)); later(done, 900); } else chime([659]);
        return;
      }
      draw();
    };
    svg.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      if (pen !== null) return;
      pen = ev.pointerId;
      svg.setPointerCapture(ev.pointerId);
      last = at(ev);
      feed(last);
    });
    svg.addEventListener('pointermove', (ev) => { if (ev.pointerId === pen && last) feed(at(ev)); });
    ['pointerup', 'pointercancel'].forEach((t) => svg.addEventListener(t, (ev) => {
      if (ev.pointerId === pen) { pen = null; last = null; }
    }));

    screen(title, back,
      el('div', { class: 'ask-row' },
        button('ask', '소리 듣기', () => say(spoken(ch)), `🔊 ${spoken(ch)}`),
        button('ask plain', '다시 쓰기', () => traceGame(opts), '다시 쓰기')),
      el('div', { class: 'paper' }, svg),
      el('p', { class: 'hint' }, '번호 동그라미에서 시작해 점선을 따라가요'));
    draw();
    say(spoken(ch));
  }

  // ---- 낱말 놀이 ----
  // 자유 놀이는 앞의 다섯 챕터와 열린 챕터의 낱말에서 낸다.
  const wordPool = () => C.CHAPTERS.filter((_, i) => i < 5 || C.chapterOpen(state, i)).flatMap((ch) => ch.words);
  const ROUNDS = 5;

  function wordMenu() {
    const card = (icon, label, go) => button('menu wide', label, go, [el('b', null, icon), el('span', null, label)]);
    const free = (game, name, round) => {
      if (round >= ROUNDS) { wordMenu(); return; }
      const pool = wordPool();
      const target = C.shuffle(pool)[0];
      game({
        target, pool, title: `${name} ${round + 1}/${ROUNDS}`, back: wordMenu,
        done: (missed) => reward(missed ? 1 : 2, target[0], () => free(game, name, round + 1)),
      });
    };
    const memory = () => memoryGame({ words: C.shuffle(wordPool()).slice(0, 4), title: '짝 맞추기', back: wordMenu, done: () => reward(3, null, wordMenu) });
    screen('낱말 놀이', home,
      el('div', { class: 'stack' },
        card('👂', '듣고 그림 찾기', () => free(listenGame, '듣고 그림 찾기', 0)),
        card('가', '첫 글자 찾기', () => free(firstGame, '첫 글자 찾기', 0)),
        card('🃏', '짝 맞추기', memory)));
    say('어떤 놀이를 할까?');
  }

  function listenGame({ target, pool, title, back, done }) {
    const [word] = target;
    const picks = C.shuffle([target, ...C.shuffle(pool.filter((w) => w[0] !== word)).slice(0, 2)]);
    let solved = false;
    let missed = false;
    const ask = () => say(`${word}. 어디 있을까?`);
    screen(title, back,
      button('ask', '다시 듣기', ask, `🔊 ${word}`),
      el('div', { class: 'choices' }, picks.map(([w, pic]) => {
        const b = button('choice', w, () => {
          if (solved) return;
          if (w !== word) { missed = true; wiggle(b); say(`이건 ${w}. ${C.josa(word, '은', '는')} 어디 있지?`); return; }
          solved = true;
          b.classList.add('right');
          say(word);
          later(() => done(missed), 900);
        }, pic);
        return b;
      })));
    ask();
  }

  function firstGame({ target, pool, title, back, done }) {
    const [word, pic] = target;
    const answer = word[0];
    const others = C.shuffle([...new Set(pool.map((w) => w[0][0]))].filter((x) => x !== answer)).slice(0, 2);
    let solved = false;
    let missed = false;
    const rest = el('span', null, `□${word.slice(1)}`);
    const ask = () => say(`${word}. 첫 글자는 뭘까?`);
    screen(title, back,
      button('picture', '낱말 듣기', ask, [el('b', null, pic), rest]),
      el('div', { class: 'choices' }, C.shuffle([answer, ...others]).map((x) => {
        const b = button('choice letter', x, () => {
          if (solved) return;
          if (x !== answer) { missed = true; wiggle(b); say(x); return; }
          solved = true;
          b.classList.add('right');
          rest.textContent = word;
          say(word);
          later(() => done(missed), 1100);
        }, x);
        return b;
      })));
    ask();
  }

  function memoryGame({ words, title, back, done }) {
    const cards = C.shuffle(words.flatMap(([w, pic]) => [{ w, face: pic }, { w, face: w }]));
    let open = [];
    let found = 0;
    screen(title, back,
      el('p', { class: 'hint' }, '그림과 낱말을 짝지어요'),
      el('div', { class: `grid memory${words.length === 3 ? ' three' : ''}` }, cards.map((card) => {
        const b = button(card.face === card.w ? 'flip' : 'flip face', '뒤집힌 카드', () => {
          if (open.length === 2 || b.classList.contains('open')) return;
          b.classList.add('open');
          b.textContent = card.face;
          b.setAttribute('aria-label', card.w);
          say(card.w);
          open.push({ b, card });
          if (open.length < 2) return;
          const [a, z] = open;
          if (a.card.w === z.card.w) {
            a.b.classList.add('right');
            z.b.classList.add('right');
            open = [];
            chime([659, 784]);
            if (++found === words.length) later(done, 900);
          } else {
            later(() => {
              for (const o of open) {
                o.b.classList.remove('open');
                o.b.innerHTML = acorn;
                o.b.setAttribute('aria-label', '뒤집힌 카드');
              }
              open = [];
            }, 1300);
          }
        }, []);
        b.innerHTML = acorn;
        return b;
      })));
    say('그림이랑 낱말 짝을 찾아 봐.');
  }

  // ---- 글자 여행: 지도 → 챕터 → 다섯 단계 ----
  function currentChapter() {
    const i = C.CHAPTERS.findIndex((_, c) => C.stagesDone(state, c) < C.STAGES.length);
    return i < 0 ? C.CHAPTERS.length - 1 : i;
  }
  const newLetters = (ch) => [...(ch.batchim || (ch.cons || '') + (ch.vows || ''))];

  function map() {
    const kids = [];
    C.CHAPTERS.forEach((ch, c) => {
      if (!c || C.CHAPTERS[c - 1].unit !== ch.unit) kids.push(el('h2', { class: 'unit' }, ch.unit));
      const open = C.chapterOpen(state, c);
      const count = C.stagesDone(state, c);
      const b = button(`stop${open ? '' : ' locked'}${count >= C.STAGES.length ? ' clear' : ''}${c === currentChapter() ? ' now' : ''}`,
        `${c + 1}. ${ch.name}${open ? '' : ' (잠김)'}`,
        () => { if (open) chapter(c); else { wiggle(b); say('앞의 여행을 먼저 끝내면 열려.'); } },
        [el('b', null, open ? String(c + 1) : '🔒'), el('span', null, ch.name), el('small', null, '●'.repeat(count) + '○'.repeat(C.STAGES.length - count))]);
      kids.push(b);
    });
    screen('글자 여행', home, el('div', { class: 'trail' }, kids));
    app.querySelector('.stop.now')?.scrollIntoView({ block: 'center' });
  }

  function chapter(c) {
    const ch = C.CHAPTERS[c];
    const icons = ['👋', '✏️', '🧩', '👂', '🏆'];
    screen(`${c + 1}. ${ch.name}`, map,
      el('div', { class: 'maker' },
        el('div', { class: 'trophy', html: TROPHIES[c].art }),
        el('p', { class: 'parts' }, `${ch.batchim ? '받침 ' : ''}${newLetters(ch).join(' ')}`)),
      el('div', { class: 'stack' }, C.STAGES.map((name, i) => {
        const open = C.stageOpen(state, c, i);
        const cleared = i < C.stagesDone(state, c);
        const b = button(`menu wide stage${open ? '' : ' locked'}${cleared ? ' clear' : ''}`, `${name}${open ? '' : ' (잠김)'}`,
          () => { if (open) play(c, i); else { wiggle(b); say('위에 있는 놀이를 먼저 해 봐.'); } },
          [el('b', null, open ? icons[i] : '🔒'), el('span', null, name), cleared ? el('em', null, '⭐') : null]);
        return b;
      })));
    say(ch.name);
  }

  // 배운 순서까지의 낱말에서 글자를 모은다
  const syllablesUpTo = (c) => C.CHAPTERS.slice(0, c + 1).flatMap((ch) => ch.words.flatMap(([w]) => [...w]));

  // 문제 여러 개를 차례로 낸다
  function series(list, show, end, i) {
    i = i || 0;
    if (i >= list.length) { end(); return; }
    show(list[i], `${i + 1}/${list.length}`, () => { good(); series(list, show, end, i + 1); });
  }

  function play(c, stage) {
    const ch = C.CHAPTERS[c];
    const title = (n) => `${C.STAGES[stage]}${n ? ` ${n}` : ''}`;
    const back = () => chapter(c);
    const end = () => {
      const first = C.completeStage(state, c, stage);
      if (first && !state.owned.includes(TROPHIES[c].id)) {
        state.owned.push(TROPHIES[c].id);
        state.placed.push({ id: TROPHIES[c].id, x: 8 + (c % 6) * 15, y: c < 6 ? 16 : 36 });
      }
      reward(first ? 5 : 2, null, () => (first ? cleared(c) : chapter(c)));
    };
    // 이번 챕터에서 새로 배운 글자가 들어간 글자를 문제로 낸다
    const fresh = (x) => {
      const d = C.decompose(x);
      return newLetters(ch).some((y) => (ch.batchim ? d.jong === y : d.cho === y || d.jung === y));
    };
    const targets = C.shuffle([...new Set(ch.words.flatMap(([w]) => [...w]).filter(fresh))]).slice(0, 4);

    if (stage === 0) meet(c, back, end);
    else if (stage === 1) {
      const list = ch.batchim ? targets.slice(0, 3) : newLetters(ch);
      series(list, (x, n, done) => traceGame({
        ch: x, title: title(n), back,
        done: () => { state.learned[`쓰기 ${x}`] = (state.learned[`쓰기 ${x}`] || 0) + 1; save(); done(); },
      }), end);
    } else if (stage === 2) {
      series(targets, (goal, n, done) => buildGame({ goal, pool: syllablesUpTo(c), title: title(n), back, done }), end);
    } else if (stage === 3) {
      series(C.shuffle(ch.words).slice(0, 4), (target, n, done) => listenGame({ target, pool: ch.words, title: title(n), back, done }), end);
    } else {
      memoryGame({ words: C.shuffle(ch.words).slice(0, 4), title: title(), back, done: end });
    }
  }

  // 만나기: 새 글자를 하나씩 눌러 소리를 모두 들으면 끝
  function meet(c, back, end) {
    const ch = C.CHAPTERS[c];
    const letters = newLetters(ch);
    const heard = new Set();
    let finished = false;
    const big = el('div', { class: 'syllable' }, '👆');
    const note = el('p', { class: 'parts' }, '글자를 눌러 봐');
    screen(C.STAGES[0], back,
      el('div', { class: 'maker' }, big, note),
      el('div', { class: 'tiles meet' }, letters.map((x) => {
        const b = button('tile', `${C.letter(x).name}${ch.batchim ? ' 받침' : ''}`, () => {
          const found = ch.words.find(([w]) => [...w].some((y) => {
            const d = C.decompose(y);
            return ch.batchim ? d.jong === x : d.cho === x || d.jung === x;
          }));
          big.textContent = found ? found[1] : x;
          note.textContent = found ? found[0] : C.letter(x).name;
          const sound = ch.batchim ? C.BATCHIM_SOUND[x] : C.letter(x).sound;
          say(`${C.letter(x).name}. ${sound}.${found ? ` ${found[0]}.` : ''}`);
          heard.add(x);
          b.classList.add('done');
          if (heard.size === letters.length && !finished) { finished = true; later(end, 2600); }
        }, x);
        return b;
      })));
    say('새 친구 글자야. 하나씩 눌러 봐.');
  }

  function cleared(c) {
    chapter(c);
    say(`우와! ${C.CHAPTERS[c].name} 여행을 끝냈어. 트로피를 집에 놓았어!`);
    const box = modal(
      el('div', { class: 'prize', html: TROPHIES[c].art }),
      el('p', null, `${C.CHAPTERS[c].name} 끝!`),
      button('big', c + 1 < C.CHAPTERS.length ? '다음 여행' : '지도 보기', () => { box.remove(); map(); }),
      button('tiny', '집에서 트로피 보기', () => { box.remove(); home(); }));
  }

  // ---- 부모님 메뉴 (간단한 덧셈으로 아이 접근을 막는다) ----
  function parents() {
    const a = 6 + Math.floor(Math.random() * 4);
    const b = 5 + Math.floor(Math.random() * 4);
    const input = el('input', { inputmode: 'numeric', 'aria-label': '답' });
    const box = modal(
      el('p', null, `부모님 확인: ${a} + ${b} = ?`),
      input,
      button('big', '확인', () => { if (Number(input.value) === a + b) report(); else box.remove(); }),
      button('tiny', '닫기', () => box.remove()));
    input.focus();
  }

  function report() {
    const keys = Object.keys(state.learned);
    const written = keys.filter((k) => k.startsWith('쓰기 ')).map((k) => k.slice(3));
    const words = keys.filter((k) => !k.startsWith('쓰기 '));
    screen('부모님 메뉴', home,
      el('div', { class: 'report' },
        el('h2', null, `써 본 글자 ${written.length}개`),
        el('p', null, written.join(' ') || '아직 없어요. 따라쓰기부터 해 보세요.'),
        el('h2', null, `맞힌 글자·낱말 ${words.length}개`),
        el('p', null, words.join(', ') || '아직 없어요.'),
        el('h2', null, '글자 여행'),
        el('p', null, `${C.CHAPTERS.filter((_, i) => C.stagesDone(state, i) >= C.STAGES.length).length} / ${C.CHAPTERS.length} 챕터를 끝냈어요.`),
        button('tiny', state.openAll ? '순서대로 열기로 바꾸기' : '모든 챕터 열기', () => { state.openAll = !state.openAll; save(); report(); }),
        el('h2', null, '소리'),
        el('p', null, !synth ? '이 브라우저는 말소리를 지원하지 않아요.' : voice ? `한국어 음성: ${voice.name}` : '한국어 음성을 찾지 못했어요. 기기 설정에서 한국어 음성을 설치해 주세요.'),
        button('tiny', '소리 시험', () => say('안녕! 소리가 잘 들리나요?')),
        el('p', { class: 'hint' }, '기록은 이 기기의 브라우저에만 저장돼요.'),
        button('big danger', '처음부터 다시 시작', () => {
          if (!window.confirm('별, 도토리, 집 꾸미기 기록을 모두 지울까요?')) return;
          state = C.newState();
          save();
          home();
        })));
  }

  // ---- 시작: 첫 터치가 있어야 소리가 난다 ----
  app.replaceChildren(el('div', { class: 'start-screen' },
    el('div', { class: 'hero', html: mole }),
    el('h1', null, '뚝딱 글자집'),
    el('p', null, '글자를 배우고 두리네 집을 꾸며요'),
    button('big', '시작하기', () => {
      const today = new Date().toDateString();
      const daily = state.lastVisit !== today;
      if (daily) { state.lastVisit = today; state.acorns += 10; save(); }
      good();
      home();
      say(daily ? '어서 와! 오늘의 도토리 열 개를 줄게.' : '어서 와!');
    })));

  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
})();
