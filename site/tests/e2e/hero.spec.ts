import { test, expect } from '@playwright/test'

test('the first screen introduces Hashir, and the diagram comes after it', async ({ page }) => {
  await page.goto('/')
  const hero = page.locator('#hero')
  await expect(page.locator('h1')).toHaveText(/Hashir\s+Ahmad/)
  await expect(hero).toContainText('AI engineer and full-stack developer')
  await expect(hero.locator('#view')).toHaveCount(0)
  await expect(page.locator('#hero + #demo #view')).toHaveCount(1)
  await expect(page.locator('#demo h2')).toContainText('before they act')
})

test('the draft waits, and approving it says who approved', async ({ page }) => {
  await page.goto('/')
  const approve = page.getByRole('button', { name: 'Approve', exact: true })
  await expect(approve).toBeEnabled({ timeout: 8000 })
  await approve.click()
  await expect(page.locator('#state')).toContainText('approved by you')
})
