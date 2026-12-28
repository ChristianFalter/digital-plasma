/* Справжнє надсилання заявок із /studio/ і контакти студії. Налаштування: studio/config.json (studio-update.py вписує їх у сторінку як window.STUDIO).
   Сервер = Apps Script, прив'язаний до таблиці заявок. Успіхом вважаємо лише його відповідь { ok: true }, інакше сторінка каже, що не надіслалося. */
(() => {
const S = window.STUDIO, id = Array.from(crypto.getRandomValues(new Uint8Array(8)), b => b.toString(16).padStart(2, '0')).join('');
S.send = async (kind, data) => {
  if (S.preview) { await new Promise(f => setTimeout(f, 600)); return; }
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), 25000);
  try {
    /* text/plain: так браузер шле запит без попередньої перевірки, якої Apps Script не вміє */
    const r = await fetch(S.endpoint, { method: 'POST', body: JSON.stringify({ kind, id, data }), headers: { 'Content-Type': 'text/plain;charset=utf-8' }, credentials: 'omit', signal: stop.signal });
    if (!(await r.json()).ok) throw new Error('not saved');
  } finally { clearTimeout(t); }
};
S.edits = d => S.send('edits', d); S.edits.pv = !!S.preview;
const c = S.contact || {};
/* [назва, іконка, адреса, як показати словами] */
S.links = [c.telegram && ['telegram', 'plane', 'https://t.me/' + c.telegram, '@' + c.telegram], c.viber && ['viber', 'chat', 'viber://chat?number=' + encodeURIComponent(c.viber), c.viber], c.mail && ['mail', 'mail', 'mailto:' + c.mail, c.mail]].filter(Boolean);
if (S.preview && !S.links.length) S.links = [['telegram', 'plane', '', 'telegram']];
})();
