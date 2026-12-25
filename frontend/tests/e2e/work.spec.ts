import { test, expect } from '@playwright/test'

test('each main project shows a picture of the live site', async ({ page }) => {
  await page.route('**/api/github', (route) => route.fulfill({ json: { success: false } }))
  await page.goto('/#work')
  const shots = page.locator('#work .case img')
  await expect(shots).toHaveCount(3)
  for (const shot of await shots.all()) {
    await shot.scrollIntoViewIfNeeded()
    await expect(shot).toHaveAttribute('alt', /^Home page of /)
    await expect.poll(() => shot.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(960)
  }
})
