import { test, expect } from '@playwright/test'

test('Ctrl+K jumps to a section by name', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Control+k')
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await page.keyboard.type('cont')
  await page.keyboard.press('Enter')
  await expect(dialog).toBeHidden()
  await expect(page).toHaveURL(/#contact$/)
})

test('Escape closes it and gives focus back', async ({ page }) => {
  await page.goto('/')
  const opener = page.getByRole('button', { name: 'Open quick menu' })
  await opener.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(opener).toBeFocused()
})

test('inspect mode is off until asked for, and shows measured numbers', async ({ page }) => {
  await page.goto('/')
  const panel = page.locator('#inspect')
  await expect(panel).toBeHidden()
  await page.getByRole('button', { name: 'Inspect' }).click()
  await expect(panel).toContainText(/frames per second\s*\d+/i)
  await expect(panel).toContainText(/draw calls\s*\d+/i, { timeout: 10000 })
})
