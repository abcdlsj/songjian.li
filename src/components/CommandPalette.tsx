import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Globe, Moon, Search, Sun } from 'lucide-react'
import { APPS, type Lang } from '../data/apps'

interface CommandPaletteProps {
  open: boolean
  onClose: () => void
  lang: Lang
  theme: 'light' | 'dark'
  onSelectApp: (slug: string) => void
  onToggleLang: () => void
  onToggleTheme: () => void
}

export function CommandPalette({
  open,
  onClose,
  lang,
  theme,
  onSelectApp,
  onToggleLang,
  onToggleTheme,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('')
  const [cursor, setCursor] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setQuery('')
      setCursor(0)
      requestAnimationFrame(() => inputRef.current?.focus())
    }
  }, [open])

  const items = useMemo(() => {
    const q = query.trim().toLowerCase()
    const matchedApps = APPS.filter((a) => {
      if (!q) return true
      return (
        a.name.toLowerCase().includes(q) ||
        a.slug.toLowerCase().includes(q) ||
        a.oneLiner.zh.toLowerCase().includes(q) ||
        a.oneLiner.en.toLowerCase().includes(q) ||
        a.platforms.some((p) => p.toLowerCase().includes(q))
      )
    }).map((app) => ({
      id: `app-${app.slug}`,
      kind: 'app' as const,
      app,
      run: () => {
        onSelectApp(app.slug)
        onClose()
      },
    }))

    const actions = [
      {
        id: 'action-lang',
        kind: 'action' as const,
        label: lang === 'zh' ? '切换语言 → English' : 'Switch language → 中文',
        icon: Globe,
        run: () => {
          onToggleLang()
          onClose()
        },
      },
      {
        id: 'action-theme',
        kind: 'action' as const,
        label:
          theme === 'dark'
            ? lang === 'zh'
              ? '切换外观 → 浅色'
              : 'Switch appearance → Light'
            : lang === 'zh'
              ? '切换外观 → 深色'
              : 'Switch appearance → Dark',
        icon: theme === 'dark' ? Sun : Moon,
        run: () => {
          onToggleTheme()
          onClose()
        },
      },
    ].filter((act) => !q || act.label.toLowerCase().includes(q))

    return [...matchedApps, ...actions]
  }, [query, lang, theme, onSelectApp, onToggleLang, onToggleTheme, onClose])

  useEffect(() => {
    setCursor(0)
  }, [query])

  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        setCursor((c) => (items.length ? (c + 1) % items.length : 0))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setCursor((c) => (items.length ? (c - 1 + items.length) % items.length : 0))
      } else if (e.key === 'Enter' && items[cursor]) {
        e.preventDefault()
        items[cursor].run()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, items, cursor, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 px-4 pt-[14vh] backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[520px] overflow-hidden rounded-2xl border hairline-strong bg-[var(--surface)] shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b hairline px-4 py-3">
              <Search className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  lang === 'zh'
                    ? '搜索作品名、平台或操作…'
                    : 'Jump to app, platform, or action…'
                }
                className="w-full bg-transparent text-[14px] text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none"
              />
              <kbd className="font-mono-tabular rounded border hairline px-1.5 py-0.5 text-[10px] text-[var(--ink-muted)]">
                ESC
              </kbd>
            </div>

            <div className="max-h-[360px] overflow-y-auto p-1.5">
              {items.length === 0 ? (
                <p className="px-3 py-8 text-center text-[13px] text-[var(--ink-muted)]">
                  {lang === 'zh' ? '没有匹配项' : 'No matching items'}
                </p>
              ) : (
                items.map((item, idx) => {
                  const active = idx === cursor
                  if (item.kind === 'app') {
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onMouseEnter={() => setCursor(idx)}
                        onClick={item.run}
                        className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left transition-colors cursor-pointer ${
                          active ? 'bg-[var(--stage)]' : ''
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <img
                            src={item.app.icon}
                            alt=""
                            className="h-6 w-6 shrink-0 rounded-[6px]"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-[13.5px] font-medium text-[var(--ink)]">
                                {item.app.name}
                              </span>
                              <span className="font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                                {item.app.version}
                              </span>
                            </div>
                            <p className="truncate text-[12px] text-[var(--ink-secondary)]">
                              {item.app.oneLiner[lang]}
                            </p>
                          </div>
                        </div>
                        <ArrowRight
                          className={`h-3.5 w-3.5 shrink-0 transition-opacity ${
                            active ? 'opacity-100 text-[var(--ink)]' : 'opacity-0'
                          }`}
                        />
                      </button>
                    )
                  }

                  const Icon = item.icon
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setCursor(idx)}
                      onClick={item.run}
                      className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] text-[var(--ink-secondary)] transition-colors cursor-pointer ${
                        active ? 'bg-[var(--stage)] text-[var(--ink)]' : ''
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  )
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
