/* сторінка заявок студії. дані беремо лише з таблиці: нічого не зберігаємо в браузері, крім ключа входу на час вкладки.
   усе, що написав клієнт, іде через esc() або textContent, тобто показується як текст */
(() => {
const CFG = window.REQ, KEY = 'req_idt', $ = i => document.getElementById(i);
const ST = ['нова', 'на зв’язку', 'чекає оплати', 'в роботі', 'готово', 'відмова'];
const esc = s => String(s ?? '').replace(/[&<>"'`]/g, c => `&#${c.charCodeAt(0)};`), usd = n => '$' + String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
const wide = matchMedia('(min-width:960px)');
const plural = (n, a, b, c) => n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? b : c;
let R = [], LONE = [], flt = '', open = null, tok = '', exp = 0, at = 0, first = true, busy = null, session = 0;
const PH = new Map();
const now = () => Date.now() / 1000;

/* ---------- розмова зі скриптом таблиці ---------- */
async function call(kind, data = {}) {
  const body = { kind, token: tok, ...data };
  if (CFG.fake) return CFG.fake(body);
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), 30000);
  /* text/plain: браузер шле запит без попередньої перевірки, якої Apps Script не вміє. ключ іде в тілі, не в адресі */
  try { const r = await fetch(CFG.api, { method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'text/plain;charset=utf-8' }, credentials: 'omit', cache: 'no-store', redirect: 'follow', signal: stop.signal }); return await r.json(); }
  finally { clearTimeout(t); }
}
const saveTok = (t, e) => { tok = t; exp = e; try { t ? sessionStorage.setItem(KEY, JSON.stringify({ t, e })) : sessionStorage.removeItem(KEY); } catch (_) {} };

/* ---------- рядок таблиці → заявка. колонки шукаємо за назвою, порядок не важить ---------- */
const norm = s => String(s ?? '').trim().toLowerCase().replace(/['ʼ`‘]/g, '’');
const toObjs = t => { const h = (t?.head || []).map(norm); return (t?.rows || []).map(r => { const o = {}; h.forEach((k, i) => { if (k) o[k] = String(r[i] ?? '').trim(); }); return o; }); };
const list = s => s ? s.split(/\n|;\s*/).map(x => x.trim()).filter(Boolean) : [];
/* товари: новий запис «назва | ціна» по рядку, старий «назва, ціна, є фото; …» */
const goods = s => list(s).map(x => { if (x.includes('|')) { const [n, p = ''] = x.split('|'); return [n.trim(), p.trim()]; } const a = x.split(', ').filter(y => y !== 'є фото'), p = a.length > 1 && /\d/.test(a.at(-1)) ? a.pop() : ''; return [a.join(', '), p]; });
/* «Додано пізніше»: «текст | 28.12.2026 10:05» по рядку */
const later = s => Object.fromEntries(list(s).map(x => x.split('|').map(y => y.trim())).filter(x => x[1]));
const status = s => { const n = norm(s); return !n ? ST[0] : ST.find(x => x === n) || String(s).trim(); };
function request(o) {
  const old = o['порадили'] || '', m = old.match(/^(.*?),\s*\$([\d\s]+)$/), sum = Number((o['сума'] || '').replace(/[^\d.]/g, '')) || (m ? Number(m[2].replace(/\s/g, '')) : 0), dm = (o['домен'] || '').match(/^(.*?):\s*(.+)$/);
  const look = o['за основу'] || o['тип'] || '';
  return { id: o['код'] || '', n: o['№'] || '', at: o['коли'] || '', s: status(o['статус']), raw: o['статус'] || '', way: o['далі'] || '', name: o['бренд'] || '', to: o['контакт'] || '', job: o['що продають'] || '', look: look.replace(/^як у прикладу\s*/, '').replace(/[«»]/g, ''), type: (m ? m[1] : old.replace(/, ціна індивідуальна$/, '')), sum,
    goal: o['на сайті'] || '', have: o['що вже є'] || '', adm: o['хто мінятиме'] || '', money: o['бюджет'] || '', color: o['колір'] || '', say: o['головна фраза'] || '', about: o['про них'] || '', it: goods(o['товари']), photo: o['фото'] || '',
    reach: [o['телефон на сайт'], o['email на сайт'], o['instagram']].filter(Boolean), dom: o['адреса'] ? o['домен'] || '' : dm ? dm[1] : o['домен'] || '', url: o['адреса'] || (dm ? dm[2] : ''), pages: o['сторінки'] || '', shop: o['магазин'] || '', add: later(o['додано пізніше']), lang: o['мова'] || '', ed: [] };
}
const edit = o => ({ id: o['код'] || '', n: o['заявка №'] || '', at: o['коли'] || '', to: o['контакт'] || '', text: o['правки'] || '', what: o['що міняємо'] || '', sum: Number((o['сума, $'] || '').replace(/[^\d.]/g, '')) || 0 });
/* чиї це правки: номер заявки з таблиці → той самий код → той самий контакт, якщо заявка з ним одна */
const who = s => norm(s).replace(/^(https?:\/\/)?(t\.me\/|@)/, '').replace(/^\+?[\d\s()-]{7,}$/, x => x.replace(/\D/g, ''));
function join(reqs, eds) {
  const lone = [];
  for (const e of eds) { const same = e.to ? reqs.filter(r => who(r.to) === who(e.to)) : [], r = e.n ? reqs.find(r => r.n === e.n) : reqs.find(r => r.id && r.id === e.id) || (same.length === 1 ? same[0] : null); (r ? r.ed : lone).push(e); }
  reqs.forEach(r => r.ed.reverse()); return lone.reverse();
}

/* ---------- слова й дати ---------- */
const TZ = 'Europe/Kiev', day = d => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(d);
const parse = s => { const m = s.match(/^(\d\d)\.(\d\d)\.(\d{4})(?:\s+(\d\d?):(\d\d))?$/); return m ? { d: `${m[3]}-${m[2]}-${m[1]}`, t: m[4] ? `${m[4].padStart(2, 0)}:${m[5]}` : '' } : null; };
/* час у таблиці київський, «28.12.2026 05:15». рядок в іншому вигляді показуємо як є */
function when(s) {
  const p = parse(s); if (!p) return s; const d0 = day(new Date()), d1 = day(new Date(Date.now() - 864e5));
  const w = p.d === d0 ? 'сьогодні' : p.d === d1 ? 'вчора' : new Intl.DateTimeFormat('uk', { day: 'numeric', month: 'long', timeZone: 'UTC', ...(p.d.slice(0, 4) === d0.slice(0, 4) ? {} : { year: 'numeric' }) }).format(new Date(p.d + 'T12:00Z')).replace(/\s*р\.$/, '');
  return w + (p.t ? ', ' + p.t : '');
}
/* назву бренду бриф більше не питає: заявка без назви зветься своєю справою */
const name = r => r.name || r.job || 'без назви';
/* куди веде «написати». адресу складаємо лише з перевірених знаків */
function reach(to) {
  const s = to.trim(); let m;
  if (/^[^\s@<>"'?&]+@[^\s@<>"'?&]+\.[a-z\d-]{2,}$/i.test(s)) return ['email', 'написати листа', 'mailto:' + s];
  if (/^\+?[\d\s()-]{7,20}$/.test(s)) return ['телефон', 'зателефонувати', 'tel:' + s.replace(/[^\d+]/g, '')];
  if (m = s.match(/^(?:https?:\/\/)?(?:t\.me\/|@)?([a-z]\w{3,31})\/?$/i)) return ['telegram', 'написати в telegram', 'https://t.me/' + m[1]];
  return ['контакт', '', ''];
}
const PIC = [[/барбер/, 'barber'], [/керамік|глек/, 'home'], [/психолог/, 'psy'], [/ресторан/, 'rest'], [/ремонт/, 'remont'], [/кав.ярн/, 'kava'], [/одяг/, 'negoda'], [/взутт/, 'obydva']];
const pic = r => { const k = PIC.find(p => p[0].test(norm(r.look)))?.[1]; return k ? `<i class="pic sq" style="background-image:url(img/${k}.webp)"></i>` : `<i class="pic sq x" aria-hidden="true">${esc([...name(r)][0])}</i>`; };

/* ---------- вигляд ---------- */
const I = { bin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.500h16M9 6.500V4h6v2.500M6 6.500l1 13.500h10l1-13.500M10 10.500v6M14 10.500v6"/></svg>', chev: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.500 6.500L8 10l3.500-3.500"/></svg>', copy: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.500" y="8.500" width="11" height="11" rx="3"/><path d="M15.500 5.500a2 2 0 0 0-2-2h-7a3 3 0 0 0-3 3v7a2 2 0 0 0 2 2"/></svg>' };
const all = () => [...ST, ...new Set(R.map(r => r.s).filter(s => !ST.includes(s)))], cls = s => 's' + (ST.indexOf(s) < 0 ? 5 : ST.indexOf(s));
const pill = r => `<span class="st ${cls(r.s)} ${busy === r.id ? 'busy' : ''}"><span aria-hidden="true">${esc(r.s)}</span>${I.chev}<select data-st="${esc(r.id)}" ${busy || !r.id ? 'disabled' : ''} aria-label="статус заявки ${esc(r.n || name(r))}">${all().filter(s => ST.includes(s) || s === r.s).map(s => `<option value="${esc(s)}" ${s === r.s ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></span>`;
const sum = r => r.sum ? `<span class="sum">${usd(r.sum)}</span>` : /enterprise|індивідуал/i.test(r.type) ? '<span class="sum q">індивідуально</span>' : '';
const rows = a => `<dl>${a.filter(x => x[1]).map(([k, v, add]) => `<div><dt>${k}</dt><dd>${v}${add ? `<br><em>додано ${esc(when(add))}</em>` : ''}</dd></div>`).join('')}</dl>`;
const miss = r => r.way !== 'замовили сайт' ? [] : [[r.name, 'назва'], [r.about, 'текст про них'], [r.photo && r.photo !== '0', 'фото'], [r.reach.length, 'контакти на сайті'], [r.url || r.dom && !/^у мене є/.test(r.dom), 'адреса сайту']].filter(x => !x[0]).map(x => x[1]);
const photos = r => { const n = /^\d+$/.test(r.photo) ? Math.min(+r.photo, 6) : 0; return !r.photo || r.photo === '0' ? '' : n && PH.get(r.id) !== 'no' ? `<span class="ph" data-ph="${esc(r.id)}" data-n="${n}">${n} фото</span>` : n ? `${n} фото` : esc(r.photo); };
const edits = a => rows(a.map(e => [esc(e.what) || 'правка', `<span class="txt">${esc(e.text)}</span><small>${e.sum ? usd(e.sum) + '. ' : ''}${esc(when(e.at))}</small>`]));
function detail(r) {
  const a = r.add, k = reach(r.to), m = miss(r), site = r.say || r.about || r.it.length || r.photo || r.reach.length || r.dom || r.url;
  return `<div class="act wide"><div class="who"><div><small>${k[0]}</small><b>${esc(r.to)}</b></div><button type="button" class="cp" data-copy="${esc(r.to)}" aria-label="скопіювати контакт">${I.copy}</button></div>${k[2] ? `<a class="cta" href="${esc(k[2])}" ${k[2].startsWith('https:') ? 'target="_blank" rel="noopener noreferrer"' : ''}>${k[1]}</a>` : ''}</div>
<section><h3 class="cap">обрали в брифі</h3>${rows([['справа', esc(r.job)], ['за основу', r.look && `сайт «${esc(r.look)}»`], ['дія на сайті', esc(r.goal)], ['уже є', esc(r.have)], ['сторінок', esc(r.pages)], ['магазин', esc(r.shop)], ['хто міняє', esc(r.adm)], ['бюджет', esc(r.money)], ['колір', esc(r.color)], ['далі', esc(r.way)], r.pages ? ['ціна', r.sum ? usd(r.sum) : ''] : ['порадили', esc(r.type) + (r.sum ? ', ' + usd(r.sum) : r.type ? ', ціна індивідуальна' : '')]])}</section>
${site ? `<section><h3 class="cap">залишили для сайту</h3>${rows([['фраза', esc(r.say)], ['про них', r.about && `<span class="txt">${esc(r.about)}</span>`, a['текст']], ['товари', r.it.length ? `<span class="its">${r.it.map(x => `<span>${esc(x[0])}<i>${esc(x[1])}${/^[\d\s.,]+$/.test(x[1]) ? ' ₴' : ''}</i></span>`).join('')}</span>` : ''], ['фото', photos(r), a['фото']], ['контакти', r.reach.map(esc).join('<br>'), a['контакти']], ['адреса', r.url ? esc(r.url) + (r.dom ? `<small>${esc(r.dom)}</small>` : '') : esc(r.dom), a['адреса']]])}</section>` : ''}
${m.length ? `<p class="gap sq wide"><b>бракує:</b> ${m.join(', ')}.</p>` : ''}
${r.ed.length ? `<section class="wide"><h3 class="cap">правки</h3>${edits(r.ed)}</section>` : ''}
<p class="meta wide">${[r.n && 'заявка №' + esc(r.n), esc(when(r.at)), r.lang && 'мова: ' + esc(r.lang), a['назва'] && 'назву додано ' + esc(when(a['назва']))].filter(Boolean).join(', ')}</p>${r.id ? `<button type="button" class="del wide" data-del="${esc(r.id)}">видалити заявку</button>` : ''}`;
}
const sub = r => [r.name && r.job, r.way].filter(Boolean).map(esc).join(', ');
const card = r => { const on = r.id === open; return `<div class="swp">${r.id ? `<button type="button" class="rub sq" data-del="${esc(r.id)}" aria-label="видалити заявку ${esc(name(r))}">${I.bin}<span>видалити</span></button>` : ''}<article class="card sq ${on ? 'on' : ''}" data-id="${esc(r.id)}"><div class="hd"><button type="button" class="open" aria-expanded="${on}" aria-label="${esc(name(r))}, подробиці"></button>${pic(r)}<span><span class="nm ${r.name || r.job ? '' : 'no'}">${esc(name(r))}</span><span class="sub">${sub(r)}</span><span class="sub">${esc(when(r.at))}</span></span><span class="bt">${pill(r)}${sum(r)}</span></div><div class="more"><div><div class="det">${wide.matches ? '' : detail(r)}</div></div></div></article></div>`; };
const cut = () => R.filter(r => !flt || r.s === flt);
function side() {
  const e = $('side'), r = wide.matches && R.find(r => r.id === open); e.hidden = !r; if (!r) { e.innerHTML = ''; return; }
  e.innerHTML = `<div class="big">${pic(r)}<div><h2 tabindex="-1">${esc(name(r))}</h2><span class="sub">${sub(r)}</span><span class="sub">${esc(when(r.at))}</span><div class="row">${pill(r)}${sum(r)}</div></div></div><div class="det">${detail(r)}</div>`; pics();
}
function draw() {
  const n = R.filter(r => r.s === ST[0]).length, due = R.filter(r => r.s === ST[2]).reduce((a, r) => a + r.sum, 0), l = cut(), F = $('flt'), sc = F.scrollLeft;
  if (wide.matches && !l.some(r => r.id === open)) open = l[0]?.id ?? null;
  $('lead').innerHTML = !R.length ? '' : (n ? `<b>${n} ${plural(n, 'нова чекає', 'нові чекають', 'нових чекають')}</b> на відповідь` : 'нових немає') + (due ? `, <b>${usd(due)}</b> ще не оплачено.` : '.');
  F.hidden = !R.length; F.innerHTML = ['', ...all()].map(s => `<button type="button" data-f="${esc(s)}" aria-pressed="${flt === s}">${esc(s) || 'усі'}<i>${s ? R.filter(r => r.s === s).length : R.length}</i></button>`).join(''); F.scrollLeft = sc;
  swiped = null; $('list').innerHTML = l.map(card).join('') || (R.length ? '<p class="none">із цим статусом заявок немає.</p>' : '<div class="none"><b>заявок поки немає</b><span>щойно хтось пройде бриф на сайті студії, заявка з’явиться тут.</span></div>');
  $('lone').innerHTML = LONE.length && !flt ? `<section class="lone sq"><h2 class="cap">правки без заявки</h2>${LONE.map(e => `<p class="meta">${esc(e.to)}</p>${edits([e])}`).join('')}</section>` : '';
  side(); if (!wide.matches) pics();
}
/* фото лежать у таблиці лише числом. самі картинки беремо, коли заявку відкрито */
async function pics() {
  const e = document.querySelector(wide.matches ? '#side [data-ph]' : '.card.on [data-ph]'); if (!e || e.dataset.go) return; e.dataset.go = 1; const id = e.dataset.ph, me = session;
  if (!PH.has(id)) { let a = 'no'; try { const x = await call('photos', { id }); if (x.ok && Array.isArray(x.photos)) { a = x.photos.filter(p => /^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/.test(p)).slice(0, 6); if (!a.length) a = 'no'; } } catch (_) { a = null; } if (me !== session) return; if (a) PH.set(id, a); }
  const a = PH.get(id); if (!Array.isArray(a) || !e.isConnected) return; e.replaceChildren(...a.map((p, i) => Object.assign(new Image(), { src: p, alt: 'фото ' + (i + 1), className: 'sq' })));
}
function pick(id) {
  open = !wide.matches && open === id ? null : id; if (wide.matches) $('side').scrollTop = 0;
  document.querySelectorAll('.card').forEach(c => { const on = c.dataset.id === open; c.classList.toggle('on', on); c.querySelector('.open').setAttribute('aria-expanded', on); }); side(); if (!wide.matches) pics();
}
/* ---------- змах картки вліво відкриває «видалити». сам змах нічого не видаляє: далі те саме вікно підтвердження ----------
   вертикальний скрол лишається браузеру (touch-action: pan-y у стилях): він забирає дотик подією pointercancel. розгорнуту картку не зсуваємо, у ній кнопка внизу */
let swiped = null, drag = null, eat = 0;
const SW = 96, shift = (e, x) => { e.style.setProperty('--x', x + 'px'); e.style.setProperty('--p', Math.min(1, -x / SW)); };
function swipe(e) { if (swiped && swiped !== e) { swiped.classList.remove('sw', 'mv'); shift(swiped, 0); } swiped = e; if (e) { e.classList.remove('mv'); e.classList.add('sw'); shift(e, -SW); } }
document.addEventListener('pointerdown', e => {
  if (e.target.closest('.rub') || e.target.closest('#ask')) return; const h = e.target.closest('.hd'), w = h?.closest('.swp');
  if (swiped && w !== swiped) { swipe(null); if (w) eat = Date.now(); }
  drag = null; if (!w || wide.matches || busy || !e.isPrimary || e.pointerType === 'mouse' || !w.querySelector('.rub') || w.querySelector('.card.on')) return;
  drag = { w, h, id: e.pointerId, x: e.clientX, y: e.clientY, base: w === swiped ? -SW : 0, at: w === swiped ? -SW : 0, on: false, v: 0, t: e.timeStamp, lx: e.clientX };
}, true);
document.addEventListener('pointermove', e => {
  const d = drag; if (!d || e.pointerId !== d.id) return; const dx = e.clientX - d.x, dy = e.clientY - d.y;
  if (!d.on) { if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return; if (Math.abs(dy) > Math.abs(dx) || dx > 0 && !d.base) { drag = null; if (d.base) swipe(null); return; } d.on = true; d.x += dx < 0 ? -8 : 8; try { d.h.setPointerCapture(d.id); } catch (_) {} d.w.classList.add('mv'); }
  const x = Math.min(0, d.base + e.clientX - d.x), dt = e.timeStamp - d.t; if (dt > 0) { d.v = .6 * (e.clientX - d.lx) / dt + .4 * d.v; d.t = e.timeStamp; d.lx = e.clientX; }
  d.at = x < -SW ? -SW + (x + SW) * .25 : x; shift(d.w, d.at);
});
const drop = (e, ok) => {
  const d = drag; if (!d || e.pointerId !== d.id) return; drag = null; if (!d.w.isConnected) return;
  if (!d.on) { if (d.base) { swipe(null); eat = ok ? Date.now() : 0; } return; }
  /* палець завмер перед тим, як відпустити: зважаємо на місце, а не на швидкість */
  eat = Date.now(); const v = e.timeStamp - d.t > 80 ? 0 : d.v; if (ok && (v < -.3 || v < .3 && d.at < -SW / 2)) swipe(d.w); else { swiped = d.w; swipe(null); }
};
document.addEventListener('pointerup', e => drop(e, true)); document.addEventListener('pointercancel', e => drop(e, false));
/* дотик, який щойно зсунув або закрив картку, не має ще й розгорнути її */
document.addEventListener('click', e => { if (eat && Date.now() - eat < 500 && e.target.closest('.hd')) { e.stopPropagation(); e.preventDefault(); } eat = 0; }, true);
$('ask').addEventListener('close', () => swipe(null));

let tt = 0;
function toast(t, undo) { const e = $('toast'); e.replaceChildren(Object.assign(document.createElement('span'), { textContent: t })); if (undo) e.append(Object.assign(document.createElement('button'), { type: 'button', textContent: 'повернути', onclick: () => { e.classList.remove('on'); undo(); } })); e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), undo ? 5000 : 3500); }

/* ---------- вхід ---------- */
function gate(text, o = {}) {
  session++; R = []; LONE = []; PH.clear(); open = null; busy = null; first = true; flt = ''; for (const i of ['list', 'lone', 'side', 'lead', 'flt']) $(i).replaceChildren(); $('toast').classList.remove('on'); $('ask').close();
  $('app').hidden = true; $('gate').hidden = false; document.title = 'вхід'; $('gh').textContent = o.h || 'вхід'; $('gp').textContent = text || 'увійдіть своїм акаунтом Google.'; $('gp').className = o.bad ? 'bad' : ''; $('gother').hidden = !o.other; $('gbtn').hidden = !!o.other; if (!o.other) button();
}
let gis = false;
/* лише кнопка «Вхід через Google», без вікна One Tap: prompt() не викликаємо ніде */
function button() {
  if (CFG.fake) { if (!gis) { gis = true; CFG.fakeButton($('gbtn'), signed); } return; }
  if (gis || !window.google?.accounts?.id) return; gis = true;
  google.accounts.id.initialize({ client_id: CFG.clientId, callback: r => signed(r.credential), auto_select: false, ux_mode: 'popup' });
  google.accounts.id.renderButton($('gbtn'), { type: 'standard', theme: 'filled_black', size: 'large', shape: 'pill', text: 'signin_with', locale: 'uk' });
}
function signed(t) { let e = 0; try { e = JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).exp; } catch (_) {} if (!e) return gate('вхід не вдався. спробуйте ще раз.', { bad: true }); saveTok(t, e); load(); }
/* сервер відмовив: ключ застарів або це не власник. жодної заявки в такій відповіді немає */
function denied(x) { saveTok('', 0); x.why === 'not_owner' ? gate('у цього акаунта немає доступу до заявок.', { h: 'не той акаунт', other: true }) : gate('час входу минув. увійдіть ще раз.'); }

/* ---------- читання й запис ---------- */
let loading = false;
async function load(quiet) {
  if (loading) return; if (exp - now() < 30) return denied({}); loading = true; const me = session;
  $('gate').hidden = true; $('app').hidden = false; document.title = 'заявки';
  if (first) { $('lead').textContent = 'завантажую…'; $('flt').hidden = true; $('list').innerHTML = '<div class="sk"></div>'.repeat(3); $('side').hidden = true; }
  let x = null; try { x = await call('list'); } catch (_) {} loading = false; if (me !== session) return;
  if (x?.error === 'auth') return denied(x);
  if (!x?.ok || !Array.isArray(x.requests?.head) || !Array.isArray(x.requests?.rows)) { if (!first) { if (!quiet) toast('не вдалося оновити заявки'); return; } $('lead').textContent = ''; $('list').innerHTML = '<div class="none"><b>не вдалося завантажити</b><span>перевірте інтернет і спробуйте ще раз.</span><button type="button" class="cta" data-again>ще раз</button></div>'; return; }
  if (busy) return; /* поки статус записується, список не чіпаємо */
  const reqs = toObjs(x.requests).filter(o => o['код'] || o['контакт']).map(request).reverse(); LONE = join(reqs, toObjs(x.edits).filter(o => o['правки'] || o['контакт']).map(edit)); R = reqs; at = Date.now(); first = false;
  if (flt && !all().includes(flt)) flt = ''; if (!R.some(r => r.id === open)) open = null; PH.forEach((v, k) => { if (v === 'no') PH.delete(k); }); draw();
}
async function setStatus(r, to, inSide, undo) {
  const was = r.s, raw = r.raw, me = session; if (busy || to === was) return; busy = r.id; r.s = to; draw(); const focus = () => document.querySelector(`${inSide ? '#side' : '#list'} [data-st="${CSS.escape(r.id)}"]`)?.focus({ preventScroll: true });
  let x = null; try { x = await call('status', { id: r.id, from: raw, to }); } catch (_) {} if (me !== session) return; busy = null;
  if (x?.error === 'auth') return denied(x);
  if (x?.ok) { r.raw = to; r.s = status(to); draw(); focus(); toast(`${name(r)}: ${to}`, undo ? null : () => { const n = R.find(q => q.id === r.id); if (n) setStatus(n, was, inSide, true); }); return; }
  if (x?.error === 'changed') { r.raw = String(x.status ?? ''); r.s = status(r.raw); draw(); focus(); toast(`у таблиці вже «${r.s}», лишаю так`); return; }
  /* відповідь могла загубитися вже після запису, тому перечитуємо таблицю */
  r.s = was; draw(); focus(); if (!x || x.error === 'not_found') await load(true); if (me === session) { const n = R.find(q => q.id === r.id); toast(n?.s === to ? `${name(r)}: ${to}` : 'статус не зберігся. спробуйте ще раз'); }
}

/* ---------- видалення: лише після підтвердження у вікні. рядок зникає з таблиці разом із правками, які видно на картці ---------- */
let doomed = null;
function askDelete(r) {
  doomed = r.id; const n = r.ed.length; $('askh').textContent = r.name || r.job ? `видалити «${name(r)}»?` : 'видалити заявку без назви?';
  $('askp').textContent = `${r.to ? r.to + '\n' : ''}заявка зникне зі сторінки й з таблиці${n ? `, разом із нею ${n} ${plural(n, 'правка', 'правки', 'правок')}` : ''}. повернути її звідси не вийде.`;
  $('aske').textContent = ''; wait(false); $('ask').showModal(); $('askno').focus();
}
const wait = on => { $('askyes').disabled = $('askno').disabled = on; $('askyes').textContent = on ? 'видаляю…' : 'видалити'; };
async function remove() {
  const r = R.find(q => q.id === doomed), me = session; if (busy) return; if (!r) return $('ask').close(); busy = r.id; wait(true); $('aske').textContent = '';
  let x = null; try { x = await call('delete', { id: r.id, edits: [...new Set(r.ed.map(e => e.id).filter(Boolean))] }); } catch (_) {} if (me !== session) return; busy = null;
  if (x?.error === 'auth') return denied(x);
  const gone = x?.ok || x?.error === 'not_found'; if (gone) { R = R.filter(q => q.id !== r.id); PH.delete(r.id); if (open === r.id) open = null; if (flt && !all().includes(flt)) flt = ''; draw(); }
  /* перечитуємо таблицю: показати, що лишилося, а якщо відповідь загубилася, то чи рядок справді зник */
  await load(true); if (me !== session) return; wait(false);
  if (gone || !R.some(q => q.id === r.id)) { $('ask').close(); toast(x?.error === 'not_found' ? 'цієї заявки в таблиці вже не було' : 'заявку видалено'); ($('list').querySelector('.open') || $('out')).focus({ preventScroll: true }); }
  else { $('aske').textContent = 'не видалилося. спробуйте ще раз.'; $('askyes').focus(); }
}
$('askyes').addEventListener('click', remove);
$('askno').addEventListener('click', () => $('ask').close());
/* поки видаляємо, вікно не закрити: Esc і дотик повз нього чекають відповіді */
$('ask').addEventListener('cancel', e => { if (busy) e.preventDefault(); });
$('ask').addEventListener('click', e => { if (e.target === $('ask') && !busy) $('ask').close(); });

document.addEventListener('change', e => { const id = e.target.dataset?.st, r = id && R.find(r => r.id === id); if (r) setStatus(r, e.target.value, !!e.target.closest('#side')); });
document.addEventListener('click', e => {
  const q = s => e.target.closest(s), f = q('[data-f]'), c = q('[data-copy]'), o = q('.open'), x = q('[data-del]');
  if (f) { flt = f.dataset.f; draw(); const w = $('flt'), b = w.querySelector('[aria-pressed=true]'); b.focus({ preventScroll: true }); const a = b.offsetLeft - w.offsetLeft; if (a - 24 < w.scrollLeft || a + b.offsetWidth + 24 > w.scrollLeft + w.clientWidth) w.scrollTo({ left: a - w.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' }); }
  else if (c) (navigator.clipboard?.writeText(c.dataset.copy) ?? Promise.reject()).then(() => toast('контакт скопійовано'), () => toast('не вдалося скопіювати'));
  else if (x) { const r = R.find(r => r.id === x.dataset.del); if (r && !busy) askDelete(r); }
  else if (o) pick(o.closest('.card').dataset.id);
  else if (q('[data-again]')) load();
});
$('out').addEventListener('click', () => { saveTok('', 0); try { google.accounts.id.disableAutoSelect(); } catch (_) {} gate('ви вийшли.'); });
$('gother').addEventListener('click', () => gate());
wide.addEventListener('change', () => { if (!first) draw(); });
/* повернулися на вкладку: показуємо те, що зараз у таблиці */
document.addEventListener('visibilitychange', () => { if (!document.hidden && tok && !first && !busy && Date.now() - at > 20000) load(); });

if (!CFG.fake) {
  /* у чужій рамці сторінка не працює: інакше кліки по ній можна підмінити */
  if (top !== self) return gate('відкрийте сторінку напряму.', { bad: true });
  const s = Object.assign(document.createElement('script'), { src: 'https://accounts.google.com/gsi/client?hl=uk', async: true, onload: () => { if (!$('gate').hidden && $('gother').hidden) button(); }, onerror: () => { if (!$('gate').hidden) $('gp').textContent = 'вхід Google не завантажився. перевірте інтернет і оновіть сторінку.'; } }); document.head.append(s);
}
try { const k = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (k?.t && k.e - now() > 60) { tok = k.t; exp = k.e; } } catch (_) {}
tok ? load() : gate();
})();
