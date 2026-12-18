# Dress rehearsal 2.2: faster, sharper, a report people act on (2026-12-18)

Approved by the owner on 2026-12-18 (companion driver in its own repo; report mockup reviewed before it's built). Based on the first run without the in-app browser
(Playbooq, PlayStation connect, 4 personas, 2026-12-18).

## Where the time went in that run

About 1.5 hours end to end. The personas themselves took **92 s, 94 s, 117 s and 220 s** (about 15–22 browser
actions each). Everything else was overhead:

| Overhead | About | Cause |
|---|---|---|
| Building the harness | 45 min | In-app browser at its tab limit; Playwright version mismatch; a driver and a stand-in written from scratch |
| Waiting | 10 min | Persona 4 needed a different app-wide setting, so it couldn't run with 2 and 3 |
| Triage by hand | 20 min | Free-text reports merged into findings.json by hand; screenshots opened one by one |
| Reproducing | 10 min | Re-walking each finding by hand |

**So the browser engine isn't the bottleneck.** A Rust driver or a faster CLI would save milliseconds per action;
the minutes go to setup, model turns, and hand triage. The plan attacks those, and each change also raises quality.

## 1. Speed without losing quality

| # | Change | Faster because | Better because |
|---|---|---|---|
| S1 | **Ready-made persona driver, as a companion** (its own repo and package, since the plugin ships no code; the skill describes its contract and uses it when present) | No harness to write: setup goes from ~45 min to ~2 | The same tested driver every run |
| S2 | **Smaller, smarter page reads**: after each action the driver returns what changed (not the whole tree), plus a log of brief messages (toasts, alerts) since the last look; several actions can go in one call | Fewer, shorter model turns (the real cost) | Personas stop missing short messages (two "nothing happened" reports in this run) |
| S3 | **Parallel waves by default**: each persona is a background worker (subagent, task or process, whatever the agent has), at most 4 at once, grouped by the app-wide settings and accounts they need | Personas overlap instead of queuing | Same frozen build per wave; no state leaks |
| S4 | **Structured persona reports**: personas answer in the findings schema, not prose; the runner merges and dedupes automatically | Triage drops from ~20 min to a review | Consistent fields; nothing lost in merging |
| S5 | **Action log and replay**: the driver records every persona's steps; the runner reproduces a finding by replaying to that step | Reproduction is a replay, not a re-walk | Exact repro steps in the report, from what actually happened |
| S6 | **Saved setup**: cast, stand-ins and the reset script live with the project | A rerun is minutes | The same panel becomes a regression suite |

Model guidance (agent-agnostic wording): personas on a fast mid-size model, triage and verdict on the strongest.

## 2. Sharper findings

| # | Change |
|---|---|
| Q1 | **Code pointers, added by the runner** (personas still never read code): file and line, component or element, found from the reproduction. Each finding gets a ready-to-paste fix prompt. |
| Q2 | **Ideas, not only critique**: each persona report gets an Ideas section (features, layout, design), each tied to the moment that prompted it. The runner merges them and ranks by how many personas' problems they'd solve. They go to the owner as decisions, never built automatically. |
| Q3 | **Optional expert seat**: a designer or domain expert who reviews the same flow for ideas, kept apart from the user panel's numbers. |
| Q4 | **Agreement ranking, for findings and ideas alike**: personas differ, so what several of them hit or propose on their own is the strongest signal. Findings rank by severity, then by how many personas hit them; ideas rank by how many personas proposed them, then by how many findings they'd solve. The report shows it as "3 of 4 personas" with a small meter, and puts the most agreed-on items first. One persona's taste stays visible but ranks last. |

## 3. The report, redesigned

What's wrong with the current one (rendered from this run):

- All 17 findings get equal weight in one long list; the blocker looks like the minor ones.
- The chips are cryptic and repeat each other ("seen once", "seen", "code", "size S").
- The funnel table overflows its width (the last column is cut off) and squeezes persona names into a thin column.
- No screenshots, code pointers or fix prompts on the page, though the data has them.
- The panel table repeats the funnel; test-setup artifacts sit among real findings.

Direction (a mockup comes first, for the owner's design review):

- **Top**: verdict and one-line reason, with goal reached, known issues caught and open blockers.
- **Fix next, open by default**: blockers and major findings as cards. Each card: the quote, steps, expected vs actual,
  screenshot, code pointer, Copy fix prompt.
- **Ideas, ranked by agreement**: the ideas most personas proposed on their own come first, each with who proposed it,
  the moment behind it and the findings it would solve.
- **Folded by default**: minor findings, For you to decide, Ruled out (artifacts, not reproduced), What worked,
  Not covered.
- **Funnel as a compact heatmap** that fits the width, with persona details on hover or expand, replacing the
  panel table.
- **Plain chips**: severity by colour, then type, how many personas, status.
- **Usable**: filters and search, keyboard, print/PDF, light and dark, export to issues (Markdown, GitHub, Jira).
- **Look**: official and forward-looking, without becoming a dashboard template. Built with the frontend-design skill
  and reviewed by the owner before release. The template stays an optional add-on on the readme-assets branch.

## Open decisions for the owner

1. **The companion driver**: its own repo and package, linked from the README (the plugin text stays free of code,
   commands and web addresses)? The alternative is keeping it as a description only, so every run builds its own.
2. **The report**: approve the direction, then review a mockup before it's built?

## Tasks and checks

| Task | Done when |
|---|---|
| Companion driver (S1, S2, S5) | Drives this run's 4 briefs unchanged; returns change-only reads and a message log; replays a recorded finding |
| Skill text (S3, S4, S6, Q1–Q3) | A dry run on a small flow produces findings.json with code pointers and ranked ideas, with no hand merging |
| Report | Mockup approved; renders this run's findings.json with the blocker first and the rest folded; no horizontal overflow at 1280 or 390 |
| Proof | Rerun the Playbooq PlayStation panel on the fixed build and compare time and findings with this run (1.5 h; 17 findings; 3 of 4 known issues caught) |

## Proof run (2026-12-18, same panel, build with the three fixes)

| | First run (2.1) | Proof run (2.2) |
|---|---|---|
| Wall clock, setup to the last persona report | ~1.5 h | 8.4 min (two waves of two, in parallel) |
| Persona time (agent) | 94 / 92 / 220 / 117 s | 78 / 80 / 176 / 146 s (persona 4 got further: it turned import on and linked) |
| Browser time per action | ~750 ms | ~225–400 ms |
| Model calls per persona | 19 / 19 / 22 / 14 | 15 / 15 / 19 / 26 |
| Reached the goal | 3 of 4 | 4 of 4 |
| Known issues caught (back-test) | 3 of 4 | 3 of 4 |
| Findings | 17 (1 artifact) | 16 (1 artifact), 14 ideas ranked by agreement |

- The fixes held: the admin switch turns import on, focus returns to the switch, the code reminder and the sync
  wait show. The run also found a regression in one fix (the waiting Sync button was skipped by Tab), now fixed.
- Most agreed-on idea: list the imported games (3 of 4).
- Setup was fast because the stand-in, reset script and driver were reused (S1, S6). Personas handed in structured
  reports; two did it through the driver's new report action.
