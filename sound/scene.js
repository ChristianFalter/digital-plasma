// Картинка. Семпл стає точкою: x = лівий канал, y = правий, глибина = скільки часу минуло.
const VERT = `
attribute vec2 a; attribute float idx;
uniform float uH, uSr, uTube, uBend, uShift, uTurn, uSpeed, uR, uC, uDist, uScale, uAp, uSize, uA, uWin, uOld, uFocus; uniform mediump float uDot;
uniform mat3 uM; uniform vec2 uRes, uMid;
varying float vA;
float hash(float n){ vec3 p = fract(vec3(n, n, n) * vec3(.1031, .11369, .13787)); p += dot(p, p.yzx + 19.19); return fract((p.x + p.y) * p.z); }
void main(){
  float age = (uH - idx) / uSr;
  // Слід тягнеться вздовж z; uBend згортає його в кільце, uTube крутить фігуру навколо сліду, uTurn крутить кільце в його площині.
  float ct = cos(uTube), st = sin(uTube), s = (uC - age) * uSpeed, th = uBend * s, hs = sin(th * .5);
  vec2 b = mat2(ct, st, -st, ct) * a * uR;
  vec2 q = vec2(b.x * cos(th) - 2. * hs * hs / uBend + uShift, b.x * sin(th) + sin(th) / uBend);
  ct = cos(uTurn); st = sin(uTurn);
  vec3 p = uM * vec3(ct * q.x - st * q.y, b.y, st * q.x + ct * q.y);
  float z = uDist - p.z;
  float k = uDist / max(z, .05);                       // перспектива: 1 у точці, куди дивиться камера
  float n = mod(idx, 65536.);
  float h1 = hash(n + .5), h2 = hash(n + 71.7), h3 = hash(n + 191.3);
  float coc = min(uAp * abs(k - uFocus) * uScale, 46. * uDist);  // нерізкість за межами фокуса
  float ang = 6.2831853 * h1, rad = sqrt(h2) * coc;
  vec2 px = p.xy * k * uScale + vec2(cos(ang), sin(ang)) * rad;
  float size = uSize * clamp(k, .6, 2.4);
  float al = uA * mix(1., smoothstep(uWin, uWin * .45, age), uOld);
  al *= smoothstep(.12, .7, z) / (1. + pow(coc / (size * 2.5), 1.15));
  // Дуже слабкі точки не малюємо всі, а лишаємо частину: 8 біт кольору не тримають альфу нижче 3 %.
  float keep = step(h3, al / .035);
  vA = max(al, .035);
  gl_PointSize = size;
  gl_Position = vec4((uMid + px) / uRes * 2. - 1., 0., 1.);
  if (keep < .5 || age < 0. || z < .1) gl_Position = vec4(9., 9., 9., 1.);
  if (uDot > .5) { vA = 1.; gl_PointSize = uDot; gl_Position = vec4((uMid + p.xy * k * uScale) / uRes * 2. - 1., 0., 1.); }
}`;
const FRAG = `
precision mediump float; uniform vec3 uInk; uniform mediump float uDot; varying float vA;
void main(){
  float al = vA;
  if (uDot > .5) { float r = length(gl_PointCoord - .5); al = smoothstep(.26, .32, r) - smoothstep(.44, .5, r); }
  gl_FragColor = vec4(uInk, al);
}`;

const ease = x => x * x * x * (x * (x * 6 - 15) + 10), mix = (a, b, k) => a + (b - a) * k, clamp = (x, a, b) => Math.min(b, Math.max(a, x));

