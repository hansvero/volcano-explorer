import { Route, Routes } from 'react-router-dom'
import { SiteLayout } from './components/layout/SiteLayout'
import { ArExperience } from './features/ar/ArExperience'
import { ExploreExperience } from './features/explore/ExploreExperience'
import { MitigationExperience } from './features/mitigation/MitigationExperience'
import { LandingPage } from './pages/LandingPage'
import { NotFoundPage } from './pages/NotFoundPage'

function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<LandingPage />} />
        <Route path="/ar" element={<ArExperience />} />
        <Route path="/explore" element={<ExploreExperience />} />
        <Route path="/mitigation" element={<MitigationExperience />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App
