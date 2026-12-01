import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ProtectedRoute, OrganizerRoute, GuestRoute } from './components/ProtectedRoute'

// Public pages
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import TournamentsPage from './pages/TournamentsPage'
import TournamentDetailPage from './pages/TournamentDetailPage'

// User pages
import DashboardPage from './pages/DashboardPage'
import MyTeamsPage from './pages/MyTeamsPage'
import MyTournamentsPage from './pages/MyTournamentsPage'
import MyMatchesPage from './pages/MyMatchesPage'
import MatchDetailPage from './pages/MatchDetailPage'

// Organizer pages
import OrganizerDashboard from './pages/organizer/OrganizerDashboard'
import OrganizerTournaments from './pages/organizer/OrganizerTournaments'
import CreateTournamentPage from './pages/organizer/CreateTournamentPage'
import OrganizerTournamentDetail from './pages/organizer/OrganizerTournamentDetail'
import MatchManagementPage from './pages/organizer/MatchManagementPage'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
          <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />
          <Route path="/tournaments" element={<ProtectedRoute><TournamentsPage /></ProtectedRoute>} />
          <Route path="/tournaments/:id" element={<ProtectedRoute><TournamentDetailPage /></ProtectedRoute>} />

          {/* User */}
          <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          <Route path="/my-teams" element={<ProtectedRoute><MyTeamsPage /></ProtectedRoute>} />
          <Route path="/my-tournaments" element={<ProtectedRoute><MyTournamentsPage /></ProtectedRoute>} />
          <Route path="/my-matches" element={<ProtectedRoute><MyMatchesPage /></ProtectedRoute>} />
          <Route path="/matches/:id" element={<ProtectedRoute><MatchDetailPage /></ProtectedRoute>} />

          {/* Organizer */}
          <Route path="/organizer" element={<OrganizerRoute><OrganizerDashboard /></OrganizerRoute>} />
          <Route path="/organizer/tournaments" element={<OrganizerRoute><OrganizerTournaments /></OrganizerRoute>} />
          <Route path="/organizer/tournaments/create" element={<OrganizerRoute><CreateTournamentPage /></OrganizerRoute>} />
          <Route path="/organizer/tournaments/:id" element={<OrganizerRoute><OrganizerTournamentDetail /></OrganizerRoute>} />
          <Route path="/organizer/tournaments/:tournamentId/matches/:matchId" element={<OrganizerRoute><MatchManagementPage /></OrganizerRoute>} />

          {/* Default */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
