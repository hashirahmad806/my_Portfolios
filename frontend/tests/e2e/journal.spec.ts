import { test, expect } from '@playwright/test'

test('a very long title does not push a phone sideways', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  for (const path of ['/', '/journal/long-title/']) {
    await page.goto(path)
    const { scroll, client } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }))
    expect(scroll, path).toBeLessThanOrEqual(client)
  }
})

test('a post renders its text safely', async ({ page }) => {
  await page.goto('/')
  await page.locator('#journal a').first().click()
  await expect(page.locator('article')).toContainText('First paragraph of the post.')
  await expect(page.locator('article')).toContainText('<script>window.pwned=1</script>')
  expect(await page.evaluate(() => (window as any).pwned)).toBeUndefined()
})
