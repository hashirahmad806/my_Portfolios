import { defineConfig } from 'astro/config'
import sitemap from '@astrojs/sitemap'

export default defineConfig({
  outDir: process.env.CONTENT_FIXTURE ? './dist-test' : './dist',
  site: 'https://my-portfolios-sandy.vercel.app',
  integrations: [sitemap()],
  // VITE_ too: the hosting project already has VITE_API_URL set
  vite: { envPrefix: ['PUBLIC_', 'VITE_'], server: { proxy: { '/api': 'http://localhost:5000' } } },
})
