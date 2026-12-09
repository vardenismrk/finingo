/* FinLife · scenarios. Every scenario is a real-life money decision.
   Money in {€N} is written in 2026 euros and scaled by inflation in the game.
   c(label, good, why, effects, extra)
   effects: $ cash · h happiness · hp health · d discipline · iq Money IQ · lk luck · sav savings
            debt:[name, amount, yearlyRate, months] · later:[scenarioId, minYears, maxYears] · flag · sal (salary ×) · lose (job) · inv:[asset, amount] · pen (pension)
   extra: need (money needed) · p (chance it works) + fail:{fx, why} · best (locked if quiz wrong) · bonus (only if quiz right) · req(L) */
const SC = [];
const c = (t, good, why, fx = {}, x = {}) => Object.assign({t, good, why, fx}, x);
function sc(id, cat, topic, ages, title, text, choices, x = {}){ SC.push(Object.assign({id, cat, topic, min:ages[0], max:ages[1], title, text, choices}, x)); }
const hasJob = L => !!L.job, noJob = L => !L.job && !L.student && !L.retired, renting = L => L.housing === 'flat' || L.housing === 'room', owns = L => L.housing === 'own', hasCar = L => L.car, hasDebt = L => L.debts.length > 0;

/* ===================== 1. THINGS BREAK (emergency fund practice) ===================== */
const BROKE = [
  ['phone_screen','📱','Cracked phone screen','You dropped your phone. The screen is a spiderweb and the touch half-works.',180,'cq_phone',18],
  ['phone_dead','📱','Phone won\'t turn on','Your phone died after falling in a puddle.',450,'cq_phone',18],
  ['laptop_dead','💻','Laptop died','Your laptop shows a black screen. You need it for work or study.',700,'cq_laptop',18],
  ['laptop_battery','🔋','Laptop battery swelling','Your laptop battery is bulging. It\'s a fire risk.',140,'cq_battery',18],
  ['tooth','🦷','Toothache','A tooth hurts when you drink something cold. The dentist says: a filling now.',90,'cq_tooth',18],
  ['tooth_crown','🦷','Broken tooth','You bit something hard. You need a crown.',650,'cq_tooth',25],
  ['glasses','👓','Broken glasses','You sat on your glasses. Everything is blurry.',220,'cq_glasses',20],
  ['boots','🥾','Boots falling apart','Your winter boots leak. It\'s −10°C outside.',90,'cq_boots',18],
  ['bike','🚲','Bike stolen','Your bike was stolen from outside the shop. You use it to get to work.',300,'cq_bike',18],
  ['car_brakes','🛞','Car brakes squeaking','Your car\'s brakes are grinding. The mechanic says they must be replaced.',380,'cq_brakes',20,hasCar],
  ['car_tires','❄️','Winter tyres needed','Winter is coming and your car still has worn summer tyres.',420,'cq_tires',20,hasCar],
  ['car_engine','🚗','Check-engine light','The check-engine light is on. Diagnosis: €900 repair.',900,'cq_engine',20,hasCar],
  ['washer','🧺','Washing machine broke','The washing machine leaks and stops mid-cycle.',380,'cq_washer',21,L => L.housing !== 'parents' && L.housing !== 'dorm'],
  ['fridge','🧊','Fridge stopped cooling','Your fridge is warm. The food is going off.',450,'cq_fridge',21,L => L.housing !== 'parents' && L.housing !== 'dorm'],
  ['boiler','🔥','Boiler broke in winter','No hot water and no heating in January.',1200,'cq_boiler',25,owns],
  ['roof','🏚️','Roof leak','Water is dripping from the ceiling during rain.',1800,'cq_roof',25,owns],
  ['pipe','🚿','Leaking pipe','A pipe under the sink is leaking slowly.',150,'cq_pipe',21,L => L.housing !== 'parents' && L.housing !== 'dorm'],
  ['headphones','🎧','Headphones broke','Your noise-cancelling headphones broke. You use them every day on the bus.',200,'cq_none',18],
  ['tv','📺','TV died','The TV in your living room stopped working.',400,'cq_none',22],
  ['vet','🐶','Your pet is sick','Your dog ate something bad. The vet bill:',600,'cq_vet',22,L => L.pet],
  ['knee','🦵','Knee injury','You twisted your knee playing football. Physiotherapy is recommended.',350,'cq_knee',18],
  ['eyes','👁️','Eye infection','Your eye is red and painful. A private clinic can see you today.',120,'cq_eyes',18],
  ['scooter','🛴','E-scooter broke','Your e-scooter\'s motor stopped working.',250,'cq_none',18],
  ['coat','🧥','Winter coat torn','Your only winter coat ripped on a fence.',150,'cq_boots',18],
  ['mattress','🛏️','Back pain from an old mattress','Your mattress is so old your back hurts every morning.',300,'cq_back',22],
  ['wisdom','🦷','Wisdom tooth','A wisdom tooth is coming in sideways. It needs to be removed.',250,'cq_tooth',18],
  ['oven','🍳','Oven broke','The oven stopped heating.',350,'cq_none',24,L => L.housing === 'own' || renting(L)],
  ['phone_battery','🔋','Phone battery dies by noon','Your phone battery lasts 3 hours. You keep missing calls.',70,'cq_phone',18],
  ['phone_water','💧','Phone fell in the toilet','Rice did not help. The phone is dead.',380,'cq_phone',18],
  ['phone_stolen','🕵️','Phone stolen on the bus','Someone took your phone from your pocket on a crowded bus.',420,'cq_phone',18],
  ['laptop_keys','⌨️','Laptop keyboard broke','Coffee on the keyboard. Half the keys don\'t work.',160,'cq_laptop',18],
  ['laptop_screen','💻','Laptop screen cracked','The laptop slipped off the table. The screen has a black stripe.',260,'cq_laptop',18],
  ['laptop_virus','🦠','Laptop full of malware','Pop-ups everywhere and the laptop is painfully slow.',90,'cq_laptop',18],
  ['headphones','🎧','Headphones broke','Your noise-cancelling headphones stopped charging.',120,'cq_none',18],
  ['jacket_winter','🧥','Winter jacket ripped','The zip broke and the lining is torn. It\'s −15°C outside.',140,'cq_boots',18],
  ['bike_chain','🚲','Bike chain snapped','Your bike chain broke on the way to work.',45,'cq_bike',18],
  ['scooter','🛴','E-scooter stopped working','Your electric scooter won\'t charge.',230,'cq_none',18],
  ['car_battery','🚗','Car won\'t start','The car battery is dead on a frozen morning.',150,'cq_engine',20,L => L.car],
  ['car_windscreen','🚗','Cracked windscreen','A stone hit the windscreen on the highway. The crack is growing.',380,'cq_brakes',20,L => L.car],
  ['car_accident_small','🚗','Small parking accident','You scratched another car while parking. No insurance claim yet.',600,'cq_noinsurance',20,L => L.car],
  ['dishwasher','🍽️','Dishwasher leaks','Water under the dishwasher again.',300,'cq_pipe',24,L => L.housing === 'own' || renting(L)],
  ['heater','🔥','Electric heater broke','Your room is freezing and the heater is dead.',90,'cq_boiler',18],
  ['tv','📺','TV died','The TV turns on but shows nothing.',400,'cq_none',22],
  ['mattress','🛏️','Mattress gave up','A spring is poking your back every night.',350,'cq_back',22],
  ['cat_sick','🐱','Your pet is ill','Your pet stopped eating. The vet visit and tests cost money.',260,'cq_vet',20,L => L.pet],
  ['wisdom_tooth','🦷','Wisdom tooth','Your wisdom tooth needs to come out.',280,'cq_tooth',18],
  ['eye_test','👁️','Blurry vision','Screens are blurry. You need new glasses.',190,'cq_eyes',25],
  ['knee_pain','🦵','Knee pain','Your knee hurts after running. Physiotherapy is recommended.',240,'cq_knee',25],
  ['back_pain','🪑','Back pain','Hours at the desk: your back hurts every day. A physio and a better chair would help.',300,'cq_back',25],
  ['fridge_noise','🧊','Fridge stopped cooling','Your food is getting warm.',450,'cq_fridge',22,L => L.housing !== 'dorm'],
  ['washer_drum','🧺','Washing machine drum broke','The washing machine is making a horrible noise.',320,'cq_washer',22,L => L.housing !== 'dorm'],
];
for (const [id, e, title, text, cost, cq, min, cond] of BROKE){
  sc(id, 'broke', 'safety', [min, 85], `${e} ${title}`, `${text} Cost to fix: <b>{€${cost}}</b>.`, [
    c(`Pay from my emergency fund ({€${cost}})`, true, 'This is exactly what an emergency fund is for: no interest, no stress, problem solved.', {$:-cost, iq:1}, {need:cost, best:true}),
    c('Pay in 6 "interest-free" instalments', false, 'Instalment plans often hide fees (~10–15% extra) and add another monthly bill. Fine once, dangerous when they stack up.', {debt:[title + ' instalments', cost * 1.12, 0, 6]}),
    c('Take a quick loan (BVKKMN 55%)', false, 'A 55% yearly rate makes a small repair expensive. Without an emergency fund, every surprise becomes debt.', {debt:['Quick loan: ' + title.toLowerCase(), cost, 0.55, 18]}),
    c(cq === 'cq_none' ? 'Live without it for now' : 'Ignore it for now', cq === 'cq_none', cq === 'cq_none' ? 'It\'s a want, not a need. Skipping it is a fine choice.' : 'Ignored problems usually come back bigger and more expensive later.', cq === 'cq_none' ? {h:-3} : {h:-2, later:[cq, 1, 2]}),
    c(`Fix it myself with a video tutorial (~{€${Math.round(cost * 0.3)}})`, true, 'Smart if it works: you save most of the cost and learn a skill. If it fails, you pay the full price anyway.', {$:-cost * 0.3, iq:2}, {bonus:true, p:0.6, fail:{fx:{$:-cost, h:-3}, why:'The DIY repair failed and you had to pay a professional anyway.'}}),
  ], {cond, w:3});
}
/* delayed consequences of ignoring things */
const CQ = [
  ['cq_phone','📵','Missed the call','Your broken phone didn\'t ring. A company called twice for a job interview and gave the job to someone else.',{sal:0.97, h:-6}, 'A €200 repair would have cost less than the opportunity you missed.'],
  ['cq_laptop','💻','Deadline missed','Without a working laptop you missed an important deadline. You lost a bonus and your boss is not happy.',{$:-400, h:-5}, 'Tools you need for work are needs, not wants. Budget for them.'],
  ['cq_battery','🔥','Laptop fire','The swollen battery overheated and burned your desk and charger. Now you need a new laptop AND a desk.',{$:-900, h:-8, hp:-2}, 'Safety problems should never be ignored: the small fix was €140.'],
  ['cq_tooth','🦷','Tooth infection','The ignored tooth got infected. Now it\'s a root canal and a crown, and a lot of pain.',{$:-1100, hp:-12, h:-8}, 'Dental problems grow fast. A €90 filling became a €1,100 treatment.'],
  ['cq_glasses','🤕','Headaches','Months without proper glasses gave you headaches and you tripped on the stairs.',{hp:-8, $:-150}, 'Health basics are needs. Skipping them costs more later.'],
  ['cq_boots','🤧','Bad flu','Wet feet all winter: you caught a bad flu and missed a week of work.',{hp:-10, $:-200}, 'Cheap prevention (warm boots) beats expensive cures.'],
  ['cq_bike','🚕','Taxi costs','Without a bike you took taxis and scooters all year.',{$:-450}, 'Replacing a €300 bike was cheaper than a year of taxis.'],
  ['cq_brakes','💥','Small crash','Your worn brakes failed at a crossing. Nobody was hurt, but the repair and insurance excess cost a lot.',{$:-1800, hp:-6, h:-10}, 'Car safety repairs are never optional.'],
  ['cq_tires','🚔','Fine and a slide','The police fined you for driving on summer tyres in winter, after you slid into a snowbank.',{$:-450, h:-5}, 'Winter tyres are mandatory in Lithuania in the cold season.'],
  ['cq_engine','🛠️','Engine damage','The ignored engine warning turned into a broken engine.',{$:-3200, h:-10}, 'A €900 fix became €3,200 because it was ignored.'],
  ['cq_washer','🧺','Laundromat bills','A year of laundromats added up.',{$:-420, h:-3}, 'Recurring small costs can exceed the price of fixing the thing.'],
  ['cq_fridge','🍔','Takeaway year','Without a fridge you ordered food all the time.',{$:-900, hp:-4}, 'One €450 fix vs a year of takeaways.'],
  ['cq_boiler','🥶','Frozen pipes','Without heating, the pipes froze and burst.',{$:-4000, hp:-6, h:-12}, 'Home owners need a repair buffer: plan ~1% of the home value a year.'],
  ['cq_roof','🍄','Mould','The roof leak caused mould. Now the ceiling and walls need renovation and you keep coughing.',{$:-6000, hp:-10}, 'Water damage multiplies fast.'],
  ['cq_pipe','🌊','Flooded the neighbours','The slow leak became a flood into the flat below. You pay for their ceiling.',{$:-2500, h:-10}, 'A €150 plumber visit would have prevented this. Home insurance helps too.'],
  ['cq_vet','🐾','Emergency vet','Your pet got much worse. Emergency surgery was needed.',{$:-1800, h:-12}, 'Pets are a financial commitment. Pet insurance or a buffer helps.'],
  ['cq_knee','🦵','Chronic knee pain','Without physio, the knee never healed properly.',{hp:-12, d:-10}, 'Fixing health problems early protects your ability to work.'],
  ['cq_eyes','👁️','Worse infection','The eye infection spread and needed stronger treatment.',{$:-300, hp:-8}, 'Cheap early treatment beats expensive late treatment.'],
  ['cq_back','🧍','Back problems','Your back pain got worse. Massages and physio add up.',{$:-600, hp:-8}, 'Sleep is health. A €300 mattress would have paid for itself.'],
  ['cq_card_missed','📉','Credit history damaged','Your missed card payments were recorded. A bank refused you a loan and a phone contract needed a big deposit.',{h:-8, $:-300, flag:'badCredit'}, 'Late payments follow you for years.'],
  ['cq_guarantor','⚖️','The loan you guaranteed','Your friend stopped paying the loan you guaranteed. The bank wants the money from YOU.',{debt:['Guaranteed loan (friend)', 4000, 0.09, 36], h:-15}, 'A guarantor is fully responsible. Only guarantee what you could afford to lose.'],
  ['cq_envelope','🧾','No benefits','You got sick, but because most of your salary was paid "in an envelope", Sodra paid you almost nothing.',{$:-900, h:-8}, 'Official salary = sick pay, unemployment benefit and pension rights.'],
  ['cq_vmi','🏛️','Letter from VMI','The tax office (VMI) found the side income you never declared. Tax + fine + interest.',{$:-1600, h:-10}, 'Declare side income. Fines cost more than the tax.'],
  ['cq_gambling','🎰','Gambling habit','The "fun" bets became a habit. You chased losses for months.',{$:-2500, h:-15, d:-10}, 'Gambling is designed to be addictive. Lithuania lets you self-exclude from gambling sites.'],
  ['cq_noinsurance','🏥','Hospital bill abroad','You got sick on holiday outside the EU without travel insurance.',{$:-3500, hp:-5, h:-10}, 'Travel insurance costs ~€20–40. A hospital abroad can cost thousands.'],
  ['cq_subs','💸','Subscription audit','You finally checked your bank statement: €70 a month went to subscriptions you forgot about.',{$:-840, iq:3}, 'Check your subscriptions every few months.'],
  ['cq_scam_data','🪪','Identity misuse','The details you gave a scammer were used to take a quick loan in your name.',{debt:['Fraud loan (disputing)', 1200, 0.3, 12], h:-12}, 'Never share ID, card or login details. Report fraud to the bank and police immediately.'],
  ['cq_lease_car','🚗','Car worth less than the loan','You want to sell the leased car, but it\'s worth less than what you still owe.',{h:-6, $:-1500}, 'Cars lose value fast; loans don\'t.'],
  ['cq_no_contract','📄','No contract, no rights','Your boss fired you without notice, and without a written contract you had no protection.',{lose:true, h:-12}, 'Always get a written employment contract.'],
  ['cq_deposit_lost','🏠','Deposit not returned','When you moved out, the landlord kept your whole deposit, blaming "damage" that was already there.',{$:-600, h:-8}, 'A signed photo list of damage at move-in protects your deposit.'],
];
for (const [id, e, title, text, fx, why] of CQ){
  sc(id, 'conseq', id === 'cq_card_missed' || id === 'cq_guarantor' ? 'credit' : id === 'cq_envelope' || id === 'cq_vmi' || id === 'cq_no_contract' ? 'work' : id === 'cq_gambling' ? 'risk' : id === 'cq_scam_data' ? 'scam' : id === 'cq_deposit_lost' ? 'home' : 'safety',
    [18, 99], `${e} ${title}`, text, [c('😣 Deal with it', false, why, fx)], {w:0, conseq:true});
}

