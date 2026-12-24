const NO_CONNECTION = 'Nu există conexiune cu serverul. Verifică rețeaua și încearcă din nou.'
const NO_ANSWER = 'Serverul nu răspunde acum. Încearcă din nou peste câteva secunde.'

export class ApiError extends Error {
  /** Statusul HTTP sau 0 când cererea nu a ajuns la server. */
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE'

export async function request<T>(method: Method, path: string, body?: unknown): Promise<T> {
  let response: Response
  try {
    // Adresă completă, pentru că fetch din Node (în teste) nu acceptă adrese relative.
    response = await fetch(new URL(path, window.location.origin), {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, NO_CONNECTION)
  }

  if (response.status === 204) return undefined as T

  // Nginx răspunde cu HTML când backendul este oprit, deci corpul poate să nu fie JSON.
  const data: unknown = await response.json().catch(() => null)
  if (response.ok && data !== null) return data as T
  throw new ApiError(response.status, errorDetail(data) ?? NO_ANSWER)
}

function errorDetail(data: unknown): string | null {
  if (typeof data !== 'object' || data === null || !('detail' in data)) return null
  return typeof data.detail === 'string' && data.detail !== '' ? data.detail : null
}
