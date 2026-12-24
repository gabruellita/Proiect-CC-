import { useState } from 'react'
import { Link } from 'react-router'
import { useAddGoal, useDeleteGoal, useFinishMatch } from '../api/queries'
import type { Match, Player } from '../api/types'
import { ErrorMessage } from '../components/ErrorMessage'
import { GoalForm } from '../components/GoalForm'
import { GoalList } from '../components/GoalList'
import { Lineups } from '../components/Lineups'
import { MatchLoader } from '../components/MatchLoader'
import { Pitch } from '../components/Pitch'
import { formatMatchDate } from '../lib/dates'

export function MatchPage() {
  return (
    <MatchLoader>
      {(match, stale) => <MatchView key={match.id} match={match} stale={stale} />}
    </MatchLoader>
  )
}

function MatchView({ match, stale }: { match: Match; stale: boolean }) {
  const [editing, setEditing] = useState(false)
  const open = match.status === 'OPEN'
  const hasPlayers = match.teamA.players.length > 0 || match.teamB.players.length > 0
  const stopEditing = () => setEditing(false)

  return (
    <>
      <h1>{match.location}</h1>
      <p className="secundar">{formatMatchDate(match.playedAt)}</p>
      {open && stale && (
        <p role="status">Scorul nu se poate actualiza acum. Încercăm din nou automat.</p>
      )}
      {open && (editing || !hasPlayers) ? (
        <Lineups
          match={match}
          onSaved={stopEditing}
          onCancel={hasPlayers ? stopEditing : undefined}
        />
      ) : (
        <Game match={match} onEditLineups={() => setEditing(true)} />
      )}
    </>
  )
}

function Game({ match, onEditLineups }: { match: Match; onEditLineups: () => void }) {
  const [scorer, setScorer] = useState<Player | null>(null)
  const addGoal = useAddGoal(match.id)
  const deleteGoal = useDeleteGoal(match.id)
  const finishMatch = useFinishMatch(match.id)
  const open = match.status === 'OPEN'
  const showForm = open && scorer !== null
  const otherError = deleteGoal.error ?? finishMatch.error ?? (showForm ? null : addGoal.error)

  function clearErrors() {
    addGoal.reset()
    deleteGoal.reset()
    finishMatch.reset()
  }

  function select(player: Player | null) {
    if (addGoal.isPending) return
    clearErrors()
    setScorer(player)
  }

  return (
    <>
      <Pitch
        match={match}
        selectedId={showForm ? scorer.id : null}
        onSelect={open ? select : undefined}
      />
      {showForm && (
        <GoalForm
          key={scorer.id}
          scorer={scorer}
          saving={addGoal.isPending}
          error={addGoal.error}
          onSubmit={(minute) =>
            addGoal.mutate({ scorerId: scorer.id, minute }, { onSuccess: () => setScorer(null) })
          }
          onCancel={() => select(null)}
        />
      )}
      {otherError && <ErrorMessage error={otherError} />}
      <GoalList
        goals={match.goals}
        deleting={deleteGoal.isPending}
        onDelete={
          open
            ? (goalId) => {
                clearErrors()
                deleteGoal.mutate(goalId)
              }
            : undefined
        }
      />
      {open ? (
        <MatchActions
          finishing={finishMatch.isPending}
          onEditLineups={onEditLineups}
          onFinish={() => {
            clearErrors()
            finishMatch.mutate(undefined)
          }}
        />
      ) : (
        <div className="actiuni">
          <Link className="buton" to={`/meciuri/${match.id}/note`}>
            Dă note
          </Link>
          <Link className="buton buton-simplu" to={`/meciuri/${match.id}/rezultate`}>
            Vezi rezultatele
          </Link>
        </div>
      )}
    </>
  )
}

interface ActionsProps {
  finishing: boolean
  onEditLineups: () => void
  onFinish: () => void
}

function MatchActions({ finishing, onEditLineups, onFinish }: ActionsProps) {
  const [confirming, setConfirming] = useState(false)
  if (!confirming) {
    return (
      <div className="actiuni">
        <button type="button" className="buton" onClick={() => setConfirming(true)}>
          Încheie meciul
        </button>
        <button type="button" className="buton buton-simplu" onClick={onEditLineups}>
          Modifică echipele
        </button>
      </div>
    )
  }
  return (
    <div className="actiuni">
      <p className="confirmare" role="status">
        După încheiere nu mai poți modifica echipele și golurile.
      </p>
      <button type="button" className="buton" disabled={finishing} onClick={onFinish}>
        Da, încheie meciul
      </button>
      <button
        type="button"
        className="buton buton-simplu"
        disabled={finishing}
        onClick={() => setConfirming(false)}
      >
        Renunță
      </button>
    </div>
  )
}
