import { test, expect, type Page } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.route('**/api/github', (route) => route.fulfill({ json: { success: false } }))
})

const brief = async (page: Page, need = 'Invoice reminders') => {
  await page.goto('/')
  await page.locator('#hero').getByRole('link', { name: need }).click()
}

test('a choice in the hero runs the agent up to approval, and no further', async ({ page }) => {
  let posts = 0
  await page.route('**/api/contact', (route) => { posts++; return route.fulfill({ status: 201, json: { success: true } }) })
  await brief(page)
  await expect(page.locator('#state')).toContainText('Waiting for your approval', { timeout: 10000 })
  await expect(page.locator('#proof')).toContainText('PayPulse')
  await expect(page.getByLabel('Draft message to Hashir')).toHaveValue(/invoices/)
  await page.waitForTimeout(8000)
  expect(posts).toBe(0)
})

test('approving sends the edited draft once', async ({ page }) => {
  const bodies: string[] = []
  await page.route('**/api/contact', (route) => { bodies.push(route.request().postData()!); return route.fulfill({ status: 201, json: { success: true } }) })
  await brief(page, 'A business website')
  await page.getByLabel('Draft message to Hashir').fill('My own words about our clinic.')
  await page.getByLabel('Name for the reply').fill('Sam')
  await page.getByLabel('Email for the reply').fill('sam@example.com')
  await page.getByRole('button', { name: 'Approve and send' }).click({ timeout: 10000 })
  await expect(page.locator('#state')).toContainText('Sent')
  expect(bodies).toHaveLength(1)
  expect(bodies[0]).toContain('[Website] My own words about our clinic.')
})

test('a failed send goes back to waiting and offers email', async ({ page }) => {
  await page.route('**/api/contact', (route) => route.abort())
  await brief(page)
  await page.getByLabel('Name for the reply').fill('Sam', { timeout: 10000 })
  await page.getByLabel('Email for the reply').fill('sam@example.com')
  await page.getByRole('button', { name: 'Approve and send' }).click({ timeout: 10000 })
  await expect(page.getByRole('link', { name: 'Send it by email instead' })).toBeVisible()
  await expect(page.locator('#state')).toContainText('Waiting for your approval')
  await expect(page.getByLabel('Name for the reply')).toHaveValue('Sam')
})

test('X-ray shows the rule, the data and the real code of each step', async ({ page }) => {
  await page.goto('/#agent')
  await page.getByRole('button', { name: 'X-ray' }).click()
  await page.locator('#agent [data-step="1"]').click()
  await expect(page.locator('#inside')).toContainText('mentions most of those words')
  await expect(page.locator('#inside code')).toContainText('export function findProof')
  await page.locator('#agent [data-step="4"]').click()
  await expect(page.locator('#inside code')).toContainText('export async function sendContact')
})

test('with motion off the run goes straight to approval', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await brief(page)
  await expect(page.locator('#state')).toContainText('Waiting for your approval', { timeout: 1000 })
})
