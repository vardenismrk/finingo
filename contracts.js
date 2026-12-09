/* FinLife · contracts to check before signing, universities, employers, job requirements.
   All universities, companies and contract texts are invented examples (simplified Lithuanian rules). */

/* ---------- universities (invented) ---------- */
const UNIS = [
  {id:'gu', e:'🏛️', n:'Gediminas University', city:'Vilnius', min:72, fee:3400, years:4, fields:['it','business','teaching','arts']},
  {id:'bma', e:'🩺', n:'Baltic Medical Academy', city:'Kaunas', min:82, fee:5200, years:5, fields:['medicine']},
  {id:'ktu', e:'⚙️', n:'Kaunas Technology University', city:'Kaunas', min:62, fee:3100, years:4, fields:['it','engineering']},
  {id:'vab', e:'🎨', n:'Vytautas Arts & Business University', city:'Kaunas', min:52, fee:2700, years:4, fields:['business','arts','teaching']},
  {id:'ksu', e:'⚓', n:'Klaipėda Sea University', city:'Klaipėda', min:46, fee:2300, years:4, fields:['engineering','business','teaching']},
  {id:'vac', e:'🏫', n:'Vilnius Applied Sciences College', city:'Vilnius', min:36, fee:1900, years:3, fields:['it','business','medicine']},
];
const FIELDS = {it:'💻 IT', business:'📊 Business & finance', medicine:'🩺 Health & medicine', engineering:'⚙️ Engineering', arts:'🎨 Arts & media', teaching:'🍎 Education & languages'};

/* ---------- employers (invented) ---------- */
const COMPANIES = {
  it:['Baltic Bytes','Amber Cloud','Neris Software','Pixel Labs Vilnius'],
  business:['Ąžuolas Bank','Lynx Finance','Nemunas Logistics Group','Amber Consulting'],
  medicine:['Santaka Health Clinic','City Hospital No. 2','Gintaras Pharmacy'],
  engineering:['Baltic Build','Neris Energy','Kaunas Bridges'],
  retail:['Amber Market','Kopūstas Foods','Gintaras Retail','Rūta Café'],
  teaching:['Vilnius Language School','Kaunas Gymnasium No. 5','LinguaBaltic'],
  arts:['Lietuva Media','Studio Gintaras','Amber Design House'],
  any:['UAB Pavyzdys','Lietuva Media','Baltic Hotels','Vilnius Language School'],
};
function jobField(title){
  const t = title.toLowerCase();
  if (/develop|data|qa |qa$|cyber|ux|game|product/.test(t)) return 'it';
  if (/nurse|doctor|pharmac|physio|psycholog/.test(t)) return 'medicine';
  if (/engineer|architect/.test(t)) return 'engineering';
  if (/analyst|account|marketing|hr |bank|logistic|financ|sales manager|economist|project/.test(t)) return 'business';
  if (/teacher|translator/.test(t)) return 'teaching';
  if (/journalist|designer/.test(t)) return 'arts';
  return null;
}
/* requirements: earlier decisions decide what you can apply for */
function jobReqs(L, j){
  const t = j.title.toLowerCase(), out = [];
  const f = jobField(j.title), tier = j.tier;
  if (tier === 'degree'){
    out.push({t:'University degree', ok:!!L.degree, hard:true});
    if (f === 'medicine') out.push({t:'Degree in health & medicine', ok:L.degreeField === 'medicine', hard:true});
    else if (f) out.push({t:`Degree in ${FIELDS[f].slice(3)} (other fields: lower chance)`, ok:L.degreeField === f, hard:false});
    const exp = Math.max(0, Math.min(5, Math.round((j.base - 1800) / 250)));
    if (exp) out.push({t:`${exp}+ years of work experience`, ok:L.exp >= exp, hard:false});
  } else if (tier === 'basic'){
    const exp = j.base >= 1600 ? 2 : j.base >= 1400 ? 1 : 0;
    if (exp) out.push({t:`${exp}+ years of work experience`, ok:L.exp >= exp, hard:false});
  }
  if (/bus driver|truck|courier$/.test(t)) out.push({t:'Driving licence (Activities)', ok:!!L.flags.licence, hard:true});
  if (/bank|financ|account|security|cyber/.test(t)) out.push({t:'Clean credit history (no missed payments, no bankruptcy)', ok:!L.flags.badCredit, hard:true});
  if (/account|financ|economist|controller/.test(t)) out.push({t:'No tax problems with VMI', ok:!L.flags.taxTrouble, hard:true});
  if (/bank|financ|economist|analyst/.test(t)) out.push({t:'Money IQ 30+', ok:L.iq >= 30, hard:false});
  if (/fitness/.test(t)) out.push({t:'Health 60+', ok:L.health >= 60, hard:true});
  if (/doctor|nurse|construction|cook|warehouse/.test(t)) out.push({t:'Discipline 40+ (long shifts)', ok:L.disc >= 40, hard:false});
  if (/developer|analyst|designer|tester|support|journalist|translator/.test(t)) out.push({t:'A working laptop', ok:!L.flags.noLaptop, hard:true});
  out.push({t:'A working phone (to get the interview call)', ok:!L.flags.noPhone, hard:true});
  return out;
}
function admissionScore(L){
  const parts = [
    ['📝 School exam score', L.school],
    ['💪 Study habits (discipline)', Math.round(L.disc / 10)],
    ['📚 Prep course', L.flags.prep ? 8 : 0],
    ['🤝 Volunteering', Math.min(6, (L.volunteer || 0) * 2)],
    ['🧠 Quiz answers you got right', Math.min(6, Math.floor((L.quizRight || 0) / 2))],
    ['💼 Work experience', Math.min(6, Math.floor(L.exp) * 2)],
  ];
  if (L.flags.gapTravel) parts.push(['🌍 Gap year (rusty study skills)', -4]);
  if (L.flags.cheated) parts.push(['🚫 Caught cheating at school', -10]);
  return {parts, total:parts.reduce((s, p) => s + p[1], 0)};
}

