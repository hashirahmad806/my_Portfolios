const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** "2026-06-18" or "2026-06" -> "Jun 2026"; a bare year stays as it is. */
export function monthYear(date: string): string {
  const [year, month] = date.split('-')
  return month ? `${MONTHS[Number(month) - 1]} ${year}` : year
}

/** "2026-06-18" -> "18 Jun 2026". */
export function fullDate(date: string): string {
  const day = Number(date.slice(8, 10))
  return day ? `${day} ${monthYear(date.slice(0, 10))}` : monthYear(date)
}
