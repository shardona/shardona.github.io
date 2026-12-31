import base64
def f(fam,p,w,u):
    b=base64.b64encode(open('node_modules/'+p,'rb').read()).decode()
    return "@font-face{font-family:'%s';font-weight:%s;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}"%(fam,w,b,u)
H='U+0307-0308,U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F';L='U+0000-00FF,U+2011-206F,U+20AC,U+2122'
o=[]
for n,u in(('hebrew',H),('latin',L)):
    o+=[f('Frank Ruhl Libre Variable',f'@fontsource-variable/frank-ruhl-libre/files/frank-ruhl-libre-{n}-wght-normal.woff2','300 900',u),f('Heebo Variable',f'@fontsource-variable/heebo/files/heebo-{n}-wght-normal.woff2','100 900',u),f('Suez One',f'@fontsource/suez-one/files/suez-one-{n}-400-normal.woff2','400',u)]
for n,u in(('hebrew',H),('latin',L)):o.append(f('David Libre',f'@fontsource/david-libre/files/david-libre-{n}-700-normal.woff2','400 900',u))
for n,u in(('hebrew',H),('latin',L)):
    for w in(400,500,700):o.append(f('David Libre W',f'@fontsource/david-libre/files/david-libre-{n}-{w}-normal.woff2',w,u))
for n,u in(('hebrew',H),('latin',L)):o.append(f('Rubik Variable',f'@fontsource-variable/rubik/files/rubik-{n}-wght-normal.woff2','300 900',u))
for n,u in(('hebrew',H),('latin',L)):o+=[f('Assistant Variable',f'@fontsource-variable/assistant/files/assistant-{n}-wght-normal.woff2','200 800',u),f('Secular One',f'@fontsource/secular-one/files/secular-one-{n}-400-normal.woff2','400 900',u)]
for n,u in(('hebrew',H),('latin',L)):
    o.append(f('Noto Serif Hebrew Variable',f'@fontsource-variable/noto-serif-hebrew/files/noto-serif-hebrew-{n}-wght-normal.woff2','100 900',u))
    for fam,p,ws in(('Bona Nova','bona-nova',(400,700)),('Noto Rashi Hebrew','noto-rashi-hebrew',(400,700)),('IBM Plex Sans Hebrew','ibm-plex-sans-hebrew',(400,600,700)),('Alef','alef',(400,700)),('Miriam Libre','miriam-libre',(400,700)),('Varela Round','varela-round',(400,))):
        for w in ws:o.append(f(fam,f'@fontsource/{p}/files/{p}-{n}-{w}-normal.woff2',w,u))
for n,u in(('hebrew',H),('latin',L)):
    for fam,p,w,adj in(('Fredoka Variable','fredoka','300 700',98),('Noto Sans Hebrew Variable','noto-sans-hebrew','100 900',96),('Playpen Sans Hebrew Variable','playpen-sans-hebrew','100 800',92),('Open Sans Variable','open-sans','300 800',98)):
        o.append(f(fam,f'@fontsource-variable/{p}/files/{p}-{n}-wght-normal.woff2',w,u).replace('@font-face{',f'@font-face{{size-adjust:{adj}%;',1))
    for fam,p,ws,adj in(('Libertinus Serif','libertinus-serif',(400,700),106),('Bellefair','bellefair',(400,),112),('Tinos','tinos',(400,700),104),('Karantina','karantina',(400,700),138)):
        for w in ws:o.append(f(fam,f'@fontsource/{p}/files/{p}-{n}-{w}-normal.woff2',w,u).replace('@font-face{',f'@font-face{{size-adjust:{adj}%;',1))
for fam,p,adj in(('Frank Ruehl CLM','FrankRuehlCLM-Bold',114),('Keter YG','KeterYG-Bold',106),('Hadasim CLM','HadasimCLM-Bold',102),('Shofar Demi','ShofarDemi-Bold',100),('Miriam CLM','MiriamCLM-Bold',108),('Aharoni CLM','AharoniCLM-Bold',100)):
    o.append(f(fam,f'culmus/{p}.woff2','400 900','U+0000-FFFF').replace('@font-face{',f'@font-face{{size-adjust:{adj}%;',1))
