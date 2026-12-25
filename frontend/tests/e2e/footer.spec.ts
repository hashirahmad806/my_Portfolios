import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.route('**/api/github', (route) => route.fulfill({ json: { success: false } }))
})

test('contact leads with the email address and explains what happens', async ({ page }) => {
  await page.goto('/#contact')
  const contact = page.locator('#contact')
  await expect(contact.locator('.email')).toHaveAttribute('href', 'mailto:hashirahmad809@gmail.com')
  await expect(contact).toContainText('What happens next')
  await expect(contact).toContainText('IP address')
})

test('the form asks the right question for each need and counts characters', async ({ page }) => {
  await page.goto('/#contact')
  const message = page.getByLabel('The problem, in a few lines')
  await expect(message).toHaveAttribute('placeholder', /who will update it/)
  await page.getByText('AI agent', { exact: true }).click()
  await expect(message).toHaveAttribute('placeholder', /takes your time/)
  await message.fill('hello')
  await expect(page.locator('#count')).toHaveText('5 / 1980')
})

test('the footer gets you around the site and back to the top', async ({ page }) => {
  await page.goto('/')
  const footer = page.getByRole('contentinfo')
  for (const name of ['Work', 'Experience', 'Achievements', 'Credentials', 'Contact', 'GitHub', 'LinkedIn', 'Email', 'Source code']) {
    await expect(footer.getByRole('link', { name })).toHaveCount(1)
  }
  await footer.getByRole('link', { name: 'Experience' }).click()
  await expect(page.locator('#experience')).toBeInViewport()
  await footer.getByRole('link', { name: 'Back to top' }).click()
  await expect(page.locator('h1')).toBeInViewport()
})

test('shared links have a picture', async ({ page, request }) => {
  await page.goto('/')
  const image = await page.locator('meta[property="og:image"]').getAttribute('content')
  expect(image).toMatch(/\/og\.png$/)
  const response = await request.get('/og.png')
  expect(response.status()).toBe(200)
  expect(response.headers()['content-type']).toContain('image/png')
})
