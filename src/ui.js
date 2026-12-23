/* Everything user-written goes through textContent. No HTML strings. */
export function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (k in el && !['list', 'form'].includes(k) && typeof v !== 'string') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  add(el, kids); return el;
}
export function add(el, kids) {
  for (const k of kids.flat(9)) if (k != null && k !== false) el.append(k);
  return el;
}
export const fill = (el, ...kids) => { el.replaceChildren(); return add(el, kids); };

const PATHS = {
  home: 'M4 11.5 12 5l8 6.5V20h-5.5v-5h-5v5H4z', flag: 'M6 21V4h11l-2.5 4L17 12H6', cal: 'M5 6h14v14H5zM5 10.5h14M9 3.5V7M15 3.5V7',
  grid: 'M4 5h7v6H4zM13 5h7v6h-7zM4 13h7v6H4zM13 13h7v6h-7z', learn: 'M3 9.5 12 5l9 4.5-9 4.5zM7 12v4.5c3 2.3 7 2.3 10 0V12', chat: 'M4 5h16v11H11l-4.5 4v-4H4z',
  news: 'M5 5h14v14H5zM8 9h8M8 12.5h8M8 16h4', people: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 20c.6-4 3-6 6.5-6s5.9 2 6.5 6M16 4.5a3.3 3.3 0 0 1 0 6.3M18 14.4c2 .8 3.2 2.7 3.5 5.6',
  up: 'M12 19V6M6 11.5 12 5.5l6 6', reply: 'M4 5h16v11H11l-4.5 4v-4H4z', close: 'M6 6l12 12M18 6 6 18', send: 'M4 12 20 5l-5 15-3.5-6.5z', sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4',
  moon: 'M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5Z', auto: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM12 7.5V12l3 2', cup: 'M5 9h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10.5h2a2 2 0 0 1 0 5h-2M8 3v3M12 3v3', menu: 'M4 7h16M4 12h16M4 17h16', trash: 'M5 7h14M9 7V4.5h6V7M7 7l1 13h8l1-13', report: 'M12 4 3 20h18zM12 10v4.5M12 17v.500',
};
export function icon(n) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS(s.namespaceURI, 'path');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'ic'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', PATHS[n]); s.append(p); return s;
}
/* Every member gets a woven pattern, drawn from the geometry of Al Sadu textiles. */
export function sadu(seed, size = 40) {
  let x = 2166136261; for (const c of String(seed)) x = Math.imul(x ^ c.charCodeAt(0), 16777619);
  const r = () => { x = Math.imul(x ^ (x >>> 15), 2246822519) ^ Math.imul(x ^ (x >>> 13), 3266489917); return (x >>> 0) / 4294967296; };
  const sets = [['#8e1f33', '#f4ead9', '#17202b', '#e8813a'], ['#17202b', '#f4ead9', '#b32b3d', '#2b9c94'], ['#175e6b', '#f4ead9', '#e8a04a', '#101d2b'], ['#c8553d', '#17202b', '#f4ead9', '#edb458']];
  const c = sets[Math.floor(r() * sets.length)], NS = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 40 40'); s.setAttribute('width', size); s.setAttribute('height', size); s.setAttribute('class', 'sadu'); s.setAttribute('aria-hidden', 'true');
  const p = (d, f) => { const e = document.createElementNS(NS, 'path'); e.setAttribute('d', d); e.setAttribute('fill', f); s.append(e); };
  p('M0 0h40v40H0z', c[0]);
  [[0, 11], [14, 12], [29, 11]].forEach(([y, t], b) => {
    const k = Math.floor(r() * 4), n = b === 1 ? 2 : 4, w = 40 / n, f = c[1 + Math.floor(r() * 3)], g = c[1 + Math.floor(r() * 3)];
    p(`M0 ${y}h40v${t}H0z`, b === 1 ? c[2] : c[0]);
    for (let i = 0; i < n; i++) {
      const X = i * w, m = X + w / 2;
      if (k === 0) p(`M${X} ${y + t}L${m} ${y}L${X + w} ${y + t}z`, f);
      else if (k === 1) p(`M${m} ${y}L${X + w} ${y + t / 2}L${m} ${y + t}L${X} ${y + t / 2}z`, f);
      else if (k === 2) p(`M${X} ${y}L${m} ${y + t / 2}L${X} ${y + t}zM${X + w} ${y}L${m} ${y + t / 2}L${X + w} ${y + t}z`, f);
      else p(`M${X + w * .15} ${y + 1.5}h${w * .7}v2.5h-${w * .7}zM${X + w * .3} ${y + t - 5}h${w * .4}v3.5h-${w * .4}z`, f);
      if (k < 2) p(`M${m - 1.5} ${y + t * .5}h3v3h-3z`, g);
    }
  });
  [12, 27].forEach(y => p(`M0 ${y}h40v1H0z`, c[1]));
  return s;
}
export function ago(t) {
  const m = Math.round((Date.now() - t) / 6e4);
  if (m < 1) return 'just now'; if (m < 60) return `${m} min ago`;
  const hr = Math.round(m / 60); if (hr < 24) return hr === 1 ? '1 hour ago' : `${hr} hours ago`;
  const d = Math.round(hr / 24); if (d < 14) return d === 1 ? 'yesterday' : `${d} days ago`;
  return new Date(t).toLocaleDateString('en-AE', { day: 'numeric', month: 'short', timeZone: 'Asia/Dubai' });
}
/* Links, `code` and fenced blocks, built as nodes */
export function rich(text) {
  const out = [];
  String(text).split(/```(?:\w+\n)?([\s\S]*?)```/).forEach((part, i) => {
    if (i % 2) { out.push(h('pre', null, h('code', null, part.replace(/^\n|\n$/g, '')))); return; }
    part.split(/(`[^`\n]+`|https:\/\/[^\s<>"]+)/).forEach(t => {
      if (t.startsWith('https://')) out.push(h('a', { href: t, target: '_blank', rel: 'noopener nofollow ugc' }, t.replace(/^https:\/\/(www\.)?/, '')));
      else if (/^`[^`]+`$/.test(t)) out.push(h('code', null, t.slice(1, -1)));
      else if (t) out.push(t);
    });
  });
  return out;
}
let toastTimer;
export function toast(msg) {
  let t = document.getElementById('toast'); if (!t) { t = h('div', { id: 'toast', role: 'status' }); document.body.append(t); }
  t.textContent = msg; t.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 3600);
}
export function dialog(title, build, cls = '') {
  const d = h('dialog', { class: 'dlg ' + cls, 'aria-label': title });
  const body = h('div', { class: 'dlg-body' });
  d.append(h('header', { class: 'dlg-head' }, h('h2', null, title), h('button', { class: 'icon-btn', 'aria-label': 'Close', onclick: () => d.close() }, icon('close'))), body);
  const off = build(body, () => d.close());
  d.addEventListener('close', () => { if (typeof off === 'function') off(); d.remove(); });
  d.addEventListener('mousedown', e => { if (e.target === d) d.close(); });
  document.body.append(d); d.showModal(); return d;
}
/* Form from a field list. submit(values) may throw; the message is shown in place. */
export function form(fields, label, submit) {
  const err = h('p', { class: 'err', role: 'alert' }), btn = h('button', { class: 'btn', type: 'submit' }, label);
  const f = h('form', { class: 'form', onsubmit: async e => {
    e.preventDefault(); err.textContent = '';
    const v = Object.fromEntries(new FormData(f)); for (const k in v) v[k] = v[k].trim();
    btn.disabled = true;
    try { await submit(v, f); } catch (x) { err.textContent = x.friendly || 'That didn\u2019t save. Check your connection and try again.'; if (!x.friendly) console.error(x); }
    btn.disabled = false;
  } }, fields.map(x => {
    const id = 'f-' + x.name + '-' + Math.random().toString(36).slice(2, 7);
    const common = { id, name: x.name, required: !!x.required, 'aria-describedby': x.hint ? id + 'h' : null };
    const c = x.options ? h('select', common, h('option', { value: '' }, x.empty || 'Choose one'), x.options.map(o => h('option', { value: o, selected: o === x.value }, o)))
      : x.rows ? h('textarea', { ...common, rows: String(x.rows), maxlength: String(x.max), placeholder: x.ph, dir: 'auto', class: x.code ? 'code' : '' }, x.value || '')
        : h('input', { ...common, type: x.type || 'text', maxlength: String(x.max || 120), placeholder: x.ph, value: x.value || '', dir: 'auto', autocomplete: x.ac });
    return h('div', { class: 'field' + (x.half ? ' half' : '') }, h('label', { for: id }, x.label, !x.required && h('span', { class: 'opt' }, ' optional')), c, x.hint && h('small', { id: id + 'h' }, x.hint));
  }), err, h('div', { class: 'form-end' }, btn));
  return f;
}
export const oops = m => Object.assign(new Error(m), { friendly: m });
