import { useState } from 'react'
import { Link } from 'react-router'
import { useResults, useSendRatings } from '../api/queries'
import type { Match } from '../api/types'
import { ErrorMessage } from '../components/ErrorMessage'
import { MatchLoader } from '../components/MatchLoader'
import { QueryState } from '../components/QueryState'
import { RatingForm } from '../components/RatingForm'

export function RatingsPage() {
  return (
    <MatchLoader>
      {(match) => (
        <>
          <h1>Note</h1>
          <p className="secundar">
            {match.teamA.name} {match.teamA.score}, {match.teamB.name} {match.teamB.score}
          </p>
          {match.status === 'OPEN' ? (
            <>
              <p>Notele se dau după încheierea meciului.</p>
              <Link to={`/meciuri/${match.id}`}>Înapoi la meci</Link>
            </>
          ) : (
            <Voting key={match.id} match={match} />
          )}
        </>
      )}
    </MatchLoader>
  )
}

function Voting({ match }: { match: Match }) {
  const results = useResults(match.id)
  const sendRatings = useSendRatings(match.id)
  const [raterId, setRaterId] = useState<number | null>(null)
  const [thanks, setThanks] = useState('')
  const players = [...match.teamA.players, ...match.teamB.players]

  function chooseRater(value: string) {
    sendRatings.reset()
    setThanks('')
    setRaterId(value ? Number(value) : null)
  }

  return (
    <QueryState query={results}>
      {({ ratedBy }) => {
        const everyoneVoted = players.every(({ id }) => ratedBy.includes(id))
        const rater = players.find(({ id }) => id === raterId && !ratedBy.includes(id))
        return (
          <>
            {thanks && <p role="status">{thanks}</p>}
            {everyoneVoted ? (
              <p>Toți jucătorii au votat.</p>
            ) : (
              <label className="formular">
                Cine ești?
                <select
                  value={rater?.id ?? ''}
                  disabled={sendRatings.isPending}
                  onChange={(event) => chooseRater(event.target.value)}
                >
                  <option value="">Alege numele tău</option>
                  {players.map(({ id, name }) => (
                    <option key={id} value={id} disabled={ratedBy.includes(id)}>
                      {ratedBy.includes(id) ? `${name}, a votat` : name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {rater && (
              <RatingForm
                key={rater.id}
                raterId={rater.id}
                teammates={players.filter(({ id }) => id !== rater.id)}
                sending={sendRatings.isPending}
                onSend={(vote) =>
                  sendRatings.mutate(vote, {
                    onSuccess: () => {
                      setThanks(`Notele date de ${rater.name} au fost trimise.`)
                      setRaterId(null)
                    },
                  })
                }
              />
            )}
            {sendRatings.error && <ErrorMessage error={sendRatings.error} />}
            <div className="actiuni">
              <Link className="buton buton-simplu" to={`/meciuri/${match.id}/rezultate`}>
                Vezi rezultatele
              </Link>
            </div>
          </>
        )
      }}
    </QueryState>
  )
}
