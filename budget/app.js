import { fb } from './fb.js';
import { budget, num, cents, iso, D, addD, addM, days, validDate, dates, FREQ, START } from './core.js';

const $ = i => document.getElementById(i), esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const P = { home: 'M4 11 12 4l8 7v9h-5v-6H9v6H4z', bills: 'M5 5h14v15H5zM5 10h14M9 3v4M15 3v4M9 15l2 2 4-4', plus: 'M12 5v14M5 12h14', budget: 'M5 20V10M12 20V4M19 20v-7', hist: 'M12 7v5l3 2M4 12a8 8 0 1 0 3-6L4 8M4 4v4h4', cart: 'M3 5h3l2 10h10l2-7H7M9 19.5h.01M17 19.5h.01', eat: 'M7 3v7M4 3v5a3 3 0 0 0 6 0V3M7 11v10M17 21V3c-3 1-4 5-4 9h4', gas: 'M5 21V5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v16M3 21h13M5 11h9M14 8l4 2v7a1.5 1.5 0 0 0 3 0V9l-3-3', shirt: 'M8 4 3 7l2 4 2-1v10h10V10l2 1 2-4-5-3a4 4 0 0 1-8 0z', heart: 'M12 20C5 15 3 12 3 8.5a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 3.5-2 6.500-9 11.500z', fun: 'M4 7h16v4a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4zM14 7v11', phone: 'M8 3h8v18H8zM11 18h2', bolt: 'M13 3 5 14h6l-1 7 8-11h-6z', shield: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4', car: 'M4 16v-4l2-5h12l2 5v4zM4 12h16M7 19v-3M17 19v-3', tv: 'M3 6h18v11H3zM8 21h8M10 9l4 2.5-4 2.5z', pay: 'M3 7h18v10H3zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM6 12h.01M18 12h.01', dots: 'M6 12h.01M12 12h.01M18 12h.01', down: 'M6 9l6 6 6-6', back: 'M9 5h11v14H9l-6-7zM12 9l5 6M17 9l-5 6', gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M13 7a2 2 0 1 0 4 0 2 2 0 0 0-4 0zM7 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0z', gift: 'M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7C8 7 7 3 9.5 3S12 7 12 7s0-4 2.5-4S16 7 12 7', box: 'M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9', ball: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8l4 3-1.5 4.500h-5L8 11z', paw: 'M12 12c-3 0-5 3-5 5s2 3 5 3 5-1 5-3-2-5-5-5zM6 10h.01M10 6h.01M14 6h.01M18 10h.01', glass: 'M7 3h10l-1 8a4 4 0 0 1-8 0zM12 15v6M8 21h8', card: 'M3 6h18v12H3zM3 10h18M7 15h3', bank: 'M4 10l8-6 8 6zM6 10v8M10 10v8M14 10v8M18 10v8M4 20h16', send: 'M4 12 20 4l-4 16-4-7zM12 13l8-9', plane: 'M3 13l18-8-6 16-4-6zM11 15l10-10', book: 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14', save: 'M12 3v12M7 10l5 5 5-5M4 20h16', left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7' };
const ic = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[k]}"/></svg>`;
const G = '#a9c9a0', O = '#e6a98f', U = '#9dc0d6', K = '#d9a7bd', R = '#e0b3a8', V = '#bcb2dc', S = '#d8c39a', N = '#b4c2bd', Y = '#e6cf8a';
const LOOK = { groc: ['cart', G], eat: ['eat', O], gas: ['gas', U], cloth: ['shirt', K], online: ['box', V], home: ['home', S], car: ['car', U], fun: ['fun', V], kids: ['ball', O], health: ['heart', R], pets: ['paw', S], gifts: ['gift', K], alc: ['glass', K], etr: ['send', V], cash: ['pay', G], travel: ['plane', U], once: ['bolt', Y], other: ['dots', N], mort: ['home', S], rent: ['home', S], carloan: ['car', O], loc: ['bank', R], bank: ['bank', N], visa: ['card', K], ins: ['shield', G], util: ['bolt', Y], phone: ['phone', V], subs: ['tv', K], tuition: ['book', U], cc: ['card', K], save: ['shield', G], move: ['bank', U], pay: ['pay', G], allow: ['heart', R], bonus: ['gift', Y], extra: ['plus', U], otherin: ['dots', N], borrow: ['bank', O] };
const lk = id => LOOK[id] || ['dots', N], pic = id => `<span class="pic" style="background:${lk(id)[1]}">${ic(lk(id)[0])}</span>`, shade = c => `color-mix(in srgb,${c} var(--mix),#000)`;
const f0 = n => (Math.round(n) || 0).toLocaleString('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 }), f2 = n => n.toLocaleString('en-CA', { style: 'currency', currency: 'CAD' });
const today = () => iso(new Date()), cap = s => s[0].toUpperCase() + s.slice(1);
const dn = (s, long) => { const k = days(today(), s); return k === 0 ? 'today' : k === -1 ? 'yesterday' : k === 1 ? 'tomorrow' : D(s).toLocaleDateString('en-CA', long ? { weekday: 'long', month: 'long', day: 'numeric' } : { weekday: 'short', month: 'short', day: 'numeric' }); };
const mn = (m, o = { month: 'long', year: 'numeric' }) => D(m + '-01').toLocaleDateString('en-CA', o);
const pl = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');

let user, bare = null, H = null, plan = null, ent = [], B = null, tab = 'home', ym = today().slice(0, 7), q = '', all = false, shown = 60, live = { p: false, e: false, h: false }, stops = [], wait = false;
const local = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { } } };

/* appearance */
const PAL = [{ bg: '#eef2f1', card: '#fbfcfb', up: '#dfe8e7', line: '#bccaca', ink: '#1d2b30', soft: '#4c5e65', hero: '#2d5f73', on: '#f4f8f8', acc: '#2d5f73', onacc: '#ffffff', page: '#dde5e4', bad: '#9c3a27', mix: '72%' }, { bg: '#18222a', card: '#212e37', up: '#2d3c47', line: '#40525e', ink: '#e6ebec', soft: '#aebcc2', hero: '#34596a', on: '#f1f5f5', acc: '#9cc7d6', onacc: '#15212a', page: '#10181e', bad: '#f0a58f', mix: '92%' }];
let mode = local.get('hb-look') || 'auto';
const mq = matchMedia('(prefers-color-scheme:dark)');
function look() { const dk = mode === 'auto' ? mq.matches : mode === 'dark', r = document.documentElement.style; for (const [k, v] of Object.entries(PAL[+dk])) r.setProperty('--' + k, v); r.colorScheme = dk ? 'dark' : 'light'; document.querySelector('meta[name=theme-color]').content = PAL[+dk].bg; }
mq.addEventListener('change', look); look();

/* messages and saving. Changes show at once and are sent when there is a connection */
let tt, undo = null;
function toast(s, u) { clearTimeout(tt); const t = $('toast'); t.firstElementChild.textContent = s; undo = u || null; t.lastElementChild.hidden = !u; t.hidden = false; tt = setTimeout(() => t.hidden = true, u ? 8000 : 4000); }
const why = e => /permission/.test(e?.code) ? "That wasn't saved. You may no longer have access to this budget." : "That wasn't saved. Check your connection and try again.";
const send = p => { p.catch(e => { console.warn(e?.code || e); toast(why(e)); }); return p; };
const put = e => send(fb.put(H.id, e)), patch = o => send(fb.patch(H.id, o)), cut = id => send(fb.cut(H.id, id)), both = (o, a, c) => send(fb.both(H.id, o, a, c));
const clean = e => JSON.parse(JSON.stringify(e)), who = m => H.people.find(p => p.email === m)?.name || '';

/* Fills in bills and pay on their dates. Only with live data, and never twice */
let filling = false, ft;
const fillSoon = () => { clearTimeout(ft); ft = setTimeout(fill, 600); };
async function fill() {
  if (filling || !H || !plan || !live.p || !live.e || !navigator.onLine || $('dlg').open) return;
  const l = B.fill; if (!l.length) return; filling = true; let n = 0;
  try { for (const x of l) if (await fb.fill(H.id, x.key, { kind: B.isIn(x.b) ? 'in' : 'out', cat: x.b.cat, amt: x.b.amt, date: x.d, note: x.b.name, at: Date.now(), due: x.key, auto: true })) n++; } catch (e) { console.warn(e?.code || e); } finally { filling = false; }
  if (n) toast(`Filled in ${pl(n, 'regular item')}. Check ${n === 1 ? 'it' : 'them'} on Home.`);
}
setInterval(() => { if (H && !document.hidden) { draw(); fillSoon(); } }, 6e5);
document.addEventListener('visibilitychange', () => { if (!document.hidden && H) { draw(); fillSoon(); } });
addEventListener('online', () => { draw(); fillSoon(); }); addEventListener('offline', () => draw());

