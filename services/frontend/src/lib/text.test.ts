import { formatGoals } from './text'

test.each([
  [0, '0 goluri'],
  [1, '1 gol'],
  [3, '3 goluri'],
  [20, '20 de goluri'],
  [101, '101 goluri'],
])('%i se citește „%s”', (count, text) => expect(formatGoals(count)).toBe(text))
