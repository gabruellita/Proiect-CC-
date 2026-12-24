import { useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { useCreateMatch } from '../api/queries'
import { ErrorMessage } from '../components/ErrorMessage'
import { localInputToIso, toLocalInput } from '../lib/dates'

export function NewMatchPage() {
  const navigate = useNavigate()
  const createMatch = useCreateMatch()
  const [invalid, setInvalid] = useState<Error | null>(null)
  const [form, setForm] = useState(() => ({
    location: '',
    playedAt: toLocalInput(new Date()),
    teamAName: 'Portocalii',
    teamBName: 'Albaștrii',
  }))
  const error = invalid ?? createMatch.error

  const field = (name: keyof typeof form) => ({
    value: form[name],
    onChange: (event: ChangeEvent<HTMLInputElement>) =>
      setForm({ ...form, [name]: event.target.value }),
  })

  function submit(event: FormEvent) {
    event.preventDefault()
    const problem = findProblem(form)
    setInvalid(problem ? new Error(problem) : null)
    if (problem) return
    createMatch.mutate(
      {
        location: form.location.trim(),
        playedAt: localInputToIso(form.playedAt),
        teamAName: form.teamAName.trim(),
        teamBName: form.teamBName.trim(),
      },
      { onSuccess: (match) => navigate(`/meciuri/${match.id}`) },
    )
  }

  return (
    <>
      <h1>Meci nou</h1>
      <form className="formular" onSubmit={submit}>
        <label>
          Locație
          <input {...field('location')} />
        </label>
        <label>
          Data și ora
          <input type="datetime-local" {...field('playedAt')} />
        </label>
        <label>
          Echipa în portocaliu
          <input {...field('teamAName')} />
        </label>
        <label>
          Echipa în albastru
          <input {...field('teamBName')} />
        </label>
        {error && <ErrorMessage error={error} />}
        <button className="buton" disabled={createMatch.isPending}>
          Creează meciul
        </button>
      </form>
    </>
  )
}

function findProblem(form: Record<'location' | 'playedAt' | 'teamAName' | 'teamBName', string>) {
  if (!form.location.trim()) return 'Scrie locația meciului.'
  if (!form.playedAt) return 'Alege data și ora meciului.'
  if (!form.teamAName.trim() || !form.teamBName.trim()) return 'Scrie numele ambelor echipe.'
  return null
}
