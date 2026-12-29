/** Las fechas viajan como texto "AAAA-MM-DD" (sin horas ni zonas horarias). */
export const toISO = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

export const fromISO = (iso: string) => {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)

export const shortDate = (iso: string) => fromISO(iso).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' })

export const today = () => toISO(new Date())

/** La fecha de hace `days` días. */
export const daysAgo = (days: number) => toISO(addDays(new Date(), -days))
