// חיבור הלוח ל-Firebase. מממש את אותם שירותים שהלוח מכיר: db, user, assets, downloads
import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, signInAnonymously, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, memoryLocalCache, doc, collection, getDoc, getDocFromServer, setDoc, deleteDoc, onSnapshot, writeBatch, Bytes, query, orderBy, limit, getDocs, documentId, startAt, endAt } from 'firebase/firestore';

const CFG = window.FB || {};
const PRIV = ['mailJobs', 'mailNote', 'mailSheet', 'watch', 'mailHour', 'mailKs'];
const DATA = ['notes', 'zt', 'names', 'sel', 'until', 'cal'];
const SK = 'shr-screen';
// /1 הוא המסך הדיגיטלי: תצוגה בלבד, בלי כניסה ובלי שום אפשרות לערוך
const SCR = window.SCR = /^\/1(\/|$)/.test(location.pathname);
// /2 הוא הדף של עוזר המנהל: עריכת נתונים בלבד, בלי עיצוב
window.LIM = /^\/2(\/|$)/.test(location.pathname);
let key = '';
// קישור המנהל וקישור העוזר: המפתח נמצא אחרי הסולמית, ולכן לא נשלח לשרת של האתר
const LK = ['shr-k1', 'shr-k2'], ls = { get(k) { try { return localStorage.getItem(k) || ''; } catch { return ''; } }, set(k, v) { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch { } } };
// החשבון הראשי מתנתק אחרי 5 דקות בלי פעולה, גם אם הדף נסגר בינתיים
let memT = 0, memOnly = false;
const IDLE = 3e5, ACT = 'shr-act', actAt = () => +ls.get(ACT) || (memOnly ? memT : 0), act = () => { memT = Date.now(); ls.set(ACT, String(memT)); memOnly = !ls.get(ACT); }, stale = () => { const t = actAt(); return t > 0 && Date.now() - t >= IDLE; };
const inUrl = () => (/^#k=([a-z0-9]{40})$/.exec(location.hash) || [])[1] || '', here = LK[+window.LIM];
let K = '', SES = '';
if (!SCR) {
  if (inUrl()) { ls.set(here, inUrl()); ls.set(ACT, ''); }
  // כניסה להגדרות מתוך המסך של המלון: רק לחלון הזה, ובסוף חוזרים למסך
  try { SES = sessionStorage.getItem('shr-ks') || ''; } catch { }
  K = inUrl() || SES || ls.get(here) || ls.get(LK[1 - window.LIM]);
  addEventListener('hashchange', () => { if (inUrl() && inUrl() !== K) location.reload(); });
}
try {
  const q = new URLSearchParams(location.search).get('masach');
  if (q && /^[\w-]{20,60}$/.test(q)) { localStorage.setItem(SK, q); if (!SCR) localStorage.setItem('shr-dev', 'screen'); history.replaceState(null, '', location.pathname); }
  key = localStorage.getItem(SK) || '';
} catch { }

window.CLOUD = true;
// קוד מנהל: מהקוד נגזר המפתח של קישור המנהל (PBKDF2). השרת הוא שבודק אותו, והקוד עצמו לא נשמר בשום מקום
const derive = async c => {
  const e = new TextEncoder(), k = await crypto.subtle.importKey('raw', e.encode(c.normalize('NFC').trim()), 'PBKDF2', false, ['deriveBits']);
  const z = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: e.encode('@@PROJECT@@/gabbai/1'), iterations: 600000 }, k, 320));
  return Array.from(z, x => 'abcdefghijkmnpqrstuvwxyz23456789'[x % 32]).join('');
};
// טביעת אצבע של מפתח: מזהה מי שמר, בלי לגלות את המפתח
const tag = async k => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('who/' + k))).slice(0, 8), x => x.toString(16).padStart(2, '0')).join('');
// מספר בין 1 ל-999 שמתאר את מה ששמור. המסך שולח אותו בתוך סימן החיים, וכך רואים אם הוא מעודכן
const sum = L => { let a = 7; for (const t of L) for (let i = 0; i < t.length; i++) a = Math.imul(a ^ t.charCodeAt(i), 16777619) >>> 0; return a % 999 + 1; };
const rnd = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), x => 'abcdefghijkmnpqrstuvwxyz23456789'[x % 32]).join('');
const api = window.claude = { keys: {}, scrLink: '', links: {}, use: async () => null, feed: async () => { }, renew: async () => { } };

