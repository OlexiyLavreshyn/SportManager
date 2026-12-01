import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import MainLayout from '../../layouts/MainLayout'
import { tournamentService } from '../../services/tournament.service'
import StatusBadge from '../../components/StatusBadge'
import LoadingSpinner from '../../components/LoadingSpinner'

export default function OrganizerDashboard() {
  const [tournaments, setTournaments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    tournamentService.getOrganizedTournaments()
      .then(setTournaments)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const counts = {
    total: tournaments.length,
    active: tournaments.filter(t => t.status === 'IN_PROGRESS').length,
    open: tournaments.filter(t => t.status === 'REGISTRATION_OPEN').length,
    completed: tournaments.filter(t => t.status === 'COMPLETED').length,
  }

  return (
    <MainLayout>
      <div className="p-6 lg:p-8 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-[var(--foreground)]" style={{ fontFamily: 'Outfit, sans-serif' }}>
            Organizer Dashboard
          </h1>
          <p className="text-sm text-[var(--muted-foreground)] mt-1">Manage your tournaments</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total', value: counts.total, icon: '🏆' },
            { label: 'Active', value: counts.active, icon: '⚡' },
            { label: 'Registration Open', value: counts.open, icon: '📋' },
            { label: 'Completed', value: counts.completed, icon: '✅' },
          ].map(s => (
            <div key={s.label} className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wide">{s.label}</p>
                  <p className="text-3xl font-bold text-[var(--foreground)] mt-1" style={{ fontFamily: 'Outfit, sans-serif' }}>{s.value}</p>
                </div>
                <span className="text-2xl opacity-70">{s.icon}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Tournaments list */}
          <div className="lg:col-span-2 bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
              <h2 className="font-bold text-[var(--foreground)] text-sm uppercase tracking-wide" style={{ fontFamily: 'Outfit, sans-serif' }}>
                My Tournaments
              </h2>
              <Link to="/organizer/tournaments" className="text-xs text-[var(--primary)] hover:underline">View all</Link>
            </div>
            {loading ? (
              <div className="flex justify-center py-8"><LoadingSpinner /></div>
            ) : tournaments.length === 0 ? (
              <div className="px-5 py-8 text-center text-[var(--muted-foreground)] text-sm">
                <p>No tournaments yet.</p>
                <Link to="/organizer/tournaments/create" className="text-[var(--primary)] hover:underline mt-1 inline-block">
                  Create your first tournament →
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-[var(--border)]">
                {tournaments.slice(0, 8).map(t => (
                  <Link
                    key={t.id}
                    to={`/organizer/tournaments/${t.id}`}
                    className="flex items-center justify-between px-5 py-3 hover:bg-[var(--muted)] transition-colors"
                  >
                    <div>
                      <p className="text-sm font-medium text-[var(--foreground)]">{t.name}</p>
                      <p className="text-xs text-[var(--muted-foreground)] font-mono">
                        {t.sport} · {t.registered_teams ?? 0}/{t.max_teams} teams
                      </p>
                    </div>
                    <StatusBadge status={t.status} size="xs" />
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[var(--border)]">
              <h2 className="font-bold text-[var(--foreground)] text-sm uppercase tracking-wide" style={{ fontFamily: 'Outfit, sans-serif' }}>
                Quick Actions
              </h2>
            </div>
            <div className="p-4 space-y-2">
              {[
                { to: '/organizer/tournaments/create', icon: '➕', label: 'Create Tournament', desc: 'Start a new tournament' },
                { to: '/organizer/tournaments', icon: '🎯', label: 'Manage Tournaments', desc: 'View and manage all' },
                { to: '/tournaments', icon: '🏆', label: 'All Tournaments', desc: 'Browse public list' },
              ].map(a => (
                <Link
                  key={a.to}
                  to={a.to}
                  className="flex items-center gap-3 p-3 rounded-lg bg-[var(--muted)] hover:bg-[var(--secondary)] transition-colors"
                >
                  <span className="text-xl">{a.icon}</span>
                  <div>
                    <p className="text-sm font-medium text-[var(--foreground)]">{a.label}</p>
                    <p className="text-xs text-[var(--muted-foreground)]">{a.desc}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  )
}
