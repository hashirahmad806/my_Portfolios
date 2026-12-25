import { describe, it, expect } from 'vitest'
import { start, tick, approve, status, type Run } from '../../src/lib/run'

const after = (seconds: number, run: Run = start()) => {
  for (let i = 0; i < Math.round(seconds * 20); i++) run = tick(run, 0.05)
  return run
}

describe('approval run', () => {
  it('reads, validates, then drafts', () => {
    expect(status(start())).toBe('run 01 · reading input')
    expect(status(after(2))).toBe('run 01 · validating')
    expect(status(after(3))).toBe('run 01 · drafting')
  })

  it('stops at approval and waits', () => {
    expect(after(5)).toMatchObject({ phase: 'wait', u: 3 })
    expect(status(after(5))).toBe('run 01 · draft ready, waiting for you')
  })

  it('does nothing when approved before the gate', () => {
    expect(approve(start()).phase).toBe('go')
  })

  it('says who approved', () => {
    expect(status(approve(after(5)))).toBe('run 01 · approved by you')
    expect(after(12).by).toBe('demo')
    expect(status(after(12))).toBe('run 01 · approved (demo)')
  })

  it('starts the next run after sending, and counts 1 to 9 then again', () => {
    let run = after(3, approve(after(5)))
    expect(run).toMatchObject({ n: 2, phase: 'go' })
    run = { ...approve(after(5)), n: 9 }
    expect(after(3, run).n).toBe(1)
  })
})