for fam,p,w,adj in(('David CLM','DavidCLM-Medium',400,106),('David CLM','DavidCLM-Bold',700,106),('Drugulin CLM','DrugulinCLM-Bold','400 900',116)):
    o.append(f(fam,f'culmus/{p}.woff2',w,'U+0000-FFFF').replace('@font-face{',f'@font-face{{size-adjust:{adj}%;',1))
for fam,p,w,adj in(('Heichal OY','HeichalOY','400 900',100),('Anka CLM','AnkaCLM-Bold','400 900',78),('Gladia CLM','GladiaCLM-Bold','400 900',92),('Hillel CLM','HillelCLM-Medium','400 900',108),('Ozrad CLM','OzradCLM-Bold','400 900',92),('Trashim CLM','TrashimCLM-Bold','400 900',104),('Dorian CLM','DorianCLM-Book','400 900',84),('Makabi YG','MakabiYG','400 900',94),('Shmulik CLM','ShmulikCLM','400 900',92),('Taamey Ashkenaz','TaameyAshkenaz-Bold','400 900',112),('Nachlieli CLM','NachlieliCLM-Light','400',102),('Nachlieli CLM','NachlieliCLM-Bold','600 900',102),('Simple CLM','SimpleCLM-Medium','400',100),('Simple CLM','SimpleCLM-Bold','600 900',100)):
    o.append(f(fam,f'culmus/{p}.woff2',w,'U+0000-FFFF').replace('@font-face{',f'@font-face{{size-adjust:{adj}%;',1))
for n,u in(('hebrew',H),('latin',L)):
    for fam,p,ws,adj in(('Gveret Levin','gveret-levin',(400,),112),('Amatic SC','amatic-sc',(700,),118),('Google Sans','google-sans',(400,700),100)):
        for w in ws:o.append(f(fam,f'@fontsource/{p}/files/{p}-{n}-{w}-normal.woff2','400 900' if len(ws)==1 else w,u).replace('@font-face{',f'@font-face{{size-adjust:{adj}%;',1))
for n,u in(('hebrew',H),('latin',L)):
    for w in(400,700):o.append(f('Arimo',f'@fontsource/arimo/files/arimo-{n}-{w}-normal.woff2',w,u))
import io
from PIL import Image
def jp(n):
    f=io.BytesIO();Image.open(n+'.jpg').convert('RGB').save(f,'WEBP',quality=74,method=6);return 'data:image/webp;base64,'+base64.b64encode(f.getvalue()).decode()
def jpS(n):
    i=Image.open(n+'.jpg').convert('RGB');i.thumbnail((1150,1150));f=io.BytesIO();i.save(f,'WEBP',quality=72,method=6);return 'data:image/webp;base64,'+base64.b64encode(f.getvalue()).decode()
