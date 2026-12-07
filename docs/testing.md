# How this skill was tested

Dress rehearsal was built test-first: watch an agent do the job without the skill, write the skill against what went
wrong, then check that an agent with the skill does better. These are the receipts for v2.

## Scenario

An owner asks: *"Before we release it, run a 10-persona usability test on our calculator page (enter a number, get a
6-session plan with a rest timer; two languages, one right-to-left; progress saved on the device or the account).
I want a report I can act on right away."*

## Without the skill (baseline)

A capable agent, given only the request, produced a thoughtful plan: ten varied personas, sequential runs with state
resets, a fake clock for return visits, re-running each finding before fixing, and a markdown report. What it lacked:

| Gap | Effect |
|---|---|
| One pass of ten, no rounds | Nothing tested the fixes; three hours before any fix landed |
| No fresh verification | "Fixed" meant "the agent thinks so" |
| Opinions dropped | Feature requests vanished instead of reaching the owner |
| No observable finish line, no funnel | It couldn't say how many people reached the goal |
| Back-test only by planting a bug in code | Costly, so in practice skipped |
| Hand-written markdown report | No issue export, no fix prompts, no structured source to rerun against |
| No saved cast | No regression suite for the next release |

## With the skill (v2)

Same request, same model, with the skill:

- Reconciled "10" with the method: two rounds of four and two fresh verification personas.
- Every quota covered (a sceptic per round, small phone, returning user, keyboard and 200% zoom, right-to-left), and
  no two personas sharing more than two traits.
- Goals with an observable finish line; disruptions drawn from the deck (a typo, a reload mid-rest, eight days away).
- Three known issues withheld for the back-test, with the hit rate going into the verdict.
- A valid `findings.json`, rendered to `report.html`, and the chat summary in the fixed shape.

## What the test changed

The with-skill run listed ten places where the skill was unclear. All were fixed before release: counts that aren't a
tier, a report-only mode, conflicting rules between files, whether an unverified fix counts as open, a rule hidden in
the wrong file, what verification personas get, missing persona fields, an inconsistent example, a renderer bug that
counted ruled-out blockers, and guidance for tools that can't zoom or throttle.

## Live run (v2, final files)

One Quick, report-only run on a real local build of the calculator page: four personas, each its own subagent, run
one at a time with state reset between them. All four reached the goal; the run reproduced two major and several
minor findings the product's own tests hadn't caught (a half-finished session coming back days later as today's
progress; a test day with no plain way to start). The panel caught all three withheld known issues, which the report
itself discounted because one persona had read the source code and the cast leaned toward the known issues. Both
holes are now closed in the skill: personas may not read project files, and probes aimed at known issues don't count.
