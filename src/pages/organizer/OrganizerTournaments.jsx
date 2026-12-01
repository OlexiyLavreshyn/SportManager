import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import MainLayout from '../../layouts/MainLayout'
import { tournamentService } from '../../services/tournament.service'
import StatusBadge from '../../components/StatusBadge'
import LoadingSpinner from '../../components/LoadingSpinner'

export default function OrganizerTournaments() {
  const [tournaments, setTournaments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(null)

  const load = () => {
    tournamentService.getOrganizedTournaments()
      .then(setTournaments)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const handleDelete = async (t) => {
    if (!confirm(`Delete "${t.name}"? This cannot be undone.`)) return
    setDeleting(t.id)
    try {
      await tournamentService.delete(t.id)
      setTournaments(ts => ts.filter(x => x.id !== t.id))
    } catch (err) {
      alert(err.message)
    } finally {
      setDeleting(null)
    }
  }

  return (
    <MainLayout>
      <div className="p-6 lg:p-8 max-w-5xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-[var(--foreground)]" style={{ fontFamily: 'Outfit, sans-serif' }}>
              My Tournaments
            </h1>
            <p className="text-sm text-[var(--muted-foreground)] mt-1">Tournaments you organize</p>
          </div>
          <Link
            to="/organizer/tournaments/create"
            className="bg-[var(--primary)] hover:bg-orange-500 text-white font-semibold px-4 py-2 rounded-md text-sm transition-colors"
          >
            + Create Tournament
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>
        ) : error ? (
          <div className="bg-red-900/20 border border-red-800 text-red-400 text-sm px-4 py-3 rounded-lg">{error}</div>
        ) : tournaments.length === 0 ? (
          <div className="text-center py-16 bg-[var(--card)] border border-[var(--border)] rounded-xl">
            <p className="text-4xl mb-3">🎯</p>
            <p className="font-semibold text-[var(--foreground)]">No tournaments yet</p>
            <Link to="/organizer/tournaments/create" className="text-[var(--primary)] hover:underline mt-2 inline-block">
              Create your first tournament →
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {tournaments.map(t => (
              <div
                key={t.id}
                className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 hover:border-[var(--border)]/80 transition-colors"
              >
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="font-bold text-[var(--foreground)] text-base" style={{ fontFamily: 'Outfit, sans-serif' }}>
                        {t.name}
                      </h3>
                      <StatusBadge status={t.status} size="xs" />
                    </div>
                    <div className="flex items-center gap-4 text-xs text-[var(--muted-foreground)] font-mono">
                      {t.sport && <span>🏅 {t.sport}</span>}
                      <span>👥 {t.registered_teams ?? 0}/{t.max_teams}</span>
                      {t.start_date && <span>📅 {new Date(t.start_date).toLocaleDateString()}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/organizer/tournaments/${t.id}`}
                      className="px-3 py-1.5 text-xs font-medium bg-[var(--muted)] border border-[var(--border)] text-[var(--foreground)] rounded-md hover:bg-[var(--secondary)] transition-colors"
                    >
                      Manage
                    </Link>
                    <button
                      onClick={() => handleDelete(t)}
                      disabled={deleting === t.id}
                      className="px-3 py-1.5 text-xs font-medium bg-red-900/20 border border-red-900 text-red-400 rounded-md hover:bg-red-900/30 transition-colors disabled:opacity-60"
                    >
                      {deleting === t.id ? '…' : 'Delete'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  )
}
