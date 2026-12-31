/* ===== שליחה ===== */
const LIST='אורחים';
function fmt_(ms,f){return Utilities.formatDate(new Date(ms),CFG.tz,f)}
function today_(){const p=fmt_(Date.now(),'yyyy-M-d').split('-').map(Number);return C.g2a(p[0],p[1],p[2])}
function at_(a,t){const g=C.a2g(a);return Utilities.parseDate(g.y+'-'+g.m+'-'+g.d+' '+t,CFG.tz,'yyyy-M-d HH:mm').getTime()}
function pull_(u){const r=UrlFetchApp.fetch(u,{muteHttpExceptions:true});if(r.getResponseCode()===404)return null;if(r.getResponseCode()!==200)throw new Error('אין גישה לנתוני הלוח בענן ('+r.getResponseCode()+')');return JSON.parse(r.getContentText()).fields||{}}
function ping_(){if(CFG.ping)try{UrlFetchApp.fetch(CFG.ping,{method:'post',headers:{'X-HTTP-Method-Override':'PATCH'},contentType:'application/json',payload:JSON.stringify({fields:{t:{integerValue:String(Date.now())}}}),muteHttpExceptions:true})}catch(e){}}
/* בענן: המפתח נמצא בתא B1 בלשונית config, ולא בקוד */
function key_(){const sh=SpreadsheetApp.getActive().getSheetByName('config'),k=sh?String(sh.getRange('B1').getValue()).trim():'';return/^[a-z0-9]{40}$/.test(k)?k:''}
function link_(){if(!CFG.base)return true;const k=key_();if(!k)return false;CFG.feed=CFG.base+'feed/'+k;CFG.ping=CFG.base+'beat/'+k;CFG.board=CFG.base+'board/';return true}
function conf_(){if(!link_())throw new Error('חסר מפתח הדיוור. מעתיקים אותו מהלוח (הגדרות, מיילים, חיבור Gmail) ומדביקים בתא B1 בלשונית config.');if(CFG.feed){const f=pull_(CFG.feed);if(!f||!f.j)throw new Error('עוד אין נתונים בענן. פתחו את הלוח עם חשבון המנהל, שנו משהו ונסו שוב.');Object.assign(CFG,JSON.parse(f.j.stringValue));live_();return}
const sh=SpreadsheetApp.getActive().getSheetByName('config');if(!sh||sh.getLastRow()<2)return;const t=sh.getRange(2,1,sh.getLastRow()-1,1).getValues().map(r=>String(r[0]).replace(/^~/,'')).join('');if(!t)return;let o;try{o=JSON.parse(t)}catch(e){throw new Error('הגדרות הדיוור פגומות. לחצו ״עדכן את הדיוור״ בלוח.')}Object.assign(CFG,o)}
/* הזמנים וההודעות נקראים מהלוח עצמו, כך שגם שינוי של עוזר מגיע למיילים */
function live_(){const g=k=>{const f=pull_(CFG.board+k);return f&&f.j?JSON.parse(f.j.stringValue):null},E=g('events'),G=g('groups'),R=Object.assign({},g('rest'),g('data'));if(!E||!G)return;CFG.events=E.filter(e=>!e.dis);CFG.groups=G;['names','sel','until','cal','loc','il','hok'].forEach(k=>{if(k in R)CFG[k]=R[k]});if(R.notes)CFG.msgs=R.notes.filter(n=>!n.off).map(n=>({t:String(n.k==='text'?n.text:'תמונה: '+(n.name||'')).slice(0,300),from:n.from||'',to:n.to||''}));CFG.cx=['candle','motz'].filter(z=>!E.some(v=>v.board==='shabbat'&&v.kind==='z'&&v.z===z&&!+v.off&&!v.dis))}
function sel_(){if(!CFG.sel||CFG.sel==='auto')return'auto';if(CFG.until){const p=CFG.until.split('-').map(Number);if(today_()>C.g2a(p[0],p[1],p[2]))return'auto'}return CFG.sel}
function data_(){
  if(!CFG.sheet)return{events:CFG.events,mail:[],groups:CFG.groups,sel:sel_()};
  const m=CFG.sheet.match(/\/d\/([\w-]+)/),g=(CFG.sheet.match(/gid=(\d+)/)||[])[1]||0;
  const r=UrlFetchApp.fetch('https://docs.google.com/spreadsheets/d/'+m[1]+'/export?format=csv&gid='+g,{muteHttpExceptions:true}),t=r.getContentText();
  if(r.getResponseCode()!==200||/^\s*</.test(t))throw new Error('אין גישה לגיליון הפעילויות. בדקו שהשיתוף שלו פתוח לצפייה.');
  const p=SH.parseRows(Utilities.parseCsv(t),CFG.groups);if(p.bad.length)throw new Error('יש שורות שלא נקראו בגיליון הפעילויות: '+p.bad.join('; '));
  const b=p.r.events.map(e=>e.board);return{events:CFG.events.filter(e=>b.indexOf(e.board)<0).concat(p.r.events),mail:p.r.mail,sel:p.r.sel||'auto',groups:CFG.groups.map(x=>p.r.gev[x.id]?Object.assign({},x,{events:p.r.gev[x.id]}):x)};
}
function build_(s,e){const d=data_();return SH.mail(s,e,{il:CFG.il,names:CFG.names,shul:CFG.shul,ks:CFG.ks,groups:d.groups,sel:d.sel,cal:CFG.cal,cx:CFG.cx,events:d.events,notes:d.mail.concat((CFG.note||'').split('\n').filter(String)),zm:a=>C.zmanim(a,CFG.loc),at:at_,hm:ms=>fmt_(ms,'H:mm')})}
function jobMail_(j,a){if(j.what==='text')return (j.text||'').trim()?SH.freeMail(j,CFG.shul):null;const b=SH.nextBlock(a+1,CFG.il);return build_(b[0],b[1])}
function people_(){const sh=SpreadsheetApp.getActive().getSheetByName(LIST);if(!sh)throw new Error('לא נמצאה לשונית '+LIST);const seen={};
  const rows=sh.getDataRange().getValues().slice(1),no=rows.filter(r=>String(r[2]).trim()==='לא').map(r=>String(r[1]).trim().toLowerCase());no.forEach(m=>seen[m]=true);
  return rows.concat((CFG.people||[]).map(m=>['',m,''])).filter(r=>{const m=String(r[1]).trim().toLowerCase();if(!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(m)||String(r[2]).trim()==='לא'||seen[m])return false;return seen[m]=true}).map(r=>String(r[1]).trim())}
