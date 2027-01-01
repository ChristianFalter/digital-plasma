#!/usr/bin/env python3
"""Оновлює /studio/ з артефакта «Сайт студії з брифом». Дизайн і тексти живуть у каналі «студія», тут сторінку лише пристосовуємо до сайту.

python3 -I studio-update.py <папка з файлами артефакта>                     збирає studio/ (потрібні endpoint і контакт у studio/config.json)
python3 -I studio-update.py <папка> --preview <куди>                       збирає перегляд: нічого не надсилає і каже про це на сторінці
... --admin <site-current.json>                                            додає зміни власника з адмінки артефакта (документ site/current)

Кожна заміна має знайтися рівно потрібну кількість разів. Якщо «студія» змінила це місце, скрипт зупиняється й нічого не пише."""
import hashlib, html, json, os, re, shutil, sys

args = sys.argv[1:]
def opt(name):
    if name not in args: return None
    i = args.index(name); v = args[i + 1]; del args[i:i + 2]; return os.path.abspath(v)
preview, admin = opt('--preview'), opt('--admin')
if len(args) != 1: raise SystemExit(__doc__)
src = os.path.abspath(args[0]); os.chdir(os.path.dirname(os.path.abspath(__file__)))
read = lambda p: open(p, encoding='utf8').read()
tag = lambda b: hashlib.sha256(b if isinstance(b, bytes) else b.encode()).hexdigest()[:8]
def swap(s, a, b, what, n=1):
    if s.count(a) != n: raise SystemExit(f'{what}: знайдено {s.count(a)}, а має бути {n}\n  {a[:140]}')
    return s.replace(a, b)

# ---------- налаштування ----------
cfg = json.loads(read('studio/config.json'))
contact = {k: v for k, v in cfg.get('contact', {}).items() if v}
if preview: conf = {'preview': True, 'contact': contact}  # endpoint сюди не потрапляє
else:
    if not re.fullmatch(r'https://script\.google\.com/macros/s/[\w-]+/exec', cfg.get('endpoint') or ''): raise SystemExit('studio/config.json: немає endpoint, заявкам нікуди приходити. Не викладаємо.')
    if not contact: raise SystemExit('studio/config.json: немає жодного контакту студії. Не викладаємо.')
    if not re.fullmatch(r'\w{4,32}', contact.get('telegram', 'none')): raise SystemExit('studio/config.json: telegram пишемо без @ і без посилання')
    conf = {'endpoint': cfg['endpoint'], 'contact': contact}

# ---------- бриф: заявка справді надсилається ----------
b = read(f'{src}/brief.js')
def B(a, c, what, n=1):
    global b; b = swap(b, a, c, 'brief.js, ' + what, n)
