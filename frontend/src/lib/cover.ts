import type { Heading } from './body'

const LIMIT = 34

function clip(text: string): string {
  if (text.length <= LIMIT) return text
  const cut = text.slice(0, LIMIT + 1)
  const space = cut.lastIndexOf(' ')
  return `${cut.slice(0, space > 0 ? space : LIMIT).trim()}…`
}

/** What a drawn cover shows: the post's sections, or else its topics, or else its title. At most five. */
export function coverSteps(headings: Heading[], tags: string[] = [], title: string): string[] {
  const found = headings.length > 1 ? headings.map((h) => h.text) : tags.length ? tags.map((t) => t.replace(/-/g, ' ')) : [title]
  // a post usually ends on its point, so the last one stays
  const steps = found.length > 5 ? [...found.slice(0, 4), found[found.length - 1]] : found
  return steps.map(clip)
}
