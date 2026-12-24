import { screen, within } from '@testing-library/react'
import { seedGoal, seedMatch, seedPlayers } from '../mocks/db'
import { server } from '../mocks/server'
import { renderApp } from '../test/renderApp'

test('terenul arată scorul și ambele echipe', async () => {
  const [a, b] = seedPlayers('Andrei', 'Ion')
  const match = seedMatch({ teamA: [a], teamB: [b] })
  seedGoal(match.id, a.id)
  seedGoal(match.id, a.id)
  seedGoal(match.id, b.id)
  renderApp(`/meciuri/${match.id}`)

  expect(await screen.findByText('Portocalii 2, Albaștrii 1')).toBeInTheDocument()
  const teamA = screen.getByRole('region', { name: 'Portocalii' })
  const teamB = screen.getByRole('region', { name: 'Albaștrii' })
  expect(within(teamA).getByText('Andrei')).toBeVisible()
  expect(within(teamA).queryByText('Ion')).toBeNull()
  expect(within(teamB).getByText('Ion')).toBeVisible()
})

test('meci fără echipe', async () => {
  seedPlayers('Andrei')
  const match = seedMatch()
  renderApp(`/meciuri/${match.id}`)
  expect(
    await screen.findByText('Împarte jucătorii în echipe ca să începi meciul.'),
  ).toBeVisible()
  expect(await screen.findByRole('group', { name: 'Andrei' })).toBeVisible()
})

test.each([
  ['/meciuri/999', 1],
  ['/meciuri/abc', 0],
])('meci inexistent: %s', async (path, expectedRequests) => {
  let requests = 0
  const count = () => void requests++
  server.events.on('request:start', count)
  renderApp(path)
  expect(await screen.findByText('Meciul nu există.')).toBeVisible()
  expect(screen.getByRole('link', { name: 'Înapoi la meciuri' })).toBeVisible()
  expect(requests).toBe(expectedRequests)
  server.events.removeListener('request:start', count)
})
