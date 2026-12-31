/* התראות לאורחים. ההודעה עצמה ריקה, והטלפון קורא את הנוסח מהלוח */
importScripts('/config.js');
const B = 'https://firestore.googleapis.com/v1/projects/' + (self.FB?.projectId || '') + '/databases/(default)/documents/board/cast';
self.addEventListener('install', () => self.skipWaiting()); self.addEventListener('activate', e => e.waitUntil(clients.claim()));
self.addEventListener('push', e => e.waitUntil((async () => {
  let x = 'יש עדכון בזמני הפעילויות', tag = 'zman';
  try { const r = await fetch(B + '?key=' + (self.FB?.apiKey || ''), { cache: 'no-store', signal: AbortSignal.timeout(9000) }), o = JSON.parse((await r.json()).fields.j.stringValue); if (o.x) { x = o.x; tag += o.t; } } catch { }
  await self.registration.showNotification('@@NAME@@', { body: x, tag, dir: 'rtl', lang: 'he', icon: '/icon-192.png', vibrate: [200, 100, 200] });
})()));
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil((async () => { const L = await clients.matchAll({ type: 'window', includeUncontrolled: true }), w = L.find(c => new URL(c.url).pathname.startsWith('/3')); if (w) try { return await w.focus(); } catch { } return clients.openWindow('/3/'); })()); });
