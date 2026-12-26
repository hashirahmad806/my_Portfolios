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

test('an article shows who, when and how long, with a contents list and code', async ({ page }) => {
  await page.goto('/journal/long-title/')
  const article = page.locator('article')
  await expect(article).toContainText('20 Dec 2026')
  await expect(article).toContainText('1 min read')
  await expect(article.locator('pre')).toContainText('approve(draft)')
  await page.getByRole('navigation', { name: 'On this page' }).getByRole('link', { name: 'What comes next' }).click()
  await expect(page).toHaveURL(/#what-comes-next$/)
})

test('a post with no picture gets one drawn from its sections', async ({ page }) => {
  await page.goto('/journal/long-title/')
  await expect(page.getByRole('img', { name: 'Outline: What happened, What comes next' })).toBeVisible()
  await page.goto('/')
  await expect(page.locator('#journal').getByRole('img', { name: /Outline: What happened/ })).toBeAttached()
})
