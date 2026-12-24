import type { Goal } from '../api/types'
import styles from './GoalList.module.css'

interface Props {
  goals: Goal[]
  /** Lipsește după încheierea meciului. */
  onDelete: ((goalId: number) => void) | undefined
  deleting: boolean
}

export function GoalList({ goals, onDelete, deleting }: Props) {
  return (
    <section aria-labelledby="titlu-goluri">
      <h2 id="titlu-goluri">Goluri</h2>
      {goals.length === 0 && (
        <p>
          {onDelete
            ? 'Niciun gol încă. Apasă pe jucătorul care a marcat.'
            : 'Meciul s-a încheiat fără goluri.'}
        </p>
      )}
      <ul className={styles.lista}>
        {goals.map(({ id, minute, scorer }) => (
          <li key={id}>
            <span className={styles.minut}>{minute === null ? '' : `${minute}'`}</span>
            <span className={styles.nume}>{scorer.name}</span>
            {onDelete && (
              <button
                type="button"
                className={styles.sterge}
                aria-label={`Șterge golul marcat de ${scorer.name}`}
                disabled={deleting}
                onClick={() => onDelete(id)}
              >
                Șterge
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
