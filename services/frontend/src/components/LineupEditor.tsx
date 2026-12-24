import { useState, type FormEvent } from 'react'
import type { Lineups, Match, Player, TeamSide } from '../api/types'
import { ErrorMessage } from './ErrorMessage'
import styles from './LineupEditor.module.css'

type Choice = TeamSide | null

interface Props {
  match: Match
  players: Player[]
  onSave: (lineups: Lineups) => void
  /** Lipsește când meciul nu are încă echipe, deci nu există la ce să te întorci. */
  onCancel: (() => void) | undefined
  saving: boolean
  error: Error | null
}

export function LineupEditor({ match, players, onSave, onCancel, saving, error }: Props) {
  // Copiate o singură dată, ca reîncărcarea meciului să nu șteargă alegerile nesalvate.
  const [draft, setDraft] = useState(() => initialChoices(match))
  const lockedSide = new Map(match.goals.map((goal) => [goal.scorer.id, goal.team]))
  const choiceOf = (playerId: number): Choice =>
    lockedSide.get(playerId) ?? draft.get(playerId) ?? null

  function submit(event: FormEvent) {
    event.preventDefault()
    const idsOf = (side: TeamSide) =>
      players.filter(({ id }) => choiceOf(id) === side).map(({ id }) => id)
    onSave({ teamA: idsOf('A'), teamB: idsOf('B') })
  }

  const options: { value: Choice; label: string }[] = [
    { value: null, label: 'Nu joacă' },
    { value: 'A', label: match.teamA.name },
    { value: 'B', label: match.teamB.name },
  ]

  return (
    <form className={styles.editor} onSubmit={submit}>
      {players.map(({ id, name }) => (
        <fieldset key={id} className={styles.jucator} disabled={saving || lockedSide.has(id)}>
          <legend>{name}</legend>
          <div className={styles.optiuni}>
            {options.map(({ value, label }) => (
              <label key={String(value)} className={`${styles.optiune} ${value ? styles[value] : ''}`}>
                <input
                  type="radio"
                  name={`jucator-${id}`}
                  checked={choiceOf(id) === value}
                  onChange={() => setDraft(new Map(draft).set(id, value))}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
          {lockedSide.has(id) && <p>A marcat, deci rămâne în echipă.</p>}
        </fieldset>
      ))}
      {error && <ErrorMessage error={error} />}
      <div className="actiuni">
        <button className="buton" disabled={saving}>
          Salvează echipele
        </button>
        {onCancel && (
          <button type="button" className="buton buton-simplu" disabled={saving} onClick={onCancel}>
            Renunță
          </button>
        )}
      </div>
    </form>
  )
}

function initialChoices({ teamA, teamB }: Match): Map<number, Choice> {
  return new Map([
    ...teamA.players.map(({ id }) => [id, 'A'] as const),
    ...teamB.players.map(({ id }) => [id, 'B'] as const),
  ])
}
