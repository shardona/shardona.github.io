/* שומר את הלוח לעבודה בלי אינטרנט, ומגיש את הקבצים שהועלו (/f/…) מתוך מסד הנתונים */
importScripts('/config.js');
const V = 'shr-v-__BUILD__', FILES = 'shr-files-1';
const SHELL = ['/', '/1/', '/2/', '/3/', '/config.js', '/4/', '/m.js', '/board.js', '/art.js'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => Promise.allSettled(SHELL.map(u => c.add(u))))); });
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== V && k !== FILES && k.startsWith('shr-') && k !== 'shr-a-1' && k !== 'shr-cfg-1') await caches.delete(k); await clients.claim(); })()));
const API = () => `https://firestore.googleapis.com/v1/projects/${self.FB.projectId}/databases/(default)/documents/files/`;
const un64 = s => { const b = atob(s.replace(/-/g, '+').replace(/_/g, '/')), z = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) z[i] = b.charCodeAt(i); return z; };
const busy = {};
const load = id => busy[id] ??= (async () => {
  try {
    const c = await caches.open(FILES), u = '/f/' + id, h = await c.match(u); if (h) return h.blob();
    const g = p => fetch(API() + p + '?key=' + self.FB.apiKey).then(r => { if (!r.ok) throw 0; return r.json(); });
    const m = (await g(id)).fields, n = +m.n.integerValue, L = [];
    for (let i = 0; i < n; i++) L.push(un64((await g(id + '/c/' + i)).fields.b.bytesValue));
    const b = new Blob(L, { type: /^(image|video)\//.test(m.t.stringValue) && !/svg/.test(m.t.stringValue) ? m.t.stringValue : 'application/octet-stream' });
    await c.put(u, new Response(b, { headers: { 'content-type': b.type } })); return b;
  } finally { delete busy[id]; }
})();
const file = async (q, id) => {
  let b; try { b = await load(id); } catch { return new Response('', { status: 404 }); }
  const r = /^bytes=(\d+)-(\d*)$/.exec(q.headers.get('range') || '');
  if (!r) return new Response(b, { headers: { 'content-type': b.type, 'accept-ranges': 'bytes' } });
  const s = +r[1], e = r[2] ? Math.min(+r[2], b.size - 1) : b.size - 1;
  return new Response(b.slice(s, e + 1, b.type), { status: 206, headers: { 'content-type': b.type, 'accept-ranges': 'bytes', 'content-range': `bytes ${s}-${e}/${b.size}`, 'content-length': String(e - s + 1) } });
};
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (u.origin !== location.origin || e.request.method !== 'GET') return;
  const f = /^\/f\/([\w-]+)$/.exec(u.pathname); if (f) return e.respondWith(file(e.request, f[1]));
  if (u.pathname.startsWith('/a/')) return e.respondWith(caches.open('shr-a-1').then(async c => await c.match(u.pathname) || fetch(e.request).then(r => { if (r.ok) c.put(u.pathname, r.clone()); return r; })));
  const k = u.pathname.replace(/index\.html$/, '');
  e.respondWith((async () => { const c = await caches.open(V); try { const r = await fetch(e.request, { cache: 'no-cache', signal: AbortSignal.timeout(8000) }); if (r.ok) c.put(k, r.clone()); return r; } catch { return await c.match(k) || Response.error(); } })());
});

/* התראה: ההודעה עצמה ריקה, והטלפון קורא מהרישום מה קרה */
const EVN = { close: 'סגרו את הלוח במסך', stay: 'סגרו את הלוח והשאירו אותו סגור', key: 'לחצו F11 במסך', bad: 'ניסו להיכנס להגדרות עם קוד שגוי', in: 'נכנסו להגדרות מהמסך, עם קוד נכון' };
const jget = async u => { const r = await fetch(u, { cache: 'no-store', signal: AbortSignal.timeout(8000) }); if (!r.ok) throw 0; return r.json(); };
const hm = t => new Intl.DateTimeFormat('he-IL', { timeZone: 'Asia/Jerusalem', hour: 'numeric', minute: '2-digit' }).format(t), dm = t => new Intl.DateTimeFormat('he-IL', { timeZone: 'Asia/Jerusalem', day: 'numeric', month: 'numeric' }).format(t);
const whn = t => 'בשעה ' + hm(t) + (dm(t) === dm(Date.now()) ? '' : ', ' + dm(t));
let line = Promise.resolve();
const onPush = async () => {
  let ttl = 'מישהו נגע במסך של המלון', body = 'פותחים כדי לראות מה קרה', tag = 'masach';
  try {
    const c = await caches.open('shr-cfg-1'), cfg = await (await c.match('/push-cfg')).json(), last = +await (await c.match('/push-seen'))?.text() || 0;
    const L = ((await jget(cfg.evt + '?pageSize=10&orderBy=t%20desc')).documents || []).map(d => ({ t: +d.fields.t.integerValue, w: d.fields.w.stringValue })).filter(e => EVN[e.w]), nw = L.filter(e => e.t > last);
    if (nw.length) { await c.put('/push-seen', new Response(String(nw[0].t))); ttl = EVN[nw[0].w]; body = nw.length === 1 ? '@@SHORT@@, ' + whn(nw[0].t) : nw.slice(0, 5).map(e => EVN[e.w] + ', ' + whn(e.t)).join('\n'); tag += nw[0].t; }
    else {
      const o = JSON.parse((await jget(cfg.cmd)).fields.j.stringValue);
      if (o.do === 'ping' && Math.abs(Date.now() - o.t) < 3e5) { ttl = 'התראת ניסיון: הכול עובד'; body = 'כך תיראה ההתראה כשמישהו ייגע במסך'; }
      else if (L[0]) { ttl = EVN[L[0].w]; body = '@@SHORT@@, ' + whn(L[0].t); tag += L[0].t; }
    }
  } catch { }
  await self.registration.showNotification(ttl, { body, tag, renotify: true, requireInteraction: true, dir: 'rtl', lang: 'he', icon: '/icon-192.png', vibrate: [300, 120, 300, 120, 300] });
  for (const w of await clients.matchAll({ type: 'window' })) w.postMessage({ push: ttl });
};
// הודעה שהגיעה עם נוסח: מסך שכבה, גם כשהמחשב במלון בלי חשמל
const onText = async d => {
  await self.registration.showNotification(d.t, { body: d.x, tag: 'mazav' + d.i, renotify: true, requireInteraction: true, dir: 'rtl', lang: 'he', icon: '/icon-192.png', vibrate: [300, 120, 300, 120, 300] });
  for (const w of await clients.matchAll({ type: 'window' })) w.postMessage({ push: d.t });
};
self.addEventListener('push', e => { let d = null; try { d = e.data?.json(); } catch { } const f = d?.t ? () => onText(d) : onPush; e.waitUntil(line = line.then(f, f)); });
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil((async () => { const L = await clients.matchAll({ type: 'window' }), w = L.find(c => ['/', '/2/'].includes(new URL(c.url).pathname)); if (w) try { return await w.focus(); } catch { } return clients.openWindow('/'); })()); });
