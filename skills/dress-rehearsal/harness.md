# Running personas safely

## Before each persona

1. Close extra tabs.
2. Sign out (call the app's logout endpoint), then clear localStorage and sessionStorage for the origin.
3. Check you are signed out: the "who am I" endpoint returns nobody.
4. Reset the viewport and language to the brief's starting point.
5. Seed only test data from the project's fixtures. Never real accounts or real personal data.
6. Reset the server-side state the flow touches: rows earlier personas created, and app-wide switches set back to
   what this persona's brief expects. Keep it in one reset script you run between personas. A reset written straight
   to the database skips the app's own history: if the persona will look at an audit log or activity history, reset
   through the app's own path, or name the mismatch in the brief's known artifacts.
7. Sign the persona in before its action log starts, or clear the log after, so a replay starts with the persona's
   first step, not yours.

Before each wave, check the local stack and every stand-in are up.

Shared browser profiles keep cookies across runs: skipping this lets one persona land in another's account.

## One at a time, unless isolated

In a shared browser, launch the next persona only after the previous one has reported. Personas may run in parallel
only when each has its own isolated browser (separate Playwright contexts or profiles). Either way, fixes go in
between rounds, never during one.

Isolation covers the browser only. Personas that need different app-wide settings (a feature switch, a sign-up mode)
or the same test account still run one at a time. Group them by what they need, and run each group together.

So a round can take more than one wave: four personas where one needs a switch off run as a wave of three and a wave
of one, on the same build. The round's time is the sum of its waves.

## When the in-app browser can't be used

If the browser tool is unavailable (closed, at its tab limit, or not reachable from subagents), give each persona its
own browser context, driven by a small local driver the persona controls with one command. The driver must:

- report what is on screen as the accessibility tree, plus the URL and what has keyboard focus;
- act by role and accessible name, not by coordinates: click or tap, fill, select, type, press keys;
- press and hold, for hold-to-confirm controls;
- keep a second tab for "goes to another app and comes back", without reloading the first;
- take screenshots for evidence, and quit;
- after each action, return what changed on the page rather than the whole page, plus every brief message (toasts,
  alerts, dialogs, console errors) since the last look, so short confirmations aren't missed;
- accept several actions in one call;
- record each persona's actions, so the runner can replay one to reproduce a finding;
- let the persona hand in its final report as a file next to its log, so the runner merges files, not chat.

The Dress rehearsal driver, a companion package named in the README, does all of this. Describe its commands once,
in the shared part of the briefs. Even when the in-app browser works, a driver like this is what lets personas run in
parallel.

## Stand-ins for outside services

When the goal depends on another company's service (a game console, a bank, an email inbox), never use real accounts.
Stage a local stand-in page that does only what the person does there, labelled plainly as a stand-in, and point the
build at it with a local-only switch that is never committed and is undone when the run ends.

- Copy the real service's labels where you know them; otherwise tell personas the stand-in's labels may differ.
- Size its data to each persona's story: a persona described as a heavy user needs data to match, or the run reports
  "the numbers are too low".
- A role that doesn't have the outside service gets nothing in the stand-in: no account, no profile, no sign-in.
- Make the data consistent, not just sized: derive every number the app shows from one source in the stand-in (a
  progress of 1% with no trophies earned reads as a defect, and an expert persona will report it).
- Spot-check what the app shows from the stand-in before the first wave, and again after any change to the stand-in:
  a fix to its data can create a new artifact.
- Stop a stand-in by its own process, never by the port it listens on: other programs (a container proxy, for one)
  may hold a connection to that port, and stopping them can take the whole local stack down.
- List the real service's own responses under Not covered.

## Tools that can't stage a disruption

If the browser tool can't zoom, throttle the network or run a screen reader, approximate it (a narrow viewport with
large text; the accessibility tree for a screen reader) and say so in the finding, or list it as not covered. Never
report an approximation as the real thing. Press-and-hold controls and switching to another app need support from
the tool too; without it, list them as not covered.

## Accounts and the user's data

Never read, copy or reuse cookies, tokens, passwords or saved sign-ins, and never touch browser data for any site
other than the build under test. The reset above only clears storage for that one local origin. Sign personas in
only with test accounts: from the project's seed or fixture files, or created on a local
development host and recorded in the seed file. If neither is possible, list signed-in flows as not covered.

Sign-in links expire and are used up when opened, so make them at the start of the wave that uses them, not when the
briefs are written; fill them into the briefs last. A persona that signs out and back in (or switches accounts on one
device) needs a link nobody has opened yet for each sign-in, or test credentials.

## Harness artifacts to rule out before acting on a finding

| Reported | Possible artifact | How to check |
|---|---|---|
| Blank or half-drawn page, ignored clicks | Hidden browser pane (in-app panes such as the Claude desktop app's): CSS animations and transitions don't advance | Take a screenshot with the pane visible; check the element's computed `opacity` or `clip-path` |
| Typing "didn't register" | Typed before focus landed, or a screenshot taken before re-render | Screenshot again after a short wait; read the input's value |
| A tap did nothing on a phone | A coordinate in the wrong frame (screenshot scale) | Find the element by its accessible name and click that |
| A date or "today" looks wrong | The persona moved the clock with a snippet | Re-read the snippet; compare with the stored state |
| Signed in as someone else | State left from an earlier run | Redo the reset above |
| "Nothing happened" after an action | A short-lived message came and went between looks, or sat low on a small screen | Check the screenshot taken right after the action; brief personas to look again straight after acting |
| Can't sign back in after signing out | A sign-in link that carried a session: signing out ends that session, so the reused link is dead | Give the persona a fresh link per sign-in, or test credentials |
| Numbers or labels don't fit the persona's world | Stand-in data or labels that don't match the persona's story | Compare with what you seeded in the stand-in |
| A health or settings screen says something is "not set" or needs attention | The local run lacks production-only secrets or config | Check whether the screen reads production config; name it in the brief's known artifacts |
| A log or history disagrees with the current state | State reset straight in the database, skipping the app's own history | Compare the reset script with the log; reset through the app next time |

## Time travel

Move stored dates backwards rather than changing the system clock. Move **every** stored timestamp by the same
amount (dates, timer end times, "last seen"), or a timer from the first visit may still look live. Give the exact
snippet in the brief, and keep it read-modify-write so it only touches timestamps.

## When to stop

- A whole round finds only minor friction and opinions: go to the verification round.
- The same defect keeps coming back after a fix: stop running personas and debug it.
- The cost of a run outweighs what's left to learn. Say what wasn't covered.
