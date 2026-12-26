{
const $ = id => document.getElementById(id), N = Math.round(SONG * SR), RING = 1 << 18, STEP = 2400;
const still = matchMedia('(prefers-reduced-motion: reduce)');
const cv = $('view'), song = new Int16Array(N * 2), ring = new Int16Array(RING * 2);
let gl, sc, songBuf, ringBuf, ready = 0;

const st = {
  mode: 'song', playing: false, sound: false, want: false, // want: натиснули «Слухати», поки запис ще рахується
  pos: 0, m: 0, mt: 0, area: null, spin: 0, tilt: 0, turn: 0, idle: 0,
  free: { i: iv('3:4'), cents: 0, accents: [] }, gen: 0, head: 0,
};

/* ---------- Графіка ---------- */
function initGL() {
  gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
  if (!gl) return;
  sc = new Scene(gl); sc.index(Math.max(N, RING)); songBuf = sc.buffer(N); ringBuf = sc.buffer(RING);
  if (ready) sc.write(songBuf, 0, song.subarray(0, ready * 2));
  sc.write(ringBuf, 0, ring);
}
try { initGL(); } catch (e) { console.error(e); gl = null; }
// iPhone може забрати відеопам'ять, поки сторінка у фоні: тоді все будуємо знову.
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); sc = null; });
cv.addEventListener('webglcontextrestored', () => { try { initGL(); } catch (e) { console.error(e); } });

// Якість спадає, якщо кадри не встигають.
const LEVELS = [[2, 1], [2, 2], [1.5, 2], [1.5, 4], [1, 4]];
let level = innerWidth > 800 ? 0 : 1, slow = [], before = 0, locked = false;
function watch(dt) {
  if (locked || dt > .25) return;
  slow.push(dt); if (slow.length < 45) return;
  const avg = slow.sort((a, b) => a - b)[22]; slow = [];
  if (before) { if (avg > before * .88) { level--; locked = true; before = 0; return; } before = 0; } // не допомогло, отже справа не в точках (наприклад, режим економії)
  if (avg > .024 && level < LEVELS.length - 1) { before = avg; level++; }
}

/* ---------- Звук ---------- */
let ac, out, songAudio, src, srcGain, at0 = 0, freeGain, ft0 = 0, clock0 = 0;
function openAudio() {
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {} // щоб звук ішов і з вимкненим дзвінком
    try { ac = new AC({ sampleRate: SR }); } catch { ac = new AC(); }
    out = ac.createGain(); out.gain.value = .7; out.connect(ac.destination);
  }
  if (ac.state !== 'running') ac.resume().catch(() => {});
  return true;
}
function toBuffer(int, from, n) {
  const b = ac.createBuffer(2, n, SR), L = b.getChannelData(0), R = b.getChannelData(1);
  for (let i = 0, j = from * 2; i < n; i++) { L[i] = int[j++] / 32768; R[i] = int[j++] / 32768; }
  return b;
}
function fadeOut(g, node) { const t = ac.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .015); if (node) node.stop(t + .15); }
function stopSong() { if (src) { fadeOut(srcGain, src); src = null; } }
function startSong(pos) {
  stopSong(); songAudio = songAudio || toBuffer(song, 0, N);
  src = ac.createBufferSource(); src.buffer = songAudio; srcGain = ac.createGain(); src.connect(srcGain).connect(out);
  const t = ac.currentTime + .06; srcGain.gain.setValueAtTime(0, t); srcGain.gain.linearRampToValueAtTime(1, t + .025);
  src.start(t, pos); at0 = t - pos;
}
const heard = () => ac.currentTime - (ac.outputLatency || ac.baseLatency || 0);

