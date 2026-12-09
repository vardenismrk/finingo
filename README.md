# FinLife

Hackathon app · MNG304 Topic 10 · Challenge **F4 · Money basics nobody taught us**

**Live link:** https://vardenismrk.github.io/finingo/ (repository name: `finingo`)

## Who it is for
Young people in Lithuania (18–26) starting their first job, renting their first flat or opening their first investing app.

## The problem
They start working, renting and investing without the money basics (payslips and taxes, rental contracts, "buy now, pay later", inflation, credit, investing, scams), and they learn from mistakes and TikTok.
Only 18% of EU adults have a high level of financial literacy, and young people are among the groups that score lowest (Flash Eurobarometer 525, European Commission, 2023).

## What the app does
**FinLife is a money life simulator.** You type your name, choose male, female or "prefer not to say", and start life at 18 in a Lithuanian city with a random family background. Press **+ Age 1 year** and life happens. You die one day, see how you did, and try to beat your last life.

- **Your character on the side:** a drawn character who grows older (glasses, grey hair, a cane) and looks paler when health is low.
- **A wardrobe:** buy shirts, trousers, shoes and accessories. Parody luxury brands (Gucco, Balenciago, Rolax and others) add a little luck, at a high price.
- **Luck is a percentage:** it is your yearly chance of a lucky moment. Everyone starts at 1%, and even the most expensive full outfit only takes you to 5%.
- **Nothing stays hidden:** each year a 💡 nudge points to something you haven't tried yet, with a shortcut and an Ignore button. Examples: your shirt wore out (→ wardrobe), you turned 20 (→ gambling), you have cash but no savings, you haven't joined a pension fund, you have no driving licence.
- **Learn one thing a year:** every year has a lesson card, and pressing "+1 year" asks an ABCD question about it.
  - A right answer unlocks ⭐ extra options in that year's decisions.
  - A wrong answer locks 🔒 the best option.
- **More than 300 situations:** jobs, scams, broken phones and laptops (again and again), spending temptations, credit cards, quick loans, pensions, family, disasters, gambling (from age 20) and rare 🍀 lucky moments. Some lucky moments are get-rich-quick schemes that are usually scams. Situations don't repeat within a life.
- **Consequences come later:** ignore a broken phone and a year later you miss a job offer; miss a card payment and you can't get a mortgage; cash work without declaring it and the tax office (VMI) finds it.
- **Check the contract before you sign:** every job, rental, loan, gym and mortgage contract has 1–5 hidden mistakes. Examples:
  - a non-refundable 3-month deposit;
  - a 6-month trial period (the legal maximum in Lithuania is 3);
  - "overtime included";
  - envelope wages;
  - a BVKKMN (APR) of 49%;
  - auto-renewal for 24 months.

  Tap the ones you wouldn't sign: spotted mistakes get fixed, and missed ones cause consequences later. The result links each mistake to the yearly lesson where you learned it.
- **Named universities and employers with requirements (all invented):** which universities and jobs you can get into depends on your earlier decisions:
  - your school exam score;
  - a prep course and volunteering;
  - discipline;
  - right quiz answers;
  - work experience;
  - a driving licence;
  - a clean credit history;
  - no tax problems;
  - even a phone you didn't fix.
- **Focused on the brief:** first job (payslip, contract, taxes) and first flat (rent, deposit, utilities, budget) come up most often, in both lessons and situations.
- **Every decision is explained:** ✅ why it helps or ⚠️ why it hurts, with real numbers.
- **Investing with real risk:** a savings account, an index fund, bonds, stocks (Mapple, Teslo, Nvidio…), crypto (Pitcoin, Etherion…) and meme coins that can be **rug-pulled**. Returns are random and you can lose money.
- **Health and discipline:** the gym, healthy food, walks, the doctor and therapy. Discipline fades every year, and if it gets too low you pay for the gym but never go.
- **Streaks:** good answers and good decisions build a 🔥 streak. Every 5 in a row unlocks a reward.
- **The death screen:** net worth in today's euros, a net-worth chart, taxes paid, interest paid, and "what to do better next life".

## Course theory inside the app (press 🔍 Theory to see the labels)
| Theory | Where you see it in FinLife |
|---|---|
| Value Proposition Canvas | **My canvas** tab: your pains and gains are learned from your own decisions, the value map lists FinLife's pain relievers per topic, and a fit score shows how much of the problem the app has solved for you. Every situation is labelled with the pain it relieves. |
| Customer segments | **Who pays** tab: student (free, the user pays nothing), university and employer (the payer is not the user). Switching it changes how the next life starts (dorm, or a job offer from an employer). |
| Rapid prototyping and testing with real users | **Lab** tab: the main hypothesis plus one per topic, a ≥70% success rule, Keep / Change / Kill decisions, recording classmate tests, CSV export, a backlog and the version history. Every death screen asks the player for feedback. |
| Rogers, diffusion of innovations | **Lab**: the 5-attribute table per topic with warnings, and the adoption curve showing where FinLife is now. **In the game:** trialability (each life is a free, safe trial), observability (share your life story), low complexity (one decision at a time) and relative advantage (your own numbers). |

## Built with
Claude Code (AI coding agent) · plain HTML, CSS and JavaScript (`index.html`, `style.css`, `data.js`, `scenarios.js`, `game.js`) · GitHub Pages. No API keys, no accounts, no database: progress and test results are saved in the browser (localStorage).

## Notes
- Tax maths is Lithuania 2026, simplified:
  - Employee contributions: Sodra 12.52% + health insurance (PSD) 6.98%.
  - Tax-free amount (NPD): €747 at the minimum wage of €1,153, reduced by 0.49 × (gross − 1,153).
  - Income tax (GPM): 20%.
  - The 2nd-pillar pension (3%) is optional in the game.
- All people, brands, coins, companies and prices in the app are invented parodies. This is a learning prototype, not financial advice.

## Team
Builder · Product lead · Researcher · Tester and video lead (first names only)
