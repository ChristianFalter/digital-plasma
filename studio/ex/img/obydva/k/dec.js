/* Окремий потік: качає пачки кадрів k/<ключ><номер>.json і розпаковує їх у пікселі, щоб сторінка під пальцем цим не займалась. */
export function serve(port) {
  let key = '', meta = null, want = [], cur = -1, busy = false, quit = false; const F = [], cv = {};
  const bin = b => { const s = atob(b), n = s.length, a = new Uint8Array(n); for (let i = 0; i < n; i++) a[i] = s.charCodeAt(i); return new Blob([a], { type: 'image/webp' }); };
  const px = async (b, k) => { const m = await createImageBitmap(b), { width: w, height: h } = m; if (typeof OffscreenCanvas === 'undefined') return [w, h, m]; const c = cv[k] ||= new OffscreenCanvas(w, h), x = c.x ||= c.getContext('2d', { willReadFrequently: true }); if (!x) return [w, h, m]; x.globalCompositeOperation = 'copy'; x.drawImage(m, 0, 0); m.close(); return [w, h, x.getImageData(0, 0, w, h).data.buffer]; };
  async function load() {
    try { meta = await (await fetch(`${key}.json`)).json(); } catch { return port.postMessage({ fail: 1 }); } port.postMessage({ T: meta.T, w: meta.w, h: meta.h }); const q = Array.from({ length: meta.n }, (_, i) => i);
    const one = async () => { while (q.length && !quit) { const j = q.shift(); try { const r = await fetch(`${key}${j}.json`); if (r.ok) for (const [i, v] of Object.entries(await r.json())) F[i] = [bin(v[0]), v[1] && bin(v[1]), v[2]]; } catch { } run(); } }; await Promise.all([one(), one(), one()]);
  }
  async function run() {
    if (busy || quit) return; busy = true;
    try { for (;;) { let i = want.find(i => F[i]); if (i === undefined) { const w = want[0]; if (w === undefined) break; let e = 1e9; for (const k in F) if (Math.abs(k - w) < e && !near.has(+k)) { e = Math.abs(k - w); i = +k; } if (i === undefined || e > 8 || near.size > 2) break; near.add(i); } want = want.filter(k => k !== i); cur = i; const [b, f, s] = F[i], [w, h, p] = await px(b, 'c'), m = { i, w, h, px: p }, tr = [p]; if (f) { const [fw, fh, fl] = await px(f, 'f'); Object.assign(m, { fw, fh, fl, s: [s / w, s / h] }); tr.push(fl); } if (quit) break; port.postMessage(m, tr); } } finally { busy = false; cur = -1; }
  }
  const near = new Set();
  port.onmessage = ({ data: m }) => { if (m.key) { key = m.key; load(); } if (m.want) { want = m.want.filter(i => i !== cur); near.clear(); run(); } if (m.quit) { quit = true; F.length = 0; try { close(); } catch { } } };
}
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) serve(self);
