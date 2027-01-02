/* бриф: справа → готовий сайт під неї → що вже є → скільки сторінок, чи потрібен магазин і точна ціна → контакт → лист летить → дякуємо.
   оплати тут немає: кінець один, безкоштовний прототип. на сайті заявка йде через send.js.
   makeBrief(X) отримує від app.js спільні речі: клас Phone, помічники екрана, ціну. стан B = відповіді людини.
   кроки: 2 справа, 8 сайт (лише коли він саме про цю справу), 5 що є, 6 сторінки, магазин і ціна, 9 контакт, 19 лист, 10 дякуємо */
window.makeBrief = X => {
const { ADMV, O, $, esc, two, calm, WIDE, IMG, Phone, rot, em, bx, fitSet, touch, total, usd, pg, roll } = X;
const BW = 451, BH = 943;

/* ---------- що питаємо ---------- */
const HAVE = [['логотип', 'a logo'], ['фото', 'photos'], ['тексти', 'texts'], ['домен', 'a domain'], ['старий сайт', 'an old site'], ['поки нічого', 'nothing yet']];
/* слова запитань. власник міняє їх в адмінці, новий рядок = перенос у заголовку */
const BT = {
  b2h: ['створимо сайт зараз?', 'shall we make your site now?'], b2p: ['оберіть свою нішу.', 'choose your niche.'], b2s: ['які саме послуги?', 'which services exactly?'], b5h: ['що у вас уже є?', 'what do you already have?'], b5p: ['можна обрати кілька.', 'choose as many as you like.'], b6h: ['скільки сторінок?', 'how many pages?'], b6s: ['магазин', 'store'], b6d: ['каталог, кошик, оплата карткою', 'catalogue, cart, card payments'], b6m: ['треба більше? обговоримо.', 'need more? let’s talk.'], b7n: ['отримати безкоштовний прототип', 'get a free prototype'], th: ['це ваш сайт', 'this is your site'], tp: ['блоки, тексти й будь-які візуальні елементи можна додавати, прибирати й переміщати. 2 ітерації правок входять у ціну.', 'blocks, texts and any visual elements can be added, removed and moved. 2 rounds of changes are included in the price.'] };
const bt = k => t2(BT[k]).replace(/\n+/g, '<br>');
/* what = чия справа (номер із cat), own = своїми словами, job = картка, pages і shop = з чого складається ціна */
const B = { step: 2, what: -1, own: '', job: -1, have: [], pages: 1, shop: false, pick: 0, sent: false };
/* справи: own мають свій готовий сайт. pic = картинка справи (img/niche-*.webp, одна серія: те саме світло, ракурс і підлога), wall = колір її стіни, на ньому стоїть назва. для справ без свого сайту крок із сайтом минаємо, а в телефоні стоїть обкладинка: чужого сайту людина не бачить (31.12.2026, його слово).
   t = який шаблон (без own лише для показу адмінки), cat = чиї товари показувати, own = сайт саме про цю справу.
   з'явився новий шаблон: додати його в ex/build.mjs і поставити тут t та own */
/* картки стоять у цьому порядку. номери в JOBS не міняти: на них спираються слова адмінки й збережені відповіді */
const CARDS = [0, 1, 2, 12, 3, 6, 10, 11, 4, 5, 7, 8, 9]; /* спершу справи з готовим сайтом, далі решта. wide = де картка широка, на дві клітинки: d комп’ютер (у кожному з 5 рядів по одній, в останньому ще поле «своїми словами»), t планшет (5 рядів), p телефон (8 рядів). ряди повні, тож змінюється кількість карток або порядок: перерахувати */
const JOBS = [
  { uk: 'барбершоп', en: 'barbershop', t: 0, cat: 5, own: true, pic: 'barber', wall: '#114931' },
  { uk: 'психолог', en: 'therapist', t: 2, cat: 5, own: true, pic: 'psy', wall: '#2C2968' },
  { uk: 'вироби з глини', en: 'pottery', t: 1, cat: 4, own: true, pic: 'home', wall: '#744300', wide: 'd p' },
  { uk: 'ресторан', en: 'restaurant', t: 3, cat: 6, own: true, pic: 'rest', wall: '#5C140C' },
  { uk: 'салон краси', en: 'beauty salon', t: 0, cat: 5, own: false, pic: 'salon', wall: '#631B48' },
  { uk: 'послуги', en: 'services', t: 2, cat: 5, own: false, pic: 'serv', wall: '#06435F' },
  { uk: 'одяг', en: 'clothes', t: 6, cat: 0, own: true, pic: 'cloth', wall: '#0B3B80' },
  { uk: 'косметика', en: 'skincare', t: 1, cat: 1, own: false, pic: 'care', wall: '#105346' },
  { uk: 'прикраси', en: 'jewellery', t: 1, cat: 3, own: false, pic: 'gem', wall: '#701235', wide: 'd' },
  { uk: 'їжа', en: 'food', t: 1, cat: 2, own: false, pic: 'food', wall: '#732C00', wide: 'd t p' },
  { uk: 'ремонт', en: 'renovation', t: 4, cat: 7, own: true, pic: 'fix', wall: '#2A353D' },
  { uk: 'кав’ярня', en: 'coffee shop', t: 5, cat: 8, own: true, pic: 'kava', wall: '#3C2012', wide: 'd t p' },
  { uk: 'взуття', en: 'shoes', t: 7, cat: 10, own: true, pic: 'shoe', wall: '#35390C', wide: 'd' }
];
/* «послуги» самі нічого не кажуть, тож питаємо, які саме: слова йдуть у те саме поле (B.own), а далі людина йде шляхом своїх слів, з обкладинкою «послуг» */
const SVC = 5, SV = [['клінінг', 'cleaning'], ['юрист', 'lawyer'], ['репетитор', 'tutor'], ['фотограф', 'photographer']], svc = () => B.job === SVC;
/* слова людини про справу. саме слово «послуги» чи одна літера не відповідь */
const word = () => { const s = B.own.trim(), l = s.replace(/[^\p{L}]+/gu, ' ').trim(); return l.replace(/ /g, '').length < 2 || /^((різні|інші|усі|всі|мої|наші|будь які|other|various|all|my|our) )?(послуг[аиу]|сервіси?|services?)$/i.test(l) ? '' : s; };
/* у телефон і на готовий сайт іде початок сказаного: там місця на один рядок, а в заявку йдуть усі слова */
const brief1 = () => { const s = B.own.trim().replace(/\s+/g, ' '); return s.length <= 60 ? s : s.slice(0, 58).replace(/\s+\S*$/, '').replace(/[\s,.;:]+$/, '') + '…'; };
const job = () => svc() && word() ? undefined : JOBS[B.job], what = () => B.job < 0 || svc() ? -1 : JOBS[B.job].cat;
/* cat: 0 одяг, 1 косметика, 2 їжа, 3 прикраси, 4 вироби з глини, 5 послуги, 6 ресторан, 7 ремонт, 8 кав'ярня, 9 = своїми словами й ні на що з цього не схоже, 10 взуття */
const SHOE = { test: s => /взутт|крос+[іо]во?к|обув|кеди|(^|\s)кедів|черевик|чоб[оі]т|туфе?л|босоніж|капц|тапоч|сандал|мокасин|shoes?\b|sneaker|trainers|(^|\s)boots?\b|footwear|sandals/i.test(s) && !/ремонт|чистк|хімчист|прокат|пошит|майстерн|repair|cleaning|cobbler/i.test(s) }, WEAR = { test: s => /одяг|футбол(к|ок)|худі|світшот|сукн|плать|куртк|пальт|плащ|дощовик|білизн|джинс|clothes|clothing|apparel|fashion|t-?shirt|hoodie|dress|jacket/i.test(s) && !/ремонт|хімчист|прокат|оренд|пошит|ательє|постільн|repair|rental|tailor|dry.?clean/i.test(s) }, CUP = /кав.?ярн|кофейн|еспресо|(^|\s)кав[аиуі](?=$|[\s,.])|обсмаж|coffee|espresso/i, EAT = /ресторан|кафе|піцер|суші|бістро|бургер|пекарн|їдальн|кейтерин|restaurant|caf[eé]|pizz|sushi|bistro|burger|bakery|catering/i, FIX = { test: s => /ремонт|оздоблен|будівниц|дизайн.{0,3}інтер|плиточн|маляр|renovat|refurbish|interior/i.test(s) && !/авто|машин|телефон|ноутбук|технік|взутт|годинник|одяг|велосип|car\b|phone|laptop|shoe|bike/i.test(s) }, cat = () => B.what >= 0 ? B.what : word() ? (WEAR.test(B.own) ? 0 : SHOE.test(B.own) ? 10 : CUP.test(B.own) ? 8 : EAT.test(B.own) ? 6 : FIX.test(B.own) ? 7 : 9) : -1;
/* готові сайти з templates/: ex/meta.js має їхні назви, слова й кольори, img/ex-* їхні екрани. порядок: 0 барбершоп, 1 глек, 2 психолог, 3 ресторан, 4 ремонт, 5 кав’ярня, 6 одяг, 7 взуття */
const EX = window.EXM, KIND = ['барбершоп', 'магазин кераміки', 'психолог', 'ресторан', 'ремонт квартир', 'кав’ярня', 'магазин одягу', 'магазин взуття'];
/* найближчий: одяг → одяг, взуття → взуття, кав’ярня → кав’ярня, інший заклад із їжею → ресторан, ремонт і оздоблення → ремонт, товари → магазин, розмова й порада → психолог, решта послуг → запис до майстра */
const TALK = /псих|терап|консульт|коуч|юрист|адвокат|бухг|нотар|курс|навч|викла|репет|тренер|лікар|law|therap|coach|consult|tutor|course/i, near = () => { if (job()) return job().t; const c = cat(), w = B.own.toLowerCase(); return !c ? 6 : c === 10 ? 7 : c > 0 && c < 5 ? 1 : c > 5 && c < 9 ? c - 3 : TALK.test(w) ? 2 : c === 9 && B.shop ? 1 : 0; };
const exact = () => { const k = near(); return job() ? job().own : k === 1 ? false : k === 6 ? !cat() : k > 2 ? cat() === k + 3 : k ? /псих|терап|psych|therap/i.test(B.own) && !/фізіо|physio/i.test(B.own) : /барбер|стриж|перукар|barber|haircut/i.test(B.own); };
/* справу вже назвали, а свого сайту для неї немає */
const bare = () => cat() < 0 ? svc() : !exact();
const N = 6, sec = $('brief'), form = $('bform'), q = $('bq'), nav = $('bnav'), zone = $('bzone'), stage = $('trio'), cnt = $('bcount'), t2 = a => two(a[0], a[1]);
/* ---------- екран макета ---------- */
/* екран готового сайту: знімок шаблону, а назва бренду й перша фраза живі. e = міра: 1em телефона = 10, сайт знято на ширині 400 */
const px = v => (v * .105).toFixed(2) + 'em', H1 = [106, 52.6, 53.6, 89.6, 92, 75.6, 69.6, 32];
function shown(i) {
  const m = EX[i], c = m.css, hc = c.hc || c.paper, own = brief1(), pic = j => `background:${c.wall} url(${IMG('ex-' + m.k + j)}) 50%/100% 100%`;
  const hd = (col, sh) => `<b class="exn" style="color:${col};font-size:${px(20 * (c.fsl || 1))}"><svg viewBox="0 0 24 24" fill="currentColor">${m.mark}</svg><span>${esc(m.name)}</span></b>`;
  const hero = `<div class="exh" style="color:${hc}"><b style="font-size:${px(H1[i])}">${esc(m.h).replace(/\n/g, '<br>')}</b><p ${own ? 'class="own"' : ''}>${esc(own || m.p)}</p></div>`;
  const sc = (j, st, x) => `<div class="sc ex ex-${m.k}" style="top:${j * 91.2}em;${st};--fd:${c.fd.replace(/"/g, "'")};--fw:${c.fw};--ls:${c.ls};--lh:${c.lh};--bf:${c.fb || 'Onest'}">${x}</div>`;
  const ask = hd(i > 5 ? hc : c.paper), mt = hd(i > 5 || i % 3 && i < 5 ? hc : '#fff');
  return `<div class="pg">${sc(0, pic(0), hd(hc) + hero)}${sc(1, pic(1), mt)}${sc(2, pic(2), ask)}</div>`;
}
/* екрани прикладів вантажимо не з відкриттям сторінки, а коли бриф уже близько або сторінка вже спокійна */
let warm = false; const heat = () => { if (!warm) { warm = true; if (ready) paint(true); } }; addEventListener('load', () => setTimeout(heat, 3500));
/* сам живий приклад тягнемо в кеш наперед, щойно зрозуміло, який підходить. решту не чіпаємо */
const got = {}; function fetch1(i) { const m = EX[i]; if (got[i] || window.EXU) return; got[i] = true; for (const u of [...m.pre, ...(m[innerWidth >= innerHeight ? 'l' : 'p2'] || [])]) fetch('ex/' + u, { priority: 'low' }).catch(() => {}); }
/* у кожної послуги своя обкладинка (img/niche-sv-*.webp, та сама серія). test = слова людини, коли пише сама. не = ремонт чи продаж того самого, це вже інша справа */
const SVP = [['sv-clean', '#0A5650', /клін[іи]нг|прибиран|прибиральн|(^|\s)мит(тя|и) (вікон|вікна)|хімчист|cleaning|cleaner/i], ['sv-law', '#192A4F', /юрист|юридич|адвокат|нотар|правнич|\blaw(yer|s?\b)|legal|attorney|notary/i], ['sv-tutor', '#1C4129', /репетит|викладач|вчител|уроки|навчанн|підготовк.{0,6}(нмт|зно)|(^|\s)курси|tutor|teacher|lessons/i], ['sv-photo', '#65110D', /фотограф|фотосес|фотозйом|фотостуд|photograph|photo ?(shoot|studio)/i]], NOTSV = /ремонт|продаж|магазин|оренд|прокат|repair|shop|store|rental/i;
/* те саме для ніш без свого готового сайту, коли людина назвала їх своїми словами: салон, косметика, прикраси, їжа */
const NP = [[4, /салон.{0,3}крас|манікюр|педикюр|космет[оі]лог|візаж|бров|beauty|nail|lash|brow/i], [7, /косметик|догляд.{0,6}(шкір|облич)|парфум|skincare|cosmetics|perfume/i], [8, /прикрас|ювелір|біжутер|каблучк|сережк|jewel/i], [9, /(^|\s)їж[аіу]|продукти|овоч|фрукт|(^|\s)сир(и|оварн)|(^|\s)мед(?=$|\s)|food|grocer|cheese/i]];
const face1 = () => { const c = JOBS[B.job], w = word(); if (c && !(svc() && w)) return [c.pic, c.wall]; const k = w && !NOTSV.test(w) && SVP.find(x => x[2].test(w)); if (k) return k; const n = w && NP.find(x => x[1].test(w)); return n ? [JOBS[n[0]].pic, JOBS[n[0]].wall] : 0; };
const warmSv = () => { if (!warmSv.ok) { warmSv.ok = true; SVP.forEach(x => { new Image().src = IMG('niche-' + x[0]); }); } };
/* справа без свого сайту: її обкладинка й назва, а для своїх слів, що ні на що не схожі, самі слова на спокійному екрані */
function cover() {
  const c = JOBS[B.job], f = face1(), s = c && !(svc() && word()) ? two(c.uk, c.en) : brief1(), long = Math.max(...s.split(/\s+/).map(w => w.length)), fs = Math.min(7.4, 64 / long, s.length > 40 ? 4.4 : s.length > 24 ? 5.4 : 9);
  return `<div class="pg"><div class="sc cvr${f ? '' : ' own'}"${f ? ` style="background:${f[1]}"` : ''}>${f ? `<i style="background-image:url(${IMG('niche-' + f[0])})"></i>` : ''}<div class="cvt"><b style="font-size:${fs.toFixed(2)}em">${esc(s)}</b></div></div></div>`;
}
const face = i => !warm ? '<div class="pg"></div>' : i === B.pick && bare() && (B.job >= 0 || B.step > 2) ? cover() : shown(i);
/* ---------- три телефони ---------- */
const T = [0, 1, 2].map(i => { const e = document.createElement('div'); e.className = 'slab tr'; e.innerHTML = '<div class="ly scr"></div><div class="bez"></div><div class="ly shine"></div>'; stage.append(e); const p = new Phone(e); return { p, e, scr: e.firstChild, v: null, g: [0, 0, 1, 0, 0, 0, 1], kick: 0, kv: 0, spin: 0, sv: 0, st: 0, wait: 0, h: '' }; });
const live = Object.assign(document.createElement('button'), { id: 'b-live', type: 'button', hidden: true }); stage.append(live); live.addEventListener('click', () => own8());
/* темна кнопка зі світлим обідком: її видно і на світлому, і на темному прикладі. значок каже, що сайт відкриється на весь екран */
const label = s => { if (live._s !== s) { live._s = s; live.innerHTML = s + '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg>'; } };
/* показ адмінки з картки «зручна адмінка» на сторінці: замовлення в ній про справу людини */
const admD = () => ({ k: B.pick, name: EX[B.pick].name }), admin = (d, back) => SITE.board(el => ADMV.live(el, d), two('показ', 'preview'), back);
/* телефонів завжди три, хоч скільки буде шаблонів: SL = який шаблон у якому телефоні, F = телефон попереду.
   поруч вони стоять лише до вибору справи: на вході в бриф і на запитанні про справу, поки її не обрано. далі видно тільки обраний сайт */
let SL = [0, 1, 2], F = 0; const NX = EX.length;
const seat = () => { const k = SL.indexOf(B.pick); if (k >= 0) F = k; SL[F] = B.pick; SL[(F + 1) % 3] = (B.pick + 1) % NX; SL[(F + 2) % 3] = (B.pick + NX - 1) % NX; };
let U3 = .4, W3 = 1, H3 = 1, Z = null, part = 0, tilt = 0, on = false, ready = false;
function paint(first) {
  seat(); if (B.step === 2 && Z) aim(); T.forEach((t, i) => { if (i !== F && !t.g[6]) { if (first) t.h = ''; return; } /* телефон, якого не видно, нічого не вантажить */ const h = face(SL[i]); if (h === t.h && !first) return; t.h = h; const old = t.scr.querySelectorAll('.pg'); t.scr.insertAdjacentHTML('beforeend', h); const e = t.scr.lastElementChild; e.style.transform = `translate3d(0,${i === F ? -part * 91.2 : 0}em,0)`; fitSet({ type: e }, U3); e.querySelectorAll('.t34.hd').forEach(() => {});
    if (first || calm.matches || !old.length) { old.forEach(x => x.remove()); return; }
    /* нова версія екрана проявляється поверх старої, телефон ледь киває */
    old.forEach((x, j) => { if (j < old.length - 1) x.remove(); }); t.kv += 90; const o = old[old.length - 1]; e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: i * 70, fill: 'backwards', easing: 'ease-out' }).finished.then(() => o.remove()).catch(() => o.remove()); });
  X.wake();
}
function scrollTo3(n) { const up = n < part; part = n; T.forEach((t, i) => { const e = t.scr.lastElementChild; if (e) { e.style.transition = up ? 'transform 1.25s cubic-bezier(.6,0,.2,1)' : ''; e.style.transform = `translate3d(0,${i === F ? -n * 91.2 : 0}em,0)`; } }); }
/* сайт в обраному телефоні гортає себе сам: свайп, пауза, свайп, спокійно вгору і знову. рухає його CSS, тож між свайпами нічого не рахується.
   зупиняється, коли блок не на екрані або людина торкнулася телефона */
