import type { UseQueryResult } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { ErrorMessage } from './ErrorMessage'

interface Props<T> {
  query: UseQueryResult<T>
  children: (data: T) => ReactNode
}

/** Arată încărcarea și eroarea; dacă există deja date, le păstrează pe ecran. */
export function QueryState<T>({ query, children }: Props<T>) {
  if (query.data !== undefined) return children(query.data)
  if (query.isError) return <ErrorMessage error={query.error} onRetry={() => query.refetch()} />
  return <p role="status">Se încarcă…</p>
}
