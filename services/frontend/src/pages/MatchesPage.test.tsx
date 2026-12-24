import { screen, within } from '@testing-library/react'
import { db, seedGoal, seedMatch, seedPlayers } from '../mocks/db'
import { renderApp } from '../test/renderApp'

test('lista arată scorul și starea', async () => {
  const [a, b] = seedPlayers('Andrei', 'Ion')
  const open = seedMatch({ teamA: [a], teamB: [b] })
  seedGoal(open.id, a.id)
  seedMatch({ teamA: [a], teamB: [b], finished: true })
  renderApp('/')

  const [first, second] = await screen.findAllByRole('listitem')
  expect(within(first).getByRole('link')).toHaveAttribute('href', `/meciuri/${open.id}`)
  for (const text of ['Portocalii', '1-0', 'Albaștrii', 'În desfășurare']) {
    expect(within(first).getByText(text)).toBeVisible()
  }
  expect(within(second).getByText('Încheiat')).toBeVisible()
})

test('cel mai recent meci este primul', async () => {
  const base = { teamAName: 'A', teamBName: 'B' }
  db.createMatch({ ...base, location: 'Vechi', playedAt: '2026-12-01T18:00:00Z' })
  db.createMatch({ ...base, location: 'Nou', playedAt: '2026-12-20T18:00:00Z' })
  renderApp('/')
  const [first] = await screen.findAllByRole('listitem')
  expect(first).toHaveTextContent('Nou')
})

test('listă goală', async () => {
  renderApp('/')
  expect(await screen.findByText('Nu există meciuri. Creează primul meci.')).toBeVisible()
  expect(screen.getByRole('link', { name: 'Meci nou' })).toHaveAttribute('href', '/meciuri/nou')
})
