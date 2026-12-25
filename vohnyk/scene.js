/* Vohnyk: сцена презентації. Кімната взята з лендінгу vohnyk.co (three.js r128), лампи, світло й камера тут свої. */
function VohnykFilm(THREE, opt = {}){
  const baked = opt.baked || null, waits = []; let texN = 0;
  const C = h => new THREE.Color(h).convertSRGBToLinear();
  const hash = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
  const vn = (x, y) => { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, u = fx*fx*(3-2*fx), v = fy*fy*(3-2*fy);
    const a = hash(ix, iy), b = hash(ix+1, iy), c = hash(ix, iy+1), d = hash(ix+1, iy+1); return a + (b-a)*u + (c-a)*v + (a-b-c+d)*u*v; };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i+2), 16));
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t*t*(3-2*t); };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  function pixels(w, h, fn){
    const d = new Uint8Array(w * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){
      const c = fn(x, h - 1 - y), i = (y * w + x) * 4;
      d[i] = cl(c[0], 0, 255); d[i+1] = cl(c[1], 0, 255); d[i+2] = cl(c[2], 0, 255); d[i+3] = c[3] == null ? 255 : cl(c[3], 0, 255);
    }
    return d;
  }
  function tex(w, h, fn, rep, lin, live){
    const k = texN++, b = !live && baked && baked.list[k];
    let t;
    if (b && b[0] === w && b[1] === h){
      t = new THREE.DataTexture(new Uint8Array(w * h * 4), w, h, THREE.RGBAFormat); t.needsUpdate = true;
      waits.push(new Promise(res => {
        const img = new Image(), done = d => { t.image.data = d; t.needsUpdate = true; res(); };
        img.onload = () => { try { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
            g.drawImage(img, 0, 0); done(new Uint8Array(g.getImageData(0, 0, w, h).data.buffer)); } catch (e) { done(pixels(w, h, fn)); } };
        img.onerror = () => done(pixels(w, h, fn));
        img.src = baked.base + 't' + k + '.webp';
      }));
    } else {
      t = new THREE.DataTexture(pixels(w, h, fn), w, h, THREE.RGBAFormat);
      t.needsUpdate = true;
    }
    t.magFilter = t.minFilter = THREE.LinearFilter;
    if (!lin) t.encoding = THREE.sRGBEncoding;
    if (rep){ t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
    return t;
  }
  const wood = (base, rep = [1, 1]) => { const b = rgb(base); return tex(256, 256, (x, y) => {
    const g = vn(x * .02, y * .45) * .6 + vn(x * .09, y * 1.4) * .4, s = .8 + .32 * g + .05 * Math.sin(y * .9 + vn(x * .01, y * .04) * 25);
    return b.map(c => c * s); }, rep); };
  const plaster = (base, rep) => { const b = rgb(base); return tex(256, 256, (x, y) => { const n = vn(x * .12, y * .12) * .5 + vn(x * .5, y * .5) * .5; return b.map(c => c * (.95 + .07 * n)); }, rep); };
  const bricks = tex(256, 256, (x, y) => {
    const row = Math.floor(y / 16), off = row % 2 ? 32 : 0, col = Math.floor((x + off) / 64), bx = (x + off) % 64, by = y % 16;
    if (bx < 3 || by < 3) return [150, 138, 122].map(c => c * (.9 + .15 * vn(x * .3, y * .3)));
    const base = [[138, 62, 42], [155, 74, 50], [122, 52, 36], [146, 80, 58]][Math.floor(hash(row, col) * 4)];
    const n = .82 + .25 * vn(x * .15, y * .4) + .08 * vn(x * .9, y * .9); return base.map(c => c * n);
  }, [5, 3.2]);
  /* дубовий паркет: дошки 12 см, різна довжина, зміщені стики */
  const parquet = tex(512, 512, (x, y) => {
    const row = Math.floor(x / 32), off = hash(row, 3) * 512, yy = (y + off) % 512, len = 128 + Math.floor(hash(row, 5) * 3) * 64;
    const pl = Math.floor(yy / len), ly = yy % len, lx = x % 32;
    if (lx < 1 || ly < 1) return [92, 64, 40];
    const tone = .86 + .24 * hash(row * 7 + pl, 11), warm = hash(row, pl) * .08;
    const g = vn(lx * .08 + row * 13, yy * .012) * .55 + vn(lx * .35 + row * 3, yy * .05) * .45, fig = .04 * Math.sin(yy * .05 + vn(row, yy * .01) * 8);
    const v = tone * (.8 + .32 * g + fig);
    return [198 * v * (1 + warm), 150 * v, 102 * v * (1 - warm)];
  }, [9 / 1.6, 7 / 1.6]);
  const fabric = (base, rep = [6, 6]) => { const b = rgb(base); return tex(128, 128, (x, y) => { const w = ((x >> 1) + (y >> 1)) % 2 ? .95 : 1.04, n = .94 + .1 * vn(x * .3, y * .3); return b.map(c => c * w * n); }, rep); };
  const knit = (base, rep = [8, 8]) => { const b = rgb(base); return tex(128, 128, (x, y) => { const v = .82 + .24 * Math.abs(Math.sin((x + (y % 16 < 8 ? 4 : 0)) * .4)) * (.9 + .1 * vn(x * .2, y * .2)); return b.map(c => c * v); }, rep); };
  const painting = tex(256, 320, (x, y) => {
    const cream = [233, 225, 211], terra = [196, 104, 63], green = [61, 74, 59];
    const dx = x - 120, dy = y - 118, inC = Math.sqrt(dx*dx + dy*dy) < 62, hill = y > 230 - 46 * Math.sin(Math.PI * x / 256);
    const c = hill ? green : inC ? terra : cream, n = .95 + .08 * vn(x * .4, y * .4); return c.map(v => v * n); });
  const print2 = tex(256, 320, (x, y) => { let c = [238, 232, 220]; const h1 = 210 + 30 * Math.sin(x * .03 + 1), h2 = 240 + 22 * Math.sin(x * .05 + 3);
    if (Math.abs(y - h1) < 1.6 || Math.abs(y - h2) < 1.6) c = [40, 36, 32]; const dx = x - 170, dy = y - 110; if (Math.abs(Math.sqrt(dx*dx + dy*dy) - 34) < 1.6) c = [40, 36, 32];
    return c.map(v => v * (.96 + .05 * vn(x * .4, y * .4))); });
  const print3 = tex(256, 256, (x, y) => { let c = [226, 214, 196]; if (x > 40 && x < 150 && y > 50 && y < 210) c = [184, 120, 70]; if (x > 120 && x < 216 && y > 110 && y < 200) c = [74, 84, 70];
    return c.map(v => v * (.95 + .07 * vn(x * .3, y * .3))); });
  texN += 2; /* t5 і t6 лендінгу тут не потрібні */
  const endGrain = tex(128, 128, (x, y) => { const dx = x - 64, dy = y - 64, r = Math.sqrt(dx*dx + dy*dy); if (r > 62) return [80, 60, 44];
    const ring = .8 + .2 * Math.sin(r * .9 + vn(x * .05, y * .05) * 6); return [176, 140, 104].map(c => c * ring); });
  const bark = tex(64, 128, (x, y) => { const n = vn(x * .2, y * .05) * .6 + vn(x * .8, y * .2) * .4; return [92, 76, 62].map(c => c * (.6 + .7 * n)); }, [2, 1]);
  /* хвоя: пучок голок уздовж осі гілки, з прозорістю */
  const needleT = (() => {
    const S = 128, segs = [];
    for (let i = 0; i < 46; i++){ const x0 = .04 + .9 * hash(i, 1), side = i % 2 ? 1 : -1, ang = (.45 + .45 * hash(i, 2)) * side, len = .16 + .2 * hash(i, 3);
      segs.push([x0, .5, x0 + Math.cos(ang) * len, .5 + Math.sin(ang) * len, i]); }
    return tex(S, S, (px, py) => {
      const x = px / S, y = 1 - py / S; let a = 0, tone = 0;
      if (Math.abs(y - .5) < .012 && x > .02) { a = 1; tone = -1; }
      for (const [x0, y0, x1, y1, i] of segs){ const vx = x1 - x0, vy = y1 - y0, t = cl(((x - x0) * vx + (y - y0) * vy) / (vx*vx + vy*vy)), dx = x0 + vx * t - x, dy = y0 + vy * t - y;
        if (dx*dx + dy*dy < .00008){ a = 1; tone = hash(i, 9); break; } }
      if (!a) return [0, 0, 0, 0];
      if (tone < 0) return [70, 58, 40, 255];
      const g = .7 + .5 * tone; return [38 * g, 70 * g, 44 * g, 255];
    }, null, false);
  })();
  const bulbM0 = C('#ffe6bd');
  const glowT = tex(64, 64, (x, y) => { const dx = (x - 31.5) / 32, dy = (y - 31.5) / 32, r = Math.sqrt(dx*dx + dy*dy), a = Math.max(0, 1 - r); return [255, 255, 255, 255 * a * a]; }, null, true);

  const M = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: C(color), roughness: .8, metalness: 0 }, o));
  const T = (map, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: 0xffffff, map, roughness: .8, metalness: 0 }, o));
  const add = (g, geo, mat, x, y, z, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; g.add(m); return m; };
  const box = (g, w, h, d, mat, x, y, z, cast) => add(g, new THREE.BoxGeometry(w, h, d), mat, x, y, z, cast);
  function rgeo(w, h, d, r){
    r = Math.min(r, w / 2 - .002, h / 2 - .002, d / 2 - .002);
    const W = w - 2 * r, H = h - 2 * r, q = Math.min(r * .6, W / 2 - .001, H / 2 - .001), s = new THREE.Shape();
    s.moveTo(-W/2 + q, -H/2); s.lineTo(W/2 - q, -H/2); s.quadraticCurveTo(W/2, -H/2, W/2, -H/2 + q); s.lineTo(W/2, H/2 - q); s.quadraticCurveTo(W/2, H/2, W/2 - q, H/2);
    s.lineTo(-W/2 + q, H/2); s.quadraticCurveTo(-W/2, H/2, -W/2, H/2 - q); s.lineTo(-W/2, -H/2 + q); s.quadraticCurveTo(-W/2, -H/2, -W/2 + q, -H/2);
    const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(.001, d - 2 * r), bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 4, curveSegments: 6 });
    g.center(); return g;
  }
  const rbox = (g, w, h, d, r, mat, x, y, z, cast) => add(g, rgeo(w, h, d, r), mat, x, y, z, cast);
  const cyl = (g, rt, rb, h, mat, x, y, z, cast = true, seg = 32) => add(g, new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, cast);
  const lathe = (pts, seg = 32) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg);
  const brass = M('#c9a46a', { metalness: .85, roughness: .3 });
  /* набір прямокутників в одній геометрії */
  function quads(list){
    const pos = [], nor = [], uv = [], idx = [];
    for (const [c, ax, ay, w, h] of list){
      const n = new THREE.Vector3().crossVectors(ax, ay).normalize(), b = pos.length / 3;
      for (const [sx, sy, u, v] of [[-.5, -.5, 0, 0], [.5, -.5, 1, 0], [.5, .5, 1, 1], [-.5, .5, 0, 1]]){
        const p = c.clone().addScaledVector(ax, sx * w).addScaledVector(ay, sy * h); pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); uv.push(u, v); }
      idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
  }

  const s = new THREE.Scene();
  /* кімната */
  const BW = -1.35, RW = 2.7;
  const wallT = T(plaster('#ecebe6', [5, 3]), { roughness: .95 });
  add(s, new THREE.PlaneGeometry(RW - BW, 3.0), wallT, (RW + BW) / 2, 1.5, -.6, false);
  add(s, new THREE.PlaneGeometry(6, 3.0), T(bricks, { roughness: .9 }), BW, 1.5, 2.4, false).rotation.y = Math.PI / 2;
  add(s, new THREE.PlaneGeometry(6, 3.0), wallT, RW, 1.5, 2.4, false).rotation.y = -Math.PI / 2;
  const fl = add(s, new THREE.PlaneGeometry(9, 7), T(parquet, { roughness: .38 }), .6, 0, 2.9, false); fl.rotation.x = -Math.PI / 2;
  const ce = add(s, new THREE.PlaneGeometry(9, 7), M('#e2dbd0', { roughness: .95 }), .6, 3.0, 2.9, false); ce.rotation.x = Math.PI / 2;
  add(s, new THREE.PlaneGeometry(RW - BW, .07), M('#ece6dc', { roughness: .5 }), (RW + BW) / 2, .035, -.592, false);
  /* темна рама на цегляній стіні */
  box(s, .03, .75, 1.1, M('#15110e', { roughness: .4 }), BW + .02, 1.85, .1, false);
  /* біла стіна з кількома картинами */
  const frameM = M('#1c1713', { roughness: .45 }), oakF = T(wood('#b08457'), { roughness: .5 });
  for (const [w, h, x, y, map, fm] of [[.62, .8, .42, 1.78, painting, frameM], [.4, .5, 1.12, 1.98, print2, oakF], [.4, .4, 1.12, 1.42, print3, frameM]]){
    rbox(s, w + .04, h + .04, .03, .004, fm, x, y, -.582);
    add(s, new THREE.PlaneGeometry(w - .04, h - .04), T(map, { roughness: .9 }), x, y, -.5655, false);
  }
  /* стеля: точкові світильники й гірлянда з червоних кружечків */
  for (const [x, z] of [[-.6, .2], [.9, .1], [.2, 1.3], [1.6, 1.4]]){ box(s, .12, .005, .12, M('#151210', { roughness: .4 }), x, 2.995, z, false); cyl(s, .03, .03, .006, M('#2a2622'), x, 2.99, z, false); }
  const dotM = M('#b3201e', { roughness: .85, side: THREE.DoubleSide });
  for (const [a, b, sag] of [[V(-1.3, 2.99, .5), V(1.0, 2.99, -.55), .32], [V(.1, 2.99, 1.6), V(2.6, 2.99, -.2), .28]]){
    const n = 22; for (let i = 1; i < n; i++){ const t = i / n, p = a.clone().lerp(b, t); p.y -= sag * 4 * t * (1 - t);
      const d = add(s, new THREE.CircleGeometry(.038, 20), dotM, p.x, p.y, p.z, false); d.rotation.y = hash(i, sag * 10) * 3.1; }
  }
  /* диван з пледом на передньому плані */
  const sofaT = T(fabric('#3a3532'), { roughness: 1 });
  rbox(s, .5, .62, 1.6, .08, sofaT, -1.1, .31, 2.2);
  const throwM = T(knit('#5f6a58', [5, 5]), { roughness: 1 });
  rbox(s, .56, .06, .7, .025, throwM, -1.1, .64, 2.0); rbox(s, .05, .45, .7, .02, throwM, -.84, .42, 2.0);
  /* ялинка на зрізі дерева */
  const tree = new THREE.Group(); tree.position.set(-.55, 0, -.05); s.add(tree);
  add(tree, new THREE.CylinderGeometry(.21, .23, .09, 40), [T(bark), T(endGrain, { roughness: .7 }), T(endGrain)], 0, .045, 0);
  cyl(tree, .008, .03, 1.85, T(bark, { roughness: 1 }), 0, 1.0, 0);
  const tufts = [], twigs = [], tips = [];
  let k = 0;
  for (let y = .4; y < 1.86; y += .07){
    const f = (y - .42) / 1.44, n = 6 + Math.round(4 * (1 - f)), len = .6 * (1 - f * .85) + .06;
    for (let j = 0; j < n; j++, k++){
      const a = j / n * 6.283 + y * 7.3 + hash(k, 1) * .7, up = .18 + .25 * f + .12 * hash(k, 2), L = len * (.75 + .45 * hash(k, 3));
      const D = V(Math.cos(a), up, Math.sin(a)).normalize(), S = V(0, y, 0);
      const side = new THREE.Vector3().crossVectors(D, V(0, 1, 0)).normalize(), lift = new THREE.Vector3().crossVectors(side, D).normalize();
      twigs.push([S.clone().addScaledVector(D, L / 2), D, side, L, .012]);
      for (let t = .22; t <= 1.0; t += .14){
        const droop = -.06 * t * t, c = S.clone().addScaledVector(D, L * t); c.y += droop;
        const w = .24 * (1 - t * .35) * (.7 + .5 * (1 - f)), h = w * .8;
        const diag = side.clone().add(lift).normalize(), diag2 = side.clone().sub(lift).normalize();
        tufts.push([c, D, side, w, h], [c, D, lift, w, h * .8], [c, D, diag, w * .9, h * .8], [c, D, diag2, w * .9, h * .8]);
        if (t > .3 && t < .9) for (const sgn of [-1, 1]){ const D2 = D.clone().addScaledVector(side, sgn * .9).normalize(), c2 = c.clone().addScaledVector(D2, w * .35), side2 = new THREE.Vector3().crossVectors(D2, V(0, 1, 0)).normalize();
          tufts.push([c2, D2, side2, w * .75, h * .75]); }
      }
      tips.push(S.clone().addScaledVector(D, L * .92));
    }
  }
  for (let t = 0; t < 6; t++){ const c = V(0, 1.86 + t * .035, 0), a = t * 1.1; tufts.push([c, V(0, 1, 0), V(Math.cos(a), 0, Math.sin(a)), .16, .12]); }
  const needleM = new THREE.MeshStandardMaterial({ map: needleT, alphaTest: .5, side: THREE.DoubleSide, roughness: .85 });
  const tm = add(tree, quads(tufts), needleM, 0, 0, 0); tm.customDistanceMaterial = new THREE.MeshDistanceMaterial({ map: needleT, alphaTest: .5 });
  add(tree, quads(twigs), M('#4a3a2c', { side: THREE.DoubleSide, roughness: 1 }), 0, 0, 0);
  const sphG = new THREE.SphereGeometry(1, 16, 12);
  const glassMats = [['#eef1f4', 0], ['#e6d2a8', 0], ['#cfd8de', 0]].map(([c]) => new THREE.MeshPhysicalMaterial({ color: C(c), metalness: .6, roughness: .06, clearcoat: 1, clearcoatRoughness: .05, reflectivity: 1 }));
  const glass = glassMats.map(m => new THREE.InstancedMesh(sphG, m, 40)), gi = [0, 0, 0];
  const bulbs = new THREE.InstancedMesh(sphG, new THREE.MeshBasicMaterial({ color: C('#ffe6bd'), toneMapped: false }), 140);
  const o3 = new THREE.Object3D(); let li = 0;
  const putBall = (p, i) => { const k = i % 3; if (gi[k] >= 40) return; o3.position.copy(p); o3.scale.setScalar(.02 + .016 * hash(i, 6)); o3.updateMatrix(); glass[k].setMatrixAt(gi[k]++, o3.matrix); };
  tips.forEach((p, i) => { if (hash(i, 5) > .3){ const q = p.clone(); q.y -= .035; putBall(q, i); } });
  for (let i = 0; i < 70; i++){ const t = tufts[Math.floor(hash(i, 13) * tufts.length)][0]; if (t.y < .45) continue; const r = Math.hypot(t.x, t.z) || 1; putBall(V(t.x * (1 + .05 / r), t.y - .03, t.z * (1 + .05 / r)), i + 200); }
  for (let i = 0; i < 140; i++){ const t = tufts[Math.floor(hash(i, 8) * tufts.length)], c = t[0]; o3.position.set(c.x * 1.04, c.y, c.z * 1.04); o3.scale.setScalar(.008); o3.updateMatrix(); bulbs.setMatrixAt(li++, o3.matrix); }
  glass.forEach((g, k) => { g.count = gi[k]; g.castShadow = true; tree.add(g); }); tree.add(bulbs);
  const treeLight = new THREE.PointLight(C('#ffdcae'), .22, 2.6, 2); treeLight.position.set(.1, 1.1, .35); tree.add(treeLight);
  /* подарунки під ялинкою */
  const ribbonM = M('#c9a04a', { metalness: .55, roughness: .35 });
  for (const [w, h, d, c, x, z, ry] of [[.34, .24, .28, '#7a1e1e', .28, .26, .3], [.26, .2, .26, '#2f4a3a', -.12, .36, -.2], [.22, .3, .22, '#c9b8a0', .02, .52, .5], [.4, .14, .3, '#a07a52', .42, -.06, -.4], [.24, .18, .2, '#e9e2d4', -.38, .18, .9], [.18, .14, .18, '#7a1e1e', -.22, .6, .2]]){
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; tree.add(g);
    rbox(g, w, h, d, .008, M(c, { roughness: .65 }), 0, h / 2, 0);
    box(g, w + .004, h + .004, .025, ribbonM, 0, h / 2, 0, false); box(g, .025, h + .004, d + .004, ribbonM, 0, h / 2, 0, false);
    for (const a of [.7, -.7]){ const b = add(g, new THREE.TorusGeometry(.035, .009, 8, 20), ribbonM, 0, h + .025, 0, false); b.rotation.set(Math.PI / 2 - .4, a, 0); }
  }

  /* ---------- лампи: обидві стоять у кімнаті весь час ---------- */
  const oak = '#c39a68', bO = rgb(oak);
  const woodL = T(tex(256, 256, (x, y) => { const g = vn(x * .02, y * .45) * .6 + vn(x * .09, y * 1.4) * .4, q = .74 + .36 * g + .05 * Math.sin(y * .9 + vn(x * .01, y * .04) * 25); return bO.map(c => c * q); }, [6, 6], false, true), { roughness: .5 });
  const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
  const shader = (fs, uniforms, o = {}) => new THREE.ShaderMaterial(Object.assign({ transparent: true, depthWrite: false, toneMapped: false, vertexShader: VS, fragmentShader: fs, uniforms }, o));

  /* Стовп: матова трубка Ø3 см, 50 см світла, основа 12 × 12 × 5 см, як у кресленнях */
  const TX = .62, TZ = .3, TB = .05, TH = .5;
  const tube = new THREE.Group(); tube.position.set(TX, 0, TZ); tube.rotation.y = .35; s.add(tube);
  rbox(tube, .12, TB, .12, .006, woodL, 0, TB / 2, 0);
  const tubeOff = cyl(tube, .015, .015, TH, M('#efdcc0', { roughness: .4, transparent: true, opacity: .5, depthWrite: false }), 0, TB + TH / 2, 0, false, 40);
  tubeOff.receiveShadow = false;
  const uT = { level: { value: 0 }, time: { value: 0 } };
  const tubeLit = add(tube, new THREE.CylinderGeometry(.0153, .0153, TH, 40, 1, true), shader(
    'varying vec2 vUv; uniform float level; uniform float time; void main(){ float e = level * 1.1 + .006 * sin(time * 2.1) * step(.01, level);' +
    ' float a = (1.0 - smoothstep(e - .10, e + .02, vUv.y)) * smoothstep(0.0, .03, level);' +
    ' float up = smoothstep(max(0.0, e - .45), e, vUv.y);' +
    ' vec3 c = mix(vec3(1.0, .965, .88), vec3(1.0, .83, .56), up * .85); gl_FragColor = vec4(c, a); }', uT), 0, TB + TH / 2, 0, false);
  tubeLit.receiveShadow = false;

  /* Багаття: молочний акрил 32 × 48 см без рамки, основа 38 × 12 × 5 см, акрил за 24 мм від переднього краю */
  const PX = 1.34, PZ = .22, PB = .05, PW = .32, PH = .48;
  const pan = new THREE.Group(); pan.position.set(PX, 0, PZ); pan.rotation.y = -.16; s.add(pan);
  rbox(pan, PW + .06, PB, .12, .006, woodL, 0, PB / 2, -.033);
  box(pan, PW, PH, .006, M('#e9d9c2', { roughness: .3, transparent: true, opacity: .34, depthWrite: false }), 0, PB + PH / 2 - .004, 0, false);
  add(pan, new THREE.PlaneGeometry(PW, PH), M('#9a7f60', { roughness: .9, transparent: true, opacity: .55, depthWrite: false }), 0, PB + PH / 2, -.016, false);
  const uP = { level: { value: 0 }, time: { value: 0 } };
  /* та сама форма вогню, що на лендінгу: один м'який горб росте знизу, на максимумі світиться вся площина */
  add(pan, new THREE.PlaneGeometry(PW, PH), shader(
    'varying vec2 vUv; uniform float level; uniform float time; void main(){ float sn = sin(3.14159 * vUv.x);' +
    ' float fl = .022 * sin(time * 2.7 + vUv.x * 11.0) + .014 * sin(time * 4.3 - vUv.x * 7.0);' +
    ' float h = clamp(level * 2.1 - (1.0 - sn) * .9 + fl * step(.01, level), 0.0, 1.25);' +
    ' float a = smoothstep(-.02, .34, h - vUv.y * .98) * smoothstep(0.0, .06, level);' +
    ' float hot = smoothstep(.1, .95, h - vUv.y);' +
    ' vec3 lo = vec3(1.0, .70, .36), hi = vec3(1.0, .955, .84); vec3 c = mix(lo, hi, hot);' +
    ' float edge = smoothstep(0.0, .012, vUv.x) * smoothstep(0.0, .012, 1.0 - vUv.x);' +
    ' gl_FragColor = vec4(c, a * mix(.8, 1.0, edge)); }', uP), 0, PB + PH / 2, .0035, false).receiveShadow = false;

  /* відблиск ламп на лакованому паркеті */
  const refl = (w, h, x, z, u, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), shader(
    'varying vec2 vUv; uniform float level; void main(){ float x = abs(vUv.x - .5) * 2.0; float side = 1.0 - smoothstep(.15, 1.0, x);' +
    ' float d = 1.0 - vUv.y; float a = side * side * (1.0 - smoothstep(0.0, max(.05, level), d)) * .42 * smoothstep(0.0, .2, level);' +
    ' gl_FragColor = vec4(vec3(1.0, .66, .32) * a, a); }', u, { blending: THREE.AdditiveBlending, depthTest: true }));
    m.rotation.x = -Math.PI / 2; const g = new THREE.Group(); g.position.set(x, .002, z); g.rotation.y = ry; m.position.z = h / 2; g.add(m); s.add(g); return m; };
  refl(.16, .95, TX, TZ + .04, uT, 0); refl(.62, 1.0, PX, PZ + .05, uP, -.05);

  /* ---------- світло ---------- */
  const hemi = new THREE.HemisphereLight(C('#7c89a8'), C('#1b130d'), .05); s.add(hemi);
  const amb = new THREE.AmbientLight(C('#ffb46b'), 0); s.add(amb);
  const lampLight = () => {
    const key = new THREE.PointLight(C('#ffb469'), 0, 9, 2); key.castShadow = true; key.shadow.mapSize.set(512, 512); key.shadow.camera.near = .02; key.shadow.camera.far = 7; key.shadow.bias = -.004; key.shadow.radius = 5;
    const fill = new THREE.PointLight(C('#ffae60'), 0, 2.6, 2);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: C('#ff9a3c'), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 }));
    s.add(key, fill, glow); return { key, fill, glow };
  };
  const LT = lampLight(), LP = lampLight();

  /* порошинки, які видно лише в теплому світлі */
  const N = 110, dp = new Float32Array(N * 3), ds = new Float32Array(N);
  for (let i = 0; i < N; i++){ dp[i*3] = .1 + 1.9 * hash(i, 21); dp[i*3+1] = 1.15 * hash(i, 22); dp[i*3+2] = -.25 + 1.5 * hash(i, 23); ds[i] = hash(i, 24); }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3)); dg.setAttribute('sd', new THREE.BufferAttribute(ds, 1));
  const uD = { time: { value: 0 }, px: { value: 1 }, a: { value: new THREE.Vector4(TX, .3, TZ, 0) }, b: { value: new THREE.Vector4(PX, .3, PZ, 0) } };
  const dust = new THREE.Points(dg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, uniforms: uD,
    vertexShader: 'attribute float sd; uniform float time; uniform float px; uniform vec4 a; uniform vec4 b; varying float v; void main(){ vec3 p = position;' +
      ' p.y = mod(p.y + time * (.010 + .018 * sd), 1.15); p.x += .05 * sin(time * .23 + sd * 40.0); p.z += .05 * cos(time * .19 + sd * 70.0);' +
      ' float da = length(p - a.xyz), db = length(p - b.xyz); v = (a.w * exp(-da * da * 5.0) + b.w * exp(-db * db * 5.0)) * (.35 + .65 * sin(time * .7 + sd * 90.0) * sin(time * .7 + sd * 90.0)) * smoothstep(0.0, .1, p.y) * (1.0 - smoothstep(1.0, 1.15, p.y));' +
      ' vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_PointSize = min(px * (2.0 + 3.0 * sd) / max(.25, -mv.z), px * 9.0); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'varying float v; void main(){ float r = length(gl_PointCoord - .5) * 2.0; float a = (1.0 - smoothstep(0.0, 1.0, r)) * v * .8; gl_FragColor = vec4(vec3(1.0, .80, .50) * a, a); }' }));
  dust.frustumCulled = false; s.add(dust);

  /* ---------- камера ---------- */
  const cam = new THREE.PerspectiveCamera(42, 1, .03, 30);
  let aspect = 1, shift = 0, sig = '';
  function size(a, px){ aspect = a; uD.px.value = px; }

  /* st: { cam: [x,y,z], look: [x,y,z], fov, tube: 0..1, pan: 0..1, tree: 0..1 }, t у секундах. Повертає true, коли тіні треба перемалювати */
  function set(st, t){
    const a = cl(st.tube), b = cl(st.pan), f1 = 1 + .012 * Math.sin(t * 2.3), f2 = 1 + .03 * Math.sin(t * 2.7) + .018 * Math.sin(t * 6.1);
    uT.level.value = a; uP.level.value = b; uT.time.value = uP.time.value = uD.time.value = t;
    const lh = Math.max(.01, a * TH);
    LT.key.position.set(TX + .03, TB + lh * .62, TZ + .06); LT.key.intensity = .46 * a * f1;
    LT.fill.position.set(TX + .02, TB + .06 + lh * .12, TZ + .2); LT.fill.intensity = .42 * Math.min(1, a * 2.2) * f1;
    LT.glow.position.set(TX, TB + lh * .5, TZ - .03); LT.glow.scale.set(.42 + .3 * a, lh + .5, 1); LT.glow.material.opacity = .42 * Math.min(1, a * 2.4);
    const ph = PH * Math.min(1, b);
    LP.key.position.set(PX - .02, PB + .04 + ph * .5, PZ + .13); LP.key.intensity = .56 * b * f2;
    LP.fill.position.set(PX, PB + .07, PZ + .2); LP.fill.intensity = .5 * Math.min(1, b * 2.2) * f2;
    LP.glow.position.set(PX, PB + ph * .45, PZ - .04); LP.glow.scale.set(PW * 3.4, .45 + ph * 1.5, 1); LP.glow.material.opacity = .4 * Math.min(1, b * 1.6);
    amb.intensity = .022 * a + .026 * b;
    uD.a.value.set(TX, TB + lh * .6, TZ, Math.min(1, a * 1.4)); uD.b.value.set(PX, PB + ph * .6, PZ, Math.min(1, b * 1.4));
    bulbs.material.color.copy(bulbM0).multiplyScalar(.05 + .95 * st.tree); treeLight.intensity = .26 * st.tree; hemi.intensity = .012 + .045 * st.tree;
    cam.clearViewOffset(); cam.aspect = aspect; cam.fov = st.fov;
    cam.position.set(st.cam[0], st.cam[1], st.cam[2]); cam.lookAt(st.look[0], st.look[1], st.look[2]);
    shift = st.shift || 0; if (shift) cam.setViewOffset(1000, 1000 / aspect, -shift * 1000, 0, 1000, 1000 / aspect);
    cam.updateProjectionMatrix();
    const g = Math.round(a * 28) + ':' + Math.round(b * 28), ch = g !== sig; sig = g; return ch;
  }
  /* де світло на екрані: частки ширини й висоти кадру */
  const v3 = new THREE.Vector3();
  function lightAt(st){ cam.updateMatrixWorld(); const a = cl(st.tube), b = cl(st.pan) * 1.2, w = a + b < .001 ? 0 : b / (a + b);
    v3.set(TX + (PX - TX) * w, .07 + .24 * (w ? cl(st.pan) : a), TZ + (PZ - TZ) * w).project(cam); return [(v3.x + 1) / 2, (1 - v3.y) / 2]; }
  function initEnv(renderer){
    const env = tex(128, 64, (x, y) => { const v = y / 64, warm = [255 * (.25 + .5 * v), 190 * (.25 + .45 * v), 120 * (.2 + .4 * v)];
      const spot = Math.exp(-(((x - 80) / 6) ** 2 + ((y - 30) / 5) ** 2)) * 4 + Math.exp(-(((x - 20) / 10) ** 2 + ((y - 40) / 6) ** 2)) * 1.5; return warm.map(c => c + 255 * spot); }, null, false, true);
    env.mapping = THREE.EquirectangularReflectionMapping;
    const pm = new THREE.PMREMGenerator(renderer), rt = pm.fromEquirectangular(env);
    glassMats.forEach(m => { m.envMap = rt.texture; m.needsUpdate = true; }); pm.dispose();
  }
  const setEnv = k => glassMats.forEach(m => { m.envMapIntensity = .05 + .7 * k; });
  return { scene: s, camera: cam, size, set, setEnv, lightAt, initEnv, ready: Promise.all(waits) };
}
