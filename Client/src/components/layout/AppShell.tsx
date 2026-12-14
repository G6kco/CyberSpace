import { ChevronLeft, Menu, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../features/auth/AuthContext'
import { navigation } from '../../routes/navigation'
import { Logo, LogoMark } from '../ui/Logo'

export function AppShell() {
  const { user, signOut } = useAuth()
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const closeRef = useRef<HTMLButtonElement>(null)
  useEffect(() => { setMobileOpen(false) }, [location.pathname])
  useEffect(() => {
    if (mobileOpen) closeRef.current?.focus()
    const listener = (event: KeyboardEvent) => { if (event.key === 'Escape') setMobileOpen(false) }
    document.addEventListener('keydown', listener)
    return () => document.removeEventListener('keydown', listener)
  }, [mobileOpen])
  if (!user) return null
  const roleLabel = user.role === 'admin' ? 'Administrator' : 'Student'

  const sidebar = (compact: boolean, showCollapse: boolean) => (
    <div className="flex h-full flex-col justify-between gap-10 px-5 py-8">
      <div className="flex flex-col gap-10">
        <div className={compact ? 'flex justify-center' : 'px-2'}>{compact ? <LogoMark size={28} label="CyberSpace" /> : <Logo />}</div>
        <nav className="flex flex-col gap-1" aria-label={`${user.role} navigation`}>
          {navigation[user.role].map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              title={compact ? label : undefined}
              className={({ isActive }) => `flex min-h-11 items-center rounded-full text-sm transition ${compact ? 'justify-center px-0' : 'gap-3 px-4'} ${isActive ? 'bg-primary font-semibold text-white' : 'text-secondary hover:bg-subtle hover:text-strong'}`}
            >
              <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
              {compact ? <span className="sr-only">{label}</span> : <span>{label}</span>}
            </NavLink>
          ))}
        </nav>
      </div>
      <div className={`flex flex-col gap-3 ${compact ? 'items-center' : 'px-2'}`}>
        <div className="flex min-w-0 items-center gap-2.5" title={compact ? `${user.name} · ${user.email}` : undefined}>
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-border-strong text-xs font-semibold text-strong">{user.initials}</div>
          {!compact && <div className="min-w-0"><p className="truncate text-[13px] font-semibold text-strong">{user.name}</p><p className="truncate text-xs text-secondary">{roleLabel}</p></div>}
        </div>
        <div className={`flex items-center ${compact ? 'flex-col gap-2' : 'gap-4'}`}>
          {!compact && <button type="button" onClick={signOut} className="py-2 text-[13px] text-secondary hover:text-strong">Sign out</button>}
          {showCollapse && (
            <button
              type="button"
              onClick={() => setCollapsed((value) => !value)}
              className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border border-border bg-white text-secondary hover:bg-subtle hover:text-strong ${compact ? '' : 'ml-auto'}`}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              <ChevronLeft className={`h-3.5 w-3.5 transition-transform ${collapsed ? 'rotate-180' : ''}`} />
            </button>
          )}
        </div>
      </div>
    </div>
  )

  return <div className="min-h-screen bg-app">
    <aside className={`fixed inset-y-0 left-0 z-40 hidden border-r border-border bg-sidebar transition-[width] duration-200 lg:block ${collapsed ? 'w-22' : 'w-62'}`}>{sidebar(collapsed, true)}</aside>
    {mobileOpen && <div className="fixed inset-0 z-50 lg:hidden"><button className="absolute inset-0 bg-[#1a1a1a]/40" onClick={() => setMobileOpen(false)} aria-label="Close navigation overlay" /><aside className="relative h-full w-[min(86vw,280px)] bg-sidebar shadow-xl"><button ref={closeRef} onClick={() => setMobileOpen(false)} className="absolute right-4 top-7 z-10 grid h-9 w-9 place-items-center rounded-full text-secondary hover:bg-subtle" aria-label="Close navigation"><X className="h-5 w-5" /></button>{sidebar(false, false)}</aside></div>}
    <div className={`transition-[padding] duration-200 ${collapsed ? 'lg:pl-22' : 'lg:pl-62'}`}>
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-border bg-white/95 px-4 py-3.5 backdrop-blur sm:px-6 lg:hidden">
        <Logo />
        <button onClick={() => setMobileOpen(true)} className="grid h-11 w-11 place-items-center rounded-full border border-border text-strong hover:bg-subtle" aria-label="Open navigation"><Menu className="h-5 w-5" /></button>
      </header>
      <main className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:px-14 lg:py-12"><Outlet /></main>
    </div>
  </div>
}
