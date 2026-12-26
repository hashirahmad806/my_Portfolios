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

  test('the 3D code waits until the page is touched', async ({ page }) => {
    const asked: string[] = []
    page.on('request', (r) => asked.push(r.url()))
    const scene = () => asked.some((url) => /\/scene\.[^/]*\.js/.test(url))
    await page.goto('/')
    await page.waitForTimeout(3000)
    expect(scene()).toBe(false)
    await page.locator('h1').tap()
    await expect.poll(scene).toBe(true)
  })

  test('the small portrait is fetched and the journal is swiped, not stacked', async ({ page }) => {
    await page.goto('/')
    expect(await page.locator('#hero .portrait').evaluate((i: HTMLImageElement) => i.currentSrc)).toContain('me-384.webp')
    const tops = await page.locator('#journal .cards li').evaluateAll((all) => all.map((li) => li.offsetTop))
    expect(new Set(tops).size).toBe(1)
  })
})
