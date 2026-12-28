import { describe, it, expect } from 'vitest'
import { start, tick, approve, settle, stage, findProof, draft, sourceOf, type Run } from '../../src/lib/agent'
import { projects } from '../../src/data/projects'

const after = (seconds: number, run: Run = start('reminders')) => {
  for (let i = 0; i < Math.round(seconds * 20); i++) run = tick(run, 0.05)
  return run
}

describe('agent run', () => {
  it('stops at approval and never approves itself', () => {
    expect(after(60)).toMatchObject({ phase: 'wait', u: 3 })
    expect(stage(after(60))).toBe(3)
  })

  it('cannot be approved before the gate', () => {
    expect(approve(start('clinic')).phase).toBe('go')
  })

  it('sends only after approval, and returns to waiting when sending fails', () => {
    const sending = approve(after(10))
    expect(sending.phase).toBe('sending')
    expect(settle(sending, true)).toMatchObject({ phase: 'sent', u: 4 })
    expect(settle(sending, false)).toMatchObject({ phase: 'wait', u: 3 })
    expect(settle(after(10), true).phase).toBe('wait')
  })

  it('finds proof by keywords, whatever the slugs are', () => {
    expect(findProof('reminders', projects)?.slug).toBe('paypulse')
    expect(findProof('clinic', projects)?.slug).toBe('dr-hassan-clinic')
    expect(findProof('hire', projects)?.slug).toBe('paypulse')
    const renamed = projects.map((p, i) => ({ ...p, slug: `x${i}` }))
    expect(findProof('clinic', renamed)?.title).toContain('Clinic')
    expect(findProof('clinic', [])).toBeUndefined()
  })

  it('drafts a message naming the proof, and works without one', () => {
    expect(draft('clinic', projects.find((p) => p.slug === 'dr-hassan-clinic'))).toContain('Dr. Hassan Dental Clinic')
    expect(draft('reminders', undefined).length).toBeGreaterThan(10)
  })

  it('cuts one function out of a source file, with either line ending', () => {
    const source = 'export const a = 1\r\n\r\nexport function b() {\r\n  return 2\r\n}\r\n\r\nexport const c = 3\r\n'
    expect(sourceOf(source, 'b')).toBe('export function b() {\n  return 2\n}')
  })
})
