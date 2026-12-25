# Portfolio Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the current portfolio with a static Astro site that has the approved 3D hero, the sections from the prototype and Sanity-published journal, achievements and goals.

**Architecture:** A new `site/` folder holds the Astro app, built beside `frontend/` so the live site keeps working until cutover. One Three.js scene, loaded after first paint, draws the hero diagram and the five-stage trace; all page content is static HTML that works without it. `studio/` holds Sanity; `backend/` stays for contact and GitHub data.

**Tech Stack:** Astro 7, TypeScript, three 0.188, Sanity (`sanity` 7, `@sanity/client` 8), Vitest, Playwright with `@axe-core/playwright`. Node 22.23.4 or newer.

**Spec:** `docs/superpowers/specs/2026-12-25-portfolio-redesign-design.md` (later revisions win). Visual and motion reference: `docs/superpowers/mockups/portfolio-prototype.html`.

## Calls made in this plan (differ from the spec)

- No React, GSAP or Lenis. The prototype does all of it with Three.js and about 100 lines of TypeScript, so fewer downloads.
- Certificates link to the issuer's verify page. No certificate files are copied, so no personal documents go online.

## Global Constraints

- Colors: background `#090b0e`, surface `#12151a`, line `#232830`, text `#eeefea`, muted `#9aa1aa`, signal `#ff5a2c`. Fonts: Geist and Geist Mono, self-hosted.
- Headline, verbatim: "I engineer AI agents that ask before they act."
- Email is `hashirahmad809@gmail.com`. No phone number anywhere.
- Never copy `Navttc_Certicate.jpeg` or anything else from `frontend/public/MongoDB/` into `site/`. Never `git add` that folder.
- No invented data: no sample posts, fake statistics or simulated GitHub calendar.
- PayPulse copy must say automatic reminders can be switched on and are off by default. Never "only sends approved messages".
- The diagram is labelled "demo".
- Motion follows `prefers-reduced-motion`, with a visible control to turn it on (stored in `localStorage` key `motion`, values `on`/`off`).
- Budgets to measure: largest paint under 2.5 s on mobile, layout shift under 0.1, first JavaScript under 150 KB gzipped without the Three.js chunk, Lighthouse performance 90+ and accessibility 95+, pixel ratio capped at 1.5.
- Work on branch `redesign`. Do not push or deploy without Hashir's yes.

## Review Focus

1. Sanity unreachable or empty at build: build succeeds, journal is hidden, other content shows from local data. (Task 3)
2. Backend asleep or down when the contact form is sent: the typed message is not lost and an email link carrying it appears. (Task 8)
3. No WebGL, or the 3D chunk fails to load: all text and buttons work, a still diagram shows. (Task 6)
4. Reduced motion: no pinned sections, nothing stays hidden waiting for an animation. (Task 5)
5. A post with a very long title and no summary or image: no horizontal scroll at 375 px. (Task 9)

## File Structure

```
site/
  astro.config.mjs, package.json, tsconfig.json, playwright.config.ts
  src/styles/tokens.css, global.css
  src/layouts/Base.astro
  src/data/        profile.ts, projects.ts, certificates.ts, milestones.ts, goals.ts
  src/lib/         content.ts (Sanity + fallback), run.ts, scroll.ts, motion.ts, contact.ts, github.ts
  src/scene/       index.ts, hero.ts, trace.ts
  src/components/  Header, Hero, Trace, Work, Milestones, Journal, Goals, Background, Credentials, Activity, Contact, Palette, Inspect (.astro)
  src/pages/       index.astro, journal/[slug].astro, work/[slug].astro, 404.astro
  tests/unit/      *.test.ts
  tests/e2e/       *.spec.ts
studio/            sanity.config.ts, schemas/{post,entry,achievement,goal,project,certificate}.ts
backend/           routes/contact.js (modified), test/contact-routes.test.js
```

---

### Task 1: Close the public message routes

