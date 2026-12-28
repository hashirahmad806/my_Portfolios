import { test, expect, type Locator } from '@playwright/test'

test('each main project shows a picture of the live site', async ({ page }) => {
  await page.route('**/api/github', (route) => route.fulfill({ json: { success: false } }))
  await page.goto('/#work')
  const shots = page.locator('#work .case img')
  await expect(shots).toHaveCount(5)
  for (const shot of await shots.all()) {
    await shot.scrollIntoViewIfNeeded()
    await expect(shot).toHaveAttribute('alt', /^Home page of /)
    await expect.poll(() => shot.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThanOrEqual(960)
  }
})

test('each project tells the problem, what was built and the result', async ({ page }) => {
  await page.goto('/#work')
  const cases = page.locator('#work .case')
  for (const one of await cases.all()) await expect(one.locator('dt')).toHaveText(['Problem', 'Built', 'Result'])
  for (const one of await cases.all()) await expect(one.getByRole('link', { name: /^Details of / })).toBeVisible()
})

test('the PayPulse illustration sends nothing until the visitor approves', async ({ page }) => {
  await page.goto('/#work')
  const demo = page.locator('#work .demo')
  await expect(demo).toContainText('Sample data')
  await expect(demo).toContainText('Waiting for approval')
  // where a reader has the card: at the top of the screen, once it has finished arriving
  await expect(page.locator('html')).toHaveClass(/(^| )anim( |$)/)
  await demo.evaluate((el) => scrollTo({ top: el.closest('.case')!.getBoundingClientRect().top + scrollY - 92, behavior: 'instant' }))
  await expect(demo).toHaveCSS('transform', 'none')
  await demo.getByRole('button', { name: 'Approve' }).click()
  await expect(demo).toContainText('Sent (demo)')
  await demo.getByRole('button', { name: 'Start again' }).click()
  await expect(demo).toContainText('Waiting for approval')
})

test('the company project being built now comes first and looks like the others', async ({ page }) => {
  await page.goto('/')
  const cards = page.locator('#work .case')
  await expect(cards).toHaveCount(5)
  const now = cards.first()
  await expect(now).toContainText('Now building · Global Avenir Corporation')
  await expect(now.locator('dd').nth(1)).toContainText('In a team')
  await expect(now.getByRole('link', { name: /^Visit site/ })).toHaveAttribute('href', 'https://global-avenir-corporation.vercel.app/')
  await expect(now.getByRole('link', { name: /^Details of Guidelight/ })).toHaveAttribute('href', '/work/global-avenir/')
  // its code is private, so none is offered
  await expect(now.locator('a[href*="github"]')).toHaveCount(0)
  // one style for every card: the same background, and the picture on the same side
  const background = (card: Locator) => card.evaluate((el) => getComputedStyle(el).backgroundColor)
  expect(await background(now)).toBe(await background(cards.nth(1)))
  expect((await now.locator('img').boundingBox())!.x).toBeLessThan((await now.locator('h3').boundingBox())!.x)
})