/* ---------- screens ---------- */
/* Bills close together on the path join into one marker, so they never overlap */
function path() {
  const W = 340, n = B.days, x = k => 24 + k / n * (W - 48), y = k => { const t = k / n; return 78 - 30 * Math.sin(t * Math.PI * .85) - t * 12; }; let p = '';
  for (let i = 0; i <= 40; i++) { const k = n * i / 40; p += (i ? 'L' : 'M') + x(k).toFixed(1) + ' ' + y(k).toFixed(1); }
  const g = []; for (const o of B.open) { const X = Math.min(W - 62, Math.max(56, x(Math.max(0, days(today(), o.d))))), l = g.at(-1); if (l && X - l.a < 50) { l.n++; l.s += o.b.amt; l.z = X; } else g.push({ a: X, z: X, n: 1, s: o.b.amt, c: o.b.cat }); }
  const say = B.open.length ? pl(B.open.length, 'bill') + ' before payday: ' + B.open.map(o => `${o.b.name} ${f0(o.b.amt)}, ${dn(o.d)}`).join('; ') : 'No bills before payday';
  return `<svg class="path" viewBox="0 0 ${W} 120" role="img" aria-label="${esc(say)}"><path d="${p}" fill="none" stroke="var(--on)" stroke-width="3" stroke-dasharray="1 9" stroke-linecap="round"/><circle cx="${x(0)}" cy="${y(0)}" r="8" fill="var(--on)"/><circle cx="${x(n)}" cy="${y(n)}" r="13" fill="var(--on)"/><path d="M${x(n) - 5} ${y(n)}l4 4 7-8" fill="none" stroke="var(--hero)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${g.map(m => { const X = (m.a + m.z) / 2, Y = y((X - 24) / (W - 48) * n); return `<circle cx="${X}" cy="${Y}" r="16" fill="${m.n > 1 ? 'var(--plus)' : lk(m.c)[1]}" stroke="#1b2429" stroke-width="2"/>${m.n > 1 ? `<text x="${X}" y="${Y + 5}" style="fill:#1b2429;font-weight:800;font-size:15px">${m.n}</text>` : `<g transform="translate(${X - 9} ${Y - 9}) scale(.75)" fill="none" stroke="#1b2429" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${P[lk(m.c)[0]]}"/></g>`}<text x="${X}" y="${Y - 22}">${f0(m.s)}</text>`; }).join('')}<text x="2" y="115" style="text-anchor:start">Today</text><text x="${W - 2}" y="115" style="text-anchor:end">${B.next ? 'Payday' : 'Next month'}, ${D(B.payday).toLocaleDateString('en-CA', { month: 'short', day: 'numeric' })}</text></svg>`;
}
const plus = e => (e.kind === 'in') !== !!e.refund;
const eRow = e => { const c = B.cat[e.cat], n = c?.name || 'Other', a = [e.note ? n : '', e.by ? who(e.by) : '', e.card ? 'on ' + (plan.debts?.[e.card]?.name || 'card') : '', e.refund ? 'refund' : '', e.auto ? 'not checked' : ''].filter(Boolean).join(', '); return `<li><button class="row" data-e="${esc(e.id)}">${pic(e.cat)}<span><b>${esc(e.note || n)}</b>${a ? `<small>${esc(a)}</small>` : ''}</span><strong>${plus(e) ? '+' : ''}${f2(e.amt)}</strong></button></li>`; };
const newest = (a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : (b.at || 0) - (a.at || 0);
const ask = () => { const c = B.check; return c.length ? `<button class="ask" data-do="check"><span class="count" aria-hidden="true">${c.length}</span><span>Did ${c.length === 1 ? 'this' : 'these ' + c.length} go through?<small>${esc(c.slice(0, 3).map(e => e.note).join(', '))}${c.length > 3 ? ' and more' : ''}</small></span></button>` : ''; };
function debtCard() {
  const d = B.debts.find(d => d.now > 0); if (!d) return ''; const base = Math.max(d.base || 0, d.now), p = base ? 100 * (base - d.now) / base : 0, rest = B.debts.filter(x => x !== d && x.now > 0);
  return `<section class="card"><div class="cardh"><h2>Pay down first: ${esc(d.name)}</h2><b class="n">${f0(d.now)}</b></div><p>${+d.rate}% interest, about ${f0(d.now * d.rate / 1200)} a month</p><span class="bar" role="img" aria-label="${Math.floor(p)}% paid off"><i style="width:${p}%;background:${shade(G)}"></i></span><small class="s">${Math.floor(p)}% of ${f0(base)} paid off</small>${d.limit && d.now > .95 * d.limit ? `<p class="err">${d.now > d.limit ? f0(d.now - d.limit) + ' over' : 'Almost at'} the ${f0(d.limit)} limit.${d.fee ? ` Going over costs $${esc(d.fee)} each time.` : ''}</p>` : ''}${d.next ? `<p>${esc(d.next)}</p>` : ''}${rest.length ? `<p class="s">Next: ${rest.map(x => `${esc(x.name.toLowerCase())}, ${f0(x.now)} at ${+x.rate}%`).join('; ')}</p>` : ''}<div class="btns"><button class="second" data-dpay="${esc(d.id)}">Log a payment</button><button class="second" data-dbal="${esc(d.id)}">Update balance</button></div></section>`;
}
const monthNav = () => `<div class="mnav"><button data-m="-1" aria-label="Previous month">${ic('left')}</button><h2 aria-live="polite">${mn(ym)}</h2><button data-m="1" aria-label="Next month">${ic('right')}</button></div>`;
const bRow = x => `<li><button class="row" data-b="${esc(x.key)}">${pic(x.b.cat)}<span><b>${esc(x.b.name)}</b><small class="${!x.hit && !x.skip && !x.wait && x.d < today() ? 'over' : ''}">${x.hit ? (x.hit.auto ? 'Filled in, not checked' : 'Went through ' + dn(x.hit.date)) : x.skip ? 'Skipped' : x.wait ? 'Waiting to go through, due ' + dn(x.d) : x.d < today() ? 'Was due ' + dn(x.d) : cap(dn(x.d))}</small></span><strong>${B.isIn(x.b) ? '+' : ''}${f2(x.hit ? x.hit.amt : x.b.amt)}</strong></button></li>`;
const Vw = {
  home() {
    const sh = B.safe < 0, l = [...ent].sort(newest).slice(0, 5);
    return `<section class="hero ${sh ? 'short' : ''}"><p>${sh ? 'Short before payday' : 'Safe to spend until payday'}</p><div class="big">${f0(Math.abs(B.safe))}</div><p>${sh ? `Hold off on extras until ${dn(B.payday)}, or move a bill.` : `About ${f0(Math.floor(B.safe / B.days))} a day for ${pl(B.days, 'day')}`}</p>${path()}<details><summary>How we got this ${ic('down')}</summary><div class="sum"><span>${B.exact ? 'In your account now' : 'Left from what you logged this month'}</span><span>${f2(B.left)}</span></div><div class="sum"><span>${pl(B.open.length, 'bill')} before payday</span><span>−${f2(B.owe)}</span></div>${B.card ? `<div class="sum"><span>On your card, not paid yet</span><span>−${f2(B.card)}</span></div>` : ''}<div class="sum"><span>${sh ? 'Short' : 'Safe to spend'}</span><span>${f2(Math.abs(B.safe))}</span></div><button class="herob" data-do="bal">${B.exact ? 'Update your account balance' : 'Enter your account balance'}</button></details></section>
${B.exact ? '' : `<section class="card"><h2>Make this number exact</h2><p class="s">Enter what your bank shows now. Until then, it only counts what you logged this month.</p><button class="main" data-do="bal">Enter your account balance</button></section>`}${ask()}${debtCard()}<section class="card"><div class="cardh"><h2>Latest</h2><button class="link" data-tab="hist">See all</button></div><ul>${l.map(eRow).join('') || '<li class="none">Nothing yet. Press + to add the first one.</li>'}</ul></section>`;
  },
  bills() {
    const ds = B.due(ym), cur = ym === today().slice(0, 7), openL = ds.filter(x => !x.hit && !x.skip), over = cur ? B.open.filter(x => x.d < ym + '-01') : [], a = [...over, ...openL].filter(x => !B.isIn(x.b)), i = openL.filter(x => B.isIn(x.b)), dn2 = ds.filter(x => x.hit || x.skip);
    const g = cur ? [['Before payday', a.filter(x => x.d < B.payday)], ['After payday', a.filter(x => x.d >= B.payday)]] : [['To pay', a]];
    return monthNav() + (cur ? ask() : '') + [...g, ['Money coming in', i], ['Done', dn2]].filter(z => z[1].length).map(([t, l]) => `<section class="card"><div class="cardh"><h2>${t}</h2>${t === 'Done' ? '' : `<b>${f0(l.reduce((s, x) => s + x.b.amt, 0))}</b>`}</div><ul>${l.map(bRow).join('')}</ul></section>`).join('') + (ds.length ? '' : '<p class="hint">Nothing regular this month.</p>') + '<button class="second" data-do="newbill">Add a bill or payday</button>';
  },
  budget() {
    const t = B.month(ym), sp = B.cats.filter(c => c.group === 'flex' || c.group === 'fixed'), row = c => { const a = t.by[c.id] || 0, b = B.limit(c.id, ym), inn = c.group === 'in', o = !inn && b != null && a > b + .5; if (!a && !b && c.off) return ''; return `<button class="lim" data-c="${esc(c.id)}"><span class="t">${pic(c.id)}<span><span class="l"><b>${esc(c.name)}</b><b class="${o ? 'over' : ''}">${b == null ? f0(a) : inn ? (b > a ? f0(b - a) + ' to come' : 'All in') : o ? f0(a - b) + ' over' : f0(Math.max(0, b - a)) + ' left'}</b></span>${b == null ? '<small>No limit set</small>' : `<span class="bar"><i style="width:${b ? Math.max(0, Math.min(100, 100 * a / b)) : a > 0 ? 100 : 0}%;background:${shade(lk(c.id)[1])}"></i></span><small>${f0(a)} of ${f0(b)}</small>`}</span></span></button>`; };
    const s = cents(sp.reduce((z, c) => z + (t.by[c.id] || 0), 0)), l = cents(sp.reduce((z, c) => z + (B.limit(c.id, ym) || 0), 0)), inb = cents(B.cats.filter(c => c.group === 'in').reduce((z, c) => z + (B.limit(c.id, ym) || 0), 0)), v = B.saved, go = plan.goal;
    /* Limits are a plan. This says what is really there to spend */
    const cur = ym === today().slice(0, 7), have = cents(B.safe + B.more), lim = cents(B.cats.filter(c => c.group === 'flex').reduce((z, c) => z + Math.max(0, (B.limit(c.id, ym) || 0) - (t.by[c.id] || 0)), 0)), soon = B.payday.slice(0, 7) === ym, real = cur ? `<section class="card"><h2>${B.safe < 0 ? f0(-B.safe) + ' short' : f0(B.safe) + ' you can really spend'} until ${dn(B.payday)}</h2>${soon ? `<p>After that payday and its bills, ${B.more < 0 ? 'you would be ' + f0(-B.more) + ' short' : 'about ' + f0(B.more) + ' more'} for the rest of ${mn(ym, { month: 'long' })}.</p>` : ''}${lim > have + 1 ? `<p class="err">Your everyday limits still allow ${f0(lim)}, but there is only about ${f0(Math.max(0, have))} to cover them. Lower them to match, and go by the amount you can really spend.</p>` : ''}</section>` : '';
    return monthNav() + real + `<section class="card"><h2>${s > l ? f0(s - l) + ' over your limits' : f0(l - s) + ' under your limits'}</h2><span class="bar tall">${sp.map(c => `<i style="width:${Math.max(0, 100 * (t.by[c.id] || 0) / Math.max(l, s, 1))}%;background:${shade(lk(c.id)[1])}"></i>`).join('')}</span><small class="s">${f0(s)} of ${f0(l)} spent</small>${inb && l > inb ? `<p>These limits add up to ${f0(l - inb)} more than the ${f0(inb)} you expect to come in.</p>` : ''}</section>${[['Everyday', 'flex'], ['Bills', 'fixed'], ['Money in', 'in']].map(([n, g]) => `<section class="card"><div class="cardh"><h2>${n}</h2>${g === 'flex' ? '<small class="s">Tap a limit to change it</small>' : ''}</div>${B.cats.filter(c => c.group === g).map(row).join('')}</section>`).join('')}<button class="second" data-do="newcat">Add a category</button><section class="card"><div class="cardh"><h2>${go?.target ? esc(go.name || 'Savings') : 'Savings goal'}</h2>${go?.target ? `<b>${f0(v)}</b>` : ''}</div>${go?.target ? `<span class="bar"><i style="width:${Math.max(0, Math.min(100, 100 * v / go.target))}%;background:${shade(G)}"></i></span><small class="s">${Math.floor(Math.max(0, 100 * v / go.target))}% of ${f0(go.target)}</small>` : '<p class="s">Set one to watch it grow.</p>'}<div class="btns"><button class="second" data-do="goal">${go?.target ? 'Change goal' : 'Set a goal'}</button>${B.cat.save ? '<button class="second" data-do="saveadd">Add savings</button>' : ''}</div></section>`;
  },
  hist() {
    const M = []; for (let k = -5; k <= 0; k++) { const m = addM(ym, k), t = B.month(m), h = plan.history?.[m]; M.push({ m, in: t.n ? t.in : h?.in || 0, out: t.n ? t.out : h?.out || 0 }); }
    const mx = Math.max(1, ...M.flatMap(m => [m.in, m.out]));
    return monthNav() + `<section class="card"><div class="cardh"><h2>In and out</h2><div class="key"><span><i style="background:${shade(G)}"></i>In</span><span><i style="background:${shade(O)}"></i>Out</span></div></div><div class="cols" aria-hidden="true">${M.map(m => `<div><i style="height:${100 * Math.max(0, m.in) / mx}%;background:${shade(G)}"></i><i style="height:${100 * Math.max(0, m.out) / mx}%;background:${shade(O)}"></i></div>`).join('')}</div><div class="mths" aria-hidden="true">${M.map(m => `<span>${mn(m.m, { month: 'short' }).replace('.', '')}</span>`).join('')}</div><details><summary>See the numbers ${ic('down')}</summary><table><tr><th>Month</th><th>In</th><th>Out</th></tr>${M.filter(m => m.in || m.out).map(m => `<tr><td>${mn(m.m, { month: 'short', year: 'numeric' })}</td><td>${f0(m.in)}</td><td>${f0(m.out)}</td></tr>`).join('')}</table></details></section><label>Search ${mn(ym, { month: 'long' })}<input id="q" type="search" value="${esc(q)}" placeholder="Groceries, a store, 52" autocomplete="off"></label><div id="found">${found()}</div>`;
  }
};
function found() {
  const s = q.trim().toLowerCase(), l = ent.filter(e => e.date.slice(0, 7) === ym && (!s || ((B.cat[e.cat]?.name || 'Other') + ' ' + (e.note || '') + ' ' + who(e.by) + ' ' + e.amt.toFixed(2)).toLowerCase().includes(s))).sort(newest), v = l.slice(0, shown), d = [...new Set(v.map(e => e.date))];
  return d.map(k => `<section class="card"><h3>${cap(dn(k))}</h3><ul>${v.filter(e => e.date === k).map(eRow).join('')}</ul></section>`).join('') + (l.length > shown ? '<button class="second" data-do="older">Show more</button>' : '') || `<p class="hint">${s ? 'Nothing matches.' : 'Nothing logged in ' + mn(ym, { month: 'long' }) + '.'}</p>`;
}
const TABS = [['home', 'Home', 'home'], ['bills', 'Bills', 'bills'], null, ['budget', 'Budget', 'budget'], ['hist', 'History', 'hist']];
const sel = e => { e = e?.closest?.('button,input,summary'); if (!e) return null; if (e.id) return '#' + e.id; for (const k of ['do', 'tab', 'e', 'b', 'c', 'm', 'dpay', 'dbal']) if (e.dataset?.[k] != null) return `[data-${k}="${CSS.escape(e.dataset[k])}"]`; return e.tagName === 'SUMMARY' ? 'summary' : null; };
function draw() {
  if (!H || !plan) return; B = budget(plan, ent, today());
  const m = $('main'), a = document.activeElement, back = m.contains(a) || $('nav').contains(a) ? sel(a) : null, op = !!m.querySelector('details[open]');
  $('title').textContent = tab === 'home' ? H.name : { bills: 'Bills', budget: 'Budget', hist: 'History' }[tab];
  $('sync').textContent = !navigator.onLine ? "Offline. Changes will be sent when you're back online." : wait ? 'Saving' : '';
  const c = B.check.length; $('nav').innerHTML = TABS.map(t => t ? `<button data-tab="${t[0]}" ${tab === t[0] ? 'aria-current="page"' : ''}>${ic(t[2])}<span>${t[1]}${t[0] === 'bills' && c ? ` (${c})` : ''}</span></button>` : `<button id="plus" data-do="add" aria-label="Add money">${ic('plus')}</button>`).join('');
  if (a?.id === 'q' && tab === 'hist') { $('found').innerHTML = found(); return; }
  m.innerHTML = Vw[tab](); if (op) { const d = m.querySelector('details'); if (d) d.open = true; }
  if (back && !$('dlg').open) document.querySelector('#app ' + back)?.focus({ preventScroll: true });
}

/* ---------- sheets ---------- */
let from = null, A = null, Q = null, Z = null;
const dlg = $('dlg');
function sheet(h, f) { if (!dlg.open) { from = sel(document.activeElement); } $('sheet').innerHTML = h; if (!dlg.open) { dlg.showModal(); history.pushState({ sheet: 1 }, ''); } dlg.scrollTop = 0; ($(f) || $('dt'))?.focus(); }
const shut = () => dlg.close();
dlg.addEventListener('close', () => { if (history.state?.sheet) history.back(); (from && document.querySelector('#app ' + from) || $('main')).focus({ preventScroll: true }); fillSoon(); });
/* The phone's back button closes the sheet */
addEventListener('popstate', () => { if (dlg.open) dlg.close(); });
const head = (t, x = 'Close') => `<div class="top"><h2 id="dt" tabindex="-1">${t}</h2>${x ? `<button class="link" data-do="close">${x}</button>` : ''}</div>`;
const field = (id, l, v = '', x = '') => `<label>${l}<input id="${id}" autocomplete="off" value="${esc(v)}" ${x}></label>`, money = 'inputmode="decimal"', bad = s => { const e = $('er'); if (e) e.textContent = s; }, er = '<p class="err" id="er" role="alert"></p>';
const opts = (l, v) => l.map(([k, n]) => `<option value="${esc(k)}" ${k === v ? 'selected' : ''}>${esc(n)}</option>`).join('');

/* add or change an entry */
function add(o = {}) { const e = o.e; A = { k: e?.kind || o.k || 'out', e, v: e ? e.sum || e.amt.toFixed(2) : o.v || '', d: e?.date || today(), note: e?.note || '', by: e?.by || user.email, card: e ? e.card || '' : cards().find(d => d.id === local.get('hb-card'))?.id || '', to: e?.to || o.to, ref: !!e?.refund, more: !!e, all: !!(e && B.cat[e.cat]?.group !== 'flex'), fresh: !!e, pick: o.cat }; drawAdd(); if (e) $('amt').select(); }
const cards = () => B.debts.filter(d => d.card), hasCard = () => cards().length > 0;
function drawAdd() {
  const use = {}; for (const e of ent) use[e.cat] = (use[e.cat] || 0) + 1; const g = A.k === 'in' ? ['in', 'borrow'] : ['flex'], l = B.cats.filter(c => g.includes(c.group) && !c.off).sort((a, b) => (use[b.id] || 0) - (use[a.id] || 0) || (a.order || 0) - (b.order || 0)), v = A.all ? [...l, ...(A.k === 'in' ? [] : B.cats.filter(c => (c.group === 'fixed' || c.group === 'move') && !c.off))] : l.slice(0, A.k === 'in' ? 8 : 7), cb = c => `<button data-save="${esc(c.id)}" ${A.e?.cat === c.id || A.pick === c.id ? 'aria-current="true"' : ''}>${pic(c.id)}${esc(c.short || c.name)}</button>`, cat = A.pick && B.cat[A.pick];
  sheet(`<div class="top"><div class="seg" role="group" aria-label="Kind"><button data-k="out" aria-pressed="${A.k === 'out'}">Money out</button><button data-k="in" aria-pressed="${A.k === 'in'}">Money in</button></div><button class="link" data-do="close">Close</button></div><h2 id="dt" tabindex="-1" class="vh">${A.e ? 'Change entry' : 'Add money'}</h2><div class="amt" id="amtw"><span aria-hidden="true">$</span><input id="amt" inputmode="none" aria-label="Amount in dollars" placeholder="0" autocomplete="off" value="${esc(A.v)}"></div><p class="hint" id="hint" role="status"></p>${A.k === 'out' && hasCard() ? `<div class="seg" role="group" aria-label="Paid with"><button data-pw="" aria-pressed="${!A.card}">Bank account</button>${cards().map(d => `<button data-pw="${esc(d.id)}" aria-pressed="${A.card === d.id}">${esc(d.name)}</button>`).join('')}</div>` : ''}<div class="pad" id="pad">${['1', '2', '3', '<', '4', '5', '6', '+', '7', '8', '9', '.', '0'].map(x => `<button data-p="${x}" class="${/[<+.]/.test(x) ? 'op' : ''} ${x === '0' ? 'zero' : ''}" aria-label="${{ '+': 'Plus', '.': 'Point', '<': 'Erase last' }[x] || x}">${x === '<' ? ic('back') : x}</button>`).join('')}</div>${cat ? `<button class="main" data-save="${esc(cat.id)}">Save as ${esc(cat.name.toLowerCase())}</button>` : `<div class="cats">${v.map(cb).join('')}${!A.all && A.k === 'out' ? `<button data-do="allcats"><span class="pic" style="background:${N}">${ic('dots')}</span>More</button>` : ''}</div>`}${A.more ? `${field('a-note', 'Note', A.note, 'maxlength="120" placeholder="Store or reason"')}<label>Date<input id="a-date" type="date" value="${A.d}"></label>${H.people.length > 1 ? `<label>Who<select id="a-by">${opts(H.people.map(p => [p.email, p.name || p.email]), A.by)}</select></label>` : ''}${A.k === 'out' ? `<label class="tk"><input id="a-ref" type="checkbox" ${A.ref ? 'checked' : ''}>This is a refund</label>` : ''}` : '<button class="second" data-do="more">Add a note, date or refund</button>'}${A.e ? `<button class="main" data-do="savee">Save changes</button><button class="second" data-do="dele">Delete</button>` : ''}`, 'amt'); hint();
}
function hint(m) { const v = $('amt').value, n = num(v), h = $('hint'); $('amtw').classList.toggle('long', v.length > 8); h.className = m ? 'hint err' : 'hint'; h.textContent = m || (v.includes('+') && n != null ? 'Total ' + f2(n) : n ? (A.pick || A.e ? '' : 'Now tap what it was for') : A.k === 'in' ? 'How much came in? For two paycheques, use +' : 'How much was it?'); }
function grab() { A.v = $('amt').value; if (!A.more) return; A.note = $('a-note').value.trim(); if (validDate($('a-date').value)) A.d = $('a-date').value; if ($('a-by')) A.by = $('a-by').value; A.ref = !!$('a-ref')?.checked; }
function save(c, sure) {
  grab(); const n = num(A.v); if (!n) { hint('Type an amount first.'); $('amt').focus(); return; }
  const e = { id: A.e?.id || fb.newId(H.id), kind: A.k, cat: c, amt: n, date: A.d, note: A.note, at: A.e?.at || Date.now(), by: A.by };
  if (A.v.includes('+')) e.sum = A.v.replace(/\++$/, ''); if (A.ref && A.k === 'out') e.refund = true; if (A.card && A.k === 'out') e.card = A.card; if (A.to) e.to = A.to; if (A.e?.due) e.due = A.e.due;
  /* The same thing may already be there as a regular bill */
  if (!A.e && !sure && !e.refund) { const x = [-1, 0, 1].flatMap(k => B.due(addM(A.d.slice(0, 7), k))).filter(x => x.b.cat === c && !x.skip && (!x.hit || x.hit.auto) && Math.abs(days(x.d, A.d)) <= 5); if (x.length) { Z = { e, x }; sheet(`${head('Is this a regular one?')}<p>${f2(n)} looks like it could be ${x.length === 1 ? 'this one' : 'one of these'}. Pick it so it isn't counted twice.</p>${x.slice(0, 4).map((y, i) => `<button class="second" data-same="${i}">${esc(y.b.name)}, ${dn(y.d)}</button>`).join('')}<button class="main" data-same="no">No, it's something else</button>`); return; } }
  store(e);
}
function store(e, cutId) {
  const old = A.e && clean(A.e), c = B.cat[e.cat]?.name.toLowerCase() || ''; if (e.kind === 'out') local.set('hb-card', e.card || ''); shut();
  if (cutId && cutId !== e.id) both(null, [e], [cutId]); else put(e);
  toast(`${old ? 'Changed' : 'Added'} ${f2(e.amt)}, ${c}`, () => { old ? put(old) : cut(e.id); toast('Undone'); });
}
/* Deleting something a bill filled in also skips that date, so it doesn't come back */
function dele() { const e = clean(A.e), k = e.due && e.due.slice(-10) <= today() && plan.bills?.[e.due.slice(0, -11)]?.auto !== false ? e.due : null; shut(); both(k ? { skips: { [k]: true } } : null, [], [e.id]); toast('Deleted ' + f2(e.amt), () => { both(k ? { skips: { [k]: false } } : null, [e]); toast('Put back'); }); }

/* check what was filled in, one at a time */
function check() { Q = { l: B.check.map(e => e.id), i: 0 }; nextCheck(); }
function nextCheck() {
  let e; while (Q.i < Q.l.length && !(e = ent.find(x => x.id === Q.l[Q.i] && x.auto))) Q.i++; if (!e) { sheet(`${head('All checked', '')}<div class="one">${pic('ins')}<p class="big2">You're caught up</p><p class="hint">${B.safe < 0 ? f0(-B.safe) + ' short before payday.' : f0(B.safe) + ' is safe to spend until payday.'}</p></div><button class="main" data-do="close">Done</button>`); return; }
  Q.id = e.id; const i = ++Q.i, inn = e.kind === 'in';
  sheet(`${head(`${i} of ${Q.l.length}`)}<div class="one">${pic(e.cat)}<h3>${esc(e.note)}</h3><p class="big">${f2(e.amt)}</p><p class="hint">${inn ? 'Expected' : 'Due'} ${dn(e.date)}. Did it ${inn ? 'go into' : 'come out of'} your account?</p></div><button class="main" data-ck="yes">Yes, that amount</button><button class="second" data-ck="not">Not yet</button><div id="diff"><button class="second" data-ck="diff">Yes, a different amount</button></div>`);
}
const future = (id, n) => { const b = plan.bills?.[id]; return b && n && n !== b.amt ? `Use ${f2(n)} from now on` : ''; };
function ck(w) {
  const e = clean(ent.find(x => x.id === Q.id) || {}); if (!e.id) { nextCheck(); return; } const bid = e.due.slice(0, -11);
  if (w === 'diff') { $('diff').innerHTML = `${field('df', `What ${e.kind === 'in' ? 'came in' : 'came out'}? ($) You can add two amounts with +`, '', 'inputmode="text"')}<label class="tk"><input type="checkbox" id="ff">Use this amount from now on</label>${er}<button class="main" data-ck="set">Save amount</button>`; $('df').focus(); return; }
  if (w === 'not') both({ waits: { [e.due]: true } }, [], [e.id]);
  else { if (w === 'set') { const n = num($('df').value); if (!n) { bad('Enter an amount, such as 84.50.'); return; } e.amt = n; if ($('df').value.includes('+')) e.sum = $('df').value.trim(); } e.auto = false; both(w === 'set' && $('ff').checked ? { bills: { [bid]: { amt: e.amt } } } : null, [e]); }
  setTimeout(nextCheck, 30);
}

/* one bill on one date */
function bill(key) {
  const x = [B.due(key.slice(-10, -3)), B.open].flat().find(x => x.key === key); if (!x) return; Z = x; const inn = B.isIn(x.b);
  if (x.hit) { add({ e: x.hit }); return; }
  sheet(`${head(esc(x.b.name))}<div class="one">${pic(x.b.cat)}<p class="hint">${x.skip ? 'Skipped' : x.wait ? 'Waiting to go through' : (inn ? 'Expected ' : 'Due ') + dn(x.d)}. ${FREQ[x.b.freq]}.</p></div>${x.skip ? '<button class="main" data-do="unskip">Put it back</button>' : `${field('ba', 'Amount ($)', x.b.amt.toFixed(2), 'inputmode="text"')}<label class="tk"><input type="checkbox" id="ff">Use this amount from now on</label>${er}<button class="main" data-do="went">${inn ? 'It came in' : 'It went through'}</button><button class="second" data-do="skip">Skip this one</button>`}<button class="second" data-do="editbill">Change this ${inn ? 'payday' : 'bill'}</button>`);
}
function went() { const x = Z, n = num($('ba').value); if (!n) { bad('Enter an amount, such as 84.50.'); return; } const f = $('ff').checked, v = $('ba').value, e = { id: 'f_' + x.key, kind: B.isIn(x.b) ? 'in' : 'out', cat: x.b.cat, amt: n, date: x.wait || x.d > today() ? today() : x.d, note: x.b.name, at: Date.now(), due: x.key, auto: false }; if (v.includes('+')) e.sum = v.trim(); shut(); both(f ? { bills: { [x.b.id]: { amt: n } } } : null, [e]); toast('Saved ' + f2(n), () => { cut(e.id); toast('Undone'); }); }
function editBill(b) {
  Z = { b }; const l = ['fixed', 'flex', 'move', 'in'].flatMap(g => B.cats.filter(c => c.group === g && (!c.off || c.id === b?.cat)));
  sheet(`${head(b ? 'Change ' + esc(b.name) : 'Add a bill or payday')}${field('b-name', 'Name', b?.name, 'maxlength="60"')}<label>Category<select id="b-cat">${opts(l.map(c => [c.id, c.name]), b?.cat)}</select></label>${field('b-amt', 'Usual amount ($)', b ? b.amt.toFixed(2) : '', money)}<label>How often<select id="b-freq">${opts(Object.entries(FREQ), b?.freq || '1m')}</select></label><label>A date it falls on<input id="b-date" type="date" value="${b?.date || today()}"></label><label class="tk"><input type="checkbox" id="b-auto" ${b?.auto === false ? '' : 'checked'}>Fill this in for me on its date</label>${er}<button class="main" data-do="savebill">Save</button>${b ? '<button class="second" data-do="stopbill">Stop it from today</button>' : ''}`);
}
function saveBill() {
  const name = $('b-name').value.trim(), amt = num($('b-amt').value), date = $('b-date').value, freq = $('b-freq').value; if (!name) { bad('Enter a name.'); return; } if (!amt) { bad('Enter the usual amount.'); return; } if (!validDate(date)) { bad('Choose a date.'); return; }
  const o = { name, cat: $('b-cat').value, amt, freq, date, auto: $('b-auto').checked }; if (!Z.b) o.since = date < today() ? date : today(); shut(); patch({ bills: { [Z.b?.id || 'x' + fb.newId(H.id).slice(0, 8)]: o } }); toast('Saved ' + name);
}

/* categories, balances, goal */
function catSheet(id) {
  Z = { id }; const c = B.cat[id], l = c ? B.limit(id, ym) : null;
  sheet(`${head(c ? esc(c.name) : 'Add a category')}${field('c-name', 'Name', c?.name, 'maxlength="50"')}${c ? '' : `<label>Type<select id="c-g">${opts([['flex', 'Everyday spending'], ['fixed', 'Bill'], ['in', 'Money in']], 'flex')}</select></label>`}${field('c-lim', `${c?.group === 'in' ? 'Expected in' : 'Limit for'} ${mn(ym, { month: 'long' })} ($)`, l == null ? '' : l, money + ' placeholder="No limit"')}<label class="tk"><input type="checkbox" id="c-all" ${c ? '' : 'checked'}>Use this for every later month too</label>${c?.auto && c.limits?.[ym] == null ? '<p class="s">This adds up the regular bills in the category. Change it only if you want a fixed amount.</p>' : ''}${er}<button class="main" data-do="savecat">Save</button>${c && c.group === 'flex' ? '<button class="second" data-do="offcat">Stop using this category</button>' : ''}`);
}
function saveCat() {
  const c = B.cat[Z.id], name = $('c-name').value.trim(), t = $('c-lim').value.trim(), v = t ? num(t) : null, every = $('c-all').checked; if (!name) { bad('Enter a name.'); return; } if (t && v == null) { bad('Enter an amount, or leave it empty.'); return; }
  const o = { name }, id = Z.id || 'x' + fb.newId(H.id).slice(0, 8); if (!c) Object.assign(o, { group: $('c-g').value, order: 150 });
  if (v !== (c ? B.limit(id, ym) : null) || every) { const l = { [ym]: v }, nx = addM(ym, 1); if (every) for (const k of Object.keys(c?.limits || {})) { if (k > ym) l[k] = fb.del(); } else if (!(nx in (c?.limits || {}))) { const k = Object.keys(c?.limits || {}).filter(x => x < ym + '~').sort().pop(); l[nx] = k ? c.limits[k] : null; } o.limits = l; }
  shut(); patch({ cats: { [id]: o } }); toast('Saved ' + name);
}
const one = (t, h, f, v, act, x = '') => sheet(`${head(t)}${h ? `<p>${h}</p>` : ''}${x}${field('v1', f, v, money)}${er}<button class="main" data-do="${act}">Save</button>`, 'v1');
function goal() { const g = plan.goal || {}; sheet(`${head('Savings goal')}${field('g-name', 'Saving for', g.name, 'maxlength="40"')}${field('g-t', 'Goal ($)', g.target || '', money)}${field('g-h', 'Already saved before you started here ($)', g.have || 0, money)}${er}<button class="main" data-do="savegoal">Save</button>`); }

/* settings */
function gear() {
  const own = H.owner === user.uid;
  sheet(`${head('Settings')}<div><h3>Appearance</h3><div class="seg" role="group" aria-label="Appearance">${[['auto', 'Same as phone'], ['light', 'Light'], ['dark', 'Dark']].map(m => `<button data-mode="${m[0]}" aria-pressed="${mode === m[0]}">${m[1]}</button>`).join('')}</div></div><section class="card"><h3>People</h3><ul>${H.people.map(p => `<li class="pr"><span><b>${esc(p.name || p.email)}</b><small class="s">${esc(p.email)}</small></span>${own && p.email !== user.email ? `<button class="link" data-rm="${esc(p.email)}">Remove</button>` : ''}</li>`).join('')}</ul>${own ? '<button class="second" data-do="invite">Share with your partner</button>' : ''}</section><button class="second" data-do="bal">Update your account balance</button>${hasCard() ? '' : '<button class="second" data-do="newcard">Add a credit card or debt</button>'}<button class="second" data-do="export">Save a copy of your data</button><button class="second" data-do="bringin">Bring in a file</button><button class="second" data-do="out">Sign out</button>${own ? '<button class="second over" data-do="wipe">Delete this budget</button>' : ''}<p class="s">Signed in as ${esc(user.email)}</p>`);
}
const invite = () => sheet(`${head('Share with your partner')}<p>They'll see and change everything in this budget. Use the email they sign in with.</p>${field('i-n', 'Their name', '', 'maxlength="20"')}${field('i-e', 'Their email', '', 'type="email"')}${er}<button class="main" data-do="doinvite">Share</button>`);
function doInvite() { const e = $('i-e').value.trim().toLowerCase(), n = $('i-n').value.trim(); if (!n) { bad('Enter their name.'); return; } if (!/^\S+@\S+\.\S+$/.test(e)) { bad('Enter their email.'); return; } if (H.people.some(p => p.email === e)) { bad('They already have access.'); return; } send(fb.people(H.id, [...H.people, { email: e, name: n }])); sheet(`${head('Almost done')}<p>${esc(n)} can now open this budget. Send them this link, and ask them to sign in with ${esc(e)}.</p><label>Link<input id="lnk" readonly value="${esc(location.origin + location.pathname)}"></label><button class="main" data-do="copylink">Copy link</button>`); }
function backup() { return { app: 'house-budget', v: 1, name: H.name, plan: clean(plan), entries: clean(ent) }; }
async function exportAll() { let b = backup(); try { b.entries = clean(await fb.all(H.id)); } catch { toast("You're offline, so the copy may miss older entries."); } const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(b)], { type: 'application/json' })); a.download = `house-budget-${today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2e4); }
const bringIn = first => sheet(`${head(first ? 'Bring in a saved copy' : 'Bring in a file', first ? 'Back' : 'Close')}<p>${first ? 'Choose the file with your budget in it.' : 'A list of changes is shown to you first. A full saved copy replaces your bills, limits, goals and matching entries right away, so save a copy of today\'s first if you may want to go back.'}</p><label>File<input id="file" type="file" accept="application/json,.json"></label>${er}<button class="main" data-do="dobring">${first ? 'Open my budget' : 'Bring it in'}</button>`);
function readBackup(t) { const b = JSON.parse(t); if (b.app !== 'house-budget' || !b.plan?.cats || !Array.isArray(b.entries) || b.entries.some(e => !e.id || !/^[\w-]{1,80}$/.test(e.id) || !(e.amt > 0) || !validDate(e.date) || !['in', 'out'].includes(e.kind) || !e.cat)) throw 0; return b; }
/* A list of changes: how much more may be spent in one month, and bills to stop. Shown first, and saved only after a tap */
function readChanges(b) {
  const m = b.month; if (!/^\d{4}-\d\d$/.test(m)) throw 0; const t = B.month(m).by, l = [], limits = {}, old = {};
  for (const [id, v] of Object.entries(b.left || {})) {
    const c = B.cat[id]; if (!c || !(v >= 0)) continue; const was = B.limit(id, m), now = Math.ceil(Math.max(0, t[id] || 0) + v), nx = addM(m, 1), has = k => c.limits && k in c.limits;
    l.push([c.name, was == null ? 'No limit' : f0(was), f0(now)]); limits[id] = { limits: { [m]: now } }; old[id] = { limits: { [m]: has(m) ? c.limits[m] : fb.del() } };
    if (!has(nx)) { const k = Object.keys(c.limits || {}).filter(x => x <= m).sort().pop(); limits[id].limits[nx] = k ? c.limits[k] : null; old[id].limits[nx] = fb.del(); }
  }
  const stop = (b.stop || []).filter(id => plan.bills?.[id] && !plan.bills[id].end); return { m, l, stop, new: { cats: limits, bills: Object.fromEntries(stop.map(id => [id, { end: today() }])) }, old: { cats: old, bills: Object.fromEntries(stop.map(id => [id, { end: null }])) } };
}
function showChanges(z) { Z = z; sheet(`${head('Check these changes')}${z.l.length ? `<section class="card"><h3>Limits for ${mn(z.m)}</h3><table><tr><th>Category</th><th>Now</th><th>New</th></tr>${z.l.map(x => `<tr><td>${esc(x[0])}</td><td>${x[1]}</td><td><b>${x[2]}</b></td></tr>`).join('')}</table><p class="s">New limits include what you've already spent this month. Later months stay as they are.</p></section>` : ''}${z.stop.length ? `<p>Stops from today: ${z.stop.map(id => esc(plan.bills[id].name)).join(', ')}.</p>` : ''}<button class="main" data-do="usechanges">Save these changes</button><button class="second" data-do="close">Leave things as they are</button>`); }
async function doBring(btn) {
  let b; try { const x = await $('file').files[0].text(), j = JSON.parse(x); if (H && j.app === 'house-budget-changes') { showChanges(readChanges(j)); return; } b = readBackup(x); } catch { bad("That file isn't a saved budget. Choose the one ending in .json."); return; }
  btn.disabled = true; btn.textContent = 'Bringing it in'; try { if (H) await fb.bring(H.id, b.plan, b.entries); else await fb.create(b.name || 'House budget', user.name || user.email.split('@')[0], b.plan, b.entries, bare); shut(); toast(`Your budget is ready, with ${pl(b.entries.length, 'entr').replace(/entrs$/, 'entries').replace(/entr$/, 'entry')}`); } catch (e) { console.warn(e); bad(why(e)); btn.disabled = false; btn.textContent = 'Try again'; }
}

/* setup */
const SB = [['Rent or mortgage', 'rent', 1400], ['Phone', 'phone', 65], ['Internet', 'phone', 80], ['Car loan', 'carloan', 310], ['Insurance', 'ins', 140], ['Hydro', 'util', 95], ['Streaming', 'subs', 18]];
function setup() { Z = { s: 1, name: user.name || '', have: '', pay: '', freq: '2w', next: addD(today(), 7), b: SB.map(b => ({ on: false, amt: b[2], d: addD(today(), 5) })) }; step(); }
function step() {
  const z = Z, d = `<div class="dots" role="img" aria-label="Step ${z.s} of 4">${[1, 2, 3, 4].map(i => `<i class="${i <= z.s ? 'on' : ''}"></i>`).join('')}</div>`, nx = t => `${er}<button class="main" data-do="next">${t}</button>${z.s > 1 ? '<button class="second" data-do="prev">Back</button>' : ''}`;
  if (z.s === 1) sheet(`${head("Let's set up your budget", 'Leave')}${d}<p>It takes about two minutes. You can share it with a partner afterwards.</p>${field('s-a', 'Your first name', z.name, 'maxlength="20"')}${nx('Next')}<button class="second" data-do="bringfirst">I have a saved copy to bring in</button>`, 's-a');
  if (z.s === 2) sheet(`${head('Your money', 'Leave')}${d}${field('s-h', 'In your account today ($)', z.have, money)}${field('s-p', 'Your usual pay ($)', z.pay, money)}<label>How often<select id="s-f">${opts(Object.entries(FREQ).filter(f => ['1w', '2w', 'pay', '1m'].includes(f[0])), z.freq)}</select></label><label>Your next payday<input id="s-n" type="date" min="${addD(today(), 1)}" value="${z.next}"></label>${nx('Next')}`, 's-h');
  if (z.s === 3) sheet(`${head('Your regular bills', 'Leave')}${d}<p>Tick the ones you pay each month, then fix the amount and the next date.</p><div>${SB.map((b, i) => `<div class="tick"><input type="checkbox" id="s-c${i}" ${z.b[i].on ? 'checked' : ''}>${pic(b[1])}<label for="s-c${i}">${b[0]}</label><input id="s-m${i}" ${money} aria-label="${b[0]} amount in dollars" value="${z.b[i].amt}"><input id="s-d${i}" type="date" aria-label="${b[0]} next date" value="${z.b[i].d}"></div>`).join('')}</div>${nx('See my number')}`);
  if (z.s === 4) { const x = budget(z.plan = setupPlan(), [], today()); sheet(`${head("You're set", 'Leave')}${d}<section class="hero ${x.safe < 0 ? 'short' : ''}"><p>${x.safe < 0 ? 'Short before payday' : 'Safe to spend until payday'}</p><div class="big">${f0(Math.abs(x.safe))}</div><p class="pb">${f0(x.left)} now, less ${f0(x.owe)} in bills before ${dn(x.payday)}</p></section>${nx('Open my budget')}`); }
}
function setupPlan() { const z = Z, bills = { pay: { name: 'Pay', cat: 'pay', amt: z.p, freq: z.freq, date: z.next, since: z.next } }; z.b.forEach((b, i) => { if (b.on) bills['s' + i] = { name: SB[i][0], cat: SB[i][1], amt: b.amt, freq: '1m', date: b.d, since: b.d }; }); return { cats: START(), bills, bal: { amt: z.h, at: Date.now() }, skips: {}, waits: {} }; }
function readStep() { const z = Z; if (z.s === 1) z.name = $('s-a').value.trim(); if (z.s === 2) { z.have = $('s-h').value; z.pay = $('s-p').value; z.freq = $('s-f').value; z.next = $('s-n').value; } if (z.s === 3) SB.forEach((b, i) => z.b[i] = { on: $('s-c' + i).checked, amt: num($('s-m' + i).value) ?? $('s-m' + i).value, d: $('s-d' + i).value }); }
async function fwd(btn) {
  const z = Z; readStep(); let e = ''; if (z.s === 1 && !z.name) e = 'Enter your first name.';
  if (z.s === 2) { z.h = num(z.have); z.p = num(z.pay); e = z.h == null ? 'Enter what is in your account, or 0.' : !z.p ? 'Enter your usual pay.' : !validDate(z.next) || z.next <= today() ? 'Choose a payday after today.' : ''; }
  if (z.s === 3 && z.b.some(b => b.on && (!(b.amt > 0) || !validDate(b.d)))) e = 'Enter an amount and a date for each ticked bill.';
  if (e) { bad(e); return; } if (z.s < 4) { z.s++; step(); return; }
  btn.disabled = true; btn.textContent = 'Saving'; try { await fb.create('House budget', z.name, setupPlan(), [], bare); shut(); } catch (x) { console.warn(x); bad(why(x)); btn.disabled = false; btn.textContent = 'Try again'; }
}

/* ---------- sign in ---------- */
function gate(h) { H = null; $('app').classList.add('out'); $('nav').hidden = $('gear').hidden = true; $('title').textContent = 'House budget'; $('sync').textContent = ''; $('main').innerHTML = `<div class="gate">${h}</div>`; }
const art = `<svg class="path" viewBox="0 0 340 120" aria-hidden="true"><path d="M24 78C90 30 200 20 316 62" fill="none" stroke="var(--on)" stroke-width="3" stroke-dasharray="1 9" stroke-linecap="round"/><circle cx="24" cy="78" r="8" fill="var(--on)"/><circle cx="316" cy="62" r="13" fill="var(--on)"/><path d="M311 62l4 4 7-8" fill="none" stroke="var(--hero)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${[['phone', 94, 48], ['ins', 168, 34], ['rent', 242, 38]].map(([c, x, y]) => `<circle cx="${x}" cy="${y}" r="18" fill="${lk(c)[1]}" stroke="#1b2429" stroke-width="2"/><g transform="translate(${x - 10.5} ${y - 10.5}) scale(.875)" fill="none" stroke="#1b2429" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="${P[lk(c)[0]]}"/></g>`).join('')}</svg>`;
const welcome = () => gate(`<section class="hero"><h2>Know what's safe to spend until payday</h2>${art}</section><button class="main" data-do="google">Continue with Google</button><p class="err" id="ger" role="alert"></p><details><summary>Use email and a password ${ic('down')}</summary><form id="ef">${field('e-e', 'Email', '', 'type="email" autocomplete="username"').replace('autocomplete="off" ', '')}${field('e-p', 'Password (8 or more characters)', '', 'type="password" autocomplete="current-password" minlength="8"').replace('autocomplete="off" ', '')}<button class="second" data-do="esign" type="submit">Sign in</button><button class="second" data-do="enew" type="button">Create an account</button><button class="link" data-do="ereset" type="button">Forgot my password</button></form></details><p class="s">Only the people you share your budget with can see it.</p>`);
const AE = { 'auth/popup-closed-by-user': '', 'auth/cancelled-popup-request': '', 'auth/popup-blocked': 'Your browser blocked the sign-in window. Allow pop-ups, or use email and a password.', 'auth/unauthorized-domain': "Sign-in isn't turned on for this web address yet.", 'auth/operation-not-allowed': "This way to sign in isn't turned on yet.", 'auth/configuration-not-found': "Sign-in isn't turned on yet.", 'auth/email-already-in-use': 'That email already has an account. Press Sign in.', 'auth/invalid-credential': "That email and password don't match.", 'auth/weak-password': 'Use a longer password.', 'auth/password-does-not-meet-requirements': 'Use a longer password.', 'auth/invalid-email': 'Check the email address.', 'auth/missing-password': 'Enter your password.', 'auth/too-many-requests': 'Too many tries. Wait a few minutes.', 'auth/network-request-failed': "You're offline. Connect and try again." };
async function auth(f, ok) { const g = $('ger'); g.textContent = ''; try { await f(); if (ok) g.textContent = ok; } catch (e) { console.warn(e?.code); g.textContent = AE[e?.code] ?? "Sign-in didn't work. Try again."; } }

