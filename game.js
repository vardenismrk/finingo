/* FinLife · game engine & screens.  MNG304 hackathon · F4 Money basics nobody taught us.
   Tax maths: Lithuania 2026 rules, simplified. All people, brands and companies are invented. */

const KEY = 'finlife-v3';
const DEF = {lens:false, segment:'student', life:null, past:[], stats:{}, feedback:[]};
let S = Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY) || '{}'));
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const eur = (n, d=0) => (n < 0 ? '−' : '') + '€' + Math.abs(Number(n) || 0).toLocaleString('en-US', {minimumFractionDigits:d, maximumFractionDigits:d});
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const chance = p => Math.random() < p;
const clamp = (v, a=0, b=100) => Math.max(a, Math.min(b, v));
function gauss(m, sd){ let u = 0, v = 0; while(!u) u = Math.random(); while(!v) v = Math.random(); return m + sd * Math.sqrt(-2*Math.log(u)) * Math.cos(2*Math.PI*v); }
const T = (model, text, why='') => `<span class="tt ${model}" title="${esc(why)}">${({vpc:'VPC',rog:'Rogers',seg:'Segments',lab:'Prototyping'})[model]} · ${esc(text)}</span>`;
function toast(msg){ const d = document.createElement('div'); d.className = 'toast'; d.textContent = msg; document.body.appendChild(d); setTimeout(() => d.remove(), 2400); }
const logo = s => `<svg width="${s}" height="${s}" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="54" r="42" fill="#D99A00"/><circle cx="50" cy="50" r="42" fill="#FFB800"/><text x="50" y="66" font-size="46" text-anchor="middle" font-family="Arial" font-weight="900" fill="#5B3DF5">€</text></svg>`;

/* ---------- Lithuania 2026 payslip (simplified) ---------- */
const MMA = 1153;
function payslip(g){
  g = Math.max(0, +g || 0);
  const npd = Math.min(g, g <= MMA ? 747 : Math.max(0, 747 - 0.49 * (g - MMA)));
  const sodra = g * 0.1252, psd = g * 0.0698, gpm = 0.20 * (g - npd);
  return {g, npd, sodra, psd, gpm, net: g - sodra - psd - gpm};
}
function payslipL(L, gross){ const k = L.price, p = payslip(gross / k); for (const x in p) p[x] *= k; return p; }
const netPay = L => L.job ? payslipL(L, L.job.gross).net - (L.pillar ? L.job.gross * 0.03 : 0) : 0;
function payslipHTML(L, gross){
  const p = payslipL(L, gross), pen = L.pillar ? gross * 0.03 : 0;
  return `<div class="card" style="margin:8px 0">${T('vpc','Pain reliever: payslip','Shows every line of the payslip.')}
    <div class="kv"><span>Gross salary</span><b>${eur(p.g)}</b></div>
    <div class="kv"><span>Sodra social insurance 12.52%</span><b class="neg">−${eur(p.sodra)}</b></div>
    <div class="kv"><span>Health insurance (PSD) 6.98%</span><b class="neg">−${eur(p.psd)}</b></div>
    <div class="kv"><span>Tax-free amount (NPD)</span><b>${eur(p.npd)}</b></div>
    <div class="kv"><span>Income tax (GPM) 20% of ${eur(p.g - p.npd)}</span><b class="neg">−${eur(p.gpm)}</b></div>
    ${pen ? `<div class="kv"><span>2nd-pillar pension 3%</span><b class="neg">−${eur(pen)}</b></div>` : ''}
    <div class="kv"><span><b>Net to your account</b></span><b class="pos" style="font-size:18px">${eur(p.net - pen)}</b></div>
    <small class="muted">You keep ${Math.round((p.net - pen) / p.g * 100)}% of your gross. Lithuania 2026, simplified.</small></div>`;
}

/* ---------- life model ---------- */
function newLife(c){
  const L = {name:c.name, gender:c.gender, city:c.city, fam:c.fam, hair:c.hair, beard:c.gender === 'm' && chance(0.5), skin:c.skin,
    age:18, alive:true, cause:'', cash:FAMILIES[c.fam].cash, savings:0, port:{}, lastRet:{}, pension:0, pension3:0, home:0,
    debts:[], job:null, degree:false, student:false, housing:'parents', rent:0, kids:0, car:false, pet:false, pillar:null, pillar3:false, autoInvest:0,
    retired:false, pensionM:0, unemployed:0, benefit:0, happy:70, health:90, disc:70, iq:10, luck:0, price:1, infl:0.03, depRate:0.025,
    gym:false, gymUsed:true, flags:{}, future:[], seen:{}, queue:[], hist:[], log:[], decisions:[], taxes:0, intPaid:0, gains:0,
    school:c.school || 60, exp:0, quizRight:0, volunteer:0, degreeField:null, uni:null, lessonAge:{}, gradAge:22,
    streak:0, bestStreak:0, rewards:0, gambled:0, quiz:null, lesson:null, usedLessons:[], lastCat:null, raiseYear:-1, docYear:-1, courseYear:-1,
    outfit:{shirt:'tee_white', pants:c.gender === 'f' ? 'skirt' : 'jeans', shoes:'sneakers', acc:'none'}, owned:['tee_white','jeans','skirt','sneakers','none']};
  pickLesson(L);
  return L;
}
const debtTotal = L => L.debts.reduce((s, d) => s + d.bal, 0);
const portValue = L => Object.values(L.port).reduce((s, v) => s + v, 0);
const netWorth = L => L.cash + L.savings + portValue(L) + L.pension + L.pension3 + L.home - debtTotal(L);
/* luck = % chance of a lucky moment each year: 1% base, clothes add at most +4%, total capped at 5% */
const luckOf = L => Math.round(clamp(1 + Object.values(L.outfit).reduce((s, id) => s + (WBY[id]?.luck || 0), 0) + clamp(L.luck * 0.1, -0.5, 1), 0.5, 5) * 10) / 10;
const lpct = v => (Math.round(v * 10) / 10) + '%';
function say(L, ic, title, text='', kind='info', delta=null){ L.log.push({age:L.age, ic, title, text, kind, delta}); }
function addDebt(L, name, amt, rate, months, min){
  amt = Math.max(0, amt);
  const pay = min ? 0 : months ? (rate ? amt * (rate/12) / (1 - Math.pow(1 + rate/12, -months)) : amt / months) : amt * 0.05;
  L.debts.push({name, bal:amt, rate, pay, minPct:min ? 0.03 : 0});
}
function takeMoney(L, a){
  let m = a; const fc = Math.max(0, Math.min(L.cash, m)); L.cash -= fc; m -= fc;
  const fs = Math.min(L.savings, m); L.savings -= fs; m -= fs;
  L.cash -= m;
}
function lifestyle(L){ const inc = L.job ? netPay(L) : L.retired ? L.pensionM : 0; return 230 * L.price + 0.22 * inc; }
function monthlyCost(L){
  let c = lifestyle(L);
  c += ({parents:100, dorm:130, room:70, flat:130, own:220}[L.housing] || 0) * L.price;
  if (L.housing === 'room' || L.housing === 'flat') c += L.rent;
  if (L.flags.rentTrap) c += 90 * L.price;
  c += L.kids * 300 * L.price + (L.car ? 140 : 0) * L.price + (L.pet ? 80 : 0) * L.price;
  if (L.gym) c += (L.flags.gymPrice ? 47 : 35) * L.price;
  if (L.flags.healthyFood) c += 40 * L.price;
  if (L.flags.lotto) c += 8.7 * L.price;
  if (L.flags.smoker) c += 150 * L.price;
  if (L.pillar3) c += 100 * L.price;
  return c;
}
const homePrice = L => Math.round(CITIES[L.city] * 160 * L.price / 1000) * 1000;
function payDebts(L, amt){ let m = amt * L.price; L.debts.sort((a, b) => b.rate - a.rate); for (const d of L.debts){ const p = Math.min(d.bal, m); d.bal -= p; m -= p; } L.debts = L.debts.filter(d => d.bal > 1); return m; }
function moveFlat(L, mult, trap){ leaveLease(L); const r = Math.round(CITIES[L.city] * mult * rnd(0.9, 1.1) * L.price / 10) * 10; L.housing = mult < 1 ? 'room' : 'flat'; L.rent = r; L.flags.rentTrap = trap; takeMoney(L, r * 2); L.happy += 6; L.pendingContract = {kind:'rent', ctx:{type:mult < 1 ? 'room' : 'flat', rent:r, landlord:'the landlord', where:L.city, pre:true}}; }
function leaveLease(L){ if (L.flags.leasePenalty && (L.housing === 'room' || L.housing === 'flat')){ takeMoney(L, L.rent * 6); say(L, '📄', 'Lease penalty: 6 months\' rent', `${eur(L.rent * 6)}: the early-exit clause you signed.`, 'bad', -L.rent * 6); } L.flags.leasePenalty = false; }
function buyHome(L){ const p = homePrice(L), down = p * 0.15; let m = down; const fc = Math.max(0, Math.min(L.cash + L.savings, m)); takeMoney(L, fc); m -= fc; for (const k in L.port){ const t = Math.min(L.port[k], m); L.port[k] -= t; m -= t; } addDebt(L, 'Mortgage', p * 0.85, 0.04, 360); L.home = p; L.housing = 'own'; L.rent = 0; L.flags.rentTrap = false; L.flags.leasePenalty = false; L.happy += 10; L.pendingContract = {kind:'mortgage', ctx:{amt:p * 0.85, pre:true}}; }
function rateShock(L, d){ const m = L.debts.find(x => x.name === 'Mortgage'); if (m){ m.rate += d; m.pay *= 1 + d * 8; } }
function consolidate(L, rate){ const hi = L.debts.filter(d => d.rate >= 0.15); const sum = hi.reduce((s, d) => s + d.bal, 0); L.debts = L.debts.filter(d => d.rate < 0.15); addDebt(L, 'Consolidation loan', sum, rate, 48); }
function halveAssets(L){ L.cash /= 2; L.savings /= 2; for (const k in L.port) L.port[k] /= 2; L.home /= 2; }

/* ---------- special scenarios: school and first job ---------- */
sc('school','start','work',[18,18],'🎓 School is over!','You are 18 and live with your parents in {city}. What\'s next?',[
  c('Apply to university (your exam score: {school}/100)', true, 'A degree means years of low income, but graduates usually earn more. Which universities accept you depends on your exam score and habits.', {fn:L => { L.wantUni = 'school'; }, iq:2}),
  c('Start working right away', true, 'A salary now and work experience. Growth may be slower without a degree.', {fn:L => { L.queue.unshift('firstjob'); }}),
  c('Gap year travelling (~{€1500})', false, 'Great memories, but it starts your adult life with less money.', {$:-1500, h:12, fn:L => { L.flags.gapTravel = true; L.future.push({age:19, id:'firstjob'}); }}),
],{w:0});
sc('firstjob','start','work',[18,99],'💼 A job offer','',[],{w:0});

/* ---------- lessons ---------- */
function pickLesson(L){
  let pool = LESSONS.map((l, i) => i).filter(i => !L.usedLessons.includes(i));
  if (!pool.length){ L.usedLessons = []; pool = LESSONS.map((l, i) => i); }
  const w = i => ['home','work'].includes(LESSONS[i].topic) ? 2.2 : LESSONS[i].topic === 'spend' || LESSONS[i].topic === 'credit' ? 1.3 : 1;
  let t = Math.random() * pool.reduce((a, i) => a + w(i), 0), ch = pool[0];
  for (const i of pool){ t -= w(i); if (t <= 0){ ch = i; break; } }
  L.lesson = ch; L.usedLessons.push(ch); L.lessonAge = L.lessonAge || {}; L.lessonAge[ch] = L.age;
}

