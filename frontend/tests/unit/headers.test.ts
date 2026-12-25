import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'

describe('deployment', () => {
  it('keeps the security headers the current site sends', () => {
    const read = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8')).headers
    expect(read('../../vercel.json')).toEqual(read('../../../frontend/vercel.json'))
  })
})
