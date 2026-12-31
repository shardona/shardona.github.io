/* ===== הדף עצמו ===== */
const FB_=self.FB||{},LK='shr-pub',base_=`https://firestore.googleapis.com/v1/projects/${FB_.projectId}/databases/(default)/documents/`;
let help=[],got=0,bad=false;
const usable=o=>o&&o.screens&&o.rest&&o.events&&o.groups;
const take=o=>{S={...JSON.parse(o.rest),...(o.data?JSON.parse(o.data):{}),screens:JSON.parse(o.screens),events:JSON.parse(o.events),groups:JSON.parse(o.groups)};S.cal??={};S.names??={};S.notes??=[];zc.clear()};
const list=async c=>{const r=await fetch(base_+c+'?pageSize=100&key='+FB_.apiKey,{signal:AbortSignal.timeout(15e3)});if(!r.ok)throw 0;return(await r.json()).documents||[]};
const val=v=>v==null?null:'stringValue'in v?v.stringValue:'booleanValue'in v?v.booleanValue:'integerValue'in v?+v.integerValue:'mapValue'in v?Object.fromEntries(Object.entries(v.mapValue.fields||{}).map(([k,x])=>[k,val(x)])):null;
const pullB=async()=>{try{if(!FB_.projectId)throw 0;const[a,h]=await Promise.all([list('board'),list('help').catch(()=>[])]),o={};for(const d of a)o[d.name.split('/').pop()]=d.fields.j.stringValue;if(!usable(o))throw 0;const H=h.map(d=>({id:d.name.split('/').pop(),...Object.fromEntries(Object.entries(d.fields).map(([k,v])=>[k,val(v)]))}));take(o);help=H;got=Date.now();bad=false;try{localStorage.setItem(LK,JSON.stringify({o:{screens:o.screens,rest:o.rest,data:o.data,events:o.events,groups:o.groups},H,t:got}))}catch{}}catch{bad=true}show()};
const W_=t=>S.screens.flatMap(x=>x.ws).find(w=>w.t===t);
const R=(n,t,c='',x={})=>`<div class="r ${c}"><span>${esc(n)}${x.sub?`<small>${esc(x.sub)}</small>`:''}</span><i></i><b dir="ltr">${esc(SH.tt({t,till:x.till},hm))}</b></div>`;
const ic=(d,w=1.7)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I={day:ic('<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.300 2"/>'),sun:ic('<path d="M3 18h18M6.500 18a5.500 5.500 0 0 1 11 0M12 5v3M4.500 9.500l2 1.700M19.500 9.500l-2 1.700"/>'),bk:ic('<path d="M12 6.500C9.500 4.800 6 4.600 3 5.200v13c3-.6 6.500-.4 9 1.300 2.500-1.700 6-1.900 9-1.300v-13c-3-.6-6.500-.4-9 1.300zM12 6.500v13"/>'),
 nr:ic('<path d="M5.500 21h5M13.500 21h5M6.500 21v-9h3v9M14.500 21v-9h3v9"/><path d="M8 4c1.500 1.700 1.700 2.600 1.700 3.300a1.700 1.700 0 0 1-3.400 0C6.300 6.600 6.500 5.700 8 4zM16 4c1.500 1.700 1.700 2.600 1.700 3.300a1.700 1.700 0 0 1-3.400 0c0-.7.2-1.600 1.700-3.300z" fill="currentColor" stroke="none"/>',1.2),
 st:ic('<path d="M19 14.500A7.500 7.500 0 1 1 10 5a6 6 0 0 0 9 9.500z"/><path d="M17 3l.7 1.800 1.800.7-1.800.7L17 8l-.7-1.800-1.800-.7 1.800-.7zM20.500 8.500l.4 1 1 .4-1 .4-.4 1-.4-1-1-.4 1-.4z" fill="currentColor" stroke="none"/>',1.2)};
