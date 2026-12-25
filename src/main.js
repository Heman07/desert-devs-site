import { h, fill, icon, ago, rich, toast, dialog, form, oops } from './ui.js';
import { EMIRATES } from './places.js';
import { avatar, poster } from './pix.js';
import { calm, lenis, onTick, scrollTo, jump, decode, watchDecodes, throughTube } from './motion.js';
import { homeView } from './home.js';
import { PAGES, ABOUT, PRIVACY, RULES, EMAIL, SITE, challengePage, pathOf } from './pages.js';
import { openStore, safeUrl, TIP_HOSTS } from './store.js';
import challengesData from '../data/challenges.json';
import eventsData from '../data/events.json';
import newsData from '../data/news.json';
import videosData from '../data/videos.json';

const WA = 'https://chat.whatsapp.com/Ll0UDRSw3mG0zOPTD2HfLL';
const SOCIAL = [['WhatsApp', WA], ['LinkedIn', 'https://www.linkedin.com/groups/22181000'], ['Instagram', 'https://www.instagram.com/desertdevs7/'], ['TikTok', 'https://www.tiktok.com/@desertdevs7'], ['X', 'https://x.com/desertdevs7']];
const NAV = [['challenges', 'Challenges', 'flag'], ['events', 'Events', 'cal'], ['showcase', 'Showcase', 'grid'], ['learn', 'Learn', 'learn'], ['chat', 'Chat', 'chat'], ['news', 'News', 'news'], ['builders', 'Builders', 'people']];
const ROOMS = [['general', 'General', 'Say hello, ask anything'], ['hackathons', 'Hackathons', 'Teams, rules and late nights'], ['ai', 'AI', 'Models, agents and evals'], ['mobile', 'Mobile', 'Flutter, Android and iOS'], ['web', 'Web', 'Front end to back end'], ['careers', 'Careers', 'Openings, CVs and interviews']];
const BUILDS = [
  ['Prayer-aware scheduler', 'A meeting picker that avoids prayer times in both cities.'],
  ['Heat-safe route', 'A walking route that prefers shade and indoor links.'],
  ['Arabic-first form', 'One form that feels native in Arabic and in English.'],
  ['Salik estimator', 'Show the toll cost of a drive before it starts.'],
  ['Souq price memory', 'Snap a price tag, see if it was cheaper last month.'],
  ['Receipt to VAT', 'Turn a photo of a receipt into a clean VAT line.'],
  ['Desert offline map', 'A trail map that keeps working with no signal.'],
  ['Voice notes to tasks', 'Turn a rambling voice note into a short to-do list.'],
  ['Tenancy explainer', 'Upload a lease, get the clauses that matter in plain words.'],
  ['New to the UAE', 'A first-week checklist that adapts to the emirate.'],
];
const VISION = [
            ['March 2027', 'Mira', 'The first phase of the government\u2019s personal AI assistant is planned.', 'https://www.wam.ae/en/article/c3j6wi2-uae-builds-future-through-innovation', 'WAM'],
            ['By 2028', '50%', 'of government sectors, services and operations running on agentic AI, within two years of April 2026.', 'https://gulfnews.com/business/uae-enlists-17-ai-partners-in-push-to-transform-50-of-government-operations-1.500762957', 'Gulf News'],
            ['By 2031', '19.4%', 'of GDP from the digital economy, up from 9.7% when the strategy was set in 2022.', 'https://www.khaleejtimes.com/uae/government/uae-new-digital-economy-strategy-to-double-gdp-contribution-to-19-4-in-10-years', 'Khaleej Times'],
            ['Under way', '100,000', 'coders to attract and train, with Golden Visas for top talent.', 'https://u.ae/en/about-the-uae/strategies-initiatives-and-awards/strategies-plans-and-visions/finance-and-economy/the-national-program-for-coders', 'National Program for Coders'],
            ['Planned', '5 GW', 'UAE and US AI campus in Abu Dhabi, home to the 1 GW Stargate UAE cluster.', 'https://www.thenationalnews.com/news/uae/2026/12/07/uae-could-move-ahead-in-ai-race-amid-global-data-centre-energy-shortfall-dubai-conference-told/', 'The National'],
          ];
const DAY = 864e5;
const local = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* fine */ } } };

/* ---------- state ---------- */
let S, posts = [], postsReady = false, postsError = false, challenges = challengesData, events = eventsData, news = newsData, counts = {};
const listeners = new Set();
const changed = () => listeners.forEach(f => f());
/* Re-render `el` whenever data changes, for as long as the current page is open. */
let pageOff = [];
function live(el, render) { const f = () => fill(el, render()); listeners.add(f); pageOff.push(() => listeners.delete(f)); f(); return el; }
const lastVisit = +(local.get('dd-visit') || 0);
const week = (() => { const d = new Date(Date.now() + 4 * 36e5); d.setUTCHours(0, 0, 0, 0); d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7)); const y = d.getUTCFullYear(); const n = Math.ceil(((d - Date.UTC(y, 0, 1)) / DAY + 1) / 7); return { n, y, key: `${y}-W${String(n).padStart(2, '0')}`, serial: Math.floor(d / (7 * DAY)) }; })();
const build = BUILDS[week.serial % BUILDS.length];
const fmt = (d, o) => new Date(d).toLocaleDateString('en-AE', { day: 'numeric', month: 'short', timeZone: 'Asia/Dubai', ...o });
const range = e => (e.end && e.end !== e.start ? (e.start.slice(0, 7) === e.end.slice(0, 7) ? `${+e.start.slice(8)} to ${fmt(e.end)}` : `${fmt(e.start)} to ${fmt(e.end)}`) : fmt(e.start));
const plural = (n, a, b = a + 's') => `${n} ${n === 1 ? a : b}`;
const tagsOf = s => [...new Set((s || '').split(',').map(t => t.trim().slice(0, 24)).filter(Boolean))].slice(0, 5);

