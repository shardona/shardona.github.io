// עושה את הפעולות מול הרשת בשביל הקוד הראשי, שעובד צעד אחר צעד
import { workerData } from 'node:worker_threads';
import nodemailer from 'nodemailer';
const { port, flag, smtp } = workerData, f = new Int32Array(flag);
let tr;
port.on('message', async ({ op, a }) => {
  let r;
  try {
    if (op === 'fetch') { const x = await fetch(a.url, { method: a.method || 'GET', headers: a.headers || {}, body: a.body, signal: AbortSignal.timeout(20000) }); r = { code: x.status, text: await x.text() }; }
    if (op === 'mail') { tr ??= nodemailer.createTransport({ ...smtp, pool: true, maxConnections: 1 }); await tr.sendMail(a); r = {}; }
    if (op === 'end') { tr?.close(); r = {}; }
  } catch (e) { r = { err: String(e?.responseCode || '') + ' ' + String(e?.message || e).slice(0, 200) }; }
  port.postMessage(r); Atomics.store(f, 0, 1); Atomics.notify(f, 0);
});
