/* The frame: chapters, steps, keys, Present, the choices that are remembered, and the Sources drawer.
   → / Space / Page Down forward, ← / Page Up back, F the last step, Esc out of Present. Nothing moves on a timer, and a
   step has to settle before the next can start. */
const STILL = matchMedia('(prefers-reduced-motion:reduce)').matches;
const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
const usd = n => (n < 0 ? '−$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US'), near = (n, to = 100) => usd(Math.round(n / to) * to);
const pct = (r, d = 0) => (r * 100).toFixed(d).replace(/\.0+$/, '') + '%';
const SHOW = { income: usd, monthly: usd, each529: usd, left: usd, pay: usd, trumpYr: usd, wage: usd, hours: v => v + (v === 1 ? ' hour' : ' hours'), open: v => v + ' years' };
const link = (t, u) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const FIRST = { st: 'IL', who: 'parent', goal: 'any', year: null, parent: 3, income: 20000, monthly: 250, g: .06, kids529: 5, each529: 20000, joint: true, giver: 1, left: 60000, pay: 45000, job: 1, hours: 8, wage: 15, lens: 0,
  open: 18, trumpYr: 3000, fam: [{ age: 15, c529: 500, trump: 100, utma: 100, roth: 200 }, { age: 8, c529: 500, trump: 100, utma: 100, roth: 0 }, { age: 3, c529: 500, trump: 200, utma: 0, roth: 0 }] };
const KEEP = 'aai_atg_v1'; let S = clone(FIRST);
try { const k = JSON.parse(localStorage.getItem(KEEP)); if (k) for (const n in FIRST) if (n in k && (FIRST[n] === null || typeof k[n] === typeof FIRST[n])) S[n] = k[n]; } catch {}
const keep = () => { try { localStorage.setItem(KEEP, JSON.stringify(S)); } catch {} };
const F = () => FIG[S.year] || FIG[yearNow()], Y = () => (FIG[S.year] ? S.year : yearNow());

const CH = []; const chapter = c => CH.push(c);
let cur = null, at = 0, busy = false, again = false, presenting = false;

const ease = q => (q < .5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2);
const tween = (ms, paint) => new Promise(done => { if (STILL || !ms) { paint(1); return done(); } const t0 = performance.now(), f = t => { const q = Math.min(1, Math.max(0, (t - t0) / ms)); paint(ease(q)); q < 1 ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f); });
const wait = ms => new Promise(r => (STILL || !ms ? r() : setTimeout(r, ms)));
const refade = e => { e.classList.remove('fade'); void e.offsetWidth; e.classList.add('fade'); };
const headline = (k, h, l) => { const e = $('.head'); e.innerHTML = `<p class="kicker">${k}</p><h1 class="stmt">${h}</h1><p class="lede">${l}</p>`; refade(e); };
const facts = h => { const e = $('#facts'); if (e.dataset.h === h) return; e.dataset.h = h; e.innerHTML = h; refade(e); };
const fig = (n, p, c = '') => `<div class="fig"><div class="n ${c}">${n}</div><p>${p}</p></div>`;
const rows = r => `<div class="rows">${r.map(([a, b, c = '']) => `<div><span>${a}</span><strong class="${c}">${b}</strong></div>`).join('')}</div>`;
const yearPick = () => `<div class="yr" role="group" aria-label="Tax year">${Object.keys(FIG).map(y => `<button type="button" data-year="${y}" aria-pressed="${+y === Y()}">${y}</button>`).join('')}</div>`;
const stateOptions = () => Object.entries(STATES).map(([k, s]) => `<option value="${k}"${k === S.st ? ' selected' : ''}>${s.n}</option>`).join('');
const px = r => r * parseFloat(getComputedStyle(document.documentElement).fontSize);

/* Drawing: a pine post, and a pencil line across it. */
const WOOD = '<linearGradient id="wood" x1="0" x2="1"><stop offset="0" stop-color="#fffefa"/><stop offset="1" stop-color="#f1e8d5"/></linearGradient>';
const postShape = (x, top, w, floor, d) => `<path d="M${x + w} ${top}l${d} ${-d * .7}V${floor - d * .7}L${x + w} ${floor}Z" fill="#e2d7be"/><path d="M${x} ${top}l${d} ${-d * .7}H${x + w + d}L${x + w} ${top}Z" fill="#f8f1e2"/><rect x="${x}" y="${top}" width="${w}" height="${floor - top}" fill="url(#wood)" stroke="rgba(110,80,20,.4)"/>`;
const pencil = (x1, x2, y) => { let p = `M${x1.toFixed(1)} ${y.toFixed(1)}`; const n = Math.max(4, Math.round((x2 - x1) / 34)); for (let i = 1; i <= n; i++) p += ` L${(x1 + (x2 - x1) * i / n).toFixed(1)} ${(y + (i % 2 ? -.6 : .5)).toFixed(1)}`; return p; };
const txt = (x, y, size, t, o = '') => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" style="font-size:${Math.max(12, px(size)).toFixed(1)}px" ${o}>${t}</text>`;
const dial = (k, name, val, lo, hi, by) => `<label>${name}<span class="v" id="v-${k}">${val}</span><input type="range" data-slide="${k}" min="${lo}" max="${hi}" step="${by}" value="${S[k]}" aria-label="${name}"></label>`;

