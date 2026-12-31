// /4: הוספת תמונות רקע ופונטים בלבד. חשבון נפרד מהעריכה, כדי לא להוציא מנהל שפתח את הקישור במכשיר שלו
import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import { initializeFirestore, memoryLocalCache, doc, collection, getDocFromServer, setDoc, onSnapshot, Bytes } from 'firebase/firestore';

const $ = q => document.querySelector(q), m = $('#m'), LK = 'shr-k4', LI = 'shr-in4';
const ls = { get(k) { try { return localStorage.getItem(k) || ''; } catch { return ''; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { } } };
const inUrl = () => (/^#k=([a-z0-9]{40})$/.exec(location.hash) || [])[1] || '';
if (inUrl()) ls.set(LK, inUrl());
addEventListener('hashchange', () => inUrl() && location.reload());
const K = inUrl() || ls.get(LK);
const rnd = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), x => 'abcdefghijkmnpqrstuvwxyz23456789'[x % 32]).join('');
const el = (t, a = {}, ...c) => { const e = document.createElement(t); for (const k in a) k in e && k !== 'style' ? e[k] = a[k] : e.setAttribute(k, a[k]); e.append(...c); return e; };
const stop = t => { m.replaceChildren(el('p', { className: 'off', role: 'status' }, t)); };
const wait = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no({ code: 'timeout' }), ms))]);
const clean = t => t.replace(/[<>&"'`\\]/g, '').trim().slice(0, 40);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => { });

const app = initializeApp(window.FB, 'art'), auth = getAuth(app), fs = initializeFirestore(app, { localCache: memoryLocalCache() }), D = p => doc(fs, p);
let first = true;
if (!K) stop('כדי להוסיף רקעים ופונטים, פותחים את הקישור שקיבלתם מהמנהל.');
else onAuthStateChanged(auth, async u => {
  if (!first) return; first = false;
  try {
    u ??= (await wait(signInAnonymously(auth), 15e3)).user;
    const tag = u.uid + '|' + K;
    if (ls.get(LI) === tag) try { await wait(getDocFromServer(D('sess/' + u.uid)), 15e3); } catch (e) { if (e.code !== 'permission-denied') throw e; await wait(setDoc(D('sess/' + u.uid), { k: K }), 15e3); }
    else { await wait(setDoc(D('sess/' + u.uid), { k: K }), 15e3); ls.set(LI, tag); }
    // המפתח נשמר במכשיר ויורד משורת הכתובת, כדי שלא יוצג ולא יצולם
    if (ls.get(LK) === K) history.replaceState(null, '', '/4/');
    page();
  } catch (e) {
    console.warn('enter', e?.code || e);
    stop(/operation-not-allowed|admin-restricted|configuration-not-found/.test(e?.code) ? 'הכניסה בקישור עוד לא הופעלה. פנו למנהל.' : e?.code === 'permission-denied' ? 'הקישור הזה לא בתוקף. בקשו מהמנהל קישור חדש.' : 'אין חיבור כרגע. נסו לרענן את הדף.');
  }
});

const CH = 7e5;
const send = async (blob, type) => {
  const id = 'f' + rnd(20), z = new Uint8Array(await blob.arrayBuffer()), n = Math.ceil(z.length / CH);
  for (let i = 0; i < n; i++) await wait(setDoc(D(`files/${id}/c/${i}`), { b: Bytes.fromUint8Array(z.subarray(i * CH, (i + 1) * CH)) }), 9e4);
  await wait(setDoc(D('files/' + id), { n, s: z.length, t: type }), 3e4); return id;
};
// תמונה: מקטינים לגודל המסך, ושומרים כ-JPEG
const image = async f => {
  let b; try { b = await createImageBitmap(f, { imageOrientation: 'from-image' }); } catch { throw new Error('הדפדפן לא מצליח לפתוח את התמונה. שמרו אותה כ־JPG או PNG ונסו שוב'); }
  const w = b.width, h = b.height, k = Math.min(1, Math.max(1920 / w, 1080 / h)), c = el('canvas', { width: Math.round(w * k), height: Math.round(h * k) }), x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height);
  let o; for (const q of [.9, .8, .65]) { o = await new Promise(r => c.toBlob(r, 'image/jpeg', q)); if (o.size < 25e5) break; }
  if (o.size > 5e6) throw new Error('התמונה גדולה מדי');
  const L = []; if (h > w) L.push('התמונה לאורך, והמסך לרוחב. חלק ממנה ייחתך, כמו שרואים בלוח.'); if (w < 1280) L.push('התמונה קטנה, ועל מסך גדול היא תיראה מטושטשת.');
  return { k: 'bg', blob: o, type: 'image/jpeg', warn: L };
};
// פונט: בודקים שזה באמת קובץ פונט, ושיש בו אותיות עבריות
let fn = 0;
const font = async f => {
  if (f.size > 5e6) throw new Error('הקובץ גדול מדי. עד 5 מגה');
  const buf = await f.arrayBuffer(), h = [...new Uint8Array(buf, 0, 4)].map(x => String.fromCharCode(x)).join('');
  const type = { wOF2: 'font/woff2', wOFF: 'font/woff', OTTO: 'font/otf', '\0\x01\0\0': 'font/ttf', true: 'font/ttf' }[h];
  if (!type) throw new Error('זה לא קובץ פונט. צריך TTF, OTF, WOFF או WOFF2, ואם הוא בתוך ZIP מחלצים אותו קודם');
  const fam = 'art' + ++fn; let a; try { a = await new FontFace(fam, buf).load(); } catch { throw new Error('קובץ הפונט פגום'); }
  document.fonts.add(a); const x = document.createElement('canvas').getContext('2d'), has = t => { const w = ['monospace', 'serif'].map(g => { x.font = `80px "${fam}",${g}`; return x.measureText(t).width; }), v = ['monospace', 'serif'].map(g => { x.font = `80px ${g}`; return x.measureText(t).width; }); return Math.abs(w[0] - w[1]) < .01 && (w[0] !== v[0] || w[1] !== v[1]); };
  if (![...'אבגמשת'].every(has)) throw new Error('בפונט הזה אין אותיות עבריות');
  return { k: 'font', blob: new Blob([buf]), type, fam, warn: has('1') && has(':') ? [] : ['אין בפונט ספרות. השעות יופיעו בפונט אחר.'] };
};

let inst = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); inst = e; const b = $('#ins'); if (b) b.hidden = false; });
const page = () => {
  const fr = el('iframe', { src: '/1/', title: 'הלוח של המלון', tabIndex: -1 }), tl = el('b', { role: 'status' }), back = el('button', { hidden: true }, 'הלוח כמו שהוא'), big = el('button', {}, 'מסך מלא'), bd = el('div', { id: 'bd' }, el('div', { id: 'bx' }, fr), el('div', { id: 'tg' }, tl, back, big));
  const NOW = 'כך הלוח נראה עכשיו'; let cur = null; tl.textContent = NOW;
  // מציגים על הלוח האמיתי, רק במכשיר הזה
  const send_ = () => fr.contentWindow?.postMessage(cur ? { pv: 1, k: cur.k, u: cur.u } : { pv: 1 }, location.origin);
  const show = o => { cur = o; send_(); back.hidden = !o; tl.textContent = o ? 'תצוגה אצלכם בלבד: ' + o.n : NOW; for (const e of m.querySelectorAll('[data-u]')) e.classList.toggle('on', !!o && e.dataset.u === o.u); };
  fr.onload = () => { let n = 0; const t = setInterval(() => { if (cur) send_(); if (++n > 2) clearInterval(t); }, 1500); };
  back.onclick = () => show(null); big.onclick = () => (document.fullscreenElement ? document.exitFullscreen() : bd.requestFullscreen?.())?.catch?.(() => { }); if (!document.fullscreenEnabled) big.hidden = true;
  bd.addEventListener('dblclick', () => document.fullscreenElement && document.exitFullscreen());
  const thumb = (k, src, fam, n) => { const b = el('button', { className: 'th', type: 'button' }); b.setAttribute('aria-label', 'להראות על הלוח: ' + n); if (k === 'bg') b.append(el('img', { src, alt: '', loading: 'lazy' })); else { b.append('@@SHORT@@'); b.style.fontFamily = `"${fam}",serif`; } return b; };
  const st = el('p', { id: 'st', role: 'status' }), box = el('div'), list = el('div', { className: 'li' }), h = el('h2', { hidden: true }, 'מה כבר נוסף');
  const pick = (t, acc, fnc) => { const i = el('input', { type: 'file', accept: acc, multiple: true }); i.setAttribute('aria-label', t); i.onchange = async () => { const L = [...i.files].slice(0, 12); i.value = ''; let f0; for (const f of L) { st.className = ''; st.textContent = 'פותח את ' + f.name + '…'; try { const c = card(f, await fnc(f)); box.append(c.el); f0 ??= c; st.textContent = ''; } catch (e) { st.className = 'wr'; st.textContent = f.name + ': ' + e.message; break; } } f0?.show(); }; return el('label', {}, t, i); };
  const card = (f, o) => {
    const u = URL.createObjectURL(o.blob), nm = el('input', { type: 'text', maxLength: 40, value: clean(f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ')) }), ok = el('button', {}, 'להוסיף למערכת'), no = el('button', { className: 'x' }, 'ביטול'), see = el('button', { className: 'x' }, 'להראות על הלוח'), v = thumb(o.k, u, o.fam, nm.value);
    const me = () => { show({ k: o.k, u, n: clean(nm.value) || f.name }); }, end = () => { c.remove(); if (cur?.u === u) show(null); };
    const c = el('div', { className: 'it' }, el('div', { className: 'hd' }, v, el('label', {}, o.k === 'bg' ? 'שם התמונה' : 'שם הפונט', nm)), ...o.warn.map(t => el('p', { className: 'wr' }, t)), el('div', { className: 'ln' }, ok, see, no)); c.dataset.u = u;
    v.onclick = see.onclick = me; no.onclick = end;
    ok.onclick = async () => {
      const B = [ok, no, see, nm]; B.forEach(x => x.disabled = true); ok.textContent = 'מעלה…'; st.className = '';
      try { o.id ??= await send(o.blob, o.type); await wait(setDoc(D('lib/' + rnd(20)), { k: o.k, f: o.id, n: clean(nm.value) || (o.k === 'bg' ? 'רקע' : 'פונט'), t: Date.now() }), 3e4); end(); st.className = 'ok'; st.textContent = o.k === 'bg' ? 'התמונה נוספה. המנהל יראה אותה ויחליט אם להעלות למסך.' : 'הפונט נוסף. המנהל יראה אותו ויחליט אם להעלות למסך.'; }
      catch (e) { B.forEach(x => x.disabled = false); ok.textContent = 'לנסות שוב'; st.className = 'wr'; st.textContent = e?.code === 'permission-denied' ? 'הקישור כבר לא בתוקף. בקשו מהמנהל קישור חדש.' : 'לא הועלה. בדקו את האינטרנט ונסו שוב.'; }
    }; return { el: c, show: me };
  };
  const ins = el('button', { id: 'ins', className: 'x', hidden: !inst }, 'להוסיף למסך הבית'); ins.onclick = () => { inst?.prompt(); inst = null; ins.hidden = true; };
  m.replaceChildren(bd, el('main', {}, el('h1', {}, 'הוספת רקעים ופונטים'), el('div', { className: 'go' }, pick('הוספת תמונות רקע', 'image/*', image), pick('הוספת פונטים', '.ttf,.otf,.woff,.woff2,font/*', font)),
    el('p', { className: 'sm' }, 'מה שבוחרים מופיע מיד על הלוח למעלה, רק אצלכם. אחרי ״להוסיף למערכת״ המנהל מחליט אם זה יעלה למסך. תמונה: לרוחב, 1920 ומעלה. פונט: עברי, וכזה שמותר לכם להשתמש בו.'), st, box, h, list, el('p', { style: 'margin-top:26px' }, ins)));
  onSnapshot(collection(fs, 'lib'), s => {
    const L = s.docs.map(d => ({ id: d.id, ...d.data() })).filter(x => /^f[a-z0-9]{20}$/.test(x.f)).sort((a, b) => b.t - a.t); h.hidden = !L.length;
    list.replaceChildren(...L.map(x => { const u = '/f/' + x.f, a = 'l' + x.id, n = clean(String(x.n)); if (x.k === 'font' && ![...document.fonts].some(q => q.family.replace(/"/g, '') === a)) document.fonts.add(new FontFace(a, `url(${u})`)); const b = thumb(x.k, u, a, n), d = el('div', {}, b, n); d.dataset.u = u; if (cur?.u === u) d.classList.add('on'); b.onclick = () => { show(cur?.u === u ? null : { k: x.k, u, n }); }; return d; }));
  }, () => { });
};
