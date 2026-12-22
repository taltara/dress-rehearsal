import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Countdown, Live, LivePersona, Phase, Screen, Seen, Setup } from '../types'
import { readLog } from './log'
import { ACCENT, BRAND } from './brand'
import {
  AFTER, DEVICES, KINDS, SEATS, SIZES, TOGETHER,
  MIXED, describeRun, personIcon, shareOptions, sizeIcon, splitSeats, toSetup,
} from './plan'
import type { Option } from './plan'

const PANE = 'rehearsal'
const TITLE = 'Dress Rehearsal'
const WAIT_SECONDS = 60
const PHASES: { id: Phase; label: string }[] = [
  { id: 'walking', label: 'Walk' },
  { id: 'triage', label: 'Sort' },
  { id: 'fixing', label: 'Fix' },
  { id: 'verifying', label: 'Check again' },
  { id: 'done', label: 'Done' },
]

const screen = atom({ plugin: 'dress-rehearsal', key: 'screen' } as const, 'preparing' as Screen, { shape: 'screen-1' })
const setup = atom({ plugin: 'dress-rehearsal', key: 'setup' } as const, null as Setup | null, { shape: 'setup-1' })
const countdown = atom(
  { plugin: 'dress-rehearsal', key: 'countdown' } as const,
  { left: 0, total: 0, isPaused: true } as Countdown,
  { shape: 'countdown-1' },
)
const isAdvanced = atom({ plugin: 'dress-rehearsal', key: 'isAdvanced' } as const, false as boolean, { shape: 'flag-1' })
const draft = atom({ plugin: 'dress-rehearsal', key: 'draft' } as const, '' as string, { shape: 'text-1' })
const live = atom({ plugin: 'dress-rehearsal', key: 'live' } as const, null as Live | null, { shape: 'live-1' })
const seen = atom({ plugin: 'dress-rehearsal', key: 'seen' } as const, {} as Record<string, Seen>, { shape: 'seen-1' })
const open = atom({ plugin: 'dress-rehearsal', key: 'open' } as const, '' as string, { shape: 'text-1' })
const now = atom({ plugin: 'dress-rehearsal', key: 'now' } as const, 0 as number, { shape: 'ms-1' })

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
// A tool's answer is text for the agent to read.
const answerWith = (data: object) => ({ result: JSON.stringify(data) })
const clock = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000))

  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

const SETUP_SCHEMA = {
  type: 'object',
  required: ['flow'],
  properties: {
    flow: { type: 'string', description: 'What people will do, in two to five words: "Book a first class"' },
    address: { type: 'string', description: 'Where the running build is' },
    size: { type: 'string', enum: ['quick', 'standard', 'full'], description: '4, 8 or 14 people. Default standard; quick for a change or two versions' },
    groups: {
      type: 'array',
      description:
        'Who is on the panel. First the people the owner asked for, then two or three short kinds you chose for the other seats (asked: false, an exact number each). Seats nobody fills show as "mixed".',
      items: {
        type: 'object',
        required: ['who'],
        properties: {
          who: { type: 'string', description: 'One or two words, since all kinds share one line: "Xbox players", "keyboard only"' },
          share: { type: 'string', description: 'some, half, mostly, all, or an exact number such as "3"' },
          asked: { type: 'boolean', description: 'false for people you chose. Default true' },
        },
      },
    },
    kind: { type: 'string', enum: ['flow', 'change', 'compare'] },
    devices: { type: 'string', enum: ['mixed', 'phone', 'computer'] },
    after: { type: 'string', enum: ['fix', 'report'] },
    expectations: { type: 'string', enum: ['on', 'off'] },
    tests: { type: 'string', enum: ['keep', 'skip'] },
    together: { type: 'string', enum: ['1', '2', '3', '4'] },
    notes: { type: 'string', description: 'Anything else the owner asked for' },
    missing: {
      type: 'array',
      items: { type: 'string' },
      description: 'What the run cannot start without, e.g. "A test account". While any is listed it never starts by itself.',
    },
    wait_seconds: { type: 'number', description: 'Seconds before it starts by itself. Default 60. 0 waits for the owner.' },
  },
}

