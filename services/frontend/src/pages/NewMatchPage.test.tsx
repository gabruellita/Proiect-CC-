import { screen } from '@testing-library/react'
import { db } from '../mocks/db'
import { renderApp } from '../test/renderApp'

test('formularul are valori implicite', () => {
  vi.useFakeTimers({ now: new Date('2026-12-24T18:30:00Z') })
  try {
    renderApp('/meciuri/nou')
    expect(screen.getByLabelText('Data și ora')).toHaveValue('2026-12-24T20:30')
    expect(screen.getByLabelText('Echipa în portocaliu')).toHaveValue('Portocalii')
    expect(screen.getByLabelText('Echipa în albastru')).toHaveValue('Albaștrii')
  } finally {
    vi.useRealTimers()
  }
})

test('creează meciul și îl deschide', async () => {
  const { user } = renderApp('/meciuri/nou')
  await user.type(screen.getByLabelText('Locație'), 'Teren Tineretului')
  await user.click(screen.getByRole('button', { name: 'Creează meciul' }))
  expect(await screen.findByRole('heading', { level: 1, name: 'Teren Tineretului' })).toBeVisible()
  expect(db.listMatches()).toHaveLength(1)
})

test('locația goală nu se trimite', async () => {
  const { user } = renderApp('/meciuri/nou')
  await user.type(screen.getByLabelText('Locație'), '   ')
  await user.click(screen.getByRole('button', { name: 'Creează meciul' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Scrie locația meciului.')
  expect(db.listMatches()).toHaveLength(0)
})
