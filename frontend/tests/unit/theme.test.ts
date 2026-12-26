import { describe, it, expect } from 'vitest'
import { themeOf } from '../../src/lib/theme'

describe('theme', () => {
  it('is dark unless the visitor chose light', () => {
    expect(themeOf(null)).toBe('dark')
    expect(themeOf('light')).toBe('light')
    expect(themeOf('dark')).toBe('dark')
    expect(themeOf('nonsense')).toBe('dark')
  })
})
