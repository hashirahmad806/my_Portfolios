import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

// the hosting project was set up for the old Vite app, so the build is stated here
test('vercel.json says how to build the site', () => {
  const config = JSON.parse(readFileSync(new URL('../../vercel.json', import.meta.url), 'utf8'))
  expect(config).toMatchObject({ framework: 'astro', buildCommand: 'npm run build', outputDirectory: 'dist' })
})
