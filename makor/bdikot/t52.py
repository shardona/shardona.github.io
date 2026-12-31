src=open('t1.py').read();a=src.index("    # --- שמירה\n")
stub=[l for l in open('t32.py').read().split('\n') if 'STUB="""' in l][0].strip()
stub=stub.replace("unsubscribe:async","toJSON:()=>({keys:{p256dh:'PK',auth:'AU'}}),unsubscribe:async").replace("let sub=null,n=0;","let sub=window.__pre||null,n=0;")
T='''    E=lambda g,j:g.evaluate('s=>__e(s)',j)
    '''+stub+'''
    f=mk(b,'gabai',412,900);f.add_init_script(STUB);f.goto(U+'/');f.wait_for_timeout(4000);SK=DB['priv/keys']['screen'];pk='feed/push'+SK+'push'
    E(f,"A.sets();A.sec('watch')");f.wait_for_timeout(500);f.screenshot(path='w_a.png');f.click('[data-a=psh][data-v=on]');f.wait_for_timeout(1500)
    o=json.loads(DB[pk]['j']);print('W on',o['subs'],o.get('kx'))
    # מכשיר שנרשם לפני העדכון: בלי מפתחות
    del o['kx'];DB[pk]={'j':json.dumps(o)};E(f,"PSH.start()");f.wait_for_timeout(1200);o=json.loads(DB[pk]['j']);print('W upgrade',o.get('kx'),'k kept',set(o['k'])=={'x','y','d'})
    m=f.locator('[data-p="watch.ml"]');m.scroll_into_view_if_needed();m.fill('me@home.com');m.dispatch_event('change');f.wait_for_timeout(300);E(f,"flush();NET.all()");f.wait_for_timeout(3500);f.screenshot(path='w_b.png')
    print('W mail',[k[:12] for k,v in DB.items() if 'me@home.com' in json.dumps(v)],E(f,'JSON.stringify(S.watch)'))
    print('ERR',[e for e in ER if '404' not in e and 'FAILED' not in e][:6],flush=True);os._exit(0)
'''
exec(compile('import os\n'+src[:a]+T,'t52','exec'))
