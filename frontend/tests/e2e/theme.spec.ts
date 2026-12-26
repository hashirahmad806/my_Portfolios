import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.beforeEach(async ({ page }) => {
  await page.route('**/api/github', (route) => route.fulfill({ json: { success: false } }))
})

const light = (page: Page) => page.addInitScript(() => localStorage.setItem('theme', 'light'))

async function violations(page: Page) {
  const height = await page.evaluate(() => document.body.scrollHeight)
  for (let y = 0; y < height; y += 500) {
    await page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), y)
    await page.waitForTimeout(30)
  }
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
  await page.waitForTimeout(1200)
  const { violations } = await new AxeBuilder({ page }).analyze()
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 5).join(', ')}`)
}

test('dark by default; the switch turns it light and the choice is remembered', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.getByRole('button', { name: 'Switch to light theme' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(243, 245, 249)')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.getByRole('button', { name: 'Switch to dark theme' }).click()
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(9, 11, 14)')
})

for (const path of ['/', '/journal/long-title/']) {
  test(`${path} has no accessibility violations in the light theme`, async ({ page }) => {
    await light(page)
    await page.goto(path)
    expect(await violations(page)).toEqual([])
  })
}

for (const theme of ['dark', 'light']) {
  test(`the agent with its draft and X-ray open is readable in the ${theme} theme`, async ({ page }) => {
    await page.addInitScript((t) => localStorage.setItem('theme', t), theme)
    await page.goto('/#agent')
    await page.getByRole('button', { name: 'X-ray' }).click()
    await expect(page.locator('#state')).toContainText('Waiting for your approval', { timeout: 10000 })
    expect(await violations(page)).toEqual([])
  })
}

test('the switch fits a phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 })
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Switch to light theme' })).toBeInViewport()
  await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Contact' })).toBeInViewport({ ratio: 1 })
})