B("оплати тут немає (30.12.2026, його слово): кінець один, безкоштовний прототип. тут усе лише показує, як це працюватиме: нічого не зберігається й не надсилається.", "оплати тут немає: кінець один, безкоштовний прототип. на сайті заявка йде через send.js.", 'опис')
B('/* ---------- кроки ---------- */\n', """/* ---------- надсилання ---------- */
const ST = window.STUDIO, pv = () => ST.preview ? two('це перегляд: насправді нічого не надсилається.', 'this is a preview: nothing is really sent.') : '';
/* усе, що людина відповіла, словами для таблиці заявок. сума = та сама, що людина бачила на сторінці */
const pack = () => ({ step: 'хочуть прототип', contact: mail.trim(), what: job()?.uk || B.own.trim(), have: B.have.map(i => HAVE[i][0]).join(', '), pages: B.pages, shop: B.shop ? 'так' : 'ні', sum: total(B.pages, B.shop), look: bare() ? '' : `як у прикладу «${KIND[B.pick]}»`, base: bare() ? '' : KIND[B.pick] /* прикладу людина не бачила = порожньо */, lang: two('укр', 'eng') });
let busy = false, last = '' /* що вже збережено */;
/* далі йдемо лише після відповіді, що заявка збережена */
function ship(ok) {
  /* на телефоні ховаємо клавіатуру: за нею не видно ні «надсилаємо…», ні помилки */
  if (busy) return; busy = true; if (touch) document.activeElement?.blur?.(); const at = B.step, d = pack(), b = B.step === 9 && $('b-snd') && !$('b-snd').hidden ? $('b-snd') : $('b-next'), was = b.innerHTML; b.disabled = true; warn(''); b.textContent = two('надсилаємо…', 'sending…');
  /* немає відповіді ≠ не надіслалося: заявка могла вже лягти в таблицю, тож так і кажемо */
  const slow = () => { if (busy && B.step === at) b.textContent = two('ще надсилаємо…', 'still sending…'); };
  ST.send('brief', d, slow).then(() => 0, e => e.refused ? 1 : 2).then(no => { busy = false; b.disabled = false; if (!no) last = JSON.stringify(d); if (B.step !== at) { gate(); return; } if (!no) return ok(); b.innerHTML = was; face9();
    warn(navigator.onLine === false ? two('немає інтернету. увімкніть його й натисніть ще раз або напишіть нам: ', 'you are offline. connect and press again, or write to us: ') : no === 1 ? two('сервер не прийняв заявку. напишіть нам: ', 'the server did not take the request. write to us: ') : two('не бачимо відповіді сервера, але заявка могла вже дійти. натисніть ще раз, дубля не буде, або напишіть нам: ', 'we can’t see the server’s answer, but your request may have arrived. press again, there will be no duplicate, or write to us: '), ST.links[0]); });
}

/* ---------- кроки ---------- */
""", 'надсилання')
B("two('лист надіслано на', 'letter sent to')", "(ST.mailed ? two('лист надіслано на', 'letter sent to') : two('заявку надіслано. відповімо на', 'request sent. we will reply to'))", 'крок 19, пошта')
B("two('напишемо вам на', 'we will write to')", "two('заявку надіслано. напишемо вам на', 'request sent. we will write to')", 'крок 19, телефон')
B("two('це макет: форма поки нічого не надсилає.', 'this is a mockup: the form doesn’t send anything yet.')", "pv() || two('ми отримаємо ваш контакт і відповіді з брифу.', 'we will get your contact and your answers from the brief.')", 'крок 9')
B("""<p class="note">${two('це макет: насправді нічого не надіслано.', 'this is a mockup: nothing was really sent.')}</p>`""", """${pv() && `<p class="note">${pv()}</p>`}`""", 'кроки 10 і 19, примітка', 2)
B("B.sent = true; if (c === to) go(10); else { to = c; post.start(); } return; }", "mail = c; if (c === to && last === JSON.stringify(pack())) { go(10); return; } ship(() => { B.sent = true; const same = c === to; to = c; if (same) go(10); else post.start(); }); return; }", 'надіслати контакт')
B("if (!tgb.classList.contains('busy')) face9(); });", "if (!busy && !tgb.classList.contains('busy')) face9(); });", 'кнопка telegram не стає на місце «надсилаємо…»')
if re.search('макет[:,]|mockup', b): raise SystemExit('brief.js: лишилося «це макет». Знайдіть крок, який удає, і додайте його сюди.')

# ---------- «внести правки» на живих прикладах ----------
esc = lambda t: ''.join(c if ord(c) < 128 else '\\u%04X' % ord(c) for c in t)
ex = [f for f in sorted(os.listdir(f'{src}/ex/js')) if 'className="eb"' in read(f'{src}/ex/js/{f}')]
if len(ex) != 1: raise SystemExit(f'ex/js: форма правок знайдена у {len(ex)} файлах, а має бути в одному')
e = read(f'{src}/ex/js/{ex[0]}')
def E(a, c, what, n=1):
    global e; e = swap(e, a, c, f'ex/js/{ex[0]}, {what}', n)