Today `GET /api/contact` returns every sender's name, email, message and IP address to anyone, and `PATCH` and `DELETE` are open too. Nothing in the front end calls them.

**Files:** Modify `backend/routes/contact.js`, `backend/controllers/contactController.js`, `backend/package.json`; Create `backend/test/contact-routes.test.js`.

**Interfaces:** Produces `POST /api/contact` with JSON `{name, email, message, honey}` → `201 {success, message, data}`; `400 {success:false, message}`; `429` after 5 an hour. No other verbs.

- [ ] **Step 1: Branch and commit the design documents**

`git switch -c redesign; git add docs; git commit -m "Add portfolio redesign spec, prototype and plan"`

- [ ] **Step 2: Write the failing test** (`node:test`; mount the router on a bare Express app on port 0)

```js
test('messages cannot be listed, changed or deleted over HTTP', async () => {
  for (const [method, path] of [['GET', ''], ['PATCH', '/abc/read'], ['DELETE', '/abc']]) {
    const res = await fetch(base + '/api/contact' + path, { method })
    assert.equal(res.status, 404, method)
  }
})
```

- [ ] **Step 3:** Run `node --test backend/test/`. Expected: FAIL (not 404).
- [ ] **Step 4:** Delete the three routes and their handlers `getMessages`, `markRead`, `deleteMessage`. Move `axios` to `dependencies` (the GitHub controller needs it in production). Add script `"test": "node --test test/"`.
- [ ] **Step 5:** Run `npm test` in `backend/`. Expected: PASS.
- [ ] **Step 6:** Commit `fix: remove unauthenticated message routes`. Tell Hashir it only takes effect once the backend is redeployed.

### Task 2: Astro scaffold, tokens and layout

**Files:** Create `site/` config files, `src/styles/*`, `src/layouts/Base.astro`, `src/components/Header.astro`, `src/pages/index.astro`, `src/pages/404.astro`, `tests/e2e/shell.spec.ts`.

**Interfaces:** Produces `Base.astro` props `{title: string; description: string}`; CSS variables `--bg --surf --line --text --muted --sig --mono --ease`; classes `.wrap .label .btn .btn.p`; scripts `npm run dev|build|preview|test|test:e2e`.

- [ ] **Step 1:** Scaffold with `npm create astro@latest site -- --template minimal --no-git`, add `@astrojs/sitemap`, `@fontsource-variable/geist`, `@fontsource-variable/geist-mono`, `vitest`, `@playwright/test`, `@axe-core/playwright`.
- [ ] **Step 2: Failing test**

```ts
test('shell has title, one h1 and working nav', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle(/Hashir Ahmad/)
  await expect(page.locator('h1')).toHaveCount(1)
  await page.getByRole('link', { name: 'Contact' }).click()
  await expect(page).toHaveURL(/#contact$/)
})
```

- [ ] **Step 3:** Port tokens, header and base styles from the prototype. Add meta description, Open Graph tags and `lang="en"`.
- [ ] **Step 4:** `npm run build && npm run test:e2e`. Expected: PASS.
- [ ] **Step 5:** Commit `feat(site): add Astro shell and design tokens`.

### Task 3: Content layer and static sections

**Files:** Create `src/data/*.ts`, `src/lib/content.ts`, components `Work, Milestones, Journal, Goals, Background, Credentials`, `tests/unit/content.test.ts`.

**Interfaces:** Produces
```ts
type Project = { slug: string; title: string; problem: string; summary: string; stack: string[]; flow: string[]; gateStep?: number; liveUrl?: string; codeUrl?: string; decision?: string }
type Post = { slug: string; title: string; kind: 'post' | 'entry'; date: string; summary?: string; body: unknown[] }
type Milestone = { date: string /* YYYY-MM */; title: string; detail: string }
type Goal = { text: string; status: 'doing' | 'next' | 'done' }
type Certificate = { title: string; issuer: string; date: string; verifyUrl?: string }
getContent(fetcher?: Fetcher): Promise<{ projects: Project[]; posts: Post[]; milestones: Milestone[]; goals: Goal[]; certificates: Certificate[] }>
type Fetcher = (groq: string) => Promise<unknown[]>
```
Rule: for each type, use Sanity's documents when there is at least one, else the local file. Posts have no local file.

