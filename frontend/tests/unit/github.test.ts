import { describe, it, expect } from 'vitest'
import { toActivity } from '../../src/lib/github'

const repo = { name: 'r', url: 'https://github.com/x/r', language: 'TypeScript', updatedAt: '2026-12-01T00:00:00Z' }
const payload = (total: number) => ({ success: true, data: { stats: { totalContributions: total }, latestRepos: [repo] } })

describe('toActivity', () => {
  it('returns nothing rather than inventing numbers', () => {
    expect(toActivity({})).toBeNull()
    expect(toActivity(null)).toBeNull()
    expect(toActivity({ ...payload(5), success: false })).toBeNull()
    expect(toActivity(payload(0))).toBeNull()
  })
  it('reads a good payload', () => {
    expect(toActivity(payload(432))).toEqual({ contributions: 432, repos: [repo] })
  })
  it('drops repositories with no https address', () => {
    const bad = payload(1)
    bad.data.latestRepos = [{ ...repo, url: 'javascript:alert(1)' }]
    expect(toActivity(bad)).toEqual({ contributions: 1, repos: [] })
  })
})
