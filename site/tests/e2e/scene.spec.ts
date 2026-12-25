import { test, expect } from '@playwright/test'

test('page works when 3D cannot load', async ({ page }) => {
  let blocked = 0
  await page.route(/\/_astro\/scene[^/]*\.js$/, (route) => { blocked++; return route.abort() })
  await page.goto('/')
  await expect(page.locator('h1')).toContainText('before they act')
  await expect.poll(() => blocked).toBeGreaterThan(0)
  await expect(page.locator('#view svg')).toBeVisible()
  await expect(page.locator('html')).not.toHaveClass(/\bgl\b/)
  await page.getByRole('button', { name: 'Approve', exact: true }).click({ timeout: 8000 })
  await expect(page.locator('#state')).toContainText('approved by you')
})

test('the 3D diagram takes over from the drawing, without errors', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await page.route('**/api/github', (route) => route.fulfill({ json: { success: false } })) // no backend in tests
  await page.goto('/')
  await expect(page.locator('html')).toHaveClass(/\bgl\b/, { timeout: 15000 })
  await expect(page.locator('#view svg')).toHaveCSS('opacity', '0')
  await expect(page.locator('#tags span')).toHaveCount(7)
  expect(errors).toEqual([])
})
