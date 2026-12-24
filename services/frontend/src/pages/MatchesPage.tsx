import { Link } from 'react-router'
import { useMatches } from '../api/queries'
import type { MatchSummary } from '../api/types'
import { QueryState } from '../components/QueryState'
import { formatMatchDate } from '../lib/dates'
import styles from './MatchesPage.module.css'

export function MatchesPage() {
  const matches = useMatches()
  return (
    <>
      <div className={styles.antet}>
        <h1>Meciuri</h1>
        <Link className="buton" to="/meciuri/nou">
          Meci nou
        </Link>
      </div>
      <QueryState query={matches}>
        {(list) =>
          list.length ? (
            <ul className={styles.lista}>
              {newestFirst(list).map((match) => (
                <MatchRow key={match.id} match={match} />
              ))}
            </ul>
          ) : (
            <p>Nu există meciuri. Creează primul meci.</p>
          )
        }
      </QueryState>
    </>
  )
}

function MatchRow({ match }: { match: MatchSummary }) {
  return (
    <li>
      <Link className={styles.meci} to={`/meciuri/${match.id}`}>
        <span className={styles.rezultat}>
          <span>{match.teamAName}</span>
          <span className={styles.scor}>{`${match.scoreA}-${match.scoreB}`}</span>
          <span>{match.teamBName}</span>
        </span>
        <span className={styles.detalii}>
          <span>{match.location}</span>
          <span>{formatMatchDate(match.playedAt)}</span>
          <strong>{match.status === 'OPEN' ? 'În desfășurare' : 'Încheiat'}</strong>
        </span>
      </Link>
    </li>
  )
}

function newestFirst(list: MatchSummary[]): MatchSummary[] {
  return [...list].sort((a, b) => Date.parse(b.playedAt) - Date.parse(a.playedAt))
}