/* ---------- contracts with hidden mistakes ----------
   Each clause has a subject (k). A trap replaces the normal clause on the same subject.
   lesson = the yearly lesson that teaches it ("you learned this before"). */
const CONTRACTS = {
  rent:{e:'🏠', t:'Residential lease agreement', who:ctx => `Landlord: ${ctx.landlord} · Tenant: you · ${ctx.where}`,
    ok:[
      ['rent', c0 => `Rent: ${c0.rentT} a month, paid by bank transfer by the 5th of each month.`],
      ['dep', c0 => `Deposit: one month's rent (${c0.rentT}), returned within 14 days after you move out, minus only documented damage.`],
      ['util', () => 'Utilities (heating, water, electricity) are paid by the tenant according to meter readings.'],
      ['end', () => 'Either side may end the contract with 30 days\' written notice.'],
      ['rise', () => 'The rent may change at most once a year, with 2 months\' written notice.'],
      ['state', () => 'Annex 1: a signed list with photos of the flat\'s condition on move-in day.'],
      ['visit', () => 'The landlord must give 24 hours\' notice before visiting.'],
      ['repair', () => 'The landlord pays for major repairs (boiler, wiring, roof). The tenant pays for damage they cause.'],
      ['smoke', () => 'Smoking inside the flat is not allowed.'],
    ],
    traps:[
      {k:'dep', t:c0 => `Deposit: three months' rent (${c0.dep3T}). The deposit is not refundable.`, why:'A deposit should be refundable and usually 1–2 months\' rent. A "non-refundable deposit" is just extra rent.', lesson:'Read the rental contract', fx:(L, c0) => { takeMoney(L, c0.rent * 2); L.future.push({age:L.age + 2, id:'cq_deposit_lost'}); return `You paid ${eur(c0.rent * 2)} extra now and will not get the deposit back.`; }},
      {k:'rise', t:() => 'The landlord may raise the rent at any time, without notice.', why:'Rent rises should be limited and announced in advance in writing.', lesson:'Notice periods and rent rises', fx:L => { L.future.push({age:L.age + 1, id:'cq_rent_hike'}); return 'Next year the landlord will raise your rent a lot.'; }},
      {k:'util', t:() => 'Utilities: a fixed fee of €150 a month, not based on meter readings.', why:'Pay for what you use, by the meters. A fixed "utilities fee" is often hidden extra rent.', lesson:'Utilities: meters, not guesses', fx:L => { L.flags.rentTrap = true; return `You overpay ~${eur(90 * L.price)} every month for utilities.`; }},
      {k:'visit', t:() => 'The landlord may enter the flat at any time without notice.', why:'Your rented home is your private space. Visits need advance notice.', lesson:'Read the rental contract', fx:L => { L.happy = clamp(L.happy - 10); return 'The landlord keeps showing up unannounced. −10 happiness.'; }},
      {k:'repair', t:() => 'The tenant pays for ALL repairs, including the boiler, wiring and roof.', why:'Major repairs and old equipment are the owner\'s responsibility.', lesson:'Read the rental contract', fx:L => { L.future.push({age:L.age + 1, id:'cq_repairs'}); return 'When the boiler breaks, YOU will pay.'; }},
      {k:'end', t:() => 'If the tenant leaves early, they pay 6 months\' rent as a penalty. The landlord may end the contract with 3 days\' notice.', why:'Notice must be fair for both sides (usually 1–2 months). A 6-month penalty traps you.', lesson:'Notice periods and rent rises', fx:L => { L.flags.leasePenalty = true; return 'If you ever move out, you will pay a 6-month penalty.'; }},
      {k:'rent', t:c0 => `Rent: ${c0.rentT} a month, paid in cash only. No receipts are given.`, why:'Without bank payments or receipts you can\'t prove you paid, and the landlord avoids tax.', lesson:'Envelope wages', fx:L => { L.future.push({age:L.age + 1, id:'cq_rent_proof'}); return 'One day the landlord will claim you didn\'t pay.'; }},
      {k:'state', t:() => 'The tenant accepts the flat "as is" and is responsible for any damage found at move-out, including damage that was already there.', why:'Without a signed condition report with photos, you pay for the last tenant\'s damage.', lesson:'Read the rental contract', fx:L => { L.future.push({age:L.age + 2, id:'cq_deposit_lost'}); return 'You will lose your deposit for damage that was already there.'; }},
    ]},
  job:{e:'💼', t:'Employment contract', who:ctx => `Employer: ${ctx.company} · Employee: you · Position: ${ctx.title}`,
    ok:[
      ['pay', c0 => `Salary: ${c0.grossT} a month GROSS, paid by bank transfer by the 10th.`],
      ['trial', () => 'Trial period: 3 months.'],
      ['hours', () => 'Working time: 40 hours a week. Overtime is paid at least 1.5×.'],
      ['leave', () => 'Paid annual leave: 20 working days a year.'],
      ['end', () => 'Either side may end the contract with the notice periods in the Labour Code.'],
      ['secret', () => 'You must not share the company\'s confidential information.'],
      ['social', () => 'The employer pays your Sodra and health insurance contributions from the gross salary.'],
    ],
    traps:[
      {k:'pay', t:c0 => `Salary: ${c0.halfT} a month officially. The rest is paid in cash "in an envelope".`, why:'Envelope wages are illegal. You lose sick pay, unemployment benefit and pension rights on the hidden part.', lesson:'Envelope wages', fx:L => { L.future.push({age:L.age + 2, id:'cq_envelope'}); return 'When you get sick, Sodra will pay you almost nothing.'; }},
      {k:'trial', t:() => 'Trial period: 6 months. During it the employer may dismiss you without any notice or reason.', why:'In Lithuania the trial period can be at most 3 months.', lesson:'Trial period and annual leave', fx:L => { L.future.push({age:L.age + 1, id:'cq_trial_fired'}); return 'You might be dismissed without notice.'; }},
      {k:'hours', t:() => 'Working time: 50 hours a week. Overtime is included in the salary.', why:'Normal work is 40 h a week, and overtime must be paid extra (at least 1.5×).', lesson:'Overtime pay', fx:L => { L.health = clamp(L.health - 8); L.disc = clamp(L.disc - 8); L.happy = clamp(L.happy - 6); return 'Unpaid overtime: −8 health, −8 discipline, −6 happiness.'; }},
      {k:'leave', t:() => 'Paid annual leave: 10 working days a year.', why:'The legal minimum in Lithuania is 20 working days (4 weeks).', lesson:'Trial period and annual leave', fx:L => { L.happy = clamp(L.happy - 8); L.health = clamp(L.health - 3); return 'Half the holiday you are entitled to. −8 happiness.'; }},
      {k:'end', t:c0 => `If you leave within 2 years, you must repay ${c0.bondT} for "training costs".`, why:'A big repayment for normal on-the-job training locks you in the job.', lesson:'Non-compete and training bonds', fx:L => { L.future.push({age:L.age + 1, id:'cq_training_bond'}); return 'A better offer will come, and leaving will cost you.'; }},
      {k:'secret', t:() => 'After leaving, you may not work for ANY company in this industry for 3 years. No compensation is paid.', why:'A non-compete must be limited and paid (in Lithuania at least 40% of your salary).', lesson:'Non-compete and training bonds', fx:L => { L.future.push({age:L.age + 2, id:'cq_noncompete'}); return 'You might be blocked from your next job.'; }},
      {k:'social', t:() => 'Salary is paid "when the company has money". There is no fixed pay date.', why:'Salary must be paid on time, at least twice a month unless you ask for monthly pay.', lesson:'Read your employment contract', fx:L => { L.future.push({age:L.age + 1, id:'cq_late_salary'}); return 'Your salary will arrive late, and you will need a buffer.'; }},
    ]},
  loan:{e:'💳', t:'Consumer credit agreement', who:ctx => `Lender: ${ctx.lender} · Borrower: you · ${ctx.name}`,
    ok:[
      ['amt', c0 => `Credit amount: ${c0.amtT}.`],
      ['rate', c0 => `Interest: ${c0.rateT} a year, fixed. BVKKMN (total yearly cost, APR) is shown on page 1.`],
      ['early', () => 'You may repay early at any time. The lender may charge only the small fee allowed by law.'],
      ['withdraw', () => 'You may withdraw from this agreement within 14 days without giving a reason.'],
      ['late', () => 'Late payment: interest of 0.05% a day on the overdue amount only.'],
      ['ins', () => 'No extra insurance or services are required.'],
    ],
    traps:[
      {k:'rate', t:c0 => `Interest: ${c0.rateT} a year. BVKKMN (total cost, APR): ${c0.aprT}, because of monthly "admin fees".`, why:'Always compare the BVKKMN, not the interest rate. Fees can make the real cost huge.', lesson:'BVKKMN (APR)', fx:(L, c0) => { const d = L.debts.find(x => x.name === c0.name); if (d){ d.rate += 0.2; d.pay *= 1.15; } return 'Your loan really costs ~20% more a year.'; }},
      {k:'ins', t:() => 'Loan insurance of €15 a month is added automatically and cannot be cancelled.', why:'Add-on insurance you didn\'t ask for is a hidden cost. You can usually refuse it.', lesson:'BVKKMN (APR)', fx:L => { addDebt(L, 'Loan insurance', 180 * L.price, 0, 12); return `${eur(180 * L.price)} extra over the year.`; }},
      {k:'late', t:() => 'Late payment: a penalty of 1% of the WHOLE loan for every day late.', why:'Late interest should be charged only on the overdue amount, and is capped by law.', lesson:'Credit history', fx:L => { L.future.push({age:L.age + 1, id:'cq_card_missed'}); return 'One late payment will become very expensive and hurt your credit history.'; }},
      {k:'early', t:() => 'Early repayment: a fee of 10% of the remaining amount.', why:'In the EU you can repay consumer credit early and the fee is capped (around 0.5–1%).', lesson:'Pay the most expensive debt first', fx:(L, c0) => { const d = L.debts.find(x => x.name === c0.name); if (d) d.early = true; return 'Paying this loan off early will cost a 10% fee.'; }},
      {k:'withdraw', t:() => 'By signing, you give up your right to withdraw from this agreement.', why:'You have a 14-day right to withdraw from consumer credit. A clause that removes it is a red flag.', lesson:'Right to withdraw', fx:L => { L.happy = clamp(L.happy - 4); return 'You can\'t change your mind. −4 happiness.'; }},
      {k:'amt', t:c0 => `Credit amount: ${c0.amtT}. The lender may change the interest rate at any time.`, why:'A rate the lender can change whenever it wants is not a fixed rate.', lesson:'Variable mortgages', fx:(L, c0) => { const d = L.debts.find(x => x.name === c0.name); if (d){ d.rate += 0.06; d.pay *= 1.05; } return 'The lender raised the rate by 6%.'; }},
    ]},
  gym:{e:'🏋️', t:'Gym membership agreement', who:() => 'Club: FitFabrikas (invented) · Member: you',
    ok:[
      ['price', c0 => `Membership: ${c0.feeT} a month.`],
      ['end', () => 'You can cancel any time with 1 month\'s notice by email.'],
      ['freeze', () => 'You may freeze the membership for up to 2 months a year for medical reasons.'],
      ['rise', () => 'The price is fixed for the first 12 months.'],
      ['rules', () => 'Bring a towel and clean shoes.'],
    ],
    traps:[
      {k:'end', t:() => 'The membership renews automatically for 24 months unless you cancel by registered letter 3 months before the end.', why:'Auto-renewal with hard cancellation rules traps you in payments.', lesson:'Subscriptions creep', fx:L => { L.future.push({age:L.age + 2, id:'cq_auto_renew'}); return 'You will pay for 2 more years whether you go or not.'; }},
      {k:'rise', t:() => 'The club may raise the price by up to 20% a year.', why:'Uncapped price rises make a "cheap" deal expensive.', lesson:'Subscriptions creep', fx:L => { L.flags.gymPrice = true; return `The gym will cost ~${eur(12 * L.price)} more a month.`; }},
      {k:'freeze', t:() => 'No refunds or freezes, even if you are ill or move to another city.', why:'Check what happens when life changes before you sign a long contract.', lesson:'Read your employment contract', fx:L => { L.happy = clamp(L.happy - 3); return '−3 happiness.'; }},
      {k:'price', t:c0 => `Membership: ${c0.feeT} a month + a one-time "activation fee" of €99 + €9 a month "service fee".`, why:'Look for one-off and extra fees, not just the headline price.', lesson:'"Pay later" maths', fx:L => { takeMoney(L, 99 * L.price); L.flags.gymPrice = true; return `${eur(99 * L.price)} fee now and extra every month.`; }},
    ]},
  mortgage:{e:'🔑', t:'Mortgage (home loan) agreement', who:ctx => `Bank: Ąžuolas Bank (invented) · Borrower: you · Loan: ${ctx.amtT} over 30 years`,
    ok:[
      ['rate', () => 'Interest: 6-month EURIBOR + 1.8% margin. The margin is fixed for the whole loan.'],
      ['early', () => 'You may repay early. A fee applies only as allowed by law.'],
      ['ins', () => 'Property insurance from any insurer is accepted.'],
      ['fee', () => 'No contract fee. BVKKMN (total cost) is shown on page 1.'],
      ['pay', () => 'Monthly payments are equal (annuity) and change only when EURIBOR changes.'],
    ],
    traps:[
      {k:'rate', t:() => 'Interest: 6-month EURIBOR + margin. The bank may change the margin.', why:'The margin should be fixed. If the bank can raise it, your payment can rise any time.', lesson:'Variable mortgages', fx:L => { rateShock(L, 0.01); return 'Your mortgage rate went up by 1%.'; }},
      {k:'ins', t:c0 => `You must buy the bank's own property insurance: ${c0.insT} a year.`, why:'You can usually choose any insurer, often for much less.', lesson:'Insurance basics', fx:L => { takeMoney(L, 600 * L.price); return `${eur(600 * L.price)} overpaid for insurance.`; }},
      {k:'early', t:() => 'Early repayment fee: 5% of the repaid amount, at any time.', why:'Early repayment fees on home loans are limited by law.', lesson:'Pay the most expensive debt first', fx:L => { const d = L.debts.find(x => x.name === 'Mortgage'); if (d) d.early = true; return 'Paying early will cost you a fee.'; }},
      {k:'fee', t:() => 'Contract fee: 2% of the loan, added to the loan.', why:'Fees added to the loan cost interest for 30 years. Negotiate them.', lesson:'Fees matter', fx:L => { const d = L.debts.find(x => x.name === 'Mortgage'); if (d) d.bal *= 1.02; return 'Your loan grew by 2%.'; }},
    ]},
};

