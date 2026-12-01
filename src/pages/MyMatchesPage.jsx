import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import MainLayout from '../layouts/MainLayout'
import { matchService } from '../services/match.service'
import StatusBadge from '../components/StatusBadge'
import LoadingSpinner from '../components/LoadingSpinner'

export default function MyMatchesPage() {
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    matchService.getMyMatches()
      .then(setMatches)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const upcoming = matches.filter(m => m.status === 'PENDING' || m.status === 'IN_PROGRESS')
  const completed = matches.filter(m => m.status === 'COMPLETED')

  const MatchRow = ({ m }) => (
    <Link
      to={`/matches/${m.id}`}
      className="bg-[var(--card)] border border-[var(--border)] rounded-xl px-5 py-4 flex items-center justify-between hover:border-[var(--primary)]/40 transition-all group"
    >
      <div>
        <div className="flex items-center gap-2 flex-wrap mb-1">
          <span className="text-sm font-semibold text-[var(--foreground)] group-hover:text-[var(--primary)] transition-colors">
            {m.team1_name || 'TBD'} <span className="text-[var(--muted-foreground)] font-normal">vs</span> {m.team2_name || 'TBD'}
          </span>
          <StatusBadge status={m.status} size="xs" />
        </div>
        <div className="flex items-center gap-3 text-xs text-[var(--muted-foreground)] font-mono">
          <span>{m.tournament_name}</span>
          <span>Round {m.round}</span>
          {m.checked_in !== undefined && (
            <span className={m.checked_in ? 'text-green-400' : 'text-yellow-500'}>
              {m.checked_in ? '✓ Checked in' : '○ Not checked in'}
            </span>
          )}
        </div>
      </div>
      {m.result && (
        <div className="text-right">
          <p className="font-mono font-bold text-[var(--foreground)]">
            {m.result.team1_score} – {m.result.team2_score}
          </p>
          {m.winner_team_id && (
            <p className="text-xs text-[var(--primary)] font-medium">
              {m.winner_team_id === m.team1_id ? m.team1_name : m.team2_name} wins
            </p>
          )}
        </div>
      )}
    </Link>
  )

  return (
    <MainLayout>
      <div className="p-6 lg:p-8 max-w-4xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[var(--foreground)]" style={{ fontFamily: 'Outfit, sans-serif' }}>
            My Matches
          </h1>
          <p className="text-sm text-[var(--muted-foreground)] mt-1">Matches for your registered teams</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>
        ) : error ? (
          <div className="bg-red-900/20 border border-red-800 text-red-400 text-sm px-4 py-3 rounded-lg">{error}</div>
        ) : matches.length === 0 ? (
          <div className="text-center py-16 bg-[var(--card)] border border-[var(--border)] rounded-xl">
            <p className="text-4xl mb-3">⚔️</p>
            <p className="font-semibold text-[var(--foreground)]">No matches yet</p>
            <p className="text-sm text-[var(--muted-foreground)] mt-1">Register your team in a tournament to participate</p>
          </div>
        ) : (
          <div className="space-y-6">
            {upcoming.length > 0 && (
              <div>
                <h2 className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wide mb-3">Upcoming</h2>
                <div className="space-y-2">
                  {upcoming.map(m => <MatchRow key={m.id} m={m} />)}
                </div>
              </div>
            )}
            {completed.length > 0 && (
              <div>
                <h2 className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wide mb-3">Completed</h2>
                <div className="space-y-2">
                  {completed.map(m => <MatchRow key={m.id} m={m} />)}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </MainLayout>
  )
}
