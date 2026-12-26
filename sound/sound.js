// Звук. Кожен семпл — пара чисел: два канали задають місце точки на площині.
// Те, що звучить, і те, що намальовано, — один і той самий масив.
const SR = 48000, TAU = Math.PI * 2;

class Engine {
  constructor(ctl) { this.v = []; this.ev = []; this.n = 0; this.ctl = ctl; this.r = 1234567; }
  // Голос — точка, що біжить по колу: s = 1 проти годинникової стрілки, s = -1 за нею.
  voice(s, f, glide = .05, soft = .009) {
    const v = { s, f, F: f, a: 0, a1: 0, A: 0, ph: 0, kf: 1 - Math.exp(-1 / (SR * glide)), ka: 1 - Math.exp(-1 / (SR * soft)) };
    this.v.push(v); return v;
  }
  rnd() { this.r = (this.r * 16807) % 2147483647; return this.r / 2147483647; }
  accent(e) { this.ev.push({ n0: this.n, ph: 0, nx: 0, ny: 0, ...e }); }
  render(out, at, count) {
    for (let done = 0; done < count;) {
      const m = Math.min(32, count - done);
      this.ctl(this, this.n / SR);
      for (let i = 0; i < m; i++, this.n++) {
        let x = 0, y = 0;
        for (const v of this.v) {
          v.f += (v.F - v.f) * v.kf; v.a1 += (v.A - v.a1) * v.ka; v.a += (v.a1 - v.a) * v.ka;
          v.ph += v.f / SR; if (v.ph > 1) v.ph -= 1;
          if (v.a < 1e-6) continue;
          x += v.a * Math.cos(TAU * v.ph); y += v.s * v.a * Math.sin(TAU * v.ph);
        }
        for (const e of this.ev) {
          const t = (this.n - e.n0) / SR;
          if (e.kind === 'dust') { // хмара: шум у двох каналах
            const k = t / e.d; if (k >= 1) { e.dead = 1; continue; }
            const g = e.a * Math.pow(Math.sin(Math.PI * Math.pow(k, e.skew || 1)), 2);
            e.nx += (this.rnd() + this.rnd() - 1 - e.nx) * .5; e.ny += (this.rnd() + this.rnd() - 1 - e.ny) * .5;
            x += g * e.nx; y += g * e.ny; continue;
          }
          const g = e.a * (1 - Math.exp(-t / .003)) * Math.exp(-t / e.d);
          if (t > e.d * 9) { e.dead = 1; continue; }
          const f = e.kind === 'drum' ? 46 + 120 * Math.exp(-t / .035) : e.f;
          e.ph += f / SR;
          if (e.kind === 'blade') { const w = g * Math.sin(TAU * e.ph); x += w * Math.cos(e.dir); y += w * Math.sin(e.dir); }
          else { x += g * Math.cos(TAU * e.ph); y += (e.s || 1) * g * Math.sin(TAU * e.ph); }
        }
        const o = 2 * (at + done + i);
        out[o] = Math.max(-1, Math.min(1, x)) * 32767; out[o + 1] = Math.max(-1, Math.min(1, y)) * 32767;
      }
      if (this.ev.some(e => e.dead)) this.ev = this.ev.filter(e => !e.dead);
      done += m;
    }
  }
}

// Інтервали. Ля малої октави (220 Гц) стоїть на місці, рухається тільки другий голос.
const ROOT = 220;
const INTERVALS = [
  { p: 1, q: 2, name: 'Октава' }, { p: 2, q: 3, name: 'Квінта' }, { p: 3, q: 4, name: 'Кварта' },
  { p: 4, q: 5, name: 'Велика терція' }, { p: 5, q: 6, name: 'Мала терція' }, { p: 3, q: 5, name: 'Велика секста' },
];
const iv = r => INTERVALS.find(i => i.p + ':' + i.q === r);
// Зсув другого голосу, від якого фігура повільно обертається: turn — обертів за секунду.
const upper = (i, turn = 0) => ROOT * i.q / i.p + turn * (i.p + i.q) / i.p;

