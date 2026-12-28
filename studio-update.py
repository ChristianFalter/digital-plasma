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

# ---------- бриф: заявка справді надсилається, оплата чесно каже про рахунок ----------
b = read(f'{src}/brief.js')
def B(a, c, what, n=1):
    global b; b = swap(b, a, c, 'brief.js, ' + what, n)
B('''   тут усе лише показує, як це працюватиме: нічого не зберігається, не надсилається й не списується.
''', '''   на сайті заявка йде через send.js, гроші сторінка не бере: рахунок студія надсилає сама.
''', 'опис')
B('/* ---------- кроки ---------- */\n', '''/* ---------- надсилання ---------- */
const ST = window.STUDIO, nml = (a, l) => a.map(i => l[i].uk || l[i][0]).join(', '), pv = () => ST.preview ? two('це перегляд: насправді нічого не надсилається.', 'this is a preview: nothing is really sent.') : '';
/* усе, що людина відповіла, словами для таблиці заявок */
const pack = () => ({ contact: mail.trim(), name: B.name.trim(), what: [job()?.uk, B.own.trim()].filter(Boolean).join(': '), color: X.picked(), goals: nml(B.goals, GOALS), have: nml(B.have, HAVE), adm: ADM[B.adm]?.[0], money: MONEY[B.money]?.[0], look: `як у прикладу «${KIND[B.pick][0]}»`, offer: `${TYPES[kind()].uk}${extra() ? ' з адмінкою' : ''}, ${TYPES[kind()].n ? '$' + (TYPES[kind()].n + (extra() ? O.admN || 0 : 0)) : 'ціна індивідуальна'}`,
  say: S.say, about: S.about.trim(), items: S.cat < 0 ? '' : [0, 1, 2].map(j => [S.it[j].n, S.it[j].p, S.it[j].img && 'є фото'].filter(Boolean).join(', ')).filter(Boolean).join('; '), tel: S.tel.trim(), mail: S.mail.trim(), ig: S.ig.trim(), domain: [DOM[S.dom]?.[0], S.dom === 2 ? '' : site()].filter(Boolean).join(': '), lang: two('укр', 'eng') });
const sig = () => JSON.stringify(pack());
let busy = false;
/* тип сайту або адмінку змінили в конструкторі вже після контакту: доповнюємо той самий рядок таблиці */
const again1 = () => { const g = sig(); if (S.last && S.last !== g) ST.send('brief', { ...pack(), step: 'лишили контакт' }).then(() => { S.last = g; }, () => {}); };
/* далі йдемо лише після відповіді, що заявка збережена */
function ship(step, ok, small) {
  if (busy) return; busy = true; const at = B.step, b = $('b-next'), e = small || b, was = e.innerHTML; b.disabled = true; warn(''); e.textContent = two('надсилаємо…', 'sending…');
  ST.send('brief', { ...pack(), step }).then(() => true, () => false).then(y => { busy = false; b.disabled = false; if (B.step !== at) return; if (y) return ok(); e.innerHTML = was; nav.hidden = false; warn(two('не надіслалося. спробуйте ще раз або напишіть нам: ', 'it was not sent. try again or write to us: ') + ST.links[0][3]); });
}

/* ---------- кроки ---------- */
''', 'надсилання')
B("two('лист надіслано на', 'letter sent to')", "two('заявку надіслано. відповімо на', 'request sent. we will reply to')", 'крок 19, пошта')
B("two('напишемо вам на', 'we will write to')", "two('заявку надіслано. напишемо вам на', 'request sent. we will write to')", 'крок 19, телефон')
B("two('напишемо в telegram', 'we will write on telegram')", "two('заявку надіслано. напишемо в telegram', 'request sent. we will write on telegram')", 'крок 19, telegram')
B("two('це макет: форма поки нічого не надсилає.', 'this is a mockup: the form doesn’t send anything yet.')", "pv() || two('ми отримаємо ваш контакт і відповіді з брифу.', 'we will get your contact and your answers from the brief.')", 'крок 9')
B("H(two('оплатити старт', 'pay to start'))", "H(two('замовити старт', 'order the start'))", 'крок 11, заголовок')
B("[two(`зараз ${O.part}%`, `now, ${O.part}%`), cost(kind(), adv())]", "[two(`аванс ${O.part}%`, `deposit, ${O.part}%`), cost(kind(), adv())]", 'крок 11, аванс')
B("two('решту сплачуєте потім. це макет: оплата тут не працює.', 'you pay the rest later. this is a mockup: payment doesn’t work here.')", "(S.ord === sig() ? two('замовлення надіслано. рахунок на аванс прийде на ваш контакт.', 'the order is sent. the invoice for the deposit will come to your contact.') : two('зараз нічого не списується: рахунок на аванс надішлемо на ваш контакт, решту сплачуєте потім.', 'nothing is charged now: we will send the invoice for the deposit to your contact, the rest you pay later.')) + (pv() && ' ' + pv())", 'крок 11, оплата')
B("two('надішлемо особисте посилання. перший екран і один розділ живі, решта відкриється після старту. це макет, нічого не надіслано.', 'we will send you a personal link. the first screen and one section are live, the rest opens once we start. this is a mockup, nothing was sent.')", "two('запит надіслано. ми зробимо прототип і надішлемо особисте посилання: перший екран і один розділ живі, решта відкриється після старту.', 'the request is sent. we will make the prototype and send you a personal link: the first screen and one section are live, the rest opens once we start.') + (pv() && ' ' + pv())", 'крок 11, прототип')
B("two('відповімо на запитання там, де ви лишили контакт. це макет, нічого не надіслано.', 'we will answer your questions at the contact you left. this is a mockup, nothing was sent.')", "two('запит надіслано. відповімо на запитання там, де ви лишили контакт.', 'the request is sent. we will answer your questions at the contact you left.') + (pv() && ' ' + pv())", 'крок 11, розмова')
B("two('натисніть на картинку, щоб поставити своє фото. або пропустіть, доробимо разом.', 'tap a picture to put your own photo. or skip it, we will finish it together.')", "two('натисніть на картинку, щоб приміряти своє фото. воно лишається у вашому браузері, оригінали попросимо окремо.', 'tap a picture to try your own photo. it stays in your browser, we will ask for the originals separately.')", 'крок 13')
B("""`<p class="note">${two('це макет: тут з’явиться ще й особисте посилання, щоб відкрити сайт на телефоні й на комп’ютері.', 'this is a mockup: a personal link will appear here too, to open the site on your phone and your computer.')}</p>`""", "''", 'крок 16')
B("two('це макет: оплата тут не працює.', 'this is a mockup: payment doesn’t work here.')", "two('зараз нічого не списується: рахунок надішлемо на ваш контакт.', 'nothing is charged now: we will send the invoice to your contact.') + (pv() && ' ' + pv())", 'крок 17')
B("""<p class="note">${two('це макет: насправді нічого не надіслано.', 'this is a mockup: nothing was really sent.')}</p>`""", """${pv() && `<p class="note">${pv()}</p>`}`""", 'крок 19, примітка')
B("two('дякуємо, сайт ваш!', 'thank you, the site is yours!')", "two('дякуємо, замовлення в нас!', 'thank you, we have your order!')", 'крок 18, заголовок')
B("two('ви додали все, що треба. далі перевіряємо сайт і вмикаємо його.', 'you have added everything. next we check the site and switch it on.')", "two('ви додали все, що треба. після оплати перевіряємо сайт і вмикаємо його.', 'you have added everything. after the payment we check the site and switch it on.')", 'крок 18, усе додано')
B("two('це макет: нічого не списано.', 'this is a mockup: nothing was charged.')", "two('рахунок надішлемо на ваш контакт, зараз нічого не списано.', 'we will send the invoice to your contact, nothing was charged now.') + (S.it.some(g => g.img) ? ' ' + two('ваші фото попросимо надіслати окремо.', 'we will ask you to send your photos separately.') : '') + (pv() && ' ' + pv())", 'крок 18, примітка')
B("""<div class="reach" role="group" aria-label="${two('написати нам', 'write to us')}">${[['telegram', 'telegram', 'plane'], ['viber', 'viber', 'chat'], ['mail', two('пошта', 'email'), 'mail']].map(x => `<button type="button" data-reach="${x[0]}">${ico(x[2])}${x[1]}</button>`).join('')}</div>""",
  """<div class="reach" style="grid-template-columns:repeat(${ST.links.length},1fr)" role="group" aria-label="${two('написати нам', 'write to us')}">${ST.links.map((x, i) => `<button type="button" data-reach="${i}">${ico(x[1])}${x[0] === 'mail' ? two('пошта', 'email') : x[0]}</button>`).join('')}</div>""", 'контакти')
