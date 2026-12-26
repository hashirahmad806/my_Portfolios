import { test, expect } from '@playwright/test'

test('each main project shows a picture of the live site', async ({ page }) => {
  await page.route('**/api/github', (route) => route.fulfill({ json: { success: false } }))
  await page.goto('/#work')
  const shots = page.locator('#work .case img')
  await expect(shots).toHaveCount(3)
  for (const shot of await shots.all()) {
    await shot.scrollIntoViewIfNeeded()
    await expect(shot).toHaveAttribute('alt', /^Home page of /)
    await expect.poll(() => shot.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(960)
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
  await demo.getByRole('button', { name: 'Approve' }).click()
  await expect(demo).toContainText('Sent (demo)')
  await demo.getByRole('button', { name: 'Start again' }).click()
  await expect(demo).toContainText('Waiting for approval')
})
