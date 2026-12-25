// Pulls UAE tech headlines from Google News RSS into data/news.json. Run by .github/workflows/news.yml.
import { readFile, writeFile } from 'node:fs/promises';
const QUERIES = ['UAE (AI OR technology OR startup OR developers) when:7d', '(Dubai OR "Abu Dhabi") (tech OR AI OR hackathon OR software) when:7d'];
const feed = q => `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=en-AE&gl=AE&ceid=AE:en`;
const plain = s => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&').trim();
const tag = (x, t) => plain((x.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`)) || [])[1] || '');
export function parse(xml) {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, x]) => {
    const source = tag(x, 'source'), d = new Date(tag(x, 'pubDate')); let title = tag(x, 'title');
    if (source && title.endsWith(' - ' + source)) title = title.slice(0, -source.length - 3);
    return { title, source, date: isNaN(d) ? '' : d.toISOString().slice(0, 10), url: tag(x, 'link') };
  }).filter(i => i.title && i.source && i.date && i.url.startsWith('https://'));
}
const words = t => new Set(t.toLowerCase().match(/[a-z0-9]{4,}/g) || []);
const alike = (a, b) => { const A = words(a), B = words(b); let n = 0; for (const w of A) if (B.has(w)) n++; return n / Math.max(1, Math.min(A.size, B.size)) > 0.6; };
export function pick(items, max = 14) {
  const out = [], per = {};
  const off = /betting|arrest|murder|killed|syndicate|extradit|scam|horoscope|gold rate/i;
  for (const i of items.filter(i => !off.test(i.title)).sort((a, b) => b.date.localeCompare(a.date))) {
    if (out.length >= max) break;
    if ((per[i.source] || 0) >= 3 || out.some(o => alike(o.title, i.title))) continue;
    per[i.source] = (per[i.source] || 0) + 1; out.push(i);
  }
  return out;
}
if (process.argv[1]?.endsWith('update-news.mjs')) {
  const got = (await Promise.all(QUERIES.map(async q => { const r = await fetch(feed(q)); if (!r.ok) throw new Error('Feed returned ' + r.status); return parse(await r.text()); }))).flat();
  const items = pick(got);
  if (items.length < 5) { console.log('Too few headlines, keeping the current file'); process.exit(0); }
  const old = JSON.parse(await readFile('data/news.json', 'utf8'));
  if (JSON.stringify(old.items) !== JSON.stringify(items)) await writeFile('data/news.json', JSON.stringify({ updated: new Date().toISOString(), items }, null, 1) + '\n');
  console.log(items.length + ' headlines');
}
