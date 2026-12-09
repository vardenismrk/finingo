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

## What the AI got wrong, and how we fixed it
- It could not create the GitHub repository itself (no permission), so we created `finingo` on github.com and the AI pushed to it.
- The Rogers table first coloured high complexity green (good) instead of red; fixed.
- The Lab first showed too many Rogers warnings, so we tightened the rule so only real problems are flagged.
- (add your own findings from testing here)

## Course theory behind our solution: where the user sees it
- Value Proposition Canvas: onboarding (jobs, pains, gains), the "My canvas" tab (fit score, gaps), and the end of every lesson (Job/Pain/Gain card).
- Customer segments: the "Who pays" tab; switching it changes the path.
- Rogers: adopter category nudges on the path, the adoption curve and 5-attribute table in the Lab, and the payday reminder / share card / no-sign-up badges.
- Rapid prototyping and testing: the Lab tab (hypotheses, live test results, decisions, version history).

## AI-use declaration
- Tools: Claude Code (Anthropic) wrote the code; GitHub Pages hosts it.
- What for: writing the HTML, CSS and JavaScript; drafting the lesson texts, README and this log.
- What we checked: the tax maths against the 2026 rules (Sodra 19.5%, NPD 747 − 0.49 × (gross − 1,153), GPM 20%); every lesson played through on a phone; no keys or passwords in the repository.
- What we changed: (fill in)