// Камера в композиції. Нахил 0 — дивимось точці в очі, 90 — збоку. Поворот кладе слід на екрані.
// [час, нахил°, поворот°, обертання°, відстань, куди дивимось у секундах позаду, нерізкість]
const SHOTS = [
  [0, 58, 28, 0, 4.4, .5, .010], [2.3, 7, 14, 24, 3.7, .25, .022], [4.3, 24, -6, 40, 3.6, .5, .02],
  [6.2, 82, -52, 70, 4.2, 1.1, .012], [7.9, 10, -64, 84, 3.6, .2, .024], [9.2, 46, -120, 96, 4.4, .9, .018],
  [10.8, 5, -150, 118, 3.5, .15, .024], [12.4, 88, -178, 140, 4.6, 1.5, .010], [14.2, 12, -196, 160, 3.5, .2, .022],
  [15.7, 40, -214, 176, 3.8, .7, .02], [17.4, 8, -236, 196, 3.5, .2, .024], [19.1, 64, -262, 214, 4.2, .8, .014],
  [21, 9, -290, 232, 3.5, .3, .022], [23.4, 52, -320, 250, 4, .8, .014], [25.4, 12, -345, 266, 3.6, .3, .022], [27.6, 46, -360, 286, 4.4, 1, .014],
];
function shotAt(t) {
  let i = 0; while (i < SHOTS.length - 2 && t >= SHOTS[i + 1][0]) i++;
  const A = SHOTS[i], B = SHOTS[i + 1], k = ease(clamp((t - A[0]) / (B[0] - A[0]), 0, 1));
  const [, tilt, roll, spin, dist, c, ap] = A.map((v, j) => mix(v, B[j], k));
  return { tilt, roll, spin, dist, c, ap };
}
function matrix(tilt, roll, spin) { // Rz(roll) · Rx(-tilt) · Rz(spin), стовпцями
  const d = Math.PI / 180, ct = Math.cos(tilt * d), st = -Math.sin(tilt * d), cr = Math.cos(roll * d), sr = Math.sin(roll * d), cs = Math.cos(spin * d), ss = Math.sin(spin * d);
  const row = (a, b, c) => [a * cs + b * ss, -a * ss + b * cs, c];
  const r0 = row(cr, -sr * ct, sr * st), r1 = row(sr, cr * ct, -cr * st), r2 = row(0, st, ct);
  return new Float32Array([r0[0], r1[0], r2[0], r0[1], r1[1], r2[1], r0[2], r1[2], r2[2]]);
}

class Scene {
  constructor(gl) {
    this.gl = gl;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(s)); return s; };
    const p = this.prog = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.bindAttribLocation(p, 0, 'a'); gl.bindAttribLocation(p, 1, 'idx'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw Error(gl.getProgramInfoLog(p));
    gl.useProgram(p);
    this.u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; this.u[n] = gl.getUniformLocation(p, n); }
    gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1);
  }
  buffer(samples) { const gl = this.gl, b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, samples * 4, gl.DYNAMIC_DRAW); return b; }
  index(n) { const gl = this.gl, a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = i; this.ix = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.ix); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); }
  write(b, at, data) { const gl = this.gl; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferSubData(gl.ARRAY_BUFFER, at * 4, data); }
  begin(f) {
    const { gl, u } = this;
    gl.viewport(0, 0, f.w, f.h); gl.clearColor(f.bg[0], f.bg[1], f.bg[2], 1); gl.clear(gl.COLOR_BUFFER_BIT);
    for (const k in f.set) gl.uniform1f(u[k], f.set[k]);
    gl.uniform2f(u.uRes, f.w, f.h); gl.uniform2f(u.uMid, f.mid[0], f.mid[1]); gl.uniform3fv(u.uInk, f.ink); gl.uniformMatrix3fv(u.uM, false, f.M); gl.uniform1f(u.uDot, 0); gl.uniform1f(u.uSr, SR);
  }
  // from..to у семплах буфера, step — кожна котра точка, head — номер «голівки» в лічбі цього буфера
  points(b, from, to, step, head, alpha) {
    const { gl, u } = this, i0 = Math.ceil(from / step), n = Math.floor((to - 1) / step) - i0 + 1;
    if (n <= 0) return 0;
    gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(0, 2, gl.SHORT, true, step * 4, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.ix); gl.vertexAttribPointer(1, 1, gl.FLOAT, false, step * 4, 0);
    gl.uniform1f(u.uH, head); gl.uniform1f(u.uA, alpha); gl.drawArrays(gl.POINTS, i0, n); return n;
  }
  dot(b, at, size) {
    const { gl, u } = this;
    gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(0, 2, gl.SHORT, true, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, this.ix); gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 0, 0);
    gl.uniform1f(u.uH, at); gl.uniform1f(u.uDot, size); gl.drawArrays(gl.POINTS, at, 1); gl.uniform1f(u.uDot, 0);
  }
}

