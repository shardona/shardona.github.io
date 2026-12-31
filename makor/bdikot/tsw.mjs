// הרצת ההתראה עצמה מול שרת מדומה
import fs from 'node:fs';import vm from 'node:vm';
const st=new Map(),H={},N=[],P=[];let docs=[],cmd={t:1,do:'x'},fail=false;
const cache={match:async k=>st.has(k)?new Response(st.get(k)):undefined,put:async(k,r)=>{st.set(k,await r.text())}};
const ctx={self:null,importScripts(){},caches:{open:async()=>cache},clients:{matchAll:async()=>[{url:'https://x/3/',postMessage:m=>P.push(m.push)}],openWindow:async u=>N.push('open '+u)},registration:{showNotification:async(t,o)=>N.push(t+' || '+o.body.replace(/\n/g,' / '))},addEventListener:(k,f)=>H[k]=f,skipWaiting(){},location:{origin:'https://x'},Response,AbortSignal,Intl,URL,Date,JSON,Math,Set,Promise,Uint8Array,Blob,atob,
 fetch:async u=>{if(fail)throw 1;return new Response(JSON.stringify(u.includes('/l?')?{documents:[...docs].sort((a,b)=>b.t-a.t).map(d=>({fields:{t:{integerValue:String(d.t)},w:{stringValue:d.w}}}))}:{fields:{j:{stringValue:JSON.stringify(cmd)}}}))}};ctx.self=ctx;
vm.runInNewContext(fs.readFileSync('site/sw.js','utf8'),ctx);
st.set('/push-cfg',JSON.stringify({evt:'https://x/evt/K/l',cmd:'https://x/board/cmd'}));st.set('/push-seen',String(Date.now()-1e4));
const push=async()=>{let p;H.push({waitUntil:q=>p=q});await p};const now=Date.now();
docs=[{t:now-9e6,w:'in'},{t:now-3000,w:'close'}];await push();await push();docs.push({t:now-1000,w:'key'},{t:now,w:'bad'});await push();cmd={t:Date.now(),do:'ping'};await push();fail=true;await push();
let q;H.notificationclick({notification:{close(){}},waitUntil:p=>q=p});await q;
console.log(N.join('\n'));console.log('posted',P.length);
fail=false;N.length=0;{let p;H.push({data:{json:()=>({t:'המסך לא מגיב',x:'הסימן האחרון…',i:5})},waitUntil:q=>p=q});await p;H.push({data:{json(){throw 1}},waitUntil:q=>p=q});await p}console.log('TEXT',N.join(' ;; '));
