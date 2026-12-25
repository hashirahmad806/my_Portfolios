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

test('the first screen shows the portrait, live work and profile links', async ({ page }) => {
  await page.goto('/')
  const hero = page.locator('#hero')
  const photo = hero.getByRole('img', { name: 'Portrait of Hashir Ahmad' })
  await expect(photo).toBeInViewport()
  await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(720)
  await expect(hero.locator('.live a')).toHaveCount(3)
  await expect(hero.locator('.live a').first()).toBeInViewport()
  await expect(hero.getByRole('link', { name: 'GitHub' })).toBeInViewport()
  await expect(hero.getByRole('link', { name: 'LinkedIn' })).toBeInViewport()
  // no CV has been added, so none is offered
  await expect(hero.getByRole('link', { name: 'CV' })).toHaveCount(0)
})

test('the portrait and live work fit a phone', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')
  await expect(page.locator('h1')).toBeInViewport()
  await expect(page.locator('#hero .portrait')).toBeInViewport()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
})

test('the whole first screen fits a laptop', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto('/')
  const bottom = await page.locator('#hero .spec').evaluate((el) => el.getBoundingClientRect().bottom)
  expect(bottom).toBeLessThanOrEqual(720)
})

test('the portrait has no background', async ({ page }) => {
  await page.goto('/')
  const photo = page.locator('#hero .portrait')
  await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth)).toBe(720)
  const corner = await photo.evaluate((img: HTMLImageElement) => {
    const ctx = Object.assign(document.createElement('canvas'), { width: 720, height: 900 }).getContext('2d')!
    ctx.drawImage(img, 0, 0)
    return ctx.getImageData(10, 10, 1, 1).data[3]
  })
  expect(corner).toBe(0)
})

test('the portrait is dark and without colour, to sit in the page', async ({ page }) => {
  await page.goto('/')
  const filter = await page.locator('#hero .portrait').evaluate((el) => getComputedStyle(el).filter)
  expect(filter).toContain('grayscale(1)')
  expect(filter).toContain('brightness(0.')
})
