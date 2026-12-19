(function () {
  'use strict';
  const C = window.Core;
  const { ICONS, WEAR, dressed, FLOORS, PLACES, acorn, trophy, FRIENDS, ITEMS, WALLS } = window.Art;
  const TROPHIES = C.CHAPTERS.map((ch, i) => trophy(i, (ch.batchim || (i > 0 && ch.cons) || ch.vows)[0]));
  const THINGS = ITEMS.concat(TROPHIES);
  let stickers = []; // 가족이 직접 넣은 그림. 이 기기의 IndexedDB 에만 있다.
  const stickerThing = (s, i) => ({ id: s.id, name: `내 스티커 ${i + 1}`, price: 0, w: 22, art: `<img src="${s.url}" alt="" draggable="false">` });
  const things = () => THINGS.concat(stickers.map(stickerThing));
  const HIGH = ['window', 'frame', 'clock', 'star', 'balloon', 'rainbow', 'ribbon', 'garland', 'moonlamp'];
  const acornIcon = () => el('i', { class: 'acorn', html: acorn });
  const KEY = 'geuljajip-v1';
  const app = document.getElementById('app');

  // ---- 저장 ----
  let state = C.newState();
  try { Object.assign(state, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (_) { /* 저장 못 쓰면 이번만 */ }
  const keepLocal = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); return true; } catch (_) { return false; /* 사생활 보호 모드 */ } };
  const save = () => { state.savedAt = Date.now(); keepLocal(); window.Sync.push(state); };

  // ---- 소리 ----
  let voice = null;
  const synth = window.speechSynthesis;
  // 읽어 주는 말에 아이 이름이 들어가므로, 기기 안에서 만드는 목소리를 먼저 고른다.
  const pickVoice = () => {
    const korean = synth.getVoices().filter((v) => v.lang.replace('_', '-').startsWith('ko'));
    voice = korean.find((v) => v.localService) || korean[0] || null;
  };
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
    document.body.classList.remove('in-house');
    app.replaceChildren(
      el('header', { class: 'top' },
        back ? button('round', '뒤로', back, '◀') : el('span', { class: 'round ghost' }),
        el('h1', null, title),
        wallet()),
      el('main', null, ...body));
    window.scrollTo(0, 0);
  }
  const refreshWallet = () => app.querySelector('.wallet')?.replaceWith(wallet());

  // ---- 축하 연출 ----
  const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rand = (a, b) => a + Math.random() * (b - a);
  const BITS = ['#ff6fae', '#ffd94d', '#8fd6ff', '#a8e070', '#c9a7ff', '#ff9f43'];

  // 가운데에서 색종이·별·하트가 터져 나와 떨어진다
  function confetti(count) {
    if (calm()) return;
    const layer = el('div', { class: 'confetti', 'aria-hidden': 'true' });
    document.body.append(layer);
    for (let i = 0; i < (count || 60); i++) {
      const shape = i % 5 === 0 ? '★' : i % 7 === 0 ? '♥' : '';
      const bit = el('i', { class: shape ? 'shape' : '' }, shape);
      bit.style[shape ? 'color' : 'background'] = BITS[i % BITS.length];
      layer.append(bit);
      const angle = rand(0, Math.PI * 2);
      const far = rand(90, 260);
      const x = Math.cos(angle) * far;
      const y = Math.sin(angle) * far - 80;
      bit.animate([
        { transform: 'translate(0, 0) scale(.2) rotate(0deg)', opacity: 1 },
        { transform: `translate(${x}px, ${y}px) scale(1.2) rotate(${rand(-300, 300)}deg)`, opacity: 1, offset: 0.45 },
        { transform: `translate(${x * 1.25}px, ${y + rand(220, 420)}px) scale(.9) rotate(${rand(-600, 600)}deg)`, opacity: 0 },
      ], { duration: rand(1400, 2200), easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' });
    }
    setTimeout(() => layer.remove(), 2400);
  }

  const PRAISE = ['참 잘했어!', '최고야!', '멋지다!', '반짝반짝!', '대단해!'];

  // 잘했어요 → 친구가 뛰고 별이 하나씩 나와 지갑으로 날아간다. 선물이 쌓이면 상자를 연다.
  function reward(stars, key, then) {
    stars = C.addReward(state, stars, key);
    save();
    good();
    const praise = PRAISE[Math.floor(Math.random() * PRAISE.length)];
    const row = el('div', { class: 'won' }, Array.from({ length: stars }, () => el('span', null, '⭐')));
    const pop = el('div', { class: 'party', role: 'status' },
      el('div', { class: 'rays', 'aria-hidden': 'true' }),
      el('div', { class: 'star-friend', html: dressed(buddy(), state.wear) }),
      row,
      el('strong', null, praise));
    app.append(pop);
    const finish = () => {
      pop.remove();
      refreshWallet();
      if (C.giftsWaiting(state) > 0) gift(then); else then();
    };
    if (calm()) { later(finish, 700); return; }
    say(praise);
    confetti(40 + stars * 8);
    const step = Math.min(220, 900 / stars);
    [...row.children].forEach((star, i) => {
      star.animate([
        { transform: 'scale(0) rotate(-180deg)' },
        { transform: 'scale(1.5) rotate(10deg)', offset: 0.7 },
        { transform: 'scale(1) rotate(0deg)' },
      ], { duration: 450, delay: 150 + i * step, fill: 'both', easing: 'ease-out' });
      later(() => chime([660 + i * 110]), 200 + i * step);
    });
    later(() => {
      const target = app.querySelector('.wallet');
      if (!target) return;
      const to = target.getBoundingClientRect();
      [...row.children].forEach((star, i) => {
        const from = star.getBoundingClientRect();
        star.animate([
          { transform: 'translate(0, 0) scale(1)' },
          { transform: `translate(${to.left + 16 - from.left}px, ${to.top - from.top}px) scale(.35)` },
        ], { duration: 450, delay: i * 60, fill: 'forwards', easing: 'cubic-bezier(.5,-0.2,.7,1)' });
      });
    }, 1350);
    later(() => {
      refreshWallet();
      app.querySelector('.wallet')?.classList.add('bump');
      chime([988, 1319]);
    }, 1900);
    later(finish, 2300);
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
        confetti(70);
        const name = got.item ? got.item.name : `도토리 ${got.acorns}개`;
        say(`${name}! 집에 놓아 보세요.`);
        box.firstChild.replaceChildren(
          el('div', { class: 'prize', html: got.item ? got.item.art : acorn }),
          el('p', null, name),
          button('big', '좋아요', () => { box.remove(); then(); }));
      }, '🎁'));
  }

  // ---- 반짝 마을: 처음 화면. 가고 싶은 곳을 고른다 ----
  function home() {
    const day = C.today(state, new Date().toDateString());
    const review = C.reviewList(state);
    const friend = buddy();
    const at = currentChapter();
    const place = (cls, label, sub, go) => button(`place ${cls}`, label, () => { say(label); go(); },
      [el('i', { html: PLACES[cls] }), el('span', null, label), sub ? el('small', null, sub) : null]);
    const lines = state.greeted
      ? [`${state.name}, 오늘은 어디 갈까?`, '애벌레 숲에서 새 글자를 만나 봐.', '받아쓰기도 해 볼래?']
      : [`반짝 마을에 온 걸 환영해, ${state.name}! 먼저 애벌레 숲에 가 보자.`];
    const line = lines[Math.floor(Math.random() * lines.length)];
    const talk = button('guide', `${friend.name}의 말`, () => say(line), [el('i', { html: friend.art }), el('span', null, line)]);
    screen(appTitle(), null,
      talk,
      preview(),
      el('nav', { class: 'village', 'aria-label': '반짝 마을' },
        place('course', '글자 여행 떠나기', `${at + 1}. ${C.CHAPTERS[at].name}`, map),
        place('free', '자유 놀이', '하고 싶은 것 고르기', freeMenu),
        place('dictate', '받아쓰기', '듣고 써 보기', () => dictation(0)),
        place('myname', '내 이름 쓰기', state.name, nameMenu),
        place('house', '우리 집', '친구와 꾸미기', house)),
      el('div', { class: 'mission' },
        el('strong', null, day.claimed ? '오늘의 할 일 끝!' : '오늘의 할 일'),
        C.MISSION.map(([k, label, n]) => el('span', { class: day[k] >= n ? 'ok' : '' }, `${label} ${Math.min(day[k], n)}/${n}`))),
      review.length ? button('adventure review', '복습하기', () => playReview(), [el('b', { html: ICONS.again }), el('span', null, '복습하기'), el('small', null, `다시 볼 것 ${review.length}개`)]) : null,
      el('div', { class: 'ask-row' }, button('tiny', '글씨·이름 바꾸기', () => settings()), button('tiny', '부모님 메뉴', parents)));
    if (!state.greeted) { state.greeted = true; save(); say(line); }
    if (C.claimMission(state, day.date)) {
      save();
      refreshWallet();
      app.querySelector('.mission strong').textContent = '오늘의 할 일 끝!';
      say(`${state.name}, 오늘 할 일을 다 했어! 선물이야.`);
      const box = modal(
        el('div', { class: 'prize' }, '🎒'),
        el('p', null, '힌트 전구 2개, 요술 붓 1개, 도토리 20개'),
        button('big', '받았어요', () => box.remove()));
    }
  }

  // 첫 화면에 보이는 우리 방
  function preview() {
    view.room = 'living';
    view.picked = null;
    const room = roomNode();
    room.setAttribute('inert', '');
    return el('div', { class: 'mini' }, room, button('enter', '방 꾸미러 가기', () => { say('우리 집이야. 예쁘게 꾸며 보자!'); house(); }, '방 꾸미러 가기'));
  }

  // ---- 우리 집: 큰 방을 보면서 바로 꾸민다 ----
  const ROOMS = [['living', '거실'], ['bedroom', '침실'], ['play', '놀이방']];
  const view = { room: 'living', tab: 'items', picked: null, removing: false, note: '', scroll: 0 };
  const roomOf = (spot) => spot.room || 'living';
  const buddy = () => FRIENDS.find((p) => p.id === state.buddy) || FRIENDS[0];
  const wallOf = () => WALLS.find((w) => w.id === ((state.walls && state.walls[view.room]) || state.wall)) || WALLS[0];
  const floorOf = () => FLOORS.find((x) => x.id === (state.floors && state.floors[view.room])) || FLOORS[0];

  function placeThing(it) {
    const n = state.placed.filter((p) => roomOf(p) === view.room).length;
    state.placed.push({ id: it.id, room: view.room, x: 18 + ((n * 23) % 66), y: HIGH.includes(it.id) ? 26 : 70 + (n % 3) * 7 });
  }

  function roomNode() {
    const room = el('div', { class: 'room' });
    const back = el('div', { class: 'wall' });
    back.style.background = wallOf().css;
    const floor = el('div', { class: 'floor' });
    floor.style.background = floorOf().css;
    room.append(back, floor);
    for (const spot of state.placed) {
      if (roomOf(spot) !== view.room) continue;
      const item = things().find((it) => it.id === spot.id);
      if (item) room.append(furniture(item, spot, room));
    }
    const friend = buddy();
    const pal = button('mole', friend.name, () => {
      say(friend.hello[Math.floor(Math.random() * friend.hello.length)]);
      pal.classList.remove('hop');
      void pal.offsetWidth;
      pal.classList.add('hop');
    }, el('span', { html: dressed(friend, state.wear) }));
    room.append(pal, el('div', { class: 'plate' }, `${state.name}의 ${ROOMS.find((r) => r[0] === view.room)[1]}`));
    return room;
  }

  // 물건: 끌어서 옮기고, 누르면 크기·방향을 바꾸는 손잡이가 나온다
  function furniture(item, spot, room) {
    const node = el('div', { class: `thing${view.picked === spot.id ? ' picked' : ''}`, html: item.art, role: 'img', 'aria-label': item.name });
    node.style.width = `calc(min(100cqw, 135cqh) * ${(item.w / 100) * (spot.s || 1)})`;
    node.style.left = `${spot.x}%`;
    node.style.top = `${spot.y}%`;
    node.style.zIndex = item.id === 'rug' ? 1 : Math.round(spot.y) + 10;
    if (spot.flip) node.style.transform = 'scaleX(-1)';
    node.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      node.setPointerCapture(ev.pointerId);
      node.classList.add('lifted');
      const start = [ev.clientX, ev.clientY];
      let moved = false;
      const move = (m) => {
        if (!moved && Math.hypot(m.clientX - start[0], m.clientY - start[1]) < 8) return;
        moved = true;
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
        if (!moved) pick(spot.id);
      };
      node.addEventListener('pointermove', move);
      node.addEventListener('pointerup', up);
      node.addEventListener('pointercancel', up);
    });
    return node;
  }

  function pick(id) {
    view.picked = view.picked === id ? null : id;
    if (app.querySelector('.stage-wrap.full')) fullRoom(); else house();
  }
  function handles(redraw) {
    const spot = state.placed.find((p) => p.id === view.picked && roomOf(p) === view.room);
    if (!spot) return null;
    const change = (fn) => () => { fn(); save(); chime([659]); redraw(); };
    const size = (d) => change(() => { spot.s = Math.min(2.2, Math.max(0.6, (spot.s || 1) + d)); });
    return el('div', { class: 'handles', role: 'group', 'aria-label': '물건 바꾸기' },
      button('', '크게', size(0.2), '크게'),
      button('', '작게', size(-0.2), '작게'),
      button('', '뒤집기', change(() => { spot.flip = !spot.flip; }), '뒤집기'),
      button('', '치우기', change(() => { state.placed = state.placed.filter((p) => p !== spot); view.picked = null; }), '치우기'));
  }

  // 아래쪽 보관함: 눌러서 사고, 놓고, 치운다
  function tray() {
    const list = view.tab === 'wear' ? WEAR.map((w) => ({ ...w, art: dressed(buddy(), { [w.slot]: w.id }) }))
      : view.tab === 'walls' ? WALLS
      : view.tab === 'floors' ? FLOORS
        : view.tab === 'mine' ? stickers.map(stickerThing)
          : TROPHIES.filter((t) => state.owned.includes(t.id)).concat(ITEMS);
    const surface = view.tab === 'walls' || view.tab === 'floors';
    const owned = (it) => view.tab === 'mine' || it.price === 0 || state.owned.includes(it.id);
    const spotOf = (it) => state.placed.find((p) => p.id === it.id);
    const isOn = (it) => (view.tab === 'wear' ? (state.wear || {})[it.slot] === it.id
      : view.tab === 'walls' ? wallOf().id === it.id
      : view.tab === 'floors' ? floorOf().id === it.id
        : Boolean(spotOf(it)) && roomOf(spotOf(it)) === view.room);

    function tap(it) {
      if (view.removing) {
        stickers = stickers.filter((x) => x.id !== it.id);
        state.placed = state.placed.filter((p) => p.id !== it.id);
        saveStickers().catch(() => {});
        save();
        house();
        return;
      }
      let bought = false;
      if (!owned(it)) {
        if (!C.buy(state, it)) {
          soft();
          say(`도토리가 ${it.price - state.acorns}개 더 필요해. 글자 놀이를 하면 생겨!`);
          return;
        }
        bought = true;
        good();
        say(`${it.name} 샀다!`);
      }
      if (view.tab === 'wear') {
        const on = isOn(it);
        state.wear = { ...state.wear, [it.slot]: on ? null : it.id };
        say(on ? `${it.name} 벗었어.` : `${it.name}, 예쁘다!`);
        if (!on) chime([784, 988, 1319]);
      } else if (view.tab === 'walls') state.walls = { ...state.walls, [view.room]: it.id };
      else if (view.tab === 'floors') state.floors = { ...state.floors, [view.room]: it.id };
      else if (isOn(it)) { state.placed = state.placed.filter((p) => p.id !== it.id); view.picked = null; say(`${it.name} 치웠어.`); }
      else {
        // 다른 방에 있던 물건은 이 방으로 옮겨 온다
        state.placed = state.placed.filter((p) => p.id !== it.id);
        placeThing(it);
        view.picked = it.id;
        if (!bought) { chime([659, 784]); say(`${it.name} 놓았어.`); }
      }
      save();
      house();
      if (bought || (view.tab === 'wear' && isOn(it))) confetti(36);
    }

    const file = el('input', { class: 'file', type: 'file', accept: 'image/*', multiple: '', 'aria-label': '스티커 그림 넣기' });
    file.addEventListener('change', async () => {
      const opened = screenId;
      let failed = 0;
      for (const [i, chosen] of [...file.files].entries()) {
        try { stickers.push({ id: `my-${Date.now()}-${i}`, url: await shrink(chosen) }); } catch (_) { failed++; }
      }
      try { await saveStickers(); } catch (_) { failed++; }
      if (opened !== screenId) return;
      view.note = failed ? '넣지 못한 그림이 있어요' : '';
      house();
    });

    const tabs = [['items', '물건'], ['walls', '벽지'], ['floors', '바닥'], ['wear', '옷 입히기'], ['mine', '내 스티커']];
    const cells = el('div', { class: 'shelf' },
      view.tab === 'mine' && !view.removing ? el('label', { class: 'cell add' }, el('b', null, '➕'), el('small', null, view.note || '그림 넣기'), file) : null,
      list.map((it) => {
        const pic = el('div', { class: 'pic', html: it.art || '' });
        if (it.css) pic.style.background = it.css;
        return button(`cell${isOn(it) && !view.removing ? ' on' : ''}`, it.name, () => tap(it), [pic,
          el('small', null, view.removing ? '지우기' : isOn(it) ? (surface ? '쓰는 중' : view.tab === 'wear' ? '입었어요' : '놓았어요') : owned(it) ? (spotOf(it) ? '가져오기' : it.name) : [acornIcon(), ` ${it.price}`])]);
      }),
      view.tab === 'mine' && stickers.length
        ? button('cell add', view.removing ? '그만 지우기' : '스티커 지우기', () => { view.removing = !view.removing; house(); },
          [el('b', null, view.removing ? '✔' : '🗑'), el('small', null, view.removing ? '그만 지우기' : '지우기')]) : null);
    cells.addEventListener('scroll', () => { view.scroll = cells.scrollLeft + cells.scrollTop; });

    return el('div', { class: 'tray' },
      el('div', { class: 'tabs' }, tabs.map(([id, label]) => button(id === view.tab ? 'tab on' : 'tab', label, () => {
        Object.assign(view, { tab: id, removing: false, note: '', scroll: 0 });
        house();
      })), button('tab', '아이템', () => bag())),
      cells);
  }

  function house() {
    const enter = !app.querySelector('.stage-wrap');
    if (enter) Object.assign(view, { picked: null, removing: false, note: '' });
    const keep = view.scroll;
    screen('우리 집', home,
      el('div', { class: `stage-wrap${view.tab === 'wear' ? ' dressing' : ''}` },
        roomNode(),
        button('zoom', '크게 보기', () => { view.picked = null; fullRoom(); }, '크게 보기'),
        handles(house)),
      el('div', { class: 'ask-row rooms' },
        ROOMS.map(([id, label]) => button(id === view.room ? 'tab on' : 'tab', label, () => { view.room = id; view.picked = null; say(label); house(); })),
        button('tab', '친구 바꾸기', pals)),
      tray());
    document.body.classList.add('in-house');
    const shelf = app.querySelector('.shelf');
    shelf.scrollLeft = keep;
    shelf.scrollTop = keep;
  }

  // 화면 가득 보기. 방이 화면보다 넓으면 옆으로 밀어서 본다.
  function fullRoom() {
    const old = app.querySelector('.stage-wrap.full');
    const left = old ? old.querySelector('.pan').scrollLeft : null;
    old?.remove();
    const pan = el('div', { class: 'pan' }, roomNode());
    const box = el('div', { class: 'stage-wrap full' }, pan,
      button('zoom', '작게 보기', () => { box.remove(); view.picked = null; house(); }, '작게 보기'),
      handles(fullRoom));
    app.querySelector('.stage-wrap')?.replaceChildren();
    app.append(box);
    pan.scrollLeft = left === null ? (pan.scrollWidth - pan.clientWidth) / 2 : left;
  }

  function pals() {
    const box = modal(
      el('p', null, '누구랑 놀까?'),
      el('div', { class: 'pals', role: 'group', 'aria-label': '친구 고르기' }, FRIENDS.map((p) => {
        const b = button('pal', `친구 ${p.name}`, () => { state.buddy = p.id; save(); say(p.hello[0]); box.remove(); house(); },
          [el('span', { html: dressed(p, state.wear) }), el('small', null, p.name)]);
        b.setAttribute('aria-pressed', buddy().id === p.id);
        return b;
      })));
  }

  // ---- 내 스티커: 가지고 있는 그림을 넣어 방에 붙인다 ----
  const saveStickers = () => fontStore('readwrite', (s) => s.put(stickers, 'stickers'));
  async function loadStickers() {
    try {
      const list = (await fontStore('readonly', (s) => s.get('stickers'))) || [];
      // 화면에 그대로 넣는 값이라 우리가 저장한 모양만 받는다.
      stickers = list.filter((x) => /^my-[\d-]+$/.test(x.id) && /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(x.url));
    } catch (_) { stickers = []; }
  }
  // 큰 사진은 줄여서 저장한다. 투명한 배경은 그대로 남는다.
  async function shrink(file) {
    const image = await createImageBitmap(file);
    const k = Math.min(1, 400 / Math.max(image.width, image.height));
    const canvas = el('canvas', { width: Math.round(image.width * k), height: Math.round(image.height * k) });
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
    image.close();
    return canvas.toDataURL('image/png');
  }

  function decorate(tab) {
    if (tab === 'bag') bag(); else house();
  }

  // ---- 자유 놀이: 글자 종류를 고르고, 놀이를 고른다 ----
  const pickOne = (list) => list[Math.floor(Math.random() * list.length)];
  const plainCons = () => pickOne(C.CONSONANTS)[0];
  const plainVowel = () => pickOne([...'ㅏㅓㅗㅜㅣ']);
  const KINDS = [
    { name: '기본 모음', letters: C.VOWELS.map((v) => v[0]), part: 'jung', make: (x) => C.compose(plainCons(), x) },
    { name: '기본 자음', letters: C.CONSONANTS.map((c) => c[0]), part: 'cho', make: (x) => C.compose(x, plainVowel()) },
    { name: '쌍자음', letters: [...'ㄲㄸㅃㅆㅉ'], part: 'cho', make: (x) => C.compose(x, plainVowel()) },
    { name: '이중 모음', letters: [...'ㅐㅔㅘㅚㅝㅟ'], part: 'jung', make: (x) => C.compose('ㅇ', x) },
    { name: '받침', letters: [...'ㄱㄴㄷㄹㅁㅂㅇ'], part: 'jong', make: (x) => C.compose(plainCons(), plainVowel(), x) },
  ];
  // 받침은 글자 모양으로, 나머지는 낱자 그대로 따라 쓴다
  const traceable = (kind, x) => (kind.part === 'jong' ? C.compose('ㅇ', 'ㅏ', x) : x);
  const wordsWith = (kind) => C.WORDS.filter(([w]) => [...w].some((ch) => kind.letters.includes(C.decompose(ch)[kind.part])));

  function freeMenu() {
    screen('자유 놀이', home,
      el('div', { class: 'kinds' }, KINDS.map((kind, i) => {
        const done = kind.letters.filter((x) => state.learned[`쓰기 ${traceable(kind, x)}`]).length;
        return button(`kind k${i}`, kind.name, () => { say(kind.name); kindMenu(kind); },
          [el('span', null, kind.name), el('small', null, kind.letters.join(' ')), el('em', null, `써 본 글자 ${done}/${kind.letters.length}`)]);
      })),
      el('nav', { class: 'menus three' },
        [['m1', 'talk', '소리 놀이', sounds], ['m2', 'pencil', '따라쓰기', traceList], ['m3', 'picture', '낱말 놀이', wordMenu]].map(([cls, icon, label, go]) =>
          button(`menu ${cls}`, label, () => { say(label); go(); }, [el('b', { html: ICONS[icon] }), el('span', null, label)]))));
    say('어떤 글자랑 놀까?');
  }

  function kindMenu(kind) {
    const card = (icon, label, go) => button('menu wide', label, go, [el('b', { html: ICONS[icon] }), el('span', null, label)]);
    const back = () => kindMenu(kind);
    const words = wordsWith(kind);
    const meetAll = () => {
      screen(`${kind.name} 만나기`, back,
        el('div', { class: 'tiles meet' }, kind.letters.map((x) => {
          const shown = traceable(kind, x);
          return button('tile', C.letter(x).name, () => { say(kind.part === 'jong' ? C.BATCHIM_SOUND[x] : C.letter(x).sound); later(() => say(kind.make(x)), kind.part === 'cho' && x === 'ㅇ' ? 2600 : 900); }, shown);
        })));
      say('글자를 눌러서 소리를 들어 봐.');
    };
    const write = (i) => {
      const ch = traceable(kind, kind.letters[i % kind.letters.length]);
      traceGame({ ch, title: '따라쓰기', back, done: () => reward(1, `쓰기 ${ch}`, () => write(i + 1)) });
    };
    const build = () => {
      const goal = kind.make(pickOne(kind.letters));
      const pool = kind.letters.map(kind.make);
      buildGame({ goal, pool, title: '글자 만들기', back, done: () => reward(1, goal, build) });
    };
    const find = () => {
      const target = pickOne(words);
      const pool = words.length >= 3 ? words : C.WORDS;
      listenGame({ target, pool, title: '낱말 찾기', back, read: true, done: (missed) => reward(missed ? 1 : 2, target[0], find) });
    };
    screen(kind.name, freeMenu,
      el('div', { class: 'stack' },
        card('talk', '소리 만나기', meetAll),
        card('pencil', '골라 따라쓰기', () => write(0)),
        card('puzzle', '골라 만들기', build),
        words.length ? card('book', '낱말 찾기', find) : null));
  }

  // ---- 받아쓰기: 낱말을 듣고 글자 조각을 순서대로 놓는다 ----
  const DICTATION = 5;
  function dictation(round) {
    if (round >= DICTATION) { home(); return; }
    // 지금까지 연 챕터의 두 글자 이상 낱말에서 낸다. 한 글자 낱말뿐이면 그것도 쓴다.
    const learned = C.CHAPTERS.filter((_, c) => C.chapterOpen(state, c)).flatMap((ch) => ch.words);
    const long = learned.filter(([w]) => w.length > 1);
    const [word, pic] = pickOne(long.length ? long : learned);
    const letters = [...word];
    const others = C.shuffle([...new Set(C.WORDS.flatMap(([w]) => [...w]))].filter((x) => !letters.includes(x))).slice(0, 3);
    const slots = el('div', { class: 'slots' }, letters.map(() => el('b', null, '')));
    const picture = el('div', { class: 'peekpic', 'aria-live': 'polite' }, '❓');
    let at = 0;
    let missed = false;
    const ask = () => say(`${word}. 받아써 봐.`);
    screen(`받아쓰기 ${round + 1}/${DICTATION}`, home,
      picture,
      el('div', { class: 'ask-row' },
        button('ask', '낱말 다시 듣기', ask, '🔊 다시 듣기'),
        button('ask plain', '그림 힌트', () => { picture.textContent = pic; }, '그림 보기')),
      slots,
      el('div', { class: 'slots', 'data-word': word }, C.shuffle([...letters, ...others]).map((ch) => {
        const b = button('tile', `${ch} 조각`, () => {
          if (at >= letters.length) return;
          if (ch !== letters[at]) { missed = true; wrong(word); wiggle(b); return; }
          slots.children[at++].textContent = ch;
          b.style.visibility = 'hidden';
          chime([659]);
          if (at < letters.length) return;
          picture.textContent = pic;
          say(word);
          solvedOne('word', word, missed);
          later(() => reward(missed ? 1 : 2, `받아쓰기 ${word}`, () => dictation(round + 1)), 900);
        }, ch);
        return b;
      })));
    ask();
  }

  // ---- 맞고 틀림 기록 ----
  function wrong(key) {
    C.miss(state, key);
    save();
  }
  function solvedOne(kind, key, missed) {
    C.tally(state, kind, new Date().toDateString());
    if (key && !missed) C.reviewed(state, key);
    save();
  }

  // ---- 도움 아이템 ----
  // effect 가 false 를 돌려주면 아이템을 쓰지 않은 것으로 친다.
  function helperBar(id, effect) {
    const item = C.HELPERS.find((h) => h.id === id);
    const text = () => `${item.icon} ${item.name} ${state.bag[id] || 0}개`;
    const b = button('helper', item.name, () => {
      if (!(state.bag[id] > 0)) { soft(); say(`${C.josa(item.name, '이', '가')} 없어. 가게에서 살 수 있어.`); return; }
      if (effect() === false) return;
      C.useHelper(state, id);
      save();
      b.textContent = text();
    }, '');
    b.textContent = text();
    return b;
  }
  function glow() {
    const targets = [...app.querySelectorAll('[data-answer]')].filter((n) => !n.classList.contains('glow') && n.getAttribute('aria-pressed') !== 'true');
    if (!targets.length) return false;
    targets.forEach((n) => n.classList.add('glow'));
    return true;
  }

  function bag() {
    screen('집 꾸미기', house,
      el('div', { class: 'tabs' }, button('tab on', '도움 아이템', bag)),
      el('div', { class: 'stack' }, C.HELPERS.map((h) => el('div', { class: 'report' },
        el('h2', null, `${h.icon} ${h.name} ${state.bag[h.id] || 0}개`),
        el('p', null, h.info),
        el('div', { class: 'ask-row' },
          button('helper', `${h.name} 사기`, () => {
            if (!C.buyHelper(state, h.id)) { soft(); say('도토리가 모자라. 글자 놀이를 하면 생겨!'); return; }
            save();
            good();
            bag();
          }, [acornIcon(), ` ${h.price} 사기`]),
          h.id === 'double' ? button('helper', '물약 마시기', () => {
            if (state.doubleNext) { say('벌써 마셨어. 다음 별이 두 배야.'); return; }
            if (!C.useHelper(state, 'double')) { soft(); say('물약이 없어.'); return; }
            state.doubleNext = true;
            save();
            good();
            say('다음 별은 두 배!');
            bag();
          }, state.doubleNext ? '마셨어요' : '지금 마시기') : null)))),
      button('big', '집으로 가기', house));
  }

  // ---- 복습 ----
  function playReview() {
    const list = C.reviewList(state);
    series(list, (key, n, done) => {
      const word = C.WORDS.find((w) => w[0] === key);
      if (word) listenGame({ target: word, pool: C.WORDS, title: `복습 ${n}`, back: home, done, read: true });
      else buildGame({ goal: key, pool: [...'가나다마바사아자'], title: `복습 ${n}`, back: home, done });
    }, () => reward(3, null, home));
  }

  // ---- 내 이름 ----
  function nameCard(then) {
    confetti(80);
    say(`${state.name}! 정말 잘 썼어.`);
    const box = modal(
      el('div', { class: 'namebox' }, state.name),
      el('p', null, '내 이름을 썼어요!'),
      button('big', '좋아요', () => { box.remove(); then(); }));
  }

  function nameMenu() {
    const letters = [...state.name];
    const write = () => series(letters,
      (ch, n, done) => traceGame({ ch, title: `이름 쓰기 ${n}`, back: nameMenu, done }),
      () => reward(3, `쓰기 ${state.name}`, () => { nameMenu(); nameCard(() => {}); }));
    const writeMine = () => series(letters,
      (ch, n, done) => fontWrite({ ch, title: `내 글씨 ${n}`, back: nameMenu, done }),
      () => reward(3, `쓰기 ${state.name}`, () => { nameMenu(); nameCard(() => {}); }));
    screen('내 이름', home,
      button('namebox', '이름 듣기', () => say(state.name), state.name),
      el('div', { class: 'stack' },
        button('menu wide', '이름 따라쓰기', write, [el('b', { html: ICONS.pencil }), el('span', null, '이름 따라쓰기')]),
        button('menu wide', '내 글씨로 이름 쓰기', writeMine, [el('b', { html: ICONS.crayon }), el('span', null, '내 글씨로 이름 쓰기')]),
        letters.length > 1 ? button('menu wide', '이름 순서 맞추기', nameOrder, [el('b', { html: ICONS.puzzle }), el('span', null, '이름 순서 맞추기')]) : null));
  }

  function nameOrder() {
    const letters = [...state.name];
    let at = 0;
    let mixed = C.shuffle(letters);
    for (let i = 0; i < 10 && mixed.join('') === state.name; i++) mixed = C.shuffle(letters);
    const slots = el('div', { class: 'slots' }, letters.map(() => el('b', null, '')));
    screen('이름 순서 맞추기', nameMenu,
      button('ask', '이름 듣기', () => say(state.name), '🔊 내 이름'),
      slots,
      el('div', { class: 'slots' }, mixed.map((ch) => {
        const b = button('tile', `${ch} 글자`, () => {
          if (at >= letters.length) return;
          if (ch !== letters[at]) { wiggle(b); return; }
          slots.children[at++].textContent = ch;
          b.style.visibility = 'hidden';
          say(ch);
          if (at === letters.length) { solvedOne('build'); later(() => reward(2, null, () => { nameMenu(); nameCard(() => {}); }), 900); }
        }, ch);
        return b;
      })));
    say(`${state.name}. 순서대로 눌러 봐.`);
  }

  // ---- 고른 글씨 모양 위에 직접 쓰기 ----
  // 옅은 글자를 깔고 자유롭게 긋는다. 글자를 충분히 덮고 밖으로 많이 벗어나지 않으면 통과.
  const SIZE = 600;
  const BRUSH = 46;
  function glyphCanvas(ch, color, spread) {
    const canvas = el('canvas', { width: SIZE, height: SIZE });
    const g = canvas.getContext('2d', { willReadFrequently: true });
    const font = (px) => `${px}px '${state.font}', 'Jua', 'Malgun Gothic', sans-serif`;
    g.font = font(400);
    const m = g.measureText(ch);
    const w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
    const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    const scale = 440 / Math.max(w, h, 1); // 글꼴마다 크기가 달라서 칸에 맞춘다
    g.font = font(400 * scale);
    const x = (SIZE - w * scale) / 2 + m.actualBoundingBoxLeft * scale;
    const y = (SIZE - h * scale) / 2 + m.actualBoundingBoxAscent * scale;
    g.fillStyle = color;
    g.fillText(ch, x, y);
    if (spread) {
      g.strokeStyle = color;
      g.lineWidth = spread;
      g.lineJoin = 'round';
      g.strokeText(ch, x, y);
    }
    return canvas;
  }
  // [글자를 덮은 비율, 밖으로 나간 비율, 가장 덜 칠한 부분의 비율]
  // 전체 비율만 보면 받침 하나를 통째로 빼도 통과하므로 칸을 나눠 따로 본다.
  function judge(ink, core, around) {
    const data = (c) => c.getContext('2d').getImageData(0, 0, SIZE, SIZE).data;
    const [a, b, c] = [data(ink), data(core), data(around)];
    let inside = 0;
    let covered = 0;
    let drawn = 0;
    let outside = 0;
    const parts = new Map();
    for (let y = 0; y < SIZE; y += 6) {
      for (let x = 0; x < SIZE; x += 6) {
        const i = (y * SIZE + x) * 4 + 3;
        if (b[i] > 128) {
          const key = `${Math.floor(x / 75)},${Math.floor(y / 75)}`;
          const part = parts.get(key) || [0, 0];
          parts.set(key, part);
          inside++;
          part[0]++;
          if (a[i] > 128) { covered++; part[1]++; }
        }
        if (a[i] > 128) { drawn++; if (c[i] <= 128) outside++; }
      }
    }
    const weakest = Math.min(1, ...[...parts.values()].filter(([all]) => all >= 16).map(([all, done]) => done / all));
    return [inside ? covered / inside : 0, drawn ? outside / drawn : 0, weakest];
  }

  async function fontWrite({ ch, title, back, done }) {
    const opened = ++screenId;
    try { await document.fonts.load(`400px '${state.font}'`, ch); } catch (_) { /* 기본 글씨로 */ }
    if (opened !== screenId) return;
    const guide = glyphCanvas(ch, '#ddd3ee');
    const core = glyphCanvas(ch, '#000');
    const around = glyphCanvas(ch, '#000', 80);
    const ink = el('canvas', { width: SIZE, height: SIZE, class: 'ink-layer', 'aria-label': `${ch} 쓰기 칸`, role: 'img' });
    const g = ink.getContext('2d', { willReadFrequently: true });
    Object.assign(g, { strokeStyle: '#e8503a', fillStyle: '#e8503a', lineWidth: BRUSH, lineCap: 'round', lineJoin: 'round' });
    guide.className = 'guide-layer';
    let pen = null;
    let last = null;
    let solved = false;
    const at = (ev) => {
      const r = ink.getBoundingClientRect();
      return [((ev.clientX - r.left) / r.width) * SIZE, ((ev.clientY - r.top) / r.height) * SIZE];
    };
    const line = (from, to) => { g.beginPath(); g.moveTo(...from); g.lineTo(to[0] + 0.01, to[1]); g.stroke(); };
    const clear = () => g.clearRect(0, 0, SIZE, SIZE);
    ink.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      if (pen !== null || solved) return;
      pen = ev.pointerId;
      ink.setPointerCapture(ev.pointerId);
      last = at(ev);
      line(last, last);
    });
    ink.addEventListener('pointermove', (ev) => {
      if (ev.pointerId !== pen) return;
      const to = at(ev);
      line(last, to);
      last = to;
    });
    ['pointerup', 'pointercancel'].forEach((type) => ink.addEventListener(type, (ev) => {
      if (ev.pointerId !== pen) return;
      pen = null;
      const [covered, outside, weakest] = judge(ink, core, around);
      if (outside > 0.45) { soft(); say('글자 밖으로 많이 나갔어. 다시 써 보자.'); clear(); return; }
      if (covered >= 0.7 && weakest >= 0.3) {
        solved = true;
        solvedOne('trace');
        say(ch);
        later(done, 900);
      }
    }));
    screen(title, back,
      el('div', { class: 'ask-row' },
        button('ask', '소리 듣기', () => say(ch), `🔊 ${ch}`),
        button('ask plain', '지우기', clear, '지우기')),
      el('div', { class: 'paper canvas-paper' }, guide, ink),
      el('p', { class: 'hint' }, '옅은 글자를 따라 색칠하듯 써요'));
    say(ch);
  }

  // ---- 글씨 모양과 이름 ----
  const FONTS = [['Jua', '동글 글씨'], ['Gowun Dodum', '반듯 글씨'], ['Gaegu', '손글씨'], ['Nanum Pen Script', '펜 글씨'], ['Do Hyeon', '각진 글씨'], ['Hi Melody', '귀여운 글씨']];
  const MINE = 'MyFont';
  function applyFont() {
    document.documentElement.style.setProperty('--display', `'${state.font}', 'Jua', 'Malgun Gothic', sans-serif`);
  }
  // 내 글꼴 파일은 커서 localStorage 대신 IndexedDB 에 둔다.
  function fontStore(mode, run) {
    return new Promise((resolve, reject) => {
      const open = indexedDB.open('geuljajip-font', 1);
      open.onupgradeneeded = () => open.result.createObjectStore('f');
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const tx = open.result.transaction('f', mode);
        const req = run(tx.objectStore('f'));
        tx.oncomplete = () => { open.result.close(); resolve(req.result); };
        tx.onerror = () => reject(tx.error);
      };
    });
  }
  async function useFontData(data) {
    const face = await new FontFace(MINE, data).load();
    document.fonts.add(face);
  }
  async function loadMyFont() {
    try {
      const data = await fontStore('readonly', (s) => s.get('mine'));
      if (data) await useFontData(data);
      return Boolean(data);
    } catch (_) { return false; }
  }

  function settings(message) {
    const sample = state.name || '가나다';
    const pick = (font) => { state.font = font; save(); applyFont(); settings(); };
    const card = (font, label) => {
      const b = button('', label, () => pick(font), [el('span', null, label), el('b', null, sample)]);
      b.querySelector('b').style.fontFamily = `'${font}', sans-serif`;
      b.setAttribute('aria-pressed', state.font === font);
      return b;
    };
    const name = el('input', { class: 'field', maxlength: '5', 'aria-label': '아이 이름', value: state.name });
    const file = el('input', { class: 'file', type: 'file', accept: '.ttf,.otf,.woff,.woff2', 'aria-label': '내 글꼴 파일' });
    file.addEventListener('change', async () => {
      const chosen = file.files[0];
      if (!chosen) return;
      try {
        const data = await chosen.arrayBuffer();
        await useFontData(data);
        await fontStore('readwrite', (s) => s.put(data, 'mine'));
        pick(MINE);
      } catch (_) {
        settings('이 파일은 글꼴로 읽을 수 없어요. ttf, otf, woff 파일을 골라 주세요.');
      }
    });
    screen('글씨·이름', home,
      el('p', { class: 'hint' }, message || '글씨 모양을 골라요'),
      el('div', { class: 'fonts' }, FONTS.map(([font, label]) => card(font, label)),
        [...document.fonts].some((f) => f.family.replace(/"/g, '') === MINE) ? card(MINE, '내 글꼴') : null),
      el('p', { class: 'hint' }, '가지고 있는 글꼴 파일 넣기'),
      file,
      el('p', { class: 'hint' }, '이름 바꾸기 (한글 1~5글자)'),
      name,
      button('big', '이름 저장', () => {
        const value = name.value.trim();
        if (!C.validName(value)) { settings('이름은 한글 1~5글자로 적어 주세요.'); return; }
        state.name = value;
        save();
        applyName();
        home();
      }));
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
    screen('소리 놀이', freeMenu,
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
    const ask = () => say(`${goal}. ${C.josa(goal, '을', '를')} 만들어 봐.`);
    const rows = kinds.map((kind) => {
      const others = C.shuffle([...new Set(pool.map((x) => C.decompose(x)[kind]).concat(spare[kind]))].filter((x) => x && x !== want[kind]));
      return el('div', { class: `tiles pick ${kind}` }, C.shuffle([want[kind], ...others.slice(0, 2)]).map((ch) => {
        const b = button('tile', `${C.letter(ch).name}${kind === 'jong' ? ' 받침' : ''}`, () => {
          if (solved) return;
          if (ch !== want[kind]) { missed = true; wrong(goal); wiggle(b); return; }
          got[kind] = ch;
          b.setAttribute('aria-pressed', 'true');
          chime([659]);
          const full = kinds.every((k) => got[k]);
          out.textContent = full ? goal : got.cho && got.jung ? C.compose(got.cho, got.jung) : got.cho || got.jung || got.jong;
          if (!full) return;
          solved = true;
          solvedOne('build', goal, missed);
          say(goal);
          later(() => done(missed), 1100);
        }, ch);
        if (ch === want[kind]) b.dataset.answer = '1';
        return b;
      }));
    });
    screen(title, back,
      el('div', { class: 'maker' }, button('ask', '문제 다시 듣기', ask, `🔊 ${goal}`), out),
      ...rows,
      helperBar('hint', () => glow()));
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
    screen('따라쓰기', freeMenu,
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
    const demo = shape('path', { d: '', class: 'demo' });
    let showing = 0; // 시범은 손을 대면 멈춘다
    const stopDemo = () => { showing++; demo.setAttribute('d', ''); };
    const playDemo = () => {
      stopDemo();
      const run = showing;
      const steps = strokes.flatMap((s, k) => s.map((_, i) => [k, i]));
      let n = 0;
      const step = () => {
        if (run !== showing) return;
        if (n >= steps.length) { later(() => run === showing && stopDemo(), 600); return; }
        const [k, i] = steps[n++];
        demo.setAttribute('d', strokes.slice(0, k).map(d).join('') + d(strokes[k].slice(0, i + 1)));
        later(step, 35);
      };
      step();
    };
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
        if (si >= strokes.length) { solvedOne('trace'); say(spoken(ch)); later(done, 900); } else chime([659]);
        return;
      }
      draw();
    };
    svg.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      if (pen !== null) return;
      stopDemo();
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
      el('p', { class: 'hint' }, '번호 동그라미에서 시작해 점선을 따라가요'),
      el('div', { class: 'ask-row' },
        button('helper', '시범 보기', playDemo, '👀 시범 보기'),
        helperBar('brush', () => {
          if (si >= strokes.length) return false;
          stopDemo();
          const stroke = strokes[si];
          last = stroke[0];
          for (const point of stroke) if (strokes[si] === stroke) feed(point);
          return true;
        })));
    draw();
    say(spoken(ch));
  }

  // ---- 낱말 놀이 ----
  // 자유 놀이는 앞의 다섯 챕터와 열린 챕터의 낱말에서 낸다.
  const wordPool = () => C.CHAPTERS.filter((_, i) => i < 5 || C.chapterOpen(state, i)).flatMap((ch) => ch.words);
  const ROUNDS = 5;

  function wordMenu() {
    const card = (icon, label, go) => button('menu wide', label, go, [el('b', { html: ICONS[icon] }), el('span', null, label)]);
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
    screen('낱말 놀이', freeMenu,
      el('div', { class: 'stack' },
        card('talk', '듣고 그림 찾기', () => free(listenGame, '듣고 그림 찾기', 0)),
        card('book', '첫 글자 찾기', () => free(firstGame, '첫 글자 찾기', 0)),
        card('cards', '짝 맞추기', memory)));
    say('어떤 놀이를 할까?');
  }

  function listenGame({ target, pool, title, back, done, read }) {
    const [word] = target;
    const picks = C.shuffle([target, ...C.shuffle(pool.filter((w) => w[0] !== word)).slice(0, 2)]);
    let solved = false;
    let missed = false;
    const ask = () => say(`${word}. 어디 있을까?`);
    screen(title, back,
      read ? el('div', { class: 'namebox readword' }, word) : button('ask', '다시 듣기', ask, `🔊 ${word}`),
      read ? button('ask plain', '읽어 주기', () => { missed = true; say(word); }, '🔊 읽어 주기') : null,
      el('div', { class: 'choices' }, picks.map(([w, pic]) => {
        const b = button('choice', w, () => {
          if (solved) return;
          if (w !== word) { missed = true; wrong(word); wiggle(b); say(read ? `이건 ${w}. 글자를 다시 읽어 봐.` : `이건 ${w}. ${C.josa(word, '은', '는')} 어디 있지?`); return; }
          solved = true;
          solvedOne('word', word, missed);
          b.classList.add('right');
          say(word);
          later(() => done(missed), 900);
        }, pic);
        if (w === word) b.dataset.answer = '1';
        return b;
      })),
      helperBar('hint', () => glow()));
    if (read) say('글자를 읽고 그림을 찾아 봐.'); else ask();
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
          if (x !== answer) { missed = true; wrong(word); wiggle(b); say(x); return; }
          solved = true;
          solvedOne('word', word, missed);
          b.classList.add('right');
          rest.textContent = word;
          say(word);
          later(() => done(missed), 1100);
        }, x);
        if (x === answer) b.dataset.answer = '1';
        return b;
      })),
      helperBar('hint', () => glow()));
    ask();
  }

  function memoryGame({ words, title, back, done }) {
    const cards = C.shuffle(words.flatMap(([w, pic]) => [{ w, face: pic }, { w, face: w }]));
    let open = [];
    let found = 0;
    let peeking = false;
    const peek = () => {
      const hidden = [...app.querySelectorAll('.flip')].map((b, i) => [b, cards[i]]).filter(([b]) => !b.classList.contains('open'));
      if (peeking || open.length || !hidden.length) return false;
      peeking = true;
      for (const [b, card] of hidden) { b.classList.add('open'); b.textContent = card.face; }
      later(() => {
        for (const [b] of hidden) { b.classList.remove('open'); b.innerHTML = acorn; }
        peeking = false;
      }, 2500);
      return true;
    };
    screen(title, back,
      el('p', { class: 'hint' }, '그림과 낱말을 짝지어요'),
      el('div', { class: `grid memory${words.length === 3 ? ' three' : ''}` }, cards.map((card) => {
        const b = button(card.face === card.w ? 'flip' : 'flip face', '뒤집힌 카드', () => {
          if (peeking || open.length === 2 || b.classList.contains('open')) return;
          b.classList.add('open');
          b.textContent = card.face;
          b.setAttribute('aria-label', card.w);
          if (card.face !== card.w) say(card.w);
          open.push({ b, card });
          if (open.length < 2) return;
          const [a, z] = open;
          if (a.card.w === z.card.w) {
            a.b.classList.add('right');
            z.b.classList.add('right');
            open = [];
            chime([659, 784]);
            say(a.card.w);
            if (++found === words.length) { solvedOne('word'); later(done, 900); }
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
      })),
      helperBar('peek', peek));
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
    const icons = ['talk', 'pencil', 'puzzle', 'book', 'cup'];
    screen(`${c + 1}. ${ch.name}`, map,
      el('div', { class: 'maker' },
        el('div', { class: 'trophy', html: TROPHIES[c].art }),
        el('p', { class: 'parts' }, `${ch.batchim ? '받침 ' : ''}${newLetters(ch).join(' ')}`)),
      el('div', { class: 'crawler' },
        el('div', { class: 'head', html: buddy().art }),
        C.STAGES.map((name, i) => {
          const open = C.stageOpen(state, c, i);
          const cleared = i < C.stagesDone(state, c);
          const b = button(`stage${open ? '' : ' locked'}${cleared ? ' clear' : ''}`, `${name}${open ? '' : ' (잠김)'}`,
            () => { if (open) play(c, i); else { wiggle(b); say('앞 마디의 놀이를 먼저 해 봐.'); } },
            [cleared ? el('em', null, acornIcon(), acornIcon()) : null, el('b', { html: ICONS[open ? icons[i] : 'lock'] }), el('span', null, name)]);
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
        state.placed.push({ id: TROPHIES[c].id, x: 8 + (c % 6) * 15, y: c < 6 ? 26 : 45 });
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
      series(C.shuffle(ch.words).slice(0, 4), (target, n, done) => listenGame({ target, pool: ch.words, title: title(n), back, done, read: true }), end);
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
    const blend = el('p', { class: 'parts blend' }, '');
    screen(C.STAGES[0], back,
      el('div', { class: 'maker' }, big, note, blend),
      el('div', { class: 'tiles meet' }, letters.map((x) => {
        const b = button('tile', `${C.letter(x).name}${ch.batchim ? ' 받침' : ''}`, () => {
          const found = ch.words.find(([w]) => [...w].some((y) => {
            const d = C.decompose(y);
            return ch.batchim ? d.jong === x : d.cho === x || d.jung === x;
          }));
          big.textContent = found ? found[1] : x;
          note.textContent = found ? found[0] : C.letter(x).name;
          const sound = ch.batchim ? C.BATCHIM_SOUND[x] : C.letter(x).sound;
          const vowel = 'ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣㅐㅔㅘㅚㅝㅟ'.includes(x) && !ch.batchim;
          const made = ch.batchim ? C.compose('ㄱ', 'ㅏ', x) : vowel ? C.compose('ㅇ', x) : C.compose(x, 'ㅏ');
          blend.textContent = ch.batchim ? `가 + ${x} = ${made}` : vowel ? `ㅇ + ${x} = ${made}` : `${x} + ㅏ = ${made}`;
          const how = vowel ? made : ch.batchim ? `가에 ${sound}, ${made}` : x === 'ㅇ' ? `${sound}. ${made}` : `${sound}, 아, ${made}`;
          say(`${C.letter(x).name}. ${how}.${found ? ` ${found[0]}.` : ''}`);
          heard.add(x);
          b.classList.add('done');
          if (heard.size === letters.length && !finished) { finished = true; later(end, 3800); }
        }, x);
        return b;
      })));
    say('새 친구 글자야. 하나씩 눌러 봐.');
  }

  function cleared(c) {
    later(() => confetti(90), 100);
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

  function syncReport() {
    const sync = window.Sync;
    if (!sync.on()) return [el('p', { class: 'hint' }, '지금은 이 기기의 브라우저에만 저장돼요. 저장 주소로 들어오면 인터넷에도 저장돼요.')];
    const time = sync.savedAt() ? new Date(sync.savedAt()).toLocaleString('ko-KR') : '아직 없어요';
    const state_ = { on: '인터넷 저장 켜짐', offline: '연결이 안 돼요. 다시 연결되면 저장해요.', wrong: '저장 주소가 맞지 않아요.', waiting: '연결 중', off: '' }[sync.status()];
    const note = el('p', { class: 'hint' }, `${state_} · 마지막 저장 ${time}`);
    return [note,
      button('tiny', '저장 주소 복사', async () => {
        try { await navigator.clipboard.writeText(sync.link()); note.textContent = '복사했어요. 다른 휴대폰에서 이 주소로 들어오면 이어져요.'; }
        catch (_) { window.prompt('이 주소를 복사하세요', sync.link()); }
      })];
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
        el('h2', null, '자주 틀리는 것'),
        el('p', null, C.reviewList(state).join(', ') || '없어요.'),
        el('h2', null, '글자 여행'),
        el('p', null, `${C.CHAPTERS.filter((_, i) => C.stagesDone(state, i) >= C.STAGES.length).length} / ${C.CHAPTERS.length} 챕터를 끝냈어요.`),
        button('tiny', state.openAll ? '순서대로 열기로 바꾸기' : '모든 챕터 열기', () => { state.openAll = !state.openAll; save(); report(); }),
        el('h2', null, '소리'),
        el('p', null, !synth ? '이 브라우저는 말소리를 지원하지 않아요.' : voice ? `한국어 음성: ${voice.name}` : '한국어 음성을 찾지 못했어요. 기기 설정에서 한국어 음성을 설치해 주세요.'),
        button('tiny', '소리 시험', () => say('안녕! 소리가 잘 들리나요?')),
        el('h2', null, '저장'),
        ...syncReport(),
        button('big danger', '처음부터 다시 시작', () => {
          if (!window.confirm('별, 도토리, 집 꾸미기 기록을 모두 지울까요?')) return;
          state = Object.assign(C.newState(), { name: state.name, font: state.font });
          save();
          home();
        })));
  }

  // ---- 시작: 첫 터치가 있어야 소리가 난다 ----
  const appTitle = () => `${state.name || ''}한글놀이`;

  // 홈 화면에 추가할 때도 아이 이름이 붙게 한다. 이름은 이 기기에만 저장한다.
  function applyName() {
    document.title = appTitle();
    document.querySelector('meta[name="apple-mobile-web-app-title"]').setAttribute('content', appTitle());
    const abs = (path) => new URL(path, location.href).href;
    document.getElementById('manifest').setAttribute('href', `data:application/manifest+json,${encodeURIComponent(JSON.stringify({
      name: appTitle(), short_name: appTitle(), start_url: window.Sync.link() || abs('./'), scope: abs('./'), display: 'standalone', lang: 'ko',
      background_color: '#ffb8d2', theme_color: '#ffb8d2',
      icons: [192, 512].map((n) => ({ src: abs(`icons/icon-${n}.png`), sizes: `${n}x${n}`, type: 'image/png' })),
    }))}`);
  }

  function warning() {
    const sync = window.Sync.status();
    const text = sync === 'wrong' ? '저장 주소가 맞지 않아요. 받은 주소로 다시 들어와 주세요.'
      : sync === 'offline' ? '지금은 인터넷 저장에 연결하지 못했어요.'
        : !window.Sync.on() && !keepLocal() ? '이 브라우저는 기록을 남기지 못해요. 사파리나 크롬에서 열어 주세요.'
          : !window.Sync.on() && /KAKAOTALK|Instagram|NAVER/i.test(navigator.userAgent) ? '앱 안 브라우저예요. 사파리나 크롬에서 열어야 기록이 이어져요.' : '';
    return text ? el('p', { class: 'warn' }, text) : null;
  }

  // 인터넷에 있는 기록을 이 기기로 가져온다
  function adopt(remote) {
    state = C.cleanState(remote);
    keepLocal();
    applyName();
    applyFont();
  }

  async function boot() {
    if (window.Sync.on()) {
      app.replaceChildren(el('div', { class: 'start-screen' }, el('p', null, '기록을 불러오는 중이에요…')));
      const remote = await window.Sync.pull(state);
      if (remote) adopt(remote);
      else if (state.name) { window.Sync.push(state); window.Sync.flush(); }
    }
    start();
  }

  // 다른 기기에서 더 새로 놀았으면 그 기록으로 바꾼다
  window.Sync.newer((remote) => { adopt(remote); home(); });
  document.addEventListener('visibilitychange', async () => {
    if (document.hidden) { window.Sync.flush(true); return; }
    const remote = await window.Sync.pull(state);
    if (remote) { adopt(remote); home(); }
  });
  window.addEventListener('pagehide', () => window.Sync.flush(true));

  function start(message) {
    const input = state.name ? null : el('input', { class: 'field', maxlength: '5', 'aria-label': '아이 이름', placeholder: '아이 이름' });
    app.replaceChildren(el('div', { class: 'start-screen' },
      el('div', { class: 'troupe' }, FRIENDS.slice(0, 3).map((p) => el('div', { class: 'hero', html: p.art }))),
      el('h1', null, appTitle()),
      el('p', null, message || (input ? '아이 이름을 적어 주세요' : '글자를 배우고 집을 꾸며요')),
      warning(),
      input,
      button('big', '시작하기', () => {
        if (input) {
          const value = input.value.trim();
          if (!C.validName(value)) { start('이름은 한글 1~5글자로 적어 주세요'); return; }
          state.name = value;
          applyName();
        }
        const date = new Date().toDateString();
        const daily = state.lastVisit !== date;
        if (daily) { state.lastVisit = date; state.acorns += 10; }
        save();
        good();
        home();
        say(daily ? `${state.name}, 어서 와! 오늘의 도토리 열 개를 줄게.` : `${state.name}, 어서 와!`);
      })));
  }

  applyName();
  applyFont();
  loadMyFont();
  loadStickers();
  boot();

  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
})();
