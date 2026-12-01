import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import MainLayout from '../../layouts/MainLayout'
import { tournamentService } from '../../services/tournament.service'

export default function CreateTournamentPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '',
    description: '',
    sport: '',
    format: 'SINGLE_ELIMINATION',
    max_teams: 8,
    start_date: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const t = await tournamentService.create({
        ...form,
        max_teams: Number(form.max_teams),
        start_date: form.start_date || undefined,
      })
      navigate(`/organizer/tournaments/${t.id}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <MainLayout>
      <div className="p-6 lg:p-8 max-w-2xl">
        <Link to="/organizer/tournaments" className="text-xs text-[var(--muted-foreground)] hover:text-[var(--primary)] mb-4 inline-flex items-center gap-1">
          ← My Tournaments
        </Link>
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[var(--foreground)]" style={{ fontFamily: 'Outfit, sans-serif' }}>
            Create Tournament
          </h1>
          <p className="text-sm text-[var(--muted-foreground)] mt-1">Set up a new tournament</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 space-y-5">
          {error && (
            <div className="bg-red-900/20 border border-red-800 text-red-400 text-sm px-3 py-2 rounded-md">{error}</div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wide mb-1.5">
              Tournament Name *
            </label>
            <input
              type="text"
              value={form.name}
              onChange={set('name')}
              required
              placeholder="Spring Championship 2025"
              className="w-full bg-[var(--muted)] border border-[var(--border)] rounded-md px-3 py-2 text-sm text-[var(--foreground)] placeholder-[var(--muted-foreground)] focus:outline-none focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wide mb-1.5">
              Description
            </label>
            <textarea
              value={form.description}
              onChange={set('description')}
              rows={3}
              placeholder="Tournament description…"
              className="w-full bg-[var(--muted)] border border-[var(--border)] rounded-md px-3 py-2 text-sm text-[var(--foreground)] placeholder-[var(--muted-foreground)] focus:outline-none focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] transition-colors resize-none"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wide mb-1.5">
                Sport
              </label>
              <input
                type="text"
                value={form.sport}
                onChange={set('sport')}
                placeholder="Football, Basketball…"
                className="w-full bg-[var(--muted)] border border-[var(--border)] rounded-md px-3 py-2 text-sm text-[var(--foreground)] placeholder-[var(--muted-foreground)] focus:outline-none focus:border-[var(--primary)] transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wide mb-1.5">
                Format *
              </label>
              <select
                value={form.format}
                onChange={set('format')}
                className="w-full bg-[var(--muted)] border border-[var(--border)] rounded-md px-3 py-2 text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)] transition-colors"
              >
                <option value="SINGLE_ELIMINATION">Single Elimination</option>
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wide mb-1.5">
                Maximum Teams *
              </label>
              <input
                type="number"
                value={form.max_teams}
                onChange={set('max_teams')}
                min={2}
                max={64}
                required
                className="w-full bg-[var(--muted)] border border-[var(--border)] rounded-md px-3 py-2 text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)] transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wide mb-1.5">
                Start Date
              </label>
              <input
                type="date"
                value={form.start_date}
                onChange={set('start_date')}
                className="w-full bg-[var(--muted)] border border-[var(--border)] rounded-md px-3 py-2 text-sm text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)] transition-colors"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Link
              to="/organizer/tournaments"
              className="flex-1 text-center bg-[var(--muted)] border border-[var(--border)] text-[var(--foreground)] font-medium py-2.5 rounded-md text-sm hover:bg-[var(--secondary)] transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-[var(--primary)] hover:bg-orange-500 text-white font-semibold py-2.5 rounded-md text-sm transition-colors disabled:opacity-60"
            >
              {loading ? 'Creating…' : 'Create Tournament'}
            </button>
          </div>
        </form>
      </div>
    </MainLayout>
  )
}
