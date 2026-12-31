import os,re,sys
DOM='@@DOMAIN@@'
# האתר יכול לשבת בתת-תיקייה (למשל name.github.io/shardona). מתקנים את כל הכתובות המוחלטות
BASE='/'+DOM.split('/',1)[1].strip('/') if '/' in DOM else ''
if BASE:
    n=0;N=r'(?:[1-4](?=[/\'"`?#<])|a/|f/|config\.js|board\.js|m\.js|art\.js|seed\.json|icon-|sw\.js|manifest\.webmanifest|push-|#k=)'
    for d,_,F in os.walk(sys.argv[1]):
        for f in F:
            if not f.endswith(('.html','.js','.webmanifest')):continue
            p=os.path.join(d,f);t=open(p,encoding='utf8').read()
            t,k=re.subn(r'''(["'`(>}])/(?='''+N+')',lambda m:m[1]+BASE+'/',t);n+=k
            for a,b in(('/^\\/1(','/^'+BASE.replace('/','\\/')+'\\/1('),('/^\\/2(','/^'+BASE.replace('/','\\/')+'\\/2('),('/^\\/f\\/','/^'+BASE.replace('/','\\/')+'\\/f\\/')):n+=t.count(a);t=t.replace(a,b)
            t=t.replace('=/config.js','='+BASE+'/config.js').replace("url=/\"","url="+BASE+"/\"").replace('href="/"','href="'+BASE+'/"')
            for q in'"','`',"'":
                for a in('origin+','origin + ','openWindow(','SHELL = [','SHELL=[','replace(','[','==='):t=t.replace(a+q+'/'+q,a+q+BASE+'/'+q)
            open(p,'w',encoding='utf8').write(t)
    print('base',BASE,n)