B("17: ['оплатити', 'pay'] }", "17: ['замовити', 'order'] }", 'кнопка 17')
B("(B.way === 'pay' ? ['оплатити аванс', 'pay the deposit'] : null)", "(B.way === 'pay' && S.ord !== sig() ? ['замовити', 'order'] : null)", 'кнопка 11')
B("two('оплатити старт', 'pay to start'), two(`вносите ${O.part}%, і ми починаємо`, `pay ${O.part}% and we begin`)", "two('замовити старт', 'order the start'), two(`рахунок на ${O.part}%, і ми починаємо`, `an invoice for ${O.part}%, and we begin`)", 'вибір, старт')
B("B.sent = true; if (mail.trim() === S.to) go(10); else { S.to = mail.trim(); post.start(); } return; }", "if (S.last === sig()) { go(10); return; } ship('лишили контакт', () => { B.sent = true; const same = mail.trim() === S.to; S.to = mail.trim(); S.last = sig(); if (same) go(10); else post.start(); }); return; }", 'надіслати контакт')
B("if (n) go(n[1]); else { S.fix = false; go(18); } return; }", "if (n) go(n[1]); else ship('замовили сайт', () => { S.fix = false; go(18); }); return; }", 'завершені кроки')
B("if (s === 17) { go(18); spinAll(); return; }", "if (s === 17) { ship('замовили сайт', () => { go(18); spinAll(); }); return; }", 'замовлення сайту')
B("if (s === 11) { $('b-note').textContent = two('нічого не списано. тут відкриється сторінка оплати, коли сайт запрацює.', 'nothing was charged. the payment page will open here once the site is live.'); place(); return; }", "if (s === 11) { ship('замовили старт', () => { S.ord = sig(); draw(0); place(); }); return; }", 'замовлення старту')
B("if (S.fix && s > 11 && s < 16) { S.fix = false; go(18, -1); }", "if (S.fix && s > 11 && s < 16) ship('замовили сайт', () => { S.fix = false; go(18, -1); });", 'назад із завершення')
B("const n = { telegram: 'telegram', viber: 'viber', mail: two('лист до нас', 'an email to us') }[m.dataset.reach]; $('b-note').textContent = two(`це макет: на живому сайті тут відкриється ${n}.`, `this is a mockup: on the live site this opens ${n}.`); X.sized(); place(); return; }", "const u = ST.links[m.dataset.reach][2]; if (!u) { $('b-note').textContent = two('тут відкриється контакт студії.', 'the studio contact opens here.'); X.sized(); place(); } else if (u.startsWith('https:')) open(u, '_blank', 'noopener'); else location.href = u; return; }", 'кнопки контактів')
B("S.say = null; } go(12); } else go(11); });", "S.say = null; } ST.send('brief', { ...pack(), step: 'збирають сайт самі' }).catch(() => {}); go(12); } else if (y === 'pay') go(11); else ship(y === 'proto' ? 'хочуть прототип' : 'хочуть поговорити', () => go(11), w.querySelector('small')); });", 'вибір, що далі')
B("else { draw(0); paint(); } X.keep(B); return; }", "else { draw(0); paint(); } X.keep(B); again1(); return; }", 'конструктор після брифу')
if 'макет:' in b or 'mockup' in b or 'макет,' in b: raise SystemExit('brief.js: лишилося «це макет». Знайдіть крок, який удає, і додайте його сюди.')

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
a = swap(read(f'{src}/app.js'), "document.querySelector('.buy').addEventListener", "document.querySelector('.home').addEventListener('click', e => { e.preventDefault(); $('up').click(); });\ndocument.querySelector('.buy').addEventListener", 'app.js, логотип')

