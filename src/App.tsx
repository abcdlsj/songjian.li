import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { LayoutList, Rows } from './components/Icons'
import { APPS, CATEGORIES, getAppBySlug, type Category, type Lang } from './data/apps'
import { toggleThemeWithRipple, type Theme } from './lib/theme'
import { DotMatrixCanvas } from './components/DotMatrixCanvas'
import { PersonalHome } from './components/PersonalHome'
import { TopBar } from './components/TopBar'
import { WorkCard } from './components/WorkCard'
import { AppDetail } from './components/AppDetail'
import { CommandPalette } from './components/CommandPalette'

const EMAIL = 'github@songjian.li'
const EASE_QUINT = [0.22, 1, 0.36, 1] as const

type SiteMode = 'home' | 'apps'

function parsePath(pathname: string): { slug: string | null; isLegacy: boolean } {
  const clean = pathname.replace(/\/+$/, '')
  const legacyMatch = clean.match(/^\/apps\/([^/]+)$/)
  if (legacyMatch && getAppBySlug(legacyMatch[1])) {
    return { slug: legacyMatch[1], isLegacy: true }
  }
  const directMatch = clean.match(/^\/([^/]+)$/)
  if (directMatch && getAppBySlug(directMatch[1])) {
    return { slug: directMatch[1], isLegacy: false }
  }
  return { slug: null, isLegacy: false }
}

