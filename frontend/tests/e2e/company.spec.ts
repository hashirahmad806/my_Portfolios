import { expect, test } from '@playwright/test'

test('the company project page shows my own part, without private details', async ({ page }) => {
  await page.goto('/work/global-avenir/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Guidelight Business Solutions')
  const main = page.locator('main')
  await expect(main).toContainText('team project')
  await expect(main.getByRole('heading', { level: 2 })).toHaveText(['What I built', 'Problems I fixed', 'How I work on it', 'Right now'])
  await expect(main.getByRole('link', { name: /^Visit the site/ }).first()).toHaveAttribute('href', 'https://global-avenir-corporation.vercel.app/')
  // the repository is private, so nothing links into it
  await expect(main.locator('a[href*="github.com"]')).toHaveCount(0)
})

test('each piece of work has its picture on the left of the words', async ({ page }) => {
  await page.goto('/work/global-avenir/')
  const rows = page.locator('#built .row')
  await expect(rows).toHaveCount(3)
  for (const row of await rows.all()) {
    await row.scrollIntoViewIfNeeded()
    const picture = row.locator('img')
    await expect.poll(() => picture.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBe(960)
    expect((await picture.boundingBox())!.x).toBeLessThan((await row.locator('h3').boundingBox())!.x)
  }
})

test('the page wears the portfolio colours, like every other project page', async ({ page }) => {
  await page.goto('/work/global-avenir/')
  // #27433d, the company's green, belongs to its screenshots only
  const green = await page.locator('main *').evaluateAll((all) => all.filter((el) => getComputedStyle(el).backgroundColor === 'rgb(39, 67, 61)').length)
  expect(green).toBe(0)
})
