import { expect, test } from '@playwright/test'

// the player comes from Parley's own site; a stand-in keeps these tests off the network
test.beforeEach(async ({ page }) => {
  await page.route('https://parley-ai-agents.vercel.app/**', (route) => route.fulfill({ contentType: 'text/html', body: '<!doctype html><html lang="en"><title>Parley replay</title><main><h1>Replay</h1></main></html>' }))
  await page.route('**/api/github', (route) => route.fulfill({ json: { success: false } }))
})

test('Parley is shown as the project being built now, after the company one', async ({ page }) => {
  await page.goto('/')
  const card = page.locator('#work .case').nth(1)
  await expect(card).toContainText('Now building · My own project')
  await expect(card).toContainText('Parley: agents that negotiate for you')
  await expect(card.getByRole('link', { name: /^Visit site/ })).toHaveAttribute('href', 'https://parley-ai-agents.vercel.app')
  await expect(card.getByRole('link', { name: /^Code/ })).toHaveAttribute('href', 'https://github.com/hashirahmad806/Parley-AI-Agents')
  await expect(card.getByRole('link', { name: /^Details of Parley/ })).toHaveAttribute('href', '/work/parley/')
})

test('its page shows a recorded negotiation, how it stays safe, and what is not done yet', async ({ page }) => {
  await page.goto('/work/parley/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Parley')
  await expect(page.locator('iframe')).toHaveAttribute('src', 'https://parley-ai-agents.vercel.app/embed/')
  await expect(page.locator('iframe')).toHaveAttribute('title', /negotiation/i)
  const main = page.locator('main')
  await expect(main).toContainText('Code sets the price range')
  await expect(main).toContainText('You approve every deal')
  await expect(main).toContainText('Not done yet')
  await expect(main).toContainText('live bargaining is not hosted yet')
  await expect(main.getByRole('link', { name: /Try to beat the deal/ })).toHaveAttribute('href', 'https://parley-ai-agents.vercel.app/arena')
})
