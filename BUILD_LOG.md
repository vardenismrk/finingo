# Finingo: build log

Team:
App link: https://vardenismrk.github.io/finingo/
GitHub repository: https://github.com/vardenismrk/finingo
Challenge: F4 · Money basics nobody taught us

## First prompt (copied exactly)
(paste your first prompt to Claude here)

## Three biggest changes we asked the AI for
1. A Duolingo-style learning path, but built around life moments (first payslip, first flat, "pay later") instead of topics, with Lithuanian 2026 tax rules.
2. Putting the course theory inside the app: a personal Value Proposition Canvas with a fit score, a Lab with hypotheses and Keep/Change/Kill decisions, Rogers' attributes and adopter categories, and a "Who pays" segment switch that changes the app.
3. A "Theory lens" button that labels every part of the screen with the course model behind it.
4. Remaking the app as a life simulator: start at 18, make real financial decisions every year, see all the stats (money, age, debt, net worth, health, happiness), die and start over, with a different life each time.

## What the AI got wrong, and how we fixed it
- It could not create the GitHub repository itself (no permission), so we created `finingo` on github.com and the AI pushed to it.
- The Rogers table first coloured high complexity green (good) instead of red; fixed.
- The Lab first showed too many Rogers warnings, so we tightened the rule so only real problems are flagged.
- In the first life-simulator version, living with parents cost almost nothing, so players got unrealistically rich; we added lifestyle spending that grows with income.
- A player with no income could pile up endless 25% debt (−€15 million!); we added simplified social assistance and personal bankruptcy.
- Totals on the death screen mixed old and new euros; they are now shown in today's euros.
- (add your own findings from testing here)

## Course theory behind our solution: where the user sees it
- Value Proposition Canvas: onboarding (jobs, pains, gains); events that relieve your pains come up more often and are marked 🎯; the "My canvas" tab (fit score, gaps); the death screen.
- Customer segments: the "Who pays" tab; switching it changes how every new life starts.
- Rogers: adopter category nudges, the adoption curve and 5-attribute table in the Lab, trialability (each life is a safe trial), observability (share your life story).
- Rapid prototyping and testing: the Lab tab (hypotheses, live test results, decisions, version history).

## AI-use declaration
- Tools: Claude Code (Anthropic) wrote the code; GitHub Pages hosts it.
- What for: writing the HTML, CSS and JavaScript; drafting the lesson texts, README and this log.
- What we checked: the tax maths against the 2026 rules (Sodra 19.5%, NPD 747 − 0.49 × (gross − 1,153), GPM 20%); many full lives played through on a phone-sized screen; no keys or passwords in the repository.
- What we changed: (fill in)