function resolveSiteMode(pathname: string, search: string): SiteMode {
  const params = new URLSearchParams(search)
  const forced = params.get('site')
  if (forced === 'home' || forced === 'apps') return forced

  const parsed = parsePath(pathname)
  if (parsed.slug) return 'apps'

  const host = window.location.hostname.toLowerCase()
  if (host === 'apps.songjian.li') return 'apps'
  if (host === 'songjian.li' || host === 'www.songjian.li') return 'home'

  // On localhost/preview domains: '/' defaults to PersonalHome unless '/apps'
  if (pathname.replace(/\/+$/, '') === '/apps') return 'apps'
  return 'home'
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

function getInitialTheme(): Theme {
  try {
    const params = new URLSearchParams(window.location.search)
    const t = params.get('theme')
    if (t === 'light' || t === 'dark') return t
    return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

function getInitialView(): 'editorial' | 'index' {
  try {
    const params = new URLSearchParams(window.location.search)
    const v = params.get('view')
    if (v === 'index' || v === 'editorial') return v
    const saved = localStorage.getItem('sj-view')
    if (saved === 'index' || saved === 'editorial') return saved
    return 'editorial'
  } catch {
    return 'editorial'
  }
}

function getInitialCategory(): Category {
  try {
    const params = new URLSearchParams(window.location.search)
    const c = params.get('category') as Category | null
    if (c && CATEGORIES.some((item) => item.id === c)) return c
    return 'all'
  } catch {
    return 'all'
  }
}

export function App() {
  const [siteMode, setSiteMode] = useState<SiteMode>(() =>
    resolveSiteMode(window.location.pathname, window.location.search),
  )
  const [slug, setSlug] = useState<string | null>(
    () => parsePath(window.location.pathname).slug,
  )
  const [lang, setLang] = useState<Lang>(getInitialLang)
  const [theme, setTheme] = useState<Theme>(getInitialTheme)
  const [category, setCategory] = useState<Category>(getInitialCategory)
  const [view, setView] = useState<'editorial' | 'index'>(getInitialView)
  const [cmdOpen, setCmdOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [emailCopied, setEmailCopied] = useState(false)

  // Magnetic spring highlight track for Index view
  const [hoveredIndexRow, setHoveredIndexRow] = useState<string | null>(null)
  const indexTrackRef = useRef<HTMLDivElement | null>(null)
  const indexSpringRef = useRef({
    y: 0,
    vy: 0,
    ty: 0,
    h: 56,
    vh: 0,
    th: 56,
    op: 0,
    top: 0,
    seeded: false,
    raf: null as number | null,
    last: 0,
  })

  const toastTimerRef = useRef<number | null>(null)
  const emailTimerRef = useRef<number | null>(null)

  const activeApp = useMemo(() => (slug ? getAppBySlug(slug) : undefined), [slug])

  const visibleApps = useMemo(
    () => (category === 'all' ? APPS : APPS.filter((a) => a.category === category)),
    [category],
  )

  const isProdPersonalDomain =
    window.location.hostname === 'songjian.li' ||
    window.location.hostname === 'www.songjian.li'
  const isProdAppsDomain = window.location.hostname === 'apps.songjian.li'

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => setToast(null), 1900)
  }, [])

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(EMAIL)
    } catch {
      // ignore
    }
    setEmailCopied(true)
    showToast(EMAIL)
    if (emailTimerRef.current) clearTimeout(emailTimerRef.current)
    emailTimerRef.current = window.setTimeout(() => setEmailCopied(false), 1700)
  }, [showToast])

  const handleToggleTheme = useCallback(
    (originEl?: HTMLElement | null) => {
      toggleThemeWithRipple(theme, setTheme, originEl)
    },
    [theme],
  )

  const navigateApp = useCallback(
    (nextSlug: string | null) => {
      if (isProdPersonalDomain) {
        window.location.href = nextSlug
          ? `https://apps.songjian.li/${nextSlug}`
          : 'https://apps.songjian.li'
        return
      }
      const nextPath = nextSlug ? `/${nextSlug}` : isProdAppsDomain ? '/' : '/apps'
      if (window.location.pathname !== nextPath || window.location.search) {
        window.history.pushState({}, '', nextPath)
      }
      setSiteMode('apps')
      setSlug(nextSlug)
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    },
    [isProdPersonalDomain, isProdAppsDomain],
  )

  const navigateSelfHosted = useCallback(() => {
    if (isProdPersonalDomain) {
      window.location.href = 'https://apps.songjian.li/?category=self-hosted'
      return
    }
    const nextPath = isProdAppsDomain ? '/?category=self-hosted' : '/apps?category=self-hosted'
    if (`${window.location.pathname}${window.location.search}` !== nextPath) {
      window.history.pushState({}, '', nextPath)
    }
    setCategory('self-hosted')
    setSiteMode('apps')
    setSlug(null)
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [isProdPersonalDomain, isProdAppsDomain])

  const navigatePersonalHome = useCallback(() => {
    if (isProdAppsDomain) {
      window.location.href = 'https://songjian.li'
      return
    }
    if (window.location.pathname !== '/' || window.location.search) {
      window.history.pushState({}, '', '/')
    }
    setSiteMode('home')
    setSlug(null)
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [isProdAppsDomain])

  useEffect(() => {
    const initial = parsePath(window.location.pathname)
    if (initial.isLegacy && initial.slug) {
      window.history.replaceState(
        {},
        '',
        `/${initial.slug}${window.location.search}${window.location.hash}`,
      )
    }
    function onPopState() {
      const parsed = parsePath(window.location.pathname)
      if (parsed.isLegacy && parsed.slug) {
        window.history.replaceState(
          {},
          '',
          `/${parsed.slug}${window.location.search}${window.location.hash}`,
        )
      }
      setSlug(parsed.slug)
      setSiteMode(resolveSiteMode(window.location.pathname, window.location.search))
      setCategory(getInitialCategory())
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  // Sync <html lang> with active site mode and UI language for typography rules (e.g. text-autospace)
  useEffect(() => {
    document.documentElement.lang =
      siteMode === 'home' ? 'en' : lang === 'zh' ? 'zh-CN' : 'en'
  }, [siteMode, lang])

  // Global ⌘K / / listener
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCmdOpen((o) => !o)
        return
      }
      const target = e.target as HTMLElement | null
      const typing =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target?.isContentEditable
      if (!cmdOpen && e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault()
        setCmdOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [cmdOpen])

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
    try {
      localStorage.setItem('sj-view', view)
    } catch {
      // ignore
    }
  }, [view])

  useEffect(() => {
    if (siteMode === 'home') {
      document.title = 'Songjian Li'
    } else if (activeApp) {
      document.title = `${activeApp.name} — Songjian Li`
    } else {
      document.title = 'Apps — Songjian Li'
    }
  }, [siteMode, activeApp])

  // Index magnetic track runner
  const kickIndexTrack = useCallback(() => {
    const sp = indexSpringRef.current
    if (sp.raf !== null) return
    sp.last = performance.now()
    const step = (now: number) => {
      const dt = Math.min((now - (sp.last || now)) / 1000, 0.032) || 0.016
      sp.last = now
      sp.vy = (sp.vy + (sp.ty - sp.y) * 460 * dt) * Math.exp(-34 * dt)
      sp.y += sp.vy * dt
      sp.vh = (sp.vh + (sp.th - sp.h) * 460 * dt) * Math.exp(-34 * dt)
      sp.h += sp.vh * dt
      sp.op += (sp.top - sp.op) * Math.min(1, dt * 18)

      if (indexTrackRef.current) {
        indexTrackRef.current.style.transform = `translate3d(0, ${sp.y.toFixed(2)}px, 0)`
        indexTrackRef.current.style.height = `${sp.h.toFixed(2)}px`
        indexTrackRef.current.style.opacity = sp.op.toFixed(3)
      }

      const done =
        Math.abs(sp.y - sp.ty) < 0.15 &&
        Math.abs(sp.h - sp.th) < 0.15 &&
        Math.abs(sp.op - sp.top) < 0.01
      if (!done) {
        sp.raf = requestAnimationFrame(step)
      } else {
        sp.raf = null
        if (sp.top === 0) sp.seeded = false
      }
    }
    sp.raf = requestAnimationFrame(step)
  }, [])

  const handleIndexRowHover = useCallback(
    (rowSlug: string, el: HTMLAnchorElement | null) => {
      if (!el) return
      setHoveredIndexRow(rowSlug)
      const sp = indexSpringRef.current
      sp.ty = el.offsetTop
      sp.th = el.offsetHeight
      sp.top = 1
      if (!sp.seeded) {
        sp.y = sp.ty
        sp.h = sp.th
        sp.seeded = true
      }
      kickIndexTrack()
    },
    [kickIndexTrack],
  )

  return (
    <>
      {siteMode === 'home' ? (
        <PersonalHome
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onOpenApps={() => {
            setCategory('all')
            navigateApp(null)
          }}
          onOpenSelfHosted={navigateSelfHosted}
          onOpenAppSlug={(s) => navigateApp(s)}
          onCopyEmail={handleCopyEmail}
          emailCopied={emailCopied}
        />
      ) : (
        <div className="relative min-h-screen bg-[var(--bg)] text-[var(--ink)]">
          <DotMatrixCanvas theme={theme} subtle interactiveClicks={false} />
          <div className="ambient-light pointer-events-none fixed inset-0 z-[1]" aria-hidden="true" />

          <TopBar
            lang={lang}
            onToggleLang={setLang}
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onGoPersonalHome={navigatePersonalHome}
            onGoAppsHome={() => navigateApp(null)}
            onOpenCmd={() => setCmdOpen(true)}
          />

          {activeApp ? (
            <AppDetail
              key={activeApp.slug}
              app={activeApp}
              lang={lang}
              theme={theme}
              onBack={() => navigateApp(null)}
              onSelectApp={(next) => navigateApp(next)}
            />
          ) : (
            <main className="relative z-10 mx-auto max-w-[1040px] px-5 pt-12 pb-24 sm:px-8 sm:pt-16">
              {/* Clean Geist Masthead — minimal, zero bloat */}
              <motion.section
                initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: 0.6, ease: EASE_QUINT }}
                className="mb-10 flex flex-wrap items-baseline justify-between gap-4 sm:mb-12"
              >
                <div className="flex items-baseline gap-3">
                  <h1 className="font-display text-[36px] leading-[1.06] font-medium tracking-[-0.045em] text-[var(--ink)] sm:text-[46px]">
                    Apps
                  </h1>
                  <span className="font-mono-tabular text-[13px] text-[var(--ink-muted)]">
                    {APPS.length}
                  </span>
                </div>

                <code className="font-mono-tabular rounded-lg border hairline bg-[var(--surface)] px-3 py-1.5 text-[12px] text-[var(--ink-secondary)] shadow-[inset_0_1px_0_var(--inner-highlight)]">
                  {category === 'self-hosted' ? 'self-hosted · docker / binary' : 'brew tap abcdlsj/tap'}
                </code>
              </motion.section>

              {/* Category Tabs & View Mode Toggle with shared spring indicators */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.08, ease: EASE_QUINT }}
                className="flex flex-wrap items-end justify-between gap-4 border-b hairline"
              >
                <div className="flex flex-wrap items-center gap-6" role="tablist">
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
                        role="tab"
                        aria-selected={active}
                        onClick={() => setCategory(cat.id)}
                        className={`relative pb-3 text-[13.5px] transition-colors cursor-pointer ${
                          active
                            ? 'font-medium text-[var(--ink)]'
                            : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                        }`}
                      >
                        <span>{cat.label[lang]}</span>
                        <span className="font-mono-tabular ml-1.5 text-[11.5px] opacity-60">
                          {count}
                        </span>
                        {active && (
                          <motion.span
                            layoutId="category-underline"
                            transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                            className="absolute right-0 bottom-0 left-0 h-[1.5px] bg-[var(--ink)]"
                          />
                        )}
                      </button>
                    )
                  })}
                </div>

                {/* Sliding View Mode Switcher */}
                <div
                  className="relative mb-2 inline-grid grid-cols-2 items-center rounded-full border hairline p-[2px] text-[12px]"
                  style={{ background: 'var(--seg-bg)' }}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-[2px] left-[2px] h-[calc(100%-4px)] w-[calc(50%-2px)] rounded-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{
                      background: 'var(--seg-thumb)',
                      boxShadow: 'var(--seg-thumb-shadow)',
                      transform: view === 'index' ? 'translateX(100%)' : 'translateX(0)',
                    }}
                  />
                  <button
                    type="button"
                    data-kubai-trigger
                    onClick={() => setView('editorial')}
                    aria-pressed={view === 'editorial'}
                    className={`relative z-[1] inline-flex items-center justify-center gap-1.5 px-2.5 py-1 transition-colors cursor-pointer ${
                      view === 'editorial'
                        ? 'font-medium text-[var(--ink)]'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <Rows size={14} strokeWidth={1.8} trigger="parent" />
                    <span>{lang === 'zh' ? '浏览' : 'Browse'}</span>
                  </button>
                  <button
                    type="button"
                    data-kubai-trigger
                    onClick={() => setView('index')}
                    aria-pressed={view === 'index'}
                    className={`relative z-[1] inline-flex items-center justify-center gap-1.5 px-2.5 py-1 transition-colors cursor-pointer ${
                      view === 'index'
                        ? 'font-medium text-[var(--ink)]'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <LayoutList size={14} strokeWidth={1.8} trigger="parent" />
                    <span>{lang === 'zh' ? '目录' : 'Index'}</span>
                  </button>
                </div>
              </motion.div>

              {/* Works List */}
              <section
                onMouseLeave={() => {
                  setHoveredIndexRow(null)
                  indexSpringRef.current.top = 0
                  kickIndexTrack()
                }}
                className={view === 'index' ? 'relative -mx-3.5 pt-2' : ''}
              >
                {view === 'index' && (
                  <div
                    ref={indexTrackRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute right-0 left-0 top-0 rounded-xl bg-[var(--wash)] opacity-0 will-change-transform"
                  />
                )}
                {visibleApps.map((app, idx) => (
                  <WorkCard
                    key={app.slug}
                    app={app}
                    lang={lang}
                    theme={theme}
                    view={view}
                    index={idx}
                    isDimmed={
                      view === 'index' &&
                      hoveredIndexRow !== null &&
                      hoveredIndexRow !== app.slug
                    }
                    onRowHover={(el) => handleIndexRowHover(app.slug, el)}
                    onSelect={(next) => navigateApp(next)}
                  />
                ))}
              </section>

              {/* Minimal Footer */}
              <footer className="mt-16 flex flex-col items-start justify-between gap-3 border-t hairline pt-6 text-[13px] text-[var(--ink-muted)] sm:flex-row sm:items-center">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={navigatePersonalHome}
                    className="font-medium text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink)] cursor-pointer"
                  >
                    songjian.li
                  </button>
                  <span className="opacity-40">·</span>
                  <code className="font-mono-tabular text-[12px]">brew tap abcdlsj/tap</code>
                </div>
                <div className="flex items-center gap-5">
                  <a
                    href="https://games.songjian.li"
                    target="_blank"
                    rel="noreferrer"
                    className="transition-colors hover:text-[var(--ink)]"
                  >
                    Games
                  </a>
                  <a
                    href="https://blog.songjian.li"
                    target="_blank"
                    rel="noreferrer"
                    className="transition-colors hover:text-[var(--ink)]"
                  >
                    Blog
                  </a>
                  <a
                    href="https://github.com/abcdlsj"
                    target="_blank"
                    rel="noreferrer"
                    className="transition-colors hover:text-[var(--ink)]"
                  >
                    GitHub
                  </a>
                </div>
              </footer>
            </main>
          )}
        </div>
      )}

      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        siteMode={siteMode}
        onGoHome={navigatePersonalHome}
        onGoApps={() => navigateApp(null)}
        onSelectApp={(s) => navigateApp(s)}
        onToggleTheme={() => handleToggleTheme()}
        onCopyEmail={handleCopyEmail}
      />

      {/* Floating Pill Toast */}
      <div
        role="status"
        aria-live="polite"
        className={`font-mono-tabular pointer-events-none fixed bottom-6 left-1/2 z-[200] rounded-full px-3.5 py-2 text-[12.5px] font-medium transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          toast
            ? '-translate-x-1/2 translate-y-0 scale-100 opacity-100'
            : '-translate-x-1/2 translate-y-3.5 scale-95 opacity-0'
        }`}
        style={{
          background: 'var(--tooltip-bg)',
          color: 'var(--tooltip-fg)',
          boxShadow: 'var(--tooltip-shadow)',
        }}
      >
        {toast ?? ''}
      </div>
    </>
  )
}

export default App
