import { Color, Group, Mesh, MeshStandardMaterial, type Material, type MeshStandardMaterialParameters } from 'three'

export const SIGNAL = 0xff5a2c

/** The colours of the 3D scene, one set for each page theme. */
export const TONES = {
  dark: { fog: 0x090b0e, floor: 0x6c7682, base: 0x222832, rail: 0x59616c, idle: 0x525c6a, done: 0xd9ddd6, metalness: 0.55, floorAlpha: 1 },
  light: { fog: 0xf3f5f9, floor: 0x6b76a0, base: 0xe3e7f2, rail: 0x8e97b4, idle: 0xc5cbe0, done: 0x7482b8, metalness: 0.12, floorAlpha: 0.45 },
}
export type Tone = (typeof TONES)['dark']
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
