import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.route('**/api/github', (route) => route.fulfill({ json: { success: false } }))
})

test('the wheel glides instead of jumping', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveClass(/\blenis\b/)
  await page.mouse.move(400, 400)
  await page.mouse.wheel(0, 900)
  await page.waitForTimeout(60)
  const early = await page.evaluate(() => scrollY)
  expect(early).toBeLessThan(880)
  await expect.poll(() => page.evaluate(() => Math.round(scrollY))).toBeGreaterThan(880)
})

test('a menu link still lands below the header', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Work' }).click()
  await expect(page).toHaveURL(/#work$/)
  await expect.poll(() => page.locator('#work').evaluate((el) => Math.round(el.getBoundingClientRect().top)), { timeout: 8000 }).toBeLessThan(90)
  await page.waitForTimeout(600)
  const top = await page.locator('#work').evaluate((el) => el.getBoundingClientRect().top)
  expect(top).toBeGreaterThan(40)
})

test('visitors who turn motion off keep plain scrolling', async ({ browser }) => {
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('html')).not.toHaveClass(/\blenis\b/)
  await page.close()
})

test('choosing "Show motion" smooths scrolling even when the computer asks for less', async ({ browser }) => {
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.getByRole('button', { name: 'Show motion' }).click()
  await expect(page.locator('html')).toHaveClass(/\blenis\b/)
  await page.close()
})

test('nothing jumps when the 3D drawing arrives', async ({ page }) => {
  await page.goto('/')
  const where = () => page.locator('#journey').evaluate((el) => Math.round((el as HTMLElement).offsetTop))
  const atLoad = await where()
  await expect(page.locator('html')).toHaveClass(/(^| )gl( |$)/, { timeout: 15000 })
  expect(await where()).toBe(atLoad)
})
