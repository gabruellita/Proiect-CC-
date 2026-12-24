import styles from './ErrorMessage.module.css'

interface Props {
  error: Error
  onRetry?: () => void
}

export function ErrorMessage({ error, onRetry }: Props) {
  return (
    <div className={styles.eroare} role="alert">
      <p>{error.message}</p>
      {onRetry && (
        <button type="button" className="buton" onClick={onRetry}>
          Reîncearcă
        </button>
      )}
    </div>
  )
}
