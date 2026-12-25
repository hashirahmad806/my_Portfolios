import { start, type Run } from './run'

/** The hero's current run. The hero script advances it; the 3D scene only reads it. */
export const hero: { run: Run } = { run: start() }
