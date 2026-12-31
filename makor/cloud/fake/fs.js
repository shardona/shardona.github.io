// מסד מדומה בדפדפן, עם שיתוף בין לשוניות דרך השרת של הבדיקה
const L=[];const J=x=>JSON.parse(JSON.stringify(x));
export class Bytes{static fromUint8Array(z){return{__b:btoa(String.fromCharCode(...z))}}}
export const initializeFirestore=()=>({}),persistentLocalCache=()=>({}),persistentMultipleTabManager=()=>({}),memoryLocalCache=()=>({});
export const doc=(f,p)=>({p}),collection=(f,p)=>({c:p}),query=(c,...o)=>({...c,...Object.assign({},...o)}),orderBy=(k,d)=>({ob:k,od:d}),limit=n=>({lm:n}),documentId=()=>'__id',startAt=v=>({sa:v}),endAt=v=>({ea:v});
const rq=async(m,p,d)=>{const r=await window.fdb(m,p,JSON.stringify(d??null),window.__uid||'');if(r==='denied')throw Object.assign(new Error('denied '+m+' '+p),{code:'permission-denied'});return JSON.parse(r)};
const snap=(p,d)=>({id:p.split('/').pop(),exists:()=>d!=null,data:()=>d??undefined,metadata:{fromCache:false,hasPendingWrites:false}});
export const getDoc=async r=>snap(r.p,await rq('get',r.p)),getDocFromServer=getDoc;
export const setDoc=async(r,d)=>{await rq('set',r.p,d);poke()},deleteDoc=async r=>{await rq('del',r.p);poke()};
export const writeBatch=()=>{const q=[];return{set:(r,d)=>q.push([r,d]),delete:r=>q.push([r]),commit:async()=>{for(const[r,d]of q)await rq(d===undefined?'del':'set',r.p,d);poke()}}};
const qf=(r,a)=>{let e=Object.entries(a);if(r.ob==='__id'){e.sort((x,y)=>x[0]<y[0]?-1:1);e=e.filter(x=>(!r.sa||x[0]>=r.sa)&&(!r.ea||x[0]<=r.ea))}else if(r.ob)e.sort((x,y)=>(x[1][r.ob]-y[1][r.ob])*(r.od==='desc'?-1:1));if(r.lm)e=e.slice(0,r.lm);return e};export const getDocs=async r=>({docs:qf(r,await rq('list',r.c)).map(([i,d])=>snap(i,d))});const poke=()=>L.forEach(f=>f());setInterval(poke,400);
export const onSnapshot=(r,o,ok,er)=>{if(typeof o==='function'){er=ok;ok=o}let last;const f=async()=>{try{if(r.c){const a=await rq('list',r.c),fc=!!window.__off,k=JSON.stringify(a)+fc;if(k!==last){last=k;ok({metadata:{fromCache:fc,hasPendingWrites:false},docs:qf(r,a).map(([i,d])=>snap(i,d))})}}else{const a=await rq('get',r.p),k=JSON.stringify(a);if(k!==last){last=k;ok(snap(r.p,a))}}}catch(e){L.splice(L.indexOf(f),1);er&&er(e)}};L.push(f);f();return()=>L.splice(L.indexOf(f),1)};
