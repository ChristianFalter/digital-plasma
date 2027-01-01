/* адмінка, яку отримує клієнт: той самий вигляд, що на сторінці заявок студії, але із замовленнями його справи.
   усі люди, контакти й замовлення вигадані, нічого не зберігається. тут лише показ: картка «зручна адмінка» і перегляд на весь екран.
   makeAdm({two, esc, IMG}) → { html(d, st), live(el, d) }. d = { k: номер прикладу або -1 = посуд у кольорах палітри, pal: назва палітри, name } */
window.makeAdm = ({ two, esc, IMG }) => {
const W = [['Оля', 'Olia', 'olia'], ['Тарас', 'Taras', 'taras'], ['Марта', 'Marta', 'marta'], ['Ігор', 'Ihor', 'ihor'], ['Леся', 'Lesia', 'lesia']];
const AT = [['сьогодні, 16:57', 'today, 16:57'], ['сьогодні, 12:20', 'today, 12:20'], ['вчора, 19:05', 'yesterday, 19:05'], ['вчора, 10:40', 'yesterday, 10:40'], ['вчора, 09:15', 'yesterday, 09:15']];
const ST = [['нова', 'new'], ['підтверджено', 'confirmed'], ['готово', 'done']], S0 = [0, 0, 1, 1, 2];
const ORD = ['замовлення', 'orders'], BOOK = ['записи', 'bookings'], REQ = ['заявки', 'requests'];
const post = [['доставка', 'delivery', 'на пошту', 'by post'], ['оплата', 'payment', 'карткою на сайті', 'by card on the site']], note = (uk, en) => ['коментар', 'comment', uk, en];
/* pic: k = знімки img/ad-<k>0..2. it: [назва, name, ціна]. rows: решта рядків у відкритій заявці. say: фраза й кнопка сайту для «текстів і цін» */
const pot = { k: 'home', h: ORD, w: ['товар', 'item'], it: [['миска', 'bowl', 780], ['горнятко', 'mug', 420], ['ваза', 'vase', 1480]], rows: [['кількість', 'quantity', '1', '1'], ...post, note('запакуйте як подарунок', 'please wrap it as a gift')], say: ['посуд ручної роботи', 'handmade tableware'], btn: ['купити', 'buy'] };
const D = [
  { k: 'barber', h: BOOK, w: ['послуга', 'service'], it: [['стрижка', 'haircut', 700], ['гоління', 'shave', 500], ['під машинку', 'clipper cut', 450]], rows: [['коли', 'when', 'завтра, 16:30', 'tomorrow, 16:30'], ['майстер', 'barber', 'будь-хто вільний', 'anyone free'], note('я у вас уперше', 'first time here')], say: ['барбершоп. крісло вільне.', 'a barbershop. the chair is free.'], btn: ['записатися', 'book a time'] },
  pot,
  { k: 'psy', h: BOOK, w: ['зустріч', 'session'], it: [['онлайн', 'online', 1200], ['у кабінеті', 'in the office', 1400], ['удвох', 'for two', 1900]], rows: [['коли', 'when', 'вівторок, 16:00', 'Tuesday, 16:00'], ['тривалість', 'length', '50 хвилин', '50 minutes'], ['оплата', 'payment', 'після зустрічі', 'after the session']], say: ['психологічна практика', 'a therapy practice'], btn: ['записатися', 'book a time'] },
  { k: 'rest', h: BOOK, w: ['наперед', 'pre-order'], it: [['борщ', 'borsch', 240], ['гарбуз', 'pumpkin', 190], ['пиріг', 'pie', 160]], sub: ['стіл на 4', 'a table for 4'], rows: [['гостей', 'guests', '4', '4'], ['стіл', 'table', 'біля печі', 'by the oven'], ['коли', 'when', 'завтра, 19:00', 'tomorrow, 19:00'], note('у нас свято', 'we are celebrating')], say: ['ресторан на дровах', 'a wood-fired restaurant'], btn: ['забронювати стіл', 'book a table'] },
  { k: 'remont', h: REQ, w: ['ремонт', 'renovation'], it: [['легкий ремонт', 'light', 3400], ['повний ремонт', 'full', 9200], ['під ключ', 'turnkey', 16500]], u: ['/м²', '/m²'], rows: [['площа', 'area', '54 м²', '54 m²'], ['замір', 'measuring', 'завтра, 12:00', 'tomorrow, 12:00'], note('другий поверх, є ліфт', 'second floor, there is a lift')], say: ['фарбуємо стіни рівно', 'we paint walls straight'], btn: ['викликати замірника', 'book a measuring'] },
  { k: 'kava', h: ORD, w: ['напій', 'drink'], it: [['капучино', 'cappuccino', 95], ['фільтр', 'filter', 85], ['айс-лате', 'iced latte', 115]], rows: [['обʼєм', 'size', '250 мл', '250 ml'], ['заберуть', 'pick-up', 'за 10 хвилин', 'in 10 minutes'], note('без цукру', 'no sugar')], say: ['кав’ярня, де друга чашка смачніша за першу', 'a coffee shop where the second cup beats the first'], btn: ['замовити з собою', 'order to go'] },
  { k: 'negoda', h: ORD, w: ['річ', 'item'], it: [['плащ', 'raincoat', 4200], ['куртка', 'jacket', 3600], ['пончо', 'poncho', 2400]], rows: [['розмір', 'size', 'M, на 172 см', 'M, for 172 cm'], ...post, note('подзвоніть перед доставкою', 'call before delivery')], say: ['дощовики для тих, хто не чекає під дахом', 'raincoats for those who don’t wait under a roof'], btn: ['купити', 'buy'] },
  { k: 'obydva', h: ORD, w: ['пара', 'pair'], it: [['кросівки морква', 'carrot sneakers', 3200], ['кросівки волошка', 'cornflower sneakers', 3200], ['кросівки сніг', 'snow sneakers', 3200]], rows: [['розмір', 'size', '40, стопа 25 см', '40, foot 25 cm'], ...post, note('подзвоніть перед доставкою', 'call before delivery')], say: ['один колір від шнурка до підошви', 'one colour from lace to sole'], btn: ['взяти обидва', 'take both'] }
];
const PAL = { ...pot, it: [['ваза', 'vase', 1200], ['чашка', 'cup', 480], ['глек', 'jug', 1450]] };
const t = a => two(a[0], a[1]), uah = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0₴';
const CH = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.500 6.500L8 10l3.500-3.500"/></svg>';
/* st: tab 0 = список, 1 = тексти й ціни; f = фільтр; on = відкрита заявка; s = статуси */
const fresh = () => ({ tab: 0, f: -1, on: 0, s: [...S0], v: {} });
function html(d, st = fresh()) {
  const c = d.k < 0 ? PAL : D[d.k], im = j => `background-image:url(${IMG(d.k < 0 ? d.pal + [0, 1, 3][j] : 'ad-' + c.k + j)})`, nw = st.s.filter(x => !x).length, val = (k, x) => esc(String(st.v[k] ?? x)), pr = j => st.v['p' + j] ?? c.it[j][2];
  const cost = j => uah(pr(j)) + (c.u ? t(c.u) : ''), pill = i => `<button type="button" class="a-st a-s${st.s[i]}" data-s="${i}">${t(ST[st.s[i]])}${CH}</button>`, thing = i => `${c.sub ? t(c.sub) + ', ' : ''}${st.v['n' + i % 3] ? esc(st.v['n' + i % 3]) : t(c.it[i % 3])}`;
  const det = i => `<div class="a-act"><div><small>email</small><strong>${W[i][2]}@example.com</strong></div><div class="a-cta">${two('написати листа', 'write an email')}</div></div><dl>${[[...c.w, thing(i).replace(/^.*, /, ''), thing(i).replace(/^.*, /, '')], ...c.rows].map(r => `<div><dt>${two(r[0], r[1])}</dt><dd>${two(r[2], r[3])}</dd></div>`).join('')}</dl>`;
  const list = st.s.map((s, i) => [s, i]).filter(x => st.f < 0 || x[0] === st.f);
  const orders = `<h1>${t(c.h)}</h1><p class="a-lead">${nw ? `<strong>${two(nw + (nw === 1 ? ' нова чекає' : nw < 5 ? ' нові чекають' : ' нових чекають'), nw + ' new')}</strong>${two(' на відповідь.', ' waiting for a reply.')}` : two('усім відповіли.', 'everyone has a reply.')}</p>
<div class="a-flt">${[[two('усі', 'all'), 5, -1], ...ST.map((x, i) => [t(x), st.s.filter(y => y === i).length, i])].map(x => `<button type="button" data-f="${x[2]}" class="${st.f === x[2] ? 'a-on' : ''}">${x[0]}<small>${x[1]}</small></button>`).join('')}</div>
<div class="a-two"><div class="a-list">${list.map(([, i]) => `<article class="a-card ${st.on === i ? 'a-on' : ''}" data-i="${i}"><div class="a-hd"><div class="a-pic" style="${im(i % 3)}"></div><div><strong class="a-nm">${t(W[i])}</strong><p>${thing(i)}</p><p>${t(AT[i])}</p><div class="a-bt">${pill(i)}<strong>${cost(i % 3)}</strong></div></div></div><div class="a-more">${st.on === i ? det(i) : ''}</div></article>`).join('') || `<p class="a-lead">${two('тут поки порожньо.', 'nothing here yet.')}</p>`}</div>
<section class="a-side"><div class="a-big"><div class="a-pic" style="${im(st.on % 3)}"></div><div><h2>${t(W[st.on])}</h2><p>${thing(st.on)}</p><p>${t(AT[st.on])}</p><div class="a-bt">${pill(st.on)}<strong>${cost(st.on % 3)}</strong></div></div></div>${det(st.on)}</section></div>`;
  const F = (k, l, x, n) => `<label class="a-fld"><small>${l}</small><input data-v="${k}" value="${val(k, x)}" ${n ? 'inputmode="numeric" maxlength="7"' : 'maxlength="60"'} autocomplete="off" spellcheck="false"></label>`;
  const texts = `<h1>${two('тексти й ціни', 'texts and prices')}</h1><p class="a-lead">${two('міняєте тут, і на сайті вже нове.', 'change it here and the site is updated.')}</p><div class="a-txs"><section><h2>${two('перший екран', 'first screen')}</h2>${F('say', two('фраза', 'phrase'), t(c.say)) + F('btn', two('кнопка', 'button'), t(c.btn))}</section><section><h2>${two('ціни', 'prices')}</h2>${c.it.map((x, j) => `<div class="a-pr"><div class="a-pic" style="${im(j)}"></div>${F('n' + j, two('назва', 'name'), t(x)) + F('p' + j, two('ціна', 'price') + ', ₴' + (c.u ? t(c.u) : ''), x[2], 1)}</div>`).join('')}</section></div><div class="a-sv"><button type="button" class="a-cta" data-save>${two('зберегти', 'save')}</button><p role="status">${st.ok ? two('це показ: на справжньому сайті зміни вже стояли б на сторінці.', 'this is a preview: on a real site the change would already be live.') : ''}</p></div>`;
  return `<div class="a-wrap"><header><strong>${esc(d.name)}</strong><nav>${[t(c.h), two('тексти й ціни', 'texts and prices')].map((x, i) => `<button type="button" data-t="${i}" class="${st.tab === i ? 'a-on' : ''}">${x}</button>`).join('')}</nav></header>${st.tab ? texts : orders}</div>`;
}
/* перегляд на весь екран: тут усе клацається */
function live(el, d) {
  const st = fresh(), draw = () => { const y = el.scrollTop; el.innerHTML = html(d, st); el.scrollTop = y; };
  el.classList.add('live'); draw();
  el.addEventListener('click', e => { const b = e.target.closest('[data-s],[data-f],[data-t],[data-save],[data-i]'); if (!b) return; const x = b.dataset, f = Object.keys(x)[0];
    if ('s' in x) st.s[+x.s] = (st.s[+x.s] + 1) % 3; else if ('f' in x) { st.f = +x.f; const l = st.s.findIndex(s => st.f < 0 || s === st.f); if (l >= 0) st.on = l; } else if ('t' in x) { st.tab = +x.t; st.ok = false; el.scrollTop = 0; } else if ('save' in x) st.ok = true; else st.on = +x.i;
    draw(); el.querySelector(`[data-${f}="${x[f]}"]`)?.focus({ preventScroll: true }); });
  el.addEventListener('input', e => { const k = e.target.dataset.v; if (!k) return; if (k[0] === 'p') e.target.value = e.target.value.replace(/\D/g, ''); st.v[k] = e.target.value; });
}
return { html, live };
};
