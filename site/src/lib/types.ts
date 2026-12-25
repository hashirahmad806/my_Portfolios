export type Project = {
  slug: string; title: string; problem: string; summary: string
  stack: string[]; flow: string[]
  /** index in `flow` where a person has to approve */
  gateStep?: number
  liveUrl?: string; codeUrl?: string; decision?: string
  /** picture of the live site, 960 by 600 */
  image?: string
}
export type Post = { slug: string; title: string; kind: 'post' | 'entry'; date: string; summary?: string; tags?: string[]; body: unknown[] }
export type Milestone = { date: string; title: string; detail: string }
export type Goal = { text: string; status: 'doing' | 'next' | 'done' }
export type Certificate = { title: string; issuer: string; date: string; verifyUrl?: string }