/* ---------- extra lessons on the key basics (first job + first flat) ---------- */
LESSONS.push(
  {topic:'home', t:'Read the rental contract', text:'Before signing: the deposit should be 1–2 months\' rent and REFUNDABLE; attach a signed list with photos of the flat\'s condition; the landlord pays major repairs and must give notice before visits.', q:'Which deposit clause is a red flag?', o:['1 month, refundable within 14 days','"3 months, non-refundable"','Returned minus documented damage','Paid by bank transfer'], a:1},
  {topic:'home', t:'Notice periods and rent rises', text:'A fair lease says how and when rent can rise (e.g. once a year with 2 months\' notice) and gives both sides a reasonable notice period. Huge early-exit penalties trap you.', q:'Which clause is fair?', o:['Rent can rise any time','Landlord can end it with 3 days\' notice','Rent can rise once a year with 2 months\' notice','6 months\' rent penalty for leaving early'], a:2},
  {topic:'home', t:'Utilities: meters, not guesses', text:'Utilities (heating, water, electricity) should follow meter readings. In winter, heating in an old Soviet-era block can double your costs. Ask the landlord for last winter\'s bills.', q:'What should you ask before renting?', o:['The colour of the walls','Last winter\'s utility bills','The landlord\'s age','Nothing'], a:1},
  {topic:'home', t:'First-flat budget', text:'Moving out costs more than the rent: deposit + first month + furniture + utilities + internet. Rule of thumb: rent ≤ 30–40% of net income, and have 2–3 months of rent saved before you move.', q:'Your net pay is €1,100. Which rent is safest?', o:['€700','€600','€380','€900'], a:2},
  {topic:'home', t:'The 50/30/20 budget', text:'A simple budget: 50% needs (rent, food, transport), 30% wants, 20% savings and debt. Track it for one month and you will see where the money goes.', q:'Net €1,200. How much goes to savings in 50/30/20?', o:['€120','€240','€360','€600'], a:1},
  {topic:'work', t:'Read your employment contract', text:'A written contract must state the job, the GROSS salary, the workplace, working hours and the pay date. No written contract = no protection.', q:'Which must be in your contract?', o:['Your favourite colour','The gross salary and pay date','Your parents\' income','Nothing, a handshake is enough'], a:1},
  {topic:'work', t:'Trial period and annual leave', text:'In Lithuania a trial period can last at most 3 months, and you have at least 20 working days of paid leave a year.', q:'What is the maximum trial period in Lithuania?', o:['1 week','3 months','6 months','1 year'], a:1},
  {topic:'work', t:'Overtime pay', text:'Normal working time is 40 hours a week. Overtime must be paid at least 1.5× (2× at night or on holidays). "Overtime included in the salary" is a red flag.', q:'You work 4 hours of overtime at €10/h. You should get at least…', o:['€0','€40','€60','€20'], a:2},
  {topic:'work', t:'Non-compete and training bonds', text:'A non-compete clause must be limited and paid (at least 40% of your salary during it). Big "training cost" repayments can lock you into a job. Read them before signing.', q:'An unpaid 3-year non-compete is…', o:['Normal','A red flag','Required by law','Good for you'], a:1},
  {topic:'credit', t:'Right to withdraw', text:'For consumer credit in the EU you have 14 days to withdraw without a reason, and you can repay early with only a small capped fee.', q:'How long can you withdraw from a consumer loan?', o:['24 hours','14 days','1 year','You can\'t'], a:1},
);
const LESSON_BY_TITLE = Object.fromEntries(LESSONS.map((l, i) => [l.t, i]));

