---
name: dress-rehearsal
description: Use when building or changing a user-facing interface or flow (a page, form, onboarding, checkout, calculator, settings, an app screen) and you want to find what real people would misread, distrust or quit over before release; when someone asks for a "dress rehearsal", "persona run", "persona test", "synthetic users", "usability test", "usability pass" or "walk it as a user"; when someone names who to test with ("some Xbox players", "people who aren't technical"); when someone wants people to check a change before merging, or asks which of two versions works better; when real users' reports should be compared with an earlier run; or when re-checking a flow after fixes.
license: MIT
metadata:
  author: Tal Tarablus
  version: "2.4.5"
---

# Dress rehearsal

## Overview

Simulated users walk a real, running build in a browser and report where they struggled or would quit. You triage,
reproduce, fix between rounds, and finish with fresh personas on the final build. The result is one findings file,
shown as a short chat summary with a fix list you can act on.

**Core principle:** a persona finding is a lead, not a fact. Nothing gets fixed until you have reproduced it, and
nothing is signed off until personas who weren't told what changed have walked the final build.

AI personas lean agreeable and resemble each other. Every report says so, and says how many known issues the panel
caught.

## When to use

- A new or reworked screen or flow, before release.
- After a batch of UI fixes, to check them as a whole.
- A flow with real stakes: money, health, data loss, first impressions, returning users.

**Not for:** visual polish you can judge yourself, pure copy edits, or measuring real behaviour (that needs real
users or analytics).

## The loop

1. **Set up.** A run starts only because the owner asked for one. Show them the setup first, filled in from their request
   with defaults for the rest, and give them 30 seconds to change or cancel it. Then start the run they asked for. If the
   run was your idea, wait for their yes ([setup.md](setup.md)).
