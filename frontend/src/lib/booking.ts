/** When calls can be asked for, in Pakistan time. Change these to your own hours. */
export const HOURS = {
  days: [1, 2, 3, 4, 5, 6], // Monday to Saturday (0 is Sunday)
  times: [17, 18, 19, 20],
  minutes: 30,
}

export const HOME_ZONE = 'Asia/Karachi'
const OFFSET = 5 // Pakistan is UTC+5 all year
const NOTICE = 2 * 3600_000

export type Day = { date: string; weekday: string; day: number; slots: Date[] }

const format = (at: Date, zone: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-US', { timeZone: zone, ...options }).format(at)

export const showTime = (at: Date, zone: string) => format(at, zone, { hour: 'numeric', minute: '2-digit' }).replace(/\s/g, ' ')
export const showWeekday = (at: Date, zone: string) => format(at, zone, { weekday: 'long' })

export function nextDays(now: Date, count = 7): Day[] {
  const local = new Date(now.getTime() + OFFSET * 3600_000)
  return Array.from({ length: count }, (_, i) => {
    const date = new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() + i))
    const slots = HOURS.days.includes(date.getUTCDay())
      ? HOURS.times.map((hour) => new Date(date.getTime() + (hour - OFFSET) * 3600_000)).filter((slot) => slot.getTime() - now.getTime() >= NOTICE)
      : []
    return { date: date.toISOString().slice(0, 10), weekday: showWeekday(date, 'UTC'), day: date.getUTCDate(), slots }
  })
}

export function requestText(slot: Date, zone: string): string {
  const date = `${showWeekday(slot, HOME_ZONE)} ${format(slot, HOME_ZONE, { day: 'numeric' })} ${format(slot, HOME_ZONE, { month: 'long' })}`
  const theirs = zone === HOME_ZONE ? '' : `\nMy time: ${showWeekday(slot, zone)} ${showTime(slot, zone)} (${zone})`
  return `Hi Hashir, I'd like a ${HOURS.minutes}-minute call on ${date}, ${showTime(slot, HOME_ZONE)} (Pakistan time).${theirs}\n\nIt's about: `
}
