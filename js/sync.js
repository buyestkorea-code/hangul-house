// 인터넷 저장. 저장 주소(…#k=가족코드)로 한 번 들어오면 기록을 서버에 두고 어느 기기에서나 이어 한다.
// 코드가 없으면 아무 일도 하지 않고 지금처럼 이 기기에만 저장한다.
(function (root) {
  'use strict';
  const URL_ = 'https://hangul-save.buyest.workers.dev/save';
  const KEY = 'geuljajip-sync';
  const WAIT = 20000; // 무료 한도를 아끼려고 바뀐 것을 모아서 보낸다

  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (_) { return {}; } };
  const info = read();
  const write = () => { try { localStorage.setItem(KEY, JSON.stringify(info)); } catch (_) { /* 저장 못 쓰는 브라우저 */ } };

  // 주소에 코드가 있으면 그것을 쓴다. 주소에 남겨 두면 홈 화면 아이콘과 즐겨찾기에도 따라간다.
  const fromUrl = /[#&]k=([A-Za-z0-9-]{12,64})/.exec(location.hash);
  if (fromUrl && fromUrl[1] !== info.code) {
    info.code = fromUrl[1];
    info.synced = false;
    write();
  }

  let timer = null;
  let pending = null;
  let ready = false; // 서버 기록을 한 번 읽기 전에는 올리지 않는다
  let status = info.code ? 'waiting' : 'off';
  let at = info.at || 0;
  let onNewer = null;

  async function call(method, body, keepalive) {
    const abort = new AbortController();
    const stop = setTimeout(() => abort.abort(), 6000);
    try {
      const res = await fetch(URL_, { method, body, keepalive, signal: abort.signal, headers: { 'x-family': info.code, 'content-type': 'application/json' } });
      if (res.status === 401) { status = 'wrong'; return null; }
      if (!res.ok && res.status !== 409) { status = 'offline'; return null; }
      return { conflict: res.status === 409, data: await res.json() };
    } catch (_) {
      status = 'offline';
      return null;
    } finally {
      clearTimeout(stop);
    }
  }

  const done = () => {
    status = 'on';
    at = info.at = Date.now();
    info.synced = true;
    write();
  };

  // 서버 기록을 읽는다. 쓸 기록이면 돌려주고, 아니면 null.
  async function pull(local) {
    if (!info.code) return null;
    const got = await call('GET');
    if (!got) return null;
    ready = true;
    const remote = got.data.state;
    // 처음 연결하는 기기: 별이 더 많은 쪽(더 많이 논 기록)을 남긴다. 빈 기기가 기록을 덮지 않고,
    // 많이 놀던 기기가 거의 빈 서버 기록에 덮이지도 않는다. 같으면 서버가 먼저다.
    const richer = Boolean(remote) && !info.synced && Boolean(local.name) && (local.stars || 0) > (remote.stars || 0);
    if (richer) local.savedAt = Date.now(); // 서버가 옛 기록으로 보고 돌려보내지 않게
    const take = remote && !richer && (!info.synced || remote.savedAt > (local.savedAt || 0));
    // 서버 기록을 쓰기로 했으면, 연결 전에 모아 둔 이 기기의 기록은 버린다
    if (take) {
      pending = null;
      clearTimeout(timer);
      timer = null;
    }
    done();
    return take ? remote : null;
  }

  async function flush(keepalive) {
    clearTimeout(timer);
    timer = null;
    if (!ready || !pending || !info.code) return;
    const body = pending;
    pending = null;
    const got = await call('PUT', body, keepalive);
    if (!got) { pending = pending || body; return; }
    done();
    if (got.conflict && onNewer) onNewer(got.data.state);
  }

  function push(state) {
    if (!info.code || !state.name) return;
    pending = JSON.stringify(state);
    if (!timer) timer = setTimeout(() => flush(false), WAIT);
  }

  root.Sync = {
    on: () => Boolean(info.code),
    status: () => status,
    savedAt: () => at,
    link: () => (info.code ? `${location.origin}${location.pathname}#k=${info.code}` : ''),
    newer: (fn) => { onNewer = fn; },
    pull,
    push,
    flush,
  };
})(window);
