/* The door frame. Each account is a post, age runs up the side, and every birthday pencils in a gold bar as long as the
   balance. The onyx ruler lies across all six, the way you'd measure a child. Drag it, or step through the ages. */
const AGES = [0, 5, 14, 18, 21, 24, 30];
const GOALS = { any: ['c529', 'trump', 'utma', 'roth', 'trust', 'own'], school: ['c529', 'trump', 'utma', 'own'], life: ['trump', 'utma', 'trust', 'own'], later: ['roth', 'trump', 'c529'] };
const WHO = {
  parent: { c529: 'You own it, and you choose who uses it.', trump: 'You run it until they’re grown.', utma: 'You manage it. The money is already theirs.', roth: 'You can fund it, up to what they earned.', trust: 'Your rules, carried out by a trustee.', own: 'It stays yours. Give shares later.' },
  grand: { c529: 'Own one yourself, and give five years at once.', trump: 'Add to it, inside the same yearly limit.', utma: 'A gift you can’t take back.', roth: 'You can fund it, up to what they earned.', trust: 'One trust can cover every grandchild.', own: 'Left to them later, the gain can reset.' },
  other: { c529: 'Open one for anyone, or add to the parents’.', trump: 'Add to it, inside the same yearly limit.', utma: 'A gift you can’t take back.', roth: 'You can fund it, up to what they earned.', trust: 'Works for a niece, nephew or godchild.', own: 'Or pay their school directly, any amount.' } };
const POSTS = [['c529', '529 plan'], ['trump', 'Trump account'], ['utma', 'UTMA or UGMA'], ['roth', 'Child’s Roth IRA'], ['trust', 'Trust'], ['own', 'Your own name']];
const handover = () => STATES[S.st].utma.age;
const postMarks = () => ({
  c529: [[5, 'K–12 costs'], [15, 'Roth move'], [18, 'College, trades']], trump: [[18, 'Unlocks']],
  utma: [[handover(), 'Theirs outright'], [24, 'Kiddie tax ends']].filter(([a], i, m) => i === 0 || a > m[0][0]), roth: [[14, 'First paycheck']], trust: [[25, 'Part of it'], [30, 'The rest']], own: [] });
const postStatus = (k, a) => k === 'c529' ? (a < 5 ? 'Growing, untaxed' : a < 18 ? 'Open for K–12' : 'Open for college')
  : k === 'trump' ? (a < 18 ? 'Locked' : 'Now an IRA') : k === 'utma' ? (a < handover() ? 'You manage it' : 'Theirs')
  : k === 'roth' ? (a < 14 ? 'Needs a paycheck' : 'What went in can come out') : k === 'trust' ? (a < 25 ? 'Trustee decides' : 'Pays out by your rules') : 'Still yours';
const LEDE = {
  0: 'Day one. The same dollars a month go into each account, and the rules start to separate them.', 5: 'Kindergarten. The 529 opens first: it can pay for tuition, books, tutoring and tests from here on.',
  14: 'The first paycheck. Earned income is what opens a Roth IRA, whoever puts the money in.', 18: 'College or a trade begins. The Trump account unlocks this year and turns into an IRA in their name.',
  21: () => (handover() <= 21 ? `By now a UTMA in ${STATES[S.st].n} is theirs, to spend on anything at all.` : `A UTMA in ${STATES[S.st].n} can stay in the custodian’s hands until ${handover()}.`), 24: 'The kiddie tax is behind them. From here their own investment income is taxed at their own rates.', 30: 'Whatever nobody touched kept growing. Most of the bar is growth now, not what was put in.' };

