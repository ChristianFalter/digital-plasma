/* друга стежка: бриф із шести запитань, три макети під бренд і вибір, що далі.
   на сайті заявка йде через send.js, гроші сторінка не бере: рахунок студія надсилає сама.
   makeBrief(X) отримує від app.js спільні речі: палітри, клас Phone, помічники екрана. стан B = відповіді людини */
window.makeBrief = X => {
const { O, $, cl, ss, esc, two, calm, WIDE, PALS, TYPES, IMG, Phone, rot, em, bx, tx, tr, nm, bar, cta, fitSet, BAG, USER, touch } = X;
const PW = 420, PH = 912, BW = 451, BH = 943;

/* ---------- що питаємо ---------- */
const CATS = [
  { k: 'wear', uk: 'одяг', en: 'clothes', tg: ['одяг, який хочеться носити', 'clothes you want to wear'], it: [['футболка', 't-shirt', '1 200'], ['кепка', 'cap', '780'], ['сумка', 'bag', '950']] },
  { k: 'care', uk: 'косметика', en: 'skincare', tg: ['простий догляд на щодень', 'simple care for every day'], it: [['сироватка', 'serum', '890'], ['крем', 'cream', '640'], ['бальзам', 'balm', '420']] },
  { k: 'food', uk: 'їжа', en: 'food', tg: ['смаки, до яких повертаються', 'flavours worth coming back to'], it: [['кава', 'coffee', '380'], ['мед', 'honey', '260'], ['сироп', 'syrup', '240']] },
  { k: 'gem', uk: 'прикраси', en: 'jewellery', tg: ['прикраси, які не хочеться знімати', 'jewellery you never take off'], it: [['каблучка', 'ring', '2 400'], ['сережки', 'earrings', '1 800'], ['підвіска', 'pendant', '2 100']] },
  { k: 'home', uk: 'для дому', en: 'for home', tg: ['речі, з якими вдома затишно', 'things that make a home'], it: [['ваза', 'vase', '1 200'], ['чашка', 'cup', '480'], ['свічка', 'candle', '560']] },
  { k: 'serv', uk: 'послуги', en: 'services', tg: ['від першої розмови до результату', 'from the first talk to the result'], it: [['консультація', 'advice', ''], ['проєкт', 'project', ''], ['супровід', 'support', '']] }
];
/* p, f = палітра й шрифт для кожного з трьох макетів */
const MOODS = [
  { uk: 'спокійний', en: 'calm', p: [1, 4, 5], f: ['calm', 'book', 'calm'] }, { uk: 'сміливий', en: 'bold', p: [2, 3, 0], f: ['loud', 'calm', 'loud'] },
  { uk: 'теплий', en: 'warm', p: [0, 2, 1], f: ['calm', 'book', 'loud'] }, { uk: 'ніжний', en: 'tender', p: [5, 0, 2], f: ['book', 'calm', 'book'] }
];
const GOALS = [
  { k: 'buy', uk: 'купити онлайн', en: 'buy online', c: ['купити', 'buy now'], h: ['популярне', 'popular'] }, { k: 'lead', uk: 'залишити заявку', en: 'send a request', c: ['залишити заявку', 'send a request'], h: ['розкажіть про задачу', 'tell us what you need'] },
  { k: 'book', uk: 'записатися на час', en: 'book a time', c: ['записатися', 'book a time'], h: ['оберіть час', 'pick a time'] }, { k: 'news', uk: 'дізнатися про новинку', en: 'hear about a launch', c: ['дізнатися першими', 'be the first to know'], h: ['скоро', 'coming soon'] }
];
const HAVE = [['логотип', 'a logo'], ['фото', 'photos'], ['тексти', 'texts'], ['домен', 'a domain'], ['старий сайт', 'an old site'], ['поки нічого', 'nothing yet']];
const MONEY = [['менше $1 200', 'under $1,200'], ['до $2 500', 'up to $2,500'], ['$2 500', '$2,500'], ['більше, потрібне своє рішення', 'more, we need our own solution'], ['ще не знаю', 'not sure yet']];
const ADM = [['ми самі, з адмінкою', 'we will, with an admin panel'], ['рідко, без адмінки', 'rarely, no admin panel'], ['ще не знаю', 'not sure yet']];
const LAYS = [
  { uk: 'плакат', en: 'poster', d: ['одна сцена на весь екран і коротке слово.', 'one scene fills the screen, with a short word.'] },
  { uk: 'вітрина', en: 'showcase', d: ['товар, вибір і кошик. для тих, хто прийшов купити.', 'product, choice and cart. for people who came to buy.'] },
  { uk: 'розповідь', en: 'story', d: ['спершу думка, потім запис. для бренду, якому є що сказати.', 'the idea first, then the booking. for a brand with something to say.'] }
];
/* слова запитань. власник міняє їх в адмінці, новий рядок = перенос у заголовку */
const BT = { b1h: ['як називається ваш бренд?', 'what is your brand called?'], b1p: ['сім запитань, і ви одразу бачите три різні сайти під ваш бренд. ще немає назви? просто йдіть далі.', 'seven questions, and you see three different sites for your brand right away. no name yet? just go on.'],
  b2h: ['що ви продаєте?', 'what do you sell?'], b3h: ['який настрій вам ближчий?', 'which mood feels right?'], b4h: ['що людина має зробити на сайті?', 'what should people do on the site?'],
  b4p: ['можна обрати кілька.', 'choose as many as you like.'], b5h: ['що у вас уже є?', 'what do you already have?'], b5p: ['можна обрати кілька.', 'choose as many as you like.'], b6h: ['хто мінятиме тексти й ціни на сайті?', 'who will change texts and prices on the site?'], b6p: ['в адмінці це робиться без розробника.', 'with an admin panel you do it without a developer.'], b7h: ['який бюджет плануєте?', 'what budget do you have in mind?'], b8h: ['який тип сайту?', 'which type of site?'], b8n: ['ще не знаю', 'not sure yet'] };
const bt = k => t2(BT[k]).replace(/\n+/g, '<br>');
const B = { step: 0, name: '', what: -1, own: '', mood: -1, goal: -1, goals: [], have: [], adm: -1, money: -1, pick: 0, unsure: false, way: '', sent: false };
/* дій на сайті може бути кілька: goals стоять у порядку вибору, головна кнопка бере першу. «купити» будь-де в наборі = магазин */
const buy = () => B.goals.includes(0), goals = a => { B.goals = a; B.goal = a.length ? a[0] : -1; };
/* людина описала своє словами й не вибрала картку: замість чужих товарів стоять порожні рамки під її фото */
const OWN = { k: 'own', tg: ['', ''], it: [1, 2, 3].map(j => [`позиція ${j}`, `item ${j}`, '']) }, C = i => i === CATS.length ? OWN : CATS[i], cat = () => B.what >= 0 ? B.what : B.own.trim() ? CATS.length : -1;
document.head.append(Object.assign(document.createElement('style'), { textContent: [0, 1, 2].map(j => `.o-own${j}{--sh:none;--im:url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect x="18" y="18" width="64" height="64" rx="13" fill="#e9e9e9"/><path d="M18 69l${[17, 22, 14][j]}-${[18, 24, 15][j]} 14 14 ${[12, 9, 15][j]}-12 21 19V69a13 13 0 0 1-13 13H31a13 13 0 0 1-13-13z" fill="#a9a9a9"/><circle cx="${[62, 34, 60][j]}" cy="36" r="7" fill="#fff"/></svg>`)}")}`).join('') }));
/* «сайт сьогодні»: власні тексти, товари, контакти й адреса. живуть лише в пам'яті сторінки, у збережений стан не йдуть */
const S = { say: null, about: '', it: [{}, {}, {}], cat: -1, tel: '', mail: '', ig: '', dom: -1, url: '', seen: false, open: false, to: '' };
const itn = j => S.it[j].n ?? t2(C(cat()).it[j]), itp = j => S.it[j].p ?? (buy() ? C(cat()).it[j][2] : ''), cur = p => /^[\d\s.,]+$/.test(p) ? p + ' ₴' : p, say = () => S.say ?? (B.own.trim() || t2(C(cat()).tg));
/* на першому екрані сайту стоїть своє фото людини, щойно воно є */
const hj = i => { const j = B.step ? S.it.findIndex(g => g.img) : -1; return j < 0 ? i : j; };
/* готові сайти з templates/: ex/meta.js має їхні назви, слова й кольори, img/ex-* їхні екрани. порядок = порядок LAYS */
const EX = window.EXM, KIND = [['барбершоп', 'a barbershop'], ['магазин кераміки', 'a pottery shop'], ['психолог', 'a therapist']], TONE = [[['#12307f', '#f4ead8'], ['#cf6a26', '#0a1536'], ['#ffffff', '#12307f']], [['#1f4a3c', '#fff3e6'], ['#f2c14b', '#24100a'], ['#e9b7c4', '#24100a']], [['#2f1f45', '#fbf7ff'], ['#d8431d', '#ffffff'], ['#fbf7ff', '#2f1f45']]];
/* найближчий із трьох: товари → магазин, розмова й порада → психолог, решта послуг → запис до майстра */
const TALK = /псих|терап|консульт|коуч|юрист|адвокат|бухг|нотар|курс|навч|викла|репет|тренер|лікар|law|therap|coach|consult|tutor|course/i, near = () => { const c = cat(), w = B.own.toLowerCase(); return c >= 0 && c < 5 ? 1 : TALK.test(w) ? 2 : c === CATS.length && buy() ? 1 : 0; };
const exact = () => B.pick === 1 ? B.what === 4 : B.pick ? /псих|терап/i.test(B.own) : /барбер|стриж|перукар/i.test(B.own);
const ours = () => two('сцену й картинки під вашу справу зробимо ми.', 'we make the scene and the pictures for your business.');
const N = 7, sec = $('brief'), form = $('bform'), q = $('bq'), nav = $('bnav'), zone = $('bzone'), stage = $('trio'), cnt = $('bcount'), t2 = a => two(a[0], a[1]);
/* знімки товарів: сірі, колір бренду накладає CSS. вони вшиті в goods.css (робить build.py), бо маску із зовнішнього файлу браузер може не дати */
document.head.append(window.IMGS ? Object.assign(document.createElement('style'), { textContent: CATS.flatMap(c => [0, 1, 2].map(i => `.o-${c.k}${i}{--im:url("${IMG(c.k + i)}");--sh:url("${IMG(c.k + i + 's')}")}`)).join('') }) : Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'goods.css?v=e304ecd9' }));
const ob = (c, i, x, y, w, t) => B.step && S.it[i]?.img ? `<i class="foto v${i}" data-v="${S.it[i].v}" style="${bx(x + w * .06, y + w * .06, w * .88, w * .88)}"></i>` : `<i class="ob o-${C(c).k}${i}" style="${bx(x, y, w, w)};--c:${t}"><i class="os"></i><i class="oc"></i></i>`;

/* ---------- що радимо ---------- */
/* тип сайту з мети й бюджету. ціни ті самі, що в конструкторі */
const kind = () => B.money === 3 ? 2 : buy() && B.money !== 1 && B.money !== 0 ? 1 : 0;
/* аванс, на початку 30% (рішення Крестяна, 27.12.2026) */
const adv = () => O.part / 100;
const cost = (i, k = 1, bare) => { const T = TYPES[i], f = String(Math.round((T.n + (i || bare || !extra() ? 0 : O.admN || 0)) * k)).replace(/\B(?=(\d{3})+$)/, two('\u00a0', ',')); return T.n ? '$' + f : two('ціна індивідуальна', 'price on request'); };
/* адмінка до лендінгу = окрема опція, її ціна додається до лендінгу */
const extra = () => !kind() && B.adm === 0;
const deal = () => { const k = kind(), T = TYPES[k]; return two(T.uk, T.en) + (extra() && O.admN ? two(' з адмінкою', ' with an admin panel') : '') + ', ' + cost(k) + (extra() && !O.admN ? two(', адмінка окремо', ', admin panel extra') : ''); };
const title = () => B.name.trim() || two('ваш бренд', 'your brand');

/* ---------- екран макета ---------- */
/* запитання 2–7: частини з'являються з відповідями, до них на їхньому місці стоїть структура. вхід і все після брифу показують готові сайти, shown() */
const wb = (x, y, w, h, o = .14) => `<i style="${bx(x, y, w, h)};border-radius:${em(Math.min(12, h / 2))};background:color-mix(in srgb,var(--fg) ${o * 100}%,transparent)"></i>`;
const cross = (x, y, w, h, r = 24) => `<svg class="cr" style="${bx(x, y, w, h)}" viewBox="0 0 ${w} ${h}"><rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r}"/><path d="M8 8L${w - 8} ${h - 8}M${w - 8} 8L8 ${h - 8}"/></svg>`;
const wrap = (s, x, y, w, c, st = '') => `<u class="wr ${c}" style="left:${em(x)};top:${em(y)};width:${em(w)};${st}"><span class="t">${s}</span></u>`;
function look(i) { /* кольори макета i */
  if (B.mood < 0) return { f: 'calm', bg: ['#fff', '#fff', '#fff'][i], fg: '#0E0805', ac: '#0E0805', on: '#fff', box: '#EEF1F4', o: '#eef1f4', s2: ['#EEF1F4', '#0E0805'], raw: 1 };
  const m = MOODS[B.mood], c = B.pal ?? -1, k = buy() ? 1 : 0, rest = m.p.filter(x => x !== c), p = PALS[c < 0 ? m.p[i] : i === k ? c : rest[i > k ? i - 1 : i]], f = m.f[i]; /* колір із конструктора дістається макету, який радимо */
  return shade(i, p, f);
}
function shade(i, p, f) {
  if (i === 0) return { f, bg: p.field, fg: p.word, ac: p.word, on: p.field, box: p.lt, o: p.k === 'chalk' ? '#c9bfae' : p.bg, s2: [p.dk, p.lt, p.field, p.dk] };
  if (i === 1) return { f, bg: p.lt, fg: p.dk, ac: p.mid, on: p.lt, box: p.field, o: p.mid, s2: [p.field, p.word, p.word, p.field] };
  return { f, bg: p.dk, fg: p.lt, ac: p.field, on: p.word, box: `color-mix(in srgb,${p.lt} 10%,${p.dk})`, o: p.field, s2: [p.lt, p.dk, p.dk, p.lt] };
}
const btn = (s, s2 = '') => s2 ? cta(s, 'left:2.4em;right:auto;width:18.2em').replace('t17', 't15') + cta(s2, 'left:auto;right:2.4em;width:18.2em').replace('"cta mid', '"cta mid two').replace('t17', 't15') : s ? cta(s) : `<i class="cta no" style="left:2.4em;right:2.4em;bottom:3.2em;height:5.6em"></i>`;
/* екран готового сайту: знімок шаблону, а назва бренду й перша фраза живі. e = міра: 1em телефона = 10, сайт знято на ширині 400 */
const px = v => (v * .105).toFixed(2) + 'em', H1 = [106, 52.6, 65];
function shown(i) {
  const m = EX[i], c = m.css, nmy = B.step ? B.name.trim() : B.name.trim() || X.name(), hc = c.hc || c.paper, own = B.step ? (S.say ?? B.own).trim() : '', pic = j => `background:${c.wall} url(${IMG('ex-' + m.k + j)}) 50%/100% 100%`;
  const hd = (col, sh) => `<b class="exn" style="color:${col};font-size:${px(20 * (c.fsl || 1))}">${nmy ? '' : `<svg viewBox="0 0 24 24" fill="currentColor">${m.mark}</svg>`}<span>${esc(nmy || m.name)}</span></b>`;
  const hero = `<div class="exh" style="color:${hc}"><b style="font-size:${px(H1[i])}">${esc(m.h).replace(/\n/g, '<br>')}</b><p ${own ? 'class="own"' : ''}>${esc(own || (nmy && i === 2 ? 'психологічна практика. потягніть за кінець нитки.' : m.p))}</p></div>`;
  const sc = (j, st, x) => `<div class="sc ex ex-${m.k}" style="top:${j * 91.2}em;${st};--fd:${c.fd.replace(/"/g, "'")};--fw:${c.fw};--ls:${c.ls};--lh:${c.lh};--bf:${c.fb || 'Onest'}">${x}</div>`;
  const ask = hd(c.paper), mt = hd(i ? hc : '#fff'), T3 = TONE[i];
  const goods = () => hd(c.on) + `<b class="exg" style="font-size:${px(28 * (c.fs3 || 1))}">${what()}</b><div class="exc">${[0, 1, 2].map(j => `<div style="--k:${T3[j][0]};color:${T3[j][1]}">${S.it[j].img ? `<i class="foto v${j}" data-v="${S.it[j].v}"></i>` : `<i class="ob o-${C(cat()).k}${j}" style="--c:${T3[j][1]}"><i class="oc"></i></i>`}<b>${esc(itn(j))}</b><span>${itp(j) ? esc(cur(itp(j))) : ''}</span></div>`).join('')}<p>${[S.tel, S.mail, S.ig].filter(x => x.trim()).map(esc).join('<br>')}</p></div>`;
  return `<div class="pg">${sc(0, pic(0), hd(hc) + hero)}${!B.step ? '' : B.step > 11 && B.step < 19 ? sc(1, 'background:' + c.ac + ';color:' + c.on, goods()) : sc(1, pic(1), mt)}${!B.step ? '' : B.step === 11 ? `<div class="sc" style="--bg:${c.deep};--fg:${c.paper};top:182.4em">${closed()}</div>` : sc(2, pic(2), ask)}</div>`;
}
const what = () => cat() === 5 ? two('послуги', 'services') : cat() === CATS.length ? two('каталог', 'catalogue') : two('товари', 'products');
/* екрани прикладів вантажимо не з відкриттям сторінки, а коли бриф уже близько або сторінка вже спокійна */
let warm = false; const heat = () => { if (!warm) { warm = true; if (ready) paint(true); } }; addEventListener('load', () => setTimeout(heat, 3500));
/* сам живий приклад тягнемо в кеш наперед, щойно зрозуміло, який із трьох підходить. решту не чіпаємо */
const got = {}; function fetch1(i) { const m = EX[i]; if (got[i] || window.EXU) return; got[i] = true; for (const u of m.pre) fetch('ex/' + u, { priority: 'low' }).catch(() => {}); }
function face(i) {
  if (!B.step || B.step > N) return warm ? shown(i) : '<div class="pg"></div>';
  const k = look(i), n = esc(title()), W = cat(), G = B.goal, tg = W >= 0 && (S.say || B.own).trim() ? esc((S.say || B.own).trim()) : W >= 0 ? t2(C(W).tg) : '', item = j => esc(itn(j)), pr = j => itp(j) ? esc(cur(itp(j))) : '', go = G >= 0 ? t2(GOALS[G].c) : '', go2 = B.goals.length > 1 ? t2(GOALS[B.goals[1]].c) : '', head = bar(G === 0 || G < 0 ? BAG : '');
  let a = '';
  if (i === 0) {
    a = (W < 0 ? cross(24, 420, 372, 380) : ob(W, hj(0), -34, 352, 488, k.o)) + head + (n ? nm(n, 372, k.f === 'loud' ? 190 : 210, { t: 124 }) : wb(24, 128, 372, 92) + wb(24, 232, 240, 92)) + (tg ? wrap(tg, 24, 352, 300, 't17 under') : wb(24, 344, 190, 12)) + btn(go, go2);
  } else if (i === 1) {
    const w = 118, y = 580;
    a = `<i style="${bx(24, 124, 372, 356)};border-radius:18.6em 18.6em 2.4em 2.4em;background:${k.box};overflow:hidden">${W < 0 ? '' : ob(W, hj(1), 26, 34, 320, k.o)}</i>` + (W < 0 ? cross(84, 190, 252, 252) : '') + head
      + (n ? nm(n, 230, 40, { t: 70 }, 'c mini') : wb(150, 84, 120, 16)) + (tg ? wrap(tg, 24, 496, 372, 't24', 'text-align:center') : wb(80, 506, 260, 14) + wb(130, 532, 160, 14))
      + [0, 1, 2].map(j => { const x = 24 + j * (w + 9); return `<i class="card" style="${bx(x, y, w, w + 60)};--cr:1.6em">${W < 0 ? '' : ob(W, j, 7, 4, 104, k.o)}</i>` + (W < 0 ? wb(x + 12, y + 128, 60, 10) + wb(x + 12, y + 148, 38, 10) : tx(item(j), x + 12, y + (pr(j) ? 118 : 128), 't15') + (pr(j) ? tx(pr(j), x + 12, y + 140, 't15', 'opacity:.72') : '')); }).join('') + btn(go, go2);
  } else {
    a = (W < 0 ? cross(110, 124, 310, 330) : `<i style="${bx(150, 96, 420, 420)};border-radius:50%;background:${k.box}"></i>` + ob(W, hj(2), 74, 84, 440, k.o)) + `<i style="${bx(0, 440, 420, 220)};background:linear-gradient(0deg,var(--bg) 46%,transparent)"></i>` + (n ? nm(n, 220, 44, { t: 68 }) : wb(24, 82, 130, 18)) + `<i class="bar" style="${bx(24, 68, 372, 44)}"><svg viewBox="0 0 24 24" style="right:0"><path d="M5 8h18M12 16h11"/></svg></i>`
      + (tg ? nm(tg, 372, 190, { b: 668 }) : wb(24, 508, 372, 40) + wb(24, 560, 330, 40) + wb(24, 612, 200, 40))
      + (W < 0 ? wb(24, 704, 372, 2) + wb(24, 756, 372, 2) : [0, 1].map(j => `<i style="${bx(24, 692 + j * 56, 372, 1)};background:currentColor;opacity:.24"></i>` + tx(item(j), 24, 708 + j * 56, 't17') + (pr(j) ? tr(pr(j), 24, 708 + j * 56, 't17', 'opacity:.72') : `<svg class="ar" viewBox="0 0 24 24" style="${bx(372, 708 + j * 56, 24, 24)}"><path d="M4 12h16M14 6l6 6-6 6"/></svg>`)).join('')) + btn(go, go2);
  }
  const v = (q, x = '') => `--bg:${q[0]};--fg:${q[1]};--ac:${q[2] || q[1]};--on:${q[3] || q[0]};${x}`;
  return `<div class="pg f-${k.f}"><div class="sc" style="${v([k.bg, k.fg, k.ac, k.on])}">${a}</div></div>`;
}
/* решта сторінки закрита: у прототипі її видно лише обрисами */
const closed = () => [0, 1, 2].map(j => `<i style="${bx(24, 24 + j * 296, 372, 280)};border-radius:2.4em;background:color-mix(in srgb,var(--fg) 8%,transparent)"></i>` + (j ? wb(48, 226 + j * 296, 190, 14, .12) + wb(48, 252 + j * 296, 120, 12, .12) : '')).join('')
  + `<i class="lock"><svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="3"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></i>` + wrap(two('решта розділів відкриється після старту', 'the other sections open once we start'), 54, 178, 312, 't24', 'text-align:center');

/* ---------- три телефони ---------- */
const T = [0, 1, 2].map(i => { const e = document.createElement('div'); e.className = 'slab tr'; e.innerHTML = '<div class="ly scr"></div><div class="bez"></div><div class="ly shine"></div>'; stage.append(e); const p = new Phone(e); p.init(); return { p, e, scr: e.firstChild, v: null, g: [0, 0, 1, 0, 0, 0, 1], kick: 0, kv: 0, spin: 0, sv: 0, st: 0, wait: 0, h: '' }; });
const live = Object.assign(document.createElement('button'), { id: 'b-live', type: 'button', hidden: true }); stage.append(live); live.addEventListener('click', () => look1());
let U3 = .4, W3 = 1, H3 = 1, Z = null, part = 0, tilt = 0, on = false, ready = false;
function paint(first) {
  T.forEach((t, i) => { const h = face(i); if (h === t.h && !first) return; t.h = h; const old = t.scr.querySelectorAll('.pg'); t.scr.insertAdjacentHTML('beforeend', h); const e = t.scr.lastElementChild; e.style.transform = `translate3d(0,${i === B.pick ? -part * 91.2 : 0}em,0)`; fitSet({ type: e }, U3); e.querySelectorAll('.t34.hd').forEach(() => {});
    if (first || calm.matches || !old.length) { old.forEach(x => x.remove()); return; }
    /* нова версія екрана проявляється поверх старої, телефон ледь киває */
    old.forEach((x, j) => { if (j < old.length - 1) x.remove(); }); t.kv += 90; const o = old[old.length - 1]; e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: i * 70, fill: 'backwards', easing: 'ease-out' }).finished.then(() => o.remove()).catch(() => o.remove()); });
  X.wake();
}
function scrollTo3(n) { const up = n < part; part = n; T.forEach((t, i) => { const e = t.scr.lastElementChild; if (e) { e.style.transition = up ? 'transform 1.25s cubic-bezier(.6,0,.2,1)' : ''; e.style.transform = `translate3d(0,${i === B.pick ? -n * 91.2 : 0}em,0)`; } }); }
/* сайт в обраному телефоні гортає себе сам: свайп, пауза, свайп, спокійно вгору і знову. рухає його CSS, тож між свайпами нічого не рахується.
   зупиняється, коли блок не на екрані або людина торкнулася телефона */