/* ===================== 2. SCAMS ===================== */
const SCAMS = [
  ['scam_bank','🏦','SMS from "your bank"','"Your account is BLOCKED. Log in within 1 hour: bank-lt-secure.co/login"','Click and log in quickly','Open the bank app myself / call the bank',1500,'Banks never send login links by SMS. Urgency is the scammer\'s main tool.'],
  ['scam_parcel','📦','Parcel delivery fee','"Your parcel is waiting. Pay the €1.99 customs fee here." You did order something last week…','Pay the €1.99 with my card','Check the order in the real shop\'s app',900,'The tiny fee is bait: the page steals your card details and empties the card.'],
  ['scam_vmi','🏛️','Tax refund email','An email from "VMI": "You have a €312 tax refund. Enter your bank login to receive it."','Enter my bank login','Check in the real VMI system (EDS) myself',1200,'The tax office never asks for bank logins by email.'],
  ['scam_buyer','🛍️','Marketplace "buyer"','You\'re selling a jacket online. A buyer says: "I paid via courier service, click the link to receive the money."','Click and enter my card details','Only accept cash in person or the platform\'s payment',800,'You never need to enter card details to RECEIVE money.'],
  ['scam_job_fee','🧑‍💻','Dream remote job','"Remote assistant, €2,500/month, no experience!" They just need €150 for "starter training".','Pay the €150','Search the company, refuse to pay',150,'Real employers don\'t charge you to work.'],
  ['scam_tasks','👍','"Earn by liking videos"','A WhatsApp message: "Earn €200 a day by liking videos!" Day 1 they pay you €10. Now they want a €300 "VIP deposit".','Pay the €300 deposit','Block and report',300,'Task scams pay small amounts first to build trust, then take big deposits.'],
  ['scam_romance','💔','Online love','Someone lovely you met online for 2 months needs €1,000 for a plane ticket to visit you.','Send the money','Suggest a video call first and don\'t send money',1000,'Romance scams build trust for months. Never send money to someone you haven\'t met.'],
  ['scam_relative','📞','"Mum, it\'s me"','A message from an unknown number: "Hi, it\'s me, I lost my phone. Can you send €400 urgently?"','Send €400','Call the person on their real number',400,'Always verify by calling the known number.'],
  ['scam_police','👮','Call from the "police"','"This is the police. Your account is used by criminals. Move your money to a safe account now."','Move my savings','Hang up and call 112 / the bank',3000,'The police never ask you to move money. "Safe account" = the scammer\'s account.'],
  ['scam_celeb','🎭','Celebrity investment ad','A video of a famous Lithuanian TV host: "I made €40,000 with this AI trading platform!"','Invest €500','Ignore: it\'s a deepfake ad',500,'Deepfake celebrity ads are a common investment scam.'],
  ['scam_telegram','📈','Telegram "signals" group','A trading group shows screenshots of huge profits. Join VIP for €250 and "copy our trades".','Join VIP','Leave the group',250,'Screenshots are easy to fake. They make money from VIP fees, not trading.'],
  ['scam_recovery','🧲','"Crypto recovery service"','After a loss, a "recovery expert" offers to get your money back for a €600 fee.','Pay the fee','Report to the police instead',600,'Recovery scams target people who were already scammed.'],
  ['scam_rental','🏠','Too-cheap flat','A great flat in the centre for half the normal rent. The owner is "abroad" and wants the deposit before any viewing.','Send the deposit','Only pay after a viewing and a contract',700,'Never pay a deposit for a flat you haven\'t seen with a contract.'],
  ['scam_qr','🅿️','Parking QR code','A QR sticker on the parking machine says "Pay by phone".','Scan and pay','Use the official parking app',250,'Fake QR stickers lead to card-stealing sites.'],
  ['scam_techsupport','🖥️','Pop-up: "Virus detected!"','A loud pop-up says your computer is infected. Call "Microsoft support" now.','Call and let them connect','Close the browser and ignore it',450,'Real companies don\'t warn you through pop-ups with phone numbers.'],
  ['scam_giftcard','🎁','Message from "the boss"','A message from your "boss": "I\'m in a meeting, buy 5 gift cards (€100 each) for clients and send me the codes."','Buy the gift cards','Call the boss to check',500,'Gift-card requests are a classic CEO scam.'],
  ['scam_lottery','🏆','"You won!"','"Congratulations! You won an iPhone. Pay €9.99 shipping."','Pay the shipping','Ignore: I didn\'t enter any lottery',350,'You can\'t win a lottery you never entered.'],
  ['scam_charity','🙏','Charity collector','After a disaster, a website asks for donations by crypto only.','Donate €100 in crypto','Donate through a known charity',100,'Only give to registered charities. Crypto-only donations are a red flag.'],
  ['scam_mlm','💄','"Be your own boss"','An old classmate invites you to sell beauty products. Starter kit €400, recruit 3 friends to earn.','Buy the starter kit','Politely decline',400,'In most MLMs, most people lose money. Recruitment pays more than products.'],
  ['scam_ticket','🎟️','Concert tickets resale','Sold-out concert! A stranger on Facebook sells 2 tickets for €160 via bank transfer.','Transfer €160','Only buy on the official resale platform',160,'Fake tickets via bank transfer are common and can\'t be refunded.'],
  ['scam_booking','🏨','Hotel "payment issue"','A message in your booking app: "Your card failed. Re-enter it here within 12h or lose your booking."','Re-enter my card','Contact the hotel through the official site',600,'Scammers hack hotel accounts and message guests.'],
  ['scam_sim','📶','Your phone has no signal','Your phone suddenly has no signal and you get an email that your bank password was changed.','Wait and see tomorrow','Call the mobile operator and bank immediately',2000,'SIM-swap fraud: act fast and block accounts.'],
  ['scam_fakeshop','👟','Sneakers −80%','An Instagram shop sells Nikey Airs for €45 instead of €220.','Order them','Check reviews and the company register first',45,'Too-good prices + new shop + no reviews = fake shop.'],
  ['scam_loanfee','💶','Loan approval fee','You applied for a loan online. "Approved! Pay a €99 insurance fee first."','Pay the €99','Refuse: real lenders deduct fees, not ask first',99,'Upfront-fee loan scams target people who need money.'],
  ['scam_investment_friend','🤝','Friend\'s "guaranteed" fund','A friend says his uncle\'s fund pays 5% a MONTH, guaranteed. "Everyone in our village is in."','Invest €2,000','Decline: guaranteed high returns = scam',2000,'"Guaranteed" + very high returns + growth through friends = Ponzi scheme.'],
  ['scam_crypto_wallet','👛','Wallet "verification"','"Your crypto wallet needs verification. Enter your 12 recovery words."','Enter the 12 words','Never share recovery words',1500,'Anyone with your recovery words owns your crypto.'],
  ['scam_inherit','✉️','Foreign inheritance','An email from a lawyer: a distant relative left you €2 million. Just pay €500 in legal fees.','Pay the fees','Delete it',500,'Classic advance-fee fraud.'],
  ['scam_qr','🅿️','QR code on a parking meter','A sticker on the parking meter says "Pay by QR". The page asks for your card.','Scan and pay with my card','Pay in the official parking app',400,'Fake QR stickers on meters lead to card-stealing pages.'],
  ['scam_grandparent','👵','"Grandma, it\'s me"','Your grandma calls: a "police officer" says you were in an accident and need €3,000 bail. She asks you to confirm.','Tell her to pay quickly','Tell her to hang up and call you or the police directly',3000,'The "relative in trouble" scam targets older people. Always call back on a known number.'],
  ['scam_crypto_romance','💘','Online match talks crypto','Your new online match is lovely and suggests a "guaranteed" crypto platform where they made €40k.','Deposit €1,000 to try','Stop talking about money with them, report the profile',1000,'Romance-investment scams ("pig butchering") build trust for weeks before asking for money.'],
  ['scam_ticket','🎫','Cheap concert tickets','Sold-out concert. Someone on social media sells tickets for €60, bank transfer only.','Transfer the €60','Buy only via official resale',60,'Bank transfers to strangers can\'t be reversed. Use platforms with buyer protection.'],
  ['scam_rent','🏠','Flat that is too good','A great flat in {city} at half the price. The "owner" is abroad and wants a deposit before a viewing.','Send the deposit','Refuse: no viewing, no money',800,'Never pay for a flat you haven\'t seen with a real contract.'],
  ['scam_ai_voice','🤖','Boss calls with an urgent request','Your boss calls (voice sounds right!) asking you to buy €500 of gift cards for a client today.','Buy the gift cards','Hang up and message the boss on the work chat',500,'AI voice cloning makes fake calls sound real. Gift cards are a classic scam payment.'],
  ['scam_inheritance','📜','Inheritance from a stranger','An email says a distant relative left you €2.4 million. You just need to pay a €400 legal fee.','Pay the €400 fee','Delete it',400,'Advance-fee scams: there is no inheritance.'],
  ['scam_support','🖥️','"Microsoft support" pop-up','A loud pop-up says your computer is infected and to call a number. They want remote access.','Call and give remote access','Close the browser and run your own antivirus',700,'Real tech companies never show pop-ups with phone numbers.'],
  ['scam_investment_ad','📺','Celebrity investment ad','An ad shows a famous Lithuanian TV host "getting rich with an AI trading bot". Minimum €250.','Invest the €250','Ignore: celebrity ads like this are fake',250,'Deepfake celebrity ads are a top investment scam in the EU.'],
  ['scam_loan_fee','💸','Loan with a fee upfront','Your bank said no, but an online lender approves you instantly. They want €90 "insurance" before paying the loan.','Pay the €90','Walk away: legit lenders don\'t charge upfront',90,'Upfront-fee loan scams: the loan never arrives.'],
];
for (const [id, e, title, text, bad, good, loss, why] of SCAMS){
  sc(id, 'scam', 'scam', [18, 90], `${e} ${title}`, text, [
    c(bad, false, `It was a scam. ${why}`, {$:-loss, h:-10, ...(loss >= 1000 ? {later:['cq_scam_data', 1, 2]} : {})}),
    c(good, true, `Correct. ${why}`, {iq:3}, {best:true}),
    c('Ask a friend what they think', true, `Your friend said it smelled like a scam. ${why}`, {iq:1}, {p:0.7, fail:{fx:{$:-loss * 0.5, h:-6}, why:`Your friend wasn\'t sure, you partly went along with it and lost money. ${why}`}}),
  ], {w:2});
}

