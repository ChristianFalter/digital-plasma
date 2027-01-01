/* Справжнє надсилання заявок із /studio/ і контакти студії. Налаштування: studio/config.json (studio-update.py вписує їх у сторінку як window.STUDIO).
   Сервер = Apps Script, прив'язаний до таблиці заявок. Успіхом вважаємо лише його відповідь { ok: true }, інакше повторюємо (reach), а тоді сторінка чесно каже, що сталося. */
(() => {
const S = window.STUDIO, KEY = 'studio-req', fresh = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), b => b.toString(16).padStart(2, '0')).join('');
/* код заявки = ключ її рядка в таблиці. він переживає перезавантаження, але лише в цій вкладці: той самий контакт доповнює свій рядок, інший контакт після перезавантаження = нова заявка з новим кодом */
let was = null; try { was = JSON.parse(sessionStorage.getItem(KEY)); } catch {}
if (!/^[0-9a-f]{16}$/.test(was?.id)) was = null;
let id = was?.id || fresh();
const BOT = /^https:\/\/t\.me\/\w{5,32}\?start=[\w-]{8,64}$/; S.bot = BOT.test(was?.bot) ? was.bot : ''; S.via = was?.via === true;
/* чи людина вже відкрила бота саме цієї заявки. доки ні, кнопка внизу екрана йде за нею, і після перезавантаження теж */
let whose = was?.who, went = was?.went === true ? S.bot : '';
Object.defineProperty(S, 'chase', { get: () => S.bot && went !== S.bot ? S.bot : '' });
S.gone = () => { went = S.bot; put(whose, S.via); };
/* той самий рядок таблиці: контакт той самий або один із двох був telegram. інша пошта після перезавантаження = нова заявка */
const same = c => !was || was.who === c || was.who === 'telegram' || c === 'telegram';
const put = (who, via = false) => { S.via = via; whose = who; try { sessionStorage.setItem(KEY, JSON.stringify({ id, who, bot: S.bot, via, went: !!S.bot && went === S.bot })); } catch {} };
/* одна спроба. text/plain: так браузер шле запит без попередньої перевірки, якої Apps Script не вміє.
   Apps Script відповідає у два кроки: script.google.com виконує заявку й лише тоді переводить по відповідь на script.googleusercontent.com. 1.01.2027 о 17:47 заявка лягла в таблицю, листи пішли, а другий крок на його iPhone не прийшов, і сторінка сказала «не надіслалося».
   done = не йдемо по відповідь: сам перехід уже означає, що скрипт відпрацював (на збій скрипта переходу немає) */
const post = async (body, sec, { done = false, keepalive = false } = {}) => {
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), sec * 1000);
  try {
    const r = await fetch(S.endpoint, { method: 'POST', body, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, credentials: 'omit', keepalive, signal: stop.signal, redirect: done ? 'manual' : 'follow' });
    if (r.type === 'opaqueredirect') return { ok: true };
    const j = await r.json(); if (j.ok) return j; throw Object.assign(new Error('not saved'), { refused: true });
  } finally { clearTimeout(t); }
};
/* надсилаємо, доки не почуємо відповіді: друга спроба за 10 с мовчання або одразу після обриву, третя (done) ще за 10 с. попередні не скасовуємо, рахується перша відповідь.
   код заявки той самий, тож рядок один, а листи скрипт удруге не шле. again: false = повторювати не можна («внести правки»: там кожен запит новий рядок).
   помилка .refused = сервер відповів «ні», без неї = відповіді не почули, і заявка могла вже дійти */
