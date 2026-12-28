import type { Project } from './types'

export const STEPS = ['plan', 'find proof', 'draft', 'approve', 'send'] as const

export const NEEDS = {
  reminders: { label: 'Invoice reminders', contact: 'AI agent', keywords: ['invoice', 'reminder', 'agent', 'langchain'], ask: 'I need reminders for unpaid invoices' },
  clinic: { label: 'A business website', contact: 'Website', keywords: ['clinic', 'website', 'staff', 'sanity'], ask: 'I need a website that our staff can update' },
  hire: { label: 'Hire me for AI work', contact: 'Role', keywords: ['agent', 'langchain', 'python', 'fastapi'], ask: 'We are hiring for AI engineering work' },
} as const
export type NeedId = keyof typeof NEEDS

export type Run = { need: NeedId; phase: 'go' | 'wait' | 'sending' | 'sent'; u: number }

const SPEED = 0.9
/** the step where a person decides */
const GATE = 3
const END = 4

export const start = (need: NeedId): Run => ({ need, phase: 'go', u: 0 })

export function tick(run: Run, dt: number): Run {
  if (run.phase !== 'go') return run
  const u = run.u + dt * SPEED
  return u >= GATE ? { ...run, u: GATE, phase: 'wait' } : { ...run, u }
}

export const approve = (run: Run): Run => (run.phase === 'wait' ? { ...run, phase: 'sending' } : run)

export function settle(run: Run, ok: boolean): Run {
  if (run.phase !== 'sending') return run
  return ok ? { ...run, phase: 'sent', u: END } : { ...run, phase: 'wait' }
}

export const stage = (run: Run) => (run.phase === 'sending' ? END : Math.floor(run.u))

/** The project that mentions most of what was asked for. */
export function findProof(need: NeedId, projects: Project[]): Project | undefined {
  const score = (p: Project) => {
    const text = [p.title, p.summary, p.problem, ...p.stack].join(' ').toLowerCase()
    return NEEDS[need].keywords.filter((word) => text.includes(word)).length
  }
  return [...projects].sort((a, b) => score(b) - score(a))[0]
}

export function draft(need: NeedId, proof: Project | undefined): string {
  const seen = proof ? ` I looked at ${proof.title.split(':')[0]} and would like something with that care.` : ''
  return `Hello Hashir. ${NEEDS[need].ask}.${seen} Can we talk about a small first step?`
}

/** One exported function, cut from its own source file, so the page shows the code that really runs. */
export function sourceOf(file: string, name: string): string {
  const text = file.replace(/\r\n/g, '\n')
  const from = text.search(new RegExp(`^export (async function|function|const) ${name}\\b`, 'm'))
  if (from < 0) return ''
  const rest = text.slice(from)
  const to = rest.search(/\n\n(?=export |\/\*\*)/)
  return (to < 0 ? rest : rest.slice(0, to)).trimEnd()
}