const sec=(t,b,x='',i='',k='')=>b?`<section class="${k}"><h2>${i}${esc(t)}${x?`<small>${esc(x)}</small>`:''}</h2>${b}</section>`:'';
const rowsH=l=>l.map(q=>q.head?`<div class="hd">${esc(q.head)}</div>`:R(q.n,q.t,'',q)).join('');
const lines=(L,now,on)=>{const nx=on&&L.find(q=>q.t>now);return SH.dsp(L).map(q=>R(q.n,q.t,!on?'':q===nx?'next_':q.t<now?'past':'',q)).join('')};
const dayRows=a=>EV().filter(e=>e.board==='day'&&evDay(e,a)).map(e=>({n:e.name,t:evT(e,a),o:e.o,till:e.till,sub:e.sub})).sort((p,q)=>p.t-q.t);
const DN=['ראשון','שני','שלישי','רביעי','חמישי','שישי','שבת'];
const left=ms=>{const m=Math.ceil(ms/6e4);return m<60?'בעוד '+(m===1?'דקה':m+' דקות'):'בעוד '+(m/60|0)+':'+p2(m%60)+' שעות'};
/* פעילויות ליום אחד: אריחים. לוח עם כותרות ביניים נשאר רשימה */
const tiles=(L,now,on)=>{if(!L.length)return'';if(L.some(q=>q.head)||L.length>6)return on?L.map(q=>q.head?`<div class="hd">${esc(q.head)}</div>`:R(q.n,q.t,'',q)).join(''):rowsH(L);const nx=on&&L.filter(q=>q.t>now).sort((a,b)=>a.t-b.t)[0];return'<div class="tl">'+SH.dsp(L).map(q=>`<div class="${!on?'':q===nx?'next_':q.t<now?'past':''}"><span>${esc(q.n)}</span><b dir="ltr"${q.till?' style="font-size:.8em"':''}>${esc(SH.tt(q,hm))}</b></div>`).join('')+'</div>'};
/* שבת וחג: הדלקת נרות וצאת השבת בראש, השאר מתחת */
const shab=L=>{const a=L.find(q=>!q.head&&/הדלקת נרות/.test(q.n)),b=L.find(q=>!q.head&&/^צאת/.test(q.n));if(!a||!b||L.some(q=>q.head))return rowsH(L);return`<div class="tw"><div>${I.nr}<span>${esc(a.n)}</span><b>${hm(a.t)}</b></div><div>${I.st}<span>${esc(b.n)}</span><b>${hm(b.t)}</b></div></div>`+`<div class="rw">${rowsH(L.filter(q=>q!==a&&q!==b))}</div>`};
/* הצילום של המלון בראש הדף, מתכהה בלילה */
const head=c=>{const z=zm(c.a),n=c.n;$('#hd').className='hero '+(n<z.netz-12e5||n>z.tzeit?'night':n>z.shkia-27e5?'dusk':'');$('#nm').textContent=S.shul;return`${esc(dayNm(c))}<br>${C.gem(c.x.d)} ${C.mname(c.x.y,c.x.m)} ${C.gem(c.x.y)}`};
const nextL=(n,q)=>q?`<div class="nx w"><span>הפעילות הבאה <strong>${esc(q.n)}</strong></span><b>${hm(q.t)}</b><span>${left(q.t-n)}</span></div>`:'';
const show=()=>{if(!S)return void($('#o').innerHTML=bad?'<section class="off w">אין חיבור לאינטרנט כרגע. הדף ינסה שוב לבד.</section>':'<section class="off w">טוען את הזמנים…</section>');
 const c=ctx(),p=C.parasha(c.h,S.il),out=[];
 /* חול */
 const gd=gpick('day',c);let D,Dt='זמנים לימות החול',Dx='',on=true;if(gd){D=gd.rows;Dt=gt(gd.g);}else{D=dayRows(c.a);if(!D.length||c.n>D.at(-1).t+18e5)for(let i=1;i<9;i++){const M=dayRows(c.a+i);if(M.length){D=M;Dx=i===1?'למחר':'ליום '+DN[C.dow(c.a+i)];on=false;break}}}
 /* שבת וחג */
 const gs=gpick('shabbat',c),[s,e]=block(c),si=C.info(s,S.il),sp=C.dow(s)===6&&!si.yt&&C.parasha(s,S.il),St=gs?gt(gs.g):sp?'שבת פרשת '+sp:si.yt?si.names[0]:'שבת '+(si.names[0]||''),sr=gs?gs.rows:shL(c,W_('shabbat')||{});
 /* הפעילות הבאה */
 const al=[...(gd?gd.rows:[]),...[0,1,2,3].filter(i=>!gd||c.a+i>gd.e).flatMap(i=>dayRows(c.a+i)),...sr].filter(q=>!q.head&&q.t>c.n&&!/הדלקת נרות|צאת|כניסת|שקיע|סזק|רבינו/.test(q.n)).sort((a,b)=>a.t-b.t)[0];
 {const h=head(c);if(head.h!==h){head.h=h;$('#dt').innerHTML=h}out.push(nextL(c.n,al&&al.t-c.n<864e5?al:null))}
 const M=[...S.notes,...help].filter(n=>nst(n,c.a)==='on'&&(n.k==='text'?n.text?.trim():/^a:[\w-]+$/.test(n.f?.id||'')));
 const ms=M.map(n=>`<div class="ms">${n.k==='text'?esc(n.text):n.f.v?`<video src="/f/${n.f.id.slice(2)}" controls playsinline preload="metadata"></video>`:`<img src="/f/${n.f.id.slice(2)}" alt="${esc(n.name||'הזמנה')}" loading="lazy">`}</div>`).join('');
 const wk=sec(Dt,tiles(D,c.n,on&&!(gd&&gd.tm)),Dx,I.day,'w'),sh=sec(St,shab(sr),'','','sh w');
 out.push(sh,wk);if(ms)out.push(`<section class="w" aria-label="הודעות">${ms}</section>`);
 show.d={sr,St,p,M};
 const zw=W_('zmanim')||{zt:S.zt?.[0]?.id},z=zls(zw,c);out.push(sec('זמני היום',lines(z.L,c.n,!z.t),z.t?'למחר':'',I.sun));
 const m=new Map;for(const v of EV().filter(v=>v.board==='lesson').sort((a,b)=>(a.o??1e9)-(b.o??1e9)))m.set(v.name,[...m.get(v.name)||[],v]);
 out.push(sec('אירועים',[...m].map(([n,L])=>{const q=L.reduce((q,v)=>{const d=SH.daysLabel(v.days);return q.set(d,[...q.get(d)||[],hm(evT(v,c.a))])},new Map);return`<div class="hd">${esc(n)}</div>`+[...q].map(([d,t])=>`<div class="t"><span>${d}</span>${t.map(x=>`<b>${x}</b>`).join('')}</div>`).join('')}).join(''),'',I.bk));
 const h=out.join('');if(show.h!==h){show.h=h;$('#o').innerHTML=h}
 $('#up').textContent=got?(bad?'אין חיבור. מוצגים הזמנים כפי שהיו ב־':'עודכן ב־')+(Date.now()-got>72e6?new Date(got).toLocaleDateString('he-IL')+' ':'')+hm(got):''};
