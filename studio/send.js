/* Справжнє надсилання заявок із /studio/ і контакти студії. Налаштування: studio/config.json (studio-update.py вписує їх у сторінку як window.STUDIO).
   Сервер = Apps Script, прив'язаний до таблиці заявок. Успіхом вважаємо лише його відповідь { ok: true }, інакше сторінка каже, що не надіслалося. */
(() => {
const S = window.STUDIO, KEY = 'studio-order', fresh = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), b => b.toString(16).padStart(2, '0')).join('');
/* код заявки = ключ її рядка в таблиці. він і екран «дякуємо» переживають перезавантаження, але лише в цій вкладці. інший контакт після перезавантаження = нова заявка з новим кодом */
let was = null; try { was = JSON.parse(sessionStorage.getItem(KEY)); } catch {}
if (!/^[0-9a-f]{16}$/.test(was?.id)) was = null;
let id = was?.id || fresh(), who = was?.who ?? null; state = was?.state || undefined; S.kept = state;
const put = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ id, who, state })); } catch {} };
S.keep = x => { state = x; put(); };
S.send = async (kind, data) => {
  if (kind === 'brief' && !S.kept && was && who !== data.contact) id = fresh();
  if (kind === 'brief') was = null;
  if (S.preview) { await new Promise(f => setTimeout(f, 600)); return; }
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), 25000);
  try {
    /* text/plain: так браузер шле запит без попередньої перевірки, якої Apps Script не вміє */
    const r = await fetch(S.endpoint, { method: 'POST', body: JSON.stringify({ kind, id, data }), headers: { 'Content-Type': 'text/plain;charset=utf-8' }, credentials: 'omit', signal: stop.signal });
    const j = await r.json(); if (!j.ok) throw new Error('not saved');
    /* mailed: лист клієнтові справді пішов, лише тоді сторінка каже «лист надіслано» */
    if (kind === 'brief') { S.mailed = j.mail === true; who = data.contact; put(); }
  } finally { clearTimeout(t); }
};
S.edits = d => S.send('edits', d); S.edits.pv = !!S.preview;
const c = S.contact || {};
/* [назва, іконка, адреса, як показати словами] */
S.links = [c.telegram && ['telegram', 'plane', 'https://t.me/' + c.telegram, '@' + c.telegram], c.viber && ['viber', 'chat', 'viber://chat?number=' + encodeURIComponent(c.viber), c.viber], c.mail && ['mail', 'mail', 'mailto:' + c.mail, c.mail]].filter(Boolean);
if (S.preview && !S.links.length) S.links = [['telegram', 'plane', '', 'telegram']];
})();