const trio = () => B.step === 8 && B.unsure;
const reel = () => trio() ? null : B.step === 8 ? [0, 1, 2] : B.step === 11 && B.way === 'proto' ? [0, 1, 1.62] : B.step === 16 || B.step === 18 ? [0, 1, 2] : null;
let reelT = 0;
const nextPart = () => { const R = reel(); if (R) scrollTo3(R[(R.indexOf(part) + 1) % R.length]); };
function play(wait = 1900) {
  clearTimeout(reelT); if (!reel() || !on || calm.matches) return;
  reelT = setTimeout(() => { if (!hold && !document.hidden) nextPart(); play(part ? 2300 : 3000); }, wait);
}
/* місце телефонів читаємо лише після зміни кроку чи розміру */
function place() {
  const a = sec.getBoundingClientRect(), b = zone.getBoundingClientRect(), w = WIDE.matches; W3 = sec.offsetWidth; H3 = sec.offsetHeight; Z = { x: b.left - a.left + b.width / 2 - W3 / 2, y: b.top - a.top + b.height / 2 - H3 / 2, w: b.width, h: b.height };
  const u = (w ? Math.min(X.vh() * .8 / BH, Z.w * .42 / BW) : X.vh() * .56 / BH); if (Math.abs(u - U3) > .002) { U3 = u; stage.style.setProperty('--u', u + 'px'); ready = false; }
  stage.style.height = H3 + 'px'; sec.style.setProperty('--sx', Z.x + W3 / 2 + 'px'); sec.style.setProperty('--sy', Z.y + H3 / 2 + 'px'); sec.style.setProperty('--sk', (Math.min(w ? Z.w * .46 : W3 * .56, Z.h * (w ? .44 : .56)) / 200).toFixed(3)); T.forEach(t => t.p.size(U3, w ? 1.04 : .96, W3, H3)); aim();
}
/* куди має стати кожен телефон: [x, y, розмір, rx, ry, rz, видимість] */
function aim() {
  if (B.step === 19) { post.aim(); return; }
  const { w, h, x, y } = Z, res = B.step > N, solo = B.step > N + 1, wide = WIDE.matches, tiny = h < 96;
  T.forEach((t, i) => { const d = (i - B.pick + 4) % 3 - 1;
    if (!B.step) { const s = Math.min(h * (wide ? .86 : .97) / (BH * U3), w * (wide ? .36 : .56) / (BW * U3), .96), side = i - 1; t.g = [x + side * Math.min(w * (wide ? .31 : .36), BW * U3 * s * .92), y + (side ? h * .03 : 0), s * (side ? .82 : 1), 5, side ? side * -26 : -10, side * 5, 1]; t.z = side ? 1 : 3; }
    else if (!res || trio()) { const s = Math.min(h * .98 / (BH * U3), w * .92 / (3.3 * BW * U3), 1), side = i - 1; t.g = [x + side * BW * U3 * s * 1.12, y + (side ? h * .02 : 0), s * (side ? .92 : 1), 5, side * -20 + (side ? 0 : -8), 0, tiny ? 0 : 1]; t.z = side ? 1 : 2; }
    else { const try1 = B.step === 8 || B.step === 11 && B.way === 'proto', s = Math.min(h * (wide ? .96 : .98) / (BH * U3), w * (wide ? .42 : .7) / (BW * U3), wide ? 1 : 1.02) * (try1 ? wide ? .97 : .92 : 1), near = d === 0; t.g = [x + d * (wide ? Math.min(w * .31, BW * U3 * s * 1.02) : Math.max(w * .4, BW * U3 * s * .86)) * (solo ? 1.5 : 1), y - (try1 ? h * (wide ? .012 : .04) : 0), near ? s : s * .8, near ? 3 : 5, near ? (solo ? -14 : -7) : d * -30, 0, solo && (!near || h < 64) ? 0 : 1]; t.z = near ? 3 : 1; }
    if (t._z !== t.z) { t._z = t.z; for (const e of [t.e, t.p.sh, t.p.cv]) e.style.zIndex = t.z; } });
  live.hidden = !(B.step === 8 && !B.unsure || B.step === 11 && B.way === 'proto') || h < 200; if (!live.hidden) { live.textContent = two('поклацати сайт', 'try the site'); const g = T[B.pick].g; live.style.left = W3 / 2 + g[0] + 'px'; live.style.top = H3 / 2 + g[1] + BH * U3 * g[2] / 2 + (WIDE.matches ? 6 : 0) + 'px'; }
  if (!T[0].v || calm.matches) T.forEach(t => { t.v = [...t.g]; }); X.wake();
}
function spinAll() { if (!calm.matches) T.forEach((t, i) => { t.wait = .05 + ((i - B.pick + 4) % 3) * .12; t.st += 360; }); }
/* лист: телефон з обраним сайтом сідає в конверт, конверт закривається й летить. рухаються лише transform і прозорість.
   задня стінка стоїть за телефоном, кишеня й клапан перед ним */
