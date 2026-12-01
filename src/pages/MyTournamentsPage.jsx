import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import MainLayout from '../layouts/MainLayout'
import { tournamentService } from '../services/tournament.service'
import StatusBadge from '../components/StatusBadge'
import LoadingSpinner from '../components/LoadingSpinner'

export default function MyTournamentsPage() {
  const [tournaments, setTournaments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    tournamentService.getMyTournaments()
      .then(setTournaments)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  return (
    <MainLayout>
      <div className="p-6 lg:p-8 max-w-4xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[var(--foreground)]" style={{ fontFamily: 'Outfit, sans-serif' }}>
            My Tournaments
          </h1>
          <p className="text-sm text-[var(--muted-foreground)] mt-1">Tournaments your teams are registered in</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>
        ) : error ? (
          <div className="bg-red-900/20 border border-red-800 text-red-400 text-sm px-4 py-3 rounded-lg">{error}</div>
        ) : tournaments.length === 0 ? (
          <div className="text-center py-16 bg-[var(--card)] border border-[var(--border)] rounded-xl">
            <p className="text-4xl mb-3">📋</p>
            <p className="font-semibold text-[var(--foreground)]">No tournaments</p>
            <p className="text-sm text-[var(--muted-foreground)] mt-1 mb-4">Register your team in a tournament to see it here</p>
            <Link
              to="/tournaments"
              className="bg-[var(--primary)] hover:bg-orange-500 text-white font-semibold px-4 py-2 rounded-md text-sm transition-colors inline-block"
            >
              Browse Tournaments
            </Link>
          </div>
        ) : (
          <div className="grid gap-3">
            {tournaments.map(t => (
              <Link
                key={t.id}
                to={`/tournaments/${t.id}`}
                className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 hover:border-[var(--primary)]/40 transition-all group"
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-[var(--foreground)] group-hover:text-[var(--primary)] transition-colors" style={{ fontFamily: 'Outfit, sans-serif' }}>
                        {t.name}
                      </h3>
                      <StatusBadge status={t.status} size="xs" />
                    </div>
                    <div className="flex items-center gap-4 mt-1.5 text-xs text-[var(--muted-foreground)] font-mono">
                      {t.sport && <span>{t.sport}</span>}
                      {t.start_date && <span>📅 {new Date(t.start_date).toLocaleDateString()}</span>}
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
