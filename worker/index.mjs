// 한 가족의 놀이 기록 한 벌을 Cloudflare KV 에 둔다.
// 저장 주소에 든 비밀 글자(가족 코드)를 아는 사람만 읽고 쓸 수 있다.
// 비밀값 FAMILY_HASH = 가족 코드의 SHA-256 (16진수). 코드 자체는 서버에도 저장소에도 두지 않는다.
const ORIGIN = 'https://buyestkorea-code.github.io';
const LIMIT = 40000;

const cors = {
  'access-control-allow-origin': ORIGIN,
  'access-control-allow-methods': 'GET, PUT',
  'access-control-allow-headers': 'content-type, x-family',
  'access-control-max-age': '86400',
  'cache-control': 'no-store',
};
const reply = (status, body) =>
  new Response(body === undefined ? null : JSON.stringify(body), { status, headers: { ...cors, 'content-type': 'application/json' } });

async function sha256(text) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (new URL(request.url).pathname !== '/save') return reply(404, { error: 'not found' });
    const code = request.headers.get('x-family') || '';
    if (!env.FAMILY_HASH || !code || (await sha256(code)) !== env.FAMILY_HASH) return reply(401, { error: 'wrong code' });

    const stored = await env.SAVE.get('state', 'json');
    if (request.method === 'GET') return reply(200, { state: stored });
    if (request.method !== 'PUT') return reply(405, { error: 'method' });

    const text = await request.text();
    if (text.length > LIMIT) return reply(413, { error: 'too large' });
    let next;
    try { next = JSON.parse(text); } catch (_) { return reply(400, { error: 'json' }); }
    if (!next || typeof next !== 'object' || Array.isArray(next) || !Number.isFinite(next.savedAt)) return reply(400, { error: 'shape' });
    // 더 새 기록이 이미 있으면 덮지 않고 돌려준다
    if (stored && stored.savedAt > next.savedAt) return reply(409, { state: stored });
    // 실수로 지웠을 때를 위해 날마다 처음 덮기 전의 기록을 30일 둔다
    if (stored) {
      const day = `backup:${new Date().toISOString().slice(0, 10)}`;
      if (!(await env.SAVE.get(day))) await env.SAVE.put(day, JSON.stringify(stored), { expirationTtl: 60 * 60 * 24 * 30 });
    }
    await env.SAVE.put('state', text);
    return reply(200, { ok: true });
  },
};
