/* ===== שילוב תמונות לרקע אחד. אותה פונקציה מכינה את הרקעים המוכנים ואת מה שמשלבים בהגדרות ===== */
const KZ=(()=>{const W=1920,H=1080,GD=[[0,'#8a5f22'],[.25,'#f3d288'],[.5,'#b98a40'],[.75,'#f0cc80'],[1,'#7d5520']];
/* n: כמה תמונות. dk: חלונות כהים. g: סידור נמוך, עם מקום לפס תמונות */
const L={one:{n:1,t:'תמונה אחת, בהיר'},onek:{n:1,t:'תמונה אחת, כהה',dk:1},tri:{n:3,t:'שלוש תמונות זו ליד זו'},mos:{n:6,t:'פסיפס של שש',dk:1},gal:{n:3,t:'שתי תמונות מתחת לשעון'},pol:{n:4,t:'תמונות מודפסות, מפוזרות'},strip:{n:6,t:'פס תמונות למטה',g:1}};
const draw=(g,k,I,fx=[])=>{const lg=(x,y,a,b,s)=>{const q=g.createLinearGradient(x,y,a,b);s.forEach(([o,c])=>q.addColorStop(o,c));return q},gold=()=>lg(0,0,W,H,GD),im=i=>I[i%I.length],
 cov=(i,x,y,w,h)=>{const m=im(i),[a,b]=fx[i]||[.5,.5],mw=m.naturalWidth||m.width,mh=m.naturalHeight||m.height,s=Math.max(w/mw,h/mh),cw=w/s,ch=h/s;g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.drawImage(m,(mw-cw)*a,(mh-ch)*b,cw,ch,x,y,w,h);g.restore()},
 veil=(c)=>{g.fillStyle=c;g.fillRect(0,0,W,H)},
 /* עמודה רכה מאחורי הלוגו והשעון */
 col=(rgb,a)=>{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),h=x.createLinearGradient(560,0,1360,0),v=x.createLinearGradient(0,0,0,H);[[0,0],[.2,a],[.8,a],[1,0]].forEach(([o,q])=>h.addColorStop(o,`rgba(${rgb},${q})`));x.fillStyle=h;x.fillRect(560,0,800,H);x.globalCompositeOperation='destination-in';[[0,1],[.66,1],[.8,0],[1,0]].forEach(([o,q])=>v.addColorStop(o,`rgba(0,0,0,${q})`));x.fillStyle=v;x.fillRect(0,0,W,H);g.drawImage(c,0,0)},
 blur=(i,v)=>{const c=document.createElement('canvas');c.width=96;c.height=54;const x=c.getContext('2d'),o=g;g=x;x.scale(.05,.05);cov(i,0,0,W,H);g=o;g.imageSmoothingQuality='high';const d=document.createElement('canvas');d.width=480;d.height=270;const y=d.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(c,0,0,480,270);g.drawImage(d,0,0,W,H);veil(v)},
 frame=(i,x,y,w,h)=>{g.save();g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=22;g.shadowOffsetY=8;g.fillStyle='#fffdf6';g.fillRect(x,y,w,h);g.restore();cov(i,x+7,y+7,w-14,h-14);g.strokeStyle=gold();g.lineWidth=3;g.strokeRect(x+1.5,y+1.5,w-3,h-3)},
 pola=(i,cx,cy,w,h,r)=>{g.save();g.translate(cx,cy);g.rotate(r);g.save();g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=26;g.shadowOffsetY=10;g.fillStyle='#fffdf8';g.fillRect(-w/2,-h/2,w,h);g.restore();cov(i,-w/2+12,-h/2+12,w-24,h-50);g.restore()};
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 if(k==='one'){cov(0,0,0,W,H);col('255,253,244',.74)}
 else if(k==='onek'){cov(0,0,0,W,H);veil('rgba(2,24,14,.24)');col('1,26,15',.55)}
 else if(k==='tri'){cov(1,0,0,680,H);cov(2,1240,0,680,H);cov(0,680,0,560,H);g.fillStyle=lg(0,0,0,820,[[0,'rgba(255,253,244,.86)'],[.82,'rgba(255,253,244,.8)'],[1,'rgba(255,253,244,0)']]);g.fillRect(680,0,560,820);g.fillStyle=lg(0,0,0,H,GD);g.fillRect(676,0,7,H);g.fillRect(1237,0,7,H)}
 else if(k==='mos'){const R=[[1240,0,680,540],[680,0,560,742],[0,0,680,540],[1240,540,680,540],[680,742,560,338],[0,540,680,540]];R.forEach((r,i)=>cov(i,...r));veil('rgba(2,24,14,.12)');g.fillStyle='rgba(1,28,16,.66)';g.fillRect(680,0,560,742);g.strokeStyle=gold();g.lineWidth=7;for(const r of R)g.strokeRect(...r)}
 else if(k==='gal'){blur(0,'rgba(250,248,236,.62)');frame(1,690,752,262,256);frame(2,968,752,262,256)}
 else if(k==='pol'){blur(0,'rgba(243,235,216,.70)');pola(1,775,890,236,250,-.09);pola(3,1146,896,236,250,.10);pola(2,960,884,262,276,.015)}
 else if(k==='strip'){blur(0,'rgba(250,248,236,.60)');const n=5,x0=50,gp=20,w=(1820-gp*(n-1))/n;for(let i=0;i<n;i++)frame(i+1,x0+i*(w+gp),824,w,228)}};
return{L,draw,W,H}})();
