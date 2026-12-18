import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Maximize,
} from './Icons'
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

const EASE_QUINT = [0.22, 1, 0.36, 1] as const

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

  const installCommand = app.brewCask
    ? `brew install --cask abcdlsj/tap/${app.brewCask}`
    : app.installCmd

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

  async function handleCopyInstall() {
    if (!installCommand) return
    try {
      await navigator.clipboard.writeText(installCommand)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // ignore
    }
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ duration: 0.52, ease: EASE_QUINT }}
      className="relative z-10 mx-auto max-w-[900px] px-5 pt-8 pb-24 sm:px-8 sm:pt-12"
    >
      {/* Navigation strip */}
      <div className="mb-10 flex items-center justify-between gap-4 text-[13px]">
        <button
          type="button"
          data-kubai-trigger
          onClick={onBack}
          className="group inline-flex items-center gap-1.5 text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink)] cursor-pointer"
        >
          <ArrowLeft size={14} strokeWidth={1.8} trigger="parent" />
          <span>{lang === 'zh' ? '全部软件' : 'All Apps'}</span>
        </button>

        <div className="flex items-center gap-4 text-[var(--ink-muted)]">
          <span className="font-mono-tabular text-[12px]">
            {app.index} / {String(APPS.length).padStart(2, '0')}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              data-kubai-trigger
              onClick={() => onSelectApp(prevApp.slug)}
              title={`${prevApp.name} ([)`}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--ink-secondary)] transition-all hover:bg-[var(--wash)] hover:text-[var(--ink)] active:scale-90 cursor-pointer"
            >
              <ArrowLeft size={14} strokeWidth={1.8} trigger="parent" />
            </button>
            <button
              type="button"
              data-kubai-trigger
              onClick={() => onSelectApp(nextApp.slug)}
              title={`${nextApp.name} (])`}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--ink-secondary)] transition-all hover:bg-[var(--wash)] hover:text-[var(--ink)] active:scale-90 cursor-pointer"
            >
              <ArrowRight size={14} strokeWidth={1.8} trigger="parent" />
            </button>
          </div>
        </div>
      </div>

      {/* App Identity Header */}
      <header className="mb-12 space-y-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-4">
            <img
              src={app.icon}
              alt={app.name}
              className="h-14 w-14 shrink-0 rounded-[14px] object-cover shadow-[0_3px_10px_rgba(0,0,0,0.16)] dark:shadow-[0_6px_18px_rgba(0,0,0,0.62)]"
            />
            <div className="space-y-1">
              <div className="flex flex-wrap items-baseline gap-2.5">
                <h1 className="font-display text-[32px] leading-tight font-medium tracking-[-0.04em] text-[var(--ink)] sm:text-[38px]">
                  {app.name}
                </h1>
                {app.version && (
                  <span className="font-mono-tabular text-[13px] text-[var(--ink-muted)]">
                    {app.version}
                  </span>
                )}
              </div>
              <p className="font-mono-tabular text-[12.5px] text-[var(--ink-muted)]">
                {app.platforms.join(' · ')}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={`https://github.com/${app.repo}`}
              target="_blank"
              rel="noreferrer"
              data-kubai-trigger
              className="group inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-[var(--accent-bg)] px-4 text-[13px] font-medium text-[var(--accent-fg)] transition-all hover:opacity-88 active:scale-[0.97]"
            >
              <span>GitHub</span>
              <ArrowUpRight size={14} strokeWidth={1.8} trigger="parent" />
            </a>
            {app.website && (
              <a
                href={app.website}
                target="_blank"
                rel="noreferrer"
                data-kubai-trigger
                className="group inline-flex h-9 items-center gap-1.5 rounded-[10px] border hairline-strong px-3.5 text-[13px] font-medium text-[var(--ink)] transition-all hover:bg-[var(--wash)] active:scale-[0.97]"
              >
                <span>{lang === 'zh' ? '官网' : 'Website'}</span>
                <ArrowUpRight
                  size={14}
                  strokeWidth={1.8}
                  trigger="parent"
                  className="text-[var(--ink-muted)] transition-colors duration-200 group-hover:text-[var(--ink)]"
                />
              </a>
            )}
            {app.version && (
              <a
                href={`https://github.com/${app.repo}/releases/latest`}
                target="_blank"
                rel="noreferrer"
                data-kubai-trigger
                className="group inline-flex h-9 items-center gap-1.5 rounded-[10px] border hairline-strong px-3.5 text-[13px] font-medium text-[var(--ink)] transition-all hover:bg-[var(--wash)] active:scale-[0.97]"
              >
                <span>{lang === 'zh' ? '最新版本' : 'Latest Release'}</span>
                <ArrowUpRight
                  size={14}
                  strokeWidth={1.8}
                  trigger="parent"
                  className="text-[var(--ink-muted)] transition-colors duration-200 group-hover:text-[var(--ink)]"
                />
              </a>
            )}
          </div>
        </div>

        <p className="max-w-[66ch] text-[16px] leading-[1.78] text-[var(--ink-secondary)] sm:text-[17px]">
          {app.summary[lang]}
        </p>

        {/* Clean install / quick-start command bar with animated check */}
        {installCommand && (
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              data-kubai-trigger
              onClick={handleCopyInstall}
              className="group inline-flex max-w-full items-center gap-3 rounded-[11px] border hairline bg-[var(--surface)] px-3.5 py-2 text-left shadow-[inset_0_1px_0_var(--inner-highlight)] transition-all hover:border-[var(--border-strong)] active:scale-[0.99] cursor-pointer"
            >
              <code className="font-mono-tabular truncate text-[12.5px] text-[var(--ink)]">
                <span className="mr-2 select-none text-[var(--ink-muted)]">$</span>
                {installCommand}
              </code>
              <span className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded text-[var(--ink-muted)] transition-colors group-hover:text-[var(--ink)]">
                <Copy
                  size={14}
                  strokeWidth={1.8}
                  trigger="parent"
                  className={`absolute transition-all duration-200 ${
                    copied ? 'scale-50 opacity-0' : 'scale-100 opacity-100'
                  }`}
                />
                <Check
                  size={14}
                  strokeWidth={1.8}
                  trigger="none"
                  className={`absolute text-[var(--check-color)] transition-all duration-200 ${
                    copied ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
                  }`}
                />
              </span>
            </button>
            {copied && (
              <span className="font-mono-tabular text-[12px] text-[var(--ink-muted)]">
                {lang === 'zh' ? '已复制' : 'Copied'}
              </span>
            )}
          </div>
        )}
      </header>

      {/* Primary HD Screenshot Stage with blur crossfade */}
      {activeShot && (
        <section className="mb-14 space-y-3">
          <div className="group relative overflow-hidden rounded-2xl border hairline bg-[var(--stage)] shadow-[inset_0_1px_0_var(--inner-highlight)]">
            <div
              onClick={() => setLightboxIdx(shotIdx)}
              className={`flex w-full cursor-zoom-in items-center justify-center p-5 sm:p-8 ${
                activeShot.fit === 'portrait'
                  ? 'h-[440px] sm:h-[520px]'
                  : 'aspect-[16/10]'
              }`}
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeShot.src}
                  src={activeShot.src}
                  alt={`${app.name} — ${activeShot.caption}`}
                  initial={{ opacity: 0, scale: 0.985, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, scale: 0.985, filter: 'blur(4px)' }}
                  transition={{ duration: 0.28, ease: EASE_QUINT }}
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
              data-kubai-trigger
              onClick={() => setLightboxIdx(shotIdx)}
              aria-label={lang === 'zh' ? '全屏查看原图' : 'View full size'}
              className="absolute right-4 bottom-4 flex h-8 items-center gap-1.5 rounded-lg border hairline bg-[var(--dock-bg)] px-2.5 text-[12px] text-[var(--ink-secondary)] opacity-0 backdrop-blur-md transition-all duration-200 group-hover:opacity-100 hover:text-[var(--ink)] cursor-pointer"
            >
              <Maximize size={14} strokeWidth={1.8} trigger="parent" />
              <span>{lang === 'zh' ? '放大' : 'Zoom'}</span>
            </button>
          </div>

          {resolvedImages.length > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-b hairline">
              <div className="flex flex-wrap items-center gap-5">
                {resolvedImages.map((img, idx) => {
                  const active = idx === shotIdx
                  return (
                    <button
                      key={`${app.slug}-shot-${idx}`}
                      type="button"
                      onClick={() => setShotIdx(idx)}
                      className={`relative pb-2.5 text-[13px] transition-colors cursor-pointer ${
                        active
                          ? 'font-medium text-[var(--ink)]'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {img.caption}
                      {active && (
                        <motion.span
                          layoutId="shot-tab-indicator"
                          transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                          className="absolute right-0 bottom-0 left-0 h-[1.5px] bg-[var(--ink)]"
                        />
                      )}
                    </button>
                  )
                })}
              </div>
              <span className="hidden pb-2.5 text-[12px] text-[var(--ink-muted)] sm:inline">
                {lang === 'zh' ? '点击图片可全屏查看' : 'Click image to enlarge'}
              </span>
            </div>
          )}
        </section>
      )}

      {/* Capabilities & Unboxed Technical Specs */}
      <section className="mb-16 grid gap-12 border-t hairline pt-10 md:grid-cols-[1.45fr_1fr]">
        <div className="space-y-7">
          <h2 className="font-mono-tabular text-[11px] font-medium tracking-[0.1em] uppercase text-[var(--ink-muted)]">
            {lang === 'zh' ? '核心能力' : 'Capabilities'}
          </h2>
          <div className="space-y-6">
            {app.features.map((feat, i) => (
              <div key={i} className="grid grid-cols-[24px_1fr] gap-3">
                <span className="font-mono-tabular pt-0.5 text-[12px] text-[var(--ink-muted)]">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="space-y-1.5">
                  <h3 className="font-display text-[15.5px] font-medium tracking-[-0.015em] text-[var(--ink)]">
                    {feat.title[lang]}
                  </h3>
                  <p className="text-[14.5px] leading-[1.72] text-[var(--ink-secondary)]">
                    {feat.detail[lang]}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <aside className="space-y-6">
          <h2 className="font-mono-tabular text-[11px] font-medium tracking-[0.1em] uppercase text-[var(--ink-muted)]">
            {lang === 'zh' ? '规格信息' : 'Specifications'}
          </h2>
          <dl className="divide-y divide-[var(--border)] border-t border-b hairline text-[13.5px]">
            {app.version && (
              <div className="flex items-baseline justify-between gap-4 py-3">
                <dt className="text-[var(--ink-muted)]">
                  {lang === 'zh' ? '最新版本' : 'Version'}
                </dt>
                <dd className="font-mono-tabular text-right text-[var(--ink)]">{app.version}</dd>
              </div>
            )}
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
            {app.website && (
              <div className="flex items-baseline justify-between gap-4 py-3">
                <dt className="text-[var(--ink-muted)]">
                  {lang === 'zh' ? '官方网站' : 'Website'}
                </dt>
                <dd className="text-right">
                  <a
                    href={app.website}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono-tabular text-[var(--ink)] underline decoration-[var(--border-strong)] underline-offset-4 hover:decoration-[var(--ink)]"
                  >
                    {app.website.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                  </a>
                </dd>
              </div>
            )}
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

      {/* Clean Previous / Next Footer */}
      <nav
        aria-label="Adjacent works"
        className="grid grid-cols-2 gap-6 border-t hairline pt-8"
      >
        <button
          type="button"
          data-kubai-trigger
          onClick={() => onSelectApp(prevApp.slug)}
          className="group flex flex-col items-start gap-1 text-left cursor-pointer"
        >
          <span className="inline-flex items-center gap-1.5 text-[12px] text-[var(--ink-muted)] transition-colors group-hover:text-[var(--ink)]">
            <ArrowLeft size={14} strokeWidth={1.8} trigger="parent" />
            <span>{lang === 'zh' ? '上一个' : 'Previous'}</span>
          </span>
          <span className="font-display text-[17px] font-medium tracking-[-0.025em] text-[var(--ink)]">
            {prevApp.name}
          </span>
        </button>

        <button
          type="button"
          data-kubai-trigger
          onClick={() => onSelectApp(nextApp.slug)}
          className="group flex flex-col items-end gap-1 text-right cursor-pointer"
        >
          <span className="inline-flex items-center gap-1.5 text-[12px] text-[var(--ink-muted)] transition-colors group-hover:text-[var(--ink)]">
            <span>{lang === 'zh' ? '下一个' : 'Next'}</span>
            <ArrowRight size={14} strokeWidth={1.8} trigger="parent" />
          </span>
          <span className="font-display text-[17px] font-medium tracking-[-0.025em] text-[var(--ink)]">
            {nextApp.name}
          </span>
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
