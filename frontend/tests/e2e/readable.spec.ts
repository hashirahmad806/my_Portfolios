import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.route('**/api/github', (route) => route.fulfill({ json: { success: false } }))
})

/** Text smaller than 14px that someone is asked to read. Drawings and text only for screen readers are not counted. */
function tiny() {
  const found = new Set<string>()
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    const text = walker.currentNode.textContent!.trim()
    const el = walker.currentNode.parentElement!
    if (!text || el.closest('svg, .sr, script, style, template, [hidden], dialog:not([open])') || !el.checkVisibility()) continue
    const size = parseFloat(getComputedStyle(el).fontSize)
    if (size < 14) found.add(`${size}px ${el.tagName.toLowerCase()}.${el.getAttribute('class') ?? ''} "${text.slice(0, 30)}"`)
  }
  return [...found]
}

for (const path of ['/', '/projects/', '/work/global-avenir/', '/work/paypulse/', '/work/parley/', '/journal/long-title/']) {
  for (const [width, height] of [[1366, 768], [375, 812]]) {
    test(`${path} has no text under 14px at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      await page.goto(path)
      expect(await page.evaluate(tiny)).toEqual([])
    })
  }
}

test('the project cards still fit a laptop screen while they are pinned', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto('/')
  const tallest = Math.max(...(await page.locator('#work .case').evaluateAll((all) => all.map((c) => (c as HTMLElement).offsetHeight))))
  expect(tallest).toBeLessThanOrEqual(720 - 92)
})

test('each shape of the agent has its name right under it', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 })
  await page.goto('/')
  await page.locator('#view').scrollIntoViewIfNeeded()
  const names = page.locator('#agent .steps small')
  await expect(names).toHaveText(['reads your need', 'picks a project', 'writes a message', 'waits for you', 'then sends'])
  const view = (await page.locator('#view').boundingBox())!
  // the shapes' box leaves no wide empty band above the names
  expect(view.height).toBeLessThanOrEqual(210)
  for (let i = 0; i < 5; i++) {
    const name = (await names.nth(i).boundingBox())!
    // the shapes stand evenly across the box, a fifth each
    expect(Math.abs(name.x + name.width / 2 - (view.x + view.width * (0.1 + 0.2 * i)))).toBeLessThan(16)
    // read together, so a panel still sliding in cannot move one between the two readings
    const above = await page.locator('#agent .steps button').nth(i).evaluate((button) => button.querySelector('small')!.getBoundingClientRect().top < button.querySelector('b')!.getBoundingClientRect().top)
    expect(above).toBe(true)
  }
})

for (const [width, height] of [[375, 812], [375, 667], [1366, 768]]) {
  test(`the line explaining commits has room of its own at ${width}x${height}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width, height })
    await page.goto('/')
    const line = (await page.locator('#commits .plain').boundingBox())!
    for (const group of await page.locator('#commits .groups li').all()) {
      const box = (await group.boundingBox())!
      const apart = box.x >= line.x + line.width || box.x + box.width <= line.x || box.y >= line.y + line.height || box.y + box.height <= line.y
      expect(apart).toBe(true)
    }
  })
}
