import json,base64,shutil,subprocess,os,threading,http.server,functools
from playwright.sync_api import sync_playwright as P
shutil.rmtree('tsite',ignore_errors=True);shutil.copytree('site','tsite');shutil.copy('fake/board.js','tsite/board.js');shutil.copy('fake/art.js','tsite/art.js');open('tsite/config.js','w').write("self.FB={projectId:'test',apiKey:'k'};")
for _d in('.','1','2'):
    _p=f'tsite/{_d}/index.html';_s=open(_p).read();assert _s.count("const WEB=typeof")==1;open(_p,'w').write(_s.replace("const WEB=typeof","window.__e=s=>eval(s);const WEB=typeof"))
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k):super().__init__(*a,directory='tsite',**k)
    def log_message(s,*a):pass
sv=http.server.ThreadingHTTPServer(('127.0.0.1',8940),H);threading.Thread(target=sv.serve_forever,daemon=True).start()
DB={};LOG=[];U='http://localhost:8940'
def ky(n):return DB.get('priv/keys',{}).get(n,'')
def rol(u):return (ky('u') or {}).get(DB['sess/'+u]['k'],{}).get('r','')
def boss(u):return bool(u) and (DB.get('roles/owner',{}).get('uid')==u or 'sess/'+u in DB and DB['sess/'+u]['k']==ky('gabbai'))
def own(u):return boss(u) or bool(u) and 'sess/'+u in DB and rol(u)=='gabbai'
def hlp(u):return bool(u) and 'sess/'+u in DB and (DB['sess/'+u]['k']==ky('helper') or rol(u)=='helper')
def art(u):return bool(u) and 'sess/'+u in DB and DB['sess/'+u]['k']==ky('art')
def allow(m,p,d,u):  # העתק של firestore.rules
    a=p.split('/');c=a[0];w=m in('set','del')
    if c=='sess':return bool(u) and a[1]==u and (m=='del' or m=='set' and list(d)==['k'] and len(d['k'])>=40 and d['k'] in(ky('gabbai'),ky('helper'),ky('art'),*(ky('u') or {})) or m=='get' and (own(u) or hlp(u) or art(u)))
    if c=='board':return (own(u) or hlp(u) and m=='set' and a[1] in('events','groups','data') and list(d)==['j']) if w else True
    if c=='help':return own(u) or hlp(u) if w else True
    if c=='lib':return True if m in('get','list') else own(u) if m=='del' else p not in DB and (own(u) or art(u)) and set(d)=={'k','f','n','t'} and d['k'] in('bg','font')
    if c=='files' and art(u) and w:
        if m!='set' or p in DB:return False
        return set(d)<={'n','s','t'} and d['n']<=8 and d['t'] in('image/jpeg','font/woff2','font/woff','font/ttf','font/otf') if len(a)==2 else 'files/'+a[1] not in DB and a[3] in '01234567' and list(d)==['b']
    if c=='files':return m=='get' or m!='list' and (m=='del' or p not in DB) and (own(u) or hlp(u))
    if c=='backup' and m=='set' and p not in DB and hlp(u):return True
    if c=='evt':return len(a[1])>=32 if m in('get','list') else own(u) if m=='del' else p not in DB and a[1]==ky('screen') and set(d)=={'t','w'} and d['w'] in('close','stay','key','bad','in')
    if p=='priv/keys' and w:return boss(u)
    if c in('priv','mail','backup'):return own(u)
    if c=='subs':return m in('get','list') and own(u) or len(a)>1 and len(a[1])==43 and (m=='del' or m=='set' and p not in DB and set(d)=={'e','t'} and d['e'].startswith('https://fcm.googleapis.com/'))
    if c=='ack':return m=='get' and len(a[1])>=32 or m=='set' and a[1]==ky('screen') and set(d)=={'t','v'}
    if c=='feed':return m=='get' and len(a[1])>=40 or m!='list' and own(u)
    if c=='beat':return m=='get' and len(a[1])>=32 or m=='set' and a[1] in(ky('screen'),ky('mail')) and list(d)==['t']
    if p=='roles/owner':return m=='get' and bool(u) or m=='set' and p not in DB and d=={'uid':u}
    return False
