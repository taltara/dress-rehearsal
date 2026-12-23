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

## Lean the panel the way the owner asks

The owner can say who they want in plain words when asking for the run: "make some of them Xbox players", "all of
them not technical", "a few parents, the rest gamers". Take it as said, turn it into seats, and show the mix in one
line with the cast ("3 Xbox players, 2 not technical, 3 spread by the quotas"). Don't make them fill anything in.

| They say | Seats |
|---|---|
| a number | that number |
| "one", "a couple", "a few" | 1, 2, 3 |
| "some", or "some like this, some like that" | about a third of the panel for each, at least 2 |
| "mostly" | about two thirds |
| "all of them" | everyone, the verification round included |
| "lean towards", "more like" | about half |
| nothing | none; suggest one or two kinds of people with the cast: someone the flow leaves out (uses the rival, doesn't own what it assumes), and someone below the level it's written for |

**Who they are.** For each kind of person asked for (a role), write down what they have, what they've never had, and
what they don't know. Facts, never a caricature. What sets the role apart stays true in every seat: an Xbox player
asked for on a PlayStation flow has never owned a PlayStation, unless the owner says otherwise.

**Their goal.** If the flow can serve them, it's the normal goal. If it can't (an `outside` role), keep the reason they'd
come and give them a finish line they can reach and you can see: usually that they stop before the steps that can't work
for them, or take what the product offers instead, because the screen told them so. That finish line is for you and the
report. Their brief says only "Done when: you have what you came for, or you've decided to stop", or it gives the answer away.

**Seating them:**

- Their seats come out of the tier's count and are filled first. Then spread everything else with the quotas below,
  across the whole panel: one of the Xbox players can also be the sceptic, and another the one on a small phone.
- People in the same role differ in everything but the role. The role itself doesn't count toward the two shared traits.
- When the mix rules a quota out ("all of them experts" leaves no beginner), the owner's mix wins. List the quota
  under Not covered.
- The mix counts every seat, verification included. Keep one of a role's seats for verification when it has three or
  more, and put the rest in the same round where they fit, so they react to the same build.
- When something only one role hit gets fixed, one of the tier's verification seats goes to a fresh person in that
  role. Add a seat only when there are more such roles than verification seats, and say so; the tier keeps its name.
- When everyone is in an outside role, nobody walks the flow itself: say so in the plan, under Not covered and in the
  verdict reason. The verdict then covers only how the product treats them.
- A role chosen because of a known issue doesn't count as a catch in the back-test.

Report each role on its own ("3 of 3 Xbox players"), because "3 of 8" hides it. People in one role agreeing shows that
it matters to that role, not to everyone.

**Reusing a mix.** Save each role with the cast, so the owner can ask for "the same Xbox players again" next time.

## Spread the cast

Personas from one model drift toward the same person. Push them apart on purpose.

**Quotas.** Each round has at least one sceptic; across the panel, at least one of each that applies:

- someone on a small phone (375 wide);
- a returning user (comes back days later);
- keyboard-only, screen reader, 200% zoom or another access need;
- another language, and right-to-left if the product supports it;
- someone with real stakes (their money, health, data or reputation);
- someone indifferent, who has no particular reason to care about the product;
- a beginner, or someone who isn't technical.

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
"the invoice shows as Sent"). When the run covers a single page, the finish line is the first step past it. The report counts who reached it, how many steps it took and where people quit:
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

Keep these in `docs/personas/`:

- `roles.md`: each kind of person asked for: what they have, never had and don't know, and their goal
- `cast.json`: each persona: who, role, traits (sourced or assumed), device, input, language, draws
- `calibration.md`: the back-test hit rate per run

And in a folder there for each flow:

- `briefs/P1.md`: the brief as sent, one file per persona
- `findings.json`, in a folder named after the run's date: the shape is in [report-schema.md](report-schema.md)
- `setup.md`: stand-ins, the reset script, which personas run together

Rerun the cast against each release candidate. A finding that comes back is a regression; one that disappears is a
fix you can now trust.

## Good probes

- **Return visit:** does the person know where they are and what to do now?
- **Undo and what-if:** try a number out of curiosity, then go back to the real one. Is anything lost?
- **Expert scrutiny:** does the explanation convince someone who knows the subject?
- **Leaving to check:** a sceptic may leave to compare prices or read reviews. Note what they went looking for.