/* ===================== 3. LUCKY MOMENTS (rare, boosted by luck) ===================== */
sc('luck_lottery','lucky','risk',[18,90],'🍀 Winning lottery ticket!','Your €2 ticket matched 5 numbers: you won <b>{€25000}</b>!',[
  c('Invest most of it, enjoy a little', true, 'Windfalls disappear fast. Investing most of it turns luck into lasting wealth.', {inv:['world', 20000], $:5000, h:15}, {best:true}),
  c('Pay off all my debts first', true, 'Paying off expensive debt is a guaranteed return.', {fn:L => payDebts(L, 25000), h:12}),
  c('Party! New car, trips, gifts', false, 'Studies of lottery winners show many spend it all within a few years.', {$:2000, h:20, flag:'spree'}),
],{lucky:true});
sc('luck_wallet','lucky','risk',[18,90],'👛 Found a wallet','You found a wallet with {€300} and an ID card.',[
  c('Return it with the money', true, 'The owner was so grateful they gave you a reward, and karma is real. (+luck)', {$:100, h:8, lk:3}, {best:true}),
  c('Keep the cash, drop the wallet', false, 'Keeping found money is theft. You felt bad all week.', {$:300, h:-6, lk:-3}),
],{lucky:true});
sc('luck_viral','lucky','risk',[18,60],'📹 Your video went viral','Your cooking video got 2 million views. Brands want to pay you.',[
  c('Sign a fair deal and declare the income', true, 'Smart: income declared, contract checked.', {$:3500, h:10}, {best:true}),
  c('Take cash deals, no contracts', false, 'Undeclared income can lead to fines later.', {$:4000, later:['cq_vmi', 1, 3]}),
],{lucky:true});
sc('luck_bonus','lucky','work',[22,64],'🎉 Surprise bonus','Your team hit its goal: a <b>{€2000}</b> bonus (before tax).',[
  c('Save it for the emergency fund', true, 'Bonuses are perfect for building safety.', {sav:1300, h:4}, {best:true}),
  c('Invest it', true, 'Long-term money working for you.', {inv:['world', 1300]}),
  c('Spend it on a weekend trip', false, 'Fine sometimes, but it\'s gone in two days.', {h:12, $:300}),
],{lucky:true, cond:hasJob});
sc('luck_inherit','lucky','invest',[25,80],'📜 An inheritance','A great-aunt left you <b>{€15000}</b>.',[
  c('Pay off expensive debt, invest the rest', true, 'Debt first, then let it grow.', {fn:L => { const left = payDebts(L, 15000); L.port.world = (L.port.world || 0) + left; }}, {best:true}),
  c('Put it all in one hot stock', false, 'One stock = big risk.', {inv:['nvidio', 15000]}),
  c('Buy a new car', false, 'Cars lose value fast.', {fn:L => { L.car = true; }, h:10}),
],{lucky:true});
sc('luck_raffle','lucky','risk',[18,90],'🎁 Raffle win','You won a company raffle: a new laptop worth {€1200}.',[
  c('Sell it and save the money', true, 'Turning a gift into savings is smart if you already have a laptop.', {sav:900}),
  c('Keep it', true, 'Also fine: replacing your old one saves a future cost.', {h:6}),
],{lucky:true});
sc('luck_promo','lucky','work',[24,60],'⭐ Headhunted','A recruiter offers you a job with +35% salary.',[
  c('Accept and negotiate the start date', true, 'Big jumps often come from switching jobs.', {sal:1.35, h:8}, {best:true}),
  c('Stay loyal', false, 'Loyalty is nice, but often not rewarded with pay.', {h:2}),
],{lucky:true, cond:hasJob});
sc('luck_stock','lucky','invest',[18,90],'📈 Your stock doubled','One of the companies you own just announced a breakthrough.',[
  c('Sell half, keep half', true, 'Taking some profit and staying diversified is a balanced choice.', {fn:L => { const best = Object.keys(L.port).sort((a, b) => L.port[b] - L.port[a])[0]; if (best){ L.port[best] *= 2; const half = L.port[best] / 2; L.port[best] -= half; L.port.world = (L.port.world || 0) + half; } }}, {best:true}),
  c('Buy more with all my savings', false, 'Chasing a stock that already jumped is risky.', {fn:L => { const best = Object.keys(L.port)[0]; if (best){ L.port[best] = L.port[best] * 2 + L.savings; L.savings = 0; } }}),
],{lucky:true, cond:L => Object.keys(L.port).length > 0});
sc('luck_scholarship','lucky','work',[18,24],'🎓 Scholarship','You won a {€3000} study scholarship.',[
  c('Use it for studies and save the rest', true, 'Education is an investment.', {$:3000, iq:5}),
],{lucky:true, cond:L => L.student});
sc('luck_tax_refund','lucky','work',[22,70],'🧾 Tax refund','You filed your annual declaration and claimed reliefs (3rd-pillar pension, studies). Refund: {€420}.',[
  c('Put it straight into savings', true, 'Free money from knowing the rules.', {sav:420, iq:3}),
  c('Spend it', false, 'OK, but it could have grown.', {h:4}),
],{lucky:true, cond:hasJob});
sc('luck_found_coin','lucky','invest',[18,90],'🪙 Old crypto wallet','You found an old USB stick with crypto you forgot about. It\'s worth {€4000} now!',[
  c('Sell and diversify', true, 'Locking in a lucky gain and spreading the risk.', {inv:['world', 4000]}, {best:true}),
  c('Hold: it will 10× again!', false, 'Past luck doesn\'t predict the future.', {inv:['pitcoin', 4000]}),
],{lucky:true});
sc('luck_neighbour','lucky','home',[22,90],'🏡 Nice neighbour','Your elderly neighbour is moving abroad and sells you her furniture for €1.',[
  c('Accept with thanks', true, 'You saved {€1500} on furniture.', {h:8, $:0, lk:1}),
],{lucky:true});

/* ===================== 4. GET-RICH-QUICK & SIDE HUSTLES ===================== */
const SCHEMES = [
  ['rich_forex','📊','Forex mentor course','A 21-year-old in a rented Lamborghini sells a "forex secrets" course for €997.',997,0.03,6,'Most retail forex traders lose money; course sellers earn from courses.'],
  ['rich_dropship','🛒','Dropshipping guru','"Make €10k/month with a Shopify store!" Course: €499 + €300 ads.',799,0.12,2,'A few succeed; most lose their ad budget.'],
  ['rich_bot','🤖','AI trading bot','"Our AI bot makes 3% daily." Minimum deposit €1,000.',1000,0.02,8,'No real bot reliably makes 3% a day. Usually a Ponzi.'],
  ['rich_nft','🖼️','NFT drop','A friend says this NFT collection will 50×. Mint price €600.',600,0.06,10,'Most NFT collections lost almost all their value.'],
  ['rich_presale','🚀','Meme coin presale','"Get in before Binanse lists it!" Presale tokens for €500.',500,0.08,12,'Presales are where many rug pulls happen.'],
  ['rich_sneakers','👟','Sneaker reselling','Buy limited sneakers at €200 and resell at €350. Needs time and luck in the draws.',400,0.45,1.6,'A real hustle, but it\'s work, and prices can drop.'],
  ['rich_flip','🪑','Flipping furniture','Buy old furniture, repair it, sell it online. €150 for tools and paint.',150,0.6,2.5,'A real side hustle: skill + time = money. Remember to declare the income.'],
  ['rich_casino_system','🎰','"Unbeatable roulette system"','A video promises a betting system that "always wins" at roulette. €99 for the PDF.',99,0.0,0,'No betting system beats the house edge.'],
  ['rich_pyramid','🔺','Investment club','A club pays you 30% for every new member you bring. Entry €1,500.',1500,0.1,1.5,'If you earn mainly by recruiting, it\'s a pyramid scheme. Illegal, and most lose.'],
  ['rich_tutor','📚','Start tutoring','Teach maths online for €20/hour. Costs: a €100 headset and some ads.',100,0.75,8,'A solid side hustle that uses your skills.'],
  ['rich_rentroom','🛏️','Rent out your spare room','You have a spare room. A student would pay {€300}/month.',0,0.85,10,'Real income from an asset you already have. Declare it.'],
  ['rich_ai_course','🧠','"Become an AI millionaire"','A €1,200 masterclass on making money with AI.',1200,0.05,2,'If they had a money-printing method, they wouldn\'t sell it for €1,200.'],
  ['rich_pump','📣','Stock pump group','A chat group plans to all buy a tiny stock at 10:00 and sell at 10:30.',800,0.15,2.5,'Pump-and-dumps are illegal market manipulation; latecomers lose.'],
  ['rich_app','📱','Build an app with a friend','A friend wants to build an app together. You put in €500 and evenings for a year.',500,0.2,6,'Startups often fail, but you learn a lot. Only invest what you can lose.'],
  ['rich_photo','📸','Paid photography','People love your photos. You could shoot weddings for €400 each.',600,0.55,4,'Turning a skill into money is a real side hustle.'],
];
for (const [id, e, title, text, cost, p, mult, why] of SCHEMES){
  const rentroom = id === 'rich_rentroom';
  sc(id, 'rich', 'risk', [18, 70], `${e} ${title}`, text, [
    c(rentroom ? 'Rent it out and declare it' : `Go for it (€${cost})`, p >= 0.4, why, {}, {p, cost, mult,
      win:true, fail:{fx:{h:-8}, why:`It didn\'t work out. ${why}`}, req: rentroom ? owns : null}),
    c('Pass on it', p < 0.4, p < 0.4 ? `Good call. ${why}` : `You played it safe. ${why}`, {iq:p < 0.4 ? 3 : 0}, {best:p < 0.4}),
  ], {w:1.5, cond:rentroom ? owns : null});
}

/* ===================== 5. WORK ===================== */
sc('w_envelope','work','work',[18,60],'✉️ Salary "in an envelope"','Your new boss offers: "{€800} officially, plus {€400} in cash. You\'ll get more in your pocket!"',[
  c('Accept the envelope', false, 'You pay less tax now, but lose sick pay, pension and benefit rights on that part. It\'s illegal too.', {$:900, later:['cq_envelope', 1, 4]}),
  c('Ask for the full salary officially', true, 'Official salary = protection: sick pay, unemployment benefit, pension and credit history.', {iq:3}, {best:true, p:0.6, fail:{fx:{h:-4}, why:'They refused. You took the job anyway, fully official but lower paid.'}}),
  c('Look for another job', true, 'Employers paying envelopes often cut other corners too.', {h:-2}),
],{cond:noJob});
sc('w_nocontract','work','work',[18,40],'📄 "We\'ll sign later"','A café wants you to start today. "We\'ll do the contract next month."',[
  c('Start without a contract', false, 'Without a written contract you have almost no protection.', {later:['cq_no_contract', 1, 2]}),
  c('Start only with a written contract', true, 'In Lithuania, the employment contract must be signed before you start.', {iq:2}, {best:true}),
],{cond:hasJob});
sc('w_overtime','work','work',[18,60],'⏰ Unpaid overtime','Your boss keeps asking you to stay late "for the team". Unpaid.',[
  c('Stay late every week', false, 'Overtime should be paid extra (at least 1.5× in Lithuania). Burnout costs health.', {hp:-6, d:-6, h:-5}),
  c('Politely ask for paid overtime or time off', true, 'Knowing your rights is valuable.', {iq:2}, {best:true, p:0.65, fail:{fx:{h:-5}, why:'Your boss was annoyed, but stopped asking.'}}),
  c('Quietly start looking for a new job', true, 'Sometimes the best raise is a new employer.', {h:2}),
],{cond:hasJob});
sc('w_raise','work','work',[20,64],'🤝 Performance review','It\'s review time. Your work has been strong this year.',[
  c('Ask for a 10% raise with examples of my results', true, 'Asking with facts works more often than waiting.', {sal:1.1, h:5}, {best:true, p:0.45, fail:{fx:{sal:1.03}, why:'They gave you 3% instead. Still more than not asking.'}}),
  c('Ask for a raise without preparing', false, 'Without arguments it\'s easy to say no.', {sal:1.03}, {p:0.25, fail:{fx:{h:-3}, why:'They said no.'}}),
  c('Don\'t ask, hope they notice', false, 'People who don\'t ask usually get less.', {sal:1.01}),
],{cond:hasJob, rep:3});
sc('w_course','work','work',[20,55],'📚 Evening course','A {€600} evening course could get you a promotion. It takes 6 months of evenings.',[
  c('Do the course', true, 'Investing in skills often pays off for decades.', {$:-600, d:-8, iq:3}, {need:600, p:0.6, fail:{fx:{h:-3}, why:'You finished it, but no promotion yet. The skills stay.'}, win2:{sal:1.12}}),
  c('Ask the employer to pay for it', true, 'Many employers have a training budget.', {d:-8}, {best:true, p:0.5, fail:{fx:{$:-600}, why:'They said no, so you paid yourself.'}, win2:{sal:1.1}}),
  c('Skip it', false, 'Fine for now, but careers grow with skills.', {}),
],{cond:hasJob});
sc('w_sideincome','work','work',[18,60],'💻 Freelance gig','A client offers {€1500} for a weekend project.',[
  c('Do it and declare it (individual activity)', true, 'Declared income = no fines, and it counts for Sodra.', {$:1150, d:-4}, {best:true}),
  c('Do it and keep it quiet', false, 'VMI often finds undeclared income through bank data.', {$:1500, later:['cq_vmi', 1, 3]}),
  c('Decline: I need rest', true, 'Rest is valuable too.', {hp:2, d:4}),
]);
sc('w_layoff','work','work',[22,62],'📉 Layoffs','Your company is cutting jobs, and you\'re one of them. Sodra pays an unemployment benefit for some months (simplified here: ~45% of salary).',[
  c('Live on my emergency fund and find a good job', true, 'A buffer lets you choose a better job instead of grabbing the first one.', {fn:L => { L.benefit = L.job.gross * 0.45; L.unemployed = 6; L._back = Math.round(L.job.gross * 1.05); L.job = null; L.pending = 'rehire'; }}, {req:L => L.savings + L.cash > 3 * monthlyCost(L), best:true}),
  c('Take the first job I can find (−15% pay)', false, 'Without savings you often must accept worse terms.', {sal:0.85, h:-6}),
],{cond:hasJob, w:1});
sc('w_bankrupt','work','work',[20,64],'🏭 Your employer went bankrupt','Your company closed and owes you two months of salary.',[
  c('Apply to the Guarantee Fund (Garantinis fondas)', true, 'In Lithuania, the Guarantee Fund pays unpaid wages when an employer goes bankrupt.', {$:1500, iq:3, lose:true}, {best:true}),
  c('Just give up on the money', false, 'You had a right to that money.', {lose:true, h:-10}),
],{cond:hasJob, w:0.5});
sc('w_remote_abroad','work','work',[22,55],'🌍 Remote job abroad','A German company offers you a remote job at {€3200} gross, as a contractor.',[
  c('Accept and register as self-employed, set money aside for taxes', true, 'Contractors pay their own taxes and social insurance. Set aside ~30%.', {fn:L => { L.job = {title:'Remote contractor (DE)', gross:3200 * L.price}; }, iq:3}, {best:true}),
  c('Accept and spend everything, taxes later', false, 'A big tax bill will arrive.', {fn:L => { L.job = {title:'Remote contractor (DE)', gross:3200 * L.price}; }, later:['cq_vmi', 1, 2]}),
  c('Stay in my current job', true, 'Stability has value.', {}),
],{w:0.8});
sc('w_promotion','work','work',[25,60],'📈 Promotion offer','You\'re offered team lead: +20% pay, but more stress and longer hours.',[
  c('Take it', true, 'More income and experience, at a health cost.', {sal:1.2, d:-6, hp:-3}),
  c('Take it and negotiate a training budget', true, 'Smart: more pay and support.', {sal:1.2, iq:2}, {bonus:true}),
  c('Decline for work-life balance', true, 'A valid choice: money isn\'t everything.', {h:4, hp:2}),
],{cond:hasJob});
sc('w_sick','work','work',[18,64],'🤒 Sick for two weeks','You caught pneumonia. Doctor says: two weeks at home.',[
  c('Take official sick leave', true, 'With a contract, sick pay comes from your employer for the first days and Sodra after.', {hp:5, $:-150}, {best:true}),
  c('Keep working from bed', false, 'Working while very sick often makes it longer and worse.', {hp:-12, d:-6}),
],{cond:hasJob});
sc('w_company_car','work','work',[25,60],'🚙 Company car or cash?','Your employer offers a company car or {€250}/month extra salary.',[
  c('Take the cash and use public transport', true, 'Cash is flexible, and you avoid car costs.', {sal:1.1}),
  c('Take the car', true, 'Saves your own car costs, but it\'s not your asset.', {fn:L => { L.car = true; }, h:4}),
],{cond:hasJob});
sc('w_strike_union','work','work',[22,60],'🪧 Join the trade union?','Colleagues ask you to join the trade union. Fee: 1% of salary.',[
  c('Join', true, 'Unions can negotiate better pay and protect you in conflicts.', {sal:1.02}),
  c('Don\'t join', true, 'Your choice: some workplaces don\'t need it.', {}),
],{cond:hasJob});
sc('w_quit_rage','work','work',[18,60],'😤 Bad day at work','Your manager embarrassed you in front of the team. You want to quit right now.',[
  c('Quit on the spot', false, 'Quitting without a new job or savings can hurt badly.', {lose:true, h:3}),
  c('Calm down, look for a new job first', true, 'Never quit angry; quit prepared.', {d:2}, {best:true}),
],{cond:hasJob});
sc('w_switch_offer','work','work',[22,58],'📨 A better offer','Another company offers you +20% salary.',[
  c('Switch jobs', true, 'Switching jobs is often the fastest way to a higher salary. Compare net, not just gross.', {sal:1.2, h:3}, {p:0.85, fail:{fx:{sal:1.2, h:-8}, why:'Higher pay, but the new team is chaotic.'}}),
  c('Ask my boss to match it', true, 'Sometimes works, sometimes annoys.', {sal:1.15}, {best:true, p:0.4, fail:{fx:{h:-3}, why:'Your boss said no.'}}),
  c('Stay where I am', false, 'Comfort has a price: about 20% of your salary.', {}),
],{cond:hasJob});
sc('w_vacation_money','work','work',[20,60],'🏖️ Unused holiday','You have 15 unused holiday days.',[
  c('Take them: rest matters', true, 'Rest prevents burnout.', {hp:4, d:8, h:6}),
  c('Never take holidays', false, 'Burnout costs more than it saves.', {hp:-5, d:-8}),
],{cond:hasJob});
sc('w_learn_excel','work','work',[18,40],'📊 Free online course','A free online course on spreadsheets and budgeting. 10 evenings.',[
  c('Do it', true, 'Free skills = free raise later.', {iq:5, d:-3, sal:1.03}),
  c('Netflix instead', false, 'Rest is fine, but this was free value.', {h:2}),
]);

