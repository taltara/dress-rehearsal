# findings.json

One file per run. The chat summary comes from it. Write it as you go: add a finding
when a persona reports it, then update its `status` as you reproduce and fix it.

The shape, with one entry of each kind, is in [assets/example-shape.json](assets/example-shape.json). Read it before you
write yours, and use the same names. The parts, in order:

- `run`: the product, flow, build, date, tier, cost, verdict with its reason, the headline, and any roles asked for
- `panel`: one entry per persona: who they are, how they used it, and how far they got
- `funnel`: the steps, and each persona's result at each step
- `backtest`: each known issue, and who caught it
- `findings`, `ideas` and `decisions`: what came out of the run
- `working` and `not_covered`: short lists

A finished run is in [assets/example-findings.json](assets/example-findings.json).

## Field values

| Field | Values |
|---|---|
| `run.tier` | `quick`, `standard`, `full`, `custom` |
| `run.mode` | `fix` (default), `report-only`, `change`, `compare` |
| `run.verdict` | `ship`, `ship-after-fixes`, `hold`, `not-signed-off` (rules under Verdict in the main skill file); left out in a comparison |
| `run.winner` | only in a comparison: `A`, `B` or `none` |
| `run.roles` | the roles the owner asked for: `name`, `audience` (`inside`, `outside`), `done_when`; optional |
| `panel[].role` | the name of the requested role this persona fills; leave out for everyone else |
| `panel[].basis` | `sourced` (from real user data), `assumed`, `mixed` |
| `panel[].round` | `"1"`, `"2"`, `"3"`, `"verify"` |
| `panel[].goal_reached` | `true` / `false`: the observable finish line from the test plan |
| `panel[].out_of_character` | what they got through only by knowing more than the person would; optional |
| `panel[].steps` | actions taken until the finish line, or until quitting |
| `panel[].quit_point` | where they quit or nearly quit; `null` if neither |
| `panel[].score` | 1–5, anchored to what happened (brief-template.md); optional, never the headline |
| `funnel.results` | one per step: `pass`, `struggle`, `quit`, `skip` (didn't reach it) |
| `findings[].type` | `defect`, `friction`, `missing`, `opinion` |
| `findings[].severity` | `blocker`, `major`, `minor` |
| `findings[].evidence` | `seen` (on screen, screenshot), `code` (traced in code), `inferred` (reasoned, not seen) |
| `findings[].status` | `open`, `reproduced`, `not-reproduced`, `artifact` (caused by the test setup), `fixed`, `verified`, `owner` |
| `findings[].size` | `S` (under an hour), `M` (a day), `L` (more) |
| `findings[].surprise` | `true` when they had said what they expected before pressing; `expected` then holds their words; optional |
| `findings[].test` | the automated test that keeps the fix: its file and name; optional |
| `panel[].version` | in a comparison, which version this walk was on: `A` or `B` |
| `panel[].pair` | in a comparison, the person both walks belong to |
| `findings[].code` | where it lives, added by the runner while reproducing: `file`, `line`, `element`; optional |
| `findings[].fix_prompt` | a prompt someone can paste to fix it, with the code location and a test; optional |
| `ideas[].kind` | `feature`, `layout`, `design`, `copy` |
| `ideas[].raised_by` | every persona who proposed it on their own; the ranking counts them |
| `ideas[].solves` | finding IDs it would solve, if any |

- `missing` and `opinion` findings get `"status": "owner"` and `"owner_decision": true`, and go in `decisions` too.
- A Quick run leaves out `score`, `funnel` and `ideas`.
- `not-reproduced` and `artifact` findings stay in the file with a note in `actual`, so nobody chases them again.
- A finding with one entry in `seen_by` is shown as "seen once".
- For an `outside` role, `goal_reached` means its own `done_when`. The product not supporting that person is a `missing`
  finding for the owner. Not telling them is `friction`.
- Ranking: findings by severity, then by how many personas are in `seen_by`; ideas by how many are in `raised_by`, then
  by how many findings they solve.
- Ideas always go to the owner, like decisions; they are never built automatically.
