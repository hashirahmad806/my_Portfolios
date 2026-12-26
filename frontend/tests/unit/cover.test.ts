import { describe, it, expect } from 'vitest'
import { coverSteps } from '../../src/lib/cover'

const headings = (...texts: string[]) => texts.map((text) => ({ id: text, text }))

describe('coverSteps', () => {
  it('draws the sections of a post, keeping the first and the last', () => {
    expect(coverSteps(headings('One', 'Two'), ['x'], 'Title')).toEqual(['One', 'Two'])
    expect(coverSteps(headings('a', 'b', 'c', 'd', 'e', 'f', 'g'), [], 'Title')).toEqual(['a', 'b', 'c', 'd', 'g'])
  })

  it('falls back to the topics, then to the title', () => {
    expect(coverSteps(headings('Only'), ['agentic-ai', 'daily-note'], 'Title')).toEqual(['agentic ai', 'daily note'])
    expect(coverSteps([], [], 'Just a title')).toEqual(['Just a title'])
  })

  it('shortens a long label at a word', () => {
    const [step] = coverSteps([], [], 'A very long title that would never fit inside one box')
    expect(step).toBe('A very long title that would never…')
    expect(coverSteps([], [], 'x'.repeat(60))[0]).toHaveLength(35)
  })
})