/* ---------- account ---------- */
function signIn(then) {
  dialog('Join the conversation', (b, close) => {
    const done = () => { close(); then?.(); };
    if (!S.live) {
      add2(b, h('p', null, 'This is a preview, so there is no real account yet. Pick a name and try everything. What you post stays in this browser.'),
        form([{ name: 'name', label: 'Your name', required: true, max: 40, ph: 'Noura', ac: 'name' }], 'Start trying it', async v => { await S.signIn('', v.name); done(); }));
      return;
    }
    const err = h('p', { class: 'err', role: 'alert' });
    const go = kind => async e => {
      e.currentTarget.disabled = true; err.textContent = '';
      try { await S.signIn(kind); await waitUser(); done(); } catch (x) { console.error(x); err.textContent = x.code === 'auth/popup-closed-by-user' ? 'The sign-in window closed before it finished.' : 'Sign-in didn\u2019t work. Allow pop-ups for this site and try again.'; }
      for (const k of b.querySelectorAll('button')) k.disabled = false;
    };
    add2(b, h('p', null, 'You can read everything without an account. Sign in when you want to post, reply or chat.'),
      h('div', { class: 'signin' }, h('button', { class: 'btn', onclick: go('google') }, 'Continue with Google')), err,
      h('small', null, 'Other members see your name and whatever you add to your profile. Your email stays private. Please follow the ', h('a', { href: '/rules/', onclick: close }, 'community rules'), '.'));
  }, 'narrow');
}
const add2 = (el, ...k) => el.append(...k.filter(Boolean));
const waitUser = () => new Promise(r => { if (S.user) return r(); const off = S.onUser(u => { if (u) { setTimeout(() => off(), 0); r(); } }); });
const need = fn => () => (S.user ? fn() : signIn(fn));

function profile() {
  const u = S.user;
  dialog('Your profile', (b, close) => {
    add2(b, h('div', { class: 'who big' }, avatar(u.uid, 64), h('div', null, h('strong', null, u.name), h('p', null, u.weeks > 1 ? `Active ${u.weeks} weeks in a row` : 'Visit once a week to build a streak'))),
      form([
        { name: 'name', label: 'Name', required: true, max: 40, value: u.name, half: true },
        { name: 'emirate', label: 'Emirate', options: EMIRATES, value: u.emirate, half: true, hint: 'Helps people nearby find you.' },
        { name: 'skills', label: 'What you can help with', max: 160, value: (u.skills || []).join(', '), ph: 'Flutter, SQL, product design', hint: 'Separate with commas. Learners find you by these.' },
        { name: 'bio', label: 'What you\u2019re building', rows: 2, max: 300, value: u.bio },
        { name: 'link', label: 'Website or GitHub', max: 200, value: u.link, ph: 'https://' },
        { name: 'tip', label: 'Coffee link', max: 200, value: u.tip, ph: 'https://ziina.com/yourname', hint: 'People you help can use it to say thanks. Works with Ziina, Buy Me a Coffee, Ko-fi, PayPal.me and GitHub Sponsors.' },
      ], 'Save profile', async v => {
        if (v.link && !safeUrl(v.link)) throw oops('Start your website link with https://');
        if (v.tip && !safeUrl(v.tip, TIP_HOSTS)) throw oops('Use a coffee link from Ziina, Buy Me a Coffee, Ko-fi, PayPal.me or GitHub Sponsors.');
        await S.saveProfile({ ...v, skills: v.skills.split(',').map(t => t.trim().slice(0, 24)).filter(Boolean).slice(0, 8) });
        refreshCounts(); close(); toast('Profile saved');
      }),
      h('button', { class: 'link', onclick: async () => { await S.signOut(); close(); toast('Signed out'); } }, 'Sign out'));
  });
}
async function streak(u) {
  if (!u || u.lastWeek === week.serial) return;
  const weeks = u.lastWeek === week.serial - 1 ? (u.weeks || 1) + 1 : 1;
  try { await S.saveProfile({ weeks, lastWeek: week.serial }); if (weeks > 1) toast(`${weeks} weeks in a row. Welcome back.`); } catch (e) { console.error(e); }
}
async function refreshCounts() { try { counts = await S.counts(); changed(); } catch (e) { console.error(e); } }

/* ---------- posts ---------- */
const of = t => posts.filter(p => p.type === t);
const byline = p => h('div', { class: 'who' }, avatar(p.uid, 28), h('span', null, p.name), p.example ? h('span', { class: 'example' }, 'Example') : h('time', null, ago(p.createdAt)));
const tagList = t => t?.length ? h('ul', { class: 'tags' }, t.map(x => h('li', null, x))) : null;

function voteBtn(p) {
  const on = S.user && p.voters.includes(S.user.uid);
  return h('button', { class: 'vote' + (on ? ' on' : ''), 'aria-pressed': String(!!on), 'aria-label': `Upvote ${p.title}, ${plural(p.voters.length, 'vote')}`, onclick: e => { e.stopPropagation(); need(async () => { try { await S.vote(posts.find(x => x.id === p.id) || p); } catch (x) { console.error(x); toast('Your vote didn\u2019t save. Try again.'); } })(); } }, icon('up'), h('span', null, String(p.voters.length)));
}
function row(p) {
  return h('article', { class: 'row' + (p.status === 'solved' ? ' done' : '') },
    h('button', { class: 'row-open', onclick: () => openPost(p.id) }, h('h3', { dir: 'auto' }, p.title), h('p', { dir: 'auto' }, p.body)),
    h('footer', null, byline(p), tagList(p.tags), h('span', { class: 'replies' }, p.status === 'solved' ? (p.type === 'learn' ? `Solved with ${p.helperName}` : 'Team found') : plural(p.replyCount || 0, 'reply', 'replies'))));
}
const listState = (items, render, empty) => (postsError ? h('p', { class: 'empty' }, 'Posts couldn\u2019t load. Check your connection, then refresh.') : !postsReady ? h('p', { class: 'empty' }, 'Loading posts') : items.length ? items.map(render) : h('p', { class: 'empty' }, empty));