const freeEng = freeEngine(st.free);
function block() { // ще 50 мс вільного режиму: у кільце, на відеокарту і, якщо треба, у колонки
  const at = st.gen % RING, n = Math.min(STEP, RING - at);
  freeEng.render(ring, at, n); if (sc) sc.write(ringBuf, at, ring.subarray(at * 2, (at + n) * 2));
  if (st.sound && freeGain) { const s = ac.createBufferSource(); s.buffer = toBuffer(ring, at, n); s.connect(freeGain); s.start(Math.max(0, Math.round((ft0 + st.gen / SR) * SR) / SR)); }
  st.gen += n;
}
function freeSound(on) {
  if (freeGain) { fadeOut(freeGain); freeGain = null; }
  st.sound = on;
  if (on) { freeGain = ac.createGain(); freeGain.connect(out); const t = ac.currentTime + .08; freeGain.gain.setValueAtTime(0, t); freeGain.gain.linearRampToValueAtTime(1, t + .06); ft0 = t - st.gen / SR; }
  else clock0 = performance.now() / 1000 - st.head / SR;
}
function pumpFree() {
  if (st.mode !== 'free' || !st.playing || document.hidden) return;
  if (st.sound) {
    if (ac.state !== 'running') return;
    if (ft0 + st.gen / SR < ac.currentTime + .01) ft0 = ac.currentTime + .06 - st.gen / SR; // відстали: починаємо з наступного блока
    while (ft0 + st.gen / SR < ac.currentTime + .2) block();
    st.head = Math.max(st.head, Math.min(st.gen, Math.round((heard() - ft0) * SR)));
  } else {
    let h = Math.round((performance.now() / 1000 - clock0) * SR);
    if (h - st.gen > SR / 2) { clock0 += (h - st.gen) / SR; h = st.gen; }
    while (st.gen < h + STEP) block();
    st.head = Math.max(st.head, h);
  }
}
setInterval(pumpFree, 40);

/* ---------- Керування ---------- */
let dirty = true;
function seek(t, play = st.playing) {
  st.pos = Math.min(SONG, Math.max(0, t)); st.playing = play && st.pos < SONG; dirty = true;
  if (st.sound && st.playing) startSong(st.pos); else if (src) stopSong();
  ui();
}
function listen(from) { if (!openAudio()) { st.sound = false; seek(from, true); return; } if (ready < N) { st.want = true; ui(); return; } st.sound = true; seek(from, true); }
function setMode(m) {
  if (m === st.mode) return;
  const on = st.sound; st.mode = m; st.spin = st.tilt = st.turn = 0; dirty = true;
  if (m === 'free') {
    stopSong(); st.playing = true; if (!st.gen) while (st.gen < SR * 3) block(); // одразу з готовим слідом
    if (!st.head) st.head = st.gen - STEP; clock0 = performance.now() / 1000 - st.head / SR; freeSound(on);
  } else { freeSound(false); st.sound = on; if (on) listen(0); else { st.pos = SONG; st.playing = false; } }
  ui();
}
$('play').onclick = () => {
  if (st.mode === 'free') { if (!st.sound) { if (openAudio()) freeSound(true); } else freeSound(false); return ui(); }
  if (st.playing && st.sound) { st.playing = false; stopSong(); return ui(); }
  listen(st.sound && st.pos < SONG ? st.pos : 0); // перший натиск завжди з початку
};
$('m-song').onclick = () => setMode('song'); $('m-free').onclick = () => setMode('free');
$('pos').oninput = e => { if (e.target.value / 1 >= SONG) seek(SONG, false); else seek(+e.target.value); };
$('cents').oninput = e => { st.free.cents = +e.target.value; ui(); };
$('chips').innerHTML = INTERVALS.map(i => `<button data-r="${i.p}:${i.q}" aria-label="${i.name}, ${i.p} до ${i.q}">${i.p}:${i.q}</button>`).join('');
$('chips').onclick = e => { const r = e.target.dataset.r; if (r) { st.free.i = iv(r); ui(); } };
$('labels').innerHTML = PARTS.map((p, k) => `<button data-k="${k}" aria-label="Слухати частину: ${p.name || iv(p.r).name}"><b>${p.r}</b><span>${p.name || iv(p.r).name}</span></button>`).join('');
$('labels').onclick = e => { const b = e.target.closest('button'); if (b) { const t = PARTS[b.dataset.k].t; listen(t); } };

