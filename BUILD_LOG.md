# FinLife (repo: finingo): build log

- **Challenge:** F4 · Money basics nobody taught us
- **App link:** https://vardenismrk.github.io/finingo/?v=4
- **GitHub repository:** https://github.com/vardenismrk/finingo
- **Team:** (first names)

## First prompt (copied exactly)
We pasted the full hackathon brief (challenges F1–F4, rules and course pages), followed by:

> pick the easies to make, write me all the concepts then i will choose, it has to be original and standing out.

We then chose F4 and asked: *"what do you think about this, but with duolingo style app?"*

## Three biggest changes we asked the AI for
1. **From lessons to a life simulator.** Version 1 was a Duolingo-style lesson path. We asked for a game where you build a life from age 18 with real financial decisions, see every stat (money, debt, net worth, health, age), die, and start over. Each life is different.
2. **Learning built into every year.** We asked for these, so the app teaches and doesn't only entertain:
   - A lesson and an ABCD quiz every year. A right answer unlocks better options; a wrong one locks the best option.
   - Consequences that come years later.
   - 300+ situations: scams, broken phones, gambling from age 20, lucky moments and get-rich-quick traps.
   - Stocks, crypto and meme coins with rug pulls.
   - A character who grows up, with a wardrobe where luck is shown as a %.
   - Health and discipline, and 5× streak rewards.
3. **The key basics made hands-on.** We asked for:
   - Contracts (job, rent, loan, gym, mortgage) with 1–5 hidden mistakes to find before signing, each linked back to its lesson.
   - Named universities and employers whose entry requirements depend on earlier decisions.
   - More focus on the first job and the first flat.
   - A yearly nudge so every feature gets discovered.

## What the AI got wrong, and how we fixed it
- **Repository:** it could not create the GitHub repository (no permission). We created `finingo` ourselves and the AI pushed to it.
- **Too easy to get rich:** living with parents cost almost nothing, so every player got rich. We added lifestyle spending that grows with income.
- **Endless debt:** a player with no income could pile up 25% debt without limit (−€15 million). We added simplified social assistance and personal bankruptcy.
- **Mixed euros:** death-screen totals mixed old and new euros. They are now shown in today's euros.
- **Rogers table colours:** the table first coloured high complexity green instead of red. Fixed.
- **Early deaths:** characters died in their 30s–40s because health fell too fast. We slowed it and added recovery when young.
- **Free bad choices:** some monthly habits (restaurants, game skins) cost €0, so the bad choice had no cost. Fixed.
- **Confusing luck:** luck was an abstract number (a watch gave "+8 luck"). It is now a % chance with a 5% cap.
- **Crash:** automated play found a crash when a job's field (arts, teaching) had no employer list. Fixed.
- **Old version after updates:** testers kept seeing the old version because of browser caching. We added `?v=4` to the link.

## The course model inside our app, and where the user sees it
Press **🔍 Theory** in the top bar: every part of the screen gets a label naming the model behind it.

| Course model | Where the user sees it |
|---|---|
| **Value Proposition Canvas** (jobs, pains, gains) | The **My canvas** tab is built from the player's own decisions: pains = topics with costly choices, gains = topics with smart moves. It also shows the job to be done, the value map (FinLife's pain relievers and gain creators) and a fit score. Every situation and contract carries a "Pain reliever" label, and the death screen lists "what to do better next life". |
| **Customer segments** (who pays) | The **Who pays** tab: student (the user doesn't pay), university, and employer (the payer is not the user). Each has its own jobs, pains, gains, price and channel. Switching changes the next life: a dorm start, or a job offer from an employer. |
| **Rapid prototyping and testing with real users** | The **Lab** tab: a main hypothesis plus one per topic, a ≥70% success rule, Keep / Change / Kill decisions, recording classmate tests, CSV export, a backlog and the version history (v1 → v3.1). Every death screen asks the player for feedback. |
| **Rogers, diffusion of innovations** (what makes a habit get adopted) | **Lab:** a 5-attribute table per topic (advantage, compatibility, complexity, trialability, observability) with warnings, and the adoption curve showing where FinLife is. **In the game:** trialability (each life is a free trial), observability (share your life story), low complexity (one decision at a time, yearly nudges) and relative advantage (your own numbers). |

## AI-use declaration
- **Tools:** Claude Code (Anthropic) wrote the code. GitHub Pages hosts it.
- **What for:** writing the HTML, CSS and JavaScript, and drafting the scenarios, lessons, contracts, README and this log.
- **What we checked:**
  - the tax maths against the Lithuanian 2026 rules (Sodra 12.52% + PSD 6.98%, NPD 747 − 0.49 × (gross − 1,153), GPM 20%);
  - full lives played automatically, with every button clicked, on phone and desktop sizes, with no errors;
  - no keys or passwords in the repository.
- **What we changed:** (fill in your own edits and test findings)