let SC = null, ageNow = 0;
function startValues() {
  const m = S.monthly, g = S.g, p = F().kids.trump.pilot;
  return { c529: grow({ monthly: m, g }), trump: grow({ monthly: m, g, first: p }), utma: grow({ monthly: m, g }), trust: grow({ monthly: m, g }), roth: grow({ monthly: m, g, a: 14 }), own: grow({ monthly: m, g: g - DIV * .238 }) };
}
chapter({ id: 'start', name: 'As they grow', wide: true, openAt: 3, steps: ['Born', 'Age 5', 'Age 14', 'Age 18', 'Age 21', 'Age 24', 'Age 30'],
  build(resized) {
    const seg = (k, o) => `<div class="seg" role="group">${o.map(([v, n]) => `<button type="button" data-set="${k}:${v}" aria-pressed="${S[k] === v}">${n}</button>`).join('')}</div>`;
    $('#page').innerHTML = `<div class="open"><div><p class="kicker">Saving for a child</p><h1 class="stmt">The money grows up too.</h1><p class="lede" id="say"></p></div>
      <div class="sets"><div class="set"><span>Who’s saving?</span>${seg('who', [['parent', 'Parents'], ['grand', 'Grandparents'], ['other', 'Aunts, uncles, friends']])}</div><div class="set"><span>What’s it for?</span>${seg('goal', [['any', 'Not sure yet'], ['school', 'School'], ['life', 'A start in life'], ['later', 'Retirement']])}</div><label class="st">Your state <select data-pick="st">${stateOptions()}</select></label></div></div>
      <div class="names">${'<span></span>' + POSTS.map(([k, n]) => `<div data-k="${k}"><h2>${n}</h2><p>${WHO[S.who][k]}</p></div>`).join('')}</div><div class="pic"></div>
      <div class="key"><span><i style="background:var(--goldline)"></i>Put in</span><span><i style="background:var(--grown)"></i>Growth</span><span>Sample: ${usd(S.monthly)} a month to age 18, growing ${pct(S.g)} a year, if nothing is taken out. The Trump account adds the ${usd(F().kids.trump.pilot)} for children born ${F().kids.trump.bornFrom} to ${F().kids.trump.bornTo}. Assumes whoever sets up the trust pays its tax.</span></div>`;
    this.draw(); if (!resized) this.set(0);
  },
  draw() {
    const pic = $('.pic'), W = pic.clientWidth, H = pic.clientHeight, ax = px(6.6), col = (W - ax) / 6, pw = col * (W < px(86) ? .36 : .42), d = px(.55), bh = Math.max(34, px(3)), floor = H - bh - 1, top = px(.7), yr = (floor - top) / 30.6, V = startValues(), on = GOALS[S.goal], max = Math.max(...Object.values(V).map(v => v.bal[30])), y = a => floor - a * yr;
    SC = { y, floor, yr, V, W, col, ax, pw }; $('#page').style.setProperty('--ar', W / H); $('#page').style.setProperty('--axp', ax / W * 100 + '%');
    let s = `<defs>${WOOD}<clipPath id="risen"><rect id="rise" x="0" y="${floor}" width="${W}" height="${H}"/></clipPath></defs>`;
    for (let a = 0; a <= 30; a++) { const big = a % 5 === 0; s += `<path d="M${ax - px(big ? 2.1 : 1.35)} ${y(a)}H${ax - px(.8)}" stroke="#6d675c" stroke-width="${big ? 1.4 : .8}"/>`; if (big) s += `<text class="se axis" data-a="${a}" x="${ax - px(2.6)}" y="${y(a) + (a ? px(.5) : -px(.25))}" text-anchor="end" style="font-size:${px(1.5)}px;fill:var(--gold)">${a}</text>`; }
    const M = postMarks();
    POSTS.forEach(([k], i) => {
      const x = ax + i * col, off = !on.includes(k), v = V[k], w = pw - px(.9);
      s += `<g data-k="${k}">${postShape(x, top, pw, floor, d)}<g clip-path="url(#risen)">`;
      for (let a = 1; a <= 30; a++) { const b = v.bal[a] / max * w, c = Math.min(b, v.put[a] / max * w); if (b < .4) continue; s += `<rect x="${x + 1}" y="${y(a) + yr * .14}" width="${b.toFixed(1)}" height="${(yr * .72).toFixed(1)}" fill="${off ? '#ddd7ca' : 'var(--grown)'}"/><rect x="${x + 1}" y="${y(a) + yr * .14}" width="${c.toFixed(1)}" height="${(yr * .72).toFixed(1)}" fill="${off ? '#c4bdae' : 'var(--goldline)'}"/>`; }
      s += '</g>';
      M[k].forEach(([a, t]) => { const f = Math.max(12, px(1)); s += `<g class="mk" data-a="${a}"><path d="${pencil(x - px(.25), x + col - px(.9), y(a))}" class="pen${off ? ' dim' : ''}"/><text x="${x + pw + d + px(.45)}" y="${y(a) - f * .36}" style="font-size:${f}px;fill:${off ? '#8f897c' : 'var(--ink)'}">${t}</text></g>`; });
      s += '</g>';
    });
    s += `<path d="M0 ${floor}H${W}" stroke="var(--ink)" stroke-width="1.5"/><g class="ruler" tabindex="0" role="slider" aria-label="The child’s age" aria-valuemin="0" aria-valuemax="30"><rect x="0" y="0" width="${W}" height="${bh}" fill="var(--onyx)"/>`;
    for (let x = 0; x < W; x += px(1)) s += `<path d="M${x.toFixed(1)} 0v${Math.round(x / px(1)) % 5 ? 4 : 8}" stroke="#8d7650" stroke-width="1"/>`;
    s += `<text class="se" id="rage" x="${px(.9)}" y="${bh * .68}" style="font-size:${px(1.65)}px;fill:var(--white)"></text>` + POSTS.map(([k], i) => `<text class="se amt" data-k="${k}" x="${ax + i * col}" y="${bh * .68}" style="font-size:${px(1.6)}px;fill:${on.includes(k) ? 'var(--bright)' : '#a9a294'}"></text><text class="stat" data-k="${k}" y="${bh * .66}" style="font-size:${Math.max(12, px(.93))}px;fill:${on.includes(k) ? 'var(--ivory)' : '#8d8a83'}"></text>`).join('') + '</g>';
    pic.innerHTML = `<svg viewBox="0 0 ${W} ${H}">${s}</svg>`; this.bh = bh;
    const SHORT = { 'College, trades': 'College', 'Kiddie tax ends': 'Own rates', 'Theirs outright': 'Theirs', 'First paycheck': 'Paycheck', 'K–12 costs': 'K–12' };
    $$('.mk text').forEach(t => { if (t.getComputedTextLength() > col - pw - d - px(.7)) t.textContent = SHORT[t.textContent] || t.textContent; });
    $$('.names [data-k]').forEach(e => e.classList.toggle('off', !on.includes(e.dataset.k)));
    const r = $('.ruler'); r.onpointerdown = e => { if (busy) return; r.setPointerCapture(e.pointerId); const g0 = e.clientY, a0 = ageNow; r.onpointermove = m => { this.set(clamp(a0 + (g0 - m.clientY) / yr, 0, 30)); this.words(Math.round(ageNow)); }; r.onpointerup = () => { r.onpointermove = r.onpointerup = null; this.land(Math.round(ageNow)); }; };
    r.onkeydown = e => { const q = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]; if (q) { e.preventDefault(); this.land(clamp(Math.round(ageNow) + q, 0, 30)); } };
    this.set(ageNow); this.words(Math.round(ageNow));
  },
  set(a) { ageNow = a; const yy = SC.y(a); $('.ruler').setAttribute('transform', `translate(0 ${yy})`); $('#rise').setAttribute('y', yy); },
  land(a) { this.set(a); this.words(a); const i = AGES.reduce((b, x, j) => (x <= a ? j : b), 0); if (i !== at) { at = i; marks(); } },
  words(a) {
    $('#rage').textContent = a ? `Age ${a}` : 'Born'; const r = $('.ruler'); r.setAttribute('aria-valuenow', a);
    POSTS.forEach(([k]) => { const t = $(`.amt[data-k=${k}]`), q = $(`.stat[data-k=${k}]`), v = SC.V[k].bal[a]; t.textContent = near(v); let w = postStatus(k, a); const room = SC.col - t.getComputedTextLength() - px(1.6); q.setAttribute('x', +t.getAttribute('x') + t.getComputedTextLength() + px(.7)); q.textContent = w; if (q.getComputedTextLength() > room) q.textContent = { 'What went in can come out': 'Theirs to keep', 'Pays out by your rules': 'Your rules', 'Growing, untaxed': 'Growing', 'Needs a paycheck': 'Not yet', 'Open for college': 'College', 'Open for K–12': 'K–12', 'Trustee decides': 'Trustee', 'You manage it': 'You manage' }[w] || w; if (q.getComputedTextLength() > room) q.textContent = ''; });
    $$('.mk, .axis').forEach(m => { const q = +m.dataset.a; m.style.visibility = q < a && q > a - (this.bh + px(m.matches('.axis') ? 1.2 : 1)) / SC.yr ? 'hidden' : ''; });
    const key = AGES.filter(x => x <= a).pop(), l = LEDE[key]; $('#say').textContent = typeof l === 'function' ? l() : l;
  },
  async go(i, from) {
    if (from === i) { const a = ageNow; this.build(true); this.set(a); this.words(Math.round(a)); return; }
    const a0 = ageNow, a1 = AGES[i], T = $$('.amt,.stat'); $$('.mk, .axis').forEach(m => { m.style.visibility = ''; }); T.forEach(t => { t.style.visibility = 'hidden'; }); $('#rage').textContent = '';
    await tween(from < 0 ? 1500 : 500 + Math.abs(a1 - a0) * 45, q => this.set(a0 + (a1 - a0) * q));
    this.words(a1); T.forEach(t => { t.style.visibility = ''; });
  } });
