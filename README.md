# Dress rehearsal

**Real user experience and input, before your first user.** A panel of simulated people walks your real, running build in a browser and shows you where they misread,
hesitate or quit. Your coding agent reproduces each finding, fixes it between rounds, and signs off only when fresh
personas get through the final build.

**An essential gate for every feature you build.** Code review checks the code. A dress rehearsal checks what people
will do with it.

Created by **Tal Tarablus**.

## In numbers

From five live runs on two products (Nov–Dec 2026):

- **75 findings, about 15 a run**, across two products.
- **2.4 / 5**: the average score personas gave on a first run. That gap is what your first real users would have met.
- **31 of 31** findings from two runs on GETFIT's training calculators fixed and re-checked before launch.

## What makes it different

Asking an agent to "pretend to be a user" gets you agreeable opinions. A dress rehearsal is a discipline loop with
receipts:

- **It checks itself.** Tell it the bugs you already know about; the personas aren't told. The report says how many
  they caught, so you know what a clean result is worth.
- **Nothing is fixed on a persona's word.** Every finding is reproduced first. What can't be reproduced, or was
  caused by the test setup, is ruled out on the record.
- **Rounds, then a fresh verification.** Fixes go in between rounds. Personas who weren't told what changed walk
  the final build, and their results decide the verdict: Ship, Ship after fixes, Hold, or Not signed off.
- **Behaviour, not promises.** It counts who reached the goal, in how many steps, and where they quit. Return visits
  are staged by moving stored dates back days, not asked about.
- **A panel that isn't one person ten times.** Quotas (a sceptic, a small phone, a returning user, an access need,
  another language or right-to-left) and a deck of disruptions: reloads, typos, the back button, slow networks,
  coming back eight days later.
- **You choose who's on it.** Say the mix when you ask: *"make some of them Xbox players"*, *"all of them not
  technical"*, *"some like this, some like that"*. The panel leans that way, and the report says how each kind of person did.
- **You see it before it starts.** A short setup, filled in from what you asked for: what they'll do, how many, who's
  coming. Change it, cancel it, or leave it and the run you asked for starts after 30 seconds.
- **They say what they expect first.** Before a press that matters, each person says what they think will happen. When
  something else does, that's a finding, even if they got through.
- **Fixes stay fixed.** Each verified fix becomes an automated test in your project, seen failing before the fix.
- **Results you can act on.** One `findings.json` and a short summary in chat with a fix list. Each
  reproduced finding comes with a fix prompt you can paste.
- **Owners decide.** Feature requests and matters of taste go to you as decisions, not into the code.

## How a run goes

| Tier | Personas | For |
|---|---|---|
| Quick | 3 + 1 to verify | One screen or a fix batch |
| Standard | 6 in two rounds + 2 to verify | A new flow before release |
| Full | 12 in three rounds + 2 to verify | Launch, onboarding, money, health |

1. You ask for a run and get the setup with everything filled in. It starts after 30 seconds unless you change or cancel
   it. If your agent suggests a run you didn't ask for, it waits for your yes.
2. Each round walks one frozen build. Each persona is played by a subagent on your machine, in parallel waves of up to
   four, each in its own clean browser.
3. Findings and ideas are merged and ranked by how many personas hit or proposed them on their own. Each finding is
   reproduced, pointed at the code that causes it, and fixed between rounds.
4. Fresh personas verify. If they hit a new blocker, it's fixed and verified again.
5. Verified fixes are kept as automated tests.
6. You get the chat summary and `findings.json`.

## More ways to use it

- **Check a change:** *"Can people check this before I merge?"* It reads what changed, picks the four people most likely
  to trip on it, and walks only those screens.
- **Compare two versions:** *"Which of these two is better?"* The same people walk both, and you see where each version
  loses them.
- **Reality check:** *"Here's what users wrote us. How did the rehearsal do?"* It scores the last run against real
  reports and adds the people it was missing to the next panel.

## Used on

- **GETFIT**: streamlined how people work through complex training plans and protocols.
- **Playbooq**: removed the friction from scheduling and managing a gaming library.
- **Loby**: made the main user flow reliable and easy to use.

## Start a run

Ask for one on the flow you just built: *"Do a dress rehearsal of the checkout before we release."* Add who you want on
the panel, in your own words: *"Make some of them first-time buyers and a couple who aren't technical."*

**Needs:** an agent that can drive a browser against a running build, and subagents, since each persona is walked by its
own subagent.

**What the plugin runs.** Nothing unless you ask for a run: it is Markdown instructions for your agent and two example
findings files. It has no hooks, scripts or servers, and it sends and fetches nothing.

## Honest limits

These are simulated people. They don't get tired, use their thumbs, or lose interest over a week. A persona run
finds what a careful newcomer would trip on; it doesn't replace watching real users.

## License

MIT © Tal Tarablus. If you build on it, a link back is appreciated.