// Один кадр: view описує екран і камеру, повертає скільки точок пішло на екран.
// m: 0 — живий слід, 1 — увесь запис згорнуто в кільце, час іде за годинниковою стрілкою, початок і кінець угорі.
const WINDOW = 5, LIVE = 1.15, RING_R = .68, RING_A = Math.PI * 1.9;
function frame(sc, v) {
  const { w, h, dpr, area, m } = v, sh = v.shot, aw = area.r - area.l, ah = area.b - area.t, unit = Math.min(aw, ah * 1.04) / 2;
  const len = RING_A * RING_R * unit, rad = .38 * unit;
  const scale = mix(unit * .92, unit, m), R = mix(1.6, .38, m), dist = mix(sh.dist, 4.6, m);
  const speed = Math.exp(mix(Math.log(LIVE), Math.log(RING_A * RING_R / v.total), m));
  const head = v.head, c = mix(sh.c, head / SR - v.total / 2, m), bend = -Math.max(1e-3, m / RING_R), turn = m * Math.PI / 2 + v.uTurn;
  const tilt = clamp(mix(sh.tilt, 64, m) + v.uTilt, 0, 150), roll = mix(sh.roll, Math.round(sh.roll / 360) * 360, m);
  const M = matrix(tilt, roll, 0), shift = -RING_R * m;
  const mid = [(area.l + area.r) / 2, h / dpr - (area.t + area.b) / 2];
  const set = { uSpeed: speed, uR: R, uC: c, uDist: dist, uScale: scale * dpr, uAp: mix(sh.ap, .006, m), uSize: v.size * dpr, uWin: v.win || WINDOW, uOld: 1 - m, uFocus: 1,
    uTube: (sh.spin + v.uSpin) * Math.PI / 180, uBend: bend, uShift: shift, uTurn: turn };
  sc.begin({ w, h, mid: mid.map(x => x * dpr), M, set, bg: v.bg, ink: v.ink });
  let n = 0; const q = v.q;
  if (v.ring) { // вільний режим: кільце в пам'яті
    const N = v.ring, hd = head % N, a = v.alpha * .5 * q, W = Math.min((v.win || WINDOW) * SR, head, N);
    n += sc.points(v.buf, Math.max(0, hd - W), hd, q, hd, a);
    if (W > hd) n += sc.points(v.buf, N - (W - hd), N, q, hd + N, a);
    sc.dot(v.buf, Math.max(0, hd - 1), 10 * dpr);
  } else {
    const cut = Math.max(0, head - WINDOW * SR), ks = q * 2, aS = v.alpha * .2 * Math.pow(Math.min(1, len * rad / 250e3), .75);
    if (m > .01) n += sc.points(v.buf, 0, cut, ks, head, aS * ks * m);
    n += sc.points(v.buf, cut, head, m > .6 ? ks : q, head, (m > .6 ? ks : q) * mix(v.alpha * .5, aS, m));
    if (head > 0) sc.dot(v.buf, head - 1, 10 * dpr);
  }
  // секунда запису і відстань від середини кільця (1 = сама лінія сліду) -> точка на екрані, px
  v.project = (t, k = 1) => {
    const th = bend * (c - (head / SR - t)) * speed, x = -RING_R * Math.cos(th) * k, z = -RING_R * Math.sin(th) * k; // середина кільця лежить у нулі
    const ct = Math.cos(turn), st = Math.sin(turn), X = ct * x - st * z, Z = st * x + ct * z;
    const p = [0, 1, 2].map(i => M[i] * X + M[6 + i] * Z), f = dist / (dist - p[2]) * scale;
    return [mid[0] + p[0] * f, h / dpr - (mid[1] + p[1] * f)];
  };
  v.unit = unit; return n;
}
