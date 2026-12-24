import { api } from '../api/endpoints'
import { seedGoal, seedMatch, seedPlayers, seedRatings } from './db'

function fails(promise: Promise<unknown>, status: number, message: string) {
  return expect(promise).rejects.toMatchObject({ status, message })
}

test('jucător fără nume', () => fails(api.createPlayer('  '), 400, 'Numele este obligatoriu.'))

test('meci inexistent', () => fails(api.getMatch(999), 404, 'Meciul nu există.'))

test('un meci nou este deschis și apare în listă', async () => {
  const match = await api.createMatch({
    location: 'Teren Tineretului',
    playedAt: '2026-12-24T18:00:00.000Z',
    teamAName: 'Portocalii',
    teamBName: 'Albaștrii',
  })
  expect(match).toMatchObject({ status: 'OPEN', teamA: { name: 'Portocalii', score: 0, players: [] } })
  expect(await api.listMatches()).toMatchObject([{ id: match.id, scoreA: 0, scoreB: 0 }])
})

test('același jucător în ambele echipe', async () => {
  const [a] = seedPlayers('Andrei')
  const match = seedMatch()
  await fails(
    api.saveLineups(match.id, { teamA: [a.id], teamB: [a.id] }),
    400,
    'Un jucător nu poate fi în ambele echipe.',
  )
})

test('golul intră la echipa marcatorului și se poate șterge', async () => {
  const [a, b] = seedPlayers('Andrei', 'Ion')
  const match = seedMatch({ teamA: [a], teamB: [b] })
  const after = await api.addGoal(match.id, { scorerId: b.id, minute: 12 })
  expect(after).toMatchObject({
    teamA: { score: 0 },
    teamB: { score: 1 },
    goals: [{ scorer: b, team: 'B', minute: 12 }],
  })
  expect(await api.deleteGoal(match.id, after.goals[0].id)).toMatchObject({
    teamB: { score: 0 },
    goals: [],
  })
})

test('marcator din afara meciului', async () => {
  const [a, b, c] = seedPlayers('Andrei', 'Ion', 'Vlad')
  const match = seedMatch({ teamA: [a], teamB: [b] })
  await fails(
    api.addGoal(match.id, { scorerId: c.id, minute: null }),
    400,
    'Marcatorul nu joacă în acest meci.',
  )
})

test.each(['scos', 'mutat'])('marcator %s din echipă', async (action) => {
  const [a, b] = seedPlayers('Andrei', 'Ion')
  const match = seedMatch({ teamA: [a], teamB: [b] })
  seedGoal(match.id, a.id)
  await fails(
    api.saveLineups(match.id, { teamA: [], teamB: action === 'mutat' ? [a.id, b.id] : [b.id] }),
    409,
    'Un jucător care a marcat nu poate fi scos din echipă.',
  )
})

test('după încheiere nu se mai modifică nimic', async () => {
  const [a, b] = seedPlayers('Andrei', 'Ion')
  const match = seedMatch({ teamA: [a], teamB: [b] })
  const goal = seedGoal(match.id, a.id)
  expect(await api.finishMatch(match.id)).toMatchObject({ status: 'FINISHED' })
  const message = 'Meciul este deja încheiat.'
  await fails(api.addGoal(match.id, { scorerId: a.id, minute: null }), 409, message)
  await fails(api.deleteGoal(match.id, goal.id), 409, message)
  await fails(api.saveLineups(match.id, { teamA: [a.id], teamB: [b.id] }), 409, message)
  await fails(api.finishMatch(match.id), 409, message)
})

test('încheiere cu o echipă goală', async () => {
  const [a] = seedPlayers('Andrei')
  const match = seedMatch({ teamA: [a] })
  await fails(api.finishMatch(match.id), 409, 'Ambele echipe trebuie să aibă jucători.')
})

test('note înainte de încheiere', async () => {
  const [a, b] = seedPlayers('Andrei', 'Ion')
  const match = seedMatch({ teamA: [a], teamB: [b] })
  await fails(
    api.sendRatings(match.id, { raterId: a.id, ratings: [{ playerId: b.id, score: 8 }] }),
    409,
    'Notele se dau după încheierea meciului.',
  )
})

test('un jucător votează o singură dată', async () => {
  const [a, b] = seedPlayers('Andrei', 'Ion')
  const match = seedMatch({ teamA: [a], teamB: [b], finished: true })
  const vote = { raterId: a.id, ratings: [{ playerId: b.id, score: 8 }] }
  await api.sendRatings(match.id, vote)
  await fails(api.sendRatings(match.id, vote), 409, 'Ai dat deja note la acest meci.')
  expect((await api.getResults(match.id)).ratedBy).toEqual([a.id])
})

test('note pentru sine sau în afara intervalului', async () => {
  const [a, b] = seedPlayers('Andrei', 'Ion')
  const match = seedMatch({ teamA: [a], teamB: [b], finished: true })
  for (const rating of [
    { playerId: a.id, score: 10 },
    { playerId: b.id, score: 0 },
    { playerId: b.id, score: 11 },
  ]) {
    await fails(
      api.sendRatings(match.id, { raterId: a.id, ratings: [rating] }),
      400,
      'Notele nu sunt valide.',
    )
  }
})

test('la medie egală decide numărul de goluri', async () => {
  const [a, b, c] = seedPlayers('Andrei', 'Mihai', 'Ion')
  const match = seedMatch({ teamA: [a, b], teamB: [c] })
  seedGoal(match.id, b.id)
  await api.finishMatch(match.id)
  seedRatings(match.id, c.id, { [a.id]: 9, [b.id]: 9 })
  expect((await api.getResults(match.id)).manOfTheMatch).toEqual([b])
})

test('egalitatea completă îi întoarce pe toți', async () => {
  const [a, b, c] = seedPlayers('Andrei', 'Mihai', 'Ion')
  const match = seedMatch({ teamA: [a, b], teamB: [c], finished: true })
  seedRatings(match.id, c.id, { [a.id]: 9, [b.id]: 9 })
  expect((await api.getResults(match.id)).manOfTheMatch).toEqual([a, b])
})

test('fără note nu există Man of the Match', async () => {
  const [a, b] = seedPlayers('Andrei', 'Ion')
  const match = seedMatch({ teamA: [a], teamB: [b], finished: true })
  expect(await api.getResults(match.id)).toMatchObject({
    players: [{ averageRating: null, ratingsCount: 0 }, { averageRating: null }],
    manOfTheMatch: [],
    ratedBy: [],
  })
})