# колір, який людина сама вибрала в конструкторі, йде в заявку
a = swap(a, "name: () => A.name.trim(), setName:", "name: () => A.name.trim(), picked: () => picked.pal ? PALS[A.pal].uk : '', setName:", 'app.js, колір у заявку')

# ---------- «наші переваги»: лише ті контакти, які студія справді має ----------
ways = [n for n in ('telegram', 'viber') if n in contact]
def help_(lead, last, sep):
    if preview and not contact: return None
    if ways: return lead + ', '.join(ways) + (f' {sep} {last}' if 'mail' in contact else '') + '.'
    return lead + contact['mail'] + '.'
v6 = [("пишіть, коли зручно: telegram, viber або пошта.", help_('пишіть, коли зручно: ', 'пошта', 'або')), ("write whenever it suits you: telegram, viber or email.", help_('write whenever it suits you: ', 'email', 'or'))]
if v6[1][1]: a = swap(a, v6[1][0], v6[1][1], 'app.js, підтримка')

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
title, text = 'сайти швидкого приготування, студія alcorithm', 'Назвіть свій бренд, оберіть справу й одразу погортайте готовий сайт зі своєю назвою.'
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
I('<title>Сайт студії з брифом</title>\n', f'<title>{title}</title>\n' + ('<meta name="claude:search" content="Перегляд сайту студії alcorithm для адреси alcorithm.co/studio: 3D-телефон, конструктор із цінами, бриф і три приклади сайтів. Заявки в перегляді нікуди не надсилаються.">\n' if preview else card), 'назва')
s, n = re.subn(r'<meta name="claude:search" content="Сайти[^>]*>\n', '', s)
if n != 1: raise SystemExit('index.html: опис для пошуку Claude')
if not preview: I('<link rel="icon" href="icon.svg" type="image/svg+xml">\n', icon, 'іконка')
I('<a class="home" href="https://alcorithm.co/" target="_blank" rel="noopener" aria-label="alcorithm">', '<a class="home" href="#hero" aria-label="alcorithm, на початок сторінки">', 'логотип')
I('<script src="admin.js"></script>\n', '', 'адмінка')
if v6[0][1]: I(v6[0][0], v6[0][1], 'підтримка')
out = {'brief.js': b, 'app.js': a, f'ex/js/{ex[0]}': e, 'ex/meta.js': em, 'send.js': read('studio/send.js')}
SKIP = {'index.html', 'admin.js', 'icon.svg'} if not preview else {'index.html', 'admin.js'}
for d, _, fs in os.walk(src):
    for f in fs:
        p = os.path.relpath(os.path.join(d, f), src)
        if p not in SKIP and p not in out: out[p] = open(os.path.join(d, f), 'rb').read()
out['brief.js'] = swap(out['brief.js'], "href: 'goods.css' }", f"href: 'goods.css?v={tag(out['goods.css'])}' }}", 'brief.js, goods.css')
I('<link rel="stylesheet" href="style.css">', f'<link rel="stylesheet" href="style.css?v={tag(out["style.css"])}">', 'стилі')
for f in ('air.js', 'kb.js', 'ex/meta.js', 'site.js', 'brief.js', 'app.js'): I(f'<script src="{f}"></script>', f'<script src="{f}?v={tag(out[f])}"></script>', f)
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

dst = preview or 'studio'; keep = {'config.json', 'send.js', 'thumb.png'}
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
