import { describe, it, expect } from 'vitest'
import { renderArticle } from '../../src/lib/body'

const span = (text: string, ...marks: string[]) => ({ _type: 'span', _key: text, text, marks })
const block = (children: unknown[], extra = {}) => ({ _type: 'block', _key: Math.random().toString(), style: 'normal', markDefs: [], children, ...extra })

describe('renderArticle', () => {
  it('turns a bold line, or a bold label before a sentence, into a section heading', () => {
    const { html, headings } = renderArticle([
      block([span('Focus for Today', 'strong'), span(' Shifting focus to systems.')]),
      block([span('Key Observations', 'strong')]),
      block([span('Key Observations', 'strong')]),
    ])
    expect(headings).toEqual([
      { id: 'focus-for-today', text: 'Focus for Today' },
      { id: 'key-observations', text: 'Key Observations' },
      { id: 'key-observations-2', text: 'Key Observations' },
    ])
    expect(html).toContain('<h2 id="focus-for-today">Focus for Today</h2>')
    expect(html).toContain('<p>Shifting focus to systems.</p>')
  })

  it('leaves ordinary bold text and list items alone', () => {
    const { html, headings } = renderArticle([
      block([span('Agents', 'strong'), span(' are useful.')]),
      block([span('Contracts matter:', 'strong'), span(' Keep them strict.')]),
      block([span('Item', 'strong')], { listItem: 'bullet', level: 1 }),
    ])
    expect(headings).toEqual([])
    expect(html).toContain('<strong>Agents</strong> are useful.')
    expect(html).toContain('<li>')
  })

  it('shows code as text and pictures with their caption', () => {
    const { html, cover } = renderArticle([
      { _type: 'code', _key: 'c', language: 'python', code: 'print("<b>")' },
      { _type: 'image', _key: 'i', alt: 'A loop', caption: 'The <loop>', asset: { _ref: 'image-abc-1344x756-webp' } },
    ], 'p1', 'production')
    expect(html).toContain('print(&quot;&lt;b&gt;&quot;)')
    expect(html).toContain('<figcaption>The &lt;loop&gt;</figcaption>')
    expect(cover).toBe('https://cdn.sanity.io/images/p1/production/abc-1344x756.webp')
  })

  it('estimates the reading time, never under a minute', () => {
    expect(renderArticle([]).minutes).toBe(1)
    expect(renderArticle([block([span('word '.repeat(660))])]).minutes).toBe(3)
  })
})
