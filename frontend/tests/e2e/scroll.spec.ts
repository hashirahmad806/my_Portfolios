import { test, expect, type Page } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.route('**/api/github', (route) => route.fulfill({ json: { success: false } }))
})

/** The element's computed offset with its top edge at this fraction of the screen. */
async function shift(page: Page, selector: string, at: number) {
  await page.evaluate(([q, f]) => {
    const el = document.querySelector<HTMLElement>(q as string)!
    let top = 0
    for (let node: HTMLElement | null = el; node; node = node.offsetParent as HTMLElement | null) top += node.offsetTop
    scrollTo({ top: top - innerHeight * (f as number), behavior: 'instant' })
  }, [selector, at])
  await page.waitForTimeout(150)
  return page.locator(selector).first().evaluate((el) => getComputedStyle(el).translate)
}

for (const selector of ['#agent .fig', '#certs .item', '#contact form']) {
  test(`${selector} rises into place as you scroll`, async ({ page }) => {
    await page.goto('/')
    const entering = await shift(page, selector, 0.97)
    const settled = await shift(page, selector, 0.2)
    expect(entering).not.toBe(settled)
    expect(['none', '0px']).toContain(settled)
  })
}

test('nothing moves on scroll when motion is reduced', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  expect(await shift(page, '#agent .fig', 0.97)).toBe('none')
})

test('the light theme has a layered background and raised cards', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('theme', 'light'))
  await page.goto('/')
  expect(await page.evaluate(() => getComputedStyle(document.body, '::before').backgroundImage)).toContain('radial-gradient')
  await expect(page.locator('#hero .desk')).not.toHaveCSS('box-shadow', 'none')
})
