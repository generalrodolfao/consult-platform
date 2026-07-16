import { Route, Routes } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { DashboardPage } from '@/pages/DashboardPage'
import { ProjectsPage } from '@/pages/ProjectsPage'
import { ProjectBoardPage } from '@/pages/ProjectBoardPage'
import { ProjectMarginPage } from '@/pages/ProjectMarginPage'
import { ProjectSprintsPage } from '@/pages/ProjectSprintsPage'
import { TimesheetPage } from '@/pages/TimesheetPage'
import { PeoplePage } from '@/pages/PeoplePage'
import { ClientsPage } from '@/pages/ClientsPage'

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:id" element={<ProjectBoardPage />} />
        <Route path="/projects/:id/board" element={<ProjectBoardPage />} />
        <Route path="/projects/:id/sprints" element={<ProjectSprintsPage />} />
        <Route path="/projects/:id/margin" element={<ProjectMarginPage />} />
        <Route path="/timesheet" element={<TimesheetPage />} />
        <Route path="/people" element={<PeoplePage />} />
        <Route path="/clients" element={<ClientsPage />} />
      </Route>
    </Routes>
  )
}