/* ===================== 6. HOME ===================== */
sc('h_firstflat','home','home',[19,35],'🏠 Your first flat','A 1-room flat in {city}: {€rent}/month. The landlord: "Sign today, three others want it!" Deposit returned "if I\'m satisfied", utilities "agreed later".',[
  c('Sign today', false, 'Red flags: pressure, vague deposit terms, unknown utilities.', {fn:L => moveFlat(L, 1, true), later:['cq_deposit_lost', 2, 4]}),
  c('Ask for last winter\'s bills, a fair deposit clause and a photo list of damage', true, 'A clear contract protects your money.', {fn:L => moveFlat(L, 1, false), iq:3}, {best:true, p:0.7, fail:{fx:{h:-3}, why:'The landlord refused and gave it to someone else. You\'ll find another.'}}),
  c('Rent a room with flatmates instead', true, 'Cheaper rent = faster savings.', {fn:L => moveFlat(L, 0.55, false)}),
  c('Stay at home another year and save', true, 'Not glamorous, but powerful for savings.', {h:-4}),
],{cond:L => (L.housing === 'parents' || L.housing === 'dorm') && L.job && !L.student, w:3});
sc('h_rent_up','home','home',[19,80],'📈 Rent increase','Your landlord raises the rent by 15%.',[
  c('Accept', false, 'Sometimes necessary, but check the market first.', {fn:L => { L.rent *= 1.15; }}),
  c('Negotiate: offer a longer contract for a smaller increase', true, 'Landlords value reliable tenants.', {fn:L => { L.rent *= 1.05; }, iq:2}, {best:true, p:0.6, fail:{fx:{fn:L => { L.rent *= 1.15; }}, why:'The landlord insisted on 15%.'}}),
  c('Move to a cheaper place', true, 'Moving costs money (deposit, transport) but can save a lot.', {$:-400, fn:L => { L.rent *= 0.9; }, h:-3}),
],{cond:renting});
sc('h_flatmate_bills','home','home',[19,40],'🧾 Flatmate bill chaos','Your flatmate "forgot" to pay their share of the electricity again: {€120}.',[
  c('Set up a shared bills app and a written agreement', true, 'Clear rules prevent money fights.', {iq:3, $:-60}, {best:true}),
  c('Pay it yourself again', false, 'You\'re subsidising your flatmate.', {$:-120, h:-4}),
  c('Have a big argument', false, 'Money fights ruin friendships.', {h:-8}),
],{cond:L => L.housing === 'room'});
sc('h_sold','home','home',[19,80],'🏷️ Landlord is selling','Your landlord is selling the flat. You have 2 months to move.',[
  c('Use savings for the move and deposit', true, 'This is why renters need a buffer.', {$:-900, h:-5}, {need:900, best:true}),
  c('Take a quick loan for the deposit', false, 'Moving with debt makes the new start harder.', {debt:['Moving loan', 900, 0.45, 18], h:-5}),
],{cond:renting});
sc('h_contents_ins','home','home',[20,80],'🛡️ Home contents insurance','Insurance for your things: {€60} a year.',[
  c('Buy it', true, 'A small fixed cost protects you from a big loss.', {$:-60, flag:'homeIns'}, {best:true}),
  c('Skip it', false, 'Fine until something happens.', {}),
],{cond:L => !L.flags.homeIns && L.housing !== 'parents'});
sc('h_buy','home','home',[25,55],'🔑 Buy a flat?','A flat in {city} costs <b>{€home}</b>. You need 15% down. Mortgage: EURIBOR + bank margin ≈ 4% for 30 years.',[
  c('Buy with a mortgage', true, 'Ownership builds wealth, but you carry interest, repairs and less flexibility.', {fn:L => buyHome(L)}, {req:L => L.savings + L.cash + portValue(L) >= homePrice(L) * 0.15 && !L.flags.badCredit, best:true}),
  c('Keep renting and invest the difference', true, 'Also valid: flexible and diversified.', {fn:L => { const a = Math.max(0, Math.min(L.cash, 3000 * L.price)); L.cash -= a; L.port.world = (L.port.world || 0) + a; }}),
],{cond:L => L.housing !== 'own' && L.savings + L.cash + portValue(L) >= 13000 * L.price, w:2});
sc('h_euribor','home','home',[25,85],'📈 EURIBOR jumped','EURIBOR rose by 2.5%. Your variable mortgage payment goes up.',[
  c('Pay it: my budget has room', true, 'A buffer absorbs rate rises.', {fn:L => rateShock(L, 0.025)}, {req:L => L.savings > 3 * monthlyCost(L), best:true}),
  c('Refinance with another bank', true, 'Comparing banks can lower your margin.', {fn:L => rateShock(L, 0.015), $:-300, iq:3}, {p:0.6, fail:{fx:{fn:L => rateShock(L, 0.025), $:-300}, why:'The other bank wasn\'t cheaper. You paid fees for nothing.'}}),
  c('Stop paying other bills to manage', false, 'Missing payments damages your credit history.', {fn:L => rateShock(L, 0.025), later:['cq_card_missed', 1, 2]}),
],{cond:L => L.debts.some(d => d.name === 'Mortgage')});
sc('h_renovate','home','home',[25,80],'🔨 Renovation','Your kitchen is falling apart. A renovation costs {€8000}.',[
  c('Save up for a year and then renovate', true, 'No interest, no stress.', {h:-2}, {best:true}),
  c('Take a renovation loan (8%)', false, 'Possible, but adds a monthly bill for years.', {debt:['Renovation loan', 8000, 0.08, 60], h:8, fn:L => { L.home += 5000 * L.price; }}),
  c('Pay cash now', true, 'If you have the money, it adds value to your home.', {$:-8000, h:8, fn:L => { L.home += 5000 * L.price; }}, {need:8000}),
],{cond:owns});
sc('h_utilities','home','home',[19,90],'⚡ Winter energy bills','Heating bills this winter are double what you expected: {€400} extra.',[
  c('Pay from savings and lower the thermostat 1°C', true, 'Each degree lower saves ~5–6% on heating.', {$:-350, iq:2}, {best:true}),
  c('Put it on a credit card', false, 'Paying bills with credit is a warning sign.', {debt:['Energy bill on card', 400, 0.2, 12]}),
],{cond:L => L.housing !== 'parents' && L.housing !== 'dorm'});
sc('h_airbnb','home','home',[25,70],'🏙️ Rent out your flat on short-term rentals?','You\'re away for 2 months. You could rent your flat to tourists.',[
  c('Do it and declare the income', true, 'Extra income from an asset you own.', {$:1200}, {p:0.8, fail:{fx:{$:-400, h:-6}, why:'Guests damaged the sofa.'}}),
  c('Don\'t risk it', true, 'Peace of mind.', {}),
],{cond:owns});
sc('h_parents_help','home','home',[22,40],'👪 Parents offer help','Your parents offer {€5000} for your first home down payment.',[
  c('Accept and agree clear terms (gift or loan)', true, 'Clarity avoids family fights later.', {sav:5000, h:6}, {best:true}),
  c('Accept and spend it on a car', false, 'Using a down-payment gift for a car is a big drift.', {fn:L => { L.car = true; }, h:4}),
],{cond:L => L.fam !== 'tight' && L.housing !== 'own'});
sc('h_dorm_life','home','home',[18,23],'🏫 Dorm or flat?','Your friends want to leave the dorm and rent a cool flat together: {€350} each.',[
  c('Stay in the dorm', true, 'Dorms are the cheapest housing you\'ll ever have.', {}),
  c('Move with friends', false, 'More fun, but triple the cost while studying.', {fn:L => { L.housing = 'room'; L.rent = 350 * L.price; }, h:8}),
],{cond:L => L.student && L.housing === 'dorm'});

