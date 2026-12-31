src=open('t1.py').read();a=src.index("    # --- שמירה\n")
T='''    import time as tm,re as _r
    E=lambda g,j:g.evaluate('s=>__e(s)',j)
    STUB="""(()=>{let sub=null,n=0;const R=ServiceWorkerRegistration.prototype;const pm={getSubscription:async()=>sub,subscribe:async o=>{window.__o={len:o.applicationServerKey.length,b0:o.applicationServerKey[0],v:o.userVisibleOnly};return sub={endpoint:'https://fcm.googleapis.com/fcm/send/dev'+(++n),unsubscribe:async()=>{sub=null;return true}}}};Object.defineProperty(R,'pushManager',{get:()=>pm});let p='default';Object.defineProperty(Notification,'permission',{get:()=>p});Notification.requestPermission=async()=>p=(window.__deny?'denied':'granted')})()"""
    f=mk(b,'gabai',412,860);f.add_init_script(STUB);f.goto(U+'/');f.wait_for_timeout(4000);SK=DB['priv/keys']['screen'];PK='feed/push'+SK+'push'
    print('P init',E(f,"PSH.s"),len('push'+SK+'push'),PK in DB)
    E(f,"A.sets();sect='watch';fillW('set')");f.wait_for_timeout(500);f.locator('#psh').scroll_into_view_if_needed();f.screenshot(path='p_a.png');print('P panel',f.inner_text('#psh').replace(chr(10),' | '))
    f.click('#psh [data-v=on]');f.wait_for_timeout(2500);o=json.loads(DB[PK]['j']);print('P on',E(f,"PSH.s"),f.evaluate('__o'),o['subs'],[len(o['k'][x]) for x in 'xyd'],len(o['quiet']),'|',f.inner_text('#msg'))
    import datetime as dt
    z=dt.timezone(dt.timedelta(hours=2));print('P quiet',[[dt.datetime.fromtimestamp(x/1000,z).strftime('%a %d.%m.%y %H:%M') for x in q] for q in o['quiet'][:2]+[max(o['quiet'],key=lambda q:q[1]-q[0])]])
    f.click('#psh [data-v=test]');f.wait_for_timeout(1200);print('P test',DB['board/cmd']['j'],'|',f.inner_text('#pshb').replace(chr(10),' | '));f.screenshot(path='p_b.png')
    E(f,"PSH.t-=1e5;PSH.up()");print('P late',f.inner_text('#pshb').replace(chr(10),' | '))
    E(f,"sect='remote';A.rmu()");f.wait_for_timeout(300);f.locator('.w-ask .b').first.click();f.wait_for_timeout(1000);c=json.loads(DB['board/cmd']['j']);print('P upd',c['do'],c['h']==__import__('hashlib').sha256(open('tsite/1/shomer.txt','rb').read()).hexdigest())
    # מה שנשמר בזיכרון של ההתראה, וההודעה עצמה
    print('P mem',f.evaluate("caches.open('cfg-1').then(async c=>[(await (await c.match('/push-cfg')).text()).replace(/[\\\\w-]{32}/,'KEY'),+(await (await c.match('/push-seen')).text())>1e12])"))
    f.click('#psh [data-v=off]') if f.locator('#psh [data-v=off]').count() else E(f,"A.psh('off')");f.wait_for_timeout(1500);print('P off',E(f,'PSH.s'),json.loads(DB[PK]['j'])['subs'])
    E(f,"sect='home';fillW('set')");f.wait_for_timeout(400);print('P strip',[x for x in f.locator('.w-set .mgo').all_inner_texts()][:3])
    print('ERR',[e for e in ER if '404' not in e and 'FAILED' not in e][:8])
'''
exec(compile(src[:a]+T,'t32','exec'))