function strike() {
  st.free.accents.push({ kind: 'drum', a: .34, d: .13 }, { kind: 'chime', a: .15, d: .1, f: ROOT * (4 + Math.floor(Math.random() * 3)), s: -1 }, { kind: 'dust', a: .3, d: .5, skew: .45 });
}
let drag = null;
cv.addEventListener('pointerdown', e => { if (!e.isPrimary) { drag = null; return; } drag = { x: e.clientX, y: e.clientY, far: 0 }; cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', e => {
  if (!drag || !e.isPrimary) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.far += Math.abs(dx) + Math.abs(dy);
  if (st.m > .5) st.turn += dx * .006; else st.spin += dx * .45; // кільце крутиться, як колесо, слід навколо себе
  st.tilt = clamp(st.tilt + dy * .35, -80, 110); st.idle = 0; dirty = true;
});
// Дотик до кільця: шукаємо найближчу секунду запису й граємо з неї.
function playAt(x, y) {
  let best = 1e9, at = 0;
  for (let t = 0; t < SONG; t += .15) { const p = view.project(t), d = Math.hypot(p[0] - x, p[1] - y); if (d < best) { best = d; at = t; } }
  if (best < view.unit * .3) listen(at);
}
const up = e => {
  if (drag && e.type === 'pointerup' && drag.far < 8) { if (st.mode === 'free') strike(); else if (st.mt === 1 && view.project) playAt(e.clientX, e.clientY); }
  drag = null;
};
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('keydown', e => {
  const k = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -6], ArrowDown: [0, 6] }[e.key];
  if (k) { if (st.m > .5) st.turn += k[0] * .013; else st.spin += k[0]; st.tilt = clamp(st.tilt + k[1], -80, 110); st.idle = 0; dirty = true; e.preventDefault(); }
  if (e.key === ' ') { if (st.mode === 'free') strike(); else $('play').click(); e.preventDefault(); }
});

const plural = (n, a, b, c) => n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? b : c;
const set = (id, t) => { const e = $(id); if (e.textContent !== t) e.textContent = t; };
const fmt = f => (Math.round(f * 10) / 10).toString().replace('.', ',');
function ui() {
  const free = st.mode === 'free', done = !free && st.pos >= SONG;
  $('song-panel').hidden = free; $('free-panel').hidden = !free;
  $('m-song').setAttribute('aria-pressed', !free); $('m-free').setAttribute('aria-pressed', free);
  const on = st.sound && st.playing;
  set('play-text', free ? (st.sound ? 'Без звуку' : 'Слухати') : st.want ? 'Готую…' : on ? 'Пауза' : done ? 'Слухати' : st.sound ? 'Далі' : 'Слухати');
  $('icon').setAttribute('d', on ? 'M4 3h3v10H4zM9 3h3v10H9z' : 'M4 2.5v11l9-5.5z');
  const part = [...PARTS].reverse().find(p => st.pos >= p.t) || PARTS[0], i = free ? st.free.i : part.beats && iv(part.r);
  if (done) { set('name', 'Увесь запис'); set('facts', '28 секунд звуку в одному кільці'); }
  else if (i) {
    const n = i.p + i.q, hz = ROOT * i.q / i.p * Math.pow(2, (free ? st.free.cents : 0) / 1200);
    set('name', `${i.name} ${i.p}:${i.q}`); set('facts', `${ROOT} і ${fmt(hz)} Гц, ${n} ${plural(n, 'пелюстка', 'пелюстки', 'пелюсток')}`);
  } else { set('name', 'Пʼять променів'); set('facts', 'Пʼять голосів від 55 до 605 Гц'); }
  set('hint', done ? 'Торкнись кільця, щоб почути.' : free ? 'Проведи: оберт. Торкнись: удар.' : st.sound ? 'Проведи, щоб обернути.' : 'Поки без звуку.');
  const c = st.free.cents; set('cents-out', c ? `${c > 0 ? '+' : '−'}${fmt(Math.abs(c))} ${c % 1 ? 'цента' : plural(Math.abs(c), 'цент', 'центи', 'центів')}` : 'чисто');
  document.querySelectorAll('#chips button').forEach(b => b.setAttribute('aria-pressed', b.dataset.r === st.free.i.p + ':' + st.free.i.q));
  $('pos').value = st.pos; set('time', '0:' + String(Math.floor(st.pos)).padStart(2, '0'));
  dirty = true; layout();
}

