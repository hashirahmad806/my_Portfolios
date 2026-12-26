import { createClient } from '@sanity/client'
import { projects } from '../data/projects'
import { milestones } from '../data/milestones'
import { goals } from '../data/goals'
import { certificates } from '../data/certificates'
import type { Certificate, Goal, Milestone, Post, Project } from './types'

export type Fetcher = (groq: string) => Promise<unknown[]>

type ProfileDoc = { photo?: string; focus?: { x: number; y: number }; cv?: string }

const portrait = ({ photo, focus }: ProfileDoc = {}) => {
  if (!photo) return '/me.webp'
  const point = focus ? `&crop=focalpoint&fp-x=${focus.x}&fp-y=${focus.y}` : ''
  return `${photo}?w=720&h=900&fit=crop${point}&auto=format`
}

const QUERIES = {
  profile: `*[_type == "profile" && _id == "profile"]{"photo": photo.asset->url, "focus": photo.hotspot{x, y}, "cv": cv.asset->url}`,
  project: `*[_type == "project"] | order(order asc){"slug": slug.current, title, problem, summary, stack, flow, gateStep, liveUrl, codeUrl, decision}`,
  post: `*[_type == "post" || _type == "entry"]{"slug": slug.current, title, "kind": _type, date, summary, tags, body}`,
  achievement: `*[_type == "achievement"]{date, title, detail}`,
  goal: `*[_type == "goal"]{text, status}`,
  certificate: `*[_type == "certificate"] | order(date desc){title, issuer, date, verifyUrl}`,
}

const sanity: Fetcher = async (groq) => {
  // build-time only: the browser tests supply their own documents
  const fixture = typeof process !== 'undefined' ? process.env.CONTENT_FIXTURE : undefined
  if (fixture) {
    const { readFile } = await import('node:fs/promises')
    const docs = JSON.parse(await readFile(fixture, 'utf8')) as Record<string, unknown[]>
    return docs[/_type == "(\w+)"/.exec(groq)![1]] ?? []
  }
  // a public id, not a secret: the host needs no setting, and one it has still wins
  const projectId = import.meta.env.PUBLIC_SANITY_PROJECT_ID || '3lvb508e'
  const client = createClient({
    projectId,
    dataset: import.meta.env.PUBLIC_SANITY_DATASET || 'production',
    apiVersion: '2026-12-01',
    useCdn: false,
    perspective: 'published',
    timeout: 10_000,
  })
  return client.fetch<unknown[]>(groq)
}

/** Documents that have every required field, or none if Sanity cannot be reached. */
async function load<T>(fetcher: Fetcher, groq: string, required: (keyof T)[]): Promise<T[]> {
  try {
    const docs = (await fetcher(groq)) as T[]
    return docs.filter((doc) => required.every((key) => doc?.[key]))
  } catch (error) {
    console.warn('Sanity is unreachable, using local content:', (error as Error).message)
    return []
  }
}

const orElse = <T>(found: T[], local: T[]) => (found.length ? found : local)

export async function getContent(fetcher: Fetcher = sanity) {
  const [project, post, achievement, goal, certificate, profile] = await Promise.all([
    load<Project>(fetcher, QUERIES.project, ['slug', 'title', 'problem', 'summary']),
    load<Post>(fetcher, QUERIES.post, ['slug', 'title', 'date']),
    load<Milestone>(fetcher, QUERIES.achievement, ['date', 'title']),
    load<Goal>(fetcher, QUERIES.goal, ['text', 'status']),
    load<Certificate>(fetcher, QUERIES.certificate, ['title', 'issuer', 'date']),
    load<ProfileDoc>(fetcher, QUERIES.profile, []),
  ])
  return {
    profile: { photo: portrait(profile[0]), cv: profile[0]?.cv },
    projects: orElse(project, projects).map((p) => ({
      ...p, stack: p.stack ?? [], flow: p.flow ?? [],
      image: p.image ?? projects.find((local) => local.slug === p.slug)?.image,
    })),
    posts: post
      .map((p) => ({ ...p, kind: p.kind ?? 'post', body: p.body ?? [] }))
      .sort((a, b) => b.date.localeCompare(a.date)),
    milestones: orElse(achievement, milestones)
      .map((m) => ({ ...m, date: m.date.slice(0, 7), detail: m.detail ?? '' }))
      .sort((a, b) => a.date.localeCompare(b.date)),
    goals: orElse(goal, goals),
    certificates: orElse(certificate, certificates),
  }
}

/** A project gets its own page once its hardest decision is written down. */
export const caseStudies = (all: Project[]) => all.filter((p) => p.decision?.trim())
