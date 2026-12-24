import { useState } from 'react'
import { Link } from 'react-router'
import { usePlayers, useSaveLineups } from '../api/queries'
import type { Match } from '../api/types'
import { LineupEditor } from '../components/LineupEditor'
import { MatchLoader } from '../components/MatchLoader'
import { Pitch } from '../components/Pitch'
import { QueryState } from '../components/QueryState'
import { formatMatchDate } from '../lib/dates'

export function MatchPage() {
  return <MatchLoader>{(match) => <MatchView key={match.id} match={match} />}</MatchLoader>
}

function MatchView({ match }: { match: Match }) {
  const [editing, setEditing] = useState(false)
  const open = match.status === 'OPEN'
  const hasPlayers = match.teamA.players.length > 0 || match.teamB.players.length > 0

  return (
    <>
      <h1>{match.location}</h1>
      <p className="secundar">{formatMatchDate(match.playedAt)}</p>
      {open && (editing || !hasPlayers) ? (
        <Lineups match={match} hasPlayers={hasPlayers} onDone={() => setEditing(false)} />
      ) : (
        <>
          <Pitch match={match} selectedId={null} onSelect={undefined} />
          {open && (
            <div className="actiuni">
              <button
                type="button"
                className="buton buton-simplu"
                onClick={() => setEditing(true)}
              >
                Modifică echipele
              </button>
            </div>
          )}
        </>
      )}
    </>
  )
}

interface LineupsProps {
  match: Match
  hasPlayers: boolean
  onDone: () => void
}

function Lineups({ match, hasPlayers, onDone }: LineupsProps) {
  const players = usePlayers()
  const saveLineups = useSaveLineups(match.id)
  return (
    <>
      <h2>Echipele</h2>
      {!hasPlayers && <p>Împarte jucătorii în echipe ca să începi meciul.</p>}
      <QueryState query={players}>
        {(list) =>
          list.length ? (
            <LineupEditor
              match={match}
              players={list}
              saving={saveLineups.isPending}
              error={saveLineups.error}
              onSave={(lineups) => saveLineups.mutate(lineups, { onSuccess: onDone })}
              onCancel={hasPlayers ? onDone : undefined}
            />
          ) : (
            <Link className="buton" to="/jucatori">
              Adaugă jucători
            </Link>
          )
        }
      </QueryState>
    </>
  )
}
