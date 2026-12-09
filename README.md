# Finingo

Hackathon app · MNG304 Topic 10 · Challenge **F4 · Money basics nobody taught us**

**Live link:** https://vardenismrk.github.io/finingo/

## Who it is for
Young people in Lithuania (18–26) starting their first job, renting their first flat or opening their first investing app.

## The problem
They start working, renting and investing without the money basics (payslips and taxes, rental contracts, "buy now, pay later", inflation, credit, investing), and they learn from mistakes and TikTok.
Only 18% of EU adults have a high level of financial literacy, and young people are among the groups that score lowest (Flash Eurobarometer 525, European Commission, 2023).

## What the app does
- **Main feature:** a path of 2-minute *life moments* instead of boring topics: your first payslip, your first flat, "pay later" at checkout, €1,000 under the mattress, the credit card trap, and "TikTok says it will 10×". Each one is an interactive simulation with real numbers (Lithuania 2026 tax rules, simplified), with XP and a streak.
- **Second feature:** an own-salary calculator (gross → net), inflation and compound-interest sliders, and a payday reminder.

## Course theory inside the app
| Model | Where the user sees it |
|---|---|
| **Value Proposition Canvas** | Onboarding collects the user's job, pains and gains, and the path reorders itself by those pains. **My canvas** shows the customer profile next to Finingo's value map, with a fit score; a pain with no lesson gives the warning "No pain reliever yet" and goes to the backlog. Every lesson ends with a Job ✔ · Pain relieved ✔ · Gain created ✔ card. |
| **Customer segments** | **Who pays** switches between Student, University and Employer. It shows the user vs the paying customer, a price hypothesis and each segment's own jobs, pains and gains, and **changes the path** (an employer onboarding pack starts with the payslip; a university pack starts with the first flat). |
| **Rogers: diffusion of innovations** | The adopter category (innovator → laggard) comes from onboarding, is shown on the adoption curve, and changes the nudges on the path. The five attributes appear in the app: trialability (no sign-up), relative advantage (your own salary), compatibility (payday reminder), observability (share result card), and a 1–5 rating table per lesson with warnings such as "Too complex to be adopted: split it". |
| **Rapid prototyping and testing** | **Lab**: one hypothesis per lesson with a success rule (≥70% 👍), live results from in-app feedback and recorded classmate tests, an automatic Keep / Change / Kill decision, and a version history. |

Press **🔍 Theory** at the top: every part of the screen is then labelled with the course model behind it.

## Built with
Claude Code (AI coding agent) · plain HTML, CSS and JavaScript in one file · GitHub Pages. No API keys, no accounts, no database: progress and test results are saved in the browser (localStorage).

## Notes
- Tax maths: Lithuania 2026, simplified. Employee Sodra 12.52% + health insurance (PSD) 6.98%; tax-free amount (NPD) €747 at the minimum wage of €1,153, reduced by 0.49 × (gross − 1,153); income tax (GPM) 20%. No 2nd-pillar pension contribution and no extra reliefs.
- All people, companies, prices and scenarios in the app are invented examples. This is a learning prototype, not financial advice.

## Team
Builder · Product lead · Researcher · Tester and video lead (first names only)
