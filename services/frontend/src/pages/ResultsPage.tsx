import { Link } from 'react-router'
import { useResults } from '../api/queries'
import type { Match, PlayerResult, Results } from '../api/types'
import { Bib } from '../components/Bib'
import { MatchLoader } from '../components/MatchLoader'
import { QueryState } from '../components/QueryState'
import { formatGoals } from '../lib/text'
import styles from './ResultsPage.module.css'

const average = new Intl.NumberFormat('ro-RO', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

export function ResultsPage() {
  return (
    <MatchLoader>
      {(match) => (
        <>
          <h1>Rezultate</h1>
          <p className="secundar">
            {match.teamA.name} {match.teamA.score}, {match.teamB.name} {match.teamB.score}
          </p>
          {match.status === 'OPEN' ? (
            <p>Rezultatele apar după încheierea meciului.</p>
          ) : (
            <FinishedResults match={match} />
          )}
          <p>
            <Link to={`/meciuri/${match.id}`}>Înapoi la meci</Link>
          </p>
        </>
      )}
    </MatchLoader>
  )
}

function FinishedResults({ match }: { match: Match }) {
  const results = useResults(match.id)
  const teamNames = { A: match.teamA.name, B: match.teamB.name }
  return (
    <QueryState query={results}>
      {(data) => (
        <>
          <ManOfTheMatch results={data} />
          <table className={styles.clasament}>
            <thead>
              <tr>
                <th scope="col">Jucător</th>
                <th scope="col">Goluri</th>
                <th scope="col">Medie</th>
                <th scope="col">Note</th>
              </tr>
            </thead>
            <tbody>
              {[...data.players].sort(byRating).map((result) => (
                <tr key={result.player.id} className={styles[result.team]}>
                  <td>
                    {result.player.name}
                    <span className="ascuns">, </span>
                    <small>{teamNames[result.team]}</small>
                  </td>
                  <td>{result.goals}</td>
                  <td>
                    {result.averageRating === null ? (
                      'fără note'
                    ) : (
                      <span className={styles.medie}>{average.format(result.averageRating)}</span>
                    )}
                  </td>
                  <td>{result.ratingsCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {data.ratedBy.length < data.players.length && (
            <div className="actiuni">
              <Link className="buton" to={`/meciuri/${match.id}/note`}>
                Dă note
              </Link>
            </div>
          )}
        </>
      )}
    </QueryState>
  )
}

function ManOfTheMatch({ results }: { results: Results }) {
  const bestIds = results.manOfTheMatch.map(({ id }) => id)
  const best = results.players.filter(({ player }) => bestIds.includes(player.id))
  if (!best.length) return <p>Nu există note încă.</p>
  return (
    <section className={styles['cel-mai-bun']} aria-labelledby="titlu-motm">
      <h2 id="titlu-motm">Man of the Match</h2>
      <div className={styles.jucatori}>
        {best.map(({ player, team, goals, averageRating }) => (
          <div key={player.id} className={styles.jucator}>
            <Bib name={player.name} team={team} large />
            <p>{`Media ${average.format(averageRating ?? 0)} și ${formatGoals(goals)}`}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

function byRating(a: PlayerResult, b: PlayerResult): number {
  return (
    (b.averageRating ?? 0) - (a.averageRating ?? 0) ||
    b.goals - a.goals ||
    a.player.name.localeCompare(b.player.name, 'ro')
  )
}
