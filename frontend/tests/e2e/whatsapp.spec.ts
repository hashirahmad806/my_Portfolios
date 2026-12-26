import { expect, test } from '@playwright/test'

const chat = /^https:\/\/wa\.me\/923294222504\?text=/
const textOf = (href: string) => decodeURIComponent(href.split('?text=')[1])

test('a client can open a WhatsApp chat that asks for their project details', async ({ page }) => {
  await page.goto('/')
  const link = page.locator('#contact').getByRole('link', { name: 'Message me on WhatsApp' })
  await expect(link).toHaveAttribute('href', chat)
  const text = textOf((await link.getAttribute('href'))!)
  expect(text).toContain('Project:')
  expect(text).toContain('Timeline:')
  await expect(page.locator('#hero').getByRole('link', { name: 'WhatsApp' })).toHaveAttribute('href', chat)
  await expect(page.locator('footer').getByRole('link', { name: 'WhatsApp' })).toHaveAttribute('href', chat)
})

test('what was typed in the form goes along to WhatsApp', async ({ page }) => {
  await page.goto('/')
  // the visible option, unforced, so the click waits for the form to stop sliding in
  await page.locator('#contact label', { hasText: 'AI agent' }).click()
  await expect(page.getByRole('radio', { name: 'AI agent' })).toBeChecked()
  await page.locator('#contact').getByLabel('Your name').fill('Sara')
  await page.getByLabel('The problem, in a few lines').fill('Invoices & reminders take a day.')
  const link = page.getByRole('link', { name: 'Send on WhatsApp instead' })
  const text = textOf((await link.getAttribute('href'))!)
  expect(text).toContain('Sara')
  expect(text).toContain('AI agent')
  expect(text).toContain('Invoices & reminders take a day.')
})
