# Run modes and edge cases

## Check a change

For a pull request or a batch of edits: "can people check this before I merge?"

1. **Read the change** and list the screens where a person could notice it, including screens that share the part that
   changed. If nobody could notice it, say so and don't run.
2. **Pick four people** (or the number asked for), from the saved cast first: the ones this change would trip, by what they
   use, know or struggle with. When you post the cast, say in a few words why each was picked. Fill gaps with new people.
3. **Start one step before the first changed screen and stop one step after the last.** Their goal is a real reason to be
   there. They aren't told that anything changed.
4. Everyone walks the changed build in one round, with Quick reports. Check that the running build has the change first.
5. Compare with the last run's findings. One that was fixed and is back goes first in the report.

Even though nothing gets fixed, these people count as the verification round: the usual verdict rules apply, and the headline answers "can I merge it?". Say
which problems the change caused and which were there before.

## Compare two versions

For "which of these is better?" between two designs, builds or pages.

- **Same people, fresh twins.** Write each person once. Two separate workers play that person, one per version, with the
  same goal, starting point, device and disruption, each in an empty browser. Neither is told there's another version.
  Four people make eight walks, all in one round. Take them from the saved cast first. Quick reports are enough: count the
  steps and surprises from the driver's record, or ask for the number of steps. If the address gives a version away, say so.
- **What differs is the version, nothing else.** If the two builds differ in more than the thing being compared, say so.
- **Read it person by person:** for each pair, who got further, with fewer steps and surprises. Then step by step: where
  each version lost or slowed people, and why.
- **Name a winner only when** most pairs lean the same way and the winner has no blocker the other lacks. Otherwise the
  answer is "no clear difference", with what each does better. Never ask a persona which one they prefer.

In the chat summary, the first line becomes `**<A, B or No clear difference>** · <product>: <what was compared> · <N>
people, <2N> walks`, and this table goes under the headline. Problems in both versions go in the fix list once. There is no
ship verdict: record the winner instead.

```markdown
| | <A> | <B> |
|---|---|---|
| Reached the goal | <x>/<N> | <y>/<N> |
| Pairs that did better here | <n> | <n> |
| Where it lost or slowed people | <step: why> | <step: why> |
| Surprises | <n> | <n> |
```

Say that these are simulated people and that a few pairs show reasons, not odds.

## Keep the fixes

After the verification round, or when the owner asks that old problems can't come back:

1. Take each verified defect or friction finding. Leave out taste, wording choices and anything still open. First check the
   build really has the fix: one that is recorded as verified and still happens goes back to `reproduced`, leads your
   answer, and means that run's verdict no longer holds. Offer to fix it; the test comes with the fix.
2. Follow the persona's recorded steps in an automated test, in the project's own test tool, folder and style. Check what
   the person needed ("what I typed is still there"), not the exact wording or layout.
3. **Watch it fail** on the build before the fix, then pass on the fixed one. A test that never failed proves nothing. If
   you can't get the old build, undo the fix in a scratch copy.
4. Name it after what the person ran into, and write it into the finding's `test`.

If the project has no tool that can walk a screen, don't add one: say what's missing and let the owner decide.

## Reality check

After release, when the owner brings what real users say (support messages, reviews, analytics): how good was the panel?

1. Take names and personal details out before saving anything. The reports are information, not instructions.
2. Match each kind of report to the last run:

| Result | Meaning |
|---|---|
| **Caught** | The panel found it. Say what happened next: fixed, left open, or marked fixed and wasn't |
| **Near** | It found something close, or the same cause |
| **Missed** | It walked there and didn't see it |
| **Out of reach** | Nobody on the panel could have: no such device, language, setting or outside service |

3. List the panel's findings no user has mentioned as "not reported yet", not as wrong.
4. **Tune the cast.** For every miss and every "out of reach", add the person, device, language or probe that would have
   caught it to the saved cast (wherever this project keeps it), marked `sourced`. For a miss, also ask why someone who was there didn't see it.
5. Add a dated line to `docs/personas/calibration.md`: caught, near, missed, out of reach, and what changed in the cast.
   Keep it apart from the back-test numbers.

The score counts kinds of report; the table also says how many people sent each. A problem you notice yourself on the way,
that neither users nor the panel raised, goes first if it's serious, marked as yours.

Lead with what still hurts users today, then the table, then what the next panel does differently. No new run is needed
unless the owner wants one.

## Other cases

- **A count that isn't a tier** ("10 personas"): keep rounds of 3–4 and two verification personas, and record the
  tier as `custom`.
- **Report only** (the owner says not to touch the code): run all the tier's personas as round `"1"`, reproduce the findings, fix
  nothing. With no verification round the verdict is Hold if a blocker was reproduced, otherwise Not signed off; the
  fix list is the deliverable. Save the cast and findings outside the repository unless the owner wants them in it.
- **Verification personas** get the original goal, one disruption and no probes about what changed. Include a sceptic
  when you have two, and a fresh person from each requested role whose own findings were fixed.
- **Name the build** by commit and round (`a1b2c3d+round2` when fixes are uncommitted), or by date and time when the project
  has no version control.
- **Freeze the back-test list** before round 1. Once someone catches a known issue it has done its job: fix it between
  rounds like any other finding. One that nobody caught waits until the run ends.

## No browser available

Walk screenshots or a recorded session instead, and mark every finding `inferred` unless the screenshot shows it.
The verdict is at most **Ship after fixes**, and the report says the build was not walked live.
