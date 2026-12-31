# בדיקת המערכת של המלון מול מסד נתונים מדומה: python3 malon.py  (אחרי bash bniya.sh test)
src=open('t1.py').read();a=src.index("    b=p.chromium.launch();o=mk(b")
src=src[:a].replace("def __init__(s,*a,**k):","def translate_path(s,p):\n        return super().translate_path(p[len(BS):] if BS and p.startswith(BS) else ('/__none__' if BS else p))\n    def __init__(s,*a,**k):")
dom='@@DOMAIN@@';BS='/'+dom.split('/',1)[1] if '/' in dom else ''
src=src.replace("import json,base64","BS=%r\nimport json,base64"%BS,1).replace("U='http://localhost:8940'","U='http://localhost:8940'+BS")
T='''    E=lambda g,j:g.evaluate('s=>__e(s)',j);NF=[]
    b=p.chromium.launch();o=mk(b,'gabai',1280,800);o.on('response',lambda r:NF.append(r.url) if r.status==404 else None);o.goto(U+'/');o.wait_for_timeout(4000)
    print('claimed',DB.get('roles/owner'),sorted(k for k in DB if k.startswith('board')),'net',o.inner_text('#net'))
    E(o,"A.sets()");o.wait_for_timeout(700);o.screenshot(path='k_home.png');print('tiles',o.evaluate("[...document.querySelectorAll('.tiles b')].map(e=>e.textContent)"))
    for s in E(o,"Object.keys(SI).join()").split(','):
        try:
            E(o,"sect='"+s+"';fillW('set')");o.wait_for_timeout(350);t=o.inner_text('.w-set');print('sec',s,len(t));o.screenshot(path='k_'+s+'.png')
        except Exception as e:print('SEC FAIL',s,str(e)[:200])
    print('links',E(o,"claude.links.gabbai.replace(/k=.*/,'')+' '+claude.links.helper.replace(/k=.*/,'')+' '+claude.scrLink.replace(/=.*/,'')+' '+PUB"))
    E(o,"S.events.push({id:'x1',name:'ארוחת בוקר',board:'day',days:'אבגדהו',kind:'fix',time:'07:30',till:'10:00',sub:'בחדר האוכל',z:'shkia',off:0,round:0,ref:'sat'});S.notes.push({id:'n1',k:'text',text:'ברוכים הבאים לאורחינו',from:'',to:'',secs:12});change();NET.all()");o.wait_for_timeout(2500);print('saved','ארוחת בוקר' in DB['board/events']['j'],o.inner_text('.nst'))
    k=DB['priv/keys']['screen'];s=mk(b,'',1920,1080);s.on('response',lambda r:NF.append(r.url) if r.status==404 else None);s.goto(U+'/1/?masach='+k);s.wait_for_timeout(6000);s.screenshot(path='m_scr.png');print('screen url',s.url,'theme',E(s,'S.theme'),E(s,"S.screens.length"));E(s,"pause=true;scr=1;draw()");s.wait_for_timeout(1500);s.screenshot(path='m_scr2.png')
    s.wait_for_timeout(12000);print('beat',bool(DB.get('beat/'+k)))
    h=mk(b,'');h.goto(U+'/2/#k='+DB['priv/keys']['helper']);h.wait_for_timeout(3500);print('helper',h.inner_text('.nst'),h.evaluate("[...document.querySelectorAll('.tiles b')].map(e=>e.textContent)"))
    f=mk(b,'');f.on('response',lambda r:NF.append(r.url) if r.status==404 else None);f.goto(U+'/3/');f.wait_for_timeout(3500);f.screenshot(path='m_tel.png',full_page=True);print('phone',f.inner_text('#o')[:700].replace(chr(10),' '))
    d=E(o,"SH.mail(C.g2a(2027,1,2),C.g2a(2027,1,2),{il:S.il,names:S.names,zm,at,hm,events:S.events,groups:S.groups,cal:S.cal,sel:'auto',notes:[],shul:S.shul,ks:['shkia'],cx:[]}).text");print('MAIL',d[:900])
    r=mk(b,'');r.goto(U+'/4/#k='+DB['priv/keys']['art']);r.wait_for_timeout(3000);print('art',r.inner_text('body')[:120].replace(chr(10),' '))
    for t in ['מנחה היום ב-16:50','ארוחת בוקר מחר ב 8:00','תעלה הודעה, הקידוש באולם למטה, עד שבת','אין אירוע היום']:print('VOICE',t,'=>',E(o,"VX.parse("+json.dumps(t)+").map(q=>q.k+' '+(q.n||q.x||'')+' '+(q.v||'')).join(';')"))
    for k in ['szhv','sevn','sleil','sbkr','ssys','jerym','sshk']:
        E(s,"NET.apply=()=>{};sel=null;scr=0;pause=true;S.screens=sqD(S.theme,'"+k+"')?(recol(S.theme,'"+k+"'),S.screens):layD('"+k+"');S.theme='"+k+"';S.notes=[];$('#stage')._b='';draw()");s.wait_for_timeout(1600);s.screenshot(path='t_'+k+'.png')
    for k in ['pdkl','pdsh','pmrp','pshm','pshl','ptri','pmos','pgal','ppol','pstr','sleil']:
        E(s,"S.screens=sqD(S.theme,'"+k+"')?(recol(S.theme,'"+k+"'),S.screens):layD('"+k+"');S.theme='"+k+"';$('#stage')._b='';draw()");s.wait_for_timeout(1700);s.screenshot(path='t_'+k+'.png')
        if k=='pstr':E(s,"scr=1;draw()");s.wait_for_timeout(900);s.screenshot(path='t_pstr2.png');E(s,"scr=0")
    q=mk(b,'gabai',412,860);q.goto(U+'/');q.wait_for_timeout(4500);E(q,"A.sets();sect='look';fillW('set')");q.wait_for_timeout(1500);q.locator('.kz').scroll_into_view_if_needed();q.wait_for_timeout(900);q.locator('.kz').screenshot(path='kz1.png')
    q.click('[data-a=kol][data-v=pol]');q.wait_for_timeout(600);q.click('[data-a=kop][data-v=vered]');q.wait_for_timeout(500);from PIL import Image;Image.new('RGB',(900,600),(200,170,90)).save('pic.png');q.set_input_files('#kzf','pic.png');q.wait_for_timeout(1200);q.locator('.kz').screenshot(path='kz2.png');q.click('[data-a=kog]');q.wait_for_timeout(2500);print('kolaz',E(q,'S.bg'),E(q,'S.theme'),q.inner_text('#msg'));E(q,'NET.all()');q.wait_for_timeout(2500);print('files',len([k for k in DB if k.startswith('files')]),'saved',json.loads(DB['board/rest']['j'])['bg']==E(q,'S.bg'))
    w=mk(b,'',1920,1080);w.goto(U+'/1/');w.wait_for_timeout(7000);w.screenshot(path='kz3.png')
    print('404',sorted(set(NF))[:10]);print('ERR',[e for e in ER if 'FAILED' not in e][:12]);print('DENIED',LOG[:6]);os._exit(0)
'''
exec(compile('import os\n'+src+T,'malon','exec'))
