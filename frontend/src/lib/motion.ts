/** A choice the visitor made wins over the system setting.
 *  Also printed into <head> as source, so it must not use anything outside itself. */
export function motionOn(stored: string | null, systemReduced: boolean): boolean {
  if (stored === 'on') return true
  if (stored === 'off') return false
  return !systemReduced
}
