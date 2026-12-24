import { useParams } from 'react-router'
import { useMatch } from '../api/queries'
import { QueryState } from '../components/QueryState'
import { formatMatchDate } from '../lib/dates'

export function MatchPage() {
  const match = useMatch(Number(useParams().id))
  return (
    <QueryState query={match}>
      {({ location, playedAt }) => (
        <>
          <h1>{location}</h1>
          <p className="secundar">{formatMatchDate(playedAt)}</p>
        </>
      )}
    </QueryState>
  )
}
