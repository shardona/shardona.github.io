src=open('t1.py').read();a=src.index("    # --- שמירה\n")
T='''    E=lambda g,j:g.evaluate('s=>__e(s)',j)
    STUB="""(()=>{let sub=null,n=Math.random();const R=ServiceWorkerRegistration.prototype;const pm={getSubscription:async()=>sub,subscribe:async o=>{window.__o=o.applicationServerKey.length;return sub={endpoint:'https://fcm.googleapis.com/fcm/send/c'+(++n),unsubscribe:async()=>{sub=null;return true}}}};Object.defineProperty(R,'pushManager',{get:()=>pm});let p='default';Object.defineProperty(Notification,'permission',{get:()=>p});Notification.requestPermission=async()=>p='granted'})()"""
    SR="""window.SpeechRecognition=undefined;window.webkitSpeechRecognition=class{start(){setTimeout(()=>{this.onresult({results:[[{transcript:'מעריב היום'}]]});setTimeout(()=>{this.onresult({results:[[{transcript:window.__say}]]});this.onend()},700)},300)}stop(){this.onend()}}"""
    f=mk(b,'gabai',412,860);f.add_init_script(SR);f.goto(U+'/');f.wait_for_timeout(4000);SK=DB['priv/keys']['screen']
    con=mk(b,'',412,860);con.add_init_script(STUB);con.goto(U+'/3/');con.wait_for_timeout(2500);print('C before',con.locator('#nb').is_visible())
    print('C st',E(f,'CAST.s'),f.evaluate("async()=>{try{return JSON.stringify(await claude.cast.state())}catch(e){return e.stack}}"));E(f,"A.sets();A.sec('cast')");f.wait_for_timeout(500);f.screenshot(path='c_off.png')
    f.click('[data-a=con]');f.wait_for_timeout(1500);print('C on',E(f,'CAST.s'),f.inner_text('#msg'));f.screenshot(path='c_on.png')
    con.reload();con.wait_for_timeout(2500);con.locator('#nb').scroll_into_view_if_needed();con.screenshot(path='c_m1.png');con.click('#nbb');con.wait_for_timeout(2500);con.screenshot(path='c_m2.png');print('C sub',[(len(k),v['e'][:40]) for k,v in DB.items() if k.startswith('subs/')],con.evaluate('window.__o'),con.inner_text('#nb').replace(chr(10),' | '))
    E(f,"A.crr()");f.wait_for_timeout(800);print('C n',E(f,'CAST.n'))
    R0=DB['board/rest']['j']
    # דיבור
    E(f,"A.sec('voc')");f.wait_for_timeout(400);f.evaluate("window.__say='מעריב היום ב-23:50'");f.click('.mic');f.wait_for_timeout(500);f.screenshot(path='v_on.png');f.wait_for_timeout(1000);f.screenshot(path='v_got.png');print('V card',f.locator('.vxc').inner_text().replace(chr(10),' | '),f.locator('[data-vxt]').input_value())
    G0=len(json.loads(DB['board/groups']['j']) if 'board/groups' in DB else []);print('V untouched',DB['board/rest']['j']==R0,E(f,'S.groups.filter(g=>g.once).length'))
    f.fill('[data-vxt]','23:45');f.locator('[data-vxt]').dispatch_event('change');f.wait_for_timeout(300)
    f.click('[data-a=vxg]');f.wait_for_timeout(2500);print('V saved',json.dumps([[g['name'],g['when'],[(e['name'],e['time']) for e in g['events']]] for g in json.loads(DB['board/groups']['j']) if g.get('once')],ensure_ascii=False) if 'board/groups' in DB else [k for k in DB if k.startswith('board')],E(f,"$('#net').innerText"),'dirty',E(f,"NET.dirty(flush())"),'boards',E(f,"JSON.stringify(gpick('day',ctx()).rows.map(x=>x.n+' '+hm(x.t)))"))
    f.wait_for_timeout(500);print('C sent',DB['board/cast']['j'][:200],DB['board/cmd']['j'],{**json.loads(DB['feed/cast'+SK+'cast']['j']),'k':0} if 'feed/cast'+SK+'cast' in DB else None)
    DB['ack/'+SK]={'t':json.loads(DB['board/cmd']['j'])['t'],'v':1};f.wait_for_timeout(4800);E(f,"A.sec('cast')");f.wait_for_timeout(300);print('C ack',E(f,'JSON.stringify(CAST.r)'));f.screenshot(path='c_sent.png')
    # שתיים ביחד, קבוע ועיכוב
    for t in ['מנחה השבוע ב-16:50','מעריב היום ב-23:50','מנחה מחר ב-16:55','מוסף כל יום ב-7:10','שחרית כל יום ב-6:35','מנחה בשבת ב-16:20','מעריב מתעכב בעשר דקות','תכתוב החניה סגורה הערב','תוריד את ההודעה']:
        E(f,"A.sec('voc');A.vxt("+json.dumps(t)+")");f.wait_for_timeout(200);n=f.locator('.vxc').inner_text().replace(chr(10),' | ');f.screenshot(path='v_x.png')
        if f.locator('#vxk').count():f.uncheck('#vxk')
        f.click('[data-a=vxg]');f.wait_for_timeout(1800);print('V',t,'=>',n,'##',f.inner_text('#msg'),'| ask',f.locator('.w-ask').count(),'dirty',E(f,"NET.dirty(flush())"))
    print('V days',E(f,"[0,1].map(i=>{const a=ctx().a+i;return gpick('day',{...ctx(),a,n:at(a,'01:00')}).rows.map(x=>x.n+' '+hm(x.t)).join(', ')}).join(' // ')"))
    print('V state',E(f,"JSON.stringify([S.groups.filter(g=>g.once).map(g=>[g.name,g.when,g.events.map(e=>e.name+e.time)]),S.events.filter(e=>/שחרית$|מנחה שב/.test(e.name)).map(e=>[e.name,e.board,e.kind,e.time]),QK.live().map(([,,n])=>n.text)])"))
    # שינוי רגיל ושמירה: שואל אם לשלוח
    E(f,"wins.forEach((w,k)=>{});tmNew(ctx().a+1,'זמנים למחר',[{...tmE('שחרית'),id:uid(),name:'שחרית',kind:'fix',time:'07:07',off:0,round:0}])");f.wait_for_timeout(300);c0=DB['board/cast']['j'];E(f,"flush();NET.all()");f.wait_for_timeout(1500);f.screenshot(path='c_ask.png');print('A ask',f.locator('.w-ask').inner_text().replace(chr(10),' ') if f.locator('.w-ask').count() else None,DB['board/cast']['j']==c0)
    con.click('#nbb');con.wait_for_timeout(1500);print('C unsub',[k for k in DB if k.startswith('subs/')],con.inner_text('#nb').replace(chr(10),' | '))
    h=mk(b,'gabai',1280,800);h.goto(U+'/');h.wait_for_timeout(3500);E(h,"A.sets()");h.wait_for_timeout(600);h.screenshot(path='v_home.png');E(h,"A.sec('voc')");h.wait_for_timeout(500);h.screenshot(path='v_pc.png')
    print('ERR',[e for e in ER if '404' not in e and 'FAILED' not in e][:6],flush=True);os._exit(0)
'''
exec(compile('import os\n'+src[:a]+T,'t49','exec'))
