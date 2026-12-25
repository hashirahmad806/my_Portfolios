import {
  BoxGeometry, BufferGeometry, EdgesGeometry, GridHelper, Group, Line, LineBasicMaterial, LineSegments,
  Mesh, SphereGeometry, TorusGeometry, Vector3, type Material, type PerspectiveCamera, type Scene,
} from 'three'
import type { Run } from '../lib/run'
import { clamp, fade, hot, metal } from './kit'

const NODE = {
  input: [-4, 0, 'input · Excel'],
  validate: [-2, 0, 'validate'],
  agent: [0, 0, 'agent · draft'],
  approve: [2.2, 0, 'human approval'],
  act: [4.4, 0, 'send'],
  memory: [0, -2.5, 'memory'],
  log: [2.2, 2.5, 'record'],
} as const
type Name = keyof typeof NODE
const PATH: Name[] = ['input', 'validate', 'agent', 'approve', 'act']
const LINKS: [Name, Name][] = [['input', 'validate'], ['validate', 'agent'], ['agent', 'approve'], ['approve', 'act'], ['agent', 'memory'], ['approve', 'log']]

const at = (name: Name, y = 0.34) => new Vector3(NODE[name][0], y, NODE[name][1])

export type HeroState = {
  run: Run; t: number; alpha: number; mx: number; my: number
  /** the frame the diagram sits in, and world units per screen pixel */
  rect: DOMRect; unit: number; camera: PerspectiveCamera
}

export function create(scene: Scene, tagLayer: HTMLElement) {
  const graph = new Group()
  scene.add(graph)

  const nodes = (Object.keys(NODE) as Name[]).map((name) => {
    const gate = name === 'approve'
    const big = name === 'agent'
    const geometry = new BoxGeometry(big ? 1.5 : 1.15, big ? 0.75 : 0.42, big ? 1.5 : 1.15)
    const box = new Mesh(geometry, gate ? hot() : metal(big ? 0x3b4554 : 0x252c36))
    box.add(new LineSegments(new EdgesGeometry(geometry), new LineBasicMaterial({ color: gate ? 0xffb29c : 0x8b95a3, transparent: true })))
    box.position.copy(at(name, 0))
    graph.add(box)
    const tag = document.createElement('span')
    tag.textContent = NODE[name][2]
    if (gate) tag.className = 'gate'
    tagLayer.append(tag)
    return { name, tag, height: big ? 0.75 : 0.42 }
  })

  for (const [a, b] of LINKS) {
    graph.add(new Line(new BufferGeometry().setFromPoints([at(a, 0), at(b, 0)]), new LineBasicMaterial({ color: 0x56606d, transparent: true })))
  }
  const plane = new GridHelper(8, 16, 0x2c333d, 0x1b2027)
  plane.position.y = -0.45
  ;(plane.material as Material).transparent = true
  graph.add(plane)

  const dot = (radius: number) => {
    const mesh = new Mesh(new SphereGeometry(radius, 20, 20), hot())
    graph.add(mesh)
    return mesh
  }
  const job = dot(0.19)
  const toMemory = dot(0.09)
  const toLog = dot(0.09)
  const halo = new Mesh(new TorusGeometry(1.05, 0.02, 8, 80), hot())
  halo.rotation.x = Math.PI / 2
  halo.position.copy(at('approve', -0.2))
  graph.add(halo)

  const point = new Vector3()

  function update({ run, t, alpha, mx, my, rect, unit, camera }: HeroState) {
    fade(graph, alpha)
    graph.position.set((rect.left + rect.width / 2 - innerWidth / 2) * unit, -(rect.top + rect.height / 2 - innerHeight / 2) * unit, 0)
    graph.scale.setScalar(Math.min((rect.width * unit) / 10.2, (rect.height * unit) / 5.6))
    graph.rotation.set(0.7 + my * 0.12, -0.3 + mx * 0.22, 0)

    const i = Math.min(3, Math.floor(run.u))
    job.position.lerpVectors(at(PATH[i]), at(PATH[i + 1]), Math.min(1, run.u - i))
    job.position.y = run.phase === 'wait' ? 0.6 + Math.sin(t * 4) * 0.07 : 0.45
    toMemory.position.lerpVectors(at('agent'), at('memory'), (Math.sin(t * 1.4) + 1) / 2)
    toLog.visible = run.phase === 'send'
    toLog.position.lerpVectors(at('approve'), at('log'), clamp(run.u - 3))
    halo.scale.setScalar(run.phase === 'wait' ? 1 + Math.sin(t * 4) * 0.08 : 0.85)

    camera.updateMatrixWorld()
    graph.updateMatrixWorld()
    const visible = alpha > 0.6 && rect.bottom > 90 ? String(alpha) : '0'
    for (const node of nodes) {
      point.copy(at(node.name, node.height / 2 + 0.5)).applyMatrix4(graph.matrixWorld).project(camera)
      node.tag.style.opacity = visible
      node.tag.style.transform = `translate(-50%,-50%) translate(${((point.x + 1) / 2) * innerWidth}px,${((1 - point.y) / 2) * innerHeight}px)`
    }
  }

  return { update, dispose: () => tagLayer.replaceChildren() }
}
