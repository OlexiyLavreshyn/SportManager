import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import MainLayout from '../layouts/MainLayout'
import { tournamentService } from '../services/tournament.service'
import StatusBadge from '../components/StatusBadge'
import LoadingSpinner from '../components/LoadingSpinner'

export default function TournamentsPage() {
  const [tournaments, setTournaments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')

  useEffect(() => {
    tournamentService.getAll()
      .then(setTournaments)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const filtered = tournaments.filter(t => {
    const matchesSearch = t.name.toLowerCase().includes(search.toLowerCase()) ||
      (t.sport || '').toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === 'ALL' || t.status === statusFilter
    return matchesSearch && matchesStatus
  })

  return (
    <MainLayout>
      <div className="p-6 lg:p-8 max-w-5xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[var(--foreground)]" style={{ fontFamily: 'Outfit, sans-serif' }}>
            Tournaments
          </h1>
          <p className="text-sm text-[var(--muted-foreground)] mt-1">Browse all tournaments</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search tournaments…"
            className="flex-1 bg-[var(--card)] border border-[var(--border)] rounded-md px-3 py-2 text-sm text-[var(--foreground)] placeholder-[var(--muted-foreground)] focus:outline-none focus:border-[var(--primary)] transition-colors"
          />
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="bg-[var(--card)] border border-[var(--border)] rounded-md px-3 py-2 text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)] transition-colors"
          >
            <option value="ALL">All Status</option>
            <option value="REGISTRATION_OPEN">Open</option>
            <option value="BRACKET_GENERATED">Bracket Set</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>
        ) : error ? (
          <div className="bg-red-900/20 border border-red-800 text-red-400 text-sm px-4 py-3 rounded-lg">{error}</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 bg-[var(--card)] border border-[var(--border)] rounded-xl">
            <p className="text-4xl mb-3">🏆</p>
            <p className="font-semibold text-[var(--foreground)]">No tournaments found</p>
            <p className="text-sm text-[var(--muted-foreground)] mt-1">Try adjusting your search filters</p>
          </div>
        ) : (
          <div className="grid gap-3">
            {filtered.map(t => (
              <Link
                key={t.id}
                to={`/tournaments/${t.id}`}
                className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 hover:border-[var(--primary)]/40 transition-all group"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-[var(--foreground)] text-base group-hover:text-[var(--primary)] transition-colors" style={{ fontFamily: 'Outfit, sans-serif' }}>
                        {t.name}
                      </h3>
                      <StatusBadge status={t.status} size="xs" />
                    </div>
                    {t.description && (
                      <p className="text-sm text-[var(--muted-foreground)] mt-1 line-clamp-1">{t.description}</p>
                    )}
                    <div className="flex items-center gap-4 mt-2 text-xs text-[var(--muted-foreground)] font-mono">
                      {t.sport && <span>🏅 {t.sport}</span>}
                      <span>👥 {t.registered_teams ?? 0}/{t.max_teams} teams</span>
                      {t.start_date && <span>📅 {new Date(t.start_date).toLocaleDateString()}</span>}
                      <span>📐 {t.format?.replace('_', ' ')}</span>
                    </div>
                  </div>
                  <span className="text-[var(--muted-foreground)] group-hover:text-[var(--primary)] transition-colors">→</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  )
}
