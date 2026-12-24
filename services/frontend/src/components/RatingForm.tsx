import { useState, type FormEvent } from 'react'
import type { Player, Vote } from '../api/types'
import styles from './RatingForm.module.css'

const SCORES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

interface Props {
  raterId: number
  teammates: Player[]
  sending: boolean
  onSend: (vote: Vote) => void
}

export function RatingForm({ raterId, teammates, sending, onSend }: Props) {
  const [scores, setScores] = useState<ReadonlyMap<number, number>>(new Map())

  function submit(event: FormEvent) {
    event.preventDefault()
    onSend({ raterId, ratings: Array.from(scores, ([playerId, score]) => ({ playerId, score })) })
  }

  return (
    <form className={styles.formular} onSubmit={submit}>
      {teammates.map(({ id, name }) => (
        <fieldset key={id} className={styles.coleg} disabled={sending}>
          <legend>{name}</legend>
          <div className={styles.note}>
            {SCORES.map((score) => (
              <label key={score} className={styles.nota}>
                <input
                  type="radio"
                  name={`nota-${id}`}
                  checked={scores.get(id) === score}
                  onChange={() => setScores(new Map(scores).set(id, score))}
                />
                <span>{score}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <p role="status">
        Ai dat {scores.size} din {teammates.length} note.
      </p>
      <button className="buton" disabled={sending || scores.size < teammates.length}>
        Trimite notele
      </button>
    </form>
  )
}
