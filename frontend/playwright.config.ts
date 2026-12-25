import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'tests/e2e',
  // uses the Edge that ships with Windows, so no browser download
  use: { baseURL: 'http://localhost:4329', channel: process.env.PW_CHANNEL || 'msedge', reducedMotion: 'no-preference' },
  webServer: {
    command: 'npm run build && npm run preview -- --port 4329',
    url: 'http://localhost:4329',
    reuseExistingServer: false,
    timeout: 180_000,
    env: { CONTENT_FIXTURE: 'tests/fixtures/content.json' },
  },
})
