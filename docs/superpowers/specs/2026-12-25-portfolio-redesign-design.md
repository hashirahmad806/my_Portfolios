# Portfolio redesign: the dark approval ledger

Status: waiting for approval. Nothing is built yet.

## Intent

Show Hashir Ahmad as an agentic AI and full-stack engineer to recruiters, teams and clients. The one idea to remember: **agents that do office work, with a person approving each action.** Proof (live apps, code, certificates) sits close to every claim.

## Goals

- Dark, minimal, editorial look with strong scroll motion and one real 3D scene.
- Fast on a mid-range phone.
- Content matches the current CV, certificates and GitHub work.

## Not doing

- Custom admin panel, light theme (the current toggle goes). Blog and CMS are now in scope, see revision 3.
- Skill percentage bars, typewriter effect, custom cursor, timed loading screen.
- Unsupported numbers such as "10+ projects, 2+ years".

## References

- Dribbble 27838236, "Personal Portfolio Website, Dark Minimalist UI": oversized name with the portrait over it, dial tick marks, running section titles, numbered counters.
- Dribbble 26409072, "Solo Pilot": calm agent-product feel with soft light on a dark ground.

Both are inspiration only. Layout, art and copy are original.

## Visual system

| Role | Value | Contrast on background |
|---|---|---|
| Background | `#0B0D10` | |
| Surface | `#14171C` | |
| Text | `#ECEDE8` | 16.5:1 |
| Muted text | `#9BA1A8` | 7.5:1 |
| Signal (approve, links) | `#FF5A2C` | 6.3:1 |

- Signal colour is used only for actions, links and the approval gate.
- Type: Geist for headings and body, Geist Mono for labels. Self-hosted.
- Thin rules and ledger rows instead of cards. Large spacing. No gradients on text.

## Page, top to bottom

1. **Hero.** `HASHIR AHMAD` very large, the portrait (`hashir.jpg`, shown in greyscale, colour on hover) overlapping it, a slowly turning dial of ticks behind. One line: "I build AI agents that wait for your approval." Buttons: See the work, CV.
2. **The trace (3D).** Pinned section. Five slabs in depth: validate, draft, approve, act, record. Scrolling moves a token along them. It stops at the gate with an **Approve** button. Pressing it, or scrolling on, opens the gate. Scroll is never blocked.
3. **Work.** Numbered ledger rows with a preview image, role, stack, live link and code link: PayPulse, Dr. Hassan Dental Clinic, Triostep, Quick-Blogs. Smaller list: Codebase Memory, RAG app, Plant disease classifier.
4. **How I work.** Running title, four steps: scope, one working path, test the risky parts, release.
5. **Experience.** Global Avenir Corporation (Dec 2026 to now), Wrapify Solutions internship (Nov 2025 to Jan 2026), GDGoC UET Peshawar core team (2025 to 2026), BS Computer Science (2024 to 2028, CGPA 3.45).
6. **Learning.** A line that draws on scroll: machine learning, deep learning, LangChain, LangGraph, agentic systems.
7. **Certificates.** A table with verify links: Azure AI Fundamentals, Neural Networks and Deep Learning, the two MongoDB badges (RAG apps, AI agents), Computer Vision, Cybersecurity, AI Fundamentals, Human Factors in AI, Managing Data Analysis, React, NAVTTC ML and DL (A+).
8. **GitHub activity** and **contact**.

## Motion

| Where | Effect | Tool |
|---|---|---|
| Hero | name and portrait move at different speeds | GSAP ScrollTrigger |
| Trace | pinned, token tied to scroll | ScrollTrigger + React Three Fiber |
| Running titles | move sideways with scroll | ScrollTrigger |
| Rows, headings | one short reveal | ScrollTrigger |
| Hover, focus | 150 to 250 ms | CSS |
| Scroll feel | smoothing on mouse devices only | Lenis |

With reduced motion turned on: no pinning, no smoothing, no parallax. The trace becomes a flat diagram with every step visible.

## Approaches to the 3D

1. **Live 3D with React Three Fiber (chosen).** Interactive, tied to scroll, already used in Hashir's work. Cost: the largest download, so it loads late.
2. **Pre-rendered frames played on scroll.** Looks rich and runs evenly, but is many megabytes and cannot respond to the Approve button.
3. **CSS 3D only.** Lightest, but has no real depth or light.

