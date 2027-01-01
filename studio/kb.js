/* поле у фокусі завжди стоїть на 16 від того, що накриває низ екрана: клавіатури, рядка автозаповнення й адреси Safari.
   сторінку не гортаємо: піднімається лише форма, а після клавіатури вертається на місце.
   форма стає над клавіатурою ДО фокуса й без руху: Safari запам'ятовує місце поля в мить фокуса, і якщо воно ще внизу, сам гортає сторінку поверх нашого підйому.
   поки поле у фокусі, місце звіряємо щомиті, а не лише за подіями: Safari їх інколи не шле або шле до кінця руху.
   висоту клавіатури беремо з visualViewport. у рамці claude.ai браузер її не повідомляє, там рахуємо від розмірів телефона */
window.makeKeys = () => {
const GAP = 16, H = document.documentElement, vv = window.visualViewport, framed = window.parent !== window;
const hand = matchMedia('(hover:none) and (pointer:coarse)'), calm = matchMedia('(prefers-reduced-motion:reduce)'), ios = /iP(hone|ad|od)/.test(navigator.userAgent) || /Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1;
const isText = e => !!e && (e.tagName === 'TEXTAREA' || e.tagName === 'INPUT' && /^(text|email|tel|url|search|number|)$/.test(e.type)) && !e.readOnly && !e.disabled;
let el = null, st = [], dy = 0, full = 0, top0 = 0, offT = 0, raf = 0, sim = 0, sy = 0, finger = false, t0 = null, seen = 0, known = 0, kw = 0, tick = 0, hot = 0, was = '', calmAt = 0, tries = 0, left = -1e4, need = 0, glide = null, at = 0;
const tall = () => { if (!el && vv) full = vv.height * vv.scale; }; tall(); addEventListener('resize', tall);
function guess() {
  const land = innerWidth > innerHeight, W = land ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height), S = land ? Math.min(screen.width, screen.height) : Math.max(screen.width, screen.height);
  const old = S < 740, k = W >= 700 ? (land ? 480 : 420) : land ? 270 : ios ? (old ? 262 : W >= 410 ? 347 : 337) + 100 : 340;
  const head = framed ? top0 || (ios ? (old ? 74 : 116) : 134) : ios ? (old ? 20 : W === 420 ? 68 : 62) : 80;
  return Math.min(innerHeight, S - k - head);
}
function edge() {
  if (sim) return sim;
  if (vv && full && vv.height * vv.scale < full - 100) { known = vv.height; kw = innerWidth; return seen = vv.offsetTop + vv.height; }
  return seen || (known && kw === innerWidth ? known : guess());
}
/* що саме їде вгору разом із полем */
const stage = e => { const a = e.closest('#adm-p .body,#sitev .st'); return a ? [...a.children].filter(x => x.tagName !== 'HEADER') : [e.closest('#ask,#bq')].filter(Boolean); };
const kind = e => e.closest('#ask') ? 'hero' : e.closest('#bq') ? 'brief' : 'list';
const cur = s => { const m = /^\S+ (-?[\d.]+)px/.exec(getComputedStyle(s).translate); return m ? +m[1] : 0; };
function place() {
  if (!el || !st.length) return; if (!el.isConnected) { off(); return; }
  H.style.setProperty('--kbt', Math.max(72, Math.round(edge() - GAP - 8)) + 'px'); const box = el.closest('.line,.area,.f,.fl') || el, r = box.getBoundingClientRect(), c = cur(st[0]), b = r.bottom - c; if (!r.height) return; const y = edge() - GAP;
  /* поле вище, ніж треба (сторінку прогорнули далі): форму вниз не зсуваємо, бо вона виїхала б за край свого блоку й зникла. замість цього плавно вертаємо саму сторінку */
  const raw = y - b, pan = sim || !vv ? 0 : vv.offsetTop, up = raw - pan; need = up > .5 && kind(el) !== 'list' ? Math.min(up, scrollY) : 0; if (need && !glide) { glide = { a: scrollY, t: performance.now() }; hot = glide.t + 1500; }
  dy = +(raw - need).toFixed(1); if (r.height > y - 8) dy = Math.round(8 - (r.top - c)); if (Math.abs(dy - at) < .3) dy = at; at = dy;
  st.forEach(s => { const v = `0px ${dy}px`; if (s.dataset.dy !== v) { s.dataset.dy = v; s.style.translate = v; } });
  if (kind(el) === 'brief') { const h = st[0].getBoundingClientRect(); H.classList.toggle('kb-hi', h.top - c + dy < 76); [...st[0].children].forEach(x => x.classList.toggle('kb-cut', x.getBoundingClientRect().top - c + dy < 6 && !x.contains(el) && !x.matches('.cats'))); }
}
/* стежимо за полем, поки воно у фокусі: 1,5 с після кожної зміни щокадру, далі чотири рази на секунду */
function look() {
  if (!el) return; place(); if (!el) return;
  if (glide) { const k = calm.matches ? 1 : Math.min(1, (performance.now() - glide.t) / 340), goal = scrollY - need, to = glide.a + (goal - glide.a) * (1 - (1 - k) ** 3); if (finger || !need) glide = null; else { scrollTo({ top: to, behavior: 'instant' }); sy = goal; API.slid = true; if (k === 1) glide = null; } }
  const y = scrollY, n = [y, vv && Math.round(vv.height), vv && Math.round(vv.offsetTop)].join(), now = performance.now(); if (n !== was) { was = n; calmAt = now; hot = now + 1500; }
  /* сторінка поїхала без пальця, отже її зсунув Safari: вертаємо, щойно рух скінчився */
  if (!glide && !finger && !sim && Math.abs(y - sy) > 1 && now - calmAt > 90 && tries < 5) { tries++; calmAt = now; scrollTo({ top: sy, behavior: 'instant' }); }
}
function follow() { cancelAnimationFrame(tick); if (!el) return; look(); if (performance.now() < hot) tick = requestAnimationFrame(follow); }
setInterval(() => { if (!el) return; look(); if (performance.now() < hot) follow(); }, 250);
const soon = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(place); };
function clear(list) { list.forEach(s => { [...s.children].forEach(x => x.classList.remove('kb-cut')); s.style.translate = ''; delete s.dataset.dy; setTimeout(() => { if (!st.includes(s)) s.classList.remove('kbs'); }, 450); }); }
function on(e) {
  clearTimeout(offT); if (el === e) return; const n = stage(e); if (!n.length) return;
  const first = st[0] !== n[0]; if (first) { const o = st; st = n; clear(o); } if (!el && performance.now() - left > 700) sy = scrollY; el = e; finger = false; tries = 0; was = ''; at = 1e4; glide = null; API.slid = false; if (!sim) seen = 0;
  /* без руху: ставимо одразу, а з'являється форма м'яко */
  st.forEach(s => s.classList.remove('kbs')); H.dataset.kb = kind(e); place(); void st[0].offsetHeight;
  if (!calm.matches && Math.abs(dy) > 4) st.forEach(s => s.animate([{ opacity: first ? .3 : .7 }, { opacity: 1 }], { duration: first ? 320 : 160, easing: 'ease-out' }));
  requestAnimationFrame(() => requestAnimationFrame(() => st.forEach(s => s.classList.add('kbs')))); hot = performance.now() + 1500; follow();
}
function off() { clearTimeout(offT); if (!el) return; const k = el.isConnected ? kind(el) : H.dataset.kb; const y0 = scrollY, y1 = sy, f = finger; el = null; glide = null; left = f ? -1e4 : performance.now(); cancelAnimationFrame(tick);
  if (!f) setTimeout(() => { if (el) return; if (!sim && Math.abs(scrollY - y1) > 1 && Math.abs(scrollY - y0) < 3) scrollTo({ top: y1, behavior: 'instant' }); API.done?.(k); }, 450);
  const o = st; st = []; o.forEach(s => s.classList.add('kbs')); clear(o); delete H.dataset.kb; H.classList.remove('kb-hi'); setTimeout(tall, 500); }
