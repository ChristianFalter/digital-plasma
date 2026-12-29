/* живий приклад на весь екран. сам сайт = сторінка ex/<ключ>.html, зібрана з templates/ (ex/build.mjs), тут лише рамка навколо неї.
   makeSite(X) → open(m, напис, data, pay, back): m = рядок з ex/meta.js, data = обіцянка зі словами людини, pay = { t: напис, f: дія } або null */
window.makeSite = X => {
const { two, IMG } = X;
const D = document.createElement('dialog'); D.id = 'sitev'; document.body.append(D);
let pay = null, from = null, m = null;
const $q = s => D.querySelector(s);
D.addEventListener('click', e => { const b = e.target.closest('[data-out],[data-pay]'); if (!b) return; if ('pay' in b.dataset) { from = null; D.close(); pay.f(); } else D.close(); });
D.addEventListener('input', e => { if (e.target.name === 'dev') $q('.fm').className = 'fm ' + e.target.value; });
D.addEventListener('close', () => { document.documentElement.classList.remove('nos'); D.innerHTML = ''; from?.(); });
/* показуємо сайт, коли його сцена вже намальована. Esc усередині рамки теж закриває перегляд */
function ready(f, n = 0) { if (!f.isConnected) return; let ok = n > 50; try { ok ||= !!f.contentDocument.querySelector(matchMedia('(max-aspect-ratio:4/5)').matches || $q('.fm.ph') ? '.bg.on' : '.hd'); } catch (_) { ok = true; } if (ok) $q('.xf').classList.add('on'); else setTimeout(ready, 100, f, n + 1); }
/* адмінка клієнта в тій самій рамці, без окремої сторінки: fill(el) малює її всередині */
function board(fill, label, onPay, onBack) {
  pay = onPay; from = onBack; D.setAttribute('aria-label', two('показ адмінки', 'admin panel preview')); D.innerHTML = head(label) + '<div class="fm pc"><div class="xf on adv"></div></div>';
  document.documentElement.classList.add('nos'); D.showModal(); fill($q('.xf'));
}
const head = label => `<div class="vb"><button type="button" class="rnd" data-out aria-label="${two('назад', 'back')}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><use href="#arr"/></svg></button><fieldset class="seg dv"><label><input type="radio" name="dev" value="pc" checked><span>${two('комп’ютер', 'computer')}</span></label><label><input type="radio" name="dev" value="ph"><span>${two('телефон', 'phone')}</span></label></fieldset><span class="ad">${label}</span>${pay ? `<button type="button" class="py" data-pay>${pay.t}</button>` : '<i style="width:44px"></i>'}</div>`;
return { board, open(meta, label, data, onPay, onBack) {
  m = meta; pay = onPay; from = onBack; D.setAttribute('aria-label', two('живий приклад сайту', 'live example site'));
  D.innerHTML = head(label) + `<div class="fm pc"><div class="xf" style="--wall:${m.css.wall};--shot:url(${IMG('ex-' + m.k + 0)})"></div></div>`;
  document.documentElement.classList.add('nos'); D.showModal(); const box = $q('.xf');
  data.then(d => { if (!box.isConnected) return; const f = document.createElement('iframe'); f.name = JSON.stringify(d); f.title = d.name || m.name; f.src = window.EXU?.[m.k] || `ex/${m.k}.html`;
    f.addEventListener('load', () => { try { f.contentWindow.addEventListener('keydown', e => { if (e.key === 'Escape') D.close(); }); } catch (_) {} ready(f); f.focus({ preventScroll: true }); }); box.append(f); });
} };
};
