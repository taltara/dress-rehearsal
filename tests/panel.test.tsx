import { describe, expect, mock, test } from 'claude-code/testing'

import { describeAction, readLog } from '../hooks/log'
import { describeRun, seatsFor, splitSeats, toSetup } from '../hooks/plan'

const line = (step: number, action: object, more: object = {}) =>
  JSON.stringify({ step, t: '2026-12-23T10:00:00.000Z', action, ok: true, url: 'http://localhost/x?token=1', ...more })

describe('the setup', () => {
  test('keeps what was asked for and fills the rest with defaults', () => {
    const s = toSetup({ flow: 'Sign up', groups: [{ who: 'Xbox players', share: 'some' }, { who: 'parents', share: '3' }] })
    expect(s.size).toBe('standard')
    expect(s.after).toBe('fix')
    expect(s.groups).toEqual([
      { who: 'Xbox players', share: 'some', isAsked: true }, { who: 'parents', share: '3', isAsked: true },
    ])
  })

  test('unknown values fall back instead of reaching the run', () => {
    const s = toSetup({ flow: 4, size: 'huge', groups: [{ who: '', share: 'x' }, { who: 'A', share: '99' }], together: 9 })
    expect([s.flow, s.size, s.together]).toEqual(['', 'standard', '4'])
    expect(s.groups).toEqual([{ who: 'A', share: 'some', isAsked: true }])
  })

  test('shares match the skill: some is a third and at least two', () => {
    expect([seatsFor('some', 4), seatsFor('some', 8), seatsFor('mostly', 14), seatsFor('all', 8), seatsFor('3', 8)])
      .toEqual([2, 3, 9, 8, 3])
  })

  test('says in plain words what will happen', () => {
    expect(describeRun(toSetup({ flow: 'x', size: 'quick', after: 'report', devices: 'phone' })))
      .toBe('On phones. Report only, no fixes.')
  })

  test('a change or a comparison starts small and changes nothing unless told to', () => {
    const s = toSetup({ flow: 'x', kind: 'change' })
    expect([s.size, s.after]).toEqual(['quick', 'report'])
    expect(toSetup({ flow: 'x', kind: 'change', after: 'fix', size: 'full' }).after).toBe('fix')
  })

  test('the split fills every seat, and a smaller run keeps the people asked for', () => {
    const { groups } = toSetup({ flow: 'x', groups: [
      { who: 'sceptics', share: '3', asked: false }, { who: 'parents', share: 'some' },
    ] })
    const counts = (seats: number) => splitSeats(groups, seats).map(p => `${p.count} ${p.who}`)
    expect(counts(8)).toEqual(['3 parents', '3 sceptics', '2 mixed'])
    expect(counts(4)).toEqual(['2 parents', '2 sceptics'])
  })
})

describe('the log', () => {
  test('never shows a typed value or a link’s secrets', () => {
    expect(describeAction({ cmd: 'fill', label: 'Password', value: 'hunter2' })).toBe('Fills in “Password”')
    expect(describeAction({ cmd: 'goto', url: 'http://localhost:3000/in?token=abc' })).toBe('Opens /in')
    expect(readLog(line(1, { cmd: 'look' }), 1).page).toBe('/x')
  })

  test('marks the step that surprised them, errors, and the end', () => {
    const seen = readLog([
      line(1, { cmd: 'click', name: 'Sync now', expect: 'My games refresh' }),
      line(2, { cmd: 'look', surprise: 'It only said linked' }),
      line(3, { cmd: 'click', name: 'Gone' }, { ok: false, error: 'No element' }),
      line(4, { cmd: 'report', data: { goal_reached: false, findings: [1, 2] } }),
      '{"half',
    ].join('\n'), 9)
    expect(seen.steps.map(s => s.kind)).toEqual(['surprise', 'ok', 'error', 'ok'])
    expect(seen.steps[0]?.detail).toBe('It only said linked')
    expect([seen.isDone, seen.isReached, seen.findings]).toEqual([true, false, 2])
  })
})
