/** Dark unless the visitor chose light.
 *  Also printed into <head> as source, so it must not use anything outside itself. */
export function themeOf(stored: string | null): 'light' | 'dark' {
  return stored === 'light' ? 'light' : 'dark'
}
