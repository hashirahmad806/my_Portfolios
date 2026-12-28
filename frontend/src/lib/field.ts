/**
 * The sky of commits. Every bright star is one commit; fine dust and soft glows around them make
 * them read as a galaxy. Drawn on a plain 2D canvas, so no 3D library is needed and it runs on phones.
 *
 * It is a spiral galaxy, one arm for each kind of work, which `state.morph` sorts into three clusters (1)
 * and then into the monogram (2).
 */
export type Repo = { name: string; kind: 'agent' | 'web' | 'ml'; commits: number }
export type Field = { state: { morph: number }; redraw(): void }

type V = [number, number, number]
type Spot = { x: number; y: number; depth: number }
type Dot = { kind: number; home: V; group: V; mark: V; delay: number; size: number }
type Dust = { at: V; size: number }

const COLOURS = {
  dark: { agent: '#ff6a3d', web: '#8fb4ff', ml: '#54d6a6' },
  light: { agent: '#c2400f', web: '#3450c4', ml: '#0b7d5b' },
}
// warm near the hearts of things, white, and cool at the edges, as in photographs of galaxies
const DUST = { dark: ['#ffc59a', '#ffffff', '#9fbaff'], light: ['#a4532a', '#394063', '#3b55b5'] }
const ALPHAS = [0.24, 0.45, 0.8]
const KINDS = ['agent', 'web', 'ml'] as const
// dots are stamped at one of these widths, so nothing is resized while drawing
const WIDTHS = [6, 9, 12, 16, 20, 26, 34, 44]
const GOLD = Math.PI * (3 - Math.sqrt(5))
const TAU = Math.PI * 2
const clamp = (v: number) => Math.min(1, Math.max(0, v))
const ease = (v: number) => v * v * (3 - 2 * v)
const mix = (a: number, b: number, t: number) => a + (b - a) * t
/** the same sky on every visit */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** A turn about the upright axis, then a tip towards the viewer, worked out once and used for many points. */
function view(yaw: number, pitch: number, cx: number, cy: number, unit: number) {
  const a = Math.cos(yaw), b = Math.sin(yaw), c = Math.cos(pitch), d = Math.sin(pitch)
  // one result object, reused, so drawing leaves nothing behind to clean up
  const out: Spot = { x: 0, y: 0, depth: 1 }
  return (p: V): Spot => {
    const x = p[0] * a + p[2] * b, z = p[2] * a - p[0] * b
    out.depth = 4 / (4 + p[1] * d + z * c)
    out.x = cx + x * out.depth * unit
    out.y = cy + (p[1] * c - z * d) * out.depth * unit
    return out
  }
}

let announce: (field: Field) => void
/** resolves once the sky exists, for the scroll story that drives it */
export const ready = new Promise<Field>((resolve) => (announce = resolve))

