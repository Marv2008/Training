/* The sums behind House budget. No screen or storage code here, so it can be tested on its own. */
export const cents = x => Math.round(x * 100) / 100;
const p2 = n => String(n).padStart(2, '0');
export const iso = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
export const D = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
export const validDate = s => /^\d{4}-\d\d-\d\d$/.test(s || '') && iso(D(s)) === s;
export const addD = (s, k) => { const d = D(s); d.setDate(d.getDate() + k); return iso(d); };
export const addM = (ym, k) => { const [y, m] = ym.split('-').map(Number), d = new Date(y, m - 1 + k, 1, 12); return d.getFullYear() + '-' + p2(d.getMonth() + 1); };
export const dim = ym => { const [y, m] = ym.split('-').map(Number); return new Date(y, m, 0).getDate(); };
export const days = (a, b) => Math.round((D(b) - D(a)) / 864e5);
/* Reads an amount, or amounts added together such as 3089.64+3238.37 */
export const num = v => {
  const s = String(v ?? '').replace(/[$,\s]/g, '').replace(/\++$/, '');
  return /^(\d+\.?\d*|\.\d+)(\+(\d+\.?\d*|\.\d+))*$/.test(s) ? cents(s.split('+').reduce((a, b) => a + +b, 0)) : null;
};

/* Dates a regular bill or payday falls on in month m */
export function dates(b, m) {
  const n = dim(m), out = [];
  if (b.freq === 'pay') {
    const wd = d => { while (d.getDay() % 6 === 0) d.setDate(d.getDate() - 1); return d; };
    out.push(iso(wd(D(m + '-15')))); const e = wd(D(m + '-' + p2(n))); e.setDate(e.getDate() - 1); out.push(iso(wd(e)));
  } else if (/w$/.test(b.freq)) {
    const step = 7 * parseInt(b.freq);
    for (let d = 1; d <= n; d++) { const s = m + '-' + p2(d); if (days(b.date, s) % step === 0) out.push(s); }
  } else {
    const k = parseInt(b.freq), [ay, am, ad] = b.date.split('-').map(Number), [y, mo] = m.split('-').map(Number);
    if (((y - ay) * 12 + mo - am) % k === 0) out.push(m + '-' + p2(Math.min(ad, n)));
  }
  return out.filter(s => (!b.since || s >= b.since) && (!b.end || s < b.end));
}
export const FREQ = { '1w': 'Every week', '2w': 'Every 2 weeks', pay: 'Twice a month (15th and month-end)', '1m': 'Every month', '3m': 'Every 3 months', '4m': 'Every 4 months', '12m': 'Every year' };
const list = o => Object.entries(o || {}).filter(([, v]) => v).map(([id, v]) => ({ id, ...v }));
const gap = { '1w': 3, '2w': 6, pay: 6 };