// Композиція. beats: [початок від старту частини, сила, спад, рівень, на якому тримається]
const PARTS = [
  { t: 0, r: '2:3', turn: .05, mix: [.40, .56], beats: [[0, .55, 1.4, .8], [2.4, 1, .5, .5], [3.3, .85, .35, .3], [3.9, .7, .3, .2]] },
  { t: 4.8, r: '3:4', turn: -.07, mix: [.56, .44], beats: [[0, 1, .45, .45], [.9, .75, .3, .25], [1.5, 1, 1.2, .7], [3, .6, .3, .1]] },
  { t: 8.4, r: '1:2', turn: .1, mix: [.50, .46], beats: [[0, .9, .22, .12], [.6, .9, .22, .12], [1.2, 1, .9, .6], [2.4, .8, .22, .12], [3, .6, .3, .1]] },
  { t: 12, r: '5:6', turn: -.05, mix: [.44, .52], beats: [[0, .5, .5, .4], [.6, .7, .5, .5], [1.2, 1, 1.5, .8], [2.7, .8, .3, .15]] },
  { t: 15.6, r: '4:5', turn: .06, mix: [.50, .48], beats: [[0, 1, .35, .3], [.9, 1, .35, .3], [1.8, 1, .8, .65], [3, .35, .12, 0]] },
  { t: 20.1, r: '5', name: 'Промені' },
];
const SONG = 28.8;
// Останній акорд: числа 1, 4, 6, 9, 11, 14 дають одну остачу за модулем 5 (зі знаком), тому в фігури рівно 5 променів.
const CHORD = [[-4, .24, 0], [6, .20, .6], [1, .15, 1.2], [-9, .12, 2.1], [11, .09, 3], [-14, .07, 3.6]];
const ACCENTS = [
  [0, 'drum', .3, .16], [2.4, 'drum', .34, .13], [2.4, 'bell', .10, .5, 880], [3.3, 'blade', .3, .06, 660, .5], [3.9, 'blade', .26, .06, 660, 2.4],
  [4.1, 'dust', .3, .75, 0, 0, 2.2], [4.8, 'drum', .36, .13], [5.7, 'blade', .3, .05, 880, 1.2], [6.3, 'drum', .3, .13], [6.3, 'bell', .09, .6, 1174.7], [7.8, 'blade', .28, .05, 880, -.4], [8.1, 'blade', .3, .05, 880, 2.7],
  [8.4, 'drum', .38, .12], [9, 'drum', .3, .1], [9.6, 'dust', .34, .5, 0, 0, .5], [10.2, 'bell', .1, .4, 1320], [10.8, 'blade', .34, .05, 660, 1.57], [11.4, 'blade', .3, .05, 990, 0],
  [11.3, 'dust', .3, .7, 0, 0, 2.4], [12, 'drum', .3, .13], [13.2, 'bell', .1, .7, 1056], [13.2, 'drum', .3, .13], [14.7, 'blade', .3, .06, 792, .9], [15.1, 'blade', .3, .06, 792, -.9],
  [15.6, 'drum', .36, .12], [16.5, 'drum', .36, .12], [17.4, 'bell', .1, .7, 1100], [17.4, 'dust', .36, .9, 0, 0, .45], [18.6, 'blade', .42, .07, 550, .8], [18.6, 'drum', .4, .12],
  [20.1, 'bell', .08, .5, 880], [22.2, 'drum', .22, .12], [23.7, 'drum', .22, .12], [25.2, 'dust', .24, 1.1, 0, 0, .5], [25.2, 'drum', .26, .14],
];

function songEngine() {
  let part = -1, beat = -1, next = 0, low, high, chord;
  const e = new Engine((e, t) => {
    if (!low) { low = e.voice(1, ROOT); high = e.voice(-1, 330); chord = CHORD.map(c => e.voice(Math.sign(c[0]), Math.abs(c[0]) * 55, .05, .05)); }
    while (part + 1 < PARTS.length && t >= PARTS[part + 1].t) { part++; beat = -1; }
    while (next < ACCENTS.length && t >= ACCENTS[next][0]) { const [, kind, a, d, f, dir, skew] = ACCENTS[next++]; e.accent({ kind, a, d, f, dir, skew }); }
    const P = PARTS[part], s = t - P.t;
    if (P.beats) {
      while (beat + 1 < P.beats.length && s >= P.beats[beat + 1][0]) beat++;
      const [b, lv, d, hold] = P.beats[beat], g = .62 * lv * (hold + (1 - hold) * Math.exp(-(s - b) / d));
      // Кожна частина починається різкою зіркою й розкривається в пелюстки: змінюється лише баланс двох голосів.
      const k = Math.min(1, s / 1.6), i = iv(P.r), w = i.p / (i.p + i.q), lo = w + (P.mix[0] - w) * k, hi = 1 - w + (P.mix[1] - 1 + w) * k;
      low.A = g * (t < 1.2 ? 1 - (1 - lo) * t / 1.2 : lo); high.A = g * hi * Math.min(1, t / 1.2); high.F = upper(i, P.turn);
    } else {
      low.A = high.A = 0;
      const end = SONG - P.t;
      CHORD.forEach(([m, a, at], j) => {
        const swell = .8 + .2 * Math.sin((s - at) * 1.05 + j), out = s > 5.7 ? Math.exp(-(s - 5.7) * (1.1 + Math.abs(m) * .12)) : 1;
        chord[j].A = s >= at ? a * swell * out * Math.min(1, (end - s) / .5) : 0;
        chord[j].F = Math.abs(m) * 55 + Math.sign(m) * .045; // однаковий зсув усім: фігура обертається цілою
      });
    }
  });
  return e;
}

// Вільний режим: два голоси, які слухаються кнопок і повзунка.
function freeEngine(state) {
  let low, high;
  return new Engine(e => {
    if (!low) { low = e.voice(1, ROOT, .06, .03); high = e.voice(-1, upper(state.i), .09, .03); }
    const w = state.i.p / (state.i.p + state.i.q), m = w + (.5 - w) * .75;
    low.A = .56 * m; high.A = .56 * (1 - m); high.F = ROOT * state.i.q / state.i.p * Math.pow(2, state.cents / 1200);
    if (state.accents.length) state.accents.splice(0).forEach(a => e.accent(a));
  });
}
