/** „1 gol”, „3 goluri”, „20 de goluri”. */
export function formatGoals(count: number): string {
  if (count === 1) return '1 gol'
  const rest = count % 100
  const needsDe = count >= 20 && (rest === 0 || rest >= 20)
  return `${count} ${needsDe ? 'de ' : ''}goluri`
}
