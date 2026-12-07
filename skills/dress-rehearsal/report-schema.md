# findings.json

One file per run. Both views come from it: the chat summary and `report.html`. Write it as you go: add a finding
when a persona reports it, then update its `status` as you reproduce and fix it.

```json
{
  "run": {
    "product": "Tally", "flow": "Create and send a first invoice", "url": "http://localhost:3000/invoices/new",
    "build": "a1b2c3d", "date": "2026-12-07", "tier": "standard", "cost": "3 rounds, 8 personas, about 2 h",
    "verdict": "ship-after-fixes",
    "verdict_reason": "No blockers left; one major finding is fixed but not yet verified.",
    "headline": "Six of eight got through; returning users lost their drafts"
  },
  "panel": [
    { "id": "P1", "name": "Dana, 52, bookkeeper", "basis": "assumed", "device": "phone 390×844", "input": "touch",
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
      "fix_hint": "List drafts by default, labelled Draft", "owner_decision": false
    }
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
| `run.mode` | `fix` (default), `report-only` |
| `run.verdict` | `ship`, `ship-after-fixes`, `hold`, `not-signed-off` (rules in SKILL.md) |
| `panel[].basis` | `sourced` (from real user data), `assumed`, `mixed` |
| `panel[].round` | `"1"`, `"2"`, `"3"`, `"verify"` |
| `panel[].goal_reached` | `true` / `false`: the observable finish line from the test plan |
| `panel[].steps` | actions taken until the finish line, or until quitting |
| `panel[].quit_point` | where they quit or nearly quit; `null` if neither |
| `panel[].score` | 1–5, anchored to what happened (brief-template.md); optional, never the headline |
| `funnel.results` | one per step: `pass`, `struggle`, `quit`, `skip` (didn't reach it) |
| `findings[].type` | `defect`, `friction`, `missing`, `opinion` |
| `findings[].severity` | `blocker`, `major`, `minor` |
| `findings[].evidence` | `seen` (on screen, screenshot), `code` (traced in code), `inferred` (reasoned, not seen) |
| `findings[].status` | `open`, `reproduced`, `not-reproduced`, `artifact` (caused by the test setup), `fixed`, `verified`, `owner` |
| `findings[].size` | `S` (under an hour), `M` (a day), `L` (more) |

- `missing` and `opinion` findings get `"status": "owner"` and `"owner_decision": true`, and go in `decisions` too.
- `not-reproduced` and `artifact` findings stay in the file with a note in `actual`, so nobody chases them again.
- A finding with one entry in `seen_by` is shown as "seen once".

## Rendering

`<skill-dir>` is this skill's folder (the base directory shown when the skill loads). Run from the folder that holds
`findings.json`:

```bash
node -e '
const fs = require("fs");
const [page, src, out] = process.argv.slice(1);
const md = fs.readFileSync(page, "utf8");
const html = md.slice(md.indexOf("```html\n") + 8, md.lastIndexOf("\n```"));
const data = JSON.parse(fs.readFileSync(src, "utf8"));
for (const k of ["run", "panel", "findings"]) if (!data[k]) throw new Error("findings.json is missing " + k);
const json = JSON.stringify(data).replace(/</g, "\\u003c");
fs.writeFileSync(out, html.replace("{\"__FINDINGS__\": true}", () => json));
console.log("Wrote " + out);
' "<skill-dir>/report-page.md" findings.json report.html
```

No Node? Copy the HTML block from `report-page.md` into `report.html` and replace its line `{"__FINDINGS__": true}` with the JSON, writing every `<`
inside the JSON as `\u003c`. Never write the HTML by hand.
