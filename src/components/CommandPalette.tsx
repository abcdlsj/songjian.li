import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Calendar,
  Gamepad,
  GitBranch,
  Home,
  LayoutGrid,
  Mail,
  Pen,
  Search,
  SunMoon,
  X,
} from './Icons'
import { APPS } from '../data/apps'
import { GAMES } from '../data/games'

export interface CommandPaletteProps {
  open: boolean
  onClose: () => void
  siteMode: 'home' | 'apps'
  onGoHome: () => void
  onGoApps: () => void
  onSelectApp: (slug: string) => void
  onToggleTheme: () => void
  onCopyEmail: () => void
}

interface CmdItem {
  id: string
  title: string
  sub: string
  iconApp?: string
  iconGame?: string
  iconNode?: React.ReactNode
  run: () => void
}

export function CommandPalette({
  open,
  onClose,
  siteMode,
  onGoHome,
  onGoApps,
  onSelectApp,
  onToggleTheme,
  onCopyEmail,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('')
  const [activeIdx, setActiveIdx] = useState(0)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const listRef = useRef<HTMLDivElement | null>(null)

  const entries = useMemo<CmdItem[]>(() => {
    const base: CmdItem[] = [
      ...(siteMode === 'apps'
        ? [
            {
              id: 'home',
              title: 'Songjian Li',
              sub: 'songjian.li',
              iconNode: <Home size={15} strokeWidth={1.8} trigger="parent" />,
              run: onGoHome,
            },
          ]
        : []),
      {
        id: 'apps',
        title: 'Apps',
        sub: 'apps.songjian.li',
        iconNode: <LayoutGrid size={15} strokeWidth={1.8} trigger="parent" />,
        run: onGoApps,
      },
      {
        id: 'games',
        title: 'Games',
        sub: 'games.songjian.li',
        iconNode: <Gamepad size={15} strokeWidth={1.8} trigger="parent" />,
        run: () => window.open('https://games.songjian.li', '_blank', 'noreferrer'),
      },
      {
        id: 'blog',
        title: 'Blog',
        sub: 'blog.songjian.li',
        iconNode: <Pen size={15} strokeWidth={1.8} trigger="parent" />,
        run: () => window.open('https://blog.songjian.li', '_blank', 'noreferrer'),
      },
      {
        id: 'wrapped-2026',
        title: '2026 Wrapped',
        sub: 'songjian.li/wrapped/2026',
        iconNode: <Calendar size={15} strokeWidth={1.8} trigger="parent" />,
        run: () => {
          window.location.href =
            window.location.hostname === 'apps.songjian.li'
              ? 'https://songjian.li/wrapped/2026/'
              : '/wrapped/2026/'
        },
      },
      {
        id: 'github',
        title: 'GitHub',
        sub: '@abcdlsj',
        iconNode: <GitBranch size={15} strokeWidth={1.8} trigger="parent" />,
        run: () => window.open('https://github.com/abcdlsj', '_blank', 'noreferrer'),
      },
      {
        id: 'mail',
        title: 'Copy Mail',
        sub: 'github@songjian.li',
        iconNode: <Mail size={15} strokeWidth={1.8} trigger="parent" />,
        run: onCopyEmail,
      },
      {
        id: 'theme',
        title: 'Toggle Theme',
        sub: 'Light / Dark',
        iconNode: <SunMoon size={15} strokeWidth={1.8} trigger="parent" />,
        run: onToggleTheme,
      },
      ...APPS.map((a) => ({
        id: `app-${a.slug}`,
        title: a.name,
        sub: `apps.songjian.li/${a.slug}`,
        iconApp: a.icon,
        run: () => onSelectApp(a.slug),
      })),
      ...GAMES.map((g) => ({
        id: `game-${g.slug}`,
        title: g.name,
        sub: g.url.replace(/^https?:\/\//, '').replace(/\/$/, ''),
        iconGame: g.thumb,
        run: () => window.open(g.url, '_blank', 'noreferrer'),
      })),
    ]
    return base
  }, [siteMode, onGoHome, onGoApps, onSelectApp, onToggleTheme, onCopyEmail])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return entries
    return entries.filter((e) => `${e.title} ${e.sub}`.toLowerCase().includes(q))
  }, [entries, query])

  useEffect(() => {
    if (open) {
      setQuery('')
      setActiveIdx(0)
      requestAnimationFrame(() => inputRef.current?.focus())
    }
  }, [open])

  useEffect(() => {
    if (activeIdx >= filtered.length) setActiveIdx(0)
  }, [filtered.length, activeIdx])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      } else if (e.key === 'ArrowDown' && filtered.length) {
        e.preventDefault()
        setActiveIdx((i) => (i + 1) % filtered.length)
      } else if (e.key === 'ArrowUp' && filtered.length) {
        e.preventDefault()
        setActiveIdx((i) => (i - 1 + filtered.length) % filtered.length)
      } else if (e.key === 'Enter' && filtered[activeIdx]) {
        e.preventDefault()
        const target = filtered[activeIdx]
        onClose()
        target.run()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, filtered, activeIdx, onClose])

  useEffect(() => {
    if (!open) return
    const el = listRef.current?.querySelector(`[data-cmd-idx="${activeIdx}"]`)
    el?.scrollIntoView({ block: 'nearest' })
  }, [activeIdx, open])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Jump menu"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      className={`fixed inset-0 z-50 flex items-start justify-center px-4 pt-[15vh] transition-opacity duration-200 ${
        open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
      }`}
      style={{
        background: 'var(--backdrop)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
      }}
    >
      <div
        className={`modal-glass w-full max-w-[460px] overflow-hidden rounded-2xl transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-2.5 scale-[0.96] opacity-0'
        }`}
      >
        <div className="flex items-center gap-2.5 border-b hairline px-4 py-3.5">
          <Search
            size={15}
            strokeWidth={1.8}
            trigger="none"
            className="shrink-0 text-[var(--ink-muted)]"
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActiveIdx(0)
            }}
            placeholder="Search..."
            autoComplete="off"
            spellCheck={false}
            className="flex-1 bg-transparent text-[14px] text-[var(--ink)] outline-none placeholder:text-[var(--ink-muted)]"
          />
          <button
            type="button"
            data-kubai-trigger
            onClick={onClose}
            aria-label="Close"
            className="flex h-6 w-6 items-center justify-center rounded-md text-[var(--ink-muted)] transition-colors hover:bg-[var(--wash)] hover:text-[var(--ink)] cursor-pointer"
          >
            <X size={14} strokeWidth={1.8} trigger="parent" />
          </button>
        </div>

        <div ref={listRef} className="max-h-[340px] overflow-y-auto p-1.5">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-[13px] text-[var(--ink-muted)]">
              No results
            </div>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                data-kubai-trigger
                data-cmd-idx={idx}
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() => {
                  onClose()
                  item.run()
                }}
                className={`flex w-full items-center justify-between gap-3 rounded-[9px] px-2.5 py-2 text-left text-[13.5px] text-[var(--ink)] transition-colors cursor-pointer ${
                  idx === activeIdx ? 'bg-[var(--wash-strong)]' : 'bg-transparent'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-5 w-6 shrink-0 items-center justify-center text-[var(--ink-secondary)]">
                    {item.iconApp ? (
                      <img src={item.iconApp} alt="" className="h-5 w-5 rounded-[5px]" />
                    ) : item.iconGame ? (
                      <img
                        src={item.iconGame}
                        alt=""
                        className="h-4 w-6 rounded-[3.5px] object-cover"
                      />
                    ) : (
                      item.iconNode
                    )}
                  </span>
                  <span className="truncate">{item.title}</span>
                </span>
                <span className="font-mono-tabular shrink-0 text-[11.5px] text-[var(--ink-muted)]">
                  {item.sub}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
