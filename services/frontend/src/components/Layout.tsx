import { NavLink, Outlet } from 'react-router'
import styles from './Layout.module.css'

export function Layout() {
  return (
    <div className={styles.pagina}>
      <nav className={styles.meniu} aria-label="Meniu principal">
        <NavLink to="/" end>
          Meciuri
        </NavLink>
        <NavLink to="/jucatori">Jucători</NavLink>
      </nav>
      <main>
        <Outlet />
      </main>
      <footer className={styles.subsol}>Versiunea {import.meta.env.VITE_APP_VERSION || 'dev'}</footer>
    </div>
  )
}
