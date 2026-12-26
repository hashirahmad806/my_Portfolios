import { describe, expect, it } from 'vitest'
import { nextDays, requestText, showTime } from '../../src/lib/booking'

// Sunday 27 December 2026, 10:00 in Pakistan
const now = new Date('2026-12-27T05:00:00Z')

describe('booking', () => {
  it('lists seven days from today in Pakistan, with Sunday off', () => {
    const days = nextDays(now)
    expect(days.map((d) => d.date)).toEqual(['2026-12-27', '2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02'])
    expect(days[0].slots).toEqual([])
    expect(days[1].slots.map((s) => s.toISOString())).toEqual(['2026-12-28T12:00:00.000Z', '2026-12-28T13:00:00.000Z', '2026-12-28T14:00:00.000Z', '2026-12-28T15:00:00.000Z'])
  })
  it('uses the Pakistan date, not the visitor’s or UTC', () => {
    expect(nextDays(new Date('2026-12-27T20:00:00Z'))[0].date).toBe('2026-12-28')
  })
  it('hides times that are less than two hours away', () => {
    expect(nextDays(new Date('2026-12-28T11:30:00Z'))[0].slots).toHaveLength(2)
  })
  it('writes the request in both time zones', () => {
    const slot = new Date('2026-12-28T12:00:00Z')
    expect(showTime(slot, 'Asia/Karachi')).toBe('5:00 PM')
    const text = requestText(slot, 'Europe/London')
    expect(text).toContain('Monday 28 December, 5:00 PM (Pakistan time)')
    expect(text).toContain('12:00 PM (Europe/London)')
    expect(requestText(slot, 'Asia/Karachi')).not.toContain('My time')
  })
})
