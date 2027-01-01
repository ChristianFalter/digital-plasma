/* Зв'язує гортання зі сценою. Працює і без WebGL: тоді замість 3D показує візуалізації, які так само світлішають. */
{
  const $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)];
  const root = document.documentElement, secs = $$('main section'), story = VOHNYK_STORY;
  const heads = secs.map(s => s.querySelector('.lit')), texts = secs.map(s => s.querySelector('.txt'));
  const cv = $('#gl'), macros = $$('.macro'), flood = $('.flood'), fill = $('.bar i'), theme = $('meta[name=theme-color]'), ground = theme.content;
  const f0 = $('#f0'), f1 = $('#f1'), lvl = $('#lvl'), out = $('#out'), ctl = $('.ctl');
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), WIDE = matchMedia('(min-width:900px) and (min-aspect-ratio:1/1)');
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };

  let W = 1, H = 1, VH = 1, keys = [], film = null, gl = null, flat = false, dpr = 1;
  const user = () => Math.pow(+lvl.value / 100, 1.2);

  /* ключі: місце на сторінці й стан сцени з 11 чисел */
  function measure(){
    W = innerWidth; VH = secs[0].querySelector('.pin').offsetHeight; H = $('#stage').offsetHeight;
    const wide = WIDE.matches; keys = [];
    story.forEach((k, i) => {
      const e = secs[i], top = e.offsetTop, last = i === story.length - 1;
      const pos = last ? [top - VH * .05, top + VH * .3] : [top, top + e.offsetHeight - VH];
      for (const j of [0, 1]){ const c = (wide && k.d || k.m)[j];
        keys.push({ s: pos[j], i, v: [...c.c, ...c.l, c.f, k.t[j], k.p[j], k.e[j], wide && !k.flood ? .2 : 0] }); }
    });
  }
  /* плавна крива через усі ключі, щоб камера не смикалась на переходах */
  function sample(s){
    const n = keys.length; let i = 0; while (i < n - 2 && s > keys[i + 1].s) i++;
    const a = keys[i], b = keys[i + 1], h = Math.max(1, b.s - a.s), t = cl((s - a.s) / h), t2 = t * t, t3 = t2 * t;
    const val = (k, c) => c > 6 && c < 9 && story[k.i].user ? user() : k.v[c];
    const slope = (q, c) => { const p = keys[q - 1], r = keys[q + 1]; if (!p || !r) return 0; const l = (val(keys[q], c) - val(p, c)) / Math.max(1, keys[q].s - p.s), m = (val(r, c) - val(keys[q], c)) / Math.max(1, r.s - keys[q].s);
      return l * m <= 0 ? 0 : 2 * l * m / (l + m); };
    return a.v.map((_, c) => { const x = val(a, c), y = val(b, c);
      return (2 * t3 - 3 * t2 + 1) * x + (t3 - 2 * t2 + t) * h * slope(i, c) + (3 * t2 - 2 * t3) * y + (t3 - t2) * h * slope(i + 1, c); });
  }
  const from = i => keys[i * 2].s, to = i => keys[i * 2 + 1].s;

  let S = scrollY, T = 0, last = 0, raf = 0, odd = 0, slow = 0, seen = 0, lightPage = null, shadowWait = 0, dirty = true;
  function frame(now){
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000 || 0), real = now - last; last = now;
    let goal = scrollY;
    if (calm.matches){ /* без руху: кадри змінюються готовими станами */
      let best = 0; for (let k = 1; k < keys.length; k++) if (Math.abs(keys[k].s - goal) < Math.abs(keys[best].s - goal)) best = k;
      if (keys[best].s !== S || dirty){ S = keys[best].s; dirty = true; } else return paintText(goal, cur);
    } else { T += dt; const d = goal - S; S = Math.abs(d) < .3 ? goal : S + d * (1 - Math.exp(-dt * 7)); }
    const moving = Math.abs(goal - S) > .5 || dirty; dirty = false;
    draw(goal, moving, real);
  }
  let cur = null;
  function draw(goal, moving, real){
    const v = cur = sample(S);
    /* крупні плани */
    let cover = 0;
    story.forEach((k, i) => { if (k.img == null) return; const m = macros[k.img], a = from(i), b = to(i);
      const nextImg = story[i + 1] && story[i + 1].img != null;
      const o = ss(a - VH * .55, a - VH * .12, S) * (nextImg ? +(S < from(i + 1)) : 1 - ss(b + VH * .12, b + VH * .55, S));
      m.style.opacity = o; m.style.visibility = o > .002 ? 'visible' : 'hidden'; cover = Math.max(cover, o);
      if (o > .002 && !calm.matches) m.firstElementChild.style.transform = 'scale(' + (1.22 - .2 * cl((S - a + VH) / (b - a + 2 * VH))).toFixed(4) + ')'; });
    /* світло заливає екран */
    const e = story.length - 1, fl = ss(from(e) - VH * .85, from(e) - VH * .3, S); flood.style.opacity = fl;
    const lp = fl > .6; if (lp !== lightPage){ lightPage = lp; root.classList.toggle('lit-page', lp); theme.content = lp ? '#ffe0a8' : ground; root.style.background = lp ? '#ffd591' : ''; }
    fill.style.transform = 'scaleY(' + cl(S / from(e)).toFixed(4) + ')';
    const st = { cam: v.slice(0, 3), look: v.slice(3, 6), fov: v[6], tube: cl(v[7]), pan: cl(v[8]), tree: cl(v[9]), shift: v[10] };
    if (film && cover < .995 && fl < .995){
      /* коли сторінка стоїть, вистачає кожного другого кадру */
      odd ^= 1;
      if (moving || odd){
        film.setEnv(st.tree); if (film.set(st, T)) shadowWait = Math.max(shadowWait, 1);
        if (shadowWait && !(moving && seen % 3)){ gl.shadowMap.needsUpdate = true; shadowWait = 0; }
        gl.render(film.scene, film.camera); seen++; tune(real);
      }
    } else if (flat){
      const a = ss(from(4) - VH * .5, from(4) - VH * .1, S);
      f0.style.opacity = 1 - a; f1.style.opacity = a; f0.style.filter = 'brightness(' + (.12 + .9 * st.tube) + ')'; f1.style.filter = 'brightness(' + (.15 + .9 * st.pan) + ')';
    }
    paintText(goal, v, st);
  }
  /* текст з'являється разом зі світлом, а літери світлішають від лампи */
  function paintText(goal, v, st){
    if (!v) return;
    const L = cl(Math.max(v[7], v[8]) * 1.15), far = [150, 118, 88].map((c, i) => Math.round(c + ([230, 232, 236][i] - c) * L));
    const at = film && st && !flat ? film.lightAt(st) : [.5, .7];
    secs.forEach((e, i) => { if (!heads[i]) return; const a = e.offsetTop, b = a + e.offsetHeight - VH;
      const o = goal < a ? 1 - (a - goal) / (VH * .5) : 1 - (goal - b) / (VH * .42), op = cl(o);
      texts[i].style.opacity = op; if (ctl.closest('section') === e) ctl.style.opacity = op;
      if (op <= 0) return;
      const r = heads[i].getBoundingClientRect(), img = story[i].img != null, x = img ? (WIDE.matches ? .75 : .5) : at[0], y = img ? .4 : at[1];
      heads[i].style.setProperty('--lx', (x * W - r.left).toFixed(0) + 'px'); heads[i].style.setProperty('--ly', (y * H - r.top).toFixed(0) + 'px');
      heads[i].style.setProperty('--r', ((.5 + .55 * L) * Math.max(W, H)).toFixed(0) + 'px'); heads[i].style.setProperty('--far', 'rgb(' + far + ')'); });
  }
  /* якщо телефон не встигає, зменшуємо чіткість сцени, а не плавність */
  let frames = 0, sum = 0;
  function tune(ms){
    if (ms > 250) return; sum += ms; if (++frames < 45) return;
    const avg = sum / frames; frames = sum = 0;
    const low = avg > 40 ? .8 : 1.25; /* у режимі енергозбереження iPhone сам тримає 30 кадрів, це не гальма */
    if (avg > 24 && dpr > low){ dpr = Math.max(low, dpr * .82); resize(); }
  }
  function resize(){ measure(); if (film){ gl.setPixelRatio(dpr); gl.setSize(W, H, false); film.size(W / H, H / 844 * dpr); } dirty = true; }
  let w0 = 0, h0 = 0;
  const onSize = () => { const w = innerWidth, h = $('#stage').offsetHeight; if (w === w0 && h === h0) return; w0 = w; h0 = h; resize(); };
  addEventListener('resize', onSize); addEventListener('load', () => { measure(); dirty = true; });
  if (document.fonts) document.fonts.ready.then(() => { measure(); dirty = true; });

  window.vohnykFlat = () => { if (flat) return; flat = true; film = null; cv.style.display = 'none'; f0.src = 'img/truba.webp'; f1.src = 'img/panel.webp'; dirty = true; };
  window.vohnykStart = () => {
    try {
      gl = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
      dpr = Math.min(devicePixelRatio || 1, 1.75);
      gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.shadowMap.autoUpdate = false; gl.shadowMap.needsUpdate = true;
      gl.outputEncoding = THREE.sRGBEncoding; gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.15;
      const list = [[256,256],[512,512],[256,320],[256,320],[256,256],null,null,[128,128],[64,128],[128,128],null,[256,256],[256,256],[128,128],[128,128]];
      const F = VohnykFilm(THREE, { baked: { base: 'tex/', list } });
      try { F.initEnv(gl); } catch (e) { console.warn(e); }
      F.ready.then(() => { film = F; resize(); shadowWait = 1; requestAnimationFrame(() => cv.classList.add('on')); });
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); vohnykFlat(); });
    } catch (e) { console.warn(e); vohnykFlat(); }
  };

  /* повзунок; один раз сам показує, що його можна тягнути */
  let touched = false;
  const show = () => { out.textContent = lvl.value + ' %'; lvl.style.setProperty('--v', lvl.value + '%'); dirty = true; };
  lvl.addEventListener('input', () => { touched = true; show(); });
  for (const ev of ['pointerdown', 'keydown']) lvl.addEventListener(ev, () => { touched = true; });
  const io = new IntersectionObserver(es => { if (!es[0].isIntersecting || calm.matches) return; io.disconnect();
    const t0 = performance.now(), run = now => { if (touched) return; const u = Math.min(1, (now - t0) / 2600);
      lvl.value = Math.round(55 + 40 * Math.sin(u * Math.PI * 2) * (1 - u * .35)); show(); if (u < 1) requestAnimationFrame(run); else { lvl.value = 55; show(); } };
    setTimeout(() => requestAnimationFrame(run), 500); }, { threshold: .95 });
  io.observe(ctl); show();

  document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); if (!document.hidden){ last = performance.now(); raf = requestAnimationFrame(frame); } });
  onSize(); raf = requestAnimationFrame(frame);
}