const reel = () => B.step > 2 && B.step < 9 && !bare() ? [0, 1, 2] : null;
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
  seat();
  if (B.step === 19) { post.aim(); return; }
  const { w, h, x, y } = Z, solo = B.step > 2 || B.step === 2 && B.job >= 0 /* після вибору справи на екрані лише її сайт */, solo1 = solo && B.step !== 2 && B.step !== 8, wide = WIDE.matches, tiny = h < 96;
  T.forEach((t, i) => { const d = (i - F + 4) % 3 - 1;
    { const try1 = B.step === 8, s = Math.min(h * (wide ? .96 : .98) / (BH * U3), w * (wide ? .42 : .7) / (BW * U3), wide ? 1 : try1 ? 1.24 : 1.02) * (try1 ? wide ? .97 : .92 : 1), near = d === 0; t.g = [x + d * (wide ? Math.min(w * .31, BW * U3 * s * 1.02) : Math.max(w * .4, BW * U3 * s * .86)) * (solo ? 1.5 : 1), y - (try1 ? h * (wide ? .012 : .04) : 0), near ? s : s * .8, near ? 3 : 5, near ? (solo1 ? -14 : -7) : d * -30, 0, solo && (!near || h < 64) || h < 72 ? 0 : 1]; t.z = near ? 3 : 1; }
    if (t._z !== t.z) { t._z = t.z; for (const e of [t.e, t.p.sh, t.p.cv]) e.style.zIndex = t.z; } });
  live.hidden = B.step !== 8 || h < 200; if (!live.hidden) { label(two('подивитись сайт', 'see the site')); const g = T[F].g; live.style.left = W3 / 2 + g[0] + 'px'; live.style.top = H3 / 2 + g[1] + BH * U3 * g[2] / 2 + (WIDE.matches ? 6 : 0) + 'px'; }
  if (!T[0].v || calm.matches) T.forEach(t => { t.v = [...t.g]; }); X.wake();
}
function spinAll() { if (!calm.matches) T.forEach((t, i) => { t.wait = .05 + ((i - F + 4) % 3) * .12; t.st += 360; }); }
/* лист: телефон з обраним сайтом сідає в конверт, конверт закривається й летить. рухаються лише transform і прозорість.
   задня стінка стоїть за телефоном, кишеня й клапан перед ним */
