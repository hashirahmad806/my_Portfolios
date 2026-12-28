// Refreshes src/data/commits.json with the commits I made in each public repository (needs the GitHub CLI).
// Run: node scripts/commits.mjs     New repositories are counted as web work until given a kind here.
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'

const file = new URL('../src/data/commits.json', import.meta.url)
const data = JSON.parse(readFileSync(file, 'utf8'))
const gh = (path) => execFileSync('gh', ['api', path, '--paginate', '--jq', '.[] | @json'], { encoding: 'utf8' }).trim().split('\n').filter(Boolean).map(JSON.parse)
const skip = /^skills-|^poster$/
const known = new Map(data.repos.map((r) => [r.name, r]))
data.repos = gh(`users/${data.owner}/repos?per_page=100&type=owner`)
  .filter((r) => !r.fork && !r.private && r.name !== data.owner && !skip.test(r.name))
  .map((r) => {
    let commits = 0
    try { commits = gh(`repos/${data.owner}/${r.name}/commits?author=${data.owner}&per_page=100`).length } catch {}
    return { kind: 'web', ...known.get(r.name), name: r.name, commits }
  })
  .filter((r) => r.commits)
  .sort((a, b) => b.commits - a.commits || a.name.localeCompare(b.name))
data.asOf = new Date().toISOString().slice(0, 10)
writeFileSync(file, `${JSON.stringify(data, null, 1)}\n`)
console.log(data.repos.length, 'projects,', data.repos.reduce((n, r) => n + r.commits, 0), 'commits')
