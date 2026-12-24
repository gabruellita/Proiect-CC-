import { http, HttpResponse } from 'msw/http'
import { server } from '../mocks/server'
import { api } from './endpoints'

test('întoarce datele', async () => {
  server.use(http.get('/api/players', () => HttpResponse.json([{ id: 1, name: 'Andrei' }])))
  expect(await api.listPlayers()).toEqual([{ id: 1, name: 'Andrei' }])
})

test('trimite corpul ca JSON', async () => {
  let received: unknown
  server.use(
    http.post('/api/players', async ({ request }) => {
      received = [request.headers.get('content-type'), await request.json()]
      return HttpResponse.json({ id: 1, name: 'Andrei' }, { status: 201 })
    }),
  )
  await api.createPlayer('Andrei')
  expect(received).toEqual(['application/json', { name: 'Andrei' }])
})

test('acceptă 204 fără corp', async () => {
  server.use(http.post('/api/matches/1/ratings', () => new HttpResponse(null, { status: 204 })))
  await expect(api.sendRatings(1, { raterId: 1, ratings: [] })).resolves.toBeUndefined()
})

test('folosește detail din eroarea API', async () => {
  server.use(
    http.post('/api/matches/1/finish', () =>
      HttpResponse.json(
        { status: 409, title: 'Conflict', detail: 'Meciul este deja încheiat.' },
        { status: 409 },
      ),
    ),
  )
  await expect(api.finishMatch(1)).rejects.toMatchObject({
    status: 409,
    message: 'Meciul este deja încheiat.',
  })
})

test('502 cu HTML de la Nginx devine mesaj clar', async () => {
  server.use(
    http.get('/api/matches', () =>
      HttpResponse.html('<html>502 Bad Gateway</html>', { status: 502 }),
    ),
  )
  await expect(api.listMatches()).rejects.toMatchObject({
    status: 502,
    message: 'Serverul nu răspunde acum. Încearcă din nou peste câteva secunde.',
  })
})

test('lipsa conexiunii', async () => {
  server.use(http.get('/api/matches', () => HttpResponse.error()))
  await expect(api.listMatches()).rejects.toMatchObject({
    status: 0,
    message: 'Nu există conexiune cu serverul. Verifică rețeaua și încearcă din nou.',
  })
})
