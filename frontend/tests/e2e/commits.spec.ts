import { readFileSync } from 'node:fs'
import { test, expect, type Page } from '@playwright/test'

const sky = JSON.parse(readFileSync('src/data/commits.json', 'utf8')) as { repos: { kind: string; commits: number }[] }
const commits = (kind: string) => sky.repos.filter((r) => r.kind === kind).reduce((n, r) => n + r.commits, 0)

test.beforeEach(async ({ page }) => {
  await page.route('**/api/github', (route) => route.fulfill({ json: { success: false } }))
})

/** Scroll to a share of the section's story, 0 at its start and 1 at its end. */
const story = (page: Page, share: number) => page.evaluate((s) => {
  const section = document.querySelector<HTMLElement>('#commits')!
  scrollTo({ top: section.offsetTop + (section.offsetHeight - innerHeight) * s, behavior: 'instant' })
}, share)

const ready = async (page: Page, width = 1280, height = 720) => {
  await page.setViewportSize({ width, height })
  await page.goto('/')
  await expect(page.locator('html')).toHaveClass(/(^| )anim( |$)/, { timeout: 10000 })
}

test('the sorting of commits sits between the projects and the services', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('#work ~ #commits')).toHaveCount(1)
  await expect(page.locator('#commits ~ #services')).toHaveCount(1)
  // for visitors who do not write code
  await expect(page.locator('#commits .head')).toContainText('A commit is one saved change to my code. Each dot is one.')
})

test('scrolling sorts the commits by kind of work, then ends with an invitation', async ({ page }) => {
  await ready(page)
  await story(page, 0.48)
  await expect(page.getByRole('heading', { name: 'What my commits say I do' })).toBeInViewport()
  for (const kind of ['agent', 'web', 'ml']) {
    await expect(page.locator(`#commits .groups li.${kind}`)).toBeVisible()
    await expect(page.locator(`#commits .groups li.${kind}`)).toContainText(`${commits(kind)} commits`)
  }
  await story(page, 1)
  await expect(page.getByRole('heading', { name: 'Yours could be the next one.' })).toBeVisible()
  const finale = page.locator('#commits .finale')
  await expect(finale.getByRole('link', { name: 'Book a 30-minute call' })).toHaveAttribute('href', '#book')
  await expect(finale.getByRole('link', { name: 'What you can hire me for' })).toHaveAttribute('href', '#services')
})

test('with motion off the section is not held, and shows the three kinds at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto('/')
  expect(await page.locator('#commits').evaluate((el) => (el as HTMLElement).offsetHeight < innerHeight * 1.5)).toBe(true)
  for (const kind of ['agent', 'web', 'ml']) await expect(page.locator(`#commits .groups li.${kind}`)).toBeVisible()
})

test('a phone gets the sorting too, without sideways scrolling', async ({ page }) => {
  await ready(page, 375, 812)
  await story(page, 0.48)
  await expect(page.locator('#commits .groups li').first()).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
})
