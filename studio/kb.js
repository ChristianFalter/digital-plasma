/* поле у фокусі завжди стоїть на 16 від того, що накриває низ екрана: клавіатури, рядка автозаповнення й адреси Safari.
   сторінку не гортаємо: піднімається лише форма, а після клавіатури вертається на місце.
   висоту клавіатури беремо з visualViewport. у рамці claude.ai браузер її не повідомляє, там рахуємо від розмірів телефона */
window.makeKeys = () => {
const GAP = 16, H = document.documentElement, vv = window.visualViewport, framed = window.parent !== window;
const hand = matchMedia('(hover:none) and (pointer:coarse)'), ios = /iP(hone|ad|od)/.test(navigator.userAgent) || /Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1;
const isText = e => !!e && (e.tagName === 'TEXTAREA' || e.tagName === 'INPUT' && /^(text|email|tel|url|search|number|)$/.test(e.type)) && !e.readOnly && !e.disabled;
let el = null, st = [], dy = 0, full = 0, top0 = 0, offT = 0, raf = 0, sim = 0, sy = 0, finger = false, t0 = null, seen = 0;
const tall = () => { if (!el && vv) full = vv.height * vv.scale; }; tall(); addEventListener('resize', tall);
function guess() {
  const land = innerWidth > innerHeight, W = land ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height), S = land ? Math.min(screen.width, screen.height) : Math.max(screen.width, screen.height);
  const old = S < 740, k = W >= 700 ? (land ? 480 : 420) : land ? 270 : ios ? (old ? 262 : W >= 410 ? 347 : 337) + 100 : 340;
  const head = framed ? top0 || (ios ? (old ? 74 : 116) : 134) : ios ? (old ? 20 : 60) : 80;
  return Math.min(innerHeight, S - k - head);
}
function edge() {
  if (sim) return sim;
  if (vv && full && vv.height * vv.scale < full - 100) return seen = vv.offsetTop + vv.height;
  return seen || guess();
}
/* що саме їде вгору разом із полем */
const stage = e => { const a = e.closest('#adm-p .body,#sitev .st'); return a ? [...a.children].filter(x => x.tagName !== 'HEADER') : [e.closest('#ask,#panel,#bq')].filter(Boolean); };
const kind = e => e.closest('#ask') ? 'hero' : e.closest('#bq') ? 'brief' : e.closest('#panel') ? 'build' : 'list';
const cur = s => { const m = /^\S+ (-?[\d.]+)px/.exec(getComputedStyle(s).translate); return m ? +m[1] : 0; };
function place() {
  if (!el || !st.length) return; if (!el.isConnected) { off(); return; }
  const box = el.closest('.line,.area,.f,.fl') || el, r = box.getBoundingClientRect(), c = cur(st[0]), b = r.bottom - c; if (!r.height) return; const y = edge() - GAP;
  dy = Math.round(Math.max(y - b, 0) + Math.min(y - b, 0)); if (r.height > y - 8) dy = Math.round(8 - (r.top - c));
  st.forEach(s => { s.style.translate = `0 ${dy}px`; });
  if (kind(el) === 'brief') { const h = st[0].getBoundingClientRect(); H.classList.toggle('kb-hi', h.top - c + dy < 76); [...st[0].children].forEach(x => x.classList.toggle('kb-cut', x.getBoundingClientRect().top - c + dy < 6 && !x.contains(el))); }
}
const soon = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(place); };
function clear(list) { list.forEach(s => { [...s.children].forEach(x => x.classList.remove('kb-cut')); s.style.translate = ''; setTimeout(() => { if (!st.includes(s)) s.classList.remove('kbs'); }, 450); }); }
function on(e) {
  clearTimeout(offT); if (el === e) return; const n = stage(e); if (!n.length) return;
  if (st[0] !== n[0]) { const o = st; st = n; clear(o); } el = e; sy = scrollY; finger = false; if (!sim) seen = 0;
  st.forEach(s => s.classList.add('kbs')); H.dataset.kb = kind(e); place(); setTimeout(place, 420); setTimeout(place, 900);
}
function off() { clearTimeout(offT); if (!el) return; const k = el.isConnected ? kind(el) : H.dataset.kb; el = null; if (!finger) setTimeout(() => { if (!el) API.done?.(k); }, 450); const o = st; st = []; clear(o); delete H.dataset.kb; H.classList.remove('kb-hi'); setTimeout(tall, 500); }
const active = () => sim || hand.matches;
addEventListener('focusin', e => { if (!active()) return; if (isText(e.target)) on(e.target); else if (el) off(); });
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
const API = { on, off, place, sim: v => { sim = v; place(); }, info: () => ({ framed, ios, top0, edge: edge(), full, vv: vv && vv.height, ih: innerHeight, sw: screen.width, sh: screen.height }) };
return API;
};
window.KB = window.makeKeys();
