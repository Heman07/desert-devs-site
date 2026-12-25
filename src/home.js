import { h, fill, icon } from './ui.js';
import { EMIRATES } from './places.js';
import { calm, lenis, onTick, scrollTo, decode } from './motion.js';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const DIVE = 1.5, HOLD = 2.4; let booted = false;

function loader() {
  if (booted || calm) { document.getElementById('boot')?.remove(); booted = true; return null; } booted = true;
  const el = document.getElementById('boot'); if (!el) return null; const pct = el.querySelector('b'), bars = [...el.querySelectorAll('i')];
 let real = 0, shown = 0, closed = false; const t0 = performance.now(); lenis?.stop();
  const off = onTick(t => { const e = (t - t0) / 1000; const goal = Math.min(real, e / 1.1) * 100; shown += (goal - shown) * .16; if (goal >= 100 && shown > 99) shown = 100; if (e > 6) shown = 100; pct.textContent = Math.round(shown) + '%'; bars.forEach((b, i) => { b.className = shown >= (i + 1) * 4 - 2 ? 'on' : ''; }); if (shown >= 100 && !closed) { closed = true; end(); } });
  const done = []; const end = () => { off(); el.classList.add('out'); lenis?.start(); setTimeout(() => el.remove(), 700); done.forEach(f => f()); };
  return { progress: p => { real = Math.max(real, p); }, then: f => done.push(f), kill: () => { if (!closed) { closed = true; end(); } } };
}

