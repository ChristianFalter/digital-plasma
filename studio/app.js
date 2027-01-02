/* один сайт у центрі екрана проходить крізь усі сцени. його вигляд = стан A {name, type, pal}; рух = ключі K, які веде гортання.
   правило плавності: у русі змінюються лише transform і opacity, а вся розкладка, шрифти й знімки готуються наперед, поки нічого не рухається */
{
const $ = i => document.getElementById(i), all = q => [...document.querySelectorAll(q)];
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
const ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const calm = matchMedia('(prefers-reduced-motion: reduce)'), WIDE = matchMedia('(min-width:900px) and (min-aspect-ratio:1/1)');

/* палітри: k = назва знімків, f = шрифт і композиція цієї палітри, bg fg ac on = сайт на знімку, field word = поле навколо, dk lt mid = темний конструктор, pl = кольори плазми у фіналі */
const PALS = [
  { k: 'ember', sh: 'fork', f: 'calm', uk: 'жар', en: 'ember', bg: '#dd8a37', fg: '#1a0a02', ac: '#1a0a02', on: '#F8EDDF', field: '#E8A91E', word: '#140a02', dk: '#100602', lt: '#F8EDDF', mid: '#b4560c' },
  { k: 'chalk', sh: 'toy', f: 'book', uk: 'крейда', en: 'chalk', bg: '#d9d4c8', fg: '#17130F', ac: '#17130F', on: '#F3F0EA', field: '#EDE9E0', word: '#17130F', dk: '#17130F', lt: '#F3F0EA', mid: '#7d7466' },
  { k: 'cherry', sh: 'pop', f: 'loud', uk: 'вишня', en: 'cherry', bg: '#b0102c', fg: '#FFE0E4', ac: '#FFE0E4', on: '#5c0418', field: '#FF8E9A', word: '#36040F', dk: '#26030a', lt: '#FFE0E4', mid: '#a30f2c' },
  { k: 'sea', sh: 'fry', f: 'loud', uk: 'море', en: 'sea', bg: '#1f58c8', fg: '#EEF5FF', ac: '#EEF5FF', on: '#0a1f45', field: '#A9CEFF', word: '#04183a', dk: '#04122b', lt: '#E4EFFF', mid: '#1a4fbf' },
  { k: 'forest', sh: 'cactus', f: 'calm', uk: 'ліс', en: 'forest', bg: '#3f7434', fg: '#F1F8E0', ac: '#C6EF62', on: '#0c2416', field: '#C6EF62', word: '#0B2919', dk: '#081b10', lt: '#EAF5DA', mid: '#2f7a35' },
  { k: 'lilac', sh: 'wax', f: 'book', uk: 'бузок', en: 'lilac', bg: '#b9a2ee', fg: '#1f0c42', ac: '#26104C', on: '#ffffff', field: '#E2D4FF', word: '#26104C', dk: '#180932', lt: '#F0E8FF', mid: '#6a3ad8' }
];
/* ціна: перша сторінка p1, кожна наступна pn, магазин ps до суми сторінок. pm = скільки сторінок рахуємо самі. числа стоять лише тут і в адмінці */
const O = { p1: 1200, pn: 100, ps: 890, pm: 10, q5: true, in1: '#FF5A1F', urlV: 'https://vohnyk.co/', urlB: 'https://bornto.co/', urlS: 'https://shop.bornto.co/', picV: null, picB: null };
const total = (pages, shop) => O.p1 + (pages - 1) * O.pn + (shop ? O.ps : 0);
const TEES = [{ k: 'black', c: '#22282a', uk: 'чорна', en: 'black' }, { k: 'mint', c: '#66cdbd', uk: 'м’ятна', en: 'mint' }, { k: 'white', c: '#eeeeec', uk: 'біла', en: 'white' }];
const EN = { h1: 'instant websites, alcorithm studio', big: 'instant websites', askP: '', ph: 'your brand', w0: 'how it works', h1a: 'you tell us about your business', h2a: 'we make a free prototype', h3a: 'you ask for changes', h4a: 'we connect the services', h5a: 'we show it to the world', w5: 'services', w6: 'world', lang: 'language', cred: '3D model:', credB: ', modified',
  w4: 'our work', byeT: 'like what you see? take the short brief and we will show you a site for your business.', w1: 'prototype', w2: 'changes',
  vT: 'you can light the lamp before you buy it. try it here.', lev: 'brightness', bT: 'people try a t-shirt on different body types and buy it in the store.', see: 'view the site', up: 'back to top', shop: 'store', lgF: 't-shirt',
  w7: 'why us', v1: 'see the site before you pay', v1t: 'pick your business and scroll the finished site right away.', v8: 'change anything', v8t: 'blocks, texts and any visual elements can be added, removed and moved. 2 rounds of changes are included in the price.', v7: 'a handy admin panel', v7t: 'texts, prices and requests in one place.', v7b: 'see the admin panel', v3: 'one fixed price', v3t: 'you know it before we start, and it does not grow along the way.', v5: 'a free bonus: posts for your social media', v6: 'quick support', v6t: 'write whenever it suits you: telegram, viber or email.', v6a: 'can we change the main photo?', v6b: 'yes, on it already.',
  alt: 'create a site', briefA: 'brief', backA: 'back', rollA: 'scroll the site in the phone' };
const UK = { ph: 'ваш бренд', big: 'сайти швидкого приготування' };
all('[data-t]').forEach(e => UK[e.dataset.t] = e.textContent); all('[data-p]').forEach(e => UK[e.dataset.p] = e.placeholder); all('[data-a]').forEach(e => UK[e.dataset.a] ??= e.getAttribute('aria-label'));
/* скло: шари додаються сюди один раз */
all('.glass').forEach(e => e.insertAdjacentHTML('afterbegin', `<i class="g" aria-hidden="true">${e.classList.contains('lev') ? '<i class="lens"><b class="room" id="room2"></b></i>' : ''}<i class="g1"></i><i class="g2"></i><i class="g3"></i></i>`));
/* корпус телефона: пропорції iPhone Air (156,2 × 74,7 × 5,64 мм, екран 1260 × 2736 px при 460 ppi) в одиницях екрана 420 × 912:
   корпус 451 × 943, рамка 15,5 з усіх боків, товщина 34 */
const PW = 420, PH = 912, BW = 451, BH = 943, BD = 34, SAFE = 68;
/* справжній контур корпусу за годинниковою стрілкою від середини, [x, y, кут нормалі] */
const OL_SQ = CSS.supports('corner-shape', 'superellipse(2)');
const OL = (() => {
  const sq = OL_SQ, N = sq ? 4 : 2, R = 77.5 * (sq ? 1.841 : 1), n = 8, H = Math.PI / 2, a = BW / 2 - R, b = BH / 2 - R, o = [], c = [];
  for (let i = 0; i <= n; i++) { const q = i === n ? 1e9 : Math.tan(i * H / n) ** (1 / (N - 1)), y = i === n ? 0 : (1 + q ** N) ** (-1 / N); c.push(i === n ? [R, 0] : [q * y * R, y * R]); }
  [([x, y]) => [a + x, -b - y], ([x, y]) => [a + y, b + x], ([x, y]) => [-a - x, b + y], ([x, y]) => [-a - y, -b - x]].forEach((f, k) => c.forEach((q, i) => o.push([...f(q), k * H + i * H / n]))); return o;
})();
const COL = OL.map(([, , t], i) => { const m = t => 176 + 66 * Math.max(0, Math.sin(t) * -.45 + Math.cos(t) * .85) + 34 * Math.abs(Math.sin(t)) ** 3, v = Math.round((m(t) + m(OL[(i + 1) % OL.length][2])) / 2); return `rgb(${Math.min(252, v)},${Math.min(252, v)},${Math.min(253, v + 1)})`; });
const LOGO = new Path2D([...document.querySelectorAll('#logo path')].map(e => e.getAttribute('d')).join(' '));
const LOGO_CV = Object.assign(document.createElement('canvas'), { width: 1024, height: 256 }); { const g = LOGO_CV.getContext('2d'); g.scale(1024 / 544.74, 256 / 84.96); g.translate(116.01, 0); g.fillStyle = '#8e9298'; g.fill(LOGO); }
const PERSP = 1500, OY = -.05, RAD = Math.PI / 180, touch = matchMedia('(pointer:coarse)').matches;
/* той самий порядок, що rotateX rotateY rotateZ scale у CSS */
const rot = (ax, ay, az, k) => { const a = Math.cos(ax * RAD), b = Math.sin(ax * RAD), c = Math.cos(ay * RAD), d = Math.sin(ay * RAD), e = Math.cos(az * RAD), f = Math.sin(az * RAD); return [c * e * k, -c * f * k, d * k, (a * f + b * d * e) * k, (a * e - b * d * f) * k, -b * c * k, (b * f - a * d * e) * k, (b * e + a * d * f) * k, a * c * k]; };
const mul = (a, b) => [0, 1, 2].flatMap(i => [0, 1, 2].map(j => a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]));
/* екран = один плаский елемент, який повертає браузер. корпус, грані й тил малюються на одному невеликому полотні під ним.
   раніше кожна грань була окремим 3D-шаром, і iPhone щокадру сортував їх усі */
class Phone {
  constructor(el, mark = true) { this.el = el; this.mark = mark; this.sh = document.createElement('i'); this.sh.className = 'shade'; this.cv = document.createElement('canvas'); this.cv.className = 'case'; el.before(this.sh, this.cv); this.F = new Float32Array(OL.length * 2); this.B = new Float32Array(OL.length * 2); this.I = new Float32Array(OL.length * 2); this.o = 1; }
  size(u, k, vw, vh, dm = 2, ds = 1) { this.u = u; this.vw = vw; this.vh = vh; const w = Math.ceil(BW * u * k * 1.34 + 24), h = Math.ceil(BH * u * k * 1.2 + 24), d = Math.min((devicePixelRatio || 1) * ds, dm); this.key = ''; if (this.w === w && this.h === h && this.d === d) return; Object.assign(this, { w, h, d }); this.cv.width = w * d; this.cv.height = h * d; this.cv.style.width = w + 'px'; this.cv.style.height = h + 'px'; }
  /* корпус малює 3D-модель (air.js). без WebGL лишається простий намальований корпус */
  init() { if (this.gl === undefined) this.gl = window.AirPhone?.(this.cv, OL_SQ, this.mark ? LOGO_CV : Object.assign(document.createElement('canvas'), { width: 4, height: 4 }), () => { this.key = ''; wake(); }) || null; if (!this.gl && !this.g) this.flat(); }
  flat() { this.gl = null; this.g = this.cv.getContext('2d'); if (!this.g) { const c = this.cv.cloneNode(); this.cv.replaceWith(c); this.cv = c; this.g = c.getContext('2d'); } }
  show(on) { if (this.on === on) return; this.on = on; for (const e of [this.el, this.sh, this.cv]) e.classList.toggle('on', on); }
  fade(o) { o = +o.toFixed(3); if (this.o === o) return; this.o = o; this.sh.style.opacity = this.cv.style.opacity = o; }
  pose(X, Y, Z, R) {
    const key = X.toFixed(2) + Y.toFixed(2) + Z.toFixed(1) + R.map(x => x.toFixed(4)).join(); if (key === this.key) return; this.key = key;
    const u = this.u, m = (x, y, z) => `matrix3d(${R[0].toFixed(5)},${R[3].toFixed(5)},${R[6].toFixed(5)},0,${R[1].toFixed(5)},${R[4].toFixed(5)},${R[7].toFixed(5)},0,${R[2].toFixed(5)},${R[5].toFixed(5)},${R[8].toFixed(5)},0,${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)},1)`;
    this.el.style.transform = m(X, Y, Z); this.sh.style.transform = m(X - R[2] * BD * u, Y - R[5] * BD * u, Z - R[8] * BD * u);
    this.init();
    /* проєкція: x від середини сцени, y від середини, точка зору на 45 % висоти */
    const oy = this.vh * OY, at = (x, y, z, o, j) => { const s = PERSP / (PERSP - Z - u * (R[6] * x + R[7] * y + R[8] * z)); o[j] = (X + u * (R[0] * x + R[1] * y + R[2] * z)) * s; o[j + 1] = oy + (Y + u * (R[3] * x + R[4] * y + R[5] * z) - oy) * s; };
    const c = [0, 0]; at(0, 0, -BD / 2, c, 0); const cx = Math.round(c[0]), cy = Math.round(c[1]), { g, w, h, d, F, B, I } = this, N = OL.length;
    OL.forEach(([x, y, t], i) => { at(x, y, 0, F, i * 2); at(x, y, -BD, B, i * 2); at(x - 5 * Math.sin(t), y + 5 * Math.cos(t), 0, I, i * 2); });
    let area = 0; for (let i = 0; i < N; i++) { const j = (i + 1) % N; area += F[i * 2] * F[j * 2 + 1] - F[j * 2] * F[i * 2 + 1]; } const front = area > 0;
    if (this.front !== front) { this.front = front; this.el.style.opacity = front ? 1 : 0; }
    this.cv.style.transform = `translate3d(${cx - w / 2}px,${cy - h / 2}px,0)`;
    if (this.gl) { if (this.gl(R, X, Y, Z, u, PERSP, oy, cx, cy, w, h, front) === false) { this.flat(); this.key = ''; wake(); } return; }
    g.setTransform(d, 0, 0, d, (w / 2 - cx) * d, (h / 2 - cy) * d); g.clearRect(cx - w / 2, cy - h / 2, w, h); g.lineJoin = 'round';
    const poly = p => { g.beginPath(); for (let i = 0; i < N; i++) g.lineTo(p[i * 2], p[i * 2 + 1]); g.closePath(); }, lip = [];
    for (let i = 0; i < N; i++) { const j = (i + 1) % N, a = i * 2, b = j * 2; if ((F[b] - F[a]) * (B[a + 1] - F[a + 1]) - (F[b + 1] - F[a + 1]) * (B[a] - F[a]) >= 0) continue; lip.push([a, b]); g.beginPath(); g.moveTo(F[a], F[a + 1]); g.lineTo(F[b], F[b + 1]); g.lineTo(B[b], B[b + 1]); g.lineTo(B[a], B[a + 1]); g.closePath(); g.fillStyle = g.strokeStyle = COL[i]; g.lineWidth = .6; g.fill(); g.stroke(); }
    /* темніший край біля тилу і світла фаска біля екрана */
    const strip = (p, q, c) => { const l = (a, k) => [F[a] + (B[a] - F[a]) * k, F[a + 1] + (B[a + 1] - F[a + 1]) * k]; g.beginPath(); for (const [a, b] of lip) { g.moveTo(...l(a, p)); g.lineTo(...l(b, p)); g.lineTo(...l(b, q)); g.lineTo(...l(a, q)); g.closePath(); } g.fillStyle = c; g.fill(); };
    strip(.9, 1, 'rgba(0,0,0,.14)'); strip(.4, .55, 'rgba(0,0,0,.05)'); strip(0, .1, 'rgba(255,255,255,.6)');
    if (front) { const q = g.createLinearGradient(F[0], F[1], F[N], F[N + 1]); q.addColorStop(0, '#ffffff'); q.addColorStop(.5, '#e3e4e7'); q.addColorStop(1, '#c9cbd0'); poly(F); g.fillStyle = q; g.fill(); poly(I); g.fillStyle = '#050403'; g.fill(); }
    else { const q = g.createLinearGradient(B[0], B[1], B[N], B[N + 1]); q.addColorStop(0, '#ffffff'); q.addColorStop(.5, '#eceef1'); q.addColorStop(1, '#fafbfc'); poly(B); g.fillStyle = q; g.fill(); if (!this.mark) return;
      const e = [0, 0, 0, 0, 0, 0]; at(0, 0, -BD, e, 0); at(-95, 0, -BD, e, 2); at(0, 95, -BD, e, 4); const k = 190 / 544.74 / 95; g.transform((e[2] - e[0]) * k, (e[3] - e[1]) * k, (e[4] - e[0]) * k, (e[5] - e[1]) * k, e[0], e[1]); g.translate(-156.36, -42.5); g.fillStyle = '#8e9298'; g.fill(LOGO); }
  }
}
/* видима середина телефона: з корпусом і перспективою вона не збігається із серединою екрана */
function middle(Y, R, u, vh) { let a = 1e9, b = -1e9; for (const [x, y] of OL) for (const z of [0, -BD]) { const s = PERSP / (PERSP - u * (R[6] * x + R[7] * y + R[8] * z)), q = u * (R[0] * x + R[1] * y + R[2] * z) * s; a = Math.min(a, q); b = Math.max(b, q); } return (a + b) / 2; }
const rays = all('.g3');
/* налаштування, які власник міняє в адмінці: літера «ш», ціна адмінки, аванс, вхід у бриф, які запитання питаємо, посилання й знімки робіт */

