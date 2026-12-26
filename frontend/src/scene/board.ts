import {
  BoxGeometry, Color, ConeGeometry, CylinderGeometry, Group, Mesh, OctahedronGeometry, SphereGeometry, TorusGeometry,
  type MeshStandardMaterial, type PointLight, type Scene,
} from 'three'
import { stage, type Run } from '../lib/agent'
import { SIGNAL, clamp, ease, fade, hot, metal, type Tone } from './kit'

const X = [-6, -3, 0, 3, 6]
const SHAPES = [
  () => new TorusGeometry(0.55, 0.17, 20, 48),
  () => new BoxGeometry(0.85, 1.1, 0.16),
  () => new OctahedronGeometry(0.7),
  () => new ConeGeometry(0.55, 1.05, 4),
  () => new CylinderGeometry(0.6, 0.6, 0.75, 40),
]
/** how far along the rail the token may be before a person approves: just short of the gate */
const BEFORE_GATE = 0.56

export type BoardState = {
  run?: Run; xray: boolean; t: number; mx: number; my: number
  /** the frame the board sits in, and world units per screen pixel */
  rect: DOMRect; unit: number; light: PointLight; tone: Tone
}

export function create(scene: Scene) {
  const line = new Group()
  scene.add(line)

  const stations = X.map((x, i) => {
    const group = new Group()
    group.position.x = x
    const base = new Mesh(new CylinderGeometry(1.1, 1.22, 0.24, 56), metal(0x222832))
    base.position.y = -1.15
    const ring = new Mesh(new TorusGeometry(1.13, 0.022, 8, 90), metal(0x59616c, { emissive: new Color(SIGNAL), emissiveIntensity: 0 }))
    ring.rotation.x = Math.PI / 2
    ring.position.y = -1.01
    const shape = new Mesh(SHAPES[i](), metal(0x525c6a, { flatShading: i === 2 || i === 3 }))
    if (i === 3) shape.rotation.z = -Math.PI / 2
    group.add(base, ring, shape)
    line.add(group)
    return { group, base, shape, ring, meshes: [base, shape] }
  })

  const rail = new Mesh(new BoxGeometry(12, 0.04, 0.04), metal(0x59616c))
  rail.position.y = -1.01
  const gate = new Group()
  gate.position.set(1.5, 0, 0)
  for (const y of [-0.55, 0, 0.55]) {
    const bar = new Mesh(new BoxGeometry(0.11, 0.18, 2.1), hot())
    bar.position.y = y
    gate.add(bar)
  }
  const token = new Mesh(new SphereGeometry(0.21, 28, 28), hot())
  line.add(rail, gate, token)

  let lift = 0
  let at = 0

  function update({ run, xray, t, mx, my, rect, unit, light, tone }: BoardState) {
    const seen = rect.height > 0 && rect.bottom > 0 && rect.top < innerHeight
    fade(line, seen ? 1 : 0)
    if (!seen) return
    line.position.set((rect.left + rect.width / 2 - innerWidth / 2) * unit, -(rect.top + rect.height / 2 - innerHeight / 2) * unit, 0)
    line.scale.setScalar(Math.min((rect.width * unit) / 15.5, (rect.height * unit) / 4.6))
    // how far the frame has scrolled into view; with motion off it is simply there
    const enter = t ? clamp((innerHeight - rect.top) / (innerHeight * 0.8)) : 1
    const turn = t ? (0.5 - (rect.top + rect.height / 2) / innerHeight) * 0.55 : 0
    line.rotation.set(0.42 + my * 0.1, mx * 0.16 + turn, 0)

    // before anything is chosen, scrolling walks the token up to the gate as a preview
    const now = run ? stage(run) : t ? Math.round(Math.min(enter, BEFORE_GATE) * 4) : -1
    const approved = run?.phase === 'sending' || run?.phase === 'sent'
    const goal = !run ? (t ? Math.min(enter, BEFORE_GATE) : 0) : run.phase === 'sent' ? 1 : run.phase === 'sending' ? 0.75 : Math.min(run.u / 4, BEFORE_GATE)
    at += (goal - at) * (t ? 0.12 : 1)
    token.position.set(-6 + 12 * at, -0.78, 0)
    lift += ((approved ? 1 : 0) - lift) * (t ? 0.08 : 1)
    gate.position.y = lift * 2.6
    for (const bar of gate.children) ((bar as Mesh).material as MeshStandardMaterial).opacity = 1 - lift * 0.8
    for (const part of [rail, ...stations.map((s) => s.ring)]) (part.material as MeshStandardMaterial).color.set(tone.rail)
    stations.forEach(({ group, base, shape, ring, meshes }, i) => {
      group.position.y = (1 - ease(clamp(enter * 1.7 - i * 0.16))) * (2.2 + i * 0.5)
      ;(base.material as MeshStandardMaterial).color.set(tone.base)
      for (const mesh of meshes) (mesh.material as MeshStandardMaterial).metalness = tone.metalness
      const here = i === now
      for (const mesh of meshes) (mesh.material as MeshStandardMaterial).wireframe = xray
      ;(ring.material as MeshStandardMaterial).emissiveIntensity = here ? 1.6 : i < now ? 0.6 : 0
      ;(shape.material as MeshStandardMaterial).color.set(here ? SIGNAL : i < now ? tone.done : tone.idle)
      shape.position.y = here ? 0.2 + Math.sin(t * 2) * 0.08 : 0
      shape.rotation.y = here ? t * 1.1 : t * 0.15 + i * 0.5
    })
    light.position.set(line.position.x + token.position.x * line.scale.x, line.position.y + 1.2, 2.5)
  }

  return { update }
}
