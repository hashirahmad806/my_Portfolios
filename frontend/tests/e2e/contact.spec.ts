import { test, expect } from '@playwright/test'

const fill = async (page: import('@playwright/test').Page) => {
  await page.getByLabel('Your name').fill('Sam')
  await page.getByLabel('Your email').fill('sam@example.com')
  await page.getByLabel('The problem, in a few lines').fill('We need a new site for our shop.')
  await page.getByRole('button', { name: 'Send message' }).click()
}

test('a failed send keeps the message and offers email', async ({ page }) => {
  await page.route('**/api/contact', (route) => route.abort())
  await page.goto('/#contact')
  await fill(page)
  await expect(page.getByRole('link', { name: 'Send it by email instead' })).toBeVisible()
  await expect(page.getByLabel('The problem, in a few lines')).toHaveValue('We need a new site for our shop.')
})

test('a sent message clears the form and says so', async ({ page }) => {
  await page.route('**/api/contact', (route) => route.fulfill({ status: 201, json: { success: true } }))
  await page.goto('/#contact')
  await fill(page)
  await expect(page.locator('#result')).toContainText('Message sent')
  await expect(page.getByLabel('Your name')).toHaveValue('')
})
