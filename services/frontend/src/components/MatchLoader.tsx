import type { ReactNode } from 'react'
import { useParams } from 'react-router'
import { ApiError } from '../api/client'
import { useMatch } from '../api/queries'
import type { Match } from '../api/types'
import { NotFoundPage } from '../pages/NotFoundPage'
import { QueryState } from './QueryState'

/** Încarcă meciul din adresă și tratează id-urile greșite. `stale`: ultima reîncărcare a eșuat. */
export function MatchLoader({ children }: { children: (match: Match, stale: boolean) => ReactNode }) {
  const { id = '' } = useParams()
  if (!/^[1-9]\d*$/.test(id)) return <MissingMatch />
  return <LoadedMatch id={Number(id)}>{children}</LoadedMatch>
}

interface LoadedProps {
  id: number
  children: (match: Match, stale: boolean) => ReactNode
}

function LoadedMatch({ id, children }: LoadedProps) {
  const query = useMatch(id)
  if (query.error instanceof ApiError && query.error.status === 404) return <MissingMatch />
  return <QueryState query={query}>{(match) => children(match, query.isError)}</QueryState>
}

function MissingMatch() {
  return <NotFoundPage message="Meciul nu există." />
}
