import { defineConfig } from 'astro/config'
import sitemap from '@astrojs/sitemap'

export default defineConfig({
  outDir: process.env.CONTENT_FIXTURE ? './dist-test' : './dist',
  site: 'https://my-portfolios-sandy.vercel.app',
  integrations: [sitemap()],
  vite: { server: { proxy: { '/api': 'http://localhost:5000' } } },
})
