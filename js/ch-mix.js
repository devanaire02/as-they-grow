/* Your family's mix: a post for each child, stacked by account, checked against the year's limits. Amounts are a month. */
const KINDS = [['c529', '529 plan', '#b98f42'], ['trump', 'Trump account', '#dfc48c'], ['utma', 'UTMA', '#8d7650'], ['roth', 'Roth IRA', '#eee0bf']];
const famOk = f => Array.isArray(f) && f.length && f.length < 5 && f.every(c => c && ['age', 'c529', 'trump', 'utma', 'roth'].every(k => Number.isFinite(c[k]) && c[k] >= 0));
const at18 = c => { const o = {}; KINDS.forEach(([k]) => { o[k] = grow({ monthly: c[k], g: S.g, b: 18 - c.age, to: Math.max(0, 18 - c.age) }).bal.at(-1); }); return o; };
chapter({ id: 'mix', name: 'Your family’s mix', steps: ['This year', 'By 18'],
  build() {
    if (!famOk(S.fam)) S.fam = clone(FIRST.fam); const n = S.fam.length;
    $('#page').innerHTML = `<div class="head"></div><div class="pic"></div><div class="kids" style="--n:${n}">${S.fam.map((c, i) => `<div class="kid"><h2>Child ${i + 1}${n > 1 ? `<button type="button" data-drop="${i}">Remove</button>` : ''}</h2><label><span>Age now</span><input type="number" min="0" max="17" data-fam="${i}:age" value="${c.age}"></label>${KINDS.map(([k, t, f]) => `<label><span><i style="background:${f}"></i>${t}</span><input type="number" min="0" step="25" data-fam="${i}:${k}" value="${c[k]}" aria-label="Child ${i + 1}, ${t}, dollars a month"></label>`).join('')}</div>`).join('')}</div><div class="acts2">${n < 4 ? '<button type="button" id="addkid">Add a child</button>' : ''}<button type="button" id="clearkids">Start over</button><span style="color:var(--mute)">Dollars a month</span></div>`;
    $('#panel').innerHTML = '<div class="dial"></div><div id="facts"></div>';
    $('#page').onclick = e => { const t = e.target.closest('button'); if (!t) return; if (t.dataset.drop) S.fam.splice(+t.dataset.drop, 1); else if (t.id === 'addkid') S.fam.push({ age: 0, c529: 250, trump: 0, utma: 0, roth: 0 }); else if (t.id === 'clearkids') S.fam = clone(FIRST.fam); else return; keep(); this.build(); show(this, at, at); };
  },
  typed(e) { const [i, k] = e.dataset.fam.split(':'), v = Math.max(0, Math.min(k === 'age' ? 17 : 20000, parseFloat(e.value) || 0)); S.fam[i][k] = k === 'age' ? Math.floor(v) : v; keep(); this.panel(at); this.paint(at, 1); },
  text(i) { const y = S.fam.reduce((t, c) => t + KINDS.reduce((a, [k]) => a + c[k] * 12, 0), 0), z = S.fam.reduce((t, c) => t + Object.values(at18(c)).reduce((a, b) => a + b, 0), 0);
    return i ? ['By the time they’re 18', `This pace adds up to <b>${near(z, 1000)}</b>.`, `What these amounts would grow to by each child’s 18th birthday at ${pct(S.g)} a year, not counting anything already saved.`] : ['Your family’s mix', `<b>${usd(y)}</b> a year, across ${S.fam.length === 1 ? 'one child' : S.fam.length + ' children'}.`, 'Put in an age and a monthly amount for each account. The stack shows a full year.']; },
  panel(i) {
    said(this.text(i)); const f = F(), kd = f.kids, s = STATES[S.st], d = s.d529, r = stateBenefit(s, { joint: S.joint, amounts: S.fam.map(c => c.c529 * 12) }), dl = $('.dial'), want = Y() + S.st + S.joint;
    if (dl.dataset.m !== want) { dl.dataset.m = want; dl.innerHTML = yearPick() + stPick() + `<div><span class="lab">Filing</span>${stSeg('joint', [[true, 'Married, jointly'], [false, 'On your own']])}</div>`; }
    const L = [], who = n => `<b>Child ${n + 1}</b>`, lim = f.gift * (S.joint ? 2 : 1);
    S.fam.forEach((c, n) => {
      const t = c.trump * 12, ro = c.roth * 12, all = KINDS.reduce((a, [k]) => a + c[k] * 12, 0), div = at18(c).utma * DIV;
      if (t > kd.trump.limit) L.push(['c', `${who(n)}: a Trump account takes ${usd(kd.trump.limit)} a year from everyone. This is ${usd(t - kd.trump.limit)} over.`]);
      if (ro > f.ira) L.push(['c', `${who(n)}: a Roth IRA takes ${usd(f.ira)} a year at most. This is ${usd(ro - f.ira)} over.`]);
      if (ro) L.push(['', `${who(n)} needs at least <b>${usd(Math.min(ro, f.ira))}</b> of pay this year for the Roth IRA.`]);
      if (all > lim) L.push(['c', `${who(n)}: more than ${usd(lim)} in a year from ${S.joint ? 'the two of you' : 'you'} calls for a gift tax return.`]);
      if (div > 2 * kd.base) L.push(['c', `${who(n)}: the UTMA could pay about ${near(div)} in dividends by 18, over the ${usd(2 * kd.base)} kiddie tax line.`]);
    });
    const z = S.fam.map(c => Object.values(at18(c)).reduce((a, b) => a + b, 0));
    facts((i ? rows(S.fam.map((c, n) => [`Child ${n + 1}, in ${18 - c.age} ${18 - c.age === 1 ? 'year' : 'years'}`, near(z[n]), 'g'])) : d.kind === 'credit' ? fig(usd(r.credit), `${r.upTo ? 'at most, ' : ''}off the ${s.n} tax bill for the 529s`, 'g') : fig(usd(r.counted), d.kind === 'deduction' ? `of ${usd(r.total)} into 529s is deducted in ${s.n}${d.per === 'return' && r.total > r.counted ? ', the cap for the whole return' : ''}` : `state deduction in ${s.n} for the 529s`, 'g') + (s.tax && r.counted ? fig(usd(r.counted * s.tax), `off this year’s ${s.n} income tax`, 'g w') : '')) + `<ul class="checks">${L.length ? L.map(([c, t]) => `<li class="${c}">${t}</li>`).join('') : `<li>Everything here fits within ${Y()}’s limits.</li>`}</ul><p class="src">${i ? 'Growth is an example, not a forecast, and leaves out taxes on the UTMA.' : `State rules are for tax year ${STATES_YEAR}. ${link(`${s.n}’s rules`, d.url)}.`}</p>`);
  },
  paint(i, q) {
    const pic = $('.pic'), W = pic.clientWidth, H = pic.clientHeight, n = S.fam.length, gap = px(2.2), col = (W - gap * (n - 1)) / n, w = Math.min(col * .52, px(17)), d = px(.7), top = px(2.6), floor = H - px(.4), V = S.fam.map(c => (i ? at18(c) : Object.fromEntries(KINDS.map(([k]) => [k, c[k] * 12])))), T = V.map(v => Object.values(v).reduce((a, b) => a + b, 0)), max = Math.max(1, ...T); let s = `<defs>${WOOD}</defs>`;
    V.forEach((v, j) => { const x = j * (col + gap) + px(.2), u = (floor - top) / max * q; let y = floor; s += postShape(x, top - px(.3), w, floor, d);
      KINDS.forEach(([k, t, f]) => { const h = v[k] * u; if (h < .3) return; y -= h; s += `<rect x="${x + 1}" y="${y}" width="${w - 2}" height="${h}" fill="${f}"/>`; if (q === 1 && h > px(1.5)) s += txt(x + w + d + px(.6), y + h / 2 + px(.4), 1.12, `${near(v[k], i ? 100 : 1)}`); });
      if (q === 1) s += `<text class="se go" x="${x}" y="${top - px(1)}" style="font-size:${px(1.9)}px">${near(T[j], i ? 100 : 1)}</text>`; });
    s += `<path d="M0 ${floor}H${W}" stroke="var(--ink)" stroke-width="1.5"/>`; pic.innerHTML = `<svg viewBox="0 0 ${W} ${H}">${s}</svg>`;
  },
  async go(i, from) { this.panel(i); if (from === i) return this.paint(i, 1); await tween(1000, q => this.paint(i, q)); } });
