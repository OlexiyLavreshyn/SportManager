import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import MainLayout from '../../layouts/MainLayout'
import { matchService } from '../../services/match.service'
import StatusBadge from '../../components/StatusBadge'
import LoadingSpinner from '../../components/LoadingSpinner'

export default function MatchManagementPage() {
  const { tournamentId, matchId } = useParams()
  const [match, setMatch] = useState(null)
  const [checkIns, setCheckIns] = useState([])
  const [loading, setLoading] = useState(true)
  const [scores, setScores] = useState({ team1: '', team2: '' })
  const [submitting, setSubmitting] = useState(false)
  const [msg, setMsg] = useState({ type: '', text: '' })

  const load = async () => {
    try {
      const [m, ci] = await Promise.all([
        matchService.getById(matchId),
        matchService.getCheckIns(matchId).catch(() => []),
      ])
      setMatch(m)
      setCheckIns(ci)
      if (m.result) {
        setScores({ team1: String(m.result.team1_score), team2: String(m.result.team2_score) })
      }
    } catch {
      //
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [matchId])

  const handleSubmit = async (e) => {
    e.preventDefault()
    const t1 = parseInt(scores.team1)
    const t2 = parseInt(scores.team2)
    if (isNaN(t1) || isNaN(t2)) return
    if (t1 === t2) {
      setMsg({ type: 'error', text: 'Scores cannot be equal (no draws allowed in elimination).' })
      return
    }
    setSubmitting(true)
    setMsg({ type: '', text: '' })
    try {
      if (match.result) {
        await matchService.updateResult(matchId, t1, t2)
      } else {
        await matchService.submitResult(matchId, t1, t2)
      }
      setMsg({ type: 'success', text: 'Result saved. Bracket updated.' })
      await load()
    } catch (err) {
      setMsg({ type: 'error', text: err.message })
    } finally {
      setSubmitting(false)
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

  const hasResult = !!match.result
  const team1Won = match.winner_team_id === match.team1_id
  const team2Won = match.winner_team_id === match.team2_id

  return (
    <MainLayout>
      <div className="p-6 lg:p-8 max-w-2xl">
        <Link
          to={`/organizer/tournaments/${tournamentId}`}
          className="text-xs text-[var(--muted-foreground)] hover:text-[var(--primary)] mb-4 inline-flex items-center gap-1"
        >
          ← Tournament
        </Link>

        <div className="flex items-center gap-3 mb-6">
          <h1 className="text-xl font-bold text-[var(--foreground)]" style={{ fontFamily: 'Outfit, sans-serif' }}>
            Match #{match.match_number} — Round {match.round}
          </h1>
          <StatusBadge status={match.status} />
        </div>

        {/* Scoreboard */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 mb-4">
          <div className="flex items-center justify-between gap-4">
            <div className={`flex-1 text-center ${team1Won ? 'text-[var(--primary)]' : 'text-[var(--foreground)]'}`}>
              <p className="font-bold text-lg" style={{ fontFamily: 'Outfit, sans-serif' }}>
                {match.team1_name || 'TBD'}
              </p>
              {team1Won && <p className="text-xs text-[var(--primary)] font-mono mt-0.5">WINNER</p>}
            </div>
            <div className="text-center px-6">
              {hasResult ? (
                <p className="font-black text-3xl font-mono">
                  <span className={team1Won ? 'text-[var(--primary)]' : 'text-[var(--foreground)]'}>{match.result.team1_score}</span>
                  <span className="text-[var(--muted-foreground)]"> – </span>
                  <span className={team2Won ? 'text-[var(--primary)]' : 'text-[var(--foreground)]'}>{match.result.team2_score}</span>
                </p>
              ) : (
                <p className="text-[var(--muted-foreground)] text-lg">vs</p>
              )}
            </div>
            <div className={`flex-1 text-center ${team2Won ? 'text-[var(--primary)]' : 'text-[var(--foreground)]'}`}>
              <p className="font-bold text-lg" style={{ fontFamily: 'Outfit, sans-serif' }}>
                {match.team2_name || 'TBD'}
              </p>
              {team2Won && <p className="text-xs text-[var(--primary)] font-mono mt-0.5">WINNER</p>}
            </div>
          </div>
        </div>

        {/* Result form */}
        {match.status !== 'BYE' && (match.team1_id && match.team2_id) && (
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 mb-4">
            <h3 className="text-sm font-bold text-[var(--foreground)] mb-4" style={{ fontFamily: 'Outfit, sans-serif' }}>
              {hasResult ? 'Edit Result' : 'Enter Result'}
            </h3>
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-xs text-[var(--muted-foreground)] font-semibold uppercase tracking-wide mb-1.5">
                    {match.team1_name} Score
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={scores.team1}
                    onChange={e => setScores(s => ({ ...s, team1: e.target.value }))}
                    required
                    placeholder="0"
                    className="w-full bg-[var(--muted)] border border-[var(--border)] rounded-md px-3 py-2 text-sm text-[var(--foreground)] font-mono focus:outline-none focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--muted-foreground)] font-semibold uppercase tracking-wide mb-1.5">
                    {match.team2_name} Score
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={scores.team2}
                    onChange={e => setScores(s => ({ ...s, team2: e.target.value }))}
                    required
                    placeholder="0"
                    className="w-full bg-[var(--muted)] border border-[var(--border)] rounded-md px-3 py-2 text-sm text-[var(--foreground)] font-mono focus:outline-none focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] transition-colors"
                  />
                </div>
              </div>

              {msg.text && (
                <div className={`mb-3 text-sm px-3 py-2 rounded-md ${
                  msg.type === 'success'
                    ? 'bg-green-900/20 border border-green-800 text-green-400'
                    : 'bg-red-900/20 border border-red-800 text-red-400'
                }`}>
                  {msg.text}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[var(--primary)] hover:bg-orange-500 text-white font-semibold py-2.5 rounded-md text-sm transition-colors disabled:opacity-60"
              >
                {submitting ? 'Saving…' : hasResult ? 'Update Result' : 'Submit Result'}
              </button>

              {hasResult && (
                <p className="text-xs text-[var(--muted-foreground)] mt-2 text-center">
                  Changing this result will automatically update downstream matches.
                </p>
              )}
            </form>
          </div>
        )}

        {/* Check-ins */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5">
          <h3 className="text-sm font-semibold text-[var(--foreground)] mb-3">
            Check-Ins ({checkIns.length})
          </h3>
          {checkIns.length === 0 ? (
            <p className="text-xs text-[var(--muted-foreground)]">No check-ins yet.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {checkIns.map(ci => (
                <span key={ci.id} className="text-xs bg-green-900/20 border border-green-800 text-green-400 px-2.5 py-1 rounded-md font-mono">
                  ✓ {ci.team_name}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  )
}
