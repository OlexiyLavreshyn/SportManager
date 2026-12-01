import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { teamService } from '../services/team.service'
import { tournamentService } from '../services/tournament.service'
import { matchService } from '../services/match.service'
import MainLayout from '../layouts/MainLayout'
import StatusBadge from '../components/StatusBadge'
import LoadingSpinner from '../components/LoadingSpinner'

function StatCard({ label, value, icon, to, sub }) {
  const content = (
    <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 hover:border-[var(--primary)]/40 transition-colors">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wide">{label}</p>
          <p className="text-3xl font-bold text-[var(--foreground)] mt-1" style={{ fontFamily: 'Outfit, sans-serif' }}>{value}</p>
          {sub && <p className="text-xs text-[var(--muted-foreground)] mt-1">{sub}</p>}
        </div>
        <span className="text-2xl opacity-70">{icon}</span>
      </div>
    </div>
  )
  return to ? <Link to={to}>{content}</Link> : content
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [data, setData] = useState({ teams: [], tournaments: [], matches: [] })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const isOrg = user?.role === 'ORGANIZER'
    Promise.all([
      isOrg ? Promise.resolve([]) : teamService.getMyTeams().catch(() => []),
      isOrg ? tournamentService.getOrganizedTournaments().catch(() => []) : tournamentService.getMyTournaments().catch(() => []),
      isOrg ? Promise.resolve([]) : matchService.getMyMatches().catch(() => []),
    ]).then(([teams, tournaments, matches]) => {
      setData({ teams, tournaments, matches })
    }).finally(() => setLoading(false))
  }, [user])

  const isOrg = user?.role === 'ORGANIZER'

  const upcomingMatches = data.matches.filter(m => m.status === 'PENDING' || m.status === 'IN_PROGRESS')
  const recentResults = data.matches.filter(m => m.status === 'COMPLETED').slice(0, 3)
  const activeTournaments = data.tournaments.filter(t => t.status === 'IN_PROGRESS' || t.status === 'BRACKET_GENERATED')

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64"><LoadingSpinner size="lg" /></div>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <div className="p-6 lg:p-8 max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-[var(--foreground)]" style={{ fontFamily: 'Outfit, sans-serif' }}>
            Welcome back, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-sm text-[var(--muted-foreground)] mt-1">
            {isOrg ? 'Manage your tournaments and matches' : 'Track your teams, tournaments, and matches'}
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {isOrg ? (
            <>
              <StatCard label="My Tournaments" value={data.tournaments.length} icon="🏆" to="/organizer/tournaments" />
              <StatCard label="Active" value={activeTournaments.length} icon="⚡" sub="running now" />
              <StatCard label="Registration Open" value={data.tournaments.filter(t => t.status === 'REGISTRATION_OPEN').length} icon="📋" />
              <StatCard label="Completed" value={data.tournaments.filter(t => t.status === 'COMPLETED').length} icon="✅" />
            </>
          ) : (
            <>
              <StatCard label="My Teams" value={data.teams.length} icon="🛡️" to="/my-teams" />
              <StatCard label="Tournaments" value={data.tournaments.length} icon="🏆" to="/my-tournaments" />
              <StatCard label="Upcoming Matches" value={upcomingMatches.length} icon="⚔️" to="/my-matches" />
              <StatCard label="Wins" value={data.matches.filter(m => m.my_team_won).length} icon="🥇" />
            </>
          )}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Tournaments */}
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
              <h2 className="font-bold text-[var(--foreground)] text-sm uppercase tracking-wide" style={{ fontFamily: 'Outfit, sans-serif' }}>
                {isOrg ? 'My Tournaments' : 'My Tournaments'}
              </h2>
              <Link to={isOrg ? '/organizer/tournaments' : '/my-tournaments'} className="text-xs text-[var(--primary)] hover:underline">
                View all
              </Link>
            </div>
            {data.tournaments.length === 0 ? (
              <div className="px-5 py-8 text-center text-[var(--muted-foreground)] text-sm">
                {isOrg ? (
                  <>
                    <p>No tournaments yet.</p>
                    <Link to="/organizer/tournaments/create" className="text-[var(--primary)] hover:underline mt-1 inline-block">
                      Create your first tournament →
                    </Link>
                  </>
                ) : (
                  <>
                    <p>Not registered in any tournaments.</p>
                    <Link to="/tournaments" className="text-[var(--primary)] hover:underline mt-1 inline-block">
                      Browse tournaments →
                    </Link>
                  </>
                )}
              </div>
            ) : (
              <div className="divide-y divide-[var(--border)]">
                {data.tournaments.slice(0, 5).map(t => (
                  <Link
                    key={t.id}
                    to={isOrg ? `/organizer/tournaments/${t.id}` : `/tournaments/${t.id}`}
                    className="flex items-center justify-between px-5 py-3 hover:bg-[var(--muted)] transition-colors"
                  >
                    <div>
                      <p className="text-sm font-medium text-[var(--foreground)]">{t.name}</p>
                      <p className="text-xs text-[var(--muted-foreground)]">{t.sport || 'Sport'}</p>
                    </div>
                    <StatusBadge status={t.status} size="xs" />
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Matches / Quick Actions */}
          {isOrg ? (
            <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-[var(--border)]">
                <h2 className="font-bold text-[var(--foreground)] text-sm uppercase tracking-wide" style={{ fontFamily: 'Outfit, sans-serif' }}>
                  Quick Actions
                </h2>
              </div>
              <div className="p-5 grid grid-cols-2 gap-3">
                {[
                  { to: '/organizer/tournaments/create', icon: '➕', label: 'Create Tournament' },
                  { to: '/organizer/tournaments', icon: '🎯', label: 'Manage Tournaments' },
                  { to: '/tournaments', icon: '🏆', label: 'All Tournaments' },
                ].map(action => (
                  <Link
                    key={action.to}
                    to={action.to}
                    className="flex flex-col items-center gap-2 p-4 bg-[var(--muted)] rounded-lg hover:bg-[var(--secondary)] transition-colors text-center"
                  >
                    <span className="text-2xl">{action.icon}</span>
                    <span className="text-xs font-medium text-[var(--foreground)]">{action.label}</span>
                  </Link>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
                <h2 className="font-bold text-[var(--foreground)] text-sm uppercase tracking-wide" style={{ fontFamily: 'Outfit, sans-serif' }}>
                  Recent Results
                </h2>
                <Link to="/my-matches" className="text-xs text-[var(--primary)] hover:underline">View all</Link>
              </div>
              {recentResults.length === 0 ? (
                <div className="px-5 py-8 text-center text-[var(--muted-foreground)] text-sm">
                  No match results yet.
                </div>
              ) : (
                <div className="divide-y divide-[var(--border)]">
                  {recentResults.map(m => (
                    <Link
                      key={m.id}
                      to={`/matches/${m.id}`}
                      className="flex items-center justify-between px-5 py-3 hover:bg-[var(--muted)] transition-colors"
                    >
                      <div>
                        <p className="text-sm font-medium text-[var(--foreground)]">
                          {m.team1_name} vs {m.team2_name}
                        </p>
                        <p className="text-xs text-[var(--muted-foreground)]">Round {m.round}</p>
                      </div>
                      {m.result && (
                        <span className="font-mono text-sm font-bold text-[var(--foreground)]">
                          {m.result.team1_score} – {m.result.team2_score}
                        </span>
                      )}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  )
}
