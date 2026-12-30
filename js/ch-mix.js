/* Your family's mix. What goes in, checked against the year's limits; then the same savings held four ways, so the tax each
   one costs can be seen; then who decides at 18. Amounts are a month. */
const KINDS = [['c529', '529 plan', '#b98f42'], ['trump', 'Trump account', '#dfc48c'], ['utma', 'UTMA', '#8d7650'], ['roth', 'Roth IRA', '#eee0bf']];
const famOk = f => Array.isArray(f) && f.length && f.length < 5 && f.every(c => c && ['age', 'c529', 'trump', 'utma', 'roth'].every(k => Number.isFinite(c[k]) && c[k] >= 0));
const at18 = c => { const o = {}; KINDS.forEach(([k]) => { o[k] = grow({ monthly: c[k], g: S.g, b: 18 - c.age, to: Math.max(0, 18 - c.age) }).bal.at(-1); }); return o; };
const famSum = pick => S.fam.reduce((t, c) => t + pick(at18(c)), 0), theirs = o => o.trump + o.utma + o.roth;
const mixWays = () => fourWays(F(), { fam: S.fam.map(c => ({ years: 18 - c.age, amt: { c529: c.c529, trump: c.trump, utma: c.utma, roth: c.roth } })), g: S.g, parent: PARENTS[S.parent] });
chapter({ id: 'mix', name: 'Your family’s mix', steps: ['What goes in', 'The tax', 'Who decides'],
  build() {
    if (!famOk(S.fam)) S.fam = clone(FIRST.fam); const n = S.fam.length;
    $('#page').innerHTML = `<div class="head"></div><div class="pic"></div><div class="kids" style="--n:${n}">${S.fam.map((c, i) => `<div class="kid"><h2>Child ${i + 1}${n > 1 ? `<button type="button" data-drop="${i}">Remove</button>` : ''}</h2><label><span>Age now</span><input type="number" min="0" max="17" data-fam="${i}:age" value="${c.age}"></label>${KINDS.map(([k, t, f]) => `<label><span><i style="background:${f}"></i>${t}</span><input type="number" min="0" step="25" data-fam="${i}:${k}" value="${c[k]}" aria-label="Child ${i + 1}, ${t}, dollars a month"></label>`).join('')}</div>`).join('')}</div><div class="acts2">${n < 4 ? '<button type="button" id="addkid">Add a child</button>' : ''}<button type="button" id="clearkids">Start over</button><span style="color:var(--mute)">Dollars a month</span></div>`;
    $('#panel').innerHTML = '<div class="dial"></div><div id="facts"></div>';
    $('#page').onclick = e => { const t = e.target.closest('button'); if (!t) return; if (t.dataset.drop) S.fam.splice(+t.dataset.drop, 1); else if (t.id === 'addkid') S.fam.push({ age: 0, c529: 250, trump: 0, utma: 0, roth: 0 }); else if (t.id === 'clearkids') S.fam = clone(FIRST.fam); else return; keep(); this.build(); show(this, at, at); };
  },
  typed(e) { const [i, k] = e.dataset.fam.split(':'), v = Math.max(0, Math.min(k === 'age' ? 17 : 20000, parseFloat(e.value) || 0)); S.fam[i][k] = k === 'age' ? Math.floor(v) : v; keep(); this.panel(at); this.paint(at, 1); },
  text(i) {
    const y = S.fam.reduce((t, c) => t + KINDS.reduce((a, [k]) => a + c[k] * 12, 0), 0), kids = S.fam.length === 1 ? 'one child' : S.fam.length + ' children', w = mixWays(), s = STATES[S.st], top = Math.max(w.own, w.utma, w.mix);
    if (!y) return ['Your family’s mix', 'What could you put in?', 'Type a monthly amount for any account.'];
    return [['Your family’s mix', `<b>${usd(y)}</b> a year, across ${kids}.`, 'Put in an age and a monthly amount for each account. Next: what this mix does to the tax, and who decides at 18.'],
      ['Same savings, four ways', `The tax runs from <b>$0</b> to <b>${near(top)}</b>.`, `However it’s held, you put in <b>${near(w.put)}</b> by their 18th birthdays and it grows by <b>${near(w.growth)}</b>. The account decides how much of that growth goes to tax.`],
      ['When they turn 18', `<b>${near(famSum(o => o.c529), 1000)}</b> of it is still yours to direct.`, `The other <b>${near(famSum(theirs), 1000)}</b> is in their name. The Trump account and Roth IRA open to them at adulthood, and a UTMA is handed over at <b>${s.utma.age}</b> in ${s.n}.`]][i];
  },
  panel(i) {
    said(this.text(i)); const f = F(), kd = f.kids, s = STATES[S.st], d = s.d529, r = stateBenefit(s, { joint: S.joint, amounts: S.fam.map(c => c.c529 * 12) }), dl = $('.dial'), want = i + ':' + Y() + S.st + S.joint + S.parent;
    if (dl.dataset.m !== want) { dl.dataset.m = want; dl.innerHTML = i === 0 ? yearPick() + stPick() + `<div><span class="lab">Filing</span>${stSeg('joint', [[true, 'Married, jointly'], [false, 'On your own']])}</div>` : i === 1 ? yearPick() + `<label>Your taxable income, filing jointly<select data-pick="parent">${PARENTS.map((p, j) => `<option value="${j}"${j === S.parent ? ' selected' : ''}>${usd(p.inc)}${j === 3 ? ' or more' : ''}</option>`).join('')}</select></label>` : stPick(); }
    if (i === 1) {
      const w = mixWays(), save = w.own - w.mix;
      return facts(fig(near(save), 'less federal tax by 18 in this mix than in your own name', 'g') + (w.later >= 50 ? `<p class="note"><b>Still to come:</b> ${near(w.later)} of Trump account growth is taxed as income when it comes out.</p>` : '') + (r.counted && s.tax ? `<p class="note"><b>Plus the state:</b> the 529s take ${usd(r.counted * s.tax)} off this year’s ${s.n} income tax.</p>` : r.credit ? `<p class="note"><b>Plus the state:</b> the 529s take ${r.upTo ? 'up to ' : ''}${usd(r.credit)} off this year’s ${s.n} income tax.</p>` : '')
        + `<p class="note"><b>The $0 has a condition.</b> 529 growth is untaxed when it pays for costs on the list. Otherwise it’s taxed as income, plus 10%.${S.fam.some(c => c.roth) ? ' Roth IRA growth is untaxed after 59½.' : ''}</p><p class="more"><button type="button" data-open="tax" data-step="5" style="border-bottom:1px solid var(--nhair)">See how a UTMA’s tax can be spread out</button></p><p class="src">An example at ${pct(S.g)} a year, sold in one year at 18. “Your own name” includes the ${pct(NIIT, 1)} net investment income tax. State tax is extra.</p>`);
    }
    if (i === 2) return facts(rows(S.fam.map((c, n) => [`Child ${n + 1}, in ${18 - c.age} ${18 - c.age === 1 ? 'year' : 'years'}`, near(Object.values(at18(c)).reduce((a, b) => a + b, 0)), 'g'])) + `<div class="say"><span class="lab">The trade-off</span><ul class="ticks"><li><b>More in the 529</b> leaves more of the growth untaxed and in your hands, as long as it goes to costs on the list.</li><li><b>More in the others</b> gives them money for anything, with more tax and less say from you.</li></ul></div><p class="src">Growth is an example at ${pct(S.g)} a year, not a forecast. Amounts are before tax and leave out anything already saved.</p>`);
    const L = [], who = n => `<b>Child ${n + 1}</b>`, lim = f.gift * (S.joint ? 2 : 1);
    S.fam.forEach((c, n) => {
      const t = c.trump * 12, ro = c.roth * 12, all = KINDS.reduce((a, [k]) => a + c[k] * 12, 0), div = at18(c).utma * DIV;
      if (t > kd.trump.limit) L.push(['c', `${who(n)}: a Trump account takes ${usd(kd.trump.limit)} a year from everyone. This is ${usd(t - kd.trump.limit)} over.`]);
      if (ro > f.ira) L.push(['c', `${who(n)}: a Roth IRA takes ${usd(f.ira)} a year at most. This is ${usd(ro - f.ira)} over.`]);
      if (ro) L.push(['', `${who(n)} needs at least <b>${usd(Math.min(ro, f.ira))}</b> of pay this year for the Roth IRA.`]);
      if (all > lim) L.push(['c', `${who(n)}: more than ${usd(lim)} in a year from ${S.joint ? 'the two of you' : 'you'} calls for a gift tax return.`]);
      if (div > 2 * kd.base) L.push(['c', `${who(n)}: the UTMA could pay about ${near(div)} in dividends by 18, over the ${usd(2 * kd.base)} kiddie tax line.`]);
    });
    facts((d.kind === 'credit' ? fig(usd(r.credit), `${r.upTo ? 'at most, ' : ''}off the ${s.n} tax bill for the 529s`, 'g') : fig(usd(r.counted), d.kind === 'deduction' ? `of ${usd(r.total)} into 529s is deducted in ${s.n}${d.per === 'return' && r.total > r.counted ? ', the cap for the whole return' : ''}` : `state deduction in ${s.n} for the 529s`, 'g') + (s.tax && r.counted ? fig(usd(r.counted * s.tax), `off this year’s ${s.n} income tax`, 'g w') : '')) + `<ul class="checks">${L.length ? L.map(([c, t]) => `<li class="${c}">${t}</li>`).join('') : `<li>Everything here fits within ${Y()}’s limits.</li>`}</ul><p class="src">State rules are for tax year ${STATES_YEAR}. ${link(`${s.n}’s rules`, d.url)}.</p>`);
  },
  paint(i, q) {
    $('.kids').hidden = $('.acts2').hidden = i > 0;
    const pic = $('.pic'), W = pic.clientWidth, H = pic.clientHeight, d = px(.7); let s = `<defs>${WOOD}</defs>`; const se = (x, y, size, t, c = '', o = '') => `<text class="se ${c}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" style="font-size:${Math.max(14, px(size)).toFixed(1)}px" ${o}>${t}</text>`;
    if (i === 1) {
      const w = mixWays(), all = Math.max(1, w.growth), some = famSum(theirs) > .5, held = famSum(o => o.c529) > .5, gap = px(2), col = (W - gap * 3) / 4, pw = col - d - px(.6), top = px(5.6), floor = H - px(6.4), u = (floor - top) / all, age = STATES[S.st].utma.age, mid = 'text-anchor="middle"';
      [['Your own name', w.own, 0, 'You decide, at any age', 'For anything'], ['All in a UTMA', w.utma, 0, `Theirs at ${age}`, 'For anything'], ['Your mix', w.mix, w.later, some && held ? 'Some yours, some theirs' : some ? 'Theirs as adults' : 'You decide, at any age', 'The amounts you put in'], ['All in a 529', w.c529, 0, 'You decide, at any age', 'For costs on the list']].forEach(([n, tax, later, a, b], j) => {
        const x = j * (col + gap) + px(.2), e = clamp(q * 1.9 - j * .3, 0, 1), cx = x + pw / 2, yg = floor - w.growth * u * e, th = tax * u * e, lh = later * u * e, mine = j === 2;
        s += postShape(x, top - px(.2), pw, floor, d) + `<rect x="${x + 1}" y="${yg}" width="${pw - 2}" height="${Math.max(0, floor - yg)}" fill="var(--${mine ? 'goldline' : 'grown'})"/>`;
        if (lh > .4) s += `<rect x="${x + 1}" y="${yg + th}" width="${pw - 2}" height="${lh}" fill="url(#later)"/>`; if (th > .2) s += `<rect x="${x + 1}" y="${yg}" width="${pw - 2}" height="${Math.max(2, th)}" fill="var(--copperline)"/>`;
        if (e === 1) { const gm = yg + th + lh + (floor - yg - th - lh) / 2;
          s += se(cx, top - px(2.3), 2.9, near(tax), tax > 50 ? 't' : 'go', mid) + txt(cx, top - px(.95), 1.1, later > 50 ? 'federal tax so far' : 'federal tax', `${mid} class="m"`);
          if (floor - yg - th - lh > px(3.2)) s += se(cx, gm + px(.1), 2.2, near(w.growth - tax - later), '', mid) + txt(cx, gm + px(1.8), 1.15, 'of growth kept', mid);
          if (lh > px(3.4)) s += se(cx, yg + th + lh / 2 + px(.1), 1.9, near(later), 'hl', mid) + txt(cx, yg + th + lh / 2 + px(1.6), 1.12, 'taxed later', `${mid} class="hl"`); else if (lh > px(1.5)) s += txt(cx, yg + th + lh / 2 + px(.4), 1.08, 'taxed later', `${mid} class="hl"`); }
        s += se(x, floor + px(2.3), 1.75, n, mine ? 'go' : '') + txt(x, floor + px(4), 1.12, a) + txt(x, floor + px(5.6), 1.12, b, 'class="m"');
      });
      s = s.replace('</defs>', '<pattern id="later" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#f0dcb4"/><rect width="1.6" height="9" fill="#c98a4c"/></pattern></defs>') + `<path d="M0 ${floor}H${W}" stroke="var(--ink)" stroke-width="1.5"/>`;
    } else {
      const n = S.fam.length, gap = px(2.2), col = (W - gap * (n - 1)) / n, w = Math.min(col * (i ? .5 : .52), px(17)), top = px(i ? 3.4 : 2.6), floor = H - px(i ? 2.6 : .4), V = S.fam.map(c => (i ? at18(c) : Object.fromEntries(KINDS.map(([k]) => [k, c[k] * 12])))), T = V.map(v => Object.values(v).reduce((a, b) => a + b, 0)), max = Math.max(1, ...T);
      V.forEach((v, j) => { const x = j * (col + gap) + px(.2), u = (floor - top) / max * q, tx = x + w + d + px(.7); let y = floor; s += postShape(x, top - px(.3), w, floor, d);
        if (!i) KINDS.forEach(([k, t, f]) => { const h = v[k] * u; if (h < .3) return; y -= h; s += `<rect x="${x + 1}" y="${y}" width="${w - 2}" height="${h}" fill="${f}"/>`; if (q === 1 && h > px(1.5)) s += h > px(3.1) ? txt(tx, y + h / 2 - px(.2), 1.15, `<tspan font-weight="600">${usd(v[k])}</tspan>`) + txt(tx, y + h / 2 + px(1.2), 1.05, t, 'class="m"') : txt(tx, y + h / 2 + px(.4), 1.12, usd(v[k])); });
        else { const mine = v.c529 * u, them = theirs(v) * u, line = floor - mine;
          s += `<rect x="${x + 1}" y="${line}" width="${w - 2}" height="${mine}" fill="var(--goldline)"/><rect x="${x + 1}" y="${line - them}" width="${w - 2}" height="${them}" fill="#efe3c6"/>`;
          if (q === 1) { if (them > 1 && mine > 1) s += `<path class="pen" d="${pencil(x - px(.4), x + col - px(.4), line)}"/>`; if (mine > px(3)) s += se(tx, line + mine / 2, 1.9, near(v.c529), 'go') + txt(tx, line + mine / 2 + px(1.6), 1.12, 'yours to direct');
            if (them > px(3)) s += se(tx, line - them / 2, 1.9, near(theirs(v))) + txt(tx, line - them / 2 + px(1.6), 1.12, 'in their name'); s += txt(x, floor + px(1.9), 1.2, `Child ${j + 1}, at 18`); } }
        if (q === 1) s += se(x, top - px(1), 1.9, near(T[j], i ? 100 : 1), 'go'); });
      s += `<path d="M0 ${floor}H${W}" stroke="var(--ink)" stroke-width="1.5"/>`;
    }
    pic.innerHTML = `<svg viewBox="0 0 ${W} ${H}">${s}</svg>`;
  },
  async go(i, from) { this.panel(i); if (from === i) return this.paint(i, 1); await tween(i === 1 ? 1500 : 1000, q => this.paint(i, q)); } });