/* A stack of birthday bars up a post: dark is what went in, light is growth. */
const rungs = (x, w, floor, yr, bal, put, max, from = 1, upTo = Infinity) => { let s = ''; for (let a = from; a < bal.length && a <= upTo; a++) { const y = floor - a * yr + yr * .14, h = yr * .72, b = bal[a] / max * w, c = Math.min(b, put[a] / max * w); if (b < .4) continue; s += `<rect x="${x + 1}" y="${y.toFixed(1)}" width="${b.toFixed(1)}" height="${h.toFixed(1)}" fill="var(--grown)"/><rect x="${x + 1}" y="${y.toFixed(1)}" width="${c.toFixed(1)}" height="${h.toFixed(1)}" fill="var(--goldline)"/>`; } return s; };
/* One post on the left with pencil lines running out to each place the money can go. */
function branches(pic, q, { layers, ways }) {
  const W = pic.clientWidth, H = pic.clientHeight, d = px(.8), top = px(1.4), floor = H - px(1.2), w = W * .2, x = px(.4), n = ways.length, gap = (floor - top) / n, tx = W * .43; let s = `<defs>${WOOD}</defs>` + postShape(x, top, w, floor, d), y = floor;
  layers.forEach(([share, fill, a, b]) => { const h = share * (floor - top - px(1)); y -= h; s += `<rect x="${x + 1}" y="${y}" width="${w - 2}" height="${h}" fill="${fill}"/>` + (a ? `<text class="se" x="${x + w / 2}" y="${y + h / 2}" text-anchor="middle" style="font-size:${px(1.9)}px">${a}</text>` + txt(x + w / 2, y + h / 2 + px(1.6), 1.05, b, 'text-anchor="middle"') : ''); });
  const y0 = y + (floor - y) / 2, x0 = x + w + d;
  ways.forEach(([a, b, c], i) => { const yy = top + gap * (i + .5), e = clamp(q * 1.6 - i * .1, 0, 1), k = tx - px(1.2), col = c ? 'var(--copper)' : 'var(--ink)';
    s += `<path class="pen" pathLength="1" stroke-dasharray="${e} 2" d="M${x0} ${y0}C${x0 + (k - x0) * .55} ${y0} ${x0 + (k - x0) * .45} ${yy} ${k} ${yy}" style="stroke:${c ? 'var(--copperline)' : '#3a352b'}"/>` + (e === 1 ? `<text class="se" x="${tx}" y="${yy + px(.1)}" style="font-size:${px(2.1)}px;fill:${col}">${a}</text>` + txt(tx, yy + px(1.9), 1.2, b, 'class="m"') : ''); });
  pic.innerHTML = `<svg viewBox="0 0 ${W} ${H}">${s}</svg>`;
}
/* The chapters with a page on the left and figures on the right. Each gives text(i), dials(i), panel(i) and paint(i, q). */
const vals = () => $$('#panel .v').forEach(e => { const k = e.id.slice(2); if (SHOW[k]) e.textContent = SHOW[k](S[k]); });
const said = t => { const h = $('.head'); if (h.dataset.k !== t[0]) { h.dataset.k = t[0]; headline(...t); } else { $('.stmt').innerHTML = t[1]; $('.lede').innerHTML = t[2]; } };
const paged = c => chapter({ dials: () => '', ms: () => 900,
  build() { $('#page').innerHTML = '<div class="head"></div><div class="pic"></div>'; $('#panel').innerHTML = '<div class="dial"></div><div id="facts"></div>'; },
  side(i, moving) { const d = $('.dial'), h = this.dials(i); if (!moving) { const f = document.activeElement, key = f && d.contains(f) ? (f.dataset.set ? `[data-set="${f.dataset.set}"]` : f.dataset.slide ? `[data-slide="${f.dataset.slide}"]` : '') : ''; d.hidden = !h; d.innerHTML = h; if (key && $(key, d)) $(key, d).focus(); } vals(); facts(this.panel(i)); },
  slide() { said(this.text(at)); this.side(at, true); this.paint(at, 1); },
  async go(i, from) { said(this.text(i)); this.side(i); if (from === i) return this.paint(i, 1); await tween(this.ms(i, from), q => this.paint(i, q)); }, ...c });

