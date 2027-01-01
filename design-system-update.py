#!/usr/bin/env python3
"""Збирає design-system/index.html з artifact «Карта зв'язків — потоки».
python3 -I design-system-update.py <index.html з artifact> <версія artifact>
Міняє лише те, що потрібне сайту: іконки, лого, край 24, лічильник. Дані й код карти бере як є.
Картинки сама НЕ копіює: у design-system/img/ лежать лише переглянуті, зі зразковими іменами й адресами.
Версію, з якої зібрано сторінку, записує в design-system/source.json.
Компонент без картинки в цій папці показується без прев'ю. Якщо щось не знайдено, скрипт зупиняється й нічого не пише."""
import sys,json,os,re
if len(sys.argv)!=3 or not re.fullmatch(r'[\w.-]{6,40}',sys.argv[2]): sys.exit('Треба два аргументи: файл карти і версія artifact, напр. 1798172215-e541')
src,ver=sys.argv[1:]; out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'design-system')
s=open(src,encoding='utf-8').read()
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import site_tokens
def sub(a,b,n=1):
    global s
    if s.count(a)!=n: sys.exit('Не знайдено (або не стільки разів) у карті: '+a[:80])
    s=s.replace(a,b)
# що стане публічним: нових посилань, пошт і ключів у карті бути не повинно
bad=[u for u in re.findall(r'https?://[^\s"\'<>)]+',s) if not u.startswith(('https://fonts.googleapis.com','http://www.w3.org'))]
bad+=re.findall(r'[\w.+-]+@[\w-]+\.[a-z]{2,}',s)+re.findall(r'\b(?:figd_|ghp_|github_pat_|sk-|AKIA)[\w-]+',s)
if bad: sys.exit('Нове в карті, переглянути перед публікацією: '+', '.join(sorted(set(bad))[:10]))
# head
a=s.index('<meta name="claude:search"'); b=s.index('>\n',a)+2; s=s[:a]+s[b:]
t0=s.index('<title>'); t1=s.index('</title>')+8
s=s[:t0]+'''<title>Design system</title>
<!-- Файл збирає design-system-update.py з карти потоків. Руками не правити: наступне оновлення перезапише. -->
<meta name="robots" content="noindex">
<meta name="theme-color" content="'''+site_tokens.value('--screen-background','design-system')+'''">
<link rel="icon" href="/icon.svg?v=4" type="image/svg+xml">
<link rel="alternate icon" href="/favicon.ico?v=4" sizes="32x32">
<link rel="apple-touch-icon" href="/apple-touch-icon.png?v=4">'''+s[t1:]
sub('</head>','''<style>
/* сайт alcorithm.co: спільний хедер над картою і край 24 (Screen/inset-x) */
:root{--screen-inset-x:24px;--body-inset-y:16px;--body-gap:12px;--site-header-h:60px}
html,body{overscroll-behavior:none}
body{height:100dvh}
site-header{position:fixed;left:0;top:0;z-index:4;color:var(--ink);pointer-events:none}
.bar{top:calc(var(--site-header-h) + var(--body-gap));left:var(--screen-inset-x);right:var(--screen-inset-x)}
#hint{left:var(--screen-inset-x)}
/* зона натискання перемикача теми 44 */
#bTheme{position:relative}
#bTheme:after{content:"";position:absolute;inset:-6px 0}
#panel{padding-left:var(--screen-inset-x);padding-right:var(--screen-inset-x)}
@media (max-width:860px){.bar{left:var(--screen-inset-x)!important;right:var(--screen-inset-x)!important}
.bar .search,.bar .r:not(.top){left:var(--screen-inset-x);right:var(--screen-inset-x)}
#ownbar{padding-left:var(--screen-inset-x);padding-right:var(--screen-inset-x)}}
@media (min-width:861px){#ownbar{right:var(--screen-inset-x)}}
@media (max-width:360px){.top .ttl{font-size:16px}.top .swt{flex:none}}
</style>
</head>''')
v=re.search(r'/header\.js\?v=\d+',open(os.path.join(os.path.dirname(os.path.abspath(out)),'index.html'),encoding='utf-8').read())
sub('<body>\n','<body>\n<site-header section="design system"></site-header><script src="'+(v.group(0) if v else sys.exit('Немає header.js у головній'))+'"></script>\n')
sub('</body>','<script src="/site.js" defer></script>\n</body>')
# squircle: радіус карток, рядків і кнопок (спільні --squircle-… дає header.js); якщо правила в карті змінилися, зупиняємось
for sel,v,name in [('.dlm', '16px', '--squircle'), ('.dlm button', '10px', '--squircle'), ('#toast', '12px', '--squircle-row'), ('.tb', '10px', '--squircle'), ('.crumbs button', '6px', '--squircle'), ('.res', '12px', '--squircle'), ('.res button', '8px', '--squircle'), ('.chip', '8px', '--squircle-row'), ('.row code', '8px', '--squircle'), ('.cp', '8px', '--squircle'), ('.sw', '8px', '--squircle'), ('.warn', '10px', '--squircle'), ('.stat div', '10px', '--squircle')]:
    s,n=re.subn(r'(?m)((?:^|\})'+re.escape(sel)+r'\{[^{}]*?)border-radius:'+v+r'(?=[;}])',lambda m:m[1]+f'border-radius:calc({v}*var({name}-grow,1));corner-shape:var({name},round)',s)
    if n!=1: sys.exit(f'Squircle: «{sel}» з радіусом {v} знайдено {n} разів')
