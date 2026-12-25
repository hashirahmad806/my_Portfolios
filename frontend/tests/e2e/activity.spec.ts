import { test, expect } from '@playwright/test'

test('GitHub activity stays hidden without real data', async ({ page }) => {
  await page.route('**/api/github', (route) => route.abort())
  await page.goto('/')
  await expect(page.locator('#activity')).toBeHidden()
})

test('GitHub activity shows what the backend returns, as text', async ({ page }) => {
  const repo = { name: '<b>demo</b>', url: 'https://github.com/x/demo', language: 'Python', updatedAt: '2026-12-01T00:00:00Z' }
  await page.route('**/api/github', (route) => route.fulfill({ json: { success: true, data: { stats: { totalContributions: 432 }, latestRepos: [repo] } } }))
  await page.goto('/')
  await expect(page.locator('#activity')).toContainText('432 contributions')
  await expect(page.locator('#repos a')).toContainText('<b>demo</b>')
})
