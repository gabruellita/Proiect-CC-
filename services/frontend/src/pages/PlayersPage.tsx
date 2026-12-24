import { useState, type FormEvent } from 'react'
import { useAddPlayers, usePlayers } from '../api/queries'
import { ErrorMessage } from '../components/ErrorMessage'
import { QueryState } from '../components/QueryState'
import { parseNames } from '../lib/names'
import styles from './PlayersPage.module.css'

export function PlayersPage() {
  const players = usePlayers()
  const addPlayers = useAddPlayers()
  const [text, setText] = useState('')
  const [error, setError] = useState<Error | null>(null)

  function submit(event: FormEvent) {
    event.preventDefault()
    const names = parseNames(text)
    if (!names.length) {
      setError(new Error('Scrie cel puțin un nume.'))
      return
    }
    setError(null)
    addPlayers.mutate(names, {
      onSuccess: (result) => {
        setText(result.failed.join('\n'))
        setError(result.error)
      },
    })
  }

  return (
    <>
      <h1>Jucători</h1>
      <form className="formular" onSubmit={submit}>
        <label>
          Nume, câte unul pe rând
          <textarea
            rows={4}
            value={text}
            disabled={addPlayers.isPending}
            onChange={(event) => setText(event.target.value)}
          />
        </label>
        {error && <ErrorMessage error={error} />}
        <button className="buton" disabled={addPlayers.isPending}>
          Adaugă jucătorii
        </button>
      </form>
      <h2>Toți jucătorii</h2>
      <QueryState query={players}>
        {(list) =>
          list.length ? (
            <ul className={styles.lista}>
              {list.map((player) => (
                <li key={player.id}>{player.name}</li>
              ))}
            </ul>
          ) : (
            <p>Nu există jucători. Adaugă-i pe cei care vin la meci.</p>
          )
        }
      </QueryState>
    </>
  )
}
