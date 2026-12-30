/* The 529, opened up. A door numbered 529 swings open, and what the plan pays for is written inside, youngest at the
   floor. Then the state's own deduction, and five years of gifts at once. */
const COVERS = [
  ['after', 'After school', 'Any age', ['Student loans, up to {loan} in a lifetime', 'The same again for each brother or sister', 'A Roth IRA, up to {roth}', 'An ABLE account', 'A new student in the family']],
  ['trade', 'Trades and careers', 'Licenses and credentials', ['Registered apprenticeships: fees, books, tools', 'Recognized credential programs', 'License and certification exams', 'Classes required to keep a license']],
  ['college', 'College and beyond', 'Trade school to grad school', ['Tuition and fees', 'Books, supplies, equipment', 'Computer, software, internet', 'Room and board, at least half-time', 'Special needs services']],
  ['k12', 'Kindergarten to 12th', '{k12} a year per child', ['Tuition, public or private', 'Curriculum and books', 'Online lessons', 'Tutoring by a qualified tutor', 'AP, SAT, ACT and other tests', 'College classes in high school', 'Therapy for a disability']]];
const NOTS = ['Sports and club fees', 'Uniforms', 'Bus fare and travel', 'Before- and after-school care', 'A laptop before college', 'Health insurance and dues'];
const fill = t => t.replace('{loan}', usd(F().kids.loanLife)).replace('{roth}', usd(F().kids.rothLife)).replace('{k12}', usd(F().kids.k12));
const stName = () => STATES[S.st].n, stSeg = (k, o) => `<div class="pseg" role="group">${o.map(([v, n]) => `<button type="button" data-set="${k}:${v}" aria-pressed="${S[k] === v}">${n}</button>`).join('')}</div>`;
const stPick = () => `<label>Your state<select data-pick="st">${stateOptions()}</select></label>`;
chapter({ id: 'door', name: 'The 529, opened up', steps: ['The myth', 'K–12', 'College', 'Trades', 'After school', 'Not covered', 'Your state', 'Big gifts'],
  build() {
    $('#page').innerHTML = '<div class="head"></div><div class="pic"></div>'; $('#panel').innerHTML = '<div class="dial"></div><div id="facts"></div>'; this.kind = '';
  },
  slide() { this.panel(at); this.paint(at, 1); },
  text(i) {
    const s = STATES[S.st], d = s.d529, tot = S.kids529 * S.each529, r = stateBenefit(s, { joint: S.joint, amounts: Array(S.kids529).fill(S.each529) });
    return [['The myth', '“It’s only for college.”', 'That was once close to true. The list has grown several times since, and again in 2025.'],
      ['From kindergarten', 'It can start paying at <b>age five</b>.', `Up to <b>${usd(F().kids.k12)}</b> a year for each child, for far more than tuition. The money has to go to costs on this list.`],
      ['College and beyond', 'Nearly the whole cost of being a student.', 'Any school that can take federal student aid counts: community colleges, trade schools, four-year universities, grad schools and some schools abroad.'],
      ['Trades and careers', 'A license counts as much as a degree.', 'Since July 2025, the plan can pay for recognized credential programs, the exams, and the classes that keep a license current.'],
      ['After school', 'What’s left still has somewhere to go.', 'Pay down loans, start their Roth IRA, or hand the plan to someone else in the family, from a sibling to a first cousin.'],
      ['Not on the list', 'Some costs still don’t count.', 'Spend on these and the <b>growth</b> is taxed as income, plus a <b>10%</b> tax. What was put in comes out tax-free either way.'],
      ['Your state’s deduction', d.kind === 'deduction' ? (d.unlimited ? `${s.n} deducts <b>all of it</b>.` : d.per === 'return' ? `${s.n} counts <b>the tax return</b>, not the children.` : `${s.n} counts <b>each ${d.per === 'account' ? 'account' : 'child'}</b>.`) : d.kind === 'credit' ? `${s.n} gives a <b>tax credit</b>.` : `${s.n} has <b>no deduction</b> for this.`,
        d.kind === 'deduction' ? (d.unlimited ? 'There’s no yearly cap on the deduction.' : d.per === 'return' ? `One cap for all of the year’s contributions together: <b>${usd(d.joint)}</b> married filing jointly, <b>${usd(d.single)}</b> otherwise. More children or more accounts don’t raise it.` : `The cap is <b>${usd(S.joint ? d.joint : d.single)}</b> for each ${d.per === 'account' ? 'account' : 'child'}, so more children can mean a larger deduction.`) : d.kind === 'credit' ? 'A credit comes straight off the state tax bill, so it doesn’t depend on a tax rate.' : d.kind === 'notax' ? 'There’s no state income tax on wages, so there’s nothing to deduct from.' : 'The growth is still free of federal tax when it pays for costs on the list.'],
      ['Grandparents, aunts, uncles, friends', 'Five years of gifts can go in <b>on one day</b>.', 'Anyone can give to a child’s 529, or open their own for them. A 529 is the one account that lets a giver count a large gift as five yearly ones.']][i];
  },
  panel(i) {
    const f = F(), k = f.kids, s = STATES[S.st], d = s.d529, dl = $('.dial'), no12 = d.k12 === 'no';
    const m = i === 6 ? 'six' : i === 7 ? 'seven' : i === 1 ? 'one' : ''; const want = m + Y() + S.st + S.joint + S.giver + S.kids529;
    if (dl.dataset.m !== want) { dl.dataset.m = want; dl.hidden = !m; dl.innerHTML = m === 'one' ? stPick() : m === 'six' ? stPick() + `<div><span class="lab">Filing</span>${stSeg('joint', [[true, 'Married, jointly'], [false, 'On your own']])}</div><div><span class="lab">Children</span>${stSeg('kids529', [1, 2, 3, 4, 5].map(n => [n, n]))}</div>` + dial('each529', 'Put in for each, this year', usd(S.each529), 1000, 40000, 1000) : m === 'seven' ? yearPick() + `<div><span class="lab">Given by</span>${stSeg('giver', [[1, 'One person'], [2, 'A couple']])}</div>` : ''; }
    if ($('#v-each529')) $('#v-each529').textContent = usd(S.each529);
    const lists = `<p class="more">The full lists: ${link('IRS Topic 313', 'https://www.irs.gov/taxtopics/tc313')}, ${link('IRS Publication 970', 'https://www.irs.gov/publications/p970')}, ${link('Saving for College', 'https://www.savingforcollege.com/article/what-you-can-pay-for-with-a-529-plan')}, ${link('FinAid', 'https://finaid.org/savings/529plans/')}.</p>`;
    const r = stateBenefit(s, { joint: S.joint, amounts: Array(S.kids529).fill(S.each529) }), tot = r.total, stateK12 = d.kind === 'notax' ? `${s.n} has no state income tax on wages, so the federal rule is the one that matters.` : d.k12 === 'yes' ? `${s.n} follows along: K–12 tuition counts there too.` : no12 ? `<b>${s.n} doesn’t count K–12.</b> ${d.kind === 'deduction' || d.kind === 'credit' ? 'The state can take back a deduction it already gave on that money.' : ''}` : d.k12 === 'limited' ? `${s.n} counts only some K–12 costs. Check before using it there.` : `Check how ${s.n} treats K–12 before using it there.`;
    const h = i === 0 ? fig('529', 'the section of the tax code it’s named for', 'g') + `<p class="note">Grows free of federal income tax, and comes out free too when it pays for costs on the list.</p>`
      : i === 1 ? fig(usd(k.k12), 'a year for each child, across all their 529s', 'g') + `<div class="say note">${stateK12}</div>`
      : i === 2 ? fig('$0', 'federal tax on the growth, when it pays for these', 'g') + `<p class="note"><b>Room and board</b> counts when they’re enrolled at least half-time, up to the school’s own published allowance, or the actual bill for school housing.</p><p class="note"><b>Scholarship?</b> The same amount can come out without the 10% tax. The growth is still taxed as income.</p>`
      : i === 3 ? `<ul class="ticks"><li><b>Apprenticeships</b> registered with the U.S. Department of Labor</li><li><b>Credential programs</b> on a state workforce list or the VA’s list, among others</li><li><b>Exams</b> to earn a credential or keep it</li></ul>` + (S.st === 'IL' ? '<p class="note"><b>Illinois doesn’t count credential programs.</b> It does count registered apprenticeships.</p>' : '<p class="note">States can treat credential programs differently.</p>')
      : i === 4 ? fig(usd(k.loanLife), 'of student loans in a lifetime, and the same for each sibling', 'g') + fig(usd(k.rothLife), 'in a lifetime to the student’s own Roth IRA', 'g w') + `<p class="more"><button type="button" data-open="left" style="border-bottom:1px solid var(--nhair)">See the Roth move, year by year</button></p>`
      : i === 5 ? fig('10%', 'extra tax, on the growth only', 'c') + `<p class="note">The 10% is waived for a scholarship, a death or disability, or a U.S. service academy.</p>`
      : i === 6 ? (d.kind === 'deduction' ? fig(usd(r.counted), `deducted, of ${usd(tot)} put in`, 'g') + (S.st === 'IL' ? fig(usd(r.counted * s.tax), `off this year’s Illinois income tax, at ${pct(s.tax, 2)}`, 'g w') : '') : d.kind === 'credit' ? fig(usd(r.credit), `${r.upTo ? 'at most, ' : ''}off the state tax bill, on ${usd(tot)} put in`, 'g') : fig('$0', `state deduction, on ${usd(tot)} put in`)) + `<p class="note">${[d.kind === 'deduction' || d.kind === 'credit' ? (d.anyPlan ? 'Any state’s plan counts.' : `Only ${s.n}’s own plan counts.`) : '', d.carry ? d.carry + '.' : '', d.note ? d.note.replace(/\.?$/, '.') : ''].filter(Boolean).join(' ')}</p><p class="src">${link(`${s.n}’s rules`, d.url)}${d.official === false ? ', from a national comparison' : ''}. Tax year ${STATES_YEAR}.</p>`
      : fig(usd(f.gift * 5 * S.giver), `at once, from ${S.giver === 1 ? 'one person' : 'a couple'}, for each child`, 'g') + `<ul class="ticks"><li>It takes a <b>gift tax return</b> to spread it over five years.</li><li>Other gifts to that child in those years count on top.</li><li>If the giver dies within the five years, the years still to come go back into their estate.</li><li>A 529 owned by a grandparent, aunt or uncle <b>isn’t listed on the FAFSA</b>.</li></ul>`;
    facts(h + (i > 0 && i < 6 ? lists : ''));
  },
  paint(i, q) {
    const pic = $('.pic'), f = F();
    if (i < 6) {
      if (this.kind !== 'door') { this.kind = 'door'; pic.innerHTML = `<div class="room"><div class="frame"><div class="inside">${COVERS.map(([k, n, sub, l]) => `<div class="band" data-k="${k}"><h2>${n}<small>${fill(sub)}</small></h2><ul>${l.map(x => `<li>${fill(x)}</li>`).join('')}</ul></div>`).join('')}</div><div class="nots" hidden><ul>${NOTS.map(n => `<li>${n}</li>`).join('')}</ul><p>Some of these are covered by a Coverdell account instead, and room and board counts only after high school.</p></div><div class="jamb l"></div><div class="jamb r"></div><div class="jamb t"></div><div class="leaf"><span class="no">529</span><span class="knob"></span></div></div><div class="floor"></div></div>`; }
      const order = { 1: 'k12', 2: 'college', 3: 'trade', 4: 'after' }, seen = ['k12', 'college', 'trade', 'after'].slice(0, Math.min(i, 4));
      $$('.band').forEach(b => { b.classList.toggle('now', order[i] === b.dataset.k); b.classList.toggle('wait', !seen.includes(b.dataset.k)); b.classList.toggle('past', seen.includes(b.dataset.k) && order[i] !== b.dataset.k); });
      $('.nots').hidden = i !== 5; $('.inside').classList.toggle('off', i === 5); $('.leaf').classList.toggle('ajar', i > 0); return;
    }
    this.kind = i; const W = pic.clientWidth, H = pic.clientHeight, d = px(.8), top = px(1.4), floor = H - px(2.6); let s = `<defs>${WOOD}</defs>`;
    if (i === 6) {
      const st = STATES[S.st], k = st.d529, tot = S.kids529 * S.each529, w = W * .34, x = px(.6), y = v => floor - v / tot * (floor - top), r = stateBenefit(st, { joint: S.joint, amounts: Array(S.kids529).fill(S.each529) }), cap = S.joint ? k.joint : k.single, tx = x + w + d + px(1.6);
      s += postShape(x, top, w, floor, d);
      for (let n = 0; n < S.kids529; n++) { const lo = n * S.each529, hi = lo + S.each529, got = k.kind === 'deduction' ? (k.unlimited ? S.each529 : k.per === 'return' ? clamp(cap - lo, 0, S.each529) : Math.min(cap, S.each529)) : 0; if (n / S.kids529 > q) break;
        s += `<rect x="${x + 1}" y="${y(hi) + 1}" width="${w - 2}" height="${y(lo) - y(hi) - 2}" fill="#eadfc6"/>` + (got ? `<rect x="${x + 1}" y="${y(lo + got) + 1}" width="${w - 2}" height="${y(lo) - y(lo + got) - 2}" fill="var(--goldline)"/>` : '') + `<text class="se" x="${x + px(1.1)}" y="${(y(lo) + y(hi)) / 2 + px(.55)}" style="font-size:${px(1.6)}px">Child ${n + 1}</text><text class="se" x="${x + w - px(1.1)}" y="${(y(lo) + y(hi)) / 2 + px(.55)}" text-anchor="end" style="font-size:${px(1.6)}px">${usd(S.each529)}</text>`; }
      if (q === 1) {
        if (k.kind === 'deduction' && !k.unlimited && cap != null) {
          if (k.per === 'return') { const c = Math.min(cap, tot); s += `<path class="pen" style="stroke-width:2" d="${pencil(x - px(.5), W - px(.4), y(c))}"/>` + (tot > cap ? `<text class="se" x="${tx}" y="${Math.max(top + px(2.2), (top + y(c)) / 2)}" style="font-size:${px(2.7)}px;fill:var(--mute)">${usd(tot - cap)} more</text>` + (y(c) - top > px(5) ? txt(tx, Math.max(top + px(2.2), (top + y(c)) / 2) + px(2), 1.25, 'Still grows untaxed. No deduction this year.', 'class="m"') + (k.carry ? '' : txt(tx, Math.max(top + px(2.2), (top + y(c)) / 2) + px(3.8), 1.25, `The cap starts over each year: ${Math.ceil(tot / cap)} years would deduct it all.`)) : '') : '') + `<text class="se go" x="${tx}" y="${Math.min(floor - px(.2), y(c) + px(3.5))}" style="font-size:${px(3.4)}px">${usd(c)}</text>` + (y(0) - y(c) > px(5.6) ? txt(tx, y(c) + px(5.3), 1.25, 'deducted, for the whole return') : txt(tx, y(c) - px(.6), 1.25, 'The line: one cap for the whole return')); }
          else { for (let n = 0; n < S.kids529; n++) if (cap < S.each529) s += `<path class="pen" d="${pencil(x - px(.4), x + w + d + px(.5), y(n * S.each529 + cap))}"/>`; s += `<text class="se go" x="${tx}" y="${(top + floor) / 2}" style="font-size:${px(3.4)}px">${usd(r.counted)}</text>` + txt(tx, (top + floor) / 2 + px(2), 1.25, `deducted: ${usd(Math.min(cap, S.each529))} for each ${k.per === 'account' ? 'account' : 'child'}`); }
        } else if (k.kind === 'deduction' && k.unlimited) s += `<text class="se go" x="${tx}" y="${(top + floor) / 2}" style="font-size:${px(3.4)}px">All of it</text>`;
        else if (k.kind === 'credit') s += `<text class="se go" x="${tx}" y="${(top + floor) / 2}" style="font-size:${px(3.4)}px">${usd(r.credit)}</text>` + txt(tx, (top + floor) / 2 + px(2), 1.25, r.upTo ? 'at most, off the state tax bill' : 'off the state tax bill');
        else s += `<text class="se" x="${tx}" y="${(top + floor) / 2}" style="font-size:${px(2.4)}px;fill:var(--mute)">${k.kind === 'notax' ? 'No state income tax' : 'No state deduction'}</text>`;
      }
      s += txt(x, floor + px(1.8), 1.2, `${usd(tot)} put in this year`, 'class="m"');
    } else {
      const g = f.gift * S.giver, gap = W * .035, w = (W - gap * 4 - px(1.6)) / 5, fall = top + px(5.6), y0 = Y();
      for (let n = 0; n < 5; n++) { const x = px(.4) + n * (w + gap), e = clamp(q * 5 - n, 0, 1), h = (floor - fall - px(1)) * e; s += postShape(x, fall - px(.4), w, floor, d) + `<rect x="${x + 1}" y="${floor - h}" width="${w - 2}" height="${h}" fill="${n ? 'var(--grown)' : 'var(--goldline)'}"/>` + (e === 1 ? `<text class="se" x="${x + w / 2}" y="${(floor + fall) / 2}" text-anchor="middle" style="font-size:${px(1.9)}px">${usd(g)}</text>` : '') + txt(x + w / 2, floor + px(1.8), 1.15, `Counts in ${y0 + n}`, 'text-anchor="middle" class="m"'); }
      if (q === 1) s += `<path class="pen" d="${pencil(px(.2), W - px(.6), top + px(3.4))}"/><text class="se go" x="${px(.4)}" y="${top + px(2.5)}" style="font-size:${px(2.8)}px">${usd(g * 5)}</text>` + txt(px(.4) + px(11.5), top + px(2.4), 1.25, `put in on one day in ${y0}`);
    }
    pic.innerHTML = `<svg viewBox="0 0 ${W} ${H}">${s}</svg>`;
  },
  async go(i, from) {
    if (from !== i) headline(...this.text(i)); else { const t = this.text(i); $('.stmt').innerHTML = t[1]; $('.lede').innerHTML = t[2]; } this.panel(i);
    if (i < 6) { this.paint(i, 1); return wait(from === i ? 0 : from < 1 && i > 0 || i === 0 && from > 0 ? 1550 : 650); }
    if (from === i) return this.paint(i, 1); await tween(1100, q => this.paint(i, q));
  } });
