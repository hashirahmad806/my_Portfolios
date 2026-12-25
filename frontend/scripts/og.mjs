// Makes public/og.png, the picture shown when the site is shared. Run with the preview server up.
import { chromium } from '@playwright/test'

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || 'msedge' })
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' })
await page.goto(process.argv[2] || 'http://localhost:4329/')
await page.addStyleTag({ content: 'header, #note, #bar, .cta, .social, .live, #gl { display: none !important } #hero { min-height: 630px !important; padding-top: 40px !important }' })
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: 'public/og.png' })
await browser.close()