- [ ] **Step 1: Failing tests**

```ts
it('falls back to local data when Sanity throws', async () => {
  const c = await getContent(async () => { throw new Error('offline') })
  expect(c.projects.map(p => p.slug)).toEqual(['paypulse', 'dr-hassan-clinic', 'triostep'])
  expect(c.posts).toEqual([])
})
it('sorts milestones oldest first and posts newest first', async () => { /* two of each, out of order; assert order */ })
it('every certificate verify link is https', async () => { /* all verifyUrl start with https:// */ })
```

- [ ] **Step 2:** `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement. Copy text from the prototype into the data files. `certificates.ts` holds all of: Azure AI Fundamentals, Neural Networks and Deep Learning, both MongoDB badges, Computer Vision, Cybersecurity, AI Fundamentals, Human Factors in AI, Managing Data Analysis, React, NAVTTC ML and DL (no link). Verify URLs are in `frontend/src/data/certifications.js`, the prototype, and for Neural Networks `https://coursera.org/verify/B25GXIRWQBZV`. `Background` holds experience, the learning path and "How I work" (four steps), compactly.
- [ ] **Step 4:** Build the components from the prototype's markup. `Journal` renders nothing when `posts` is empty.
- [ ] **Step 5:** `npm test && npm run build`. Expected: PASS. Commit `feat(site): add content layer and sections`.

### Task 4: The hero's run logic

**Files:** Create `src/lib/run.ts`, `src/components/Hero.astro`, `tests/unit/run.test.ts`.

**Interfaces:** Produces
```ts
type Run = { n: number; phase: 'go' | 'wait' | 'send'; u: number; waited: number; by?: 'you' | 'demo' }
start(): Run
tick(r: Run, dtSeconds: number): Run
approve(r: Run): Run
status(r: Run): string
```
`u` advances 0.75 per second; waits at 3; after 7 s waiting it approves as `demo`; ends at 4.8 and starts the next run; `n` cycles 1 to 9.

- [ ] **Step 1: Failing tests**

```ts
const after = (s: number, r = start()) => { for (let i = 0; i < s * 20; i++) r = tick(r, .05); return r }
it('stops at approval and waits', () => expect(after(5)).toMatchObject({ phase: 'wait', u: 3 }))
it('approve does nothing before the gate', () => expect(approve(start()).phase).toBe('go'))
it('says who approved', () => {
  expect(status(approve(after(5)))).toBe('run 01 · approved by you')
  expect(after(12).by).toBe('demo')
})
```

- [ ] **Step 2:** Run, expect FAIL. **Step 3:** Implement. **Step 4:** Run, expect PASS.
- [ ] **Step 5:** Build `Hero.astro` as in the prototype (copy, frame, spec strip) with a still inline SVG diagram inside `#view`, button `#hok`, status `#state` with `aria-live="polite"`.
- [ ] **Step 6:** Commit `feat(site): add hero and approval run logic`.

### Task 5: Scroll, motion setting and pinned sections

**Files:** Create `src/lib/scroll.ts`, `src/lib/motion.ts`, `src/components/Trace.astro`, `tests/unit/scroll.test.ts`, `tests/e2e/motion.spec.ts`.

**Interfaces:** Produces `progress(scrollY: number, top: number, height: number, viewport: number): number` (0 to 1); `motionOn(stored: string | null, systemReduced: boolean): boolean`; class `still` on `<html>` when motion is off, set by an inline head script before paint.

- [ ] **Step 1: Failing tests**

