#!/bin/sh
# Оновлює /psychology з папки з файлами сторінки: sh psychology-update.sh <папка>
# Додає до скриптів мітку вмісту, щоб браузер не змішав нову сторінку зі старими файлами з кешу.
set -eu
cd "$(dirname "$0")"
for f in index.html data.js studies.js approaches.js en.js thumb.png; do cp "$1/$f" "psychology/$f"; done
for f in data.js studies.js approaches.js en.js; do
  h=$(sha256sum "psychology/$f" | cut -c1-8)
  sed -i "s#src=\"$f\"#src=\"$f?v=$h\"#" psychology/index.html
  grep -q "src=\"$f?v=$h\"" psychology/index.html || { echo "немає $f в index.html" >&2; exit 1; }
done
# Лічильник візитів: у вихідній сторінці його немає, тому додаємо тут щоразу.
grep -q 'src="/site.js"' psychology/index.html || sed -i 's#</body>#<script src="/site.js" defer></script>\n</body>#' psychology/index.html
[ "$(grep -c 'src="/site.js"' psychology/index.html)" = 1 ] || { echo "лічильник /site.js не додався в index.html" >&2; exit 1; }
# Спільний хедер: у вихідній сторінці лежить копія header.js (для artifact на claude.ai), на сайті її замінює сам файл.
python3 - <<'P'
import re
p='psychology/index.html'; s=open(p).read()
s,n=re.subn(r'<!--header\.js--><script>.*?</script><!--/header\.js-->', lambda m:'<script src="/header.js"></script>', s, flags=re.S)
if s.count('<script src="/header.js"></script>')!=1: raise SystemExit('хедер /header.js не додався в index.html')
# Іконка сайту: у вихідній сторінці її немає, рядки ті самі, що в README.
icon='''<link rel="icon" href="/icon.svg?v=2" type="image/svg+xml">
<link rel="alternate icon" href="/favicon.ico?v=2" sizes="32x32">
<link rel="apple-touch-icon" href="/apple-touch-icon.png?v=2">
'''
if 'href="/icon.svg?v=2"' not in s: s=s.replace('<title>',icon+'<title>',1)
if s.count(icon)!=1: raise SystemExit('іконка /icon.svg не додалася в index.html')
open(p,'w').write(s)
P
