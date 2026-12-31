/* ===== לוח עברי וזמנים ===== */
const C=(()=>{
const EP=719163,DAY=864e5,mod=(a,b)=>((a%b)+b)%b;
const leap=y=>mod(7*y+1,19)<7;
const elapsed=y=>{const m=Math.floor((235*y-234)/19),p=12084+13753*m;let d=29*m+Math.floor(p/25920);if(mod(3*(d+1),7)<3)d++;return d};
const EPOCH=-1373427;
const newYear=y=>{let a=elapsed(y-1),b=elapsed(y),c=elapsed(y+1),k=0;if(c-b===356)k=2;else if(b-a===382)k=1;return EPOCH+b+k+0};
const yearLen=y=>newYear(y+1)-newYear(y);
const mlen=(y,m)=>{if([2,4,6,10,13].includes(m))return 29;if(m===12&&!leap(y))return 29;const l=yearLen(y)%10;if(m===8&&l!==5)return 29;if(m===9&&l===3)return 29;return 30};
const months=y=>leap(y)?[7,8,9,10,11,12,13,1,2,3,4,5,6]:[7,8,9,10,11,12,1,2,3,4,5,6];
const h2a=(y,m,d)=>{let a=newYear(y);for(const k of months(y)){if(k===m)break;a+=mlen(y,k)}return a+d-1};
const a2h=a=>{let y=Math.floor((a-EPOCH)/366)-1;if(y<1)y=1;while(newYear(y+1)<=a)y++;let r=a-newYear(y);for(const m of months(y)){const l=mlen(y,m);if(r<l)return{y,m,d:r+1};r-=l}};
const g2a=(y,m,d)=>{const t=new Date(Date.UTC(2000,m-1,d));t.setUTCFullYear(y);return Math.round(t/DAY)+EP};
const a2g=a=>{const t=new Date((a-EP)*DAY);return{y:t.getUTCFullYear(),m:t.getUTCMonth()+1,d:t.getUTCDate()}};
const dow=a=>mod(a,7);                       // 0 = ראשון
const MN=['','ניסן','אייר','סיון','תמוז','אב','אלול','תשרי','מרחשון','כסלו','טבת','שבט','אדר','אדר ב׳'];
const mname=(y,m)=>m===12&&leap(y)?'אדר א׳':MN[m];
const gem=(n,marks=true)=>{n=n%1000;let s='';for(const[v,c]of[[400,'ת'],[300,'ש'],[200,'ר'],[100,'ק']])while(n>=v){s+=c;n-=v}
 if(n===15)s+='טו';else if(n===16)s+='טז';else{for(const[v,c]of[[90,'צ'],[80,'פ'],[70,'ע'],[60,'ס'],[50,'נ'],[40,'מ'],[30,'ל'],[20,'כ'],[10,'י']])if(n>=v){s+=c;n-=v}if(n)s+='אבגדהוזחט'[n-1]}
 return!marks?s:s.length<2?s+'׳':s.slice(0,-1)+'״'+s.slice(-1)};
const ungem=t=>{t=String(t).trim();if(/^\d+$/.test(t))return+t;let n=0;for(const c of t.replace(/[^א-ת]/g,'')){const i='אבגדהוזחטיכלמנסעפצקרשת'.indexOf(c);if(i<0)return 0;n+=i<9?i+1:i<18?(i-8)*10:(i-17)*100}return n};

/* ---- פרשיות ---- */
const P=['','בראשית','נח','לך לך','וירא','חיי שרה','תולדות','ויצא','וישלח','וישב','מקץ','ויגש','ויחי','שמות','וארא','בא','בשלח','יתרו','משפטים','תרומה','תצוה','כי תשא','ויקהל','פקודי','ויקרא','צו','שמיני','תזריע','מצורע','אחרי מות','קדושים','אמור','בהר','בחוקותי','במדבר','נשא','בהעלותך','שלח','קרח','חוקת','בלק','פנחס','מטות','מסעי','דברים','ואתחנן','עקב','ראה','שופטים','כי תצא','כי תבוא','נצבים','וילך','האזינו'];
const satOn=a=>a+mod(6-dow(a),7);
const isFest=(a,il)=>{const{m,d}=a2h(a);return m===7&&(d<3||d===10||d>=15&&d<=(il?22:23))||m===1&&d>=15&&d<=(il?21:22)||m===3&&(d===6||!il&&d===7)};
const pc={};
const parYear=(y,il)=>{const k=y+'|'+il;if(pc[k])return pc[k];const o={},rh=newYear(y),w=dow(rh);
 let s=satOn(rh+2);if(w===1||w===2){o[s]=[52];o[s+7]=[53]}else o[s]=[53];
 const ok=(from,to)=>{const l=[];for(let a=satOn(from);a<=to;a+=7)if(!isFest(a,il))l.push(a);return l};
 const run=(l,a,b,prs)=>{let need=(b-a+1)-l.length;const c=new Set;for(const p of prs)if(need>0&&p>=a&&p+1<=b){c.add(p);need--}
  let i=a;for(const s of l){if(i>b)break;if(c.has(i)){o[s]=[i,i+1];i+=2}else o[s]=[i++]}return i};
 const pes=h2a(y,1,15),L=leap(y);
 const A=ok(rh+(il?22:23),pes-1);const nx=run(A,1,L?A.length:25,L?[]:[22]);
 const av=h2a(y,5,9),dv=av-mod(dow(av)-6,7);
 run(ok(pes+7,dv-7),nx,43,L?[42,39]:[42,27,29,32,39]);
 for(let i=0;i<8;i++)o[dv+7*i]=[44+i];
 const nr=dow(newYear(y+1));if(nr===4||nr===6)o[dv+49]=[51,52];
 return pc[k]=o};
const parasha=(a,il)=>{const s=satOn(a),v=parYear(a2h(s).y,il)[s];return v?v.map(i=>P[i]).join('־'):null};

/* ---- ימים מיוחדים ---- */
const adar=y=>leap(y)?13:12;
const info=(a,il)=>{const h=a2h(a),{y,m,d}=h,w=dow(a),r={h,w,names:[],yt:false,chm:false,rc:false,fast:false,chan:0,purim:false,omer:0};const n=x=>r.names.push(x);
 if(m===7){if(d<3){n(d<2?'א׳ דראש השנה':'ב׳ דראש השנה');r.yt=true}
  if(d===3&&w!==6||d===4&&w===0){n('צום גדליה');r.fast=true}
  if(d===9)n('ערב יום הכיפורים');if(d===10){n('יום הכיפורים');r.yt=r.kip=true}
  if(d===14)n('ערב סוכות');if(d===15||d===16&&!il){n(il?'חג הסוכות':d===15?'א׳ דסוכות':'ב׳ דסוכות');r.yt=true}
  if(d>(il?15:16)&&d<21){n('חול המועד סוכות');r.chm=true}if(d===21){n('הושענא רבה');r.chm=true}
  if(d===22){n(il?'שמיני עצרת ושמחת תורה':'שמיני עצרת');r.yt=true}if(d===23){if(il)n('אסרו חג');else{n('שמחת תורה');r.yt=true}}if(d===24&&!il)n('אסרו חג')}
 if(m===1){if(d===14)n('ערב פסח');if(d===15||d===16&&!il){n(il?'חג הפסח':d===15?'א׳ דפסח':'ב׳ דפסח');r.yt=true}
  if(d>(il?15:16)&&d<21){n('חול המועד פסח');r.chm=true}if(d===21){n('שביעי של פסח');r.yt=true}
  if(d===22){if(il)n('אסרו חג');else{n('אחרון של פסח');r.yt=true}}if(d===23&&!il)n('אסרו חג')}
 if(m===2&&d===14)n('פסח שני');if(m===2&&d===18)n('ל״ג בעומר');
 if(m===3){if(d===5)n('ערב שבועות');if(d===6||d===7&&!il){n(il?'חג השבועות':d===6?'א׳ דשבועות':'ב׳ דשבועות');r.yt=true}if(d===(il?7:8))n('אסרו חג')}
 if(m===4&&(d===17&&w!==6||d===18&&w===0)){n('צום י״ז בתמוז');r.fast=true}
 if(m===5){if(d===9&&w!==6||d===10&&w===0){n('תשעה באב');r.fast=r.av9=true}if(d===15)n('ט״ו באב')}
 if(m===6&&d===29)n('ערב ראש השנה');
 const c0=h2a(y,9,25);if(a>=c0&&a<c0+8){r.chan=a-c0+1;n(r.chan===8?'זאת חנוכה':'אבגדהוז'[r.chan-1]+'׳ דחנוכה')}if(a===c0-1)n('ערב חנוכה');
 if(m===10&&d===10){n('צום עשרה בטבת');r.fast=true}if(m===11&&d===15)n('ט״ו בשבט');
 if(m===adar(y)){if(d===13&&w!==6||d===11&&w===4){n('תענית אסתר');r.fast=true}if(d===14){n('פורים');r.purim=true}if(d===15){n('שושן פורים');r.shush=true}}
 else if(m===12){if(d===14)n('פורים קטן');if(d===15)n('שושן פורים קטן')}
 if((d===1||d===30)&&!(m===7&&d===1)){r.rc=true;const nx=d===30?a2h(a+1):h;const two=d===30||mlen(...Object.values(a2h(a-1)).slice(0,2))===30&&a2h(a-1).d===30;n((two?(d===30?'א׳ ד':'ב׳ ד'):'')+'ראש חודש '+mname(nx.y,nx.m))}
 else if(d===29&&m!==6&&mlen(y,m)===29||false)n('ערב ראש חודש');
 else if(d===29&&mlen(y,m)===30)n('ערב ראש חודש');
 const om=a-h2a(y,1,15);if(om>0&&om<50)r.omer=om;
 if(w===6){const ad=adar(y),n1=h2a(y,1,1),ro=h2a(y,ad,1),x=(s)=>n(s);
  const last=t=>t-mod(dow(t)-6,7);
  if(a===last(ro))x('פרשת שקלים');if(a===last(h2a(y,ad,13)))x('פרשת זכור');if(a===last(n1))x('פרשת החודש');if(a===last(n1)-7)x('פרשת פרה');if(a===last(h2a(y,1,14)))x('שבת הגדול');
  if(m===7&&d>2&&d<10)x('שבת שובה');const av=h2a(y,5,9);if(a===last(av))x('שבת חזון');if(a===last(av)+7)x('שבת נחמו');
  if((parYear(y,il)[a]||[])[0]===16)x('שבת שירה');
  if(d>22&&d<30&&m!==6)x('שבת מברכין')}
 r.holy=r.yt||w===6;return r};

const N1=['','אחד','שני','שלשה','ארבעה','חמשה','ששה','שבעה','שמונה','תשעה','עשרה'],T1=['','','עשרים','שלשים','ארבעים'];
const days=n=>n===1?'יום אחד':n<11?N1[n]+' ימים':(n<20?(n===12?'שנים':N1[n-10])+' עשר':(n%10?(n%10===2?'שנים':N1[n%10])+' ו':'')+T1[n/10|0])+' יום';
const omer=(n,b='לעומר')=>{let s='היום '+days(n);if(n>=7){const w=n/7|0,d=n%7;s+=' שהם '+(w===1?'שבוע אחד':N1[w]+' שבועות')+(d?' ו'+days(d):'')}return s+' '+b};

const DAF=[['ברכות',64],['שבת',157],['עירובין',105],['פסחים',121],['שקלים',22],['יומא',88],['סוכה',56],['ביצה',40],['ראש השנה',35],['תענית',31],['מגילה',32],['מועד קטן',29],['חגיגה',27],['יבמות',122],['כתובות',112],['נדרים',91],['נזיר',66],['סוטה',49],['גיטין',90],['קידושין',82],['בבא קמא',119],['בבא מציעא',119],['בבא בתרא',176],['סנהדרין',113],['מכות',24],['שבועות',49],['עבודה זרה',76],['הוריות',14],['זבחים',120],['מנחות',110],['חולין',142],['בכורות',61],['ערכין',34],['תמורה',34],['כריתות',28],['מעילה',22],['קינים',25],['תמיד',33],['מידות',37],['נידה',73]];
const D0={'קינים':23,'תמיד':26,'מידות':34};
const daf=a=>{let n=mod(a-737429,2711);for(const[t,l]of DAF){const s=D0[t]||2,c=l-s+1;if(n<c)return{t,d:n+s};n-=c}};
const TH=[[1,9],[10,17],[18,22],[23,28],[29,34],[35,38],[39,43],[44,48],[49,54],[55,59],[60,65],[66,68],[69,71],[72,76],[77,78],[79,82],[83,87],[88,89],[90,96],[97,103],[104,105],[106,107],[108,112],[113,118],0,0,[120,134],[135,139],[140,144],[145,150]];
const teh=a=>{const h=a2h(a),d=h.d;if(d===25)return'קי״ט, א׳–צ״ו';if(d===26)return'קי״ט, צ״ז–קע״ו';let[x,y]=TH[d-1];if(d===29&&mlen(h.y,h.m)===29)y=150;return gem(x)+'–'+gem(y)};

/* ---- מולד ---- */
const molad=(y,m)=>{const i=months(y).indexOf(m),mo=Math.floor((235*y-234)/19)+i;const p=31524+mo*765433; // חלקים
 const q=p-6480,abs=EPOCH-1+Math.floor(q/25920),r=q%25920;return{abs,h:r/1080|0,parts:r%1080,ms:(EPOCH-1-EP)*DAY+p*1e4/3-6*36e5-8456496}};

/* ---- שמש ---- */
const R=Math.PI/180;
const sunPos=jd=>{const t=(jd-2451545)/36525,L=mod(280.46646+t*(36000.76983+t*.0003032),360),M=357.52911+t*(35999.05029-.0001537*t),e=.016708634-t*(.000042037+.0000001267*t);
 const c=Math.sin(M*R)*(1.914602-t*(.004817+.000014*t))+Math.sin(2*M*R)*(.019993-.000101*t)+Math.sin(3*M*R)*.000289,om=125.04-1934.136*t,la=L+c-.00569-.00478*Math.sin(om*R);
 const ob=23+(26+(21.448-t*(46.815+t*(.00059-t*.001813)))/60)/60+.00256*Math.cos(om*R),y=Math.tan(ob*R/2)**2;
 return{dec:Math.asin(Math.sin(ob*R)*Math.sin(la*R)),eq:4/R*(y*Math.sin(2*L*R)-2*e*Math.sin(M*R)+4*e*y*Math.sin(M*R)*Math.cos(2*L*R)-.5*y*y*Math.sin(4*L*R)-1.25*e*e*Math.sin(2*M*R))}};
const sun=(a,lat,lon,zen,rise)=>{let u=720-4*lon;for(let i=0;i<4;i++){const{dec,eq}=sunPos(a+1721424.5+u/1440),c=(Math.cos(zen*R)-Math.sin(lat*R)*Math.sin(dec))/(Math.cos(lat*R)*Math.cos(dec));if(Math.abs(c)>1)return NaN;const ha=Math.acos(c)/R;u=720-4*(lon+(rise?ha:-ha))-eq}return(a-EP)*DAY+u*6e4};
/* הנץ הנראה: כל שעה מהלוח נותנת את גובה האופק במקום שבו השמש עולה באותו יום. בין השעות משלימים לפי מיקום השמש */
const visPt=(ms,lat,lon)=>{const jd=(ms/DAY)+EP+1721424.5,{dec,eq}=sunPos(jd),u=mod(ms,DAY)/6e4,h=(u+eq+4*lon-720)/4*R;return{dec:dec/R,alt:Math.asin(Math.sin(lat*R)*Math.sin(dec)+Math.cos(lat*R)*Math.cos(dec)*Math.cos(h))/R}};
const vis=(a,c)=>{const L=(c.vis||[]).filter(p=>isFinite(p.dec)&&isFinite(p.alt)).sort((x,y)=>x.dec-y.dec);if(!L.length)return NaN;const d=sunPos(a+1721424.5+.17).dec/R;let i=L.findIndex(p=>p.dec>=d),h;if(i<0)h=L.at(-1).alt;else if(!i)h=L[0].alt;else{const p=L[i-1],q=L[i],k=(d-p.dec)/(q.dec-p.dec||1);h=p.alt+(q.alt-p.alt)*k}return Math.round(sun(a,c.lat,c.lon,90-h,true)/6e4)*6e4};
/* שיטה: 'm72' דקות שוות, 'z72' דקות זמניות, 'd16.1' מעלות */
const zmanim=(a,c)=>{const{lat,lon}=c,ez=Math.acos(6356.9/(6356.9+Math.max(0,+c.elev||0)/1000))/R;
 const nz=sun(a,lat,lon,90.833,true),sh=sun(a,lat,lon,90.833,false),hi=sun(a,lat,lon,90.833+ez,false),ev=c.high?hi:sh,hr=(sh-nz)/12,nh=(DAY-12*hr)/12;
 const off=(k,b,s)=>{const t=k[0],v=+k.slice(1);return t==='m'?b+s*v*6e4:t==='z'?b+s*v*hr/60:sun(a,lat,lon,90+v,s<0)};
 const al=off(c.alot,nz,-1),a2=off(c.alot2,nz,-1),mh=(off(c.alot,sh,1)-al)/12,m2=(off(c.alot2,sh,1)-a2)/12;
 const tL=sun(a,lat,lon,96.45,false),mL=(tL-al)/12;
 return{shmaL:al+3*mL,tfilaL:al+4*mL,plagL:al+10.75*mL,biurM:al+5*mh,biurG:nz+5*hr,tevila:nz+5*hr,seuda:nz+9*hr,yereim:sh-81e4,tz18:sun(a,lat,lon,94.66,false),tz20:sh+12e5,motzCI:sun(a,lat,lon,99.28,false),rtD:sun(a,lat,lon,106,false),seuda4:sh+4*nh,alot:al,alot2:a2,talit:off(c.talit,nz,-1),netz:nz,netzN:vis(a,c),shmaM:al+3*mh,shmaM2:a2+3*m2,shmaG:nz+3*hr,tfilaM:al+4*mh,tfilaM2:a2+4*m2,tfilaG:nz+4*hr,chatzot:nz+6*hr,minG:nz+6*hr+Math.max(hr/2,18e5),musaf:nz+7*hr,minK:nz+9.5*hr,plag:nz+10.75*hr,shkia:sh,shkiaH:hi,tzeit:off(c.tzeit,sh,1),rt:off(c.rt,ev,1),candle:ev-c.candle*6e4,motz:off(c.motz,sh,1),layla:nz+6*hr+432e5}};
return{leap,mlen,h2a,a2h,g2a,a2g,dow,MN,mname,gem,ungem,P,satOn,parYear,parasha,info,omer,daf,teh,molad,zmanim,visPt,sun,months,adar,EP,DAY,mod}})();
/* ===== פעילויות, גיליון ומייל: משותף ללוח ולקוד הדיוור ===== */
const SH=(()=>{
const DF=['א','ב','ג','ד','ה','ו','ש'];
const Z={alot:'עה״ש',alot2:'עה״ש (72)',talit:'הנחת תפילין',netz:'הנץ החמה',netzN:'הנץ הנראה',shmaL:'סזק״ש מג״א לחומרא',shmaM:'סזק״ש מג״א',shmaM2:'סזק״ש מג״א (72)',shmaG:'סזק״ש גר״א',tfilaL:'סז״ת מג״א לחומרא',tfilaM:'סז״ת מג״א',tfilaM2:'סז״ת מג״א (72)',tfilaG:'סז״ת גר״א',biurM:'סוף ביעור חמץ מג״א',biurG:'סוף ביעור חמץ גר״א',tevila:'זמן טבילה בע״ש',chatzot:'חצות היום',minG:'מנחה גדולה',musaf:'סו״ז מוסף לכתחילה',seuda:'סו״ז סעודה בע״ש',minK:'מנחה קטנה',plag:'פלג המנחה',plagL:'פלג המנחה לחומרא',candle:'הדלקת נרות',yereim:'בין השמשות ליראים',shkia:'שקיעת החמה',shkiaH:'שקיעה מהגובה',tz20:'צאה״כ 20 דק׳',tz18:'צאה״כ גאונים',tzeit:'צאת הכוכבים',motz:'צאת שבת',motzCI:'צאת שבת חזו״א',rt:'רבינו תם',rtD:'רבינו תם במעלות',seuda4:'סו״ז סעודה רביעית',layla:'חצות הלילה'};
const UP=new Set(['talit','netz','minG','minK','plag','plagL','tzeit','tz18','tz20','rt','rtD','motz','motzCI','tevila']);
const rz=(k,t)=>UP.has(k)?Math.ceil(t/6e4)*6e4:t;
const evT=(e,a,zm,at)=>{let t;if(e.kind==='fix')t=at(a,e.time);else{const o=+e.off||0;t=rz(e.z,zm(a)[e.z])+o*6e4;const r=(+e.round||0)*6e4;if(r)t=Math.floor(t/r+1e-6)*r}return t};
const forBlock=(e,yt)=>{const d=e.days||'';return yt?!(d.includes('ש')&&!d.includes('yt')):!(d.includes('yt')&&!d.includes('ש'))};
const MM={'ניסן':1,'אייר':2,'סיון':3,'סיוון':3,'תמוז':4,'אב':5,'מנחם אב':5,'אלול':6,'תשרי':7,'חשון':8,'חשוון':8,'מרחשון':8,'מרחשוון':8,'כסלו':9,'כסליו':9,'טבת':10,'שבט':11,'אדר':12,'אדר א':14,'אדר ב':13};
const nq=t=>String(t??'').replace(/[׳״'"`’”]/g,'').replace(/[–—−]/g,'-').trim();
const ZA={'עלות השחר':'alot','עהש':'alot','ציצית ותפילין':'talit','טלית ותפילין':'talit','הנחת תפילין':'talit','הנץ':'netz','הנץ החמה':'netz','נץ':'netz','זריחה':'netz','הנץ הנראה':'netzN','נץ הנראה':'netzN','חצות':'chatzot','חצות היום':'chatzot','מנחה גדולה':'minG','מנחה קטנה':'minK','פלג':'plag','פלג המנחה':'plag','שקיעה':'shkia','שקיעת החמה':'shkia','שקיעה מהגובה':'shkiaH','צאת הכוכבים':'tzeit','צאהכ':'tzeit','רבינו תם':'rt','רת':'rt','הדלקת נרות':'candle','צאת השבת':'motz','צאת שבת':'motz','מוצאי שבת':'motz','מוצש':'motz'};
const pTime=t=>{t=nq(t);let m=t.match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(am|pm)?$/i);if(m){let h=+m[1];if(m[3])h=h%12+(/p/i.test(m[3])?12:0);return h<24&&+m[2]<60?{kind:'fix',time:String(h).padStart(2,'0')+':'+m[2],z:'shkia',off:0}:null}m=t.match(/^([א-ת ]+?)\s*(?:([+-])\s*(\d+))?$/);const z=m&&ZA[m[1].trim()];return z?{kind:'z',z,time:'08:00',off:m[3]?+(m[2]+m[3]):0}:null};
const pDays=t=>{t=nq(t);let o='';for(const[w,k]of[['ערב חג','erev'],['חוהמ','chm'],['חול המועד','chm'],['רח','rc'],['ראש חודש','rc'],['צום','fast'],['חג','yt'],['שבת','ש']])if(t.includes(w)){o+=k;t=t.replace(w,' ')}t=t.replace(/([א-ש])\s*-\s*([א-ש])/g,(_,a,b)=>{const i=DF.indexOf(a),j=DF.indexOf(b);return i<0||j<i?'':DF.slice(i,j+1).join('')});return DF.filter(d=>(t+o).includes(d)).join('')+o.replace(/ש/g,'')};
const parseRows=(rows,gs=[])=>{const r={has:true,events:[],yahr:[],msgs:[],mail:[],gev:{}},bad=[];rows.forEach((c,i)=>{const[k,a,b,d]=[0,1,2,3].map(j=>String(c[j]??'').trim()),K=nq(k);if(!K&&!a||K==='סוג')return;const er=m=>bad.push('שורה '+(i+1)+': '+m);
 if(K==='הודעה'){if(a)r.msgs.push(a)}else if(K==='שלט'){if(a)r.big=a}else if(K==='מייל'){if(a)r.mail.push(a)}else if(K==='קבוצה פעילה'){const q=nq(a);if(!q||q==='אוטומטי')r.sel='auto';else if(q==='ללא')r.sel='none';else{const g=gs.find(g=>nq(g.name)===q);if(g)r.sel=g.id;else er('הקבוצה ״'+a+'״ לא קיימת בלוח')}}else if(gs.some(g=>nq(g.name)===K)){const g=gs.find(g=>nq(g.name)===K),L=r.gev[g.id]??=[];if(nq(b)==='כותרת')L.push({id:'r'+i,name:a,kind:'head'});else{const t=pTime(b),q=nq(d);if(!a||!t)return er('השעה חסרה או לא זוהתה');const n=q.includes('ערב')?0:/^\d$/.test(q)?+q:'אבגדהוזח'.indexOf(q)+1;if(q&&!q.includes('ערב')&&n<1)return er('היום לא זוהה. כתבו ערב, א או ב');L.push({id:'r'+i,name:a,day:q?n:1,round:0,...t})}}else if(K==='יארצייט'){const p=nq(b).split(/\s+/),n=C.ungem(p[0]||''),q=p.slice(1).join(' '),m=MM[q]||MM[q.replace(/^ב/,'')];if(a&&n>0&&n<31&&m)r.yahr.push({id:'r'+i,name:a,d:n,m,note:d});else er('התאריך לא זוהה')}
 else{const B={'פעילות':'day','אירוע':'lesson','שבת':'shabbat'}[K];if(!B)return er('הסוג ״'+k+'״ לא מוכר');const t=pTime(b);if(!a||!t)return er('השעה חסרה או לא זוהתה');let D;if(B==='shabbat'){const q=nq(d).replace('ערב','');D=(q.includes('שבת')?'ש':'')+(q.includes('חג')?'yt':'')}else{D=pDays(d);if(!D)return er('הימים לא זוהו')}r.events.push({id:'r'+i,name:a,board:B,days:D,round:0,ref:nq(d).includes('ערב')?'fri':'sat',...t})}});return{r,bad}};
const daysLabel=d=>{const l=(d||'').replace(/[a-z]+/g,'');return l==='אבגדהוש'?'בכל יום':l==='אבגדהו'||l==='אבגדה'?'בימות החול':l==='ש'?'בשבת קודש':l==='ו'?'ביום שישי':l?'ימים '+[...l].map(x=>x+'׳').join(' '):'בחג'};
/* הגוש הבא של שבת או חג, ויום השליחה: היום החול האחרון שלפחות יומיים לפניו */
const nextBlock=(from,il)=>{let s=from;while(!C.info(s,il).holy)s++;while(C.info(s-1,il).holy)s--;let e=s;while(C.info(e+1,il).holy)e++;return[s,e]};
const sendDay=(s,il)=>{let t=s-2;while(C.info(t,il).holy)t--;return t};
/* ---- מתי לשלוח מייל ----
   weekly: ימים קבועים | once: תאריך אחד | holiday: before ימים לפני ערב החג.
   בשבת ובחג לא שולחים: מקדימים ליום החול שלפניהם. בערב שבת וחג לא מאוחר מ-13:00 */
const jobsOn=(a,L,il)=>{if(C.info(a,il).holy)return[];const ds=[a];for(let k=a+1;C.info(k,il).holy;k++)ds.push(k);const erev=ds.length>1,o=[];
 for(const j of L||[]){if(j.off||!/^\d\d:\d\d$/.test(j.time||''))continue;let ok=false;
  if(j.kind==='weekly')ok=ds.some(d=>(j.days||[]).includes(C.dow(d)));
  else if(j.kind==='once'){const m=(j.date||'').split('-').map(Number);ok=m.length===3&&!!m[2]&&ds.includes(C.g2a(m[0],m[1],m[2]))}
  else if(j.kind==='holiday'){const n=+j.before||0;for(const d of ds){const s=d+1+n;if(!C.info(s,il).holy||C.info(s-1,il).holy)continue;for(let q=s;C.info(q,il).holy;q++)if(C.info(q,il).yt)ok=true}}
  if(ok)o.push({j,t:erev&&j.time>'13:00'?'13:00':j.time})}
 return o.sort((x,y)=>x.t<y.t?-1:x.t>y.t?1:0)};
const freeMail=(j,shul)=>{const x=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),t=(j.text||'').trim();return{subject:(j.subject||'').trim()||'הודעה מ'+shul,text:shul+'\n\n'+t+'\n\nלהסרה מהרשימה השיבו למייל זה.',html:`<div dir="rtl" style="max-width:520px;margin:auto;font-family:Arial,sans-serif;color:#3b3020;border:2px solid #d6bf90"><div style="background:#f8f1e2;text-align:center;padding:16px;font-size:22px;font-weight:bold">${x(shul)}</div><div style="padding:18px 22px;font-size:18px;line-height:1.6;white-space:pre-wrap">${x(t)}</div><p style="font-size:12px;color:#777;text-align:center">להסרה מהרשימה השיבו למייל זה.</p></div>`}};
/* ---- קבוצות חגים ---- */
const WH={rh:['ראש השנה',i=>i.h.m===7&&i.h.d<3],yk:['יום כיפור',i=>!!i.kip],suk:['סוכות, חג ראשון',(i,il)=>i.h.m===7&&(i.h.d===15||!il&&i.h.d===16)],chs:['חול המועד סוכות',i=>i.h.m===7&&i.chm&&i.h.d!==21],hosh:['הושענא רבה',i=>i.h.m===7&&i.h.d===21],shm:['שמיני עצרת ושמחת תורה',i=>i.h.m===7&&i.yt&&i.h.d>21],chan:['חנוכה',i=>!!i.chan],pur:['פורים',i=>!!i.purim],shush:['שושן פורים',i=>!!i.shush],pes:['פסח, חג ראשון',(i,il)=>i.h.m===1&&(i.h.d===15||!il&&i.h.d===16)],chp:['חול המועד פסח',i=>i.h.m===1&&i.chm],pes7:['שביעי של פסח',i=>i.h.m===1&&i.yt&&i.h.d>20],shav:['שבועות',i=>i.h.m===3&&i.yt],fast:['צומות',i=>i.fast&&!i.av9],fged:['צום גדליה',i=>i.fast&&i.h.m===7],ften:['צום עשרה בטבת',i=>i.fast&&i.h.m===10],fest:['תענית אסתר',i=>i.fast&&(i.h.m===12||i.h.m===13)],ftam:['צום י״ז בתמוז',i=>i.fast&&i.h.m===4],av9:['תשעה באב',i=>!!i.av9],elul:['חודש אלול',i=>i.h.m===6],rc:['ראש חודש',i=>i.rc],lag:['ל״ג בעומר',i=>i.h.m===2&&i.h.d===18],tub:['ט״ו בשבט',i=>i.h.m===11&&i.h.d===15],tua:['ט״ו באב',i=>i.h.m===5&&i.h.d===15]};
/* תאריך עברי קבוע בכל שנה: 'h:יום.חודש-יום.חודש'. 12 הוא אדר, ובשנה מעוברת אדר ב׳ */
const hk=(d,m,y)=>(m===13?6:m===12?(y&&C.leap(y)?5:6):m>=7?m-7:m+6)*40+d;const wC=new Map;
const isW0=(k,a,il)=>{if(k.startsWith('d:')){const m=k.match(/^d:(\d+)-(\d+)$/);return!!m&&a>=+m[1]&&a<=+m[2]}if(k.startsWith('h:')){const m=k.match(/^h:(\d+)\.(\d+)-(\d+)\.(\d+)$/);if(!m)return false;const h=C.a2h(a),x=hk(h.d,h.m,h.y),p=hk(+m[1],+m[2]),q=hk(+m[3],+m[4]);return p<=q?x>=p&&x<=q:x>=p||x<=q}return!!WH[k]&&!!WH[k][1](C.info(a,il),il)};
const isW=(k,a,il)=>{const q=k+a+(il?'i':'g');let v=wC.get(q);if(v===undefined){if(wC.size>3e4)wC.clear();v=isW0(k,a,il);wC.set(q,v)}return v};
const runOf=(k,a,il)=>{let s=a;for(let n=0;n<800&&!isW(k,s,il);n++)s++;while(isW(k,s-1,il))s--;let e=s;while(isW(k,e+1,il))e++;return[s,e]};
const okRow=v=>!v.dis&&(v.kind==='z'||v.kind==='fix'&&!!v.time),filled=g=>g.events.some(okRow);
/* o: {a, s, e, il, sel}. sel: 'auto' | 'none' | מזהה. מחזיר {g, s, e} */
const pick=(gs,place,o)=>{if(o.sel==='none')return null;if(o.sel&&o.sel!=='auto'){const g=gs.find(g=>g.id===o.sel);if(!g||g.place!==place||!filled(g))return null;if(!g.when)return place==='shabbat'?{g,s:o.s,e:o.e}:{g,s:o.a,e:o.a};const[s,e]=runOf(g.when,o.a,o.il);return{g,s,e}}
 if(o.cal){const f=o.mail&&place==='shabbat'?o.s-1:o.a,t=o.mail&&place==='shabbat'?o.e:o.a;for(let a=f;a<=t;a++){if(o.cal[a]==='-'){if(!o.mail)return null;continue}const g=gs.find(g=>g.id===o.cal[a]);if(g&&g.place===place&&filled(g)){if(g.when)for(let k=0;k<60;k++)for(const d of[a+k,a-k])if(isW(g.when,d,o.il)){const[s,e]=runOf(g.when,d,o.il);return{g,s,e}}return place==='shabbat'?{g,s:o.s,e:o.e}:{g,s:a,e:a}}}}
 let b=null;for(const g of gs){if(g.place!==place||!g.when||!filled(g)||g.mix&&!o.mail&&C.info(o.a,o.il).holy)continue;const w=win(g,o);if(!w)continue;const n=g.once?-1:g.mix&&g.when!=='fast'&&o.a>=w.s&&o.a<=w.e?-.5:o.a<w.s?w.s-o.a:o.a>w.e?o.a-w.e:0;if(!b||n<b.n||n===b.n&&w.t-w.f<b.t-b.f)b={g,...w,n}}return b};
/* מתי תוכנית נכנסת ויורדת. in: ימים לפני (ריק = לבד), out: ימים אחרי, ob: יורדת כך וכך ימים לפני */
const win=(g,o)=>{const day=g.place==='day',I=o.mail?null:g.in!=null?+g.in:day?+g.lead||0:null,O=o.mail||g.ob!=null?0:+g.out||0,to=(s,e)=>!o.mail&&g.ob!=null?s-g.ob:e+O;
 if(I!=null||O)for(let d=o.a-O;d<=o.a+(I||0);d++)if(isW(g.when,d,o.il)){const[s,e]=runOf(g.when,d,o.il),f=s-(I||0),t=to(s,e);if(o.a>=f&&o.a<=t)return{s,e,f,t}}
 if(I==null)for(let d=day?o.a:o.s;d<=(day?o.a:o.e);d++)if(isW(g.when,d,o.il)){const[s,e]=runOf(g.when,d,o.il),t=to(s,e);if(o.mail||o.a<=t){let f=s-1;while(!day&&!C.info(f,o.il).holy)f--;return{s,e,f:day?s:f+1,t}}}
 return null};
/* הצום שחל בתאריך, בשמו */
const fastNm=(a,il)=>C.info(a,il).names.find(n=>/צום|תענית|תשעה/.test(n))||'';
const gname=(g,a,il)=>g.when==='fast'||g.mix&&!g.once?fastNm(a,il)||g.name:g.name;
/* כשכמה לוחות זמניים חלים ביום אחד, קובע המדויק יותר */
const pr_=g=>g.once?2:g.when==='fast'?0:1;
/* האם פעילות קבועה של ימות החול חלה ביום הזה */
const evDay=(e,a,il)=>{const i=C.info(a,il),d=e.days||'';if(i.yt&&i.w!==6)return d.includes('yt');if(d.includes('erev')&&C.info(a+1,il).yt||d.includes('chm')&&i.chm||d.includes('rc')&&i.rc||d.includes('fast')&&i.fast)return true;return d.replace(/[a-z]+/g,'').includes(DF[i.w])};
/* שעת סיום ושורת פירוט, כשנכתבו */
const tt=(q,hm)=>hm(q.t)+(q.till?'–'+q.till.replace(/^0/,''):''),nn=q=>q.n+(q.sub?', '+q.sub:'');
const same=n=>nq(n).replace(/^ערבית/,'מעריב');
/* סדר ידני: לשורה יש o. שורה בלי o נכנסת לפי השעה */
const dsp=L=>{if(!L.some(x=>x.o!=null))return L;const A=L.filter(x=>x.o!=null).sort((a,b)=>a.o-b.o);for(const x of L.filter(x=>x.o==null)){let i=A.findIndex(y=>y.t>x.t);A.splice(i<0?A.length:i,0,x)}return A};
/* שורות הקבוצה: [{head}] או [{n,t}] */
const groupRows=(p,o,K)=>{const{g}=p,base=g.place==='day'?Math.max(p.s,Math.min(o.a,p.e)):p.s,nm=k=>K.names?.[k]||Z[k],S=[{r:[]}];
 const fri=g.mix&&C.dow(base)===5;
 for(const v of g.events){if(fri&&/^מעריב/.test(same(v.name)))continue;if(v.kind==='head'&&!v.dis){S.push({head:v.name,r:[]});continue}if(!okRow(v))continue;const d=v.day==null?1:+v.day,a=d<1?p.s-1+d:base-1+d;S.at(-1).r.push({n:v.name,t:evT(v,a,K.zm,K.at),o:v.o,till:v.till,sub:v.sub})}
 if(g.mix&&g.place==='day'){const h=new Set(g.events.filter(okRow).map(v=>same(v.name)));for(const v of K.events||[])if(v.board==='day'&&!v.dis&&!h.has(same(v.name))&&evDay(v,base,o.il))S[0].r.push({n:v.name,t:evT(v,base,K.zm,K.at)})}
 if(g.auto){let s=p.s,e=p.e;while(C.info(s-1,o.il).holy)s--;while(C.info(e+1,o.il).holy)e++;const f=S.find(x=>x.r.length)||S[0];f.r.push({n:nm('candle'),t:K.zm(s-1).candle});S.at(-1).r.push({n:C.dow(e)===6?nm('motz'):isW('yk',e,o.il)?'צאת הצום':'צאת החג',t:rz('motz',K.zm(e).motz)})}
 return S.flatMap(x=>[...(x.head&&x.r.length?[{head:x.head}]:[]),...dsp(x.r.sort((a,b)=>a.t-b.t))])};
/* K: {il, names, zm, at, hm, events, notes, shul, ks} */
const mail=(s,e,K)=>{const O={mail:true,a:s-1,s,e,il:K.il,cal:K.cal,sel:(q=>{const g=(K.groups||[]).find(g=>g.id===q);if(!g)return q==='none'?q:'auto';if(!filled(g))return'auto';if(g.when){const f=g.place==='shabbat'?s:s-1,t=g.place==='shabbat'?e:s+6;let ok=false;for(let a=f;a<=t;a++)ok=ok||isW(g.when,a,K.il);if(!ok)return'auto'}return q})(K.sel)},G=pick(K.groups||[],'shabbat',O),gsec=(p,t)=>{const o=[[t,[]]];for(const q of groupRows(p,{...O,a:p.s},K))q.head?o.push([q.head,[]]):o.at(-1)[1].push([nn(q),tt(q,K.hm)]);return o.filter(x=>x[1].length)};const I=C.info(s,K.il),yt=I.yt,nm=k=>K.names?.[k]||Z[k],p=C.parasha(s,K.il),h=C.a2h(s),title=G&&(yt||!G.g.when)?G.g.name:yt?(I.names[0]||'חג'):p&&C.dow(s)===6?'שבת פרשת '+p:'שבת '+(I.names[0]||'');
 const T=v=>evT(v,v.board==='shabbat'&&v.ref==='fri'?s-1:v.board==='shabbat'?e:e+1,K.zm,K.at);
 const L=K.events.filter(v=>!v.dis&&v.board==='shabbat'&&forBlock(v,yt)).map(v=>[v.name,T(v),v]);const hz=z=>(K.cx||[]).includes(z)||K.events.some(v=>v.board==='shabbat'&&v.kind==='z'&&v.z===z&&!+v.off);if(!hz('candle'))L.push([nm('candle'),K.zm(s-1).candle]);if(!hz('motz'))L.push([nm('motz'),rz('motz',K.zm(e).motz)]);if(yt&&C.dow(e)!==6)L.forEach(x=>{if(x[0]===nm('motz')||x[0]==='צאת שבת')x[0]='צאת החג'});L.sort((x,y)=>x[1]-y[1]);
 const sec=G?gsec(G,G.g.name):[[title,L.map(([n,t,v])=>[nn({n,sub:v?.sub}),tt({t,till:v?.till},K.hm)])]];const W=(K.groups||[]).filter(g=>g.place==='day'&&g.when&&filled(g)&&O.sel!=='none').map(g=>{for(let a=s-1;a<s+7;a++)if(isW(g.when,a,K.il)){const[x,y]=runOf(g.when,a,K.il);return{g,s:x,e:y}}}).filter(Boolean).filter((p,i,A)=>!p.g.mix||!A.some(q=>q!==p&&q.g.mix&&pr_(q.g)>pr_(p.g)&&q.s<=p.s&&q.e>=p.s)).sort((a,b)=>a.s-b.s);if(O.sel!=='auto'&&O.sel!=='none'){const p=pick(K.groups||[],'day',O);if(p&&!W.some(w=>w.g.id===p.g.id))W.unshift(p)}for(const p of W){const h=C.a2h(p.s);sec.push(...gsec(p,gname(p.g,p.s,K.il)+(p.g.when?' ('+C.gem(h.d)+' '+C.mname(h.y,h.m)+')':'')))}const D=K.events.filter(v=>!v.dis&&v.board==='day').map(v=>[v.name,T(v),daysLabel(v.days),v]).sort((x,y)=>x[1]-y[1]);if(D.length)sec.push(['פעילויות בימות החול',D.map(([n,t,d,v])=>[nn({n,sub:v.sub})+(d==='בימות החול'?'':' ('+d+')'),tt({t,till:v.till},K.hm)])]);
 const Q=K.events.filter(v=>!v.dis&&v.board==='lesson').map(v=>[v.name+', '+daysLabel(v.days),K.hm(T(v))]);if(Q.length)sec.push(['אירועים',Q]);if(K.ks?.length){const z=K.zm(e);sec.push(['זמני היום ל'+(yt?'חג':'שבת'),K.ks.filter(k=>z[k]).map(k=>[nm(k),K.hm(rz(k,z[k]))])])}
 const date=C.gem(h.d)+' '+C.mname(h.y,h.m)+' '+C.gem(h.y),x=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),nt=K.notes||[];
 const text=[K.shul,'זמני '+title+', '+date,'',...nt,...(nt.length?['']:[]),...sec.flatMap(([t,r])=>[t+':',...r.map(([n,v])=>n+' - '+v),''])].join('\n').trim();
 const html=`<div dir="rtl" style="max-width:520px;margin:auto;font-family:Arial,sans-serif;color:#2a0508;border:3px solid #c9a227"><div style="background:#4a1216;color:#f8e05f;text-align:center;padding:16px"><div style="font-size:24px;font-weight:bold">${x(K.shul)}</div><div style="font-size:18px;color:#ffffca">${x(title)}<br>${x(date)}</div></div><div style="padding:14px 20px">${nt.map(n=>`<p style="font-size:17px;font-weight:bold;text-align:center">${x(n)}</p>`).join('')}${sec.map(([t,r])=>`<h3 style="color:#7a1530;margin:16px 0 6px">${x(t)}</h3><table dir="rtl" width="100%" style="border-collapse:collapse;font-size:17px">${r.map(([n,v])=>`<tr><td style="padding:6px 0;border-bottom:1px solid #eadfca;text-align:right">${x(n)}</td><td style="padding:6px 0;border-bottom:1px solid #eadfca;text-align:left;font-weight:bold">${v}</td></tr>`).join('')}</table>`).join('')}<p style="font-size:13px;color:#777;margin-top:18px">להסרה מהרשימה השיבו למייל זה.</p></div></div>`;
 return{subject:'זמני הפעילויות: '+title+' | '+K.shul,text:text+'\n\nלהסרה מהרשימה השיבו למייל זה.',html}};
/* החגים הקרובים: כל שורה, האם היא שעה שנכתבה ביד, ומה כדאי לבדוק בה */
const hagNext=(a,G,K,n)=>{const o=[],md=t=>{const p=K.hm(t).split(':').map(Number);return p[0]*60+p[1]};
 for(const g of G){if(!g.when||g.once||g.place===''||!filled(g))continue;let[s,e]=runOf(g.when,a,K.il);if(s<=a)[s,e]=runOf(g.when,e+1,K.il);if(!isW(g.when,s,K.il)||s-a>n)continue;const i=C.info(s,K.il);if(!(i.yt||i.fast||i.purim||i.shush||i.chan||i.chm))continue;
  const cz=K.zm(s-1).candle,mz=rz('motz',K.zm(e).motz),R=[];let fx=0,tp=0;
  for(const v of g.events){if(v.dis)continue;if(v.kind==='head'){R.push({head:v.name});continue}if(!okRow(v))continue;const d=v.day==null?1:+v.day,q=d<1?s-1+d:s-1+d,t=evT(v,q,K.zm,K.at),x={n:v.name,t:K.hm(t),m:md(t)};if(v.kind==='fix'){x.fix=1;fx++}R.push(x)}
  if(i.yt)for(const x of R){if(!x.fix)continue;const w=x.n.trim().split(/\s+/),k=w.slice(1).join(' ');
   if(/כניס|הדלקת/.test(x.n)&&Math.abs(x.m-md(cz))>4)x.tip='הדלקת נרות לפי החישוב היא ב־'+K.hm(cz);
   else if(/^שקיעה/.test(x.n)&&Math.abs(x.m-md(K.zm(e).shkia))>2)x.tip='השקיעה לפי החישוב היא ב־'+K.hm(K.zm(e).shkia);
   else if(/מוצ|מויו|צאת|יציאת/.test(x.n)&&(x.m<md(mz)-1||x.m>md(mz)+25))x.tip='צאת החג לפי החישוב הוא ב־'+K.hm(mz);
   if(!x.tip&&/^מעריב/.test(x.n)&&k){const y=R.find(y=>!y.head&&/^מנחה/.test(y.n)&&y.n.trim().split(/\s+/).slice(1).join(' ')===k);if(y&&x.m<=y.m)x.tip='מוקדם מ״'+y.n+'״, שרשומה ב־'+y.t}
   if(x.tip)tp++}
  o.push({id:g.id,nm:gname(g,s,K.il),s,e,in:s-a,rows:R,fix:fx,tips:tp})}
 for(let d=a+1;d<=a+Math.min(n,8);d++){const i=C.info(d,K.il);if(i.yt&&!C.info(d-1,K.il).yt&&!G.some(g=>g.when&&!g.once&&g.place!==''&&filled(g)&&isW(g.when,d,K.il)))o.push({id:'x'+d,nm:i.names[0]||'חג',s:d,e:d,in:d-a,rows:[],fix:0,tips:0,miss:1})}
 return o.sort((x,y)=>x.s-y.s)};
return{tt,nn,hagNext,dsp,fastNm,gname,WH,isW,win,runOf,pick,groupRows,filled,okRow,DF,Z,UP,rz,evT,forBlock,MM,nq,parseRows,daysLabel,nextBlock,sendDay,jobsOn,freeMail,mail}})();