try{const o=JSON.parse(localStorage.getItem(LK));if(usable(o?.o)){take(o.o);help=o.H||[];got=o.t}}catch{S=null}
show();pullB();setInterval(()=>{if(!document.hidden)show()},15e3);setInterval(()=>{if(!document.hidden)pullB()},18e4);document.addEventListener('visibilitychange',()=>{if(!document.hidden){show();if(Date.now()-got>3e4)pullB()}});addEventListener('online',pullB);
/* ---- דף A4 להדפסה ול-PDF ---- */
const wk7=()=>{const c0=ctx(),d=C.dow(c0.a),L=C.info(c0.a,S.il),s0=c0.a-d+(d===6&&!L.yt&&c0.n>zm(c0.a).motz?7:0),zw=W_('zmanim')||{zt:S.zt?.[0]?.id},o=sim,D=[],sp=[];
 try{for(let i=0;i<7;i++){const a=s0+i;sim=at(a,'00:30')-Date.now();const c=ctx(),z=zls(zw,c).L,g=gpick('day',c);D.push({a,z,rows:g&&g.s<=a&&g.e>=a?null:dayRows(a)});if(g&&g.s<=a&&g.e>=a&&!sp.some(x=>x.t===gt(g.g)))sp.push({t:gt(g.g),rows:g.rows})}}finally{sim=o}return{s0,D,sp}};