## Performance rules

- Three.js loads only when the trace is near, after the first paint. A flat SVG holds its place.
- Render only when something changes; stop when off screen; cap pixel ratio at 1.5; no shadows or post-processing.
- Flat SVG instead of 3D when WebGL is missing, data saver is on or motion is reduced.
- Images as WebP or AVIF with set sizes. Fonts subset.
- Targets to measure, not promises: largest paint under 2.5 s on mobile, layout shift under 0.1, first JavaScript under 150 KB gzipped without the 3D chunk, Lighthouse 90+ performance and 95+ accessibility.

## Build

- Keep React 18 and Vite. Add `three`, `@react-three/fiber@8` (the React 18 line), `gsap`, `lenis`.
- Remove `framer-motion`, `react-type-animation`, `react-scroll` once unused.
- Content lives in `src/data/`, so projects show without waiting for the API.
- Backend stays as it is; contact form and GitHub data keep using it, with a fallback when it is slow.
- Phone layout: single column, shorter trace, no pinning if the screen is too short.

## Skills, and when

| Stage | Skill | Reason |
|---|---|---|
| Design | `brainstorming`, `ui-ux-pro-max` | agree the design; check colour and UX rules |
| Plan | `writing-plans` | ordered steps before code |
| Build | `test-driven-development` | data and fallback logic |
| Motion | `design-skills:interaction-design` | each effect has a purpose and a reduced-motion state |
| Check | `design-skills:accessibility-audit`, `web-perf` | contrast, keyboard, speed |
| Finish | `verification-before-completion` | evidence before calling it done |

## Content rules

- **Never publish `Navttc_Certicate.jpeg`:** it shows a national ID number and a parent's name. List the course as text only.
- Do not commit `frontend/public/MongoDB/` as it is. Copy only the certificates that are used.
- No phone number on the page.

## Open before release

- Correct email: the site has `hashirahmad808`, the CV and GitHub have `hashirahmad809`. The design assumes `809`.
- The CV still has `[ADD METRIC]` placeholders. It needs a corrected file.
- LinkedIn was not read (sign-in wall). A saved PDF of the profile would fill gaps.

## Left to the builder

Exact spacing, easing values, slab geometry, dial drawing, row preview behaviour.

## Revision 2: engineering-grade experience

Where this differs from the sections above, this wins. Prototype (throwaway, motion and layout only): `docs/superpowers/mockups/portfolio-prototype.html`.

### One scene, not many effects
A single fixed WebGL canvas and one set of points changes shape as the story moves: a cloud behind the name, the five-stage pipeline in the trace, a floor under the work. One renderer keeps the cost flat and makes the page feel like one system.

### The interface behaves like the work
- **Run log:** a small panel records what the visitor does ("draft ready", "approved by you"). Hidden on phones.
- **Real architecture:** each project row shows its actual flow or stack, lit in order. No invented metrics.
- **Command palette (Ctrl K):** jump to any section, open CV, copy email. In the build, not the prototype.
- **Inspect mode:** a toggle showing frame rate, draw calls and load timing measured in the visitor's own browser. In the build, not the prototype.
- **Case-study view:** each main project opens to problem, flow, one hard decision, what does not work yet. Needs Hashir's input. In the build, not the prototype.

### Motion rules
- Scroll drives position; time only drives idle rotation.
- One large movement per screen.
- Shared easing and duration tokens; hover and focus 150 to 250 ms.
- Every effect has a reduced-motion state.

### Structure
- `three` directly or through React Three Fiber in one `Scene` component; page sections never touch the renderer.
- One scroll store (section id and progress) feeds the scene, log and progress bar.
- Quality tiers: full, fewer points on small screens, flat SVG without WebGL.
- The loop pauses when the tab is hidden or nothing changes. The prototype does not do this yet.

### Phases, each with a gate
| Phase | Work | Move on when |
|---|---|---|
| 1 Content | case studies, correct CV, photo, certificate files | every claim has a link or file |
| 2 System | colour, type, spacing, motion tokens; static page | it reads well with no motion |
| 3 Scene | the 3D scene and scroll store | smooth on a real mid-range phone |
| 4 Interaction | palette, inspect mode, log | usable by keyboard alone |
| 5 Proof | accessibility, speed, cross-browser | measured targets met |
| 6 Release | preview deploy, review by two or three people, launch | their feedback handled |