/* ---------- Екран ---------- */
let goal, colors = {};
function layout() {
  const w = cv.clientWidth, h = cv.clientHeight, low = h <= 520 && w >= 600, f = document.querySelector('footer').getBoundingClientRect(), i = $('info').getBoundingClientRect();
  goal = low ? { l: 140, r: Math.max(300, f.left - 12), t: 56, b: h - 16 } : { l: 24, r: w - 24, t: i.bottom + 4, b: f.top - 8 };
  if (!st.area) st.area = { ...goal }; dirty = true;
}
// Тема: перший візит завжди білий, далі памʼятаємо вибір. #dark чи #light в адресі сильніші за памʼять.
let dark = false; const KEY = 'zvukovi-figury-theme';
function theme(on, now) {
  dark = on; document.documentElement.classList.toggle('dark', dark); $('theme').setAttribute('aria-checked', dark);
  const css = getComputedStyle(document.documentElement), hex = n => [1, 3, 5].map(k => parseInt(css.getPropertyValue(n).trim().slice(k, k + 2), 16) / 255);
  document.querySelector('meta[name=theme-color]').content = css.getPropertyValue('--bg').trim();
  goalColors = { bg: hex('--bg'), ink: hex('--ink') }; if (now) colors = goalColors; dirty = true;
}
let goalColors = colors;
const fromHash = () => location.hash === '#dark' ? true : location.hash === '#light' ? false : null;
function firstTheme() { let v = fromHash(); if (v === null) try { v = localStorage.getItem(KEY) === 'dark'; } catch { v = false; } theme(v, true); }
$('theme').onclick = () => {
  theme(!dark); try { localStorage.setItem(KEY, dark ? 'dark' : 'light'); } catch {}
  if (location.hash) try { history.replaceState(null, '', dark ? '#dark' : '#light'); } catch {}
};
addEventListener('hashchange', () => { const v = fromHash(); if (v !== null) theme(v); }); addEventListener('resize', layout); still.addEventListener('change', () => { dirty = true; });
const view = {}; let last = performance.now(), lastPart = null;