/* ---------- one year ---------- */
function ageUp(){
  const L = S.life;
  L.infl = L.forceInfl ?? rnd(0.015, 0.045); L.forceInfl = null;
  for (let m = 0; m < 12; m++){
    if (L.job){
      const p = payslipL(L, L.job.gross); let net = p.net;
      if (L.pillar){ net -= L.job.gross * 0.03; L.pension += L.job.gross * 0.03 + 25 * L.price; }
      L.cash += net; L.taxes += (L.job.gross - p.net) / L.price;
    } else if (L.retired) L.cash += L.pensionM;
    else if (L.student) L.cash += 160 * L.price;
    else if (L.unemployed > 0){ L.cash += L.benefit; L.unemployed--; }
    else L.cash += 200 * L.price;
    if (L.pillar3){ L.pension3 += 115 * L.price; }
    L.cash -= monthlyCost(L);
    if (L.autoInvest && L.cash > L.autoInvest * L.price){ L.cash -= L.autoInvest * L.price; L.port.world = (L.port.world || 0) + L.autoInvest * L.price; }
    for (const d of L.debts){
      const i = d.bal * d.rate / 12; d.bal += i; L.intPaid += i / L.price;
      let pay = d.minPct ? Math.max(d.bal * d.minPct, 15) : d.pay; pay = Math.min(pay, d.bal);
      d.bal -= pay; L.cash -= pay;
    }
    L.debts = L.debts.filter(d => d.bal > 0.5);
  }
  if (L.cash < 0){
    const od = L.debts.find(d => d.name === 'Overdue bills');
    if (od){ od.bal += -L.cash; od.pay = Math.max(30, od.bal * 0.05); } else addDebt(L, 'Overdue bills', -L.cash, 0.25, 0);
    say(L, '⚠️', 'Ran out of money', `${eur(-L.cash)} of unpaid bills became debt at 25% a year.`, 'bad', -L.cash);
    L.cash = 0; L.happy -= 6;
  }
  const annual = (L.job ? netPay(L) : L.retired ? L.pensionM : 400 * L.price) * 12;
  const bad = L.debts.filter(d => d.name !== 'Mortgage').reduce((s, d) => s + d.bal, 0);
  if (bad > Math.max(15000 * L.price, 2 * annual)){
    L.debts = L.debts.filter(d => d.name === 'Mortgage'); L.savings = 0; L.port = {}; L.cash = 0; L.happy -= 25; L.flags.badCredit = true;
    say(L, '⚖️', 'Personal bankruptcy', `Debts of ${eur(bad)} grew bigger than you could ever repay. A court process took your savings and investments. Expensive debt snowballs.`, 'bad');
  }
  /* markets */
  const market = gauss(0, 0.08);
  for (const k in ASSETS){
    const a = ASSETS[k]; let r = gauss(a.mu, a.sd) + (['Stock','Fund'].includes(a.type) ? market : a.type === 'Crypto' || a.type === 'Meme coin' ? market * 2 : 0);
    r = Math.max(-0.95, r); L.lastRet[k] = r;
    if (L.port[k]){
      if (a.rug && chance(a.rug)){ say(L, '🧨', `RUG PULL: ${a.n}`, `The creators sold everything and disappeared. Your ${eur(L.port[k])} is now worth almost nothing.`, 'bad', -L.port[k]); L.gains -= L.port[k] * 0.98 / L.price; L.port[k] *= 0.02; L.lastRet[k] = -0.98; continue; }
      const g = L.port[k] * r; L.port[k] += g; L.gains += g / L.price;
      if (Math.abs(r) > 0.35 && L.port[k] > 200) say(L, r > 0 ? '🚀' : '📉', `${a.n} ${r > 0 ? 'up' : 'down'} ${Math.round(Math.abs(r) * 100)}%`, r > 0 ? 'A great year, but don\'t mistake luck for skill.' : 'Investments can and do lose money.', r > 0 ? 'luck' : 'bad', g);
    }
  }
  for (const k in L.port) if (L.port[k] < 1) delete L.port[k];
  const sv = L.savings * L.depRate; L.savings += sv; L.gains += sv / L.price;
  if (L.pension) L.pension *= 1 + gauss(0.05 - (L.pillar === 'high' ? 0.02 : 0.005), 0.08);
  if (L.pension3) L.pension3 *= 1 + gauss(0.045, 0.07);
  L.home *= 1 + L.infl + rnd(-0.03, 0.04);
  if (L.depRate > 0.025) L.depRate = Math.max(0.025, L.depRate - 0.005);
  L.price *= 1 + L.infl; L.rent *= 1 + L.infl;
  if (L.job) L.job.gross *= 1 + L.infl + rnd(-0.005, 0.03);
  L.age++;
  /* stages */
  if (L.job) L.exp += 1; else if (L.student) L.exp += 0.25;
  if (L.uniFee && (L.student || L.partStudy)){ takeMoney(L, L.uniFee * L.price); say(L, '🎓', 'Tuition fee paid', 'Paid study place: the fee is due every year.', 'info', -L.uniFee * L.price); }
  if (L.student && L.age >= (L.gradAge || 22)){ L.student = false; L.degree = true; L.degreeField = L.degreeField || 'business'; L.uniFee = 0; L.housing = 'parents'; L.job = null; L.queue.push('firstjob'); say(L, '🎓', `Graduated from ${L.uni || 'university'}!`, `Degree: ${FIELDS[L.degreeField]}. Back at your parents' place while you look for a job.`, 'big'); }
  if (L.partStudy && L.age >= L.partStudy.until){ L.degree = true; L.degreeField = L.partStudy.field; L.uni = L.partStudy.uni; L.partStudy = null; L.uniFee = 0; say(L, '🎓', `Graduated (part-time) from ${L.uni}!`, `Degree: ${FIELDS[L.degreeField]}. New jobs are open to you now.`, 'big'); }
  if (L.unemployed === 0 && L.pending === 'rehire'){ L.pending = null; L.job = {title:'New job', gross:L._back}; say(L, '💼', 'New job found', `${eur(L._back)} gross.`, 'good'); }
  if (!L.retired && L.age >= 65){
    const last = L.job ? payslipL(L, L.job.gross).net : 600 * L.price;
    L.pensionM = last * 0.4 + (L.pension + L.pension3) / 240; L.retired = true; L.job = null; L.unemployed = 0; L.pillar3 = false;
    say(L, '🏖️', 'Retired!', `Sodra pension (simplified: ~40% of your last net pay) + your pension funds = ${eur(L.pensionM)} a month.`, 'big');
  }
  if (L.retired){ L.pension = Math.max(0, L.pension * (1 - 1/20)); L.pension3 = Math.max(0, L.pension3 * (1 - 1/20)); }
  if (L.kids && L.age > 60) L.kids = 0;
  /* health, discipline, happiness */
  L.disc -= 3 + (L.age > 50 ? 1 : 0) + (L.happy < 35 ? 3 : 0);
  if (L.gym){
    if (L.disc < 40 && chance(0.6)){ L.gymUsed = false; say(L, '🏋️', 'Paid for the gym, never went', `Motivation faded. You paid ${eur(35 * 12 * L.price)} for nothing. Habits beat motivation.`, 'bad'); L.health -= 1; }
    else { L.gymUsed = true; L.health += 3; L.disc -= 2; }
  }
  if (L.flags.healthyFood){ L.health += 2; L.disc -= 1; if (L.disc < 20){ L.flags.healthyFood = false; say(L, '🍔', 'Back to junk food', 'Your discipline ran out and the healthy-eating plan ended.', 'bad'); } }
  if (L.flags.smoker) L.health -= 2;
  L.health += -(L.age > 40 ? 0.8 : 0) - (L.age > 65 ? 1.2 : 0) + rnd(-1.5, 1.5) - (L.happy < 30 ? 1 : 0) + (L.age < 45 ? (75 - L.health) * 0.06 : 0);
  const dr = debtTotal(L) / Math.max(1, annual);
  L.happy += (dr > 0.5 && L.housing !== 'own' ? -5 : 0) + (L.savings > 3 * monthlyCost(L) ? 2 : -1) + rnd(-3, 3);
  L.health = clamp(L.health); L.happy = clamp(L.happy); L.disc = clamp(L.disc); L.iq = clamp(L.iq);
  L.hist.push({age:L.age, real:netWorth(L) / L.price});
  /* death */
  const p = L.age < 55 ? 0.001 + (L.health < 15 ? 0.02 : 0) : Math.pow((L.age - 55) / 45, 3) * 0.55 + (L.health < 25 ? 0.07 : 0);
  if (chance(p) || L.age >= 104){
    L.alive = false;
    L.cause = L.age < 55 ? pick(['in a car accident','from a sudden illness']) : L.health < 25 ? 'after a long illness' : pick(['peacefully in their sleep','of heart disease','of old age, surrounded by family']);
    endLife(); return;
  }
  /* events for this year */
  const due = L.future.filter(f => f.age <= L.age); L.future = L.future.filter(f => f.age > L.age);
  for (const f of due) L.queue.push(f.id);
  if (chance(luckOf(L) / 100)){ const lk = pickEvent(L, true); if (lk) L.queue.push(lk); }
  const n = chance(0.3) ? 2 : chance(0.9) ? 1 : 0;
  for (let i = 0; i < n; i++){ const e = pickEvent(L, false); if (e && !L.queue.includes(e)) L.queue.push(e); }
}
function eligible(e, L, lucky){
  if (!!e.lucky !== lucky) return false;
  if (!e.w && !lucky) return false;
  if (L.age < e.min || L.age > e.max) return false;
  if (e.cond && !e.cond(L)) return false;
  if (L.seen[e.id] !== undefined && (!e.rep || L.age - L.seen[e.id] < e.rep)) return false;
  if (e.cat === 'gamble' && L.age < 20) return false;
  return true;
}
function pickEvent(L, lucky){
  const pool = SC.filter(e => eligible(e, L, lucky));
  if (!pool.length) return null;
  const TW = {work:1.8, home:2, spend:1.3, credit:1.3, safety:0.7};
  const w = e => (e.w || 1) * (TW[e.topic] || 1) * (e.cat === L.lastCat ? 0.25 : 1);
  let t = Math.random() * pool.reduce((s, e) => s + w(e), 0);
  for (const e of pool){ t -= w(e); if (t <= 0) return e.id; }
  return pool[0].id;
}
function endLife(){
  const L = S.life;
  S.past.unshift({name:L.name, gender:L.gender, age:L.age, real:netWorth(L) / L.price, cause:L.cause, good:L.decisions.filter(d => d.good).length, n:L.decisions.length, best:L.bestStreak});
  S.past = S.past.slice(0, 12); save();
}

/* ---------- applying choices ---------- */
const SCBY = () => Object.fromEntries(SC.map(s => [s.id, s]));
let SCMAP = null;
function fmt(L, s){
  return String(s).replace(/\{€(\d+(?:\.\d+)?)\}/g, (_, n) => eur(+n * L.price)).replace(/\{city\}/g, L.city).replace(/\{school\}/g, L.school)
    .replace(/\{€rent\}/g, eur(CITIES[L.city] * L.price)).replace(/\{€home\}/g, eur(homePrice(L)));
}
function applyFx(L, fx){
  const out = [];
  if (!fx) return out;
  if (fx.$){ const v = fx.$ * L.price; if (v < 0) takeMoney(L, -v); else L.cash += v; out.push(['💶', v]); }
  if (fx.sav){ const v = fx.sav * L.price; L.savings += v; out.push(['🏦', v]); }
  if (fx.h) L.happy = clamp(L.happy + fx.h);
  if (fx.hp) L.health = clamp(L.health + fx.hp);
  if (fx.d) L.disc = clamp(L.disc + fx.d);
  if (fx.iq) L.iq = clamp(L.iq + fx.iq);
  if (fx.lk) L.luck = clamp(L.luck + fx.lk, -10, 30);
  if (fx.debt){ const [n, a, r, m, min] = fx.debt; addDebt(L, n, a * L.price, r, m, min === 'min'); out.push(['💳', -a * L.price]); }
  if (fx.inv){ const [k, a] = fx.inv; const v = a * L.price; L.port[k] = (L.port[k] || 0) + v; takeMoney(L, v); out.push(['📈', v]); }
  if (fx.flag) L.flags[fx.flag] = true;
  if (fx.sal && L.job) L.job.gross *= fx.sal;
  if (fx.lose){ L.job = null; }
  if (fx.later){ const [id, a, b] = fx.later; L.future.push({age:L.age + Math.round(rnd(a, b)) || L.age + 1, id}); if (a === 0 && b === 0) L.queue.push(id); }
  if (fx.fn){ const r = fx.fn(L); if (typeof r === 'string') out.push(['ℹ️', r]); }
  return out;
}
function resolveChoice(L, e, ch){
  let good = ch.good, why = ch.why, ok = true, extra = '';
  const luck = luckOf(L);
  if (ch.gamble){
    const bet = Math.min(ch.gamble * L.price, Math.max(0, L.cash + L.savings));
    takeMoney(L, bet); L.gambled++;
    const win = chance(ch.odds + luck * 0.002);
    if (win){ L.cash += bet * ch.payout; extra = `🎉 You won ${eur(bet * ch.payout)}! Luck, not a plan: next time the house edge wins.`; say(L, '🎰', 'Won a bet', `+${eur(bet * (ch.payout - 1))}`, 'luck', bet * (ch.payout - 1)); }
    else { extra = `You lost ${eur(bet)}.`; if (ch.onLose) applyFx(L, ch.onLose); say(L, '🎰', 'Lost a bet', `−${eur(bet)}`, 'bad', -bet); }
    applyFx(L, ch.fx);
  } else if (ch.p !== undefined){
    if (ch.cost) takeMoney(L, ch.cost * L.price);
    ok = chance(Math.min(0.95, ch.p + luck * 0.01));
    if (ok){
      applyFx(L, ch.fx); if (ch.win2) applyFx(L, ch.win2);
      if (ch.win){ const base = ch.cost ? ch.cost : ch.fx.$ ? -ch.fx.$ : 360; const gain = base * ch.mult * L.price; L.cash += gain; extra = gain ? `💶 It paid off: +${eur(gain)}.` : ''; }
    } else { applyFx(L, ch.fail.fx); why = ch.fail.why; }
  } else applyFx(L, ch.fx);
  if (e.onPick) e.onPick(L);
  if (ch.fx && ch.fx.later){ if (ch.fx.later[0] === 'cq_phone') L.flags.noPhone = true; if (ch.fx.later[0] === 'cq_laptop') L.flags.noLaptop = true; }
  if (e.id === 'cq_phone') L.flags.noPhone = false;
  if (e.id === 'cq_laptop') L.flags.noLaptop = false;
  if (e.id === 'cq_vmi') L.flags.taxTrouble = true;
  if (e.id === 'cq_card_missed') L.flags.badCredit = true;
  const dbt = ok && ch.fx && ch.fx.debt;
  if (dbt && dbt[1] >= 400 && !/instalment|plan|guarantee|fraud|student|overdraft/i.test(dbt[0]) && chance(0.65)) L.pendingContract = {kind:'loan', ctx:{name:dbt[0], amt:dbt[1] * L.price, rate:dbt[2]}};
  return {good, why, ok, extra};
}

/* ================= RENDER ================= */
let view = 'life';
let modal = null;          // {type:'event'|'quiz'|'reward'|'sheet'|'create', ...}
let amt = 500;
let creating = null;       // character being created
let sheetTab = 'save';

function header(){
  const L = S.life && S.life.alive ? S.life : null;
  return `<div class="top"><div class="brand">${logo(30)}<span>FinLife</span></div>
    ${L ? `<span class="pill" title="Good-answer streak: every 5 unlocks a reward">🔥 ${L.streak}</span>` : ''}
    ${S.past.length ? `<span class="pill" title="Lives lived">⚰️ ${S.past.length}</span>` : ''}
    <button class="lensbtn" id="lens" title="Show which course model is behind each part of the screen">🔍 Theory</button></div>`;
}
function lensLegend(){ return `<div class="card sky lenslegend"><b>🔍 Theory lens is on.</b><br><small>Every tag shows the course model behind that part of the screen: ${T('vpc','jobs, pains, gains')} ${T('rog','diffusion of innovations')} ${T('seg','who uses vs who pays')} ${T('lab','build, measure, learn')}</small></div>`; }
function render(){
  SCMAP = SCMAP || SCBY();
  document.body.classList.toggle('lens', !!S.lens);
  $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.v === view));
  const body = {life:renderLife, canvas:renderCanvas, lab:renderLab, segments:renderSegments}[view]();
  $('#app').innerHTML = header() + `<div class="wrap ${view === 'life' && S.life && S.life.alive ? 'wide' : ''}">${lensLegend()}${body}</div>`;
  $('#lens').onclick = () => { S.lens = !S.lens; save(); render(); };
  ({life:bindLife, canvas:bindCanvas, lab:bindLab, segments:bindSegments})[view]();
  renderModal();
}

/* ---------- avatar ---------- */
function avatar(L, w=150, h=190){
  const g = L.gender, age = L.age;
  const hair = age >= 72 ? '#EDEDED' : age >= 55 ? '#A9A9A9' : L.hair;
  const skin = L.health < 30 ? '#E8D8C8' : L.skin;
  const o = L.outfit, sh = WBY[o.shirt].c, pa = WBY[o.pants].c, so = WBY[o.shoes].c, acc = o.acc;
  const wide = L.health < 40 ? 6 : 0;
  const skirt = o.pants === 'skirt';
  const hairSvg = g === 'f' ? `<path d="M68 52 Q100 18 132 52 L136 108 Q128 96 124 70 Q100 56 76 70 Q72 96 64 108 Z" fill="${hair}"/>`
    : g === 'm' ? `<path d="M72 58 Q100 24 128 58 Q120 44 100 42 Q80 44 72 58 Z" fill="${hair}"/>`
    : `<path d="M70 56 Q100 22 130 56 L130 84 Q124 72 122 62 Q100 50 78 62 Q76 72 70 84 Z" fill="${hair}"/>`;
  return `<svg class="avsvg" width="${w}" height="${h}" viewBox="0 0 200 250" aria-label="Your character">
    <ellipse cx="100" cy="238" rx="56" ry="7" fill="#1E1B3A" opacity=".08"/>
    <rect x="${78 - wide}" y="104" width="${44 + 2*wide}" height="64" rx="16" fill="${sh}" stroke="#1E1B3A" stroke-opacity=".12"/>
    ${o.shirt === 'gucco' ? '<text x="100" y="140" font-size="12" text-anchor="middle" fill="#FFD166" font-weight="900">GG</text>' : ''}
    ${o.shirt === 'balenci' ? '<text x="100" y="138" font-size="8" text-anchor="middle" fill="#fff" font-weight="900">BALENCIAGO</text>' : ''}
    <rect x="${66 - wide}" y="108" width="14" height="52" rx="7" fill="${sh}"/><rect x="${120 + wide}" y="108" width="14" height="52" rx="7" fill="${sh}"/>
    <circle cx="${73 - wide}" cy="164" r="7" fill="${skin}"/><circle cx="${127 + wide}" cy="164" r="7" fill="${skin}"/>
    ${skirt ? `<path d="M78 166 L122 166 L130 200 L70 200 Z" fill="${pa}"/><rect x="84" y="198" width="10" height="30" fill="${skin}"/><rect x="106" y="198" width="10" height="30" fill="${skin}"/>`
      : `<rect x="80" y="164" width="18" height="64" rx="6" fill="${pa}"/><rect x="102" y="164" width="18" height="64" rx="6" fill="${pa}"/>`}
    <rect x="74" y="226" width="26" height="10" rx="5" fill="${so}" stroke="#1E1B3A" stroke-opacity=".3"/><rect x="100" y="226" width="26" height="10" rx="5" fill="${so}" stroke="#1E1B3A" stroke-opacity=".3"/>
    <rect x="92" y="92" width="16" height="16" fill="${skin}"/>
    <circle cx="100" cy="68" r="30" fill="${skin}"/>
    ${hairSvg}
    <circle cx="90" cy="70" r="3.2" fill="#1E1B3A"/><circle cx="110" cy="70" r="3.2" fill="#1E1B3A"/>
    <path d="M90 82 Q100 ${L.happy > 50 ? 90 : 78} 110 82" stroke="#1E1B3A" stroke-width="3" fill="none" stroke-linecap="round"/>
    ${L.beard && age >= 24 ? `<path d="M76 74 Q100 112 124 74 Q118 96 100 98 Q82 96 76 74 Z" fill="${hair}" opacity=".85"/>` : ''}
    ${age >= 45 ? '<circle cx="90" cy="70" r="8" fill="none" stroke="#1E1B3A" stroke-width="2"/><circle cx="110" cy="70" r="8" fill="none" stroke="#1E1B3A" stroke-width="2"/><line x1="98" y1="70" x2="102" y2="70" stroke="#1E1B3A" stroke-width="2"/>' : ''}
    ${age >= 60 ? '<path d="M80 58 Q86 55 92 58 M108 58 Q114 55 120 58" stroke="#1E1B3A" stroke-opacity=".35" stroke-width="1.5" fill="none"/>' : ''}
    ${acc === 'cap' ? '<path d="M70 52 Q100 26 130 52 Z" fill="#FF5A5F"/><rect x="118" y="48" width="26" height="6" rx="3" fill="#FF5A5F"/>' : ''}
    ${acc === 'chain' ? '<path d="M86 106 Q100 124 114 106" stroke="#FFC83D" stroke-width="3" fill="none"/>' : ''}
    ${acc === 'rolax' ? `<rect x="${121 + wide}" y="150" width="12" height="9" rx="2" fill="#D4AF37" stroke="#8A6D1C"/>` : ''}
    ${acc === 'clover' ? '<text x="88" y="124" font-size="14">🍀</text>' : ''}
    ${age >= 78 ? '<path d="M150 150 L150 236 M150 150 Q150 140 140 142" stroke="#7B5B3A" stroke-width="5" fill="none" stroke-linecap="round"/>' : ''}
  </svg>`;
}

