import { act, screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw/http'
import { MATCH_POLL_MS } from '../api/queries'
import { db, seedGoal, seedMatch, seedPlayers } from '../mocks/db'
import { server } from '../mocks/server'
import { renderApp } from '../test/renderApp'

function openMatch() {
  const [andrei, ion] = seedPlayers('Andrei', 'Ion')
  const match = seedMatch({ teamA: [andrei], teamB: [ion] })
  return { andrei, ion, match, path: `/meciuri/${match.id}` }
}

const button = (name: string) => screen.findByRole('button', { name })
const score = (text: string) => screen.findByText(text)

test('adaugă un gol', async () => {
  const { match, path } = openMatch()
  const { user } = renderApp(path)
  await user.click(await button('Andrei'))
  expect(screen.getByText('Gol marcat de Andrei')).toBeVisible()
  expect(db.getMatch(match.id).goals).toHaveLength(0)

  await user.type(screen.getByLabelText('Minutul (opțional)'), '12')
  await user.click(await button('Adaugă golul'))
  expect(await score('Portocalii 1, Albaștrii 0')).toBeInTheDocument()
  expect(screen.getByRole('listitem')).toHaveTextContent("12'Andrei")
  expect(screen.queryByText('Gol marcat de Andrei')).toBeNull()
  expect(await button('Andrei, 1 gol')).toBeVisible()
})

test('minutul este opțional', async () => {
  const { match, path } = openMatch()
  const { user } = renderApp(path)
  await user.click(await button('Ion'))
  await user.click(await button('Adaugă golul'))
  await score('Portocalii 0, Albaștrii 1')
  expect(db.getMatch(match.id).goals[0].minute).toBeNull()
})

test.each(['0', '121', '1.5'])('minutul %s nu este valid', async (minute) => {
  const { match, path } = openMatch()
  const { user } = renderApp(path)
  await user.click(await button('Andrei'))
  await user.type(screen.getByLabelText('Minutul (opțional)'), minute)
  await user.click(await button('Adaugă golul'))
  expect(screen.getByRole('alert')).toHaveTextContent('Minutul trebuie să fie între 1 și 120.')
  expect(db.getMatch(match.id).goals).toHaveLength(0)
})

test('nu înregistrează golul de două ori', async () => {
  const { match, path } = openMatch()
  let requests = 0
  server.use(
    http.post('/api/matches/:id/goals', async () => {
      requests++
      await new Promise((resolve) => setTimeout(resolve, 50))
    }),
  )
  const { user } = renderApp(path)
  await user.click(await button('Andrei'))
  await user.dblClick(await button('Adaugă golul'))
  await score('Portocalii 1, Albaștrii 0')
  expect(requests).toBe(1)
  expect(db.getMatch(match.id).goals).toHaveLength(1)
})

test('șterge un gol', async () => {
  const { andrei, match, path } = openMatch()
  seedGoal(match.id, andrei.id)
  const { user } = renderApp(path)
  await user.click(await button('Șterge golul marcat de Andrei'))
  expect(await score('Portocalii 0, Albaștrii 0')).toBeInTheDocument()
})

test('încheie meciul doar după confirmare', async () => {
  const { andrei, match, path } = openMatch()
  seedGoal(match.id, andrei.id)
  const { user } = renderApp(path)
  await user.click(await button('Încheie meciul'))
  expect(
    screen.getByText('După încheiere nu mai poți modifica echipele și golurile.'),
  ).toBeVisible()
  await user.click(await button('Renunță'))
  expect(db.getMatch(match.id).status).toBe('OPEN')

  await user.click(await button('Încheie meciul'))
  await user.click(await button('Da, încheie meciul'))
  expect(await screen.findByRole('link', { name: 'Dă note' })).toHaveAttribute(
    'href',
    `${path}/note`,
  )
  expect(screen.getByRole('link', { name: 'Vezi rezultatele' })).toHaveAttribute(
    'href',
    `${path}/rezultate`,
  )
  expect(screen.queryAllByRole('button')).toHaveLength(0)
  expect(db.getMatch(match.id).status).toBe('FINISHED')
})

test('meci încheiat de pe alt telefon', async () => {
  const { match, path } = openMatch()
  const { user } = renderApp(path)
  await user.click(await button('Andrei'))
  db.finishMatch(match.id)
  await user.click(await button('Adaugă golul'))
  expect(await screen.findByRole('link', { name: 'Dă note' })).toBeVisible()
  expect(screen.getByRole('alert')).toHaveTextContent('Meciul este deja încheiat.')
  expect(screen.queryByRole('button', { name: 'Andrei' })).toBeNull()
})

describe('reîncărcarea automată', () => {
  beforeEach(() => void vi.useFakeTimers({ shouldAdvanceTime: true }))
  afterEach(() => void vi.useRealTimers())

  const nextPoll = () => act(() => vi.advanceTimersByTimeAsync(MATCH_POLL_MS))
  const timers = { advanceTimers: (ms: number) => void vi.advanceTimersByTime(ms) }

  test('scorul se actualizează singur', async () => {
    const { ion, match, path } = openMatch()
    renderApp(path, timers)
    await score('Portocalii 0, Albaștrii 0')
    seedGoal(match.id, ion.id)
    await nextPoll()
    expect(await score('Portocalii 0, Albaștrii 1')).toBeInTheDocument()
  })

  test('meciul încheiat nu se mai reîncarcă', async () => {
    const { match, path } = openMatch()
    db.finishMatch(match.id)
    let requests = 0
    server.use(http.get('/api/matches/:id', () => void requests++))
    renderApp(path, timers)
    await score('Portocalii 0, Albaștrii 0')
    await nextPoll()
    await nextPoll()
    expect(requests).toBe(1)
  })

  test('reîncărcarea eșuată păstrează scorul și își revine', async () => {
    const { andrei, match, path } = openMatch()
    seedGoal(match.id, andrei.id)
    renderApp(path, timers)
    await score('Portocalii 1, Albaștrii 0')

    const warning = 'Scorul nu se poate actualiza acum. Încercăm din nou automat.'
    server.use(http.get('/api/matches/:id', () => HttpResponse.html('502', { status: 502 })))
    await nextPoll()
    expect(await screen.findByText(warning)).toBeVisible()
    expect(await score('Portocalii 1, Albaștrii 0')).toBeInTheDocument()

    server.resetHandlers()
    await nextPoll()
    await waitFor(() => expect(screen.queryByText(warning)).toBeNull())
  })

  test('minutul scris nu se pierde la reîncărcare', async () => {
    const { ion, match, path } = openMatch()
    const { user } = renderApp(path, timers)
    await user.click(await button('Andrei'))
    await user.type(screen.getByLabelText('Minutul (opțional)'), '12')
    seedGoal(match.id, ion.id)
    await nextPoll()
    await score('Portocalii 0, Albaștrii 1')
    expect(screen.getByLabelText('Minutul (opțional)')).toHaveValue('12')
  })
})

test('fără goluri explică ce este de făcut', async () => {
  const { path } = openMatch()
  renderApp(path)
  const goals = await screen.findByRole('region', { name: 'Goluri' })
  expect(
    within(goals).getByText('Niciun gol încă. Apasă pe jucătorul care a marcat.'),
  ).toBeVisible()
})