const post = (() => {
  const P = (d, f) => `<path d="${d}" fill="${f}" stroke="${f}" stroke-width="16" stroke-linejoin="round"/>`, sv = s => `<svg viewBox="0 0 290 200" aria-hidden="true">${s}</svg>`;
  let a = null, b = null, ph = 0, T0 = [], H = 0, xc = 0, yc = 0; const at = (ms, f) => T0.push(setTimeout(f, ms));
  const both = (k, o) => [a, b].forEach(e => e.animate(k, { fill: 'both', ...o }));
  function aim() {
    if (!a || !Z) return; H = Math.min(Z.h * .46, 200, Z.w * .68 / 1.45); xc = Z.x; yc = Z.y + H * .46;
    [a, b].forEach(e => Object.assign(e.style, { width: H * 1.45 + 'px', height: H + 'px', left: W3 / 2 + xc - H * .725 + 'px', top: H3 / 2 + yc - H / 2 + 'px' }));
    const s = H * .84 / (BH * U3); T.forEach((t, i) => { const me = i === F; t.g = [xc, ph ? yc - H * .02 : yc - H * .92, s, 0, ph ? 0 : -10, 0, me && ph < 2 ? 1 : 0]; t.z = me ? 3 : 1; if (t._z !== t.z) { t._z = t.z; for (const e of [t.e, t.p.sh, t.p.cv]) e.style.zIndex = t.z; } }); X.wake();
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
    at(2860, () => { go(10); if (!calm.matches) T.forEach((t, i) => { if (i === F) { t.v[6] = 0; } }); });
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
const H = (h, p = '') => `<h2 tabindex="-1">${h}</h2>${p ? `<p>${p}</p>` : ''}`;
const area = (id, v, p, x = '') => `<div class="line area"><textarea id="${id}" rows="4" placeholder="${p}" aria-label="${p}" autocomplete="off" spellcheck="false" ${x}>${esc(v)}</textarea></div>`;
const line = (id, v, p, x = '') => `<div class="line"><input id="${id}" value="${esc(v)}" placeholder="${p}" aria-label="${p}" autocomplete="off" spellcheck="false" ${x}></div>`;
/* кольорові іконки до відповідей: рамка 24, лінія 2, м'яка заливка того самого кольору. колір читається і на білому, і на чорному (вибраному) рядку */
const IC = {
  bag: ['#E8480C', '<path class="f" d="M5 8h14l1 12.500H4z"/><path d="M8.500 11V7a3.500 3.500 0 0 1 7 0v4"/>'],
  logo: ['#9B4DFF', '<circle class="f" cx="9" cy="9" r="5.500"/><rect class="f" x="10" y="10" width="10.500" height="10.500" rx="2.500"/>'],
  photo: ['#0A8F5B', '<rect class="f" x="3.500" y="4.500" width="17" height="15" rx="3"/><path d="M4 16.500l4.500-4.500 7 7M13.500 16.500l3-3 3.500 3.500"/><path d="M15.500 9h.01"/>'],
  text: ['#E8480C', '<path d="M4 7V4.500h11V7M9.500 4.500v14M7 18.500h5M16 12h4.500M16 16h4.500"/>'],
  globe: ['#2F6BFF', '<circle class="f" cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c5 5 5 12 0 17c-5-5-5-12 0-17"/>'],
  page: ['#B87800', '<rect class="f" x="3.500" y="4.500" width="17" height="15" rx="3"/><path d="M3.500 9.500h17M7.500 14h5"/>'],
  none: ['#E0338A', '<circle class="f" cx="12" cy="12" r="8.500"/><path d="M8.500 12h7"/>'],
  lips: ['#E0338A', '<rect class="f" x="7.500" y="13" width="9" height="8" rx="1.500"/><path d="M9 13V9.500h6V13"/><path class="f" d="M9.500 9.500V5.500L14.500 3v6.500z"/>'],
  work: ['#2F6BFF', '<rect class="f" x="3.500" y="7.500" width="17" height="12.500" rx="3"/><path d="M8.500 7.500V6a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v1.500M3.500 13h17M12 11.800v2.400"/>'],
  pump: ['#0A8F5B', '<rect class="f" x="6" y="10.500" width="12" height="10.500" rx="3"/><path d="M10 10.500V7.500h4v3M12 7.500V4H7.500M9.500 15.800h5"/>'],
  ring: ['#9B4DFF', '<circle cx="12" cy="15" r="6"/><path class="f" d="M9.500 9.500L6.500 6l2-2.500h7l2 2.500-3 3.500z"/>'],
  apple: ['#E8480C', '<path class="f" d="M12 8c-2-1.700-7.500-1.500-7.500 4.500 0 4 2.500 8 5 8 1 0 1.500-.5 2.500-.5s1.500.5 2.500.5c2.500 0 5-4 5-8 0-6-5.500-6.200-7.500-4.500z"/><path d="M12 8c0-2.500 1-4 3-4.500"/>'],
};
const ico = k => `<svg class="gi" viewBox="0 0 24 24" style="--i:${IC[k][0]}" aria-hidden="true">${IC[k][1]}</svg>`;
const ICS = { job: { 4: 'lips', 5: 'work', 7: 'pump', 8: 'ring', 9: 'apple' }, have: ['logo', 'photo', 'text', 'globe', 'page', 'none'] };
const rows = (n, l, c) => `<div class="rows chips">${l.map((s, i) => `<label class="row"><input type="checkbox" name="${n}" value="${i}" ${c.includes(i) ? 'checked' : ''}><span>${ico(ICS[n][i])}${s}</span></label>`).join('')}</div>`;
/* контакт (30.12.2026 23:23, його слово): пошта або telegram. телефону в брифі немає, бо посилання на прототип на номер не надішлеш.
   reach(v) → { v: що зберегти } або { bad: чого бракує }. вид пошти той самий, що address() у скрипті заявок: інакше сайт прийняв би адресу, на яку лист не піде */
const EMAIL = /^(?!\.)(?!.*\.[.@])[a-z0-9.!#$%&'*+\/=?^_`{|}~-]{1,64}@([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/i;
function reach(v) {
  const s = v.slice(0, 300).normalize('NFKC').replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, '').replace(/[\u2010-\u2015\u2212]/g, '-').replace(/\s+/g, ' ').trim().replace(/^(mailto|tel):\s*/i, '');
  const e = s.replace(/^[<("'«]+|[>)"'».,;:]+$/g, ''); if (e.length < 255 && EMAIL.test(e)) return { v: e }; return { bad: s ? 'mail' : '' };
}
const BAD = { '': ['впишіть пошту', 'enter your email'], mail: ['перевірте пошту: схоже, в адресі помилка', 'check the email: there seems to be a typo'] };
/* помилка стоїть під самим полем і зникає, щойно людина почала виправляти. введене лишається. на телефоні ховаємо клавіатуру: під нею помилки не видно */
function wrong(k) { const e = $('b-bad'), i = $('b-mail'); if (!e) return; const x = k === undefined ? '' : t2(BAD[k]); if (e.textContent === x) return; e.textContent = x; x ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid'); X.sized(); place(); }
/* куди пішов контакт: пошта = лист, телефон = повідомлення */
const sentTo = () => { const c = mail.trim(); return [c.includes('@') ? (ST.mailed ? two('лист надіслано на', 'letter sent to') : two('заявку надіслано. відповімо на', 'request sent. we will reply to')) : two('заявку надіслано. напишемо вам на', 'request sent. we will write to'), c]; };
/* посилання на бота готове ще до дотику, тож telegram відкривається тим самим дотиком, а заявка летить поруч. немає бота = лишається пошта */
const TGC = 'telegram', bot = () => window.STUDIO ? window.STUDIO.tg : '#brief';
const how = () => bot() ? two('посилання прийде в telegram або на пошту.', 'the link will come on telegram or by email.') : two('посилання прийде на пошту.', 'the link will come by email.');
/* контакт живе лише в пам'яті сторінки: у збережений стан не потрапляє */
let mail = '', to = window.STUDIO?.via ? TGC : '' /* куди лист уже полетів */, typing = false;
/* крок із сайтом буває, лише коли сайт саме про справу людини */
const tpl = () => [bt('th'), bt('tp'), true];
/* знімки на картках вантажаться, коли людина вже гортає сторінку, а не разом із першим екраном */
let shots = false; const lit = () => { if (shots) return; shots = true; q.querySelectorAll('[data-im]').forEach(e => { e.style.backgroundImage = `url(${IMG(e.dataset.im)})`; }); };
const VIEW = {
  2: () => H(bt('b2h'), bt('b2p')) + `<div class="cats">${CARDS.map(i => { const c = JOBS[i]; return `<label class="cat ${(c.wide || '').replace(/\w/g, 'w$&')}"><input type="radio" name="job" value="${i}" ${B.job === i ? 'checked' : ''}><span style="background-color:${c.wall}"><i class="im" data-im="niche-${c.pic}"${shots ? ` style="background-image:url(${IMG('niche-' + c.pic)})"` : ''}></i><b>${two(c.uk, c.en)}</b><svg class="ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.500l4 4L18 8"/></svg></span></label>`; }).join('')}</div>` + `<div class="svc" id="b-svc" role="group" aria-labelledby="b-svq" ${svc() ? '' : 'hidden'}><p id="b-svq">${bt('b2s')}</p><div class="rows chips">${SV.map(t2).map(s => `<label class="row"><input type="radio" name="svc" value="${s}" ${B.own.trim() === s ? 'checked' : ''}><span>${s}</span></label>`).join('')}</div></div>` + area('b-own', B.own, two('або своїми словами', 'or in your own words'), 'maxlength="200" autocapitalize="off" enterkeyhint="enter"'),
  5: () => H(bt('b5h'), bt('b5p')) + rows('have', HAVE.map(t2), B.have),
  6: () => H(bt('b6h')) + `<div class="calc"><p class="s9"><strong id="b-sum" role="status"></strong></p><div class="r9"><span><b id="b-pg"></b><small>${two(`наступні по ${usd(O.pn)}`, `each extra one ${usd(O.pn)}`)}</small></span>${X.count(B.pages)}</div><label class="r9"><input type="checkbox" role="switch" class="vh" name="shop" ${B.shop ? 'checked' : ''}><span><b>${bt('b6s')} +${usd(O.ps)}</b><small>${bt('b6d')}</small></span><i class="sw9"></i></label></div><p class="note" id="b-max">${bt('b6m')}</p>`,
  8: () => { const t = tpl(); return `<h2 tabindex="-1">${t[0]}</h2><p id="b-why" role="status">${t[1]}</p>`; },
  9: () => H(two('куди надіслати прототип?', 'where should we send the prototype?'), `<span id="b-hw">${how()}</span>`) + line('b-mail', mail, two('пошта', 'email'), 'inputmode="email" autocapitalize="none" enterkeyhint="send" aria-describedby="b-bad"').replace('</div>', `<button type="submit" id="b-snd" hidden>${two('надіслати', 'send')}</button></div>`) + '<p class="bad" id="b-bad" role="alert"></p>' + `<p class="note">${pv() || two('ми отримаємо ваш контакт і відповіді з брифу.', 'we will get your contact and your answers from the brief.')}</p>`,
  /* кінець шляху: подяка й ціна, без запитань і вибору */
  10: () => H(two('дякуємо!', 'thank you!'), to === TGC ? two('зробимо безкоштовний прототип і надішлемо посилання в telegram. натисніть у боті «почати», щоб воно прийшло.', 'we will make a free prototype and send the link on telegram. press start in the bot so that it can reach you.') : to ? two(`зробимо безкоштовний прототип і надішлемо на ${esc(to)}.`, `we will make a free prototype and send it to ${esc(to)}.`) : two('зробимо безкоштовний прототип і надішлемо на вашу пошту.', 'we will make a free prototype and send it to your email.')) + `<dl class="sum"><div><dt>${pg(B.pages)}${B.shop ? ', ' + bt('b6s') : ''}</dt><dd>${usd(total(B.pages, B.shop))}</dd></div></dl>${pv() && `<p class="note">${pv()}</p>`}` + tgo(),
  19: () => { const [h, to] = sentTo(), px = Math.max(15, Math.min(WIDE.matches ? 48 : 34, (WIDE.matches ? Math.max(440, W3 * .36) : W3 - 48) / (to.length * .58))); return `<h2 tabindex="-1" role="status">${h} <span class="adr" style="font-size:${px.toFixed(1)}px">${esc(to)}</span></h2>${pv() && `<p class="note">${pv()}</p>`}`; },
};
/* бот студії: посилання з кодом саме цієї заявки дає сервер разом із «збережено» */
const tgo = () => { const S = window.STUDIO, u = S ? S.bot : '#brief'; return u ? `<a id="b-tg" class="tgo" href="${esc(u)}"${S ? ' target="_blank" rel="noopener"' : ''}>${two('продовжити в telegram', 'continue on telegram')}</a>${to !== TGC || reach(mail).v ? '' : `<button type="button" id="b-alt" class="tgl">${two('краще на пошту', 'email me instead')}</button>`}` : ''; };
const SITE = window.makeSite({ two, IMG });
/* після вибору справи сайт займає весь екран, ніби людина вже на ньому. під ним заголовок, стрілка назад і «далі»; крок 8 у самому брифі лишається під ним як запасний вигляд */
function own8() {
  clearTimeout(reelT); if (!on || !HTMLDialogElement.prototype.showModal) return;
  SITE.mine(EX[B.pick], tpl(), Promise.resolve({ say: brief1(), client: { contact: mail.trim() } }), [() => go(2, -1), next]);
}
/* крок 9: пошта надсилається кнопкою в полі, головна кнопка веде в telegram. бота немає = як раніше, одна кнопка «надіслати» внизу */
const tgb = Object.assign(document.createElement('a'), { id: 'b-go', hidden: true }); $('b-next').after(tgb);
function face9(say) { const nine = B.step === 9, yes = nine && !!bot(); tgb.hidden = !yes; if (!nine) return; $('b-next').hidden = yes; const e = $('b-snd'), h = $('b-hw'); if (e) { e.hidden = !yes; e.classList.toggle('idle', !$('b-mail').value.trim()); } if (h && h.textContent !== how()) h.textContent = how();
  if (yes) { tgb.href = bot(); if (window.STUDIO) { tgb.target = '_blank'; tgb.rel = 'noopener'; } tgb.textContent = say || two('продовжити в telegram', 'continue on telegram'); } tgb.classList.toggle('busy', !!say); }
tgb.addEventListener('click', e => { const S = window.STUDIO; if (tgb.classList.contains('busy') || $('b-snd')?.disabled) { e.preventDefault(); return; } warn(''); wrong();
  /* правильна пошта зберігається теж. з помилкою = не спиняємо людину: посилання прийде в чат */
  const r = reach($('b-mail').value), c = r.v || TGC; mail = r.v || '';
  if (!S || S.preview) { e.preventDefault(); to = TGC; B.sent = true; go(10); return; }
  tgb.href = S.link(c); const href = tgb.href; face9(two('надсилаємо…', 'sending…')); tgb.href = href;
  S.viaTg({ ...pack(), contact: c }).then(() => true, () => false).then(y => { if (y) { to = TGC; last = ''; B.sent = true; if (B.step === 9) go(10); return; } face9(); if (B.step === 9) warn(two('не бачимо відповіді сервера. натисніть ще раз або залиште пошту.', 'we can’t see the server’s answer. press again or leave your email.')); }); });
q.addEventListener('click', e => { if (e.target.closest('#b-alt')) go(9); });
const NEXT = { 6: () => bt('b7n'), 9: () => two('надіслати', 'send') };
/* крок зі сторінками: сума добігає до нового значення одним рухом */
function tag(first) {
  const e = $('b-sum'); if (!e) return; roll(e, total(B.pages, B.shop), first); $('b-pg').textContent = pg(B.pages); X.countSet(q.querySelector('.cnt'), B.pages); $('b-max').style.visibility = B.pages < O.pm ? 'hidden' : '';
}
/* далі без справи не йдемо: від неї залежить сайт. решту кроків можна пройти без відповіді */
const off = s => O['q' + s] === false || s === 8 && bare();
const num = () => { const s = B.step, Q = [2, 8, 5, 6].filter(x => !off(x)), i = Q.indexOf(s) + 1; cnt.textContent = s === 8 || !i ? '' : two(`${i} з ${Q.length}`, `${i} of ${Q.length}`); };
const gate = () => { num(); const n = $('b-next'), no = B.step === 2 && cat() < 0; n.disabled = no; if (B.step === 2) { n.textContent = no ? svc() || B.own.trim() ? two('вкажіть, які саме послуги', 'name the service to continue') : two('оберіть нішу, щоб продовжити', 'choose your niche to continue') : two('далі', 'next'); n.classList.toggle('wait', no); } else n.classList.remove('wait'); };
let miss = false;
function draw(focus) {
  const s = B.step; sec.dataset.s = s > N || s === 2 ? s : 'q'; q.innerHTML = VIEW[s]();
  const lab = s === 10 || s === 19 ? '' : NEXT[s] ? NEXT[s]() : two('далі', 'next');
  $('b-back').hidden = s === 2 || s === 10 || s === 19; $('b-next').hidden = !lab; $('b-roll').hidden = !calm.matches || !reel(); if (lab) $('b-next').innerHTML = lab; $('b-next').classList.toggle('long', s === 6); nav.hidden = !lab; miss = false; $('b-miss').textContent = ''; ownLook(); gate(); tag(true); face9(); if (s > 2 && window.STUDIO?.ask) window.STUDIO.ask().then(() => { if (!busy && !tgb.classList.contains('busy')) face9(); });
  X.sized(); place(); if (!ready) { ready = true; paint(true); }
  if (!focus) return;
  if (!calm.matches) q.animate([{ opacity: 0, transform: `translate3d(${focus * 28}px,0,0)` }, { opacity: 1, transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.22,.8,.24,1)' });
  /* поле саме не відкриває клавіатуру: це робить лише дотик людини */
  q.querySelector('h2').focus({ preventScroll: true }); X.align();
}
/* порядок кроків. запитання, вимкнені в адмінці, і сайт, якого для цієї справи немає, пропускаємо в обидва боки */
const SEQ = [2, 8, 5, 6, 9];
function go(s, d = 1) { if (s > 2 && !bare()) fetch1(B.pick); let i = SEQ.indexOf(s); if (i >= 0) { while (off(SEQ[i]) && SEQ[i + d]) i += d; s = SEQ[i]; } post.end(); document.activeElement?.blur?.(); B.step = s; if (s !== 8) scrollTo3(0); X.keep(B); draw(d); paint(); play(2600); if (s === 8) own8(); }
/* помилка стоїть окремим рядком над кнопками й нічого не накриває */
/* l = ['mail', іконка, адреса, як показати]: посилання в кінці */
function warn(s, l) { const e = $('b-miss'); if (e.textContent === s + (l ? l[3] : '')) return; e.textContent = s; if (l) e.append(Object.assign(document.createElement('a'), { href: l[2], textContent: l[3] })); X.sized(); place(); }
function next() {
  const s = B.step; if (s === 2 && cat() < 0) return;
  if (s === 2) { if (!(bare() && B.job >= 0)) B.pick = near(); go(8); return; }
  if (s === 9) { const r = reach($('b-mail').value); if (!r.v) { wrong(r.bad); touch ? $('b-mail').blur() : $('b-mail').focus(); return; } const c = mail = r.v; mail = c; if (c === to && last === JSON.stringify(pack())) { go(10); return; } ship(() => { B.sent = true; const same = c === to; to = c; if (same) go(10); else post.start(); }); return; }
  go(SEQ[SEQ.indexOf(s) + 1]);
}
form.addEventListener('submit', e => { e.preventDefault(); next(); });
$('b-back').addEventListener('click', () => { go(SEQ[SEQ.indexOf(B.step) - 1], -1); });

/* кнопка є лише для тих, хто вимкнув рух у системі: сам сайт у них не гортається */
const flip = () => { clearTimeout(reelT); nextPart(); };
$('b-roll').addEventListener('click', flip);
q.addEventListener('click', e => { if (!e.target.closest('#b-tg')) return; if (window.STUDIO) { window.STUDIO.wake(); window.STUDIO.gone(); X.keep(B); } else e.preventDefault(); });
/* лічильник сторінок */
q.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; B.pages = Math.min(O.pm, Math.max(1, B.pages + +b.dataset.p)); tag(); X.keep(B); });
/* своє слово = вибір, тому заповнене поле чорне, як вибрана картка. was = слова, які вернуться, якщо картку зняти */
let was = '';
/* поле росте разом із текстом, межу тримає max-height у стилях */
const grow = () => { const t = $('b-own'); if (!t) return; const h = t.offsetHeight; t.style.height = ''; if (t.scrollHeight > t.clientHeight) t.style.height = t.scrollHeight + 'px'; if (t === document.activeElement && t.selectionEnd === t.value.length) t.scrollTop = t.scrollHeight; if (t.offsetHeight !== h) { X.sized(); place(); } };
const ownLook = () => { $('b-own')?.closest('.line').classList.toggle('full', !!B.own.trim()); grow(); };
/* питання про послуги з'являється під картками. список довгий, тож підводимо до нього, якщо його не видно над кнопкою */
function asks(go1) {
  const e = $('b-svc'); if (!e) return; const was = e.hidden; e.hidden = !svc(); q.querySelectorAll('input[name=svc]').forEach(x => { x.checked = x.value === B.own.trim(); }); if (was !== e.hidden) { X.sized(); place(); }
  if (!go1 || e.hidden) return; const d = Math.max($('b-own').closest('.line').getBoundingClientRect().bottom, e.getBoundingClientRect().bottom) - nav.getBoundingClientRect().top; if (d > -8) scrollBy({ top: d + 40, behavior: calm.matches ? 'auto' : 'smooth' });
}
/* другий дотик до вибраної відповіді знімає вибір */
q.addEventListener('click', e => { const i = e.target; if (i.name === 'svc' && B.own.trim() === i.value) setTimeout(() => { B.own = $('b-own').value = ''; said5(); }, 0); });
/* назвали послугу: якщо для неї є свій сайт, він стає в телефон, інакше лишається обкладинка */
const said5 = () => { ownLook(); asks(); gate(); if (!bare()) { B.pick = near(); fetch1(B.pick); } paint(); aim(); X.keep(B); };
q.addEventListener('click', e => { const i = e.target; if (i.name !== 'job' || B.job !== +i.value) return;
  setTimeout(() => { i.checked = false; warn(''); B.job = B.what = -1; if (was) { B.own = $('b-own').value = was; was = ''; ownLook(); } asks(); gate(); paint(); X.keep(B); }, 0); });
new IntersectionObserver(l => nav.classList.toggle('free', l[l.length - 1].intersectionRatio > .98), { rootMargin: '0px 0px -40px 0px', threshold: [.5, .99, 1] }).observe(nav);
let typeT = 0;
q.addEventListener('input', e => { const i = e.target, v = +i.value; warn(''); wrong();
  if (i.id === 'b-mail') { mail = i.value; face9(); return; }
  if (i.name === 'svc') { B.own = $('b-own').value = i.value; was = ''; said5(); return; }
  if (i.id === 'b-own') { B.own = i.value; was = ''; ownLook(); if (i.value.trim() && B.job >= 0 && !svc()) { B.job = B.what = -1; q.querySelectorAll('input[name=job]').forEach(x => { x.checked = false; }); } gate(); typing = true; clearTimeout(typeT); typeT = setTimeout(() => { typing = false; svc() ? said5() : paint(); }, 220); return; }
  if (i.name === 'shop') { B.shop = i.checked; tag(); }
  else if (i.name === 'have') { const none = HAVE.length - 1; B.have = i.checked ? (v === none ? [none] : [...B.have.filter(x => x !== none), v]) : B.have.filter(x => x !== v); q.querySelectorAll('input').forEach((x, j) => x.checked = B.have.includes(j)); }
  else if (i.name === 'job') { B.job = v; B.what = what(); if (svc()) { warmSv(); B.own = B.own.trim() ? B.own : was; was = ''; } else { if (B.own.trim()) was = B.own; B.own = ''; } $('b-own').value = B.own; gate(); ownLook(); asks(true); B.pick = near(); if (!bare()) fetch1(B.pick); paint(); aim(); }
  X.keep(B); });
/* дотик до телефона гортає сам сайт, пальцем телефон можна повернути */
stage.addEventListener('pointerdown', e => { if (B.step < 3 || B.step > 8 || e.target === live) return; clearTimeout(reelT); hold = { x: e.clientX, d: 0 }; X.wake(); });
addEventListener('pointermove', e => { if (hold) { hold.d = e.clientX - hold.x; X.wake(); } }, { passive: true });
addEventListener('pointerup', e => { if (!hold) return; const d = hold.d; hold = null; X.wake(); if (Math.abs(d) < 8) flip(); else play(); });
for (const k of ['pointercancel', 'blur']) addEventListener(k, () => { if (hold) play(2300); hold = null; X.wake(); });

let said = false;
return { warm: i => { lit(); T[i].p.init(); }, hello: () => { lit(); if (!said) { said = true; if (B.step === 2) spinAll(); } }, board: back => admin(admD(), back), sample: () => ADMV.html(admD()), edit: { bt: BT, jobs: JOBS, have: HAVE }, peek: s => { B.step = s; draw(0); paint(); }, col: () => '#E6EBF0', tick, state: () => B, load: d => { if (!d) return; for (const k in B) if (k in d) B[k] = d[k]; B.pages = Math.min(O.pm, Math.max(1, B.pages | 0)); if (B.step === 7) B.step = 6; /* збережене до 30.12, коли ціна стояла окремим кроком */ if (!JOBS[B.job]) B.job = -1; B.what = what(); if (!(SEQ.includes(B.step) || B.step === 10) || B.step === 8) B.step = 2; }, show: v => { if (on === v) return; on = v; if (v) { heat(); play(); } else { clearTimeout(reelT); if (part) scrollTo3(0); } }, /* keep: людина саме пише, тож форму не збираємо наново, лише ставимо на місце все навколо */ resize: keep => { if (keep) { X.sized(); place(); ready = true; paint(true); return; } ready = false; draw(0); } };
};