function marks() {
  $('.rail').innerHTML = cur.steps.map((s, i) => `<button type="button" data-i="${i}" class="${i < at ? 'done' : ''}"${i === at ? ' aria-current="step"' : ''}>${s}</button>`).join('');
  const n = CH.indexOf(cur), last = at === cur.steps.length - 1;
  $('#back').setAttribute('aria-disabled', at === 0 && !(presenting && n > 0)); $('#next').setAttribute('aria-disabled', last && !(presenting && n < CH.length - 1)); $('#full').setAttribute('aria-disabled', last);
}
async function show(c, i, from) {
  busy = true; at = i; marks();
  try { await c.go(i, from); } catch (e) { console.error(e); } finally { busy = false; }
  if (again) { again = false; await redraw(); }
}
function openChapter(id, i) {
  const c = CH.find(x => x.id === id) || CH[0]; cur = c; again = false;
  document.body.dataset.view = c.id; document.body.classList.toggle('wide', !!c.wide);
  $('#tabs').innerHTML = CH.map(x => `<button type="button" data-open="${x.id}"${x === c ? ' aria-current="page"' : ''}>${x.name}</button>`).join('');
  $('#page').innerHTML = ''; $('#panel').innerHTML = ''; $('#panel').scrollTop = 0; c.build();
  return show(c, i ?? (presenting ? 0 : c.openAt || 0), -1);
}
/* Draws the open step again after a choice changes. While a step moves, it waits for it. */
function redraw() { if (busy) { again = true; return; } return show(cur, at, at); }
const change = (o, draw = true) => { Object.assign(S, o); keep(); if (draw) return redraw(); };
function step(d) {
  if (busy) return; const i = at + d, n = CH.indexOf(cur);
  if (cur.steps[i]) return show(cur, i, at);
  if (presenting && CH[n + d]) return openChapter(CH[n + d].id, d > 0 ? 0 : CH[n + d].steps.length - 1);
}
const goTo = i => { if (!busy && i !== at) return show(cur, i, at); };
function present(on) { if (presenting === on) return; presenting = on; document.body.classList.toggle('presenting', on); return openChapter(cur.id, on ? 0 : at); }

const SEAL = [46, 36, 26].map((r, q) => { let d = ''; for (let k = 0; k <= 720; k++) { const a = k / 720 * Math.PI * 2, z = r + 5 * Math.cos(12 * a + q * Math.PI); d += (k ? 'L' : 'M') + (z * Math.cos(a)).toFixed(1) + ' ' + (z * Math.sin(a)).toFixed(1); } return `<path d="${d}"/>`; }).join('');
const asOf = () => { $('#asof').textContent = `${Y()} figures, last checked ${new Date(F().kids.lastVerified + 'T12:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`; };

function boot() {
  keptFigures(); $('#seal').innerHTML = SEAL; $('#yr').textContent = new Date().getFullYear(); asOf();
  document.addEventListener('click', e => {
    const t = e.target.closest('button, a'); const d = $('.drawer');
    if (d && !e.target.closest('.drawer')) { d.remove(); if (!t || t.id === 'srcs') return; }
    if (!t) return;
    if (e.detail) t.blur();                                  // a mouse click leaves the keys with the steps
    if (t.matches('.home')) { e.preventDefault(); presenting = false; document.body.classList.remove('presenting'); scrollTo(0, 0); openChapter('start'); }
    else if (t.dataset.open) { scrollTo(0, 0); openChapter(t.dataset.open, t.dataset.step ? +t.dataset.step : undefined); }
    else if (t.dataset.i) goTo(+t.dataset.i);
    else if (t.dataset.year) { change({ year: +t.dataset.year }); asOf(); }
    else if (t.dataset.set) { const [k, v] = t.dataset.set.split(':'); change({ [k]: v === 'true' ? true : v === 'false' ? false : isNaN(v) ? v : +v }); }
    else if (t.id === 'back') step(-1); else if (t.id === 'next') step(1); else if (t.id === 'full') goTo(cur.steps.length - 1);
    else if (t.id === 'present') present(true); else if (t.id === 'exit') present(false); else if (t.id === 'srcs') openSources();
  });
  document.addEventListener('change', e => { const k = e.target.dataset.pick; if (!k) return; const v = e.target.value; change({ [k]: isNaN(v) ? v : +v }); if (e.target.matches('select')) e.target.blur(); });
  document.addEventListener('input', e => { const k = e.target.dataset.slide; if (e.target.dataset.fam) return cur.typed(e.target); if (!k) return; S[k] = +e.target.value; keep(); cur.slide ? cur.slide(k) : redraw(); });
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key, t = e.target;
    if ($('.drawer')) { if (k === 'Escape') $('.drawer').remove(); return; }
    const clicker = k === 'PageDown' || k === 'PageUp'; if (!clicker && k !== 'Escape' && t.matches('select, input, [role=slider]')) return; if (k === ' ' && t.matches('button, a')) return;
    const d = k === 'ArrowRight' || k === ' ' || k === 'PageDown' ? 1 : k === 'ArrowLeft' || k === 'PageUp' ? -1 : 0;
    if (d) { e.preventDefault(); if (!e.repeat) step(d); } else if (k === 'f' || k === 'F') goTo(cur.steps.length - 1); else if (k === 'Escape' && presenting) present(false);
  });
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { cur.build(true); show(cur, at, at); }, 140); });
  document.fonts.ready.then(() => openChapter(location.hash.slice(1) || 'start')).then(() => pullFigures()).then(ch => { if (ch) { asOf(); redraw(); } });
}