# край 24 у розрахунку масштабу; колір смуги браузера разом із темою
sub('pad=mob?16:32;','pad=24;')
# карта зсуває вміст ліворуч, щоб останній заголовок стояв по центру: лівий край колонок не ближче 24
sub('{const v=Math.min(1,ctScaleOf(m,c.k)*c.k);c.tx-=Math.max(0,h.x*c.k+ctAll(h)*v-Math.max(...m.nodes.map(n=>n.x+n.w))*c.k)/2}','{const v=Math.min(1,ctScaleOf(m,c.k)*c.k),x0=Math.min(...m.nodes.map(n=>n.x))*c.k+c.tx;c.tx-=Math.min(Math.max(0,x0-24),Math.max(0,h.x*c.k+ctAll(h)*v-Math.max(...m.nodes.map(n=>n.x+n.w))*c.k)/2)}')
sub("document.body.classList.toggle('day',theme==='day');","document.body.classList.toggle('day',theme==='day');document.querySelector('meta[name=theme-color]').content=theme==='day'?'#F4F4F6':TH.night.bg;")
# тло нічної теми зі спільного /tokens.css: у стилях, на полотні й у смузі браузера
s=site_tokens.section(s,'design-system','карта')
sub(':root{--bg:#05070d;',':root{--bg:var(--screen-background);')
sub("night:{bg:'#05070d',","night:{bg:getComputedStyle(document.documentElement).getPropertyValue('--screen-background').trim(),")
# панелі й картки нічної теми теплі, як тло (у карті на claude.ai вони холодні)
sub('--panel:#0b0e16','--panel:#140e0b'); sub('--chip:#161a24','--chip:#1e1815'); sub("card:'#10131b'","card:'#181210'")
i=s.index('<style>'); s=s[:i]+site_tokens.link()+'\n'+s[i:]
# прев'ю лише для переглянутих картинок
i=s.index('const SZ=')+9; j=s.index(';\nconst VARS=',i); SZ=json.loads(s[i:j])
has=lambda k:all(os.path.exists(os.path.join(out,'img',k.replace(':','-')+x+'.webp')) for x in('-d','-n'))
drop=[k for k in SZ if not has(k)]
s=s[:i]+json.dumps({k:v for k,v in SZ.items() if k not in drop},separators=(',',':'))+s[j:]
open(os.path.join(out,'index.html'),'w',encoding='utf-8').write(s)
taken=re.search(r"TAKEN='([^']+)'",s)
open(os.path.join(out,'source.json'),'w',encoding='utf-8').write(json.dumps({'artifact':'5fe73557-0ee5-4e6b-860e-cfbf4c748ad7','version':ver,'taken':taken.group(1) if taken else ''},ensure_ascii=False)+'\n')
print('Готово:',len(s.encode()),'байт. Без картинки:',', '.join(drop) or 'немає')
