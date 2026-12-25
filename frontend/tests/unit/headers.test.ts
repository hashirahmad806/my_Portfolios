import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'

describe('deployment', () => {
  it('sends the security headers', () => {
    const { headers } = JSON.parse(readFileSync(new URL('../../vercel.json', import.meta.url), 'utf8'))
    expect(headers).toEqual([{ source: '/(.*)', headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'X-XSS-Protection', value: '1; mode=block' },
    ] }])
  })
})