def F(rx, what):  # імена змінних у зібраному файлі щоразу інші, тому беремо їх із самого файлу
    m = re.findall(rx, e)
    if len(set(m)) != 1: raise SystemExit(f'ex/js/{ex[0]}, {what}: знайдено {len(set(m))} різних місць, а має бути одне')
    return m[0]
fn, box = F(r'\.edits===!1\?null:([\w$]+)\(([\w$]+),\{', 'кнопка правок')
E(f'.edits===!1?null:{fn}({box},{{', f'.edits===!1||!STe?null:{fn}({box},{{send:STe,', 'кнопка правок')
snd = F(r'([\w$]+)\?\.\(\{iter:', 'надсилання правок'); dlg = F(r'([\w$]+)\.querySelector\("\.es"\)\.focus', 'вікно правок'); bad = F(r'return ([\w$]+)\("#ee2","ek"', 'помилка в правках')
E('${%s?"":' % snd, '${%s&&!%s.pv?"":' % (snd, snd), 'примітки', 2)
m = re.search(re.escape(snd) + r'\?\.\((\{iter:.*?\})\),(document\.activeElement\.blur\(\),[\w$]+\([\w$]+\),[\w$]+\+\+,[\w$]+=\{what:\[\],text:""\})\}', e)
if not m: raise SystemExit('ex/js: не знайшов надсилання правок')
E(m[0], 'let b_=%s.querySelector("form .es"),t_=b_.textContent;b_.disabled=!0,b_.textContent="%s",%s(%s).then(()=>{%s},()=>{b_.disabled=!1,b_.textContent=t_,%s("#ee2","ek","%s")})}' % (dlg, esc('надсилаємо…'), snd, m[1], m[2], bad, esc('не надіслалося, спробуйте ще раз')), 'надсилання правок')
e = 'var STe=(()=>{try{return parent!==window&&parent.STUDIO&&parent.STUDIO.edits}catch(x){}})();' + e

# ---------- app.js: логотип веде нагору цієї ж сторінки ----------
a = swap(read(f'{src}/app.js'), "$('up').addEventListener('click',", "document.querySelector('.home').addEventListener('click', e => { e.preventDefault(); $('up').click(); });\n$('up').addEventListener('click',", 'app.js, логотип')

# ---------- зміни власника з адмінки артефакта ----------
if admin:
    v = json.load(open(admin, encoding='utf8')); v = v.get('v', v); known = {'sh'}
    left = [k for k in v if k != 'o.sh']
    if left: raise SystemExit('В адмінці є зміни, яких тут ще не вміємо вписувати: ' + ', '.join(left) + '. Хай «студія» внесе їх у свої файли.')

# ---------- ex/meta.js: наперед вантажимо лише ті картинки, які справді є ----------
em = read(f'{src}/ex/meta.js')
for x in re.findall(r'"(img/[\w/-]+\.\w+)"', em):
    if not os.path.exists(f'{src}/ex/{x}'): em = swap(em, f'"{x}",', '', f'ex/meta.js, {x}'); print('ex/meta.js: немає файлу', x + ', прибрано зі списку')

# ---------- index.html ----------
s = read(f'{src}/index.html')
def I(x, c, what):
    global s; s = swap(s, x, c, 'index.html, ' + what)