let AW = 0; /* ширина адмінки збоку: сторінка на стільки вужча */
let L = 'uk'; const t = k => L === 'en' ? EN[k] : UK[k], two = (uk, en) => L === 'en' ? en : uk;

const A = { name: '', type: 0 /* 1 = з магазином */, pal: 0 };
let picked = {}; /* picked: що вибрано в адмінці, тоді показ першого екрана мовчить */
const shown = () => A.name.trim() || t('ph');
const IMG = n => (window.IMGS && IMGS[n]) || `img/${n}.webp${n.startsWith('niche-') ? '?s=4' : ''}`; /* s = серія картинок ніш: нові картинки під старими іменами, щоб телефон не показав збережені старі */

/* ---------- сайт ---------- */
const app = $('app'), root = document.documentElement, slab = $('slab'), slab2 = $('slab2'), man = $('man');
/* екран має два комплекти шарів: на одному сайт, який видно, на другому заздалегідь збирається наступний */
const KEYS = ['tone', 'bez', 'pic', 'clean', 'type', 'obj', 'ui', 'edit', 'info', 'goal', 'serv', 'site'], PAGES = ['info', 'goal', 'serv', 'site'];
const SETS = [0, 1].map(() => { const P = { el: Object.assign(document.createElement('div'), { className: 'set' }) }; for (const k of KEYS) { P[k] = document.createElement('div'); P[k].className = k === 'bez' ? 'bez' : 'ly ' + k; P.el.append(P[k]); } PAGES.forEach(k => P[k].append(document.createElement('div'))); slab.insertBefore(P.el, slab.firstChild); return P; });
let cur = 0, Q = null; const live = () => SETS[cur], spare = () => SETS[1 - cur];
const PH1 = new Phone(slab), PH2 = new Phone(slab2, false); /* у «наших роботах» спинка без напису: це презентація чужих брендів */
PH1.init(); /* решту телефонів готуємо, коли перший екран уже живе: див. LATER */
const ph = (n, c = '', st = '') => `<img class="${c}" style="${st}" src="${IMG(PALS[Q.pal].k + n)}" alt="" decoding="async">`;
/* назва будь-якої довжини: рядки діляться лише між словами, і береться поділ, за якого літери найбільші */
const cv = document.createElement('canvas').getContext('2d');
function lines(b, w, h) {
  const c = getComputedStyle(b), ls = parseFloat(c.letterSpacing) / parseFloat(c.fontSize) || 0, lh = parseFloat(c.lineHeight) / parseFloat(c.fontSize) || 1, q = b.dataset.n.trim().split(/\s+/); cv.font = `${c.fontWeight} 100px ${c.fontFamily}`;
  const wd = x => cv.measureText(x).width / 100 + ls * x.length; let best = [0, [b.dataset.n]];
  const go = (i, acc) => { if (i === q.length) { const f = Math.min(w / Math.max(...acc.map(wd)), h / (acc.length * lh)); if (f > best[0] * 1.04) best = [f, acc]; return; } if (acc.length < 4) for (let j = i + 1; j <= q.length; j++) go(j, [...acc, q.slice(i, j).join(' ')]); };
  if (q.length < 9) go(0, []); else { const k = Math.ceil(q.length / 4); best[1] = []; for (let i = 0; i < q.length; i += k) best[1].push(q.slice(i, i + k).join(' ')); }
  b.replaceChildren(...best[1].map(x => Object.assign(document.createElement('span'), { textContent: x })));
}
/* екрани в телефоні: справжній екран 420 × 912, 1em = 10 pt. рівні відступів ті самі, що на сторінці:
   Screen inset-x 24, inset-bottom 32; Body gap 12; Card inset 16, list inset-y 4, list gap 8; Cell inset-x 16, inset-y 10, gap 10. кегль/рядок 34/40, 17/24, 15/20, кнопка 56, рядок шапки 44, іконка 24 */
const sx0 = 24, sb = 32, bg0 = 12, ci = 16, cl0 = 8, ly0 = 4, cx0 = 16, cy0 = 10, cg = 10, inW = PW - 2 * sx0, HB = SAFE + 44, T0 = HB + bg0, CTA = 56, em = v => +(v / 10).toFixed(2) + 'em';
const bx = (x, y, w, h) => `left:${em(x)};top:${em(y)};width:${em(w)};height:${em(h)}`;
/* назва: w h = відведене місце, t = верх, b = низ (тоді коротший рядок притискається до вмісту під ним) */
const nm = (n, w, h, o, c = '') => `<b class="nm ${c}" data-w="${w / 10}" data-h="${h / 10}" ${o.b ? `data-b="${o.b / 10}"` : `data-t="${o.t / 10}"`} data-n="${n}"></b>`;
const tx = (s, x, y, c = 't15', st = '') => `<u class="${c}" style="left:${em(x)};top:${em(y)};${st}"><span class="t">${s}</span></u>`, tr = (s, r, y, c = 't15', st = '') => `<u class="${c}" style="right:${em(r)};top:${em(y)};${st}"><span class="t">${s}</span></u>`;
const FULL = 'inset:0;width:100%;height:100%';
const GOODS = [['ваза', 'vase', '1 200'], ['чашка', 'cup', '480'], ['миски', 'bowls', '960'], ['глек', 'jug', '1 450']];
/* іконки стоять видимим краєм на лінії 24 */
const BAG = '<svg viewBox="0 0 24 24" style="right:0"><path d="M8 8h15l-1 13H9zM12 8V7a3.5 3.5 0 0 1 7 0v1"/></svg>', USER = '<svg viewBox="0 0 24 24" style="right:0"><circle cx="15" cy="8" r="4"/><path d="M7 21c.6-4.600 3.600-7 8-7s7.400 2.400 8 7"/></svg>';
const bar = (r = BAG, st = '') => `<i class="bar" style="${bx(sx0, SAFE, inW, 44)};${st}"><svg viewBox="0 0 24 24" style="left:0"><path d="M1 8h18M1 16h11"/></svg>${r}</i>`;
const GW = (inW - cl0) / 2, GH = GW + ci * 2 + 44, gx = i => sx0 + (i % 2) * (GW + cl0), gy = (y, i) => y + (i >> 1) * (GH + cl0);
const goods = y => GOODS.map((g, i) => `<i class="card" style="${bx(gx(i), gy(y, i), GW, GH)}"><i style="${bx(0, 0, GW, GW)};overflow:hidden">${ph(i, '', FULL)}</i></i>`).join('');
const tags = y => GOODS.map((g, i) => tx(two(g[0], g[1]), gx(i) + ci, gy(y, i) + GW + ci, 't17') + tx(g[2] + ' ₴', gx(i) + ci, gy(y, i) + GW + ci + 24, 't15', 'opacity:.74')).join('');
const cta = (s, st = '') => `<i class="cta mid" style="left:${em(sx0)};right:${em(sx0)};bottom:${em(sb)};height:${em(CTA)};${st}"><span class="t t17">${s}</span></i>`;
const product = (p, i, name, price, text) => `<i style="${bx(0, 0, PW, PW)};overflow:hidden">${ph(i, '', FULL)}</i>` + bar(BAG, `color:${p.fg}`) + tx(name, sx0, PW + 24, 't34') + tr(price + ' ₴', sx0, PW + 24, 't34') + tx(text, sx0, PW + 24 + 40 + bg0, 't17', 'opacity:.78') + cta(two('у кошик', 'add to cart'), `background:${p.dk};color:${p.lt}`);

