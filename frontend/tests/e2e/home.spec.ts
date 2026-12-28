import { expect, test } from '@playwright/test'

test('work comes first, then the agent, then one journey section', async ({ page }) => {
  await page.goto('/')
  const ids = await page.locator('main > section').evaluateAll((all) => all.map((s) => s.id))
  expect(ids).toEqual(['hero', 'work', 'commits', 'services', 'agent', 'journey', 'journal', 'how', 'certs', 'contact'])
  const journey = page.locator('#journey')
  await expect(journey).toContainText('Wrapify Solutions')
  await expect(journey).toContainText('CGPA 3.45')
  await expect(journey).toContainText('Agentic systems')
})

test('four certificates show, and the rest open on request', async ({ page }) => {
  await page.goto('/')
  const certs = page.locator('#certs')
  await expect(certs.locator('.item:visible')).toHaveCount(4)
  await certs.getByText(/^Show all \d+ certificates$/).click()
  await expect(certs.locator('.item:visible')).toHaveCount(11)
})

test('a client sees what they can hire Hashir for', async ({ page }) => {
  await page.goto('/')
  const offers = page.locator('#services li')
  await expect(offers).toHaveCount(3)
  for (const offer of await offers.all()) await expect(offer.getByRole('link', { name: /^Ask about/ })).toHaveAttribute('href', /wa\.me/)
})

test('booking comes first in the contact area, then WhatsApp, then the form', async ({ page }) => {
  await page.goto('/')
  const top = (selector: string) => page.locator(selector).evaluate((el) => el.getBoundingClientRect().top + scrollY)
  expect(await top('#book')).toBeLessThan(await top('#contact .mailrow'))
  expect(await top('#contact .mailrow')).toBeLessThan(await top('#form'))
})

test('a hiring manager can download the CV, and the old files are gone', async ({ page, request }) => {
  await page.goto('/')
  await expect(page.locator('#journey').getByRole('link', { name: 'Download CV' })).toHaveAttribute('href', '/cv.pdf')
  const cv = await request.get('/cv.pdf')
  expect(cv.status()).toBe(200)
  expect(cv.headers()['content-type']).toContain('pdf')
  for (const old of ['/My_cv.pdf', '/certificates/My_cv.pdf']) expect((await request.get(old)).status()).toBe(404)
})
