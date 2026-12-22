// `isAsked`: the owner named them; otherwise the agent chose them to round out the panel.
export type Group = { who: string; share: string; isAsked: boolean }

export type Setup = {
  flow: string
  address: string
  size: 'quick' | 'standard' | 'full'
  groups: Group[]
  kind: 'flow' | 'change' | 'compare'
  devices: 'mixed' | 'phone' | 'computer'
  after: 'fix' | 'report'
  expectations: 'on' | 'off'
  tests: 'keep' | 'skip'
  together: string
  notes: string
  missing: string[]
}

export type Countdown = { left: number; total: number; isPaused: boolean }

export type Phase = 'starting' | 'walking' | 'triage' | 'fixing' | 'verifying' | 'done'

export type LivePersona = { id: string; name: string; who: string; role: string; status: string }

export type Live = {
  title: string
  phase: Phase
  folder: string
  personas: LivePersona[]
  startedAt: number
  note: string
  verdict: string
  headline: string
}

export type Step = { text: string; kind: 'ok' | 'error' | 'surprise'; detail: string }

export type Seen = {
  size: number
  steps: Step[]
  page: string
  expects: string
  lastAt: number
  isDone: boolean
  isReached: boolean | null
  findings: number
}

export type Screen = 'preparing' | 'setup' | 'live'

declare module 'claude-code' {
  interface PluginState {
    'dress-rehearsal': {
      screen: Shaped<Screen>
      setup: Shaped<Setup | null>
      countdown: Shaped<Countdown>
      isAdvanced: Shaped<boolean>
      draft: Shaped<string>
      live: Shaped<Live | null>
      seen: Shaped<Record<string, Seen>>
      open: Shaped<string>
      now: Shaped<number>
    }
  }
}
