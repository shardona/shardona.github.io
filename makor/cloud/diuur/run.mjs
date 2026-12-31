// שולח את המיילים של המלון. רץ ב-GitHub Actions בערך כל 10 דקות.
// המאגר ציבורי, לכן לא מדפיסים כאן שמות, כתובות או מפתחות.
import fs from 'node:fs';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { Worker, MessageChannel, receiveMessageOnPort } from 'node:worker_threads';
const E = process.env, KEY = (E.MAIL_KEY || '').trim(), USER = (E.GMAIL_USER || '').trim(), PASS = (E.GMAIL_APP_PASSWORD || '').replace(/\s+/g, ''), MODE = E.MODE || 'tick';
const BASE = E.BASE || 'https://firestore.googleapis.com/v1/projects/@@PROJECT@@/databases/(default)/documents/';
const miss = [!USER && 'GMAIL_USER', !PASS && 'GMAIL_APP_PASSWORD', !KEY && 'MAIL_KEY'].filter(Boolean);
if (miss.length) { console.log('הדיוור עוד לא הופעל. חסר בהגדרות הסודיות: ' + miss.join(', ')); process.exit(MODE === 'tick' ? 0 : 1); }
if (!/^[a-z0-9]{40}$/.test(KEY)) { console.log('MAIL_KEY לא תקין. מעתיקים אותו שוב מהלוח: הגדרות, מיילים, חיבור Gmail, העתק מפתח.'); process.exit(1); }

const flag = new SharedArrayBuffer(4), fl = new Int32Array(flag), { port1, port2 } = new MessageChannel();
const smtp = E.SMTP_TEST ? { host: '127.0.0.1', port: +E.SMTP_TEST, secure: false, ignoreTLS: true } : { host: 'smtp.gmail.com', port: 465, secure: true, auth: { user: USER, pass: PASS } };
const wk = new Worker(new URL('./worker.mjs', import.meta.url), { workerData: { port: port2, flag, smtp }, transferList: [port2] });
const call = (op, a) => { Atomics.store(fl, 0, 0); port1.postMessage({ op, a }); if (Atomics.wait(fl, 0, 0, 90000) === 'timed-out') throw new Error('אין תשובה מהרשת'); const r = receiveMessageOnPort(port1).message; if (r.err) throw new Error(r.err); return r; };

const state = BASE + 'mstate/' + KEY;
const g = call('fetch', { url: state });
if (g.code !== 200 && g.code !== 404) { console.log('אין גישה למסד הנתונים: ' + g.code); process.exit(1); }
let P = {}; if (g.code === 200) P = JSON.parse(JSON.parse(g.text).fields?.j?.stringValue || '{}');
// נשמר אחרי כל נמען, כדי שמי שקיבל לא יקבל שוב גם אם הריצה נקטעת
const keep = () => { const r = call('fetch', { url: state, method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ fields: { j: { stringValue: JSON.stringify(P) } } }) }); if (r.code !== 200) throw new Error('השמירה נכשלה: ' + r.code); };