def fdb(m,p,d,u):
    d=json.loads(d)
    if not allow(m,p,d,u):LOG.append((m,p,u));return 'denied'
    if m=='set':DB[p]=d
    if m=='del':DB.pop(p,None)
    if m=='list':return json.dumps({k.split('/')[-1]:v for k,v in DB.items() if k.startswith(p+'/') and k.count('/')==p.count('/')+1})
    return json.dumps(DB.get(p)) if m=='get' else 'null'
def fv(v):
    if isinstance(v,bool):return{'booleanValue':v}
    if isinstance(v,(int,float)):return{'integerValue':str(int(v))}
    if isinstance(v,dict):return{'bytesValue':v['__b']} if '__b' in v else{'mapValue':{'fields':{k:fv(x) for k,x in v.items()}}}
    return{'stringValue':v}
def rest(r):
    p=r.request.url.split('/documents/')[1].split('?')[0]
    if r.request.method=='OPTIONS':return r.fulfill(status=200,headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'})
    if r.request.method=='POST':
        i=r.request.url.split('documentId=')[1].split('&')[0];d={k:int(v['integerValue']) if 'integerValue' in v else v['stringValue'] for k,v in json.loads(r.request.post_data)['fields'].items()}
        return r.fulfill(status=403 if fdb('set',p+'/'+i,json.dumps(d),'')=='denied' else 200,json={},headers={'access-control-allow-origin':'*'})
    if r.request.method=='DELETE':return r.fulfill(status=403 if fdb('del',p,'null','')=='denied' else 200,json={},headers={'access-control-allow-origin':'*'})
    if p.count('/')%2==0:
        x=json.loads(fdb('list',p,'null',''));return r.fulfill(json={'documents':[{'name':'x/'+p+'/'+k,'fields':{a:fv(b) for a,b in v.items()}} for k,v in x.items()]},headers={'access-control-allow-origin':'*'})
    x=fdb('get',p,'null','');v=None if x=='denied' else json.loads(x)
    r.fulfill(status=200 if v else 404,json={'fields':{a:fv(b) for a,b in (v or {}).items()}},headers={'access-control-allow-origin':'*'})
ER=[]
def mk(b,uid,w=390,h=844,touch=True):
    c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=2 if w<500 else 1,locale='he-IL',permissions=['clipboard-read','clipboard-write'],accept_downloads=True);c.expose_function('fdb',fdb);c.add_init_script(f"window.__uid={json.dumps(uid)}");c.route('**/firestore.googleapis.com/**',rest);g=c.new_page();g.on('pageerror',lambda e:ER.append(uid+' '+str(e)));g.on('console',lambda m:ER.append(uid+' C '+m.text) if m.type=='error' else None);g.on('dialog',lambda d:d.accept());return g
