import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test('a visitor describes a need and sees the matching project', async ({ page }) => {
  await page.goto('/projects/')
  const cards = page.locator('#cards > li:visible')
  await expect(cards).toHaveCount(11)
  await page.getByRole('searchbox').fill('reminders for unpaid bills')
  await expect(cards.first()).toContainText('PayPulse')
  await expect(cards.first()).toContainText('Matched: reminders, unpaid, bills')
  await expect(cards.first().getByRole('link', { name: /something like this/ })).toHaveAttribute('href', /wa\.me\/.*PayPulse/)
})

test('the filters narrow the list, and no match offers a chat', async ({ page }) => {
  await page.goto('/projects/')
  const cards = page.locator('#cards > li:visible')
  await page.getByRole('button', { name: 'Machine learning' }).click()
  await expect(cards).toHaveCount(1)
  await page.getByRole('button', { name: 'All' }).click()
  await page.getByRole('searchbox').fill('submarine')
  await expect(cards).toHaveCount(0)
  await expect(page.locator('#none')).toBeVisible()
})

test('every card leads to a project page', async ({ page }) => {
  await page.goto('/')
  await page.locator('#work').getByRole('link', { name: 'All projects', exact: true }).click()
  await page.locator('#cards').getByRole('link', { name: 'Details of Quick-Blogs' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Quick-Blogs')
  await expect(page.locator('article')).toContainText('MongoDB')
})

for (const theme of ['dark', 'light']) {
  test(`the projects page is accessible and fits a phone in ${theme}`, async ({ page }) => {
    await page.addInitScript((t) => localStorage.setItem('theme', t), theme)
    await page.setViewportSize({ width: 320, height: 700 })
    await page.goto('/projects/')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    const found = await new AxeBuilder({ page }).analyze()
    expect(found.violations.map((v) => v.id)).toEqual([])
  })
}

test('a search can be shared by its address, and survives going back', async ({ page }) => {
  await page.goto('/projects/')
  await page.getByRole('searchbox').fill('clinic website')
  await page.getByRole('button', { name: 'Web & full-stack' }).click()
  await expect(page).toHaveURL(/q=clinic\+website&kind=web/)
  await page.reload()
  await expect(page.getByRole('searchbox')).toHaveValue('clinic website')
  await expect(page.getByRole('button', { name: 'Web & full-stack' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('#cards > li:visible').first()).toContainText('Dr. Hassan')
})

test('the slash key gets a visitor searching', async ({ page }) => {
  await page.goto('/projects/')
  await page.keyboard.press('/')
  await expect(page.getByRole('searchbox')).toBeFocused()
  await expect(page.getByRole('searchbox')).toHaveValue('')
  await page.getByRole('searchbox').fill('payment reminders')
  await expect(page.locator('#cards > li:visible').first()).toContainText('PayPulse')
})

test('a customer sees real work at once, and how to get in touch', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto('/projects/')
  const first = page.locator('#cards > li').first()
  expect(await first.evaluate((el) => (el as HTMLElement).offsetTop)).toBeLessThan(520)
  await expect(page.locator('#cards img')).toHaveCount(3)
  await expect(page.locator('#cards > li').first().getByRole('link', { name: /^Visit site/ })).toBeVisible()
  await expect(page.locator('#talk').getByRole('link', { name: /WhatsApp/ })).toHaveAttribute('href', /wa\.me/)
})
