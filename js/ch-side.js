/* Side by side: ten ways to save, one question at a time. Copper marks tax, gold marks none, half and half means it depends. */
const LENS = ['Taxes', 'What it pays for', 'Who’s in charge', 'Financial aid', 'Limits'];
const ROWS = [['c529', '529 plan', 'door'], ['trump', 'Trump account', 'head:1'], ['utma', 'UTMA or UGMA', 'head:5'], ['roth', 'Child’s Roth IRA', 'head:4'], ['esa', 'Coverdell account'], ['able', 'ABLE account'], ['trust', 'Trust'], ['bond', 'Savings bonds'], ['pay', 'Paying the school directly'], ['own', 'Your own name']];
const g = '<i></i>', c_ = '<i class="c"></i>', h_ = '<i class="h"></i>', o_ = '<i class="o"></i>';
const meter = (p, t) => `<div class="meter"><b>${p}%</b><span style="--w:${p / 20 * 100}%"></span></div>|${t}`;
const LENSES = [
  { q: 'What gets taxed, and when?', say: 'Every one of these starts with money you’ve already paid tax on. They part ways after that.', cols: ['Going in', 'While it grows', 'Coming out'], rows: () => ({
    c529: ['Many states give a deduction', g + 'No tax', g + 'No tax for costs on the list. Otherwise growth is taxed, plus 10%'],
    trump: ['No deduction for family money', g + 'No tax until it comes out', c_ + 'Growth is taxed as income. 10% more before 59½, with exceptions'],
    utma: ['No deduction', c_ + 'Interest and dividends are taxed each year, and the kiddie tax can apply', c_ + 'Gains are taxed when sold'],
    roth: ['No deduction', g + 'No tax', g + 'What went in, any time. Growth is free after 59½ and five years'],
    esa: ['No deduction', g + 'No tax', g + 'No tax for school costs. Otherwise growth is taxed, plus 10%'],
    able: ['Some states give a deduction', g + 'No tax', g + 'No tax for disability costs. Otherwise growth is taxed, plus 10%'],
    trust: ['No deduction', c_ + 'Taxed to you, the trust or the child, depending on its terms', h_ + 'Money paid out can carry its taxable income along'],
    bond: ['No deduction', g + 'Federal tax can wait until they’re cashed. No state tax', h_ + `Interest is taxed, unless it pays tuition and income is under ${usd(F().kids.bonds.S[0])}, or ${usd(F().kids.bonds.MFJ[0])} jointly`],
    pay: ['No gift tax, whatever the amount', o_ + 'Nothing is invested', o_ + 'Nothing to tax'],
    own: ['No deduction', c_ + 'Taxed to you every year', h_ + 'Gains are taxed to you, or to them if you give shares. At death, the gain usually resets'] }) },
  { q: 'What can the money pay for?', say: 'Some accounts have a list. Others only ask that the money be used for the child.', cols: ['It can pay for', 'For anything else'], rows: () => ({
    c529: ['K–12, college, grad school, trades, apprenticeships and some student loans', 'Growth is taxed as income, plus 10%'],
    trump: ['Anything, starting the year they turn 18', 'Taxed as income. The extra 10% is waived for college and up to $10,000 of a first home'],
    utma: ['Anything that’s for the child', 'It can’t be spent on the adult who manages it'],
    roth: ['Anything, up to what was put in', 'Growth taken early is taxed, plus 10%, with some exceptions'],
    esa: ['K–12 and college, including uniforms, transportation and a computer', 'Growth is taxed as income, plus 10%'],
    able: ['Life with a disability: housing, health care, transportation, school', 'Growth is taxed as income, plus 10%'],
    trust: ['Whatever its terms allow', 'The trustee can say no'],
    bond: ['Anything', 'Only tuition and fees can make the interest tax-free'],
    pay: ['Tuition, paid straight to the school', 'Books, housing and meals count as ordinary gifts'],
    own: ['Anything', 'No rules at all'] }) },
  { q: 'Who’s in charge, and for how long?', say: 'The biggest difference between these accounts may be the day it stops being your decision.', cols: ['Who runs it', 'When it’s theirs', 'Can it go to someone else?'], rows: () => ({
    c529: ['You, the owner', '<b>Never</b>, unless you hand it over', 'Yes, to another family member'],
    trump: ['A parent or guardian', 'The year they turn <b>18</b>', 'No'],
    utma: ['The custodian you name', `At <b>${handover()}</b> in ${STATES[S.st].n}`, 'No. It’s already theirs'],
    roth: ['An adult, as custodian', 'When they come of age, 18 or 21 in most states', 'No'],
    esa: ['Usually a parent', 'It has to be used by <b>30</b>', 'Yes, to family under 30'],
    able: ['The person it’s for, or someone acting for them', 'It’s theirs from the start', 'To a sibling who qualifies'],
    trust: ['The trustee you name', 'When its terms say. One common kind offers it at 21', 'Only if its terms allow'],
    bond: ['You, when it’s in your name', '<b>Never</b>, in your name', 'You decide'],
    pay: ['You', 'It goes to the school', 'Any student, related or not'],
    own: ['You', 'The day you give it', 'Yes'] }) },
  { q: 'Does it count against financial aid?', say: 'The FAFSA counts a share of what’s saved, every year they apply. The student’s own money counts the most.', cols: ['The most that’s counted', 'On the FAFSA'], rows: () => ({
    c529: meter(5.64, 'A parent’s asset. A grandparent’s or other relative’s 529 isn’t listed at all').split('|'),
    trump: meter(0, 'Not listed, from the 2027–28 form').split('|'),
    utma: meter(20, 'The student’s own asset').split('|'),
    roth: meter(0, 'Not listed. Withdrawals can count as the student’s income').split('|'),
    esa: meter(5.64, 'A parent’s asset, for a dependent student').split('|'),
    able: meter(0, 'Not listed').split('|'),
    trust: meter(20, 'Usually the student’s asset, even when they can’t reach it yet').split('|'),
    bond: meter(5.64, 'A parent’s asset, in a parent’s name').split('|'),
    pay: meter(0, 'Not listed, but a college may subtract it from its own aid').split('|'),
    own: meter(5.64, 'A parent’s asset. Anyone else’s own savings aren’t listed').split('|') }),
    cap: () => `A share of each parent’s assets, up to 5.64%, and 20% of the student’s. Some colleges also ask for the CSS Profile, which looks at more. ${link('Federal aid formula, 2027–28', 'https://fsapartners.ed.gov/sites/default/files/2026-06/2728StudentAidIndexSAIandPellGrantEligibilityGuide.pdf')}` },
  { q: 'How much can go in, and from whom?', say: () => `In ${Y()}, anyone can give a child up to <b>${usd(F().gift)}</b> without a gift tax return. These limits sit on top of that.`, cols: ['Each year', 'Who can give', 'Good to know'], rows: () => { const k = F().kids; return {
    c529: ['No yearly limit. Each state caps the balance', 'Anyone', 'Five years of gifts can go in on one day'],
    trump: [`<b>${usd(k.trump.limit)}</b> from everyone together`, `Anyone, and an employer up to ${usd(k.trump.employer)} of it`, `Born ${k.trump.bornFrom} to ${k.trump.bornTo}? The government adds ${usd(k.trump.pilot)}, if you ask`],
    utma: ['No limit', 'Anyone', 'A gift can’t be taken back'],
    roth: [`Their pay, up to <b>${usd(F().ira)}</b>`, 'Anyone can fund it', 'No paycheck, no contribution'],
    esa: [`<b>${usd(k.esa.limit)}</b> from everyone together`, `Income under ${usd(k.esa.S[1])}, or ${usd(k.esa.MFJ[1])} jointly`, 'Contributions stop at 18'],
    able: [`<b>${usd(k.able.limit)}</b> from everyone together`, 'Anyone', `The disability has to begin before ${k.able.onset}`],
    trust: ['No limit', 'Whoever sets it up', 'Costs money to set up and run. Gifts to it may need a gift tax return'],
    bond: [`<b>${usd(k.bonds.limit)}</b> of each kind per buyer`, 'Anyone', 'Tax-free for tuition only if you were 24 when you bought them'],
    pay: ['No limit', 'Anyone', 'Comes on top of yearly gifts'],
    own: ['No limit', 'You', 'It counts as a gift when you hand it over'] }; } }];