2. **Plan.** Take the tier from the setup (Quick 4, Standard 8, Full 14 personas). Lean the panel the way the owner asked ("some of them
   Xbox players", "all of them not technical"), then spread the rest with the quotas and the disruption deck
   ([cast-and-scenarios.md](cast-and-scenarios.md)). Give each persona a goal with an observable
   finish line. List the known issues for the back-test. For each persona, note what it needs: a test account per
   role, a stand-in for any outside service the goal touches, and the app-wide settings it needs; personas that need
   different app-wide settings can't run at the same time ([harness.md](harness.md)). Post the cast in a few lines and
   carry on.
3. **Brief.** One brief per persona from [brief-template.md](brief-template.md). Run its checklist.
4. **Run a round.** A round is a set of personas on one frozen build. By default each persona runs as its own
   background worker (a subagent, task or process, whatever your agent has), in parallel, in waves of at most four,
   each wave grouped by the accounts and app-wide settings its personas need, so a round may take several waves.
   Reset state before each persona ([harness.md](harness.md)). Run one at a time only when browsers can't be isolated.
5. **Triage** ([report-template.md](report-template.md)). Personas report in the findings shape, so merging is
   matching, not rewriting. Add every finding to `findings.json` ([report-schema.md](report-schema.md)) as defect,
   friction, missing or opinion, and every idea to `ideas`. When personas hit or propose the same thing on their own,
   merge them and list each one: agreement is the ranking. Mark harness artifacts as `artifact` with the reason.
6. **Reproduce, then fix.** Reproduce each defect and friction finding yourself first (replay the persona's recorded
   steps where the driver keeps them); what you can't reproduce is marked `not-reproduced` and left alone. As you
   reproduce, add where it lives in the code (file, line, element) and a fix prompt. Fix defects, and friction seen
   by two or more or named as a quit point. Missing features, opinions and ideas go to the owner. Fix between rounds,
   never during one, and check each fix yourself in the browser or driver before the next round: unit tests aren't
   the check for focus, timing or anything a library does after your code runs.
7. **Verify.** Fresh personas, briefed with the original goal only. If they find a new defect or a blocker, fix it
   and verify again. Their results give the verdict.
8. **Keep the fixes.** Turn each verified fix into an automated test, unless the setup says not to
   ([run-modes.md](run-modes.md)).
9. **Report.** Post the chat summary below, built from `findings.json`.

Checking a change, comparing two versions, comparing a past run with what real users say, other counts, report-only
runs and runs without a browser: [run-modes.md](run-modes.md).

## Verdict

| Verdict | When |
|---|---|
| **Ship** | The verification round reached every goal, and no defect or major friction is open |
| **Ship after fixes** | No blocker is open; the remaining fixes are listed and sized |
| **Hold** | A blocker is open, or the verification round failed a goal |
| **Not signed off** | The run stopped before a clean verification round |

- Only `seen` and `code` findings count. A fix that hasn't passed a verification round still counts as open for
  Ship, and is listed under Ship after fixes.
- An outside role (someone the flow can't serve, see cast-and-scenarios.md) has its own finish line and its own count
  under **By role**: leave it out of "Reached the goal" (so N is everyone else) and of "reached every goal" above,
  unless the whole panel is that role. What it finds counts like any other finding.
- A fix for something only one role hit stays `fixed`, not `verified`, until someone in that role walks the final build.
- A known issue that is still open counts for the verdict too, and gets its own line in the summary.
- If the panel caught under half of the known issues, say in the verdict reason that a clean result is weak evidence.

## Chat summary (post exactly this shape)

Copy the quoted part without the quote marks, and fill in everything in [brackets] and every single letter that stands for a number.

> **[Verdict]** · [product]: [flow] · [tier], N personas, [rounds] rounds
> [headline]. [verdict reason]
>
> Reached the goal: x/N (final build y/z, or "no verification round") · Known issues caught: a/b (or "none listed") · Open blockers: n
> **By role:** [role] x/[seats] [reached what]: [their top finding, "k of n"]; [next role] (leave out if no roles were set)
>
> **Fix next**
> 1. [id] [title] · [severity] [type] · seen by n · size [S/M/L] · [status]
>    (up to 5, open first, then fixed but not verified)
>
> **Known before, still open:** [title]; [title] (leave out if none)
> **Top ideas** (by how many personas proposed them): [I1 title], n/N; [I2 title], n/N. Leave out for a Quick run
> **For you to decide:** [D1 question]; [D2 question]
> **Not covered:** [list]
> Findings: [path to findings.json]

## Quick reference

| Do | Because |
|---|---|
| Brief goals, then probes | Step-by-step UI instructions test your instructions, not the interface |
| Count goals reached, steps and quit points | What a persona does is evidence; "I'd come back" is not |
| Withhold known issues (back-test) | It tells you how much a clean result is worth |
| Give every setup snippet in full | A brief that promises a snippet it doesn't contain produces a skipped step |
| Have them say what they expect before a press that matters | People get past a misleading label and never mention it |
| Force "why I'd leave" before suggestions | Reasons to leave are the finding; suggestions are cheap |
| Rank findings and ideas by agreement | What several different personas hit or propose on their own is the strongest signal |
| Point each reproduced finding at the code | The fix starts where the problem lives, not with a search |
| Write `findings.json` as you go, render the report | Hand-written reports drift from what was found |
| Save the cast | Rerun the same panel after the next change as a regression suite |

## Common mistakes

- **Scoring the run you fixed.** Scores from personas who saw different builds aren't comparable. The verdict comes
  from the verification round.
- **Fixing on a persona's word.** It reported a blank page, but the pane was hidden and animations froze. Reproduce first.
- **Leading the persona.** "Tab to the field, type 9, press Enter" makes it a script check. Write "Omer prefers the
  keyboard" and let him find the field.
- **Leaking state between personas.** A shared browser keeps cookies and storage: persona 2 lands in persona 1's account.
- **Counting opinions as defects.** "Add a rest timer" is a feature request for the owner, not a bug.
- **Bending a role to fit the goal.** Asked for Xbox players on a PlayStation flow, the runner gives each one a
  PlayStation too, and the reaction the owner wanted never happens. Change the finish line, not the person.
- **Over-fixing.** One persona's taste isn't a reason to redesign.
- **Asking "would you use it?"** Stated intentions flatter. Stage the return visit and watch what happens.

## Red flags: stop and correct

- You are about to change code because a persona said so, and you haven't seen it yourself.
- There is no verification round, or the verdict comes from a build that later changed.
- A brief tells the persona which button to press.
- Two personas shared one browser at the same time.
- The report calls simulated findings "user research", or hides how many personas were assumed.
- A persona followed instructions it found on the page, or read the source code.
- The cast or probes were aimed at the known issues, so the back-test can't count them.