function openPost(id) {
  const first = posts.find(p => p.id === id); if (!first) return;
  dialog(first.type === 'learn' ? 'Learning request' : first.type === 'collab' ? 'Team request' : 'Project', (b, close) => {
    const top = h('div', { class: 'post' }), rep = h('div', { class: 'thread' }), tools = h('div', { class: 'post-tools' });
    let replies = []; const film = clipOf(first) && clip(clipOf(first), true);
    const draw = () => {
      const p = posts.find(x => x.id === id); if (!p) return close();
      const own = S.user?.uid === p.uid, c = challenges.challenges.find(x => x.id === p.challengeId), url = safeUrl(p.url), playing = film && film.isConnected && !film.paused;
      fill(top, byline(p), h('h3', { dir: 'auto' }, p.title), film, h('div', { class: 'prose', dir: 'auto' }, rich(p.body)), p.sample && h('pre', { class: 'sample' }, h('code', null, p.sample)), tagList(p.tags),
        c && h('p', { class: 'for' }, 'For ', h('a', { href: challengePage(c).path, onclick: close }, c.title)),
        url && h('a', { class: 'btn quiet', href: url, target: '_blank', rel: 'noopener nofollow ugc' }, 'Open project'));
      if (playing) film.play().catch(() => {}); // redrawing the post moves the video, which pauses it
      fill(tools, p.type === 'project' && voteBtn(p),
        own && p.type === 'collab' && p.status === 'open' && h('button', { class: 'btn quiet', onclick: () => act(() => S.updatePost(id, { status: 'solved' }), 'Marked as team found') }, 'I found my team'),
        !p.example && !own && S.user && h('button', { class: 'link', onclick: () => report('posts/' + id) }, 'Report'),
        (own || S.user?.admin) && h('button', { class: 'link', onclick: () => confirmDelete(async () => { await S.removePost(id); close(); }) }, 'Delete'));
      fill(rep, p.status === 'solved' && p.type === 'learn' && thanks(p, own),
        replies.map(r => h('div', { class: 'reply' }, avatar(r.uid, 32), h('div', null, h('div', { class: 'who' }, h('strong', null, r.name), r.example ? h('span', { class: 'example' }, 'Example') : h('time', null, ago(r.createdAt))), h('div', { class: 'prose', dir: 'auto' }, rich(r.text)),
          own && p.type === 'learn' && p.status === 'open' && r.uid !== p.uid && h('button', { class: 'btn small', onclick: () => act(() => S.updatePost(id, { status: 'solved', helperUid: r.uid, helperName: r.name }), `${r.name} gets the credit`) }, 'This helped me')))),
        !replies.length && p.status === 'open' && h('p', { class: 'empty' }, p.type === 'learn' ? 'Nobody has offered yet. If you know this, one paragraph is enough to start.' : p.type === 'collab' ? 'No replies yet. Say what you would bring to the team.' : 'No feedback yet. Tell them what worked and what didn\u2019t.'));
    };
    const label = { learn: 'I can help', collab: 'I\u2019m interested', project: 'Give feedback' }[first.type];
    const box = composer(label, 'Reply', async t => { await S.addReply(posts.find(x => x.id === id) || first, t); });
    add2(b, top, tools, rep, box);
    listeners.add(draw); const off = S.watchReplies(id, r => { replies = r; draw(); }); draw();
    return () => { listeners.delete(draw); off(); };
  }, 'wide');
}
function thanks(p, own) {
  const slot = h('div', { class: 'thanks' }, icon('cup'), h('div', null, h('strong', null, `${p.helperName} solved this`), h('p', null, own ? 'Happy with the help? Buy them a coffee.' : 'Good help deserves credit.')));
  if (own) S.getUser(p.helperUid).then(u => {
    const tip = safeUrl(u?.tip, TIP_HOSTS);
    slot.append(tip ? h('a', { class: 'btn', href: tip, target: '_blank', rel: 'noopener nofollow ugc' }, `Buy a coffee on ${new URL(tip).hostname.replace('www.', '')}`) : h('small', null, 'They haven\u2019t added a coffee link yet. Your thanks still counts on the helpers list.'));
  }).catch(console.error);
  return slot;
}
async function act(fn, ok) { try { await fn(); if (ok) toast(ok); } catch (e) { console.error(e); toast('That didn\u2019t save. Try again.'); } }
function confirmDelete(fn) { dialog('Delete this?', (b, close) => { add2(b, h('p', null, 'It disappears for everyone and can\u2019t be brought back.'), h('div', { class: 'form-end' }, h('button', { class: 'btn quiet', onclick: close }, 'Keep it'), h('button', { class: 'btn danger', onclick: () => { close(); act(fn, 'Deleted'); } }, 'Delete'))); }, 'narrow'); }
function report(path) { dialog('Report to moderators', (b, close) => { b.append(form([{ name: 'why', label: 'What\u2019s wrong with it?', rows: 3, max: 500, required: true }], 'Send report', async v => { await S.report(path, v.why); close(); toast('Report sent'); })); }, 'narrow'); }

function composer(ph, label, send) {
  const t = h('textarea', { rows: '1', maxlength: '1500', placeholder: ph, 'aria-label': ph, dir: 'auto' });
  const grow = () => { t.style.height = 'auto'; t.style.height = Math.min(180, t.scrollHeight) + 'px'; };
  const go = () => { const v = t.value.trim(); if (!v) return t.focus(); need(async () => { b.disabled = true; try { await send(v); t.value = ''; grow(); } catch (e) { console.error(e); toast('Not sent. Check your connection and try again.'); } b.disabled = false; t.focus(); })(); };
  const b = h('button', { class: 'btn', type: 'submit' }, label);
  t.addEventListener('input', grow);
  t.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer:fine)').matches) { e.preventDefault(); go(); } });
  return h('form', { class: 'composer', onsubmit: e => { e.preventDefault(); go(); } }, t, b);
}
function newPost(type, extra = {}) {
  const T = { learn: 'Ask to learn something', collab: 'Find a teammate', project: 'Show your project' }[type];
  dialog(T, (b, close) => {
    b.append(form([
      { name: 'title', label: { learn: 'What do you want to learn?', collab: 'Who are you looking for?', project: 'Project name' }[type], required: true, max: 100, ph: { learn: 'How do I test Riverpod providers?', collab: 'A designer for an accessibility agent', project: 'Metro Minutes' }[type] },
      { name: 'body', label: { learn: 'Where are you stuck?', collab: 'What are you building, and what do you bring?', project: 'What does it do?' }[type], required: true, rows: 3, max: 1200 },
      type === 'learn' && { name: 'sample', label: 'A sample', rows: 4, max: 3000, code: true, hint: 'Code, an error message, or a link to an example.' },
      type === 'project' && { name: 'url', label: 'Link', max: 300, ph: 'https://' },
      { name: 'tags', label: 'Topics', max: 120, ph: 'Flutter, testing', hint: 'Up to five, separated by commas.' },
    ].filter(Boolean), { learn: 'Post request', collab: 'Post request', project: 'Publish project' }[type], async v => {
      if (v.url && !safeUrl(v.url)) throw oops('Start the project link with https://');
      const p = { type, title: v.title, body: v.body, tags: tagsOf(v.tags), ...extra };
      if (v.sample) p.sample = v.sample; if (v.url) p.url = v.url;
      await S.addPost(p); close(); toast(type === 'project' ? 'Project published' : 'Request posted');
    }));
  });
}

