import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import MainLayout from '../../layouts/MainLayout'
import { tournamentService } from '../../services/tournament.service'
import StatusBadge from '../../components/StatusBadge'
import BracketView from '../../components/BracketView'
import LoadingSpinner from '../../components/LoadingSpinner'

export default function OrganizerTournamentDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [tournament, setTournament] = useState(null)
  const [matches, setMatches] = useState([])
  const [bracket, setBracket] = useState([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState('')
  const [actionMsg, setActionMsg] = useState({ type: '', text: '' })
  const [activeTab, setActiveTab] = useState('overview')

  const load = async () => {
    try {
      const t = await tournamentService.getById(id)
      setTournament(t)
      const m = await tournamentService.getMatches(id).catch(() => [])
      setMatches(m)
      if (['IN_PROGRESS', 'COMPLETED'].includes(t.status)) {
        const b = await tournamentService.getBracket(id).catch(() => [])
        setBracket(b)
      }
    } catch {
      //
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [id])

  const action = async (fn, label) => {
    setActionLoading(label)
    setActionMsg({ type: '', text: '' })
    try {
      await fn()
      setActionMsg({ type: 'success', text: `${label} successful.` })
      await load()
    } catch (err) {
      setActionMsg({ type: 'error', text: err.message })
    } finally {
      setActionLoading('')
    }
  }

  const handleOpenReg = () => action(
    () => tournamentService.update(id, { status: 'REGISTRATION_OPEN' }),
    'Open Registration'
  )
  const handleCloseReg = () => action(
    () => tournamentService.closeRegistration(id),
    'Close Registration'
  )
  const handleGenerateBracket = () => {
    if (!confirm('Generate bracket? This will lock registrations and create all matches.')) return
    action(() => tournamentService.generateBracket(id), 'Generate Bracket')
  }

  if (loading) {
    return <MainLayout><div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div></MainLayout>
  }

  if (!tournament) {
    return (
      <MainLayout>
        <div className="p-8 text-center text-[var(--muted-foreground)]">Tournament not found.</div>
      </MainLayout>
    )
  }

  const regs = tournament.registrations || []
  const status = tournament.status

  const tabs = [
    { key: 'overview', label: 'Overview' },
    { key: 'teams', label: `Teams (${regs.length})` },
    ...(bracket.length > 0 ? [{ key: 'bracket', label: 'Bracket' }] : []),
    ...(matches.length > 0 ? [{ key: 'matches', label: `Matches (${matches.length})` }] : []),
  ]

  return (
    <MainLayout>
      <div className="p-6 lg:p-8 max-w-5xl">
        <Link to="/organizer/tournaments" className="text-xs text-[var(--muted-foreground)] hover:text-[var(--primary)] mb-4 inline-flex items-center gap-1">
          ← My Tournaments
        </Link>

        <div className="flex items-start justify-between gap-4 flex-wrap mb-6">
          <div>
            <h1 className="text-2xl font-bold text-[var(--foreground)]" style={{ fontFamily: 'Outfit, sans-serif' }}>
              {tournament.name}
            </h1>
            <div className="flex items-center gap-3 mt-2 flex-wrap">
              <StatusBadge status={status} />
              {tournament.sport && <span className="text-sm text-[var(--muted-foreground)]">🏅 {tournament.sport}</span>}
              <span className="text-sm text-[var(--muted-foreground)] font-mono">👥 {regs.length}/{tournament.max_teams}</span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap gap-2">
            {status === 'DRAFT' && (
              <button
                onClick={handleOpenReg}
                disabled={!!actionLoading}
                className="px-3 py-1.5 text-xs font-semibold bg-green-900/30 border border-green-800 text-green-400 rounded-md hover:bg-green-900/50 transition-colors disabled:opacity-60"
              >
                {actionLoading === 'Open Registration' ? '…' : 'Open Registration'}
              </button>
            )}
            {status === 'REGISTRATION_OPEN' && (
              <button
                onClick={handleCloseReg}
                disabled={!!actionLoading}
                className="px-3 py-1.5 text-xs font-semibold bg-yellow-900/30 border border-yellow-800 text-yellow-400 rounded-md hover:bg-yellow-900/50 transition-colors disabled:opacity-60"
              >
                {actionLoading === 'Close Registration' ? '…' : 'Close Registration'}
              </button>
            )}
            {status === 'REGISTRATION_CLOSED' && regs.length >= 2 && (
              <button
                onClick={handleGenerateBracket}
                disabled={!!actionLoading}
                className="px-3 py-1.5 text-xs font-semibold bg-blue-900/30 border border-blue-800 text-blue-400 rounded-md hover:bg-blue-900/50 transition-colors disabled:opacity-60"
              >
                {actionLoading === 'Generate Bracket' ? 'Generating…' : 'Generate Bracket'}
              </button>
            )}
          </div>
        </div>

        {actionMsg.text && (
          <div className={`mb-4 text-sm px-3 py-2 rounded-md ${
            actionMsg.type === 'success'
              ? 'bg-green-900/20 border border-green-800 text-green-400'
              : 'bg-red-900/20 border border-red-800 text-red-400'
          }`}>
            {actionMsg.text}
          </div>
        )}

        {/* Tabs */}
        <div className="border-b border-[var(--border)] mb-6">
          <div className="flex gap-0">
            {tabs.map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.key
                    ? 'border-[var(--primary)] text-[var(--primary)]'
                    : 'border-transparent text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {activeTab === 'overview' && (
          <div className="grid lg:grid-cols-2 gap-4">
            <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 space-y-3">
              {[
                { label: 'Format', value: tournament.format?.replace('_', ' ') },
                { label: 'Max Teams', value: tournament.max_teams },
                { label: 'Registered', value: regs.length },
                { label: 'Start Date', value: tournament.start_date ? new Date(tournament.start_date).toLocaleDateString() : '—' },
                { label: 'Status', value: <StatusBadge status={status} /> },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between py-2 border-b border-[var(--border)] last:border-0">
                  <span className="text-xs text-[var(--muted-foreground)] uppercase tracking-wide font-semibold">{label}</span>
                  <span className="text-sm text-[var(--foreground)]">{value}</span>
                </div>
              ))}
            </div>

            {/* State guide */}
            <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5">
              <h3 className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wide mb-3">Status Flow</h3>
              {['DRAFT','REGISTRATION_OPEN','REGISTRATION_CLOSED','IN_PROGRESS','COMPLETED'].map((s, i) => (
                <div key={s} className={`flex items-center gap-2 py-1.5 ${i > 0 ? 'border-t border-[var(--border)]' : ''}`}>
                  <div className={`w-2 h-2 rounded-full ${s === status ? 'bg-[var(--primary)]' : 'bg-[var(--border)]'}`} />
                  <span className={`text-xs ${s === status ? 'text-[var(--primary)] font-semibold' : 'text-[var(--muted-foreground)]'}`}>
                    {s.replace(/_/g, ' ')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'teams' && (
          <div>
            {status === 'REGISTRATION_OPEN' && (
              <p className="text-xs text-green-400 bg-green-900/20 border border-green-800 rounded-md px-3 py-2 mb-4">
                Registration is open. Teams can join until you close registration.
              </p>
            )}
            {regs.length === 0 ? (
              <p className="text-[var(--muted-foreground)] text-sm py-8 text-center">No teams registered yet.</p>
            ) : (
              <div className="grid sm:grid-cols-2 gap-3">
                {regs.map((reg, i) => (
                  <div key={reg.id} className="bg-[var(--card)] border border-[var(--border)] rounded-lg px-4 py-3 flex items-center gap-3">
                    <span className="text-xs font-mono text-[var(--muted-foreground)] w-5">{i + 1}</span>
                    <div className="w-7 h-7 rounded-md bg-[var(--primary)]/10 flex items-center justify-center text-[var(--primary)] font-bold text-xs">
                      {reg.team_name?.[0]?.toUpperCase()}
                    </div>
                    <span className="text-sm font-medium text-[var(--foreground)]">{reg.team_name}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'bracket' && (
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-auto">
            <BracketView rounds={bracket} />
          </div>
        )}

        {activeTab === 'matches' && (
          <div className="space-y-2">
            {matches.map(m => (
              <Link
                key={m.id}
                to={`/organizer/tournaments/${id}/matches/${m.id}`}
                className="bg-[var(--card)] border border-[var(--border)] rounded-xl px-5 py-3 flex items-center justify-between hover:border-[var(--primary)]/40 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <span className="text-xs text-[var(--muted-foreground)] font-mono w-16">R{m.round} M{m.match_number}</span>
                  <span className="text-sm font-medium text-[var(--foreground)]">
                    {m.team1_name || 'TBD'} <span className="text-[var(--muted-foreground)]">vs</span> {m.team2_name || 'TBD'}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  {m.result && (
                    <span className="font-mono text-sm font-bold text-[var(--foreground)]">
                      {m.result.team1_score} – {m.result.team2_score}
                    </span>
                  )}
                  <StatusBadge status={m.status} size="xs" />
                  <span className="text-[var(--muted-foreground)] text-sm">→</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  )
}