const active = () => sim || hand.matches;
/* focus у фазі захоплення приходить раніше, ніж Safari запам'ятає місце поля */
addEventListener('focus', e => { if (active() && isText(e.target)) on(e.target); }, true);
addEventListener('focusin', e => { if (active() && el && !isText(e.target)) off(); });
addEventListener('focusout', () => { if (el) { clearTimeout(offT); offT = setTimeout(() => { if (!isText(document.activeElement)) off(); }, 80); } });
if (vv) { vv.addEventListener('resize', soon); vv.addEventListener('scroll', soon); }
document.addEventListener('input', e => { if (e.target === el) soon(); });
/* дотик до поля: спершу ставимо його над майбутньою клавіатурою, тоді даємо фокус. так Safari не зсуває всю сторінку сам */
addEventListener('pointerdown', e => { const d = e.screenY - e.clientY; if (framed && ios && e.isTrusted && d > 40 && d < 180) top0 = d < 90 ? d + 62 : d; }, true);
addEventListener('touchstart', e => { const t = e.touches[0]; t0 = e.touches.length === 1 ? [t.clientX, t.clientY] : null; }, { capture: true, passive: true });
addEventListener('touchmove', e => { finger = true; const t = e.touches[0]; if (t0 && Math.hypot(t.clientX - t0[0], t.clientY - t0[1]) > 8) t0 = null; }, { capture: true, passive: true });
addEventListener('touchend', e => {
  if (!t0 || !active()) return; const f = isText(e.target) ? e.target : e.target.closest?.('button,a') ? null : e.target.closest?.('label')?.control; if (!isText(f) || f === document.activeElement) return;
  e.preventDefault(); on(f); f.focus({ preventScroll: true }); try { f.setSelectionRange(f.value.length, f.value.length); } catch (_) {}
}, { capture: true, passive: false });
/* людина погортала сторінку пальцем: клавіатура ховається, форма вертається */
addEventListener('scroll', () => { if (!el) return; if (finger && kind(el) !== 'list' && Math.abs(scrollY - sy) > 40) el.blur(); else soon(); }, { passive: true });
/* ?kb в адресі показує цифри клавіатури, щоб звірити на справжньому телефоні */
if (/[?&]kb\b/.test(location.search)) { const d = document.createElement('pre'); d.style.cssText = 'position:fixed;left:8px;top:8px;z-index:9999;margin:0;padding:8px;font:11px/14px monospace;background:#000c;color:#fff;pointer-events:none'; document.body.append(d); setInterval(() => { const i = API.info(); d.textContent = `gap ${i.gap} edge ${Math.round(i.edge)} dy ${i.dy}\nvv ${Math.round(i.vv)} +${Math.round(i.vt)} full ${Math.round(i.full)}\nih ${i.ih} y ${Math.round(i.y)} sy ${Math.round(i.sy)}`; d.style.translate = `0 ${i.vt || 0}px`; }, 200); }
const API = { on, off, place, sim: v => { sim = v; place(); }, info: () => ({ framed, ios, top0, edge: edge(), full, vv: vv && vv.height, vt: vv && vv.offsetTop, dy, sy, y: scrollY, on: !!el, gap: el ? Math.round((edge() - (el.closest('.line,.area,.f,.fl') || el).getBoundingClientRect().bottom) * 10) / 10 : null, ih: innerHeight, sw: screen.width, sh: screen.height }) };
return API;
};
window.KB = window.makeKeys();