const shell = h => { H = h; bare = null; $('app').classList.remove('out'); $('nav').hidden = $('gear').hidden = false; };
const fresh = () => gate(`<section class="hero"><h2>Hi${user.name ? ' ' + esc(user.name) : ''}. Let's find your number</h2>${art}</section><button class="main" data-do="setup">Set up my budget</button><button class="second" data-do="bringfirst">I have a saved copy to bring in</button><p class="s">Joining someone else's budget? Ask them to share it with ${esc(user.email)}. It will open here by itself.</p><button class="link" data-do="out">Sign out</button>`);
let watching = null;
function open(h) {
  h.people ||= []; if (watching === h.id) { if (H) { H = h; draw(); } return; }
  stops.splice(0).forEach(f => f()); watching = h.id; plan = null; ent = []; live = { p: false, e: false }; gate('<p class="hint">Loading your budget</p>');
  const fail = e => { console.warn(e?.code); watching = null; if (H) toast('This budget stopped updating. Close the app and open it again.'); }, lost = { p: false, e: false }, upd = (k, m) => { if (!m.fromCache) live[k] = true; lost[k] = m.hasPendingWrites; wait = lost.p || lost.e; draw(); fillSoon(); };
  stops.push(fb.watchPlan(h.id, (p, m) => {
    if (p) { plan = p; if (!H) shell(h); } else if (!plan && !m.fromCache && bare !== h.id) { if (!$('dlg').open) fresh(); bare = h.id; }
    upd('p', m);
  }, fail), fb.watchEntries(h.id, addM(today().slice(0, 7), -13) + '-01', (l, m) => { ent = l.filter(e => typeof e.amt === 'number' && validDate(e.date)); upd('e', m); }, fail));
}
let stopHomes = null;
fb.onUser(u => {
  stopHomes?.(); stopHomes = null; stops.splice(0).forEach(f => f()); user = u; H = null; plan = null; watching = bare = null;
  if (!u) { welcome(); return; }
  if (!u.ok) { gate(`<section class="hero"><h2>Check your email</h2><p class="pb">We sent a link to ${esc(u.email)}. Open it, then come back here.</p></section><button class="main" data-do="recheck">I've opened the link</button><button class="second" data-do="again">Send it again</button><button class="link" data-do="out">Sign out</button><p class="err" id="ger" role="alert"></p>`); return; }
  gate('<p class="hint">Loading your budget</p>');
  stopHomes = fb.watchHomes((l, cached) => {
    if (l.length) { l.sort((a, b) => (a.owner === user.uid) - (b.owner === user.uid) || b.at - a.at); open(l.find(h => h.id === local.get('hb-home')) || l[0]); return; }
    if (cached) { if (!navigator.onLine) gate('<p class="hint">You\'re offline. Connect once to load your budget.</p>'); return; }
    stops.splice(0).forEach(f => f()); watching = bare = null; if (!$('dlg').open) fresh(); else H = null;
  }, e => { console.warn(e?.code); gate(`<p class="hint">${/permission|not-found|failed-precondition/.test(e?.code) ? "The database isn't ready yet, or it's still locked." : "Your budget couldn't load. Check your connection."}</p><button class="main" data-do="reload">Try again</button><button class="link" data-do="out">Sign out</button>`); }, id => id === watching);
});

