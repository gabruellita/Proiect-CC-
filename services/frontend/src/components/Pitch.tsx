import type { Match, Player, Team, TeamSide } from '../api/types'
import { formatGoals } from '../lib/text'
import { Bib } from './Bib'
import styles from './Pitch.module.css'

interface Props {
  match: Match
  selectedId: number | null
  /** Fără onSelect, maieurile nu se pot apăsa. */
  onSelect: ((player: Player) => void) | undefined
}

export function Pitch({ match, selectedId, onSelect }: Props) {
  const { teamA, teamB, goals } = match

  const half = (side: TeamSide, team: Team) => (
    <section className={`${styles.jumatate} ${styles[side]}`} aria-label={team.name}>
      <p className={styles.echipa}>{team.name}</p>
      <div className={styles.jucatori}>
        {team.players.map((player) => {
          const count = goals.filter((goal) => goal.scorer.id === player.id).length
          const bib = <Bib name={player.name} team={side} goals={count} />
          if (!onSelect) return <div key={player.id}>{bib}</div>
          return (
            <button
              key={player.id}
              type="button"
              className={styles.jucator}
              aria-label={count ? `${player.name}, ${formatGoals(count)}` : player.name}
              aria-pressed={player.id === selectedId}
              onClick={() => onSelect(player)}
            >
              {bib}
            </button>
          )
        })}
      </div>
    </section>
  )

  return (
    <div className={styles.teren}>
      {half('A', teamA)}
      {half('B', teamB)}
      <div className={styles.scor}>
        <span className="ascuns" aria-live="polite">
          {`${teamA.name} ${teamA.score}, ${teamB.name} ${teamB.score}`}
        </span>
        <span aria-hidden="true">{teamA.score}</span>
        <small aria-hidden="true">-</small>
        <span aria-hidden="true">{teamB.score}</span>
      </div>
    </div>
  )
}
