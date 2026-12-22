import type { On } from 'claude-code'
import { expect, mock, test } from 'claude-code/testing'

const PLUGIN = 'dress-rehearsal'
const PANE = {
  plugin: PLUGIN,
  component: 'Pane',
  requestId: 'rehearsal',
  props: {
    title: 'Dress rehearsal', isFocused: false, bodyColumns: 60, placement: 'dock',
    scroll: { offset: 0, bodyRows: 40 }, view: {},
  },
} as const
const SETUP = 'mcp__dress-rehearsal__setup' as const
const LIVE = 'mcp__dress-rehearsal__live' as const

type Close = { origin: object; value?: unknown }

// Stands for the engine: a waiting open settles when the panel closes.
function engine(on: On, canWait = true) {
  const clock = mock.clock(on)
  let settle: ((c: Close) => void) | undefined
  on('tool.register', (_, e) => ({ value: { tool: `mcp__${PLUGIN}__${e.name}` } }) as never)
  on('command.register', (_, e) => ({ value: { command: e.name } }) as never)
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('ui.open', async (_, e) => {
    if (!(e as { wait?: true }).wait || !canWait) return { value: { isPlaced: true } }
    const closed = await new Promise<Close>(r => { settle = r })

    return { value: { isPlaced: true, ...closed } } as never
  })
  on('ui.close', (_, e) => {
    settle?.({ origin: { kind: 'plugin' }, value: (e as { value?: unknown }).value })
    settle = undefined

    return { value: undefined } as never
  })

  return { clock, personCloses: () => settle?.({ origin: { kind: 'person' } }) }
}

// The agent reads the answer as text.
const answer = (r: { result?: unknown }) => JSON.parse(r.result as string)

const ask = { tool: SETUP, flow: 'Connect PlayStation', groups: [{ who: 'Xbox players', share: 'some' }] }

test('untouched, it starts by itself after a minute, as asked', async ($, on) => {
  const { clock } = engine(on)
  const call = $.tool.call(ask)
  await clock.advance(59_000)
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect((await ui.find({ key: 'run' }))?.text).toBe('Run · 0:01')
  await clock.advance(2_000)
  const result = answer(await call)
  expect([result.decision, result.started_by, result.setup.size]).toEqual(['run', 'countdown', 'standard'])
  expect(result.setup.groups).toEqual([{ who: 'Xbox players', share: 'some', isAsked: true }])
  await ui.unmount()
})

test('any change stops the countdown, and Run uses what is on screen', async ($, on) => {
  const { clock } = engine(on)
  const call = $.tool.call(ask)
  await clock.advance(5_000)
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await ui.press({ key: 'size-quick' })
  await ui.press({ key: 'advanced' })
  await ui.select({ key: 'after', value: 'report' })
  await ui.input({ key: 'add-group', text: 'parents' })
  await clock.advance(120_000)
  expect((await ui.find({ key: 'run' }))?.text).toBe('Run')
  await ui.press({ key: 'run' })
  const result = answer(await call)
  expect([result.decision, result.started_by, result.setup.size, result.setup.after])
    .toEqual(['run', 'owner', 'quick', 'report'])
  expect(result.setup.groups.map((g: any) => g.who)).toEqual(['Xbox players', 'parents'])
  await ui.unmount()
})

test('it never starts by itself while something is missing, or when told to wait', async ($, on) => {
  const { clock, personCloses } = engine(on)
  for (const more of [{ missing: ['A test account'] }, { wait_seconds: 0 }]) {
    let isSettled = false
    const call = $.tool.call({ ...ask, ...more }).then(r => { isSettled = true; return r })
    await clock.advance(120_000)
    expect(isSettled).toBe(false)
    personCloses()
    expect(answer(await call).decision).toBe('cancel')
  }
})

test('Cancel starts nothing', async ($, on) => {
  const { clock } = engine(on)
  const call = $.tool.call(ask)
  await clock.settle()
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await ui.press({ key: 'cancel' })
  expect(answer(await call).decision).toBe('cancel')
  await ui.unmount()
})

test('a Claude Code that cannot wait on a panel gets the setup in chat, not a cancel', async ($, on) => {
  const { clock } = engine(on, false)
  const call = $.tool.call(ask)
  await clock.settle()
  const result = answer(await call)
  expect([result.decision, result.setup.flow]).toEqual(['not-shown', 'Connect PlayStation'])
})

test('the live view follows the logs on every surface', async ($, on) => {
  const { clock } = engine(on)
  const log = [
    { step: 1, t: new Date(0).toISOString(), action: { cmd: 'click', name: 'Sync now', expect: 'My games refresh' }, ok: true, url: 'http://localhost/settings' },
    { step: 2, t: new Date(0).toISOString(), action: { cmd: 'look', surprise: 'It only said linked' }, ok: true, url: 'http://localhost/settings' },
  ].map(x => JSON.stringify(x)).join('\n')
  on('fs.stat', (_, e) => {
    if (!/\/P1\/(actions\.jsonl|live\.png)$/.test(e.path)) throw new Error('missing')

    return { value: { kind: 'file', size: log.length, mtimeMs: 0, isLink: false, version: 1 } } as never
  })
  on('fs.read', (_, e) => ({ value: e.path.endsWith('.png') ? { base64: 'iVBORw0KGgo=' } : log }) as never)
  await $.tool.call({
    tool: LIVE, phase: 'walking', title: 'Connect PlayStation', folder: '/runs/out',
    personas: [{ id: 'P1', name: 'Maya', role: 'Xbox players' }, { id: 'P2', name: 'Omer' }],
  })
  await clock.advance(2_000)
  for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...PANE, surface })
    expect(await ui.find({ type: 'Text', text: /One moment where/ })).toBeDefined()
    expect(await ui.find({ key: 'persona-P2' })).toBeDefined()
    expect((await ui.find({ type: 'Image' })) !== undefined).toBe(surface === 'desktop')
    await ui.press({ key: 'persona-P1' })
    expect(await ui.find({ type: 'Text', text: /It only said linked/ })).toBeDefined()
    await ui.press({ key: 'persona-P1' })
    await ui.unmount()
  }
  await $.tool.call({ tool: LIVE, phase: 'done', verdict: 'Hold', headline: 'Xbox players were lost' })
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: /Xbox players were lost/ })).toBeDefined()
  await ui.unmount()
})
