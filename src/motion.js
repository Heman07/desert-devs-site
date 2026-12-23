import Lenis from 'lenis';
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const lenis = calm ? null : new Lenis({ duration: 1, prevent: n => !!n.closest?.('dialog,.log,textarea') });
const ticks = new Set(); export const onTick = f => { ticks.add(f); return () => ticks.delete(f); };
(function loop(t) { lenis?.raf(t); ticks.forEach(f => f(t)); requestAnimationFrame(loop); })(performance.now());
export const scrollTo = (y, d = 1.2) => lenis ? lenis.scrollTo(y, { duration: d, easing: x => (x < .5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2), force: true }) : window.scrollTo(0, y);
export const jump = () => { lenis?.resize(); lenis ? lenis.scrollTo(0, { immediate: true, force: true }) : window.scrollTo(0, 0); };

/* Binary decode: letters flicker through 0 and 1, then the original text nodes are put back. */
const busy = new WeakSet();
export function decode(el, stagger = 14) {
  if (busy.has(el)) return; el.classList.add('seen'); if (calm) return; busy.add(el);
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = []; while (walk.nextNode()) if (walk.currentNode.data.trim()) nodes.push(walk.currentNode);
  const chars = [], undo = nodes.map(n => {
    const box = document.createElement('span'); box.ariaHidden = 'true';
    n.data.split(/(\s+)/).forEach(w => { if (!w.trim()) return box.append(w); const s = document.createElement('span'); s.className = 'w'; for (const c of w) { const k = document.createElement('span'); k.textContent = c; k.style.opacity = 0; s.append(k); chars.push([k, c, 0]); } box.append(s); });
    n.replaceWith(box); return () => box.isConnected && box.replaceWith(n);
  });
  const step = Math.min(stagger, 1100 / chars.length), t0 = performance.now(); let k = 0;
  const off = onTick(t => {
    k++; let left = false;
    chars.forEach((c, i) => { if (c[2] === 2) return; const d = t - t0 - i * step; if (d < 0) { left = true; return; } if (!c[2]) { c[2] = 1; c[0].style.opacity = 1; } if (d > 210) { c[0].textContent = c[1]; c[2] = 2; } else { left = true; if (k % 3 === 0) c[0].textContent = Math.random() < .5 ? '0' : '1'; } });
    if (!left) { off(); undo.forEach(f => f()); busy.delete(el); }
  });
}
export function watchDecodes(root) {
  const els = root.querySelectorAll('[data-d]'); if (calm) { els.forEach(e => e.classList.add('seen')); return () => { }; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); decode(e.target, +e.target.dataset.d || 14); } }), { rootMargin: '0px 0px -8% 0px' }); els.forEach(e => io.observe(e)); return () => io.disconnect();
}

/* Between pages the picture tube switches off to a line, then back on. */
let tube, turn = 0;
export async function throughTube(swap) {
  if (calm || document.hidden) return swap();
  if (!tube) { tube = document.createElement('div'); tube.className = 'tube'; tube.append(...['a', 'b', 'i'].map(t => document.createElement(t))); tube.ariaHidden = 'true'; document.body.append(tube); }
  const id = ++turn; tube.className = 'tube shut'; await new Promise(r => setTimeout(r, 300)); if (id !== turn) return;
  try { swap(); } finally { requestAnimationFrame(() => requestAnimationFrame(() => { if (id === turn) tube.className = 'tube open'; })); setTimeout(() => { if (id === turn) tube.className = 'tube'; }, 620); }
}

/* Cards lean toward the pointer */
addEventListener('pointermove', e => {
  if (calm || e.pointerType !== 'mouse') return; const c = e.target.closest?.('.tilt'); if (c !== lean && lean) { lean.style.transform = ''; } lean = c; if (!c) return;
  const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.transform = `perspective(900px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 9).toFixed(2)}deg) translateZ(6px)`;
}, { passive: true });
let lean = null;
