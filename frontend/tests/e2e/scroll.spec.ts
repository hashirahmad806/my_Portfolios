import { test, expect, type Page } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.route('**/api/github', (route) => route.fulfill({ json: { success: false } }))
})

/** How far the element is pushed from its place, with its top edge at this fraction of the screen. */
async function shift(page: Page, selector: string, at: number) {
  await page.evaluate(([q, f]) => {
    const el = document.querySelector<HTMLElement>(q as string)!
    let top = 0
    for (let node: HTMLElement | null = el; node; node = node.offsetParent as HTMLElement | null) top += node.offsetTop
    scrollTo({ top: top - innerHeight * (f as number), behavior: 'instant' })
  }, [selector, at])
  await page.waitForTimeout(200)
  return offset(page, selector)
}
const offset = (page: Page, selector: string) =>
  page.locator(selector).first().evaluate((el) => Math.round(new DOMMatrix(getComputedStyle(el).transform).m42))

/** The animation code arrives after the page has painted. */
async function ready(page: Page) {
  await page.goto('/')
  await expect(page.locator('html')).toHaveClass(/(^| )anim( |$)/, { timeout: 10000 })
}

const RISING = ['#services li', '#agent .fig', '#journey .line li', '#journal .cards li', '#how li', '#certs .item', '#book', '#contact form']
for (const selector of RISING) {
  test(`${selector} rises into place as you scroll`, async ({ page }) => {
    await ready(page)
    expect(await offset(page, selector)).toBeGreaterThan(0)
    await shift(page, selector, 0.3)
    await expect.poll(() => offset(page, selector), { timeout: 5000 }).toBe(0)
  })
}

test('project pictures are uncovered as they arrive', async ({ page }) => {
  await ready(page)
  const clip = () => page.locator('#work .case .frame').first().evaluate((el) => getComputedStyle(el).clipPath)
  expect(await clip()).toContain('100%')
  await shift(page, '#work .case', 0.2)
  await expect.poll(clip, { timeout: 5000 }).toBe('none')
})

test('the journey line draws itself with the scroll', async ({ page }) => {
  await ready(page)
  const drawn = () => page.locator('#journey .line li').first().evaluate((el) => Number(getComputedStyle(el).getPropertyValue('--draw') || 1))
  await shift(page, '#journey .line li', 0.95)
  await expect.poll(drawn).toBeLessThan(0.3)
  await shift(page, '#journey .line li', 0.3)
  await expect.poll(drawn).toBe(1)
})

test('a heading that is still sliding in does not drag the page with it', async ({ page }) => {
  await ready(page)
  const goTo = (at: number) => page.evaluate((f) => {
    let top = 0
    for (let node = document.querySelector<HTMLElement>('#journey .line li'); node; node = node.offsetParent as HTMLElement | null) top += node.offsetTop
    const to = Math.round(top - innerHeight * f)
    scrollTo({ top: to, behavior: 'instant' })
    return to
  }, at)
  await goTo(0.95)
  await page.waitForTimeout(200)
  const asked = await goTo(0.3)
  await page.waitForTimeout(1500)
  expect(await page.evaluate(() => Math.round(scrollY))).toBe(asked)
})

test('with motion reduced the animation code is not even fetched, and nothing is moved', async ({ page }) => {
  const asked: string[] = []
  page.on('request', (r) => asked.push(r.url()))
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.waitForTimeout(1500)
  expect(asked.filter((url) => /anim|ScrollTrigger/.test(url.split('/').pop()!))).toEqual([])
  expect(await offset(page, '#services li')).toBe(0)
  await expect(page.locator('#work .case .frame').first()).toHaveCSS('clip-path', 'none')
})

test('the light theme has a layered background and raised cards', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('theme', 'light'))
  await page.goto('/')
  expect(await page.evaluate(() => getComputedStyle(document.body, '::before').backgroundImage)).toContain('radial-gradient')
  await expect(page.locator('#hero .desk')).not.toHaveCSS('box-shadow', 'none')
})
