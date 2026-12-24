import { Link } from 'react-router'

export function NotFoundPage({ message = 'Pagina nu există.' }: { message?: string }) {
  return (
    <>
      <h1>{message}</h1>
      <p>
        <Link to="/">Înapoi la meciuri</Link>
      </p>
    </>
  )
}
