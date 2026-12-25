import {
  ACESFilmicToneMapping, BufferAttribute, BufferGeometry, DirectionalLight, Fog, HemisphereLight, type Material, type Mesh,
  PerspectiveCamera, PointLight, Points, PointsMaterial, Scene, WebGLRenderer,
} from 'three'
import { hero as heroStore } from '../lib/hero-run'
import { trace as traceStore } from '../lib/trace-state'
import { SIGNAL, clamp, ease } from './kit'
import * as heroPart from './hero'
import * as tracePart from './trace'

/** Draws the page's one scene behind the content. Returns a function that removes it. */
export async function mountScene(canvas: HTMLCanvasElement, { still, small }: { still: boolean; small: boolean }): Promise<() => void> {
  // set up in slices, so taps and scrolling are answered in between
  const breathe = () => new Promise<void>((resolve) => setTimeout(resolve, 0))
  await breathe()
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.toneMapping = ACESFilmicToneMapping
  await breathe()
  const scene = new Scene()
  const camera = new PerspectiveCamera(38, 1, 0.1, 140)
  const fog = new Fog(0x090b0e, 18, 40)
  scene.fog = fog
  scene.add(new HemisphereLight(0xdfe6f0, 0x0b0d10, 1.3))
  const key = new DirectionalLight(0xffffff, 2.6)
  key.position.set(5, 7, 8)
  const rim = new DirectionalLight(0x8fa8ff, 1.4)
  rim.position.set(-8, 2, -4)
  const warm = new PointLight(SIGNAL, 40, 14)
  scene.add(key, rim, warm)

  await breathe()
  const diagram = heroPart.create(scene, document.querySelector<HTMLElement>('#tags')!)
  const line = tracePart.create(scene)

  // a quiet wave floor
  const side = small ? 36 : 70
  const positions = new Float32Array(side * side * 3)
  for (let i = 0; i < side * side; i++) positions.set([((i % side) - side / 2) * 0.6, -3.4, (Math.floor(i / side) - side / 2) * 0.6], i * 3)
  const floorGeometry = new BufferGeometry().setAttribute('position', new BufferAttribute(positions, 3))
  const floorMaterial = new PointsMaterial({ color: 0x6c7682, size: 0.04, transparent: true, opacity: 0.2 })
  scene.add(new Points(floorGeometry, floorMaterial))

  const view = document.querySelector<HTMLElement>('#view')!
  const traceSection = document.querySelector<HTMLElement>('#trace')!
  const contact = document.querySelector<HTMLElement>('#contact')!

  let mx = 0, my = 0, smooth = scrollY, frameId = 0, reported = 0, drawn = 0
  const size = () => {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
    renderer.setSize(innerWidth, innerHeight, false)
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
  }

  function draw(ms: number) {
    frameId = 0
    // phones draw at 30 frames a second, to leave time for touch and save battery
    if (small && !still && ms - drawn < 30) {
      frameId = requestAnimationFrame(draw)
      return
    }
    drawn = ms
    const t = still ? 0 : ms * 0.001
    const h = innerHeight
    smooth = still ? scrollY : smooth + (scrollY - smooth) * 0.09

    const split = ease(clamp((smooth - (traceSection.offsetTop - h * 0.6)) / (h * 0.5)))
    const leave = ease(clamp((smooth - (traceSection.offsetTop + traceSection.offsetHeight - h)) / (h * 0.7)))
    const back = ease(clamp((smooth - (contact.offsetTop - h)) / h))
    // an unpinned trace is ordinary page text, so no stations are drawn behind it
    const show = !traceStore.pinned ? 0 : split * (1 - leave)

    const far = Math.max(14, 22 / camera.aspect)
    const unit = (2 * Math.tan((19 * Math.PI) / 180) * far) / h
    fog.near = far + 4 // keep fog behind the subject on narrow screens
    fog.far = far + 26
    const orbit = (traceStore.p - 0.5) * 0.5 * show
    camera.position.set(Math.sin(orbit) * far + mx * 1.2, 2.4 * show - my * 0.8, Math.cos(orbit) * far)
    camera.lookAt(0, -0.2 * show, 0)

    diagram.update({ run: heroStore.run, t, alpha: 1 - split, mx, my, rect: view.getBoundingClientRect(), unit, camera })
    line.update({ show, split, t, light: warm, token: traceStore.token, stage: traceStore.stage, approved: traceStore.approved })

    if (!still) {
      for (let i = 0; i < side * side; i++) {
        positions[i * 3 + 1] = -3.4 + Math.sin(positions[i * 3] * 0.45 + t * 0.8 + smooth * 0.002) * 0.3 + Math.cos(positions[i * 3 + 2] * 0.4 + t * 0.6) * 0.3
      }
      floorGeometry.attributes.position.needsUpdate = true
    }
    // brighter behind the introduction, which has no other 3D
    floorMaterial.opacity = 0.18 + 0.3 * (1 - clamp(smooth / h)) + 0.2 * leave * (1 - back)

    renderer.render(scene, camera)
    document.documentElement.classList.add('gl')
    if (ms - reported > 500) {
      reported = ms
      dispatchEvent(new CustomEvent('scene-stats', { detail: { calls: renderer.info.render.calls } }))
    }
    if (!still && !document.hidden) frameId = requestAnimationFrame(draw)
  }

  const request = () => { if (!frameId) frameId = requestAnimationFrame(draw) }
  const resize = () => { size(); request() }
  const point = (e: PointerEvent) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5 }
  const lost = () => document.documentElement.classList.remove('gl') // show the drawing again

  addEventListener('resize', resize)
  addEventListener('scroll', request, { passive: true })
  document.addEventListener('visibilitychange', request)
  if (still) document.addEventListener('click', request)
  else addEventListener('pointermove', point, { passive: true })
  canvas.addEventListener('webglcontextlost', lost)
  canvas.addEventListener('webglcontextrestored', request)
  size()
  // shaders compile off the main thread where the browser allows it
  await renderer.compileAsync(scene, camera)
  request()

  return () => {
    cancelAnimationFrame(frameId)
    removeEventListener('resize', resize)
    removeEventListener('scroll', request)
    removeEventListener('pointermove', point)
    document.removeEventListener('visibilitychange', request)
    document.removeEventListener('click', request)
    canvas.removeEventListener('webglcontextlost', lost)
    canvas.removeEventListener('webglcontextrestored', request)
    diagram.dispose()
    line.dispose()
    scene.traverse((o) => {
      const mesh = o as Mesh
      mesh.geometry?.dispose()
      ;(mesh.material as Material | undefined)?.dispose()
    })
    renderer.dispose()
    lost()
  }
}