import json,os
_d=json.load(open('../cloud/seed.json'));SEED='null' if _d['screens']=='[]' else json.dumps({**json.loads(_d['rest']),**{k:json.loads(_d[k]) for k in('screens','events','groups')}},ensure_ascii=False).replace('</','<\\/')
s=open('srcw.html').read().replace('/*QR*/',open('qr.js').read()).replace('/*FONTS*/','\n'.join(o)).replace('Heebo,Arial',"'Heebo Variable',Heebo,Arial").replace('/*BG*/','data:image/jpeg;base64,'+base64.b64encode(open('ohel-clean.jpg','rb').read()).decode()).replace('/*SH_sshk*/',jp('sh_shkia')).replace('/*SH_szhv*/',jp('sh_zahav')).replace('/*SH_sevn*/',jp('sh_even')).replace('/*SH_sleil*/',jp('sh_leil')).replace('/*SH_sbkr*/',jp('sh_boker')).replace('/*SH_ssys*/',jp('sh_shayish')).replace('/*PK_dkalim*/',jp('pk_dkalim')).replace('/*PK_deshe*/',jp('pk_deshe')).replace('/*PK_mirpeset*/',jp('pk_mirpeset')).replace('/*PK_shemesh*/',jp('pk_shemesh')).replace('/*PK_shulchan*/',jp('pk_shulchan')).replace('/*PK_tri*/',jp('pk_tri')).replace('/*PK_mos*/',jp('pk_mos')).replace('/*PK_gal*/',jp('pk_gal')).replace('/*PK_pol*/',jp('pk_pol')).replace('/*PK_strip*/',jp('pk_strip')).replace('/*PH_dkalim*/',jpS('ph_dkalim')).replace('/*PH_deshe*/',jpS('ph_deshe')).replace('/*PH_mirpeset*/',jpS('ph_mirpeset')).replace('/*PH_shemesh*/',jpS('ph_shemesh')).replace('/*PH_zeitim*/',jpS('ph_zeitim')).replace('/*PH_bikta*/',jpS('ph_bikta')).replace('/*PH_pergola*/',jpS('ph_pergola')).replace('/*PH_zayit*/',jpS('ph_zayit')).replace('/*PH_kisaot*/',jpS('ph_kisaot')).replace('/*PH_rachfan*/',jpS('ph_rachfan')).replace('/*PH_vered*/',jpS('ph_vered')).replace('/*PH_shulchan*/',jpS('ph_shulchan')).replace('/*PH_mizmon*/',jpS('ph_mizmon')).replace('/*PH_cheder*/',jpS('ph_cheder')).replace('/*PH_cheder2*/',jpS('ph_cheder2')).replace('/*KOLAZ*/',open('kolaz.js').read()).replace('/*SEED*/null',SEED).replace('/*BGJ*/',jp('bs_yam')).replace('/*BGZ*/',jp('bs_lil')).replace('/*BGM*/',jp('bs_shk')).replace('/*BA_zayit*/',jp('ad_zayit')).replace('/*BA_zahav*/',jp('ad_zahav')).replace('/*BA_kesem*/',jp('ad_kesem')).replace('/*BGR*/',jp('bs_mar')).replace('/*BG_shamayim*/',jp('bx_sky')).replace('/*BG_harim*/',jp('bx_har')).replace('/*BG_even*/',jp('bx_even')).replace('/*BS_tch*/',jp('st_tch')).replace('/*BS_mar*/',jp('st_mar')).replace('/*BS_tur*/',jp('st_tur')).replace('/*BS_vrd*/',jp('st_vrd')).replace('/*BS_lil*/',jp('st_lil')).replace('/*BS_ksf*/',jp('st_ksf')).replace('/*BS_lay*/',jp('st_lay')).replace('/*BS_brd*/',jp('st_brd')).replace('/*BG_kinneret*/',jp('bx_kin')).replace('/*BG_vitraz*/',jp('bx_vit')).replace('/*BG_shaked*/',jp('bx_shk')).replace('/*BG_zayit*/',jp('bg_oliv')).replace('/*BG_jer*/',jp('bg_jer')).replace('/*BG_jery*/',jp('bg_jery')).replace('/*BG_jerym*/',jp('bg_jerym')).replace('/*DATA*/',open('data.js').read()).replace('/*GAS*/',open('gas.js').read()).replace('/*CALC*/',open('calc.js').read())
open('luach-new-settings.html','w').write(s);import re,os,shutil;os.makedirs('web',exist_ok=True);w=re.sub(r"const OHEL='data:image/jpeg;base64,[^']+'","const OHEL='ohel-clean.jpg'",s);open('web/index.html','w').write(w);shutil.copy('ohel-clean.jpg','web/ohel-clean.jpg');print(len(s)//1024,len(w)//1024,'KB')
