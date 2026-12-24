import { act, screen, within } from '@testing-library/react'
import { keys } from '../api/queries'
import { db, seedGoal, seedMatch, seedPlayers } from '../mocks/db'
import { renderApp } from '../test/renderApp'

const choice = async (player: string, option: string) =>
  within(await screen.findByRole('group', { name: player })).getByRole('radio', { name: option })

test('salvează echipele', async () => {
  const [a, b] = seedPlayers('Andrei', 'Ion', 'Vlad')
  const match = seedMatch()
  const { user } = renderApp(`/meciuri/${match.id}`)

  await user.click(await choice('Andrei', 'Portocalii'))
  await user.click(await choice('Ion', 'Albaștrii'))
  expect(await choice('Vlad', 'Nu joacă')).toBeChecked()
  await user.click(screen.getByRole('button', { name: 'Salvează echipele' }))

  const teamA = await screen.findByRole('region', { name: 'Portocalii' })
  expect(within(teamA).getByText('Andrei')).toBeVisible()
  expect(within(screen.getByRole('region', { name: 'Albaștrii' })).getByText('Ion')).toBeVisible()
  expect(db.getMatch(match.id)).toMatchObject({ teamA: { players: [a] }, teamB: { players: [b] } })
})

test('marcatorul nu poate fi mutat', async () => {
  const [a, b] = seedPlayers('Andrei', 'Ion')
  const match = seedMatch({ teamA: [a], teamB: [b] })
  seedGoal(match.id, a.id)
  const { user } = renderApp(`/meciuri/${match.id}`)
  await user.click(await screen.findByRole('button', { name: 'Modifică echipele' }))

  expect(await choice('Andrei', 'Portocalii')).toBeChecked()
  for (const option of ['Nu joacă', 'Portocalii', 'Albaștrii']) {
    expect(await choice('Andrei', option)).toBeDisabled()
  }
  expect(screen.getByText('A marcat, deci rămâne în echipă.')).toBeVisible()
  expect(await choice('Ion', 'Nu joacă')).toBeEnabled()
})

test('reîncărcarea nu șterge alegerile nesalvate', async () => {
  seedPlayers('Andrei', 'Ion')
  const match = seedMatch()
  const { user, client } = renderApp(`/meciuri/${match.id}`)
  await user.click(await choice('Andrei', 'Portocalii'))
  act(() => {
    client.setQueryData(keys.match(match.id), { ...match, location: 'Alt teren' })
  })
  expect(await screen.findByRole('heading', { name: 'Alt teren' })).toBeVisible()
  expect(await choice('Andrei', 'Portocalii')).toBeChecked()
})

test('renunțarea păstrează echipele salvate', async () => {
  const [a, b] = seedPlayers('Andrei', 'Ion')
  const match = seedMatch({ teamA: [a], teamB: [b] })
  const { user } = renderApp(`/meciuri/${match.id}`)
  await user.click(await screen.findByRole('button', { name: 'Modifică echipele' }))
  await user.click(await choice('Andrei', 'Nu joacă'))
  await user.click(screen.getByRole('button', { name: 'Renunță' }))
  expect(await screen.findByRole('region', { name: 'Portocalii' })).toHaveTextContent('Andrei')
})

test('fără jucători trimite la pagina de jucători', async () => {
  const match = seedMatch()
  renderApp(`/meciuri/${match.id}`)
  expect(await screen.findByRole('link', { name: 'Adaugă jucători' })).toHaveAttribute(
    'href',
    '/jucatori',
  )
})
