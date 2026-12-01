import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const NavLink = ({ to, icon, label, active }) => (
  <Link
    to={to}
    className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-all ${
      active
        ? 'bg-[var(--primary)]/10 text-[var(--primary)]'
        : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--secondary)]'
    }`}
  >
    <span className="text-base">{icon}</span>
    <span>{label}</span>
  </Link>
)

export default function MainLayout({ children }) {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const isOrganizer = user?.role === 'ORGANIZER'
  const path = location.pathname

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const userNav = [
    { to: '/dashboard', icon: '⚡', label: 'Dashboard' },
    { to: '/tournaments', icon: '🏆', label: 'Tournaments' },
    { to: '/my-teams', icon: '🛡️', label: 'My Teams' },
    { to: '/my-tournaments', icon: '📋', label: 'My Tournaments' },
    { to: '/my-matches', icon: '⚔️', label: 'My Matches' },
  ]

  const organizerNav = [
    { to: '/organizer', icon: '⚡', label: 'Dashboard' },
    { to: '/tournaments', icon: '🏆', label: 'All Tournaments' },
    { to: '/organizer/tournaments', icon: '🎯', label: 'My Tournaments' },
    { to: '/organizer/tournaments/create', icon: '➕', label: 'Create Tournament' },
  ]

  const nav = isOrganizer ? organizerNav : userNav

  return (
    <div className="flex min-h-screen bg-[var(--background)]">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-60 bg-[var(--card)] border-r border-[var(--border)] flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 lg:static lg:z-auto`}
      >
        {/* Logo */}
        <div className="px-4 py-4 border-b border-[var(--border)]">
          <Link to={isOrganizer ? '/organizer' : '/dashboard'} className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-[var(--primary)] rounded-md flex items-center justify-center text-white font-black text-sm">
              TM
            </div>
            <div>
              <div className="font-bold text-sm text-[var(--foreground)] leading-tight" style={{ fontFamily: 'Outfit, sans-serif' }}>Tournament</div>
              <div className="text-[10px] text-[var(--muted-foreground)] font-mono uppercase tracking-widest">Manager</div>
            </div>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {nav.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              icon={item.icon}
              label={item.label}
              active={path === item.to || (item.to !== '/dashboard' && item.to !== '/organizer' && path.startsWith(item.to))}
            />
          ))}
        </nav>

        {/* User */}
        <div className="px-3 py-3 border-t border-[var(--border)]">
          <div className="flex items-center gap-2.5 px-3 py-2 rounded-md bg-[var(--muted)]">
            <div className="w-7 h-7 rounded-full bg-[var(--primary)]/20 flex items-center justify-center text-[var(--primary)] font-bold text-xs">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-[var(--foreground)] truncate">{user?.name}</p>
              <p className="text-[10px] text-[var(--muted-foreground)] uppercase tracking-wide font-mono">{user?.role}</p>
            </div>
            <button
              onClick={handleLogout}
              className="text-[var(--muted-foreground)] hover:text-[var(--foreground)] text-xs ml-1 transition-colors"
              title="Logout"
            >
              ⏻
            </button>
          </div>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar (mobile) */}
        <header className="lg:hidden flex items-center justify-between px-4 h-14 border-b border-[var(--border)] bg-[var(--card)]">
          <button onClick={() => setSidebarOpen(true)} className="text-[var(--foreground)] text-xl">☰</button>
          <span className="font-bold text-sm" style={{ fontFamily: 'Outfit, sans-serif' }}>Tournament Manager</span>
          <div className="w-7 h-7 rounded-full bg-[var(--primary)]/20 flex items-center justify-center text-[var(--primary)] font-bold text-xs">
            {user?.name?.[0]?.toUpperCase()}
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
