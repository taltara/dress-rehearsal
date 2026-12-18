# Cast and scenarios

## An optional expert seat

Besides the panel, one expert (a designer, or someone who knows the subject) can walk the same flow for ideas and
scrutiny. Keep the expert out of the panel's numbers: goals reached, the back-test and the verdict come from users.

## Pick a tier

A **round** is a set of personas on one frozen build. Fixes go in between rounds, never during one. The
**verification round** goes last: fresh personas briefed with the original goal only, nothing about what changed.

| Tier | Rounds | Personas | Use for |
|---|---|---|---|
| Quick | 1 round of 3 + verify 1 | 4 | One screen, a fix batch, a copy change with stakes |
| Standard (default) | 2 rounds of 3 + verify 2 | 8 | A new or reworked flow before release |
| Full | 3 rounds of 4 + verify 2 | 14 | Launch, onboarding, money, health, anything hard to undo |

- **Stop early** when a whole round finds only minor friction and opinions: go to the verification round.
- **Exit rule:** if the verification round finds a new defect or a blocker, fix it and run another verification
  round. If you have to stop anyway, the verdict is **Not signed off**, never Ship.
- **Parallel or one at a time:** personas in one round may run in parallel only when each has its own isolated
  browser (separate Playwright contexts, separate profiles). In a shared browser, run them one at a time and reset
  state between them ([harness.md](harness.md)).

## Spread the cast

Personas from one model drift toward the same person. Push them apart on purpose.

**Quotas.** Each round has at least one sceptic; across the panel, at least one of each that applies:

- someone on a small phone (375 wide);
- a returning user (comes back days later);
- keyboard-only, screen reader, 200% zoom or another access need;
- another language, and right-to-left if the product supports it;
- someone with real stakes (their money, health, data or reputation);
- someone indifferent, who has no particular reason to care about the product.

No two personas share more than two of: device, input, language, attitude, visit, level.

**Sourced or assumed.** Where real users are known (analytics, support tickets, interviews), base personas on them and
mark those traits `sourced`. Everything else is `assumed`, and the report says how much of the panel was assumed.

| Axis | Values to spread across |
|---|---|
| Level | beginner · intermediate · expert (the expert compares with what they use now) |
| Device | small phone (375 wide) · large phone · tablet · laptop (1280×800) · wide desktop |
| Language and direction | default · a second language · a right-to-left language if supported |
| Input | touch · mouse · keyboard only · screen reader · one-handed |
| Visit | first time · returning after days · returning mid-task · after an error |
| Attitude | impatient skimmer · sceptic · anxious · distracted · indifferent · expert comparing with a rival |
| Stakes | low · money, health, data or privacy involved |
| Accessibility | low vision (200% zoom) · colour blindness · cognitive load · motor |

## Disruption deck

Each persona draws one or two, so the round covers different ones. Write each into the brief as a situation
("halfway through, the page reloads"), with any snippet in full.

| Disruption | How to stage it |
|---|---|
| Reload mid-task | The persona reloads after the second step |
| Back button | Goes back from the result, then forward |
| Typo or out-of-range input | A comma, a letter, zero, the largest value, a value just under a threshold |
| Return after 2 days / 8 days | Move stored dates back (harness.md, Time travel) and reload |
| Slow network | Throttle where the browser tool allows; otherwise list it as not covered |
| 200% zoom | Page zoom, or a narrow viewport with large text |
| Switch language mid-task | Change language halfway and continue |
| Second device | Opens it on another viewport and expects to continue |
| Interrupted | Leaves for 10 minutes (move timers back), then returns |
| Second account on one device | Signs out, signs in as someone else: does anything leak? |

## Test plan: goals with a finish line

Before any run, write each persona's goal with an **observable** finish line ("a plan for session 1 is on screen",
"the invoice shows as Sent"). The report counts who reached it, how many steps it took and where people quit:
what they did, not what they say they would do. Don't ask "would you use this?" or "would you come back?" as
findings; a return visit is staged and observed.

## The back-test

Before the first round, list two to five issues you already know about and haven't fixed. Don't tell the personas.
Pick the cast and probes from the quotas and the flow, not from the known issues: a probe aimed at a known issue
doesn't count as a catch. If a disruption from the deck lands on a known issue (a reload that loses state, for
example), it counts, but note that it was caught through that disruption. A caught known issue stays in `backtest`,
not in `findings`. The report counts how many the panel caught. A panel that misses known issues makes a clean result worth less, and
the verdict says so. Log each run's hit rate in `docs/personas/calibration.md` to see whether panels are getting
better at this product. If nothing is known, skip it and say so.

## Save the cast

```
docs/personas/
  cast.json                    # each persona: who, traits (sourced/assumed), device, input, language, draws
  calibration.md               # back-test hit rate per run
  <flow>/briefs/P1.md          # the brief as sent
  <flow>/<date>/findings.json  # report-schema.md
  <flow>/setup.md              # stand-ins, the reset script, which personas run together
```

Rerun the cast against each release candidate. A finding that comes back is a regression; one that disappears is a
fix you can now trust.

## Good probes

- **Return visit:** does the person know where they are and what to do now?
- **Undo and what-if:** try a number out of curiosity, then go back to the real one. Is anything lost?
- **Expert scrutiny:** does the explanation convince someone who knows the subject?
- **Leaving to check:** a sceptic may leave to compare prices or read reviews. Note what they went looking for.
