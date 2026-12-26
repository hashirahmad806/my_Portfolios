import { describe, it, expect } from 'vitest'
import { search } from '../../src/lib/search'
import { catalog } from '../../src/data/catalog'
import { projects } from '../../src/data/projects'

const all = catalog(projects)
const slugs = (query: string) => search(all, query).map((r) => r.project.slug)

describe('project search', () => {
  it('shows everything, web work first, when nothing is typed', () => {
    expect(slugs('')).toHaveLength(all.length)
    expect(slugs('  ')[0]).toBe('dr-hassan-clinic')
  })
  it('finds proof for a need written in plain words, best first', () => {
    expect(slugs('I need reminders for unpaid bills')[0]).toBe('paypulse')
    expect(slugs('a website for my clinic')[0]).toBe('dr-hassan-clinic')
    expect(slugs('restaurant orders')[0]).toBe('cafe-management')
  })
  it('says which of the typed words matched', () => {
    expect(search(all, 'unpaid bills please')[0].matched).toEqual(['unpaid', 'bills'])
  })
  it('returns nothing rather than guessing', () => {
    expect(slugs('submarine')).toEqual([])
    expect(slugs('i need a')).toHaveLength(all.length)
  })
})

describe('catalog', () => {
  it('has unique pages, a flow for every project and only secure links', () => {
    expect(new Set(all.map((p) => p.slug)).size).toBe(all.length)
    for (const p of all) {
      expect(p.flow.length, p.slug).toBeGreaterThan(1)
      expect(p.kinds.length, p.slug).toBeGreaterThan(0)
      for (const url of [p.liveUrl, p.codeUrl]) if (url) expect(url).toMatch(/^https:\/\//)
    }
  })
  it('keeps a project added in the studio, as a web project', () => {
    const [first] = catalog([{ slug: 'new', title: 'New', problem: 'p', summary: 's', stack: [], flow: [] }])
    expect(first.kinds).toEqual(['web'])
  })
})
