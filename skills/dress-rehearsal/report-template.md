# Triage and the written report

## Finding types

| Type | What it is | What happens to it |
|---|---|---|
| **Defect** | Broken or wrong: a crash, lost data, a wrong number, a dead control, reversed text | Reproduce, then fix |
| **Friction** | Works, but people misread, hesitate or detour | Fix when two or more personas hit it, or one hits it as a quit point |
| **Missing feature** | Something the persona expected that isn't there | The owner decides |
| **Content opinion** | Taste about wording, design or domain content | The owner decides; never auto-fixed |

Severity: **blocker** (can't reach the goal, or quits), **major** (reaches it with real trouble, or loses trust),
**minor**.

Evidence: **seen** (on screen, with a screenshot), **code** (you traced the cause), **inferred** (reasoned, not seen).
Only `seen` and `code` findings count toward the verdict.

**Surprises.** Someone said what they expected before a press and got something else. Count it as friction even when they
reached the goal, and as a defect when the screen says one thing and does another. An expectation written after the press
is an opinion.

## Before acting on a finding

1. Is it a harness artifact? Check harness.md's table. If so, mark it `artifact` with the reason.
2. Reproduce it yourself on a clean state. If you can't, mark it `not-reproduced` and move on.
3. Merge duplicates into one finding with every persona in `seen_by`, and the same for ideas in `raised_by`.
   Agreement ranks them: findings by severity, then by how many personas hit them; ideas by how many proposed them,
   then by how many findings they'd solve. One persona's item stays, ranked last. When a requested role hit it, also
   say how many of that role, out of those who walked the build before the fix ("3 of 3 Xbox players").
4. Read each persona's "Out of character" answer. A step they got through that way counts as `struggle`, or `quit` if
   the person would have stopped, and the goal as not reached when it depended on that step.
   For an outside role, set `goal_reached` yourself from their recorded steps against the role's `done_when`: their
   brief doesn't tell them the finish line, so their own answer doesn't settle it.
5. Where you reproduced it, add `code` (file, line, element) and a `fix_prompt` someone can paste as is.
6. Size it: S under an hour, M about a day, L more.

## Written report (when the owner wants one in the repository)

Generate it from `findings.json`, so it says the same as the chat summary. Copy the quoted part without the quote marks, and fill in everything in [brackets] and every single letter that stands for a number.

> # Persona run: [flow] ([date])
>
> N simulated personas (k built on assumptions) used [flow] on [build], in [rounds] rounds, with state reset
> between them and fixes between rounds. **These are leads to check, not user research.**
>
> **Verdict: [verdict].** [verdict reason]
> Reached the goal: x/N · Known issues caught: a/b · Open blockers: n
>
> ## Fix list
> | ID | Finding | Type · severity | Seen by | Evidence | Size | Status |
>
> ## By role
> | Role | Reached their finish line | What only they hit | What they made of it, in a quote |
>
> ## For the owner to decide
> [Missing features and opinions: who raised them and why they matter.]
>
> ## Panel and funnel
> | Persona | Device · input · language | Round | Goal | Quit at |
> | Step | P1 | P2 | … |   (each cell: passed, struggled, quit or skipped)
>
> ## Ruled out
> [not-reproduced and artifact findings, one line each with the reason.]
>
> ## What worked · Not covered
