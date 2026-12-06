import { useCallback, useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { APPS, CATEGORIES, getAppBySlug, type Category, type Lang } from './data/apps'
import { TopBar } from './components/TopBar'
import { WorkCard } from './components/WorkCard'
import { AppDetail } from './components/AppDetail'
import { CommandPalette } from './components/CommandPalette'

function parseSlugFromPath(pathname: string): string | null {
  const match = pathname.replace(/\/+$/, '').match(/^\/apps\/([^/]+)$/)
  return match ? match[1] : null
}

function getInitialLang(): Lang {
  try {
    const params = new URLSearchParams(window.location.search)
    const q = params.get('lang')
    if (q === 'zh' || q === 'en') return q
    const saved = localStorage.getItem('sj-lang')
    if (saved === 'zh' || saved === 'en') return saved
    return navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en'
  } catch {
    return 'zh'
  }
}

function getInitialTheme(): 'light' | 'dark' {
  try {
    const params = new URLSearchParams(window.location.search)
    const t = params.get('theme')
    if (t === 'light' || t === 'dark') return t
    return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

export function App() {
  const [slug, setSlug] = useState<string | null>(() =>
    parseSlugFromPath(window.location.pathname),
  )
  const [lang, setLang] = useState<Lang>(getInitialLang)
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme)
  const [category, setCategory] = useState<Category>('all')
  const [focusedIdx, setFocusedIdx] = useState<number>(-1)
  const [paletteOpen, setPaletteOpen] = useState(false)

  const activeApp = useMemo(() => (slug ? getAppBySlug(slug) : undefined), [slug])

  const visibleApps = useMemo(
    () => (category === 'all' ? APPS : APPS.filter((a) => a.category === category)),
    [category],
  )

  const navigate = useCallback((nextSlug: string | null) => {
    const nextPath = nextSlug ? `/apps/${nextSlug}` : '/'
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath)
    }
    setSlug(nextSlug)
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [])

  useEffect(() => {
    function onPopState() {
      setSlug(parseSlugFromPath(window.location.pathname))
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en'
    try {
      localStorage.setItem('sj-lang', lang)
    } catch {
      // ignore
    }
  }, [lang])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    try {
      localStorage.setItem('sj-theme', theme)
    } catch {
      // ignore
    }
  }, [theme])

  useEffect(() => {
    if (activeApp) {
      document.title = `${activeApp.name} — Songjian Li`
    } else {
      document.title =
        lang === 'zh'
          ? 'Songjian Li — 独立软件作品集'
          : 'Songjian Li — Independent Software'
    }
  }, [activeApp, lang])

  // Global keyboard navigation: ⌘K / / for palette, J/K/Enter on gallery
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null
      const inInput =
        target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((v) => !v)
        return
      }
      if (inInput || paletteOpen) return

      if (e.key === '/') {
        e.preventDefault()
        setPaletteOpen(true)
        return
      }

      if (!activeApp) {
        if (e.key === 'j' || e.key === 'ArrowDown') {
          e.preventDefault()
          setFocusedIdx((i) => Math.min(i + 1, visibleApps.length - 1))
        } else if (e.key === 'k' || e.key === 'ArrowUp') {
          e.preventDefault()
          setFocusedIdx((i) => Math.max(i - 1, 0))
        } else if (e.key === 'Enter' && focusedIdx >= 0 && visibleApps[focusedIdx]) {
          e.preventDefault()
          navigate(visibleApps[focusedIdx].slug)
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeApp, paletteOpen, visibleApps, focusedIdx, navigate])

  useEffect(() => {
    setFocusedIdx(-1)
  }, [category, slug])

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <TopBar
        lang={lang}
        onToggleLang={setLang}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onOpenPalette={() => setPaletteOpen(true)}
        onGoHome={() => navigate(null)}
        totalCount={APPS.length}
      />

      <AnimatePresence mode="wait">
        {activeApp ? (
          <AppDetail
            key={activeApp.slug}
            app={activeApp}
            lang={lang}
            theme={theme}
            onBack={() => navigate(null)}
            onSelectApp={(next) => navigate(next)}
          />
        ) : (
          <motion.main
            key="gallery"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="mx-auto max-w-[1200px] px-5 pt-6 pb-20 sm:px-8 sm:pt-8"
          >
            {/* Compact Filter Bar — works start immediately below */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {CATEGORIES.map((cat) => {
                  const active = category === cat.id
                  const count =
                    cat.id === 'all'
                      ? APPS.length
                      : APPS.filter((a) => a.category === cat.id).length
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id)}
                      className={`relative rounded-full px-3 py-1 text-[12.5px] font-medium transition-colors cursor-pointer ${
                        active
                          ? 'text-[var(--accent-fg)]'
                          : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="cat-pill"
                          transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                          className="absolute inset-0 rounded-full bg-[var(--accent-bg)]"
                        />
                      )}
                      <span className="relative z-10">{cat.label[lang]}</span>
                      <span
                        className={`font-mono-tabular relative z-10 ml-1.5 text-[11px] ${
                          active ? 'opacity-65' : 'text-[var(--ink-muted)]'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  )
                })}
              </div>

              <span className="font-mono-tabular hidden text-[11px] text-[var(--ink-muted)] md:inline">
                {lang === 'zh' ? 'J / K 切换 · ⏎ 查看 · ⌘K 搜索' : 'J / K move · ⏎ open · ⌘K jump'}
              </span>
            </div>

            {/* 2-Column Editorial Gallery Grid */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
              {visibleApps.map((app, idx) => (
                <WorkCard
                  key={app.slug}
                  app={app}
                  lang={lang}
                  theme={theme}
                  focused={focusedIdx === idx}
                  index={idx}
                  onHover={() => setFocusedIdx(-1)}
                  onSelect={(next) => navigate(next)}
                />
              ))}
            </div>

            {/* Quiet Footer */}
            <footer className="mt-16 flex flex-col items-start justify-between gap-3 border-t hairline pt-6 text-[12.5px] text-[var(--ink-muted)] sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <span className="font-medium text-[var(--ink-secondary)]">Songjian Li</span>
                <span>·</span>
                <span className="font-mono-tabular">
                  brew tap abcdlsj/tap
                </span>
              </div>
              <div className="flex items-center gap-4">
                <a
                  href="https://github.com/abcdlsj"
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-[var(--ink)]"
                >
                  GitHub
                </a>
                <a
                  href="https://github.com/abcdlsj/homebrew-tap"
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-[var(--ink)]"
                >
                  Homebrew Tap
                </a>
              </div>
            </footer>
          </motion.main>
        )}
      </AnimatePresence>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        lang={lang}
        theme={theme}
        onSelectApp={(next) => navigate(next)}
        onToggleLang={() => setLang((l) => (l === 'zh' ? 'en' : 'zh'))}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
      />
    </div>
  )
}
export default App
