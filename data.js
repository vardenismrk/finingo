/* FinLife · data: topics, segments, assets, wardrobe, jobs, yearly lessons.
   All companies, brands, coins and people are invented parodies or examples. */

/* ---------- money topics (used by theory: VPC pains, Rogers ratings, Lab) ---------- */
const TOPICS = {
  work:{e:'💼', t:'Payslip, taxes and work', pain:"I don't understand my payslip and taxes", gain:'Know my real take-home pay', rogers:{adv:5, comp:5, cplx:2, trial:5, obs:3}},
  home:{e:'🏠', t:'Rent and housing', pain:"I'm scared of a bad rental contract", gain:'A home with no nasty surprises', rogers:{adv:4, comp:4, cplx:2, trial:5, obs:4}},
  spend:{e:'🛒', t:'Spending and "pay later"', pain:'Small purchases and "pay later" pile up', gain:'Spend without regret', rogers:{adv:4, comp:5, cplx:1, trial:5, obs:5}},
  credit:{e:'💳', t:'Credit, loans and cards', pain:'Credit cards and quick loans confuse me', gain:'Stay debt-free', rogers:{adv:4, comp:3, cplx:4, trial:5, obs:2}},
  invest:{e:'📈', t:'Investing, inflation and pensions', pain:'I invest because of hype, or not at all', gain:'Make my savings grow', rogers:{adv:4, comp:3, cplx:3, trial:5, obs:4}},
  safety:{e:'🧯', t:'Emergencies and insurance', pain:'I have no money for emergencies', gain:'Stay calm when things break', rogers:{adv:5, comp:4, cplx:2, trial:5, obs:3}},
  scam:{e:'🕵️', t:'Scams and fraud', pain:'I could fall for a scam', gain:'Spot scams instantly', rogers:{adv:5, comp:5, cplx:1, trial:5, obs:4}},
  risk:{e:'🎲', t:'Gambling, luck and get-rich-quick', pain:'Get-rich-quick offers tempt me', gain:'Know when it is luck, not a plan', rogers:{adv:3, comp:4, cplx:2, trial:5, obs:5}},
};

const SEGMENTS = {
  student:{e:'🎒', t:'Student', user:'Student or young worker (18–26)', payer:'Nobody: free for the player',
    price:'€0, paid for by universities and employers (B2B2C)',
    jobs:['Survive the first salary and the first flat'], pains:['Money courses are boring','Learns from mistakes and TikTok'], gains:['Feel in control of money','Show friends how my life turned out'],
    channel:'TikTok creators, friends sharing their life stories',
    change:'A normal life: you decide whether to study or work at 18.'},
  university:{e:'🎓', t:'University', user:'First-year students', payer:'University student services',
    price:'Hypothesis: €2 per first-year student per year',
    jobs:['Prepare first-years for independent life','Support student wellbeing'], pains:['Money stress hurts studies and causes drop-outs','Workshops get low attendance'], gains:['Measurable wellbeing results','A modern orientation week'],
    channel:'Orientation week, student union, dorm offices',
    change:'Every new life starts as a first-year student in a dorm, with an orientation-pack banner.'},
  employer:{e:'🏢', t:'Employer', user:'New young hires', payer:'HR / onboarding budget',
    price:'Hypothesis: €3 per new hire, one-off',
    jobs:['Onboard young hires fast','Retain junior talent'], pains:['HR answers the same payslip questions again and again','Money-stressed juniors are less productive'], gains:['Fewer payroll questions','An employer brand that cares'],
    channel:'HR onboarding emails, the first-day welcome pack',
    change:'Every new life starts with a job offer and a payslip from the employer (UAB Pavyzdys, an invented company).'},
};