/* ---------- pages ---------- */
const head = (title, sub, ...actions) => {
  const canvas = h('canvas', { 'aria-hidden': 'true' });
  const el = h('header', { class: 'page-head' }, h('div', { class: 'ph-copy' }, h('h1', { 'data-d': 26 }, title), sub && h('p', null, sub), actions.length ? h('div', { class: 'actions' }, actions) : null), h('div', { class: 'ph-pc' }, canvas));
  let pc, gone; const page = document.body.dataset.page, mode = ['challenges', 'events', 'showcase', 'learn', 'news', 'builders'].includes(page) ? page : page === 'feedback' ? 'chat' : 'logo';
  import('./pc.js').then(({ createPC }) => {
    if (gone) return; pc = createPC(canvas, { mode, reduced: calm, onReady: ok => ok && canvas.classList.add('on') }); if (!pc) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? pc.start() : pc.stop())); io.observe(el);
    const mv = e => pc.pointer(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); addEventListener('pointermove', mv, { passive: true });
    pageOff.push(() => { io.disconnect(); removeEventListener('pointermove', mv); pc.destroy(); });
  }).catch(console.error);
  pageOff.push(() => { gone = true; });
  return el;
};

const views = {
  home: () => homeView(ctx),

  challenges(id) {
    const one = id && challenges.challenges.find(c => c.id === id); if (id && !one) return views.missing();
    const teamBtn = h('button', { class: 'btn', onclick: need(() => newPost('collab', one ? { challengeId: one.id } : {})) }, 'Find a teammate');
    return h('div', { class: 'wrap' }, one ? head(one.title, one.summary, teamBtn, h('a', { class: 'btn quiet', href: '/challenges/' }, 'All challenges')) : head(PAGES.challenges.h1, PAGES.challenges.sub, teamBtn),
      h('div', { class: 'chal' }, (one ? [one] : challenges.challenges).map(c => {
        const box = h('form', { class: 'ask', onsubmit: e => { e.preventDefault(); const t = box.elements.t, v = t.value.trim(); if (!v) return t.focus(); need(() => act(async () => { await S.addPost({ type: 'collab', title: `Team for ${c.title}`.slice(0, 100), body: v, tags: [], challengeId: c.id }); t.value = ''; }, 'Request posted'))(); } },
          h('label', { for: 'ask-' + c.id }, 'Want to team up?'), h('textarea', { id: 'ask-' + c.id, name: 't', rows: '3', maxlength: '500', dir: 'auto', placeholder: 'I do mobile, looking for someone on the model side' }), h('button', { class: 'btn small', type: 'submit' }, 'Post request'));
        return h('article', { class: 'ch', id: c.id }, h('div', { class: 'ch-main' }, h('div', { class: 'ch-top' }, h('p', { class: 'by' }, c.by), deadline(c)), one ? h('h2', null, 'The details') : [h('h2', null, h('a', { href: challengePage(c).path }, c.title)), h('p', { class: 'lead' }, c.summary)],
          h('dl', null, [['Prize', c.prize], ['When', c.when], ['Who can enter', c.who], ['Where', c.where], ['Cost', c.cost], ['You\u2019ll need', c.needs]].map(([k, v]) => h('div', null, h('dt', null, k), h('dd', null, v)))),
          extLink(c.url, 'Go to the official page', 'btn quiet')),
          h('aside', null, box, live(h('div', { class: 'asks' }), () => { const l = of('collab').filter(p => p.challengeId === c.id && p.status === 'open'); return l.length ? [h('p', { class: 'asks-n' }, plural(l.length, 'person', 'people') + ' looking for a team'), l.slice(0, 4).map(p => h('button', { class: 'askrow', onclick: () => openPost(p.id) }, avatar(p.uid, 28), h('span', null, h('b', null, p.name, p.example && ' (example)'), h('span', { dir: 'auto' }, p.body))))] : null; })));
      })),
      h('p', { class: 'note' }, `Details checked on ${fmt(challenges.checked, { year: 'numeric' })}. Organisers can change dates, so confirm on the official page.`),
      one ? null : h('section', null, h('h2', { class: 'sec-t' }, 'All team requests'), live(h('div', { class: 'rows grid2' }), () => listState(of('collab'), row, 'No team requests yet. Post what you need and what you bring.'))));
  },

  events() {
    return h('div', { class: 'wrap' }, head(PAGES.events.h1, PAGES.events.sub),
      h('div', { class: 'evs' }, events.community.map(e => h('article', { class: 'ev ' + e.kind }, h('div', { class: 'ev-date' }, e.start ? dateBox(e) : h('strong', null, 'Date to be announced')), h('div', null, h('h2', null, e.title), h('p', { class: 'lead' }, e.summary), h('p', { class: 'meta' }, e.where, h('br'), `Entry: ${e.cost.toLowerCase()}`),
        e.registration !== 'closed' ? h('div', { class: 'actions' }, h('button', { class: 'btn', onclick: () => register(e) }, e.registration === 'interest' ? 'Register interest' : 'Register'),
          live(h('span', null), () => S?.user?.admin ? h('button', { class: 'link', onclick: () => exportRegs(e) }, 'Download registrations') : null)) : h('p', { class: 'meta' }, 'Registration is closed'))))),
      h('section', null, h('h2', { class: 'sec-t' }, 'Tech events around the UAE'), h('ul', { class: 'evlist' }, upcoming().map(e => h('li', null, dateBox(e), h('div', null, h('strong', null, e.title), h('span', null, `${e.city}, ${range(e)}`)), h('div', { class: 'ev-links' }, h('a', { class: 'link', target: '_blank', rel: 'noopener', href: gcal(e) }, 'Add to calendar'), extLink(e.url, 'Details', 'link'))))),
        h('p', { class: 'note' }, 'Run by other organisers. Confirm dates and tickets with them.')));
  },

  showcase() {
    let mode = 'top'; const out = h('div', { class: 'shots' });
    const seg = segment([['top', 'Most voted'], ['new', 'Newest'], ['week', 'Build of the week']], mode, v => { mode = v; draw(); });
    const draw = () => fill(out, listState(mode === 'new' ? of('project') : mode === 'week' ? ranked().filter(p => p.week === week.key) : ranked(), shot, mode === 'week' ? `Nobody has published ${build[0]} yet. You have until Monday.` : 'No projects yet. Publish yours, even if it\u2019s rough.'));
    listeners.add(draw); pageOff.push(() => listeners.delete(draw)); draw();
    return h('div', { class: 'wrap' }, head(PAGES.showcase.h1, PAGES.showcase.sub, h('button', { class: 'btn', onclick: need(() => newPost('project')) }, 'Show your project')), seg, out);
  },

  learn() {
    let mode = 'open', q = ''; const out = h('div', { class: 'rows' });
    const seg = segment([['open', 'Needs help'], ['solved', 'Solved']], mode, v => { mode = v; draw(); });
    const find = h('input', { type: 'search', placeholder: 'Search topics', 'aria-label': 'Search topics', oninput: e => { q = e.target.value.toLowerCase(); draw(); } });
    const draw = () => fill(out, listState(of('learn').filter(p => p.status === mode && (p.title + p.body + p.tags.join(' ')).toLowerCase().includes(q)), row, q ? 'Nothing matches that search.' : mode === 'open' ? 'Nobody is waiting for help. Ask something you\u2019ve been putting off.' : 'Nothing solved yet.'));
    listeners.add(draw); pageOff.push(() => listeners.delete(draw)); draw();
    return h('div', { class: 'wrap' }, head(PAGES.learn.h1, PAGES.learn.sub, h('button', { class: 'btn', onclick: need(() => newPost('learn')) }, 'Ask to learn')),
      h('div', { class: 'learn' }, h('div', null, h('div', { class: 'bar' }, seg, find), out),
        h('aside', null, h('ol', { class: 'steps' }, [['Ask', 'Post the topic with a sample.'], ['Connect', 'A helper replies and you work it out together.'], ['Thank them', 'Mark the reply that helped, then buy a coffee if you like.']].map(([a, b]) => h('li', null, h('strong', null, a), h('span', null, b)))),
          h('h2', { class: 'sec-t' }, 'Top helpers'), live(h('ul', { class: 'helpers' }), () => { const m = {}; of('learn').forEach(p => { if (p.status === 'solved' && p.helperUid) (m[p.helperUid] ||= { n: 0, name: p.helperName }).n++; }); const l = Object.entries(m).sort((a, b) => b[1].n - a[1].n).slice(0, 5); return l.length ? l.map(([u, x]) => h('li', null, avatar(u, 32), h('span', null, x.name), h('b', null, plural(x.n, 'thank you', 'thank yous')))) : h('li', { class: 'empty' }, 'The first person to solve a request leads this list.'); }))));
  },

  chat() {
    let room = local.get('dd-room') || 'general', off = null; if (!ROOMS.some(r => r[0] === room)) room = 'general';
    const log = h('div', { class: 'log', role: 'log', tabindex: '0', 'aria-label': 'Messages' }), title = h('div', { class: 'room-t' }), rooms = h('nav', { class: 'rooms', 'aria-label': 'Rooms' });
    const open = r => {
      room = r; local.set('dd-room', r); off?.(); const R = ROOMS.find(x => x[0] === r);
      fill(title, h('h1', null, R[1]), h('p', null, R[2], '. ', h('a', { href: '/rules/' }, 'Community rules')));
      fill(rooms, ROOMS.map(x => h('button', { 'aria-current': x[0] === r ? 'true' : null, onclick: () => open(x[0]) }, x[1])));
      fill(log, h('p', { class: 'empty' }, 'Loading messages'));
      let first = true;
      off = S.watchRoom(r, (ms, e) => {
        const stick = first || log.scrollHeight - log.scrollTop - log.clientHeight < 90; first = false;
        let prev = null, day = '';
        fill(log, e ? h('p', { class: 'empty' }, 'Messages couldn\u2019t load. Check your connection, then refresh.') : !ms.length ? h('p', { class: 'empty' }, `It\u2019s quiet in ${R[1]}. Say hello and tell people what you\u2019re working on.`) : ms.map(m => {
          const d = fmt(m.createdAt, { weekday: 'long' }), sep = d !== day && h('p', { class: 'daysep' }, d); day = d;
          const same = !sep && prev && prev.uid === m.uid && m.createdAt - prev.createdAt < 3e5; prev = m;
          const mod = S.user && (S.user.uid === m.uid || S.user.admin);
          return [sep, h('div', { class: 'msg' + (same ? ' same' : '') + (S.user?.uid === m.uid ? ' me' : '') }, same ? h('span') : avatar(m.uid, 36), h('div', null, !same && h('div', { class: 'who' }, h('strong', null, m.name), m.example ? h('span', { class: 'example' }, 'Example') : h('time', null, new Date(m.createdAt).toLocaleTimeString('en-AE', { hour: 'numeric', minute: '2-digit' }))), h('div', { class: 'prose', dir: 'auto' }, rich(m.text))),
            !m.example && S.user && h('button', { class: 'icon-btn', 'aria-label': mod ? 'Delete message' : 'Report message', onclick: () => (mod ? confirmDelete(() => S.removeMessage(r, m.id)) : report(`rooms/${r}/messages/${m.id}`)) }, icon(mod ? 'trash' : 'report')))];
        }));
        if (stick) log.scrollTop = log.scrollHeight;
      });
    };
    open(room); pageOff.push(() => off?.());
    return h('div', { class: 'chat' }, rooms, h('section', null, title, log, composer('Write a message', 'Send', t => S.send(room, t))));
  },

  news() {
    const [a, ...rest] = news.items;
    return h('div', { class: 'wrap' }, head(PAGES.news.h1, `${PAGES.news.sub} Updated ${fmt(news.updated)}.`),
      h('div', { class: 'newsgrid' }, h('div', null, h('article', { class: 'lead-news' }, h('span', { class: 'src' }, `${a.source}, ${fmt(a.date)}`), h('h2', null, extLink(a.url, a.title)), a.summary && h('p', null, a.summary)), h('ul', { class: 'newslist' }, rest.map(n => h('li', null, h('h3', null, extLink(n.url, n.title)), h('span', { class: 'src' }, `${n.source}, ${fmt(n.date)}`))))),
        h('aside', { class: 'vision' }, h('h2', null, 'Where the country is heading'), h('p', null, 'The targets worth building towards.'),
          h('ol', null, VISION.map(([w, n, t, u, s]) => h('li', null, h('span', { class: 'src' }, w), h('strong', null, n), h('p', null, t), extLink(u, s, 'link')))))));
  },

  builders() {
    const out = h('div', { class: 'people' }); let all = null, q = '';
    const sel = h('select', { 'aria-label': 'Emirate', onchange: e => { builderFilter = e.target.value; draw(); } }, h('option', { value: '' }, 'All emirates'), EMIRATES.map(e => h('option', { value: e, selected: e === builderFilter }, e)));
    const draw = () => { const l = (all || []).filter(u => (!builderFilter || u.emirate === builderFilter) && (u.name + (u.skills || []).join(' ') + (u.bio || '')).toLowerCase().includes(q));
      fill(out, !all ? h('p', { class: 'empty' }, 'Loading builders') : l.length ? l.map(u => h('article', { class: 'person tilt' }, avatar(u.uid, 56), h('div', null, h('h3', null, u.name), u.emirate && h('p', { class: 'meta' }, u.emirate), u.bio && h('p', { dir: 'auto' }, u.bio), tagList(u.skills), safeUrl(u.link) && extLink(u.link, new URL(u.link).hostname.replace('www.', ''), 'link')))) : h('p', { class: 'empty' }, q ? 'Nobody matches that search.' : builderFilter ? `No builders in ${builderFilter} yet. Set your emirate and be the first.` : 'No builders yet. Add your profile and be the first.')); };
    const load = () => S.users().then(u => { all = u; draw(); }, e => { console.error(e); all = []; draw(); });
    load(); draw(); listeners.add(load); pageOff.push(() => { listeners.delete(load); builderFilter = ''; });
    return h('div', { class: 'wrap' }, head(PAGES.builders.h1, PAGES.builders.sub, h('button', { class: 'btn', onclick: need(profile) }, 'Edit your profile')), h('div', { class: 'bar' }, sel, h('input', { type: 'search', placeholder: 'Search a skill or name', 'aria-label': 'Search a skill or name', oninput: e => { q = e.target.value.toLowerCase(); draw(); } })), out);
  },

  about: () => h('div', { class: 'wrap' }, head(PAGES.about.h1, PAGES.about.sub, h('button', { class: 'btn', onclick: () => (S.user ? go('chat') : signIn(() => profile())) }, 'Join the community'), extLink(SOCIAL[2][1], 'Follow on Instagram', 'btn quiet')), prose(ABOUT)),
  rules: () => h('div', { class: 'wrap' }, head(PAGES.rules.h1, PAGES.rules.sub), prose(RULES)),
  privacy: () => h('div', { class: 'wrap' }, head(PAGES.privacy.h1, PAGES.privacy.sub), prose(PRIVACY)),
  missing: () => h('div', { class: 'wrap' }, head('Page not found', 'The link may be old, or the page may have moved.', h('a', { class: 'btn', href: '/' }, 'Go to the home page'), h('a', { class: 'btn quiet', href: '/events/' }, 'See events'))),
  feedback() {
    const inbox = h('div', null);
    const show = () => { if (!S.user?.admin || inbox.firstChild) return; inbox.append(adminList('Feedback inbox', 'feedback', f => [h('strong', null, f.kind), h('div', { class: 'prose', dir: 'auto' }, f.text), h('p', { class: 'meta' }, [f.email, f.page, ago(f.createdAt)].filter(Boolean).join(', '))]), adminList('Reported posts', 'reports', r => [h('strong', null, r.path), h('div', { class: 'prose', dir: 'auto' }, r.why), h('p', { class: 'meta' }, ago(r.createdAt))])); };
    listeners.add(show); pageOff.push(() => listeners.delete(show)); show();
    return h('div', { class: 'wrap' }, head(PAGES.feedback.h1, PAGES.feedback.sub), h('div', { class: 'fb-page' }, feedbackForm()), inbox);
  },
};
const prose = l => h('div', { class: 'qa' }, l.map(([q, a]) => h('section', null, h('h2', null, q), h('p', null, a))));
function feedbackForm() {
  const box = h('div', { class: 'fb-form' });
  const draw = () => fill(box, form([
    { name: 'kind', label: 'What is it?', options: ['An idea', 'Something is broken', 'Something I like', 'Something else'], required: true, half: true },
    { name: 'email', label: 'Your email', type: 'email', max: 120, ac: 'email', half: true, ph: 'If you\u2019d like a reply' },
    { name: 'text', label: 'Your feedback', rows: 5, max: 1500, required: true },
  ], 'Send feedback', async v => {
    if (!v.email) delete v.email;
    await S.feedback({ ...v, page: (lastPage || location.pathname).slice(0, 100) });
    fill(box, h('div', { class: 'okay' }, h('h3', null, S.live ? 'Thank you. We got it.' : 'Preview feedback saved'), h('p', null, S.live ? 'It\u2019s on its way to the Desert Devs inbox.' : 'It stays in this browser and reaches nobody.'), h('button', { class: 'btn quiet', onclick: draw }, 'Send another')));
  }));
  draw(); return box;
}
function adminList(title, name, render) {
  const out = h('div', { class: 'rows' }, h('p', { class: 'empty' }, 'Loading'));
  const load = () => S.inbox(name).then(l => fill(out, l.length ? l.map(x => h('article', { class: 'row' }, render(x), h('button', { class: 'link', onclick: () => confirmDelete(async () => { await S.removeInbox(name, x.id); load(); }) }, 'Delete'))) : h('p', { class: 'empty' }, 'Nothing here yet.')), e => { console.error(e); fill(out, h('p', { class: 'empty' }, 'This list couldn\u2019t load. Refresh to try again.')); });
  load(); return h('section', null, h('h2', { class: 'sec-t' }, title), out);
}
let builderFilter = '', lastPage = '';
const ranked = () => of('project').sort((a, b) => b.voters.length - a.voters.length || b.createdAt - a.createdAt);
const upcoming = () => events.around.filter(e => new Date(e.end + 'T23:59:59+04:00') > Date.now()).sort((a, b) => a.start.localeCompare(b.start));
const extLink = (u, t, c) => { const s = safeUrl(u); return s ? h('a', { href: s, target: '_blank', rel: 'noopener', class: c }, t) : h('span', null, t); };
const dateBox = e => h('time', { class: 'date', datetime: e.start }, h('b', null, String(+e.start.slice(8))), h('span', null, new Date(e.start).toLocaleDateString('en-AE', { month: 'short' })));
const gcal = e => `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(e.title)}&dates=${e.start.replace(/-/g, '')}/${new Date(new Date(e.end) - 0 + DAY).toISOString().slice(0, 10).replace(/-/g, '')}&location=${encodeURIComponent(e.city + ', UAE')}&details=${encodeURIComponent(e.url)}`;
function deadline(c) {
  if (c.closes) { const d = Math.ceil((new Date(c.closes) - Date.now()) / DAY); return d <= 0 ? h('span', { class: 'dl' }, 'Closed') : h('span', { class: 'dl' + (d <= 14 ? ' hot' : '') }, h('b', null, String(d)), d === 1 ? ' day left' : ' days left'); }
  return h('span', { class: 'dl' }, c.label || 'Open now');
}
// Projects with a clip in data/videos.json show it on their card and in full when opened. Clips are matched by the project link.
const clipOf = p => p.type === 'project' && p.url && videosData.videos.find(v => p.url.replace(/\/+$/, '') === v.url);
const clipSeen = 'IntersectionObserver' in window && new IntersectionObserver(es => es.forEach(({ isIntersecting: on, target: v }) => { if (on) v.play().catch(() => {}); else { v.pause(); if (!v.isConnected) clipSeen.unobserve(v); } }), { threshold: .4 });
const clip = (c, full) => { const v = h('video', { class: full ? 'clip-full' : 'clip', src: c.video, poster: c.poster, preload: 'none', playsinline: '', loop: '', width: 1280, height: 720 }); v.muted = true; if (full) { v.controls = true; v.setAttribute('aria-label', c.alt); } else { v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1; } if (!calm && clipSeen) clipSeen.observe(v); return v; };
const cover = p => { const c = clipOf(p); return h('span', { class: 'cover' }, c ? clip(c) : [poster(p.title), h('span', { class: 'cover-t', 'aria-hidden': 'true' }, p.title)]); };
const shot = p => h('article', { class: 'shot tilt' }, h('button', { class: 'shot-open', onclick: () => openPost(p.id), 'aria-label': `Open ${p.title}` }, cover(p)), h('div', { class: 'shot-b' }, h('div', null, h('h3', { dir: 'auto' }, p.title), h('p', { dir: 'auto' }, p.body)), voteBtn(p)), h('footer', null, byline(p), tagList(p.tags)));
function segment(opts, val, cb) { const el = h('div', { class: 'seg', role: 'group' }); const draw = () => fill(el, opts.map(([v, l]) => h('button', { 'aria-pressed': String(v === val), onclick: () => { val = v; draw(); cb(v); } }, l))); draw(); return el; }

