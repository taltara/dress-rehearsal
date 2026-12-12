# Report page template

An optional add-on for the dress-rehearsal skill: an offline HTML view of `findings.json`, with a fix list and
**Copy as issue** / **Copy fix prompt** on every finding. Save this file as `docs/personas/report-page.md` in your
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
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Persona run report</title>
<style>
  :root {
    --ink: #1b2333; --muted: #5d6779; --line: #d9dee7; --paper: #eef1f5; --card: #ffffff;
    --ship: #1f8a5b; --after: #b8700c; --hold: #c2412d; --accent: #4b3fd1;
    --pass: #1f8a5b; --struggle: #e0a43a; --quit: #c2412d; --skip: #c9cfd9;
    --mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    color-scheme: light dark;
  }
  @media (prefers-color-scheme: dark) {
    :root { --ink: #e7ebf2; --muted: #9aa4b5; --line: #2c3546; --paper: #121722; --card: #1a2130;
      --skip: #3a4456; --accent: #9d94ff; }
  }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--paper); color: var(--ink);
    font: 15px/1.5 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
  main { max-width: 1040px; margin: 0 auto; padding: 32px 20px 64px; }
  h1 { font-size: clamp(24px, 4vw, 34px); line-height: 1.15; margin: 6px 0 10px; letter-spacing: -0.01em; }
  h2 { font-size: 13px; text-transform: uppercase; letter-spacing: .08em; color: var(--muted); margin: 36px 0 12px; }
  .meta { color: var(--muted); font-size: 13px; }
  .top { display: grid; grid-template-columns: 1fr auto; gap: 24px; align-items: start; }
  .stamp { border: 3px solid currentColor; border-radius: 6px; padding: 10px 16px; text-align: center;
    transform: rotate(-3deg); font-weight: 800; letter-spacing: .06em; text-transform: uppercase; font-size: 15px;
    min-width: 150px; }
  .stamp small { display: block; font-weight: 600; letter-spacing: 0; text-transform: none; font-size: 12px; }
  .v-ship { color: var(--ship); } .v-ship-after-fixes { color: var(--after); } .v-hold, .v-not-signed-off { color: var(--hold); }
  .reason { margin: 4px 0 0; max-width: 70ch; }
  .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 12px; margin-top: 24px; }
  .stat { background: var(--card); border: 1px solid var(--line); border-radius: 10px; padding: 14px 16px; }
  .stat b { display: block; font-size: 26px; line-height: 1.1; }
  .stat span { color: var(--muted); font-size: 13px; }
  .card { background: var(--card); border: 1px solid var(--line); border-radius: 10px; overflow: auto; }
  table { border-collapse: collapse; width: 100%; font-size: 14px; }
  th, td { text-align: left; padding: 9px 12px; border-bottom: 1px solid var(--line); vertical-align: top; }
  th { font-size: 12px; color: var(--muted); font-weight: 600; white-space: nowrap; }
  tr:last-child td { border-bottom: 0; }
  .funnel td.cell { padding: 6px; text-align: center; }
  .dot { display: inline-block; width: 100%; min-width: 44px; height: 26px; border-radius: 5px; font-size: 11px;
    line-height: 26px; color: #fff; font-weight: 600; }
  .dot.pass { background: var(--pass); } .dot.struggle { background: var(--struggle); color: #3b2a05; }
  .dot.quit { background: var(--quit); } .dot.skip { background: var(--skip); color: var(--muted); }
  .filters { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
  .chip { border: 1px solid var(--line); background: var(--card); color: var(--ink); border-radius: 999px;
    padding: 5px 12px; font: inherit; font-size: 13px; cursor: pointer; }
  .chip[aria-pressed="true"] { border-color: var(--accent); color: var(--accent); font-weight: 600; }
  .finding { background: var(--card); border: 1px solid var(--line); border-left: 5px solid var(--line);
    border-radius: 10px; margin-bottom: 10px; }
  .finding.blocker { border-left-color: var(--hold); } .finding.major { border-left-color: var(--after); }
  .finding summary { list-style: none; cursor: pointer; padding: 12px 16px; display: grid;
    grid-template-columns: 44px 1fr auto; gap: 12px; align-items: baseline; }
  .finding summary::-webkit-details-marker { display: none; }
  .id { font-family: var(--mono); color: var(--muted); font-size: 13px; }
  .title { font-weight: 600; }
  .tags { display: flex; gap: 6px; flex-wrap: wrap; justify-content: flex-end; }
  .tag { font-size: 11px; border-radius: 4px; padding: 2px 7px; background: var(--paper); color: var(--muted);
    white-space: nowrap; }
  .tag.st-fixed, .tag.st-verified { color: var(--ship); } .tag.st-open, .tag.st-reproduced { color: var(--hold); }
  .finding.st-not-reproduced, .finding.st-artifact { opacity: .65; }
  .body { padding: 0 16px 16px 72px; }
  .body dl { display: grid; grid-template-columns: 90px 1fr; gap: 4px 12px; margin: 0 0 12px; font-size: 14px; }
  .body dt { color: var(--muted); }
  .body dd { margin: 0; }
  .body ol { margin: 0; padding-left: 18px; }
  blockquote { margin: 0 0 12px; padding: 8px 12px; border-left: 3px solid var(--accent); background: var(--paper);
    border-radius: 0 6px 6px 0; font-style: italic; }
  .shot { max-width: 100%; border: 1px solid var(--line); border-radius: 6px; margin-bottom: 12px; }
  .actions { display: flex; gap: 8px; flex-wrap: wrap; }
  .btn { font: inherit; font-size: 13px; border-radius: 6px; padding: 6px 12px; cursor: pointer;
    border: 1px solid var(--accent); background: transparent; color: var(--accent); }
  .btn:hover { background: var(--accent); color: var(--card); }
  :focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  .empty { color: var(--muted); padding: 12px 0; }
  footer { margin-top: 48px; color: var(--muted); font-size: 13px; border-top: 1px solid var(--line); padding-top: 16px; }
  footer a { color: inherit; }
  .copybox { display: block; width: 100%; margin-top: 10px; font: 13px/1.4 var(--mono); background: var(--paper);
    color: var(--ink); border: 1px solid var(--line); border-radius: 6px; padding: 8px; }
  .toast { position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%); background: var(--ink);
    color: var(--paper); padding: 8px 14px; border-radius: 6px; font-size: 13px; opacity: 0; transition: opacity .2s; }
  .toast.on { opacity: 1; }
  @media (max-width: 640px) {
    .top { grid-template-columns: 1fr; } .stamp { justify-self: start; }
    .body { padding-left: 16px; } .finding summary { grid-template-columns: 36px 1fr; }
    .tags { grid-column: 1 / -1; justify-content: flex-start; }
  }
  @media (prefers-reduced-motion: reduce) { .toast { transition: none; } }
  @media print { .filters, .actions { display: none; } details { display: block; } }
</style>
</head>
<body>
<main id="app"></main>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<script id="data" type="application/json">
{"__FINDINGS__": true}
</script>
<script>
(() => {
  const D = JSON.parse(document.getElementById("data").textContent);
  const app = document.getElementById("app");
  if (D.__FINDINGS__) { app.textContent = "No findings yet: run render.mjs with a findings.json."; return; }

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const run = D.run || {}, panel = D.panel || [], findings = D.findings || [];
  const names = Object.fromEntries(panel.map((p) => [p.id, p.name]));
  const who = (ids) => (ids || []).map((i) => names[i] ? names[i].split(",")[0] : i).join(", ");
  const VERDICT = { "ship": "Ship", "ship-after-fixes": "Ship after fixes", "hold": "Hold", "not-signed-off": "Not signed off" };
  const SEV = { blocker: 0, major: 1, minor: 2 };
  const verify = panel.filter((p) => p.round === "verify");
  const reached = panel.filter((p) => p.goal_reached === true).length;
  const verifyReached = verify.filter((p) => p.goal_reached === true).length;
  const assumed = panel.filter((p) => p.basis !== "sourced").length;
  const bt = D.backtest || [];
  const caught = bt.filter((k) => (k.caught_by || []).length).length;
  const openBlockers = findings.filter((f) => f.severity === "blocker" && !["fixed", "verified", "not-reproduced", "artifact", "owner"].includes(f.status)).length;

  const issueText = (f) => [
    `## ${f.title}`, "",
    `**Type:** ${f.type} · **Severity:** ${f.severity} · **Seen by:** ${f.seen_by?.length || 0} persona(s) · **Evidence:** ${f.evidence}`,
    f.where ? `**Where:** ${f.where}` : "", "",
    f.repro?.length ? "### Steps\n" + f.repro.map((s, i) => `${i + 1}. ${s}`).join("\n") : "",
    f.expected ? `\n**Expected:** ${f.expected}` : "", f.actual ? `**Actual:** ${f.actual}` : "",
    f.quote ? `\n> ${f.quote}` : "", f.fix_hint ? `\n**Suggested fix:** ${f.fix_hint}` : "",
    `\n_From a persona run on ${run.product || "the product"} (${run.date || ""}). Simulated users: reproduce before fixing._`,
  ].filter(Boolean).join("\n");
  const promptText = (f) => [
    `Fix this usability finding from a persona run on ${run.product || "the product"} (${run.flow || ""}).`,
    `Finding ${f.id}: ${f.title} (${f.type}, ${f.severity}).`,
    f.where ? `Where: ${f.where}.` : "",
    f.repro?.length ? `Reproduce it first: ${f.repro.map((s, i) => `(${i + 1}) ${s}`).join(" ")}.` : "",
    f.expected ? `Expected: ${f.expected}. Actual: ${f.actual || "see above"}.` : "",
    f.fix_hint ? `Suggested direction: ${f.fix_hint}.` : "",
    "If you can't reproduce it, stop and say so instead of changing code. Keep the change to this finding, then check it in the browser.",
  ].filter(Boolean).join("\n");

  const toast = (msg) => { const t = document.getElementById("toast"); t.textContent = msg; t.classList.add("on"); setTimeout(() => t.classList.remove("on"), 1600); };
  const copy = async (text, msg, btn) => {
    try { await navigator.clipboard.writeText(text); toast(msg); return; } catch {}
    const ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;opacity:0";
    document.body.appendChild(ta); ta.select();
    const ok = document.execCommand && document.execCommand("copy");
    ta.remove();
    if (ok) { toast(msg); return; }
    const box = document.createElement("textarea");
    box.className = "copybox"; box.value = text; box.rows = 8; box.setAttribute("aria-label", "Text to copy");
    btn.closest(".body").appendChild(box); box.focus(); box.select();
    toast("Couldn't copy: select the text below");
  };

  const steps = D.funnel?.steps || [];
  const funnel = steps.length ? `
    <h2>Where people got through</h2>
    <div class="card"><table class="funnel"><thead><tr><th>Persona</th>${steps.map((s) => `<th>${esc(s)}</th>`).join("")}</tr></thead>
    <tbody>${panel.map((p) => `<tr><td>${esc(p.name)}</td>${(D.funnel.results?.[p.id] || []).map((r) => `<td class="cell"><span class="dot ${esc(r)}">${esc(r)}</span></td>`).join("")}</tr>`).join("")}</tbody></table></div>` : "";

  const types = ["all", "defect", "friction", "missing", "opinion"];
  app.innerHTML = `
    <div class="top">
      <div>
        <div class="meta">${esc(run.product)} · ${esc(run.flow)} · ${esc(run.date)}${run.build ? " · build " + esc(run.build) : ""}${run.tier ? " · " + esc(run.tier) : ""}</div>
        <h1>${esc(run.headline || "Persona run")}</h1>
        <p class="reason">${esc(run.verdict_reason)}</p>
      </div>
      <div class="stamp v-${esc(run.verdict)}">${esc(VERDICT[run.verdict] || run.verdict || "No verdict")}<small>verdict</small></div>
    </div>
    <div class="stats">
      <div class="stat"><b>${panel.length}</b><span>personas${verify.length ? `, ${verify.length} on the final build` : ""}</span></div>
      <div class="stat"><b>${reached}/${panel.length}</b><span>reached the goal${verify.length ? `; ${verifyReached}/${verify.length} on the final build` : ""}</span></div>
      ${bt.length ? `<div class="stat"><b>${caught}/${bt.length}</b><span>known issues the panel caught</span></div>` : ""}
      <div class="stat"><b>${openBlockers}</b><span>open blockers</span></div>
    </div>
    ${funnel}
    <h2>Fix list</h2>
    <div class="filters" role="group" aria-label="Filter findings">${types.map((t) => `<button class="chip" data-type="${t}" aria-pressed="${t === "all"}">${t === "all" ? "All" : t[0].toUpperCase() + t.slice(1)}</button>`).join("")}</div>
    <div id="list"></div>
    ${(D.decisions || []).length ? `<h2>For the owner to decide</h2><div class="card"><table><thead><tr><th>Question</th><th>Raised by</th><th>Why it matters</th></tr></thead><tbody>${D.decisions.map((d) => `<tr><td>${esc(d.question)}</td><td>${esc(who(d.raised_by))}</td><td>${esc(d.why)}</td></tr>`).join("")}</tbody></table></div>` : ""}
    ${bt.length ? `<h2>Back-test: known issues, not told to the panel</h2><div class="card"><table><thead><tr><th>Known issue</th><th>Caught by</th></tr></thead><tbody>${bt.map((k) => `<tr><td>${esc(k.title)}</td><td>${(k.caught_by || []).length ? esc(who(k.caught_by)) : "<em>missed</em>"}</td></tr>`).join("")}</tbody></table></div>` : ""}
    <h2>The panel</h2>
    <div class="card"><table><thead><tr><th>Persona</th><th>Device · input · language</th><th>Attitude</th><th>Disruptions</th><th>Round</th><th>Goal</th><th>Steps</th><th>Score</th><th>Quit at</th></tr></thead>
    <tbody>${panel.map((p) => `<tr><td>${esc(p.name)}${p.basis === "sourced" ? " <span class=\"tag\">sourced</span>" : ""}</td><td>${esc([p.device, p.input, p.language].filter(Boolean).join(" · "))}</td><td>${esc(p.attitude)}${p.returning ? " · returning" : ""}</td><td>${esc((p.disruptions || []).join(", "))}</td><td>${esc(p.round)}</td><td>${p.goal_reached === true ? "Reached" : p.goal_reached === false ? "Not reached" : "–"}</td><td>${p.steps ?? "–"}</td><td>${p.score ?? "–"}</td><td>${esc(p.quit_point || "–")}</td></tr>`).join("")}</tbody></table></div>
    ${(D.working || []).length ? `<h2>What worked</h2><ul>${D.working.map((w) => `<li>${esc(w)}</li>`).join("")}</ul>` : ""}
    ${(D.not_covered || []).length ? `<h2>Not covered</h2><p>${D.not_covered.map(esc).join(" · ")}</p>` : ""}
    <footer>${run.cost ? esc(run.cost) + ". " : ""}Simulated personas (${assumed} of ${panel.length} built on assumptions, not user data): each finding is a lead to reproduce, not user research. Made with <a href="https://github.com/taltara/dress-rehearsal">dress-rehearsal</a>.</footer>`;

  const list = document.getElementById("list");
  const draw = (type) => {
    const rows = findings.filter((f) => type === "all" || f.type === type)
      .sort((a, b) => (SEV[a.severity] ?? 3) - (SEV[b.severity] ?? 3) || (b.seen_by?.length || 0) - (a.seen_by?.length || 0));
    list.innerHTML = rows.length ? rows.map((f) => `
      <details class="finding ${esc(f.severity)} st-${esc(f.status)}">
        <summary><span class="id">${esc(f.id)}</span><span class="title">${esc(f.title)}</span>
          <span class="tags"><span class="tag">${esc(f.severity)}</span><span class="tag">${esc(f.type)}</span><span class="tag">${(f.seen_by?.length || 0) === 1 ? "seen once" : "seen by " + (f.seen_by?.length || 0)}</span><span class="tag">${esc(f.evidence)}</span>${f.size ? `<span class="tag">size ${esc(f.size)}</span>` : ""}<span class="tag st-${esc(f.status)}">${esc(f.status)}</span></span></summary>
        <div class="body">
          ${f.quote ? `<blockquote>${esc(f.quote)}</blockquote>` : ""}
          <dl>
            ${f.where ? `<dt>Where</dt><dd>${esc(f.where)}</dd>` : ""}
            <dt>Seen by</dt><dd>${esc(who(f.seen_by))}</dd>
            ${f.repro?.length ? `<dt>Steps</dt><dd><ol>${f.repro.map((s) => `<li>${esc(s)}</li>`).join("")}</ol></dd>` : ""}
            ${f.expected ? `<dt>Expected</dt><dd>${esc(f.expected)}</dd>` : ""}
            ${f.actual ? `<dt>Actual</dt><dd>${esc(f.actual)}</dd>` : ""}
            ${f.fix_hint ? `<dt>Fix</dt><dd>${esc(f.fix_hint)}</dd>` : ""}
          </dl>
          ${f.screenshot ? `<img class="shot" src="${esc(f.screenshot)}" alt="Screenshot for ${esc(f.id)}" loading="lazy">` : ""}
          <div class="actions">
            <button class="btn" data-copy="issue" data-id="${esc(f.id)}">Copy as issue</button>
            ${f.owner_decision ? "" : `<button class="btn" data-copy="prompt" data-id="${esc(f.id)}">Copy fix prompt</button>`}
          </div>
        </div>
      </details>`).join("") : `<p class="empty">No findings of this type.</p>`;
  };
  draw("all");
  document.querySelector(".filters").addEventListener("click", (e) => {
    const b = e.target.closest(".chip"); if (!b) return;
    document.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", c === b));
    draw(b.dataset.type);
  });
  list.addEventListener("click", (e) => {
    const b = e.target.closest("[data-copy]"); if (!b) return;
    const f = findings.find((x) => x.id === b.dataset.id);
    b.dataset.copy === "issue" ? copy(issueText(f), "Issue copied", b) : copy(promptText(f), "Fix prompt copied", b);
  });
  document.title = `${VERDICT[run.verdict] || "Report"} · ${run.product || "Persona run"}: ${run.flow || ""}`;
})();
</script>
</body>
</html>
```
