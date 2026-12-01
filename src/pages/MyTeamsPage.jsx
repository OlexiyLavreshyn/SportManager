import { useState, useEffect } from 'react'
import MainLayout from '../layouts/MainLayout'
import { teamService } from '../services/team.service'
import LoadingSpinner from '../components/LoadingSpinner'

function TeamModal({ team, onClose, onSaved }) {
  const [name, setName] = useState(team?.name || '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name.trim()) return
    setLoading(true)
    setError('')
    try {
      if (team) {
        await teamService.update(team.id, name.trim())
      } else {
        await teamService.create(name.trim())
      }
      onSaved()
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl w-full max-w-sm">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
          <h3 className="font-bold text-[var(--foreground)]" style={{ fontFamily: 'Outfit, sans-serif' }}>
            {team ? 'Edit Team' : 'Create Team'}
          </h3>
          <button onClick={onClose} className="text-[var(--muted-foreground)] hover:text-[var(--foreground)]">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="bg-red-900/20 border border-red-800 text-red-400 text-sm px-3 py-2 rounded-md">{error}</div>
          )}
          <div>
            <label className="block text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wide mb-1.5">
              Team Name
            </label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              required
              placeholder="Thunder Wolves"
              className="w-full bg-[var(--muted)] border border-[var(--border)] rounded-md px-3 py-2 text-sm text-[var(--foreground)] placeholder-[var(--muted-foreground)] focus:outline-none focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] transition-colors"
            />
          </div>
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-[var(--muted)] border border-[var(--border)] text-[var(--foreground)] font-medium py-2 rounded-md text-sm hover:bg-[var(--secondary)] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-[var(--primary)] text-white font-semibold py-2 rounded-md text-sm hover:bg-orange-500 transition-colors disabled:opacity-60"
            >
              {loading ? 'Saving…' : team ? 'Save Changes' : 'Create Team'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function MyTeamsPage() {
  const [teams, setTeams] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modal, setModal] = useState(null) // null | 'create' | team object
  const [deleting, setDeleting] = useState(null)

  const load = () => {
    setLoading(true)
    teamService.getMyTeams()
      .then(setTeams)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const handleDelete = async (team) => {
    if (!confirm(`Delete team "${team.name}"? This cannot be undone.`)) return
    setDeleting(team.id)
    try {
      await teamService.delete(team.id)
      setTeams(ts => ts.filter(t => t.id !== team.id))
    } catch (err) {
      alert(err.message)
    } finally {
      setDeleting(null)
    }
  }

  return (
    <MainLayout>
      <div className="p-6 lg:p-8 max-w-3xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-[var(--foreground)]" style={{ fontFamily: 'Outfit, sans-serif' }}>
              My Teams
            </h1>
            <p className="text-sm text-[var(--muted-foreground)] mt-1">Teams you own</p>
          </div>
          <button
            onClick={() => setModal('create')}
            className="bg-[var(--primary)] hover:bg-orange-500 text-white font-semibold px-4 py-2 rounded-md text-sm transition-colors"
          >
            + New Team
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>
        ) : error ? (
          <div className="bg-red-900/20 border border-red-800 text-red-400 text-sm px-4 py-3 rounded-lg">
            {error} <button onClick={load} className="underline ml-2">Retry</button>
          </div>
        ) : teams.length === 0 ? (
          <div className="text-center py-16 bg-[var(--card)] border border-[var(--border)] rounded-xl">
            <p className="text-4xl mb-3">🛡️</p>
            <p className="font-semibold text-[var(--foreground)]">No teams yet</p>
            <p className="text-sm text-[var(--muted-foreground)] mt-1 mb-4">Create your first team to join tournaments</p>
            <button
              onClick={() => setModal('create')}
              className="bg-[var(--primary)] hover:bg-orange-500 text-white font-semibold px-4 py-2 rounded-md text-sm transition-colors"
            >
              Create Team
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {teams.map(team => (
              <div
                key={team.id}
                className="bg-[var(--card)] border border-[var(--border)] rounded-xl px-5 py-4 flex items-center justify-between hover:border-[var(--border)]/80 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[var(--primary)]/10 flex items-center justify-center text-[var(--primary)] font-bold text-sm">
                    {team.name?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-[var(--foreground)] text-sm">{team.name}</p>
                    <p className="text-xs text-[var(--muted-foreground)] font-mono">
                      Created {new Date(team.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setModal(team)}
                    className="px-3 py-1.5 rounded-md text-xs font-medium bg-[var(--muted)] text-[var(--foreground)] hover:bg-[var(--secondary)] transition-colors border border-[var(--border)]"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(team)}
                    disabled={deleting === team.id}
                    className="px-3 py-1.5 rounded-md text-xs font-medium bg-red-900/20 text-red-400 border border-red-900 hover:bg-red-900/30 transition-colors disabled:opacity-60"
                  >
                    {deleting === team.id ? '…' : 'Delete'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {modal && (
          <TeamModal
            team={modal === 'create' ? null : modal}
            onClose={() => setModal(null)}
            onSaved={load}
          />
        )}
      </div>
    </MainLayout>
  )
}