const reach = (body, again, { slow, blind = true, keepalive = false } = {}) => new Promise((yes, no) => {
  let n = 0, live = 0, over = false, refused = false, next = 0; const all = again ? 3 : 1;
  const end = (f, v) => { if (over) return; over = true; clearTimeout(next); f(v); };
  const go = () => {
    if (over || n >= all) return; clearTimeout(next); n++; live++;
    if (n < all) next = setTimeout(() => { slow?.(); go(); }, 10000);
    post(body, again ? 50 - n * 10 : 45, { done: n === 3 && blind && !refused, keepalive }).then(j => end(yes, j), e => {
      live--; if (e.refused) refused = true; if (over) return;
      if (n < all) { clearTimeout(next); next = setTimeout(() => { slow?.(); go(); }, 1500); } else if (!live) end(no, Object.assign(new Error('no answer'), { refused }));
    });
  };
  go();
});
S.send = async (kind, data, slow) => {
  if (kind === 'brief' && !same(data.contact)) id = fresh();
  if (kind === 'brief') was = null;
  if (S.preview) { await new Promise(f => setTimeout(f, 600)); return; }
  const j = await reach(JSON.stringify({ kind, id, data }), kind === 'brief', { slow });
  /* mailed: лист клієнтові справді пішов, лише тоді сторінка каже «лист надіслано» */
  if (kind === 'brief') { S.mailed = j.mail === true; S.bot = BOT.test('https://t.me/' + j.tg) ? 'https://t.me/' + j.tg : ''; put(data.contact); }
};
/* людина тисне кнопку бота: будимо скрипт, щоб він одразу почув «почати». не вийшло = відповідь прийде за кілька хвилин */
S.wake = () => { if (!S.preview) fetch(S.endpoint, { method: 'POST', body: JSON.stringify({ kind: 'tg', id }), headers: { 'Content-Type': 'text/plain;charset=utf-8' }, credentials: 'omit', keepalive: true }).catch(() => {}); };
/* ---------- «продовжити в telegram» на кроці контакту ---------- */
/* ім'я бота каже скрипт: вимкнули бота = кнопки немає. код заявки придумуємо тут, щоб посилання було готове до дотику */
let name = '', code = '', asked = null;
/* один збій не має ховати кнопку: до чотирьох спроб, кожна до 8 с. і ще раз на наступному кроці брифу */
const hear = async () => {
  for (let i = 0; i < 4; i++) {
    if (i) await new Promise(f => setTimeout(f, i * 1500)); const stop = new AbortController(), t = setTimeout(() => stop.abort(), 8000);
    try { const j = await (await fetch(S.endpoint, { credentials: 'omit', signal: stop.signal })).json(); if (/^\w{5,32}$/.test(j.bot)) name = j.bot; return; } catch {} finally { clearTimeout(t); }
  }
  asked = null;
};
S.ask = () => asked ??= S.preview ? Promise.resolve(name = 'preview_bot') : hear();
S.link = c => !name ? '' : S.bot && same(c) ? S.bot : 'https://t.me/' + name + '?start=' + (code ||= fresh() + fresh());
Object.defineProperty(S, 'tg', { get: () => S.link('telegram') });
/* заявка й пробудження бота летять водночас і переживають перехід у telegram (keepalive). сторінка могла заснути й не почути відповіді, тож один раз повторюємо: рядок той самий */
S.viaTg = async data => {
  const link = S.link(data.contact); if (!same(data.contact)) id = fresh(); was = null; S.bot = went = link; put(data.contact, true);
  const body = JSON.stringify({ kind: 'brief', id, data: { ...data, tg: link.split('start=')[1] } });
  /* без пошти «перехід» ще не значить «збережено»: таблиця могла бути зайнята, тож blind лише з поштою */
  const ask = async () => { const j = await reach(body, true, { blind: data.contact !== 'telegram', keepalive: true }); if (BOT.test('https://t.me/' + j.tg)) { S.bot = went = 'https://t.me/' + j.tg; put(data.contact, true); } };
  const first = ask(); S.wake();
  try { await first; } catch (e) { if (!document.hidden) throw e; await new Promise(f => document.addEventListener('visibilitychange', f, { once: true })); const again = ask(); S.wake(); await again; }
};
S.edits = d => S.send('edits', d); S.edits.pv = !!S.preview;
const c = S.contact || {};
/* [назва, іконка, адреса, як показати словами] */
S.links = [c.telegram && ['telegram', 'plane', 'https://t.me/' + c.telegram, '@' + c.telegram], c.viber && ['viber', 'chat', 'viber://chat?number=' + encodeURIComponent(c.viber), c.viber], c.mail && ['mail', 'mail', 'mailto:' + c.mail, c.mail]].filter(Boolean);
if (S.preview && !S.links.length) S.links = [['telegram', 'plane', '', 'telegram']];
})();
