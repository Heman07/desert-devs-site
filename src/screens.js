/* What the computer shows on its glass. Everything is drawn at 700 x 400. */
const F = '"Sometype Mono",ui-monospace,monospace';
const ART = {
  trophy: ['..########..', '#.########.#', '#.########.#', '#.########.#', '.#########..', '...######...', '....####....', '.....##.....', '.....##.....', '...######...', '..########..'],
  ship: ['.....##.....', '....####....', '....####....', '...##..##...', '...##..##...', '...######...', '..########..', '.##.####.##.', '.#..####..#.', '.....oo.....', '....oooo....', '.....oo.....'],
  cup: ['...o..o.....', '..o..o......', '...o..o.....', '............', '.########...', '.##########.', '.########.#.', '.########.#.', '.##########.', '..######....', '.##########.'],
  cal: ['..#....#....', '##########..', '##########..', '#........#..', '#.##.##..#..', '#........#..', '#.##.oo..#..', '#....oo..#..', '#........#..', '##########..'],
  chat: ['##########..', '#........#..', '#.######.#..', '#........#..', '#.####...#..', '#........#..', '##########..', '..###.......', '..##........', '..#.........'],
  news: ['###########.', '#.........#.', '#.oooo.##.#.', '#.oooo....#.', '#.oooo.##.#.', '#.........#.', '#.#######.#.', '#.........#.', '#.#####...#.', '###########.'],
  people: ['...##....##.', '..####..####', '..####..####', '...##....##.', '.######.....', '########.###', '########.###', '########.###'],
};
export const MODES = { challenges: ['trophy', 'CHALLENGES'], showcase: ['ship', 'SHOWCASE'], learn: ['cup', 'LEARN'], events: ['cal', 'EVENTS'], chat: ['chat', 'CHAT'], news: ['news', 'UAE NEWS'], builders: ['people', 'BUILDERS'] };
const BOOT = ['> starting desert devs...', '> finding builders nearby...', '> ready.'];

export function drawScreen(g, mode, t, since, glitch) {
  const W = 700, H = 400;
  g.save(); g.clearRect(0, 0, W, H);
  g.beginPath(); g.roundRect(3, 3, W - 6, H - 6, 44); g.clip();
  const bg = g.createRadialGradient(350, 190, 20, 350, 200, 430); bg.addColorStop(0, '#5a2108'); bg.addColorStop(1, '#170500');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.shadowColor = '#ff5a10'; g.shadowBlur = 14; g.fillStyle = '#ffb36b'; g.textAlign = 'left';
  const txt = (s, x, y, px, w = 700, a = 1) => { g.globalAlpha = a; g.font = `${w} ${px}px ${F}`; g.fillText(s, x, y); g.globalAlpha = 1; };
  if (mode === 'boot') {
    let n = Math.floor(since * 26), y = 120;
    for (const l of BOOT) { const s = l.slice(0, Math.max(0, n)); txt(s, 62, y, 32, 600); if (n <= l.length || l === BOOT[2]) { if (t % 1 < .55) g.fillRect(62 + s.length * 19.3 + 6, y - 22, 16, 26); if (n <= l.length) break; } n -= l.length + 8; y += 58; }
  } else if (mode === 'logo') {
    g.textAlign = 'center'; txt('DESERT DEVS', 350, 208, 84); txt('BUILT IN THE UAE', 350, 256, 25, 500, .8);
    for (let i = 0; i < 4; i++) { g.save(); g.transform(1, 0, -.5, 1, 318 + i * 30, 290); g.fillRect(0, 0, 20, 26); g.restore(); }
  } else if (mode === 'stack') {
    g.textAlign = 'center'; txt('DESERT', 350, 180, 44); txt('DEVS', 350, 226, 44); for (let i = 0; i < 4; i++) { g.save(); g.transform(1, 0, -.5, 1, 314 + i * 20, 254); g.fillRect(0, 0, 13, 17); g.restore(); }
  } else {
    const [art, name] = MODES[mode], rows = ART[art], c = 17, w = rows[0].length * c, x0 = 350 - w / 2, y0 = 158 - rows.length * c / 2 + Math.round(Math.sin(t * 2.2) * 2) * 2;
    if (mode === 'learn') for (let i = 0; i < 26; i++) { const d = (i - 12.5) / 13, h = (1 - d * d) * (7 + 3 * Math.sin(9 * t + 1.7 * i) + 2 * Math.sin(13.3 * t + .6 * i)); for (let j = 0; j < h; j++) { g.fillStyle = j < h * .35 ? '#c2500e' : j < h * .7 ? '#8a2a08' : '#57180a'; g.fillRect(350 + (i - 13) * 20, 300 - j * 20, 18, 18); } }
    rows.forEach((r, j) => [...r].forEach((k, i) => { if (k === '.') return; if (k === 'o' && (t * 3 + i + j) % 3 < 1) return; g.fillStyle = k === 'o' ? '#ff7a2a' : '#ffc48a'; g.fillRect(x0 + i * c, y0 + j * c, c - 2, c - 2); }));
    g.fillStyle = '#ffb36b'; g.textAlign = 'center'; txt(name, 350, 342, 50);
  }
  g.shadowBlur = 0;
  if (glitch > .03) for (let i = 0; i < 10; i++) { g.fillStyle = `rgba(255,${100 + Math.random() * 90 | 0},40,${glitch * Math.random()})`; g.fillRect(Math.random() * W * .6, Math.random() * H, Math.random() * W, 3 + Math.random() * 16); }
  g.fillStyle = 'rgba(0,0,0,.24)'; for (let y = (t * 30) % 4 - 4; y < H; y += 4) g.fillRect(0, y, W, 1.6);
  const v = g.createRadialGradient(350, 200, 170, 350, 200, 430); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  g.restore();
}
