import { test, expect } from '@playwright/test'

test('the draft waits, and approving it says who approved', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('h1')).toContainText('before they act')
  const approve = page.getByRole('button', { name: 'Approve', exact: true })
  await expect(approve).toBeEnabled({ timeout: 8000 })
  await approve.click()
  await expect(page.locator('#state')).toContainText('approved by you')
})
