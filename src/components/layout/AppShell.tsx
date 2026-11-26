import { BookOpen, Brain, LayoutDashboard, Library } from 'lucide-react'
import type { ReactNode } from 'react'
import type { NavPage } from '../../types'

interface AppShellProps {
  activePage: NavPage
  onNavigate: (page: NavPage) => void
  children: ReactNode
}

const NAV_ITEMS: { id: NavPage; label: string; icon: typeof LayoutDashboard }[] =
  [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'vocabulary', label: 'My Vocabulary', icon: Library },
    { id: 'flashcards', label: 'Flashcards', icon: BookOpen },
    { id: 'review', label: 'Smart Review', icon: Brain },
  ]

export function AppShell({ activePage, onNavigate, children }: AppShellProps) {
  return (
    <div className="flex min-h-dvh bg-kw-green text-kw-soft">
      <aside className="hidden w-60 shrink-0 flex-col bg-kw-bg-deep p-5 sm:flex">
        <div className="kw-card-lime mb-8 px-4 py-3">
          <div className="mb-2 flex items-center gap-2">
            <span className="kw-accent-dot" aria-hidden />
            <p className="text-xs font-black uppercase tracking-[0.18em] text-kw-green">
              K-Word
            </p>
          </div>
          <p className="text-lg font-black text-kw-green">Vocab Trainer</p>
        </div>
        <nav className="flex flex-col gap-2" aria-label="Main">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activePage === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                className={`flex items-center gap-3 rounded-[1.25rem] px-4 py-3 text-left text-sm font-extrabold transition ${
                  active
                    ? 'bg-kw-lime text-kw-green'
                    : 'bg-transparent text-kw-ice hover:bg-white/5'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            )
          })}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:hidden">
          <p className="font-black tracking-tight">K-Word</p>
          <div className="flex flex-wrap justify-end gap-2">
            {NAV_ITEMS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                className={`rounded-full px-3 py-1.5 text-xs font-extrabold ${
                  activePage === id
                    ? 'bg-kw-lime text-kw-green'
                    : 'bg-white/10 text-kw-ice'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </header>
        <main className="flex-1">{children}</main>
      </div>
    </div>
  )
}