```ts
it('clamps progress', () => { expect(progress(0, 100, 500, 100)).toBe(0); expect(progress(300, 100, 500, 100)).toBe(.5); expect(progress(999, 100, 500, 100)).toBe(1) })
it('avoids divide by zero for short sections', () => expect(progress(200, 100, 100, 100)).toBe(1))
it('stored choice beats the system', () => { expect(motionOn('on', true)).toBe(true); expect(motionOn(null, true)).toBe(false) })
```
```ts
test('reduced motion shows everything unpinned', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto('/')
  await expect(page.locator('.track')).toHaveCSS('flex-direction', 'column')
  await expect(page.locator('.mask > span').first()).toHaveCSS('transform', 'none')
  await expect(page.getByRole('button', { name: 'Show motion' })).toBeVisible()
})
```

- [ ] **Step 2:** Run, expect FAIL.
- [ ] **Step 3:** Implement; port heading reveals, stacking cards, sideways milestones and the trace markup (five steps, `#approve`).
- [ ] **Step 4:** Run `npm test && npm run test:e2e`, expect PASS. Commit `feat(site): add scroll and motion behaviour`.

### Task 6: The 3D scene

**Files:** Create `src/scene/{index,hero,trace}.ts`; modify `index.astro`; create `tests/e2e/scene.spec.ts`.

**Interfaces:** Consumes `run.ts`, `progress`, `motionOn`. Produces `mountScene(canvas: HTMLCanvasElement, opts: { still: boolean; small: boolean }): () => void` (returns dispose). `hero.ts` and `trace.ts` each export `create(scene): { update(state): void; dispose(): void }`.

- [ ] **Step 1: Failing tests**

```ts
test('page works when 3D cannot load', async ({ page }) => {
  await page.route(/scene.*\.js$/, r => r.abort()); await page.goto('/')
  await expect(page.locator('h1')).toContainText('before they act')
  await expect(page.locator('#view svg')).toBeVisible()
})
test('approve releases the run', async ({ page }) => {
  await page.goto('/'); await page.getByRole('button', { name: 'Approve', exact: true }).click()
  await expect(page.locator('#state')).toContainText('approved by you')
})
```

- [ ] **Step 2:** Run, expect FAIL.
- [ ] **Step 3:** Port the prototype's scene. Load with `import()` after first paint. Use named imports from `three`. Stop the loop when the tab is hidden, and when motion is off render only on scroll and resize. Skip when `navigator.connection?.saveData` or WebGL is missing. Hide the SVG only after the first 3D frame.
- [ ] **Step 4:** Run, expect PASS. Check by eye at 1366×768 and 375×812 against the prototype.
- [ ] **Step 5:** Commit `feat(site): add 3D hero diagram and trace`.

### Task 7: GitHub activity

**Files:** Create `src/lib/github.ts`, `src/components/Activity.astro`, `tests/unit/github.test.ts`.

**Interfaces:** Consumes `GET ${PUBLIC_API_URL}/github` → `{success, data:{stats:{totalContributions}, latestRepos:[{name,url,language,updatedAt}]}}`. Produces `toActivity(json: unknown): { contributions: number; repos: {name; url; language; updatedAt}[] } | null`.

- [ ] **Step 1: Failing tests:** `toActivity` returns `null` for `{}`, for `success:false` and for zero contributions; returns values for a good payload.
- [ ] **Step 2:** Run, expect FAIL. **Step 3:** Implement; the section stays hidden unless the result is non-null. **Step 4:** Run, expect PASS. Commit.

### Task 8: Contact form

**Files:** Create `src/lib/contact.ts`, `src/components/Contact.astro`, `tests/unit/contact.test.ts`, `tests/e2e/contact.spec.ts`.

**Interfaces:** Consumes Task 1's `POST`. Produces `sendContact(api: string, input: {need: 'Website'|'AI agent'|'Role'; name; email; message; honey}, fetcher = fetch): Promise<{ok: true} | {ok: false; reason: string; mailto: string}>`. Body message is `[need] message`; timeout 20 s.

- [ ] **Step 1: Failing tests**

