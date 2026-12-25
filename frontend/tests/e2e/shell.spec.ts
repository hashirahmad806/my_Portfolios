import { test, expect } from '@playwright/test'

test('shell has title, one h1 and working nav', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle(/Hashir Ahmad/)
  await expect(page.locator('h1')).toHaveCount(1)
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Contact' }).click()
  await expect(page).toHaveURL(/#contact$/)
})
