import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { Player } from '../api/types'
import { ErrorMessage } from './ErrorMessage'
import styles from './GoalForm.module.css'

interface Props {
  scorer: Player
  onSubmit: (minute: number | null) => void
  onCancel: () => void
  saving: boolean
  error: Error | null
}

export function GoalForm({ scorer, onSubmit, onCancel, saving, error }: Props) {
  const [minute, setMinute] = useState('')
  const [invalid, setInvalid] = useState(false)
  const form = useRef<HTMLFormElement>(null)

  // Focusul pe formular, nu pe câmp: tastatura telefonului ar acoperi terenul.
  useEffect(() => form.current?.focus({ preventScroll: true }), [])

  function submit(event: FormEvent) {
    event.preventDefault()
    const value = parseMinute(minute)
    setInvalid(value === undefined)
    if (value !== undefined) onSubmit(value)
  }

  const shownError = invalid ? new Error('Minutul trebuie să fie între 1 și 120.') : error

  return (
    <form
      ref={form}
      className={styles.formular}
      tabIndex={-1}
      aria-labelledby="titlu-gol"
      onSubmit={submit}
    >
      <p id="titlu-gol" className={styles.titlu}>
        Gol marcat de {scorer.name}
      </p>
      <label>
        Minutul (opțional)
        <input
          inputMode="numeric"
          autoComplete="off"
          value={minute}
          onChange={(event) => setMinute(event.target.value)}
        />
      </label>
      {shownError && <ErrorMessage error={shownError} />}
      <div className="actiuni">
        <button className="buton" disabled={saving}>
          Adaugă golul
        </button>
        <button type="button" className="buton buton-simplu" disabled={saving} onClick={onCancel}>
          Renunță
        </button>
      </div>
    </form>
  )
}

/** null când câmpul este gol, undefined când valoarea nu este validă. */
function parseMinute(text: string): number | null | undefined {
  const value = text.trim()
  if (!value) return null
  const minute = Number(value)
  return /^\d+$/.test(value) && minute >= 1 && minute <= 120 ? minute : undefined
}