function register(e) {
  const interest = e.registration === 'interest';
  dialog(e.title, (b, close) => {
    const u = S.user;
    b.append(h('p', null, interest ? 'The date isn\u2019t set yet. Leave your details and we\u2019ll email you before registration opens to everyone.' : `${range(e)}, ${e.where}`),
      form([
        { name: 'name', label: 'Full name', required: true, max: 80, value: u?.name, ac: 'name', half: true },
        { name: 'email', label: 'Email', type: 'email', required: true, max: 120, ac: 'email', half: true },
        { name: 'emirate', label: 'Emirate', options: EMIRATES, value: u?.emirate, half: true, required: true },
        { name: 'role', label: 'What you do', options: ['Developer', 'Designer', 'Product or business', 'Student', 'Other'], half: true, required: true },
        e.kind === 'hackathon' && { name: 'level', label: 'Experience', options: ['Just starting', '1 to 3 years', '4 to 7 years', '8 years or more'], half: true },
        e.kind === 'hackathon' && { name: 'team', label: 'Team', options: ['I have a full team', 'I have some of a team', 'Match me with a team'], half: true },
        { name: 'link', label: 'GitHub or LinkedIn', max: 200, ph: 'https://' },
        { name: 'notes', label: e.kind === 'hackathon' ? 'Anything we should plan for?' : 'Want to give a short demo? Tell us what', rows: 2, max: 600 },
      ].filter(Boolean), interest ? 'Register interest' : 'Register', async v => {
        if (v.link && !safeUrl(v.link)) throw oops('Start your link with https://');
        for (const k in v) if (!v[k]) delete v[k];
        await S.register({ ...v, eventId: e.id });
        fill(b, h('div', { class: 'okay' }, avatar(v.email, 64), h('h3', null, S.live ? `You\u2019re on the list, ${v.name.split(' ')[0]}` : 'Preview registration saved'), h('p', null, S.live ? `We\u2019ll write to ${v.email} when there\u2019s news.` : 'It stays in this browser and reaches nobody. Real registrations start once the site is connected.'), h('div', { class: 'actions' }, extLink(WA, 'Join the WhatsApp group', 'btn'), h('button', { class: 'btn quiet', onclick: close }, 'Done'))));
      }), h('small', null, 'We use these details only to run this event. Only organisers can see them.'));
  });
}
async function exportRegs(e) {
  await act(async () => {
    const r = await S.registrations(e.id); if (!r.length) return toast('No registrations yet');
    const cols = ['name', 'email', 'emirate', 'role', 'level', 'team', 'link', 'notes'];
    const cell = v => { v = String(v ?? ''); if (/^[=+\-@\t]/.test(v)) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; };
    const a = h('a', { href: URL.createObjectURL(new Blob(['\ufeff' + [cols.join(','), ...r.map(x => cols.map(c => cell(x[c])).join(','))].join('\n')], { type: 'text/csv' })), download: e.id + '.csv' }); a.click();
  });
}

