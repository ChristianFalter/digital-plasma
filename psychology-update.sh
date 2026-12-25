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