export function homeView(c) {
  const { live, listState, of } = c, load = loader();
  const canvas = h('canvas', { class: 'pc', 'aria-hidden': 'true' });
  const l1 = h('span', null, 'Desert'), l2 = h('span', null, 'Devs'), title = h('h1', { class: 'hero-t' }, l1, ' ', l2);
  const copy = h('div', { class: 'hero-c' }, h('p', null, 'The developer community for the UAE. Find teammates, learn from someone nearby and show what you shipped.'),
    h('div', { class: 'actions' }, h('button', { class: 'btn', onclick: () => (c.S.user ? c.go('chat') : c.signIn(() => c.profile())) }, 'Join the community'), h('a', { class: 'btn quiet', href: '/challenges/' }, 'See open challenges')));
  const enter = h('button', { class: 'enter', onclick: () => scrollTo(top() + 1.95 * V(), 3) }, 'Step inside', icon('down'));
  const phosphor = h('div', { class: 'phosphor' }, h('div'));
  const say = h('p', { class: 'say' }, h('b', null, 'Desert Devs'), arrow(), 'turns developers across the UAE', arrow(), 'into teams that ship.');
  const stage = h('div', { class: 'stage' }, phosphor, canvas, title, copy, enter, h('div', { class: 'say-box' }, say));

  const mini = (type, items, text, none) => live(h('div', { class: 'mini' }), () => listState(items(), p => h('button', { onclick: () => c.openPost(p.id) }, h('span', { dir: 'auto' }, p.title), h('small', null, p.example ? 'Example' : text(p))), none));
  const PANELS = [
    ['Team', 'Pick a live challenge and find the people to enter it with.', h('div', { class: 'mini' }, c.challenges.slice(0, 3).map(x => h('a', { href: c.challengePage(x).path }, h('span', null, x.title), c.deadline(x)))), 'challenges', 'See the challenges'],
    ['Ship', 'Put your build in front of developers who will try it and tell you what they think.', mini('project', () => c.ranked().slice(0, 3), p => c.plural(p.voters.length, 'vote'), 'No projects yet. Yours could be first.'), 'showcase', 'Open the showcase'],
    ['Learn', 'Ask for help with a sample of where you\u2019re stuck. If it works out, buy your helper a coffee.', mini('learn', () => of('learn').filter(p => p.status === 'open').slice(0, 3), p => c.plural(p.replyCount || 0, 'reply', 'replies'), 'No open requests. Ask the first one.'), 'learn', 'Ask or help'],
    ['Meet', 'Meetups and hackathons across the UAE. Register without an account.', h('div', { class: 'mini' }, [...c.events.community, ...c.upcoming().slice(0, 1)].map(e => h('a', { href: '/events/' }, h('span', null, e.title), h('small', null, e.start ? c.fmt(e.start) : 'Date to be announced')))), 'events', 'Register for an event'],
  ];
  const panels = PANELS.map(([w, t, rows, r, cta], i) => h('section', { class: 'panel', 'aria-label': w }, h('div', { class: 'slashes', 'aria-hidden': 'true' }, PANELS.map((_, j) => h('i', { class: j <= i ? 'on' : '' }))), h('h2', { 'data-d': 60 }, w), h('p', { class: 'lead' }, t), rows, h('a', { class: 'btn', href: c.pathOf(r) }, cta)));
  const how = h('div', { class: 'how' }, panels.map((p, i) => h('div', { class: 'step' + (i ? '' : ' first') }, p)));
  /* phones: the computer keeps the top half, panels slide sideways below it */
  const row = h('div', { class: 'row-x' }), track = h('div', { class: 'track' }, row); stage.append(track);
  const mq = matchMedia('(max-width:990px)'), arrange = () => { panels.forEach((p, i) => { p.style.transform = ''; p.inert = false; (mq.matches ? row : how.children[i]).append(p); }); track.hidden = !mq.matches; lastY = -1; };
  const wrap = h('div', { class: 'dive' }, stage, h('div', { class: 'over' }, how));

  mq.addEventListener('change', arrange); c.off(() => mq.removeEventListener('change', arrange));
  /* scroll drives everything */
  const V = () => stage.offsetHeight || innerHeight, top = () => wrap.getBoundingClientRect().top + scrollY;
  let pc, gone = false, said = false, lastY = -1, atHero = true; arrange();
  import('./pc.js').then(({ createPC, loadModel }) => {
    if (gone) return; loadModel(p => load?.progress(p * .9)).catch(() => load?.kill());
    pc = createPC(canvas, { home: true, reduced: calm, onReady: ok => { load?.progress(1); if (ok) canvas.classList.add('on'); else stage.classList.add('flat'); lastY = -1; } });
    if (!pc) { stage.classList.add('flat'); load?.progress(1); return; }
    const io = new IntersectionObserver(([e]) => { e.isIntersecting ? pc.start() : pc.stop(); }); io.observe(stage); c.off(() => io.disconnect());
  }).catch(e => { console.error(e); stage.classList.add('flat'); load?.kill(); });
  const mv = e => { if (e.pointerType === 'mouse') pc?.pointer(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); }; addEventListener('pointermove', mv, { passive: true });
  const first = () => { decode(title, 70); decode(copy.firstChild, 8); }; load ? load.then(first) : first();

  const car = h('div', { class: 'car', tabindex: '0', role: 'region', 'aria-label': 'Projects, scroll sideways' });
  const strip = h('div', { class: 'strip', 'aria-hidden': 'true' }), names = [...EMIRATES, 'Any stack', 'Any level'];
  strip.append(...[0, 1, 2, 3].map(() => h('span', null, names.map(n => n + ' / ').join('')))); let sx = 0, dir = -1, py = 0;
  const lean = () => { const w = car.clientWidth; if (!w) return; for (const e of car.children) { if (!e.firstChild?.style) continue; const x = clamp((e.offsetLeft + e.offsetWidth / 2 - car.scrollLeft - w / 2) / w, -1, 1); e.firstChild.style.transform = calm ? '' : `perspective(1200px) rotateY(${(-x * 42).toFixed(1)}deg) scale(${(1 - Math.abs(x) * .26).toFixed(3)})`; } };
  car.addEventListener('scroll', lean, { passive: true });
  const step = d => { const k = car.children[0]; if (k) car.scrollBy({ left: d * (k.offsetWidth + 24), behavior: calm ? 'auto' : 'smooth' }); };

  const off = onTick(() => {
    const r = wrap.getBoundingClientRect(), v = V(), y = -r.top / v;
    if (scrollY !== py) { dir = scrollY > py ? -1 : 1; py = scrollY; }
    if (!calm) { const s = strip.getBoundingClientRect(); if (s.top < innerHeight && s.bottom > 0) { sx += dir * .9; const w = strip.scrollWidth / 4; sx = ((sx % w) - w) % w; strip.style.transform = `translate3d(${sx}px,0,0)`; } }
    document.body.classList.toggle('past', r.bottom < 80); if (y === lastY || (y > 9 && lastY > 9)) return; lastY = y; pc?.scroll(y);
    const d = clamp(y / DIVE), a = clamp(d * 1.7), e = a * a * a, P = y - HOLD;
    l1.style.transform = `translate3d(${-e * 110}%,0,0)`; l2.style.transform = `translate3d(${e * 220}%,0,0)`;
    copy.style.opacity = enter.style.opacity = 1 - clamp(d * 3.2); copy.style.transform = `translate3d(0,${d * 60}px,0)`; atHero = d < .3; copy.inert = enter.inert = !atHero; title.style.visibility = d > .75 ? 'hidden' : '';
    phosphor.style.opacity = clamp((y - 1.42) / .08);
    if (y > 1.5 && !said) { said = true; decode(say, 16); }
    const q = clamp((P + (innerWidth < 991 ? .5 : 0)) / .6), inn = clamp((y - 1.5) / .15);
    say.style.opacity = inn * (1 - q); say.style.transform = `scale(${1 - q * .2})`; say.style.filter = q > 0 && q < 1 ? `blur(${(q * .4).toFixed(2)}em)` : '';
    if (mq.matches) {
      const u = clamp(P - 1, 0, 3), n = Math.min(2, Math.floor(u)), f = clamp((u - n - .18) / .64), x = calm ? Math.round(u) : n + f * f * (3 - 2 * f);
      track.style.transform = `translate3d(0,${(1 - clamp((P + .5) / .5)) * 100}%,0)`; row.style.transform = `translate3d(${-x * 100}%,0,0)`; panels.forEach((p, i) => { p.inert = Math.round(x) !== i; });
    } else if (!calm) { const s = 1 - (1 - clamp(P)) ** 2; panels[0].style.transform = `translate3d(${(1 - s) * 110}%,0,0)`; } else panels[0].style.transform = '';
  });
  c.off(() => { gone = true; off(); removeEventListener('pointermove', mv); pc?.destroy(); load?.kill(); });

  const since = live(h('p', { class: 'since' }), () => { const n = c.lastVisit ? c.posts.filter(p => !p.example && p.createdAt > c.lastVisit && p.uid !== c.S?.user?.uid).length : 0; return n ? `${c.plural(n, 'new post')} since your last visit` : ''; });
  live(h('i'), () => { queueMicrotask(() => { fill(car, listState(c.ranked().slice(0, 8), p => h('div', { class: 'cell' }, h('article', { class: 'big-shot' }, h('button', { onclick: () => c.openPost(p.id), 'aria-label': `Open ${p.title}` }, c.cover(p)), h('footer', null, c.byline(p), c.voteBtn(p)))), 'Nothing here yet. Your project could be the first thing people see.')); lean(); requestAnimationFrame(lean); }); return ''; });
  const left = 7 - ((new Date(Date.now() + 4 * 36e5).getUTCDay() + 6) % 7);

  return [wrap, h('div', { class: 'after' },
    h('section', { class: 'weekband' }, h('div', { class: 'wrap' }, h('div', null, h('p', null, `Build of the week ${c.week.n}`), h('h2', { 'data-d': 26 }, c.build[0]), h('p', { class: 'lead' }, c.build[1], ' Use any stack, keep it small and publish before Monday.')),
      h('div', { class: 'week-side' }, h('strong', null, String(left)), h('span', null, left === 1 ? 'day left' : 'days left'), h('button', { class: 'btn dark', onclick: c.need(() => c.newPost('project', { week: c.week.key })) }, 'Publish your build')))),
    h('section', { class: 'fresh' }, h('h2', { class: 'huge', 'data-d': 45 }, 'Built here'), h('div', { class: 'strip-box' }, strip), since, car,
      h('div', { class: 'car-nav' }, h('button', { class: 'icon-btn', 'aria-label': 'Previous project', onclick: () => step(-1) }, icon('left')), h('a', { class: 'btn quiet', href: '/showcase/' }, 'All projects'), h('button', { class: 'icon-btn', 'aria-label': 'Next project', onclick: () => step(1) }, icon('right')))),
    h('section', { class: 'wrap two pulse' }, h('div', null, h('h2', { 'data-d': 26 }, 'UAE tech news'), h('ul', { class: 'nmini' }, c.news.items.slice(0, 5).map(n => h('li', null, c.extLink(n.url, n.title), h('span', null, `${n.source}, ${c.fmt(n.date)}`)))), h('a', { class: 'link', href: '/news/' }, 'All news')),
      h('div', null, h('h2', { 'data-d': 26 }, 'Where the UAE is heading'), h('ol', { class: 'aims' }, c.VISION().slice(0, 4).map(([w, n, t]) => h('li', null, h('strong', null, n), h('p', null, t, h('small', null, w))))), h('a', { class: 'link', href: '/news/' }, 'Targets and sources'))),
    h('section', { class: 'joinus' }, h('div', { class: 'wrap' }, h('h2', { class: 'huge', 'data-d': 45 }, 'Come say hello'), h('p', { class: 'lead' }, 'Six chat rooms here, and the WhatsApp group for everything in between.'), h('div', { class: 'actions' }, h('a', { class: 'btn', href: '/chat/' }, 'Open the chat'), c.extLink(c.WA, 'Join on WhatsApp', 'btn quiet'), c.extLink(c.SOCIAL[1][1], 'Join on LinkedIn', 'btn quiet'), c.extLink(c.SOCIAL[2][1], [icon('insta'), 'Follow on Instagram'], 'btn quiet')))),
    h('section', { class: 'fb', id: 'feedback' }, h('div', { class: 'wrap two' }, h('div', null, h('h2', { 'data-d': 26 }, 'What should we improve?'), h('p', { class: 'lead' }, 'Found a bug, missing something or have an idea? Tell us. It goes straight to the Desert Devs inbox.')), c.feedbackForm())))];
}
const arrow = () => { const s = icon('right'); s.classList.add('arr'); return s; };
