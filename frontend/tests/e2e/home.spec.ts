import { expect, test } from '@playwright/test'

test('work comes first, then the agent, then one journey section', async ({ page }) => {
  await page.goto('/')
  const ids = await page.locator('main > section').evaluateAll((all) => all.map((s) => s.id))
  expect(ids).toEqual(['hero', 'work', 'agent', 'journey', 'journal', 'goals', 'how', 'certs', 'contact'])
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
