import { screen, waitFor } from '@testing-library/react'
import { http, HttpResponse, passthrough } from 'msw/http'
import { seedPlayers } from '../mocks/db'
import { server } from '../mocks/server'
import { renderApp } from '../test/renderApp'

const field = () => screen.getByLabelText('Nume, câte unul pe rând')
const submit = () => screen.getByRole('button', { name: 'Adaugă jucătorii' })
const names = () => screen.queryAllByRole('listitem').map((item) => item.textContent)

test('adaugă patru jucători dintr-o singură trimitere', async () => {
  const { user } = renderApp('/jucatori')
  await user.type(field(), 'Andrei{Enter}Mihai{Enter}Ion{Enter}Paul')
  await user.click(submit())
  await waitFor(() => expect(names()).toEqual(['Andrei', 'Mihai', 'Ion', 'Paul']))
  expect(field()).toHaveValue('')
})

test('păstrează numele care nu s-au salvat', async () => {
  server.use(
    http.post('/api/players', async ({ request }) => {
      const { name } = (await request.clone().json()) as { name: string }
      return name === 'Mihai' ? HttpResponse.html('eroare', { status: 500 }) : undefined
    }),
  )
  const { user } = renderApp('/jucatori')
  await user.type(field(), 'Andrei{Enter}Mihai{Enter}Ion')
  await user.click(submit())
  expect(await screen.findByRole('alert')).toHaveTextContent('Serverul nu răspunde acum.')
  await waitFor(() => expect(names()).toEqual(['Andrei', 'Ion']))
  expect(field()).toHaveValue('Mihai')
})

test('nu trimite nimic pentru rânduri goale', async () => {
  let requests = 0
  server.use(
    http.post('/api/players', () => {
      requests++
      return passthrough()
    }),
  )
  const { user } = renderApp('/jucatori')
  await user.type(field(), '  {Enter} ')
  await user.click(submit())
  expect(await screen.findByText('Scrie cel puțin un nume.')).toBeVisible()
  expect(requests).toBe(0)
})

test('listă goală', async () => {
  renderApp('/jucatori')
  expect(
    await screen.findByText('Nu există jucători. Adaugă-i pe cei care vin la meci.'),
  ).toBeVisible()
})

test('eroare la încărcare', async () => {
  seedPlayers('Andrei')
  server.use(
    http.get('/api/players', () => HttpResponse.html('eroare', { status: 500 }), { once: true }),
  )
  const { user } = renderApp('/jucatori')
  await user.click(await screen.findByRole('button', { name: 'Reîncearcă' }))
  expect(await screen.findByText('Andrei')).toBeVisible()
})
