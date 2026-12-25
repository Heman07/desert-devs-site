// Writes one real HTML page per section, plus sitemap.xml, llms.txt and 404.html, from data/ and src/pages.js.
// Run after changing data or copy: node scripts/prerender.mjs. The app takes over the page once it loads.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { SITE, EMAIL, PAGES, ABOUT, PRIVACY, RULES, challengePage } from '../src/pages.js';
const json = async f => JSON.parse(await readFile(f, 'utf8'));
const [{ challenges, checked }, events, news] = await Promise.all(['data/challenges.json', 'data/events.json', 'data/news.json'].map(json));
const ver = async f => createHash('sha256').update(await readFile(f)).digest('hex').slice(0, 10);
const JS = '/assets/main.js?v=' + await ver('assets/main.js'), CSS = '/assets/style.css?v=' + await ver('assets/style.css');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const https = u => (/^https:\/\//.test(u) ? esc(u) : '#');
const day = (d, o = {}) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Dubai', ...o });
const span = e => (e.end && e.end !== e.start ? `${day(e.start)} to ${day(e.end)}` : day(e.start));
const WA = 'https://chat.whatsapp.com/Ll0UDRSw3mG0zOPTD2HfLL', IG = 'https://www.instagram.com/desertdevs7/';
const SOCIAL = [['WhatsApp', WA], ['LinkedIn', 'https://www.linkedin.com/groups/22181000'], ['Instagram', IG], ['TikTok', 'https://www.tiktok.com/@desertdevs7'], ['X', 'https://x.com/desertdevs7']];
const NAV = ['challenges', 'events', 'showcase', 'learn', 'chat', 'news', 'builders'].map(k => PAGES[k]);
const today = new Date(Date.now() + 4 * 36e5).toISOString().slice(0, 10), around = events.around.filter(e => (e.end || e.start) >= today).sort((a, b) => a.start.localeCompare(b.start));
const ext = (u, t, c = '') => `<a href="${https(u)}" target="_blank" rel="noopener"${c && ` class="${c}"`}>${esc(t)}</a>`;
const a = (p, t, c = '') => `<a href="${p}"${c && ` class="${c}"`}>${esc(t)}</a>`;

/* ---------- page bodies ---------- */
const head = (p, extra = '') => `<header class="page-head"><div class="ph-copy"><h1>${esc(p.h1)}</h1><p>${esc(p.sub || '')}</p>${extra}</div><div class="ph-pc"></div></header>`;
const wrap = (...x) => `<div class="wrap">${x.join('')}</div>`;
const facts = c => `<dl>${[['Prize', c.prize], ['When', c.when], ['Who can enter', c.who], ['Where', c.where], ['Cost', c.cost], ['You’ll need', c.needs]].map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
const chal = (c, one) => `<article class="ch" id="${esc(c.id)}"><div class="ch-main"><div class="ch-top"><p class="by">${esc(c.by)}</p></div>${one ? '<h2>The details</h2>' : `<h2>${a(challengePage(c).path, c.title)}</h2><p class="lead">${esc(c.summary)}</p>`}${facts(c)}${ext(c.url, 'Go to the official page', 'btn quiet')}</div></article>`;
const checkedNote = `<p class="note">Details checked on ${day(checked)}. Organisers can change dates, so confirm on the official page.</p>`;
const evList = `<ul class="evlist">${around.map(e => `<li><div><strong>${esc(e.title)}</strong><span>${esc(e.city)}, ${span(e)}</span></div><div class="ev-links">${ext(e.url, 'Details', 'link')}</div></li>`).join('')}</ul>`;
const ours = `<div class="evs">${events.community.map(e => `<article class="ev ${esc(e.kind)}"><div class="ev-date"><strong>${e.start ? span(e) : 'Date to be announced'}</strong></div><div><h2>${esc(e.title)}</h2><p class="lead">${esc(e.summary)}</p><p class="meta">${esc(e.where)}<br>Entry: ${esc(e.cost.toLowerCase())}</p></div></article>`).join('')}</div>`;
const newsItem = n => `<li><h3>${ext(n.url, n.title)}</h3><span class="src">${esc(n.source)}, ${day(n.date)}</span></li>`;
const qa = l => `<div class="qa">${l.map(([q, t]) => `<section><h2>${esc(q)}</h2><p>${esc(t)}</p></section>`).join('')}</div>`;
const loading = t => `<p class="empty">${esc(t)}</p>`;
const BODY = {
  home: () => `<div class="dive"><div class="stage"><h1 class="hero-t"><span>Desert</span> <span>Devs</span></h1><div class="hero-c"><p>The developer community for the UAE. Find teammates, learn from someone nearby and show what you shipped.</p><div class="actions">${a('/about/', 'About the community', 'btn')}${a('/challenges/', 'See open challenges', 'btn quiet')}</div></div></div></div>
<div class="after"><section class="wrap two pulse"><div><h2>Hackathons and challenges</h2><ul class="nmini">${challenges.map(c => `<li>${a(challengePage(c).path, c.title)}<span>${esc(c.prize)}</span></li>`).join('')}</ul>${a('/challenges/', 'All UAE challenges', 'link')}</div><div><h2>Tech events in the UAE</h2><ul class="nmini">${around.slice(0, 5).map(e => `<li>${ext(e.url, e.title)}<span>${esc(e.city)}, ${span(e)}</span></li>`).join('')}</ul>${a('/events/', 'All meetups and events', 'link')}</div></section>
<section class="wrap two pulse"><div><h2>UAE tech news</h2><ul class="nmini">${news.items.slice(0, 5).map(n => `<li>${ext(n.url, n.title)}<span>${esc(n.source)}, ${day(n.date)}</span></li>`).join('')}</ul>${a('/news/', 'All news', 'link')}</div><div><h2>Take part</h2><p class="lead">${a('/learn/', 'Get help with code')}, ${a('/showcase/', 'show your project')}, ${a('/builders/', 'find developers near you')} or ${a('/chat/', 'join the chat')}. ${esc(ABOUT[0][1])}</p></div></section></div>`,
  challenges: () => wrap(head(PAGES.challenges), `<div class="chal">${challenges.map(c => chal(c)).join('')}</div>`, checkedNote),
  events: () => wrap(head(PAGES.events), ours, `<section><h2 class="sec-t">Tech events around the UAE</h2>${evList}<p class="note">Run by other organisers. Confirm dates and tickets with them.</p></section>`),
  showcase: () => wrap(head(PAGES.showcase), loading('Loading projects')),
  learn: () => wrap(head(PAGES.learn), `<ol class="steps"><li><strong>Ask</strong><span>Post the topic with a sample.</span></li><li><strong>Connect</strong><span>A helper replies and you work it out together.</span></li><li><strong>Thank them</strong><span>Mark the reply that helped, then buy a coffee if you like.</span></li></ol>`),
  chat: () => wrap(head(PAGES.chat), loading('Loading messages')),
  news: () => { const [n, ...rest] = news.items; return wrap(head(PAGES.news), `<div class="newsgrid"><div><article class="lead-news"><span class="src">${esc(n.source)}, ${day(n.date)}</span><h2>${ext(n.url, n.title)}</h2>${n.summary ? `<p>${esc(n.summary)}</p>` : ''}</article><ul class="newslist">${rest.map(newsItem).join('')}</ul></div></div>`); },
  builders: () => wrap(head(PAGES.builders), loading('Loading builders')),
  about: () => wrap(head(PAGES.about, `<div class="actions">${ext(WA, 'Join on WhatsApp', 'btn')}${ext(IG, 'Follow on Instagram', 'btn quiet')}</div>`), qa(ABOUT)),
  feedback: () => wrap(head(PAGES.feedback), `<p class="lead">You can also write to <a href="mailto:${EMAIL}">${EMAIL}</a>.</p>`),
  rules: () => wrap(head(PAGES.rules), qa(RULES)),
  privacy: () => wrap(head(PAGES.privacy), qa(PRIVACY)),
};

/* ---------- structured data ---------- */
const org = { '@type': 'Organization', '@id': SITE + '/#org', name: 'Desert Devs', url: SITE + '/', logo: SITE + '/assets/logo.png', email: EMAIL, description: PAGES.home.desc, areaServed: { '@type': 'Country', name: 'United Arab Emirates' }, sameAs: SOCIAL.slice(1).map(s => s[1]) };
const crumbs = (...l) => ({ '@type': 'BreadcrumbList', itemListElement: [['Desert Devs', '/'], ...l].map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + p })) });
const evLd = e => ({ '@type': 'Event', name: e.title, startDate: e.start, endDate: e.end || e.start, eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode', location: { '@type': 'Place', name: e.where || e.city, address: { '@type': 'PostalAddress', addressLocality: e.city || 'Dubai', addressCountry: 'AE' } }, url: e.url || SITE + '/events/' });
const LD = {
  home: [org, { '@type': 'WebSite', '@id': SITE + '/#site', url: SITE + '/', name: 'Desert Devs', inLanguage: 'en', publisher: { '@id': SITE + '/#org' } }],
  challenges: [{ '@type': 'ItemList', name: PAGES.challenges.h1, itemListElement: challenges.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.title, url: SITE + challengePage(c).path })) }],
  events: [...events.community.filter(e => e.start), ...around].map(evLd),
  about: [org],
};

/* ---------- document ---------- */
const boot = `<div class="loader" id="boot" role="status" aria-label="Loading"><div><p><strong>Desert Devs</strong><b>0%</b></p><div class="bars">${'<i></i>'.repeat(25)}</div><p class="dim">Warming up the screen</p></div></div>
<noscript><style>#boot{display:none}</style></noscript><script>if(matchMedia('(prefers-reduced-motion: reduce)').matches)document.getElementById('boot').remove();else setTimeout(function(){var b=document.getElementById('boot');if(b)b.remove()},9000)</script>`;
const foot = `<footer class="foot"><div class="wrap"><div><strong>Desert Devs</strong><p>The developer community for the UAE.</p>${ext(IG, '@desertdevs7 on Instagram', 'insta')}<p>${a('/feedback/', 'Send feedback')}</p></div><ul>${SOCIAL.map(([n, u]) => `<li>${ext(u, n)}</li>`).join('')}</ul><ul>${[...NAV.map(p => [p.path, p.nav]), ['/about/', 'About'], ['/rules/', 'Rules'], ['/feedback/', 'Feedback'], ['/privacy/', 'Privacy']].map(([p, t]) => `<li>${a(p, t)}</li>`).join('')}</ul></div></footer>`;
function page(key, p, body, ld = [], opt = {}) {
  const url = SITE + p.path, graph = opt.noindex ? [] : ld;
  return `<!doctype html>
<html lang="en-AE">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.desc)}">
${opt.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">
<meta name="robots" content="index,follow,max-image-preview:large">`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Desert Devs">
<meta property="og:locale" content="en_AE">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/assets/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="A glowing orange retro computer beside the words Desert Devs">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="@desertdevs7">
<meta name="theme-color" content="#101010">
<link rel="icon" href="/assets/logo.png" type="image/png">
<link rel="apple-touch-icon" href="/assets/logo.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/assets/mono.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${CSS}">
${graph.length ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>\n` : ''}</head>
<body data-page="${key}">
${key === 'home' ? boot : ''}<div id="app"><header class="top"><a class="brand" href="/"><img src="/assets/logo.png" alt="" width="34" height="34"><b>Desert Devs</b></a><nav class="nav" aria-label="Main">${NAV.map(n => a(n.path, n.nav)).join('')}</nav></header><main id="main">${body}</main>${foot}</div>
<script type="module" src="${JS}"></script>
<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "32bc66115837489c8c4265ecb1036946"}'></script>
</body>
</html>
`;
}
const put = async (path, html) => { const dir = '.' + path; await mkdir(dir, { recursive: true }); await writeFile(dir + 'index.html', html); };
for (const [k, p] of Object.entries(PAGES)) await put(p.path, page(k, p, BODY[k](), [...(LD[k] || []), ...(k === 'home' ? [] : [crumbs([p.nav || p.h1, p.path])])]));
for (const c of challenges) { const p = challengePage(c); await put(p.path, page('challenges', p, wrap(head({ h1: p.h1, sub: c.summary }, `<div class="actions">${a('/challenges/', 'All challenges', 'btn quiet')}</div>`), chal(c, true), checkedNote), [crumbs(['Challenges', '/challenges/'], [c.title, p.path])])); }
await writeFile('404.html', page('missing', { path: '/404', title: 'Page not found | Desert Devs', desc: PAGES.home.desc }, wrap(head({ h1: 'Page not found', sub: 'The link may be old, or the page may have moved.' }, `<div class="actions">${a('/', 'Go to the home page', 'btn')}</div>`)), [], { noindex: true }));

/* ---------- for crawlers ---------- */
const newsDay = news.updated.slice(0, 10), REV = '2026-12-25', max = (...d) => d.sort().at(-1);
const mod = { home: newsDay, news: newsDay, challenges: max(checked, REV), events: max(events.checked, REV) };
const urls = [...Object.entries(PAGES).map(([k, p]) => [p.path, mod[k] || REV]), ...challenges.map(c => [challengePage(c).path, max(checked, REV)])];
await writeFile('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([p, d]) => `<url><loc>${SITE}${p}</loc><lastmod>${d}</lastmod></url>`).join('\n')}\n</urlset>\n`);
await writeFile('llms.txt', `# Desert Devs\n\n> ${PAGES.home.desc}\n\n## Pages\n\n${Object.values(PAGES).filter(p => p.path !== '/').map(p => `- [${p.h1}](${SITE}${p.path}): ${p.desc}`).join('\n')}\n\n## Hackathons and challenges open to UAE developers (checked ${checked})\n\n${challenges.map(c => `- [${c.title}](${SITE}${challengePage(c).path}): ${c.by.startsWith('With ') ? 'w' + c.by.slice(1) : 'by ' + c.by}. ${c.prize}. ${c.when} Cost: ${c.cost}.`).join('\n')}\n\n## Upcoming UAE tech events (checked ${events.checked})\n\n${around.map(e => `- ${e.title}, ${e.city}, ${span(e)}`).join('\n')}\n\n## Common questions\n\n${ABOUT.map(([q, t]) => `### ${q}\n${t}`).join('\n\n')}\n`);
console.log(urls.length + ' pages');
