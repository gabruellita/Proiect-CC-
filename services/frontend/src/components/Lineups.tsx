import { Link } from 'react-router'
import { usePlayers, useSaveLineups } from '../api/queries'
import type { Match } from '../api/types'
import { LineupEditor } from './LineupEditor'
import { QueryState } from './QueryState'

interface Props {
  match: Match
  /** Lipsește când meciul nu are încă echipe. */
  onCancel: (() => void) | undefined
  onSaved: () => void
}

/** Împărțirea jucătorilor: încarcă lista și salvează echipele. */
export function Lineups({ match, onCancel, onSaved }: Props) {
  const players = usePlayers()
  const saveLineups = useSaveLineups(match.id)
  return (
    <>
      <h2>Echipele</h2>
      {!onCancel && <p>Împarte jucătorii în echipe ca să începi meciul.</p>}
      <QueryState query={players}>
        {(list) =>
          list.length ? (
            <LineupEditor
              match={match}
              players={list}
              saving={saveLineups.isPending}
              error={saveLineups.error}
              onSave={(lineups) => saveLineups.mutate(lineups, { onSuccess: onSaved })}
              onCancel={onCancel}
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
