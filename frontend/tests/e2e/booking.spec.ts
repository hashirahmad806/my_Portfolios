import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.use({ timezoneId: 'Europe/London' })
test.beforeEach(async ({ page }) => {
  await page.route('**/api/github', (route) => route.fulfill({ json: { success: false } }))
  await page.clock.setFixedTime(new Date('2026-12-27T05:00:00Z'))
})

test('a client picks a day and time and sends the request', async ({ page }) => {
  await page.goto('/')
  const card = page.locator('#book')
  await expect(card.getByRole('button', { name: /Sunday 27/ })).toBeDisabled()
  await expect(card.getByRole('button', { name: /Monday 28/ })).toHaveAttribute('aria-pressed', 'true')
  await expect(card.getByRole('link', { name: 'Request on WhatsApp' })).toBeHidden()
  await card.getByRole('button', { name: /^5:00 PM/ }).click()
  await expect(card.getByRole('button', { name: /^5:00 PM/ })).toContainText('12:00 PM your time')
  const chat = card.getByRole('link', { name: 'Request on WhatsApp' })
  await expect(chat).toHaveAttribute('href', /wa\.me\/923294222504/)
  expect(decodeURIComponent((await chat.getAttribute('href'))!)).toContain('Monday 28 December, 5:00 PM (Pakistan time)')
  await expect(card.getByRole('link', { name: 'Request by email' })).toHaveAttribute('href', /^mailto:/)
})

test('choosing another day clears the chosen time', async ({ page }) => {
  await page.goto('/')
  const card = page.locator('#book')
  await card.getByRole('button', { name: /^5:00 PM/ }).click()
  await card.getByRole('button', { name: /Tuesday 29/ }).click()
  await expect(card.getByRole('link', { name: 'Request on WhatsApp' })).toBeHidden()
})

test('the booking card fits a phone and is accessible', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 })
  await page.goto('/')
  await page.locator('#book').getByRole('button', { name: /^6:00 PM/ }).click()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  const found = await new AxeBuilder({ page }).include('#book').analyze()
  expect(found.violations.map((v) => v.id)).toEqual([])
})