/* ===================== 7. SPENDING ===================== */
const SPEND = [
  ['s_phone','📱','New iFone 17','The new iFone 17 Pro is out: {€1400}. Yours works fine.',1400,'"Pay later: {€120}/month for 12 months"'],
  ['s_sale','🏷️','−70% today only!','A flash sale on clothes you don\'t really need: {€250} in your basket.',250,'Use "pay in 4" at checkout'],
  ['s_festival','🎪','Festival weekend','Your friends are going to a festival: ticket + travel {€350}.',350,'Pay later in instalments'],
  ['s_console','🎮','New game console','The new PlayStaion 6 is out: {€600}.',600,'"Pay later" in 12 instalments'],
  ['s_designer_bag','👜','Designer bag','A Louie Vuittan bag: {€1800}. Your friends would be jealous.',1800,'Put it on a credit card'],
  ['s_delivery','🍔','Food delivery habit','You\'ve been ordering food 4× a week: about {€160}/month.',160,'Keep ordering, it\'s convenient'],
  ['s_gym_sub','🏋️','Annual gym pass','Gym: {€360} for the year, or {€40}/month.',360,'Pay monthly with no plan'],
  ['s_vape','💨','Vaping','Your friends vape. A habit costs ~{€80}/month.',80,'Start vaping'],
  ['s_wedding_friend','💒','Friend\'s wedding','Your best friend\'s wedding: travel, gift and outfit = {€700}.',700,'Put it all on a credit card'],
  ['s_birthday','🎂','Your birthday party','You want a big birthday party: {€500}.',500,'Borrow from a quick-loan app'],
  ['s_subscriptions','📺','Too many subscriptions','You have 7 streaming and app subscriptions: {€75}/month.',75,'Keep them all'],
  ['s_car_upgrade','🚘','Car upgrade','A dealer offers a shiny new car on lease: {€430}/month. Your old car still works.',0,'Sign the lease'],
  ['s_pet','🐶','A cute puppy','A puppy costs {€800} plus ~{€80}/month for food and vet.',800,'Buy it on instalments'],
  ['s_tattoo','🖋️','Big tattoo','A full-sleeve tattoo: {€1200}.',1200,'Use a pay-later plan'],
  ['s_crypto_merch','🧢','Influencer merch','Your favourite streamer\'s merch drop: hoodie {€90}, limited!',90,'Buy 3 before they sell out'],
  ['s_coffee','☕','Coffee habit','Two café coffees a day = about {€130} a month.',130,'Keep the habit'],
  ['s_extended_warranty','🧾','Extended warranty','Buying a {€300} vacuum, the shop offers a 3-year warranty for {€79}.',79,'Buy the warranty'],
  ['s_lux_trip','🏝️','Dream holiday','A 2-week trip to Bali: {€2500}.',2500,'Take a consumer loan for it'],
  ['s_kitchen_gadget','🍳','Late-night shopping','At 2 a.m. you added a {€220} air fryer, a massage gun and LED lights to your cart.',220,'Buy now with "pay later"'],
  ['s_gift_parents','🎁','Parents\' anniversary','Your parents\' 30th anniversary. Your siblings want to buy a {€600} trip together.',200,'Put your share on a card'],
  ['s_bnpl_stack','🧺','Four "pay later" plans','You have 4 small "pay later" plans running: {€25}+{€40}+{€30}+{€55} a month.',0,'Add another for new shoes'],
  ['s_car_wash','🧽','Premium car care','A car-care subscription: {€35}/month.',35,'Subscribe'],
  ['s_moving_city','🌆','Move to a bigger city?','A job in Vilnius pays 20% more, but rent is 40% higher.',0,'Move without calculating'],
  ['s_sneakers','👟','Limited-edition sneakers','A sneaker drop: {€320} for a pair you will barely wear.',320,'Pay in 4 instalments'],
  ['s_tattoo','🎨','Big tattoo','You want a full-sleeve tattoo: {€900}.',900,'Use a "buy now, pay later" app'],
  ['s_trip_friends','✈️','Last-minute trip with friends','Your friends booked a weekend in Barcelona: {€550}.',550,'Put it on a credit card'],
  ['s_new_laptop','💻','Gaming laptop','Your laptop works, but a gaming laptop is {€1900}.',1900,'12-month "0%" plan with hidden fees'],
  ['s_ebike','🚴','E-bike','A shiny e-bike for {€2200}.',2200,'Consumer loan at 14%'],
  ['s_furniture','🛋️','New sofa','A designer sofa: {€1600}. Your old one is fine.',1600,'Store credit, 18 months'],
  ['s_skincare','🧴','Skincare haul','An influencer swears by a 10-step skincare routine: {€280}.',280,'Pay later in 3'],
  ['s_crypto_merch','🧢','Influencer merch','Your favourite streamer drops a hoodie: {€120}.',120,'Pay later in 3'],
  ['s_smartwatch','⌚','Smartwatch','The new smartwatch: {€450}.',450,'Pay later in 6'],
  ['s_restaurant','🍣','Fancy dinners','You have been eating out a lot: about {€360} a month.',360,'Keep going, life is short'],
  ['s_gaming_skins','🕹️','Game skins','You keep buying skins and loot boxes: {€40} a month.',40,'Keep buying, it\'s only small amounts'],
  ['s_wedding_own','💍','Your dream wedding','A big wedding for 120 guests: {€18000}.',18000,'Take a consumer loan for the wedding'],
  ['s_car_mods','🏎️','Car tuning','Bigger wheels and a loud exhaust: {€1400}.',1400,'Put it on a credit card'],
  ['s_concert_vip','🎤','VIP concert package','Meet & greet with your favourite band: {€700}.',700,'Pay later in 4'],
  ['s_kids_gadgets','🧒','Kid wants the newest tablet','Your child says everyone at school has the new tablet: {€600}.',600,'Pay later in 12'],
];
for (const [id, e, title, text, cost, bad] of SPEND){
  const choices = [];
  if (cost && !['s_delivery','s_subscriptions','s_coffee','s_vape','s_car_wash','s_gym_sub','s_restaurant','s_gaming_skins'].includes(id)) choices.push(c(`Buy it with cash ({€${cost}})`, cost < 300, cost < 300 ? 'If it fits your budget and you really want it, paying cash is fine.' : 'You paid without debt, but was it worth it? Big wants can delay big goals.', {$:-cost, h:6}, {need:cost}));
  choices.push(c(bad, false, 'Spreading a want into monthly payments hides the real cost and makes the next month tighter.', id === 's_car_upgrade' ? {debt:['Car lease', 22000, 0.07, 60], fn:L => { L.car = true; }, h:6, later:['cq_lease_car', 2, 4]} : id === 's_bnpl_stack' ? {debt:['5th "pay later" plan', 240, 0, 6], h:2} : id === 's_moving_city' ? {fn:L => { L.city = 'Vilnius'; if (L.job) L.job.gross *= 1.2; if (L.rent) L.rent *= 1.4; }} : ['s_delivery','s_subscriptions','s_coffee','s_vape','s_car_wash','s_gym_sub','s_restaurant','s_gaming_skins'].includes(id) ? {$:-cost * 12, h:4, ...(id === 's_vape' ? {hp:-8} : {}), ...(id === 's_subscriptions' ? {later:['cq_subs', 1, 2]} : {})} : {debt:[title, cost * 1.15, 0.12, 12], h:6}));
  choices.push(c(id === 's_moving_city' ? 'Calculate the net difference first' : 'Wait 24 hours / skip it / find a cheaper option', true, id === 's_moving_city' ? 'Compare net income minus all costs, not just salaries.' : 'The 24-hour rule kills most impulse buys. Saving the difference builds wealth.', {iq:2, h:-1}, {best:true}));
  if (id === 's_wedding_friend' || id === 's_gift_parents' || id === 's_birthday') choices.push(c('Plan a cheaper version and save up', true, 'Celebrations don\'t need debt.', {$:-cost * 0.4, h:4}, {bonus:true}));
  sc(id, 'spend', 'spend', [18, 80], `${e} ${title}`, text, choices);
}

/* ===================== 8. CREDIT ===================== */
sc('cr_card','credit','credit',[19,50],'💳 Credit card offer','Your bank offers a credit card: {€2000} limit, 20% a year. You want a {€1000} laptop.',[
  c('Get the card, buy the laptop, pay the minimum', false, 'Minimum payments on €1,000 at 20% take 8+ years and cost ~€838.', {debt:['Credit card', 1000, 0.2, 0, 'min'], h:3, flag:'card'}),
  c('Get the card, pay it off in full every month', true, 'Used this way, a card is free and builds credit history.', {flag:'card', iq:3, $:-1000}, {need:1000, best:true}),
  c('Get the card, use it for a cash withdrawal for a trip', false, 'Cash advances charge fees + interest from day one.', {debt:['Card cash advance', 800, 0.28, 0, 'min'], h:6, flag:'card'}),
  c('No card, save for the laptop', true, 'No debt, no temptation.', {iq:2, h:-2}),
],{cond:L => !L.flags.card && L.job});
sc('cr_limit','credit','credit',[20,60],'📈 Limit increase','Your bank "rewards" you: credit limit raised to {€5000}.',[
  c('Use it for a holiday', false, 'A limit is not income. It\'s debt waiting to happen.', {debt:['Credit card (holiday)', 2500, 0.2, 0, 'min'], h:10}),
  c('Ask them to lower it back', true, 'Lower limits = less temptation.', {iq:2}, {best:true}),
],{cond:L => L.flags.card});
sc('cr_missed','credit','credit',[19,70],'📆 Payment due tomorrow','Your card payment is due, but your cash is low this month.',[
  c('Pay at least the minimum on time', true, 'A late payment can hurt your credit history for years.', {$:-100}, {best:true}),
  c('Skip it this month', false, 'Late fees + a mark in your credit history.', {$:-35, later:['cq_card_missed', 1, 2]}),
  c('Call the bank and ask for a payment plan', true, 'Banks often help if you call BEFORE missing a payment.', {iq:3}),
],{cond:L => L.flags.card && L.cash < 1000 * L.price});
sc('cr_quickloan','credit','credit',[18,45],'⚡ "Approved in 5 minutes!"','You\'re {€800} short for a trip with friends. An app offers "0% on your first loan!*". Small print: BVKKMN 60%.',[
  c('Take the quick loan', false, '"0%" often applies only to the first month. 60% APR is extremely expensive.', {debt:['Quick loan', 800, 0.6, 18], h:10}),
  c('Take a cheaper trip from savings', true, 'Fun without debt.', {$:-400, h:6}, {need:400, best:true}),
  c('Skip the trip and save', true, 'FOMO is real, but so is a 60% APR.', {h:-4, iq:2}),
]);
sc('cr_guarantor','credit','credit',[20,60],'🖊️ Be my guarantor?','Your friend asks you to guarantee their {€5000} car loan. "Just a signature!"',[
  c('Sign', false, 'If they stop paying, you pay.', {h:3}, {p:0.6, fail:{fx:{later:['cq_guarantor', 1, 2]}, why:'Signed. Fingers crossed…'}}),
  c('Say no politely', true, 'Never guarantee more than you could afford to lose.', {h:-3, iq:3}, {best:true}),
]);
sc('cr_consolidate','credit','credit',[20,70],'🧩 Consolidation loan','A bank offers to merge all your debts into one loan at 11%.',[
  c('Consolidate and cut up the cards', true, 'One lower rate + no new debt = a real exit plan.', {fn:L => consolidate(L, 0.11), iq:3}, {best:true}),
  c('Consolidate but keep using the cards', false, 'Many people end up with the loan AND new card debt.', {fn:L => consolidate(L, 0.11), debt:['New card spending', 1500, 0.2, 0, 'min']}),
  c('No thanks', false, 'Paying several high rates costs more.', {}),
],{cond:L => L.debts.filter(d => d.rate >= 0.15).length >= 2});
sc('cr_payday_rollover','credit','credit',[18,60],'🔁 Roll over the loan?','Your quick loan is due. The app offers to "extend" it for a fee.',[
  c('Extend it again', false, 'Rollovers are how small loans become huge debts.', {fn:L => { const d = L.debts.find(x => x.rate >= 0.4); if (d) d.bal *= 1.25; }}),
  c('Cut spending this month and repay it', true, 'Painful for a month, free forever after.', {h:-5, fn:L => { const d = L.debts.find(x => x.rate >= 0.4); if (d){ const p = Math.min(d.bal, Math.max(0, L.cash)); d.bal -= p; L.cash -= p; } }}, {best:true}),
],{cond:L => L.debts.some(d => d.rate >= 0.4)});
sc('cr_bnpl_late','credit','credit',[18,50],'⏰ "Pay later" reminder','You forgot a "pay later" payment. Late fee {€15} and the app freezes your account.',[
  c('Pay now and set up automatic payments', true, 'Automation prevents late fees.', {$:-15, iq:2}, {best:true}),
  c('Ignore the emails', false, 'Unpaid debts go to collectors and credit records.', {later:['cq_card_missed', 1, 2]}),
],{cond:hasDebt});
sc('cr_leasing','credit','credit',[20,50],'🚗 You need a car','Your new office is out of town. New car on lease: {€25000} (7%, 5 years) or a used one for {€6000}.',[
  c('New car on a lease', false, 'Cars lose value fast. You pay interest on something shrinking.', {debt:['Car lease', 25000, 0.07, 60], fn:L => { L.car = true; }, h:8, later:['cq_lease_car', 2, 4]}),
  c('Used car with cash', true, 'Not shiny, but no debt.', {$:-6000, fn:L => { L.car = true; }, h:3}, {need:6000, best:true}),
  c('Bus + bike', true, 'Cheaper and healthier.', {hp:4, d:-2}),
],{cond:L => !L.car && L.job});
sc('cr_student_loan','credit','credit',[18,22],'🎓 Student loan','A state-supported student loan at a low interest rate could cover your living costs.',[
  c('Take only what I need', true, 'Low-interest, purposeful debt can be OK.', {debt:['Student loan', 3000, 0.03, 96], $:3000}),
  c('Take the max and spend it on fun', false, 'You\'ll repay the fun for 10 years.', {debt:['Student loan', 8000, 0.03, 96], $:8000, h:6}),
  c('No loan, work part-time', true, 'Less stress later.', {d:-4}),
],{cond:L => L.student});
sc('cr_mortgage_denied','credit','credit',[24,60],'🏦 Credit check','You apply for a better phone contract. The operator checks your credit history.',[
  c('See what happens', true, 'Your history decides.', {fn:L => { if (L.flags.badCredit){ L.cash -= 300 * L.price; return 'Bad history: they demanded a €300 deposit.'; } return 'Clean history: approved instantly.'; }}),
]);

