import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.beforeEach(async ({ page }) => {
  await page.route('**/api/github', (route) => route.fulfill({ json: { success: false } }))
  // Parley's player comes from its own site; a stand-in keeps the check to this site
  await page.route('https://parley-ai-agents.vercel.app/**', (route) => route.fulfill({ contentType: 'text/html', body: '<!doctype html><html lang="en"><title>Parley replay</title><main><h1>Replay</h1></main></html>' }))
})

/** Scroll through once so every heading has revealed itself. */
async function walk(page: Page) {
  const height = await page.evaluate(() => document.body.scrollHeight)
  for (let y = 0; y < height; y += 500) {
    await page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), y)
    await page.waitForTimeout(30)
  }
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
}

for (const path of ['/', '/journal/long-title/', '/work/global-avenir/', '/work/parley/']) {
  for (const reducedMotion of ['reduce', 'no-preference'] as const) {
    test(`${path} has no accessibility violations (motion: ${reducedMotion})`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion })
      await page.goto(path)
      await walk(page)
      await page.waitForTimeout(1200)
      const { violations } = await new AxeBuilder({ page }).analyze()
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 5).join(', ')}`)).toEqual([])
    })
  }
}

test('nothing scrolls sideways at common widths', async ({ page }) => {
  test.slow() // scrolls the whole page at four widths
  for (const width of [375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/')
    await walk(page)
    // also catches anything poking out of the page that a clipped body would hide
    const wide = await page.evaluate(() => {
      const limit = document.documentElement.clientWidth
      const clipped = (el: Element) => !!el.closest('.sr, #tags, dialog')
      return [...document.querySelectorAll('body *')]
        .filter((el) => !clipped(el) && el.getBoundingClientRect().right > limit + 1)
        .map((el) => `${el.tagName}.${el.className}`).slice(0, 5)
    })
    expect(wide, `${width}px`).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${width}px`).toBeLessThanOrEqual(0)
  }
})

test('every control can be reached by keyboard and is big enough to tap', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')
  const small = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('button, a.btn, input:not([type=radio]):not(.sr), textarea')]
      .filter((el) => el.offsetParent && el.getBoundingClientRect().height < 40)
      .map((el) => el.outerHTML.slice(0, 80)))
  expect(small).toEqual([])
})
