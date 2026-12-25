import { expect, test } from 'vitest'
import { getContent } from '../../src/lib/content'

test('a project edited in Sanity keeps its local picture', async () => {
  const content = await getContent(async (groq) =>
    groq.includes('"project"') ? [{ slug: 'triostep', title: 'T', problem: 'p', summary: 's' }] : [])
  expect(content.projects[0].image).toBe('/work/triostep.webp')
})