chapter({ id: 'side', name: 'Side by side', wide: true, steps: LENS,
  build() { $('#page').innerHTML = '<div class="sidehead"><div class="head" style="height:auto"></div></div><div class="tablewrap"></div>'; },
  go(i, from) {
    const L = LENSES[i], r = L.rows(), say = typeof L.say === 'function' ? L.say() : L.say; headline(LENS[i], L.q, say);
    $('.tablewrap').innerHTML = `<table class="cmp"><colgroup><col>${L.cols.map(() => '<col>').join('')}</colgroup><thead><tr><th></th>${L.cols.map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${ROWS.map(([k, n, to]) => { const [o, st] = (to || '').split(':'); return `<tr><th scope="row">${to ? `<button type="button" data-open="${o}"${st ? ` data-step="${st}"` : ''}>${n}</button>` : n}</th>${r[k].map(x => `<td>${x}</td>`).join('')}</tr>`; }).join('')}</tbody></table><p class="cap">${L.cap ? L.cap() : i === 0 ? '<i style="display:inline-block;width:.62rem;height:.62rem;background:var(--goldline);margin-right:.4rem"></i>No federal tax <i style="display:inline-block;width:.62rem;height:.62rem;background:var(--copperline);margin:0 .4rem 0 1.4rem"></i>Taxed <i style="display:inline-block;width:.62rem;height:.62rem;background:linear-gradient(90deg,var(--goldline) 50%,var(--copperline) 50%);margin:0 .4rem 0 1.4rem"></i>It depends' : ''}</p>`;
    if (from !== i) refade($('.tablewrap')); return wait(from === i ? 0 : 450);
  } });
