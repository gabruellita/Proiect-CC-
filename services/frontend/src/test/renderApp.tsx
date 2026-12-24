import { QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { App } from '../App'
import { createQueryClient } from '../queryClient'

/** Pornește aplicația la ruta dată. Trece `advanceTimers` când testul folosește timp simulat. */
export function renderApp(path: string, options: { advanceTimers?: (ms: number) => void } = {}) {
  const client = createQueryClient()
  const defaults = client.getDefaultOptions()
  client.setDefaultOptions({ ...defaults, queries: { ...defaults.queries, retry: false } })
  const user = userEvent.setup(options)
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  )
  return { user, client }
}
