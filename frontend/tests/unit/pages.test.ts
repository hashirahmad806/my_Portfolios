import { describe, it, expect } from 'vitest'
import { caseStudies } from '../../src/lib/content'
import { renderBody } from '../../src/lib/body'
import type { Project } from '../../src/lib/types'

const project = (slug: string, decision?: string): Project => ({ slug, title: slug, problem: 'p', summary: 's', stack: [], flow: [], decision })

describe('case studies', () => {
  it('only exist where a hard decision is written down', () => {
    expect(caseStudies([project('a'), project('b', ''), project('c', '  '), project('d', 'Chose X')]).map((p) => p.slug)).toEqual(['d'])
  })
})

describe('renderBody', () => {
  it('escapes markup and skips block types it does not know', () => {
    const html = renderBody([
      { _type: 'block', _key: 'a', style: 'normal', markDefs: [], children: [{ _type: 'span', _key: 's', text: '<script>x</script>', marks: [] }] },
      { _type: 'mystery', _key: 'b' },
    ])
    expect(html).toContain('&lt;script&gt;')
    expect(html).not.toContain('<script>')
    expect(html).not.toContain('mystery')
  })
  it('turns a Sanity image reference into a picture with its size', () => {
    const html = renderBody([{ _type: 'image', _key: 'i', alt: 'A "chart"', asset: { _ref: 'image-abc123-800x600-png' } }], 'proj', 'production')
    expect(html).toContain('src="https://cdn.sanity.io/images/proj/production/abc123-800x600.png"')
    expect(html).toContain('width="800" height="600"')
    expect(html).toContain('alt="A &quot;chart&quot;"')
  })
})
