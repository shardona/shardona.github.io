#!/bin/bash
# בונה את האתר לתיקייה bniya/cloud/site לפי הפרטים שב-zehut.json. לבדיקות: bash bniya.sh test
set -e
cd "$(dirname "$0")"
mkdir -p bniya
python3 - <<'P'
import json,os,shutil
Z=json.load(open('zehut.json',encoding='utf8'));Z={**Z,**{k:os.environ[k] for k in Z if os.environ.get(k)}}
for d,_,F in os.walk('makor'):
    for f in F:
        p=os.path.join(d,f);q=os.path.join('bniya',os.path.relpath(p,'makor'));os.makedirs(os.path.dirname(q),exist_ok=True)
        if f.endswith(('.jpg','.woff2')):shutil.copy(p,q);continue
        x=open(p,encoding='utf8',newline='').read()
        for k,v in Z.items():x=x.replace('@@'+k+'@@',v)
        open(q,'w',encoding='utf8',newline='').write(x)
s=open('bniya/scr/ins_new.txt',encoding='utf8').read()
a=s.index("$shomer = @'\n")+len("$shomer = @'\n");b=s.index("\n'@",a)
open('bniya/scr/shomer.txt','wb').write((s[a:b]+'\n').replace('\n','\r\n').encode())
open('bniya/scr/hatkanat-masach.bat','wb').write(s.replace('\n','\r\n').encode())
P
[ -d bniya/sign/node_modules/@fontsource ] || (cd bniya/sign && npm install --no-audit --no-fund --silent)
mkdir -p bniya/sign/node_modules/culmus && cp bniya/sign/culmus/* bniya/sign/node_modules/culmus/
[ -d bniya/cloud/node_modules/firebase ] || (cd bniya/cloud && npm install --no-audit --no-fund --silent)
[ -f config.json ] && cp config.json bniya/cloud/
(cd bniya/sign && python3 buildw.py)
(cd bniya/cloud && python3 build.py)
if [ "$1" = test ]; then cd bniya/cloud; cp ../bdikot/* .; for n in board art; do npx esbuild src/$n.js --bundle --charset=utf8 --alias:firebase/app=./fake/app.js --alias:firebase/auth=./fake/auth.js --alias:firebase/firestore=./fake/fs.js --outfile=fake/$n.js --log-level=warning; done; python3 base.py fake; fi
