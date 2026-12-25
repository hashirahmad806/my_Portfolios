import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.route('**/api/github', (route) => route.fulfill({ json: { success: false } }))
})

for (const [width, height] of [[812, 375], [1280, 600]]) {
  test(`nothing is pinned where it would not fit (${width}x${height})`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await expect(page.locator('#trace .stick')).toHaveCSS('position', 'static')
    await expect(page.locator('.case').first()).toHaveCSS('position', 'static')
    await expect(page.locator('#ach .achstick')).toHaveCSS('position', 'static')
    await expect(page.locator('.steps li.on')).toHaveCount(5)
  })
}
