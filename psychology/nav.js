/* Лише для сайту: кнопка «Назад» браузера ходить по сторінках карти так само, як кнопка на самій карті,
   а мова, вибрана на одній карті, лишається й після повернення на іншу. psychology-update.sh вставляє цей файл у кінець коду кожної карти, окремо він не завантажується. */
(() => {
  const box = $('scroll'), draw = show, up = $('back').onclick;
  let kept = hist.slice(), quiet = false;
  const now = () => ({ v: { ...view, top: box.scrollTop }, h: kept });
  const put = (how, s, url) => { try { history[how](s, '', url); } catch (e) {} };
  const said = v => { try { return v ? sessionStorage.setItem('map-lang-now', v) : sessionStorage.getItem('map-lang-now'); } catch (e) { return ''; } };
  const other = () => { const l = said(); return l && known(l) && l !== lang ? l : ''; };
  const speak = l => { setLang(l); put('replaceState', now(), '#' + lang); };
  const open = s => { quiet = true; try { hist = s.h.slice(); show(s.v); } finally { quiet = false; } };
  show = v => {
    const same = v.k === view.k;
    if (!same && !quiet) put('replaceState', now());
    draw(v); kept = hist.slice(); said(lang);
    if (!quiet) put(same ? 'replaceState' : 'pushState', now());
  };
  addEventListener('popstate', e => {
    if (!e.state || !e.state.v) return put('replaceState', now());
    open(e.state);
    if (inHash() && inHash() !== lang) put('replaceState', now(), '#' + lang);
  });
  addEventListener('pagehide', () => put('replaceState', now()));
  addEventListener('pageshow', e => { if (e.persisted && other()) speak(other()); });
  $('back').onclick = () => hist.length ? history.back() : up();
  const was = history.state, nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  const late = nav && nav.type === 'back_forward' ? other() : ''; /* читаємо до open(): вона записує мову цієї сторінки */
  if (was && was.v) open(was); else put('replaceState', now());
  if (late) speak(late);
  said(lang);
})();
