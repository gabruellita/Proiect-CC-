import { http, HttpResponse } from 'msw/http'
import type { Lineups, NewGoal, NewMatch, Vote } from '../api/types'
import { db, MockApiError } from './db'

function respond(action: () => unknown, status = 200) {
  try {
    const result = action()
    return status === 204
      ? new HttpResponse(null, { status })
      : HttpResponse.json(result as object, { status })
  } catch (error) {
    if (!(error instanceof MockApiError)) throw error
    const { status: errorStatus, message } = error
    return HttpResponse.json(
      { status: errorStatus, title: 'Eroare', detail: message },
      { status: errorStatus },
    )
  }
}

const id = (value: string | readonly string[] | undefined) => Number(value)

export const handlers = [
  http.get('/api/players', () => respond(db.listPlayers)),
  http.post('/api/players', async ({ request }) => {
    const { name } = (await request.json()) as { name: string }
    return respond(() => db.createPlayer(name), 201)
  }),
  http.get('/api/matches', () => respond(db.listMatches)),
  http.post('/api/matches', async ({ request }) => {
    const input = (await request.json()) as NewMatch
    return respond(() => db.createMatch(input), 201)
  }),
  http.get('/api/matches/:id', ({ params }) => respond(() => db.getMatch(id(params.id)))),
  http.put('/api/matches/:id/lineups', async ({ params, request }) => {
    const lineups = (await request.json()) as Lineups
    return respond(() => db.saveLineups(id(params.id), lineups))
  }),
  http.post('/api/matches/:id/goals', async ({ params, request }) => {
    const goal = (await request.json()) as NewGoal
    return respond(() => db.addGoal(id(params.id), goal), 201)
  }),
  http.delete('/api/matches/:id/goals/:goalId', ({ params }) =>
    respond(() => db.deleteGoal(id(params.id), id(params.goalId))),
  ),
  http.post('/api/matches/:id/finish', ({ params }) =>
    respond(() => db.finishMatch(id(params.id))),
  ),
  http.post('/api/matches/:id/ratings', async ({ params, request }) => {
    const vote = (await request.json()) as Vote
    return respond(() => db.sendRatings(id(params.id), vote), 204)
  }),
  http.get('/api/matches/:id/results', ({ params }) =>
    respond(() => db.getResults(id(params.id))),
  ),
]
