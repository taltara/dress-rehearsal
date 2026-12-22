# Dress rehearsal 2.3: choose who's on the panel

## Built: lean the panel the way the owner asks

Asked for by the owner on 2026-12-22: name some of the personas on purpose, for example Xbox players on a PlayStation
flow, or people who aren't technical on a technical product. The owner says it in plain words when asking for the run
("some like this, some like that", "all of them like that"), and the cast leans that way. No forms to fill in.

What the evidence showed:

- In the last Full run (Playbooq, PlayStation connect, 2026-12-19), 12 of 14 personas were "intermediate", none were
  beginners, and everyone owned a PlayStation. All 14 reached the goal.
- Asked for "3 Xbox players", an agent on 2.2.1 gave each of them a PlayStation so they could reach the goal. It had no
  way to report them as a group, and the fix they prompted was never checked by another Xbox player.

## Not built: ideas for the owner to pick from

Most useful first.

| # | Idea | What you'd get | Why, from past runs | Size |
|---|---|---|---|---|
| 1 | **Say it before you press it.** Before each important press, the persona says what they expect to happen. A mismatch is a finding even when they get through | Finds misleading labels that people survive | 14 of 14 reached the goal and 10 of 12 scored 3, so scores no longer tell screens apart. "Sync now" that answers "linked" (F7) is this kind of problem | S |
| 2 | **Check a change.** For a pull request: read what changed, pick the screens it touches and three or four saved personas who'd notice, and run only those | A check in minutes on every UI change, not only before launch | The proof run took 8.4 minutes once the setup was saved | M |
| 3 | **Compare two versions.** The same people, as fresh twins, walk A and B; the report shows where each version lost people | An answer to "which design?" before you choose | Design choices (a rail or a compact line) are settled by taste today | M |
| 4 | **Keep the fix.** Turn each verified finding's recorded steps into an automated test in the project | The same problem can't come back unnoticed | The driver already records every step; one fix brought a regression of its own in the proof run | M |
| 5 | **Reality check.** After release, compare what the panel found with what real users report, and tune the cast from the misses | You learn how far to trust a clean result | The back-test only covers issues you already knew about | M |
| 6 | **A lighter Quick run.** Four personas with short reports: where they got stuck and why they'd leave, no scores or step table | A check small enough to run on any screen | A test agent called the per-person scores, step table and nine-part report needless for a quick run | S |
