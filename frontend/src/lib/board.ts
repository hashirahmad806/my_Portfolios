import type { Run } from './agent'

/** The agent's current run. The agent section writes it; the 3D board only reads it. */
export const board: { run?: Run; xray: boolean } = { xray: false }
