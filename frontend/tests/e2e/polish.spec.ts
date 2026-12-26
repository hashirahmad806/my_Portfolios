import { expect, test } from '@playwright/test'

test('search engines are told where to look and who this is', async ({ page, request }) => {
  const robots = await request.get('/robots.txt')
  expect(robots.status()).toBe(200)
  expect(await robots.text()).toContain('sitemap-index.xml')
  await page.goto('/')
  const person = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!)
  expect(person).toMatchObject({ '@type': 'Person', name: 'Hashir Ahmad' })
  expect(person.sameAs).toHaveLength(2)
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true })

  test('the 3D code is never fetched, and the drawing still works', async ({ page }) => {
    const asked: string[] = []
    page.on('request', (r) => asked.push(r.url()))
    await page.goto('/')
    await page.locator('h1').tap()
    await page.locator('#agent').scrollIntoViewIfNeeded()
    await page.waitForTimeout(3000)
    expect(asked.filter((url) => /\/scene\.[^/]*\.js/.test(url))).toEqual([])
    await expect(page.locator('#view')).toBeHidden()
    await expect(page.locator('html')).not.toHaveClass(/\broom3d\b/)
  })

  test('the small portrait is fetched and the journal is swiped, not stacked', async ({ page }) => {
    await page.goto('/')
    expect(await page.locator('#hero .portrait').evaluate((i: HTMLImageElement) => i.currentSrc)).toContain('me-384.webp')
    const tops = await page.locator('#journal .cards li').evaluateAll((all) => all.map((li) => li.offsetTop))
    expect(new Set(tops).size).toBe(1)
  })
})

test('cards and controls use the two corner sizes', async ({ page }) => {
  await page.goto('/')
  const corner = (selector: string) => page.locator(selector).first().evaluate((el) => getComputedStyle(el).borderTopLeftRadius)
  for (const card of ['#work .case', '#services li', '#journal .cards a', '#book', '#form', '#hero .desk']) expect(await corner(card), card).toBe('12px')
  for (const control of ['#hero .cta .btn', '#form input[name=name]', '#book .days button']) expect(await corner(control), control).toBe('6px')
})
