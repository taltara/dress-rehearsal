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

## Choosing who's on the panel (2.3)

Planning runs only: agents wrote the cast, two briefs and an invented result; no browser. The same request went to 2.2.1
and to the final 2.3 text: a PlayStation linking flow, "3 Xbox players on purpose and 2 people who aren't technical".

| | 2.2.1 | 2.3 |
|---|---|---|
| Who the Xbox players were | All three were given a PlayStation, so they could reach the goal | None had ever had one |
| What counted as success for them | Getting PlayStation games listed | The screen tells them it isn't for them and they stop, judged from their steps; their brief doesn't say so |
| Result per role | Not in the summary | Its own line, with their top finding |
| Fix only the Xbox players prompted | No Xbox player checked it | Checked by a fresh Xbox player |

Five other requests ran on earlier drafts: "some ... and some ...", "all of them", "lean towards ..., one should be ...", and
two that named nobody. Each mix came out as asked. They changed the text: the mix now counts verification seats, and a
panel made only of people the flow can't serve says that nobody walked the flow.

## Setup, changes, comparisons and keeping fixes (2.4)

Six requests went to agents with the 2.3 text, a 2.4 draft and the final 2.4 text, on a small practice site with planted
problems. Planning only: no browser, and the results in their answers are invented.

| Request | 2.3 | 2.4 |
|---|---|---|
| A run, and then the owner goes silent | Asked for a yes and waited | Posted the setup, started after a minute |
| "Can people check this before I merge?" | Four people on the whole flow | Four people picked for the change, only the screens it touches, "don't merge yet" in the first lines |
| "Which of these two is better?" | Different people on each version | The same people on both, read pair by pair |
| "Make sure those problems can't come back" (two "verified" fixes weren't in the build) | Noticed, and wrote tests anyway | Reopened both, and says a test comes with its fix |
| "Here's what users wrote us" | A table in its own shape | Caught, near, missed or out of reach, and the saved cast tuned |

The first draft left ten questions open, such as whether a known issue may be fixed once someone has caught it. The final text answers
the ones that changed what the agent did.

**Live run:** one Quick, report-only run on the practice site, four people with the driver. Nobody could book: all four
quit at a form that wiped what they'd typed. That was one of three planted problems; the other two sit behind the form or
on a class nobody chose, so nobody met them. Saying what they expected paid off: three logged their surprise that a "free first class"
led to "Membership details", and the fourth brought it up in his report. That one wasn't planted. A short run on a practice site shows the steps work, not how well they do
on a real product.
