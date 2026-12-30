/* The tax surprise. The same post, measured in dollars of one year's investment income. The pencil lines are the two
   kiddie tax steps. Copper is as wide as the tax rate, so its area is the tax. */
const HOLD = [['Savings and bonds', .04, 'interest', 'Pays 4% interest'], ['High-dividend fund', .035, 'gain', 'Pays 3.5% in dividends'], ['Low-dividend index fund', DIV, 'gain', 'Pays 1.3% in dividends']], HELD = 150000;
const par = () => PARENTS[S.parent];
chapter({ id: 'tax', name: 'The tax surprise', steps: ['What people expect', 'The first line', 'The second line', 'Their parents’ rate', 'What you hold', 'A little each year'],
  build() {
    $('#page').innerHTML = '<div class="head"></div><div class="pic"></div>';
    $('#panel').innerHTML = `<div class="dial"></div><div id="facts"></div>`;
  },
  slide() { this.panel(at); this.paint(at, 1); },
  text(i) {
    const f = F(), b = usd(f.kids.base), t = usd(2 * f.kids.base), inc = usd(S.income);
    return [['What people expect', 'Save in their name, pay tax at their rate.', `That’s the hope. If only the child’s own rates counted, ${inc} of long-term gains could cost nothing in federal tax.`],
      ['The first line', `The first <b>${b}</b> is tax-free.`, 'With no paycheck, a child’s own standard deduction covers this much investment income each year.'],
      ['The second line', `The next <b>${b}</b> is taxed at the child’s rate.`, '10% on interest and short-term gains, and 0% on long-term gains and qualified dividends.'],
      ['The kiddie tax', `Above <b>${t}</b>, the parents’ rate takes over.`, 'Interest and short-term gains go to the parents’ <b>ordinary</b> rate. Long-term gains keep the long-term rates, but at the parents’ level. It can last <b>through age 23</b> for a full-time student.'],
      ['What you hold decides it', 'A fund that pays out little stays under the line.', `The same ${usd(HELD)} account, three ways. Growth that isn’t paid out isn’t taxed until something is sold.`],
      ['A little each year', 'Take gains up to the line, year by year.', `Sell enough to use up the ${t}, then buy it back. The cost resets, and the wash sale rule covers losses, not gains.`]][i];
  },
  panel(i) {
    const f = F(), d = $('.dial');
    if (i < 4) {
      if (d.dataset.m !== 'a' + Y()) { d.dataset.m = 'a' + Y(); d.innerHTML = yearPick() + dial('income', 'Their investment income this year', usd(S.income), 1000, 50000, 500) + `<label>The parents’ taxable income<select data-pick="parent">${PARENTS.map((p, j) => `<option value="${j}"${j === S.parent ? ' selected' : ''}>${usd(p.inc)}${j === 3 ? ' or more' : ''}</option>`).join('')}</select></label>`; }
      $('#v-income').textContent = usd(S.income);
    } else if (d.dataset.m !== 'b' + i + Y()) { d.dataset.m = 'b' + i + Y(); d.innerHTML = yearPick() + (i === 5 ? dial('monthly', 'Put in each month', usd(S.monthly), 50, 1000, 50) : '') + `<label>The parents’ taxable income<select data-pick="parent">${PARENTS.map((p, j) => `<option value="${j}"${j === S.parent ? ' selected' : ''}>${usd(p.inc)}${j === 3 ? ' or more' : ''}</option>`).join('')}</select></label>`; }
    if ($('#v-monthly')) $('#v-monthly').textContent = usd(S.monthly);
    const a = kiddie(f, 'interest', S.income, par()), g = kiddie(f, 'gain', S.income, par()), src = `<p class="src">Federal tax only; state tax is extra. Assumes the child has no paycheck. ${link('IRS, Form 8615', 'https://www.irs.gov/instructions/i8615')} and ${link(f.kids.doc.name, f.kids.doc.url)}.</p>`;
    const h = i === 0 ? fig(usd(ownRates(f, 'gain', S.income)), 'what people expect to owe on a long-term gain', 'g') + fig(usd(ownRates(f, 'interest', S.income)), 'on the same amount of interest', 'g w')
      : i === 1 ? fig(usd(f.kids.base), `free of federal income tax in ${Y()}`, 'g') + `<p class="note">With a paycheck, the deduction grows to their pay plus ${usd(f.kids.depPlus)}, but this first line for investment income stays put.</p>`
      : i === 2 ? fig(usd(2 * f.kids.base), 'a year before the kiddie tax starts', 'g') + `<p class="note">A return is due once a child’s investment income passes ${usd(f.kids.base)}, even when nothing is owed.</p>`
      : i === 3 ? fig(usd(g.tax), `on ${usd(S.income)} of <b>long-term gains</b>, at the parents’ ${pct(par().cg)}`, 'c') + fig(usd(a.tax), `on ${usd(S.income)} of <b>interest</b>, at the parents’ ${pct(par().ord)}`, 'c w') + `<div class="without"><b>Without the kiddie tax</b>${rows([['Long-term gain', usd(ownRates(f, 'gain', S.income))], ['Interest', usd(ownRates(f, 'interest', S.income))]])}</div>`
      : i === 4 ? rows(HOLD.map(([n, y, k]) => { const t = kiddie(f, k, HELD * y, par()).tax; return [n, usd(t), t < .5 ? 'g' : 'c']; })) + `<p class="note">Federal tax each year on ${usd(HELD)}. Yields are examples. A municipal bond fund’s interest is generally free of federal tax too.</p>`
      : (() => { const one = harvest(f, { monthly: S.monthly, g: S.g, parent: par(), take: false }), bit = harvest(f, { monthly: S.monthly, g: S.g, parent: par(), take: true }); return fig(usd(one.tax), 'if it’s all sold at 18', 'c') + fig(usd(bit.tax), 'if gains are taken along the way, then it’s all sold at 18', bit.tax < one.tax ? 'g' : 'c') + `<p class="note">${usd(S.monthly)} a month for 18 years, growing ${pct(S.g)} a year, at ${Y()} amounts. Each purchase is held over a year so the gain stays long-term. Expect to file a return each year.</p>`; })();
    facts(h + src);
  },
  paint(i, q) {
    const pic = $('.pic'), W = pic.clientWidth, H = pic.clientHeight, f = F(), b = f.kids.base, d = px(.7), top = px(1.6), tight = W < px(63), floor = H - px(tight ? 7.4 : 5.4); let s = `<defs>${WOOD}</defs>`;
    const tag = (x, w, name, tax, sub) => txt(x, floor + px(2), 1.55, name, 'class="se"') + txt(x, floor + px(3.9), 1.2, sub, 'class="m"') + (tax == null ? '' : `<text class="se ${tax < .5 ? 'go' : 't'}" x="${tight ? x : x + w}" y="${floor + px(tight ? 6.2 : 2.05)}" text-anchor="${tight ? 'start' : 'end'}" style="font-size:${px(1.9)}px">${usd(tax)}</text>`);
    /* one post of income: `seen` layers are drawn in full, the newest grows its copper with q */
    const income = (x, w, kind, amt, y, seen, exp) => {
      let o = postShape(x, top, w, floor, d); const L = kiddie(f, kind, amt, par()).layers;
      if (exp) { const full = ownRates(f, kind, amt), lo = Math.min(b, amt), c = w * (amt > b ? full / (amt - b) : 0); return o + `<rect x="${x + 1}" y="${y(amt)}" width="${w - 2}" height="${floor - y(amt)}" fill="var(--grown)"/>` + (c > 0 ? `<rect x="${x + w - 1 - c * q}" y="${y(amt)}" width="${c * q}" height="${y(lo) - y(amt)}" fill="var(--copperline)"/>` : ''); }
      L.forEach((l, n) => { if (!l.amt) return; const y1 = y(l.lo + l.amt), h = y(l.lo) - y1, on = n < seen, c = on ? l.rate * w * (n === seen - 1 ? q : 1) : 0;
        o += `<rect x="${x + 1}" y="${y1}" width="${w - 2}" height="${h}" fill="${on ? (n ? 'var(--grown)' : 'var(--goldline)') : '#f3ead6'}"/>` + (c > .5 ? `<rect x="${x + w - 1 - c}" y="${y1}" width="${c}" height="${h}" fill="var(--copperline)"/>` : '') + (c > px(2) && h > px(1.5) && q === 1 ? `<text class="w" x="${x + w - 1 - c / 2}" y="${y1 + h / 2 + px(.42)}" text-anchor="middle" style="font-size:${Math.max(12, px(1.2))}px;font-weight:500">${pct(l.rate)}</text>` : ''); });
      return o; };
    if (i < 4) {
      const w = W * .25, x1 = px(.3), x2 = W - w - px(1.2), most = Math.max(S.income, 3 * b), y = v => floor - v / most * (floor - top), f1 = Math.max(12, px(1.25)), mid = x1 + w + d + px(1), kinds = [[x1, 'interest', 'Interest', 'and short-term gains'], [x2, 'gain', 'Long-term gains', 'and qualified dividends']];
      kinds.forEach(([x, k, n, sub]) => { s += income(x, w, k, S.income, y, i, i === 0) + tag(x, w, n, i === 0 ? ownRates(f, k, S.income) : i === 3 ? kiddie(f, k, S.income, par()).tax : null, sub); });
      const room_ = y(0) - y(b), z_ = clamp(room_ / px(1) * .62, .92, 1.7), say = (yy, big, t, now) => txt(mid, yy, Math.min(1.25, z_), `<tspan class="se" style="font-size:${Math.max(12, px(z_))}px">${big}</tspan><tspan dx="${px(.6)}">${t}</tspan>`, `class="${now ? '' : 'm'}"`);
      [[1, b, 'No tax'], [2, 2 * b, 'Their own rate']].forEach(([n, v, t]) => { if (i >= n && v <= most) { const end = i === n ? x1 - px(.3) + (x2 + w + px(.6) - x1) * q : x2 + w + px(.3); s += `<path class="pen" d="${pencil(x1 - px(.3), end, y(v))}"/>` + (q === 1 ? say(y(v) + Math.min(px(2.1), room_ * .5 + px(z_ * .33)), usd(v), t, i === n) : ''); } });
      if (i === 3 && S.income > 2 * b && q === 1) { const m = (y(S.income) + y(2 * b)) / 2; s += `<text class="se" x="${mid}" y="${m}" style="font-size:${px(2.5)}px">The parents’ rate</text>` + txt(mid, m + px(1.9), 1.2, `on everything above ${usd(2 * b)}`, 'class="m"'); }
      if (i === 0) s += `<text class="se" x="${mid}" y="${(top + floor) / 2}" style="font-size:${px(2.5)}px">${usd(S.income)}</text>` + txt(mid, (top + floor) / 2 + px(1.9), 1.2, 'in one year, in their name', 'class="m"');
    } else if (i === 4) {
      const gap = W * .1, w = (W - gap * 2 - px(1.5)) / 3, most = HELD * .04 * 1.06, y = v => floor - v / most * (floor - top);
      HOLD.forEach(([n, r, k, sub], j) => { const x = px(.3) + j * (w + gap), a = HELD * r; s += income(x, w, k, a, y, 3) + tag(x, w, n.replace(' index fund', ' fund'), kiddie(f, k, a, par()).tax, sub) + `<text class="se" x="${x + px(.8)}" y="${y(a) + px(2)}" style="font-size:${px(1.7)}px">${usd(a)}</text>`; });
      [[b, usd(b)], [2 * b, usd(2 * b)]].forEach(([v, t]) => { s += `<path class="pen" d="${pencil(0, W * q, y(v))}"/>` + (q === 1 ? txt(px(.3) + w + d + px(.5), y(v) - px(.45), 1.1, t) : ''); });
    } else {
      const one = harvest(f, { monthly: S.monthly, g: S.g, parent: par(), take: false }), bit = harvest(f, { monthly: S.monthly, g: S.g, parent: par(), take: true }), G = one.years[17].took, B = bit.years, sum = B.reduce((t, v) => t + v.took, 0), most = Math.max(G, sum), y = v => floor - v / most * (floor - top), w = W * .3, x1 = px(.3), x2 = W - w - px(1.2), room = Math.max(0, 2 * b - one.years[17].div), free = Math.min(G, room), c = par().cg * w;
      s += postShape(x1, top, w, floor, d) + `<rect x="${x1 + 1}" y="${y(G)}" width="${w - 2}" height="${floor - y(G)}" fill="var(--grown)"/><rect x="${x1 + w - 1 - c}" y="${y(G)}" width="${c}" height="${y(free) - y(G)}" fill="var(--copperline)"/><path class="pen" d="${pencil(x1 - px(.3), x1 + w + px(.9), y(free))}"/>` + (y(free) - y(G) > px(3) ? `<text class="w" x="${x1 + w - 1 - c / 2}" y="${(y(free) + y(G)) / 2}" text-anchor="middle" style="font-size:${Math.max(12, px(1.2))}px;font-weight:500">${pct(par().cg)}</text>` : '') + tag(x1, w, 'All at 18', one.tax, `${near(G)} of gain, one tax year`);
      s += postShape(x2, top, w, floor, d); let run = 0; const lim = q * 18;
      B.forEach((v, n) => { if (n >= lim || v.took < 1) return; const y1 = y(run + v.took), h = y(run) - y1, fr = n === 17 ? Math.min(v.took, Math.max(0, 2 * b - v.div)) : v.took; s += `<rect x="${x2 + 1}" y="${y1 + .75}" width="${w - 2}" height="${Math.max(.5, h - 1.5)}" fill="${n % 2 ? 'var(--grown)' : '#d3b36f'}"/>` + (fr < v.took - 1 ? `<rect x="${x2 + w - 1 - c}" y="${y1 + .75}" width="${c}" height="${(h - 1.5) * (1 - fr / v.took)}" fill="var(--copperline)"/>` : '') + (h > px(1.5) || (n === 17 && h > 13) ? txt(x2 - px(.7), y1 + h / 2 + px(.35), 1, 'Age ' + (n + 1), 'class="m" text-anchor="end"') : ''); run += v.took; });
      s += tag(x2, w, 'A slice each year', q === 1 ? bit.tax : null, `${near(sum)} of gain, over 18 years`);
    }
    pic.innerHTML = `<svg viewBox="0 0 ${W} ${H}">${s}</svg>`;
  },
  async go(i, from) { if (from !== i) headline(...this.text(i)); else { const t = this.text(i); $('.stmt').innerHTML = t[1]; $('.lede').innerHTML = t[2]; } this.panel(i); if (from === i) return this.paint(i, 1); await tween(i ? 900 : 700, q => this.paint(i, q)); } });
