import { useCallback, useEffect, useMemo, useState } from 'react'
import { LayoutList, Rows3 } from 'lucide-react'
import { APPS, CATEGORIES, getAppBySlug, type Category, type Lang } from './data/apps'
import { TopBar } from './components/TopBar'
import { WorkCard } from './components/WorkCard'
import { AppDetail } from './components/AppDetail'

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

export function App() {
  const [slug, setSlug] = useState<string | null>(
    () => parsePath(window.location.pathname).slug,
  )
  const [lang, setLang] = useState<Lang>(getInitialLang)
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme)
  const [category, setCategory] = useState<Category>('all')
  const [view, setView] = useState<'editorial' | 'index'>(getInitialView)

  const activeApp = useMemo(() => (slug ? getAppBySlug(slug) : undefined), [slug])

  const visibleApps = useMemo(
    () => (category === 'all' ? APPS : APPS.filter((a) => a.category === category)),
    [category],
  )

  const navigate = useCallback((nextSlug: string | null) => {
    const nextPath = nextSlug ? `/${nextSlug}` : '/'
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath)
    }
    setSlug(nextSlug)
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [])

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
    try {
      localStorage.setItem('sj-view', view)
    } catch {
      // ignore
    }
  }, [view])

  useEffect(() => {
    if (activeApp) {
      document.title = `${activeApp.name} — abcdlsj`
    } else {
      document.title =
        lang === 'zh'
          ? 'abcdlsj — 独立软件'
          : 'abcdlsj — Independent Software'
    }
  }, [activeApp, lang])

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <TopBar
        lang={lang}
        onToggleLang={setLang}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onGoHome={() => navigate(null)}
      />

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
        <main className="mx-auto max-w-[1040px] px-5 pt-10 pb-24 sm:px-8 sm:pt-14">
          {/* Calm Editorial Masthead */}
          <section className="mb-10 space-y-3 sm:mb-12">
            <h1 className="font-display text-[30px] leading-[1.15] font-semibold tracking-[-0.03em] text-[var(--ink)] sm:text-[38px]">
              {lang === 'zh' ? '独立软件' : 'Independent Software'}
            </h1>
            <p className="max-w-[58ch] text-[15px] leading-[1.7] text-[var(--ink-secondary)] sm:text-[16px]">
              {lang === 'zh'
                ? `共 ${APPS.length} 款本地优先的桌面与移动工具。全部开源，支持 Homebrew 一键安装。`
                : `${APPS.length} local-first desktop and mobile apps. Open source and installable via Homebrew.`}
            </p>
          </section>

          {/* Editorial Filter & View Bar (underline tabs, no bouncy pills) */}
          <div className="flex flex-wrap items-end justify-between gap-4 border-b hairline">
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
                      <span className="absolute right-0 bottom-0 left-0 h-[1.5px] bg-[var(--ink)]" />
                    )}
                  </button>
                )
              })}
            </div>

            {/* View mode toggle: Editorial Showcase vs Scannable Index */}
            <div className="flex items-center gap-1 pb-2 text-[12.5px]">
              <button
                type="button"
                onClick={() => setView('editorial')}
                aria-pressed={view === 'editorial'}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 transition-colors cursor-pointer ${
                  view === 'editorial'
                    ? 'bg-[var(--stage)] font-medium text-[var(--ink)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                <Rows3 className="h-3.5 w-3.5" />
                <span>{lang === 'zh' ? '浏览' : 'Browse'}</span>
              </button>
              <button
                type="button"
                onClick={() => setView('index')}
                aria-pressed={view === 'index'}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 transition-colors cursor-pointer ${
                  view === 'index'
                    ? 'bg-[var(--stage)] font-medium text-[var(--ink)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                <LayoutList className="h-3.5 w-3.5" />
                <span>{lang === 'zh' ? '目录' : 'Index'}</span>
              </button>
            </div>
          </div>

          {/* Works List */}
          <section className={view === 'index' ? 'pt-2' : ''}>
            {visibleApps.map((app, idx) => (
              <WorkCard
                key={app.slug}
                app={app}
                lang={lang}
                theme={theme}
                view={view}
                index={idx}
                onSelect={(next) => navigate(next)}
              />
            ))}
          </section>

          {/* Quiet Editorial Footer */}
          <footer className="mt-16 flex flex-col items-start justify-between gap-3 border-t hairline pt-6 text-[13px] text-[var(--ink-muted)] sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-medium text-[var(--ink-secondary)]">abcdlsj</span>
              <span className="opacity-40">·</span>
              <code className="font-mono-tabular text-[12px]">
                brew tap abcdlsj/tap
              </code>
            </div>
            <div className="flex items-center gap-5">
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
        </main>
      )}
    </div>
  )
}

export default App
