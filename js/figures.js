/* Yearly figures. The built-in copy below keeps the page working when nothing can be pulled. The shared files at
   devanaire02.github.io/figures replace a year when their lastVerified is newer, and add years as they come.
   children.json holds what's under kids; limits.json holds the IRA limit, the gift exclusion and the brackets. */
const FIG = {
  2026: { ira: 7500, gift: 19000, br: [12400, 50400, 105700, 201775, 256225, 640600], cg0: 49450, limChecked: '2026-12-17',
    kids: { doc: { name: 'Rev. Proc. 2025-32', url: 'https://www.irs.gov/pub/irs-drop/rp-25-32.pdf' }, source: 'IRS Rev. Proc. 2025-32 (kiddie tax, dependents, ABLE, savings bonds); IRC §§529, 530, 530A, 6434 and 128 as amended by P.L. 119-21', lastVerified: '2026-12-30',
      base: 1350, depPlus: 450, k12: 20000, rothLife: 35000, rothOpen: 15, rothLook: 5, loanLife: 10000,
      trump: { limit: 5000, employer: 2500, pilot: 1000, bornFrom: 2025, bornTo: 2028, fee: 0.001 },
      esa: { limit: 2000, S: [95000, 110000], MFJ: [190000, 220000] }, able: { limit: 20000, onset: 46, ssi: 100000 }, bonds: { limit: 10000, S: [101800, 116800], MFJ: [152650, 182650] } } },
  2027: { ira: 7500, gift: 20000, br: [12800, 52025, 109125, 208325, 264550, 661375], cg0: 51050, limChecked: '2026-12-17',
    kids: { doc: { name: 'Rev. Proc. 2026-35', url: 'https://www.irs.gov/pub/irs-drop/rp-26-35.pdf' }, source: 'IRS Rev. Proc. 2026-35 (kiddie tax, dependents, ABLE, savings bonds); IRC §§529, 530, 530A, 6434 and 128 as amended by P.L. 119-21', lastVerified: '2026-12-30',
      base: 1400, depPlus: 500, k12: 20000, rothLife: 35000, rothOpen: 15, rothLook: 5, loanLife: 10000,
      trump: { limit: 5000, employer: 2500, pilot: 1000, bornFrom: 2025, bornTo: 2028, fee: 0.001 },
      esa: { limit: 2000, S: [95000, 110000], MFJ: [190000, 220000] }, able: { limit: 20000, onset: 46, ssi: 100000 }, bonds: { limit: 10000, S: [105100, 120100], MFJ: [157600, 187600] } } }
};
const FIG_AT = ['https://devanaire02.github.io/figures/', 'https://raw.githubusercontent.com/devanaire02/figures/main/'], FIG_KEEP = 'aai_atg_figures_v1';
/* True when `got` has every field of `like`, each of the same kind. Extra fields are fine. */
const fits = (like, got) => like === null || got === null ? got !== undefined : Array.isArray(like) ? Array.isArray(got) && like.length === got.length && like.every((v, i) => fits(v, got[i])) : typeof like === 'object' ? typeof got === 'object' && Object.keys(like).every(k => k in got && fits(like[k], got[k])) : typeof like === typeof got;
const clone = o => JSON.parse(JSON.stringify(o));

/* Takes the two shared files and returns true if anything on the page should change. A year whose fields don't match the
   built-in copy is left alone. */
function mergeFigures(children, limits) {
  let changed = false; const like = FIG[2026].kids;
  for (const [y, k] of Object.entries((children && children.years) || {})) {
    const l = limits && limits.years && limits.years[y];
    if (!fits(like, k)) continue;
    if (FIG[y] ? k.lastVerified > FIG[y].kids.lastVerified : l && l.S && l.ira && l.gift) {
      if (!FIG[y]) FIG[y] = { ...clone(FIG[2026]), limChecked: '' };
      FIG[y].kids = clone(k); changed = true;
    }
  }
  for (const [y, l] of Object.entries((limits && limits.years) || {})) {
    const f = FIG[y]; if (!f || !(l.lastVerified > f.limChecked)) continue;
    if ([l.ira, l.gift && l.gift.annual, l.S && l.S.cg0].every(v => typeof v === 'number') && Array.isArray(l.S.br) && l.S.br.length === 6) {
      Object.assign(f, { ira: l.ira, gift: l.gift.annual, br: l.S.br.slice(), cg0: l.S.cg0, limChecked: l.lastVerified }); changed = true;
    }
  }
  return changed;
}
async function pullOne(name) {
  for (const at of FIG_AT) { try { const c = new AbortController(), t = setTimeout(() => c.abort(), 6000), r = await fetch(at + name, { signal: c.signal, cache: 'no-cache' }); clearTimeout(t); if (r.ok) return await r.json(); } catch {} }
  return null;
}
async function pullFigures() {
  const [children, limits, states] = await Promise.all(['children.json', 'limits.json', 'children-states.json'].map(pullOne));
  if (children || limits || states) try { localStorage.setItem(FIG_KEEP, JSON.stringify({ children, limits, states })); } catch {}
  const a = mergeFigures(children, limits), b = mergeStates(states); return a || b;
}
function mergeStates(j) {
  if (!j || !j.states || !(j.updated > STATES_CHECKED)) return false;
  const has = (a, b) => a && Object.keys(b).every(k => k in a), good = Object.entries(j.states).filter(([k, s]) => STATES[k] && has(s, STATES[k]) && has(s.utma, STATES[k].utma) && has(s.d529, STATES[k].d529));
  if (good.length !== Object.keys(STATES).length) return false;
  good.forEach(([k, s]) => { STATES[k] = s; }); STATES_CHECKED = j.updated; if (j.taxYear) STATES_YEAR = j.taxYear; return true;
}
function keptFigures() { try { const k = JSON.parse(localStorage.getItem(FIG_KEEP)); if (k) { mergeFigures(k.children, k.limits); mergeStates(k.states); } } catch {} }
/* This calendar year, or the latest year on file before it. */
const yearNow = (d = new Date()) => { const ys = Object.keys(FIG).map(Number).sort((a, b) => a - b), y = d.getFullYear(); return ys.filter(v => v <= y).pop() || ys[0]; };
if (typeof module !== 'undefined') module.exports = { FIG, mergeFigures, yearNow, fits };