/* ---------- places & families ---------- */
const CITIES = {Vilnius:600, Kaunas:480, 'Klaipėda':450, 'Šiauliai':340, 'Panevėžys':350, 'Alytus':320, 'Utena':300};
const FAMILIES = {
  tight:{t:'Your family is always short of money', cash:150, e:'🪙'},
  normal:{t:'Your family gets by', cash:900, e:'💶'},
  comfy:{t:'Your family is comfortable', cash:3500, e:'💰'},
};
const NAMES = {
  m:['Lukas','Matas','Jonas','Dovydas','Nojus','Herkus','Kajus','Benas','Domas','Rokas'],
  f:['Gabija','Emilija','Austėja','Ugnė','Kamilė','Smiltė','Lėja','Ieva','Rugilė','Viltė'],
  x:['Alex','Robin','Kai','Sam','Ari','Noa','Jules','Riley','Eli','Sky'],
};

/* ---------- investments (invented names, parody of real ones) ----------
   mu = average yearly return, sd = how wild it is, rug = chance per year of a rug pull */
const ASSETS = {
  world:{n:'World Index Fund', e:'🌍', type:'Fund', mu:0.06, sd:0.15, d:'Thousands of companies in one fund. Boring, diversified, low fee.'},
  bonds:{n:'LT Savings Bonds', e:'🏛️', type:'Bonds', mu:0.028, sd:0.015, d:'Lending to the state. Low risk, low return.'},
  mapple:{n:'Mapple Inc.', e:'🍏', type:'Stock', mu:0.07, sd:0.28, d:'Phones and laptops. One company = more risk.'},
  teslo:{n:'Teslo Motors', e:'🚗', type:'Stock', mu:0.06, sd:0.55, d:'Electric cars. Huge swings both ways.'},
  gooble:{n:'Gooble', e:'🔎', type:'Stock', mu:0.07, sd:0.3, d:'Search and ads.'},
  amazin:{n:'Amazin', e:'📦', type:'Stock', mu:0.065, sd:0.32, d:'Online shopping and cloud.'},
  nvidio:{n:'Nvidio', e:'🎮', type:'Stock', mu:0.08, sd:0.5, d:'AI chips. Loved by hype, hit hard in crashes.'},
  baltel:{n:'Baltic Telecom', e:'📡', type:'Stock', mu:0.045, sd:0.18, d:'A steady local company paying dividends.'},
  pitcoin:{n:'Pitcoin', e:'🟠', type:'Crypto', mu:0.05, sd:0.75, d:'The oldest crypto. Can double or halve in a year.'},
  etherion:{n:'Etherion', e:'💠', type:'Crypto', mu:0.03, sd:0.85, d:'Smart-contract coin. Very volatile.'},
  solanno:{n:'Solanno', e:'🟣', type:'Crypto', mu:0.0, sd:1.0, d:'Fast and trendy. Wild swings.'},
  dogemoon:{n:'DogeMoon', e:'🐶', type:'Meme coin', mu:-0.1, sd:1.4, rug:0.25, d:'A joke coin. Could 10× or go to zero.'},
  peperocket:{n:'PepeRocket', e:'🐸', type:'Meme coin', mu:-0.15, sd:1.5, rug:0.35, d:'Pumped by influencers. Rug pulls are common.'},
  shibakoin:{n:'ShibaKoin', e:'🦊', type:'Meme coin', mu:-0.1, sd:1.3, rug:0.3, d:'"The next DogeMoon". Probably not.'},
  elonmars:{n:'ElonMars Token', e:'🚀', type:'Meme coin', mu:-0.2, sd:1.6, rug:0.45, d:'Anonymous creators, 90% held by 3 wallets. 🚩'},
};

