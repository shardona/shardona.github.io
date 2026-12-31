import http from 'node:http';import net from 'node:net';import fs from 'node:fs';import {spawn} from 'node:child_process';
const db=JSON.parse(fs.readFileSync('tdb2.json')),K=db['priv/keys'];const fd=JSON.parse(db['feed/'+K.mail].j);fd.evt='http://127.0.0.1:9101/evt/x/l';fd.people=['a@x.com','b@x.com','c@x.com'];fd.beat='http://127.0.0.1:9101/beat/'+K.screen;db['feed/'+K.mail]={j:JSON.stringify(fd)};
let deny=0;const EV=[];const srv=http.createServer((q,r)=>{let b='';q.on('data',d=>b+=d);q.on('end',()=>{const p=q.url.slice(1);if(q.method==='PATCH'){if(!p.endsWith(K.mail)){deny++;r.writeHead(403);return r.end()}const f=JSON.parse(b).fields;db[p]=Object.fromEntries(Object.entries(f).map(([k,v])=>[k,v.stringValue??+v.integerValue]));return r.end('{}')}if(p.startsWith('evt/')){return r.end(JSON.stringify({documents:EV.slice().reverse().map(e=>({name:'x',createTime:new Date(e.t).toISOString(),fields:{t:{integerValue:String(e.t)},w:{stringValue:e.w}}}))}))}const d=db[p];if(!d){r.writeHead(404);return r.end('{}')}r.end(JSON.stringify({fields:Object.fromEntries(Object.entries(d).map(([k,v])=>[k,typeof v==='number'?{integerValue:String(v)}:typeof v==='object'?{bytesValue:v.__b}:{stringValue:v}]))}))})}).listen(9101);
let mails=[],die=99,conns=0;net.createServer(s=>{conns++;let data=false,buf='',to='';s.write('220 x\r\n');s.on('error',()=>{});s.on('data',d=>{buf+=d;for(;;){if(data){const i=buf.indexOf('\r\n.\r\n');if(i<0)return;mails.push({to,raw:buf.slice(0,i)});buf=buf.slice(i+5);data=false;s.write('250 ok\r\n');continue}const i=buf.indexOf('\r\n');if(i<0)return;const l=buf.slice(0,i);buf=buf.slice(i+2);if(/^EHLO|^HELO/.test(l))s.write('250 x\r\n');else if(/^RCPT/.test(l)){to=l.match(/<(.*?)>/)[1];if(mails.length>=die){s.write('451 temp\r\n')}else s.write('250 ok\r\n')}else if(l==='DATA'){data=true;s.write('354 go\r\n')}else if(l==='QUIT'){s.write('221 bye\r\n');s.end()}else s.write('250 ok\r\n')}})}).listen(9102);
const run=(now,mode='tick',env={})=>new Promise(ok=>{let o='';const c=spawn('node',['diuur/run.mjs'],{env:{...process.env,BASE:'http://127.0.0.1:9101/',SMTP_TEST:'9102',NOW:String(now),MODE:mode,MAIL_KEY:K.mail,GMAIL_USER:'oel@x.com',GMAIL_APP_PASSWORD:'x',...env}});c.stdout.on('data',d=>o+=d);c.stderr.on('data',d=>o+=d);c.on('close',k=>ok([k,o.trim().replace(/\n/g,' | ')]))});
import crypto from 'node:crypto';
const PH=[];http.createServer((q,r)=>{const b=[];q.on('data',d=>b.push(d));q.on('end',()=>{PH.push({u:q.url,h:q.headers,b:Buffer.concat(b).toString('base64')});r.writeHead(q.url.includes('gone')?410:201);r.end()})}).listen(9103);
const ec=()=>{const e=crypto.createECDH('prime256v1');e.generateKeys();return{pub:e.getPublicKey('base64url'),priv:e.getPrivateKey('base64url'),auth:crypto.randomBytes(16).toString('base64url')}};
const A1=ec(),A2=ec(),vk=crypto.generateKeyPairSync('ec',{namedCurve:'P-256'}).privateKey.export({format:'jwk'});
const u=x=>'http://127.0.0.1:9103/'+x;const SK=K.screen;
const pd=(quiet=[])=>{db['feed/push'+SK+'push']={j:JSON.stringify({k:{x:vk.x,y:vk.y,d:vk.d},subs:[u('p1'),u('gone2'),u('nokeys')],kx:{[u('p1')]:[A1.pub,A1.auth],[u('gone2')]:[A2.pub,A2.auth]},quiet})}};pd();
const cfg=(w)=>{const f=JSON.parse(db['feed/'+K.mail].j);f.watch={on:true,from:'06:00',to:'22:00',tam:false,hag:false,...w};f.jobs=[];db['feed/'+K.mail]={j:JSON.stringify(f)}};
db['mstate/'+K.mail]={j:JSON.stringify({since:'1',bak:'999999'})};
const at=(d,h,m=0)=>Date.UTC(2026,11,d,h-2,m);
const T=async(n,now,beat)=>{db['beat/'+SK]={t:beat};const b=mails.length,p=PH.length,r=await run(now,'tick',{PUSH_TEST:'1'});console.log(n,'|',r[0],r[1],'| push',PH.slice(p).map(x=>x.u).join(),'| mail',mails.slice(b).map(x=>x.to).join())};
cfg({ml:''});
await T('ok',at(30,20),at(30,19,55));
await T('down in hours',at(30,21),at(30,20,15));
await T('again silent',at(30,21,40),at(30,20,15));
await T('back',at(30,21,55),at(30,21,50));
await T('night down 22:31',at(30,23,20),at(30,22,31));
await T('night later',at(31,3,0),at(30,22,31));
await T('morning back',at(31,6,33),at(31,6,30));
await T('quiet after',at(31,7,30),at(31,7,25));
await T('night2 down',at(31,23,30),at(31,22,10));
await T('still down at 6',at(32,6,20),at(31,22,10));
cfg({ml:'me@home.com'});
await T('back + mail',at(32,8,0),at(32,7,58));
await T('friday 14 silent',at(32,14,0),at(32,12,0));
await T('shabbat silent',at(33,11,0),at(32,12,0));
await T('sat 17:45',at(33,17,45),at(32,12,0));await T('sat night',at(33,20,0),at(32,12,0));await T('sat back',at(33,21,0),at(33,20,55));
pd([[at(33,0),at(36,0)]]);await T('quiet window',at(34,9,0),at(34,8,55));pd();
{const p=PH.length,r=await run(at(34,10),'push',{PUSH_TEST:'1'});console.log('test mode',r,PH.length-p)}
{delete db['feed/push'+SK+'push'];const r=await run(at(34,10),'push',{PUSH_TEST:'1'});console.log('no phone',r)}
fs.writeFileSync('ph.json',JSON.stringify({PH,A1,vk}));console.log('denied writes',deny);process.exit()
