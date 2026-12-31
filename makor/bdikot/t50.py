src=open('t1.py').read();a=src.index("    # --- שמירה\n")
T='''    E=lambda g,j:g.evaluate('s=>__e(s)',j)
    f=mk(b,'gabai',412,860);f.goto(U+'/');f.wait_for_timeout(3500)
    E(f,"S.theme='evmar';S.fp='old';A.sets()");f.wait_for_timeout(700);f.screenshot(path='f_home.png',full_page=True)
    print('F tiles',f.locator('.tiles button').all_inner_texts())
    E(f,"A.sec('fon')");f.wait_for_timeout(1500);f.screenshot(path='f_fon.png')
    E(f,"document.querySelector('.w-set .pb').scrollTop=520");f.wait_for_timeout(500);f.screenshot(path='f_fon2.png')
    E(f,"document.querySelector('.w-set .pb').scrollTop=1100");f.wait_for_timeout(500);f.screenshot(path='f_fon3.png')
    E(f,"A.sec('look')");f.wait_for_timeout(1500);print('F look',f.locator('.w-set .pb').inner_text()[:1500].replace(chr(10),' | '));f.screenshot(path='f_look.png')
    print('F list',f.locator('.w-set .fpg').nth(1).locator('b').all_inner_texts()[:9],'count',f.locator('.w-set .fpg').nth(1).locator('b').count())
    r0=DB['board/rest']['j'];f.locator('.nfo [data-v=n2]').click();f.wait_for_timeout(900);f.locator('.nfo').scroll_into_view_if_needed();f.screenshot(path='f_look2.png');print('F after',E(f,"S.fp+' '+[...new Set(S.screens[0].ws.map(w=>w.font))].join()"),'live same',DB['board/rest']['j']==r0,'dirty',E(f,"NET.dirty(flush())"))
    E(f,"A.undo&&A.undo()");f.click('.nfo [data-a=sec]');f.wait_for_timeout(500);print('F sec',E(f,'sect'))
    E(f,"A.sec('look');A.trygo()");f.wait_for_timeout(1200);L=[]
    for _ in range(7):
        L.append(f.inner_text('#try .tb b').replace(chr(10),' '));f.click('#try [data-a=tryn][data-v="1"]');f.wait_for_timeout(350)
    print('F try',L);f.screenshot(path='f_try.png')
    print('ERR',[e for e in ER if '404' not in e and 'FAILED' not in e][:6],flush=True);os._exit(0)
'''
exec(compile('import os\n'+src[:a]+T,'t50','exec'))
