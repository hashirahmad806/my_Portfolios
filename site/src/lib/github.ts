export type Repo = { name: string; url: string; language: string | null; updatedAt: string }
export type Activity = { contributions: number; repos: Repo[] }

/** The backend's answer, or nothing. A section with no real data is not shown. */
export function toActivity(json: unknown): Activity | null {
  const body = json as { success?: boolean; data?: { stats?: { totalContributions?: number }; latestRepos?: Repo[] } } | null
  const contributions = body?.data?.stats?.totalContributions
  if (!body?.success || !contributions || !Array.isArray(body.data?.latestRepos)) return null
  const repos = body.data.latestRepos.filter((r) => r?.name && r.url?.startsWith('https://'))
  return { contributions, repos }
}
