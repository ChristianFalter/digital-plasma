/* живий приклад на весь екран. сам сайт = сторінка ex/<ключ>.html, зібрана з templates/ (ex/build.mjs), тут лише рамка навколо неї.
   makeSite(X) → mine(m, слова, data, дії): сайт одразу після вибору справи, m = рядок з ex/meta.js, data = обіцянка зі словами людини; board(fill, напис, back): показ адмінки */
window.makeSite = X => {
const { two, IMG } = X;
const D = document.createElement('dialog'); D.id = 'sitev'; document.body.append(D);
let from = null, m = null, acts = null;
const $q = s => D.querySelector(s);
D.addEventListener('click', e => { const b = e.target.closest('[data-out],[data-act]'); if (!b) return; if ('act' in b.dataset) { const f = acts[b.dataset.act]; from = null; f(); D.close(); return; } D.close(); });
D.addEventListener('input', e => { if (e.target.name === 'dev') $q('.fm').className = 'fm ' + e.target.value; });
D.addEventListener('close', () => { document.documentElement.classList.remove('nos'); D.innerHTML = ''; D.className = ''; from?.(); });
/* показуємо сайт, коли його сцена вже намальована. Esc усередині рамки теж закриває перегляд */
function ready(f, n = 0) { if (!f.isConnected) return; let ok = n > 50; try { ok ||= !!f.contentDocument.querySelector(matchMedia('(max-aspect-ratio:4/5)').matches || $q('.fm.ph') ? '.bg.on' : '.hd'); } catch (_) { ok = true; } if (ok) $q('.xf').classList.add('on'); else setTimeout(ready, 100, f, n + 1); }
/* адмінка клієнта в тій самій рамці, без окремої сторінки: fill(el) малює її всередині */
function board(fill, label, onBack) {
  from = onBack; D.setAttribute('aria-label', two('показ адмінки', 'admin panel preview')); D.innerHTML = head(label) + '<div class="fm pc"><div class="xf on adv"></div></div>';
  document.documentElement.classList.add('nos'); D.showModal(); fill($q('.xf'));
}
const dev = () => `<fieldset class="seg dv"><label><input type="radio" name="dev" value="pc" checked><span>${two('комп’ютер', 'computer')}</span></label><label><input type="radio" name="dev" value="ph"><span>${two('телефон', 'phone')}</span></label></fieldset>`;
const head = label => `<div class="vb"><button type="button" class="rnd" data-out aria-label="${two('назад', 'back')}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><use href="#arr"/></svg></button>${dev()}<span class="ad">${label}</span><i style="width:44px"></i></div>`;
const frame = () => `<div class="fm pc"><div class="xf" style="--wall:${m.css.wall};--shot:url(${IMG('ex-' + m.k + 0)})"></div></div>`;
/* готовий сайт одразу після вибору справи: людина вже на своєму сайті, а під ним заголовок, кругла стрілка назад і «далі». A = [дія стрілки, дія «далі»] */
function mine(meta, [h, p, ex], data, A) {
  m = meta; acts = A; from = A[0]; D.className = 'own'; D.setAttribute('aria-label', h.replace(/<br>/g, ' '));
  D.innerHTML = '<i class="edge t" aria-hidden="true"></i>' + frame() + `<div class="un"><div class="tt${ex ? " ex" : ""}"><h2>${h}</h2><p>${p}</p></div>${dev()}<div class="ac"><button type="button" class="rnd" data-act="0" aria-label="${two('назад', 'back')}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><use href="#arr"/></svg></button><button type="button" class="yes" data-act="1">${two('далі', 'next')}</button></div></div>`; show(data);
}
return { board, mine };
/* смуга за годинником iPhone бере колір верху самого сайту. міряємо його, лише коли гортання стихло: читати малюнок під час руху дорого */
const dot = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
const top1 = (e, w, h) => { dot.drawImage(e, 0, 0, w, h * .03, 0, 0, 1, 1); const p = dot.getImageData(0, 0, 1, 1).data; if (p[3] < 250) throw 0; return `rgb(${p[0]},${p[1]},${p[2]})`; };
function strip(f) {
  let W, tm = 0; const k = m.k, wall = m.css.wall; try { W = f.contentWindow; W.document.body; } catch (_) { return; }
  const put = c => { const o = D.querySelector('.edge.t'); if (!o || o._c === c) return; const e = o.cloneNode(); e._c = c; e.style.backgroundColor = c; o.replaceWith(e); };
  const shot = j => { const im = new Image(); im.onload = () => { try { put(top1(im, im.naturalWidth, im.naturalHeight)); } catch (_) { put(wall); } }; im.onerror = () => put(wall); im.src = IMG('ex-' + k + j); };
  const look = () => { if (!f.isConnected) return; /* сайт із власною будовою каже колір сам, 0 = сцена ще рухається */ const g = W.edge?.(); if (g === 0) return soon(); if (g) return put(g); const q = s => W.document.querySelector(s), at = s => { const b = q(s)?.getBoundingClientRect(); return b && b.top <= 2 && b.bottom > 2; };
    if (at('.ask')) return shot(2); if (at('.sz')) { const c = W.getComputedStyle(q('.sz')).backgroundColor; return put(/, 0\)$/.test(c) ? wall : c); } if (q('.mt.in9') || !q('.x9') && at('.mt')) return shot(1);
    /* сцену першого екрана читаємо в тому ж кадрі, де вона щойно намальована */
    W.requestAnimationFrame(() => { try { const c = q('.bg canvas'); put(top1(c, c.width, c.height)); } catch (_) { shot(0); } }); };
  put(wall); const soon = () => { clearTimeout(tm); tm = setTimeout(look, 180); }; W.addEventListener('scroll', soon, { passive: true }); for (const t of [600, 1600, 3200]) setTimeout(look, t);
}
function show(data) {
  document.documentElement.classList.add('nos'); D.showModal(); const box = $q('.xf');
  data.then(d => { if (!box.isConnected) return; const f = document.createElement('iframe'); f.name = JSON.stringify(d); f.title = d.name || m.name; f.src = window.EXU?.[m.k] || `ex/${m.k}.html`;
    f.addEventListener('load', () => { try { f.contentWindow.addEventListener('keydown', e => { if (e.key === 'Escape') D.close(); }); } catch (_) {} ready(f); strip(f); f.focus({ preventScroll: true }); }); box.append(f); });
}
};
