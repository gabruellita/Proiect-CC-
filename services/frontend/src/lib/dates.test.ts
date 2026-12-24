import { formatMatchDate, localInputToIso, toLocalInput } from './dates'

test('ora locală se trimite în UTC și se afișează la fel', () => {
  expect(localInputToIso('2026-12-24T20:00')).toBe('2026-12-24T18:00:00.000Z')
  expect(toLocalInput(new Date('2026-12-24T18:00:00Z'))).toBe('2026-12-24T20:00')
  expect(formatMatchDate('2026-12-24T18:00:00Z')).toContain('20:00')
})
