import { Route, Routes } from 'react-router'
import { Layout } from './components/Layout'
import { MatchesPage } from './pages/MatchesPage'
import { MatchPage } from './pages/MatchPage'
import { NewMatchPage } from './pages/NewMatchPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { PlayersPage } from './pages/PlayersPage'
import { RatingsPage } from './pages/RatingsPage'
import { ResultsPage } from './pages/ResultsPage'

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<MatchesPage />} />
        <Route path="jucatori" element={<PlayersPage />} />
        <Route path="meciuri/nou" element={<NewMatchPage />} />
        <Route path="meciuri/:id" element={<MatchPage />} />
        <Route path="meciuri/:id/note" element={<RatingsPage />} />
        <Route path="meciuri/:id/rezultate" element={<ResultsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