function sendTo_(list,m){list.forEach(to=>MailApp.sendEmail({to:to,subject:m.subject,body:m.text,htmlBody:m.html,name:CFG.shul}))}
function me_(){return Session.getEffectiveUser().getEmail()}
/* key מזהה שליחה אחת. מי שכבר קיבל אותה לא יקבל שוב, גם אם השליחה נקטעה באמצע */
function sendAll_(key,m){
  const P=PropertiesService.getScriptProperties(),lock=LockService.getScriptLock();if(!lock.tryLock(1000))return -1;
  try{const fin=JSON.parse(P.getProperty('fin')||'[]');if(fin.indexOf(key)>=0)return 0;
    const done=JSON.parse(P.getProperty('done')||'{}'),old=done.key===key?done.to:[],list=people_().filter(x=>old.indexOf(x)<0);
    if(list.length>MailApp.getRemainingDailyQuota())throw new Error('ברשימה '+list.length+' נמענים, יותר מהמכסה שנותרה היום ב-Gmail. לא נשלח דבר.');
    list.forEach(x=>{sendTo_([x],m);old.push(x);P.setProperty('done',JSON.stringify({key:key,to:old}))});
    P.setProperty('fin',JSON.stringify(fin.concat(key).slice(-40)));return list.length}
  finally{lock.releaseLock()}
}
/* הודעת תקלה אחת לכל תקלה ביום */
function fail_(id,e){const P=PropertiesService.getScriptProperties(),k=today_()+'|'+id;if(P.getProperty('err')===k)return;P.setProperty('err',k);MailApp.sendEmail(me_(),'מייל המלון לא נשלח',String(e.message||e))}
function beat_(){if(CFG.beat){const f=pull_(CFG.beat);return f&&f.t?+(f.t.integerValue||f.t.doubleValue||0):0}const sh=SpreadsheetApp.getActive().getSheetByName('config');return sh?+String(sh.getRange('C1').getValue()).replace(/\D/g,''):0}
/* סיכום שבועי למנהל בלבד: מה יעלה בשבת הקרובה ומה כדאי לבדוק */
function sum_(a){
  const b=SH.nextBlock(a+1,CFG.il),m=build_(b[0],b[1]),iso=t=>{const p=t.split('-').map(Number);return C.g2a(p[0],p[1],p[2])},x=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
  const L=(CFG.msgs||[]).filter(n=>n.t&&n.t.trim()&&(!n.to||iso(n.to)>=b[0])&&(!n.from||iso(n.from)<=b[1])),end=(CFG.msgs||[]).filter(n=>n.t&&n.to&&iso(n.to)>=a&&iso(n.to)<b[0]);
  const W=[],s=sel_();if(s!=='auto'){const g=(CFG.groups||[]).find(g=>g.id===s);W.push('בחרת ביד מה מוצג'+(g?' ('+g.name+')':'')+', ולכן התזמון האוטומטי לא פועל.')}
  if(!L.length)W.push('אין הודעות שיוצגו במסך בשבת.');if(CFG.watch&&CFG.watch.on){let t=0;try{t=beat_()}catch(e){}if(!t)W.push('עוד לא התקבל סימן מהמסך במלון.');else if(Date.now()-t>27e5)W.push('המסך במלון לא מגיב מאז '+fmt_(t,'d.M')+' בשעה '+fmt_(t,'H:mm')+'.')}
  let n=0;try{n=people_().length}catch(e){}const N=upcoming_(6).filter(t=>t.indexOf('סיכום')<0).slice(0,3);
  const S=[['כדאי לבדוק',W],['הודעות שיהיו במסך',L.map(n=>n.t+(n.to?' (עד '+n.to.split('-').reverse().map(Number).join('.')+')':''))],['הודעות שיורדות לפני שבת',end.map(n=>n.t)],['המיילים הבאים לאורחים ('+n+' נמענים)',N]].filter(q=>q[1].length);
  return{subject:'לבדיקה: '+m.subject,text:'כך ייראו הזמנים. אם משהו לא נכון, אפשר עוד לתקן בלוח.\n\n'+S.map(q=>q[0]+':\n'+q[1].map(t=>'- '+t).join('\n')).join('\n\n')+'\n\n'+m.text.replace(/\n+להסרה מהרשימה[^\n]*\s*$/,''),html:'<div dir="rtl" style="max-width:520px;margin:auto;font-family:Arial,sans-serif;color:#2b2f3a;font-size:16px;line-height:1.5"><p>כך ייראו הזמנים. אם משהו לא נכון, אפשר עוד לתקן בלוח.</p>'+S.map(q=>'<p style="margin:14px 0 4px;font-weight:bold">'+x(q[0])+'</p><ul style="margin:0;padding-right:20px">'+q[1].map(t=>'<li style="white-space:pre-wrap">'+x(t)+'</li>').join('')+'</ul>').join('')+'<hr style="margin:20px 0;border:0;border-top:1px solid #ddd">'+m.html.replace(/<p[^>]*>להסרה מהרשימה[^<]*<\/p>/,'')+'</div>'}}