const post = (() => {
  const P = (d, f) => `<path d="${d}" fill="${f}" stroke="${f}" stroke-width="16" stroke-linejoin="round"/>`, sv = s => `<svg viewBox="0 0 290 200" aria-hidden="true">${s}</svg>`;
  let a = null, b = null, ph = 0, T0 = [], H = 0, xc = 0, yc = 0; const at = (ms, f) => T0.push(setTimeout(f, ms));
  const both = (k, o) => [a, b].forEach(e => e.animate(k, { fill: 'both', ...o }));
  function aim() {
    if (!a || !Z) return; H = Math.min(Z.h * .46, 200, Z.w * .68 / 1.45); xc = Z.x; yc = Z.y + H * .46;
    [a, b].forEach(e => Object.assign(e.style, { width: H * 1.45 + 'px', height: H + 'px', left: W3 / 2 + xc - H * .725 + 'px', top: H3 / 2 + yc - H / 2 + 'px' }));
    const s = H * .84 / (BH * U3); T.forEach((t, i) => { const me = i === B.pick; t.g = [xc, ph ? yc - H * .02 : yc - H * .92, s, 0, ph ? 0 : -10, 0, me && ph < 2 ? 1 : 0]; t.z = me ? 3 : 1; if (t._z !== t.z) { t._z = t.z; for (const e of [t.e, t.p.sh, t.p.cv]) e.style.zIndex = t.z; } }); X.wake();
  }
  function end() { T0.forEach(clearTimeout); T0 = []; a?.remove(); b?.remove(); a = b = null; ph = 0; }
  function start() {
    go(19); a = document.createElement('div'); b = document.createElement('div'); a.className = 'env'; b.className = 'env fr0'; ph = 0;
    a.innerHTML = sv(P('M8 8H282V192H8Z', 'var(--e3)') + `<g class="fl up">${P('M12 12H278L145 -84Z', 'var(--e3)')}</g>`);
    b.innerHTML = sv(P('M8 20L145 118L282 20V192H8Z', 'var(--e1)') + `<path d="M16 186L112 104M274 186L178 104" stroke="var(--e3)" stroke-width="2.5" stroke-linecap="round" opacity=".5"/><g class="fl dn">${P('M10 10H280L145 112Z', 'var(--e2)')}</g><g class="seal"><circle cx="145" cy="112" r="25" fill="var(--e4)"/><path d="M134 113l8 8 15-17" fill="none" stroke="#0E0805" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>`);
    stage.append(a, b); aim(); const up = a.querySelector('.up'), dn = b.querySelector('.dn'), seal = b.querySelector('.seal');
    if (calm.matches) { ph = 2; aim(); T.forEach(t => { t.v = [...t.g]; }); up.style.display = 'none'; at(3000, () => go(10)); return; }
    const an = (e, k, o) => e.animate(k, { fill: 'both', ...o });
    both([{ transform: `translate3d(0,${H * .5}px,0) scale(.9)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 460, easing: 'cubic-bezier(.2,.9,.25,1)' });
    an(dn, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(0)' }], { duration: 1 }); an(seal, [{ transform: 'scale(0)' }, { transform: 'scale(0)' }], { duration: 1 });
    at(620, () => { ph = 1; aim(); });
    at(1120, () => { an(up, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(0)' }], { duration: 150, easing: 'ease-in' }); an(dn, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { duration: 260, delay: 150, easing: 'cubic-bezier(.3,1.3,.5,1)' }); });
    at(1480, () => { an(seal, [{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { duration: 300, easing: 'cubic-bezier(.3,1.6,.5,1)' }); });
    at(1620, () => { ph = 2; aim(); T.forEach(t => { t.v[6] = 0; }); X.wake(); });
    at(1980, () => both([{ transform: 'none', easing: 'cubic-bezier(.4,0,.6,1)' }, { transform: `translate3d(${-H * .12}px,${H * .1}px,0) rotate(-6deg)`, offset: .32, easing: 'cubic-bezier(.55,0,.85,.6)' }, { transform: `translate3d(${W3 * .5 - xc + H}px,${-H3 * .62}px,0) rotate(16deg) scale(.6)` }], { duration: 860 }));
    at(2860, () => { go(10); if (!calm.matches) T.forEach((t, i) => { if (i === B.pick) { t.v[6] = 0; } }); });
  }
  return { start, end, aim, on: () => !!a };
})();
sec.addEventListener('click', e => { if (post.on() && B.step === 19 && !e.target.closest('a,button')) go(10); });
let hold = null;
/* викликає app.js у кожному кадрі, поки блок на екрані. повертає true, якщо щось іще рухається */
function tick(now, dt, mx, my) {
  if (!Z) return false; let mov = false; const k = 1 - Math.exp(-dt * 7);
  tilt += ((hold ? hold.d : 0) - tilt) * (1 - Math.exp(-dt * 16)); if (Math.abs(tilt) < .05 && !hold) tilt = 0; else mov = true;
  T.forEach((t, i) => {
    t.v = t.v.map((x, j) => { const g = t.g[j], n = x + (g - x) * k; return Math.abs(g - n) < (j === 2 || j === 6 ? .0008 : .05) ? g : (mov = true, n); });
    t.kv += (-t.kick * 90 - t.kv * 11) * dt; t.kick += t.kv * dt; if (Math.abs(t.kick) + Math.abs(t.kv) < .05) t.kick = t.kv = 0; else mov = true;
    if (t.wait > 0) { t.wait -= dt; mov = true; } else if (t.st) { t.sv += ((t.st - t.spin) * 27 - t.sv * 10.4) * dt; t.spin += t.sv * dt; mov = true; if (Math.abs(t.st - t.spin) < .1 && Math.abs(t.sv) < 1) t.st = t.spin = t.sv = 0; }
    const f = calm.matches || touch ? 0 : 1, [x, y, s, rx, ry, rz, o] = t.v, live = on && o > .01; t.p.show(live); if (!live) return;
    t.p.pose(x + tilt * .9, y + Math.sin(now / 1500 + i * 1.9) * 3 * f, 0, rot(rx - my * 4 * f + t.kick * .5, ry + mx * 7 * f + t.kick + t.spin + tilt * .1, rz, s)); t.p.fade(o); const e = t.p.front ? o : 0; if (t.eo !== e) { t.eo = e; t.e.style.opacity = e; }
  });
  return mov;
}

/* ---------- надсилання ---------- */
const ST = window.STUDIO, nml = (a, l) => a.map(i => l[i].uk || l[i][0]).join(', '), pv = () => ST.preview ? two('це перегляд: насправді нічого не надсилається.', 'this is a preview: nothing is really sent.') : '';
/* усе, що людина відповіла, словами для таблиці заявок */
const pack = () => ({ contact: mail.trim(), name: B.name.trim(), what: [CATS[B.what]?.uk, B.own.trim()].filter(Boolean).join(': '), mood: MOODS[B.mood]?.uk, color: PALS[B.pal ?? -1]?.uk, goals: nml(B.goals, GOALS), have: nml(B.have, HAVE), adm: ADM[B.adm]?.[0], money: MONEY[B.money]?.[0], look: B.unsure ? 'ще не знають' : LAYS[B.pick].uk, offer: `${TYPES[kind()].uk}${extra() ? ' з адмінкою' : ''}, ${TYPES[kind()].n ? '$' + (TYPES[kind()].n + (extra() ? O.admN || 0 : 0)) : 'ціна індивідуальна'}`,
  say: S.say, about: S.about.trim(), items: S.cat < 0 ? '' : [0, 1, 2].map(j => [S.it[j].n, S.it[j].p, S.it[j].img && 'є фото'].filter(Boolean).join(', ')).filter(Boolean).join('; '), tel: S.tel.trim(), mail: S.mail.trim(), ig: S.ig.trim(), domain: [DOM[S.dom]?.[0], S.dom === 2 ? '' : site()].filter(Boolean).join(': '), lang: two('укр', 'eng') });
const sig = () => JSON.stringify(pack());
let busy = false;
/* далі йдемо лише після відповіді, що заявка збережена */
function ship(step, ok, small) {
  if (busy) return; busy = true; const at = B.step, b = $('b-next'), e = small || b, was = e.innerHTML; b.disabled = true; warn(''); e.textContent = two('надсилаємо…', 'sending…');
  ST.send('brief', { ...pack(), step }).then(() => true, () => false).then(y => { busy = false; b.disabled = false; if (B.step !== at) return; if (y) return ok(); e.innerHTML = was; nav.hidden = false; warn(two('не надіслалося. спробуйте ще раз або напишіть нам: ', 'it was not sent. try again or write to us: ') + ST.links[0][3]); });
}

/* ---------- кроки ---------- */
const H = (h, p = '') => `<h2 tabindex="-1">${h}</h2>${p ? `<p>${p}</p>` : ''}`;
const line = (id, v, p, x = '') => `<div class="line"><input id="${id}" value="${esc(v)}" placeholder="${p}" aria-label="${p}" autocomplete="off" spellcheck="false" ${x}></div>`;
/* кольорові іконки до відповідей: рамка 24, лінія 2, м'яка заливка того самого кольору. колір читається і на білому, і на чорному (вибраному) рядку */
const IC = {
  edit: ['#E8480C', '<path class="f" d="M4 20l1-5L16 4l4 4L9 19z"/><path d="M13 7l4 4"/>'],
  bag: ['#E8480C', '<path class="f" d="M5 8h14l1 12.500H4z"/><path d="M8.500 11V7a3.500 3.500 0 0 1 7 0v4"/>'],
  form: ['#2F6BFF', '<rect class="f" x="4.500" y="4.500" width="15" height="16.500" rx="3"/><path d="M9 3h6v3H9zM8.500 11.500h7M8.500 16h4"/>'],
  cal: ['#0A8F5B', '<rect class="f" x="3.500" y="5" width="17" height="15.500" rx="3"/><path d="M3.500 10h17M8 3v4M16 3v4M9 15l2.200 2.200L15 13.500"/>'],
  bell: ['#9B4DFF', '<path class="f" d="M6 10a6 6 0 0 1 12 0c0 4.500 2 5.500 2 7H4c0-1.500 2-2.500 2-7z"/><path d="M10 20.500h4"/>'],
  logo: ['#9B4DFF', '<circle class="f" cx="9" cy="9" r="5.500"/><rect class="f" x="10" y="10" width="10.500" height="10.500" rx="2.500"/>'],
  photo: ['#0A8F5B', '<rect class="f" x="3.500" y="4.500" width="17" height="15" rx="3"/><path d="M4 16.500l4.500-4.500 7 7M13.500 16.500l3-3 3.500 3.500"/><path d="M15.500 9h.01"/>'],
  text: ['#E8480C', '<path d="M4 7V4.500h11V7M9.500 4.500v14M7 18.500h5M16 12h4.500M16 16h4.500"/>'],
  globe: ['#2F6BFF', '<circle class="f" cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c5 5 5 12 0 17c-5-5-5-12 0-17"/>'],
  page: ['#B87800', '<rect class="f" x="3.500" y="4.500" width="17" height="15" rx="3"/><path d="M3.500 9.500h17M7.500 14h5"/>'],
  none: ['#E0338A', '<circle class="f" cx="12" cy="12" r="8.500"/><path d="M8.500 12h7"/>'],
  c1: ['#B87800', '<ellipse class="f" cx="12" cy="12" rx="7.500" ry="3.500"/><path d="M4.500 12v3.500c0 4.700 15 4.700 15 0V12"/>'],
  c2: ['#0A8F5B', '<ellipse class="f" cx="12" cy="9" rx="7.500" ry="3.500"/><path d="M4.500 9v4.500c0 4.700 15 4.700 15 0V9M4.500 13.500V18c0 4.700 15 4.700 15 0v-4.500"/>'],
  c3: ['#2F6BFF', '<ellipse class="f" cx="12" cy="6" rx="7.500" ry="3"/><path d="M4.500 6v4c0 4 15 4 15 0V6M4.500 10v4c0 4 15 4 15 0v-4M4.500 14v4c0 4 15 4 15 0v-4"/>'],
  gem: ['#9B4DFF', '<path class="f" d="M7 4.500h10l4 5.500-9 10.500L3 10z"/><path d="M3 10h18M12 20.500L8.500 10 12 4.500l3.500 5.500z"/>'],
  ask: ['#E0338A', '<circle class="f" cx="12" cy="12" r="8.500"/><path d="M9.500 9.700c0-3.300 5-3.300 5 0 0 1.900-2.500 1.900-2.500 3.800M12 16.500h.01"/>'],
  card: ['#E8480C', '<rect class="f" x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h3"/>'],
  phone: ['#2F6BFF', '<rect class="f" x="6.500" y="2.500" width="11" height="19" rx="3"/><path d="M11 18h2"/>'],
  bolt: ['#9B4DFF', '<path class="f" d="M13 3L5 13.500h6L10 21l8.500-11h-6z"/>'],
  plane: ['#2F6BFF', '<path class="f" d="M3.500 11.500L20.500 4l-4 16-5-5.500z"/><path d="M11.500 14.500L20.500 4"/>'],
  mail: ['#E8480C', '<rect class="f" x="3.500" y="5" width="17" height="14" rx="3"/><path d="M4.500 7.500L12 13l7.500-5.500"/>'],
  chat: ['#0A8F5B', '<path class="f" d="M6.500 4.500h11a3 3 0 0 1 3 3V14a3 3 0 0 1-3 3H12l-4.500 3.500V17h-1a3 3 0 0 1-3-3V7.500a3 3 0 0 1 3-3z"/><path d="M8 10.800h8"/>']
};
const ico = k => `<svg class="gi" viewBox="0 0 24 24" style="--i:${IC[k][0]}" aria-hidden="true">${IC[k][1]}</svg>`;
const ICS = { goal: ['bag', 'form', 'cal', 'bell'], have: ['logo', 'photo', 'text', 'globe', 'page', 'none'], adm: ['edit', 'cal', 'ask'], money: ['c1', 'c2', 'c3', 'gem', 'ask'], dom: ['globe', 'edit', 'cal'] }, WIC = { today: 'bolt', pay: 'card', proto: 'phone', talk: 'chat' };
const rows = (n, l, c, multi, full) => `<div class="rows ${multi && !full ? 'chips' : ''}">${l.map((s, i) => `<label class="row"><input type="${multi ? 'checkbox' : 'radio'}" name="${n}" value="${i}" ${(multi ? c.includes(i) : c === i) ? 'checked' : ''}><span>${ico(ICS[n][i])}${s}</span></label>`).join('')}</div>`;
/* куди пішов контакт: пошта = лист, решта = повідомлення */
const sentTo = () => { const c = mail.trim(); return [/^\S+@\S+\.\S+$/.test(c) ? two('заявку надіслано. відповімо на', 'request sent. we will reply to') : /^[+\d][\d\s()-]+$/.test(c) ? two('заявку надіслано. напишемо вам на', 'request sent. we will write to') : two('заявку надіслано. напишемо в telegram', 'request sent. we will write on telegram'), c]; };
/* «ще не знаю»: далі йдемо з видом, який радимо за відповідями, і кажемо про це */
const whyPick = () => B.unsure ? two(`почнемо з виду «${LAYS[B.pick].uk}», він пасує до ваших відповідей. потім його можна змінити.`, `we start with the “${LAYS[B.pick].en}” look, it fits your answers. you can change it later.`) : t2(LAYS[B.pick].d) + ' ' + (exact() ? '' : two(`тут ${KIND[B.pick][0]}, а сцену зробимо під вашу справу.`, `here it is ${KIND[B.pick][1]}, and we make the scene for your business.`));
const typeNow = () => B.unsure ? two('оберемо разом', 'we choose together') : two(LAYS[B.pick].uk, LAYS[B.pick].en);
const typeSeg = () => `<fieldset class="seg">${LAYS.map((l, i) => `<label><input type="radio" name="pick" value="${i}" ${B.pick === i ? 'checked' : ''}><span>${two(l.uk, l.en)}</span></label>`).join('')}</fieldset>`;
/* контакт живе лише в пам'яті сторінки: у збережений стан не потрапляє */
let mail = '', typing = false;
const VIEW = {
  0: () => H(bt('b1h'), bt('b1p')) + line('b-name', typing ? B.name : B.name = X.name(), two('назва бренду', 'brand name'), 'maxlength="40" autocapitalize="off" enterkeyhint="next"'),
  2: () => H(bt('b2h')) + `<div class="tiles">${CATS.map((c, i) => `<label class="tile"><input type="radio" name="what" value="${i}" ${B.what === i ? 'checked' : ''}><span><i class="ob o-${c.k}0"><i class="os"></i><i class="oc"></i></i>${two(c.uk, c.en)}</span></label>`).join('')}</div>` + line('b-own', B.own, two('одним реченням, якщо хочете', 'in one line, if you like'), 'maxlength="60" autocapitalize="off" enterkeyhint="next"'),
  3: () => H(bt('b3h')) + `<div class="moods">${MOODS.map((m, i) => { const p = m.p.map(j => PALS[j]); return `<label class="mood"><input type="radio" name="mood" value="${i}" ${B.mood === i ? 'checked' : ''}><span style="--m1:${p[0].field};--m2:${p[0].word};--m3:${PALS[m.p[1]].mid};--m4:${p[2].dk}"><b class="f-${m.f[0]}">${two('Аа', 'Aa')}</b><i class="dots"><i></i><i></i></i><em>${two(m.uk, m.en)}</em></span></label>`; }).join('')}</div>`,
  4: () => H(bt('b4h'), bt('b4p')) + rows('goal', GOALS.map(g => two(g.uk, g.en)), B.goals, true, true),
  5: () => H(bt('b5h'), bt('b5p')) + rows('have', HAVE.map(t2), B.have, true),
  6: () => H(bt('b6h'), bt('b6p')) + rows('adm', ADM.map(t2), B.adm),
  7: () => H(bt('b7h')) + rows('money', MONEY.map(t2), B.money),
  8: () => H(bt('b8h')) + `<div class="rows duo">${[...LAYS.map(l => two(l.uk, l.en)), bt('b8n')].map((l, i) => `<label class="row"><input type="radio" name="pick" value="${i}" ${(B.unsure ? 3 : B.pick) === i ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div><p id="b-why">${whyPick()}</p>`,
  9: () => H(B.unsure ? two('тип оберемо разом.<br>куди вам написати?', 'we will choose the type together.<br>where can we write to you?') : two(`ви обрали «${LAYS[B.pick].uk}».<br>куди вам написати?`, `you chose “${LAYS[B.pick].en}”.<br>where can we write to you?`), two('контакт потрібен, щоб надіслати вам прототип або відповідь. з чого почати, оберете далі.', 'we need a contact to send you the prototype or a reply. next you choose how to begin.')) + line('b-mail', mail, two('email або telegram', 'email or telegram'), 'autocapitalize="none" enterkeyhint="send"') + `<p class="note">${pv() || two('ми отримаємо ваш контакт і відповіді з брифу.', 'we will get your contact and your answers from the brief.')}</p>`,
  10: () => H(two('дякуємо! що далі?', 'thank you! what’s next?'), why()) + `<div class="ways">${ways().map(w => `<button type="button" class="way" data-way="${w[0]}">${ico(WIC[w[0]])}<b>${w[1]}</b><small>${w[2]}</small><svg class="ic" aria-hidden="true"><use href="#arr"/></svg></button>`).join('')}</div>`,
  11: () => B.way === 'pay' ? H(two('замовити старт', 'order the start')) + `<dl class="sum">${[...(extra() ? [[two(TYPES[0].uk, TYPES[0].en), cost(0, 1, true)], [two('адмінка', 'admin panel'), O.admN ? '$' + O.admN : two('ціна окремо', 'priced separately')], ...(O.admN ? [[two('разом', 'total'), cost(0)]] : [])] : [[two('сайт', 'site'), two(TYPES[kind()].uk, TYPES[kind()].en)], [two('ціна', 'price'), cost(kind())]]), ...(B.goals.length > 1 ? [[two('на сайті', 'on the site'), B.goals.map(g => two(GOALS[g].uk, GOALS[g].en)).join(', ')]] : []), [two('тип', 'type'), typeNow()], [two(`аванс ${O.part}%`, `deposit, ${O.part}%`), cost(kind(), adv())]].map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl><p class="note" id="b-note" role="status">${(S.ord === sig() ? two('замовлення надіслано. рахунок на аванс прийде на ваш контакт.', 'the order is sent. the invoice for the deposit will come to your contact.') : two('зараз нічого не списується: рахунок на аванс надішлемо на ваш контакт, решту сплачуєте потім.', 'nothing is charged now: we will send the invoice for the deposit to your contact, the rest you pay later.')) + (pv() && ' ' + pv())}</p>`
    : B.way === 'proto' ? H(two('так виглядатиме прототип', 'this is how the prototype will look'), two('запит надіслано. ми зробимо прототип і надішлемо особисте посилання: перший екран і один розділ живі, решта відкриється після старту.', 'the request is sent. we will make the prototype and send you a personal link: the first screen and one section are live, the rest opens once we start.') + (pv() && ' ' + pv()))
    : H(two('напишемо вам', 'we will write to you'), two('запит надіслано. відповімо на запитання там, де ви лишили контакт.', 'the request is sent. we will answer your questions at the contact you left.') + (pv() && ' ' + pv())),
  12: () => H(two('що написати на сайті?', 'what should the site say?'), two('ми вже запропонували першу фразу. змініть її або пропустіть крок.', 'we suggested the first line. change it or skip this step.')) + (S.nn ? own('bn', B.name, two('назва бренду', 'brand name'), 'maxlength="40" autocapitalize="off"') : '') + own('say', say(), two('головна фраза', 'main line'), 'maxlength="70" enterkeyhint="next"') + `<div class="area"><textarea data-s="about" maxlength="320" placeholder="${two('про вас: хто ви й що робите', 'about you: who you are and what you do')}" aria-label="${two('про вас', 'about you')}">${esc(S.about)}</textarea></div>`,
  13: () => H(two('що показати на сайті?', 'what should the site show?'), two('натисніть на картинку, щоб приміряти своє фото. воно лишається у вашому браузері, оригінали попросимо окремо.', 'tap a picture to try your own photo. it stays in your browser, we will ask for the originals separately.')) + `<div class="rows">${[0, 1, 2].map(j => `<div class="good"><label class="gph"><input type="file" accept="image/*" data-j="${j}" aria-label="${two('фото', 'photo')} ${j + 1}"><span>${thumb(j)}</span></label>${own('n' + j, itn(j), two('назва', 'name'), 'maxlength="28"')}${own('p' + j, itp(j), two('ціна, ₴', 'price, ₴'), 'maxlength="14"')}</div>`).join('')}</div>`,
  14: () => H(two('як із вами зв’язатися?', 'how can people reach you?'), two('це побачать відвідувачі сайту. можна пропустити.', 'visitors of the site will see this. you can skip it.')) + own('tel', S.tel, two('телефон', 'phone'), 'maxlength="24" inputmode="tel"') + own('mail', S.mail, 'email', 'maxlength="60" inputmode="email" autocapitalize="none"') + own('ig', S.ig, 'instagram', 'maxlength="40" autocapitalize="none"'),
  15: () => H(two('яка адреса в сайту?', 'what address will the site have?'), two('входити нікуди не треба: домен підключимо після оплати й запишемо на вас.', 'no sign-ins needed: we connect the domain after the payment and register it to you.')) + rows('dom', DOM.map(t2), S.dom) + `<div id="b-url" ${S.dom === 0 || S.dom === 1 ? '' : 'hidden'}>${own('url', S.url, two('назва.com', 'name.com'), 'maxlength="60" autocapitalize="none" inputmode="url"')}</div>`,
  16: () => H(two('ваш сайт готовий', 'your site is ready'), S.seen ? two('щось не так? поверніться назад і змініть.', 'something is off? go back and change it.') : two('відкрийте його на весь екран і поклацайте, як звичайний відвідувач.', 'open it full screen and click around like any visitor.') + (exact() ? '' : ' ' + ours())) + (S.open ? typeSeg() : '') + (S.seen ? again() : '') + '',
  17: () => H(two('зробіть сайт своїм', 'make the site yours')) + `<dl class="sum">${[[two('сайт', 'site'), two('лендінг', 'landing page')], [two('тип', 'type'), typeNow()], ...(site() ? [[two('адреса', 'address'), esc(site())]] : []), ...(S.dom === 1 ? [[two('новий домен', 'new domain'), two('ціна окремо', 'priced separately')]] : []), ...(extra() ? [[two('адмінка', 'admin panel'), O.admN ? '$' + O.admN : two('ціна окремо', 'priced separately')]] : []), [two('до оплати', 'to pay'), full()]].map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl>` + (todo().length ? `<p id="b-todo">${two('після оплати завершимо разом: ', 'after the payment we finish together: ')}${todo().map(x => x[0]).join(', ')}.</p>` : '') + again() + `<p class="note">${two('зараз нічого не списується: рахунок надішлемо на ваш контакт.', 'nothing is charged now: we will send the invoice to your contact.') + (pv() && ' ' + pv())}</p>`,
  19: () => { const [h, to] = sentTo(), px = Math.max(15, Math.min(WIDE.matches ? 48 : 34, (WIDE.matches ? Math.max(440, W3 * .36) : W3 - 48) / (to.length * .58))); return `<h2 tabindex="-1" role="status">${h} <span class="adr" style="font-size:${px.toFixed(1)}px">${esc(to)}</span></h2>${pv() && `<p class="note">${pv()}</p>`}`; },
  /* після оплати: просимо завершити пропущене або написати нам */
  18: () => H(two('дякуємо, замовлення в нас!', 'thank you, we have your order!'), todo().length ? two('лишилось кілька кроків. завершіть їх зараз або напишіть нам, і ми зробимо це разом.', 'a few steps are left. finish them now or write to us, and we will do it together.') : two('ви додали все, що треба. після оплати перевіряємо сайт і вмикаємо його.', 'you have added everything. after the payment we check the site and switch it on.')) + (todo().length ? `<div class="todo">${todo().map(x => `<button type="button" data-step="${x[1]}">${ico(x[2])}<b>${x[0]}</b><svg class="ic" aria-hidden="true"><use href="#arr"/></svg></button>`).join('')}</div>` : '') + `<div class="reach" style="grid-template-columns:repeat(${ST.links.length},1fr)" role="group" aria-label="${two('написати нам', 'write to us')}">${ST.links.map((x, i) => `<button type="button" data-reach="${i}">${ico(x[1])}${x[0] === 'mail' ? two('пошта', 'email') : x[0]}</button>`).join('')}</div><p class="note" id="b-note" role="status">${two('рахунок надішлемо на ваш контакт, зараз нічого не списано.', 'we will send the invoice to your contact, nothing was charged now.') + (S.it.some(g => g.img) ? ' ' + two('ваші фото попросимо надіслати окремо.', 'we will ask you to send your photos separately.') : '') + (pv() && ' ' + pv())}</p>`
};
const DOM = [['у мене є домен', 'I have a domain'], ['потрібен новий', 'I need a new one'], ['поки без домену', 'no domain for now']];
const own = (k, v, p, x = '') => line('t-' + k, v, p, `data-s="${k}" ${x}`);
const thumb = j => (S.it[j].img ? `<i class="fo" style="background-image:url(${S.it[j].img})"></i>` : `<i class="ob o-${C(cat()).k}${j}"><i class="os"></i><i class="oc"></i></i>`) + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M4 12h16"/></svg>';
const again = () => `<div class="ways"><button type="button" class="way lite" data-way="look">${ico('phone')}<b>${two('ще раз поклацати сайт', 'click through the site again')}</b><svg class="ic" aria-hidden="true"><use href="#arr"/></svg></button></div>`;
/* що людина пропустила: це завершуємо разом після оплати */
const todo = () => [!B.name.trim() && [two('назва бренду', 'the brand name'), 12, 'logo'], !S.about.trim() && [two('текст про вас', 'the text about you'), 12, 'text'], S.it.some((g, j) => !g.img && itn(j).trim()) && [two('ваші фото', 'your photos'), 13, 'photo'], !(S.tel + S.mail + S.ig).trim() && [two('контакти на сайті', 'contacts on the site'), 14, 'chat'], !(S.dom === 0 && site()) && [two('адреса сайту', 'the site address'), 15, 'globe']].filter(Boolean);
const mine = () => go(17);
const site = () => S.url.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
const full = () => two('$', '$') + String(TYPES[0].n + (extra() ? O.admN || 0 : 0)).replace(/\B(?=(\d{3})+$)/, two('\u00a0', ','));
const SITE = window.makeSite({ two, IMG });
/* картка товару для живого сайту: фото людини або знімок із брифу в кольорі картки, унизу, щоб згори вміщалися слова */
const pic64 = u => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = u; });
async function bake(j) {
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 480; c.height = 600;
  try { if (S.it[j].img) { const im = await pic64(S.it[j].img); g.drawImage(im, im.width * .01, 0, im.width * .98, im.height, 0, 192, 480, 480); }
    else { const e = document.createElement('i'); e.className = `ob o-${C(cat()).k}${j}`; stage.append(e); const u = getComputedStyle(e).getPropertyValue('--im').trim().replace(/^url\((["']?)(.*)\1\)$/, '$2').replace(/\\"/g, '"'); e.remove(); const im = await pic64(u), b = document.createElement('canvas'), h = b.getContext('2d'), q = 420; b.width = b.height = q; h.drawImage(im, 0, 0, q, q); h.globalCompositeOperation = 'multiply'; h.fillStyle = TONE[B.pick][j][1]; h.fillRect(0, 0, q, q); h.globalCompositeOperation = 'destination-in'; h.drawImage(im, 0, 0, q, q); g.drawImage(b, 30, 160); }
    return c.toDataURL('image/webp', .86); } catch (_) { return 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='; }
}
/* живий приклад на весь екран. до кроку «сайт сьогодні» міняється лише назва, далі ще й усе, що людина вписала */
function look1() {
  const mineAll = B.step > 11, d = { name: B.name.trim(), say: (S.say ?? B.own).trim(), home: cat() === 4, client: { name: B.name.trim(), contact: mail.trim() } }; if (mineAll) { S.seen = true; d.about = S.about.trim(); d.reach = [S.tel, S.mail, S.ig].map(x => x.trim()).filter(Boolean); d.title = what(); }
  clearTimeout(reelT);
  SITE.open(EX[B.pick], mineAll ? two('перегляд', 'preview') : two('приклад', 'example'), mineAll ? Promise.all([0, 1, 2].filter(j => itn(j).trim()).map(async j => ({ n: itn(j).trim(), p: itp(j).trim(), im: await bake(j) }))).then(items => ({ ...d, items })) : Promise.resolve(d), mineAll ? { t: two('зробити своїм', 'make it mine'), f: mine } : B.step === 8 ? { t: two('хочу такий', 'I want this'), f: next } : null, () => { draw(0); play(); (mineAll ? $('b-next') : $('b-live')).focus({ preventScroll: true }); });
}
/* фото зменшуємо просто тут, у браузері. нікуди не надсилаємо */
function photo(j, f) {
  if (!f) return; const bad = () => warn(two('це фото не відкрилося, спробуйте jpg або png', 'this photo did not open, try jpg or png')), rd = new FileReader();
  rd.onerror = bad; rd.onload = () => { const im = new Image(); im.onerror = bad; im.onload = () => { const s = Math.min(im.naturalWidth, im.naturalHeight), w = Math.min(s, 900), c = document.createElement('canvas'); if (!s) return bad(); c.width = c.height = w; c.getContext('2d').drawImage(im, (im.naturalWidth - s) / 2, (im.naturalHeight - s) / 2, s, s, 0, 0, w, w);
    const g = S.it[j]; g.img = c.toDataURL('image/jpeg', .84); g.v = (g.v || 0) + 1; stage.style.setProperty('--ph' + j, `url(${g.img})`); const e = q.querySelector(`[data-j="${j}"]+span`); if (e) e.innerHTML = thumb(j); warn(''); paint(); }; im.src = rd.result; }; rd.readAsDataURL(f);
}
/* кому що пропонуємо: прототип не робимо для бюджету, меншого за нашу найнижчу ціну, а оплату одразу не показуємо там, де ціна індивідуальна */
function ways() {
  const pay = ['pay', two('замовити старт', 'order the start'), two(`рахунок на ${O.part}%, і ми починаємо`, `an invoice for ${O.part}%, and we begin`)], pr = ['proto', two('отримати прототип', 'get a prototype'), two('живий сайт, безкоштовно', 'a live site, free of charge')], tk = ['talk', two('поговорити', 'talk to us'), two('відповімо на ваші запитання', 'we will answer your questions')];
  /* лендінг людина може зібрати сама до кінця: її сайт замінює прототип */
  const td = ['today', two('зробити сайт сьогодні', 'make the site today'), two('додаєте своє, клацаєте сайт, лишається оплата', 'add your own, click through the site, then only pay')];
  return B.money === 0 ? [tk, ['today', td[1], two(`якщо ціна ${full()} вам підходить`, `if the price of ${full()} works for you`)]] : B.money === 3 ? [tk, pr] : kind() ? [pay, pr, tk] : [td, tk];
}
const base = () => two(`лендінг коштує ${cost(0, 1, true)}`, `a landing page is ${cost(0, 1, true)}`) + more();
const more = () => extra() && O.admN ? two(`, з адмінкою ${cost(0)}`, `, with an admin panel ${cost(0)}`) : '';
function why() {
  if (B.money === 0) return two(`${base()}. подумаємо разом, з чого почати.`, `${base()}. we will work out together where to begin.`);
  if (buy() && B.money === 1) return two(`за цей бюджет почнемо з лендінгу за ${cost(0, 1, true)}${more()}. магазин коштує ${cost(1)}.`, `with this budget we start with a landing page for ${cost(0, 1, true)}${more()}. a store is ${cost(1)}.`);
  return deal() + '.';
}
const NEXT = { 7: ['показати приклади', 'show the examples'], 9: ['надіслати', 'send'], 15: ['зібрати сайт', 'build the site'], 18: ['завершити кроки', 'finish the steps'], 17: ['замовити', 'order'] };
/* «хочу такий» у конструкторі: вибраний колір і тип сайту одразу позначені в брифі, доки людина сама не відповіла інакше */
const pre = {};
function take({ type, pal, adm }) {
  const g = { mood: Math.max(MOODS.findIndex(m => m.p[0] === pal), -1), money: type + 1 }; if (g.mood < 0) g.mood = MOODS.findIndex(m => m.p.includes(pal)); if (adm) g.adm = 0; else if (pre.adm) { B.adm = -1; delete pre.adm; } if (type === 1) { if (!B.goals.length || pre.goal) { goals([0]); pre.goal = true; } } else if (pre.goal) { goals([]); delete pre.goal; }
  let ch = false; if (B.mood < 0 || pre.mood) { ch = B.pal !== pal; B.pal = pal; } for (const k in g) if (B[k] < 0 || pre[k]) { ch ||= B[k] !== g[k]; B[k] = g[k]; pre[k] = true; }
  if (ch && B.step) { draw(0); paint(); }
}
let miss = false;
function draw(focus) {
  const s = B.step; sec.dataset.s = s > N ? s : s ? 'q' : 0; q.innerHTML = VIEW[s](); const Q7 = [0, 2, 3, 4, 5, 6, 7].filter(x => O['q' + x] !== false); cnt.textContent = s <= N ? two(`${Q7.indexOf(s) + 1 || s} з ${Q7.length}`, `${Q7.indexOf(s) + 1 || s} of ${Q7.length}`) : s > 11 && s < 16 ? two(`сайт сьогодні, ${s - 11} з 4`, `site today, ${s - 11} of 4`) : '';
  const lab = s === 19 ? null : S.fix && s === 15 ? ['готово', 'done'] : s === 11 ? (B.way === 'pay' && S.ord !== sig() ? ['замовити', 'order'] : null) : s === 10 || s === 18 && !todo().length ? null : s === 16 ? (S.seen ? ['зробити своїм', 'make it mine'] : ['відкрити сайт', 'open the site']) : NEXT[s] || ['далі', 'next'];
  $('b-back').hidden = !s || s === 10 || s > 17; $('b-next').hidden = !lab; $('b-roll').hidden = !calm.matches || !reel(); $('b-edit').hidden = !(s === 8 || s > 9 && s < 12 || s === 16 || s === 17); if (lab) $('b-next').innerHTML = t2(lab) + (s ? '' : '<svg class="ic" aria-hidden="true"><use href="#arr"/></svg>'); nav.hidden = s === 10 || s === 19; miss = false; $('b-miss').textContent = ''; ownLook();
  X.sized(); place(); if (!ready) { ready = true; paint(true); }
  if (!focus) return;
  if (!calm.matches) q.animate([{ opacity: 0, transform: `translate3d(${focus * 28}px,0,0)` }, { opacity: 1, transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.22,.8,.24,1)' });
  /* поле саме не відкриває клавіатуру: це робить лише дотик людини */
  q.querySelector('h2').focus({ preventScroll: true }); X.align();
}
/* запитання, вимкнені в адмінці, пропускаємо в обидва боки */
function go(s, d = 1) { if (s > 2 && s <= N && cat() >= 0) fetch1(near()); else if (s >= 8) fetch1(B.pick); while (s === 1 || s > 0 && s <= N && O['q' + s] === false) s += d < 0 ? -1 : 1; post.end(); document.activeElement?.blur?.(); B.step = s; if (s !== 8) scrollTo3(s === 13 || s === 14 ? 1 : 0); X.keep(B); draw(d); paint(); play(2600); }
/* назва необов'язкова: без неї макети стоять із «ваш бренд» */
const need = { 2: () => cat() >= 0, 3: () => B.mood >= 0, 4: () => B.goals.length, 5: () => B.have.length, 6: () => B.adm >= 0, 7: () => B.money >= 0 };
/* помилка стоїть окремим рядком над кнопками й нічого не накриває */
function warn(s) { const e = $('b-miss'); if (e.textContent === s) return; e.textContent = s; X.sized(); place(); }
function next() {
  const s = B.step; if (need[s] && !need[s]()) { warn(two('оберіть варіант', 'choose an option')); return; }
  if (s === 0) X.setName(B.name.trim());
  if (s === N) { B.pick = near(); B.unsure = false; go(8); spinAll(); return; }
  /* хто вже лишив контакт, бачить його в полі й може виправити. лист летить ще раз, лише якщо контакт змінився */
  if (s === 8) { S.open = B.unsure; X.setType(kind()); X.setAdm(extra()); go(9); return; }
  if (s === 9) { if (!$('b-mail').value.trim()) { warn(two('впишіть email або telegram', 'type your email or telegram')); if (!touch) $('b-mail').focus(); return; } if (S.last === sig()) { go(10); return; } ship('лишили контакт', () => { B.sent = true; const same = mail.trim() === S.to; S.to = mail.trim(); S.last = sig(); if (same) go(10); else post.start(); }); return; }
  if (s === 16) { if (S.seen) mine(); else look1(); return; }
  if (s === 18) { S.fix = true; go(todo()[0][1]); return; }
  if (S.fix && s > 11 && s < 16) { const n = todo().find(x => x[1] > s); if (n) go(n[1]); else ship('замовили сайт', () => { S.fix = false; go(18); }); return; }
  if (s === 15) { S.seen = false; go(16); spinAll(); return; }
  if (s === 17) { ship('замовили сайт', () => { go(18); spinAll(); }); return; }
  if (s === 11) { ship('замовили старт', () => { S.ord = sig(); draw(0); place(); }); return; }
  go(s + 1);
}
form.addEventListener('submit', e => { e.preventDefault(); next(); });
$('b-back').addEventListener('click', () => { const s = B.step; if (S.fix && s > 11 && s < 16) ship('замовили сайт', () => { S.fix = false; go(18, -1); }); else go(s === 12 ? 10 : s - 1, -1); });
$('b-edit').addEventListener('click', () => go(B.step > 11 ? 12 : 0, -1));
/* кнопка є лише для тих, хто вимкнув рух у системі: сам сайт у них не гортається */
const roll = () => { clearTimeout(reelT); nextPart(); };
$('b-roll').addEventListener('click', roll);
q.addEventListener('click', e => { const z = e.target.closest('[data-step]'); if (z) { S.fix = true; go(+z.dataset.step); return; } const m = e.target.closest('[data-reach]'); if (m) { const u = ST.links[m.dataset.reach][2]; if (!u) { $('b-note').textContent = two('тут відкриється контакт студії.', 'the studio contact opens here.'); X.sized(); place(); } else if (u.startsWith('https:')) open(u, '_blank', 'noopener'); else location.href = u; return; } const w = e.target.closest('.way'); if (!w) return; const y = w.dataset.way; if (y === 'look') return look1(); B.way = y; if (y === 'today') { S.fix = false; S.nn = !B.name.trim(); if (S.cat !== cat()) { S.cat = cat(); S.it = [{}, {}, {}]; S.say = null; } ST.send('brief', { ...pack(), step: 'збирають сайт самі' }).catch(() => {}); go(12); } else if (y === 'pay') go(11); else ship(y === 'proto' ? 'хочуть прототип' : 'хочуть поговорити', () => go(11), w.querySelector('small')); });
q.addEventListener('change', e => { if (e.target.type === 'file') photo(+e.target.dataset.j, e.target.files[0]); });
/* своє слово = вибір, тому заповнене поле чорне, як вибрана картка. was = слова, які вернуться, якщо картку зняти */
let was = '';
const ownLook = () => $('b-own')?.closest('.line').classList.toggle('full', !!B.own.trim());
/* другий дотик до вибраної відповіді знімає вибір */
const FREE = ['what', 'mood', 'adm', 'money', 'dom'];
q.addEventListener('click', e => { const i = e.target, n = i.name; if (i.type !== 'radio' || !FREE.includes(n) || (n === 'dom' ? S.dom : B[n]) !== +i.value) return;
  setTimeout(() => { i.checked = false; warn(''); if (n === 'dom') { S.dom = -1; $('b-url').hidden = true; X.sized(); place(); return; } B[n] = -1; delete pre[n]; if (n === 'what') { S.it = [{}, {}, {}]; S.say = null; if (was) { B.own = $('b-own').value = was; was = ''; ownLook(); } } if (n === 'mood') delete B.pal; paint(); X.keep(B); }, 0); });
let typeT = 0;
q.addEventListener('input', e => { const i = e.target, v = +i.value; if (i.type === 'file') return; warn('');
  if (i.dataset.s) { const k = i.dataset.s, j = k[1]; if (/^[np]\d$/.test(k)) S.it[j][k[0]] = i.value; else if (k === 'bn') B.name = i.value; else S[k] = i.value; clearTimeout(typeT); typeT = setTimeout(() => { if (k === 'bn') X.setName(B.name.trim()); paint(); }, 220); return; }
  if (i.name === 'dom') { S.dom = v; $('b-url').hidden = v === 2; X.sized(); place(); return; } if (i.id === 'b-mail') { mail = i.value; return; }
  if (i.id === 'b-name' || i.id === 'b-own') { B[i.id === 'b-name' ? 'name' : 'own'] = i.value; if (i.id === 'b-own') { was = ''; ownLook(); if (i.value.trim() && B.what >= 0) { B.what = -1; delete pre.what; S.it = [{}, {}, {}]; S.say = null; q.querySelectorAll('input[name=what]').forEach(x => { x.checked = false; }); } } typing = true; clearTimeout(typeT); typeT = setTimeout(() => { typing = false; if (!B.step) X.setName(B.name.trim()); paint(); }, 220); return; }
  if (i.name === 'goal') { goals(i.checked ? [...B.goals.filter(x => x !== v), v] : B.goals.filter(x => x !== v)); delete pre.goal; paint(); }
  else if (i.name === 'have') { const none = HAVE.length - 1; B.have = i.checked ? (v === none ? [none] : [...B.have.filter(x => x !== none), v]) : B.have.filter(x => x !== v); q.querySelectorAll('input').forEach((x, j) => x.checked = B.have.includes(j)); }
  else if (i.name === 'pick') { pick(v); return; } else if (i.name) { B[i.name] = v; delete pre[i.name]; if (i.name === 'what') { S.it = [{}, {}, {}]; S.say = null; if (B.own.trim()) was = B.own; B.own = ''; $('b-own').value = ''; ownLook(); } if (i.name === 'mood') delete B.pal; paint(); }
  X.keep(B); });
function pick(i) { scrollTo3(0); B.unsure = i === LAYS.length; B.pick = B.unsure ? near() : i; fetch1(B.pick); const r = q.querySelector(`input[name=pick][value="${i}"]`); if (r) r.checked = true; const y = $('b-why'); if (y) { y.textContent = whyPick(); X.sized(); place(); } aim(); X.keep(B); play(2100); }
/* телефони можна гортати пальцем убік, а дотик до середнього гортає сам сайт */
stage.addEventListener('pointerdown', e => { if (!reel() && !trio() || e.target === live) return; clearTimeout(reelT); hold = { x: e.clientX, d: 0 }; X.wake(); });
addEventListener('pointermove', e => { if (hold) { hold.d = e.clientX - hold.x; X.wake(); } }, { passive: true });
addEventListener('pointerup', e => { if (!hold) return; const d = hold.d; hold = null; X.wake(); if (trio()) { if (Math.abs(d) < 8) { const c = W3 / 2 + sec.getBoundingClientRect().left, z = T.map(t => Math.abs(e.clientX - c - t.g[0])); pick(z.indexOf(Math.min(...z))); } return; } if (B.step > 10) { if (Math.abs(d) < 8) roll(); else play(); return; } if (Math.abs(d) > 36) pick((B.pick + (d < 0 ? 1 : 2)) % 3); else if (Math.abs(d) < 8) { const c = Z.x + W3 / 2 + sec.getBoundingClientRect().left, w = BW * U3 * T[B.pick].g[2] / 2; if (e.clientX > c + w) pick((B.pick + 1) % 3); else if (e.clientX < c - w) pick((B.pick + 2) % 3); else roll(); } else play(); });
for (const k of ['pointercancel', 'blur']) addEventListener(k, () => { if (hold) play(2300); hold = null; X.wake(); });

let said = false;
return { hello: () => { if (!said) { said = true; if (!B.step) spinAll(); } }, fresh: () => { if (B.step || !ready || typing) return; const f = $('b-name'); if (f && f !== document.activeElement) f.value = B.name = X.name(); paint(); }, edit: { bt: BT, cats: CATS, moods: MOODS, goals: GOALS, have: HAVE, adm: ADM, money: MONEY, lays: LAYS }, peek: s => { if (s === 8 && (cat() < 0 || B.goal < 0)) return; B.step = s; draw(0); paint(); }, col: () => B.step ? '#E6EBF0' : O.in1, tick, state: () => B, load: d => { if (!d) return; if (d.adm === undefined && d.step > 5) d = { ...d, step: d.step > 6 ? d.step + 1 : 6 }; Object.assign(B, d); if (!d.goals) goals(d.goal >= 0 ? [d.goal] : []); if (B.what >= 0) B.own = ''; if (B.step > 11 || B.step === 11 && B.way === 'pay' && !kind()) B.step = 10; if (B.step === 1) B.step = 0; }, show: v => { if (on === v) return; on = v; if (v) { heat(); play(); } else { clearTimeout(reelT); if (part) scrollTo3(0); } }, resize: () => { ready = false; draw(0); }, start: set => { if (set) take(set); } };
};
