# Run modes and edge cases

- **A count that isn't a tier** ("10 personas"): keep rounds of 3–4 and two verification personas, and record the
  tier as `custom`.
- **Report only** (the owner says not to touch the code): run all the tier's personas as round `"1"`, reproduce the findings, fix
  nothing. With no verification round the verdict is Hold if a blocker was reproduced, otherwise Not signed off; the
  fix list is the deliverable. Save the cast and findings outside the repository unless the owner wants them in it.
  Ask which mode the owner wants if their request doesn't say.
- **Verification personas** get the original goal, one disruption and no probes about what changed. Include a sceptic
  when you have two, and a fresh person from each requested role whose own findings were fixed.
- **Name the build** by commit and round (`a1b2c3d+round2` when fixes are uncommitted).
- **Freeze the back-test list** before round 1, and don't fix those issues until the run ends.

## No browser available

Walk screenshots or a recorded session instead, and mark every finding `inferred` unless the screenshot shows it.
The verdict is at most **Ship after fixes**, and the report says the build was not walked live.
