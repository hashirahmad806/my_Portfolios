# Portfolio site

Astro, TypeScript and Three.js. Content comes from Sanity (`../studio`) when it is configured,
and from `src/data` otherwise. The contact form and GitHub activity use `../backend`.

```bash
npm install
npm run dev        # http://localhost:4321 (start the backend too for the form)
npm test           # unit tests
npm run test:e2e   # browser tests, using the installed Microsoft Edge
npm run build      # static site in dist/
```

Set `PW_CHANNEL` to use another installed browser for the browser tests.

`public/og.png` is the picture shown when the site is shared. After changing the first screen, run
`npm run preview -- --port 4330` and, in a second terminal, `npm run og`.

## Settings

| Name | Use |
|---|---|
| `PUBLIC_API_URL` or `VITE_API_URL` | backend address ending in `/api`; defaults to `/api` |
| `PUBLIC_SANITY_PROJECT_ID` | Sanity project; leave empty to use `src/data` |
| `PUBLIC_SANITY_DATASET` | defaults to `production` |

The photo and CV on the first screen come from "Photo and CV" in the studio. Without them the site
shows `public/me.webp` and no CV link. A change in Sanity appears after the next deploy.
Adding `public/cv.pdf` also offers "Open CV" in the Ctrl K menu.

## Measured on 25 December 2026

Local production build, Lighthouse 12 with headless Edge on the author's PC. Not measured on a
real phone or on the deployed site.

| Target | Result |
|---|---|
| Performance 90+ (mobile) | median 92 of five runs: 71, 75, 92, 93, 99 |
| Performance (desktop) | 100, one run |
| Accessibility 95+ | 100 |
| Largest paint under 2.5 s (mobile) | 1.7 to 2.0 s |
| Layout shift under 0.1 | 0 to 0.003 |
| First JavaScript under 150 KB without 3D | about 4 KB gzipped |
| 3D chunk, loaded after the page | 138 KB gzipped |

The two low mobile runs come from 3D setup and drawing on a slowed processor.
