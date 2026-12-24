import { screen, within } from '@testing-library/react'
import { db, seedGoal, seedMatch, seedPlayers, seedRatings } from '../mocks/db'
import { renderApp } from '../test/renderApp'

const rows = async () => {
  const table = await screen.findByRole('table')
  return within(table)
    .getAllByRole('row')
    .slice(1)
    .map((row) => within(row).getAllByRole('cell').map((cell) => cell.textContent))
}

test('ordonează după medie, apoi goluri, apoi nume', async () => {
  const [andrei, zeno, mihai, ion, paul] = seedPlayers('Andrei', 'Zeno', 'Mihai', 'Ion', 'Paul')
  const match = seedMatch({ teamA: [andrei, zeno, mihai], teamB: [ion, paul] })
  seedGoal(match.id, mihai.id)
  db.finishMatch(match.id)
  seedRatings(match.id, paul.id, { [andrei.id]: 7, [zeno.id]: 7, [mihai.id]: 7, [ion.id]: 9 })
  seedRatings(match.id, andrei.id, { [ion.id]: 8 })
  renderApp(`/meciuri/${match.id}/rezultate`)

  expect(await rows()).toEqual([
    ['Ion, Albaștrii', '0', '8,5', '2'],
    ['Mihai, Portocalii', '1', '7,0', '1'],
    ['Andrei, Portocalii', '0', '7,0', '1'],
    ['Zeno, Portocalii', '0', '7,0', '1'],
    ['Paul, Albaștrii', '0', 'fără note', '0'],
  ])
})

test('Man of the Match', async () => {
  const [a, b] = seedPlayers('Mihai', 'Ion')
  const match = seedMatch({ teamA: [a], teamB: [b] })
  seedGoal(match.id, a.id)
  seedGoal(match.id, a.id)
  db.finishMatch(match.id)
  seedRatings(match.id, b.id, { [a.id]: 9 })
  renderApp(`/meciuri/${match.id}/rezultate`)
  const best = await screen.findByRole('region', { name: 'Man of the Match' })
  expect(within(best).getByText('Mihai')).toBeVisible()
  expect(within(best).getByText('Media 9,0 și 2 goluri')).toBeVisible()
  expect(within(best).queryByText('Ion')).toBeNull()
})

test('egalitate', async () => {
  const [a, b, c] = seedPlayers('Mihai', 'Andrei', 'Ion')
  const match = seedMatch({ teamA: [a, b], teamB: [c], finished: true })
  seedRatings(match.id, c.id, { [a.id]: 9, [b.id]: 9 })
  renderApp(`/meciuri/${match.id}/rezultate`)
  const best = await screen.findByRole('region', { name: 'Man of the Match' })
  expect(within(best).getByText('Mihai')).toBeVisible()
  expect(within(best).getByText('Andrei')).toBeVisible()
})

test('fără note', async () => {
  const [a, b] = seedPlayers('Mihai', 'Ion')
  const match = seedMatch({ teamA: [a], teamB: [b], finished: true })
  renderApp(`/meciuri/${match.id}/rezultate`)
  expect(await screen.findByText('Nu există note încă.')).toBeVisible()
  expect(screen.getByRole('link', { name: 'Dă note' })).toHaveAttribute(
    'href',
    `/meciuri/${match.id}/note`,
  )
  expect(screen.queryByRole('region', { name: 'Man of the Match' })).toBeNull()
})

test('meci deschis', async () => {
  const [a, b] = seedPlayers('Mihai', 'Ion')
  const match = seedMatch({ teamA: [a], teamB: [b] })
  renderApp(`/meciuri/${match.id}/rezultate`)
  expect(await screen.findByText('Rezultatele apar după încheierea meciului.')).toBeVisible()
  expect(screen.getByRole('link', { name: 'Înapoi la meci' })).toHaveAttribute(
    'href',
    `/meciuri/${match.id}`,
  )
})