/* ===================== 9. INVESTING & PENSIONS ===================== */
sc('i_tiktok','invest','invest',[18,50],'📱 TikTok says it will 10×','A creator with 2M followers: "PepeRocket will 10× by Friday 🚀". Three friends already bought.',[
  c('Put {€1000} in PepeRocket', false, 'Hype posts often benefit the poster first. Meme coins can go to zero overnight.', {inv:['peperocket', 1000]}, {need:1000}),
  c('Put the same into the World Index Fund', true, 'Boring and diversified beats hype over time.', {inv:['world', 1000], iq:3}, {need:1000, best:true}),
  c('Ignore it', true, 'Your friends keep posting rockets. You keep your money.', {iq:2}),
]);
sc('i_crash','invest','invest',[18,90],'📉 Market crash!','Stock markets fell 30% this month. The news is full of panic.',[
  c('Sell everything before it gets worse', false, 'Panic-selling locks in the loss. Historically, markets have recovered.', {fn:L => { for (const k in L.port){ if (ASSETS[k].type !== 'Bonds'){ L.port[k] *= 0.7; L.cash += L.port[k]; delete L.port[k]; } } }, h:-5}),
  c('Hold and keep investing monthly', true, 'Buying when prices are low is how long-term investors win.', {fn:L => { for (const k in L.port) if (ASSETS[k].type !== 'Bonds') L.port[k] *= 0.7; L.flags.crashHold = true; }, iq:3}, {best:true}),
  c('Buy more with my emergency fund', false, 'Investing your safety net is risky if something breaks.', {fn:L => { for (const k in L.port) if (ASSETS[k].type !== 'Bonds') L.port[k] *= 0.7; L.port.world = (L.port.world || 0) + L.savings; L.savings = 0; }}),
],{cond:L => portValue(L) > 1000 * L.price, w:1.5});
sc('i_colleague_tip','invest','invest',[20,65],'🗣️ Colleague\'s hot tip','A colleague says Nvidio will double this year. "Everyone knows AI is the future."',[
  c('Put {€3000} into Nvidio', false, 'One stock based on a tip = concentrated risk.', {inv:['nvidio', 3000]}, {need:3000}),
  c('Put a small amount (5%) and keep the rest diversified', true, 'A small "fun" position is OK if the core is diversified.', {inv:['nvidio', 300]}, {need:300, best:true}),
  c('Skip', true, 'Fine: tips are often noise.', {}),
]);
sc('i_p2p','invest','invest',[20,65],'🤝 P2P lending platform','A peer-to-peer lending platform promises 12% a year.',[
  c('Invest {€2000}', false, 'High promised returns = high risk. Some P2P platforms have collapsed and investors lost money.', {$:-2000}, {need:2000, p:0.5, win:true, mult:1.25, fail:{fx:{h:-8}, why:'Many borrowers defaulted and the platform froze withdrawals.'}}),
  c('A small amount as an experiment', true, 'Testing with a small amount is a smart way to learn.', {$:-200}, {need:200, p:0.6, win:true, mult:1.15, fail:{fx:{}, why:'You lost the €200, a cheap lesson.'}, best:true}),
  c('No', true, 'If you don\'t understand it, don\'t invest in it.', {}),
]);
sc('i_bonds','invest','invest',[18,90],'🏛️ Government savings bonds','The state sells savings bonds: ~3% a year, very low risk.',[
  c('Buy {€1000} of bonds', true, 'A safe place for medium-term money.', {inv:['bonds', 1000]}, {need:1000, best:true}),
  c('Not now', true, 'OK.', {}),
]);
sc('i_fees','invest','invest',[22,70],'💼 Bank advisor\'s fund','A bank advisor suggests a "premium managed fund" with a 2.2% yearly fee.',[
  c('Invest there', false, 'A 2% fee vs 0.2% can eat ~20% of your pot over 20 years.', {fn:L => { L.flags.highFee = true; }}),
  c('Choose a low-cost index fund instead', true, 'Low fees = more money for you.', {iq:3}, {best:true}),
]);
sc('i_pension_join','pension','invest',[21,45],'🧓 2nd-pillar pension','HR asks: join a 2nd-pillar pension fund? 3% of your gross goes in, plus a state top-up.',[
  c('Join a low-fee fund', true, 'Early contributions have decades of compound growth.', {fn:L => { L.pillar = 'low'; }, iq:3}, {best:true}),
  c('Join the fund my bank recommends (higher fee)', true, 'Joining is good; higher fees cost you over decades.', {fn:L => { L.pillar = 'high'; }}),
  c('Not now: I want my full net pay', false, 'Every year you wait is growth missed.', {}),
],{cond:L => L.job && !L.pillar});
sc('i_pension_withdraw','pension','invest',[25,60],'🔓 Take money out of the pension?','The law changed: you can withdraw your 2nd-pillar savings early. You\'d lose the state top-ups and pay tax.',[
  c('Withdraw it for a new car', false, 'You lose years of growth and the state top-ups.', {fn:L => { L.cash += L.pension * 0.7; L.pension = 0; L.car = true; }, h:6}),
  c('Leave it growing', true, 'Retirement money should stay for retirement.', {iq:3}, {best:true}),
],{cond:L => L.pension > 3000 * L.price, w:0.8});
sc('i_pension_3rd','pension','invest',[25,60],'🧾 3rd-pillar pension','A voluntary 3rd-pillar pension: put in {€100}/month and get part of it back through income tax relief.',[
  c('Start it', true, 'Tax relief + compound growth.', {fn:L => { L.pillar3 = true; }, iq:3}, {best:true}),
  c('Skip it', false, 'You left free tax relief on the table.', {}),
],{cond:L => L.job && !L.pillar3});
sc('i_pension_switch','pension','invest',[30,55],'🔁 Switch pension fund?','Your pension fund charges much more than others with similar results.',[
  c('Switch to a cheaper fund', true, 'Lower fees = bigger pension.', {fn:L => { L.pillar = 'low'; }, iq:2}, {best:true}),
  c('Leave it', false, 'High fees quietly eat your future.', {}),
],{cond:L => L.pillar === 'high'});
sc('i_rugpull','invest','invest',[18,60],'🧨 New coin launch','"ElonMars Token" launches today. 3 anonymous wallets hold 90% of the supply. Price up 400% in an hour!',[
  c('Buy {€800} before it\'s too late', false, '90% held by 3 anonymous wallets is a classic rug-pull setup.', {inv:['elonmars', 800]}, {need:800}),
  c('Stay away', true, 'You recognised the red flags.', {iq:4}, {best:true}),
]);
sc('i_gold','invest','invest',[25,80],'🥇 Gold at record high','Everyone talks about gold. A shop sells gold bars with a 6% markup.',[
  c('Put 5% of my savings in gold', true, 'A small diversifier is fine. Watch the markup.', {$:-500, sav:470}, {need:500}),
  c('Put all savings in gold', false, 'Concentration risk + high markups.', {fn:L => { L.savings *= 0.94; }}),
  c('Skip', true, 'Fine.', {}),
]);
sc('i_dividend','invest','invest',[20,90],'💶 Dividend received','Baltic Telecom paid you a dividend of {€120}.',[
  c('Reinvest it', true, 'Reinvesting dividends = compounding.', {inv:['baltel', 120]}, {best:true}),
  c('Spend it', true, 'It\'s yours to enjoy.', {$:120, h:2}),
],{cond:L => L.port.baltel > 0});
sc('i_robo','invest','invest',[18,60],'🤖 Automate investing?','Your bank offers to invest {€100} automatically every payday into an index fund.',[
  c('Set it up', true, 'Automation beats willpower: you invest before you can spend.', {fn:L => { L.autoInvest = 100; }, iq:3}, {best:true}),
  c('I\'ll do it manually', false, 'Most people forget.', {}),
],{cond:L => L.job && !L.autoInvest});

/* ===================== 10. HEALTH ===================== */
sc('he_burnout','health','safety',[22,60],'🫠 Burnout signs','You can\'t sleep, you snap at people and Mondays feel impossible.',[
  c('Talk to a doctor / therapist', true, 'Treating burnout early protects your health and income.', {$:-200, hp:8, d:8, h:6}, {best:true}),
  c('Push through with energy drinks', false, 'Burnout gets worse when ignored.', {hp:-12, d:-10}),
  c('Take a week off', true, 'Rest is cheap medicine.', {h:5, d:5}),
]);
sc('he_eat','health','safety',[18,80],'🥗 Eat healthier?','Cooking healthy meals costs ~{€40} more a month and takes time.',[
  c('Start meal-prepping', true, 'Better health saves money and sick days later.', {hp:8, d:-8, flag:'healthyFood'}, {p:0.6, fail:{fx:{hp:2, d:-10}, why:'You lasted 3 weeks, then went back to old habits. Motivation fades: habits need routine.'}}),
  c('Keep eating whatever', false, 'Cheap now, expensive later.', {hp:-4}),
],{cond:L => !L.flags.healthyFood});
sc('he_smoke','health','safety',[18,60],'🚬 Quit smoking?','A pack a day costs ~{€150}/month and your health.',[
  c('Quit with a plan', true, 'You save €1,800 a year and years of life.', {hp:10, $:200, d:-10}, {p:0.5, fail:{fx:{hp:-3}, why:'You relapsed. Many people need several tries.'}}),
  c('Keep smoking', false, 'One of the most expensive habits there is.', {hp:-10, $:-1800}),
],{cond:L => L.flags.smoker});
sc('he_peer_smoke','health','safety',[18,30],'🚬 "Just one"','At a party friends offer you a cigarette.',[
  c('Try it', false, 'Many habits start with "just one".', {flag:'smoker', hp:-3}, {p:0.5, fail:{fx:{}, why:'You didn\'t like it. Lucky.'}}),
  c('No thanks', true, 'Saved money and health.', {hp:1}, {best:true}),
]);
sc('he_dentist','health','safety',[18,90],'🦷 Dental check-up','A yearly dental check-up costs {€40}.',[
  c('Go', true, 'Prevention is the cheapest dentistry.', {$:-40, hp:3}, {best:true}),
  c('Skip it', false, 'Small problems grow.', {later:['cq_tooth', 2, 4]}),
]);
sc('he_sleep','health','safety',[18,70],'😴 Sleep','You sleep 5 hours a night because of your phone.',[
  c('Phone out of the bedroom', true, 'Free and powerful for health and focus.', {hp:6, d:6}, {p:0.6, fail:{fx:{d:-2}, why:'You lasted a week. Try again.'}}),
  c('It\'s fine', false, 'Sleep debt hurts health and decisions.', {hp:-5, d:-4}),
]);
sc('he_marathon','health','safety',[20,60],'🏃 Run a half-marathon?','Your friend wants you to train together for a half-marathon.',[
  c('Train together', true, 'A partner keeps discipline up.', {hp:10, d:5, h:6}, {p:0.7, fail:{fx:{hp:-4}, why:'You got injured in week 4.'}}),
  c('No', true, 'OK.', {}),
]);
sc('he_mental','health','safety',[18,80],'🧠 Feeling low','You\'ve felt low for weeks.',[
  c('Talk to someone / a professional', true, 'Mental health is health.', {$:-150, h:12, hp:4}, {best:true}),
  c('Retail therapy', false, 'Shopping gives a short boost and a long bill.', {$:-600, h:3}),
]);
sc('he_injury_ins','health','safety',[18,60],'⛷️ Ski trip','Your first ski trip to Austria. Travel insurance: {€30}.',[
  c('Buy it', true, 'In the EU your EHIC card helps, but rescue and transport home are not covered.', {$:-30, h:6}, {best:true}),
  c('Skip it', false, 'You\'re probably fine…', {h:6}, {p:0.8, fail:{fx:{$:-3000, hp:-8}, why:'You broke your wrist. Mountain rescue and the private clinic cost €3,000.'}}),
]);
sc('he_flu','health','safety',[18,90],'🤧 Flu season','Free flu vaccines at your clinic this week.',[
  c('Get vaccinated', true, 'Prevention keeps you working.', {hp:3}),
  c('Skip it', false, 'Fingers crossed.', {}, {p:0.7, fail:{fx:{hp:-8, $:-100}, why:'You caught a bad flu.'}}),
]);
sc('he_checkup','health','safety',[40,90],'🩺 Health check','After 40, a regular health check is recommended (covered by PSD).',[
  c('Go', true, 'Early detection saves lives and money.', {hp:6}, {best:true}),
  c('Skip it', false, 'Problems found late cost more.', {hp:-4}),
]);
sc('he_alcohol','health','safety',[18,70],'🍻 Weekend drinking','Weekend drinking costs ~{€200}/month and Mondays are rough.',[
  c('Cut down', true, 'Money and health both win.', {$:2000, hp:6, d:-4}, {p:0.6, fail:{fx:{d:-4}, why:'Hard to change, but you\'re trying.'}}),
  c('Keep partying', false, '€2,400 a year plus health costs.', {$:-2400, hp:-6, h:4}),
]);

/* ===================== 11. FAMILY & FRIENDS ===================== */
sc('f_lend','family','credit',[18,80],'💸 Friend needs a loan','A friend asks to borrow {€500} "until payday".',[
  c('Lend it', false, 'Lending to friends often ends the money or the friendship.', {$:-500}, {need:500, p:0.5, win:true, mult:1, fail:{fx:{h:-6}, why:'They never paid it back.'}}),
  c('Lend only what I could give away', true, 'Treat loans to friends as gifts.', {$:-150, h:3}, {need:150, best:true}),
  c('Say no kindly', true, 'You protect both your money and the friendship.', {h:-2}),
]);
sc('f_wedding','family','spend',[24,45],'💍 Your wedding','You\'re getting married! A big wedding costs {€15000}.',[
  c('Big wedding with a loan', false, 'Starting married life with debt is a common source of stress.', {debt:['Wedding loan', 15000, 0.09, 60], h:15}),
  c('Smaller wedding paid with savings', true, 'The day matters, not the price.', {$:-5000, h:12}, {need:5000, best:true}),
  c('Tiny ceremony + savings for a home', true, 'Very smart money-wise.', {$:-1500, h:8, sav:0}),
],{cond:L => !L.flags.married, onPick:L => { L.flags.married = true; }});
sc('f_joint','family','spend',[24,60],'💑 Joint money?','You and your partner move in together. How do you handle money?',[
  c('A joint account for shared bills + own accounts', true, 'Clear and fair for many couples.', {iq:3, h:4}, {best:true}),
  c('Never talk about money', false, 'Money is a top cause of couple conflicts.', {h:-6}),
],{cond:L => L.flags.married});
sc('f_baby','family','safety',[25,42],'👶 A baby?','Your partner asks: "Should we have a baby?" A child costs ~{€300}/month (after the monthly child benefit).',[
  c('Yes, with a savings buffer', true, 'Planning makes it calmer.', {fn:L => { L.kids++; }, h:15}, {req:L => L.savings > 3000 * L.price}),
  c('Yes!', true, 'Welcome to the family!', {fn:L => { L.kids++; }, h:15}),
  c('Not yet', true, 'Your choice.', {}),
],{cond:L => L.kids < 3});
sc('f_parents_need','family','safety',[35,70],'👵 Parents need help','Your mum needs a {€2000} medical treatment.',[
  c('Pay from savings', true, 'Family emergencies are why we save.', {$:-2000, h:4}, {need:2000, best:true}),
  c('Take a loan to help', false, 'Helping with debt can hurt your own family.', {debt:['Loan for mum', 2000, 0.12, 24], h:4}),
  c('Split the cost with siblings', true, 'Sharing the load is fair.', {$:-700}),
]);
sc('f_divorce','family','home',[28,65],'💔 Divorce','Your marriage is ending. Assets must be divided.',[
  c('Use a mediator', true, 'Cheaper and calmer than a court fight.', {$:-1500, fn:L => halveAssets(L), h:-15}),
  c('Fight in court', false, 'Lawyers win, both of you lose money.', {$:-8000, fn:L => halveAssets(L), h:-25}),
],{cond:L => L.flags.married, w:0.6, onPick:L => { L.flags.married = false; }});
sc('f_kids_school','family','spend',[30,60],'🎒 School costs','Your child needs a laptop, clubs and trips: {€900} this year.',[
  c('Pay from the budget', true, 'Planned costs aren\'t emergencies.', {$:-900}, {need:900}),
  c('Buy it all on "pay later"', false, 'Adds monthly bills.', {debt:['School "pay later"', 1000, 0, 10]}),
],{cond:L => L.kids > 0});
sc('f_kids_account','family','invest',[28,60],'🧸 Savings for your child','Start a {€30}/month savings fund for your child?',[
  c('Yes, in an index fund', true, '18 years of compounding is a great gift.', {fn:L => { L.autoInvest = (L.autoInvest || 0) + 30; }}, {best:true}),
  c('Not now', false, 'Time is the most valuable ingredient.', {}),
],{cond:L => L.kids > 0});
sc('f_friends_trip','family','spend',[18,40],'🏖️ Friends\' trip','Friends plan a trip to Spain: {€700}.',[
  c('Go, paid from savings', true, 'Planned fun is healthy.', {$:-700, h:10}, {need:700}),
  c('Go on a quick loan', false, 'Fun now, painful later.', {debt:['Trip quick loan', 700, 0.55, 12], h:10}),
  c('Skip, suggest a cheaper weekend', true, 'Good friends will understand.', {h:3}),
]);
sc('f_pet','family','spend',[20,70],'🐕 Adopt a dog?','A dog costs ~{€80}/month plus vet bills.',[
  c('Adopt and set aside a vet buffer', true, 'Pets are a commitment.', {flag:'pet', h:12}, {best:true}),
  c('Not now', true, 'OK.', {}),
],{cond:L => !L.flags.pet, onPick:L => { if (L.flags.pet) L.pet = true; }});
sc('f_inherit_house','family','home',[40,80],'🏡 Inherited a country house','You inherited your grandparents\' old country house.',[
  c('Sell it and invest', true, 'Turns an old building into a growing asset.', {inv:['world', 25000]}),
  c('Keep it as a summer house', true, 'Nice, but it costs taxes and repairs.', {h:10, $:-1000}),
]);
sc('f_partner_debt','family','credit',[22,55],'🫣 Partner\'s secret debt','You discover your partner has {€6000} of quick-loan debt.',[
  c('Make a repayment plan together', true, 'Honesty and a plan beat blame.', {debt:['Partner\'s debt (shared plan)', 3000, 0.2, 24], h:-5}, {best:true}),
  c('Pay it all from your savings', false, 'Helping is kind, but without a plan it may happen again.', {$:-6000, h:-5}, {need:6000}),
],{cond:L => L.flags.married});