if (CFG.projectId) {
  const app = initializeApp(CFG), auth = getAuth(app);
  let fs; try { fs = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) }); } catch { fs = initializeFirestore(app, { localCache: memoryLocalCache() }); }
  const D = p => doc(fs, p);
  let role = '';
  // מתי הלוח קיבל לאחרונה אישור מהשרת שהוא מעודכן
  const sync = api.sync = { on: false, at: +ls.get('shr-sync') || 0 };
  const synced = on => { sync.on = on; if (on) { sync.at = Date.now(); ls.set('shr-sync', String(sync.at)); } };
  setInterval(() => { if (sync.on) synced(navigator.onLine !== false); }, 6e4);
  const rest = `https://firestore.googleapis.com/v1/projects/${CFG.projectId}/databases/(default)/documents/`;

  const keys = async () => {
    let s = await getDoc(D('priv/keys'));
    if (!s.exists()) { await setDoc(D('priv/keys'), { screen: rnd(32), mail: rnd(40) }); s = await getDoc(D('priv/keys')); }
    let k = s.data();
    if (!k.gabbai || !k.helper || !k.art) { k = { gabbai: rnd(40), helper: rnd(40), art: rnd(40), ...k }; await setDoc(D('priv/keys'), k); }
    api.links = { gabbai: location.origin + '/#k=' + k.gabbai, helper: location.origin + '/2/#k=' + k.helper, art: location.origin + '/4/#k=' + k.art };
    api.hc = !!k.hc; api.boss = !!api.main || K === k.gabbai; api.names = { ...k.un, main: 'המנהל הראשי', [await tag(k.gabbai)]: 'המנהל הראשי', [await tag(k.helper)]: 'עוזר, דרך הקישור' }; for (const [q, x] of Object.entries(k.u || {})) api.names[await tag(q)] = x.n; api.users = Object.entries(k.u || {}).map(([id, x]) => ({ id, n: x.n, r: x.r })).sort((a, b) => a.n < b.n ? -1 : 1);
    api.scrLink = location.origin + '/1/?masach=' + k.screen;
    api.keys = { screen: k.screen, mail: k.mail, base: rest, feed: rest + 'feed/' + k.mail, evt: rest + 'evt/' + k.screen + '/l', board: rest + 'board/', beat: rest + 'beat/' + k.screen, ping: rest + 'beat/' + k.mail };
  };
  // הכניסה הראשונה קובעת מי המנהל. אחריה אי אפשר לשנות את זה מהאתר
  const claim = async u => {
    if (!confirm('עוד לא נקבע מי מנהל את הלוח.\nלקבוע את ' + u.email + ' כמנהל?')) return false;
    await setDoc(D('roles/owner'), { uid: u.uid });
    const s = await fetch('/seed.json').then(r => r.json()), b = writeBatch(fs);
    for (const id in s) b.set(D('board/' + id), { j: s[id] });
    await b.commit(); return true;
  };
  const wait = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no({ code: 'timeout' }), ms))]);
  const out = async () => {
    ls.set(ACT, '');
    if (SES) { try { sessionStorage.removeItem('shr-ks'); if (auth.currentUser) await wait(deleteDoc(D('sess/' + auth.currentUser.uid)), 3e3); } catch { } ls.set('shr-in', ''); location.replace('/1/'); return; }
     for (const k of [...LK, 'shr-in']) ls.set(k, ''); await signOut(auth); history.replaceState(null, '', location.pathname); location.reload(); };
  const bye = () => { window.__bye = true; try { sessionStorage.setItem('shr-bye', '1'); } catch { } };
  // דקה לפני הניתוק מופיעה אזהרה. כל נגיעה בדף משאירה מחובר
  const idle5 = () => {
    let box = null, off = false, lastSet = 0;
    const hide = () => { box?.remove(); box = null; };
    const go = async () => { if (off) return; off = true; hide(); window.__keep?.(); bye(); try { await out(); } catch { location.reload(); } };
    const touch = () => { if (off) return; if (stale()) return go(); if (box || Date.now() - lastSet > 2e3) { lastSet = Date.now(); act(); if (box) setTimeout(hide, 450); } };
    const tick = () => {
      if (off) return; const t = actAt(); if (!t) return go(); const left = IDLE - (Date.now() - t);
      if (left <= 0) return go(); if (left > 6e4) { if (box) setTimeout(hide, 450); return; }
      if (!box) {
        box = document.createElement('div'); box.id = 'idle5'; box.dir = 'rtl'; box.setAttribute('role', 'alertdialog'); box.setAttribute('aria-label', 'ניתוק אוטומטי');
        box.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#1b2340b3;display:grid;place-items:center;padding:20px;font:500 20px/1.45 Heebo,Arial,sans-serif;color:#22304f';
        box.innerHTML = '<div style="background:#fff;border-radius:18px;padding:28px 24px;width:min(420px,100%);box-sizing:border-box;display:grid;gap:14px;text-align:center"><b style="font-size:26px"></b><span></span><button type="button" style="font:inherit;font-weight:700;border:0;border-radius:12px;padding:13px;background:#1f7a48;color:#fff;cursor:pointer">להישאר מחובר</button></div>';
        box.querySelector('span').textContent = 'לא הייתה פעולה כמה דקות.' + (window.__keep?.() ? ' יש שינויים שלא נשמרו.' : ''); document.body.append(box);
      }
      box.querySelector('b').textContent = 'מתנתקים בעוד ' + Math.ceil(left / 1e3) + ' שניות';
    };
    for (const x of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'input']) addEventListener(x, touch, { capture: true, passive: true });
    addEventListener('scroll', () => { if (!box) touch(); }, { capture: true, passive: true });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); }); addEventListener('pageshow', tick);
    act(); setInterval(tick, 1e3);
  };
  const enter = async u => {
    if (u && !u.isAnonymous) {
      let o = await getDoc(D('roles/owner'));
      if (!o.exists()) { o = await getDocFromServer(D('roles/owner')); if (!o.exists() && await claim(u)) o = await getDoc(D('roles/owner')); }
      if (o.exists() && o.data().uid === u.uid) { api.main = true; await keys(); return ['owner', u]; }
    }
    if (!K) return ['view', u];
    if (u && !u.isAnonymous) { await signOut(auth); u = null; }
    u ??= (await wait(signInAnonymously(auth), 15e3)).user;
    let c = {}; try { c = JSON.parse(ls.get('shr-in') || '{}'); } catch { }
    const tag = u.uid + '|' + K; let ro = c.tag === tag ? c.ro : '';
    if (ro) getDocFromServer(D('sess/' + u.uid)).catch(e => { if (e.code === 'permission-denied') { ls.set('shr-in', ''); location.reload(); } });
    else {
      await wait(setDoc(D('sess/' + u.uid), { k: K }), 15e3);
      try { await getDocFromServer(D('priv/keys')); ro = 'owner'; } catch (e) { if (e.code !== 'permission-denied') throw e; ro = 'helper'; }
      ls.set('shr-in', JSON.stringify({ tag, ro }));
    }
    if (ro === 'owner') await keys();
    // המפתח נשמר במכשיר ויורד משורת הכתובת, כדי שלא יצולם ולא יישלח בטעות
    if (ls.get(here) === K) history.replaceState(null, '', location.pathname);
    return [ro, u];
  };
  let why = '';
  const ready = new Promise(ok => {
    let first = true;
    onAuthStateChanged(auth, async u => {
      if (!first) return; first = false;
      if (!SCR && window.top === window && stale()) { bye(); return out(); }
      if (SCR) u = null; else try { [role, u] = await enter(u); } catch (e) {
        console.warn('enter', e?.code || e); role = 'view'; u = null;
        why = /operation-not-allowed|admin-restricted|configuration-not-found/.test(e?.code) ? 'הכניסה בקישור עוד לא הופעלה.' : e?.code === 'permission-denied' ? window.LIM ? 'הקישור הזה כבר לא בתוקף. בקשו מהמנהל קישור חדש.' : 'הקוד או הקישור השתנו. צריך להיכנס מחדש.' : 'אין חיבור כרגע. נסו לרענן את הדף.';
      }
      api.role = role;
      // מחכים שהעובד ברקע יגיש קבצים, אחרת תמונות שהועלו לא ייטענו בפתיחה הראשונה
      const sw = navigator.serviceWorker; if (sw && !sw.controller) await Promise.race([new Promise(r => sw.addEventListener('controllerchange', r, { once: true })), new Promise(r => setTimeout(r, 4000))]);
      ok(); bar(u);
    });
  });

  // שדות פרטיים (דיוור והתראות) נשמרים במסמך שרק המנהל קורא
  const put = async (path, d) => {
    if (path === 'board/rest') {
      const r = JSON.parse(d.j), o = Object.keys(r), p = {};
      for (const k of PRIV) if (k in r) { p[k] = r[k]; delete r[k]; }
      const t = {}; for (const k of DATA) if (k in r) { t[k] = r[k]; delete r[k]; }
      if (role !== 'owner') return setDoc(D('board/data'), { j: JSON.stringify(t) });
      const b = writeBatch(fs); b.set(D('board/rest'), { j: JSON.stringify(r) }); b.set(D('board/data'), { j: JSON.stringify(t) }); b.set(D('priv/rest'), { j: JSON.stringify(p), o }); return b.commit();
    }
    if (path === 'beat/screen') { if (window.top !== window) return; d = { t: Math.floor(d.t / 1e3) * 1e3 + (api.sumv || 0) }; const k = key || api.keys.screen; if (k) return setDoc(D('beat/' + k), d); return; }
    return setDoc(D(path), d);
  };
  const merge = (r, t, p) => { const a = { ...JSON.parse(r), ...(t ? JSON.parse(t) : {}) }; if (!p) return JSON.stringify(a); const b = JSON.parse(p.j), o = {}; for (const k of p.o) { if (k in b) o[k] = b[k]; else if (k in a) o[k] = a[k]; } for (const k in a) if (!(k in o)) o[k] = a[k]; return JSON.stringify(o); };
  const wrap = (id, d) => ({ id, exists: true, data: () => d });
  const db = {
    doc: p => ({ get: async () => { const s = await getDoc(D(p)); return { exists: s.exists(), metadata: s.metadata, data: () => s.data() }; }, set: d => put(p, d), delete: () => deleteDoc(D(p)) }),
    collection: c => ({
      onSnapshot(ok, er) {
        if (c === 'board') {
          const own = role === 'owner'; let q, p, pc = own, seen = !own;
          let w; const go = () => { clearTimeout(w); w = setTimeout(emit, 40); }, emit = () => { if (!q || !seen) return; if (!q.metadata.fromCache) { const n = sum(q.docs.filter(d => d.id !== 'cmd').sort((a, b) => a.id < b.id ? -1 : 1).map(d => d.id + (d.data().j || ''))), was = api.sumv; api.sumv = n; if (SCR && was && was !== n) setTimeout(() => put('beat/screen', { t: Date.now() })?.catch(() => { }), 4e3); onCmd(q.docs.find(d => d.id === 'cmd')?.data().j); } ok({ metadata: { fromCache: q.metadata.fromCache || pc }, docs: q.docs.filter(d => d.id !== 'data' && d.id !== 'cmd').map(d => wrap(d.id, d.id === 'rest' ? { j: merge(d.data().j, q.docs.find(x => x.id === 'data')?.data().j, p) } : d.data())) }); };
          const a = onSnapshot(collection(fs, 'board'), { includeMetadataChanges: true }, s => { synced(!s.metadata.fromCache); if (s.metadata.hasPendingWrites) return; q = s; go(); }, e => { synced(false); er?.(e); });
          const b = !own ? () => { } : onSnapshot(D('priv/rest'), { includeMetadataChanges: true }, s => { if (s.metadata.hasPendingWrites) return; p = s.data(); pc = s.metadata.fromCache; seen = true; go(); }, er);
          return () => { a(); b(); };
        }
        if (c === 'beat') {
          const v = {}, go = () => ok({ metadata: {}, docs: Object.entries(v).map(([i, d]) => wrap(i, d)) });
          const U = ['screen', 'mail'].map(n => api.keys[n] ? onSnapshot(D('beat/' + api.keys[n]), s => { if (s.exists()) { v[n] = s.data(); go(); } }, er) : () => { });
          return () => U.forEach(f => f());
        }
        return onSnapshot(collection(fs, c), { includeMetadataChanges: true }, s => ok({ metadata: s.metadata, docs: s.docs.filter(d => c !== 'backup' || !d.id.startsWith('c_')).map(d => wrap(d.id, d.data())) }), er);
      }
    })
  };
  // קבצים נשמרים בחלקים בתוך מסד הנתונים, כדי שלא יידרש מסלול בתשלום
  const CH = 7e5;
  const assets = { async upload(f, cb) {
    if (f.size > (/^video\//.test(f.type) ? 6e7 : 15e6)) throw new Error('הקובץ גדול מדי');
    const id = 'f' + rnd(20), z = new Uint8Array(await f.arrayBuffer()), n = Math.ceil(z.length / CH);
    for (let i = 0; i < n; i++) { const go = () => setDoc(D(`files/${id}/c/${i}`), { b: Bytes.fromUint8Array(z.subarray(i * CH, (i + 1) * CH)) }); await go().catch(async e => { if (e?.code === 'permission-denied') throw e; await new Promise(r => setTimeout(r, 3e3)); return go(); }); cb?.((i + 1) / n); }
    await setDoc(D('files/' + id), { n, s: z.length, t: f.type || 'application/octet-stream' }); return { id };
  },
  // מחיקת קובץ שהוסר: קודם החלקים ואז הרשומה
  async remove(id) { const s = await getDoc(D('files/' + id)); if (!s.exists()) return; for (let i = 0; i < s.data().n; i++) await deleteDoc(D(`files/${id}/c/${i}`)); await deleteDoc(D('files/' + id)); try { await (await caches.open('shr-files-1')).delete('/f/' + id); } catch { } } };
  const user = { canEdit: async () => role === 'owner' || role === 'helper', isOwner: async () => role === 'owner' };
  const downloads = { async save({ filename, data }) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = filename; a.click(); } };
  api.use = async n => { await ready; return { db, user, downloads, assets: role === 'owner' || role === 'helper' ? assets : null }[n] ?? null; };
  api.feed = j => role === 'owner' ? setDoc(D('feed/' + api.keys.mail), { j: JSON.stringify({ ...JSON.parse(j), beat: api.keys.beat, evt: api.keys.evt }) }) : Promise.resolve();
  // החלפת קישור: הקישור הקודם מפסיק לעבוד מיד בכל המכשירים
  // משתמשים נוספים: לכל אחד שם, תפקיד וקוד משלו. נשמר רק המפתח שנגזר מהקוד
  const users = async (f, un = {}) => { const s = await getDocFromServer(D('priv/keys')), k = s.data(), u = { ...k.u }; f(u, k); await setDoc(D('priv/keys'), { ...k, u, un: { ...k.un, ...un } }); await keys(); };
  api.addUser = async (n, r, c) => { const v = await derive(c); await users((u, k) => { if (u[v] || [k.gabbai, k.helper, k.art].includes(v)) throw { code: 'taken' }; if (Object.keys(u).length >= 30) throw { code: 'many' }; u[v] = { n, r }; }, { [await tag(v)]: n }); };
  api.delUser = id => users(u => { delete u[id]; });
  // מי שינה מה: נשמר באוסף הגיבויים, שהעוזר יכול רק להוסיף אליו והמנהל קורא
  api.me = async () => api.main ? 'main' : K ? tag(K) : '';
  const cid = t => 'c_' + t.toString(36).padStart(9, '0');
  api.chg = cb => {
    if (role !== 'owner') return null; const old = Date.now() - 60 * 864e5;
    getDocs(query(collection(fs, 'backup'), orderBy(documentId()), startAt('c_'), endAt(cid(old)), limit(200))).then(q => q.docs.forEach(d => deleteDoc(D('backup/' + d.id)).catch(() => { }))).catch(() => { });
    return onSnapshot(query(collection(fs, 'backup'), orderBy(documentId()), startAt(cid(old)), endAt('c_~')), q => cb(q.docs.map(d => ({ id: d.id, ...d.data() }))), () => cb([]));
  };
  // בקשה מהמנהל למסך: לרענן, או להפעיל מחדש
  api.cmd = (k, h) => setDoc(D('board/cmd'), { j: JSON.stringify({ t: Date.now(), do: k, ...h && { h } }) });
  let cmdT = null;
  const reload = async () => { try { const g = await navigator.serviceWorker?.getRegistration(); await Promise.race([g?.update(), new Promise(r => setTimeout(r, 5e3))]); } catch { } setTimeout(() => location.reload(), 2500); };
  const onCmd = j => {
    if (!SCR || window.top !== window) return; let o = { t: 0 }; try { o = JSON.parse(j); } catch { }
    if (cmdT === null || o.t <= cmdT) { cmdT ??= o.t; return; }
    cmdT = o.t; if (o.do === 'reload') reload(); else if (o.do === 'restart') setTimeout(reload, 75e3);
  };
  // התראות קופצות: המפתח ורשימת המכשירים נשמרים במסמך שרק המחשב של המסך יודע את שמו, והוא זה ששולח
  const PD = () => D('feed/push' + api.keys.screen + 'push'), b64 = b => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const b2u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const pcan = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const pget = async () => { const s = await getDocFromServer(PD()); return s.exists() ? JSON.parse(s.data().j) : null; }, pput = o => setDoc(PD(), { j: JSON.stringify(o) });
  const raw = k => new Uint8Array([4, ...b2u(k.x), ...b2u(k.y)]);
  // כתובת הרישום, כדי שההתראה תוכל לומר מה קרה
  const pmem = async () => { const c = await caches.open('cfg-1'); await c.put('/push-cfg', new Response(JSON.stringify({ evt: api.keys.evt, cmd: api.keys.board + 'cmd' }))); if (!await c.match('/push-seen')) await c.put('/push-seen', new Response(String(Date.now()))); };
  // מפתחות ההצפנה של הטלפון, כדי שהודעה עם נוסח תוכל להגיע גם כשהמחשב של המסך כבוי
  const pkx = (o, p) => { const j = p.toJSON?.().keys; if (!j?.p256dh || !j.auth) return false; const k = {}; for (const e of o.subs) if (o.kx?.[e]) k[e] = o.kx[e]; const was = JSON.stringify(k[p.endpoint]); k[p.endpoint] = [j.p256dh, j.auth]; o.kx = k; return was !== JSON.stringify(k[p.endpoint]); };
  api.push = {
    async state(quiet) {
      const o = await pget(), n = o?.subs.length || 0; if (o && JSON.stringify(o.quiet) !== JSON.stringify(quiet)) await pput({ ...o, quiet });
      if (!pcan()) return { s: 'no', n }; if (Notification.permission === 'denied') return { s: 'deny', n };
      const g = await navigator.serviceWorker.getRegistration(), p = await g?.pushManager.getSubscription(), on = !!p && !!o?.subs.includes(p.endpoint); if (on) { await pmem(); if (pkx(o, p)) await pput({ ...o, quiet }); } return { s: on ? 'on' : 'off', n };
    },
    async on(quiet) {
      if (!pcan()) return { s: 'no' }; if (await Notification.requestPermission() !== 'granted') return { s: Notification.permission === 'denied' ? 'deny' : 'off' };
      const g = await navigator.serviceWorker.ready; let o = await pget();
      if (!o) { const { x, y, d } = await crypto.subtle.exportKey('jwk', (await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign'])).privateKey); o = { k: { x, y, d }, subs: [] }; }
      const old = await g.pushManager.getSubscription(); if (old && !o.subs.includes(old.endpoint)) await old.unsubscribe();
      const p = await g.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: raw(o.k) }); await pmem();
      o.subs = [...new Set([...o.subs, p.endpoint])].slice(-12); o.quiet = quiet; pkx(o, p); await pput(o); return { s: 'on', n: o.subs.length };
    },
    async off() {
      const g = await navigator.serviceWorker.getRegistration(), p = await g?.pushManager.getSubscription(), o = await pget(); if (o && p) { o.subs = o.subs.filter(e => e !== p.endpoint); await pput(o); }
      await p?.unsubscribe(); return { s: 'off', n: o?.subs.length || 0 };
    },
  };
  // התראות לאורחים: הם נרשמים לבד, המנהל כותב, והמחשב של המסך שולח
  const CP = () => D('feed/cast' + api.keys.screen + 'cast'), CB = () => D('board/cast'), okEnd = e => /^https:\/\/(fcm\.googleapis\.com|web\.push\.apple\.com|[a-z0-9.-]+\.push\.services\.mozilla\.com|[a-z0-9.-]+\.notify\.windows\.com)\//.test(e);
  const subs = async () => (await getDocs(query(collection(fs, 'subs'), limit(3000)))).docs.map(d => d.data().e).filter(e => typeof e === 'string' && okEnd(e));
  const cpub = async () => { const s = await getDocFromServer(CB()); return s.exists() ? JSON.parse(s.data().j) : null; };
  api.cast = {
    async state() { let n; try { n = (await subs()).length; } catch (e) { return { s: e?.code === 'permission-denied' ? 'rules' : 'err', n: 0 }; } const c = await cpub(); return { s: c?.on ? 'on' : 'off', n, last: c?.t ? { t: c.t, x: c.x } : null }; },
    async on(on) {
      const s = await getDocFromServer(CP()); let o = s.exists() ? JSON.parse(s.data().j) : null;
      if (!o) { const { x, y, d } = await crypto.subtle.exportKey('jwk', (await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign'])).privateKey); o = { k: { x, y, d }, subs: [], quiet: [] }; await setDoc(CP(), { j: JSON.stringify(o) }); }
      const c = await cpub(); await setDoc(CB(), { j: JSON.stringify({ t: 0, x: '', ...c, on, p: b64(raw(o.k)) }) }); return this.state();
    },
    async send(x, quiet) {
      const o = JSON.parse((await getDocFromServer(CP())).data().j), c = await cpub(), l = [...new Set(await subs())], t = Date.now();
      await setDoc(CP(), { j: JSON.stringify({ k: o.k, subs: l, quiet }) }); await setDoc(CB(), { j: JSON.stringify({ ...c, t, x }) }); await setDoc(D('board/cmd'), { j: JSON.stringify({ t, do: 'cast' }) }); return { t, n: l.length };
    },
    async ack(t) { const s = await getDocFromServer(D('ack/' + api.keys.screen)); const d = s.exists() ? s.data() : null; return d?.t === t ? d.v : null; },
  };
  // מי נגע במסך
  const EV = () => collection(fs, 'evt/' + api.keys.screen + '/l');
  api.log = cb => role === 'owner' && api.keys.screen ? onSnapshot(query(EV(), orderBy('t', 'desc'), limit(60)), q => cb(q.docs.map(d => d.data())), () => cb(null)) : null;
  api.logClear = async () => { const q = await getDocs(query(EV(), limit(400))), b = writeBatch(fs); q.docs.forEach(d => b.delete(D('evt/' + api.keys.screen + '/l/' + d.id))); await b.commit(); };
  const seen = {}, note = w => { if (!SCR || !key || window.top !== window || Date.now() - (seen[w] || 0) < 3e4) return; const t = seen[w] = Date.now(); setDoc(D('evt/' + key + '/l/' + t + rnd(5)), { t, w }).catch(() => { }); };
  api.setCode = async c => api.renew('gabbai', await derive(c));
  api.renew = async (w, v) => {
    const s = await getDocFromServer(D('priv/keys')), k = { ...s.data(), [w]: v || rnd(40) }; if (w !== 'art') k.un = { ...k.un, [await tag(s.data()[w])]: w === 'gabbai' ? 'המנהל הראשי' : 'עוזר, דרך הקישור' }; if (w === 'gabbai') k.hc = !!v; await setDoc(D('priv/keys'), k);
    if (w === 'gabbai' && !api.main) { K = k.gabbai; ls.set(here, K); await setDoc(D('sess/' + auth.currentUser.uid), { k: K }); ls.set('shr-in', JSON.stringify({ tag: auth.currentUser.uid + '|' + K, ro: 'owner' })); }
    await keys();
  };

  // הכניסה: קוד של המנהל הראשי או של משתמש שהוא הוסיף. נפתחת מעל המסך ב-F11 או בלחיצה כפולה
  let boxT;
  const lock = () => {
    if (document.getElementById('lock')) return;
    const w = document.createElement('div'); w.id = 'lock'; w.dir = 'rtl';
    const el = (t, x, c) => { const e = document.createElement(t); if (x) e.textContent = x; if (c) e.className = c; return e; };
    const shut = () => { clearTimeout(boxT); w.remove(); }, idle = () => { clearTimeout(boxT); boxT = setTimeout(shut, 6e4); };
    const c = document.createElement('style'); c.textContent = '#lock{position:fixed;inset:0;z-index:2147483000;background:#1b2340b3;display:grid;place-items:center;overflow:auto;padding:20px;font:500 19px/1.45 Heebo,Arial,sans-serif;color:#22304f;cursor:default;user-select:auto;-webkit-user-select:auto}#lock form{background:#fff;border-top:5px solid #c39a5a;border-radius:8px 34px 8px 34px;padding:28px 24px;width:min(420px,100%);display:grid;gap:14px;text-align:center;box-shadow:0 20px 60px #0006}#lock h1{margin:0;font-size:29px;line-height:1.2}#lock p{margin:0}#lock label{display:grid;gap:4px;text-align:right}#lock input{font:inherit;font-size:24px;text-align:center;border:2px solid #cfd5e3;border-radius:12px;padding:10px;width:100%;box-sizing:border-box}#lock button{font:inherit;font-weight:700;font-size:21px;border:0;border-radius:12px;padding:12px;cursor:pointer;background:#1f7a48;color:#fff}#lock button.alt_{background:#e9ecf5;color:#22304f}#lock button.g{background:none;color:#3d4a75;font-size:17px;font-weight:500;text-decoration:underline;padding:6px}#lock button:disabled{opacity:.6}#lock .e{color:#a3201a;min-height:27px}#lock .two{display:grid;grid-template-columns:1fr 1fr;gap:10px}#lock :focus-visible{outline:4px solid #ffb84d;outline-offset:2px}'; w.append(c);
    const f = el('form'), e = el('p', why, 'e'); e.setAttribute('role', 'alert'); why = '';
    const l = el('label', 'קוד'), i = el('input'), b = el('button', 'כניסה'), g = el('button', 'כניסה עם חשבון המנהל הראשי', 'g'), x = el('button', 'חזרה למסך', 'alt_'), z = el('button', 'מסך מלא', 'alt_'), two = el('div', '', 'two');
    i.type = 'password'; i.autocomplete = SCR ? 'off' : 'current-password'; i.dir = 'ltr'; l.append(i); for (const q of [g, x, z]) q.type = 'button'; let n = 0;
    x.onclick = shut; z.onclick = () => { shut(); document.documentElement.requestFullscreen?.().catch(() => { }); };
    f.append(el('h1', 'כניסה להגדרות'), ...(window.LIM ? [el('p', 'מי שקיבל קישור מהמנהל פותח אותו ונכנס בלי קוד.')] : []), l, b, e);
    if (SCR) f.append(x); else { two.append(x, z); f.append(two); if (!window.LIM) f.append(g); }
    f.oninput = idle; w.onkeydown = q => { if (q.key === 'Escape') shut(); };
    f.onsubmit = async q => {
      q.preventDefault(); const v = i.value; if (v.trim().length < 8) { e.textContent = 'הקוד הוא לפחות 8 תווים.'; return; }
      b.disabled = true; e.textContent = 'בודק…'; clearTimeout(boxT);
      try {
        const k = await derive(v); let y = auth.currentUser; if (y && !y.isAnonymous) { await signOut(auth); y = null; }
        y ??= (await wait(signInAnonymously(auth), 15e3)).user; await wait(setDoc(D('sess/' + y.uid), { k }), 15e3);
        ls.set('shr-in', ''); ls.set(ACT, '');
        if (SCR) { note('in'); await new Promise(q => setTimeout(q, 600)); try { sessionStorage.setItem('shr-ks', k); } catch { } location.replace('/'); }
        else { ls.set(here, k); location.replace(location.pathname); }
      } catch (z) {
        if (z?.code === 'permission-denied') note('bad');
        await new Promise(r => setTimeout(r, Math.min(20, 1 + n++ * 2) * 1e3)); b.disabled = false; i.select(); idle();
        e.textContent = z?.code === 'permission-denied' ? 'הקוד לא נכון.' : /operation-not-allowed|admin-restricted/.test(z?.code) ? 'הכניסה בקוד עוד לא הופעלה.' : 'אין חיבור כרגע. נסו שוב.';
      }
    };
    g.onclick = async () => { g.disabled = true; clearTimeout(boxT); try { const p = new GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); await signInWithPopup(auth, p); ls.set(ACT, ''); location.reload(); } catch (z) { g.disabled = false; if (!/popup-closed|cancelled-popup/.test(z.code)) e.textContent = 'הכניסה לא הצליחה. ' + (z.code || ''); } };
    w.append(f); document.body.append(w); i.focus(); idle();
  };
  api.lock = () => { note('key'); lock(); };
  const bar = u => {
    let scr = false; try { scr = localStorage.getItem('shr-dev') === 'screen'; } catch { }
    if (SCR) return;
    if (role !== 'view' && api.boss && window.top === window) idle5(); else if (window.top === window) ls.set(ACT, '');
    if (role !== 'view') document.getElementById('veil')?.remove();
    if (role !== 'view' && (scr || location.hash === '#masach')) return;
    const go = () => {
      const b = document.createElement('button'); b.id = 'login'; b.className = 'b';
      if (role !== 'view') { b.textContent = SES ? 'חזרה למסך' : 'יציאה'; if (SES) { b.onclick = out; if (api.boss) { document.getElementById('bar').append(b); return; } let t; const again = () => { clearTimeout(t); t = setTimeout(() => { window.__keep?.(); bye(); out(); }, 9e5); }; for (const x of ['pointerdown', 'pointermove', 'keydown']) addEventListener(x, again, true); again(); } else b.onclick = () => confirm('לצאת מהעריכה במכשיר הזה? כדי לחזור צריך ' + (window.LIM ? 'לפתוח שוב את הקישור.' : 'קוד, קישור או חשבון המנהל.')) && out(); document.getElementById('bar').append(b); return; }
      guard(); if (why) lock(); else tip();
    };
    document.readyState === 'loading' ? addEventListener('DOMContentLoaded', go) : go();
  };
}
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => { });

// המסך לצפייה בלבד: הכפתורים מוסתרים, ולחיצות לא עושות כלום. F11 או לחיצה כפולה פותחים את הכניסה
const full = () => document.fullscreenElement || document.documentElement.requestFullscreen?.().catch(() => { });
let last = 0;
const guard = window.__guard ??= (() => { let on = false; return () => {
  if (on) return; on = true;
  const inn = e => e.target?.closest?.('#lock'), stop = e => { if (inn(e)) return false; e.stopImmediatePropagation(); return true; };
  for (const t of ['keyup', 'keypress', 'contextmenu', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'pointermove', 'mousemove', 'dblclick']) window.addEventListener(t, stop, true);
  window.addEventListener('click', e => { if (!stop(e)) return; const t = Date.now(); if (t - last < 550) { last = 0; SCR ? full() : api.lock?.(); } else last = t; }, true);
  window.addEventListener('keydown', e => {
    if (e.key === 'F11') { e.preventDefault(); e.stopImmediatePropagation(); api.lock?.(); return; }
    if (stop(e) && e.key === 'Enter') full();
  }, true);
}; })();
// רמז קטן בדף הראשי, נעלם אחרי כמה שניות
const tip = () => { let by = false; try { by = !!sessionStorage.getItem('shr-bye'); sessionStorage.removeItem('shr-bye'); } catch { } const d = document.createElement('div'); d.textContent = by ? 'התנתקת, כי לא הייתה פעולה 5 דקות. לכניסה: לחיצה כפולה' : 'לכניסה להגדרות: F11, או לחיצה כפולה'; d.style.cssText = 'position:fixed;inset-inline:0;bottom:22px;margin:auto;width:max-content;max-width:92vw;z-index:99999;background:#1b2340e0;color:#fff;font:500 18px/1.4 Heebo,Arial,sans-serif;padding:10px 22px;border-radius:99px;direction:rtl;transition:opacity .6s;pointer-events:none'; document.body.append(d); setTimeout(() => { d.style.opacity = 0; }, by ? 2e4 : 7e3); setTimeout(() => d.remove(), by ? 21e3 : 8e3); };
{
  const c = document.createElement('style'); if (!SCR) c.id = 'veil';
  c.textContent = '.ui,#bar,#login,#try{display:none!important}html,body{overflow:hidden;user-select:none;-webkit-user-select:none' + (SCR ? ';cursor:none' : '') + '}'; document.head.append(c);
  if (SCR) guard();
}