const LIVE_SCHEMA = {
  type: 'object',
  required: ['phase'],
  properties: {
    phase: { type: 'string', enum: ['walking', 'triage', 'fixing', 'verifying', 'done'] },
    title: { type: 'string', description: 'What is being walked' },
    folder: { type: 'string', description: 'Full path of the folder the driver writes its logs to' },
    personas: {
      type: 'array',
      description: 'Everyone in this round. Send the list again when a new round starts.',
      items: {
        type: 'object',
        required: ['id', 'name'],
        properties: {
          id: { type: 'string', description: 'The name the driver knows them by, e.g. P1' },
          name: { type: 'string', description: 'First name' },
          who: { type: 'string', description: 'One line: "52, bookkeeper, in a hurry"' },
          role: { type: 'string', description: 'The requested group they belong to, if any' },
          status: { type: 'string', description: 'Only for runs without a driver log: what they are doing now' },
        },
      },
    },
    note: { type: 'string', description: 'One line on what is happening now' },
    verdict: { type: 'string', description: 'When done: Ship, Ship after fixes, Hold or Not signed off' },
    headline: { type: 'string', description: 'When done: the result in one sentence' },
  },
}

let poll: { cancel: () => void } | undefined
let isPolling = false
// Kept out of the session's state: they are large and only matter while watching.
const pictures = new Map<string, { png: string; at: number }>()
const PICTURE_ROOM = 1_500_000

// Reads each log that grew. Costs the run nothing: the driver writes them anyway.
async function refresh($: EngineInterface) {
  if (isPolling) return
  isPolling = true
  try {
    const run = await read($, live)
    if (!run || run.phase === 'done') {
      poll?.cancel()
      poll = undefined

      return
    }
    const known = await read($, seen)
    const fresh: Record<string, Seen> = {}
    await Promise.all(run.personas.map(async one => {
      if (!run.folder) return
      const path = `${run.folder}/${one.id}/actions.jsonl`
      try {
        const { size } = await $.fs.stat(path)
        if (size !== known[one.id]?.size) fresh[one.id] = readLog(await $.fs.read(path), size)
      } catch {
        // Not started yet.
      }
      try {
        const image = `${run.folder}/${one.id}/live.png`
        const { mtimeMs, size } = await $.fs.stat(image)
        if (size < 400_000 && mtimeMs !== pictures.get(one.id)?.at) {
          const { base64 } = await $.fs.read(image, { as: 'bytes' })
          pictures.set(one.id, { png: base64, at: mtimeMs })
        }
      } catch {
        // No picture from this driver.
      }
    }))
    if (Object.keys(fresh).length) await update($, seen, all => ({ ...all, ...fresh }))
    const at = await $.clock.now()
    await update($, now, () => at)
  } finally {
    isPolling = false
  }
}