const sheet=async()=>{await Promise.all(["700 90px 'Frank Ruhl Libre Variable'","600 50px 'Assistant Variable'","700 50px 'Assistant Variable'"].map(f=>document.fonts.load(f,'אב12').catch(()=>{})));show();const pic=u=>new Promise(o=>{const i=new Image;i.onload=()=>o(i);i.onerror=()=>o(null);i.src=u}),[ph,lg,...gl]=await Promise.all([pic($('#hd img').src),pic('data:image/svg+xml;charset=utf-8,'+encodeURIComponent($('.lg svg').outerHTML.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="508" height="598" color="#024d23" ').replace(/style="[^"]*"/,''))),...[...document.querySelectorAll('#gal img')].map(i=>pic(i.src))]),GL=gl.filter(Boolean).reverse(),gh=GL.length?270:0;
 const W=2067,H=2923,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),INK='#0d3a20',BL='#024d23',CL='#8b5f1c',GD='#c9973a',FR="'Frank Ruhl Libre Variable',serif",AS="'Assistant Variable',Arial,sans-serif";g.fillStyle='#fffdf6';g.fillRect(0,0,W,H);
 const T=(s,x,y,z,o={})=>{g.fillStyle=o.c||INK;g.direction=o.n?'ltr':'rtl';g.textAlign=o.al||'right';g.textBaseline='middle';let q=z;do{g.font=`${o.w||600} ${q}px ${o.f||AS}`;if(!o.m||g.measureText(s).width<=o.m)break;q-=2}while(q>18);g.fillText(s,x,y);return g.measureText(s).width};
 const box=(x,y,w,h,f,st,lw=5,r=60)=>{g.beginPath();g.roundRect?g.roundRect(x,y,w,h,[12,r,12,r]):g.rect(x,y,w,h);if(f){g.fillStyle=f;g.fill()}if(st){g.strokeStyle=st;g.lineWidth=lw;g.stroke()}};
 const wrap=(s,z,m)=>{g.font=`700 ${z}px ${FR}`;const o=[];for(const p of s.split('\n')){let l='';for(const w of p.split(/\s+/)){const n=l?l+' '+w:w;if(l&&g.measureText(n).width>m){o.push(l);l=w}else l=n}if(l)o.push(l)}return o};
 const {s0,D,sp}=wk7(),{sr,St,M}=show.d,x0=C.a2h(s0),x1=C.a2h(s0+6),gd=a=>{const d=C.a2g(a);return p2(d.d??d[2])+'.'+p2(d.m??d[1])},base=D.find(d=>d.rows?.length)?.rows||[];
 box(50,50,W-100,H-100,null,GD,4,90);box(66,66,W-132,H-132,null,BL,7,80);
 if(ph){const w=W-164,h=330,k=Math.max(w/ph.naturalWidth,h/ph.naturalHeight),sw=w/k,sh=h/k;g.save();g.beginPath();g.roundRect?g.roundRect(82,82,w,h,[12,66,0,0]):g.rect(82,82,w,h);g.clip();g.drawImage(ph,(ph.naturalWidth-sw)/2,(ph.naturalHeight-sh)*.34,sw,sh,82,82,w,h);g.restore();g.fillStyle=GD;g.fillRect(82,412,w,6)}
 const disc=(r,f)=>{g.beginPath();g.arc(W/2,350,r,0,7);g.fillStyle=f;g.fill()};if(lg){disc(192,'#fffdf6');disc(183,GD);disc(177,'#fffdf6');g.drawImage(lg,W/2-108,350-127,216,254)}else T(S.shul,W/2,480,110,{al:'center',f:FR,w:700,c:BL,m:W-300});
 T(`${C.gem(x0.d)}${x0.m!==x1.m?' '+C.mname(x0.y,x0.m):''} עד ${C.gem(x1.d)} ${C.mname(x1.y,x1.m)} ${C.gem(x1.y)}`,W/2,594,62,{al:'center',f:FR,w:700,c:BL});
 const L=130,Rr=W-130,les=new Map;for(const v of EV().filter(v=>v.board==='lesson').sort((a,b)=>(a.o??1e9)-(b.o??1e9)))les.set(v.name,[...les.get(v.name)||[],v]);
 const left_=[{h:'ימות החול'},...SH.dsp(base).map(q=>({n:SH.nn(q),t:SH.tt(q,hm)})),...sp.flatMap(x=>[{h:x.t},...x.rows.filter(q=>!q.head).map(q=>({n:SH.nn(q),t:SH.tt(q,hm)}))]),...[...les].flatMap(([n,V])=>{const q=V.reduce((q,v)=>{const d=SH.daysLabel(v.days);return q.set(d,[...q.get(d)||[],hm(evT(v,s0+1))])},new Map);return[{h:n},...[...q].map(([d,t])=>({n:d,t:[...t].reverse().join('  ')}))]})];
 /* אין פעילויות חול: לוח השבת לרוחב כל הדף */
 const solo=left_.length<2,cw=solo?Rr-L:(Rr-L-50)/2,Rx=Rr-cw;
 const right_=sr.map(q=>q.head?{h:q.head}:{n:q.sub?.startsWith(q.n)?q.sub:SH.nn(q),t:SH.tt(q,hm),b:/הדלקת נרות|^צאת/.test(q.n)});
 const zn=[];for(const d of D)for(const q of d.z)if(!zn.some(x=>x.n===q.n))zn.push({n:q.n,t:q.t-at(d.a,'00:00'),o:q.o});zn.sort((a,b)=>a.t-b.t);{const z=SH.dsp(zn.slice());zn.splice(0,zn.length,...z)}
 const tx=[...new Set(M.filter(n=>n.k==='text').map(n=>n.text.trim()))].slice(0,4),ml=tx.flatMap(s=>wrap(s,66,Rr-L-120)).slice(0,6),mh=ml.length?ml.length*84+50:0;
 const u=Math.max(left_.length,right_.length+1.4),y0=655,avail=H-150-gh-y0-mh-(mh?40:0)-60,rh=Math.min(122,(avail-150)/(u+(zn.length+1.5)*.86)),th=u*rh+50;
 const col=(x,w,A,y)=>{for(const q of A){const cy=y+rh/2;if(q.h){T(q.h,x+w-34,cy+4,rh*.62,{f:FR,w:700,c:CL,m:w-70})}else{const z=rh*(q.b?.6:.54),c=q.b?BL:INK,tw=T(q.t,x+34,cy,z*1.14,{al:'left',w:700,c,n:1}),nw=T(q.n,x+w-34,cy,z,{w:q.b?700:600,c,m:w-110-tw});g.fillStyle='#9db8a4';for(let k=x+34+tw+20;k<x+w-34-nw-16;k+=16)g.fillRect(k,cy+z*.24,5,5)}y+=rh}};
 box(Rx,y0,cw,th,'#f1f7f1',BL,5);T(St,Rx+cw/2,y0+rh*.82,rh*.82,{al:'center',f:FR,w:700,c:BL,m:cw-80});col(Rx,cw,right_,y0+rh*1.4+20);
 if(!solo){box(L,y0,cw,th,null,'#bcd0c0',4);col(L,cw,left_,y0+25)}
 let y=y0+th+40;if(mh){box(L,y,Rr-L,mh,'#fff6e8',GD,4);ml.forEach((s,i)=>T(s,W/2,y+67+i*84,66,{al:'center',f:FR,w:700,c:CL,m:Rr-L-80}));y+=mh+40}
 const zr=rh*.86,nw=(Rr-L)*.27,dw=(Rr-L-nw)/7,hh=zr*1.5;box(L,y,Rr-L,hh+zn.length*zr+10,null,BL,5,40);g.save();g.beginPath();g.roundRect?g.roundRect(L,y,Rr-L,hh+zn.length*zr+10,[12,40,12,40]):g.rect(L,y,Rr-L,hh+zn.length*zr+10);g.clip();g.fillStyle=BL;g.fillRect(L,y,Rr-L,hh);g.fillStyle='#f1f7f1';g.fillRect(L,y+hh,dw,zn.length*zr+10);zn.forEach((_,i)=>{if(i%2){g.fillStyle='#024d230f';g.fillRect(L,y+hh+i*zr,Rr-L,zr)}});g.restore();
 T('זמני היום',Rr-28,y+hh/2,zr*.66,{f:FR,w:700,c:'#fff',m:nw-40});
 D.forEach((d,i)=>{const cx=Rr-nw-dw*(i+.5);T(DN[C.dow(d.a)],cx,y+hh*.34,zr*.5,{al:'center',w:700,c:'#fff',m:dw-10});T(C.gem(C.a2h(d.a).d)+'  '+gd(d.a),cx,y+hh*.73,zr*.36,{al:'center',c:'#fff',m:dw-8});zn.forEach((n,j)=>{const q=d.z.find(q=>q.n===n.n);if(q)T(hm(q.t),cx,y+hh+zr*(j+.55),zr*.54,{al:'center',w:700,n:1})})});
 zn.forEach((n,j)=>T(n.n,Rr-24,y+hh+zr*(j+.55),zr*.5,{m:nw-40}));
 GL.forEach((im,i)=>{const n=GL.length,w=(Rr-L-20*(n-1))/n,h=w*2/3,x=L+i*(w+20),y=H-160-h;g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.drawImage(im,x,y,w,h);g.restore();g.strokeStyle='#fffdf6';g.lineWidth=12;g.strokeRect(x+6,y+6,w-12,h-12);g.strokeStyle=GD;g.lineWidth=4;g.strokeRect(x,y,w,h)});
 T('הזמנים המעודכנים תמיד: '+location.host+'/3',W/2,H-112,40,{al:'center',c:'#4b6152'});return cv};
/* קובץ PDF של עמוד אחד, בלי ספריות */
const toPdf=async cv=>{const j=new Uint8Array(await(await new Promise(r=>cv.toBlob(r,'image/jpeg',.93))).arrayBuffer()),e=s=>new TextEncoder().encode(s),P=[],X=[];let n=0;const add=b=>{P.push(b);n+=b.length},ob=(i,s,b)=>{X[i]=n;add(e(i+' 0 obj\n'+s));if(b){add(e('\nstream\n'));add(b);add(e('\nendstream'))}add(e('\nendobj\n'))},ct=e('q 595.28 0 0 841.89 0 0 cm /I Do Q');
 add(e('%PDF-1.4\n'));ob(1,'<</Type/Catalog/Pages 2 0 R>>');ob(2,'<</Type/Pages/Kids[3 0 R]/Count 1>>');ob(3,'<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>');ob(4,`<</Type/XObject/Subtype/Image/Width ${cv.width}/Height ${cv.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>`,j);ob(5,`<</Length ${ct.length}>>`,ct);const x=n;add(e('xref\n0 6\n0000000000 65535 f \n'+[1,2,3,4,5].map(i=>String(X[i]).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`));return new Blob(P,{type:'application/pdf'})};
const busy_=async(b,t,f)=>{const o=b.textContent;b.disabled=true;b.textContent=t;try{if(!S)throw 0;await f()}catch(x){console.error(x);$('#up').textContent='זה לא הצליח. רעננו את הדף ונסו שוב.'}finally{b.disabled=false;b.textContent=o}};
$('#pdf').onclick=()=>busy_($('#pdf'),'מכין…',async()=>{const u=URL.createObjectURL(await toPdf(await sheet())),a=document.createElement('a');a.href=u;a.download='zmanim-@@PROJECT@@.pdf';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4)});
$('#prn').onclick=()=>busy_($('#prn'),'מכין…',async()=>{const i=$('#pp');i.src=(await sheet()).toDataURL('image/jpeg',.93);await i.decode();window.print()});
if(navigator.share){const b=$('#sh');b.hidden=false;b.onclick=()=>navigator.share({title:'זמני הפעילויות ב'+S.shul,url:location.origin+'/3'}).catch(()=>{})}
if('serviceWorker'in navigator){navigator.serviceWorker.addEventListener('controllerchange',()=>{show.h='';show()},{once:true});navigator.serviceWorker.register('/sw.js').catch(()=>{})}

/* התראות: מי שרוצה מקבל הודעה לטלפון כשזמן משתנה */
const NB={c:null,w:'',ok:()=>'serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window,
 id:async e=>btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(e))))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),
 reg:()=>navigator.serviceWorker.getRegistration('/3/push/').then(g=>g&&g.scope.endsWith('/3/push/')?g:null),
 async sub(){return(await this.reg())?.pushManager.getSubscription()||null},
 async show(){const b=$('#nb');if(!this.c?.on||!this.ok()){b.hidden=true;return}const p=await this.sub();b.hidden=false;b.classList.toggle('on',!!p);$('#nbb').textContent=p?'להפסיק את ההתראות':'לקבל התראה כשזמן פעילות משתנה';$('#nbt').textContent=this.w||(p?'ההתראות פועלות בטלפון הזה.':Notification.permission==='denied'?'ההתראות חסומות. לוחצים על הסימן שליד הכתובת, ״הרשאות״, ומאשרים התראות.':'')},
 async start(){try{const r=await fetch(base_+'board/cast?key='+FB_.apiKey,{signal:AbortSignal.timeout(15e3)});if(r.ok)this.c=JSON.parse((await r.json()).fields.j.stringValue)}catch{}this.show()},
 async go(){const p=await this.sub();if(p){await fetch(base_+'subs/'+await this.id(p.endpoint)+'?key='+FB_.apiKey,{method:'DELETE'});await p.unsubscribe();this.w='ההתראות הופסקו.';return}
  if(await Notification.requestPermission()!=='granted'){this.w='';return}const g=await navigator.serviceWorker.register('/3/push/sw.js',{scope:'/3/push/'});if(!g.active)await new Promise((r,x)=>{const w=g.installing||g.waiting;w.addEventListener('statechange',()=>w.state==='activated'&&r());setTimeout(x,15e3)});
  const s=await g.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:Uint8Array.from(atob(this.c.p.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))});
  const q=await fetch(base_+'subs?documentId='+await this.id(s.endpoint)+'&key='+FB_.apiKey,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({fields:{e:{stringValue:s.endpoint},t:{integerValue:String(Date.now())}}})});if(!q.ok&&q.status!==409){await s.unsubscribe();throw 0}this.w='נרשמת. מעכשיו תקבל הודעה כשזמן משתנה.'}};
$('#nbb').onclick=async()=>{const b=$('#nbb');b.disabled=true;try{await NB.go()}catch(e){console.error(e);NB.w='זה לא הצליח. בדקו את החיבור ונסו שוב.'}b.disabled=false;NB.show()};NB.start();