/* ===================== 12. DISASTERS ===================== */
sc('d_flood','disaster','safety',[20,90],'🌊 Flood','Heavy rain flooded your home. Damage: {€5000}.',[
  c('Claim home insurance', true, 'This is what insurance is for.', {$:-300}, {req:L => L.flags.homeIns, best:true}),
  c('Pay from savings', true, 'Without insurance, savings are your only cushion.', {$:-5000}, {need:5000}),
  c('Take a loan', false, 'Disaster + debt = double stress.', {debt:['Flood repair loan', 5000, 0.12, 48], h:-8}),
],{cond:L => L.housing !== 'parents' && L.housing !== 'dorm', w:0.7});
sc('d_burglary','disaster','safety',[18,90],'🦹 Burglary','Someone broke into your home and took your laptop, TV and jewellery: {€3000}.',[
  c('Claim insurance and file a police report', true, 'Insurance + documentation = money back.', {$:-150}, {req:L => L.flags.homeIns, best:true}),
  c('Replace it all on credit', false, 'Replace only what you need, from savings if possible.', {debt:['Replacement credit', 3000, 0.2, 0, 'min']}),
  c('Replace only essentials from savings', true, 'Needs first.', {$:-900, h:-6}, {need:900}),
],{w:0.7});
sc('d_carcrash','disaster','safety',[20,85],'💥 Car accident','You hit another car on a slippery road. Your civil liability insurance (TPVCA, mandatory) covers their damage, but your own car needs {€2500}.',[
  c('Pay from savings', true, 'Emergency funds cover what insurance doesn\'t.', {$:-2500}, {need:2500, best:true}),
  c('Leasing-style repair loan', false, 'More debt.', {debt:['Car repair loan', 2500, 0.15, 24]}),
  c('Sell the car, use the bus', true, 'Sometimes the best fix is less stuff.', {fn:L => { L.car = false; L.cash += 1500 * L.price; }}),
],{cond:hasCar, w:0.7});
sc('d_illness','disaster','safety',[30,90],'🏥 Serious illness','You need surgery and 3 months of recovery.',[
  c('Official sick leave + savings', true, 'Sodra sick pay + a buffer get you through.', {hp:5, $:-1500, h:-8}, {best:true}),
  c('Return to work too early', false, 'It slows recovery.', {hp:-15}),
],{w:0.6});
sc('d_card_stolen','disaster','scam',[18,90],'💳 Card stolen','Your bank card was stolen on a tram. Someone is trying to use it.',[
  c('Block it in the app immediately and report it', true, 'Fast action limits the losses; banks usually refund unauthorised payments if you report quickly.', {$:-20}, {best:true}),
  c('Wait until tomorrow', false, 'Every hour counts.', {$:-800, h:-6}),
]);
sc('d_pandemic','disaster','safety',[18,90],'😷 Lockdown','A pandemic closes shops and offices. Your income drops 30% for a year.',[
  c('Cut costs, use savings', true, 'Emergency funds were made for years like this.', {fn:L => { if (L.job) L.cash -= L.job.gross * 3; }, h:-8}, {best:true}),
  c('Borrow to keep my lifestyle', false, 'Debt to fund lifestyle digs a hole.', {debt:['Lockdown loan', 4000, 0.15, 36]}),
],{w:0.4});
sc('d_fire','disaster','safety',[20,90],'🔥 Kitchen fire','A pan caught fire. The kitchen is damaged: {€4000}.',[
  c('Insurance claim', true, 'Insured: you pay the excess only.', {$:-300}, {req:L => L.flags.homeIns, best:true}),
  c('Pay from savings', true, 'Painful, but no debt.', {$:-4000}, {need:4000}),
  c('Loan', false, 'More debt.', {debt:['Fire repair loan', 4000, 0.12, 48]}),
],{cond:L => L.housing !== 'parents' && L.housing !== 'dorm', w:0.5});
sc('d_trip_abroad','disaster','safety',[18,80],'✈️ Trip to Thailand','You\'re going to Thailand. Travel insurance: {€35}.',[
  c('Buy travel insurance', true, 'Outside the EU, a hospital can cost thousands.', {$:-35, h:8}, {best:true}),
  c('Skip it', false, 'Probably fine…', {h:8}, {p:0.8, fail:{fx:{later:['cq_noinsurance', 0, 0]}, why:'Uh-oh…'}}),
]);
sc('d_storm','disaster','safety',[20,90],'🌪️ Storm damage','A storm knocked a tree onto your car: {€1500}.',[
  c('Insurance (if you have it) or savings', true, 'Buffers turn disasters into inconveniences.', {$:-1500}, {need:1500, best:true}),
  c('Leave it broken', false, 'A broken car loses value fast.', {fn:L => { L.car = false; }, h:-6}),
],{cond:hasCar, w:0.5});
sc('d_job_injury','disaster','safety',[18,64],'🦺 Accident at work','You slipped at work and broke your arm.',[
  c('Report it officially', true, 'Work accidents are covered by Sodra insurance when reported.', {hp:-6, $:200}, {best:true}),
  c('Keep quiet to not annoy the boss', false, 'You lose the compensation you\'re entitled to.', {hp:-10, $:-400}),
],{cond:hasJob, w:0.5});

/* ===================== 13. GAMBLING (20+) ===================== */
sc('g_casino','gamble','risk',[20,80],'🎰 Casino night','Friends take you to a casino. You have {€200} in your pocket.',[
  c('Play roulette with all {€200}', false, 'The house edge means on average you lose.', {}, {gamble:200, odds:18/37, payout:2}),
  c('Set a €30 fun limit, stop when it\'s gone', true, 'If you gamble, treat it as paid entertainment with a hard limit.', {}, {gamble:30, odds:18/37, payout:2, best:true}),
  c('Just watch and have a drink', true, 'Fun without the house edge.', {$:-10, h:3}),
]);
sc('g_sports','gamble','risk',[20,70],'⚽ Sports betting app','A betting app gives you a {€50} "free bet" if you deposit {€100}.',[
  c('Deposit and bet', false, 'Free-bet offers are designed to start a habit.', {}, {gamble:100, odds:0.45, payout:2, onLose:{later:['cq_gambling', 1, 3]}}),
  c('Delete the app', true, 'The best bet is not playing.', {iq:3}, {best:true}),
]);
sc('g_scratch','gamble','risk',[18,90],'🎫 Scratch cards','Scratch cards at the shop till: {€5} each, "win up to €50,000!"',[
  c('Buy 10', false, 'Scratch cards return much less than they cost on average.', {}, {gamble:50, odds:0.1, payout:4}),
  c('Buy one for fun', true, 'A tiny amount for fun is OK.', {}, {gamble:5, odds:0.15, payout:4}),
  c('Skip', true, 'Expected value: negative.', {}),
]);
sc('g_chase','gamble','risk',[20,80],'📉 Chasing losses','You lost {€300} betting this month. A voice says: "Bet bigger, win it back."',[
  c('Bet {€600} to win it back', false, 'Chasing losses is how gambling problems grow.', {}, {gamble:600, odds:0.45, payout:2, onLose:{later:['cq_gambling', 1, 2]}}),
  c('Stop and self-exclude from gambling sites', true, 'In Lithuania you can register in the self-exclusion list.', {iq:4, h:-3}, {best:true}),
],{cond:L => L.gambled > 0});
sc('g_poker','gamble','risk',[20,70],'🃏 Online poker','A friend says he makes money playing online poker.',[
  c('Deposit {€300}', false, 'Most players lose; a few skilled ones win from them.', {}, {gamble:300, odds:0.35, payout:2}),
  c('No', true, 'Good call.', {}),
]);
sc('g_crypto_casino','gamble','risk',[20,60],'🎲 Crypto casino','A streamer promotes a crypto casino with "100% bonus".',[
  c('Deposit {€200}', false, 'Unlicensed casinos may not even pay out.', {}, {gamble:200, odds:0.3, payout:2}),
  c('Skip', true, 'Unlicensed + influencer hype = double danger.', {iq:2}, {best:true}),
]);
sc('g_lotto','gamble','risk',[18,90],'🎟️ Weekly lottery habit','Colleagues play the lottery every week: {€2} a ticket.',[
  c('Join them every week', false, '€104 a year with negative expected value.', {flag:'lotto'}),
  c('Invest the €104 a year instead', true, 'Boring, but the odds are on your side.', {inv:['world', 104]}, {best:true}),
],{cond:L => !L.flags.lotto});

