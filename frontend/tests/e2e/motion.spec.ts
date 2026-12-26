import { test, expect } from '@playwright/test'

test('reduced motion shows everything unpinned', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('.mask > span').first()).toHaveCSS('transform', 'none')
  await expect(page.getByRole('button', { name: 'Show motion' })).toBeVisible()
})

test('Show motion turns motion on and remembers it', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.getByRole('button', { name: 'Show motion' }).click()
  await expect(page.locator('html')).not.toHaveClass(/still/)
  await page.reload()
  await expect(page.locator('html')).toHaveClass(/\blenis\b/)
  await expect(page.getByRole('button', { name: 'Show motion' })).toBeHidden()
})
