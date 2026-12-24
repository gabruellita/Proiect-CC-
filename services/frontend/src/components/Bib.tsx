import type { TeamSide } from '../api/types'
import styles from './Bib.module.css'

const SHAPE =
  'M22 2C24 16 34 24 46 24C58 24 68 16 70 2L82 5C80 18 82 27 90 34L88 82L4 82L2 34C10 27 12 18 10 5Z'
const MAX_BALLS = 5

interface Props {
  name: string
  team: TeamSide
  goals?: number
  large?: boolean
}

/** Maieu de departajare cu numele pe piept și câte o minge pentru fiecare gol. */
export function Bib({ name, team, goals = 0, large = false }: Props) {
  return (
    <span className={`${styles.maieu} ${styles[team]} ${large ? styles.mare : ''}`}>
      <svg className={styles.forma} viewBox="0 0 92 84" preserveAspectRatio="none" aria-hidden="true">
        <path d={SHAPE} />
      </svg>
      <span className={styles.nume}>{name}</span>
      {goals > 0 && (
        <span className={styles.goluri} aria-hidden="true">
          {goals > MAX_BALLS ? (
            <>
              <i />
              {goals}
            </>
          ) : (
            Array.from({ length: goals }, (_, index) => <i key={index} />)
          )}
        </span>
      )}
    </span>
  )
}
