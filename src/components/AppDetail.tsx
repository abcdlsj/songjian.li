import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Maximize2,
} from 'lucide-react'
import { APPS, type AppEntry, type Lang } from '../data/apps'
import { resolveShotSrc } from './WorkCard'
import { Lightbox } from './Lightbox'

interface AppDetailProps {
  app: AppEntry
  lang: Lang
  theme: 'light' | 'dark'
  onBack: () => void
  onSelectApp: (slug: string) => void
}

export function AppDetail({
  app,
  lang,
  theme,
  onBack,
  onSelectApp,
}: AppDetailProps) {
  const [shotIdx, setShotIdx] = useState(0)
  const [copied, setCopied] = useState(false)
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null)

  useEffect(() => {
    setShotIdx(0)
    setCopied(false)
    setLightboxIdx(null)
  }, [app.slug])

  const currentIndex = APPS.findIndex((a) => a.slug === app.slug)
  const prevApp = APPS[(currentIndex - 1 + APPS.length) % APPS.length]
  const nextApp = APPS[(currentIndex + 1) % APPS.length]

  const brewCmd = `brew install --cask abcdlsj/tap/${app.brewCask}`

  const resolvedImages = useMemo(
    () =>
      app.screenshots
        .map((s) => ({
          src: resolveShotSrc(s, lang, theme) ?? s.src,
          caption: s.label[lang],
          fit: s.fit,
        }))
        .filter((s) => Boolean(s.src)),
    [app.screenshots, lang, theme],
  )

  const activeShot = resolvedImages[shotIdx] ?? resolvedImages[0]

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (lightboxIdx !== null) return
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      if (e.key === 'Escape') onBack()
      if (e.key === '[') onSelectApp(prevApp.slug)
      if (e.key === ']') onSelectApp(nextApp.slug)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lightboxIdx, onBack, onSelectApp, prevApp.slug, nextApp.slug])

  async function handleCopyBrew() {
    try {
      await navigator.clipboard.writeText(brewCmd)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // ignore
    }
  }

  return (
    <motion.article
      key={app.slug}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto max-w-[1040px] px-5 pt-6 pb-24 sm:px-8 sm:pt-10"
    >
      {/* Navigation strip */}
      <div className="mb-8 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="group inline-flex items-center gap-2 text-[13px] font-medium text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink)] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
          <span>{lang === 'zh' ? '全部作品' : 'All Works'}</span>
        </button>

        <div className="flex items-center gap-3">
          <span className="font-mono-tabular text-[12px] text-[var(--ink-muted)]">
            {app.index} / {String(APPS.length).padStart(2, '0')}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onSelectApp(prevApp.slug)}
              title={`${prevApp.name} ([)`}
              className="flex h-7 w-7 items-center justify-center rounded-md border hairline bg-[var(--surface)] text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onSelectApp(nextApp.slug)}
              title={`${nextApp.name} (])`}
              className="flex h-7 w-7 items-center justify-center rounded-md border hairline bg-[var(--surface)] text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)] cursor-pointer"
            >
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* App Identity Header */}
      <header className="mb-8 space-y-5">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <img
              src={app.icon}
              alt={app.name}
              className="h-14 w-14 shrink-0 rounded-2xl border hairline object-cover shadow-xs"
            />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-baseline gap-2.5">
                <h1 className="text-[28px] leading-tight font-semibold tracking-[-0.03em] text-[var(--ink)] sm:text-[32px]">
                  {app.name}
                </h1>
                <span className="font-mono-tabular rounded-md border hairline bg-[var(--surface)] px-2 py-0.5 text-[12px] text-[var(--ink-secondary)]">
                  {app.version}
                </span>
              </div>
              <p className="text-[13px] text-[var(--ink-muted)]">
                {app.platforms.join(' · ')}
              </p>
            </div>
          </div>

          {/* Primary Links */}
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`https://github.com/${app.repo}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--accent-bg)] px-4 text-[13px] font-medium text-[var(--accent-fg)] transition-opacity hover:opacity-90"
            >
              <span>GitHub</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <a
              href={`https://github.com/${app.repo}/releases/latest`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border hairline-strong bg-[var(--surface)] px-3.5 text-[13px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--stage)]"
            >
              <span>{lang === 'zh' ? '下载最新版本' : 'Latest Release'}</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
            </a>
          </div>
        </div>

        <p className="max-w-[740px] text-[16px] leading-[1.68] text-[var(--ink-secondary)] sm:text-[17px]">
          {app.summary[lang]}
        </p>

        {/* One-click Homebrew command */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyBrew}
            className="group inline-flex max-w-full items-center gap-3 rounded-xl border hairline bg-[var(--surface)] px-3.5 py-2 text-left transition-colors hover:border-[var(--border-strong)] cursor-pointer"
          >
            <code className="font-mono-tabular truncate text-[12.5px] text-[var(--ink)]">
              <span className="mr-2 select-none text-[var(--ink-muted)]">$</span>
              {brewCmd}
            </code>
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[var(--stage)] text-[var(--ink-secondary)] transition-colors group-hover:text-[var(--ink)]">
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            </span>
          </button>
          <AnimatePresence>
            {copied && (
              <motion.span
                initial={{ opacity: 0, x: -4 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="text-[12px] text-[var(--ink-secondary)]"
              >
                {lang === 'zh' ? '已复制命令' : 'Copied'}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Primary HD Screenshot Stage */}
      <section className="mb-14 space-y-3">
        <div className="group relative overflow-hidden rounded-2xl border hairline bg-[var(--stage)]">
          {activeShot ? (
            <>
              <div
                onClick={() => setLightboxIdx(shotIdx)}
                className="flex aspect-[16/10] w-full cursor-zoom-in items-center justify-center p-5 sm:p-8"
              >
                <AnimatePresence mode="wait">
                  <motion.img
                    key={activeShot.src}
                    src={activeShot.src}
                    alt={`${app.name} — ${activeShot.caption}`}
                    initial={{ opacity: 0, scale: 0.988 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.988 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    className={`shot-shadow rounded-lg object-contain ${
                      activeShot.fit === 'portrait'
                        ? 'h-full w-auto max-w-full'
                        : 'max-h-full max-w-full'
                    }`}
                  />
                </AnimatePresence>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIdx(shotIdx)}
                aria-label={lang === 'zh' ? '全屏查看原图' : 'View full size'}
                className="absolute right-4 bottom-4 flex h-8 items-center gap-1.5 rounded-lg border hairline bg-[var(--surface)]/90 px-2.5 text-[11.5px] text-[var(--ink-secondary)] opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100 hover:text-[var(--ink)] cursor-pointer"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                <span>{lang === 'zh' ? '放大' : 'Zoom'}</span>
              </button>
            </>
          ) : (
            <div className="flex aspect-[16/10] w-full flex-col items-center justify-center gap-3 text-center">
              <img src={app.icon} alt={app.name} className="h-16 w-16 rounded-2xl" />
              <p className="text-[13px] text-[var(--ink-muted)]">
                {lang === 'zh' ? '高清功能截图即将补充' : 'HD screenshot coming shortly'}
              </p>
            </div>
          )}
        </div>

        {/* View switcher pills */}
        {resolvedImages.length > 1 && (
          <div className="flex flex-wrap items-center gap-2">
            {resolvedImages.map((img, idx) => {
              const active = idx === shotIdx
              return (
                <button
                  key={`${app.slug}-shot-${idx}`}
                  type="button"
                  onClick={() => setShotIdx(idx)}
                  className={`relative rounded-lg border px-3 py-1.5 text-[12.5px] font-medium transition-colors cursor-pointer ${
                    active
                      ? 'border-[var(--ink)] bg-[var(--accent-bg)] text-[var(--accent-fg)]'
                      : 'hairline bg-[var(--surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
                  }`}
                >
                  {img.caption}
                </button>
              )
            })}
          </div>
        )}
      </section>

      {/* Capabilities & Technical Specs */}
      <section className="mb-16 grid gap-10 border-t hairline pt-10 md:grid-cols-[1.45fr_1fr]">
        <div className="space-y-6">
          <h2 className="font-mono-tabular text-[11px] font-medium tracking-[0.12em] uppercase text-[var(--ink-muted)]">
            {lang === 'zh' ? '核心能力' : 'Capabilities'}
          </h2>
          <div className="space-y-5">
            {app.features.map((feat, i) => (
              <div key={i} className="space-y-1">
                <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-[var(--ink)]">
                  {feat.title[lang]}
                </h3>
                <p className="text-[14px] leading-[1.65] text-[var(--ink-secondary)]">
                  {feat.detail[lang]}
                </p>
              </div>
            ))}
          </div>
        </div>

        <aside className="space-y-6">
          <h2 className="font-mono-tabular text-[11px] font-medium tracking-[0.12em] uppercase text-[var(--ink-muted)]">
            {lang === 'zh' ? '规格信息' : 'Specifications'}
          </h2>
          <dl className="divide-y divide-[var(--border)] rounded-2xl border hairline bg-[var(--surface)] px-5 py-1 text-[13px]">
            <div className="flex items-baseline justify-between gap-4 py-3">
              <dt className="text-[var(--ink-muted)]">
                {lang === 'zh' ? '最新版本' : 'Version'}
              </dt>
              <dd className="font-mono-tabular text-right text-[var(--ink)]">{app.version}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-3">
              <dt className="text-[var(--ink-muted)]">
                {lang === 'zh' ? '支持平台' : 'Platforms'}
              </dt>
              <dd className="text-right text-[var(--ink)]">{app.platforms.join(', ')}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-3">
              <dt className="text-[var(--ink-muted)]">
                {lang === 'zh' ? '开源协议' : 'License'}
              </dt>
              <dd className="font-mono-tabular text-right text-[var(--ink)]">{app.license}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-3">
              <dt className="shrink-0 text-[var(--ink-muted)]">
                {lang === 'zh' ? '技术架构' : 'Built with'}
              </dt>
              <dd className="text-right text-[var(--ink-secondary)]">{app.stack}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-3">
              <dt className="text-[var(--ink-muted)]">
                {lang === 'zh' ? '代码仓库' : 'Repository'}
              </dt>
              <dd className="text-right">
                <a
                  href={`https://github.com/${app.repo}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono-tabular text-[var(--ink)] underline decoration-[var(--border-strong)] underline-offset-4 hover:decoration-[var(--ink)]"
                >
                  {app.repo}
                </a>
              </dd>
            </div>
          </dl>
        </aside>
      </section>

      {/* Previous / Next Work Footer */}
      <nav
        aria-label="Adjacent works"
        className="grid gap-3 border-t hairline pt-8 sm:grid-cols-2"
      >
        <button
          type="button"
          onClick={() => onSelectApp(prevApp.slug)}
          className="group flex items-center gap-3.5 rounded-2xl border hairline bg-[var(--surface)] p-4 text-left transition-colors hover:border-[var(--border-strong)] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-transform group-hover:-translate-x-0.5 group-hover:text-[var(--ink)]" />
          <img src={prevApp.icon} alt="" className="h-9 w-9 shrink-0 rounded-lg" />
          <div className="min-w-0">
            <p className="font-mono-tabular text-[11px] text-[var(--ink-muted)]">
              {lang === 'zh' ? '上一个作品' : 'Previous'} · {prevApp.index}
            </p>
            <p className="truncate text-[15px] font-semibold text-[var(--ink)]">
              {prevApp.name}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectApp(nextApp.slug)}
          className="group flex items-center justify-between gap-3.5 rounded-2xl border hairline bg-[var(--surface)] p-4 text-right transition-colors hover:border-[var(--border-strong)] cursor-pointer"
        >
          <div className="flex min-w-0 flex-1 items-center justify-end gap-3.5">
            <div className="min-w-0">
              <p className="font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                {lang === 'zh' ? '下一个作品' : 'Next'} · {nextApp.index}
              </p>
              <p className="truncate text-[15px] font-semibold text-[var(--ink)]">
                {nextApp.name}
              </p>
            </div>
            <img src={nextApp.icon} alt="" className="h-9 w-9 shrink-0 rounded-lg" />
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--ink)]" />
        </button>
      </nav>

      <Lightbox
        images={resolvedImages}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onChange={setLightboxIdx}
      />
    </motion.article>
  )
}