url, home = 'https://alcorithm.co/studio/', read('index.html')
title, text = 'сайти швидкого приготування, студія alcorithm', 'Оберіть справу й одразу погортайте готовий сайт. Точна ціна й безкоштовний прототип.'
icon = ''.join(l + '\n' for l in re.findall(r'<link rel="(?:icon|alternate icon|apple-touch-icon)"[^>]*>', home))
if icon.count('\n') != 3: raise SystemExit('на головній немає трьох рядків іконки')
cover = open('studio/thumb.png', 'rb').read()
if cover[:4] != b'\x89PNG' or (int.from_bytes(cover[16:20], 'big'), int.from_bytes(cover[20:24], 'big')) != (1200, 630): raise SystemExit('studio/thumb.png має бути PNG 1200x630')
card = f'''<meta name="description" content="{text}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="alcorithm">
<meta property="og:locale" content="uk_UA">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{text}">
<meta property="og:image" content="{url}thumb.png?v={tag(cover)}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
'''
I('<title>Сайт студії з брифом</title>\n', f'<title>{title}</title>\n' + ('<meta name="claude:search" content="Перегляд сайту студії alcorithm для адреси alcorithm.co/studio: 3D-телефон, готові сайти за справою, бриф із точною ціною. Заявки в перегляді нікуди не надсилаються.">\n' if preview else card), 'назва')
s, n = re.subn(r'<meta name="claude:search" content="Сайти[^>]*>\n', '', s)
if n != 1: raise SystemExit('index.html: опис для пошуку Claude')
if not preview: I('<link rel="icon" href="icon.svg" type="image/svg+xml">\n', icon, 'іконка')
I('<a class="home" href="https://alcorithm.co/" target="_blank" rel="noopener" aria-label="alcorithm">', '<a class="home" href="#hero" aria-label="alcorithm, на початок сторінки">', 'логотип')
I('<script src="admin.js"></script>\n', '', 'адмінка')
out = {'brief.js': b, 'app.js': a, f'ex/js/{ex[0]}': e, 'ex/meta.js': em, 'send.js': read('studio/send.js')}
SKIP = {'index.html', 'admin.js', 'icon.svg'} if not preview else {'index.html', 'admin.js'}
for d, _, fs in os.walk(src):
    for f in fs:
        p = os.path.relpath(os.path.join(d, f), src)
        if p not in SKIP and p not in out: out[p] = open(os.path.join(d, f), 'rb').read()
I('<link rel="stylesheet" href="style.css">', f'<link rel="stylesheet" href="style.css?v={tag(out["style.css"])}">', 'стилі')
for f in ('air.js', 'kb.js', 'ex/meta.js', 'site.js', 'adm.js', 'brief.js', 'app.js'): I(f'<script src="{f}"></script>', f'<script src="{f}?v={tag(out[f])}"></script>', f)
I('<script src="site.js?', f'<script>window.STUDIO={json.dumps(conf, ensure_ascii=False)}</script>\n<script src="send.js?v={tag(out["send.js"])}"></script>\n<script src="site.js?', 'налаштування')
if not preview: I('</body>', '<script src="/site.js" defer></script>\n</body>', 'лічильник')
out['index.html'] = s

# ---------- перевірка: клієнт не потрапляє в корінь і в розділи з хедером, який веде в корінь ----------
for p, t in out.items():
    if not p.endswith(('.html', '.js', '.css')): continue
    t = t if isinstance(t, str) else t.decode('utf8')
    if p == 'index.html': t = re.sub(r'<meta [^>]*>|<link rel="canonical"[^>]*>', '', t)
    t = re.sub(r'(?m)^\s*/\*.*?\*/', '', t, flags=re.S | re.M)  # коментарі на своїх рядках не рахуємо
    if re.search(r'(?<!hello@)alcorithm\.co|claude\.ai|header\.js|<site-header|href="/"', t): raise SystemExit(f'{p}: є посилання на корінь alcorithm.co, його розділ або claude.ai')

dst = preview or 'studio'; keep = {'config.json', 'send.js', 'thumb.png', 'privacy/index.html'}
if preview:
    if os.path.exists(dst) and os.listdir(dst): raise SystemExit(f'{dst}: папка має бути порожня')
else:
    for d, _, fs in os.walk('studio'):
        for f in fs:
            p = os.path.relpath(os.path.join(d, f), 'studio')
            if p not in out and p not in keep: os.remove(os.path.join('studio', p)); print('прибрано', p)
for p, t in out.items():
    q = os.path.join(dst, p); os.makedirs(os.path.dirname(q), exist_ok=True); open(q, 'wb').write(t if isinstance(t, bytes) else t.encode())
print(f'{dst}: {len(out)} файлів, ' + ('перегляд' if preview else 'для сайту'))