/* ---------- wardrobe (branded = parody brands: expensive, +luck) ---------- */
const WARDROBE = [
  {id:'tee_white', slot:'shirt', n:'White T-shirt', c:'#F4F4F6', price:0, luck:0},
  {id:'tee_blue', slot:'shirt', n:'Blue T-shirt', c:'#4C7DFF', price:15, luck:0},
  {id:'hoodie_grey', slot:'shirt', n:'Grey hoodie', c:'#9AA0AE', price:35, luck:0},
  {id:'shirt_check', slot:'shirt', n:'Checked shirt', c:'#C0392B', price:30, luck:0},
  {id:'blouse_pink', slot:'shirt', n:'Pink top', c:'#FF8FB1', price:25, luck:0},
  {id:'suit_jacket', slot:'shirt', n:'Office blazer', c:'#2D3047', price:120, luck:0.2, note:'+10% chance at job interviews'},
  {id:'tommi', slot:'shirt', n:'Tommi Hilfingo polo', c:'#1F3A93', price:110, luck:0.2, brand:true},
  {id:'gucco', slot:'shirt', n:'Gucco logo shirt', c:'#0B6E4F', price:480, luck:0.6, brand:true},
  {id:'balenci', slot:'shirt', n:'Balenciago hoodie', c:'#111111', price:950, luck:1, brand:true},
  {id:'jeans', slot:'pants', n:'Blue jeans', c:'#3B5BA9', price:0, luck:0},
  {id:'joggers', slot:'pants', n:'Black joggers', c:'#2B2B2B', price:25, luck:0},
  {id:'chinos', slot:'pants', n:'Beige chinos', c:'#C8B08A', price:40, luck:0},
  {id:'skirt', slot:'pants', n:'Pleated skirt', c:'#7A4FB5', price:35, luck:0},
  {id:'adidos', slot:'pants', n:'Adidos track pants', c:'#1B1B3A', price:90, luck:0.2, brand:true},
  {id:'prado', slot:'pants', n:'Prado trousers', c:'#4A4A4A', price:620, luck:0.6, brand:true},
  {id:'sneakers', slot:'shoes', n:'Plain sneakers', c:'#FFFFFF', price:0, luck:0},
  {id:'boots', slot:'shoes', n:'Winter boots', c:'#6B4226', price:70, luck:0, note:'fewer winter colds'},
  {id:'nikey', slot:'shoes', n:'Nikey Air sneakers', c:'#E8E8E8', price:220, luck:0.4, brand:true},
  {id:'louie', slot:'shoes', n:'Louie Vuittan loafers', c:'#7B5B3A', price:890, luck:0.8, brand:true},
  {id:'none', slot:'acc', n:'No accessory', c:'transparent', price:0, luck:0},
  {id:'cap', slot:'acc', n:'Baseball cap', c:'#FF5A5F', price:20, luck:0},
  {id:'chain', slot:'acc', n:'Gold-look chain', c:'#FFC83D', price:60, luck:0.2},
  {id:'rolax', slot:'acc', n:'Rolax watch', c:'#D4AF37', price:8500, luck:1.6, brand:true},
  {id:'clover', slot:'acc', n:'Four-leaf clover pin', c:'#2ECC71', price:0, luck:0.6, reward:true, note:'streak reward only'},
];
const WBY = Object.fromEntries(WARDROBE.map(w => [w.id, w]));

