# alcorithm.co

Сайт alcorithm.co (GitHub Pages, гілка `main`). Кожна робота лежить у своїй папці, назва папки = адреса.

| Адреса | Що це | Де |
|---|---|---|
| `/` | головна: привітання і меню сторінок | `index.html` |
| `/design/` | Digital plasma | `design/index.html` (з лічильником візитів унизу файла) |
| `/psychology/` | Еволюція психотерапії | `psychology/` (index.html, data.js, studies.js, approaches.js, thumb.png) |
| `/hroshi/` | перехід на hroshi.alcorithm.co | `hroshi/index.html` (сам Hroshi в репозиторії `hroshi`) |

- Нова робота: нова папка з `index.html`, посилання всередині відносні.
- Меню на головній: у кореневому `index.html` скопіювати рядок `<li>` у списку `menu`, змінити адресу (`/папка/`) і назву. Hroshi в меню не додавати.
- `/psychology/` оновлювати через `sh psychology-update.sh <папка з файлами>`: він додає мітки версій до скриптів, інакше стара копія з кешу ламає сторінку.
- Digital plasma правити в `design/index.html`, не в кореневому `index.html`.
- Усі папки тут мають спільне сховище браузера. Сторінки з входом чи особистими даними сюди не класти: для них окремий піддомен, як у Hroshi.
- `CNAME` і `.nojekyll` не видаляти.
