/** Valoarea pentru un câmp datetime-local, în ora calculatorului. */
export function toLocalInput(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0')
  const day = [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('-')
  return `${day}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

/** Transformă valoarea locală din câmp în ISO 8601 UTC, cum cere API-ul. */
export function localInputToIso(value: string): string {
  return new Date(value).toISOString()
}

const matchDate = new Intl.DateTimeFormat('ro-RO', { dateStyle: 'long', timeStyle: 'short' })

export function formatMatchDate(iso: string): string {
  return matchDate.format(new Date(iso))
}