os.environ['PW_EXPERIMENTAL_SERVICE_WORKER_NETWORK_EVENTS']='1'
with P() as p:
    b=p.chromium.launch();o=mk(b,'gabai',1280,800);o.goto(U+'/');o.wait_for_timeout(3500)
    print('ER',ER[:4]);print('claimed',DB.get('roles/owner'),[k for k in DB],'net',o.inner_text('#net'));o.screenshot(path='o1.png')
    o.mouse.move(300,300);o.mouse.move(400,400);o.wait_for_timeout(300);o.click('[data-a=sets]');o.wait_for_timeout(700);o.screenshot(path='o2.png')
    o.click('.tiles [data-v=all]');o.fill('#alt','השבת קידוש אחרי שחרית ב׳. הציבור מוזמן');o.wait_for_timeout(200);o.screenshot(path='o3.png');o.click('[data-a=algo]');o.wait_for_timeout(1800);o.screenshot(path='o4.png')
    print('rest public has private?',[k for k in('mailJobs','watch','mailNote') if k in json.loads(DB['board/rest']['j'])],'priv',DB.get('priv/rest',{}).get('j','')[:160]);print('backup',[k for k in DB if k.startswith('backup')],'feed',[k[:12] for k in DB if k.startswith('feed')],'net',o.inner_text('#net'))
    for s,f in(('bak','o5'),('pub','o6'),('rem','o7'),('mail','oa'),('help','o8')):
        o.evaluate(f"document.querySelector('[data-a=sec][data-v=home]')?.click()");o.wait_for_timeout(200);o.click(f'.tiles [data-v={s}]');o.wait_for_timeout(500);o.screenshot(path=f+'.png')
    print('links',o.evaluate('Object.keys(claude.links)'))
    n0=len(json.loads(DB['board/data']['j'])['notes']);bk=[k for k in DB if k.startswith('backup')][0].split('/')[1]
    o.click('[data-a=sec][data-v=home]');o.click('.tiles [data-v=bak]');o.wait_for_timeout(400);o.click('[data-a=bkgo]');o.wait_for_timeout(300);o.screenshot(path='o9.png');o.locator('.w-ask .b.p, .w-ask .b').first.click();o.wait_for_timeout(1500);print('restore: notes',n0,'->',len(json.loads(DB['board/data']['j'])['notes']),[k for k in DB if k.startswith('backup')],o.inner_text('#msg'))
    k=DB['priv/keys']['screen'];s=mk(b,'',1920,1080);s.goto(U+'/1/?masach='+k);s.wait_for_timeout(18500);s.screenshot(path='scr.png');print('screen beat',DB.get('beat/'+k),s.url,'bar vis',s.is_visible('#bar'),'login',s.locator('#login').count())
    n0=json.dumps({k:v for k,v in DB.items() if k.startswith('board')})
    for uid in('gabai',''):
        z=mk(b,uid,1280,720);z.goto(U+'/1/');z.wait_for_timeout(3000)
        for key in('e','E','Escape','s','F2','Delete','ArrowRight','Control+z'):z.keyboard.press(key)
        z.mouse.move(300,300);z.mouse.click(300,300);z.mouse.click(300,300,button='right');z.mouse.dblclick(500,300);z.wait_for_timeout(800)
        print('screen /1',repr(uid),'class',z.evaluate('document.body.className'),'visible ui',z.evaluate("[...document.querySelectorAll('.ui,button')].filter(e=>e.offsetParent||getComputedStyle(e).position==='fixed'&&getComputedStyle(e).display!=='none').length"),'full',z.evaluate('!!document.fullscreenElement'),'dev',z.evaluate("localStorage.getItem('shr-dev')"),'url',z.url)
    z.screenshot(path='one.png');print('unchanged',n0==json.dumps({k:v for k,v in DB.items() if k.startswith('board')}))
    DB.pop('backup/2026-12-27',None);D0={k:DB[k]['j'] for k in('board/rest','board/screens','priv/rest')};N0=len(json.loads(DB['board/data']['j'])['notes'])
    a=mk(b,'');a.goto(U+'/2/#k='+DB['priv/keys']['helper']);a.wait_for_timeout(3000);a.screenshot(path='h0.png');print('helper',a.inner_text('.nst'),'tiles',a.evaluate("[...document.querySelectorAll('.tiles b')].map(e=>e.textContent)"))
    a.click('.tiles [data-v=all]');a.fill('#alt','מנחה היום ב־16:40');a.click('[data-a=algo]');a.wait_for_timeout(1500);print('notes',N0,'->',len(json.loads(DB['board/data']['j'])['notes']),a.inner_text('.nst'))
    a.click('[data-a=sec][data-v=home]');a.click('.tiles [data-v=pray]');a.wait_for_timeout(400);a.screenshot(path='h2.png')
    a.evaluate('s=>__e(s)',"S.events.find(e=>e.name==='מעריב'&&e.board==='day').time='20:30';change();NET.all()");a.wait_for_timeout(1800);print('time saved','20:30' in DB['board/events']['j'])
    a.evaluate('s=>__e(s)',"S.theme='adin';S.screens[0].ws=[];change();NET.all()");a.wait_for_timeout(1800);print('design blocked: rest same',DB['board/rest']['j']==D0['board/rest'],'screens same',DB['board/screens']['j']==D0['board/screens'],'priv same',DB['priv/rest']['j']==D0['priv/rest'],'|',a.inner_text('.nst'))
    a.evaluate('s=>__e(s)',"sect='mail';A.open('mail')");a.wait_for_timeout(300);print('mail blocked',a.locator('.tiles').count()==1);a.evaluate('s=>__e(s)',"setEdit(false);document.activeElement.blur()");a.keyboard.press('e');a.wait_for_timeout(300);print('e key opens',a.evaluate('s=>__e(s)','[...wins.keys()]'))
    a.reload();a.wait_for_timeout(3000);from PIL import Image;Image.new('RGB',(900,600),(200,170,90)).save('pic.png');a.click('.tiles [data-v=msg]');a.set_input_files('#nf','pic.png');a.wait_for_timeout(2500);a.click('.w-set .svb');a.wait_for_timeout(1200);print('files',[k[:14] for k in DB if k.startswith('files')],'backup',[ (k,json.loads(DB[k]['j']).get('lim')) for k in DB if k.startswith('backup')])
    o.wait_for_timeout(800);print('owner sees 20:30',o.evaluate('s=>__e(s)',"S.events.some(e=>e.time==='20:30')"),'notes',o.evaluate('s=>__e(s)','S.notes.length'),'theme',o.evaluate('s=>__e(s)','S.theme'),o.inner_text('.nst'),'feed',[k[:9] for k in DB if k.startswith('feed')])
    o.evaluate('s=>__e(s)',"S.fix=1;change();NET.all()");o.wait_for_timeout(1500);o.evaluate('s=>__e(s)',"S.fix=0;change();NET.all()");o.wait_for_timeout(5500);print('owner save ok',o.inner_text('.nst'),'20:30' in DB['board/events']['j'],'feed',[k[:9] for k in DB if k.startswith('feed')])
    import os
    if os.path.exists('bk.json'):
        o.evaluate('s=>__e(s)',"PP.l=[];S.notes=[];S.events[0].name='נמחק';change();setEdit(true);NET.all();sect='gen';openW('set')");o.wait_for_timeout(1500);o.set_input_files('#impf','bk.json');o.wait_for_timeout(3500);print('restore ask',o.locator('.w-ask').inner_text()[:90].replace('\n',' '));o.locator('.w-ask .b.p').first.click();o.wait_for_timeout(500);print('btn',o.inner_text('.w-set .svb'));o.click('.w-set .svb');o.wait_for_timeout(1500);print('restored',o.evaluate('s=>__e(s)',"[S.events[0].name,S.notes.length,JSON.stringify(S.notes.map(n=>n.f&&n.f.id)),PP.l.length,S.mailJobs.length]"),o.inner_text('.nst'),DB.get('mail/people'))

    # --- שמירה
    B=lambda k:DB['board/'+k]['j'];E=lambda g,j:g.evaluate('s=>__e(s)',j)
    q=mk(b,'gabai',1280,800);q.goto(U+'/');q.wait_for_timeout(3000);E(q,"A.sets()");q.wait_for_timeout(400);print('SV clean',q.inner_text('.w-set .svb'),E(q,'NET.docs()'));q.screenshot(path='s0.png')
    e0=B('events');q.click('.tiles [data-v=pray]');q.wait_for_timeout(300);E(q,"S.events[0].name='שינוי א';change()");q.wait_for_timeout(1500);print('SV held',B('events')==e0,q.inner_text('.w-set .svb'),q.inner_text('.w-set .nst'));q.screenshot(path='s1.png')
    q.click('.w-set header [data-a=wx]');q.wait_for_timeout(400);print('SV asks',q.locator('.w-sv').inner_text().replace(chr(10),' | '));q.screenshot(path='s2.png')
    q.click('.w-sv .doc [data-a=wx]');q.wait_for_timeout(200);print('SV continue: open',q.locator('.w-set').count(),E(q,'S.events[0].name'))
    # עוזר משנה בינתיים שורה אחרת
    w=mk(b,'');w.goto(U+'/2/#k='+DB['priv/keys']['helper']);w.wait_for_timeout(2500);E(w,"S.events[1].name='שינוי ב';change();NET.all()");w.wait_for_timeout(1500);q.wait_for_timeout(900);print('SV merged',E(q,'S.events.slice(0,2).map(e=>e.name)'),q.inner_text('.w-set .svb'))
    q.click('.w-set header [data-a=wx]');q.click('[data-a=svy]');q.wait_for_timeout(1500);print('SV saved',[e['name'] for e in json.loads(B('events'))[:2]],'edit',E(q,'edit'),'dirty',E(q,'NET.dirty()'),q.inner_text('#net'))
    e1=B('events');m1=json.dumps(DB.get('mail/people'));E(q,"A.sets()");E(q,"S.events[0].name='זמני';change();PP.l.push({n:'x',m:'x@y.com'});PP.save()");q.wait_for_timeout(1300);q.click('.w-set header [data-a=wx]');q.click('[data-a=svn]');q.wait_for_timeout(1000);print('SV discard',B('events')==e1,json.dumps(DB.get('mail/people'))==m1,E(q,'[S.events[0].name,PP.l.length,edit,NET.dirty()]'))
    # הקלדה אמיתית ולחיצה אחת על שמור
    E(q,"A.sets();sect='mail';mtab='ppl';fillW('set')");q.wait_for_timeout(300);q.click('[data-a=padd]');q.locator('[data-pp$=".n"]').last.fill('ראובן');q.locator('[data-pp$=".m"]').last.fill('r@y.com');q.click('.w-set .svb');q.wait_for_timeout(1200);print('SV people',DB.get('mail/people'))
    E(q,"sect='pray';fillW('set')");q.wait_for_timeout(200);E(q,"openW('prop')");E(q,"S.events[0].name='טיוטה';change()");q.wait_for_timeout(700);q.reload();q.wait_for_timeout(3500);print('SV draft asks',q.locator('.w-dr').count(),B('events')==e1);q.screenshot(path='s3.png');q.click('[data-a=dry]');q.wait_for_timeout(500);print('SV draft back',E(q,'S.events[0].name'),q.inner_text('.w-set .svb'));E(q,'NET.revert()')
    E(q,"S.events[0].name='ביטול';change()");q.wait_for_timeout(500);E(q,'A.undo()');print('SV undo clean',E(q,'NET.dirty()'))
    E(q,"S.events[0].name='טלפון';change()");q.wait_for_timeout(500);E(w,"A.sets();S.events[2].name+='!';change()");w.wait_for_timeout(700);w.screenshot(path='s4.png');E(w,'NET.revert();setEdit(false)');E(q,'NET.revert();setEdit(false)')


    z=mk(b,'gabai',1280,800);z.goto(U+'/');z.wait_for_timeout(3000);E(z,"A.sets();sect='rem';fillW('set')");z.wait_for_timeout(400);z.screenshot(path='i1.png')
    E(z,"Object.defineProperty(claude,'scrLink',{value:'https://@@DOMAIN@@/1/?masach='+claude.keys.screen,configurable:true})")
    with z.expect_download() as d:z.click('[data-a=insb]')
    d.value.save_as('ins.bat');t=open('ins.bat','rb').read();print('INS',d.value.suggested_filename,len(t),t.count(b'\r\n')==t.count(b'\n'),[l for l in t.decode().split('\r\n') if l.startswith('$url =')],'@@' in t.decode())
    # --- צומות ושינוי זמני
    f=mk(b,'gabai',1280,800);f.goto(U+'/');f.wait_for_timeout(3000);E(f,"A.sets()");f.wait_for_timeout(300);E(f,"S.events[0].name='שחרית';S.events[1].name='מעריב';S.events[1].time='20:15';change();NET.all()");f.wait_for_timeout(900);f.click('.tiles [data-v=tmp]');f.wait_for_timeout(300);f.click('[data-a=tmq]');f.wait_for_timeout(500);f.screenshot(path='f1.png');print('TM text',f.inner_text('.w-set .in')[-900:].replace(chr(10),' | '))
    VW="(()=>{draw();const c=ctx(),w=S.screens[0].ws.find(w=>w.t==='prayers'&&srcOf(w)==='b:day'),t=S.screens[0].ws.find(w=>srcOf(w)==='b:day'&&w.t==='ttl');const x=h=>{const d=document.createElement('div');d.innerHTML=h;return [...d.querySelectorAll('.r')].map(r=>r.textContent).join(', ')||d.textContent};return hdl(c.a)+' '+hm(c.n)+' => '+(t?x(R_.ttl(t,c)):'')+' :: '+x(R_.prayers(w,c))})()"
    def at(y,m,d,h):return E(f,f"sim=C.g2a({y},{m},{d})*0+at(C.g2a({y},{m},{d}),'{h}')-Date.now();{VW}")
    for x in((2027,3,21,'12:00'),(2027,3,21,'21:30'),(2027,3,22,'10:00'),(2027,3,22,'22:00'),(2027,3,23,'00:10'),(2027,7,22,'12:00'),(2027,10,4,'12:00'),(2028,1,9,'12:00')):print('TM',at(*x))
    print('TM next fasts',E(f,"[2027,2028,2029,2030,2031].flatMap(y=>{const o=[];for(let a=C.g2a(y,1,1);a<C.g2a(y+1,1,1);a++){const i=C.info(a,true);if(i.fast&&!i.av9)o.push(SH.fastNm(a,true)+' '+C.dow(a))}return o}).join('; ')"))
    at(2027,3,22,'10:00');E(f,"closeW('set');draw()");f.wait_for_timeout(300);f.screenshot(path='f2.png');E(f,"sim=null;openW('set');sect='tmp';fillW('set')");f.wait_for_timeout(300)
    f.click('[data-a=tmn][data-v="1"]');f.wait_for_timeout(300);f.click('[data-a=tma][data-v$="|מעריב"] >> nth=0');f.wait_for_timeout(300);f.locator('.ex [data-tm]').fill('20:45');f.locator('.w-set input[data-p$=".name"]').first.fill('מעריב מאוחר, שמחה בבית הכנסת');f.wait_for_timeout(600);f.screenshot(path='f3.png');f.click('.w-set .svb');f.wait_for_timeout(1500)
    print('TM once',[ (g['name'],g['when'],[e['time'] for e in g['events']]) for g in json.loads(B('groups')) if g.get('once')])
    for x in((2026,12,28,'12:00'),(2026,12,28,'21:30'),(2026,12,29,'12:00'),(2026,12,30,'00:05')):print('TM',at(*x))
    print('TM mail',E(f,"sim=at(C.g2a(2026,12,24),'09:00')-Date.now(),nextMail().text").replace(chr(10),' | ')[200:520]);print('TM mail fast',E(f,"sim=at(C.g2a(2027,3,18),'09:00')-Date.now(),nextMail().text").replace(chr(10),' | ')[200:520])
    E(f,"sim=null;setEdit(false)")
    n=mk(b,'');n.clock.install(time='2027-03-22T08:00:00Z');n.goto(U+'/3');n.wait_for_timeout(2500);print('TM page3',n.inner_text('#o')[:260].replace(chr(10),' | '));n.screenshot(path='f4.png')
    v=mk(b,'zar');v.goto(U+'/');v.wait_for_timeout(2500);v.screenshot(path='v1.png');print('stranger',v.inner_text('#net'))
    m=mk(b,'');m.goto(U+'/3');m.wait_for_timeout(3000);m.screenshot(path='m1.png',full_page=True);print('pic ok',m.evaluate("[...document.images].map(i=>i.naturalWidth)"),m.inner_text('#up'))
    m.context.set_offline(True);m.reload();m.wait_for_timeout(1500);print('offline',m.inner_text('#up'),len(m.inner_text('#o')));s.context.set_offline(True);s.reload();s.wait_for_timeout(2500);s.screenshot(path='scro.png')
    print('DENIED',set(LOG));print('ERR',ER[:12]);json.dump({k:v for k,v in DB.items() if k.startswith(('feed','priv','beat','board','files'))},open('tdb.json','w'),ensure_ascii=False)