const TZ = 'Asia/Jerusalem', pt = ms => Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' }).formatToParts(ms).map(p => [p.type, p.value]));
const p2 = x => String(x).padStart(2, '0');
let sent = 0;
class Clock extends Date { constructor(...a) { a.length ? super(...a) : super(Clock.now()); } static now() { return E.NOW ? +E.NOW : Date.now(); } }
const cx = {
  console, Date: Clock,
  Utilities: {
    formatDate: (d, _, f) => { const p = pt(+d), m = { yyyy: p.year, M: p.month, d: p.day, HH: p2(p.hour), H: p.hour, mm: p2(p.minute) }; return f.replace(/yyyy|HH|mm|M|d|H/g, k => m[k]); },
    parseDate: s => { const [a, b] = s.split(' '), [y, m, d] = a.split('-').map(Number), [h, n] = b.split(':').map(Number), l = Date.UTC(y, m - 1, d, h, n), off = t => { const p = pt(t); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - t; }; return new Date(l - off(l - off(l))); }
  },
  UrlFetchApp: { fetch: (url, o = {}) => { const r = call('fetch', { url, method: o.headers?.['X-HTTP-Method-Override'] || (o.method || 'get').toUpperCase(), headers: o.contentType ? { 'content-type': o.contentType } : {}, body: o.payload }); return { getResponseCode: () => r.code, getContentText: () => r.text }; } },
  MailApp: {
    getRemainingDailyQuota: () => 450,
    sendEmail: (o, subject, body) => { const m = typeof o === 'string' ? { to: o, subject, text: body } : { to: o.to, subject: o.subject, text: o.body, html: o.htmlBody }; call('mail', { ...m, from: { name: cx.CFG_?.shul || 'המלון', address: USER } }); sent++; }
  },
  Session: { getEffectiveUser: () => ({ getEmail: () => USER }) },
  SpreadsheetApp: { getActive: () => ({ getSheetByName: n => n === 'config' ? { getRange: r => ({ getValue: () => r === 'B1' ? KEY : '' }) } : n === 'אורחים' ? { getDataRange: () => ({ getValues: () => [['']] }) } : null }) },
  PropertiesService: { getScriptProperties: () => ({ getProperty: k => P[k] ?? null, setProperty: (k, v) => { P[k] = v; keep(); }, deleteProperty: k => { delete P[k]; keep(); } }) },
  LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() { } }) }
};
// התראה מוצפנת לטלפונים של המנהל. הכתובות והמפתחות נמצאים במסמך פרטי, ולא מודפסים כאן
const u64 = s => Buffer.from(s, 'base64url'), hk = (ikm, salt, info, n) => Buffer.from(crypto.hkdfSync('sha256', ikm, salt, info, n));
function seal(text, ua, auth) {
  const e = crypto.createECDH('prime256v1'), me = e.generateKeys(), salt = crypto.randomBytes(16);
  const ikm = hk(e.computeSecret(ua), auth, Buffer.concat([Buffer.from('WebPush: info\0'), ua, me]), 32);
  const c = crypto.createCipheriv('aes-128-gcm', hk(ikm, salt, 'Content-Encoding: aes128gcm\0', 16), hk(ikm, salt, 'Content-Encoding: nonce\0', 12));
  const ct = Buffer.concat([c.update(Buffer.concat([Buffer.from(text), Buffer.from([2])])), c.final(), c.getAuthTag()]), rs = Buffer.alloc(4); rs.writeUInt32BE(4096);
  return Buffer.concat([salt, rs, Buffer.from([me.length]), me, ct]);
}
const OK = E.PUSH_TEST ? /^http:\/\/127\.0\.0\.1/ : /^https:\/\/(fcm\.googleapis\.com|web\.push\.apple\.com|[a-z0-9.-]+\.push\.services\.mozilla\.com|[a-z0-9.-]+\.notify\.windows\.com)\//;
let pushed = 0, phones = 0;
cx.PUSH_ = (t, x) => {
  const sk = String(cx.CFG_.beat || '').split('/').pop(); if (!/^[a-z0-9]{32,}$/i.test(sk)) return 0;
  const r = call('fetch', { url: BASE + 'feed/push' + sk + 'push' }); if (r.code !== 200) return 0;
  const o = JSON.parse(JSON.parse(r.text).fields.j.stringValue), now = Clock.now(); if ((o.quiet || []).some(([a, b]) => now >= a && now < b)) return 0;
  const L = (o.subs || []).filter(e => o.kx?.[e] && OK.test(e)); phones = L.length; const key = crypto.createPrivateKey({ format: 'jwk', key: { kty: 'EC', crv: 'P-256', x: o.k.x, y: o.k.y, d: o.k.d } });
  const pub = Buffer.concat([Buffer.from([4]), u64(o.k.x), u64(o.k.y)]).toString('base64url'), b = v => Buffer.from(JSON.stringify(v)).toString('base64url'); let n = 0;
  for (const e of L) try {
    const h = b({ typ: 'JWT', alg: 'ES256' }) + '.' + b({ aud: new URL(e).origin, exp: Math.floor(Date.now() / 1000) + 36000, sub: 'https://@@DOMAIN@@' });
    const jwt = h + '.' + crypto.sign('sha256', Buffer.from(h), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url');
    const q = call('fetch', { url: e, method: 'POST', headers: { TTL: '43200', Urgency: 'high', 'Content-Encoding': 'aes128gcm', 'content-type': 'application/octet-stream', Authorization: `vapid t=${jwt}, k=${pub}` }, body: seal(JSON.stringify({ t, x, i: now }), u64(o.kx[e][0]), u64(o.kx[e][1])) });
    if (q.code >= 200 && q.code < 300) n++; else console.log('התראה לא התקבלה: ' + q.code);
  } catch { console.log('התראה לא נשלחה'); }
  pushed += n; return n;
};
vm.createContext(cx);
vm.runInContext(fs.readFileSync(new URL('./kod.js', import.meta.url), 'utf8') + ';CFG.base=' + JSON.stringify(BASE) + ';globalThis.CFG_=CFG;globalThis.go={tick,test(){conf_();const b=next_();sendTo_([me_()],build_(b[0],b[1]))},sum(){conf_();sendTo_([me_()],sum_(today_()))}}', cx);
// גיבוי שבועי מלא לתיבה של המלון. אותו מבנה כמו ״שמור קובץ גיבוי״, ולכן אפשר לטעון אותו בלוח
const doc = p => { const r = call('fetch', { url: BASE + p }); if (r.code === 404) return null; if (r.code !== 200) throw new Error('הגיבוי נכשל: ' + r.code); return JSON.parse(r.text).fields; };
function backup() {
  vm.runInContext('conf_()', cx); const C = cx.CFG_, j = k => { const f = doc('board/' + k); return f ? JSON.parse(f.j.stringValue) : null; };
  const v = C.bk?.v || { mailJobs: C.jobs, watch: C.watch, mailNote: C.note, mailKs: C.ks };
  const settings = { ...j('rest'), ...j('data'), ...v, screens: j('screens'), events: j('events'), groups: j('groups'), yahr: [0, 1, 2, 3].flatMap(i => j('yahr' + i) || []) };
  if (!settings.screens?.length || !settings.events || !settings.groups) throw new Error('הגיבוי נכשל: חסרים נתונים');
  settings.mailJobs = (settings.mailJobs || []).filter(x => !x.now);
  const media = {}; let size = 0, skip = 0;
  for (const id of new Set(JSON.stringify(settings).match(/a:f[a-z0-9]{20}/g) || [])) {
    const m = doc('files/' + id.slice(2)); if (!m) { skip++; continue; } const n = +m.s.integerValue; if (size + n > 12e6) { skip++; continue; } size += n;
    const L = []; for (let i = 0; i < +m.n.integerValue; i++) L.push(Buffer.from(doc('files/' + id.slice(2) + '/c/' + i).b.bytesValue, 'base64'));
    media[id] = 'data:' + m.t.stringValue + ';base64,' + Buffer.concat(L).toString('base64');
  }
  const people = C.bk?.p || (C.people || []).map(m => ({ n: '', m })), p = pt(Clock.now()), d = `${p.year}-${p2(p.month)}-${p2(p.day)}`;
  call('mail', { to: USER, from: { name: C.shul, address: USER }, subject: `גיבוי הלוח, ${+p.day}.${+p.month}.${p.year}`,
    text: `מצורף גיבוי מלא של הלוח: ${settings.events.length} שורות זמנים, ${settings.groups.length} לוחות חגים, ${(settings.notes || []).length} הודעות, ${Object.keys(media).length} תמונות וקבצים ו-${people.length} אורחים.${skip ? `\n${skip} קבצים לא נכנסו, כי הם גדולים מדי או כבר נמחקו.` : ''}\n\nלשחזור: בלוח, הגדרות, גיבויים, לשחזר מקובץ.\nיש בקובץ כתובות של אורחים, לכן לא מעבירים אותו לאחרים.`,
    attachments: [{ filename: `shr-backup-${d}.json`, content: JSON.stringify({ settings, media, people }), contentType: 'application/json' }] }); sent++;
}
cx.go.backup = backup;
cx.go.push = () => { vm.runInContext("conf_();PUSH_('התראת ניסיון: מסך כבוי','כך תיראה ההתראה כשהמסך במלון כבה. עכשיו הכול בסדר.')", cx); if (!phones) console.log('עוד אין טלפון מוכן. פותחים את ההגדרות בטלפון פעם אחת'); };
// פעם בשבוע, ביום חול ובשעות היום
const weekly = () => { const [a, holy, eve] = vm.runInContext('conf_();(()=>{const a=today_();return[a,C.info(a,CFG.il).holy,C.info(a+1,CFG.il).holy]})()', cx), h = +pt(Clock.now()).hour; if (holy || h < 9 || h > 21 || eve && h > 12 || a - (+P.bak || 0) < 7) return; backup(); P.bak = String(a); keep(); };

let bad = 0;
try {
  if (!P.since) { P.since = String(Clock.now()); keep(); }
  const e0 = P.err; cx.go[MODE](); if (P.err !== e0) { bad = 1; console.log('הייתה תקלה. הפרטים נשלחו במייל למלון.'); }
  if (MODE === 'tick') weekly(); else vm.runInContext('ping_()', cx);
} catch (e) { bad = 1; const t = String(e.message || e); console.log(/535|534|Invalid login|Username and Password/i.test(t) ? 'Gmail דחה את הכניסה. בודקים את GMAIL_APP_PASSWORD.' : 'תקלה: ' + t.replace(/\S+@\S+/g, '***').replaceAll(KEY, '***').slice(0, 160)); }
console.log('נשלחו ' + sent + ' מיילים, ' + pushed + ' התראות לטלפון');
// בריצה אוטומטית: הודעת כישלון אחת ביום, ולא כל 10 דקות
if (bad && MODE === 'tick') { const d = new Date(Clock.now()).toISOString().slice(0, 10); if (P.fday === d) bad = 0; else try { P.fday = d; keep(); } catch { } }
try { call('end'); } catch { }
await wk.terminate(); process.exit(bad);
