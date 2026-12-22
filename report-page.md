# Report page template

An optional add-on for the dress-rehearsal skill: an offline HTML view of `findings.json`. It leads with the verdict,
what to fix next (each row says where the problem comes from, on screen and in the code) and the ideas most personas
proposed; every row opens to all its data, with **Copy fix prompt**, and everything else is folded below. Save this file as `docs/personas/report-page.md` in your
project; the skill renders `report.html` next to each run's `findings.json` when it finds it there.

## Rendering

Run from the project root, with `RUN` set to the run's folder (for example `docs/personas/<flow>/<date>`):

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
' docs/personas/report-page.md "$RUN/findings.json" "$RUN/report.html"
```

No Node? Copy the HTML block from `report-page.md` into `report.html` and replace its line `{"__FINDINGS__": true}` with the JSON, writing every `<`
inside the JSON as `\u003c`. Never write the HTML by hand.

## Template

Don't edit or hand-write it: the snippet above copies the block below into `report.html` and puts
`findings.json` where the line `{"__FINDINGS__": true}` is.

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Rehearsal report</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700&family=Instrument+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
:root {
  --paper: #f4f3f8; --card: #fff; --ink: #191726; --muted: #6e6a82; --hair: #e5e3ee; --spot: #5b3fd6;
  --red: #d93a3a; --amber: #d98a14; --green: #2f9e6b; --grey: #a5a2b6;
  --display: "Bricolage Grotesque", ui-sans-serif, system-ui, sans-serif;
  --body: "Instrument Sans", ui-sans-serif, system-ui, sans-serif;
  --mono: "JetBrains Mono", ui-monospace, Menlo, monospace;
}
@media (prefers-color-scheme: dark) {
  :root { --paper: #0f0e17; --card: #18162a; --ink: #eceaf5; --muted: #9d99b4; --hair: #2a2740; --spot: #9d86ff; }
}
* { box-sizing: border-box; }
html { background: var(--paper); }
body { margin: 0; color: var(--ink); font: 15px/1.5 var(--body); }
main { max-width: 820px; margin: 0 auto; padding: 40px 24px 80px; }
@media (max-width: 600px) { main { padding: 24px 14px 60px; } }
:focus-visible { outline: 2px solid var(--spot); outline-offset: 2px; border-radius: 6px; }
a { color: var(--spot); }

/* Verdict */
.top { display: flex; justify-content: space-between; gap: 16px; align-items: baseline; color: var(--muted); font: 12.5px var(--mono); }
.copyall { font: 500 13px var(--body); color: var(--ink); background: var(--card); border: 1px solid var(--hair); border-radius: 999px; padding: 6px 12px; cursor: pointer; white-space: nowrap; }
.verdict { display: flex; gap: 14px; align-items: flex-start; margin: 18px 0 6px; }
.cue { width: 16px; height: 16px; margin-top: 10px; border-radius: 50%; flex: none; background: var(--c); box-shadow: 0 0 0 5px color-mix(in srgb, var(--c) 18%, transparent), 0 0 20px var(--c); }
h1 { font: 700 clamp(26px, 4vw, 36px)/1.12 var(--display); letter-spacing: -.02em; margin: 0; }
h1 small { display: block; font: 600 13px var(--body); letter-spacing: .08em; text-transform: uppercase; color: var(--c); margin-bottom: 4px; }
.reason { margin: 0 0 0 30px; color: var(--muted); }
.tally { margin: 10px 0 0 30px; font-size: 14px; color: var(--muted); }
.tally b { color: var(--ink); }

h2 { font: 700 20px var(--display); margin: 40px 0 10px; }
h2 span { font: 13px var(--mono); color: var(--muted); font-weight: 400; margin-left: 6px; }

/* Who saw it */
.who { display: inline-flex; align-items: center; gap: 3px; flex: none; }
.pip { width: 20px; height: 20px; border-radius: 50%; display: grid; place-items: center; font: 600 9px var(--mono); color: #fff; background: var(--p); }
.pip.off { background: none; color: transparent; box-shadow: inset 0 0 0 1.5px var(--hair); }
.n { font: 12px var(--mono); color: var(--muted); margin-left: 5px; min-width: 26px; }

/* An issue: one row, opens on tap */
.list { background: var(--card); border: 1px solid var(--hair); border-radius: 14px; overflow: hidden; }
.issue + .issue { border-top: 1px solid var(--hair); }
.issue > summary { list-style: none; cursor: pointer; display: grid; grid-template-columns: 10px minmax(0, 1fr) auto; gap: 12px; align-items: start; padding: 13px 16px; }
.issue > summary::-webkit-details-marker { display: none; }
.issue > summary:hover { background: color-mix(in srgb, var(--spot) 5%, transparent); }
.dot { width: 10px; height: 10px; border-radius: 50%; margin-top: 6px; background: var(--sev); }
.t { font-weight: 600; }
.src { font: 12.5px/1.5 var(--mono); color: var(--muted); margin-top: 2px; overflow-wrap: anywhere; }
.src b { font-family: var(--body); font-weight: 500; color: var(--ink); }
.more { padding: 0 16px 16px 38px; display: grid; gap: 12px; font-size: 14px; }
.what dd .quote { display: block; margin-top: 2px; }
.what { display: grid; grid-template-columns: 82px 1fr; gap: 4px 12px; }
.what dt { color: var(--muted); }
.what dd { margin: 0; }
.quote { color: var(--muted); font-style: italic; }
.shot img { max-width: min(100%, 320px); border-radius: 10px; border: 1px solid var(--hair); display: block; }
.fix { justify-self: start; font: 600 13px var(--body); color: #fff; background: var(--spot); border: 0; border-radius: 999px; padding: 8px 14px; cursor: pointer; }
@media (max-width: 600px) { .more { padding-left: 38px; } .what { grid-template-columns: 1fr; } }

/* Ideas */
.idea { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 12px; align-items: center; padding: 12px 16px; }
.acts { display: flex; gap: 14px; align-items: center; font-size: 14px; }
.issue.idea-d > summary.idea { list-style: none; cursor: pointer; grid-template-columns: minmax(0, 1fr) auto; align-items: center; padding: 12px 16px; }
.idea-d > summary::-webkit-details-marker { display: none; }
.idea-d .more { padding-left: 16px; }
.idea .r { font: 700 16px var(--display); color: var(--spot); }
.idea .solo { color: var(--muted); }


/* Where people got through */
.grid { display: grid; gap: 3px; background: var(--card); border: 1px solid var(--hair); border-radius: 14px; padding: 12px; overflow-x: auto; }
.grid .h { font-size: 11px; line-height: 1.2; color: var(--muted); align-self: end; padding-bottom: 3px; }
.grid .p { display: flex; align-items: center; gap: 7px; font-size: 13.5px; white-space: nowrap; }
.c { height: 24px; border-radius: 5px; display: grid; place-items: center; font: 600 11px var(--mono); }
.c.pass { background: color-mix(in srgb, var(--green) 16%, transparent); color: var(--green); }
.c.struggle { background: color-mix(in srgb, var(--amber) 20%, transparent); color: var(--amber); }
.c.quit { background: var(--red); color: #fff; }
.c.skip { box-shadow: inset 0 0 0 1px var(--hair); color: var(--grey); }
.key { font-size: 12.5px; color: var(--muted); margin-top: 8px; }

details.rest { margin-top: 36px; border-top: 1px solid var(--hair); }
details.rest > summary { cursor: pointer; list-style: none; padding: 14px 0; font: 700 17px var(--display); }
details.rest > summary::-webkit-details-marker { display: none; }
details.rest > summary::before { content: "+ "; color: var(--spot); }
details.rest[open] > summary::before { content: "– "; }
.rest h3 { font: 600 14px var(--body); margin: 18px 0 6px; }
.rest ul { margin: 0; padding-left: 18px; font-size: 14px; }
footer { margin-top: 40px; color: var(--muted); font-size: 12.5px; }
.toast { position: fixed; bottom: 18px; left: 50%; transform: translateX(-50%); background: #191726; color: #fff; padding: 8px 15px; border-radius: 999px; font-size: 13.5px; opacity: 0; transition: opacity .2s; pointer-events: none; }
.toast.on { opacity: 1; }
@media print { .copyall, .fix { display: none; } details { display: block; } }
</style>
</head>
<body>
<main id="main"></main>
<div class="toast" id="toast" role="status"></div>
<script type="application/json" id="data">
{"__FINDINGS__": true}
</script>
<script>
(() => {
  const D = JSON.parse(document.getElementById("data").textContent);
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const run = D.run, panel = D.panel || [], findings = D.findings || [], N = panel.length || 1;

  // One colour and two letters per persona, the same everywhere.
  const HUES = ["#5b3fd6", "#c2410c", "#0e7490", "#be185d", "#4d7c0f", "#a16207", "#1d4ed8", "#7c2d12"];
  const P = Object.fromEntries(panel.map((p, i) => [p.id, { color: HUES[i % HUES.length], first: p.name.split(",")[0], init: p.name.slice(0, 2).toUpperCase() }]));
  const who = (ids, all = true) => `<span class="who" title="${ids.map((i) => P[i]?.first).join(", ")}">${panel.filter((p) => all || ids.includes(p.id)).map((p) =>
    `<span class="pip ${ids.includes(p.id) ? "" : "off"}" style="--p:${P[p.id].color}">${P[p.id].init}</span>`).join("")}${all ? `<span class="n">${ids.length}/${N}</span>` : ""}</span>`;

  // Roles the owner asked for. An outside role has its own finish line, so it's counted apart.
  const roles = [...new Set(panel.map((p) => p.role).filter(Boolean))].map((name) => ({ name, seats: panel.filter((p) => p.role === name), outside: (run.roles || []).some((r) => r.name === name && r.audience === "outside"), doneWhen: (run.roles || []).find((r) => r.name === name)?.done_when }));
  const served = panel.filter((p) => !roles.some((r) => r.outside && r.name === p.role)), inside = served.length ? served : panel;
  const onlyRole = (ids) => roles.find((r) => r.seats.length > 1 && r.seats.length < panel.length && ids.length && ids.every((i) => r.seats.some((p) => p.id === i)));
  const count = (ids) => { const r = onlyRole(ids); const before = r?.seats.filter((p) => p.round !== "verify" || ids.includes(p.id)); // those who walked it before the fix
    return r ? `${ids.length} of ${before.length} · ${esc(r.name)}` : `${ids.length} of ${N}`; };

  const names = (ids) => ids.map((i) => P[i]?.first ?? i).join(", ");
  const TYPE = { defect: "Defect", friction: "Friction", missing: "Missing feature", opinion: "Opinion" };
  const STATUS = { open: "open", reproduced: "reproduced", "not-reproduced": "not reproduced", artifact: "test artifact", fixed: "fixed, not verified yet", verified: "fixed and verified", owner: "your call" };
  const SEV = { blocker: [0, "var(--red)"], major: [1, "var(--amber)"], minor: [2, "var(--grey)"] };
  const VERDICT = { ship: ["Ship", "var(--green)"], "ship-after-fixes": ["Ship after fixes", "var(--amber)"], hold: ["Hold", "var(--red)"], "not-signed-off": ["Not signed off", "var(--grey)"] };
  const done = (f) => ["fixed", "verified"].includes(f.status);
  const out = (f) => ["artifact", "not-reproduced"].includes(f.status);
  const real = findings.filter((f) => !out(f)).sort((a, b) => SEV[a.severity][0] - SEV[b.severity][0] || b.seen_by.length - a.seen_by.length);
  const next = real.filter((f) => f.severity !== "minor" && !done(f) && f.status !== "owner");
  const smaller = real.filter((f) => !next.includes(f) && f.status !== "owner");

  // Where it comes from: the screen, and the file when the runner found it.
  const source = (f) => { const c = f.code?.[0], more = (f.code?.length ?? 0) - 1;
    return [f.where ? `<b>${esc(f.where)}</b>` : "", c ? `${esc(c.file.split("/").pop())}:${c.line}${more > 0 ? ` +${more}` : ""}` : ""].filter(Boolean).join(" · "); };
  const issue = (f) => `<details class="issue" id="${f.id}" style="--sev:${SEV[f.severity][1]}">
    <summary><span class="dot" title="${f.severity}"></span><div><div class="t">${esc(f.title)}</div><div class="src">${source(f)}</div></div><span class="n">${count(f.seen_by)}</span></summary>
    <div class="more">
      <dl class="what"><dt>Happens</dt><dd>${esc(f.actual)}</dd><dt>Should</dt><dd>${esc(f.expected)}</dd>
        ${f.repro?.length ? `<dt>Steps</dt><dd>${f.repro.map(esc).join(" → ")}</dd>` : ""}
        ${(f.code || []).length ? `<dt>Code</dt><dd class="src">${f.code.map((c) => `${esc(c.file)}:${c.line}${c.element ? ` · ${esc(c.element)}` : ""}`).join("<br>")}</dd>` : ""}
        <dt>Hit by</dt><dd>${esc(names(f.seen_by))}${f.quote ? ` <span class="quote">“${esc(f.quote)}”</span>` : ""}</dd>
        <dt>Kind</dt><dd>${f.severity} · ${TYPE[f.type] ?? f.type} · ${STATUS[f.status] ?? f.status}${f.size ? ` · size ${f.size}` : ""} · ${f.id}</dd>
        ${f.fix_hint && f.fix_hint !== "-" ? `<dt>Suggested</dt><dd>${esc(f.fix_hint)}</dd>` : ""}</dl>
      ${f.screenshot ? `<a class="shot" href="${esc(f.screenshot)}" target="_blank" rel="noopener"><img loading="lazy" src="${esc(f.screenshot)}" alt="Screenshot for ${f.id}"></a>` : ""}
      ${f.fix_prompt ? `<button class="fix" data-copy="${esc(f.fix_prompt)}">Copy fix prompt</button>` : ""}
    </div></details>`;

  // Ideas and the owner's decisions are one list: what to consider, most agreed-on first.
  const ideas = [...(D.ideas || []).map((x) => ({ title: x.title, by: x.raised_by, solves: x.solves || [], kind: x.kind, moment: x.moment, quote: x.quote })),
    // Missing features and opinions are the owner's call too; each shows once, as an idea or as itself.
    ...real.filter((f) => f.status === "owner" && !(D.ideas || []).some((x) => (x.solves || []).includes(f.id))).map((f) => ({ title: f.title, by: f.seen_by, solves: [f.id], kind: TYPE[f.type], moment: f.where, quote: f.quote }))]
    .sort((a, b) => b.by.length - a.by.length || b.solves.length - a.solves.length);

  const ideaRow = (x) => `<details class="issue idea-d"><summary class="idea"><div>${esc(x.title)}</div><span class="n">${count(x.by)}</span></summary>
    <div class="more"><dl class="what"><dt>Proposed by</dt><dd>${esc(names(x.by))}</dd>
      ${x.moment ? `<dt>When</dt><dd>${esc(x.moment)}${x.quote ? ` <span class="quote">“${esc(x.quote)}”</span>` : ""}</dd>` : ""}
      ${x.kind ? `<dt>Kind</dt><dd>${esc(x.kind)}</dd>` : ""}
      ${x.solves.length ? `<dt>Solves</dt><dd>${x.solves.map((id) => `<a href="#${id}">${esc(findings.find((f) => f.id === id)?.title ?? id)}</a>`).join("<br>")}</dd>` : ""}</dl></div></details>`;
  const [vLabel, vColor] = VERDICT[run.verdict] ?? [run.verdict, "var(--grey)"];
  const reached = inside.filter((p) => p.goal_reached).length;
  const bt = D.backtest || [], caught = bt.filter((b) => b.caught_by.length).length;
  const steps = D.funnel?.steps ?? [], res = D.funnel?.results ?? {};
  const MARK = { pass: "✓", struggle: "~", quit: "✕", skip: "" };
  const date = new Date(run.date + "T12:00:00").toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  const list = (items) => `<ul>${items.map((x) => `<li>${x}</li>`).join("")}</ul>`;

  document.getElementById("main").innerHTML = `
    <div class="top"><span>${esc(run.product)} · ${date}</span><button class="copyall" id="all">Copy all fixes</button></div>
    <div class="verdict" style="--c:${vColor}"><span class="cue"></span><h1><small>${vLabel}</small>${esc(run.headline)}</h1></div>
    <p class="tally"><b>${reached} of ${inside.length}</b> reached the goal · <b>${next.length}</b> to fix</p>
    ${roles.filter((r) => r.seats.length < panel.length).map((r) => `<p class="tally"${r.doneWhen ? ` title="${esc(r.doneWhen)}"` : ""}>${esc(r.name)}: <b>${r.seats.filter((p) => p.goal_reached).length} of ${r.seats.length}</b> reached ${r.outside ? "their own finish line" : "the goal"}</p>`).join("")}

    <h2>Fix next <span>${next.length}</span></h2>
    <div class="list">${next.map(issue).join("") || `<p style="padding:14px 16px;margin:0">Nothing major is open.</p>`}</div>

    ${ideas.length ? `<h2>Top ideas</h2><div class="list">${ideas.slice(0, 5).map(ideaRow).join("")}</div>` : ""}

    <details class="rest"><summary>Everything else</summary>
      ${ideas.length > 5 ? `<h3>More ideas (${ideas.length - 5})</h3><div class="list">${ideas.slice(5).map(ideaRow).join("")}</div>` : ""}
      <h3>Where people got through</h3>
    <div class="grid" style="grid-template-columns:auto repeat(${steps.length}, minmax(46px, 1fr))">
      <div></div>${steps.map((s) => `<div class="h">${esc(s)}</div>`).join("")}
      ${panel.map((p) => `<div class="p" title="${esc(p.name)} · ${esc(p.device)} · ${esc(p.attitude)}">${who([p.id], false)}${esc(P[p.id].first)}</div>${(res[p.id] || []).map((r, i) =>
        `<div class="c ${r}" title="${esc(steps[i])}: ${r}">${MARK[r] ?? ""}</div>`).join("")}`).join("")}
    </div>
    <div class="key">✓ passed · ~ struggled · ✕ quit · empty: didn't get there</div>
      ${run.verdict_reason ? `<h3>Why ${vLabel.toLowerCase()}</h3><p style="margin:0;font-size:14px">${esc(run.verdict_reason)}</p>` : ""}
      ${smaller.length ? `<h3>Smaller fixes (${smaller.length})</h3><div class="list">${smaller.map(issue).join("")}</div>` : ""}
      ${bt.length ? `<h3>Known issues we didn't tell the panel: caught ${caught} of ${bt.length}</h3>${list(bt.map((b) => `${esc(b.title)}: ${b.caught_by.length ? b.caught_by.map((i) => P[i]?.first).join(", ") : "<em>missed</em>"}`))}` : ""}
      ${findings.filter(out).length ? `<h3>Ruled out</h3>${list(findings.filter(out).map((f) => `${esc(f.title)}: ${esc(f.actual)}`))}` : ""}
      <h3>Who was on the panel</h3>${list(panel.map((p) => `<b>${esc(p.name)}</b>${p.role ? ` (${esc(p.role)})` : ""}: ${esc(p.device)}, ${esc(p.input)}, ${esc(p.attitude)}. ${p.goal_reached ? "Reached the goal" : "Didn't reach the goal"} in ${p.steps} steps.${p.out_of_character && p.out_of_character !== "None" ? ` Out of character: ${esc(p.out_of_character)}` : ""}`))}
      ${(D.working || []).length ? `<h3>What worked</h3>${list(D.working.map(esc))}` : ""}
      ${(D.not_covered || []).length ? `<h3>Not covered</h3>${list(D.not_covered.map(esc))}` : ""}
    </details>
    <footer>${panel.length} simulated personas, not real users: each finding is a lead to check. ${esc(run.cost ?? "")}. Made with Dress rehearsal.</footer>`;

  const toast = (m) => { const t = document.getElementById("toast"); t.textContent = m; t.classList.add("on"); setTimeout(() => t.classList.remove("on"), 1600); };
  const copy = (s, m) => navigator.clipboard?.writeText(s).then(() => toast(m), () => toast("Couldn't copy"));
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-copy]"); if (b) copy(b.dataset.copy, "Fix prompt copied"); });
  document.getElementById("all").onclick = () => copy(real.filter((f) => !done(f) && f.status !== "owner").map((f) =>
    `- [ ] ${f.title} (${f.severity}, ${f.seen_by.length}/${N} personas)${f.code?.length ? ` · ${f.code[0].file}:${f.code[0].line}` : ""}`).join("\n"), "All fixes copied");
  const openHash = () => { const el = document.getElementById(location.hash.slice(1)); if (el?.matches("details")) { el.open = true; el.closest("details.rest")?.setAttribute("open", ""); } };
  addEventListener("hashchange", openHash); openHash();
  // The most serious issue starts open.
  document.querySelector(".issue:not(.idea-d)")?.setAttribute("open", "");
})();
</script>
</body>
</html>
```
