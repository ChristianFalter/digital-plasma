#!/usr/bin/env python3
"""Збирає design-system/index.html з artifact «Карта зв'язків — потоки».
python3 -I design-system-update.py <index.html з artifact> [<папка сайту design-system>]
Міняє лише те, що потрібне сайту: іконки, лого, край 24, лічильник. Дані й код карти бере як є.
Картинки сама НЕ копіює: у design-system/img/ лежать лише переглянуті, зі зразковими іменами й адресами.
Компонент без картинки в цій папці показується без прев'ю. Якщо щось не знайдено, скрипт зупиняється й нічого не пише."""
import sys,json,os
src=sys.argv[1]; out=sys.argv[2] if len(sys.argv)>2 else 'design-system'
s=open(src,encoding='utf-8').read()
def sub(a,b,n=1):
    global s
    if s.count(a)!=n: sys.exit('Не знайдено (або не стільки разів) у карті: '+a[:80])
    s=s.replace(a,b)
# що стане публічним: нових посилань, пошт і ключів у карті бути не повинно
import re
bad=[u for u in re.findall(r'https?://[^\s"\'<>)]+',s) if not u.startswith(('https://fonts.googleapis.com','http://www.w3.org'))]
bad+=re.findall(r'[\w.+-]+@[\w-]+\.[a-z]{2,}',s)+re.findall(r'\b(?:figd_|ghp_|github_pat_|sk-|AKIA)[\w-]+',s)
if bad: sys.exit('Нове в карті, переглянути перед публікацією: '+', '.join(sorted(set(bad))[:10]))
# head
a=s.index('<meta name="claude:search"'); b=s.index('>\n',a)+2; s=s[:a]+s[b:]
t0=s.index('<title>'); t1=s.index('</title>')+8
s=s[:t0]+'''<title>Design system</title>
<!-- Файл збирає design-system-update.py з карти потоків. Руками не правити: наступне оновлення перезапише. -->
<meta name="robots" content="noindex">
<meta name="theme-color" content="#05070d">
<link rel="icon" href="/icon.svg?v=3" type="image/svg+xml">
<link rel="alternate icon" href="/favicon.ico?v=3" sizes="32x32">
<link rel="apple-touch-icon" href="/apple-touch-icon.png?v=3">'''+s[t1:]
sub('</head>','''<style>
/* сайт alcorithm.co: спільний хедер над картою і край 24 (Screen/inset-x) */
:root{--screen-inset-x:24px;--body-inset-y:16px;--body-gap:12px;--site-header-h:60px}
html,body{overscroll-behavior:none}
body{height:100dvh}
site-header{position:fixed;left:0;top:0;z-index:4;color:var(--ink);pointer-events:none}
.bar{top:calc(var(--site-header-h) + var(--body-gap));left:var(--screen-inset-x);right:var(--screen-inset-x)}
#hint{left:var(--screen-inset-x)}
#panel{padding-left:var(--screen-inset-x);padding-right:var(--screen-inset-x)}
@media (max-width:860px){.bar{left:var(--screen-inset-x)!important;right:var(--screen-inset-x)!important}
.bar .search,.bar .r:not(.top){left:var(--screen-inset-x);right:var(--screen-inset-x)}
#ownbar{padding-left:var(--screen-inset-x);padding-right:var(--screen-inset-x)}}
@media (min-width:861px){#ownbar{right:var(--screen-inset-x)}}
@media (max-width:360px){.top .ttl{font-size:16px}.top .swt{flex:none}}
</style>
</head>''')
v=re.search(r'/header\.js\?v=\d+',open(os.path.join(os.path.dirname(os.path.abspath(out)),'index.html'),encoding='utf-8').read())
sub('<body>\n','<body>\n<site-header></site-header><script src="'+(v.group(0) if v else sys.exit('Немає header.js у головній'))+'"></script>\n')
sub('</body>','<script src="/site.js" defer></script>\n</body>')
# край 24 у розрахунку масштабу; колір смуги браузера разом із темою
sub('pad=mob?16:32;','pad=24;')
sub("document.body.classList.toggle('day',theme==='day');","document.body.classList.toggle('day',theme==='day');document.querySelector('meta[name=theme-color]').content=theme==='day'?'#F4F4F6':'#05070d';")
# рядок «Назад» з'являється до розрахунку масштабу, інакше перекриває заголовки колонок
if 'const m=focusModel(k);crumbs();go(' not in s: sub('const m=focusModel(k);go(m,fitCam(m),700);crumbs();','const m=focusModel(k);crumbs();go(m,fitCam(m),700);')
if 'const m=overview();crumbs();go(' not in s: sub('const m=overview();go(m,fitCam(m),700);crumbs();','const m=overview();crumbs();go(m,fitCam(m),700);')
# прев'ю лише для переглянутих картинок
i=s.index('const SZ=')+9; j=s.index(';\nconst VARS=',i); SZ=json.loads(s[i:j])
has=lambda k:all(os.path.exists(os.path.join(out,'img',k.replace(':','-')+x+'.webp')) for x in('-d','-n'))
drop=[k for k in SZ if not has(k)]
s=s[:i]+json.dumps({k:v for k,v in SZ.items() if k not in drop},separators=(',',':'))+s[j:]
open(os.path.join(out,'index.html'),'w',encoding='utf-8').write(s)
print('Готово:',len(s.encode()),'байт. Без картинки:',', '.join(drop) or 'немає')
