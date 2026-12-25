export const clamp = (v: number) => Math.min(1, Math.max(0, v))

/** How far through a pinned section the page is, from 0 to 1. */
export function progress(scrollY: number, top: number, height: number, viewport: number): number {
  const distance = height - viewport
  if (distance <= 0) return scrollY >= top ? 1 : 0
  return clamp((scrollY - top) / distance)
}
