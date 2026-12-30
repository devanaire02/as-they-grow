/* The math. Every number on the page comes from here or from js/figures.js.
   Growth is a made-up steady rate, compounded monthly. Taxes are federal unless a line says otherwise. */
const PARENTS = [   // taxable income, married filing jointly; the ordinary and long-term gains rates at that income
  { inc: 300000, ord: .24, cg: .15 }, { inc: 450000, ord: .32, cg: .15 }, { inc: 550000, ord: .35, cg: .15 }, { inc: 800000, ord: .37, cg: .20 }];
const DIV = .013;   // the part of each year's growth a broad U.S. stock index fund pays as qualified dividends

/* Balances on each birthday, 0 to `to`. first: put in at birth. monthly runs from age a to age b. */
function grow({ monthly = 0, g = .06, a = 0, b = 18, first = 0, to = 30 }) {
  const r = Math.pow(1 + g, 1 / 12) - 1, bal = [first], put = [first]; let v = first, p = first;
  for (let y = 0; y < to; y++) { for (let m = 0; m < 12; m++) { v *= 1 + r; if (y >= a && y < b) { v += monthly; p += monthly; } } bal.push(v); put.push(p); }
  return { bal, put };
}

/* What a child's investment income costs. kind: 'interest' (also short-term gains) or 'gain' (also qualified dividends).
   Returns the three layers: nothing, the child's own rate, the parents' rate. */
function kiddie(f, kind, amt, parent) {
  const b = f.kids.base, own = kind === 'gain' ? 0 : .10, up = kind === 'gain' ? parent.cg : parent.ord, cut = (lo, hi) => Math.max(0, Math.min(amt, hi) - lo);
  const L = [{ lo: 0, amt: cut(0, b), rate: 0 }, { lo: b, amt: cut(b, 2 * b), rate: own }, { lo: 2 * b, amt: cut(2 * b, Infinity), rate: up }];
  L.forEach(l => { l.tax = l.amt * l.rate; });
  return { layers: L, tax: L.reduce((s, l) => s + l.tax, 0) };
}
/* The same income if only the child's own rates applied. */
function ownRates(f, kind, amt) {
  let t = Math.max(0, amt - f.kids.base);
  if (kind === 'gain') return Math.max(0, t - f.cg0) * .15;
  const rates = [.10, .12, .22, .24, .32, .35, .37]; let tax = 0, lo = 0;
  rates.forEach((r, i) => { const hi = f.br[i] ?? Infinity; tax += Math.max(0, Math.min(t, hi) - lo) * r; lo = hi; });
  return tax;
}

/* A UTMA in an index fund for 18 years. Either nothing is sold until 18, or each year's gain is taken up to the line. */
function harvest(f, { monthly, g = .06, parent, take }) {
  let v = 0, basis = 0, tax = 0; const years = [];
  for (let y = 1; y <= 18; y++) {
    const s = grow({ monthly, g: g - DIV, b: 1, first: v, to: 1 }).bal[1], div = (v + monthly * 6) * DIV;
    v = s + div; basis += monthly * 12 + div;
    const open = Math.max(0, v - basis), room = Math.max(0, 2 * f.kids.base - div), took = take ? Math.min(room, open) : y === 18 ? open : 0;
    const last = take && y === 18 ? open : took;           // at 18 it's all sold either way
    basis += last; const t = kiddie(f, 'gain', div + last, parent).tax; tax += t;
    years.push({ age: y, div, took: last, tax: t, v, left: Math.max(0, v - basis) });
  }
  return { years, v, tax };
}

/* 529 to Roth IRA, a year at a time. Each year: the IRA limit, or their pay if that's less. */
function rothMoves(f, { left, pay, limit = f.ira, life = f.kids.rothLife }) {
  const out = []; let l = left, sum = 0;
  while (l > .5 && sum < life - .5 && out.length < 40) { const m = Math.min(l, life - sum, limit, pay); if (m <= 0) break; l -= m; sum += m; out.push(m); }
  return { moves: out, moved: sum, left: l };
}
/* What a set of yearly deposits, made at the start of each year from age a, is worth at age z. */
const worthAt = (moves, a, z, g) => moves.reduce((s, m, i) => s + m * Math.pow(1 + g, z - a - i), 0);

/* A state's benefit for one year of 529 contributions. amounts: what went in for each child, one account apiece.
   counted is the part deducted; credit is dollars off the state tax. upTo marks a credit whose exact size depends on income. */
function stateBenefit(s, { joint, amounts }) {
  const d = s.d529, total = amounts.reduce((a, b) => a + b, 0), cap = joint ? d.joint : d.single, one = d.per === 'return', o = { total, counted: 0, cap: cap || 0, credit: 0, upTo: false };
  if (d.kind === 'credit') { o.upTo = !d.rate; o.credit = !total ? 0 : d.rate ? (one ? Math.min(cap, total * d.rate) : amounts.reduce((a, v) => a + Math.min(cap, v * d.rate), 0)) : cap; }
  if (d.kind === 'deduction') o.counted = d.unlimited ? total : one ? Math.min(cap, total) : amounts.reduce((a, v) => a + Math.min(cap, v), 0);
  return o;
}
/* The same savings held four ways, to each child's 18th birthday. fam: [{ years, amt: { c529, trump, utma, roth } }], a month.
   Every way has the same deposits and the same growth, so only the tax differs. Federal tax; dividends are taxed each year and
   everything else when it's sold at 18. later: Trump account growth, which is taxed as income after 18. */
const NIIT = .038;  // the net investment income tax, IRC §1411. Its rate and income line are set in law
function utmaTax(f, { monthly, years, g, parent }) {
  const { bal, put } = grow({ monthly, g, b: years, to: years }); let paid = 0, tax = 0;
  for (let y = 1; y <= years; y++) { const d = Math.min((bal[y - 1] + bal[y]) / 2 * DIV, bal[y] - put[y] - paid); paid += d; tax += kiddie(f, 'gain', y === years ? d + bal[y] - put[y] - paid : d, parent).tax; }
  return tax;
}
function fourWays(f, { fam, g, parent }) {
  const o = { put: 0, growth: 0, own: 0, utma: 0, mix: 0, c529: 0, later: 0 };
  fam.forEach(({ years, amt }) => {
    const all = Object.values(amt).reduce((a, b) => a + b, 0), gain = m => { const r = grow({ monthly: m, g, b: years, to: years }); return r.bal[years] - r.put[years]; };
    o.put += all * 12 * years; o.growth += gain(all); o.own += gain(all) * (parent.cg + NIIT); o.utma += utmaTax(f, { monthly: all, years, g, parent }); o.mix += utmaTax(f, { monthly: amt.utma, years, g, parent }); o.later += gain(amt.trump);
  });
  return o;
}
if (typeof module !== 'undefined') module.exports = { PARENTS, DIV, NIIT, utmaTax, fourWays, grow, kiddie, ownRates, harvest, rothMoves, worthAt, stateBenefit };