/* ---------- shell ---------- */
const go = r => navigate(pathOf(r));
function navigate(path) { if (path === location.pathname) return scrollTo(0); lastPage = location.pathname; history.pushState(null, '', path); route(); }
addEventListener('click', e => {
  const a = e.target.closest?.('a[href^="/"]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target) return;
  e.preventDefault(); navigate(a.getAttribute('href'));
});
const nav = h('nav', { class: 'nav', 'aria-label': 'Main' }), tabs = h('nav', { class: 'tabs', 'aria-label': 'Main' }), acct = h('div', { class: 'acct' }), main = h('main', { id: 'main', tabindex: '-1' }), banner = h('div', { class: 'banner', hidden: true });
function shell() {
  const foot = h('footer', { class: 'foot' }, h('div', { class: 'wrap' },
    h('div', null, h('strong', null, 'Desert Devs'), h('p', null, 'The developer community for the UAE.'), extLink(SOCIAL[2][1], [icon('insta'), '@desertdevs7 on Instagram'], 'insta'), h('p', null, h('a', { href: '/feedback/' }, 'Send feedback'))),
    h('ul', null, SOCIAL.map(([n, u]) => h('li', null, extLink(u, n)))),
    h('ul', null, NAV.map(([r, n]) => h('li', null, h('a', { href: pathOf(r) }, n))), [['about', 'About'], ['rules', 'Rules'], ['feedback', 'Feedback'], ['privacy', 'Privacy']].map(([r, n]) => h('li', null, h('a', { href: pathOf(r) }, n))))));
  const app = document.getElementById('app'); app.textContent = '';
  app.append(h('a', { class: 'skip', href: '#main', onclick: e => { e.preventDefault(); main.focus(); } }, 'Skip to content'), h('header', { class: 'top' }, h('a', { class: 'brand', href: '/' }, h('img', { src: LOGO, alt: '', width: 34, height: 34 }), h('b', null, 'Desert Devs'), h('small', null, 'The UAE\u2019s', h('br'), 'developer community')), nav, acct), banner, main, foot, tabs);
}
const LOGO = '/assets/logo.png';
const ctx = { get S() { return S; }, get posts() { return posts; }, get challenges() { return challenges.challenges; }, get events() { return events; }, get news() { return news; }, live: (...a) => live(...a), off: f => pageOff.push(f), listState: (...a) => listState(...a), of, week, build, lastVisit, SOCIAL, WA, need, newPost, signIn, profile, openPost, go: r => go(r), cover: p => cover(p), voteBtn: p => voteBtn(p), byline: p => byline(p), ranked: () => ranked(), upcoming: () => upcoming(), dateBox: e => dateBox(e), deadline: c => deadline(c), extLink: (...a) => extLink(...a), fmt, plural, VISION: () => VISION, feedbackForm: () => feedbackForm(), pathOf, challengePage };
let shown = false;
function route() { if (!shown) { shown = true; return render(); } throughTube(render); }
/* Old links used #events. Send them to the real address. */
function fixHash() { const r = location.hash.match(/^#\/?(\w+)$/)?.[1]; if (r && PAGES[r]) history.replaceState(null, '', pathOf(r)); }
function setMeta(p) {
  document.title = p.title; const url = SITE + p.path;
  document.querySelector('meta[name=description]')?.setAttribute('content', p.desc); document.querySelector('link[rel=canonical]')?.setAttribute('href', url);
  for (const [k, v] of [['og:title', p.title], ['og:description', p.desc], ['og:url', url]]) document.querySelector(`meta[property="${k}"]`)?.setAttribute('content', v);
}
function render() {
  const [r = 'home', id] = location.pathname.replace(/index\.html$/, '').split('/').filter(Boolean), v = PAGES[r] && (!id || r === 'challenges') ? r : 'missing';
  pageOff.forEach(f => f()); pageOff = [];
  document.body.dataset.page = v;
  const link = ([k, n, i]) => h('a', { href: pathOf(k), 'aria-current': k === v ? 'page' : null }, icon(i), h('span', null, n));
  fill(nav, NAV.map(link));
  fill(tabs, [['home', 'Home', 'home'], NAV[0], NAV[3], NAV[4]].map(link), h('button', { 'aria-current': ['events', 'showcase', 'news', 'builders', 'about', 'rules', 'feedback'].includes(v) ? 'page' : null, onclick: () => dialog('More', (b, close) => { b.append(h('div', { class: 'more' }, [NAV[1], NAV[2], NAV[5], NAV[6]].map(n => { const a = link(n); a.addEventListener('click', close); return a; }), [['about', 'About'], ['rules', 'Community rules'], ['feedback', 'Send feedback']].map(([r, n]) => h('a', { href: pathOf(r), onclick: close }, icon(r === 'about' ? 'people' : 'chat'), n)), extLink(SOCIAL[2][1], [icon('insta'), 'Instagram']), extLink(WA, [icon('reply'), 'WhatsApp group']))); }, 'narrow') }, icon('menu'), h('span', null, 'More')));
  fill(main, views[v](id)); jump(); if (v !== 'chat') pageOff.push(watchDecodes(main));
  const c = id && challenges.challenges.find(x => x.id === id);
  if (v === 'missing' || (id && !c)) document.title = 'Page not found | Desert Devs'; else setMeta(c ? challengePage(c) : PAGES[v]);
}
const fresh = async (u, fallback, ok) => { try { const r = await fetch(u, { cache: 'no-cache' }); const j = r.ok && await r.json(); return ok(j) ? j : fallback; } catch { return fallback; } };

(async () => {
  history.scrollRestoration = 'manual'; fixHash();
  const [cfg, c, e, n] = await Promise.all([fresh('/config.json', {}, x => x), fresh('/data/challenges.json', challengesData, x => x?.challenges), fresh('/data/events.json', eventsData, x => x?.community), fresh('/data/news.json', newsData, x => x?.items?.length)]);
  challenges = c; events = e; news = n;
  try { S = await openStore(cfg); } catch (x) { console.error(x); S = await openStore({}); }
  if (!S.live) { banner.hidden = false; banner.title = 'Posts stay in this browser'; fill(banner, 'Preview'); }
  shell(); let was;
  S.onUser(u => {
    fill(acct, u ? h('button', { class: 'me-btn', onclick: profile, 'aria-label': 'Your profile' }, avatar(u.uid, 34)) : h('button', { class: 'btn small', onclick: () => signIn() }, 'Sign in'));
    if (u && u.uid !== was) { was = u.uid; streak(u); } if (!u) was = null; changed();
  });
  S.watchPosts((p, err) => { posts = p; postsReady = true; postsError = !!err; changed(); });
  refreshCounts();
  addEventListener('popstate', route); addEventListener('hashchange', () => { if (location.hash) { const b = location.pathname; fixHash(); if (location.pathname !== b) route(); } }); route();
  addEventListener('pagehide', () => local.set('dd-visit', String(Date.now())));
})();
