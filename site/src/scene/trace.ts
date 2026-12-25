import {
  BoxGeometry, ConeGeometry, CylinderGeometry, Group, Mesh, OctahedronGeometry, SphereGeometry, TorusGeometry,
  Color, type MeshStandardMaterial, type PointLight, type Scene,
} from 'three'
import { SIGNAL, fade, hot, metal } from './kit'

const X = [-6, -3, 0, 3, 6]
const SHAPES = [
  () => new TorusGeometry(0.55, 0.17, 20, 48),
  () => new BoxGeometry(0.85, 1.1, 0.16),
  () => new OctahedronGeometry(0.7),
  () => new ConeGeometry(0.55, 1.05, 4),
  () => new CylinderGeometry(0.6, 0.6, 0.75, 40),
]

export type TraceState = { show: number; split: number; token: number; stage: number; approved: boolean; t: number; light: PointLight }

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
    return { group, shape, ring }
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

  function update(state: TraceState) {
    const { show, split, stage, approved, t, light } = state
    fade(line, show)
    token.position.set(-6 + 12 * state.token, -0.78, 0)
    lift += ((approved ? 1 : 0) - lift) * 0.08
    gate.position.y = lift * 3
    for (const bar of gate.children) ((bar as Mesh).material as MeshStandardMaterial).opacity = show * (1 - lift * 0.8)
    stations.forEach(({ group, shape, ring }, i) => {
      const here = i === stage
      group.position.y = (1 - split) * (2 + i * 0.7)
      ;(ring.material as MeshStandardMaterial).emissiveIntensity = here ? 1.6 : i < stage ? 0.6 : 0
      ;(shape.material as MeshStandardMaterial).color.set(here ? SIGNAL : i < stage ? 0xd9ddd6 : 0x525c6a)
      shape.position.y = here ? 0.2 + Math.sin(t * 2) * 0.08 : 0
      shape.rotation.y = here ? t * 1.1 : t * 0.15 + i * 0.5
    })
    light.position.set(show > 0.3 ? token.position.x : 5, 1.2, 2.5)
  }

  return { update, dispose: () => {} }
}