/* ---------- create character (no quiz) ---------- */
function newCreate(){ const gender = 'm'; return {name:'', gender, city:pick(Object.keys(CITIES)), fam:pick(['tight','tight','normal','normal','normal','comfy']), school:Math.round(rnd(40, 92)), hair:pick(['#3B2A20','#1E1B1B','#B5833F','#7A4A2A','#D9B26F']), skin:pick(['#F1C9A5','#E0AC80','#C98E62','#F6D7BE'])}; }
function renderCreate(){
  creating = creating || newCreate();
  const c = creating;
  const fake = Object.assign(newLifePreview(c));
  return `<div class="card">
    <h2>${S.past.length ? '🔁 Start a new life' : '👶 Create your life'}</h2>
    ${T('rog','Trialability','Each life is a safe trial: no sign-up, mistakes cost nothing.')}
    <div class="row" style="align-items:flex-start">${avatar(fake, 110, 140)}<div class="grow">
      <label><small>Your name</small></label>
      <input class="field" id="cname" maxlength="20" placeholder="Type your name" value="${esc(c.name)}">
      <small>Gender</small>
      <div class="gsel"><button data-g="m" class="${c.gender==='m'?'on':''}">👦 Male</button><button data-g="f" class="${c.gender==='f'?'on':''}">👧 Female</button><button data-g="x" class="${c.gender==='x'?'on':''}">🧑 Prefer not to say</button></div>
    </div></div>
    <div class="kv"><span>🏙️ City</span><select id="ccity" class="field" style="width:auto;margin:0;padding:6px">${Object.keys(CITIES).map(k => `<option ${k===c.city?'selected':''}>${k}</option>`).join('')}</select></div>
    <div class="kv"><span>📝 School exam score</span><b>${c.school}/100<br><small>decides which universities will take you</small></b></div>
    <div class="kv"><span>${FAMILIES[c.fam].e} Family</span><b>${FAMILIES[c.fam].t}<br><small>you start with ${eur(FAMILIES[c.fam].cash)}</small></b></div>
    <div class="row" style="margin-top:12px"><button class="btn ghost small" id="reroll">🎲 Random family & look</button><button class="btn small grow" id="startlife">Start my life →</button></div>
  </div>`;
}
function newLifePreview(c){ return {gender:c.gender, age:18, hair:c.hair, skin:c.skin, health:90, happy:70, beard:false, outfit:{shirt:'tee_white', pants:c.gender === 'f' ? 'skirt' : 'jeans', shoes:'sneakers', acc:'none'}}; }

/* ---------- Life screen ---------- */
function segBanner(){
  if (S.segment === 'employer') return `<div class="card sky">${T('seg','Employer version','The payer (employer) changes the game.')}<b>🏢 Onboarding pack from UAB Pavyzdys</b> <small>(invented employer)</small><br><small>Every new life starts with a job offer and your first payslip.</small></div>`;
  if (S.segment === 'university') return `<div class="card sky">${T('seg','University version','The payer (university) changes the game.')}<b>🎓 First-year orientation pack</b><br><small>Every new life starts as a first-year student in a dorm.</small></div>`;
  return '';
}
function renderLife(){
  const L = S.life;
  if (!L || !L.alive){
    return `${L && !L.alive ? renderDeath(L) : `<div class="center" style="padding:10px 0 4px">${logo(80)}<h1>FinLife</h1><p style="font-size:17px"><b>Live a whole life. Make the money decisions. See where you end up.</b><br><small>Start at 18 in Lithuania. Learn one money lesson a year, face real situations, and try to beat your last life.</small></p>
      <div class="fact" style="text-align:left">📊 Only <b>18%</b> of EU adults have a high level of financial literacy, and young people are among the groups that score lowest. <small>(Flash Eurobarometer 525, European Commission, 2023)</small></div></div>`}
      ${segBanner()}${renderCreate()}
      ${S.past.length ? `<div class="card"><h3>⚰️ Past lives</h3>${S.past.map(p => `<div class="kv"><span>${p.gender==='f'?'👧':p.gender==='x'?'🧑':'👦'} ${esc(p.name)} <small>· died at ${p.age}</small><br><small>${p.good}/${p.n} good decisions · best streak ${p.best || 0}</small></span><b class="${p.real<0?'neg':''}" style="text-align:right">${eur(p.real)}<br><small style="font-weight:600">net worth, today's €</small></b></div>`).join('')}</div>` : ''}
      <p class="center"><small>🇱🇹 Lithuania 2026 tax rules, simplified. All people, brands, coins and companies are invented. Not financial advice.</small></p>`;
  }
  const nw = netWorth(L), d = debtTotal(L), net = netPay(L);
  const income = L.job ? net : L.retired ? L.pensionM : L.student ? 160 * L.price : L.unemployed ? L.benefit : 200 * L.price;
  const out = monthlyCost(L) + L.debts.reduce((s, x) => s + (x.minPct ? Math.max(x.bal * x.minPct, 15) : x.pay), 0);
  const meter = (ic, label, v, col) => `<div class="meter"><span style="width:104px">${ic} ${label}</span><div class="hbar"><i style="width:${v}%;background:${col}"></i></div><span style="width:28px;text-align:right">${Math.round(v)}</span></div>`;
  const les = LESSONS[L.lesson];
  return `${segBanner()}<div class="lifegrid"><div class="side">
    <div class="card">
      <div class="avatarwrap">${avatar(L)}<div>
        <b style="font-size:20px">${esc(L.name)}</b><br><span class="chip v">Age ${L.age}</span> <span class="chip s">🍀 Luck ${lpct(luckOf(L))}</span>
        <br><small>${L.city} · ${({parents:'🏡 With parents', dorm:'🏫 Dorm', room:'🛏️ Rented room', flat:'🏠 Rented flat', own:'🔑 Own flat'})[L.housing]}${L.kids ? ` · 👶×${L.kids}` : ''}${L.car ? ' · 🚗' : ''}${L.pet ? ' · 🐶' : ''}</small>
        <br><button class="btn ghost small" data-sheet="wardrobe" style="margin-top:8px">👕 Wardrobe</button>
      </div></div>
      <div style="margin-top:10px">${meter('😊','Happiness',L.happy,'var(--gold)')}${meter('❤️','Health',L.health,'var(--coral)')}${meter('💪','Discipline',L.disc,'var(--orange)')}${meter('🧠','Money IQ',L.iq,'var(--violet)')}</div>
      <div class="kv" style="margin-top:6px"><small>🔥 Streak <span class="streak">${[1,2,3,4,5].map(i => `<i class="${(L.streak % 5) >= i || (L.streak && L.streak % 5 === 0 && i <= 5) ? 'on' : ''}"></i>`).join('')}</span></small><small>every 5 = a reward</small></div>
    </div></div>
    <div>
    <div class="card">
      <small>${L.job ? `💼 ${esc(L.job.title)} · ${eur(L.job.gross)} gross → <b>${eur(net)}</b> net/month` : L.retired ? `🏖️ Retired · pension ${eur(L.pensionM)}/month` : L.student ? `🎓 Student · ~${eur(160 * L.price)}/month from stipend and parents` : L.unemployed ? `🔍 Unemployed · Sodra benefit ${eur(L.benefit)}/month` : '🔍 No job: open 💼 Job to apply'}</small>
      <div class="grid">
        <div class="box"><small>💶 Cash</small><b class="${L.cash<0?'neg':''}">${eur(L.cash)}</b></div>
        <div class="box"><small>🏦 Savings</small><b>${eur(L.savings)}</b></div>
        <div class="box"><small>📈 Invested</small><b>${eur(portValue(L))}</b></div>
        <div class="box"><small>💳 Debt</small><b class="${d>0?'neg':''}">${eur(d)}</b></div>
        <div class="box"><small>🧓 Pension</small><b>${eur(L.pension + L.pension3)}</b></div>
        <div class="box" style="background:var(--violet2)"><small>🧮 Net worth</small><b class="${nw<0?'neg':''}">${eur(nw)}</b></div>
      </div>
      <div class="kv" style="margin-top:8px"><small>Each month: in → out</small><small><b class="pos">+${eur(income)}</b> → <b class="neg">−${eur(out)}</b></small></div>
      <small class="muted">Inflation last year ${(L.infl*100).toFixed(1)}% · prices ×${L.price.toFixed(2)} since 18</small>
    </div>
    ${L.cash > 6 * monthlyCost(L) ? `<div class="card gold">${T('vpc','Pain reliever: inflation')}💡 <b>${eur(L.cash)} is sitting in cash.</b> <small>At ${(L.infl*100).toFixed(1)}% inflation it loses ~${eur(L.cash * L.infl)} of value a year. Keep 3–6 months of costs as an emergency fund in 🏦 Savings and invest the rest.</small></div>` : ''}
    ${L.debts.some(x => x.rate >= 0.2) ? `<div class="card coral">💳 <b>Expensive debt:</b> <small>${L.debts.filter(x => x.rate >= 0.2).map(x => `${esc(x.name)} at ${Math.round(x.rate*100)}%`).join(', ')}. Paying it off early is a guaranteed return.</small></div>` : ''}
    <div class="card violet"><div class="row"><span style="font-size:26px">📖</span><div class="grow"><b>Lesson of the year: ${les.t}</b><br><small style="color:#fff;opacity:.92">${les.text}</small></div></div>
      <small>${TOPICS[les.topic].e} ${TOPICS[les.topic].t} · a quiz on this comes when you age up. Right answer = better options this year.</small></div>
    <div class="acts">
      <button data-sheet="job"><span class="ic">💼</span>Job</button>
      <button data-sheet="money"><span class="ic">💶</span>Money & invest</button>
      <button data-sheet="home"><span class="ic">🏠</span>Home</button>
      <button data-sheet="health"><span class="ic">❤️</span>Health</button>
      <button data-sheet="fun"><span class="ic">🎯</span>Activities</button>
      <button data-sheet="wardrobe"><span class="ic">👕</span>Wardrobe</button>
    </div>
    <div class="ageup"><button class="btn gold" id="ageup">＋ Age 1 year</button></div>
    <div class="card story"><h3>📜 ${esc(L.name.split(' ')[0])}'s story</h3>${renderStory(L)}</div>
    </div></div>`;
}
function renderStory(L){
  const byAge = {};
  for (const e of L.log) (byAge[e.age] = byAge[e.age] || []).push(e);
  return Object.keys(byAge).map(Number).sort((a, b) => b - a).slice(0, 25).map(a => `<div class="yrhead">Age ${a} · ${2026 + a - 18}</div>` +
    byAge[a].slice().reverse().map(e => `<div class="entry ${e.kind}"><span class="ic">${e.ic}</span><div class="grow"><b>${esc(e.title)}</b>${e.text ? `<span>${e.text}</span>` : ''}</div>${e.delta ? `<span class="delta ${e.delta < 0 ? 'neg' : 'pos'}">${e.delta > 0 ? '+' : ''}${eur(e.delta)}</span>` : ''}</div>`).join('')).join('');
}
function bindLife(){
  const L = S.life;
  if (!L || !L.alive){
    const nm = $('#cname'); if (nm) nm.oninput = () => { creating.name = nm.value; };
    $$('[data-g]').forEach(b => b.onclick = () => { creating.gender = b.dataset.g; creating.name = $('#cname').value; render(); });
    const cc = $('#ccity'); if (cc) cc.onchange = () => { creating.city = cc.value; };
    $('#reroll').onclick = () => { const n = $('#cname').value, g = creating.gender, city = creating.city; creating = newCreate(); creating.name = n; creating.gender = g; creating.city = city; render(); };
    $('#startlife').onclick = () => {
      let name = ($('#cname').value || '').trim();
      if (!name){ name = pick(NAMES[creating.gender]); }
      creating.name = name;
      S.life = newLife(creating); creating = null;
      const nl = S.life; nl.hist.push({age:18, real:netWorth(nl)});
      say(nl, '👶', `${nl.name} turns 18`, `${nl.city}. ${FAMILIES[nl.fam].t}. Starting money: ${eur(nl.cash)}.`, 'big');
      if (S.segment === 'employer'){ nl.seen.school = 18; nl.queue.push('firstjob'); }
      else if (S.segment === 'university'){ nl.seen.school = 18; nl.student = true; nl.housing = 'dorm'; say(nl, '🎓', 'University starts', 'Orientation pack received. You moved into a dorm.', 'big'); }
      else nl.queue.push('school');
      save(); window.scrollTo(0, 0); nextModal();
    };
    const sh = $('#share'); if (sh) sh.onclick = () => share(shareText(L));
    let u = null;
    $$('[data-u]').forEach(b => b.onclick = () => { u = b.dataset.u === '1'; $$('[data-u]').forEach(x => x.className = 'opt' + (x === b ? (u ? ' good' : ' bad') : '')); });
    const fs = $('#fsend'); if (fs) fs.onclick = () => {
      if (u === null){ toast('Pick 👍 or 👎 first'); return; }
      S.feedback.push({topic:$('#ftopic').value, useful:u, word:($('#fword').value || '').trim().slice(0, 40), who:'player', ts:Date.now()});
      L.fbDone = true; save(); toast('Thanks! Your feedback is in the Lab 🧪'); render();
    };
    return;
  }
  $('#ageup').onclick = () => { modal = {type:'quiz'}; renderModal(); };
  $$('[data-sheet]').forEach(b => b.onclick = () => { modal = {type:'sheet', name:b.dataset.sheet}; renderModal(); });
}
function shareText(L){ return `My FinLife: ${L.name} lived to ${L.age} with a net worth of ${eur(netWorth(L) / L.price)} (today's €), ${L.decisions.filter(d => d.good).length}/${L.decisions.length} good money decisions, best streak ${L.bestStreak}. Can you do better?`; }
async function share(text){
  text += ' ' + location.href.split('#')[0].split('?')[0];
  try { if (navigator.share){ await navigator.share({title:'FinLife', text}); return; } } catch(e){ return; }
  try { await navigator.clipboard.writeText(text); toast('Copied: paste it to your friends'); } catch(e){ toast('Copy this: ' + text); }
}