function tick(now) {
  requestAnimationFrame(tick);
  const dt = Math.min(.1, (now - last) / 1000), raw = (now - last) / 1000; last = now;
  if (document.hidden) return;
  if (st.mode === 'song' && st.playing) {
    if (st.sound) { if (ac.state === 'running') st.pos = Math.max(st.pos - .3, Math.min(SONG, heard() - at0)); st.pos = Math.max(0, st.pos); }
    else st.pos = Math.min(st.pos + dt, Math.max(0, ready / SR - .05));
    if (st.pos >= SONG - .06 && ready >= N) { st.pos = SONG; st.playing = false; src = null; ui(); }
    const p = PARTS.findLast ? PARTS.findLast(p => st.pos >= p.t) : null; if (p !== lastPart) { lastPart = p; ui(); }
    $('pos').value = st.pos; set('time', '0:' + String(Math.floor(st.pos)).padStart(2, '0'));
  } else if (st.mode === 'free') pumpFree();
  const calm = still.matches, target = st.mode === 'song' && st.pos >= SONG ? 1 : 0;
  if (st.mt !== target) { st.mt = calm ? target : clamp(st.mt + Math.sign(target - st.mt) * dt / (target ? 3.2 : 1.1), 0, 1); dirty = true; }
  st.m = ease(st.mt);
  for (const k in goal) { const d = goal[k] - st.area[k]; if (Math.abs(d) > .3) { st.area[k] += calm ? d : d * (1 - Math.exp(-dt * 6)); dirty = true; } else st.area[k] = goal[k]; }
  if (colors !== goalColors) { // тло й точки міняються плавно, за чверть секунди
    const k = calm ? 1 : 1 - Math.exp(-dt * 14), step = n => colors[n].map((v, i) => mix(v, goalColors[n][i], k)), next = { bg: step('bg'), ink: step('ink') };
    colors = Math.abs(next.bg[0] - goalColors.bg[0]) < .004 ? goalColors : next; dirty = true;
  }
  st.idle += dt;
  if (!drag && !calm) {
    if (target) { st.spin += dt * 9; dirty = true; } // запис повільно вивертається, як димове кільце
    else if (st.mode === 'song' && (st.spin || st.tilt || st.turn) && st.idle > 1) { const k = Math.exp(-dt * 1.5); st.spin *= k; st.tilt *= k; st.turn *= k; dirty = true; } // камера вертається до свого шляху
  }
  if (!st.playing && !dirty) return;
  dirty = false; watch(raw);
  draw(now / 1000);
}
function draw(t) {
  const [maxDpr, q] = LEVELS[level], dpr = Math.min(devicePixelRatio || 1, maxDpr), w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const free = st.mode === 'free', calm = still.matches;
  const shot = free ? { tilt: 20 + (calm ? 0 : 9 * Math.sin(t * .23)), roll: calm ? 0 : 10 * Math.sin(t * .17), spin: 90, dist: 3.8, c: .3, ap: .014 }
    : calm ? { tilt: 26, roll: 0, spin: 0, dist: 4, c: .4, ap: .012 } : shotAt(st.pos);
  Object.assign(view, { w, h, dpr, area: st.area, m: free ? 0 : st.m, shot, head: free ? st.head : Math.min(ready, Math.round(st.pos * SR)), total: SONG, uTilt: st.tilt, uSpin: st.spin, uTurn: st.turn,
    size: innerWidth > 800 ? 1.25 : 1, alpha: innerWidth > 800 ? .65 : .5, q, bg: colors.bg, ink: colors.ink, buf: free ? ringBuf : songBuf, ring: free ? RING : 0, win: free ? 3.4 : WINDOW });
  if (sc && !gl.isContextLost()) st.points = frame(sc, view); else if (!gl) flat(w, h, dpr, free);
  const show = !free && st.mt > .85, box = $('labels'); box.hidden = !show || !view.project;
  box.classList.toggle('big', view.unit > 230);
  if (show && view.project) PARTS.forEach((p, k) => { // назви частин стоять усередині кільця, як цифри на годиннику
    const [x, y] = view.project((p.t + (k + 1 < PARTS.length ? PARTS[k + 1].t : SONG)) / 2, .47);
    box.children[k].style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px) translate(-50%,-50%)`;
  });
}
// Запасна картинка без WebGL: плоский слід останніх 60 мс.
let c2;
function flat(w, h, dpr, free) {
  c2 = c2 || cv.getContext('2d'); if (!c2) return;
  const d = free ? ring : song, L = free ? RING : N, head = view.head, A = st.area, s = Math.min(A.r - A.l, A.b - A.t) * .75 * dpr, x = (A.l + A.r) / 2 * dpr, y = (A.t + A.b) / 2 * dpr, css = getComputedStyle(document.documentElement);
  c2.fillStyle = css.getPropertyValue('--bg'); c2.fillRect(0, 0, w, h); c2.strokeStyle = css.getPropertyValue('--ink'); c2.lineWidth = dpr; c2.beginPath();
  const end = !free && st.pos >= SONG ? 2.2 * SR : head;
  for (let i = Math.max(0, end - 2880); i < end; i += 2) { const j = (i % L) * 2; c2.lineTo(x + d[j] / 32768 * s, y - d[j + 1] / 32768 * s); }
  c2.stroke();
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (ac && st.sound) ac.suspend().catch(() => {}); }
  else { last = performance.now(); dirty = true; if (ac && st.sound && ac.state !== 'running') ac.resume().catch(() => {}); if (st.mode === 'free' && !st.sound) clock0 = performance.now() / 1000 - st.head / SR; }
});
// Після дзвінка чи Siri Safari лишає звук перерваним: наступний дотик його повертає.
addEventListener('pointerup', () => { if (ac && st.sound && ac.state !== 'running') ac.resume().catch(() => {}); }, true);

/* ---------- Старт: запис рахується частинами, щоб сторінка не завмирала ---------- */
const eng = songEngine();
function compose() {
  const n = Math.min(SR / 2, N - ready); eng.render(song, ready, n);
  if (sc) sc.write(songBuf, ready, song.subarray(ready * 2, (ready + n) * 2)); ready += n;
  if (ready < N) setTimeout(compose); else { if (still.matches && !st.playing) { st.pos = SONG; $('pos').value = SONG; set('time', '0:27'); } if (st.want) { st.want = false; st.sound = true; seek(0, true); } ui(); }
}
firstTheme(); st.playing = !still.matches; ui(); compose(); requestAnimationFrame(tick);
if (document.fonts) document.fonts.ready.then(layout);
window.figures = { st, get level() { return level; }, get audio() { return ac; }, tap: () => ({ songAudio, out }) }; // для перевірки
}
