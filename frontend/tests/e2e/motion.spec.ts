import { test, expect } from '@playwright/test'

test('reduced motion shows everything unpinned', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('.track')).toHaveCSS('flex-direction', 'column')
  await expect(page.locator('.mask > span').first()).toHaveCSS('transform', 'none')
  await expect(page.locator('#trace .stick')).toHaveCSS('position', 'static')
  await expect(page.getByRole('button', { name: 'Show motion' })).toBeVisible()
})

test('Show motion turns motion on and remembers it', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.getByRole('button', { name: 'Show motion' }).click()
  await expect(page.locator('html')).not.toHaveClass(/still/)
  await page.reload()
  await expect(page.locator('#trace .stick')).toHaveCSS('position', 'sticky')
  await expect(page.getByRole('button', { name: 'Show motion' })).toBeHidden()
})

test('the trace stops at the gate until approved', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => {
    const t = document.querySelector<HTMLElement>('#trace')!
    scrollTo({ top: t.offsetTop + (t.offsetHeight - innerHeight) * 0.6, behavior: 'instant' })
  })
  const approve = page.getByRole('button', { name: 'Approve the draft' })
  await expect(approve).toBeVisible()
  await expect(page.locator('.steps li.on')).toHaveCount(3)
  await approve.click()
  await expect(page.locator('.steps li.on')).toHaveCount(5)
})
