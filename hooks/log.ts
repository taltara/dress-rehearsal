// Turns a persona's action log (one JSON object per line) into what the live view shows.
import type { Seen, Step } from '../types'

const short = (s: unknown, n = 90) => {
  const t = String(s ?? '').replace(/\s+/g, ' ').trim()

  return t.length > n ? `${t.slice(0, n - 1)}…` : t
}

export const pathOf = (url: unknown) => {
  const m = /^[a-z]+:\/\/[^/]+(\/[^?#]*)?/i.exec(String(url ?? ''))

  return m ? m[1] || '/' : ''
}

// Never the typed value: it may be a password or someone's details.
export function describeAction(a: Record<string, unknown>): string {
  const target = short(a.name ?? a.label ?? a.text, 50)
  switch (a.cmd) {
    case 'goto': return `Opens ${pathOf(a.url) || 'the page'}`
    case 'look': return 'Looks around'
    case 'click': return `Presses “${target}”`
    case 'hold': return `Holds “${target}”`
    case 'fill': return `Fills in “${target}”`
    case 'select': return `Chooses from “${target}”`
    case 'type': return 'Types'
    case 'press': return `Presses the ${short(a.key, 20)} key`
    case 'scroll': return Number(a.dy ?? 1) < 0 ? 'Scrolls up' : 'Scrolls down'
    case 'reload': return 'Reloads the page'
    case 'back': return 'Goes back'
    case 'forward': return 'Goes forward'
    case 'wait': return 'Waits a moment'
    case 'switch': return 'Switches tab'
    case 'shot': return 'Takes a picture'
    case 'report': return 'Hands in the report'
    case 'quit': return 'Leaves'
    default: return 'Does something'
  }
}

export function readLog(text: string, size: number): Seen {
  const seen: Seen = {
    size, steps: [], page: '', expects: '', lastAt: 0, isDone: false, isReached: null, findings: 0,
  }
  for (const line of text.split('\n')) {
    let entry
    // The last line may be half written.
    try { entry = JSON.parse(line) } catch { continue }
    const action = entry?.action ?? {}
    // A surprise is said on the action after the one that caused it.
    const before = seen.steps.at(-1)
    if (action.surprise && before) {
      before.kind = 'surprise'
      before.detail = short(action.surprise, 200)
    }
    const step: Step = { text: describeAction(action), kind: entry.ok === false ? 'error' : 'ok', detail: '' }
    if (entry.ok === false) step.detail = short(entry.error, 160)
    seen.steps.push(step)
    seen.expects = short(action.expect, 200)
    seen.page = pathOf(entry.url) || seen.page
    seen.lastAt = Date.parse(entry.t) || seen.lastAt
    if (action.cmd === 'report' || action.cmd === 'quit') seen.isDone = true
    if (action.cmd === 'report') {
      const data = action.data ?? {}
      const entryOf = Array.isArray(data.panel) ? data.panel[0] : data.panel
      const goal = entryOf?.goal_reached ?? data.goal_reached
      if (typeof goal === 'boolean') seen.isReached = goal
      if (Array.isArray(data.findings)) seen.findings = data.findings.length
    }
  }

  return seen
}