/* ---------- jobs (gross €/month in 2026 money) ---------- */
const JOBS = [
  // part-time (students)
  ['Part-time café barista',720,'part'],['Part-time shop assistant',680,'part'],['Weekend courier',650,'part'],['Library assistant',600,'part'],['Tutor (maths)',800,'part'],['Event staff',620,'part'],['Student ambassador',560,'part'],['Pizza delivery',700,'part'],
  // basic
  ['Café barista',1153,'basic'],['Warehouse worker',1350,'basic'],['Courier',1400,'basic'],['Sales assistant',1250,'basic'],['Call-centre agent',1300,'basic'],['Hotel receptionist',1220,'basic'],['Cook',1450,'basic'],['Security guard',1200,'basic'],['Cashier',1160,'basic'],['Bus driver',1600,'basic'],['Construction worker',1700,'basic'],['Hairdresser',1300,'basic'],['Fitness trainer',1350,'basic'],['Car mechanic',1650,'basic'],['Electrician apprentice',1500,'basic'],['Truck driver',2000,'basic'],['Waiter',1180,'basic'],['Cleaner',1153,'basic'],['Factory operator',1450,'basic'],['Customer support (English)',1500,'basic'],['Delivery-app rider',1250,'basic'],['Social media helper',1300,'basic'],
  // degree
  ['Junior analyst',1850,'degree'],['Junior developer',2200,'degree'],['Marketing assistant',1600,'degree'],['Accountant',1750,'degree'],['Teacher',1500,'degree'],['Nurse',1550,'degree'],['HR specialist',1650,'degree'],['Data analyst',2100,'degree'],['UX designer',1950,'degree'],['Bank client advisor',1700,'degree'],['Logistics coordinator',1750,'degree'],['Lawyer assistant',1600,'degree'],['Civil engineer',2100,'degree'],['Physiotherapist',1700,'degree'],['QA tester',1800,'degree'],['Project coordinator',1800,'degree'],['Pharmacist',2000,'degree'],['Journalist',1400,'degree'],['Architect',1900,'degree'],['Financial controller',2300,'degree'],['Cybersecurity analyst',2500,'degree'],['Product manager',2600,'degree'],['Doctor (resident)',2300,'degree'],['Sales manager',2200,'degree'],['Translator',1500,'degree'],['Psychologist',1600,'degree'],['Economist',2000,'degree'],['Game developer',2300,'degree'],
];

/* ---------- yearly lessons + ABCD quiz ----------
   Right answer → better options in this year's decisions. Wrong → the best option is locked. */