/* ===================== 13. EVERYDAY DILEMMAS (more variety) ===================== */
const D = (id, cat, topic, ages, title, text, choices, x) => sc(id, cat, topic, ages, title, text, choices.map(a => c(...a)), Object.assign({w:1}, x || {}));
D('d_flatmate_rent','home','home',[19,35],'🧑‍🤝‍🧑 Flatmate is late with rent','Your flatmate can\'t pay their half ({€250}) this month. The landlord wants the full rent.',[
  ['Cover it and get a written IOU', true, 'Helping is fine, but write it down: a simple IOU with a date avoids fights later.', {$:-250, fn:L => { if (Math.random() < 0.7) L.cash += 250 * L.price; }}],
  ['Cover it, no paperwork', false, 'Verbal promises are easy to forget. 4 in 10 times this money never comes back.', {$:-250, fn:L => { if (Math.random() < 0.55) L.cash += 250 * L.price; }}],
  ['Tell the landlord it\'s not my problem', false, 'Usually both tenants are responsible in a shared contract. You both get a late-payment mark.', {h:-5, later:['cq_deposit_lost', 1, 2]}],
],{cond:renting});
D('d_overtime','work','work',[18,60],'⏰ Weekend overtime','Your boss offers paid overtime every Saturday for 3 months: about {€900} extra (gross).',[
  ['Take it and save the extra money', true, 'Extra income is the fastest way to build an emergency fund, if you save it.', {sav:550, hp:-3, d:-4}],
  ['Take it and spend it', false, 'You worked weekends and have nothing to show for it. Lifestyle grows with income.', {$:550, h:3, hp:-3}],
  ['Decline: I need rest', true, 'Rest is valid. Burnout costs more than overtime pays.', {h:4, hp:2}],
],{cond:hasJob});
D('d_payslip_error','work','work',[18,64],'🧾 Payslip looks wrong','Your net pay is {€120} lower than last month and nobody told you why.',[
  ['Compare with the payslip, ask HR in writing', true, 'Payroll mistakes happen. Checking your payslip every month is a basic money habit.', {$:120, iq:2}, {best:true}],
  ['Ignore it, it\'s probably taxes', false, 'It was a payroll error. Not checking cost you real money.', {$:-120}],
],{cond:hasJob});
D('d_bonus','work','invest',[22,64],'🎁 Year-end bonus','You got a {€1500} bonus (after tax).',[
  ['Top up the emergency fund, invest the rest', true, 'Windfalls are the easiest money to save: you never got used to having it.', {sav:700, inv:['world', 800]}, {best:true}],
  ['Pay off my most expensive debt', true, 'Paying off a high-interest debt is a guaranteed return.', {fn:L => { L.cash += payDebts(L, 1500); }}, {cond:hasDebt}],
  ['Treat myself to a trip', false, 'Fun, but a bonus spent is gone. Try "half for fun, half for future".', {$:0, h:10}],
],{cond:hasJob});
D('d_borrow_friend','family','credit',[18,70],'🤝 Friend asks to borrow','A close friend asks to borrow {€800} "until next month".',[
  ['Lend only what I can afford to lose', true, 'Rule: lend money only if you\'d be OK never seeing it again. You lent {€200}.', {$:-200, fn:L => { if (Math.random() < 0.5) L.cash += 200 * L.price; }}, {best:true}],
  ['Lend the full {€800}', false, 'Half of the time the money comes back late or never, and the friendship suffers.', {$:-800, fn:L => { if (Math.random() < 0.5) L.cash += 800 * L.price; }}],
  ['Say no kindly', true, 'Saying no to lending is OK. Help in other ways.', {h:-2}],
]);
D('d_side_freelance','work','work',[19,55],'🧑‍💻 Freelance gig','A small company wants a website/design job: {€1200}. You\'d need to register individual activity (IV) and pay taxes.',[
  ['Register IV and declare it', true, 'Declared income builds your Sodra record and keeps you safe from fines. You keep ~70% after tax and Sodra.', {$:840, iq:3, d:-3}],
  ['Take it in cash, no paperwork', false, 'Undeclared income risks fines from VMI and gives you no social insurance.', {$:1200, later:['cq_vmi', 1, 3]}],
  ['Decline', true, 'No extra income, but no extra stress.', {}],
]);
D('d_raise_offer','work','work',[24,60],'📈 Another company calls','A recruiter offers a similar job with 15% higher gross pay.',[
  ['Use it to negotiate with my boss', true, 'A real outside offer is the strongest negotiation tool.', {sal:1.1, iq:2}, {p:0.6, best:true, fail:{fx:{fn:L => { L.job.gross *= 1.15; L.job.title += ' (new company)'; }}, why:'Your boss wouldn\'t match, so you switched jobs for +15%.'}}],
  ['Switch right away', true, 'Switching jobs is often the fastest way to a raise.', {sal:1.15, h:-2}],
  ['Stay, I don\'t like change', false, 'Loyalty is rarely rewarded with pay. You left 15% on the table.', {}],
],{cond:hasJob});
D('d_moving_parents','home','home',[22,32],'🏡 Parents offer your old room','Rent is eating your income. Your parents say you can move back for a year.',[
  ['Move back and save the rent', true, 'A year of saved rent can become a home deposit or a strong emergency fund.', {fn:L => { L.housing = 'parents'; L.rent = 0; }, h:-6}],
  ['Stay independent', true, 'Independence is worth something too, if the budget works.', {h:3}],
],{cond:renting});
D('d_energy_bill','home','spend',[20,90],'⚡ Huge heating bill','Winter heating bill: {€320} this month, twice the usual.',[
  ['Pay it, then lower the thermostat by 1°C', true, 'Every 1°C lower saves ~5–6% on heating.', {$:-320, iq:1}],
  ['Ask for an instalment plan with the supplier', true, 'Utility companies usually offer free payment plans. Much better than a quick loan.', {debt:['Heating bill plan', 320, 0, 4]}],
  ['Ignore the bill', false, 'Late fees and possibly a debt collector.', {later:['cq_card_missed', 1, 1]}],
],{cond:L => L.housing !== 'dorm' && L.housing !== 'parents'});
D('d_car_insurance','home','safety',[20,80],'🚗 Car insurance renewal','Your car insurance (KASKO) renewal is {€480}. The minimum legal insurance (TPVCA) is {€150}.',[
  ['Compare 3 insurers before renewing', true, 'Comparing prices often saves 20–30% for the same cover.', {$:-360, iq:2}, {best:true}],
  ['Auto-renew without looking', false, 'Loyal customers often pay the most.', {$:-480}],
  ['Only the legal minimum', true, 'Fine for an old car. For a new or leased car, it\'s risky.', {$:-150}],
],{cond:hasCar});
D('d_phone_contract','spend','spend',[18,60],'📶 Phone contract renewal','The shop offers a new phone "for €1" on a 36-month plan at {€45}/month. Your current plan is {€15}.',[
  ['Keep my phone and the cheap plan', true, '36 × the price difference = over {€1000}. The "€1 phone" isn\'t free.', {iq:2}, {best:true}],
  ['Take the €1 phone deal', false, 'You will pay ~{€1080} more over 3 years for a phone worth ~{€700}.', {debt:['Phone plan', 1080, 0, 36], h:4}],
]);
D('d_student_loan','work','credit',[18,22],'🎓 Student loan offer','The state offers a student loan at a low, state-supported interest rate. You could use it for living costs.',[
  ['Borrow only for essentials', true, 'Cheap, state-backed loans can be fine for essentials. Borrow the minimum.', {debt:['Student loan', 2000, 0.03, 120], $:2000}],
  ['Borrow the maximum and enjoy student life', false, 'You start your career with a big debt and nothing to show for it.', {debt:['Student loan', 8000, 0.03, 120], $:8000, h:6}],
  ['Work part-time instead', true, 'No debt, but less study time.', {$:1500, d:-3}],
],{cond:L => L.student});
D('d_pension_check','invest','invest',[25,60],'🧓 Pension statement arrives','Your 2nd-pillar statement shows your fund\'s fees.',[
  ['Read it and compare fees across funds', true, 'A 1.5% fee difference can cost tens of thousands over 40 years.', {iq:3, fn:L => { if (L.pillar === 'high') L.pillar = 'low'; }}, {best:true}],
  ['Throw it away', false, 'Not looking at your pension is how high fees go unnoticed.', {fn:L => { if (L.pillar === 'low' && Math.random() < 0.3) L.pillar = 'high'; }}],
],{cond:L => !!L.pillar});
D('d_divorce','family','safety',[28,70],'💔 Breakup','Your long-term relationship ended. You shared a flat and a joint account.',[
  ['Split everything fairly in writing', true, 'Painful, but clear agreements protect both of you.', {h:-15, fn:L => { L.cash *= 0.6; L.savings *= 0.6; }}],
  ['Fight over every euro with lawyers', false, 'Lawyers won, both of you lost.', {h:-20, $:-3000, fn:L => { L.cash *= 0.5; L.savings *= 0.5; }}],
]);
D('d_baby','family','spend',[24,42],'👶 A baby is on the way!','Congratulations! Children are wonderful and expensive: about {€300} a month.',[
  ['Make a family budget and use parental leave (Sodra pays it)', true, 'Planning ahead with parental benefits keeps the family finances stable.', {fn:L => { L.kids++; }, h:15, iq:2}, {best:true}],
  ['We\'ll figure it out as we go', false, 'Without a plan, a new baby often means credit-card debt.', {fn:L => { L.kids++; }, h:12, debt:['Baby things on credit', 2500, 0.2, 0, 'min']}],
],{cond:L => L.kids < 3});
D('d_parent_care','family','safety',[38,65],'👵 Parent needs care','Your parent needs help at home: about {€400} a month for a carer.',[
  ['Share the cost with siblings and check state support', true, 'Municipalities offer care support. Splitting costs fairly avoids burning out one person.', {$:-2400, h:-5}],
  ['Pay it all myself from savings', true, 'Generous, but plan how long you can keep it up.', {$:-4800, h:-3}],
  ['Put it on a credit card', false, 'Long-term costs on a credit card become a debt spiral.', {debt:['Care costs', 4800, 0.22, 0, 'min'], h:-5}],
]);
D('d_inherit','lucky','invest',[30,80],'📜 Small inheritance','A relative left you {€8000}.',[
  ['Pay off expensive debt, then invest in an index fund', true, 'Classic order: costly debt first, then the emergency fund, then long-term investing.', {fn:L => { L.cash += payDebts(L, 8000) * L.price / L.price; }}, {best:true}],
  ['Buy a car', false, 'A car loses value every year.', {fn:L => { L.car = true; }, h:8}],
  ['Put it all into a hot crypto', false, 'Concentrating a windfall in one risky asset can wipe it out.', {inv:['pitcoin', 0], fn:L => { L.port.pitcoin = (L.port.pitcoin || 0) + 8000 * L.price; }}],
]);
D('d_fx_card','spend','spend',[18,70],'🌍 Paying abroad','You are travelling outside the euro zone. The card terminal asks: pay in EUR or local currency?',[
  ['Choose local currency', true, 'Choosing EUR lets the shop pick the exchange rate (often 5–8% worse).', {iq:2}, {best:true}],
  ['Choose EUR, it\'s familiar', false, 'Dynamic currency conversion: you paid ~6% extra on the whole trip.', {$:-60}],
]);
D('d_bank_fees','spend','spend',[18,70],'🏦 Bank fees adding up','Your old bank plan costs {€8}/month. Other banks offer free plans for young people.',[
  ['Switch to a free plan', true, '{€96} a year saved for 20 minutes of work.', {$:96, iq:1}],
  ['Too lazy to switch', false, 'Small fees, paid for decades, become hundreds of euros.', {$:-96}],
]);
D('d_tax_return','work','work',[19,64],'🏛️ Yearly tax declaration','It\'s May: time to file your income tax return (VMI EDS). You could claim back tax for your studies, pension contributions or loan interest.',[
  ['File it and claim the deductions', true, 'Many people miss refunds they are owed. You got some money back.', {$:180, iq:3}, {best:true}],
  ['Don\'t bother', false, 'You left your refund with the tax office.', {}],
],{cond:hasJob});
D('d_warranty','spend','spend',[18,70],'🛡️ Extended warranty','Buying a {€500} washing machine. The shop pushes a 3-year extended warranty for {€90}.',[
  ['Say no: the 2-year legal guarantee already covers it', true, 'In the EU, sellers must give a 2-year legal guarantee anyway.', {iq:2}, {best:true}],
  ['Buy the warranty', false, 'You paid for protection you mostly already had.', {$:-90}],
]);
D('d_returns','spend','spend',[18,70],'📦 Online order you don\'t like','You bought shoes online for {€120}. They don\'t fit and you don\'t love them.',[
  ['Return them within 14 days', true, 'EU law gives you 14 days to return most online purchases.', {iq:2}],
  ['Keep them, returning is a hassle', false, '{€120} on shoes you\'ll never wear.', {$:-120}],
]);
D('d_promotion_move','work','work',[26,55],'🌍 Promotion abroad','Your company offers you a promotion in Germany: +60% gross, but living costs are much higher.',[
  ['Compare net pay minus all costs first', true, 'Net pay after tax and real living costs matter, not the headline salary.', {sal:1.3, iq:3, h:4}, {best:true}],
  ['Take it right away', true, 'Brave! But higher costs ate most of the raise.', {sal:1.15, h:2}],
  ['Stay home', true, 'Staying close to family has value too.', {h:3}],
],{cond:hasJob});
D('d_lost_wallet','safety','safety',[18,90],'👛 Lost wallet','You lost your wallet with your bank card and ID.',[
  ['Block the card in the bank app immediately', true, 'Blocking quickly means the thief can\'t use the card. Your liability is limited.', {$:-30, iq:2}, {best:true}],
  ['Wait a few days, maybe it turns up', false, 'Someone made contactless payments with your card.', {$:-400, h:-6}],
]);
D('d_side_resell','work','spend',[18,40],'♻️ Declutter and sell','Your wardrobe and room are full of things you don\'t use.',[
  ['Sell them on a second-hand site', true, 'Turning clutter into cash: {€250} earned.', {$:250, h:2}],
  ['Keep everything', false, 'Clutter has no return.', {}],
]);
D('d_meal_prep','health','spend',[18,60],'🥡 Meal prepping','A colleague saves {€150} a month by cooking lunch on Sundays.',[
  ['Try it for a month', true, 'Small habits like meal prep add up to thousands a year.', {$:150, hp:2, d:-3}],
  ['Keep buying lunch', false, 'Convenience costs ~{€1800} a year.', {$:-150}],
],{cond:hasJob});
D('d_union','work','work',[20,60],'✊ Join the union?','Colleagues are joining a trade union: {€10}/month. They negotiate pay and help in disputes.',[
  ['Join', true, 'Unions help with fair pay and legal support in disputes.', {$:-120, sal:1.03}],
  ['Don\'t join', true, 'Your choice. You\'re on your own in a dispute.', {}],
],{cond:hasJob});
D('d_fake_reviews','spend','scam',[18,70],'⭐ "5-star" supplement','An online shop sells a "miracle" supplement for {€90} with thousands of 5-star reviews.',[
  ['Check independent reviews first', true, 'Fake reviews are common. Independent sources reveal the truth.', {iq:2}, {best:true}],
  ['Buy 3 boxes', false, 'It did nothing. The reviews were fake.', {$:-270}],
]);
D('d_identity','safety','scam',[18,90],'🪪 Your ID photo was leaked','A shop you used had a data leak. Your ID copy might be online.',[
  ['Set up loan-application alerts and a credit freeze', true, 'Monitoring your credit history stops fraudsters taking loans in your name.', {iq:3}, {best:true}],
  ['Do nothing', false, 'Someone took a quick loan in your name.', {later:['cq_scam_data', 1, 2]}],
]);
D('d_side_bet_friend','gamble','risk',[20,60],'⚽ Sports bet with friends','Your friends bet on every match. They want you in: {€20} a match.',[
  ['Watch, but don\'t bet', true, 'Bookmakers build a margin into every bet.', {iq:1}],
  ['Join every week', false, 'Small weekly bets add up to over {€1000} a year, and the house wins.', {$:-500, h:3, later:['cq_gambling', 2, 4]}],
]);
D('d_retire_early','invest','invest',[50,63],'🏖️ Retire early?','You could stop working now and live off savings until the state pension at 65.',[
  ['Calculate: savings ÷ yearly costs', true, 'The math decides. The rule of thumb: your investments should cover ~25× your yearly costs.', {iq:3}, {best:true}],
  ['Just quit, life is short', false, 'Without a plan, early retirement can mean running out of money at 80.', {lose:true, h:10}],
],{cond:hasJob});
D('d_reverse_mortgage','invest','credit',[65,90],'🏠 Release equity from your home?','A company offers cash now in exchange for part of your flat\'s value later.',[
  ['Read the full cost and ask family first', true, 'Equity release often costs a lot of the home\'s value. Get independent advice.', {iq:2}],
  ['Sign today, they\'re so friendly', false, 'You gave away a big chunk of your home for little cash.', {$:8000, fn:L => { L.home *= 0.6; }}],
],{cond:owns});
D('d_lottery_grandkid','family','risk',[60,90],'🎟️ Grandkid sells "lucky tickets"','A teen relative wants you to invest in their friend\'s "100× guaranteed" coin.',[
  ['Explain why "guaranteed" is a red flag', true, 'Teaching the next generation is the best investment.', {iq:2, h:3}],
  ['Put {€2000} in to support them', false, 'The coin was rug-pulled a week later.', {$:-2000}],
]);