/* ---------- death ---------- */
function renderDeath(L){
  const good = L.decisions.filter(d => d.good).length, real = netWorth(L) / L.price;
  const best = Math.max(...S.past.map(p => p.real));
  const lessons = L.decisions.filter(d => !d.good).slice(-8);
  return `<div class="card center"><div class="tomb">🪦</div>${avatar(L, 110, 140)}
    <h2>${esc(L.name)} died at ${L.age}</h2><p class="muted">${esc(L.name.split(' ')[0])} died ${L.cause}.</p>
    <div class="row" style="justify-content:center;gap:24px;flex-wrap:wrap">
      <div><div class="stat ${real<0?'neg':'pos'}">${eur(real)}</div><small>net worth (today's €)</small></div>
      <div><div class="stat">${good}/${L.decisions.length}</div><small>good decisions</small></div>
      <div><div class="stat">🔥${L.bestStreak}</div><small>best streak</small></div></div>
    ${real >= best && S.past.length > 1 ? '<p><span class="chip m">🏆 Your best life so far!</span></p>' : ''}</div>
  <div class="card"><h3>📈 Net worth over the life</h3>${nwChart(L)}<small class="muted">In today's euros.</small></div>
  <div class="card"><h3>🧾 Life in numbers</h3><small class="muted">All in today's euros.</small>
    <div class="kv"><span>Taxes and social insurance paid</span><b>${eur(L.taxes)}</b></div>
    <div class="kv"><span>Interest paid on debts</span><b class="neg">${eur(L.intPaid)}</b></div>
    <div class="kv"><span>Interest and investment growth</span><b class="${L.gains<0?'neg':'pos'}">${eur(L.gains)}</b></div>
    <div class="kv"><span>Times gambled</span><b>${L.gambled}</b></div>
    <div class="kv"><span>Prices rose over the life</span><b>×${L.price.toFixed(1)}</b></div></div>
  <div class="card">${T('vpc','Your pains this life','VPC: your costly choices show which pains FinLife should relieve for you.')}
    <h3>💡 What to do better next life</h3>
    ${lessons.map(d => `<div class="entry bad"><span class="ic">${TOPICS[d.topic].e}</span><div class="grow"><b>Age ${d.age}: ${esc(d.title)}</b><small>You chose: ${esc(d.choice)}</small><br><small class="muted">${esc(d.why)}</small></div></div>`).join('') || '<small class="muted">A clean life: no costly choices!</small>'}</div>
  <div class="card gold">${T('rog','Observability','When others can SEE the result, adoption spreads.')}<b>📣 Share this life</b><p style="margin:6px 0 10px"><small>"${esc(shareText(L))}"</small></p><button class="btn gold small" id="share">Share life story</button></div>
  ${L.fbDone ? '' : `<div class="card">${T('lab','Measure: user test','Every life collects feedback for the Lab.')}
    <b>Which topic taught you the most?</b>
    <select class="field" id="ftopic" style="margin-top:8px">${Object.entries(TOPICS).map(([k, t]) => `<option value="${k}">${t.e} ${t.t}</option>`).join('')}</select>
    <b>Was this life useful for learning about money?</b>
    <div class="row" style="margin:10px 0"><button class="opt" style="margin:0;text-align:center" data-u="1">👍 Yes</button><button class="opt" style="margin:0;text-align:center" data-u="0">👎 No</button></div>
    <input class="field" id="fword" maxlength="40" placeholder="One word to describe it (optional)">
    <button class="btn mint small" id="fsend">Send feedback to the Lab</button></div>`}`;
}
function nwChart(L){
  const h = L.hist; if (h.length < 2) return '';
  const vals = h.map(x => x.real), mx = Math.max(...vals, 1), mn = Math.min(...vals, 0);
  const X = i => i / (h.length - 1) * 300, Y = v => 118 - (v - mn) / (mx - mn || 1) * 104;
  return `<svg viewBox="-4 0 308 140" width="100%"><line x1="0" x2="300" y1="${Y(0)}" y2="${Y(0)}" stroke="#ECE6F5" stroke-width="2"/>
    <polyline points="${h.map((x, i) => `${X(i).toFixed(1)},${Y(x.real).toFixed(1)}`).join(' ')}" fill="none" stroke="#5B3DF5" stroke-width="3" stroke-linejoin="round"/>
    <text x="0" y="136" font-size="10" fill="#6B6888">age ${h[0].age}</text><text x="300" y="136" font-size="10" fill="#6B6888" text-anchor="end">age ${h[h.length-1].age}</text><text x="0" y="10" font-size="10" fill="#6B6888">${eur(mx)}</text></svg>`;
}

/* ---------- modal flow: quiz → age up → events → rewards ---------- */
function nextModal(){
  const L = S.life;
  if (!L || !L.alive){ modal = null; render(); window.scrollTo(0, 0); return; }
  if (L.pendingReward){ modal = {type:'reward'}; render(); return; }
  if (L.pendingContract){ const pc = L.pendingContract; L.pendingContract = null; openContract(pc.kind, pc.ctx); return; }
  if (L.wantUni){ modal = {type:'sheet', name:'uni'}; render(); return; }
  if (!L.queue.length && L.age > 18 && L.nudgeAge !== L.age){ L.nudgeAge = L.age; const n = pickNudge(L); if (n){ modal = {type:'nudge', n}; save(); render(); return; } }
  if (L.queue.length){ const id = L.queue.shift(); modal = {type:'event', id}; L.seen[id] = L.age; L.lastCat = SCMAP[id].cat; save(); render(); return; }
  modal = null; save(); render();
}
function streakHit(L, good){
  if (good){ L.streak++; L.bestStreak = Math.max(L.bestStreak, L.streak); if (L.streak % 5 === 0) L.pendingReward = true; }
  else L.streak = 0;
}
function choicesFor(L, e){
  if (e.id === 'firstjob'){
    const o = L._offer || (L._offer = S.segment === 'employer' && L.age === 18 ? {title:'Junior customer specialist', company:'UAB Pavyzdys', gross:Math.round(1450 * L.price)} : (jobOffers(L).filter(x => !jobReqs(L, x).some(r => r.hard && !r.ok))[0] || {title:'Cleaner', company:'Gintaras Retail', gross:Math.round(1153 * L.price)}));
    const sign = g => L2 => { L2.pendingContract = {kind:'job', ctx:{title:o.title, company:o.company, gross:g, first:true}}; delete L2._offer; };
    return [
      c(`Accept ${eur(o.gross)} gross: read the contract`, true, 'Before signing, read the employment contract carefully. Next: find its mistakes.', {fn:sign(o.gross)}),
      c('Ask for 10% more', true, 'Negotiating is normal. Even when it fails, you rarely lose the offer.', {fn:sign(Math.round(o.gross * 1.1))}, {p:0.35, best:true, fail:{fx:{fn:sign(o.gross)}, why:'They said no, but the offer at the original salary still stands.'}}),
      c('Decline and keep looking', false, 'No salary this year. Searching longer only pays off if you have savings.', {fn:L2 => { delete L2._offer; L2.future.push({age:L2.age + 1, id:'firstjob'}); }, h:-3}),
    ];
  }
  return e.choices;
}
function eventText(L, e){
  if (e.id === 'firstjob'){ choicesFor(L, e); return `<b>${esc(L._offer.company)}</b> offers you a job: ${esc(L._offer.title)}. The offer says <b>${eur(L._offer.gross)} a month gross</b>. How much is that in your bank account?`; }
  return fmt(L, e.text);
}
function renderModal(){
  const m = $('#modal');
  const L = S.life;
  if (!modal || !L || !L.alive || view !== 'life'){ m.innerHTML = ''; return; }
  let inner = '';
  if (modal.type === 'quiz'){
    const les = LESSONS[L.lesson];
    if (modal.ans === undefined){
      inner = `<div class="evhead">📖 Year-end quiz · ${TOPICS[les.topic].t}</div><div class="big">${esc(les.q)}</div>
        <small class="muted">Right answer → better options in this year's decisions. Wrong → the best option is locked.</small><div style="height:10px"></div>
        ${les.o.map((o, i) => `<button class="opt" data-qa="${i}">${'ABCD'[i]}. ${esc(o)}</button>`).join('')}`;
    } else {
      const ok = modal.ans === les.a;
      inner = `<div class="evhead">📖 Year-end quiz</div><div class="big">${esc(les.q)}</div>
        ${les.o.map((o, i) => `<button class="opt ${i === les.a ? 'good' : i === modal.ans ? 'bad' : ''}" disabled>${'ABCD'[i]}. ${esc(o)}</button>`).join('')}
        <div class="card ${ok ? 'mint' : 'coral'}"><b>${ok ? '✅ Correct! Better options unlocked this year.' : '❌ Not quite. This year the best option is locked.'}</b><br><small>${esc(les.text)}</small></div>
        <button class="btn" id="qok">Live the year →</button>`;
    }
  }
  if (modal.type === 'event'){
    const e = SCMAP[modal.id];
    const t = TOPICS[e.topic];
    if (!modal.text) modal.text = eventText(L, e);
    const chs = choicesFor(L, e);
    inner = `<div class="evhead">Age ${L.age} · ${t.e} ${t.t}${e.lucky ? ' · 🍀 LUCKY MOMENT' : ''}${e.conseq ? ' · ⏳ CONSEQUENCE' : ''}</div><div class="big">${e.title}</div>
      ${T('vpc','Pain reliever: ' + t.t.toLowerCase(),'Each situation relieves a real money pain of young people.')}
      <p>${modal.text}</p>`;
    if (!modal.res){
      inner += chs.map((ch, i) => {
        if (ch.bonus && L.quiz !== 'right') return '';
        const locked = ch.best && L.quiz === 'wrong';
        const need = ch.need && L.cash + L.savings < ch.need * L.price;
        const req = ch.req && !ch.req(L);
        const gam = ch.gamble && L.cash + L.savings < 5;
        const dis = locked || need || req || gam;
        return `<button class="opt ${locked ? 'lock' : ch.bonus ? 'bonus' : ''}" data-ch="${i}" ${dis ? 'disabled' : ''}>${locked ? '🔒 ' : ch.bonus ? '⭐ ' : ''}${fmt(L, ch.t)}
          <span class="sub">${locked ? 'Locked: you missed this year\'s quiz' : need ? `Not enough money (need ${eur(ch.need * L.price)})` : req ? 'Not possible for you right now' : ch.bonus ? 'Unlocked by your correct quiz answer' : ch.p !== undefined ? 'Outcome is not guaranteed' : ''}</span></button>`;
      }).join('');
    } else {
      const r = modal.res;
      inner += `<div class="card ${r.good ? 'mint' : 'coral'}" style="margin-bottom:8px"><b>${r.good ? '✅ Smart money move' : '⚠️ Costly choice'}${r.ok === false ? ' · didn\'t work out' : ''}</b><br>${esc(fmt(L, r.why))}${r.extra ? `<br><b>${r.extra}</b>` : ''}${r.info ? `<br><small>${esc(r.info)}</small>` : ''}</div>
        <div class="lesson">${r.good ? '👍 <b>Why it helps:</b> ' : '👎 <b>Why it hurts:</b> '}${esc(fmt(L, r.why))}</div>
        ${r.streakMsg ? `<p class="center"><b>${r.streakMsg}</b></p>` : ''}
        <button class="btn" id="evok">Continue</button>`;
    }
  }
  if (modal.type === 'reward'){
    inner = `<div class="evhead">🔥 ${L.streak}-streak reward!</div><div class="big">5 good answers and decisions in a row. Pick a reward:</div>
      <button class="opt" data-rw="clover">🍀 Four-leaf clover pin<span class="sub">Wearable, +0.6% luck</span></button>
      <button class="opt" data-rw="disc">💪 Discipline refill<span class="sub">+30 discipline</span></button>
      <button class="opt" data-rw="cash">💶 Bonus ${eur(500 * L.price)}</button>
      <button class="opt" data-rw="iq">🧠 +10 Money IQ and +0.2% luck</button>`;
  }
  if (modal.type === 'sheet') inner = sheet(modal.name, L);
  if (modal.type === 'contract') inner = contractHTML(L);
  if (modal.type === 'nudge'){ const n = modal.n; inner = `<div class="evhead">💡 Something new to try · age ${L.age}</div><div class="big">${n.ic} ${esc(n.t)}</div><p>${n.text}</p>
    <div class="row"><button class="btn grow" id="ngo">${esc(n.btn)} →</button><button class="btn ghost small" id="nskip">Ignore</button></div>`; }
  m.innerHTML = `<div class="overlay" id="ov"><div class="sheet">${inner}</div></div>`;
  $('#ov').onclick = ev => { if (ev.target.id === 'ov' && modal.type === 'sheet') closeSheet(); };
  /* quiz */
  $$('[data-qa]').forEach(b => b.onclick = () => {
    const les = LESSONS[L.lesson]; modal.ans = +b.dataset.qa; const ok = modal.ans === les.a;
    L.quiz = ok ? 'right' : 'wrong'; if (ok) L.quizRight = (L.quizRight || 0) + 1; L.iq = clamp(L.iq + (ok ? 2 : 0)); streakHit(L, ok);
    S.stats[les.topic] = S.stats[les.topic] || {good:0, bad:0}; S.stats[les.topic][ok ? 'good' : 'bad']++;
    say(L, ok ? '📗' : '📕', `Quiz: ${les.t}`, ok ? 'Answered correctly. Better options this year.' : `Wrong answer. Correct: ${les.o[les.a]}`, ok ? 'good' : 'bad');
    save(); renderModal();
  });
  const qok = $('#qok'); if (qok) qok.onclick = () => { ageUp(); pickLesson(S.life); save(); nextModal(); };
  /* events */
  $$('[data-ch]').forEach(b => b.onclick = () => {
    const e = SCMAP[modal.id], ch = choicesFor(L, e)[+b.dataset.ch];
    const res = resolveChoice(L, e, ch);
    const label = fmt(L, ch.t);
    L.decisions.push({age:L.age, id:e.id, title:e.title, topic:e.topic, choice:label, good:res.good, why:res.why});
    S.stats[e.topic] = S.stats[e.topic] || {good:0, bad:0}; S.stats[e.topic][res.good ? 'good' : 'bad']++;
    const before = L.streak; streakHit(L, res.good);
    res.streakMsg = res.good ? `🔥 Streak ${L.streak}${L.streak % 5 === 0 ? ': reward unlocked!' : ''}` : before ? '💧 Streak lost' : '';
    if (res.good) L.iq = clamp(L.iq + 1);
    say(L, e.title.split(' ')[0], e.title.replace(/^\S+\s/, ''), `${esc(label)}. ${res.extra || ''}`, e.lucky ? 'luck' : res.good ? 'good' : 'bad');
    modal.res = res; save(); renderModal(); render();
  });
  const ok = $('#evok'); if (ok) ok.onclick = () => nextModal();
  /* rewards */
  $$('[data-rw]').forEach(b => b.onclick = () => {
    const k = b.dataset.rw;
    if (k === 'clover'){ if (!L.owned.includes('clover')) L.owned.push('clover'); L.outfit.acc = 'clover'; }
    if (k === 'disc') L.disc = clamp(L.disc + 30);
    if (k === 'cash') L.cash += 500 * L.price;
    if (k === 'iq'){ L.iq = clamp(L.iq + 10); L.luck += 2; }
    L.pendingReward = false; L.rewards++;
    say(L, '🎁', 'Streak reward', b.textContent.trim(), 'luck');
    save(); nextModal();
  });
  bindSheet(L);
  if (modal.type === 'contract') bindContract(L);
  const ng = $('#ngo'); if (ng) ng.onclick = () => { const n = modal.n; if (n.tab) sheetTab = n.tab; modal = {type:'sheet', name:n.sheet}; if (n.sheet === 'uni') L.wantUni = 'nudge'; save(); renderModal(); };
  const nk = $('#nskip'); if (nk) nk.onclick = () => { modal = null; save(); nextModal(); };
}
function closeSheet(){
  const L = S.life;
  if (modal && modal.name === 'uni' && L && L.wantUni){ const fromSchool = L.wantUni === 'school'; L.wantUni = null; if (fromSchool && !L.student){ L.queue.unshift('firstjob'); say(L, '🎓', 'No university this year', 'You decided to start working.', 'info'); } modal = null; nextModal(); return; }
  modal = null; save(); render();
}