const LESSONS = [
  {topic:'work', t:'Gross vs net', text:'Gross is the salary in your contract. Net is what reaches your account. In Lithuania (2026) about 19.5% of gross goes to Sodra and health insurance (PSD), then 20% income tax (GPM) is paid on the part above your tax-free amount (NPD).', q:'Your contract says €1,500 gross. Roughly what reaches your bank account?', o:['€1,500','About €1,020','About €1,350','About €750'], a:1},
  {topic:'work', t:'The tax-free amount (NPD)', text:'NPD is the part of your salary that is not taxed. At the minimum wage (€1,153 in 2026) it is €747. It gets smaller as you earn more: 747 − 0.49 × (gross − 1,153).', q:'What happens to your NPD when your salary goes up?', o:['It grows','It stays the same','It gets smaller','It disappears at once'], a:2},
  {topic:'work', t:'Envelope wages', text:'"Vokelis": part of your salary in cash, off the books. It feels like more money now, but you lose pension, sick pay, unemployment benefit and credit history, and it is illegal.', q:'Your boss offers €300 of your salary "in an envelope". What do you lose?', o:['Nothing, it is extra money','Pension, sick pay and benefit rights on that part','Only some tax','Your job contract'], a:1},
  {topic:'work', t:'Negotiate your salary', text:'Most employers expect some negotiation. Ask with facts: what others earn in that role, and what you bring. Small raises compound over your whole career.', q:'A 5% higher salary at 25 matters most because…', o:['It is only 5%','Future raises are a % of it, so it compounds','Taxes take all of it','It does not matter'], a:1},
  {topic:'work', t:'Side income and taxes', text:'Earning on the side (freelance, reselling, tutoring) is income. In Lithuania you register it as individual activity or a business certificate and pay tax. Hiding it can mean fines.', q:'You earn €3,000 a year tutoring. What should you do?', o:['Nothing, it is small','Register it and declare it','Ask for cash only','Only declare it if caught'], a:1},
  {topic:'home', t:'Rental red flags', text:'Red flags: "sign today", rent in cash with no receipt, vague deposit return, "utilities agreed later", no photos of existing damage. Read the contract and ask for last winter\'s bills.', q:'Which is a red flag?', o:['Rent paid by bank transfer','A photo list of existing damage','"Sign today, others want it"','30 days\' notice for both sides'], a:2},
  {topic:'home', t:'Rent vs buy', text:'Buying needs a down payment (often 15%+), and you pay interest, maintenance and insurance. Renting is flexible. Compare total monthly costs, not just the rent and the mortgage payment.', q:'What do you usually need first to buy a flat with a mortgage?', o:['Nothing','A down payment of about 15%','A credit card','A car'], a:1},
  {topic:'home', t:'Variable mortgages', text:'Most Lithuanian mortgages have a variable rate: a bank margin plus EURIBOR. When EURIBOR rises, your monthly payment rises too.', q:'EURIBOR goes up by 2%. Your variable-rate mortgage payment…', o:['Stays the same','Goes up','Goes down','Is cancelled'], a:1},
  {topic:'spend', t:'"Pay later" maths', text:'Always multiply: monthly payment × number of months. €58 × 12 = €696 for a €600 phone. Several small plans stack up into one big monthly bill.', q:'€45 a month for 12 months for a €450 item. The extra cost is…', o:['€0','€45','€90','€540'], a:2},
  {topic:'spend', t:'Subscriptions creep', text:'€9 here, €12 there. Six subscriptions can be €60+ a month, which is €720 a year. Check them every few months and cancel the ones you do not use.', q:'Six subscriptions of €10 a month cost per year…', o:['€60','€120','€600','€720'], a:3},
  {topic:'spend', t:'Lifestyle creep', text:'When income rises, spending quietly rises too. Decide in advance: when you get a raise, save at least half of it.', q:'You get a €200 net raise. A smart default is…', o:['Spend all of it','Save or invest at least half','Take a loan against it','Quit saving'], a:1},
  {topic:'spend', t:'The 24-hour rule', text:'For anything non-essential over ~€50, wait 24 hours. Many "must-have" urges disappear. Sales ("−70% today only!") are designed to stop you thinking.', q:'"−70% only today!" is mainly designed to…', o:['Help you save','Create urgency so you buy without thinking','Clear old stock for free','Give you a gift'], a:1},
  {topic:'credit', t:'Credit card minimums', text:'Paying only the minimum (3% of the balance) on €1,000 at 20% takes over 8 years and costs ~€838 in interest. Paying €100 a month clears it in a year for ~€103.', q:'Paying only the minimum on a credit card is…', o:['The cheapest way','Very expensive over time','Required by law','Interest-free'], a:1},
  {topic:'credit', t:'BVKKMN (APR)', text:'BVKKMN is the annual percentage rate in Lithuania: the full yearly cost of a loan including fees. Always compare it. A "0% first loan" can become 60%+ on the next one.', q:'To compare two loans you should look at…', o:['The monthly payment only','The BVKKMN / APR and the total cost','The app design','How fast the money arrives'], a:1},
  {topic:'credit', t:'Credit history', text:'Late payments get recorded (for example by credit bureaus such as Creditinfo). A bad history means higher interest or "no" later, for a mortgage, a phone contract or even a rental.', q:'Missing loan payments can later…', o:['Improve your score','Make mortgages harder or more expensive','Have no effect','Reduce your taxes'], a:1},
  {topic:'credit', t:'Never be a guarantor lightly', text:'If you guarantee a friend\'s loan and they stop paying, YOU must pay. Only guarantee an amount you could afford to lose.', q:'You guarantee a friend\'s €5,000 loan and they stop paying. Who pays?', o:['The bank forgets it','You do','Nobody','The state'], a:1},
  {topic:'credit', t:'Pay the most expensive debt first', text:'With extra money, pay off the debt with the highest interest first (the avalanche method). Paying off a 20% debt is a guaranteed 20% return.', q:'You have a 4% mortgage and a 22% credit card. Extra money should go to…', o:['The mortgage','The credit card','Split evenly','Neither'], a:1},
  {topic:'invest', t:'Inflation', text:'Inflation means each euro buys less. In 2022 prices in Lithuania rose about 19% in one year (Eurostat). Money at 0% loses value every year.', q:'Your savings earn 2%, inflation is 5%. Your real return is…', o:['+7%','+2%','−3%','0%'], a:2},
  {topic:'invest', t:'Compound growth', text:'Returns earn their own returns. €100 a month at ~6% for 30 years grows to about €100,000, while you only put in €36,000. Time matters more than timing.', q:'Who usually ends up with more: starting at 25 or at 35, with the same monthly amount?', o:['Starting at 35','Starting at 25','The same','Nobody knows'], a:1},
  {topic:'invest', t:'Diversification', text:'Do not put all your eggs in one basket. A fund with thousands of companies is far less risky than one stock or one coin.', q:'Which is the most diversified?', o:['One tech stock','One meme coin','A world index fund','Your friend\'s startup'], a:2},
  {topic:'invest', t:'Risk and return', text:'Higher possible return always means higher risk. Investments can and do lose money, sometimes for years. Only invest money you will not need soon.', q:'An investment "guarantees 20% a month". This is most likely…', o:['A great deal','A scam','A savings account','A government bond'], a:1},
  {topic:'invest', t:'Fees matter', text:'A 2% yearly fee vs 0.2% sounds small, but over 20 years it can eat ~20% of your final pot. Prefer low-cost index funds.', q:'Two identical funds: 0.2% fee vs 2% fee. Long-term you prefer…', o:['2%: more expensive means better','0.2%','No difference','The one with the nicer website'], a:1},
  {topic:'invest', t:'Crashes happen', text:'Markets fall 20–40% every few years. People who panic-sell lock in the loss. Long-term investors who wait usually recover.', q:'Your fund dropped 30% in a crash. For long-term money the textbook move is…', o:['Panic-sell everything','Stay invested or keep buying regularly','Borrow to buy crypto','Stop paying bills'], a:1},
  {topic:'invest', t:'Meme coins and rug pulls', text:'A rug pull is when a coin\'s creators sell everything and vanish; the price goes to ~0. Red flags: anonymous team, huge promises, few wallets own most coins, influencer hype.', q:'Which is a rug-pull red flag?', o:['A known regulated company','3 anonymous wallets own 90% of the coin','Low fees','A long track record'], a:1},
  {topic:'invest', t:'Pensions: 2nd and 3rd pillar', text:'2nd pillar: part of your salary goes to a pension fund, with a state top-up. 3rd pillar: voluntary savings; in Lithuania contributions can reduce your income tax (within limits). Starting early is powerful.', q:'Why join a pension fund early?', o:['More years of compound growth','It is mandatory to stop','It lowers your salary forever','No reason'], a:0},
  {topic:'safety', t:'Emergency fund', text:'Keep 3–6 months of expenses in a savings account. Phones break, teeth hurt, jobs end. Without a buffer, every surprise becomes expensive debt.', q:'A good emergency fund is about…', o:['One week of expenses','3–6 months of expenses','10 years of salary','Nothing; use credit'], a:1},
  {topic:'safety', t:'Insurance basics', text:'Insurance turns a big unpredictable loss into a small predictable cost. Car civil liability (TPVCA) is mandatory in Lithuania. Home and travel insurance are cheap compared to what they cover.', q:'Insurance is most useful for…', o:['Small costs you can easily pay','Big losses you could not afford','Making money','Avoiding taxes'], a:1},
  {topic:'safety', t:'Fix small problems early', text:'Ignored problems grow: a small tooth filling becomes a root canal, a leaking pipe becomes a flooded floor, a broken phone becomes a missed job call.', q:'A €100 repair ignored for a year usually…', o:['Disappears','Costs the same','Becomes more expensive','Becomes free'], a:2},
  {topic:'safety', t:'Health is wealth', text:'Sleep, movement and food are free or cheap "investments". Poor health costs money: sick days, medicines, lower income. Motivation fades, so build habits, not just goals.', q:'What keeps you going to the gym when motivation drops?', o:['A habit and a routine','Buying expensive clothes','Hoping','Paying for a year and never going'], a:0},
  {topic:'scam', t:'Phishing SMS and emails', text:'Banks and VMI never ask you to log in through a link in an SMS. Open the app yourself or call the number on your card. Urgency ("1 hour left!") is a scam signal.', q:'An SMS says your bank account is blocked: "log in here within 1 hour". You…', o:['Click quickly','Open the bank app yourself or call the bank','Reply with your PIN','Forward it to friends'], a:1},
  {topic:'scam', t:'Too good to be true', text:'Guaranteed high returns, secret methods, "only today", celebrity endorsements and pressure to bring friends are classic investment-scam signs.', q:'Which promise is a scam sign?', o:['"Past returns do not guarantee future returns"','"Guaranteed 10% a week, tell your friends!"','"Fees: 0.2%"','"Regulated by the central bank"'], a:1},
  {topic:'scam', t:'Marketplace scams', text:'Fake buyers send "payment links" that steal your card details. Fake sellers ask for prepayment and disappear. Meet in person or use the platform\'s safe payment.', q:'A buyer sends you a link "to receive the money". You…', o:['Enter your card details','Refuse and use the platform\'s payment or cash in person','Send them your PIN','Pay a fee first'], a:1},
  {topic:'scam', t:'Job scams', text:'Real employers never ask you to pay for training, equipment or "registration". "Earn €200 a day liking videos" is a task scam.', q:'A job asks you to pay €150 for "starter training". It is probably…', o:['A great opportunity','A scam','Normal in Lithuania','A tax'], a:1},
  {topic:'risk', t:'The house always wins', text:'Casinos and betting sites are designed so that on average you lose. Roulette gives the house ~2.7%. Over many bets, small edges add up to big losses.', q:'Over many bets, a typical gambler…', o:['Wins','Breaks even','Loses money','Gets rich'], a:2},
  {topic:'risk', t:'Expected value', text:'Expected value = what you win on average. A €2 lottery ticket might return €1 on average: you lose €1 every time, on average. €2 a week is €104 a year.', q:'A bet where you lose on average has an expected value that is…', o:['Positive','Zero','Negative','Infinite'], a:2},
  {topic:'risk', t:'Get-rich-quick schemes', text:'MLM, "forex mentors", dropshipping gurus and trading bots mostly make money for the seller of the course. Most participants lose money.', q:'Who usually earns most in an MLM?', o:['New members','The people at the top','Customers','The state'], a:1},
  {topic:'risk', t:'Luck vs skill', text:'One lucky win does not prove a strategy. People remember the wins and forget the losses (survivorship bias). Judge decisions by the process, not one outcome.', q:'Your friend won €2,000 on a meme coin. This proves…', o:['Meme coins are a good strategy','Nothing: one outcome can be luck','You should go all-in','Crypto always goes up'], a:1},
  {topic:'spend', t:'Needs vs wants', text:'Needs: housing, food, transport, health. Wants: the rest. A simple budget: about 50% needs, 30% wants, 20% saving and debt repayment.', q:'In the 50/30/20 budget, the 20% is for…', o:['Fun','Rent','Saving and paying off debt','Taxes'], a:2},
  {topic:'work', t:'Sick leave and Sodra', text:'When you are sick with a contract, you get sick pay (the first days from your employer, then from Sodra). With envelope wages or no contract, you get much less or nothing.', q:'Who usually pays your sick pay after the first days?', o:['Nobody','Sodra','Your friends','Your bank'], a:1},
  {topic:'safety', t:'Travel insurance and the EHIC card', text:'In the EU, the free European Health Insurance Card (EHIC) covers necessary state healthcare. Outside the EU, a hospital visit can cost thousands without travel insurance.', q:'Before a trip to the USA you should…', o:['Hope nothing happens','Buy travel insurance','Take only cash','Cancel your bank card'], a:1},
];