export function createField(canvas: HTMLCanvasElement, repos: Repo[], still: boolean, morph = 0): Field {
  const g = canvas.getContext('2d')!
  const random = seeded(806)
  const gauss = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(TAU * random())
  const total = repos.reduce((n, r) => n + r.commits, 0)
  const state = { morph }
  let width = 0, height = 0, narrow = false, ratio = 0

  // a spiral: each kind of work has an arm of its own
  const inArm = (arm: number, r: number, stray: number, lift: number): V => {
    const angle = (arm * TAU) / 3 + 2.5 * Math.log(r + 0.35) + stray
    return [Math.cos(angle) * r, lift, Math.sin(angle) * r]
  }

  // ---- the commits ----
  const dots: Dot[] = []
  const counted = [0, 0, 0]
  const ofKind = KINDS.map((kind) => repos.filter((r) => r.kind === kind).reduce((n, r) => n + r.commits, 0))
  repos.forEach((repo) => {
    const kind = KINDS.indexOf(repo.kind)
    for (let k = 0; k < repo.commits; k++) {
      const t = (counted[kind]++ + 0.5) / ofKind[kind]
      const home = inArm(kind, 0.22 + t * 1.35, gauss() * 0.2 * (1 - 0.4 * t), gauss() * 0.06 * (1 - 0.5 * t))
      dots.push({ kind, home, group: [0, 0, 0], mark: [0, 0, 0], delay: random(), size: 1.3 + random() * random() * 2 })
    }
  })
  const order = dots.map((_, i) => i).sort((a, b) => dots[a].kind - dots[b].kind)
  const px = new Float32Array(total), py = new Float32Array(total), pd = new Float32Array(total)

  // ---- dust, in batches of one colour and strength each, and the soft glows ----
  const phone = canvas.clientWidth < 900
  const batches: Dust[][] = Array.from({ length: 9 }, () => [])
  const sow = (at: V, tone: number) => {
    const strength = random() < 0.62 ? 0 : random() < 0.8 ? 1 : 2
    batches[tone * 3 + strength].push({ at, size: 0.8 + random() * random() * (strength === 2 ? 1.8 : 1.1) })
  }
  const grains = phone ? 1200 : 2800
  for (let i = 0; i < grains; i++) {
    const t = Math.pow(random(), 0.75), r = 0.05 + t * 1.55
    sow(inArm(Math.floor(random() * 3), r, gauss() * 0.34 * (1 - 0.35 * t), gauss() * 0.07 * (1 - 0.6 * t)), t < 0.3 ? 0 : random() < 0.4 ? 1 : 2)
  }
  // a thicker heart
  for (let i = 0; i < grains / 6; i++) {
    const angle = random() * TAU, lift = gauss() * 0.05, r = Math.abs(gauss()) * 0.18
    sow([Math.cos(angle) * r, lift, Math.sin(angle) * r], random() < 0.7 ? 0 : 1)
  }
  const glows: { at: V; warm: boolean; wide: number }[] = [{ at: [0, 0, 0] as V, warm: true, wide: 1.5 }, ...[0, 1, 2].flatMap((arm) => [0.7, 1.2].map((r) => ({ at: inArm(arm, r, 0, 0), warm: false, wide: 1.1 })))]

  function arrange() {
    // one ball of dots for each kind of work, sized by its commits
    KINDS.forEach((_, kind) => {
      const mine = dots.filter((d) => d.kind === kind)
      const radius = (0.16 + Math.sqrt(mine.length) * 0.029) * (narrow ? 0.72 : 1)
      mine.forEach((dot, j) => {
        const y = 1 - (2 * (j + 0.5)) / mine.length, r = Math.sqrt(1 - y * y)
        dot.group = [Math.cos(j * GOLD) * r * radius, y * radius, Math.sin(j * GOLD) * r * radius]
      })
    })
  }

  /** the monogram, sampled from the letters themselves */
  function letters() {
    const [w, h] = [320, 160]
    const pad = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d', { willReadFrequently: true })!
    pad.font = '900 156px "Geist Variable", system-ui, sans-serif'
    pad.textAlign = 'center'
    pad.textBaseline = 'middle'
    pad.fillText('HA', w / 2, h / 2 + 6)
    const pixels = pad.getImageData(0, 0, w, h).data
    let points: [number, number][] = []
    for (let step = 8; step > 1; step--) {
      points = []
      for (let y = step / 2; y < h; y += step) for (let x = step / 2; x < w; x += step) if (pixels[((y | 0) * w + (x | 0)) * 4 + 3] > 128) points.push([x, y])
      if (points.length >= total) break
    }
    const chosen = Array.from({ length: total }, (_, i) => points[Math.floor((i * points.length) / total)] ?? [w / 2, h / 2]).sort((a, b) => a[0] - b[0])
    // left stays left, so the dots do not cross on the way
    ;[...dots].sort((a, b) => a.kind - b.kind || a.group[0] - b.group[0])
      .forEach((dot, i) => (dot.mark = [(chosen[i][0] - w / 2) / 112, (chosen[i][1] - h / 2) / 112, (random() - 0.5) * 0.14]))
  }

  // ---- stamps: a star for each colour at each width, and a wide soft glow, drawn once ----
  let light = false
  let stamps: HTMLCanvasElement[][] = []
  let clouds: HTMLCanvasElement[] = []
  const disc = (side: number, stops: [number, string][]) => {
    const tile = Object.assign(document.createElement('canvas'), { width: side, height: side })
    const c = tile.getContext('2d')!
    const fill = c.createRadialGradient(side / 2, side / 2, 0, side / 2, side / 2, side / 2)
    for (const [at, colour] of stops) fill.addColorStop(at, colour)
    c.fillStyle = fill
    c.fillRect(0, 0, side, side)
    return tile
  }
  function paint() {
    light = document.documentElement.dataset.theme === 'light'
    const colours = COLOURS[light ? 'light' : 'dark']
    // on a light page a wide halo only smudges, so a star is kept crisp there
    stamps = KINDS.map((kind) => WIDTHS.map((wide) => disc(Math.round(wide * ratio), [
      [0, light ? colours[kind] : '#ffffff'], [light ? 0.2 : 0.13, colours[kind]], [light ? 0.25 : 0.24, `${colours[kind]}${light ? '30' : '4d'}`], [light ? 0.5 : 1, `${colours[kind]}00`],
    ])))
    clouds = [['#ff7a45', light ? '22' : 'ff'], ['#5b74ff', light ? '22' : 'ff']].map(([colour, a]) => disc(128, [[0, `${colour}${a}`], [1, `${colour}00`]]))
  }
  const stamp = (kind: number, x: number, y: number, wanted: number) => {
    let i = 0
    while (i < WIDTHS.length - 1 && WIDTHS[i] < wanted) i++
    g.drawImage(stamps[kind][i], x - WIDTHS[i] / 2, y - WIDTHS[i] / 2, WIDTHS[i], WIDTHS[i])
  }

  function size() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    const was = narrow
    narrow = width < 900
    const sharp = Math.min(devicePixelRatio || 1, narrow ? 1.5 : 2)
    canvas.width = Math.round(width * sharp)
    canvas.height = Math.round(height * sharp)
    g.setTransform(sharp, 0, 0, sharp, 0, 0)
    if (sharp !== ratio) { ratio = sharp; paint() }
    if (narrow !== was || !dots[0].mark[0]) { arrange(); letters() }
  }

  // ---- drawing ----
  let mx = 0, my = 0, sx = 0, sy = 0, clock = 0, birth = still ? 1 : 0
  function draw(dt: number) {
    clock += dt
    birth = Math.min(1, birth + dt / 1.8)
    sx += (mx - sx) * Math.min(1, dt * 3)
    sy += (my - sy) * Math.min(1, dt * 3)
    const m = state.morph, a = ease(clamp(m))
    // the galaxy gathers itself as the page opens
    const unformed = Math.pow(1 - birth, 3)

    const unit = narrow ? Math.min(width * 0.31, height * 0.18) : Math.min(width * 0.22, height * 0.3)
    const toHome = view(clock * 0.06 + sx * 0.5 + unformed * 2.6, 0.92 + sy * 0.18, width * 0.5, height * 0.59, unit * (1 + unformed * 0.8))
    const columns = narrow
      ? [[0.26, 0.3], [0.26, 0.52], [0.26, 0.74]].map(([x, y]) => [width * x, height * y])
      : [1 / 6, 0.5, 5 / 6].map((x) => [width * x, height * 0.5])
    const ball = narrow ? Math.min(width * 0.3, height * 0.17) : Math.min(width * 0.19, height * 0.34)
    const mark = narrow ? [width * 0.5, height * 0.34, width * 0.3] : [width * 0.5, height * 0.39, Math.min(width * 0.21, height * 0.32)]
    const toBall = columns.map(([x, y], column) => view(clock * 0.22 + column, 0.3, x, y, ball))
    const toMark = view(sx * 0.5, sy * 0.3, mark[0], mark[1], mark[2])
    const wave: V = [0, 0, 0]

    g.clearRect(0, 0, width, height)
    g.globalCompositeOperation = light ? 'source-over' : 'lighter'
    g.globalAlpha = 1
    const colours = COLOURS[light ? 'light' : 'dark']
    const fade = 1 - a

    if (fade > 0.01) {
      for (const glow of glows) {
        const s = toHome(glow.at)
        const wide = glow.wide * s.depth * Math.min(width, height) * 0.34
        g.globalAlpha = (light ? 0.5 : glow.warm ? 0.2 : 0.075) * fade
        g.drawImage(clouds[glow.warm ? 0 : 1], s.x - wide / 2, s.y - wide / 2, wide, wide)
      }
      batches.forEach((batch, n) => {
        g.fillStyle = DUST[light ? 'light' : 'dark'][Math.floor(n / 3)]
        g.globalAlpha = ALPHAS[n % 3] * fade * (light ? 0.8 : 1)
        for (const grain of batch) {
          const s = toHome(grain.at)
          const wide = grain.size * s.depth * s.depth
          g.fillRect(s.x - wide / 2, s.y - wide / 2, wide, wide)
        }
      })
    }

    // the commits themselves
    for (let i = 0; i < total; i++) {
      const dot = dots[i]
      // each dot sets off a little after the one before, so a change flows across the sky
      const ai = ease(clamp((m - dot.delay * 0.35) / 0.65)), bi = ease(clamp((m - 1 - dot.delay * 0.35) / 0.65))
      let s = toHome(dot.home)
      let x = s.x, y = s.y, depth = s.depth
      if (ai > 0) {
        s = toBall[dot.kind](dot.group)
        x = mix(x, s.x, ai); y = mix(y, s.y, ai); depth = mix(depth, s.depth, ai)
      }
      if (bi > 0) {
        wave[0] = dot.mark[0]
        wave[1] = dot.mark[1]
        wave[2] = dot.mark[2] + (still ? 0 : Math.sin(clock * 1.4 + dot.mark[0] * 2.2) * 0.05)
        s = toMark(wave)
        x = mix(x, s.x, bi); y = mix(y, s.y, bi); depth = mix(depth, s.depth, bi)
      }
      px[i] = x
      py[i] = y
      pd[i] = depth
    }
    const scale = (narrow ? 6.2 : 8.6) * (1 + a * 0.15)
    g.globalAlpha = 1
    for (const i of order) stamp(dots[i].kind, px[i], py[i], dots[i].size * pd[i] * pd[i] * scale)

    // a few of the brightest stars catch the light, as they do through a lens
    for (let i = 5; i < total; i += 23) {
      const long = (narrow ? 4 : 6) * pd[i] * dots[i].size * (0.85 + (still ? 0 : Math.sin(clock * 1.7 + i) * 0.15))
      g.strokeStyle = colours[KINDS[dots[i].kind]]
      g.lineWidth = 1
      g.globalAlpha = light ? 0.5 : 0.65
      g.beginPath()
      g.moveTo(px[i] - long, py[i])
      g.lineTo(px[i] + long, py[i])
      g.moveTo(px[i], py[i] - long)
      g.lineTo(px[i], py[i] + long)
      g.stroke()
    }
    g.globalAlpha = 1
    g.globalCompositeOperation = 'source-over'
  }

  // ---- running: only while on screen and the tab is in front ----
  let request = 0, last = 0, seen = true, busy = 0
  const wake = () => (busy = performance.now() + 500)
  const tick = (now: number) => {
    request = requestAnimationFrame(tick)
    // full speed only while someone scrolls or points; the slow turning looks the same at half speed.
    // Phones always take half, to leave the rest to scrolling
    if ((narrow || (now > busy && birth === 1)) && last && now - last < 30) return
    draw(Math.min(0.05, (now - (last || now)) / 1000))
    last = now
  }
  const run = () => {
    cancelAnimationFrame(request)
    last = 0
    if (still) draw(0)
    else if (seen && !document.hidden) request = requestAnimationFrame(tick)
  }
  const redraw = () => { if (still) draw(0) }

  size()
  run()
  // the monogram is drawn again once the site's own typeface has arrived
  document.fonts?.ready.then(() => { letters(); redraw() })
  new ResizeObserver(() => { size(); redraw() }).observe(canvas)
  new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; run() }).observe(canvas)
  document.addEventListener('visibilitychange', run)
  addEventListener('theme-change', () => { paint(); redraw() })
  if (!still) {
    addEventListener('pointermove', (e) => { wake(); mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5 }, { passive: true })
    addEventListener('scroll', wake, { passive: true })
  }

  const field: Field = { state, redraw }
  announce(field)
  return field
}
