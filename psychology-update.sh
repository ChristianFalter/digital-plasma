#!/bin/sh
# Оновлює /psychology/ і шість карт усередині: sh psychology-update.sh <папка «Еволюції»>
# Папки інших карт (freud, jung, perls, rogers, beck, mcwilliams) мають лежати поруч із нею.
# Вихідні сторінки живуть ще й на claude.ai, тому тут їх пристосовуємо до сайту: посилання між картами ведуть по сайту,
# хедер, іконка й лічильник беруться з кореня, до скриптів додається мітка вмісту, щоб браузер не змішав нову сторінку зі старими файлами з кешу.
set -eu
src=$(cd "$1" && pwd)
cd "$(dirname "$0")"
python3 - "$src" <<'P'
import hashlib, os, re, shutil, sys
evo = sys.argv[1]; root = os.path.dirname(evo)
# папка з файлами -> адреса на сайті
MAPS = {'freud': 'freud', 'jung': 'jung', 'perls': 'perls', 'rogers': 'rogers', 'beck': 'beck', 'mcwilliams': 'psychodiagnostics'}
# сторінка на claude.ai -> адреса на сайті
LINK = {'78QHqxKKJzDLSgvCC8LKFJ': '', 'Ww4j2ZpSGJAs1qcaLCMbGw': 'freud/', 'JJG93SrbXTx93RMaBGMbQi': 'jung/', '84WMgVNgx44MWtq5n1N4tH': 'perls/',
        '35x9FxJnmSqFXvFbKJUpif': 'rogers/', 'Bu4CvfmMYvSKCeBaPcfbtS': 'beck/', 'SxArF5u2sid28GEyfjyhMc': 'psychodiagnostics/'}
read = lambda p: open(p, encoding='utf8').read()
def once(s, a, b, what):
    if s.count(a) != 1: raise SystemExit(f'{what}: знайдено {s.count(a)}, а має бути 1')
    return s.replace(a, b)
def local(s):
    s = re.sub(r'https://claude\.ai/artifact/(\w+)', lambda m: '/psychology/' + LINK[m[1]], s)
    s = s.replace('https://alcorithm.co/psychology/', '/psychology/')
    if 'claude.ai' in s: raise SystemExit('лишилося посилання на claude.ai')
    return s
# Мітку версії хедера й рядки іконки беремо з головної сторінки, щоб вони були скрізь однакові.
home = read('index.html')
header = re.search(r'<script src="/header\.js\?v=\d+"></script>', home).group(0)
icon = ''.join(l + '\n' for l in re.findall(r'<link rel="(?:icon|alternate icon|apple-touch-icon)"[^>]*>', home))
if icon.count('\n') != 3: raise SystemExit('на головній немає трьох рядків іконки')
tag = lambda s: hashlib.sha256(s.encode()).hexdigest()[:8]
# «Назад» браузера: код карти закритий від інших файлів, тому nav.js вставляємо в його кінець.
nav = read('psychology/nav.js').strip() + '\n'

def page(src, out, scripts, first):
    done = {f: local(read(f'{src}/{f}')) for f in scripts}
    s = local(read(f'{src}/index.html')); where = out + '/index.html'
    for f, t in done.items(): s = once(s, f'<script src="{f}"></script>', f'<script src="{f}?v={tag(t)}"></script>', f'{where}, {f}')
    s, n = re.subn(r'<!--header\.js--><script>.*?</script><!--/header\.js-->', lambda m: header, s, flags=re.S)
    if n != 1 or s.count(header) != 1: raise SystemExit(f'{where}: хедер /header.js не додався')
    s = once(s, '<title>', icon + '<title>', where + ', іконка')
    s = once(s, '\nwindow.__map = ', '\n' + nav + 'window.__map = ', where + ', nav.js')
    s = once(s, '</body>', '<script src="/site.js" defer></script>\n</body>', where + ', лічильник')
    if first:  # на сайті карта автора відкривається в тій самій вкладці, тоді працює «Назад»
        s = once(s, "#${onSite ? 'site' : ''}${lang}\" target=\"_blank\" rel=\"noopener\">${L('Відкрити')}", "#${lang}\">${L('Відкрити')}", where + ', посилання на карти')
    else:  # рядки, які читає тільки claude.ai
        s = once(s, '<link rel="artifact-thumbnail" href="thumb.png">\n', '', where + ', обкладинка')
        s, n = re.subn(r'<meta name="claude:search"[^>]*>\n', '', s)
        if n != 1: raise SystemExit(f'{where}: опис для пошуку Claude')
    return {where: s, **{f'{out}/{f}': t for f, t in done.items()}}

# Спершу збираємо все в пам'яті: якщо щось не так, на диску нічого не зміниться.
files = page(evo, 'psychology', ['data.js', 'studies.js', 'approaches.js', 'en.js'], True)
for d, out in MAPS.items(): files.update(page(f'{root}/{d}', f'psychology/{out}', ['data.js', 'studies.js', 'en.js'], False))
for p, s in files.items():
    os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'w', encoding='utf8').write(s)
shutil.copyfile(evo + '/thumb.png', 'psychology/thumb.png')
P
