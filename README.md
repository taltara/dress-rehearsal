<img src="https://raw.githubusercontent.com/taltara/dress-rehearsal/readme-assets/icon.jpg" alt="Dress rehearsal" width="160" align="right">

# Dress rehearsal

**Real user experience and input, before your first user.** Like [MiroFish](https://github.com/666ghj/MiroFish) for
UI: a panel of simulated people walks your real, running build in a browser and shows you where they misread,
hesitate or quit. Your coding agent reproduces each finding, fixes it between rounds, and signs off only when fresh
personas get through the final build.

**An essential gate for every feature you build.** Code review checks the code. A dress rehearsal checks what people
will do with it.

Created by **Tal Tarablus** ([@taltara](https://github.com/taltara)) · thetalosteam@gmail.com

![Example report](https://raw.githubusercontent.com/taltara/dress-rehearsal/readme-assets/report-example.jpg)

## In numbers

From five live runs on two products (Nov–Dec 2026):

- **75 findings, about 15 a run**, across two products.
- **2.4 / 5**: the average score personas gave on a first run. That gap is what your first real users would have met.
- **31 of 31** findings from two runs on GETFIT's training calculators fixed and re-checked before launch.

## What makes it different

Asking an agent to "pretend to be a user" gets you agreeable opinions. A dress rehearsal is a discipline loop with
receipts:

- **It checks itself.** Tell it the bugs you already know about; the personas aren't told. The report says how many
  they caught, so you know what a clean result is worth.
- **Nothing is fixed on a persona's word.** Every finding is reproduced first. What can't be reproduced, or was
  caused by the test setup, is ruled out on the record.
- **Rounds, then a fresh verification.** Fixes go in between rounds. Personas who weren't told what changed walk
  the final build, and their results decide the verdict: Ship, Ship after fixes, Hold, or Not signed off.
- **Behaviour, not promises.** It counts who reached the goal, in how many steps, and where they quit. Return visits
  are staged by moving stored dates back days, not asked about.
- **A panel that isn't one person ten times.** Quotas (a sceptic, a small phone, a returning user, an access need,
  another language or right-to-left) and a deck of disruptions: reloads, typos, the back button, slow networks,
  coming back eight days later.
- **You choose who's on it.** Say the mix when you ask: *"make some of them Xbox players"*, *"all of them not
  technical"*, *"some like this, some like that"*. The panel leans that way, and the report says how each kind of person did.
- **You see it before it starts.** A short setup, filled in from what you asked for: what they'll do, how many, who's
  coming. Change it, cancel it, or leave it and it starts by itself after a minute.
- **Watch it live.** In Claude Code, a panel shows each person's screen, what they're doing and what surprised them, then
  the verdict.
- **They say what they expect first.** Before a press that matters, each person says what they think will happen. When
  something else does, that's a finding, even if they got through.
- **Fixes stay fixed.** Each verified fix becomes an automated test in your project, seen failing before the fix.
- **Results you can act on.** One `findings.json` and a short summary in chat with a fix list. The optional HTML
  report (below) adds **Copy as issue** and **Copy fix prompt** to every finding.
- **Owners decide.** Feature requests and matters of taste go to you as decisions, not into the code.

## How a run goes

| Tier | Personas | For |
|---|---|---|
| Quick | 3 + 1 to verify | One screen or a fix batch |
| Standard | 6 in two rounds + 2 to verify | A new flow before release |
| Full | 12 in three rounds + 2 to verify | Launch, onboarding, money, health |

1. You get the setup with everything filled in. It starts on its own after a minute unless you change or cancel it.
2. Each round walks one frozen build. Personas run in the background, in parallel waves of up to four, each in its own
   clean browser.
3. Findings and ideas are merged and ranked by how many personas hit or proposed them on their own. Each finding is
   reproduced, pointed at the code that causes it, and fixed between rounds.
4. Fresh personas verify. If they hit a new blocker, it's fixed and verified again.
5. Verified fixes are kept as automated tests.
6. You get the chat summary and `findings.json`.

## More ways to use it

- **Check a change:** *"Can people check this before I merge?"* It reads what changed, picks the four people most likely
  to trip on it, and walks only those screens.
- **Compare two versions:** *"Which of these two is better?"* The same people walk both, and you see where each version
  loses them.
- **Reality check:** *"Here's what users wrote us. How did the rehearsal do?"* It scores the last run against real
  reports and adds the people it was missing to the next panel.

## Used on

- **[GETFIT](https://iget.fit)**: streamlined how people work through complex training plans and protocols.
- **[Playbooq](https://playbooq.gg)**: removed the friction from scheduling and managing a gaming library.
- **Loby**: made the main user flow reliable and easy to use.

## Install

**Claude Code**

```
/plugin marketplace add taltara/dress-rehearsal
/plugin install dress-rehearsal@dress-rehearsal
```

**Other agents that read Agent Skills**: copy `skills/dress-rehearsal/` into your agent's skills folder. The skill
itself is plain Markdown; it needs a browser tool and subagents to run.

Type `/dr` followed by what to test, or just ask for a persona run on the flow you just built: *"Do a dress rehearsal of the checkout before we release."* Add who you
want on the panel, in your own words: *"Make some of them first-time buyers and a couple who aren't technical."*

**Needs:** an agent that can drive a browser against a running build (a built-in browser, Playwright or a browser
MCP) and subagents.

**The panel** (the setup card and the live view) needs Claude Code 2.1.354 or later, in the desktop app or a terminal. On
older versions, on other agents, or when the chat isn't open on screen, the same setup is posted in the chat instead.
The live view follows the persona driver's log.

**Recommended: the persona driver.** [dress-rehearsal-driver](https://github.com/taltara/dress-rehearsal-driver) gives
every persona its own isolated browser through one shell command: short change-only answers, no missed toasts, and a
replayable log of every step. It's what lets personas run in parallel, and it works with any agent that can run a
shell command.

**Optional HTML report:** the offline `report.html` (the verdict, what to fix next and where it comes from, the ideas
most personas proposed, every row opening to all its data) is a separate page template, not part of the plugin. Read it and its instructions on
[its own page](https://github.com/taltara/dress-rehearsal/blob/readme-assets/report-page.md), and render a run's
`findings.json` with it when you want one.

## What's inside

| File | What it is |
|---|---|
| `SKILL.md` | The loop, verdict rules, chat summary shape, red flags |
| `setup.md` | What you see before a run starts, and what makes it start |
| `cast-and-scenarios.md` | Tiers, quotas, the disruption deck, goals with a finish line, the back-test |
| `brief-template.md` | The persona brief and its pre-launch checklist |
| `harness.md` | Running safely in a shared browser: resets, time travel, harness artifacts |
| `report-template.md` | Triage rules and the written report |
| `report-schema.md` | The `findings.json` format |
| `run-modes.md` | Checking a change, comparing two versions, keeping fixes as tests, the reality check, custom counts, report-only runs, verification personas, no browser |

**What the plugin runs.** The skill is plain Markdown. The panel is a small readable module in `hooks/` (tests in `tests/`) that
adds `/dr`, a tool that shows the setup and a tool that shows the live view. While a run is on, it reads that run's own
folder: each persona's action log and a small picture of their screen. It sends nothing, fetches nothing, starts no other
program and changes no files. `/dr` passes your request on to Claude as a message in the chat.

## Honest limits

These are simulated people. They don't get tired, use their thumbs, or lose interest over a week. A persona run
finds what a careful newcomer would trip on; it doesn't replace watching real users.

How the skill itself was tested, with and without it: [docs/testing.md](docs/testing.md).

## Contributing and contact

Issues and discussions are open. For collaborations: thetalosteam@gmail.com.

## License

MIT © Tal Tarablus. If you build on it, a link back is appreciated.
