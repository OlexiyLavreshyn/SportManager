import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import MainLayout from '../layouts/MainLayout'
import { tournamentService } from '../services/tournament.service'
import { teamService } from '../services/team.service'
import { useAuth } from '../context/AuthContext'
import StatusBadge from '../components/StatusBadge'
import BracketView from '../components/BracketView'
import LoadingSpinner from '../components/LoadingSpinner'

export default function TournamentDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const [tournament, setTournament] = useState(null)
  const [matches, setMatches] = useState([])
  const [bracket, setBracket] = useState([])
  const [myTeams, setMyTeams] = useState([])
  const [loading, setLoading] = useState(true)
  const [registering, setRegistering] = useState(false)
  const [registerError, setRegisterError] = useState('')
  const [selectedTeam, setSelectedTeam] = useState('')
  const [activeTab, setActiveTab] = useState('info')

  const load = async () => {
    try {
      

      const [t, m] = await Promise.all([
        tournamentService.getById(id),
        tournamentService.getMatches(id).catch(() => []),
      ]);

      console.log('TOURNAMENT FROM API:', t);
      console.log('REGISTRATIONS:', t?.registrations);
      console.log('REGISTRATIONS LENGTH:', t?.registrations?.length);

      setTournament(t);
      setMatches(m);

      if (t.status === 'BRACKET_GENERATED' || t.status === 'IN_PROGRESS' || t.status === 'COMPLETED') {
        const b = await tournamentService.getBracket(id).catch(() => [])
        setBracket(b)
      }

      if (user?.role !== 'ORGANIZER') {
        const teams = await teamService.getMyTeams().catch(() => [])
        setMyTeams(teams)
        if (teams.length > 0) setSelectedTeam(String(teams[0].id))
      }
    } catch {
      // error handled by null tournament
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [id])

  const registeredTeamIds = new Set(
    (tournament?.registrations || []).map(r => r.team_id)
  )

  const eligibleTeams = myTeams.filter(t => !registeredTeamIds.has(t.id))
  const canRegister = tournament?.status === 'REGISTRATION_OPEN' && eligibleTeams.length > 0

  const handleRegister = async () => {
    if (!selectedTeam) return
    setRegistering(true)
    setRegisterError('')
    try {
      await tournamentService.register(id, Number(selectedTeam))
      await load()
    } catch (err) {
      setRegisterError(err.message)
    } finally {
      setRegistering(false)
    }
  }

  if (loading) {
    return <MainLayout><div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div></MainLayout>
  }

  if (!tournament) {
    return (
      <MainLayout>
        <div className="p-8 text-center">
          <p className="text-[var(--muted-foreground)]">Tournament not found.</p>
          <Link to="/tournaments" className="text-[var(--primary)] hover:underline mt-2 inline-block">← Back</Link>
        </div>
      </MainLayout>
    )
  }

  const tabs = [
    { key: 'info', label: 'Info' },
    { key: 'teams', label: `Teams (${(tournament.registrations || []).length})` },
    ...(bracket.length > 0 ? [{ key: 'bracket', label: 'Bracket' }] : []),
    ...(matches.length > 0 ? [{ key: 'matches', label: 'Matches' }] : []),
  ]

  return (
    <MainLayout>
      <div className="p-6 lg:p-8 max-w-5xl">
        {/* Header */}
        <div className="mb-6">
          <Link to="/tournaments" className="text-xs text-[var(--muted-foreground)] hover:text-[var(--primary)] transition-colors mb-3 inline-flex items-center gap-1">
            ← All Tournaments
          </Link>
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-2xl font-bold text-[var(--foreground)]" style={{ fontFamily: 'Outfit, sans-serif' }}>
                {tournament.name}
              </h1>
              <div className="flex items-center gap-3 mt-2 flex-wrap">
                <StatusBadge status={tournament.status} />
                {tournament.sport && <span className="text-sm text-[var(--muted-foreground)]">🏅 {tournament.sport}</span>}
                <span className="text-sm text-[var(--muted-foreground)] font-mono">
                  👥 {(tournament.registrations || []).length}/{tournament.max_teams}
                </span>
              </div>
            </div>
            {canRegister && user?.role !== 'ORGANIZER' && (
              <div className="flex items-center gap-2 flex-wrap">
                {eligibleTeams.length > 1 && (
                  <select
                    value={selectedTeam}
                    onChange={e => setSelectedTeam(e.target.value)}
                    className="bg-[var(--card)] border border-[var(--border)] rounded-md px-3 py-2 text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)]"
                  >
                    {eligibleTeams.map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                )}
                <button
                  onClick={handleRegister}
                  disabled={registering}
                  className="bg-[var(--primary)] hover:bg-orange-500 text-white font-semibold px-4 py-2 rounded-md text-sm transition-colors disabled:opacity-60"
                >
                  {registering ? 'Registering…' : `Register ${eligibleTeams.length === 1 ? eligibleTeams[0].name : 'Team'}`}
                </button>
              </div>
            )}
          </div>
          {registerError && (
            <p className="text-red-400 text-sm mt-2">{registerError}</p>
          )}
        </div>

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

        {/* Tab Content */}
        {activeTab === 'info' && (
          <div className="grid lg:grid-cols-2 gap-4">
            <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 space-y-3">
              {[
                { label: 'Format', value: tournament.format?.replace('_', ' ') },
                { label: 'Sport', value: tournament.sport || '—' },
                { label: 'Max Teams', value: tournament.max_teams },
                { label: 'Start Date', value: tournament.start_date ? new Date(tournament.start_date).toLocaleDateString() : '—' },
                { label: 'Status', value: <StatusBadge status={tournament.status} /> },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between py-2 border-b border-[var(--border)] last:border-0">
                  <span className="text-xs text-[var(--muted-foreground)] uppercase tracking-wide font-semibold">{label}</span>
                  <span className="text-sm text-[var(--foreground)]">{value}</span>
                </div>
              ))}
            </div>
            {tournament.description && (
              <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5">
                <h3 className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wide mb-2">Description</h3>
                <p className="text-sm text-[var(--foreground)] leading-relaxed">{tournament.description}</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'teams' && (
          <div className="grid sm:grid-cols-2 gap-3">
            {(tournament.registrations || []).length === 0 ? (
              <p className="text-[var(--muted-foreground)] text-sm col-span-2">No teams registered yet.</p>
            ) : (
              (tournament.registrations || []).map(reg => (
                <div key={reg.id} className="bg-[var(--card)] border border-[var(--border)] rounded-lg px-4 py-3 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-md bg-[var(--primary)]/10 flex items-center justify-center text-[var(--primary)] font-bold text-xs">
                    {reg.team_name?.[0]?.toUpperCase()}
                  </div>
                  <span className="text-sm font-medium text-[var(--foreground)]">{reg.team_name}</span>
                </div>
              ))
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
                to={`/matches/${m.id}`}
                className="bg-[var(--card)] border border-[var(--border)] rounded-lg px-5 py-3 flex items-center justify-between hover:border-[var(--primary)]/40 transition-colors"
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
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  )
}
