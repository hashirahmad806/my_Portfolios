import { describe, it, expect } from 'vitest'
import { progress } from '../../src/lib/scroll'
import { motionOn } from '../../src/lib/motion'

describe('progress', () => {
  it('clamps', () => {
    expect(progress(0, 100, 500, 100)).toBe(0)
    expect(progress(300, 100, 500, 100)).toBe(0.5)
    expect(progress(999, 100, 500, 100)).toBe(1)
  })
  it('avoids divide by zero for short sections', () => {
    expect(progress(200, 100, 100, 100)).toBe(1)
    expect(progress(50, 100, 80, 100)).toBe(0)
  })
})

describe('motionOn', () => {
  it('lets the stored choice beat the system', () => {
    expect(motionOn('on', true)).toBe(true)
    expect(motionOn('off', false)).toBe(false)
  })
  it('otherwise follows the system', () => {
    expect(motionOn(null, true)).toBe(false)
    expect(motionOn(null, false)).toBe(true)
  })
})