## Revision 3: journal, achievements, goals, publishing

Where this differs from the sections above, this wins.

### New on the page
- **Achievements:** dated milestones, moving sideways with scroll; a plain list on phones and with motion off.
- **Journal:** blog posts and short daily entries, with tags. Each post has its own page and link.
- **Goals:** doing, next, done.
- **Weekly summary:** a post Hashir writes from the week's entries. No automatic writing.
- **3D:** solid lit stations and a physical gate that lifts on approval.
- **Motion switch:** follows the system setting; the visitor can change it.

### Publishing with Sanity
Assumes "Sonnet" in the request meant Sanity, already used on the Dr. Hassan site.

Content types: `post`, `entry` (daily note), `achievement`, `goal`, `project`, `certificate`.

Flow: write in Sanity Studio (works on a phone), press Publish, a webhook rebuilds the site, the page is live a few minutes later.

Privacy: everything published is public. Drafts are not shown. Private goals do not belong in this dataset.

Ways considered:
1. **Sanity (chosen):** ready editor, images, drafts, familiar. Depends on an outside service.
2. **Markdown files in the repo:** nothing to run, but every daily entry needs a commit.
3. **Own admin on the existing MongoDB:** full control, but means building and securing login, editor and uploads.

### Framework: move to Astro (replaces "Keep React 18 and Vite")
A blog needs real HTML pages for search and link previews.
1. **Astro with React islands (recommended):** static pages, little JavaScript, 3D and palette as islands. Hashir already uses it. Cost: the front end is rebuilt, which the redesign does anyway.
2. **Vite with pre-rendering:** keeps the current setup, adds routing and pre-render work.
3. **Vite as now:** least work; posts preview and rank poorly.

The Express backend stays for the contact form and GitHub data.

### Needed from Hashir
A Sanity project (created under Hashir's own account), a first real post, and the achievements to list.

## Revision 4: professional pass, and why

Where this differs from the sections above, this wins. The oversized name with portrait, the run log, the particle cloud and the point-and-wireframe stations are dropped.

| Choice | Why | Cost accepted |
|---|---|---|
| Headline says what Hashir does, not only the name | a visitor learns the offer in one glance | less poster-like than the Dribbble reference |
| No portrait in the hero | the current photo's background competes with the text; an About block can carry a better photo | less personal at first sight |
| Facts row: employer, university, certification | the three things a recruiter checks first (judgement, not measured) | |
| One 3D core that becomes the five stages | one idea that explains the work, not decoration | only hero and trace are strongly 3D |
| One accent colour, for actions and the approval step | the eye finds what to do | |
| Projects as stacking case cards: problem, what it does, stack, links, flow | shows engineering thinking; scroll has a purpose | longer page |
| Sideways milestones | a timeline reads left to right | plain list on phones and with motion off |
| Journal and credentials as rows | quick to scan, scales as entries grow | |
| Contact asks what is needed, gives direct links and local time | fewer back-and-forth messages | the real site posts to the existing backend; the prototype opens an email |
| Motion follows the system, with a visible way to turn it on | accessibility, and Hashir's machine has animations off | |

PayPulse copy: since a change merged on 2026-12-24, companies can switch on reminders that send without approval (off by default). The page must not claim every message is approved. The GitHub profile README still says so.

## Revision 5: hero approved by Hashir (2026-12-25)

Replaces the hero in revision 4, including the single abstract 3D core.

- Left: headline "I engineer AI agents that ask before they act.", one line of support, two buttons.
- Right: framed figure holding an operable 3D system diagram (input, validate, agent, human approval, send, with memory and record), Approve button, live status line. Labelled "demo"; approves itself after a few seconds and says so.
- Below: spec strip (now, agents, web, study). Fine grid background.
- Motion off: a still diagram with the task waiting at approval.

The prototype's hero is the visual reference.

## Revision 6: the hero introduces Hashir (2026-12-25)

The first screen is now the name, the role "AI engineer and full-stack developer", one line on what Hashir does, two buttons and the spec strip. The approval diagram and its headline move to their own section directly below, so it no longer reads as one project. This replaces the hero in revision 5.
