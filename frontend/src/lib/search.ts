import type { CatalogProject } from '../data/catalog'

export type Searchable = Pick<CatalogProject, 'slug' | 'title' | 'problem' | 'summary' | 'stack' | 'flow' | 'keywords'>

const IGNORE = new Set('a an and any are build can for from have help i in is it like looking make me my need of on or our please project some something that the to want we with you'.split(' '))

const words = (text: string) => text.toLowerCase().split(/[^a-z0-9.#+]+/).map((w) => w.replace(/^\.+|\.+$/g, '')).filter(Boolean)
const stem = (word: string) => (word.length > 3 ? word.replace(/s$/, '') : word)

/** A short word must be the same word; a longer one may also be the start of it. */
const same = (typed: string, found: string) =>
  typed === found || (typed.length > 3 && found.startsWith(typed)) || (found.length > 4 && typed.startsWith(found))

/** Plain word matching, so the page can say why a project came up. */
export function search<T extends Searchable>(projects: T[], query: string): { project: T; matched: string[] }[] {
  const typed = [...new Set(words(query).filter((w) => !IGNORE.has(w)))]
  if (!typed.length) return projects.map((project) => ({ project, matched: [] }))

  return projects
    .map((project) => {
      const weighted: [number, string][] = [
        [3, `${project.title} ${project.keywords ?? ''}`],
        [2, `${project.stack.join(' ')} ${project.problem}`],
        [1, `${project.summary} ${project.flow.join(' ')}`],
      ]
      const fields = weighted.map(([weight, text]) => [weight, words(text).map(stem)] as const)
      let score = 0
      const matched = typed.filter((word) => {
        const hit = fields.find(([, found]) => found.some((f) => same(stem(word), f)))
        score += hit?.[0] ?? 0
        return hit
      })
      return { project, matched, score }
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.matched.length - a.matched.length || b.score - a.score)
    .map(({ project, matched }) => ({ project, matched }))
}