/* ---------- consequences of unsigned-but-missed contract mistakes ---------- */
[
  ['cq_rent_hike','📈','Rent raised overnight','Your landlord used the "rise at any time" clause: rent is up 30% from next month.',{fn:L => { L.rent *= 1.3; }, h:-8}, 'Read rent-rise clauses before signing: they should be limited and announced in advance.', 'home'],
  ['cq_repairs','🔥','The boiler broke, and you pay','The contract says the tenant pays for ALL repairs. A new boiler: €1,400.',{$:-1400, h:-8}, 'Major repairs are normally the owner\'s job, unless you signed them away.', 'home'],
  ['cq_rent_proof','🧾','"You never paid March"','The landlord claims you missed a month of rent. You paid cash and have no receipt.',{$:-500, h:-10}, 'Pay rent by bank transfer: the bank statement is your proof.', 'home'],
  ['cq_trial_fired','📭','Dismissed in month 5','Your boss used the 6-month "trial period" to let you go with no notice.',{lose:true, h:-12}, 'A trial period longer than 3 months is not allowed in Lithuania.', 'work'],
  ['cq_training_bond','🔒','Locked in by your contract','A better job offer came, but your contract says you must repay €3,000 "training costs" if you leave.',{$:-3000, sal:1.1, h:-4}, 'Check exit penalties before signing.', 'work'],
  ['cq_noncompete','⛔','Blocked by a non-compete','A competitor wanted to hire you, but your old contract banned it for 3 years. You took a lower-paid job outside your field.',{sal:0.85, h:-8}, 'An unpaid non-compete is a red flag.', 'work'],
  ['cq_late_salary','⏳','Salary is late again','"The company has no money this month." Your rent is due.',{debt:['Late-salary overdraft', 900, 0.18, 6], h:-8}, 'A fixed pay date is a must-have in every employment contract.', 'work'],
  ['cq_auto_renew','🔁','The gym renewed itself','You haven\'t been to the gym in a year, but it renewed for 24 months. Cancelling needed a registered letter 3 months ago.',{$:-840, h:-6}, 'Put contract end dates in your calendar and read the cancellation rules.', 'spend'],
].forEach(([id, e, title, text, fx, why, topic]) => sc(id, 'conseq', topic, [18, 99], `${e} ${title}`, text, [c('😣 Deal with it', false, why, fx)], {w:0, conseq:true}));