/* збирає сайт q = {n, type, pal} на комплекті P */
function draw(P, q) {
  Q = q; const p = PALS[q.pal], sty = p.f, n = esc(q.n), T = q.type, CT = PH - sb - CTA;
  const v = T === 1 || sty === 'book' ? { bg: p.lt, fg: p.dk, ac: p.dk, on: p.lt } : p;
  P.el.className = 'set f-' + sty; P.T = T; for (const k of ['bg', 'fg', 'ac', 'on']) P.el.style.setProperty('--' + k, v[k]);
  P.obj.innerHTML = P.clean.innerHTML = '';
  const line3 = two('посуд<br>ручної<br>роботи', 'hand<br>made<br>tableware'), W = (x, y, w, h, q) => ['r', x, y, w, h, q], head = [['l', sx0 + 1, SAFE + 18, 18], ['l', sx0 + 1, SAFE + 26, 11], ['r', PW - sx0 - 24, SAFE + 10, 24, 24]], foot = s => [['r', sx0, CT, inW, CTA, 1], ['c', PW / 2, CT + 33, s], ['m', 0, CT - 14, sx0, '24']];
  if (T === 0) {
    if (sty === 'book') {
      const bk = bx(sx0, T0, inW, 480) + ';border-radius:18.6em 18.6em 2.4em 2.4em;overflow:hidden', im = FULL + ';object-position:50% 66%';
      P.pic.innerHTML = `<i style="${bk}">${ph('h', '', im)}</i>`; P.clean.innerHTML = `<i style="${bk}">${ph('c', '', im)}</i>`; P.obj.innerHTML = `<i style="${bk}">${ph('f', '', im)}</i>`;
      P.type.innerHTML = nm(n, inW, 104, { t: T0 + 480 + bg0 }, 'c') + `<u class="t17 under" style="left:${em(sx0)};right:${em(sx0)};text-align:center"><span class="t">${two('посуд ручної роботи', 'handmade tableware')}</span></u>`;
    } else {
      P.pic.innerHTML = ph('h', 'full'); P.clean.innerHTML = ph('c', 'full'); P.obj.innerHTML = ph('f', 'full');
      P.type.innerHTML = nm(n, inW, sty === 'loud' ? 190 : 226, { t: T0 }) + `<u class="t17 under" style="left:${em(sx0)}"><span class="t">${line3}</span></u>`;
    }
    P.ui.innerHTML = bar() + cta(two('дивитися серію', 'see the series')) + cta(two('замовити', 'order')).replace('class="', 'class="ed ') + `<i class="ed card" style="${sty === 'book' ? bx(sx0 + bg0, T0 + 480 - bg0 - 72, inW - 2 * bg0, 72) : `left:${em(sx0)};bottom:${em(sb + CTA + bg0)};width:${em(inW)};height:${em(72)}`};--cr:2em;background:${p.lt};color:${p.dk}"><i style="${bx(12, 12, 48, 48)};border-radius:1em;overflow:hidden">${ph(0, '', FULL)}</i>${tx(two('ваза', 'vase'), 72, 24, 't17') + tr('1 200 ₴', ci, 24, 't17')}</i>`;
    P.ui.querySelectorAll('.ed').forEach(e => e.style.opacity = 0);
  } else if (T === 1) {
    const y = 180 + bg0, g = y + 44 + bg0;
    P.pic.innerHTML = goods(g);
    P.type.innerHTML = nm(n, inW, 68, { b: 180 }) + `<u class="t17 tabs" style="left:${em(sx0)};top:${em(y + 10)}"><span class="t">${two('усе', 'all')}</span><span class="t">${two('вази', 'vases')}</span><span class="t">${two('чашки', 'cups')}</span><span class="t">${two('миски', 'bowls')}</span></u>` + tags(g);
    P.ui.innerHTML = bar() + cta(`${two('кошик', 'cart')} 2 · 2 650 ₴`);
  }
  /* друга сторінка: виїжджає знизу в сцені «рух» */
  steps(P, q, p, v);
  fitSet(P);
}
/* сторінки для кроків 1, 4 і 5: бриф, сервіси й відкритий сайт. це показ, справжніх компаній і чисел тут немає */
const LN = (d, x, y, s = 24) => `<svg class="ln" viewBox="0 0 24 24" style="${bx(x, y, s, s)}"><path d="${d}"/></svg>`;
function steps(P, q, p, v) {
  const T = q.type, h = 96, nh = 72, skin = (e, bg, fg, ac) => { e.style.cssText = `position:absolute;inset:0;background:${bg};color:${fg};--bg:${bg};--fg:${fg};--ac:${ac}`; return e; }, y0 = T0 + 40 + bg0, Y = i => y0 + i * (h + cl0), row = (i, s) => `<i class="card" style="${bx(sx0, Y(i), inW, h)};--cr:1.6em">${s}</i>`;
  const info = [['справа', 'business', two('посуд ручної роботи', 'handmade tableware')], ['що вже є', 'what you have', two('логотип і фото', 'a logo and photos')], ['сторінки', 'pages', '3'], ['магазин', 'store', two('так', 'yes')], ['куди надіслати прототип', 'where to send the prototype', 'telegram']];
  skin(P.info.firstChild, p.lt, p.dk, p.dk).innerHTML = bar(USER) + tx(two('про справу', 'your business'), sx0, T0, 't34') + info.map((r, i) => row(i, tx(two(r[0], r[1]), ci, 24, 't15', 'opacity:.74') + `<u class="t17 val" style="left:${em(ci)};right:${em(ci)};top:${em(47)}"><span class="t">${r[2]}</span></u>`)).join('') + cta(two('отримати прототип', 'get a prototype'), `background:${p.dk};color:${p.lt}`);
  P.vals = [...P.info.querySelectorAll('.val')];
  /* крок 2: прототип = той самий сайт, зменшений у картці. спершу сірі блоки, далі по черзі фото, слова й кнопки */
  const ch = 560, bk = (x, y, w, hh, r = 1) => `<i style="${bx(x, y, w, hh)};border-radius:${r}em;background:${p.dk};opacity:.1"></i>`, bo = p.f === 'book', MS = bo ? .6 : inW / PW, mx = bo ? (inW - PW * MS) / 2 : 0; /* у «книжки» назва стоїть під фото, тож сторінку видно меншою й цілою */
  skin(P.goal.firstChild, p.lt, p.dk, p.dk).innerHTML = bar(USER) + tx(two('ваш прототип', 'your prototype'), sx0, T0, 't34') + `<i class="card" style="${bx(sx0, y0, inW, ch)};--cr:2.4em;background:${bo ? `color-mix(in srgb,${p.dk} 12%,${p.lt})` : '#fff'};color:${p.dk};overflow:hidden"><i style="${bx(mx, bo ? 24 : 0, PW, PH)};background:#fff;border-radius:${bo ? 4 : 0}em;overflow:hidden;transform:scale(${MS.toFixed(4)});transform-origin:0 0">${bk(sx0, SAFE + 10, 48, 24) + bk(PW - sx0 - 24, SAFE + 10, 24, 24) + bk(sx0, T0, inW, 136, 1.6) + bk(sx0, T0 + 152, 200, 24) + bk(sx0, T0 + 192, inW, 240, 1.6)}<i class="pv" style="--fg:${v.fg};--ac:${v.ac};--on:${v.on};color:${v.fg};left:0;top:0;width:${em(PW)};height:${em(PH)};overflow:hidden"></i></i><i style="${bx(0, 476, inW, ch - 476)};background:#fff">${tx(two('посилання на прототип', 'link to the prototype'), ci, 18, 't17') + tx(two('у telegram або на пошті', 'in telegram or by email'), ci, 44, 't15', 'opacity:.74')}</i></i>` + cta(two('відкрити', 'open'), `background:${p.dk};color:${p.lt}`);
  P.pv = P.goal.querySelector('.pv');
  /* крок 3: правки людини. кожна стає галочкою, коли її вже видно на сайті */
  const ny = p.f === 'book' ? T0 + 480 - bg0 - 72 - bg0 - 140 : PH - sb - CTA - 72 - 2 * bg0 - 140;
  P.edit.innerHTML = `<i class="card" style="${p.f === 'book' ? bx(sx0 + bg0, ny, inW - 2 * bg0, 140) : bx(sx0, ny, inW, 140)};--cr:2em;background:${p.lt};color:${p.dk};box-shadow:0 1em 3em rgba(0,0,0,.24)">${tx(two('2 ітерації', '2 rounds'), ci, 14, 't34') + tr(two('входять у ціну', 'included'), ci, 26, 't17') + [['на кнопці «замовити»', 'the button says “order”'], ['додати ціну', 'add the price']].map((r, i) => `<i style="${bx(ci, 68 + i * 32, 24, 24)};border-radius:50%;box-shadow:inset 0 0 0 .2em ${p.dk}"></i><i class="ok" style="${bx(ci, 68 + i * 32, 24, 24)};border-radius:50%;background:${p.mid};--fg:${p.lt};color:${p.lt}">${LN('M6.500 12.500l3.700 3.700 7.300-8', 0, 0, 24)}</i>` + tx(two(...r), ci + 36, 68 + i * 32, 't17')).join('')}</i>`;
  P.ed = [...P.ui.querySelectorAll('.ed')].map((e, i) => [e, P.edit.querySelectorAll('.ok')[i]]);
  const G = { d: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M3 12h18M12 3c5 5 5 13 0 18c-5-5-5-13 0-18', m: 'M4 6h16v12H4zM4 7l8 6l8-6', c: 'M3 6h18v12H3zM3 10h18M7 14.500h4', a: 'M4 20l1-5L16 4l4 4L9 19zM13 7l4 4' };
  const sv = [['d', 'домен', 'domain', 'на вашому акаунті', 'in your account'], ['m', 'заявки', 'requests', 'приходять вам на пошту', 'come to your email'], ['c', 'оплата', 'payments', 'карткою на сайті', 'by card on the site'], ['a', 'адмінка', 'admin panel', 'заявки, тексти й ціни', 'requests, texts and prices']];
  skin(P.serv.firstChild, p.lt, p.dk, p.mid).innerHTML = bar(USER) + tx(two('підключення', 'connections'), sx0, T0, 't34') + sv.map((r, i) => row(i, LN(G[r[0]], ci, 36) + tx(two(r[1], r[2]), ci + 24 + 12, 24, 't17') + tx(two(r[3], r[4]), ci + 24 + 12, 49, 't15', 'opacity:.74') + `<i class="sw" style="${bx(inW - ci - 56, 32, 56, 32)}"><i></i><b></b></i>`)).join('') + cta(two('запустити сайт', 'launch the site'), `background:${p.dk};color:${p.lt}`);
  P.sws = [...P.serv.querySelectorAll('.sw')].map(e => [e.firstChild, e.lastChild]);
  /* крок 5: той самий сайт у браузері, під адресним рядком */
  const no = [['нова заявка', 'a new request', 'з форми на вашому сайті', 'from the form on your site'], ['нове замовлення', 'a new order', 'з вашого магазину', 'from your store']][T], CH = 112, off = CH - HB + 48;
  skin(P.site.firstChild, v.bg, v.fg, v.ac).style.setProperty('--on', v.on);
  P.site.firstChild.innerHTML = `<i style="${bx(0, off, PW, PH - off)};overflow:hidden"></i><i style="${bx(0, 0, PW, CH)};background:${p.lt};color:${p.dk};--fg:${p.dk};--bg:${p.lt}"><i class="card mid" style="${bx(sx0, 58, inW, 42)};--cr:1.4em">${LN('M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3', ci, 11, 20)}<span class="t t17">${two('ваш домен', 'your domain')}</span></i></i><i style="${bx(0, CH - 3, PW, 3)};background:${p.mid};transform-origin:0 50%"></i><i class="card" style="${T === 0 && p.f === 'book' ? bx(sx0 + bg0, off + T0 + 480 - bg0 - nh, inW - 2 * bg0, nh) : bx(sx0, PH - sb - CTA - bg0 - nh, inW, nh)};--cr:2em;background:${p.lt};color:${p.dk};box-shadow:0 1em 3em rgba(0,0,0,.24)"><i style="${bx(ci, 16, 40, 40)};border-radius:50%;background:${p.mid};color:${p.lt}">${LN(G.m, 9, 9, 22)}</i>${tx(two(no[0], no[1]), ci + 52, 12, 't17') + tx(two(no[2], no[3]), ci + 52, 37, 't15', 'opacity:.74')}</i>`;
  P.go = [0, 2, 3].map(i => P.site.firstChild.children[i]);
}
/* адмінка клієнта: сам вигляд живе в adm.js */
const ADM = window.makeAdm({ two, esc, IMG }), admD = () => ({ k: -1, pal: PALS[A.pal].k, name: A.name.trim() || two('ваш бренд', 'your brand') });
/* назва в сайті: найбільша, яка влазить у відведене місце */
function fitSet(P, u = U) {
  const f0 = u * 10;
  P.type.querySelectorAll('.nm').forEach(b => { b.style.fontSize = '100px'; b.style.width = ''; lines(b, +b.dataset.w, +b.dataset.h); optical(b, b.classList.contains('c')); const w = inkW(b), h = b.offsetHeight; if (!w) return;
    let f = Math.min(b.dataset.w * f0 / w, b.dataset.h * f0 / h) * 100; f = settle(b, f, b.dataset.w * f0); const d = b.dataset, y = d.b ? d.b * f0 - h * f / 100 : d.t * f0; b.style.fontSize = f + 'px'; b.style.left = 2.4 * f0 + 'px'; b.style.top = y + 'px'; if (b.classList.contains('c')) b.style.width = 37.2 * f0 + 'px';
    const u = b.parentNode.querySelector('.under'); if (u) u.style.top = y + h * f / 100 + 1.2 * f0 + 'px'; });
  if (P.go) { P.go[0].innerHTML = P.pv.innerHTML = ['pic', 'type', 'obj', 'ui'].map(k => `<i style="inset:0;overflow:hidden">${P[k].innerHTML}</i>`).join(''); P.go[0].querySelectorAll('.ed').forEach(e => e.style.opacity = 1); P.pv.querySelectorAll('.ed').forEach(e => e.remove()); P.pvs = [...P.pv.children]; P.pvs.forEach(e => e.style.opacity = 0); P.pvs[0].style.background = getComputedStyle(P.el).getPropertyValue('--bg'); }
}
/* великі слова сцен. на телефоні все стоїть на одній осі, на комп'ютері слово й телефон поруч */
const fitHero = b => WIDE.matches ? fit(b, VW * .54, VH - (228 + 80), 440) : fit(b, VW - 48, Math.min(VW * .4, VH * .19), 200);
function fitWords() {
  squeeze.up();
  document.querySelector('#b-works .big').dataset.n = t('w4'); /* два слова стають у два рядки */
  const w = WIDE.matches, set = (id, k, v) => { for (const e of [$('b-' + id), $('f-' + id)]) v === null ? e.style.removeProperty(k) : e.style.setProperty(k, v + 'px'); }, word = id => document.querySelector(`#b-${id} .big`);
  /* описи кроків однакової висоти, тож назва, опис і номери стоять на одному місці в усіх кроках */
  if (!w) { for (const id of ['how', 'frame', 'look', 'serv', 'world', 'works', 'lamp', 'born']) set(id, '--lift', null); all('.big:not(.mine)').forEach(b => fit(b, VW - 48, b.classList.contains('lgo') ? Math.min(VW * .18, VH * .105) : b.dataset.n ? Math.min(VW * .52, VH * .3) : VW * .3, 200)); }
  else for (const [ids, W] of [[['how', 'frame', 'look', 'serv', 'world'], .5], [['works'], .5], [['lamp'], 0], [['born'], .47]]) { /* велике слово з описом стоїть посередині екрана, навпроти телефона */
    const sh = $('f-' + ids[0]).querySelector('.step,.work,.say')?.offsetHeight || 0, B = ids.map(word).filter(Boolean), top = W ? Math.max(...B.map(b => { fit(b, VW * W, VH * .27, 440); return b.offsetHeight; })) + 14 : 0, lift = Math.max(40, Math.round((VH - sh - top) / 2));
    ids.forEach(id => { set(id, '--lift', lift); set(id, '--steph', sh); $('b-' + id).classList.add('sb'); }); B.forEach(b => fit(b, VW * W, VH - lift - sh - 106, 440)); }
  HERO.dataset.n = t('big'); fitHero(HERO); fork();
}
/* «ш» для кожного кольору. усі намальовані однаково: світло згори ліворуч, три тони, товщина йде праворуч угору.
   колір головної площини з іншої частини кола, ніж тло її слайда, і контраст із ним не менше 3 : 1 (1.01.2027, його слово: «Ш» зливалась).
   поле малюнка 795 × 700, рядок стоїть на y = 0, стовпчики там само, де в літери */
const SHA = (() => {
  const DX = 34, DY = -25;
  /* брусок: перед, правий бік, верх */
  const box = (x, y, w, h, [f, s, t], dx = DX, dy = DY) => `<path fill="${s}" d="M${x + w} ${y}l${dx} ${dy}v${h}l${-dx} ${-dy}z"/><path fill="${t}" d="M${x} ${y}l${dx} ${dy}h${w}l${-dx} ${-dy}z"/><path fill="${f}" d="M${x} ${y}h${w}v${h}h${-w}z"/>`;
  /* кругла форма: та сама лінія, зсунута вглиб */
  const deep = (d, a, side, n = 9) => { let r = ''; for (let i = n; i; i--) r += `<path d="${d}" ${a} transform="translate(${(DX * i / n).toFixed(1)} ${(DY * i / n).toFixed(1)})"/>`; return `<g ${side}>${r}</g>`; };
  const ln = (d, w, c, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o < 1 ? ` opacity="${o}"` : ''}/>`;
  /* виделка */
  const FK = 'M44-150L51-552A50 50 0 0 1 151-552L160-190A74 74 0 0 0 308-190L315-552A50 50 0 0 1 415-552L422-190A74 74 0 0 0 570-190L579-552A50 50 0 0 1 679-552L686-150C686-56 636 0 552 0L472 0C440 0 420 18 422 52L431 176A66 66 0 0 1 299 176L308 52C310 18 290 0 258 0L178 0C94 0 44-56 44-150Z';
  const fork = deep(FK, '', 'fill="#122C8C"') + `<path fill="#2450E0" d="${FK}"/>` + ln('M80-540L74-165C74-80 118-32 180-32', 16, '#8FB0FF') + ln('M345-540L340-215M609-540L602-215', 16, '#8FB0FF') + ln('M650-520L656-160C656-90 616-32 556-32', 14, '#1A3CB4') + ln('M365 60L365 170', 22, '#8FB0FF');
  /* картопля фрі */
  const FC = ['#CC3F06', '#8C2703', '#FF9A5C'], fr = (x, h, r) => `<g transform="rotate(${r} ${x + 50} 0)">${box(x, -h, 100, h - 60, FC)}${ln(`M${x + 24}-${h - 90}v${h * .3}M${x + 62}-${h - 190}v${h * .2}`, 8, '#FF8A47')}</g>`;
  const fry = fr(48, 585, -3) + fr(322, 535, 1.500) + fr(588, 560, 3) + box(24, -98, 690, 98, FC) + ln('M90-62h180M400-36h210', 8, '#FF8A47');
  /* кубики конструктора: звичайні, без жодного напису */
  const RD = ['#E23A24', '#A52413', '#FF7A66'], BL = ['#2468EE', '#1745A8', '#6FA1FF'], YL = ['#8A3FE0', '#5E22A8', '#BE8CFF'], GR = ['#128248', '#0B5A31', '#4FC489'];
  const pin = (x, y, [f, s, t]) => `<path fill="${s}" d="M${x} ${y}v-20h46v20a23 8 0 0 1-46 0z"/><path fill="${f}" d="M${x} ${y}v-20h32v27a23 8 0 0 1-32-7z"/><ellipse fill="${t}" cx="${x + 23}" cy="${y - 20}" rx="23" ry="8"/>`;
  const br = (x, y, w, h, c) => box(x, y, w, h, c) + `<path fill="${c[2]}" opacity=".55" d="M${x} ${y}h${w}v7h${-w}z"/>`, stud = (x, y, c) => pin(x + 17, y - 9, c) + pin(x + 80, y - 9, c);
  const col = (x, a) => a.map((c, i) => br(x, -118 - 142 * (i + 1), 126, 142, c)).join('') + stud(x, -118 - 142 * a.length, a.at(-1));
  const toy = br(28, -118, 684, 118, GR) + pin(208, -127, GR) + pin(272, -127, GR) + pin(466, -127, GR) + pin(530, -127, GR) + col(38, [YL, RD, BL]) + col(308, [BL, YL, RD]) + col(576, [RD, BL, YL]);
  /* морозиво на паличках */
  const PB = 'M96-520V-70H642V-520M369-520V-70', st = x => `<path fill="#B98142" d="M${x + 12}-40h52V150a26 26 0 0 1-52 0z"/><path fill="#EBC189" d="M${x}-40h52V156a26 26 0 0 1-52 0z"/>`;
  const pop = st(204) + st(478) + deep(PB, '', 'fill="none" stroke="#0F2A8A" stroke-width="124" stroke-linecap="round" stroke-linejoin="round"') + ln(PB, 124, '#1F46D8') + ln('M66-510V-330M339-510V-330M612-510V-330', 20, '#9DBBFF') + ln('M66-270v6M339-270v6M612-270v6', 20, '#9DBBFF') + ln('M70-60c0 20 10 28 28 28h150', 16, '#9DBBFF', .8);
  /* кактус у горщику */
  const CA = 'M100-500V-215Q100-78 236-78H502Q638-78 638-215V-500M369-520V-60';
  const pot = `<path fill="#172F8F" d="M505 14l26-20-24 150-24 20z"/><path fill="#2450E0" d="M233 14h272l-24 150h-224z"/><path fill="#172F8F" d="M519-34l26-20v50l-26 20z"/><path fill="#7FA3FF" d="M219-34l26-20h300l-26 20z"/><path fill="#2E5BEE" d="M219-34h300v50h-300z"/>`;
  const thorn = [[100, -450], [100, -330], [369, -450], [369, -330], [369, -210], [638, -450], [638, -330], [236, -78], [502, -78]].map(([x, y]) => `M${x - 13} ${y - 11}l13 11l13-11M${x} ${y}v-17`).join('');
  const bud = (x, y) => [0, 72, 144, 216, 288].map(a => `<ellipse cx="${x}" cy="${y - 26}" rx="17" ry="26" fill="#FFC21A" transform="rotate(${a} ${x} ${y})"/>`).join('') + `<circle cx="${x}" cy="${y}" r="14" fill="#E2540F"/>`;
  const cactus = deep(CA, '', 'fill="none" stroke="#8E0F55" stroke-width="122" stroke-linecap="round" stroke-linejoin="round"') + ln(CA, 122, '#DB1F86') + ln('M62-500V-215Q62-42 236-42M331-520V-125M600-500V-250', 12, '#FF8CC6') + ln('M676-500V-215Q676-42 502-42M407-520V-125M138-500V-250', 12, '#A3135F') + ln(thorn, 7, '#FFE6F3') + pot + bud(112, -572) + bud(650, -572);
  /* крейдочки */
  const cr = (x, h, [f, s, t]) => { const y = -h; return `<path fill="${f}" d="M${x + 34} ${y}h46l34 92h-114z"/><path fill="${s}" d="M${x + 62} ${y}h18l34 92h-34z"/><path fill="${f}" d="M${x} ${y + 92}h114V-60h-114z"/><path fill="${s}" d="M${x + 80} ${y + 92}h34V-60h-34z"/><path fill="${t}" d="M${x + 14} ${y + 104}h14V-60h-14z"/><path fill="#fff" opacity=".9" d="M${x} ${y + 150}h114v18h-114zM${x} ${y + 182}h114v8h-114z"/>`; };
  const VI = ['#1F5FE0', '#123E9C', '#7FA8FF'], PK = ['#DE1F68', '#9C0F45', '#FF86B0'], OR = ['#CC4A08', '#8F3003', '#FF9D61'], TL = ['#0A7D6E', '#05564B', '#45C7B5'];
  const wax = cr(46, 590, VI) + cr(314, 560, PK) + cr(582, 590, OR) + `<path fill="${TL[0]}" d="M28-114H700L752-82V-32L700 0H28z"/><path fill="${TL[1]}" d="M28-34H752L700 0H28z"/><path fill="${TL[2]}" d="M28-100H690v14H28z"/><path fill="#fff" opacity=".9" d="M480-114h18v114h-18zM512-114h8v114h-8z"/>`;
  return { fork, fry, toy, pop, cactus, wax };
})();
/* «ш» у слові «швидкого» = малюнок палітри. міняється разом із кольором, м'яко. для читачів екрана й пошуку слово стоїть цілим у прихованому h1 */
let forked = false;
const shape = k => `<g transform="translate(26 0)">${SHA[k]}</g>`;
function fork() {
  const s = [...HERO.children].find(x => x.textContent.includes('ш')); if (!s) return; const c = getComputedStyle(HERO), k = PALS[A.pal].sh; cv.font = `${c.fontWeight} 100px ${c.fontFamily}`;
  s.dataset.w = s.textContent; if (!SHA[k]) return;
  s.innerHTML = esc(s.dataset.w).replace('ш', `<svg class="fork${forked ? '' : ' in'}" data-k="${k}" style="width:${(cv.measureText('ш').width / 100).toFixed(4)}em" viewBox="0 -700 795 700" preserveAspectRatio="none"><g>${shape(k)}</g></svg>`); forked = true;
}
/* кольори змінилися: новий малюнок проступає на місці старого */
function reshape() {
  const k = PALS[A.pal].sh, e = HERO.querySelector('.fork'); if (e && e.dataset.k === k) return; if (!e || !SHA[k]) { const s = [...HERO.children].find(x => x.dataset.w); if (s) { s.textContent = s.dataset.w; fork(); } return; }
  e.dataset.k = k; e.classList.remove('in'); const n = document.createElementNS('http://www.w3.org/2000/svg', 'g'); n.innerHTML = shape(k); const old = [...e.children]; e.append(n);
  if (calm.matches) { old.forEach(x => x.remove()); return; }
  old.forEach(x => x.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {}).then(() => x.remove())); n.animate([{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 90, easing: 'cubic-bezier(.22,.8,.24,1)', fill: 'backwards' });
}
/* видимий край великих літер стоїть на лінії відступу. поля літери міряємо по намальованих пікселях, бо measureText у Safari їх не віддає */
const pen = Object.assign(document.createElement('canvas'), { width: 260, height: 200 }).getContext('2d', { willReadFrequently: true }), INK = {};
function bearing(c, ch) { /* [ліворуч, праворуч] у частках кегля */
  const font = `${c.fontWeight} 100px ${c.fontFamily}`, k = font + ch + (document.fonts?.check?.(font, ch) ?? ''); if (INK[k]) return INK[k];
  pen.clearRect(0, 0, 260, 200); pen.font = font; pen.fillText(ch, 60, 130); const w = pen.measureText(ch).width, d = pen.getImageData(0, 0, 260, 200).data; let l = 260, r = -1;
  for (let x = 0; x < 260; x++) for (let y = 0; y < 200; y++) if (d[(y * 260 + x) * 4 + 3] > 110) { l = Math.min(l, x); r = Math.max(r, x); }
  return INK[k] = r < 0 ? [0, 0] : [(l - 60) / 100, (60 + w - r - 1) / 100];
}
function optical(b, mid) { const c = getComputedStyle(b), ls = parseFloat(c.letterSpacing) / parseFloat(c.fontSize) || 0; for (const s of b.children) { const q = [...s.textContent.trim()]; if (!q.length) continue; const l = bearing(c, q[0])[0], r = bearing(c, q.at(-1))[1]; s._x = l + r + ls; s.style.marginLeft = mid ? 'auto' : (-l).toFixed(3) + 'em'; s.style.marginRight = mid ? 'auto' : ''; s.style.left = mid ? ((r + ls - l) / 2).toFixed(3) + 'em' : ''; } }
/* ширина самих літер, без невидимих полів */
const inkW = b => { const f = parseFloat(getComputedStyle(b).fontSize); return Math.max(...[...b.children].map(s => s.offsetWidth - (s._x || 0) * f)); };
function fit(b, w, h, max) { if (b.classList.contains('lgo')) { const g = b.firstElementChild, k = 386.9 / 233.9, H = Math.min(w / k, h); g.style.height = H + 'px'; g.style.width = H * k + 'px'; return; } b.style.fontSize = '100px'; if (b.dataset.n) lines(b, w, h); const k = [...b.children]; if (!k.length) return; optical(b, !WIDE.matches); k.forEach(s => s.style.width = 'max-content'); const cw = inkW(b), ch = k.reduce((a, s) => a + s.offsetHeight, 0); if (cw) settle(b, Math.min(w / cw * 100, h / ch * 100, max), w); }
/* дрібний кегль того самого шрифту ширший, тому ширину звіряємо ще раз */
function settle(b, f, w) { b.style.fontSize = f + 'px'; const q = inkW(b); if (q > w + .5) b.style.fontSize = (f *= w / q * .998) + 'px'; return f; }

/* сума добігає до нового значення одним рухом. e._n = куди вже їде */
const usd = n => '$' + String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, L === 'en' ? ',' : '\u00a0');
function roll(e, n, now) {
  const a = e._n ?? n; if (a === n && !now && e.textContent) return; cancelAnimationFrame(e._r); e._n = n; if (now || a === n || calm.matches) { e.textContent = usd(n); return; }
  const from = e._v ?? a, t0 = performance.now(), go = t => { const q = cl((t - t0) / 500); e._v = mix(from, n, 1 - (1 - q) ** 3); e.textContent = usd(e._v); if (q < 1) e._r = requestAnimationFrame(go); else e._v = n; }; go(t0);
}
const pg = n => two(`${n}\u00a0сторінк${n === 1 ? 'а' : n < 5 ? 'и' : ''}`.replace(/^(\d+\u00a0)сторінк$/, '$1сторінок'), `${n}\u00a0page${n === 1 ? '' : 's'}`);
/* лічильник сторінок у брифі */
const count = n => `<div class="cnt" role="group" aria-label="${two('кількість сторінок', 'number of pages')}"><button type="button" data-p="-1" aria-label="${two('менше', 'fewer')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg></button><output>${n}</output><button type="button" data-p="1" aria-label="${two('більше', 'more')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div>`;
const countSet = (e, n) => { if (!e) return; e.querySelector('output').textContent = n; const [a, b] = e.querySelectorAll('button'); a.disabled = n <= 1; b.disabled = n >= O.pm; };
/* кольори сторінки, слова й панель; усе тут дешеве, бо розкладку екрана вже зібрано */
function colours() {
  const p = PALS[A.pal];
  for (const k of ['bg', 'fg', 'ac', 'on', 'field', 'word', 'dk', 'lt', 'mid']) root.style.setProperty('--' + k, p[k]);
  last1 = ''; PILE.fresh(); save();
}
/* «продовжити в telegram» іде за людиною внизу екрана, щойно заявку збережено, і аж доки людина не відкрила бота. сцени тим часом лишають під неї місце (html.tgon) */
const TGD = $('tgd');
function tail(s) {
  const u = s !== 19 && window.STUDIO?.chase || ''; TGD.textContent = two('продовжити в telegram', 'continue on telegram'); if ((TGD._u || '') === u) return;
  const turn = !TGD._u !== !u; TGD._u = u; if (u) TGD.href = u; if (turn) { root.classList.toggle('tgon', !!u); if (at.brief) measure(); }
}
TGD.addEventListener('click', () => { window.STUDIO.wake(); window.STUDIO.gone(); ends(); wake(); });
/* у брифі своя кнопка: на подяці ця з'являється, лише коли та вийшла за екран, а на кроках її немає */
function follow() {
  const h = innerHeight; let on = !!TGD._u && !!at.brief; if (on) { const b = $('b-tg')?.getBoundingClientRect(); on = b ? b.bottom < 0 || b.top > h : at.brief.a - SY > h + 40 || SY > at.how.a - 40; }
  if (TGD._on !== on) { TGD._on = on; TGD.classList.toggle('on', on); } if (!on) return;
  const v = h - 60, c = under(SY + v, v), ink = PKS[c] || (light(c) ? '#0E0805' : '#E6EBF0'); if (TGD._c === c) return; TGD._c = c; TGD.style.background = ink; TGD.style.color = PKS[c] || light(c) ? c : '#0E0805';
}
const light = c => { const n = parseInt(c.slice(1), 16), [r, g, b] = [n >> 16, n >> 8 & 255, n & 255].map(x => (x / 255) ** 2.2); return .2126 * r + .7152 * g + .0722 * b > .18; };
/* єдина воронка: написати нам можна лише наприкінці брифу, тож усі кнопки ведуть у нього, на те місце, де людина зупинилася */
function ends() {
  const s = BR.state().step, sent = s === 10;
  $('byeT').textContent = sent ? two('дякуємо! далі ми напишемо вам самі.', 'thank you! we will write to you next.') : t('byeT');
  tail(s);
  all('.tobrief').forEach(e => { e.hidden = sent; e.textContent = s !== 2 ? two('продовжити бриф', 'continue the brief') : two('почати бриф', 'start the brief'); });
}
const toBrief = e => { e.preventDefault(); stop(); const y = () => at.brief.a + 1; if (Math.abs(scrollY - y()) < VH * 1.6) goTo(y()); else veil(BR.col(), y); };
/* далекий перехід: коротке затемнення замість прокрутки всіх сцен */
async function veil(c, y) {
  const top = () => { goTo(y(), false); S = y(); wake(); }; stop(); if (calm.matches) { top(); return; }
  const v = document.createElement('div'); v.className = 'veil'; v.style.background = c; document.body.append(v);
  await v.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out', fill: 'forwards' }).finished; top(); await frames(3);
  await v.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, easing: 'ease-in-out', fill: 'forwards' }).finished; v.remove();
}
/* гортання спинилося за кілька пікселів від брифу: доводимо рівно, щоб зверху не лишалася смужка сусіднього екрана, а лічильник стояв на лінії лого */
let snapT = 0, touching = false;
function snap() { clearTimeout(snapT); snapT = setTimeout(() => { if (touching || !at.brief || document.documentElement.dataset.kb || document.querySelector('html.nos')) return; const d = scrollY - at.brief.a - 1; if (d < -2 && d > -VH * .16 || d > 2 && d < VH * .1 && at.brief.h < VH + 40) goTo(at.brief.a + 1); }, 170); }
addEventListener('scroll', snap, { passive: true }); addEventListener('touchstart', () => { touching = true; clearTimeout(snapT); }, { passive: true }); for (const k of ['touchend', 'touchcancel']) addEventListener(k, e => { touching = e.touches.length > 0; snap(); }, { passive: true });
/* те, чого зараз не видно, оновлюється, коли рух закінчився */
let lateDue = false;
function late() {
  lateDue = false; app.className = 'f-' + PALS[A.pal].f;
  ends();
}
function controls() {
  const seg = (id, list, f2) => { const f = $(id), keep = [...f.children].filter(e => e.tagName !== 'LABEL'); f.replaceChildren(...keep); list.forEach((x, i) => { const l = document.createElement('label'); l.innerHTML = `<input type="radio" name="${id}" id="${id}${i}" value="${i}"><span></span>`; f2 ? f2(l, x) : l.lastChild.textContent = two(x.uk, x.en); f.append(l); }); };
  seg('tees', TEES, (l, p) => { l.lastChild.style.cssText = `--c:${p.c}`; l.firstChild.setAttribute('aria-label', two(p.uk, p.en)); }); $('tees' + tee).checked = true;
}
/* знімки наступної палітри мають бути готові до оберту */
/* для лендінгу досить трьох знімків, товари (0..3) потрібні лише магазину */
const got = {}, pics = (i, l) => Promise.all(l.map(n => { const m = new Image(); m.src = IMG(PALS[i].k + n); return m.decode().catch(() => {}); })); const ready = (i, shop) => shop ? Promise.all([ready(i), got[i + 's'] ??= pics(i, [0, 1, 2, 3])]) : got[i] ??= pics(i, ['h', 'c', 'f']);

/* футболка на людині: нова плавно проявляється поверх старої */
let tee = 0, teeU = false;
function setTee(i, first) { if (i === tee && !first) return; tee = i; const [a, b] = man.children, r = $('tees' + i); if (r) r.checked = true;
  if (first || calm.matches) { a.src = IMG('tee-' + TEES[i].k); b.hidden = true; return; }
  const im = new Image(); im.src = IMG('tee-' + TEES[i].k); im.decode().catch(() => {}).then(() => { if (tee !== i) return; b.src = im.src; b.hidden = false; b.getAnimations().forEach(x => x.cancel());
    b.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, easing: 'ease-out' }).finished.then(() => { if (tee === i) { a.src = im.src; b.hidden = true; } }).catch(() => {}); }); }

/* ---------- рух ---------- */
/* ключ: x y (частки екрана від центру), s розмір, rx ry rz кути. перший на початку сцени, другий у кінці */
const K = {
  hero:  { d: [[.23, 0, 1, 4, -28, 0], [.23, 0, 1, 6, -8, 0]], m: [[0, 0, .8, 4, -24, 0], [0, 0, .8, 6, 4, 0]] },
  how:   { d: [[.23, 0, .92, 5, -12, 0], [.23, 0, .92, 8, -34, 2]], m: [[0, 0, .6, 5, -14, 0], [0, 0, .6, 8, 20, -2]] },
  frame: { d: [[-.23, 0, .92, 12, 30, -3], [-.23, 0, .92, 14, 38, -5]], m: [[0, 0, .7, 12, 28, -3], [0, 0, .7, 14, 34, -5]] },
  look:  { d: [[.23, 0, .92, 14, -38, 5], [.23, 0, .96, 8, -26, 2]], m: [[0, 0, .7, 14, -36, 5], [0, 0, .78, 8, -24, 2]] },
  serv:  { d: [[.23, 0, .94, 3, -26, 0], [.23, 0, .94, 1, -12, 0]], m: [[0, 0, .8, 3, -22, 0], [0, 0, .8, 1, 8, 0]] },
  world: { d: [[-.23, 0, 1, 3, 24, 0], [-.23, 0, 1, 1, 12, 0]], m: [[0, 0, .8, 3, 20, 0], [0, 0, .8, 1, -10, 0]] },
  lamp:  { d: [[.13, 0, .9, 3, 334, 0], 'lamp', 'lamp2', [.13, -.02, .9, 6, 376, 0]], m: [[0, -.1, .7, 3, 334, 0], 'lamp', 'lamp2', [0, -.1, .7, 6, 376, 0]] },
  born:  { d: [[.31, 0, .96, 3, 690, 0], [.31, 0, .96, 4, 708, 0]], m: [[.16, 0, .8, 3, 694, 0], [.16, 0, .8, 4, 708, 0]] },
  works: { d: [[.24, .02, .98, 5, -46, 0], [.24, 0, .98, 4, -14, 0]], m: [[0, 0, .8, 5, -40, 0], [0, 0, .8, 4, -10, 0]] }
};
/* дві окремі частини: спершу бренд людини аж до заявки, потім роботи зі своїм телефоном */
const PART1 = ['hero', 'how', 'frame', 'look', 'serv', 'world'], PART2 = ['works', 'lamp', 'born'], ORDER = [...PART1, ...PART2], ONAXIS = ['hero', 'how', 'frame', 'look', 'serv', 'world', 'works', 'lamp'];
/* у скільки разів коротше гортається крок 1–5, ніж решта сцен. висоти кроків у style.css (#how … #world) пораховані з цим самим числом */
const STEP = .5, SHORT = ['how', 'frame', 'look', 'serv'];
/* те саме для робіт: його 7 свайпів між Vohnyk і Born to стали трьома. висоти #works, #lamp, #born пораховані з цим числом */
const STEP2 = 3 / 7, LEN = id => SHORT.includes(id) ? STEP : id === 'works' || id === 'lamp' ? STEP2 : 1;
let VW = innerWidth, VH = innerHeight, XD = 0, keys = [], keys2 = [], at = {}, U = 1, lampR = null;
/* заголовок першого екрана постійний; назва бренду живе лише в телефоні */
const HERO = $('w-hero');
const topIn = (e, p) => { let y = 0; while (e && e !== p) { y += e.offsetTop; e = e.offsetParent; } return y; };
const zoneOf = (id, big, f, over) => { const q = topIn($('f-' + id).querySelector('.ask,.line,.step,.work,.say') || $('f-' + id), $(PART2.includes(id) ? 'pin2' : 'pin')) - 14, y0 = big ? big.offsetTop + big.offsetHeight * over : 72; return { y0, q, s: cl((q - y0) / (BH * U * f), .3, 1), y: (y0 + q) / 2 / VH - .5 }; };
const heroZone = b => WIDE.matches ? null : zoneOf('hero', b, 1.03, 1.1);
const setHero = z => { if (z) K.hero.m.forEach(k => { k[2] = z.s; k[1] = z.y; }); };
/* крок 5 на телефоні: «створити сайт» (та сама #dock) прибита до низу видимого екрана, а підпис і номери стоять там само, де в кроках 1–4.
   зі згорнутою панеллю Safari під номерами досить місця. коли панель розгорнута, місця немає: тоді підпис, номери й телефон плавно піднімаються рівно над кнопкою (t = 1) і вертаються, щойно панель сховалась */
const squeeze = { t: 0, need: 0, low: 0, z: null,
  /* браузер без рухомої панелі (застосунки, Android): місця не буде ніколи, тож усі п'ять кроків одразу стоять вище, на одному рівні */
  up() { root.style.removeProperty('--up'); if (WIDE.matches || root.classList.contains('tgon')) return; const grow = root.style.getPropertyValue('--vh') ? Math.max(60, topH - lowH) : Math.max(0, XD - 64), bot = parseFloat(getComputedStyle($('f-serv')).paddingBottom) || 32, u = 72 + this.pad() - bot - grow; if (u > 0) root.style.setProperty('--up', Math.round(u) + 'px'); },
  pad: () => parseFloat(getComputedStyle(DOCK).bottom) || 16,
  fit() { const o = $('f-world').querySelector('ol'); this.low = topIn(o, PIN) + o.offsetHeight + 72 + (root.classList.contains('tgon') ? 32 : this.pad()); this.need = Math.max(0, this.low - VH); const k = K.world.m[0], q = [k[2], k[1]], h = BH * U * k[2], n = Math.max(.3, k[2] - this.need / (BH * U * 1.04)); this.z = [q, [n, k[1] + (-h + BH * U * n) / 2 / VH]]; this.pose(); },
  pose() { const t = this.t, [a, b] = this.z; K.world.m.forEach(k => { k[2] = a[0] + (b[0] - a[0]) * t; k[1] = a[1] + (b[1] - a[1]) * t; }); $('f-world').querySelector('.step').style.transform = t && this.need ? `translate3d(0,${(-this.need * t).toFixed(1)}px,0)` : ''; },
  tick(dt) { if (WIDE.matches || !this.z) return false; const w = this.need ? cl((this.low - innerHeight) / this.need) : 0; if (w === this.t) return false; this.t = calm.matches || Math.abs(w - this.t) < .004 ? w : this.t + (w - this.t) * (1 - Math.exp(-dt * 10)); this.pose(); build(); return this.t !== w; } };
/* розкладка читається лише тут: на старті, після зміни розміру чи мови */
/* де стоять слова кожної сцени: коло має накрити цей прямокутник, перш ніж слова зміняться */
function blocks() { for (const P of [P1, P2]) for (const c of P.SC) { const p = P === P1 ? PIN : PIN2, l = [c.fr?.querySelector('.ask,.step,.work,.say'), c.w?.classList.contains('big') ? c.w : null].filter(Boolean); c.q = c.fr && l.map(e => { let x = 0; for (let n = e; n && n !== p; n = n.offsetParent) x += n.offsetLeft; const y = topIn(e, p); return [x, y, x + e.offsetWidth, y + e.offsetHeight]; }).reduce((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]); } }
function measure() {
  const w = WIDE.matches, W1 = k => K[k][w ? 'd' : 'm']; PILE.size();
  at = {}; for (const id of [...ORDER, 'brief', 'plus', 'bye']) { const e = $(id), q = e.parentNode; at[id] = { a: e.offsetTop + (q.id === 'app' ? 0 : q.offsetTop), h: e.offsetHeight }; at[id].b = at[id].a + Math.max(0, at[id].h - VH * LEN(id)); }
  const im = w ? { W: 1600, H: 1000, r: RECT.d } : { W: 900, H: 1800, r: RECT.m }, [ix, iy, iw, ih] = im.r;
  const wt = topIn(document.querySelector('#f-lamp .work'), $('pin2')), HX = VH + XD, k = Math.max(VW / im.W, HX / im.H, w ? 0 : (HX - wt + 46) / (im.H - iy - ih)), midx = (VW - im.W * k) / 2, ox = w ? Math.min(0, Math.max(VW - im.W * k, VW * .64 - (ix + iw / 2) * k)) : midx, mid = (VH - im.H * k) / 2;
  const oy = w ? mid : Math.min(0, Math.max(HX - im.H * k, wt - 46 - (iy + ih) * k));
  all('.room img').forEach(e => Object.assign(e.style, { left: ox.toFixed(1) + 'px', top: oy.toFixed(1) + 'px', width: (im.W * k).toFixed(1) + 'px', height: (im.H * k).toFixed(1) + 'px' }));
  lampR = { x: (ox + (ix + iw / 2) * k) / VW - .5, y: (oy + (iy + ih / 2) * k) / VH - .5, sx: iw * k / (PW * U), h: ih / iw * PW };
  if (!w) { /* телефон: сайт стає рівно між словом і текстом */
    setHero(heroZone(HERO));
    for (const [id, f, o] of [['how', 1.04, .86], ['frame', 1.04, .8], ['look', 1.05, .8], ['serv', 1.04, .8], ['world', 1.04, 1], ['works', 1.04, .82]]) { const z = zoneOf(id, id === 'world' ? { offsetTop: 72, offsetHeight: 28 } : document.querySelector(`#b-${id} .big`), f, o); W1(id).forEach(k => { k[2] = z.s; k[1] = z.y; }); }
    squeeze.fit(); const z = zoneOf('lamp', null, 1.05); for (const i of [0, 3]) { W1('lamp')[i][2] = z.s; W1('lamp')[i][1] = z.y; }
    const b = zoneOf('born', document.querySelector('#b-born .big'), 1.0, 1.02); W1('born').forEach(k => { k[2] = b.s * .94; k[1] = b.y + .01; });
    const mh = (b.q - b.y0) / .86; Object.assign(man.style, { height: mh + 'px', bottom: XD + VH - b.y0 - mh + 'px', left: VW * .4 - mh * .275 + 'px' });
  } else { const mh = Math.min(VH * .92, VW * .66); Object.assign(man.style, { height: mh + 'px', bottom: '-2px', left: VW * .645 - mh * .275 + 'px' }); }
  { const q = document.querySelector('.lev'), e = $('room2').style, x = q.getBoundingClientRect().left - $('pin2').getBoundingClientRect().left, y = topIn(q, $('pin2')); Object.assign(e, { left: -x + 'px', top: -y + 'px', width: VW + 'px', height: VH + 'px' }); e.setProperty('--cx', x + q.offsetWidth / 2 + 'px'); e.setProperty('--cy', y + q.offsetHeight / 2 + 'px'); }
  $('stage').style.height = at.world.b - at.hero.a + VH + XD + 'px'; blocks();
  build(); pile();
}
const RECT = /*RECT*/{ d: [891.802, 347.1087, 280.3959, 422.283], m: [345.8805, 707.4556, 208.2389, 313.6128] }/*RECT*/;
/* шлях телефона крізь усі сцени: одна гладка крива без зламів на межах сцен */
function build() {
  keys = []; keys2 = []; const w = WIDE.matches;
  const put = (s, id, v) => { v = v === 'lamp' || v === 'lamp2' ? [lampR.x, lampR.y, lampR.sx, 0, 360, 0] : [...v]; if (!w && v[4] !== 360 && ONAXIS.includes(id)) v[0] = -middle(v[1] * VH, rot(v[3], v[4], v[5], v[2]), U, VH) / VW; (PART2.includes(id) ? keys2 : keys).push({ s, id, v }); };
  for (const id of ORDER) { const k = K[id][w ? 'd' : 'm'], o = at[id]; if (id === 'lamp') { put(o.a, id, k[0]); const V = VH * STEP2; put(o.a + V * (calm.matches ? .7 : .55), id, k[1]); put(o.b - V * (calm.matches ? .4 : .2), id, k[2]); put(o.b + V * .08, id, k[3]); } else if (id === 'hero') { put(o.a, id, k[0]); put(o.a + VH * .85, id, k[1]); } else if (k.length > 1) { if (id === 'how') put(o.a - VH, id, [...k[0].slice(0, 4), k[0][4] - 34, 0]); put(o.a, id, k[0]); put(o.b, id, k[1]); } else put(o.a, id, k[0]); }
  for (const l of [keys, keys2]) l.forEach((k, i) => { const p = l[i - 1], n = l[i + 1]; k.m = k.v.map((x, c) => { if (!p || !n) return 0; const h0 = Math.max(1, k.s - p.s), h1 = Math.max(1, n.s - k.s), d0 = (x - p.v[c]) / h0, d1 = (n.v[c] - x) / h1; return d0 * d1 <= 0 ? 0 : 3 * (h0 + h1) / ((2 * h1 + h0) / d0 + (h1 + 2 * h0) / d1); }); });
}
function sample(s, keys) {
  let i = 0; while (i < keys.length - 2 && s > keys[i + 1].s) i++;
  const a = keys[i], b = keys[i + 1], H = Math.max(1, b.s - a.s), h = cl((s - a.s) / H), g = 1 - h, p = (1 + 2 * h) * g * g, q = h * g * g * H, r = h * h * (3 - 2 * h), t = -h * h * g * H;
  return { v: a.v.map((x, c) => p * x + q * a.m[c] + r * b.v[c] + t * b.m[c]), id: h < .5 ? a.id : b.id };
}
let S = 0, SY = 0, now0 = 0, raf = 0, lift = 0, lastS = 0, drag = 0, dv = 0, held = false, px = 0, py = 0, tx0 = 0, ty0 = 0, user = false, lastLvl = -1, last1 = '', lastRay = 0, intro = 0;
/* оберт телефона: пружина без перельоту. новий дотик додає оберт, а не починає його спочатку */
let spin = 0, spinV = 0, spinT = 0, hop = 0, swap = null, flood = null;
const opa = (e, o) => { o = o < .004 ? 0 : o > .996 ? 1 : +o.toFixed(3); if (e._o !== o) e.style.opacity = e._o = o; }, hide = (e, h) => { if (e.hidden !== h) e.hidden = h; };
const col = id => { const p = PALS[A.pal]; return { hero: p.field, how: p.dk, frame: p.field, look: p.dk, serv: p.dk, world: p.field, plus: p.dk, works: '#F4F1EC', lamp: '#070a10', born: '#E0261B' }[id]; };
const scenes = l => l.map((id, i) => ({ id, bk: $('b-' + id), fr: $('f-' + id), w: id === 'hero' ? $('w-wrap') : document.querySelector(`#b-${id} .big, #b-${id} .fest`), r: i ? 0 : 1 }));
const field = (n, l) => ({ SC: scenes(l), g: $('g' + n), d: $('d' + n) }), P1 = field(1, PART1), P2 = field(2, PART2);
const paintBg = (e, c) => { if (e._c !== c) e.style.backgroundColor = e._c = c; };
const visible = (e, on) => { if (e._on !== on) { e._on = on; e.style.visibility = on ? 'visible' : 'hidden'; } };
/* конфеті у WebGL2: папірці вилітають із-за телефона, гальмують об повітря, кружляють і падають. точка зору та сама, що в телефона (1500 px),
   тож усе стоїть в одній сцені з ним. перший залп великий, далі менші, тож у повітрі завжди щось летить. малюється, лише поки сцену видно.
   місце папірця рахується з часу, а не накопичується, тому кількість завжди обмежена */
const FEST = (() => {
  const c = $('fest'), TAU = Math.PI * 2, PER = 2.9, AIR = 9, DRAG = 2.1, P3 = 1500, MAX = 460; let gl = null, G = null, dead = false, t = 0, on = false, key = '', L = null;
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), far = (a, b) => { const p = rgb(a), q = rgb(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); }, col3 = h => rgb(h).map(x => x / 255);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const HEAD = `#version 300 es
precision highp float;uniform vec4 V;uniform vec4 M;`, PROJ = `vec4 pr(vec3 p){vec3 q=vec3(p.x*M.x+p.z*M.y,p.y,p.z*M.x-p.x*M.y);q=vec3(q.x,q.y*M.z-q.z*M.w,q.z*M.z+q.y*M.w);W=vec3(q.x,-q.y,q.z);float w=(${P3}.-q.z)/${P3}.;return vec4(q.x/V.x,(-q.y-V.z*w)/V.y,-q.z/4000.,w);}`;
  /* папір матовий: відблиск слабкий, щоб від кружляння нічого не блимало */
  const LIT = `vec3 lit(vec3 k,vec3 n,vec3 w){vec3 l=vec3(-.43,.74,.52),v=normalize(vec3(-w.xy*.6,1500.-w.z)),h=normalize(l+v);float d=dot(n,l)*.5+.5,s=pow(max(dot(n,h),0.),14.);return k*(.68+.42*d*d)+vec3(1.)*s*.10;}`;
  /* папірці: 0 прямокутник, 1 стрічка-серпантин, 2 трикутник, 3 кружечок */
  const VC = HEAD + `layout(location=0)in vec2 a;layout(location=1)in vec4 A;layout(location=2)in vec4 B;layout(location=3)in vec4 C;out vec3 W,K;out vec3 u;${PROJ}
void main(){vec3 p;float k=C.w;if(k<.5)p=vec3(a.x*1.1,a.y*.72,a.x*a.x*.42);else if(k<1.5){float q=a.x*5.4;p=vec3(a.x*2.5+a.y*.34,sin(q)*.62,cos(q)*.62);}else if(k<2.5)p=vec3(a.x*(1.-a.y)*.55,a.y*.86,a.y*a.y*.2);else p=vec3(a*.66,a.x*a.x*.24);p*=A.w;p+=2.*cross(B.xyz,cross(B.xyz,p)+B.w*p);gl_Position=pr(A.xyz+p);K=C.rgb;u=vec3(a,k);}`;
  const FC = HEAD + `in vec3 W,K,u;out vec4 o;${LIT}void main(){if(u.z>2.5&&dot(u.xy,u.xy)>1.)discard;vec3 n=normalize(cross(dFdx(W),dFdy(W)));o=vec4(min(lit(K,n.z<0.?-n:n,W),1.),1.);}`;
  function init() {
    gl = c.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'default' }); if (!gl) { dead = true; return; }
    const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, VC], [gl.FRAGMENT_SHADER, FC]]) { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    const w = [], ix = [], Q = 18; for (let i = 0; i <= Q; i++) w.push(i / Q * 2 - 1, -1, i / Q * 2 - 1, 1); for (let i = 0; i < Q; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
    const va = gl.createVertexArray(), ib = gl.createBuffer(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(w), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, MAX * 48, gl.DYNAMIC_DRAW); for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(i + 1, 1); }
    G = { p, V: gl.getUniformLocation(p, 'V'), M: gl.getUniformLocation(p, 'M'), va, ib, ni: ix.length, d: new Float32Array(MAX * 12), n: 0 }; gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0);
  }
  c.addEventListener('webglcontextlost', e => { e.preventDefault(); G = null; dead = true; }); c.addEventListener('webglcontextrestored', () => { dead = false; key = ''; wake(); });
  /* звідки летить і куди дістає: рахуємо під цей екран від самого телефона. T = прямокутник тексту, на ньому папірців немає */
  function lay() {
    const w = WIDE.matches, d = Math.min(devicePixelRatio || 1, 2), p = PALS[A.pal], H = VH + XD; c.width = Math.round(VW * d); c.height = Math.round(H * d);
    const C = ['#FFC928', '#FF5A1F', '#E0338A', '#2F6BFF', '#17A673'].filter(x => far(x, p.field) > 120), s = $('f-world').querySelector('.step'), q = [s.querySelector('h3'), s.querySelector('ol')], k = K.world[w ? 'd' : 'm'][0], ph = BH * U * k[2], x0 = w ? k[0] * VW : 0, y0 = k[1] * VH;
    let sx = 0; for (let n = q[0]; n && n !== PIN; n = n.offsetParent) sx += n.offsetLeft; const pw = Math.max(...q.map(e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().width; })), mid = w ? sx + pw / 2 : VW / 2, ty = topIn(q[0], PIN), tb = topIn(q[1], PIN) + q[1].offsetHeight;
    L = { d, C, ink: p.word, H, u: w ? Math.min(VH / 840, VW / 1434) * 1.15 : Math.max(.8, VW / 420), x: x0, y: y0 - ph * .3, up: y0 + VH / 2 - ph / 2, ph, half: BW * U * k[2] / 2, N: w ? [170, 80] : [96, 46], T: [mid - VW / 2, pw / 2 + 14, ty - VH / 2 - 10 - (w ? 0 : squeeze.need), tb - VH / 2 + 10], at: new Map() };
  }
  /* залп k. кольори й шлях кожного папірця рахуються з його номера */
  function volley(k) {
    let v = L.at.get(k); if (v) return v; if (L.at.size > 8) L.at.delete(L.at.keys().next().value); seed = 101 + k * 7919; for (let q = 0; q < 4; q++) rnd();
    const w = WIDE.matches, C = [...L.C, L.ink], n = L.N[k ? 1 : 0], sd = k % 2 ? -1 : 1;
    v = Array.from({ length: n }, (_, j) => {
      /* куди долетить: більшість збоку від телефона, решта над ним. бічні залпи йдуть то ліворуч, то праворуч */
      const s = k && rnd() < .5 ? sd : (w ? j % 3 : j % 2) ? 1 : -1, q = rnd(), side = rnd() < .8, tx = side ? s * mix(L.half * .9, w ? VW * (s > 0 ? .72 : .32) : VW * .56, q) : (rnd() * 2 - 1) * L.half, ty = side ? -mix(L.up * 1.05, -L.ph * .12, q ** 1.4 * rnd() ** .5) - L.ph * .2 : -L.up * (.35 + rnd() * .75) - L.ph * .2;
      const az = rnd() * 2 - 1, ax = rnd() * TAU, ar = Math.sqrt(1 - az * az);
      return { x: s * L.half * .45 * rnd(), y: rnd() * L.ph * .08, tx, ty, z: (rnd() - .62) * 260, l: rnd() ** 1.6 * (k ? .9 : .28), k: [0, 0, 1, 2, 0, 3, 1][j % 7], c: col3(C[Math.floor(rnd() * C.length)]), m: (6.2 + rnd() * 4.6) * L.u, ax: [Math.cos(ax) * ar, Math.sin(ax) * ar, az], w: (1.1 + rnd() * 1.5) * (rnd() < .5 ? -1 : 1), p: rnd() * TAU, g: (46 + rnd() * 48) * L.u, a: (9 + rnd() * 17) * L.u, f: .9 + rnd() * .9 };
    }); L.at.set(k, v); return v;
  }
  function fly(f, z) {
    if (z <= 0 || G.n >= MAX) return; const e = 1 - Math.exp(-DRAG * z), fall = f.g * (z - e / DRAG), sw = 1 - Math.exp(-z), x = L.x + f.x + f.tx * e + Math.sin(z * f.f + f.p) * f.a * sw, y = L.y + f.y + f.ty * e + fall - Math.abs(Math.cos(z * f.f + f.p)) * f.a * .5 * sw;
    if (y > L.H - VH / 2 + 30) return; const [mx, hw, y0, y1] = L.T, dx = Math.abs(x - mx) - hw, dy = Math.max(y0 - y, y - y1), clear = ss(0, 34, Math.max(dx, dy)), m = f.m * Math.min(1, z * 5) * (1 - ss(AIR - 1.6, AIR, z)) * clear; if (m < .3) return;
    const a = f.p + f.w * (z * .8 + e * 1.6), h = Math.sin(a), o = G.n++ * 12; G.d.set([x, y, f.z * e, m, f.ax[0] * h, f.ax[1] * h, f.ax[2] * h, Math.cos(a), ...f.c, f.k], o);
  }
  function paint() {
    G.n = 0; if (calm.matches) for (const f of volley(0)) fly(f, 1.3 + f.l * 4); else { const k = Math.floor(t / PER); for (let i = k; i >= 0 && t - i * PER < AIR + 1; i--) for (const f of volley(i)) fly(f, t - i * PER - f.l); }
    gl.viewport(0, 0, c.width, c.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); if (!G.n) return;
    const a = tx0 * .07, b = -ty0 * .05; gl.useProgram(G.p); gl.uniform4f(G.V, VW / 2, L.H / 2, (VH - L.H) / 2, 0); gl.uniform4f(G.M, Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)); gl.bindVertexArray(G.va); gl.bindBuffer(gl.ARRAY_BUFFER, G.ib); gl.bufferSubData(gl.ARRAY_BUFFER, 0, G.d.subarray(0, G.n * 12)); gl.drawElementsInstanced(gl.TRIANGLES, G.ni, gl.UNSIGNED_SHORT, 0, G.n);
  }
  /* warm готує шейдер наперед, але полотно лишає порожнім: якщо рух колись знову не запуститься, застиглої картинки не буде */
  return { busy: false, warm() { if (G || dead) return; try { init(); if (G) { lay(); t = 1; paint(); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); } } catch (e) { console.warn(e); dead = true; } key = ''; }, tick(dt, live) {
    if (!live || dead) { this.busy = false; on = false; return; }
    if (!G) { try { init(); } catch (e) { console.warn(e); dead = true; } if (dead) { this.busy = false; return; } }
    const k = VW + 'x' + VH + A.pal + $('f-world').querySelector('h3').textContent.length; if (!on) { on = true; t = 0; } else if (calm.matches && key === k) { this.busy = false; return; } else t += dt;
    if (key !== k) { key = k; lay(); } paint(); this.busy = !calm.matches; } };
})();
/* колір наступної сцени росте кругом з-за телефона; це одне коло, яке лише збільшується */
let RB = 240;
function fields(P, X, Y, io) {
  const V = VH * (P === P1 ? STEP : STEP2);
  const { SC } = P; let top = 0;
  SC.forEach((c, i) => { const q = c.id === 'how' ? +(S > at.plus.a + 8) : i ? cl((S - (at[c.id].a - V * .66)) / (V * .62)) : 1; /* між першим екраном і кроками лежать переваги й бриф: сцени міняються під ними */ c.r = q * q * (3 - 2 * q); if (c.r >= 1) top = i; });
  const nx = SC[top + 1], r = nx ? nx.r : 0; let g = col(SC[top].id), d = null, k = 0, tx = top;
  P.hd = SC[top].id; if (r > 0) { d = col(nx.id); k = r; if (P === P1) flood = null; } else if (P === P1 && flood) { if (top) flood = null; else { d = g; g = flood.old; k = flood.k; } }
  paintBg(P.g, g); if (d) { paintBg(P.d, d); const cx = VW / 2 + X, cy = VH / 2 + Y, R = Math.hypot(Math.max(cx, VW - cx), Math.max(cy, VH + XD - cy)) * 1.03 * k; if (r > 0 && nx.q && R >= .94 * Math.hypot(Math.max(cx - nx.q[0], nx.q[2] - cx), Math.max(cy - nx.q[1], nx.q[3] - cy))) tx = top + 1; if (r > 0 && R > Math.hypot(cx - 68, cy - 38)) P.hd = nx.id; P.d.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0) scale(${(R / RB).toFixed(4)})`; P.d._z = 1; } else if (P.d._z !== 0) { P.d._z = 0; P.d.style.transform = 'scale(0)'; }
  P.tx = tx;
  SC.forEach((c, i) => {
    const on = c.r > 0 && i >= top, next = SC[i + 1]?.r || 0, z = i > top || k ? (i > top || !r ? 2 : 0) : 0; visible(c.bk, on); if (on && c.bk._z !== z) c.bk.style.zIndex = c.bk._z = z; if (on && c.bk.classList.contains('gfx')) opa(c.bk, ss(.45, 1, c.r));
    /* слова не їздять: стоять на своєму місці й міняються цілими, коли коло нового кольору їх накрило */
    const me = i === tx; if (c.id === 'hero') { if (on) { opa(c.w, io); const t = `translate3d(${(tx0 * -10).toFixed(1)}px,${((1 - io) * 60).toFixed(1)}px,0)`; if (c.w._t !== t) c.w.style.transform = c.w._t = t; } }
    else if (c.w && c.w._w !== me) { c.w._w = me; c.w.classList.toggle('on', me); }
    if (!c.fr) return; if (c.fr._w !== me) { c.fr._w = me; c.fr.classList.toggle('on', me); if (c.id === 'hero') visible(c.fr, me); }
    const fz = i === top && r > 0 ? 0 : 4; if (c.fr._z !== fz) c.fr.style.zIndex = c.fr._z = fz;
    if (c.id === 'hero' && me) { opa(c.fr, io); const t = `translate3d(0,${((1 - io) * 44).toFixed(1)}px,0)`; if (c.fr._t !== t) c.fr.style.transform = c.fr._t = t; } });
}
/* адмінка на картці: та сама, що відкриє кнопка, і про ту саму справу. знімки замовлень вантажимо, лише коли картки вже близько */
let admOn = false, admH = '';
function admCard(on) { admOn ||= !!on; if (!admOn) return; const e = $('admPic'), h = BR.sample(); if (h !== admH) { admH = h; e.innerHTML = `<div class="adv">${h}</div>`; } e.firstChild.style.transform = `scale(${(e.clientWidth / 377).toFixed(4)})`; }
/* переваги: увесь стос = один закріплений шар #pp, а картки в ньому рухає лише transform. складена картка стоїть і більше не чіпається.
   раніше кожна картка була окремим sticky, і на iPhone вони під час скролу тремтіли одна відносно одної на кілька пікселів.
   жодних змін прозорості щокадру: заголовок і корінець міняються місцями одним переходом, коли картку накрили */
const PILE = (() => {
  const C = all('.pl'), HOLD = [.2, .1, .1, .1, .1], REST = .3; let G = [], seen = '', q = -1, tab = 0, pt = 0;
  let k = ''; function pics() { const p = PALS[A.pal].k; if (k === p) return; const bg = (q, n) => { $('pile').querySelector(q).style.backgroundImage = `url(${IMG(n)})`; }; if (!k) { bg('.a1 .l', 'ex-barber0'); bg('.a1 .c', 'ex-home0'); bg('.a1 .r', 'ex-psy0'); } k = p; bg('.posts .v', p + 's'); bg('.posts .q2', p + 's'); bg('.mv .m1', p + 's'); }
  /* назва людини в малюнках: кожне місце має свою ширину й найбільший кегль */
  function word(e, n) { const q = [e.parentNode.clientWidth * (e.closest('.c') ? .82 : .8), e.closest('.c') ? 34 : Math.min(44, e.parentNode.clientHeight * .66)]; e.textContent = n; e.style.fontSize = '50px'; e.style.fontSize = Math.min(q[1], q[0] / (e.offsetWidth || 1) * 50).toFixed(1) + 'px'; }
  return {
    fresh() { pics(); const n = shown(), id = n + VW + VH; if (seen !== id) { seen = id; all('.nmx').forEach(e => word(e, n)); } admCard(); },
    past: d => G.length > 0 && d > G[G.length - 1].t - 38,
    /* яка картка під лого, коли стос їде вгору: 1 світла, 0 темна, -1 жодної */
    under(d) { for (let i = G.length; i--;) if (d > G[i].t - 39) return C[i].style.getPropertyValue('--pk').trim() === '#EEF5FF' ? 0 : 1; return -1; },
    /* довжина блоку рахується до вимірів сторінки */
    size() { const P = $('pp'), H = P.offsetHeight; let s = 0; tab = C[1].offsetTop - C[0].offsetTop; pt = VH - H; G = C.map((e, i) => { const h = e.offsetHeight; if (i) s += HOLD[i - 1] * VH + h; return { h, d: s, t: VH - h, y: null }; }); $('pile').style.height = Math.round(H + s + REST * VH) + 'px'; },
    fit() { seen = ''; const s0 = topIn($('pile'), $('plus')) + at.plus.a - G[0].t; G.forEach(g => { g.s = s0 + g.d; g.y = null; }); q = -1; this.fresh(); },
    first: () => G[0]?.s ?? 1e9,
    /* картка, що лежить на висоті v екрана: рахуємо з чисел, без вимірів */
    at(v) { if (!G.length) return ''; const top = pt + Math.max(0, G[0].s - SY) - Math.max(0, SY + VH - at.brief.a); for (let i = C.length; i--;) if (v >= top + i * tab + (G[i].y ?? 1) * (G[i].h + XD) * (i ? 1 : 0)) return (C[i]._pc ||= C[i].style.getPropertyValue('--pc').trim()); return ''; },
    stops: () => G.map(g => g.s),
    tick(on, dt) {
      if (!on || !G.length) { if (this.on) { this.on = false; q = -1; C.forEach(e => e.classList.remove('in')); } return false; } if (!this.on) { this.on = true; admCard(true); }
      q = q < 0 || calm.matches || Math.abs(SY - q) > VH ? SY : q + (SY - q) * (1 - Math.exp(-dt * 26)); if (Math.abs(SY - q) < .3) q = SY;
      { const h = $('plusH'), o = ss(6, 74, at.plus.a + h.offsetTop - SY); opa(h, o); }
      const px = devicePixelRatio || 1;
      C.forEach((e, i) => { const g = G[i], n = G[i + 1], y = i ? cl((g.s - q) / g.h) : 0, p = i ? 1 - y : cl(1 - (g.s - q) / VH), c = n ? cl(1 - (n.s - q) / n.h) : 0;
        if (g.y !== y) { g.y = y; if (i) { e.style.transform = y ? `translate3d(0,${Math.round(y * (g.h + XD) * px) / px}px,0)${calm.matches ? '' : ` rotate(${(y ** 1.4 * (i % 2 ? 5 : -5)).toFixed(2)}deg)`}` : 'translate3d(0,0,0)'; visible(e, y < 1); } }
        const cov = c > (g.cov ? .76 : .82), live = p > .5 && c < .97; if (g.cov !== cov) { g.cov = cov; e.classList.toggle('cov', cov); } if (e._in !== live || !this.was) { e._in = live; e.classList.toggle('in', live); } });
      this.was = true; return q !== SY; }
  };
})();
const pile = () => PILE.fit();
const PIN = $('pin'), PIN2 = $('pin2'), PP = $('pp');
/* Safari на iPhone щокадру зсуває sticky-шари на кілька пікселів туди-сюди, а fixed стоїть як укопаний (так само, як лого).
   тож посеред своєї ділянки шар fixed, а біля країв, де він має їхати разом зі сторінкою, знову sticky */
const nail = (e, on) => { if (e._f !== on) { e._f = on; e.classList.toggle('fx', on); } };
const wake = () => { if (!raf) { now0 = 0; raf = requestAnimationFrame(frame); } };
let homing = false;
function frame(now) {
  raf = 0; const dt = now0 ? Math.min(.05, (now - now0) / 1000) : 1 / 60; now0 = now; SY = scrollY; /* сторінку читаємо один раз, до будь-яких змін */
  /* показ першого екрана міг спинитися на магазині. поки сцену сховано за картками, вертаємо сайт */
  if (A.type && !homing && !swap && at.plus && SY > at.plus.a + 80) { homing = true; change({ type: 0 }, { fl: false, fade: true }).finally(() => homing = false); }
  const goal = cl(SY, 0, at.born.b + VH); S = calm.matches ? nearest(goal) : Math.abs(goal - S) < .3 ? goal : S + (goal - S) * (1 - Math.exp(-dt * 11));
  intro = calm.matches ? 1 : Math.min(1, intro + dt / 1.3);
  /* дрібні рівні кроки, щоб пружини йшли однаково і на 30, і на 120 кадрах */
  for (let n = Math.max(1, Math.round(dt * 240)), h = dt / n; n--;) {
    if (!held) { dv += (-drag * 26 - dv * 5.2) * h; drag += dv * h; }
    spinV += ((spinT - spin) * 27 - spinV * 10.4) * h; spin += spinV * h;
  }
  if (!held && Math.abs(drag) < .02 && Math.abs(dv) < .05) drag = dv = 0;
  if (Math.abs(spinT - spin) < .05 && Math.abs(spinV) < .6) spin = spinT = spinV = 0;
  tx0 += (px - tx0) * (1 - Math.exp(-dt * 5)); ty0 += (py - ty0) * (1 - Math.exp(-dt * 5)); if (Math.abs(px - tx0) + Math.abs(py - ty0) < .002) { tx0 = px; ty0 = py; }
  if (flood) { flood.p += dt / .8; const e = cl(flood.p); flood.k = 1 - (1 - e) ** 3; if (e >= 1) flood = null; }
  const ray = Math.round(115 + tx0 * 40 + ty0 * 18 + (drag % 360) * .4); if (ray !== lastRay) { lastRay = ray; rays.forEach(x => x.style.setProperty('--ray', ray + 'deg')); }
  const y = SY, a = y < at.plus.a + 40 || (y > at.how.a - VH - 40 && y < at.works.a + 40), pl = y > at.plus.a - VH - 40 && y < at.brief.a + 40, br = y > at.brief.a - VH - 40 && y < at.brief.a + at.brief.h + 40, b = y > at.works.a - VH - 40 && y < at.bye.a + 40;
  const sq = squeeze.tick(dt); if (a) brand(now, dt); if (b) works(now); const pm = PILE.tick(pl, dt), hid = y > at.plus.a + 60 && y < at.how.a - VH - 60; if (PIN._h !== hid) { PIN._h = hid; PIN.classList.toggle('covered', hid); }
  nail(PIN, y > at.plus.a + 80 && y < at.world.b - 160); nail(PIN2, y > at.works.a + 60 && y < at.bye.a - VH - 160); nail(PP, y > PILE.first() + 30 && y < at.brief.a - VH - 110); /* сцену під картками й брифом не видно, тож вона не займає відеокарту */
  BR.show(br); if (y > at.brief.a - VH * .45 && y < at.brief.a + VH * .5) BR.hello(); const bm = br && BR.tick(now, dt, tx0, ty0);
  theme();
  const moving = sq || bm || pm || FEST.busy || S !== goal || held || drag || dv || spinT || swap || flood || intro < 1 || lift || tx0 !== px || ty0 !== py;
  if (lateDue && !moving) late();
  /* коли нічого не рухається, на телефоні не малюється нічого. на комп'ютері телефон ледь дихає */
  if (moving || (!touch && !calm.matches && (a || b || br) && !document.hidden)) raf = requestAnimationFrame(frame);
}
const float = (now, free) => calm.matches || touch ? [0, 0, 0] : [Math.sin(now / 1700) * 1.5 * free, Math.sin(now / 1300) * 3 * free, Math.cos(now / 2100) * .8 * free];
/* частина перша: телефон із сайтом людини */
function brand(now, dt) {
  const v = sample(S, keys).v, io = 1 - (1 - intro) ** 4, [sway, bob, nod] = float(now, 1), hk = spinT ? 1 + hop * Math.sin(Math.PI * cl(1 - (spinT - spin) / 360)) : 1;
  const ry = v[4] + drag + tx0 * 8 + spin + sway - (1 - io) * 70, rx = v[3] - ty0 * 5 + nod, X = v[0] * VW, Y = v[1] * VH + bob + (1 - io) * VH * .5;
  /* новий сайт з'являється, коли телефон стоїть тилом */
  if (swap && Math.cos(ry * RAD) < -.05) { const f = swap; swap = null; f(); }
  const R = rot(rx, ry, v[5], v[2] * hk); PH1.pose(X, Y, 0, R); fields(P1, X, Y, io);
  FEST.tick(dt, P1.SC[P1.tx].id === 'world'); /* за назвою, а не за номером: 30.12 одну сцену прибрали, номер зсунувся, і салют застиг */
  /* поки людина гортає «правки», шари відходять один від одного, а щойно зупиниться, лягають на місце */
  { const V = VH * STEP, w = ss(at.look.a - V * .5, at.look.a, S) * (1 - ss(at.look.b, at.look.b + V * .3, S)), sp = calm.matches ? 0 : cl(Math.abs(S - lastS) / Math.max(dt, .004) / VH * .8) * w; lastS = S; lift += (sp - lift) * (1 - Math.exp(-dt * (sp > lift ? 5 : 4))); if (lift < .002) lift = 0; }
  layers(live(), R); opa($('bez1'), 1 - ss(.01, .12, lift)); gleam($('shine'), ry);
}
/* шари екрана лежать в одній площині. коли вони розходяться, зсув у площині дає ту саму картину, що й відстань між ними */
function layers(P, R) {
  if (!at.look) return;
  const V = VH * STEP, f = at.frame, l = at.look, p = (S - l.a) / Math.max(1, l.b - l.a), hw = at.how, sv = at.serv, wd = at.world;
  /* на кроці правок сайт уже складений: це відкритий прототип. правки з'являються одна за одною, і кожну одразу видно на сайті */
  const near = S > l.a - V * .9 && S < l.b + V * .1, cm = calm.matches, e0 = cm ? +(S >= l.a) : ss(l.a - V * .34, l.a - V * .04, S);
  hide(P.edit, !near || !e0); if (near) { opa(P.edit, e0); const c = P.edit.firstChild, t = `translate3d(0,${((1 - e0) * 4).toFixed(2)}em,0)`; if (c._t !== t) c.style.transform = c._t = t; }
  P.ed?.forEach(([e, ok], i) => { const k = cm ? e0 : ss(i ? .3 : -.12, i ? .6 : .08, p); opa(e, k); opa(ok, k); });
  hide(P.clean, !near); opa(P.clean, ss(0, .2, lift));
  /* кроки 1, 2, 4 і 5: своя сторінка заїжджає знизу */
  const come = o => ss(o.a - V * .5, o.a - V * .05, S), part = (o, i, n) => calm.matches ? 1 : ss(i / n, (i + .7) / n, (S - o.a - V * .02) / Math.max(1, (o.b - o.a) * .8));
  if (slide(P, 'info', S > hw.a - VH * .6 && S < f.a + V * .1, S > f.a ? 0 : ss(hw.a - VH * .44, hw.a - VH * .02, S))) P.vals.forEach((e, i) => opa(e, part(hw, i, P.vals.length)));
  if (slide(P, 'goal', S > f.a - V * .6 && S < l.a - V * .2, come(f) * (1 - ss(l.a - V * .6, l.a - V * .3, S)))) P.pvs?.forEach((e, i) => opa(e, calm.matches ? 1 : ss([-.12, .12, .12, .28][i], [.06, .28, .28, .44][i], (S - f.a) / V)));
  if (slide(P, 'serv', S > sv.a - V * .6 && S < wd.a + V * .1, S > wd.a ? 0 : come(sv))) P.sws.forEach(([on, knob], i) => { const k = part(sv, i, P.sws.length); opa(on, k); if (knob._k !== k) { knob._k = k; knob.style.transform = `translate3d(${(k * 2.4).toFixed(3)}em,0,0)`; } });
  if (slide(P, 'site', S > wd.a - V * .6, come(wd))) { const [ct, ln, no] = P.go, q = calm.matches ? 1 : (S - wd.a + V * .04) / Math.max(1, wd.b - wd.a), k = ss(0, .36, q), n = ss(.5, .72, q); opa(ct, ss(.2, .42, q)); opa(no, ss(0, .4, n)); if (ln._k !== k + n) { ln._k = k + n; ln.style.transform = `scaleX(${k.toFixed(4)})`; opa(ln, 1 - ss(.36, .46, q)); no.style.transform = `translate3d(0,${((1 - n) * 5).toFixed(3)}em,0)`; } }
  if (P._l !== lift) { P._l = lift; const e = lift * (WIDE.matches ? 74 : 60), D = R[0] * R[4] - R[1] * R[3], a = (R[2] * R[4] - R[5] * R[1]) / D, b = (R[0] * R[5] - R[3] * R[2]) / D; for (const [k, z] of [['pic', .8], ['clean', .8], ['type', 1.7], ['obj', 2.4], ['ui', 3.1], ['edit', 3.9]]) P[k].style.transform = lift ? `translate3d(${(a * z * e).toFixed(2)}px,${(b * z * e).toFixed(2)}px,0)` : ''; }
}
/* одна сторінка в телефоні: q = 0 стоїть під екраном, 1 = на весь екран */
function slide(P, k, near, q) { hide(P[k], !near); const c = P.pq ??= {}; if (c[k] !== q) { c[k] = q; opa(P[k], q > 0 ? 1 : 0); P[k].firstChild.style.transform = `translate3d(0,${((1 - q) * 100).toFixed(2)}%,0)`; } return near; }
const gleam = (e, ry) => opa(e, .3 + .7 * Math.abs(Math.sin((ry + 12) * RAD)));
/* частина друга: роботи. телефон тут інший, із сайтами Vohnyk і Born to */
function works(now) {
  const V = VH * STEP2, { v, id } = sample(S, keys2), a = at.lamp, b = at.born, skin = id === 'born' ? 'born' : 'lamp';
  const land = ss(a.a + V * .34, a.a + V * .56, S) * (1 - ss(a.b - V * .22, a.b - V * .06, S)), free = 1 - land, [sway, bob, nod] = float(now, free);
  const ry = v[4] + (drag + tx0 * 8) * free + sway, rx = v[3] - ty0 * 5 * free + nod, X = v[0] * VW, Y = v[1] * VH + bob;
  PH2.pose(X, Y, 0, rot(rx, ry, v[5], v[2])); fields(P2, X, Y, 1);
  { const o = 1 - ss(a.a + V * .32, a.a + V * .5, S) * (1 - ss(a.b - V * .18, a.b - V * .04, S)); PH2.fade(o); opa($('bez2'), o); opa($('shine2'), o * (.3 + .7 * Math.abs(Math.sin((ry + 12) * RAD)))); }
  opa($('s-lamp'), skin === 'lamp' ? 1 - ss(a.a + V * .18, a.a + V * .38, S) + ss(a.b - V * .12, a.b + V * .02, S) : 0); opa($('s-born'), skin === 'born' ? 1 : 0);
  /* світло виходить з екрана й стає лампою: рамка гасне, а висота меншає до справжньої панелі */
  { const e = $('glow'), t = `scaleY(${mix(1, lampR.h / PH, land).toFixed(4)})`; if (e._t !== t) e.style.transform = e._t = t; opa(e, skin === 'lamp' ? ss(a.a + V * .16, a.a + V * .4, S) * (1 - ss(a.b - V * .14, a.b, S)) : 0); }
  if (PH2.front) slab2.style.opacity = skin === 'lamp' ? 1 - ss(a.a + V * .55, a.a + V * .68, S) * (1 - ss(a.b - V * .3, a.b - V * .2, S)) : 1;
  /* Born to: людина виходить поверх сайту й переодягається */
  { const q = ss(b.a - V * .34, b.a + V * .12, S), vis = S > b.a - V * .9; hide(man, !vis); if (vis) { opa(man, ss(0, .4, q)); man.style.transform = `translate3d(${(tx0 * 16 + (drag * .12)).toFixed(1)}px,${((1 - q) * 16).toFixed(2)}%,0) scale(${(1 + .03 * (1 - q)).toFixed(4)})`; if (!teeU) setTee(Math.min(2, Math.floor(cl((S - b.a) / (b.b - b.a), 0, .999) * 3))); } }
  /* світло в кімнаті: спершу його вмикає гортання, далі повзунок */
  if (S > a.a - VH && S < a.b + VH) { if (!user) $('lvl').value = Math.round(100 * ss(a.a + V * .4, a.a + V * .95, S) * .86 * (1 - ss(a.b - V * .1, a.b + V * .1, S))); lamp(+$('lvl').value / 100); }
}
const nearest = g => (g < (at.world.b + at.works.a) / 2 ? keys : keys2).reduce((a, k) => Math.abs(k.s - g) < Math.abs(a - g) ? k.s : a, 1e9);
function lamp(v) { if (v === lastLvl) return; lastLvl = v; const st = [0, .3, .65, 1]; for (const im of [$('room').children, $('room2').children]) for (let i = 1; i < im.length; i++) opa(im[i], cl((v - st[i - 1]) / (st[i] - st[i - 1]))); $('lvl').style.setProperty('--v', v * 100 + '%'); $('lvl').style.setProperty('--gl', Math.round(v * 26) + 'px'); }
function room() { if (!LATER.on) return; const w = WIDE.matches ? 'd' : 'm', r = $('room'); if (r.dataset.w === w) return; r.dataset.w = w; r.innerHTML = $('room2').innerHTML = [0, 1, 2, 3].map(i => `<img src="${IMG(w + i)}" alt="" decoding="async">`).join(''); lastLvl = -1; }
/* усе, чого на першому екрані не видно (кімната з лампою, телефони нижче), готується по черзі вже після першої зміни кольору або щойно людина погортала */
const LATER = { on: false, T: 0, jobs: [() => { LATER.on = true; room(); redo(); }, () => PH2.init(), () => FEST.warm(), ...[0, 1, 2].map(i => () => BR.warm(i)), () => { for (const x of TEES) pic0('tee-' + x.k); }],
  run() { clearTimeout(this.T); if (!this.jobs.length) return; if (writing() || scrollY < VH * .3 && (spinT || swap || intro < 1)) { this.T = setTimeout(() => this.run(), 160); return; } this.jobs.shift()(); wake(); const n = () => this.run(); this.T = setTimeout(() => window.requestIdleCallback ? requestIdleCallback(n, { timeout: 500 }) : n(), 60); },
  soon(ms) { this.T = setTimeout(() => this.run(), ms); addEventListener('scroll', () => { if (!this.on) this.run(); }, { once: true, passive: true }); } };
const pic0 = n => { const m = new Image(); m.fetchPriority = 'low'; m.src = IMG(n); };
/* лого одне на всю сторінку й висить на місці; змінюється лише його колір, коли під ним проходить межа поля */
const HOME = document.querySelector('.home');
function logo() { const y = SY + 38, p = PALS[A.pal], id = y >= at.bye.a ? 'bye' : y >= at.works.a ? P2.hd : y >= at.how.a + XD || y < at.plus.a ? P1.hd : y >= at.brief.a ? 'brief' : PILE.under(SY - at.brief.a + VH) > 0 ? 'brief' : 'plus', c = { bye: '#E6EBF0', brief: '#0E0805', works: '#0E0805', lamp: '#fff', born: '#fff', how: p.lt, look: p.lt, serv: p.lt, plus: p.lt }[id] || p.word; const cs = id === 'lamp' || id === 'born'; if (HOME._s !== cs) { HOME._s = cs; HOME.classList.toggle('case', cs); } if (!cs && HOME._c !== c) HOME.style.color = HOME._c = c; const aw = id === 'brief' && y < at.how.a && SY > at.brief.a + 14 && SY < at.how.a - 60 || y >= at.plus.a && y < at.brief.a && PILE.past(SY - at.brief.a + VH); if (HOME._a !== aw) { HOME._a = aw; HOME.classList.toggle('away', aw); } }
/* «створити сайт» на телефоні завжди внизу екрана: на першому екрані й на перевагах. далі ховається, бо в брифі й у роботах є свої кнопки, і знову стає на своє місце на останньому кроці «як це працює».
   на картці кнопка бере колір її тексту, а напис колір самої картки, тож видно її всюди */
const DOCK = $('dock'), PKS = {}; all('.pl').forEach(e => { PKS[e.style.getPropertyValue('--pc').trim()] = e.style.getPropertyValue('--pk').trim(); });
function dock() {
  const h = innerHeight, v = h - 44, five = at.world && P1.SC[P1.tx].id === 'world' && SY > at.how.a && SY < at.world.b + 24, on = !WIDE.matches && at.brief && (five || at.brief.a - SY > h + 40); if (DOCK._on !== on) { DOCK._on = on; DOCK.classList.toggle('on', !!on); } if (!on) return;
  const p = PALS[A.pal], c = five ? p.field : SY + v < at.plus.a ? '' : under(SY + v, v), ink = five ? p.word : c && (PKS[c] || p.lt); if (DOCK._c === c + ink) return; DOCK._c = c + ink; DOCK.style.background = ink; DOCK.style.color = c;
}
/* колір рядка стану = поле сцени, що зараз угорі */
/* смуги Safari на iPhone. theme-color він уже не читає: колір бере з найближчого до краю fixed-елемента завширшки з екран,
   і тримає його, доки той елемент існує. тож угорі й унизу стоять дві невидимі смужки (фон обрізано по тексту, якого немає),
   а коли колір екрана під краєм міняється, смужка стає новою */
const EDGE = { t: null, b: null }, hand = matchMedia('(hover:none) and (pointer:coarse)');
let lastTouch = 0, lastMove = 0; for (const k of ['touchstart', 'touchmove', 'touchend']) addEventListener(k, () => { lastTouch = performance.now(); }, { passive: true, capture: true }); addEventListener('scroll', () => { lastMove = performance.now(); }, { passive: true });
function edge(k, c) { const o = EDGE[k]; if (o && o._c === c) return false; const e = document.createElement('i'); e.className = 'edge ' + k; e.setAttribute('aria-hidden', 'true'); e._c = c; e.style.backgroundColor = c; if (o) o.replaceWith(e); else document.body.append(e); EDGE[k] = e; return true; }
const now3 = P => { let id = P.SC[0].id; for (const c of P.SC) if (c.r > .97) id = c.id; return id; };
/* який колір лежить на висоті y сторінки; v = та сама точка на екрані */
function under(y, v) {
  if (y >= at.bye.a) return '#0E0805';
  if (y >= at.works.a) { const id = now3(P2); return id === 'lamp' ? (v < VH / 2 ? '#0a121e' : '#08080b') : col(id); }
  if (y >= at.how.a + XD) return col(now3(P1));
  if (y >= at.brief.a) return BR.col();
  if (y >= at.plus.a) return PILE.at(v) || col('plus');
  return col('hero');
}
let last2 = '';
function theme() {
  logo(); dock(); follow(); const bot = Math.max(VH, innerHeight) - 6; /* низ видимого екрана, а не svh: зі згорнутою панеллю Safari він нижче */ let c = under(SY + 6, 6), d = under(SY + bot, bot);
  const ch = edge('t', c); if (edge('b', d) || ch) { if (hand.matches && performance.now() - lastTouch > 600 && performance.now() - lastMove > 400 && !document.documentElement.dataset.kb && SY < VH) nudge(); }
  if (last2 !== c) { last2 = c; const m = document.querySelector('meta[name=theme-color]'), n = m.cloneNode(); n.content = c; m.replaceWith(n); root.style.background = c; }
}
/* поки сторінка стоїть, Safari смуги не перечитує: на першому екрані, де колір міняється сам, зсуваємо її на піксель і назад */
function nudge() { const y = scrollY; scrollTo(0, y + 1); requestAnimationFrame(() => requestAnimationFrame(() => { if (Math.abs(scrollY - y - 1) < .6) scrollTo(0, y); })); }
document.addEventListener('close', () => { for (const k in EDGE) if (EDGE[k]) EDGE[k]._c = ''; wake(); }, true);

/* ---------- дії ---------- */
const wait = ms => new Promise(f => setTimeout(f, ms)), frames = n => new Promise(f => { const g = () => n-- ? requestAnimationFrame(g) : f(); g(); });
const nameOf = o => String(o.name ?? '').trim() || t('ph');
/* спершу все збирається на запасному комплекті, поки нічого не рухається, а в оберті комплекти лише міняються місцями */
function prepare(o) {
  const P = spare();
  draw(P, { n: nameOf(o), type: o.type, pal: o.pal }); layers(P, rot(0, 0, 0, 1)); P.el.className += ' warm';
}
function commit(o, fl) {
  const was = PALS[A.pal].field; Object.assign(A, o);
  live().el.classList.remove('live'); cur = 1 - cur; live().el.classList.remove('warm'); live().el.classList.add('live'); live()._l = -1;
  if (fl && !calm.matches && was !== PALS[A.pal].field) flood = { old: was, p: 0, k: 0 };
  colours(); reshape(); lateDue = true;
}
let job = 0;
/* зміна палітри без оберту: телефон стоїть на місці, новий колір проступає поверх старого */
const MIX = 450; let mixing = false, mixT = 0;
function dissolve(top, from, to, done) { const x = top.animate([{ opacity: from }, { opacity: to }], { duration: MIX, easing: 'ease-in-out', fill: 'forwards' }); x.finished.catch(() => {}).then(() => { done(); x.cancel(); }); }
function mix2(n) {
  const old = live().el; root.classList.add('mix'); clearTimeout(mixT); mixT = setTimeout(() => root.classList.remove('mix'), MIX + 60); mixing = true;
  commit(n, false); const now = live().el, end = () => { old.classList.remove('under'); };
  old.classList.add('under'); if (now.compareDocumentPosition(old) & 4) dissolve(old, 1, 0, end); else dissolve(now, 0, 1, end);
  late(); mixing = false; wake();
}
async function change(o, { hold, fl = true, size = 0, fade = false } = {}) {
  const id = ++job; await Promise.all([hold, Promise.race([ready(o.pal ?? A.pal, (o.type ?? A.type) === 1), wait(900)])]);
  while (id === job && (swap || Math.abs(spinV) > 40)) await frames(1);
  if (id !== job) return false; const n = { ...A, ...o }; let r = redos; prepare(n);
  if (calm.matches) { commit(n, false); wake(); return true; }
  await frames(2); if (id !== job && !swap) return false;
  /* сторінку тим часом могли перемалювати (розмір, мова, адмінка), тоді запасний екран збираємо ще раз */
  while (r !== redos) { r = redos; prepare(n); await frames(1); if (id !== job && !swap) return false; }
  if (fade) { SETS.forEach(s => s.el.getAnimations().forEach(x => x.finish())); mix2(n); return true; }
  return new Promise(f => { hop = size; swap = () => { const same = nameOf(A) === nameOf(n); n.name = A.name; if (r !== redos) prepare(n); commit(n, fl); if (!same) rename(); f(true); }; /* назву могли дописати вже під час оберту */ spinT += 360; wake(); });
}
/* набирання: міняються лише літери, знімки лишаються на місці */
function rename() {
  const n = shown(), P = live(); P.type.querySelectorAll('.nm').forEach(b => b.dataset.n = n); fitSet(P); lateDue = true; PILE.fresh(); save(); wake();
}
const goTo = (y, smooth = true) => { if (lateDue) late(); scrollTo({ top: y, behavior: smooth && !calm.matches ? 'smooth' : 'auto' }); wake(); };
all('.step li a').forEach(e => e.addEventListener('click', x => { x.preventDefault(); stop(); const q = at[e.dataset.to]; goTo(q.a + (/frame|look/.test(e.dataset.to) ? (q.b - q.a) * .7 : VH * STEP * .08)); }));
all('.tobrief').forEach(x => x.addEventListener('click', e => toBrief(e)));
/* вгору: коротке затемнення кольором першого екрана замість прокрутки всіх сцен назад. назва, кольори й відповіді лишаються */
document.querySelector('.home').addEventListener('click', e => { e.preventDefault(); $('up').click(); });
$('up').addEventListener('click', () => veil(PALS[A.pal].field, () => 0));
document.addEventListener('change', e => { if (e.target.name === 'tees') { teeU = true; setTee(+e.target.value); } });
$('lvl').addEventListener('input', () => { user = true; wake(); });
let sx = 0, last = 0;
for (const part of [$('story'), $('works-part')]) { part.addEventListener('selectstart', e => { if (!e.target.closest?.('input,#brief,#plus')) e.preventDefault(); });
part.addEventListener('pointerdown', e => { if (e.target.closest('a,button,input,label,#brief,#plus') || calm.matches) return; held = true; sx = e.clientX; last = e.timeStamp; dv = 0; wake(); }); }
addEventListener('pointermove', e => { if (held) { const d = (e.clientX - sx) * .55, q = Math.max(1, e.timeStamp - last); drag += d; dv = mix(dv, d / q * 1000, .4); sx = e.clientX; last = e.timeStamp; } if (e.pointerType === 'mouse') { px = e.clientX / VW * 2 - 1; py = e.clientY / VH * 2 - 1; } if (held || e.pointerType === 'mouse') wake(); }, { passive: true });
for (const k of ['pointerup', 'pointercancel', 'blur']) addEventListener(k, () => { held = false; wake(); });
addEventListener('scroll', wake, { passive: true }); document.addEventListener('visibilitychange', wake);

/* перший екран живе сам: за таймером телефон обертається, міняються колір і дизайн, а напис лишається той самий.
   щойно людина гортає далі, лишається те, що є.
   поки вона пише, тягне телефон, таймер мовчить */
const DEMO = [[0, 3], [1, 1], [0, 2], [0, 4], [0, 0]], EVERY = () => WIDE.matches ? 2600 : 3600; /* [тип, палітра] */
let di = 0, timer = 0;
function turn(ms = EVERY()) { clearTimeout(timer); if (!calm.matches) timer = setTimeout(tick, ms); }
function stop() { if (!swap) job++; turn(); }
function tick() {
  turn(); if (document.hidden || held || swap || picked.pal || scrollY > VH * .08) return;
  let d = DEMO[di++ % DEMO.length]; if (d[1] === A.pal) d = DEMO[di++ % DEMO.length]; change({ type: d[0], pal: d[1] });
}

function setLang(l) { L = l; root.lang = l; all('[data-t]').forEach(e => e.textContent = t(e.dataset.t)); all('[data-p]').forEach(e => e.placeholder = t(e.dataset.p)); all('[data-a]').forEach(e => e.setAttribute('aria-label', t(e.dataset.a))); $('l-uk').setAttribute('aria-pressed', l === 'uk'); $('l-en').setAttribute('aria-pressed', l === 'en'); controls(); redo(true); }
$('l-uk').addEventListener('click', () => setLang('uk')); $('l-en').addEventListener('click', () => setLang('en'));
/* нова версія сторінки не має стирати набране */
function save() { window.claude?.hot?.snapshot?.(() => ({ ...A, L, picked, brief: BR.state() })); }
/* повна розкладка: старт, розмір, мова, шрифти */
let redos = 0;
/* людина пише в полі: важке й повне перемалювання чекає, поки вона закінчить, інакше поле зникає під пальцями разом із клавіатурою.
   ще 0,7 с після цього не чіпаємо, щоб клавіатура встигла сховатись, а форма вернутись на місце */
let wrote = -1e4; const FLD = '#bq input:not([type=radio]):not([type=checkbox]):not([type=file]),#bq textarea', writing = () => !!document.activeElement?.matches?.(FLD) || performance.now() - wrote < 700;
addEventListener('focusout', e => { if (e.target.matches?.(FLD)) wrote = performance.now(); });
let fontT = 0; const refit = () => { clearTimeout(fontT); fontT = setTimeout(() => { if (spinT || swap || mixing || writing()) return refit(); if (LATER.on || PALS[A.pal].f !== 'calm') redo(); }, 120); };
/* lang: змінились слова, тож форму збираємо наново навіть під час набору */
function redo(lang) {
  redos++;
  VW = (root.clientWidth - AW); VH = $('b-hero').offsetHeight; XD = $('pin').offsetHeight - VH; const w = WIDE.matches; U = w ? Math.min(VH * .84 / BH, VW * .3 / BW) : Math.min(VH * .7 / BH, VW * .7 / BW); root.style.setProperty('--u', U + 'px'); root.style.setProperty('--un', U); RB = w ? 480 : 240; root.style.setProperty('--rb', RB + 'px');
  PH1.size(U, w ? 1.1 : 1, VW, VH); PH2.size(U, 1, VW, VH); 
  prepare(A); commit(A, false); fitWords(); measure(); late(); lateDue = false; if (!lang && writing()) { BR.resize(true); refit(); } else BR.resize(); for (const e of [...P1.SC, ...P2.SC]) for (const x of [e.w, e.fr]) if (x) x._t = ''; wake();
}
/* блоки стоять за 100svh. Safari на iPhone інколи віддає замість нього висоту всього екрана (30.12.2026, його знімки: блок 912 за видимих 746), і низ блока ховається під панель.
   svh не може бути більшим за видиме вікно: якщо більший, беремо справжню висоту. найменшу з бачених, щоб сцена не стрибала разом із панеллю Safari */
const vhProbe = document.createElement('i'); vhProbe.style.cssText = 'position:absolute;left:0;top:0;width:0;height:var(--svh);visibility:hidden;pointer-events:none'; document.body.append(vhProbe);
let lowW = 0, lowH = 1e5, topH = 0, kbT = -1e9; const typing = () => !!document.activeElement?.matches?.('input:not([type=radio]):not([type=checkbox]):not([type=range]),textarea');
function trueVH() {
  const css = vhProbe.offsetHeight, v = visualViewport, w = innerWidth; if (typing() || v && Math.abs(v.scale - 1) > .01) return; if (w !== lowW) { lowW = w; lowH = 1e5; topH = 0; }
  const see = Math.floor(Math.min(innerHeight, v ? v.height : 1e5)); if (see > 200) {
    /* клавіатура теж зменшує видиме вікно, але це не висота екрана: вона ще з'їжджає після поля, а поле буває й у чужому сайті всередині сторінки (iframe).
       тож 3 с після поля меншого не записуємо, а меншого за найбільше на понад 200 не записуємо ніколи: смуги Safari стільки не займають */
    topH = Math.max(topH, see); if (lowH < topH - 200) lowH = topH; if (see >= topH - 200 && (see >= lowH || performance.now() - kbT > 3000)) lowH = Math.min(lowH, see);
  }
  const bad = css > lowH + 2, h = bad ? lowH + 'px' : ''; if (root.style.getPropertyValue('--vh') === h) return;
  if (bad) { root.style.setProperty('--vh', h); root.style.setProperty('--xd', Math.max(64, Math.min(160, screen.height - lowH)) + 'px'); } else { root.style.removeProperty('--vh'); root.style.removeProperty('--xd'); }
}
trueVH();
document.addEventListener('focusout', e => { if (e.target.matches?.('input,textarea')) { kbT = performance.now(); setTimeout(onSize, 3200); } });
let w0 = 0, h0 = 0; const onSize = () => { trueVH(); const w = (root.clientWidth - AW), h = $('b-hero').offsetHeight; if (w === w0 && Math.abs(h - h0) < 2) return; const same = w === w0, y0 = scrollY, v0 = VH; let id = null; if (same && y0 > v0 * .5) for (const k of [...ORDER, 'plus', 'brief', 'bye']) if (at[k] && at[k].a <= y0 + 1 && (!id || at[k].a > at[id].a)) id = k; const part = id && (y0 - at[id].a) / v0;
  w0 = w; h0 = h; room(); redo(); if (id && at[id]) scrollTo({ top: at[id].a + part * VH, behavior: 'instant' }); };
/* друга стежка: бриф і три макети, див. brief.js */
/* після клавіатури бриф вертається рівно на своє місце */
if (window.KB) KB.done = k => { if (k === 'brief' && at.brief && at.brief.h < VH * 1.2 /* довгий список справ лишаємо там, де людина його спинила */ && Math.abs(scrollY - at.brief.a - 1) > 3 && Math.abs(scrollY - at.brief.a) < (KB.slid ? VH * .8 : 140)) goTo(at.brief.a + 1); };
const BR = window.makeBrief({ ADMV: ADM, O, $, esc, two, calm, WIDE, IMG, Phone, rot, em, bx, fitSet, touch, total, usd, pg, roll, count, countSet, wake, vh: () => VH, keep: () => { last1 = ''; save(); ends(); wake(); }, sized: () => { if (at.brief && Math.abs($('brief').offsetHeight - at.brief.h) > 1) measure(); }, align: () => { if (at.brief && Math.abs(scrollY - at.brief.a - 1) > 3) goTo(at.brief.a + 1); } });
$('admSee').addEventListener('click', () => BR.board(() => $('admSee').focus({ preventScroll: true })));
for (const k of ['alt', 'dock', 'go5']) $(k).addEventListener('click', e => toBrief(e));
/* адмінка: змінює слова, ціни й кольори в живих списках, а тут сторінка перемальовується під них */
const SHOT = { 'o.picV': 'phone-vohnyk', 'o.picB': 'phone-born' }, LNK = [['#f-lamp .go a', 'urlV'], ['#f-born .go a', 'urlB'], ['#f-born .go a:nth-child(2)', 'urlS']];
function outfit() {
  root.style.setProperty('--in1', O.in1); LNK.forEach(([q, k]) => { document.querySelector(q).href = O[k]; });
  [['#s-lamp img', 'picV'], ['#s-born img', 'picB']].forEach(([q, k]) => { const e = document.querySelector(q), u = O[k] ? '/_blob/' + O[k] : IMG(SHOT['o.' + k]); if (e.getAttribute('src') !== u) e.src = u; });
}
const AD = window.makeAdmin?.({ UK, EN, PALS, O, SHA, edit: BR.edit, pic: k => IMG(SHOT[k]), now: () => L, lang: l => { if (l !== L) setLang(l); }, render: () => { outfit(); setLang(L); ends(); },
  setW: w => { if (AW === w) return; AW = w; root.style.setProperty('--aw', w + 'px'); onSize(); },
  show: (id, i) => { stop(); if (id === 'brief') { goTo(at.brief.a + 1); BR.peek(i); return; } if (id === 'sh' || id === 'pal') { goTo(0); picked.pal = true; change({ pal: i }, { fade: true }); return; } if (id === 'bye') { goTo(at.bye.a); return; } goTo(id === 'hero' ? 0 : at[id].a + VH * (id === 'lamp' ? .5 : id === 'born' ? .4 : .08)); } });
function boot(d) {
  if (d && typeof d.pal === 'number') { Object.assign(A, { name: '' /* назву бренду ніде не питаємо, тож і збережену колись не показуємо */, type: d.type === 1 ? 1 : 0, pal: d.pal | 0 }); picked = { ...d.picked }; if (d.L === 'en') L = 'en'; BR.load(d.brief); }
  outfit(); room(); setLang(L); setTee(0, 1); AD?.boot(); w0 = (root.clientWidth - AW); h0 = VH; S = scrollY; addEventListener('resize', onSize); addEventListener('resize', () => wake()); if (window.visualViewport) visualViewport.addEventListener('resize', onSize);
  ['pageshow', 'visibilitychange', 'focusout', 'scrollend'].forEach(n => document.addEventListener(n, () => setTimeout(onSize, 600))); addEventListener('pageshow', onSize); [300, 1200, 3000].forEach(t => setTimeout(onSize, t));
  /* шрифти не тримають першого екрана: він стоїть на системному, а решта підлаштується, коли вони прийдуть */
  const css = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400..700&family=Oswald:wght@700&family=Playfair+Display:wght@500&display=swap' });
  css.onload = () => Promise.all(['700 40px Oswald', '500 40px "Playfair Display"', '600 40px Inter'].map(f => document.fonts?.load(f, 'абвabc').catch(() => {}))).then(refit); document.head.append(css); document.fonts?.addEventListener?.('loadingdone', refit);
  /* сайт виходить на сцену, щойно готові його три знімки. знімки першої зміни вантажимо одразу за ними */
  Promise.race([ready(A.pal, A.type === 1), wait(2500)]).then(() => { redo(); PH1.show(true); PH2.show(true); turn(WIDE.matches ? 800 : 1800); LATER.soon(2600); (async () => { await ready(DEMO[0][1]); for (const [ty, p] of DEMO) await ready(p, ty === 1); await wait(2500); for (let i = 0; i < 6; i++) await ready(i, true); })(); });
}
if (window.IMGS) all('#slab2 img').forEach(e => { const n = e.getAttribute('src')?.match(/([\w-]+)\.webp$/)?.[1]; if (n && IMGS[n]) e.src = IMGS[n]; });
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);
}
