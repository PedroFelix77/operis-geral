import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ProtectedRoutes } from '@/routes/ProtectedRoutes'
import { LoginPage } from '@/modules/auth/pages/LoginPage'
import { LoginSuccessPage } from '@/modules/auth/pages/LoginSuccessPage'
import { MainLayout } from '@/components/layout/MainLayout'
import { DashboardPage } from '@/modules/dashboard/pages/DashboardPage'
import { EmployeesPage } from '@/modules/employees/pages/EmployeesPage'
import { EmployeeDetailPage } from '@/modules/employees/pages/EmployeeDetailPage'
import { EpisPage } from '@/modules/epis/pages/EpisPage'
import { PositionsPage } from '@/modules/positions/pages/PositionsPage'
import { IncidentsPage } from '@/modules/incidents/pages/IncidentsPage'
import { TrainingsPage } from '@/modules/trainings/pages/TrainingsPage'
import { SectorsPage } from '@/modules/sectors/pages/SectorsPage'
import { EpiRequestsPage } from '@/modules/epi-requests/pages/EpiRequestsPage'
import { EpiRequestPublicPage } from '@/modules/epi-requests/pages/EpiRequestPublicPage'
import { ExamsPage } from '@/modules/exams/pages/ExamsPage'
import { UsersPage } from '@/modules/users/pages/UsersPage'
import { AuditPage } from '@/modules/audit/pages/AuditPage'

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/login-success" element={<LoginSuccessPage />} />

        {/* Public route — no auth required */}
        <Route path="/epi-request" element={<EpiRequestPublicPage />} />

        <Route element={<ProtectedRoutes />}>
          <Route element={<MainLayout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/employees" element={<EmployeesPage />} />
            <Route path="/employees/:id" element={<EmployeeDetailPage />} />
            <Route path="/epis" element={<EpisPage />} />
            <Route path="/positions" element={<PositionsPage />} />
            <Route path="/incidents" element={<IncidentsPage />} />
            <Route path="/trainings" element={<TrainingsPage />} />
            <Route path="/sectors" element={<SectorsPage />} />
            <Route path="/epi-requests" element={<EpiRequestsPage />} />
            <Route path="/exams" element={<ExamsPage />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/audit" element={<AuditPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
