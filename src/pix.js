/* Pixel art made from a name: a face for every member, a poster for every project. */
const hash = s => { let x = 2166136261; for (const c of String(s)) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
const rng = s => { let x = hash(s) || 1; return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return (x >>> 0) / 4294967296; }; };
const FACE = [['#3a1506', '#ff8a3d', '#ffe6cf'], ['#2a1a4a', '#b48cff', '#f2ede6'], ['#0f3140', '#4fd0d8', '#f2ede6'], ['#4a0f22', '#ff6d8d', '#ffe6cf'], ['#2c3010', '#d3d956', '#f2ede6'], ['#ff8a3d', '#101010', '#ffe6cf']];
export function avatar(seed, size = 40) {
  const NS = 'http://www.w3.org/2000/svg', r = rng(seed), [bg, a, b] = FACE[hash(seed) % FACE.length], s = document.createElementNS(NS, 'svg'); let da = '', dbb = '';
  for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { const v = r(); if (v < .5) { const p = `M${x + 1} ${y + 1}h1v1h-1zM${8 - x} ${y + 1}h1v1h-1z`; v < .4 ? da += p : dbb += p; } }
  for (const [k, v] of Object.entries({ viewBox: '0 0 10 10', width: size, height: size, class: 'av', 'aria-hidden': 'true', 'shape-rendering': 'crispEdges' })) s.setAttribute(k, v);
  for (const [d, f] of [['M0 0h10v10H0z', bg], [da, a], [dbb, b]]) { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('fill', f); s.append(p); }
  return s;
}
const SKY = [['#1a0b2e', '#5a1f5c', '#c2413f', '#ff8a3d', '#ffd27a', '#220d1c', '#3d1626'], ['#0a0f2c', '#1b2a63', '#3f56a8', '#7ea0e0', '#f2ede6', '#070b1e', '#121c44'], ['#12052b', '#3b0f66', '#8a2a9a', '#ff5fa2', '#ffe08a', '#1a0733', '#330d55'], ['#04211f', '#0b4a47', '#1f8a7d', '#8ad6a8', '#fff0c9', '#031816', '#0a3532'], ['#2b0a04', '#7a1f0c', '#d8481a', '#ffab4a', '#fff0c9', '#1c0603', '#451206']];
export function poster(title) {
  const W = 96, H = 59, c = document.createElement('canvas'); c.width = W; c.height = H; c.className = 'poster'; c.setAttribute('aria-hidden', 'true');
  const g = c.getContext('2d'), r = rng(title), P = SKY[hash(title) % SKY.length], B = [[0, 2], [3, 1]], kind = Math.floor(r() * 3), hor = 40;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = y / hor * 3, i = Math.min(3, Math.floor(v)), d = (v - i) * 4 > B[y % 2][x % 2] + .5; g.fillStyle = P[Math.min(3, i + (d ? 1 : 0))]; g.fillRect(x, y, 1, 1); }
  g.fillStyle = P[4]; for (let i = 0; i < 34; i++) g.fillRect(r() * W | 0, r() * 22 | 0, 1, 1);
  const sx = 18 + r() * 60 | 0, sy = 17 + r() * 12 | 0, R = 7 + r() * 5 | 0; for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) if (x * x + y * y <= R * R && !(y > 1 && y % 3 === 0)) g.fillRect(sx + x, sy + y, 1, 1);
  const ridge = (base, amp, col) => { const a = r() * 6, f = .05 + r() * .05; g.fillStyle = col; for (let x = 0; x < W; x++) { const y = base - amp * Math.abs(Math.sin(x * f + a)) - Math.sin(x * f * 2.7 + a) * 1.5 | 0; g.fillRect(x, y, 1, H - y); } };
  if (kind) { g.fillStyle = P[6]; let x = 0; while (x < W) { const w = 3 + r() * 6 | 0, h = 6 + (kind === 1 ? r() * r() * 28 : r() * 11) | 0; g.fillStyle = P[6]; g.fillRect(x, 48 - h, w, h + 12); if (h > 20) g.fillRect(x + w / 2 | 0, 48 - h - 5, 1, 5); g.fillStyle = P[4]; for (let y = 50 - h; y < 47; y += 2) for (let q = x + 1; q < x + w - 1; q += 2) if (r() < .3) g.fillRect(q, y, 1, 1); x += w + (r() * 2 | 0); } } else ridge(44, 13, P[6]);
  ridge(53, 6, P[5]);
  return c;
}