/* ---------- jobs ---------- */
function jobOffers(L){
  const tier = L.student ? ['part'] : L.degree ? ['degree','degree','basic'] : ['basic'];
  const pool = JOBS.filter(j => tier.includes(j[2]));
  const senior = L.age >= 30 ? 1 + Math.min(0.6, (L.age - 28) * 0.025) : 1;
  const out = [], used = new Set();
  while (out.length < 3 && used.size < pool.length){
    const j = pick(pool); if (used.has(j[0])) continue; used.add(j[0]);
    const deg = j[2] === 'degree';
    const f = jobField(j[0]);
    out.push({tier:j[2], base:j[1] * (deg && senior > 1.25 ? 1.3 : 1), company:pick(COMPANIES[f || (j[2] === 'degree' ? 'any' : 'retail')]), title:(deg && senior > 1.25 ? 'Senior ' + j[0].replace('Junior ', '').toLowerCase() : j[0]), gross:Math.round(j[1] * rnd(0.92, 1.08) * (deg ? senior : Math.min(senior, 1.12)) * L.price / 10) * 10});
  }
  return out;
}

/* ---------- sheets ---------- */
function sheet(name, L){
  const close = `<button class="btn ghost" id="shclose" style="margin-top:12px">Close</button>`;
  if (name === 'job'){
    if (!L._offers || L._offersAge !== L.age){ L._offers = L.retired ? [] : jobOffers(L); L._offersAge = L.age; L._applied = []; }
    return `<div class="big">💼 Job</div>
      ${L.job ? `<b>${esc(L.job.title)}</b>${L.job.company ? ` · <small>${esc(L.job.company)}</small>` : ''}${L.degree ? `<br><small>🎓 Degree: ${FIELDS[L.degreeField] || ''}${L.uni ? ' · ' + esc(L.uni) : ''}</small>` : ''} <small>· ${Math.floor(L.exp)} yrs experience</small>${payslipHTML(L, L.job.gross)}
        <div class="row"><button class="btn small grow" id="raise" ${L.raiseYear===L.age?'disabled':''}>🤝 Ask for a raise</button><button class="btn coral small" id="quit">Quit</button></div>`
        : L.retired ? '<p>You are retired. 🏖️</p>' : '<p class="muted">No job right now.</p>'}
      ${!L.retired ? `<h3 style="margin-top:14px">Job ads this year${L.student ? ' (part-time)' : ''}</h3>
        <small class="muted">Interviews can fail. Luck (and an office blazer) helps.</small>
        ${L._offers.map((o, i) => { const rq = jobReqs(L, o), hard = rq.some(r => r.hard && !r.ok); return `<button class="opt" data-take="${i}" ${L._applied.includes(i) || hard ? 'disabled' : ''}>${esc(o.title)} · <small>${esc(o.company)}</small><span class="sub">${eur(o.gross)} gross → ${eur(payslipL(L, o.gross).net)} net a month${L._applied.includes(i) ? ' · rejected this year' : ''}</span>
          <span class="reqs">${rq.map(r => `<span class="${r.ok ? 'ok' : r.hard ? 'no' : 'soft'}">${r.ok ? '✅' : r.hard ? '❌' : '⚠️'} ${esc(r.t)}</span>`).join('')}</span></button>`; }).join('')}
        <small class="muted">❌ = you can't apply (your earlier decisions matter) · ⚠️ = lower chance</small>` : ''}
      ${!L.degree && !L.student && !L.retired && L.age < 50 ? `<button class="btn ghost small" data-sheet="uni" style="margin-top:10px">🎓 Universities: study${L.job ? ' part-time' : ''}</button>` : ''}
      ${L.partStudy ? `<p><small>🎓 Studying part-time at ${esc(L.partStudy.uni)} until age ${L.partStudy.until}.</small></p>` : ''}${close}`;
  }
  if (name === 'money'){
    const tabs = `<div class="tabsin">${[['save','🏦 Savings'],['inv','📈 Invest'],['debt','💳 Debts'],['pen','🧓 Pension']].map(([k, t]) => `<button data-tab="${k}" class="${sheetTab===k?'on':''}">${t}</button>`).join('')}</div>`;
    const amts = `<div class="amt">${[100, 500, 1000, 5000].map(v => `<button class="${amt===v?'on':''}" data-amt="${v}">${eur(v)}</button>`).join('')}<button class="${amt==='all'?'on':''}" data-amt="all">All</button></div>`;
    let body = '';
    if (sheetTab === 'save') body = `<div class="acct"><div class="row"><div class="grow"><b>🏦 Savings account</b><br><small>${(L.depRate*100).toFixed(1)}% a year · safe · your emergency fund (goal: ${eur(3 * monthlyCost(L))}–${eur(6 * monthlyCost(L))})</small></div><b>${eur(L.savings)}</b></div>
      <div class="hbar"><i style="width:${Math.min(100, L.savings / (6 * monthlyCost(L)) * 100)}%;background:var(--mint)"></i></div>
      <div class="row" style="margin-top:8px"><button class="btn small grow" data-mv="savings:in">Deposit</button><button class="btn ghost small grow" data-mv="savings:out">Withdraw</button></div></div>`;
    if (sheetTab === 'inv') body = `<div class="lesson">⚠️ All investments can lose money. Higher possible return = higher risk. Meme coins can be rug-pulled to zero.</div>` +
      Object.entries(ASSETS).map(([k, a]) => { const r = L.lastRet[k]; return `<div class="acct"><div class="row"><div class="grow"><b>${a.e} ${a.n}</b> <span class="chip ${a.type==='Meme coin'?'c':a.type==='Crypto'?'':a.type==='Stock'?'s':'m'}">${a.type}</span><br><small>${a.d}${r !== undefined ? ` · last year <b class="${r<0?'neg':'pos'}">${r>0?'+':''}${Math.round(r*100)}%</b>` : ''}</small></div><b>${eur(L.port[k] || 0)}</b></div>
        <div class="row" style="margin-top:8px"><button class="btn small grow" data-mv="${k}:in">Buy</button><button class="btn ghost small grow" data-mv="${k}:out" ${L.port[k] ? '' : 'disabled'}>Sell</button></div></div>`; }).join('');
    if (sheetTab === 'debt') body = L.debts.length ? L.debts.map((d, i) => `<div class="acct"><div class="row"><div class="grow"><b>${esc(d.name)}</b><br><small>${(d.rate*100).toFixed(0)}% a year · ${d.minPct ? 'minimum 3% a month' : eur(d.pay) + '/month'}</small></div><b class="neg">${eur(d.bal)}</b></div>
        <button class="btn mint small" style="margin-top:8px" data-pay="${i}">Pay off with cash</button></div>`).join('') + `<div class="lesson">💡 Pay the highest interest rate first: paying off a 20% debt is a guaranteed 20% return.</div>` : '<p class="muted">No debts. 🎉</p>';
    if (sheetTab === 'pen') body = `<div class="acct"><b>🧓 2nd pillar</b>: ${L.pillar ? `${eur(L.pension)} · ${L.pillar === 'low' ? 'low-fee fund (0.5%)' : 'high-fee fund (2%)'}` : 'not joined'}<br><small>3% of gross + state top-up</small>
        <div class="row" style="margin-top:8px">${!L.pillar && L.job ? '<button class="btn small grow" data-pen="join">Join (low-fee fund)</button>' : ''}${L.pillar === 'high' ? '<button class="btn small grow" data-pen="switch">Switch to a low-fee fund</button>' : ''}</div></div>
      <div class="acct"><b>🧾 3rd pillar</b>: ${eur(L.pension3)} · ${L.pillar3 ? `paying ${eur(100 * L.price)}/month (+ tax relief)` : 'not active'}
        <div class="row" style="margin-top:8px">${L.job ? `<button class="btn small grow" data-pen="p3">${L.pillar3 ? 'Stop contributions' : 'Start €100/month'}</button>` : ''}</div></div>
      <div class="acct"><b>🤖 Auto-invest</b>: ${L.autoInvest ? `${eur(L.autoInvest * L.price)}/month into the World Index Fund` : 'off'}
        <div class="row" style="margin-top:8px"><button class="btn small grow" data-pen="auto">${L.autoInvest ? 'Turn off' : 'Invest €100 every month'}</button></div></div>`;
    return `<div class="big">💶 Money & investing</div><p>Cash: <b>${eur(L.cash)}</b></p>${tabs}${sheetTab !== 'pen' && sheetTab !== 'debt' ? amts : sheetTab === 'debt' && L.debts.length ? amts : ''}${body}${close}`;
  }
  if (name === 'home'){
    const base = CITIES[L.city] * L.price;
    const opts = [['parents','🏡 Live with my parents', `~${eur(100 * L.price)}/month contribution`, L.age < 32 && !L.student],
      ['room','🛏️ Rent a room in a shared flat', `${eur(base * 0.55)}/month · rent + deposit now`, !L.student],
      ['flat','🏠 Rent a 1-room flat', `${eur(base)}/month · rent + deposit now`, !L.student]];
    return `<div class="big">🏠 Home</div><p>Now: <b>${({parents:'🏡 With parents', dorm:'🏫 Dorm', room:'🛏️ Rented room', flat:'🏠 Rented flat', own:'🔑 Own flat'})[L.housing]}</b>${L.rent ? ` · ${eur(L.rent)}/month` : ''}${L.home ? ` · home value ${eur(L.home)}` : ''}</p>
      ${L.housing === 'own' ? '<p class="muted">You own your flat. The mortgage is in Money → Debts.</p>' : L.student ? '<p class="muted">You live in a dorm while studying.</p>' :
        opts.filter(o => o[3] && o[0] !== L.housing).map(o => `<button class="opt" data-home="${o[0]}">${o[1]}<span class="sub">${o[2]}</span></button>`).join('')}
      <div class="lesson">💡 Rule of thumb: keep rent below ~30–40% of your net income.</div>${close}`;
  }
  if (name === 'health'){
    return `<div class="big">❤️ Health & discipline</div>
      <p><small>Health ${Math.round(L.health)} · Discipline ${Math.round(L.disc)}. Discipline drops every year (motivation fades) and is needed to keep good habits.</small></p>
      <button class="opt" data-act="gym">${L.gym ? '🛑 Cancel gym membership' : '🏋️ Join a gym'}<span class="sub">${eur(35 * L.price)}/month · +health every year IF you keep going (needs discipline ≥ 40)</span></button>
      <button class="opt" data-act="food">${L.flags.healthyFood ? '🛑 Stop healthy-eating plan' : '🥗 Start eating healthy'}<span class="sub">+${eur(40 * L.price)}/month · +health, costs discipline</span></button>
      <button class="opt" data-act="home_workout" ${L.disc < 30 || L.homeWorkout === L.age ? 'disabled' : ''}>🤸 Home workouts this year<span class="sub">Free · +6 health, −8 discipline · needs discipline ≥ 30</span></button>
      <button class="opt" data-act="walk" ${L.walk === L.age ? 'disabled' : ''}>🚶 Walk 30 min a day<span class="sub">Free · +3 health, +4 discipline (small habits build discipline)</span></button>
      <button class="opt" data-act="doctor" ${L.docYear === L.age ? 'disabled' : ''}>🩺 See a doctor<span class="sub">Covered by health insurance (PSD) · +8 health · once a year</span></button>
      <button class="opt" data-act="therapy">🧠 Therapy sessions<span class="sub">${eur(250 * L.price)} · +12 happiness, +10 discipline</span></button>
      ${L.flags.smoker ? `<button class="opt" data-act="quit">🚭 Try to quit smoking<span class="sub">Saves ${eur(150 * L.price)}/month · success depends on discipline</span></button>` : ''}${close}`;
  }
  if (name === 'fun'){
    return `<div class="big">🎯 Activities</div>
      <button class="opt" data-act="course" ${L.courseYear===L.age?'disabled':''}>📚 Personal-finance course<span class="sub">${eur(80 * L.price)} · +8 Money IQ · once a year</span></button>
      <button class="opt" data-act="holiday">🌴 Holiday<span class="sub">${eur(700 * L.price)} · +12 happiness, +10 discipline</span></button>
      <button class="opt" data-act="party">🎉 Party with friends<span class="sub">${eur(80 * L.price)} · +4 happiness</span></button>
      <button class="opt" data-act="volunteer" ${L.volunteerYear === L.age ? 'disabled' : ''}>🤝 Volunteer<span class="sub">Free · +6 happiness, +0.1% luck · helps university applications · once a year</span></button>
      ${!L.flags.licence && L.age >= 18 ? `<button class="opt" data-act="licence">🚗 Driving licence<span class="sub">${eur(700 * L.price)} · needed for driver and courier jobs · the test can fail</span></button>` : ''}
      ${L.age >= 20 ? `<h3 style="margin-top:12px">🎰 Gambling (20+)</h3><div class="lesson">The house always has an edge. Roulette on red: 18/37 = 48.6% to double. On average, you lose.</div>
        <button class="opt" data-act="roulette">🎡 Bet ${eur(50 * L.price)} on red</button>
        <button class="opt" data-act="slots">🎰 Slot machine ${eur(20 * L.price)}<span class="sub">1% chance of 50×, 15% chance of 2×</span></button>` : '<p class="muted">🎰 Gambling is only available from age 20.</p>'}${close}`;
  }
  if (name === 'uni') return uniSheet(L) + close;
  if (name === 'wardrobe'){
    const slots = [['shirt','👕 Tops'],['pants','👖 Bottoms'],['shoes','👟 Shoes'],['acc','💍 Accessories']];
    return `<div class="big">👕 Wardrobe</div><div class="center">${avatar(L, 120, 150)}</div>
      <p class="center"><small>🍀 Your luck: <b>${lpct(luckOf(L))}</b> chance of a lucky moment each year (1% base, max 5%). Branded items add a little luck, but they cost a lot. Is +0.6% worth ${eur(480 * L.price)}?</small></p>
      ${slots.map(([s, t]) => `<h3>${t}</h3><div class="wardrobe">${WARDROBE.filter(w => w.slot === s && (!w.reward || L.owned.includes(w.id))).map(w => { const own = L.owned.includes(w.id), on = L.outfit[s] === w.id; return `<button class="witem ${on ? 'on' : ''}" data-wear="${w.id}"><span class="sw" style="background:${w.c}"></span><b>${w.n}</b><br><small>${own ? (on ? '✅ wearing' : 'owned: tap to wear') : eur(w.price * L.price)}${w.luck ? ` · +${lpct(w.luck)} luck` : ''}${w.brand ? ' · 🏷️ brand' : ''}</small></button>`; }).join('')}</div>`).join('')}${close}`;
  }
  return close;
}
function bindSheet(L){
  const c0 = $('#shclose'); if (c0) c0.onclick = closeSheet;
  $$('.sheet [data-sheet]').forEach(b => b.onclick = () => { modal = {type:'sheet', name:b.dataset.sheet}; renderModal(); });
  $$('[data-uni]').forEach(b => b.onclick = () => applyUni(L, ...b.dataset.uni.split(':')));
  $$('[data-tab]').forEach(b => b.onclick = () => { sheetTab = b.dataset.tab; renderModal(); });
  $$('[data-amt]').forEach(b => b.onclick = () => { amt = b.dataset.amt === 'all' ? 'all' : +b.dataset.amt; renderModal(); });
  $$('[data-mv]').forEach(b => b.onclick = () => {
    const [k, dir] = b.dataset.mv.split(':');
    const held = k === 'savings' ? L.savings : (L.port[k] || 0);
    const src = Math.max(0, dir === 'in' ? L.cash : held);
    const a = amt === 'all' ? src : Math.min(amt * L.price, src);
    if (a <= 0){ toast(dir === 'in' ? 'Not enough cash' : 'Nothing to sell'); return; }
    if (k === 'savings'){ if (dir === 'in'){ L.cash -= a; L.savings += a; } else { L.savings -= a; L.cash += a; } }
    else { if (dir === 'in'){ L.cash -= a; L.port[k] = held + a; say(L, ASSETS[k].e, `Bought ${ASSETS[k].n}`, '', ASSETS[k].type === 'Meme coin' ? 'bad' : 'info', -a); } else { L.port[k] = held - a; if (L.port[k] < 1) delete L.port[k]; L.cash += a; say(L, ASSETS[k].e, `Sold ${ASSETS[k].n}`, '', 'info', a); } }
    toast(`${dir === 'in' ? 'Moved' : 'Took out'} ${eur(a)}`); save(); render();
  });
  $$('[data-pay]').forEach(b => b.onclick = () => {
    const i = +b.dataset.pay, d = L.debts[i]; const a = Math.min(d.bal, Math.max(0, L.cash), amt === 'all' ? Infinity : amt * L.price);
    if (a <= 0){ toast('No cash'); return; }
    const fee = d.early ? a * (d.name === 'Mortgage' ? 0.05 : 0.1) : 0; if (fee){ L.cash -= fee; toast(`Early-repayment fee: ${eur(fee)} (from your contract)`); }
    d.bal -= a; L.cash -= a; if (d.bal < 1){ L.debts.splice(i, 1); say(L, '🎉', `Paid off: ${d.name}`, '', 'good'); L.iq = clamp(L.iq + 3); }
    toast(`Paid ${eur(a)}`); save(); render();
  });
  $$('[data-pen]').forEach(b => b.onclick = () => {
    const k = b.dataset.pen;
    if (k === 'join'){ L.pillar = 'low'; say(L, '🧓', 'Joined a 2nd-pillar pension fund', 'Low-fee fund: 3% of gross + state top-up.', 'good'); }
    if (k === 'switch'){ L.pillar = 'low'; say(L, '🔁', 'Switched to a low-fee pension fund', '', 'good'); }
    if (k === 'p3'){ L.pillar3 = !L.pillar3; say(L, '🧾', L.pillar3 ? 'Started a 3rd-pillar pension' : 'Stopped 3rd-pillar contributions', '', L.pillar3 ? 'good' : 'info'); }
    if (k === 'auto'){ L.autoInvest = L.autoInvest ? 0 : 100; say(L, '🤖', L.autoInvest ? 'Auto-invest on' : 'Auto-invest off', '', 'info'); }
    save(); render();
  });
  $$('[data-take]').forEach(b => b.onclick = () => {
    const i = +b.dataset.take, o = L._offers[i];
    const soft = jobReqs(L, o).filter(r => !r.hard && !r.ok).length;
    const p = Math.max(0.05, 0.6 + luckOf(L) * 0.02 + (L.outfit.shirt === 'suit_jacket' ? 0.1 : 0) + L.iq * 0.001 - soft * 0.18);
    if (!chance(p)){ L._applied.push(i); toast('Rejected after the interview 😕'); say(L, '📨', `Rejected: ${o.title}`, 'Try another ad. Interviews are partly luck.', 'bad'); save(); render(); return; }
    L._offers = null; toast('They want you! Read the contract first.'); openContract('job', {title:o.title, company:o.company, gross:o.gross});
  });
  const r = $('#raise'); if (r) r.onclick = () => {
    L.raiseYear = L.age; const ok = chance(0.2 + L.iq / 300 + luckOf(L) * 0.01);
    if (ok){ L.job.gross = Math.round(L.job.gross * 1.07); say(L, '🤝', 'Raise approved: +7%', `${eur(L.job.gross)} gross.`, 'good'); toast('Raise approved! +7%'); }
    else { say(L, '🤝', 'Asked for a raise: not this year', '', 'bad'); toast('Not this year'); }
    save(); render();
  };
  const q = $('#quit'); if (q) q.onclick = () => { if (confirm('Quit your job?')){ say(L, '🚪', `Quit: ${L.job.title}`, '', 'bad'); L.job = null; save(); render(); } };
  $$('[data-home]').forEach(b => b.onclick = () => {
    const h = b.dataset.home, base = CITIES[L.city] * L.price;
    if (h === 'parents'){ L.housing = 'parents'; L.rent = 0; L.flags.rentTrap = false; say(L, '🏡', 'Moved back to the parents', '', 'info'); }
    else { const cx = rentCtx(L, h); if (L.cash + L.savings < cx.rent * 2){ toast('You need rent + deposit'); return; } openContract('rent', cx); return; }
    leaveLease(L); save(); closeSheet();
  });
  $$('[data-wear]').forEach(b => b.onclick = () => {
    const w = WBY[b.dataset.wear];
    if (!L.owned.includes(w.id)){
      const cost = w.price * L.price;
      if (L.cash < cost){ toast(`Need ${eur(cost)} in cash`); return; }
      if (w.brand && !confirm(`${w.n} costs ${eur(cost)}. Buy it?`)) return;
      L.cash -= cost; L.owned.push(w.id); say(L, '🛍️', `Bought ${w.n}`, w.brand ? 'Status item: +luck, −money.' : '', w.brand ? 'luck' : 'info', -cost);
    }
    L.outfit[w.slot] = w.id; save(); render();
  });
  $$('[data-act]').forEach(b => b.onclick = () => {
    const a = b.dataset.act, P = L.price;
    const cost = ({course:80, holiday:700, party:80, therapy:250, roulette:50, slots:20}[a] || 0) * P;
    if (cost && L.cash < cost){ toast('Not enough cash'); return; }
    L.cash -= cost;
    if (a === 'gym'){ if (!L.gym){ openContract('gym', {}); return; } L.gym = false; if (L.flags.gymFee){ takeMoney(L, 250 * P); } say(L, '🏋️', 'Cancelled the gym', '', 'info'); }
    if (a === 'licence'){ L.cash += cost; if (L.cash < 700 * P){ toast('Need ' + eur(700 * P)); return; } L.cash -= 700 * P; if (chance(0.45 + L.disc / 200)){ L.flags.licence = true; say(L, '🚗', 'Got a driving licence', 'Opens driver and courier jobs.', 'good', -700 * P); toast('Passed! 🚗'); } else { say(L, '🚗', 'Failed the driving test', 'Try again: practice (discipline) helps.', 'bad', -700 * P); toast('Failed the test'); } }
    if (a === 'food'){ L.flags.healthyFood = !L.flags.healthyFood; say(L, '🥗', L.flags.healthyFood ? 'Started eating healthy' : 'Stopped the healthy-eating plan', '', 'info'); }
    if (a === 'home_workout'){ L.health = clamp(L.health + 6); L.disc = clamp(L.disc - 8); L.homeWorkout = L.age; say(L, '🤸', 'Home workouts', '+6 health', 'good'); }
    if (a === 'walk'){ L.health = clamp(L.health + 3); L.disc = clamp(L.disc + 4); L.walk = L.age; say(L, '🚶', 'Daily walks', 'Small habits build discipline.', 'good'); }
    if (a === 'doctor'){ L.health = clamp(L.health + 8); L.docYear = L.age; say(L, '🩺', 'Doctor check-up', 'Covered by health insurance.', 'good'); }
    if (a === 'therapy'){ L.happy = clamp(L.happy + 12); L.disc = clamp(L.disc + 10); say(L, '🧠', 'Therapy', '', 'good', -cost); }
    if (a === 'quit'){ if (chance(0.2 + L.disc / 200)){ L.flags.smoker = false; say(L, '🚭', 'Quit smoking!', `Saving ${eur(150 * P)} a month.`, 'good'); toast('You quit! 🎉'); } else { L.disc = clamp(L.disc - 10); say(L, '🚬', 'Relapsed', 'Most people need several tries.', 'bad'); toast('Relapsed. Try again later.'); } }
    if (a === 'course'){ L.iq = clamp(L.iq + 8); L.courseYear = L.age; say(L, '📚', 'Finance course', '+8 Money IQ', 'good', -cost); }
    if (a === 'holiday'){ L.happy = clamp(L.happy + 12); L.disc = clamp(L.disc + 10); say(L, '🌴', 'Holiday', '', 'info', -cost); }
    if (a === 'party'){ L.happy = clamp(L.happy + 4); say(L, '🎉', 'Party', '', 'info', -cost); }
    if (a === 'volunteer'){ L.volunteerYear = L.age; L.volunteer = (L.volunteer || 0) + 1; L.happy = clamp(L.happy + 6); L.luck += 1; say(L, '🤝', 'Volunteered', 'Good karma: +0.1% luck', 'good'); }
    if (a === 'roulette'){ L.gambled++; const win = chance(18/37 + luckOf(L) * 0.002); if (win){ L.cash += cost * 2; toast(`🎉 Won ${eur(cost * 2)}`); say(L, '🎡', 'Roulette: won', '', 'luck', cost); } else { toast(`Lost ${eur(cost)}`); say(L, '🎡', 'Roulette: lost', '', 'bad', -cost); } if (L.gambled === 8) L.future.push({age:L.age + 1, id:'cq_gambling'}); }
    if (a === 'slots'){ L.gambled++; const r = Math.random(); const mult = r < 0.01 + luckOf(L) * 0.0005 ? 50 : r < 0.16 ? 2 : 0; if (mult){ L.cash += cost * mult; toast(`🎰 ×${mult}! +${eur(cost * mult)}`); say(L, '🎰', `Slots: ×${mult}`, '', 'luck', cost * (mult - 1)); } else { toast(`Lost ${eur(cost)}`); say(L, '🎰', 'Slots: lost', '', 'bad', -cost); } if (L.gambled === 8) L.future.push({age:L.age + 1, id:'cq_gambling'}); }
    save(); render();
  });
}

/* ---------- My canvas (VPC built from YOUR decisions) ---------- */
function renderCanvas(){
  const st = S.stats, keys = Object.keys(TOPICS);
  const pains = keys.filter(k => st[k]?.bad).sort((a, b) => st[b].bad - st[a].bad);
  const gains = keys.filter(k => st[k]?.good).sort((a, b) => st[b].good - st[a].good);
  const relieved = pains.filter(k => st[k].good >= st[k].bad);
  const fit = pains.length ? Math.round(relieved.length / pains.length * 100) : 0;
  const L = S.life;
  const job = !L ? 'Start my adult life' : L.student ? 'Finish my studies without debt' : !L.job ? 'Find my first job' : L.housing === 'parents' ? 'Move out and rent my first flat' : L.housing !== 'own' ? 'Build savings, maybe buy a home' : 'Grow wealth and retire well';
  const nSc = t => SC.filter(s => s.topic === t && s.w !== 0).length, nLe = t => LESSONS.filter(l => l.topic === t).length;
  return `<h2>🧩 My Value Proposition Canvas</h2>
  <p class="muted">Built automatically from your decisions and quiz answers in FinLife. Left: you (customer profile). Right: FinLife (value map).</p>
  <div class="card violet">${T('vpc','Fit score','Problem–solution fit = how many of your pains FinLife has helped you fix.')}
    <div class="row"><div class="grow"><b>Fit: ${relieved.length} of ${pains.length} pains relieved</b><br><small>A pain counts as relieved when your good decisions in that topic outnumber the costly ones.</small></div><div class="stat">${fit}%</div></div>
    <div class="hbar" style="background:rgba(255,255,255,.25)"><i style="width:${fit}%;background:var(--gold)"></i></div></div>
  <div class="vpc">
    <div class="vpcbox circle">${T('vpc','Customer profile')}<h3>⭕ You: customer profile</h3>
      <h4>Job to be done</h4><ul><li>🎯 ${job}</li></ul>
      <h4>Pains (where you made costly choices)</h4><ul>${pains.map(k => `<li>😟 <span>${TOPICS[k].pain}<br><small>${st[k].bad} costly choices or wrong answers</small></span></li>`).join('') || '<li class="muted">Play a life to discover your pains.</li>'}</ul>
      <h4>Gains (what you're good at)</h4><ul>${gains.slice(0, 5).map(k => `<li>✨ <span>${TOPICS[k].gain}<br><small>${st[k].good} smart moves</small></span></li>`).join('') || '<li class="muted">—</li>'}</ul></div>
    <div class="vpcbox square">${T('vpc','Value map')}<h3>⬜ FinLife: value map</h3>
      <h4>Products and services</h4><ul><li>🧬 A life simulator · 📖 a lesson + quiz every year · 📄 contract checks before signing · 🧾 real Lithuanian payslips · 🎓 universities and job requirements · 📈 investing with real risk</li></ul>
      <h4>Pain relievers</h4><ul>${(pains.length ? pains : keys).map(k => `<li>${st[k] && st[k].good >= st[k].bad && st[k].bad ? '✅' : '⭕'} <span>${TOPICS[k].e} <b>${TOPICS[k].t}</b><br><small>${nSc(k)} life situations + ${nLe(k)} lessons with quizzes</small></span></li>`).join('')}</ul>
      <h4>Gain creators</h4><ul><li>🔥 Streak rewards · 🍀 lucky moments · 🏆 beat your last life · 📣 share your life story</li></ul></div>
  </div>`;
}
function bindCanvas(){}

/* ---------- Lab ---------- */
const CHANGELOG = [
  {v:'v3.1', d:'9 Dec 2026', t:'Contract checks: before signing a job, rental, loan, gym or mortgage contract you must find 1–5 unfair clauses; missed ones cause consequences later and link back to the lesson that taught them. Named universities and employers with entry requirements that depend on your earlier decisions (exam score, discipline, credit history, tax problems, licence, experience, a working phone). More weight on the brief\'s basics: first job, first flat, rent and budgeting. Luck is now a % chance (1% base, 5% max). A yearly nudge shows each feature the player hasn\'t tried yet, with an Ignore button. Why: testers wanted to practise real contracts and feel that earlier choices matter.'},
  {v:'v3.0', d:'9 Dec 2026', t:'Renamed to FinLife. Added a yearly lesson + ABCD quiz (right answer unlocks better options, wrong locks the best one), 200+ situations with delayed consequences, scams, lucky moments, gambling, stocks/crypto/meme coins with rug pulls, a growing character with a wardrobe, discipline, and 5× streak rewards. Removed the start quiz: the canvas now learns your pains from your decisions. Why: testers said the start quiz was unnecessary, and they wanted more variety and harder choices.'},
  {v:'v2.0', d:'9 Dec 2026', t:'Remade as a life simulator: start at 18, make money decisions every year, die and start over.'},
  {v:'v1.0', d:'9 Dec 2026', t:'First version: 6 short life-moment lessons.'},
];
const rogScore = r => ((r.adv + r.comp + (6 - r.cplx) + r.trial + r.obs) / 25 * 100) | 0;
function rogWarnings(r){ const w = []; if (r.cplx >= 4) w.push('Too complex to be adopted: split it into smaller, simpler decisions.'); if (r.obs <= 2) w.push('Low observability: show the result in the shareable life story.'); if (r.adv <= 3) w.push('Weak relative advantage: show the player\'s own numbers.'); if (r.comp <= 2) w.push('Low compatibility: tie it to a real moment.'); return w; }
function labStats(t){ const f = S.feedback.filter(x => !t || x.topic === t); const up = f.filter(x => x.useful).length; return {n:f.length, up, pct:f.length ? Math.round(up / f.length * 100) : 0}; }
function decision(s){ if (s.n < 3) return {t:'Need ≥3 tests', c:'var(--muted)', e:'⏳'}; if (s.pct >= 70) return {t:'Keep', c:'#087F5B', e:'✅'}; if (s.pct >= 40) return {t:'Change', c:'#8A5A00', e:'🔧'}; return {t:'Kill or rethink', c:'#C92A2A', e:'🛑'}; }
function sCurve(n){
  const xs = [0, 6, 22, 50, 78, 100], idx = n < 3 ? 0 : n < 15 ? 1 : n < 50 ? 2 : n < 100 ? 3 : 4;
  const curve = Array.from({length:61}, (_, k) => { const x = k/60*100; const y = Math.exp(-Math.pow((x-50)/19, 2)/2); return `${x*3},${110 - y*90}`; }).join(' ');
  return `<svg viewBox="0 0 300 140" width="100%" style="display:block">${xs.slice(0,5).map((x, k) => `<rect x="${x*3}" y="10" width="${(xs[k+1]-x)*3}" height="100" fill="${k===idx?'#EDE9FF':'transparent'}"/>`).join('')}
    <polyline points="${curve}" fill="none" stroke="#5B3DF5" stroke-width="3"/>${xs.slice(1,5).map(x => `<line x1="${x*3}" y1="15" x2="${x*3}" y2="110" stroke="#ECE6F5" stroke-dasharray="3 3"/>`).join('')}
    ${['Inn.','Early ad.','Early maj.','Late maj.','Laggards'].map((t, k) => `<text x="${k===0?0:(xs[k]+xs[k+1])/2*3}" y="128" font-size="9" text-anchor="${k===0?'start':'middle'}" fill="${k===idx?'#5B3DF5':'#6B6888'}" font-weight="${k===idx?900:600}">${t}</text>`).join('')}
    <text x="${(xs[idx]+xs[idx+1])/2*3}" y="30" font-size="11" text-anchor="middle" font-weight="900" fill="#5B3DF5">FinLife</text></svg>`;
}
function renderLab(){
  const all = labStats(), dAll = decision(all), recent = S.feedback.slice(-6).reverse();
  const col = p => p >= 70 ? 'var(--mint)' : p >= 40 ? 'var(--gold)' : 'var(--coral)';
  const weak = Object.keys(TOPICS).filter(k => { const s = labStats(k); return s.n >= 3 && s.pct < 70; });
  return `<h2>🧪 The Lab</h2><p class="muted">How we build FinLife: hypothesis → test with real users → decide. Results from this device.</p>
  <div class="card">${T('lab','Build → Measure → Learn','Each part of the game is a testable hypothesis with a success rule.')}
    <h3>Main hypothesis</h3><p><small>If young people live one FinLife life, at least 70% will say it was useful for learning about money.</small></p>
    <div class="row"><div class="hbar grow"><i style="width:${all.pct}%;background:${col(all.pct)}"></i></div><small><b>${all.pct}%</b> of ${all.n}</small><b style="color:${dAll.c};font-size:14px">${dAll.e} ${dAll.t}</b></div>
    <h3 style="margin-top:14px">Per money topic</h3><small class="muted">Success rule: ≥70% 👍.</small>
    ${Object.entries(TOPICS).map(([k, t]) => { const s = labStats(k), d = decision(s); return `<div style="padding:8px 0;border-bottom:1px solid var(--line)"><div class="row"><b class="grow">${t.e} ${t.t}</b><b style="color:${d.c};font-size:13px">${d.e} ${d.t}</b></div><div class="row"><div class="hbar grow"><i style="width:${s.pct}%;background:${col(s.pct)}"></i></div><small><b>${s.pct}%</b> of ${s.n}</small></div></div>`; }).join('')}</div>
  <div class="card">${T('lab','Testing with real users','Record a classmate test right here.')}<h3>➕ Record a user test</h3>
    <select class="field" id="tl">${Object.entries(TOPICS).map(([k, t]) => `<option value="${k}">${t.e} ${t.t}</option>`).join('')}</select>
    <input class="field" id="tw" maxlength="40" placeholder="Tester, e.g. 'student, 20–24' (no names)">
    <input class="field" id="tword" maxlength="40" placeholder="Their one word, e.g. 'eye-opening'">
    <div class="row"><button class="btn mint small grow" id="tup">👍 Useful</button><button class="btn coral small grow" id="tdown">👎 Not useful</button></div>
    ${recent.length ? `<h4 style="margin:14px 0 4px">Latest feedback</h4>${recent.map(f => `<div class="kv"><small>${TOPICS[f.topic]?.e || ''} ${esc(f.who)}${f.word ? ` · "${esc(f.word)}"` : ''}</small><b>${f.useful ? '👍' : '👎'}</b></div>`).join('')}` : ''}</div>
  <div class="card">${T('rog','Five attributes of an innovation','Relative advantage, compatibility, complexity, trialability, observability.')}<h3>Will the habit be adopted? (Rogers)</h3>
    <small class="muted">Our team's rating of each topic in FinLife, 1–5. Complexity: lower is better.</small>
    <table class="rog"><tr><th>Topic</th><th title="Relative advantage">Adv</th><th title="Compatibility">Comp</th><th title="Complexity">Cplx</th><th title="Trialability">Trial</th><th title="Observability">Obs</th><th>Score</th></tr>
    ${Object.values(TOPICS).map(t => { const r = t.rogers, dc = v => `<span class="dot d${v}">${v}</span>`; return `<tr><td>${t.e} ${t.t}</td><td>${dc(r.adv)}</td><td>${dc(r.comp)}</td><td><span class="dot d${6-r.cplx}">${r.cplx}</span></td><td>${dc(r.trial)}</td><td>${dc(r.obs)}</td><td><b>${rogScore(r)}</b></td></tr>`; }).join('')}</table>
    ${Object.values(TOPICS).map(t => rogWarnings(t.rogers).map(w => `<div class="fact" style="border-color:var(--orange);background:var(--orange2)">⚠️ <b>${t.t}:</b> ${w}</div>`).join('')).join('')}</div>
  <div class="card">${T('rog','Adopter categories','Where FinLife is on the diffusion curve, based on how many people tested it.')}<h3>Where FinLife is on the adoption curve</h3>${sCurve(S.feedback.length)}
    <small class="muted">${S.feedback.length} testers so far. Next target group: ${S.feedback.length < 3 ? 'innovators (classmates who love trying new apps)' : S.feedback.length < 15 ? 'early adopters (opinion leaders who share their life story)' : 'the early majority (needs social proof and a university or employer channel)'}.</small></div>
  <div class="card">${T('vpc','Weak pain relievers → backlog','Topics testers rated below 70% need a better pain reliever.')}<h3>📋 Backlog</h3>
    ${weak.length ? weak.map(k => `<div class="kv"><span>${TOPICS[k].e} Improve "${TOPICS[k].t}"</span><b>🔧</b></div>`).join('') : '<small class="muted">No weak topics yet (needs ≥3 tests per topic).</small>'}
    <div class="kv"><span>Multiplayer: compare lives with classmates</span><b>💡</b></div><div class="kv"><span>Lithuanian language version</span><b>💡</b></div></div>
  <div class="card">${T('lab','Version history')}<h3>🕒 What we changed and why</h3>${CHANGELOG.map(c0 => `<div class="kv"><span><b>${c0.v}</b> · <small>${c0.d}</small><br><small>${c0.t}</small></span></div>`).join('')}</div>
  <div class="card"><h3>📚 Content in FinLife</h3><div class="kv"><span>Life situations (incl. consequences)</span><b>${SC.length}</b></div><div class="kv"><span>Jobs</span><b>${JOBS.length}</b></div><div class="kv"><span>Yearly lessons with quizzes</span><b>${LESSONS.length}</b></div><div class="kv"><span>Contract types to check (job, rent, loan, gym, mortgage)</span><b>${Object.keys(CONTRACTS).length} · ${Object.values(CONTRACTS).reduce((a, c1) => a + c1.traps.length, 0)} kinds of mistakes</b></div><div class="kv"><span>Universities</span><b>${UNIS.length}</b></div><div class="kv"><span>Investments</span><b>${Object.keys(ASSETS).length}</b></div><div class="kv"><span>Wardrobe items</span><b>${WARDROBE.length}</b></div></div>
  <div class="row wrapr"><button class="btn ghost small" id="export">📋 Copy test results</button><button class="btn ghost small" id="reset">↺ Reset app</button></div>`;
}
function bindLab(){
  const add = u => { S.feedback.push({topic:$('#tl').value, useful:u, word:$('#tword').value.trim().slice(0, 40), who:$('#tw').value.trim().slice(0, 40) || 'class tester', ts:Date.now()}); save(); toast('Test recorded'); render(); };
  $('#tup').onclick = () => add(true); $('#tdown').onclick = () => add(false);
  $('#export').onclick = async () => {
    const rows = ['topic,useful,word,tester,time', ...S.feedback.map(f => [f.topic, f.useful ? 'yes' : 'no', `"${(f.word || '').replace(/"/g, '')}"`, `"${(f.who || '').replace(/"/g, '')}"`, new Date(f.ts).toISOString()].join(','))].join('\n');
    try { await navigator.clipboard.writeText(rows); toast('Results copied as CSV'); } catch(e){ toast('Copy failed'); }
  };
  $('#reset').onclick = () => { if (confirm('Delete all lives, progress and test results on this device?')){ localStorage.removeItem(KEY); S = Object.assign({}, DEF); modal = null; creating = null; render(); } };
}

/* ---------- Who pays ---------- */
function renderSegments(){
  const s = SEGMENTS[S.segment];
  return `<h2>🏷️ Who uses it, who pays?</h2><p class="muted">The user is not always the customer. Switch the segment and your next life changes.</p>
  ${T('seg','Segment switch','Different payers need different value propositions.')}
  <div class="seg">${Object.entries(SEGMENTS).map(([k, v]) => `<button data-seg="${k}" class="${S.segment===k?'on':''}">${v.e}<br>${v.t}</button>`).join('')}</div>
  <div class="card"><div class="kv"><span>👤 User</span><b style="text-align:right">${s.user}</b></div><div class="kv"><span>💶 Customer (who pays)</span><b style="text-align:right">${s.payer}</b></div><div class="kv"><span>🏷️ Price</span><b style="text-align:right">${s.price}</b></div><div class="kv"><span>📣 Channel</span><b style="text-align:right">${s.channel}</b></div></div>
  <div class="card">${T('vpc','This segment\'s own profile','Each segment has its own jobs, pains and gains.')}<h3>${s.e} ${s.t}: customer profile</h3>
    <h4 class="muted" style="margin:8px 0 2px">Jobs</h4>${s.jobs.map(x => `<div>🎯 ${x}</div>`).join('')}<h4 class="muted" style="margin:8px 0 2px">Pains</h4>${s.pains.map(x => `<div>😟 ${x}</div>`).join('')}<h4 class="muted" style="margin:8px 0 2px">Gains</h4>${s.gains.map(x => `<div>✨ ${x}</div>`).join('')}</div>
  <div class="card sky"><b>What changes in the game:</b><br>${s.change}<br><button class="btn small" id="seepath" style="margin-top:10px">Go to my life →</button></div>
  <div class="fact">Prices are hypotheses to test, not real offers. Next test: show the university and employer versions to 3 people from each and ask "would you pay?".</div>`;
}
function bindSegments(){
  $$('[data-seg]').forEach(b => b.onclick = () => { S.segment = b.dataset.seg; save(); render(); });
  $('#seepath').onclick = () => { view = 'life'; render(); };
}

$$('#tabs button').forEach(b => b.onclick = () => { view = b.dataset.v; if (modal && modal.type === 'sheet') modal = null; render(); window.scrollTo(0, 0); });
render();
if (S.life && S.life.alive && S.life.queue.length) nextModal();

/* ================= universities ================= */
function uniSheet(L){
  const sc0 = admissionScore(L), adult = L.age >= 21 || !!L.job;
  if (L.student) return `<div class="big">🎓 University</div><p>You study ${FIELDS[L.degreeField] || ''} at <b>${esc(L.uni)}</b> until age ${L.gradAge}.</p>`;
  L._uniTried = L._uniTried || {};
  return `<div class="big">🎓 Apply to university</div>
    <p><small>${adult ? 'As an adult you study part-time and keep your job. ' : ''}Your admission score comes from your earlier decisions:</small></p>
    <div class="card" style="margin:6px 0">${sc0.parts.map(p => `<div class="kv"><small>${p[0]}</small><b class="${p[1] < 0 ? 'neg' : ''}">${p[1] > 0 ? '+' : ''}${p[1]}</b></div>`).join('')}
      <div class="kv"><span><b>Your score</b></span><b style="font-size:18px">${sc0.total}</b></div></div>
    ${UNIS.map(u => { const t = sc0.total, tried = L._uniTried[u.id] === L.age;
      const st = t >= u.min + 10 ? ['ok', `✅ State-funded place (free)`] : t >= u.min ? ['soft', `⚠️ Paid place: ${eur(u.fee * L.price)} a year`] : t >= u.min - 5 ? ['soft', `🎲 Borderline: ~35% chance of a paid place`] : ['no', `❌ Needs a score of ${u.min - 5}+`];
      return `<div class="acct"><b>${u.e} ${u.n}</b> <small>· ${u.city} · ${u.years} years · entry score ${u.min}</small><br><small class="${st[0]}">${tried ? '📭 Rejected this year' : st[1]}</small>
        <div class="row wrapr" style="margin-top:6px">${u.fields.map(f => `<button class="btn small ghost" data-uni="${u.id}:${f}" ${st[0] === 'no' || tried ? 'disabled' : ''}>${FIELDS[f]}</button>`).join('')}</div></div>`; }).join('')}
    <small class="muted">Universities are invented, and entry rules are simplified. Raise your score: the prep course, volunteering, discipline, right quiz answers, work experience.</small>`;
}
function applyUni(L, id, field){
  const u = UNIS.find(x => x.id === id), t = admissionScore(L).total;
  if (t < u.min && !(t >= u.min - 5 && chance(0.35))){ L._uniTried[id] = L.age; say(L, '📭', `Rejected by ${u.n}`, `Score ${t}, needed ${u.min}.`, 'bad'); toast('Not accepted 😕'); save(); renderModal(); return; }
  const fee = t >= u.min + 10 ? 0 : u.fee;
  const adult = L.age >= 21 || !!L.job;
  if (adult){ L.partStudy = {uni:u.n, field, until:L.age + u.years + 1}; L.uniFee = fee; L.disc = clamp(L.disc - 5); }
  else { L.student = true; L.housing = 'dorm'; L.rent = 0; L.uni = u.n; L.degreeField = field; L.gradAge = L.age + u.years; L.uniFee = fee; }
  say(L, '🎓', `Accepted: ${u.n}`, `${FIELDS[field]}${adult ? ' · part-time' : ' · moved into a dorm'} · ${fee ? `paid place, ${eur(fee * L.price)} a year` : 'state-funded place'}.`, 'big');
  toast('Accepted! 🎉'); L.wantUni = null; modal = null; save(); nextModal();
}

/* ================= contracts: find the mistakes before you sign ================= */
const pct = r => (r * 100).toFixed(1).replace('.0', '') + '%';
function openContract(kind, ctx){
  const L = S.life, def = CONTRACTS[kind], P = L.price;
  const x = Object.assign({}, ctx);
  if (kind === 'rent'){ x.rentT = eur(x.rent); x.dep3T = eur(x.rent * 3); }
  if (kind === 'job'){ x.grossT = eur(x.gross); x.halfT = eur(x.gross * 0.6); x.bondT = eur(3000 * P); }
  if (kind === 'loan'){ x.amtT = eur(x.amt); x.rateT = pct(x.rate || 0); x.aprT = pct((x.rate || 0) + 0.24); x.lender = pick(['Greitas Kreditas UAB','QuickCash LT','Lynx Finance']); }
  if (kind === 'gym'){ x.feeT = eur(35 * P); }
  if (kind === 'mortgage'){ x.amtT = eur(x.amt); x.insT = eur(600 * P); }
  const subjects = def.ok.map(o => o[0]);
  const traps = def.traps.filter(t => subjects.includes(t.k)).sort(() => Math.random() - 0.5);
  const n = Math.min(traps.length, def.ok.length - 2, 1 + Math.floor(Math.random() * Math.random() * 5));
  const chosen = traps.slice(0, Math.max(1, n));
  const clauses = def.ok.map(([k, f]) => { const tr = chosen.find(t => t.k === k); return {text:tr ? tr.t(x) : f(x), trap:tr || null}; });
  modal = {type:'contract', kind, ctx:x, clauses, flag:[], done:null};
  render();
}
function contractHTML(L){
  const m = modal, def = CONTRACTS[m.kind];
  const canWalk = !m.ctx.pre && !(m.kind === 'loan' && L.cash + L.savings < m.ctx.amt) && m.kind !== 'mortgage';
  if (!m.done) return `<div class="evhead">📄 Before you sign · ${def.e} ${def.t}</div>
    <div class="big">Find the mistakes in this contract</div>
    ${T('vpc','Pain reliever: "I\'m scared of a bad contract"','Practise reading a real-looking contract before the real one.')}
    <p><small>This contract has <b>1 to 5</b> unfair or illegal clauses. Tap every clause you would not sign (🚩), then sign. Missed mistakes have consequences later; spotted ones get fixed.</small></p>
    <div class="contract"><div class="chead">${def.t.toUpperCase()}<br><small>${esc(def.who(m.ctx))}</small></div>
      ${m.clauses.map((c1, i) => `<button class="clause ${m.flag.includes(i) ? 'flag' : ''}" data-cl="${i}"><span class="num">${i + 1}.</span> ${esc(c1.text)}${m.flag.includes(i) ? ' <b>🚩</b>' : ''}</button>`).join('')}
      <div class="sig">Signature: ____________</div></div>
    <div class="row" style="margin-top:10px"><button class="btn grow" id="csign">✍️ Sign (${m.flag.length} flagged)</button>${canWalk ? '<button class="btn ghost small" id="cwalk">🚶 Walk away</button>' : ''}</div>
    ${m.ctx.pre ? '<small class="muted">You already agreed to this deal, but spotted clauses can still be negotiated away.</small>' : ''}`;
  const r = m.done;
  return `<div class="evhead">📄 ${def.e} ${def.t} · signed</div>
    <div class="big">${r.missed ? `You missed ${r.missed} of ${r.total} mistake${r.total > 1 ? 's' : ''}` : `✅ You found ${r.total > 1 ? 'all ' + r.total + ' mistakes' : 'the mistake'}!`}</div>
    ${r.rows.map(x => `<div class="entry ${x.kind}"><span class="ic">${x.ic}</span><div class="grow"><b>${esc(x.title)}</b><span>${esc(x.text)}</span>${x.lesson ? `<small class="muted">📖 ${esc(x.lesson)}</small>` : ''}</div></div>`).join('')}
    ${m.kind === 'job' && L.job ? payslipHTML(L, L.job.gross) : ''}
    ${r.streakMsg ? `<p class="center"><b>${r.streakMsg}</b></p>` : ''}
    <button class="btn" id="cok">Continue</button>`;
}
function bindContract(L){
  $$('[data-cl]').forEach(b => b.onclick = () => { const i = +b.dataset.cl, f = modal.flag; f.includes(i) ? f.splice(f.indexOf(i), 1) : f.push(i); renderModal(); });
  const w = $('#cwalk'); if (w) w.onclick = () => {
    const m = modal;
    if (m.kind === 'loan'){ const i = L.debts.findIndex(d => d.name === m.ctx.name); if (i >= 0) L.debts.splice(i, 1); takeMoney(L, m.ctx.amt); say(L, '🚶', 'Walked away from the loan', 'Paid with my own money instead.', 'good'); }
    else if (m.kind === 'job' && m.ctx.first) L.future.push({age:L.age + 1, id:'firstjob'});
    say(L, '🚶', `Didn't sign: ${CONTRACTS[m.kind].t.toLowerCase()}`, '', 'info');
    modal = null; save(); nextModal();
  };
  const s0 = $('#csign'); if (s0) s0.onclick = () => signContract(L);
  const ok = $('#cok'); if (ok) ok.onclick = () => { modal = null; save(); nextModal(); };
}
function signContract(L){
  const m = modal, x = m.ctx, P = L.price;
  /* the deal itself */
  if (m.kind === 'job'){ L.job = {title:x.title, gross:x.gross, company:x.company}; L.unemployed = 0; if (L.pending === 'rehire') L.pending = null; say(L, '💼', `Signed: ${x.title} at ${x.company}`, `${eur(x.gross)} gross → ${eur(payslipL(L, x.gross).net)} net.`, 'good'); }
  if (m.kind === 'rent' && !x.pre){ leaveLease(L); takeMoney(L, x.rent * 2); L.housing = x.type; L.rent = x.rent; L.flags.rentTrap = false; L.happy = clamp(L.happy + 5); say(L, '🏠', `Moved into a ${x.type === 'room' ? 'room' : '1-room flat'}`, `${eur(x.rent)}/month · rent + deposit paid`, 'info', -x.rent * 2); }
  if (m.kind === 'gym'){ L.gym = true; L.flags.gymPrice = false; say(L, '🏋️', 'Joined a gym', '', 'info'); }
  const rows = []; let missed = 0, found = 0, wrong = 0;
  m.clauses.forEach((c1, i) => {
    const fl = m.flag.includes(i);
    const les = c1.trap && c1.trap.lesson, li = les !== undefined ? LESSON_BY_TITLE[les] : undefined;
    const lt = les ? (L.lessonAge && L.lessonAge[li] !== undefined && L.lessonAge[li] < L.age ? `You learned this in the lesson "${les}" at age ${L.lessonAge[li]}.` : `Lesson: ${les}`) : '';
    if (c1.trap && fl){ found++; rows.push({kind:'good', ic:'✅', title:`Spotted clause ${i + 1}: they had to fix it`, text:c1.trap.why, lesson:lt}); }
    else if (c1.trap){ missed++; const fx = c1.trap.fx(L, x); rows.push({kind:'bad', ic:'❌', title:`Missed clause ${i + 1}: "${c1.text.slice(0, 70)}${c1.text.length > 70 ? '…' : ''}"`, text:`${c1.trap.why} Consequence: ${fx}`, lesson:lt}); }
    else if (fl){ wrong++; rows.push({kind:'info', ic:'🤔', title:`Clause ${i + 1} was fine`, text:'This is a normal, fair clause.'}); }
  });
  const total = found + missed, good = missed === 0 && wrong <= 1;
  const topic = {rent:'home', job:'work', loan:'credit', mortgage:'credit', gym:'spend'}[m.kind];
  L.decisions.push({age:L.age, id:'contract_' + m.kind, title:`📄 ${CONTRACTS[m.kind].t}`, topic, choice:`Found ${found}/${total} mistakes`, good, why:missed ? `Missed ${missed} unfair clause(s): read every line before signing.` : 'Read every line before signing.'});
  S.stats[topic] = S.stats[topic] || {good:0, bad:0}; S.stats[topic][good ? 'good' : 'bad']++;
  const before = L.streak; streakHit(L, good);
  if (good) L.iq = clamp(L.iq + 2 + found);
  say(L, '📄', `Signed: ${CONTRACTS[m.kind].t}`, `Found ${found} of ${total} mistakes${missed ? `, missed ${missed}` : ''}.`, good ? 'good' : 'bad');
  m.done = {rows, missed, total, streakMsg:good ? `🔥 Streak ${L.streak}${L.streak % 5 === 0 ? ': reward unlocked!' : ''}` : before ? '💧 Streak lost' : ''};
  save(); render();
}

/* ================= yearly nudges: make sure every feature gets discovered ================= */
const NUDGES = [
  {k:'wardrobe', ic:'👕', sheet:'wardrobe', btn:'Open the wardrobe', cond:L => L.age >= 19, text:L => {
    const sh = L.outfit.shirt;
    if (sh !== 'tee_white'){ const w = WBY[sh]; L.owned = L.owned.filter(x => x !== sh); L.outfit.shirt = 'tee_white'; return [`Your ${w.n} wore out`, `After years of washing, your ${w.n}${w.brand ? ` (it cost ${eur(w.price * L.price)}!)` : ''} fell apart. Even expensive things wear out: that\'s depreciation.`]; }
    return ['Your favourite T-shirt has a hole', `Time for new clothes? Branded clothes add a little luck (now: ${lpct(luckOf(L))} a year), but cost a lot.`]; }},
  {k:'gamble', ic:'🎰', sheet:'fun', btn:'See Activities', cond:L => L.age >= 20 && !L.gambled, text:() => ['Casinos and betting apps are open to you now', 'From 20 you can gamble in FinLife. Try it, and watch what the house edge does to your money over time.']},
  {k:'save', ic:'🏦', sheet:'money', tab:'save', btn:'Open Savings', cond:L => L.cash > 2 * monthlyCost(L) && L.savings < monthlyCost(L), text:L => ['Start an emergency fund', `You have ${eur(L.cash)} in cash but almost no savings. 3–6 months of costs in savings means the next broken phone doesn't become debt.`]},
  {k:'invest', ic:'📈', sheet:'money', tab:'inv', btn:'Open Invest', cond:L => L.age >= 20 && !portValue(L) && L.cash + L.savings > 2500 * L.price, text:() => ['Your money could be working', 'Stocks, an index fund, bonds, crypto, meme coins… All can lose money. Which risk fits you?']},
  {k:'pension', ic:'🧓', sheet:'money', tab:'pen', btn:'Open Pension', cond:L => L.job && !L.pillar, text:() => ['You are not saving for a pension', 'Join a 2nd-pillar fund: 3% of your gross plus a state top-up. Low fees matter over 40 years.']},
  {k:'auto', ic:'🤖', sheet:'money', tab:'pen', btn:'Set up auto-invest', cond:L => L.job && !L.autoInvest && L.age >= 22, text:() => ['Make saving automatic', 'Auto-invest €100 every month: you don\'t need discipline for something that happens automatically.']},
  {k:'pillar3', ic:'🧾', sheet:'money', tab:'pen', btn:'Open Pension', cond:L => L.job && !L.pillar3 && L.age >= 28, text:() => ['3rd-pillar pension: tax relief', 'Voluntary pension contributions can reduce your income tax. Worth a look.']},
  {k:'debt', ic:'💳', sheet:'money', tab:'debt', btn:'See my debts', cond:L => L.debts.some(d => d.rate >= 0.15), text:() => ['Your debt is expensive', 'Paying off a 20%+ debt early is a guaranteed 20% return. Check your debts.']},
  {k:'job', ic:'💼', sheet:'job', btn:'See job ads', cond:L => !L.job && !L.student && !L.retired, text:() => ['You have no job', 'Job ads show what each employer requires. Your earlier decisions decide what you can apply for.']},
  {k:'raise', ic:'🤝', sheet:'job', btn:'Open Job', cond:L => L.job && L.exp >= 2 && (L.raiseYear || 0) < L.age - 2, text:() => ['When did you last ask for a raise?', 'With 2+ years of experience, asking for a raise is normal. Or check other job ads.']},
  {k:'uni', ic:'🎓', sheet:'uni', btn:'See universities', cond:L => !L.degree && !L.student && !L.partStudy && L.age >= 19 && L.age <= 40, text:L => ['You could still get a degree', `Your admission score is ${admissionScore(L).total}. Some universities let you study part-time while working.`]},
  {k:'home', ic:'🏠', sheet:'home', btn:'Look at rentals', cond:L => L.housing === 'parents' && L.age >= 21 && !L.student, text:L => ['Ready to move out?', `A room in ${L.city} costs about ${eur(CITIES[L.city] * 0.55 * L.price)} a month. Read the lease carefully before signing.`]},
  {k:'gym', ic:'🏋️', sheet:'health', btn:'Open Health', cond:L => !L.gym && L.health < 75, text:L => [`Health ${Math.round(L.health)}: time to move?`, 'A gym, healthy food or free daily walks. Health affects how long you live.']},
  {k:'disc', ic:'💪', sheet:'health', btn:'Open Health', cond:L => L.disc < 40, text:L => [`Discipline is low (${Math.round(L.disc)})`, 'Low discipline means you skip the gym you pay for. Small habits like walking, a holiday or therapy rebuild it.']},
  {k:'doctor', ic:'🩺', sheet:'health', btn:'Open Health', cond:L => L.age >= 30 && (L.docYear || 0) < L.age - 3, text:() => ['A check-up is free', 'Your health insurance (PSD) covers doctor visits. Prevention is cheaper than treatment.']},
  {k:'licence', ic:'🚗', sheet:'fun', btn:'Open Activities', cond:L => !L.flags.licence && L.age >= 19 && L.age <= 50, text:() => ['No driving licence yet', 'Some jobs (driver, courier) require one. The test can fail.']},
  {k:'course', ic:'📚', sheet:'fun', btn:'Open Activities', cond:L => L.iq < 35, text:L => [`Money IQ ${Math.round(L.iq)}`, 'A personal-finance course raises Money IQ, which helps with raises and some job requirements.']},
  {k:'holiday', ic:'🌴', sheet:'fun', btn:'Open Activities', cond:L => L.happy < 40, text:() => ['You look tired', 'Happiness is low. A holiday, a party or volunteering can help, but plan it in the budget.']},
];
function pickNudge(L){
  L.nudged = L.nudged || {};
  const ok = NUDGES.filter(n => n.cond(L) && (L.nudged[n.k] === undefined || L.age - L.nudged[n.k] >= 6));
  if (!ok.length) return null;
  const fresh = ok.filter(n => L.nudged[n.k] === undefined);
  const n = pick(fresh.length ? fresh : ok);
  L.nudged[n.k] = L.age;
  const [t, text] = n.text(L);
  return {k:n.k, ic:n.ic, sheet:n.sheet, tab:n.tab, btn:n.btn, t, text};
}