/* ---------- presses ---------- */
const go = t => { tab = t; q = ''; if (t === 'home') ym = today().slice(0, 7); draw(); $('main').scrollTop = 0; document.querySelector(`#nav [data-tab="${t}"]`)?.focus({ preventScroll: true }); };
const DO = {
  add: () => add(), check, close: shut, older: () => { shown += 60; draw(); }, more: () => { grab(); A.more = true; drawAdd(); $('a-note').focus(); }, allcats: () => { grab(); A.all = true; drawAdd(); }, savee: () => save(A.e.cat), dele, went, newbill: () => editBill(), editbill: () => editBill({ ...plan.bills[Z.b.id], id: Z.b.id }), savebill: saveBill,
  stopbill: () => { const id = Z.b.id; shut(); patch({ bills: { [id]: { end: today() } } }); toast('Stopped ' + Z.b.name, () => { patch({ bills: { [id]: { end: null } } }); toast('Put back'); }); },
  skip: () => { const k = Z.key; shut(); patch({ skips: { [k]: true } }); toast('Skipped', () => { patch({ skips: { [k]: false } }); toast('Put back'); }); }, unskip: () => { const k = Z.key; shut(); patch({ skips: { [k]: false } }); toast('Put back'); },
  newcat: () => catSheet(), savecat: saveCat, offcat: () => { const id = Z.id; shut(); patch({ cats: { [id]: { off: true } } }); toast('Category hidden', () => { patch({ cats: { [id]: { off: false } } }); toast('Put back'); }); },
  bal: () => one('Your account balance', 'Enter what your bank shows right now. Anything you add after this comes off it or goes on it.', 'In your account now ($)', plan.bal ? B.left.toFixed(2) : '', 'savebal'), savebal: () => { const n = num($('v1').value); if (n == null) { bad('Enter an amount, or 0.'); return; } shut(); patch({ bal: { amt: n, at: Date.now() } }); toast('Balance updated'); },
  savedebt: () => { const n = num($('v1').value), id = Z; if (n == null) { bad('Enter the balance, or 0 if it is paid off.'); return; } shut(); patch({ debts: { [id]: { bal: n, at: Date.now(), asOf: today() } } }); toast('Balance updated'); },
  newcard: () => sheet(`${head('Add a card or debt')}${field('n-n', 'Name', 'Credit card', 'maxlength="40"')}${field('n-b', 'What you owe ($)', '', money)}${field('n-r', 'Interest rate (%)', '', money)}${field('n-l', 'Credit limit ($, optional)', '', money)}<label class="tk"><input type="checkbox" id="n-c" checked>It's a card we buy things with</label>${er}<button class="main" data-do="savecard">Save</button>`),
  savecard: () => { const name = $('n-n').value.trim(), bal = num($('n-b').value), rate = num($('n-r').value), limit = num($('n-l').value), card = $('n-c').checked; if (!name || bal == null || rate == null) { bad('Enter the name, what you owe and the rate.'); return; } const o = { name, bal, base: bal, rate, card, pay: card ? 'cc' : 'move', order: Object.keys(plan.debts || {}).length + 1, at: Date.now(), asOf: today() }; if (limit) o.limit = limit; shut(); patch({ debts: { ['x' + fb.newId(H.id).slice(0, 8)]: o } }); toast('Saved ' + name); },
  goal, savegoal: () => { const t = num($('g-t').value), h = num($('g-h').value || '0'); if (!t) { bad('Enter a goal amount.'); return; } if (h == null) { bad('Enter what you have saved, or 0.'); return; } shut(); patch({ goal: { name: $('g-name').value.trim() || 'Savings', target: t, have: h } }); toast('Goal saved'); }, saveadd: () => add({ cat: 'save' }),
  invite, doinvite: doInvite, copylink: () => navigator.clipboard.writeText($('lnk').value).then(() => toast('Link copied'), () => $('lnk').select()), export: exportAll, bringin: () => bringIn(false), bringfirst: () => bringIn(true), dobring: doBring,
  wipe: () => sheet(`${head('Delete this budget?')}<p>This removes every entry, bill and limit for everyone who shares it. It can't be undone.</p>${field('w', 'Type DELETE to confirm')}${er}<button class="main danger" data-do="dowipe">Delete everything</button>`), dowipe: async b => { if ($('w').value.trim() !== 'DELETE') { bad('Type DELETE in capital letters.'); return; } b.disabled = true; const id = H.id; stops.splice(0).forEach(f => f()); watching = null; try { await fb.wipe(id); shut(); fresh(); } catch (e) { console.warn(e); bad(why(e)); b.disabled = false; } },
  usechanges: () => { const z = Z; shut(); patch(z.new); toast('Changes saved', () => { patch(z.old); toast('Put back'); }); },
  setup, next: fwd, prev: () => { readStep(); Z.s--; step(); }, out: () => { if (wait && !navigator.onLine) { toast('Go online first, so your last changes are sent.'); return; } fb.signOut(); }, reload: () => location.reload(),
  google: () => auth(fb.google), esign: () => auth(() => fb.signIn($('e-e').value.trim(), $('e-p').value)), enew: () => $('e-p').value.length < 8 ? auth(() => Promise.reject({ code: 'auth/weak-password' })) : auth(() => fb.signUp($('e-e').value.trim(), $('e-p').value)), ereset: () => $('e-e').value.trim() ? auth(() => fb.reset($('e-e').value.trim()), 'If that email has an account, a reset link is on its way.') : ($('ger').textContent = 'Enter your email first.'),
  again: () => auth(fb.sendAgain, 'Sent. Check your spam folder too.'), recheck: () => auth(async () => { if (await fb.recheck()) location.reload(); else $('ger').textContent = "Not confirmed yet. Open the link in the email first."; })
};
document.addEventListener('submit', e => { e.preventDefault(); });
document.addEventListener('click', ev => {
  const t = ev.target.closest('button'); if (!t) { if (ev.target === dlg) shut(); return; } const d = t.dataset;
  if (t.id === 'gear') gear(); else if (t.parentNode.id === 'toast') { $('toast').hidden = true; undo?.(); }
  else if (d.do) DO[d.do](t); else if (d.tab) go(d.tab); else if (d.save) save(d.save); else if (d.ck) ck(d.ck); else if (d.b) bill(d.b); else if (d.c) catSheet(d.c);
  else if (d.m) { ym = addM(ym, +d.m); shown = 60; draw(); } else if (d.e) { const e = ent.find(x => x.id === d.e); if (e) add({ e }); }
  else if (d.k) { grab(); A.k = d.k; A.all = false; A.pick = null; drawAdd(); document.querySelector(`[data-k="${d.k}"]`).focus(); } else if (d.pw != null) { grab(); A.card = d.pw; drawAdd(); document.querySelector(`[data-pw="${d.pw}"]`).focus(); }
  else if (d.dpay) { const x = plan.debts[d.dpay]; add({ cat: x.pay, to: d.dpay }); A.card = ''; drawAdd(); } else if (d.dbal) { Z = d.dbal; const x = B.debts.find(x => x.id === Z); one(esc(x.name) + ' balance', 'Use the balance your bank shows now. Payments and card purchases you log after this change it.', 'What you owe today ($)', x.now.toFixed(2), 'savedebt'); }
  else if (d.mode) { mode = d.mode; local.set('hb-look', mode); look(); for (const b of document.querySelectorAll('[data-mode]')) b.setAttribute('aria-pressed', b.dataset.mode === mode); }
  else if (d.rm) { send(fb.people(H.id, H.people.filter(p => p.email !== d.rm))); shut(); toast('Removed ' + (who(d.rm) || d.rm)); }
  else if (d.same) { const { e, x } = Z; if (d.same === 'no') { store(e); return; } const y = x[+d.same], n = { ...e, due: y.key, note: e.note || y.b.name }; store(n, y.hit?.id); }
  else if (d.p) { const i = $('amt'); let v = i.value; if (A.fresh && !/[+<]/.test(d.p)) v = ''; A.fresh = false; if (d.p === '<') v = v.slice(0, -1); else if (d.p === '+') { if (num(v) != null && !/\+$/.test(v)) v += '+'; } else if (!(d.p === '.' && /\.\d*$/.test(v)) && !/\.\d\d$/.test(v)) v += d.p; i.value = v; hint(); }
});
document.addEventListener('input', e => { if (e.target.id === 'amt') { A.fresh = false; hint(); } if (e.target.id === 'q') { q = e.target.value; shown = 60; $('found').innerHTML = found(); } });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && dlg.open && !/checkbox|file/.test(e.target.type) && e.target.id !== 'amt') { const b = e.target.id === 'df' ? document.querySelector('[data-ck=set]') : $('sheet').querySelector('.main'); if (b) { e.preventDefault(); b.click(); } } });
$('gear').innerHTML = ic('gear');
if (history.state?.sheet) history.replaceState(null, '');
if ('serviceWorker' in navigator && location.hostname !== '127.0.0.1') navigator.serviceWorker.register('sw.js');
