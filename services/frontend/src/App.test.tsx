import { screen } from '@testing-library/react'
import { renderApp } from './test/renderApp'

test.each([
  ['/', 'Meciuri'],
  ['/jucatori', 'Jucători'],
  ['/meciuri/nou', 'Meci nou'],
])('ruta %s arată titlul %s', async (path, title) => {
  renderApp(path)
  expect(await screen.findByRole('heading', { level: 1, name: title })).toBeVisible()
})

test('subsolul arată versiunea', () => {
  vi.stubEnv('VITE_APP_VERSION', '1.0.0')
  renderApp('/')
  expect(screen.getByRole('contentinfo')).toHaveTextContent('Versiunea 1.0.0')
})

test('o rută necunoscută trimite înapoi la meciuri', async () => {
  renderApp('/nu-exista')
  expect(await screen.findByText('Pagina nu există.')).toBeVisible()
  expect(screen.getByRole('link', { name: 'Înapoi la meciuri' })).toHaveAttribute('href', '/')
})
