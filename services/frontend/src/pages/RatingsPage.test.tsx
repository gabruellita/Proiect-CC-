import { screen, waitFor, within } from '@testing-library/react'
import { db, seedMatch, seedPlayers, seedRatings } from '../mocks/db'
import { renderApp } from '../test/renderApp'

function finishedMatch() {
  const [andrei, mihai, ion, paul] = seedPlayers('Andrei', 'Mihai', 'Ion', 'Paul')
  const match = seedMatch({ teamA: [andrei, mihai], teamB: [ion, paul], finished: true })
  return { andrei, mihai, ion, paul, match, path: `/meciuri/${match.id}/note` }
}

const raterField = () => screen.findByLabelText('Cine ești?')
const send = () => screen.getByRole('button', { name: 'Trimite notele' })
const score = (player: string, value: number) =>
  within(screen.getByRole('group', { name: player })).getByRole('radio', { name: String(value) })

test('votează și lasă următorul jucător să voteze', async () => {
  const { andrei, mihai, ion, paul, match, path } = finishedMatch()
  const { user } = renderApp(path)
  await user.selectOptions(await raterField(), 'Andrei')
  expect(screen.getAllByRole('group').map((group) => group.querySelector('legend')?.textContent))
    .toEqual(['Mihai', 'Ion', 'Paul'])

  await user.click(score('Mihai', 9))
  await user.click(score('Ion', 7))
  expect(screen.getByText('Ai dat 2 din 3 note.')).toBeVisible()
  expect(send()).toBeDisabled()
  await user.click(score('Paul', 10))
  await user.click(send())

  expect(await screen.findByText('Notele date de Andrei au fost trimise.')).toBeVisible()
  expect(await raterField()).toHaveValue('')
  expect(screen.queryByRole('button', { name: 'Trimite notele' })).toBeNull()
  const results = db.getResults(match.id)
  expect(results.ratedBy).toEqual([andrei.id])
  expect(results.players.map(({ player, averageRating }) => [player.id, averageRating])).toEqual([
    [andrei.id, null],
    [mihai.id, 9],
    [ion.id, 7],
    [paul.id, 10],
  ])
})

test('cine a votat nu mai poate fi ales', async () => {
  const { andrei, ion, match, path } = finishedMatch()
  seedRatings(match.id, andrei.id, { [ion.id]: 8 })
  renderApp(path)
  await raterField()
  expect(screen.getByRole('option', { name: 'Andrei, a votat' })).toBeDisabled()
  expect(screen.getByRole('option', { name: 'Mihai' })).toBeEnabled()
})

test('schimbarea numelui șterge notele completate', async () => {
  const { path } = finishedMatch()
  const { user } = renderApp(path)
  await user.selectOptions(await raterField(), 'Andrei')
  await user.click(score('Ion', 7))
  await user.selectOptions(await raterField(), 'Mihai')
  expect(score('Ion', 7)).not.toBeChecked()
  expect(screen.getByText('Ai dat 0 din 3 note.')).toBeVisible()
})

test('vot dublu refuzat', async () => {
  const { andrei, ion, match, path } = finishedMatch()
  const { user } = renderApp(path)
  await user.selectOptions(await raterField(), 'Andrei')
  for (const name of ['Mihai', 'Ion', 'Paul']) await user.click(score(name, 8))
  seedRatings(match.id, andrei.id, { [ion.id]: 5 })
  await user.click(send())
  expect(await screen.findByRole('alert')).toHaveTextContent('Ai dat deja note la acest meci.')
  await waitFor(() =>
    expect(screen.getByRole('option', { name: 'Andrei, a votat' })).toBeDisabled(),
  )
  expect(screen.getByRole('alert')).toBeVisible()
  expect(screen.queryByRole('group')).toBeNull()
})

test('toți au votat', async () => {
  const [a, b] = seedPlayers('Andrei', 'Ion')
  const match = seedMatch({ teamA: [a], teamB: [b], finished: true })
  seedRatings(match.id, a.id, { [b.id]: 8 })
  seedRatings(match.id, b.id, { [a.id]: 9 })
  renderApp(`/meciuri/${match.id}/note`)
  expect(await screen.findByText('Toți jucătorii au votat.')).toBeVisible()
  expect(screen.getByRole('link', { name: 'Vezi rezultatele' })).toHaveAttribute(
    'href',
    `/meciuri/${match.id}/rezultate`,
  )
  expect(screen.queryByLabelText('Cine ești?')).toBeNull()
})

test('meci deschis', async () => {
  const [a, b] = seedPlayers('Andrei', 'Ion')
  const match = seedMatch({ teamA: [a], teamB: [b] })
  renderApp(`/meciuri/${match.id}/note`)
  expect(await screen.findByText('Notele se dau după încheierea meciului.')).toBeVisible()
  expect(screen.getByRole('link', { name: 'Înapoi la meci' })).toHaveAttribute(
    'href',
    `/meciuri/${match.id}`,
  )
  expect(screen.queryByLabelText('Cine ești?')).toBeNull()
})
