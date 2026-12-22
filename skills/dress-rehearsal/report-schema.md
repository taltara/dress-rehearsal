# findings.json

One file per run. The chat summary comes from it. Write it as you go: add a finding
when a persona reports it, then update its `status` as you reproduce and fix it.

```json
{
  "run": {
    "product": "Tally", "flow": "Create and send a first invoice", "url": "the local dev build, invoices page",
    "build": "a1b2c3d", "date": "2026-12-07", "tier": "standard", "cost": "3 rounds, 8 personas, about 2 h",
    "verdict": "ship-after-fixes",
    "verdict_reason": "No blockers left; one major finding is fixed but not yet verified.",
    "headline": "Six of eight got through; returning users lost their drafts",
    "roles": [{ "name": "Not technical", "audience": "inside", "done_when": "the invoice shows as Sent" }]
  },
  "panel": [
    { "id": "P1", "name": "Dana, 52, bookkeeper", "role": "Not technical", "basis": "assumed", "device": "phone 390×844", "input": "touch",
      "language": "en", "attitude": "sceptic", "level": "beginner", "visit": "returning after days",
      "stakes": "her clients' money", "returning": true, "disruptions": ["back after 8 days"],
      "round": "1", "goal_reached": false, "steps": 14, "quit_point": "Drafts list looked empty", "score": 2 }
  ],
  "funnel": {
    "steps": ["Open", "Add client", "Line items", "Send", "Come back"],
    "results": { "P1": ["pass", "pass", "struggle", "pass", "quit"] }
  },
  "backtest": [
    { "id": "K1", "title": "Tax shows three decimals on the total", "caught_by": ["P1"] }
  ],
  "findings": [
    {
      "id": "F1", "title": "Drafts are hidden behind the filter menu",
      "type": "friction", "severity": "major", "seen_by": ["P1"], "evidence": "seen",
      "where": "/invoices", "quote": "Where did my invoice go? I'd assume it was lost.",
      "repro": ["Create an invoice and leave without sending", "Open /invoices again"],
      "expected": "The draft is listed", "actual": "Only sent invoices show until Drafts is picked under Filter",
      "screenshot": "shots/F1.png", "status": "fixed", "size": "S",
      "fix_hint": "List drafts by default, labelled Draft", "owner_decision": false,
      "code": [{ "file": "src/invoices/List.tsx", "line": 42, "element": "Drafts filter" }],
      "fix_prompt": "In src/invoices/List.tsx:42 (Drafts filter): list drafts by default, labelled Draft. Add a test."
    }
  ],
  "ideas": [
    { "id": "I1", "title": "Save a draft automatically when leaving", "kind": "feature", "raised_by": ["P1", "P3"],
      "solves": ["F1"], "moment": "Leaving the invoice half-done", "quote": "I'd want it to just keep my draft." }
  ],
  "decisions": [
    { "id": "D1", "question": "Add recurring invoices?", "raised_by": ["P1"], "why": "Two personas bill monthly" }
  ],
  "working": ["Everyone found Add client without help"],
  "not_covered": ["Card payments", "Screen readers"]
}
```

## Field values

| Field | Values |
|---|---|
| `run.tier` | `quick`, `standard`, `full`, `custom` |
| `run.mode` | `fix` (default), `report-only`, `change`, `compare` |
| `run.verdict` | `ship`, `ship-after-fixes`, `hold`, `not-signed-off` (rules in SKILL.md); left out in a comparison |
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
