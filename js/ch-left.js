/* Leftover money: where it can go, whether it's ready for a Roth IRA, the move a year at a time, and what it becomes. */
const LEFT_AGE = 22, moved = () => rothMoves(F(), { left: S.left, pay: S.pay });
paged({ id: 'left', name: 'Leftover money', steps: ['Where it can go', 'Is it ready?', 'Year by year', 'What it becomes'],
  text(i) {
    const f = F(), m = moved(), n = m.moves.length;
    return [['Leftover money', 'It doesn’t have to be spent on college, or lost.', 'Scholarships, a cheaper school, a different plan. Whatever the reason, there are several ways out, and only one is taxed.'],
      ['Starting their Roth IRA', `The account has to be open <b>${f.kids.rothOpen} years</b>.`, `And money added in the last five years has to wait. A small deposit made early starts the ${f.kids.rothOpen}-year clock.`],
      ['A year at a time', !n ? 'No paycheck, no move this year.' : `${usd(m.moved)} moves over <b>${n === 1 ? 'one year' : n + ' years'}</b>.`, `Each year’s move is capped at the IRA limit, <b>${usd(f.ira)}</b>, or at what they earned if that’s less. Anything they put in an IRA themselves uses up the same room.`],
      ['What it becomes', !m.moved ? 'It starts with a paycheck.' : `${usd(m.moved)} can be <b>${near(worthAt(m.moves, LEFT_AGE + 1, 65, S.g), 1000)}</b> by 65.`, 'If it’s never touched, more than forty years of growth do most of the work, and all of it can come out tax-free in retirement.']][i];
  },
  dials(i) { return i === 1 ? dial('open', 'The account has been open', '', 1, 25, 1) : i > 1 ? yearPick() + dial('left', 'Left in the 529', '', 2500, 150000, 2500) + dial('pay', 'What they earn in a year', '', 0, 60000, 500) : ''; },
  panel(i) {
    const f = F(), k = f.kids, m = moved(), src = `<p class="src">${link('IRS Topic 313', 'https://www.irs.gov/taxtopics/tc313')} and ${link('IRS Publication 590-A', 'https://www.irs.gov/publications/p590a')}.</p>`;
    return [fig(usd(k.rothLife), 'can move to the student’s own Roth IRA in a lifetime', 'g') + fig('10%', 'extra tax if it’s taken out for something else, on the growth only', 'c w') + '<p class="note">Passing the plan to a <b>younger generation</b> can count as a gift. Within the same generation, it doesn’t.</p>',
      `<ul class="ticks"><li>It goes to the <b>student’s own</b> Roth IRA, never a parent’s.</li><li>They need <b>pay</b> that year, at least as much as the move.</li><li>The money goes <b>straight</b> from the plan to the Roth IRA.</li><li>The usual Roth <b>income limit doesn’t apply</b>.</li></ul><p class="note">Does naming a new student restart the ${k.rothOpen} years? The IRS hasn’t said yet.</p>`,
      fig(usd(m.moved), `into their Roth IRA, of ${usd(S.left)} left`, 'g') + (m.left > .5 ? fig(usd(m.left), 'still in the 529, for school or someone else in the family', 'w') : '') + `<p class="note">Uses the ${Y()} IRA limit for every year. It usually rises over time.</p>`,
      fig(near(worthAt(m.moves, LEFT_AGE + 1, 65, S.g), 1000), 'at 65, tax-free in retirement', 'g') + fig(usd(m.moved), 'of it was moved from the 529', 'w') + `<p class="note">First move at ${LEFT_AGE + 1}, growing ${pct(S.g)} a year, not adjusted for inflation. A steady rate is an example, not a forecast.</p>`][i] + src;
  },
  ms: i => (i === 2 ? 2200 : i === 3 ? 1700 : 1000),
  paint(i, q) {
    const pic = $('.pic'), f = F(), k = f.kids;
    if (i === 0) return branches(pic, q, { layers: [[.8, 'var(--goldline)', 'Left over', 'in the 529']], ways: [['Keep it for later', 'Grad school, a trade or a license. Most plans set no deadline.'], ['Someone else in the family', 'A brother, a sister, a first cousin, or you.'], ['Student loans', `Up to ${usd(k.loanLife)} in a lifetime, and the same for each sibling.`], ['Their Roth IRA', `Up to ${usd(k.rothLife)} in a lifetime, a year at a time.`], ['An ABLE account', 'For family with a disability, within its yearly limit.'], ['Take it out', 'Growth is taxed as income, plus 10%. What went in isn’t.', 1]] });
    const W = pic.clientWidth, H = pic.clientHeight, d = px(.8), top = px(1.4), floor = H - px(3); let s = `<defs>${WOOD}</defs>`;
    if (i === 1) {
      const w = W * .3, x = px(3.2), n = Math.max(20, S.open), yr = (floor - top) / (n + .6), y = v => floor - v * yr, ok = S.open >= k.rothOpen, wait_ = Math.min(S.open, k.rothLook), tx = x + w + d + px(1.6), old = Math.max(0, S.open - k.rothLook);
      s += postShape(x, top, w, floor, d);
      for (let a = 1; a <= S.open; a++) { if (a / S.open > q) break; const late = a > old; s += `<rect x="${x + 1}" y="${y(a) + yr * .12}" width="${w - 2}" height="${yr * .76}" fill="${late || !ok ? '#cfc8b8' : 'var(--goldline)'}"/>`; }
      for (let a = 0; a <= n; a += 5) s += `<path d="M${x - px(1)} ${y(a)}h${px(.7)}" stroke="#6d675c"/><text class="se go" x="${x - px(1.3)}" y="${y(a) + (a ? px(.45) : 0)}" text-anchor="end" style="font-size:${px(1.4)}px">${a}</text>`;
      s += `<path class="pen" style="stroke-width:2" d="${pencil(x - px(.4), W - px(.5), y(k.rothOpen))}"/>` + txt(tx, y(k.rothOpen) - px(.6), 1.25, `${k.rothOpen} years: the first test`);
      if (q === 1) {
        const say = (yy, a, b, c) => `<text class="se" x="${tx}" y="${yy}" style="font-size:${px(2.3)}px;fill:${c}">${a}</text>` + txt(tx, yy + px(1.9), 1.2, b, 'class="m"');
        const mid = clamp((y(old) + y(S.open)) / 2, top + px(2), floor), near_ = Math.abs(mid - y(k.rothOpen));
        if (!ok) s += say(y(k.rothOpen / 2), `${k.rothOpen - S.open} more ${k.rothOpen - S.open === 1 ? 'year' : 'years'} to go`, 'None of it can move yet.', 'var(--mute)');
        else s += say(y(Math.min(old, k.rothOpen) / 2), 'Ready', `Went in more than five years ago, and its growth.`, 'var(--gold)') + say(near_ < px(4) || mid > y(k.rothOpen) - px(3.6) ? y(k.rothOpen) - px(4.6) : mid, 'Has to wait', 'Added in the last five years.', 'var(--mute)');
      }
      s += txt(x, floor + px(1.9), 1.2, 'Years of contributions, oldest at the bottom', 'class="m"');
    } else if (i === 2) {
      const m = moved(), n = m.moves.length, w = W * .29, x1 = px(.4), x2 = W - w - px(1.4), max = Math.max(S.left, k.rothLife) * 1.02, u = (floor - top) / max;
      s += postShape(x1, top, w, floor, d) + postShape(x2, top, w, floor, d); let sum = 0, right = '', gone = 0;
      m.moves.forEach((v, j) => { const e = ease(clamp(q * n - j, 0, 1)), h = v * u, y1 = floor - (S.left - sum) * u, y2 = floor - (sum + v) * u, xx = x1 + (x2 - x1) * e, yy = y1 + (y2 - y1) * e; if (e > 0) gone = sum + v; right += `<rect x="${xx + 1}" y="${yy + 1}" width="${w - 2}" height="${Math.max(1, h - 2)}" fill="var(--goldline)"/>` + (h > px(1.7) ? `<text class="se" x="${xx + w / 2}" y="${yy + h / 2 + px(.55)}" text-anchor="middle" style="font-size:${px(1.6)}px">${usd(v)}</text>` : '') + (e === 1 && h > px(1.5) ? txt(x2 - px(.8), y2 + h / 2 + px(.4), 1.15, `${Y() + j}`, 'class="m" text-anchor="end"') : ''); sum += v; });
      const rest = Math.max(0, S.left - sum); if (rest > .5) s += `<rect x="${x1 + 1}" y="${floor - rest * u}" width="${w - 2}" height="${rest * u}" fill="var(--grown)"/>` + (rest * u > px(3) ? `<text class="se" x="${x1 + w / 2}" y="${floor - rest * u / 2 + px(.5)}" text-anchor="middle" style="font-size:${px(1.6)}px">${usd(rest)} stays</text>` : '');
      s += right + `<text class="se" x="${x1}" y="${floor + px(2)}" style="font-size:${px(1.7)}px">529 plan</text><text class="se" x="${x2}" y="${floor + px(2)}" style="font-size:${px(1.7)}px">Their Roth IRA</text>`;
    } else {
      const m = moved(), a0 = LEFT_AGE, bal = [], put = []; for (let a = a0; a <= 65; a++) { bal.push(worthAt(m.moves.slice(0, a - a0), a0 + 1, a, S.g)); put.push(m.moves.slice(0, a - a0).reduce((t, v) => t + v, 0)); }
      const w = W * .56, x = px(3.2), yr = (floor - top) / 43.6, y = a => floor - (a - a0) * yr, max = Math.max(1, bal[43] * 1.03), tx = x + w + d + px(1.2);
      s += postShape(x, top, w, floor, d) + rungs(x, w, floor, yr, bal, put, max, 1, Math.floor(q * 43));
      for (let a = 25; a <= 65; a += 10) s += `<path d="M${x - px(1)} ${y(a)}h${px(.7)}" stroke="#6d675c"/><text class="se go" x="${x - px(1.3)}" y="${y(a) + px(.45)}" text-anchor="end" style="font-size:${px(1.4)}px">${a}</text>`;
      if (q === 1 && m.moved) { const e = a0 + m.moves.length; s += `<path class="pen" d="${pencil(x - px(.3), W - px(.5), y(e))}"/>` + txt(tx, y(e) - px(.6), 1.2, 'Last move') + `<path class="pen" d="${pencil(x - px(.3), W - px(.5), y(45))}"/><text class="se go" x="${tx}" y="${y(45) - px(.6)}" style="font-size:${px(2)}px">${near(bal[45 - a0], 1000)}</text>` + txt(tx, y(45) + px(1.6), 1.15, 'at 45', 'class="m"') + `<text class="se go" x="${tx}" y="${y(65) + px(2.2)}" style="font-size:${px(3)}px">${near(bal[43], 1000)}</text>` + txt(tx, y(65) + px(4.1), 1.15, 'at 65', 'class="m"'); }
      s += `<rect x="${x}" y="${floor + px(1.2)}" width="${px(1.5)}" height="${px(.6)}" fill="var(--goldline)"/>` + txt(x + px(2), floor + px(1.85), 1.1, 'Moved from the 529', 'class="m"') + `<rect x="${x + px(15)}" y="${floor + px(1.2)}" width="${px(1.5)}" height="${px(.6)}" fill="var(--grown)"/>` + txt(x + px(17), floor + px(1.85), 1.1, 'Growth', 'class="m"');
    }
    pic.innerHTML = `<svg viewBox="0 0 ${W} ${H}">${s}</svg>`;
  } });
