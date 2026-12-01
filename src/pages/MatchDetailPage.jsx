import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import MainLayout from '../layouts/MainLayout'
import { matchService } from '../services/match.service'
import { useAuth } from '../context/AuthContext'
import StatusBadge from '../components/StatusBadge'
import LoadingSpinner from '../components/LoadingSpinner'

export default function MatchDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const [match, setMatch] = useState(null)
  const [checkIns, setCheckIns] = useState([])
  const [loading, setLoading] = useState(true)
  const [checkingIn, setCheckingIn] = useState(false)
  const [checkInMsg, setCheckInMsg] = useState('')

  const load = async () => {
    try {
      const [m, ci] = await Promise.all([
        matchService.getById(id),
        matchService.getCheckIns(id).catch(() => []),
      ])
      setMatch(m)
      setCheckIns(ci)
    } catch {
      //
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [id])

  const handleCheckIn = async () => {
    setCheckingIn(true)
    setCheckInMsg('')
    try {
      await matchService.checkIn(id)
      setCheckInMsg('Checked in successfully!')
      await load()
    } catch (err) {
      setCheckInMsg(err.message)
    } finally {
      setCheckingIn(false)
    }
  }

  if (loading) {
    return <MainLayout><div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div></MainLayout>
  }

  if (!match) {
    return (
      <MainLayout>
        <div className="p-8 text-center text-[var(--muted-foreground)]">Match not found.</div>
      </MainLayout>
    )
  }

  const team1Won = match.winner_team_id === match.team1_id
  const team2Won = match.winner_team_id === match.team2_id

  return (
    <MainLayout>
      <div className="p-6 lg:p-8 max-w-2xl">
        <Link to="/my-matches" className="text-xs text-[var(--muted-foreground)] hover:text-[var(--primary)] mb-4 inline-flex items-center gap-1">
          ← My Matches
        </Link>

        <div className="flex items-center gap-3 mb-6">
          <h1 className="text-xl font-bold text-[var(--foreground)]" style={{ fontFamily: 'Outfit, sans-serif' }}>
            Match #{match.match_number}
          </h1>
          <StatusBadge status={match.status} />
        </div>

        {/* Scoreboard */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 mb-4">
          <p className="text-xs text-[var(--muted-foreground)] font-mono uppercase tracking-wide mb-4 text-center">
            Round {match.round} · {match.tournament_name || ''}
          </p>
          <div className="flex items-center justify-between gap-4">
            <div className={`flex-1 text-center ${team1Won ? 'text-[var(--primary)]' : 'text-[var(--foreground)]'}`}>
              <p className="font-bold text-base" style={{ fontFamily: 'Outfit, sans-serif' }}>
                {match.team1_name || 'TBD'}
              </p>
              {team1Won && <p className="text-xs text-[var(--primary)] font-mono mt-0.5">WINNER</p>}
            </div>
            <div className="text-center px-6">
              {match.result ? (
                <p className="font-black text-3xl font-mono text-[var(--foreground)]">
                  <span className={team1Won ? 'text-[var(--primary)]' : ''}>{match.result.team1_score}</span>
                  {' '}–{' '}
                  <span className={team2Won ? 'text-[var(--primary)]' : ''}>{match.result.team2_score}</span>
                </p>
              ) : (
                <p className="text-[var(--muted-foreground)] text-sm font-mono">vs</p>
              )}
            </div>
            <div className={`flex-1 text-center ${team2Won ? 'text-[var(--primary)]' : 'text-[var(--foreground)]'}`}>
              <p className="font-bold text-base" style={{ fontFamily: 'Outfit, sans-serif' }}>
                {match.team2_name || 'TBD'}
              </p>
              {team2Won && <p className="text-xs text-[var(--primary)] font-mono mt-0.5">WINNER</p>}
            </div>
          </div>
        </div>

        {/* Check-in */}
        {match.status === 'PENDING' && user?.role !== 'ORGANIZER' && (
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 mb-4">
            <h3 className="text-sm font-semibold text-[var(--foreground)] mb-3">Check-In</h3>
            <div className="flex items-center gap-3 flex-wrap">
              {checkIns.map(ci => (
                <span key={ci.id} className="text-xs bg-green-900/20 border border-green-800 text-green-400 px-2.5 py-1 rounded-md font-mono">
                  ✓ {ci.team_name}
                </span>
              ))}
            </div>
            <button
              onClick={handleCheckIn}
              disabled={checkingIn}
              className="mt-3 bg-[var(--primary)] hover:bg-orange-500 text-white font-semibold px-4 py-2 rounded-md text-sm transition-colors disabled:opacity-60"
            >
              {checkingIn ? 'Checking in…' : 'Check In My Team'}
            </button>
            {checkInMsg && (
              <p className={`mt-2 text-sm ${checkInMsg.includes('success') ? 'text-green-400' : 'text-red-400'}`}>
                {checkInMsg}
              </p>
            )}
          </div>
        )}

        {/* Check-in list */}
        {checkIns.length > 0 && (
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5">
            <h3 className="text-sm font-semibold text-[var(--foreground)] mb-3">Check-Ins ({checkIns.length})</h3>
            <div className="space-y-2">
              {checkIns.map(ci => (
                <div key={ci.id} className="flex items-center justify-between text-sm">
                  <span className="text-[var(--foreground)]">{ci.team_name}</span>
                  <span className="text-xs text-[var(--muted-foreground)] font-mono">
                    {new Date(ci.checked_in_at).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  )
}