```ts
it('keeps the text in a mailto when the backend is down', async () => {
  const r = await sendContact('/api', input, async () => { throw new Error('down') })
  expect(r.ok).toBe(false)
  expect(decodeURIComponent((r as any).mailto)).toContain(input.message)
})
it('passes the server reason through', async () => { /* 429 with {message} -> reason equals it */ })
it('prefixes the need', async () => { /* captured body.message === '[Website] ' + input.message */ })
```

- [ ] **Step 2:** Run, expect FAIL. **Step 3:** Implement. Form: visible labels, `minlength` 2 for name and 10 to 1990 for message (matches the server after the prefix), hidden `honey` field, button disabled while sending, result announced, fields cleared only on success. Copy-email button and Peshawar time as in the prototype.
- [ ] **Step 4:** Run, expect PASS. Commit `feat(site): add contact form`.

### Task 9: Sanity studio, journal pages and case studies

**Files:** Create `studio/`, `src/pages/journal/[slug].astro`, `src/pages/work/[slug].astro`, `tests/unit/pages.test.ts`, `tests/e2e/journal.spec.ts`; modify `content.ts`.

**Interfaces:** Schemas named `post, entry, achievement, goal, project, certificate`, fields matching Task 3's types (`body` is Portable Text, rendered with `@portabletext/to-html`). Env `PUBLIC_SANITY_PROJECT_ID`, `PUBLIC_SANITY_DATASET` (default `production`); no token.

- [ ] **Step 1: Failing test:** `caseStudies(projects)` returns only projects with a non-empty `decision`; with a fixture post titled 200 characters and no summary, the built page has `scrollWidth <= clientWidth` at 375 px.
- [ ] **Step 2:** Run, expect FAIL. **Step 3:** Implement schemas (title and date required, slug generated), queries (published documents only) and both pages.
- [ ] **Step 4:** Run, expect PASS. Commit `feat: add Sanity studio and journal`.
- [ ] **Step 5 (Hashir):** create the Sanity project under your own account, set the dataset to public, run `npx sanity deploy`. Everything published is visible to anyone.

### Task 10: Command palette and inspect mode

**Files:** Create `src/components/{Palette,Inspect}.astro`, `tests/e2e/palette.spec.ts`.

**Interfaces:** Palette opens on Ctrl/Cmd+K and from a header button; native `<dialog>`; entries are the sections, "Copy email", and "Open CV" only if `site/public/cv.pdf` exists. Inspect shows frame rate, draw calls (`renderer.info.render.calls`, sent from the scene as a `scene-stats` event) and load time, off by default.

- [ ] **Step 1: Failing test:** Ctrl+K opens the dialog, typing "cont" then Enter lands on `#contact`, Escape closes and returns focus.
- [ ] **Step 2–4:** Run (FAIL), implement, run (PASS). Commit.

### Task 11: Proof and release

**Files:** Create `tests/e2e/a11y.spec.ts`, `site/README.md`; modify root `README.md`.

- [ ] **Step 1:** axe test on `/` and one journal page, motion on and off: `expect(results.violations).toEqual([])`. No horizontal scroll at 375, 768, 1024 and 1440 px.
- [ ] **Step 2:** Run all tests. Build, `npm run preview`, run Lighthouse mobile, record real numbers in `site/README.md` against the budgets. Fix what misses; report what still misses.
- [ ] **Step 3:** Commit. Ask Hashir for: a corrected CV (the current one has `[ADD METRIC]`), the hardest decision in each main project, and the first post.
- [ ] **Step 4 (with Hashir's yes):** push the branch; in Vercel make a preview with root directory `site`, env `PUBLIC_API_URL`, `PUBLIC_SANITY_PROJECT_ID`; add that preview address to the backend's `FRONTEND_URL` allow list; redeploy the backend.
- [ ] **Step 5 (Hashir):** add a Vercel deploy hook and a Sanity webhook pointing at it, so publishing rebuilds the site. Switch production to `site` when the preview is right. Remove `frontend/` in a later change.
