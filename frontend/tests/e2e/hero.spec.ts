import { test, expect } from '@playwright/test'

test('the first screen introduces Hashir and asks what is needed, and the agent comes after', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('h1')).toContainText('Hashir Ahmad')
  await expect(page.locator('h1')).toContainText('I build AI agents and web apps your business can rely on')
  await expect(page.locator('#hero').getByRole('link', { name: 'Book a 30-minute call' })).toHaveAttribute('href', '#book')
  // the words recruiters look for, and that the visitor can get in touch for either
  await expect(page.locator('#hero .lead')).toContainText('Multi-agent systems in LangGraph and Python')
  await expect(page.locator('#hero .lead')).toContainText('Open to client projects and engineering roles')
  await expect(page.locator('#hero').getByRole('link', { name: 'See my projects' })).toHaveAttribute('href', '#work')
  await expect(page.locator('#hero [data-brief]')).toHaveText(['Invoice reminders', 'A business website', 'Hire me for AI work'])
  await expect(page.locator('#hero')).toContainText('AI engineer and full-stack developer')
  await expect(page.locator('#hero [data-brief]')).toHaveCount(3)
  await expect(page.locator('#hero ~ #agent #view')).toHaveCount(1)
})

test('the first screen shows the portrait, live work and profile links', async ({ page }) => {
  await page.goto('/')
  const hero = page.locator('#hero')
  const photo = hero.getByRole('img', { name: 'Portrait of Hashir Ahmad' })
  await expect(photo).toBeInViewport()
  await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(720)
  await expect(hero.locator('.live a')).toHaveCount(4)
  // an overview: each project's name with what it is
  await expect(hero.locator('.live a')).toHaveText([/Parley.*Agents that negotiate/, /PayPulse.*Payment reminder agent/, /Dr\. Hassan clinic.*website/i, /Triostep.*Online shoe shop/])
  await expect(hero.locator('.spec')).toContainText('38 public projects')
  await expect(hero.locator('.spec')).toContainText('11, including Azure AI Fundamentals')
  await expect(hero.locator('.live a').first()).toBeInViewport()
  await expect(hero.getByRole('link', { name: 'GitHub' })).toBeInViewport()
  await expect(hero.getByRole('link', { name: 'LinkedIn' })).toBeInViewport()
  await expect(hero.getByRole('link', { name: 'Download CV' })).toHaveAttribute('href', '/cv.pdf')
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

test('the portrait is shown clearly, in colour', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('#hero .portrait')).toHaveCSS('filter', 'none')
})

for (const [width, height] of [[1024, 768], [1280, 720], [1366, 768]]) {
  test(`the project overview stays clear of the portrait at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    const photo = (await page.locator('#hero .desk').boundingBox())!
    for (const link of await page.locator('#hero .live a b, #hero .live a small').all()) {
      const box = (await link.boundingBox())!
      expect(box.x + box.width).toBeLessThanOrEqual(photo.x)
    }
  })
}
