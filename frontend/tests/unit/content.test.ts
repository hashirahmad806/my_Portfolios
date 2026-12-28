import { describe, it, expect } from 'vitest'
import { getContent } from '../../src/lib/content'

const from = (docs: Record<string, unknown[]>) => async (groq: string) => {
  const type = /_type == "(\w+)"/.exec(groq)![1]
  return docs[type] ?? []
}

describe('getContent', () => {
  it('falls back to local data when Sanity throws', async () => {
    const c = await getContent(async () => { throw new Error('offline') })
    expect(c.projects.map((p) => p.slug)).toEqual(['parley', 'paypulse', 'dr-hassan-clinic', 'triostep'])
    expect(c.posts).toEqual([])
    expect(c.milestones.length).toBeGreaterThan(0)
  })

  it('uses Sanity documents for a type that has them, local data for the rest', async () => {
    const c = await getContent(from({ goal: [{ text: 'Ship it', status: 'doing' }] }))
    expect(c.goals).toEqual([{ text: 'Ship it', status: 'doing' }])
    expect(c.projects).toHaveLength(4)
  })

  it('sorts milestones oldest first and posts newest first', async () => {
    const c = await getContent(from({
      achievement: [{ date: '2026-05-01', title: 'b', detail: '' }, { date: '2025-01-01', title: 'a', detail: '' }],
      post: [{ slug: 'old', title: 'o', date: '2026-01-01', body: [] }, { slug: 'new', title: 'n', date: '2026-02-01', body: [] }],
    }))
    expect(c.milestones.map((m) => m.date)).toEqual(['2025-01', '2026-05'])
    expect(c.posts.map((p) => p.slug)).toEqual(['new', 'old'])
  })

  it('drops half-filled documents and fills missing lists', async () => {
    const c = await getContent(from({
      post: [{ title: 'no slug', date: '2026-01-01' }],
      project: [{ slug: 'x', title: 'X', problem: 'p', summary: 's', stack: null, flow: null }],
    }))
    expect(c.posts).toEqual([])
    expect(c.projects[0]).toMatchObject({ stack: [], flow: [] })
  })

  it('every certificate verify link is https', async () => {
    const c = await getContent(async () => [])
    const urls = c.certificates.flatMap((x) => (x.verifyUrl ? [x.verifyUrl] : []))
    expect(urls).toHaveLength(10)
    for (const url of urls) expect(url).toMatch(/^https:\/\//)
  })

  it('never claims PayPulse always waits for approval', async () => {
    const c = await getContent(async () => [])
    expect(c.projects.find((p) => p.slug === 'paypulse')!.summary).toMatch(/off by default/)
  })
})
