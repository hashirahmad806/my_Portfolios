/** One pass of the demo agent: travel to the gate, wait for a person, send. */
export type Run = { n: number; phase: 'go' | 'wait' | 'send'; u: number; waited: number; by?: 'you' | 'demo' }

const SPEED = 0.75
const GATE = 3
const END = 4.8
const PATIENCE = 7

export const start = (n = 1): Run => ({ n, phase: 'go', u: 0, waited: 0 })

export function tick(run: Run, dt: number): Run {
  if (run.phase === 'go') {
    const u = run.u + dt * SPEED
    return u >= GATE ? { ...run, u: GATE, phase: 'wait' } : { ...run, u }
  }
  if (run.phase === 'wait') {
    const waited = run.waited + dt
    return waited > PATIENCE ? { ...run, waited, phase: 'send', by: 'demo' } : { ...run, waited }
  }
  const u = run.u + dt * SPEED
  return u >= END ? start((run.n % 9) + 1) : { ...run, u }
}

export const approve = (run: Run): Run => (run.phase === 'wait' ? { ...run, phase: 'send', by: 'you' } : run)

export function status(run: Run): string {
  const head = `run 0${run.n} · `
  if (run.phase === 'wait') return head + 'draft ready, waiting for you'
  if (run.phase === 'send') return head + (run.by === 'you' ? 'approved by you' : 'approved (demo)')
  return head + ['reading input', 'validating', 'drafting'][Math.min(2, Math.floor(run.u))]
}