/* הודעה לשליחה מיידית מתוך ״הודעה לכולם״. לא יוצאת בשבת, בחג ואחרי הדלקת נרות */
function now_(a,now){if(C.info(a,CFG.il).holy||C.info(a+1,CFG.il).holy&&now>=C.zmanim(a,CFG.loc).candle)return;(CFG.jobs||[]).filter(j=>j.now&&!j.off&&now-j.t<108e5).forEach(j=>{try{sendAll_('now|'+j.id,SH.freeMail(j,CFG.shul))}catch(e){fail_(j.id,e)}})}
/* התראה לטלפונים של המנהל, וגם למייל שהוא כתב, אם כתב */
function tell_(t,x){if(typeof PUSH_==='function')try{PUSH_(t,x)}catch(e){}const m=String((CFG.watch||{}).ml||'').trim();if(CFG.base?/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(m):true)MailApp.sendEmail(CFG.base?m:me_(),t,CFG.shul+'\n\n'+x)}
/* בודק שהמסך במלון שלח סימן חיים. התראה אחת כשהוא נופל, ואחת כשהוא חוזר. בשבת ובחג לא נשלח דבר */
function watch_(){
  const w=CFG.watch;if(!w||!w.on)return;const a=today_(),now=Date.now(),mz=C.info(a,CFG.il).holy&&!C.info(a+1,CFG.il).holy&&now>C.zmanim(a,CFG.loc).rt+9e5;if(C.info(a,CFG.il).holy&&!mz||C.info(a+1,CFG.il).holy&&now>at_(a,'13:00'))return;
  const b=beat_();if(!b)return;
  const P=PropertiesService.getScriptProperties(),down=P.getProperty('down'),nt=P.getProperty('night'),age=now-b,h=fmt_(now,'HH:mm'),day=h>=w.from&&h<=w.to,W=t=>(fmt_(t,'d.M')===fmt_(now,'d.M')?'היום':'ב-'+fmt_(t,'d.M'))+' בשעה '+fmt_(t,'H:mm');
  if(age>18e5&&!down){if(!day){if(!nt)P.setProperty('night',String(b));return}P.setProperty('down',String(b));P.deleteProperty('night');tell_('המסך במלון לא מגיב','הסימן האחרון הגיע '+W(b)+'. אולי אין חשמל או אינטרנט, או שהמחשב כבוי.')}
  else if(down&&age<15e5){if(!day)return;P.deleteProperty('down');tell_('המסך במלון חזר לפעול','הוא לא ענה מאז '+W(+down).replace(/^ב-/,'')+'. עכשיו הכול עובד.')}
  else if(!down&&nt&&age<15e5){if(!day)return;P.deleteProperty('night');tell_('המסך במלון היה כבוי, וחזר','הוא הפסיק לענות '+W(+nt)+'. עכשיו הכול עובד.')}
}
/* שבוע לפני כל חג: השעות שיוצגו, ומה כדאי לבדוק. שוב יומיים לפני, אם המנהל עוד לא אישר */
function hag_(){
  const w=CFG.watch;if(!w||w.hag===false)return;const a=today_(),now=Date.now(),h=+fmt_(now,'H');if(h<9||h>20||C.info(a,CFG.il).holy||C.info(a+1,CFG.il).holy&&h>11)return;
  const P=PropertiesService.getScriptProperties(),sent=JSON.parse(P.getProperty('hag')||'{}'),ok=CFG.hok||{},st=x=>x.s-a<=2?2:1;
  const L=SH.hagNext(a,CFG.groups||[],{il:CFG.il,names:CFG.names,zm:d=>C.zmanim(d,CFG.loc),at:at_,hm:t=>fmt_(t,'H:mm')},7).filter(x=>(x.fix||x.tips||x.miss)&&ok[x.id]!==x.s&&!((sent[x.id]||[])[0]===x.s&&sent[x.id][1]>=st(x)));
  if(!L.length)return;L.forEach(x=>{sent[x.id]=[x.s,st(x)]});P.setProperty('hag',JSON.stringify(sent));
  const E=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),D=n=>n===1?'מחר':n===2?'בעוד יומיים':'בעוד '+n+' ימים',G=x=>{const v=C.a2h(x.s),q=C.a2g(x.s);return C.gem(v.d)+' '+C.mname(v.y,v.m)+', '+q.d+'.'+q.m},N=r=>r.tip||(r.fix?'נכתב ביד':'');
  const foot='הכול נכון? בהגדרות הלוח, ב״בדיקה לפני חג״, לוחצים ״הכול נכון״. לתיקון לוחצים שם ״לתקן את השעות״.';
  sendTo_([me_()],{subject:'לבדוק לפני '+L.map(x=>x.nm).join(' ו')+': השעות שיוצגו',
   text:L.map(x=>x.nm+', '+D(x.in)+' ('+G(x)+')\n'+(x.miss?'אין לחג הזה לוח זמנים משלו, ולכן יוצגו זמני השבת.':x.rows.map(r=>r.head?'\n'+r.head:'- '+r.n+' '+r.t+(N(r)?' ('+N(r)+')':'')).join('\n'))).join('\n\n')+'\n\nשעה שנכתבה ביד לא מתעדכנת לבד משנה לשנה.\n'+foot,
   html:'<div dir="rtl" style="max-width:520px;margin:auto;font-family:Arial,sans-serif;color:#2b2f3a;font-size:16px;line-height:1.5">'+L.map(x=>'<h2 style="margin:18px 0 2px">'+E(x.nm)+'</h2><p style="margin:0 0 8px">'+D(x.in)+', '+E(G(x))+'</p>'+(x.miss?'<p>אין לחג הזה לוח זמנים משלו, ולכן יוצגו זמני השבת.</p>':'<table style="width:100%;border-collapse:collapse">'+x.rows.map(r=>r.head?'<tr><td colspan="3" style="padding:10px 6px 4px;font-weight:bold">'+E(r.head)+'</td></tr>':'<tr style="'+(r.tip?'background:#fdecea':'')+'"><td style="padding:6px;border-bottom:1px solid #ddd">'+E(r.n)+'</td><td style="padding:6px;border-bottom:1px solid #ddd;font-weight:bold">'+r.t+'</td><td style="padding:6px;border-bottom:1px solid #ddd;font-size:14px;color:'+(r.tip?'#a3201a':'#667')+'">'+E(N(r))+'</td></tr>').join('')+'</table>')).join('')+'<p style="margin-top:16px">שעה שנכתבה ביד לא מתעדכנת לבד משנה לשנה. שורה באדום לא מתאימה לחישוב של הלוח, ולכן כדאי לבדוק אותה.</p><p>'+foot+'</p></div>'});
}
/* מי נגע במסך: מייל אחד על כל מה שנרשם מאז הפעם הקודמת. לא בשבת ובחג, ורק בשעות שנקבעו */
function tam_(){
  const w=CFG.watch;if(!w||w.tam===false||!CFG.evt)return;const a=today_(),now=Date.now();if(C.info(a,CFG.il).holy||C.info(a+1,CFG.il).holy&&now>at_(a,'13:00'))return;
  const h=fmt_(now,'HH:mm');if(h<w.from||h>w.to)return;
  const r=UrlFetchApp.fetch(CFG.evt+'?pageSize=60&orderBy=t%20desc',{muteHttpExceptions:true});if(r.getResponseCode()!==200)return;
  const P=PropertiesService.getScriptProperties(),last=+(P.getProperty('evt')||0),N={close:'סגרו את הלוח במחשב של המסך (Alt+F4). הוא נפתח שוב לבד',stay:'סגרו את הלוח והשאירו אותו סגור, עם קוד היציאה',key:'לחצו F11 במסך',bad:'ניסו להיכנס להגדרות עם קוד שגוי','in':'נכנסו להגדרות מהמסך עם קוד נכון'};
  const L=(JSON.parse(r.getContentText()).documents||[]).map(d=>({c:Date.parse(d.createTime)||+d.fields.t.integerValue,t:+d.fields.t.integerValue,w:d.fields.w.stringValue})).filter(e=>e.c>last&&e.c>now-2592e5&&N[e.w]).sort((x,y)=>x.c-y.c);
  if(!L.length)return;P.setProperty('evt',String(L[L.length-1].c));
  MailApp.sendEmail(me_(),'מישהו נגע במסך של המלון',CFG.shul+'\n\n'+L.map(e=>fmt_(e.t,'d.M')+' בשעה '+fmt_(e.t,'H:mm')+': '+N[e.w]+'.').join('\n')+'\n\nהרשימה המלאה נמצאת בהגדרות הלוח, ב״התראה על תקלה״.');
}
/* רץ כל 10 דקות. שולח את מה שהגיע זמנו בשלוש השעות האחרונות */
function tick(){
  if(!link_())return;
  try{conf_()}catch(e){return fail_('conf',e)}
  ping_();try{watch_()}catch(e){fail_('watch',e)}try{tam_()}catch(e){fail_('tam',e)}try{hag_()}catch(e){fail_('hag',e)}
  const a=today_(),now=Date.now(),since=+(PropertiesService.getScriptProperties().getProperty('since')||0);
  now_(a,now);SH.jobsOn(a,CFG.jobs,CFG.il).forEach(q=>{const due=at_(a,q.t);if(now<due||now>due+108e5||due<since||due<(+q.j.t||0))return;
    try{if(q.j.what==='sum'){const P=PropertiesService.getScriptProperties(),k=a+'|sum';if(P.getProperty('sum')===k)return;sendTo_([me_()],sum_(a));P.setProperty('sum',k);return}const m=jobMail_(q.j,a);if(!m)return;sendAll_(q.j.what==='text'?a+'|'+q.j.id:a+'|times',m)}catch(e){fail_(q.j.id,e)}})
}
function daily(){tick()}
function upcoming_(n){const o=[],now=Date.now();for(let a=today_(),i=0;i<400&&o.length<n;i++,a++)SH.jobsOn(a,CFG.jobs,CFG.il).forEach(q=>{const t=at_(a,q.t);if(t>now&&o.length<n)o.push(fmt_(t,'d.M.yyyy')+' בשעה '+q.t+', '+(q.j.what==='sum'?'סיכום אליך':q.j.what==='text'?(q.j.subject||'הודעה'):'זמני הפעילויות'))});return o}
function next_(){const t=today_();let b=SH.nextBlock(t,CFG.il);if(C.info(t,CFG.il).holy)b=SH.nextBlock(b[1]+1,CFG.il);return b}
function setup(){const ss=SpreadsheetApp.getActive();let sh=ss.getSheetByName(LIST);if(!sh){sh=ss.insertSheet(LIST,0);sh.setRightToLeft(true);sh.getRange(1,1,1,3).setValues([['שם','מייל','לשלוח? (כתבו ״לא״ להפסקה)']]).setFontWeight('bold');sh.setFrozenRows(1);sh.setColumnWidth(1,180);sh.setColumnWidth(2,260);sh.setColumnWidth(3,220)}if(!ss.getSheetByName('config')){const c=ss.insertSheet('config');if(CFG.base){c.setRightToLeft(true);c.getRange('A1').setValue('כאן, בתא B1, מדביקים את מפתח הדיוור מהלוח');c.getRange('B1').setNumberFormat('@').setBackground('#fff2cc');c.setColumnWidth(1,330);c.setColumnWidth(2,380)}else c.getRange(1,1).setValue('הלוח כותב כאן לבד. לא לערוך');c.getRange('A2:A13').setNumberFormat('@')}MailApp.getRemainingDailyQuota();onOpen()}
function onOpen(){SpreadsheetApp.getUi().createMenu('לוח המלון').addItem('שלח לי ניסיון','testMe').addItem('שלח לי את הסיכום השבועי','testSum').addItem('שלח עכשיו לכל הרשימה','sendNow').addSeparator().addItem('הפעל שליחה אוטומטית','start').addItem('עצור שליחה אוטומטית','stop').addToUi()}
function testMe(){conf_();const b=next_();sendTo_([me_()],build_(b[0],b[1]));SpreadsheetApp.getUi().alert('נשלח מייל ניסיון אל '+me_())}
function testSum(){conf_();sendTo_([me_()],sum_(today_()));SpreadsheetApp.getUi().alert('הסיכום נשלח אל '+me_())}
function sendNow(){conf_();const ui=SpreadsheetApp.getUi(),n=people_().length;if(ui.alert('לשלוח עכשיו ל-'+n+' נמענים? מי שכבר קיבל את המייל הזה לא יקבל שוב.',ui.ButtonSet.YES_NO)!==ui.Button.YES)return;const b=next_();ui.alert('נשלחו '+Math.max(0,sendAll_('now|'+b[0],build_(b[0],b[1])))+' מיילים.')}
function clear_(){ScriptApp.getProjectTriggers().filter(t=>['daily','tick'].indexOf(t.getHandlerFunction())>=0).forEach(t=>ScriptApp.deleteTrigger(t))}
function start(){clear_();const ok=link_();if(ok){conf_();ping_()}PropertiesService.getScriptProperties().setProperty('since',String(Date.now()));ScriptApp.newTrigger('tick').timeBased().everyMinutes(10).create();if(!ok){try{SpreadsheetApp.getUi().alert('השליחה האוטומטית מוכנה. היא תתחיל לפעול אחרי שתדביקו את מפתח הדיוור בתא B1 בלשונית config.')}catch(e){}return}const u=upcoming_(4);SpreadsheetApp.getUi().alert('השליחה האוטומטית פעילה.'+(u.length?'\n\nהשליחות הבאות:\n'+u.join('\n'):'\n\nעוד לא נקבע בלוח מתי לשלוח.'))}
function stop(){clear_();SpreadsheetApp.getUi().alert('השליחה האוטומטית הופסקה.')}