/* ---------- key-basics events: first job, first flat ---------- */
sc('h_moveout','home','home',[20,30],'🧳 Time to move out?','Friends are renting their own places. You have been at your parents\' for a while.',[
  c('Look for a room to rent (check the contract!)', true, 'A room is the cheapest way to start living on your own.', {fn:L => { L.pendingContract = {kind:'rent', ctx:rentCtx(L, 'room')}; }}, {need:800}),
  c('Stay one more year and save for the deposit', true, 'Saving 2–3 months of rent first makes moving out stress-free.', {sav:900, h:-3}, {best:true}),
  c('Move into a flat on a credit card', false, 'Starting independent life with credit-card debt is a classic trap.', {debt:['Moving costs on card', 1500, 0.22, 0, 'min'], fn:L => { L.pendingContract = {kind:'rent', ctx:rentCtx(L, 'flat')}; }}),
],{cond:L => L.housing === 'parents' && !L.student, w:3});
sc('w_exam_prep','work','work',[18,19],'📚 Retake the exams?','Your school exam score is {school}/100. A prep course (€300) could help you get into a better university next year.',[
  c('Take the prep course', true, 'Investing in education usually pays back through a higher salary.', {$:-300, fn:L => { L.flags.prep = true; L.school = Math.min(98, L.school + 6); }, d:-4}),
  c('Skip it', true, 'Fine if you don\'t plan to study.', {}),
],{cond:L => !L.student && !L.degree, w:2});
sc('w_adult_study','work','work',[24,45],'🎓 Study while working?','A colleague is doing a part-time degree. Employers here pay graduates more.',[
  c('Look at universities', true, 'Part-time study is hard, but a degree opens new jobs.', {fn:L => { L.wantUni = true; }}),
  c('Not now', true, 'There are other ways to grow: courses, a new job, side projects.', {}),
],{cond:L => !L.degree && !L.student && !L.partStudy, w:1});
function rentCtx(L, type){
  const base = CITIES[L.city] * L.price, rent = Math.round((type === 'room' ? base * 0.55 : base) / 10) * 10;
  return {type, rent, landlord:pick(['Mr. Jonas P.','Ms. Rasa K.','UAB Nuoma Plus','Mr. Petras V.']), where:`${type === 'room' ? 'Room in a shared flat' : '1-room flat'}, ${L.city}`};
}
