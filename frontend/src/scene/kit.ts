import { Color, Group, Mesh, MeshStandardMaterial, type Material, type MeshStandardMaterialParameters } from 'three'

export const SIGNAL = 0xff5a2c
export const clamp = (v: number) => Math.min(1, Math.max(0, v))
export const ease = (v: number) => v * v * (3 - 2 * v)

export const metal = (color: number, extra: MeshStandardMaterialParameters = {}) =>
  new MeshStandardMaterial({ color: new Color(color), metalness: 0.55, roughness: 0.32, transparent: true, ...extra })

export const hot = () => metal(SIGNAL, { metalness: 0.25, emissive: new Color(SIGNAL), emissiveIntensity: 0.45 })

/** Fade a whole group, and stop drawing it once it is invisible. */
export function fade(group: Group, alpha: number) {
  group.visible = alpha > 0.01
  group.traverse((o) => {
    const material = (o as Mesh).material as Material | undefined
    if (material) material.opacity = alpha
  })
}