/* Everything worked out from the plan, the entries and today's date */
export function budget(plan, entries, today) {
  const cats = list(plan.cats).sort((a, b) => (a.order || 0) - (b.order || 0)), cat = Object.fromEntries(cats.map(c => [c.id, c]));
  const bills = list(plan.bills).filter(b => FREQ[b.freq] && (b.freq === 'pay' || validDate(b.date)) && cat[b.cat]);
  const group = e => cat[e.cat]?.group || (e.kind === 'in' ? 'in' : 'flex'), val = e => e.refund ? -e.amt : e.amt, ym = today.slice(0, 7);
  const isIn = b => cat[b.cat].group === 'in';
  const byBill = {}; for (const e of entries) if (e.due) (byBill[e.due.slice(0, -11)] ||= []).push(e);

  /* A bill counts as logged if an entry is linked to it, was linked before its date was changed, or has the same category and amount within 3 days */
  function due(m) {
    return bills.flatMap(b => {
      const mine = byBill[b.id] || [], lost = mine.filter(e => { const d = e.due.slice(-10); return !dates(b, d.slice(0, 7)).includes(d); });
      return dates(b, m).map(d => {
        const key = b.id + '_' + d;
        return { b, d, key, hit: mine.find(e => e.due === key) || lost.find(e => Math.abs(days(e.due.slice(-10), d)) <= (gap[b.freq] || 14)) || entries.find(e => !e.due && !e.refund && e.cat === b.cat && e.amt === b.amt && Math.abs(days(e.date, d)) <= 3), skip: !!plan.skips?.[key], wait: !!plan.waits?.[key] };
      });
    }).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0);
  }
  const auto = (id, m) => cents(bills.filter(b => b.cat === id).reduce((s, b) => s + dates(b, m).length * b.amt, 0));
  /* The latest limit set for month m or earlier. Null means no limit is set */
  function limit(id, m) { const c = cat[id], k = Object.keys(c.limits || {}).filter(x => x <= m).sort().pop(), v = k == null ? null : c.limits[k]; return v ?? (c.auto ? auto(id, m) : null); }
  function month(m) {
    const t = { in: 0, out: 0, move: 0, borrow: 0, by: {}, n: 0 };
    for (const e of entries) if (e.date.slice(0, 7) === m) { const g = group(e), v = val(e); t.n++; t.by[e.cat] = cents((t.by[e.cat] || 0) + v); t[g === 'in' || g === 'borrow' || g === 'move' ? g : 'out'] += v; }
    for (const k of ['in', 'out', 'move', 'borrow']) t[k] = cents(t[k]);
    return t;
  }

  /* Next payday: the first one after today that has not come in yet */
  let next = null;
  for (let k = 0; k < 13 && !next; k++) next = due(addM(ym, k)).find(x => isIn(x.b) && x.d > today && !x.hit && !x.skip) || null;
  const payday = next?.d || addM(ym, 1) + '-01';

  /* Safe to spend. Money in the account, less bills due before payday, less card purchases that no payment covers yet */
  const bal = plan.bal?.at ? plan.bal : null, since = e => bal ? (e.at || 0) > bal.at : e.date.slice(0, 7) === ym;
  const open = [];
  for (let m = addM(ym, -2); m <= payday.slice(0, 7); m = addM(m, 1)) open.push(...due(m).filter(x => !x.hit && !x.skip && !isIn(x.b) && x.d < payday));
  const cards = list(plan.debts).filter(d => d.card), dueFor = d => open.filter(x => x.b.cat === d.pay).reduce((s, x) => s + x.b.amt, 0), after = d => entries.filter(e => (e.at || 0) > (d.at || 0));
  let left = bal ? bal.amt : 0;
  for (const e of entries) if (since(e)) { const g = group(e), v = val(e); if (!e.card) left += g === 'in' || g === 'borrow' ? v : -v; }
  const owe = cents(open.reduce((s, x) => s + x.b.amt, 0));
  /* Bought on a card since its balance was last set, less payments made or planned */
  const change = d => after(d).reduce((s, e) => s + (e.card ? (e.card === d.id ? val(e) : 0) : e.cat === d.pay && (!e.to || e.to === d.id) ? -val(e) : 0), 0);
  const card = cents(cards.reduce((s, d) => s + Math.max(0, change(d) - dueFor(d)), 0));
  left = cents(left);
  const debts = list(plan.debts).sort((a, b) => (a.order || 0) - (b.order || 0)).map(d => ({ ...d, now: Math.max(0, cents(d.bal + change(d))) }));
  const saved = cents((plan.goal?.have || 0) + entries.filter(e => e.cat === 'save').reduce((s, e) => s + val(e), 0));
  /* Bills on or before today that should be filled in by themselves */
  const fill = []; for (let m = addM(ym, -2); m <= ym; m = addM(m, 1)) fill.push(...due(m).filter(x => !x.hit && !x.skip && !x.wait && x.b.auto !== false && x.d <= today));
  const check = entries.filter(e => e.auto && e.due).sort((a, b) => a.date < b.date ? -1 : 1);
  /* What the rest of this month's pay leaves after the rest of this month's bills */
  const rest = due(ym).filter(x => x.d >= payday && !x.hit && !x.skip), more = cents(rest.reduce((s, x) => s + (isIn(x.b) ? x.b.amt : -x.b.amt), 0));
  return { more, cats, cat, bills, isIn, group, val, due, limit, month, next, payday, days: Math.max(1, days(today, payday)), exact: !!bal, left, open, owe, card, safe: cents(left - owe - card), debts, saved, fill, check };
}

/* A new budget's categories */
export const START = () => ({
  groc: { group: 'flex', name: 'Groceries', order: 10 }, eat: { group: 'flex', name: 'Eating out', order: 20 }, gas: { group: 'flex', name: 'Gas and transit', short: 'Gas', order: 30 }, cloth: { group: 'flex', name: 'Clothes', order: 40 }, home: { group: 'flex', name: 'Home', order: 50 }, health: { group: 'flex', name: 'Health', order: 60 }, fun: { group: 'flex', name: 'Fun', order: 70 }, kids: { group: 'flex', name: 'Kids', order: 80 }, pets: { group: 'flex', name: 'Pets', order: 90 }, gifts: { group: 'flex', name: 'Gifts', order: 100 }, other: { group: 'flex', name: 'Other', order: 110 },
  rent: { auto: true, group: 'fixed', name: 'Rent or mortgage', short: 'Rent', order: 200 }, util: { auto: true, group: 'fixed', name: 'Utilities', order: 210 }, phone: { auto: true, group: 'fixed', name: 'Phone and internet', short: 'Phone', order: 220 }, ins: { auto: true, group: 'fixed', name: 'Insurance', order: 230 }, carloan: { auto: true, group: 'fixed', name: 'Car loan', order: 240 }, subs: { auto: true, group: 'fixed', name: 'Subscriptions', order: 250 }, bank: { auto: true, group: 'fixed', name: 'Loans and bank fees', short: 'Loans', order: 260 },
  pay: { auto: true, group: 'in', name: 'Pay', order: 300 }, extra: { group: 'in', name: 'Extra income', short: 'Extra', order: 310 }, otherin: { group: 'in', name: 'Other money in', short: 'Other', order: 320 }, borrow: { group: 'borrow', name: 'Borrowed', order: 330 },
  cc: { group: 'move', name: 'Credit card payment', short: 'Card payment', order: 400 }, save: { group: 'move', name: 'To savings', short: 'Savings', order: 410 }, move: { group: 'move', name: 'Extra debt payment', short: 'Debt', order: 420 }
});
