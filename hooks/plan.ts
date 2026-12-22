// The setup's choices, its defaults, and the plain sentences that say what a run will do.
import type { Setup } from '../types'

export type Option = { value: string; label: string }

export const SEATS = { quick: 4, standard: 8, full: 14 } as const

export const SIZES: Option[] = [
  { value: 'quick', label: '4' },
  { value: 'standard', label: '8' },
  { value: 'full', label: '14' },
]
export const SHARES: Option[] = [
  { value: 'some', label: 'Some' },
  { value: 'half', label: 'Half' },
  { value: 'mostly', label: 'Most' },
  { value: 'all', label: 'All' },
]
export const KINDS: Option[] = [
  { value: 'flow', label: 'The whole flow' },
  { value: 'change', label: 'What this change touches' },
  { value: 'compare', label: 'Two versions, compared' },
]
export const DEVICES: Option[] = [
  { value: 'mixed', label: 'Phones and computers' },
  { value: 'phone', label: 'Phones only' },
  { value: 'computer', label: 'Computers only' },
]
export const AFTER: Option[] = [
  { value: 'fix', label: 'Fix, then check again' },
  { value: 'report', label: 'Only report' },
]
export const EXPECTATIONS: Option[] = [
  { value: 'on', label: 'On' },
  { value: 'off', label: 'Off' },
]
export const TESTS: Option[] = [
  { value: 'keep', label: 'On' },
  { value: 'skip', label: 'Off' },
]
export const TOGETHER: Option[] = ['4', '3', '2', '1'].map(value => ({
  value,
  label: value === '1' ? 'One at a time' : `${value} at once`,
}))

const text = (v: unknown, max = 300) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const oneOf = <T extends string>(v: unknown, options: Option[], fallback: T) =>
  (options.some(o => o.value === v) ? v : fallback) as T

// What the agent passed is input like any other: unknown values fall back to the defaults.
export function toSetup(e: Record<string, unknown>): Setup {
  const groups = (Array.isArray(e.groups) ? e.groups : [])
    .map(g => ({ who: text(g?.who, 80), share: text(String(g?.share ?? 'some'), 10), isAsked: g?.asked !== false }))
    .filter(g => g.who)
    .sort((a, b) => Number(b.isAsked) - Number(a.isAsked))
    .slice(0, 6)
    .map(g => ({
      ...g,
      share: SHARES.some(o => o.value === g.share) || /^([1-9]|1[0-4])$/.test(g.share) ? g.share : 'some',
    }))
  const kind = oneOf<Setup['kind']>(e.kind, KINDS, 'flow')
  const size = oneOf<Setup['size']>(e.size, SIZES, kind === 'flow' ? 'standard' : 'quick')

  return {
    flow: text(e.flow),
    address: text(e.address),
    size,
    groups,
    kind,
    devices: oneOf<Setup['devices']>(e.devices, DEVICES, 'mixed'),
    after: oneOf<Setup['after']>(e.after, AFTER, kind === 'flow' ? 'fix' : 'report'),
    expectations: oneOf<Setup['expectations']>(e.expectations, EXPECTATIONS, 'on'),
    tests: oneOf<Setup['tests']>(e.tests, TESTS, size === 'quick' ? 'skip' : 'keep'),
    together: oneOf(String(e.together ?? '4'), TOGETHER, '4'),
    notes: text(e.notes, 1000),
    missing: (Array.isArray(e.missing) ? e.missing : []).map(m => text(m, 160)).filter(Boolean).slice(0, 5),
  }
}

export function seatsFor(share: string, seats: number) {
  switch (share) {
    case 'some': return Math.min(seats, Math.max(2, Math.round(seats / 3)))
    case 'half': return Math.round(seats / 2)
    case 'mostly': return Math.round((seats * 2) / 3)
    case 'all': return seats
    default: return Math.min(seats, Number(share) || 0)
  }
}

export const COLORS = ['#d97757', '#5a7bd8', '#3d9a5f', '#b07cc6', '#c98a1b', '#4aa3a2'] as const
export const MIXED = '#9a988f'

export type Part = { who: string; count: number; color: string }

// Who sits in which seat. The people asked for come first, so a smaller run drops the others.
export function splitSeats(groups: Setup['groups'], seats: number): Part[] {
  let free: number = seats
  const parts: Part[] = groups.map((g, i) => {
    const count = Math.min(free, seatsFor(g.share, seats))
    free -= count

    return { who: g.who, count, color: COLORS[i % COLORS.length]! }
  })

  return free > 0 ? [...parts, { who: 'mixed', count: free, color: MIXED }] : parts
}

// Fast, solid, a crowd. `mark` stands in where pictures can't be drawn.
const SIZE_ICONS: Record<Setup['size'], { name: string; mark: string; path: string }> = {
  quick: { name: 'Quick', mark: '⚡', path: '<path d="M9.2 1 3 9.2h4L6.4 15 13 6.6H8.700z"/>' },
  standard: {
    name: 'Standard',
    mark: '◆',
    path: '<path fill-rule="evenodd" d="M8 1 2.500 3v4.400c0 3.500 2.300 6.300 5.500 7.600 3.200-1.300 5.500-4.100 5.500-7.600V3zM7.200 10.700 4.600 8.100l1.100-1.100 1.500 1.500 3.100-3.200 1.100 1.100z"/>',
  },
  full: {
    name: 'Full',
    mark: '●●●',
    path: '<circle cx="4" cy="5.200" r="1.900"/><circle cx="18" cy="5.200" r="1.900"/><circle cx="7.600" cy="3.800" r="2"/><circle cx="14.400" cy="3.800" r="2"/>'
      + '<path d="M.6 13.500v-1.900a3.200 3.200 0 0 1 4.300-3 5 5 0 0 0-1.300 3.300v1.600zM21.400 13.500v-1.900a3.200 3.200 0 0 0-4.300-3 5 5 0 0 1 1.300 3.300v1.600z"/>'
      + '<circle cx="11" cy="6.200" r="2.500"/><path d="M5.200 15v-1.200a5.800 4.300 0 0 1 11.600 0V15z"/>',
  },
}

export function sizeIcon(size: Setup['size'], color: string) {
  const { name, mark, path } = SIZE_ICONS[size]
  const width = size === 'full' ? 22 : 16

  return {
    name, mark, width, height: 16,
    source: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} 16" width="${width}" height="16" fill="${color}">${path}</svg>`,
  }
}

export const personIcon = (color: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 14" width="9" height="13" fill="${color}"><circle cx="5" cy="3.6" r="2.6"/><path d="M.6 14v-2.6a4.4 4.4 0 0 1 8.8 0V14z"/></svg>`

export const shareOptions = (share: string): Option[] =>
  SHARES.some(o => o.value === share) ? SHARES : [{ value: share, label: `Exactly ${share}` }, ...SHARES]

// What is about to happen, short enough for one line.
export function describeRun(s: Setup) {
  const where = { mixed: 'On phones and computers', phone: 'On phones', computer: 'On computers' }[s.devices]
  const what = { flow: '', change: ', only what changed', compare: ', both versions' }[s.kind]

  return `${where}${what}. ${s.after === 'report' ? 'Report only, no fixes.' : 'I fix what breaks, then recheck.'}`
}