function watch($: EngineInterface) {
  poll?.cancel()
  poll = $.clock.every(1500, () => void refresh($))
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.tool.register({
      name: 'setup',
      title: 'Dress rehearsal setup',
      description:
        'Shows the owner the setup of a dress rehearsal before it starts, filled in with what they asked for, and waits for Run, Cancel or the countdown. Call it once, before planning the cast. Returns the setup to use, as the owner left it.',
      inputSchema: SETUP_SCHEMA,
      isDeferred: false,
    })
    await $.tool.register({
      name: 'live',
      title: 'Dress rehearsal live view',
      description:
        'Shows the running dress rehearsal in the panel: who is walking and what they are doing. Call it when a round starts (with the folder and personas), when the phase changes, and once at the end with the verdict.',
      inputSchema: LIVE_SCHEMA,
      isDeferred: false,
    })
    for (const name of ['dr', 'dress-rehearsal']) {
      try {
        await $.command.register({
          name,
          description: 'Set up and start a dress rehearsal',
          argumentHint: '[what to test, and with whom]',
        })
      } catch {
        // Another command holds the name.
      }
    }
    const run = await read($, live)
    if (run && run.phase !== 'done') watch($)

    return next(e)
  })

  on('command.run', { command: ['dr', 'dress-rehearsal'] }, async ($, e) => {
    const run = await read($, live)
    if (!e.args.trim() && run && run.phase !== 'done') {
      await update($, screen, () => 'live' as Screen)
      await $.ui.open({ id: PANE, title: TITLE })

      return { text: 'The dress rehearsal is running. The panel shows it live.' }
    }
    await update($, screen, () => 'preparing' as Screen)
    await $.ui.open({ id: PANE, title: TITLE })
    const about = e.args.trim()
    await $.prompt.submit({
      text: about
        ? `Start a dress rehearsal. What I asked for: ${about}`
        : 'Start a dress rehearsal of what we are working on.',
      consent: `Typed /${e.command}`,
      asUser: true,
    })

    return { text: 'Preparing the setup.' }
  })

  on('tool.call', { tool: 'mcp__dress-rehearsal__setup' }, async ($, e) => {
    const wanted = toSetup(e as unknown as Record<string, unknown>)
    const asked = Number((e as { wait_seconds?: unknown }).wait_seconds ?? WAIT_SECONDS)
    const total = Number.isFinite(asked) ? Math.min(600, Math.max(0, Math.round(asked))) : WAIT_SECONDS
    const isHeld = total === 0 || wanted.missing.length > 0
    await update($, setup, () => wanted)
    await update($, isAdvanced, () => false)
    await update($, draft, () => '')
    await update($, countdown, () => ({ left: total, total, isPaused: isHeld }))
    await update($, screen, () => 'setup' as Screen)

    const tick = $.clock.every(1000, async () => {
      const at = await read($, countdown)
      if (at.isPaused) return
      if (at.left <= 1) {
        tick.cancel()
        await $.ui.close({ id: PANE, value: { decision: 'run', startedBy: 'countdown' } })

        return
      }
      await update($, countdown, c => (c.isPaused ? c : { ...c, left: c.left - 1 }))
    })
    const shown = await $.ui.open({ id: PANE, title: TITLE, wait: true, rows: 10 })
    tick.cancel()

    // An older Claude Code opens the panel without waiting for it: no origin comes back.
    if (!shown.isPlaced || !shown.origin) {
      await $.ui.close({ id: PANE })

      return answerWith({
        decision: 'not-shown',
        setup: wanted,
        next: 'The panel could not be shown here. Show this setup in the chat instead.',
      })
    }
    const answer = shown.value as { decision?: string; startedBy?: string } | undefined
    const chosen = (await read($, setup)) ?? wanted
    if (answer?.decision !== 'run') {
      return answerWith({ decision: 'cancel', next: 'The owner cancelled. Do not start the run.' })
    }
    const at = await $.clock.now()
    await update($, seen, () => ({}))
    await update($, open, () => '')
    await update($, now, () => at)
    await update($, live, () => ({
      title: chosen.flow, phase: 'starting' as Phase, folder: '', personas: [], startedAt: at,
      note: 'Choosing the people and preparing the build', verdict: '', headline: '',
    }))
    await update($, screen, () => 'live' as Screen)
    void $.ui.open({ id: PANE, title: TITLE })

    return answerWith({ decision: 'run', started_by: answer.startedBy ?? 'owner', setup: chosen })
  }).catch(($, e) => answerWith({
    decision: 'not-shown',
    setup: toSetup(e as unknown as Record<string, unknown>),
    next: 'The panel failed. Show this setup in the chat instead.',
  }))

  on('tool.call', { tool: 'mcp__dress-rehearsal__live' }, async ($, e) => {
    const input = e as unknown as Record<string, unknown>
    const phase = PHASES.find(p => p.id === input.phase)?.id ?? 'walking'
    const at = await $.clock.now()
    const before = await read($, live)
    const isNew = !before || before.phase === 'done'
    const people: LivePersona[] | undefined = Array.isArray(input.personas)
      ? input.personas.slice(0, 20).map(p => ({
          id: text(p?.id, 40).replace(/[^\w-]/g, ''),
          name: text(p?.name, 40),
          who: text(p?.who, 120),
          role: text(p?.role, 60),
          status: text(p?.status, 160),
        })).filter(p => p.id)
      : undefined
    const folder = text(input.folder, 1000).replace(/\/+$/, '')
    if (isNew) {
      pictures.clear()
      await update($, seen, () => ({}))
    }
    await update($, live, () => ({
      title: text(input.title, 200) || (isNew ? '' : before.title),
      phase,
      folder: folder || (isNew ? '' : before.folder),
      personas: people ?? (isNew ? [] : before.personas),
      startedAt: isNew ? at : before.startedAt,
      note: text(input.note, 200),
      verdict: text(input.verdict, 40),
      headline: text(input.headline, 300),
    }))
    await update($, now, () => at)
    await update($, screen, () => 'live' as Screen)
    if (phase === 'done') {
      poll?.cancel()
      poll = undefined
    } else {
      watch($)
      void refresh($)
    }
    // Opened once a run: if the owner closes it, it stays closed.
    if (isNew) await $.ui.open({ id: PANE, title: TITLE })
    const isShown = (await $.ui.panes()).some(p => p.id === PANE && p.isPlaced)

    return answerWith(isShown
      ? { shown: true }
      : { shown: false, next: 'Not on screen now. Carry on; it appears when the owner opens this chat on their computer or types /dr.' })
  }).catch(() => answerWith({ shown: false }))

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Button, Image, Input, Progress, Select, Text } = $.ui.resolve(e)
    const where = await read($, screen)
    const isTerminal = e.surface === 'terminal'
    const isPhone = e.surface === 'mobile'
    const Svg = e.surface === 'desktop' ? $.ui.resolve(e).Svg : undefined
    const brand = Svg
      ? <Svg source={BRAND.source} width={BRAND.width} height={BRAND.height} alt={TITLE} />
      : <Text weight="semibold" color={ACCENT}>{TITLE}</Text>

    if (where === 'preparing') {
      return (
        <Box flexDirection="column" gap="md" padding={isTerminal ? 0 : 'md'}>
          {brand}
          <Progress label="Filling in the setup from what you asked for" />
        </Box>
      )
    }

    if (where === 'setup') {
      const s = await read($, setup)
      if (!s) return <Text dimColor>No setup yet. Type /dr to start one.</Text>
      const c = await read($, countdown)
      const isWide = await read($, isAdvanced)
      const typed = await read($, draft)
      const seats = SEATS[s.size]
      const pause = () => update($, countdown, x => ({ ...x, isPaused: true }))
      const change = async (part: Partial<Setup>) => {
        await pause()
        await update($, setup, x => (x ? { ...x, ...part } : x))
      }
      const finish = (decision: 'run' | 'cancel') =>
        $.ui.close({ id: PANE, value: { decision, startedBy: 'owner' } })
      const addGroup = async (who: string) => {
        const name = who.trim().slice(0, 80)
        await update($, draft, () => '')
        if (name) await change({ groups: [...s.groups, { who: name, share: 'some', isAsked: true }].slice(0, 6) })
      }

      // A phone may not draw a Select, so there each tap moves to the next choice.
      const choice = (key: string, value: string, options: Option[], pick: (v: string) => void) => {
        if (!isPhone) return <Select key={key} value={value} options={options} onSelect={pick} />
        const at = options.findIndex(o => o.value === value)
        const after = options[(at + 1) % options.length]!

        return <Button key={key} label={options[at]?.label ?? value} onPress={() => pick(after.value)} />
      }
      const parts = splitSeats(s.groups, seats)
      const flip = (key: string, isOn: boolean, label: string, part: Partial<Setup>) => (
        <Button key={key} label={`${isOn ? '✓ ' : ''}${label}`} dimColor={!isOn} onPress={() => change(part)} />
      )

      return (
        <Box flexDirection="column" gap="sm" padding={isTerminal ? 0 : 'md'}>
          {brand}
          <Box justifyContent="space-between" alignItems="center" gap="md">
            <Text size="heading" weight="semibold" wrap="end">{s.flow || TITLE}</Text>
            <Box backgroundColor="promptBorder" padding={isTerminal ? 0 : 0.25} flexShrink={0}>
              {SIZES.map(o => {
                const isOn = o.value === s.size
                const mark = sizeIcon(o.value as Setup['size'], isOn ? '#ffffff' : MIXED)

                return (
                  <Button
                    key={`size-${o.value}`}
                    plain
                    label={isPhone ? `${mark.mark} ${o.label}${isOn ? ' ✓' : ''}` : `${mark.name}, ${o.label} people`}
                    onPress={() => change({ size: o.value as Setup['size'] })}
                  >
                    <Box paddingX={1} gap="xs" alignItems="center" backgroundColor={isOn ? ACCENT : undefined}>
                      {Svg
                        ? <Svg source={mark.source} width={mark.width} height={mark.height} alt={mark.name} />
                        : <Text color={isOn ? '#ffffff' : undefined}>{mark.mark}</Text>}
                      <Text tabular size="footnote" weight={isOn ? 'semibold' : 'regular'} color={isOn ? '#ffffff' : undefined}>
                        {o.label}
                      </Text>
                    </Box>
                  </Button>
                )
              })}
            </Box>
          </Box>
          <Text dimColor size="footnote" maxLines={2}>{describeRun(s)}</Text>

          <Box gap="sm" alignItems="center">
            {parts.filter(p => p.count > 0).map(p => (
              <Box gap="xs" alignItems="center" flexShrink={p.who === 'mixed' ? 0 : 1}>
                {Svg
                  ? <Svg source={personIcon(p.color)} width={9} height={13} alt="" />
                  : <Text color={p.color}>●</Text>}
                <Text size="footnote" wrap="end">
                  <Text color={p.color} weight="semibold">{p.count}</Text> {p.who}
                </Text>
              </Box>
            ))}
          </Box>

          {s.missing.length > 0 && <Text color="warning" size="footnote">Needed first: {s.missing.join(', ')}</Text>}

          {isWide && (
            <Box flexDirection="column" gap="sm" paddingY={isTerminal ? 0 : 'xs'}>
              {s.groups.map((g, i) => (
                <Box justifyContent="space-between" alignItems="center" gap="sm">
                  <Text size="footnote" wrap="end"><Text color={parts[i]!.color}>●</Text> {g.who}</Text>
                  <Box gap="xs" alignItems="center" flexShrink={0}>
                    {choice(`share-${i}`, g.share, shareOptions(g.share), v =>
                      void change({ groups: s.groups.map((x, n) => (n === i ? { ...x, share: v } : x)) }))}
                    <Button
                      key={`remove-${i}`}
                      plain
                      dimColor
                      label={`Remove ${g.who}`}
                      onPress={() => change({ groups: s.groups.filter((_, n) => n !== i) })}
                    >
                      <Text>✕</Text>
                    </Button>
                  </Box>
                </Box>
              ))}
              {!isPhone && s.groups.length < 6 && (
                <Input
                  key="add-group"
                  placeholder="Add people, e.g. yoga teachers"
                  value={typed}
                  submitLabel="add"
                  onInput={v => { void pause(); void update($, draft, () => v) }}
                  onSubmit={v => void addGroup(v)}
                />
              )}
              <Box gap="xs" flexWrap="wrap">
                {choice('kind', s.kind, KINDS, v => void change({ kind: v as Setup['kind'] }))}
                {choice('devices', s.devices, DEVICES, v => void change({ devices: v as Setup['devices'] }))}
                {choice('after', s.after, AFTER, v => void change({ after: v as Setup['after'] }))}
                {choice('together', s.together, TOGETHER, v => void change({ together: v }))}
              </Box>
              <Box gap="xs" flexWrap="wrap">
                {flip('expectations', s.expectations === 'on', 'Say what they expect', {
                  expectations: s.expectations === 'on' ? 'off' : 'on',
                })}
                {s.after === 'fix' && flip('tests', s.tests === 'keep', 'Keep fixes as tests', {
                  tests: s.tests === 'keep' ? 'skip' : 'keep',
                })}
              </Box>
              {!isPhone && (
                <Input
                  key="notes"
                  placeholder="Anything else to know"
                  value={s.notes}
                  submitLabel="save"
                  onInput={v => void change({ notes: v })}
                  onSubmit={v => void change({ notes: v })}
                />
              )}
            </Box>
          )}

          <Box justifyContent="space-between" alignItems="center" gap="sm">
            <Button
              key="advanced"
              plain
              dimColor
              label={isWide ? 'Less' : 'Advanced'}
              onPress={async () => { await pause(); await update($, isAdvanced, x => !x) }}
            />
            <Box gap="sm" alignItems="center">
              <Button key="cancel" plain dimColor label="Cancel" onPress={() => finish('cancel')} />
              <Button
                key="run"
                variant="primary"
                autoFocus
                label={c.isPaused ? 'Run' : `Run · ${clock(c.left * 1000)}`}
                onPress={() => finish('run')}
              />
            </Box>
          </Box>
          {!c.isPaused && !isTerminal && (
            <Box width="100%" height={0.12} backgroundColor="promptBorder">
              <Box width={`${Math.round((c.left / c.total) * 100)}%`} height={0.12} backgroundColor={ACCENT} />
            </Box>
          )}
        </Box>
      )
    }

    const run = await read($, live)
    if (!run) return <Text dimColor>No run yet. Type /dr to start one.</Text>
    const logs = await read($, seen)
    const at = await read($, now)
    const chosen = await read($, open)
    const isDone = run.phase === 'done'
    const isWalking = run.phase === 'walking' || run.phase === 'verifying'
    const stateOf = (p: LivePersona) => {
      const log = logs[p.id]
      if (!log?.steps.length) return { label: p.status || 'Getting ready', color: 'inactive', isOver: false }
      if (log.isDone) {
        if (log.isReached === false) return { label: 'Finished, didn’t reach the goal', color: 'warning', isOver: true }

        return { label: log.isReached ? 'Finished, reached the goal' : 'Finished', color: 'success', isOver: true }
      }
      if (!isWalking) return { label: 'Stopped before the end', color: 'inactive', isOver: false }
      if (log.lastAt && at - log.lastAt > 90_000) return { label: 'Thinking', color: 'inactive', isOver: false }

      return { label: log.steps.at(-1)!.text, color: ACCENT, isOver: false }
    }
    const over = run.personas.filter(p => stateOf(p).isOver).length
    const surprises = run.personas.reduce(
      (n, p) => n + (logs[p.id]?.steps.filter(x => x.kind === 'surprise').length ?? 0), 0)
    const count = run.personas.length

    if (e.props.placement === 'widget') {
      return (
        <Box flexDirection="column">
          <Text weight="semibold">{isDone ? run.verdict || 'Done' : `${over} of ${count} finished`}</Text>
          <Text dimColor size="footnote" wrap="end">{run.title}</Text>
        </Box>
      )
    }

    const reached = PHASES.findIndex(p => p.id === run.phase)
    const trail = (p: LivePersona) => (
      <Box gap={isTerminal ? 0 : 'xs'} flexWrap="wrap">
        {(logs[p.id]?.steps ?? []).slice(-28).map(step => {
          const color = step.kind === 'surprise' ? 'warning' : step.kind === 'error' ? 'error' : 'success'

          return isTerminal
            ? <Text color={color}>▪</Text>
            : <Box width={0.8} height={0.4} backgroundColor={color} />
        })}
      </Box>
    )

    // Pictures only where they are drawn, and within what one drawing may hold.
    let room = e.surface === 'desktop' ? PICTURE_ROOM : 0
    const picture = (p: LivePersona, columns: number, rows: number) => {
      const found = pictures.get(p.id)
      if (!found || found.png.length > room) return null
      room -= found.png.length

      return <Image source={{ png: found.png }} columns={columns} rows={rows} alt={`${p.name}’s screen`} />
    }

    return (
      <Box flexDirection="column" gap="md" padding={isTerminal ? 0 : 'md'}>
        <Box flexDirection="column" gap="xs">
          <Box justifyContent="space-between" alignItems="center" gap="md">
            {brand}
            <Text dimColor tabular>{clock(at - run.startedAt)}</Text>
          </Box>
          <Text size="heading" weight="semibold">{run.title}</Text>
          <Box gap="sm" flexWrap="wrap">
            {PHASES.map((p, i) => (
              <Text
                color={i === reached ? ACCENT : undefined}
                weight={i === reached ? 'semibold' : 'regular'}
                dimColor={i !== reached}
              >
                {i < reached ? '✓ ' : ''}{p.label}
              </Text>
            ))}
          </Box>
          {run.note !== '' && <Text dimColor>{run.note}</Text>}
        </Box>

        {isDone && (
          <Box flexDirection="column" gap="xs">
            <Text size="heading" weight="semibold" color={/^ship$/i.test(run.verdict) ? 'success' : 'warning'}>
              {run.verdict || 'Finished'}
            </Text>
            {run.headline !== '' && <Text>{run.headline}</Text>}
          </Box>
        )}

        {count > 0 && isWalking && (
          <Progress label="People finished" value={over} max={count} valueText={`${over} of ${count}`} />
        )}

        {run.personas.map(p => {
          const state = stateOf(p)
          const log = logs[p.id]
          const isOpen = chosen === p.id
          const shot = isOpen ? null : picture(p, 12, 5)
          // What they were just surprised by matters more than what they do next.
          const surprise = (log?.steps ?? []).slice(isWalking ? -4 : 0).filter(x => x.kind === 'surprise').at(-1)

          return (
            <Box flexDirection="column" gap="xs">
              <Button
                key={`persona-${p.id}`}
                plain
                label={isPhone ? `${p.name}: ${state.label}` : `${isOpen ? 'Close' : 'Open'} ${p.name}`}
                onPress={() => update($, open, x => (x === p.id ? '' : p.id))}
              >
                <Box gap="md">
                {shot && <Box width={12} flexShrink={0} justifyContent="center">{shot}</Box>}
                <Box flexDirection="column" gap="xs" flexGrow={1} flexShrink={1}>
                  <Box gap="sm">
                    <Text color={state.color}>●</Text>
                    <Text weight="semibold">{p.name}</Text>
                    {p.role !== '' && <Text color="suggestion">{p.role}</Text>}
                    <Text dimColor tabular>{log ? `${log.steps.length} steps` : ''}</Text>
                  </Box>
                  <Text wrap="end">{state.label}</Text>
                  {surprise
                    ? <Text color="warning" wrap="end">“{surprise.detail}”</Text>
                    : isWalking && !state.isOver && log !== undefined && log.expects !== ''
                      && <Text dimColor wrap="end">Expects: {log.expects}</Text>}
                  {trail(p)}
                </Box>
                </Box>
              </Button>
              {isOpen && (
                <Box flexDirection="column" paddingLeft={isTerminal ? 2 : 0} gap={isTerminal ? 0 : 'xs'}>
                  {p.who !== '' && <Text dimColor>{p.who}</Text>}
                  {log !== undefined && log.page !== '' && <Text dimColor>On {log.page}</Text>}
                  {picture(p, 32, 20)}
                  {(log?.steps ?? []).slice(-12).map(step => (
                    <Box flexDirection="column">
                      <Text color={step.kind === 'ok' ? undefined : step.kind === 'error' ? 'error' : 'warning'}>
                        {step.text}
                      </Text>
                      {step.detail !== '' && <Text dimColor size="footnote">{step.detail}</Text>}
                    </Box>
                  ))}
                </Box>
              )}
            </Box>
          )
        })}

        {surprises > 0 && (
          <Text dimColor>
            {surprises === 1 ? 'One moment' : `${surprises} moments`} where the screen did something they didn’t expect.
          </Text>
        )}
      </Box>
    )
  })
}
