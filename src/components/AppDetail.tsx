import { useEffect, useMemo, useState } from 'react'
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
    <article className="mx-auto max-w-[900px] px-5 pt-8 pb-24 sm:px-8 sm:pt-12">
      {/* Navigation strip */}
      <div className="mb-10 flex items-center justify-between gap-4 text-[13px]">
        <button
          type="button"
          onClick={onBack}
          className="group inline-flex items-center gap-1.5 text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink)] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-x-0.5" />
          <span>{lang === 'zh' ? '全部软件' : 'All Software'}</span>
        </button>

        <div className="flex items-center gap-4 text-[var(--ink-muted)]">
          <span className="font-mono-tabular text-[12px]">
            {app.index} / {String(APPS.length).padStart(2, '0')}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectApp(prevApp.slug)}
              title={`${prevApp.name} ([)`}
              className="flex h-7 w-7 items-center justify-center rounded-md text-[var(--ink-secondary)] transition-colors hover:bg-[var(--stage)] hover:text-[var(--ink)] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onSelectApp(nextApp.slug)}
              title={`${nextApp.name} (])`}
              className="flex h-7 w-7 items-center justify-center rounded-md text-[var(--ink-secondary)] transition-colors hover:bg-[var(--stage)] hover:text-[var(--ink)] cursor-pointer"
            >
              <ArrowRight className="h-3.5 w-3.5" />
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
              className="h-14 w-14 shrink-0 rounded-[14px] border hairline object-cover"
            />
            <div className="space-y-1">
              <div className="flex flex-wrap items-baseline gap-2.5">
                <h1 className="font-display text-[30px] leading-tight font-semibold tracking-[-0.03em] text-[var(--ink)] sm:text-[36px]">
                  {app.name}
                </h1>
                <span className="font-mono-tabular text-[13px] text-[var(--ink-muted)]">
                  {app.version}
                </span>
              </div>
              <p className="text-[13px] text-[var(--ink-muted)]">
                {app.platforms.join(' · ')}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={`https://github.com/${app.repo}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--accent-bg)] px-4 text-[13px] font-medium text-[var(--accent-fg)] transition-opacity hover:opacity-85"
            >
              <span>GitHub</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <a
              href={`https://github.com/${app.repo}/releases/latest`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border hairline-strong px-3.5 text-[13px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--stage)]"
            >
              <span>{lang === 'zh' ? '下载最新版本' : 'Latest Release'}</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
            </a>
          </div>
        </div>

        <p className="max-w-[66ch] text-[16.5px] leading-[1.78] text-[var(--ink-secondary)] sm:text-[17.5px]">
          {app.summary[lang]}
        </p>

        {/* Clean Homebrew install bar */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={handleCopyBrew}
            className="group inline-flex max-w-full items-center gap-3 rounded-lg border hairline bg-[var(--surface)] px-3.5 py-2 text-left transition-colors hover:border-[var(--border-strong)] cursor-pointer"
          >
            <code className="font-mono-tabular truncate text-[12.5px] text-[var(--ink)]">
              <span className="mr-2 select-none text-[var(--ink-muted)]">$</span>
              {brewCmd}
            </code>
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded text-[var(--ink-muted)] transition-colors group-hover:text-[var(--ink)]">
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            </span>
          </button>
          {copied && (
            <span className="text-[12.5px] text-[var(--ink-muted)]">
              {lang === 'zh' ? '已复制命令' : 'Copied'}
            </span>
          )}
        </div>
      </header>

      {/* Primary HD Screenshot Stage (omitted cleanly when no screenshots) */}
      {activeShot && (
        <section className="mb-14 space-y-3">
          <div className="group relative overflow-hidden rounded-xl border hairline bg-[var(--stage)]">
            <div
              onClick={() => setLightboxIdx(shotIdx)}
              className={`flex w-full cursor-zoom-in items-center justify-center p-5 sm:p-8 ${
                activeShot.fit === 'portrait'
                  ? 'h-[440px] sm:h-[520px]'
                  : 'aspect-[16/10]'
              }`}
            >
              <img
                key={activeShot.src}
                src={activeShot.src}
                alt={`${app.name} — ${activeShot.caption}`}
                className={`shot-shadow rounded-md object-contain ${
                  activeShot.fit === 'portrait'
                    ? 'h-full w-auto max-w-full'
                    : 'max-h-full max-w-full'
                }`}
              />
            </div>

            <button
              type="button"
              onClick={() => setLightboxIdx(shotIdx)}
              aria-label={lang === 'zh' ? '全屏查看原图' : 'View full size'}
              className="absolute right-4 bottom-4 flex h-8 items-center gap-1.5 rounded-md border hairline bg-[var(--bg)]/90 px-2.5 text-[12px] text-[var(--ink-secondary)] opacity-0 backdrop-blur-sm transition-opacity duration-150 group-hover:opacity-100 hover:text-[var(--ink)] cursor-pointer"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span>{lang === 'zh' ? '放大查看' : 'Zoom'}</span>
            </button>
          </div>

          {/* Editorial underline tabs for multi-view screenshots */}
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
                        <span className="absolute right-0 bottom-0 left-0 h-[1.5px] bg-[var(--ink)]" />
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
          <h2 className="font-mono-tabular text-[11.5px] font-medium tracking-[0.1em] uppercase text-[var(--ink-muted)]">
            {lang === 'zh' ? '核心能力' : 'Capabilities'}
          </h2>
          <div className="space-y-6">
            {app.features.map((feat, i) => (
              <div key={i} className="grid grid-cols-[24px_1fr] gap-3">
                <span className="font-mono-tabular pt-0.5 text-[12px] text-[var(--ink-muted)]">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="space-y-1.5">
                  <h3 className="text-[15.5px] font-semibold tracking-[-0.01em] text-[var(--ink)]">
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
          <h2 className="font-mono-tabular text-[11.5px] font-medium tracking-[0.1em] uppercase text-[var(--ink-muted)]">
            {lang === 'zh' ? '规格信息' : 'Specifications'}
          </h2>
          <dl className="divide-y divide-[var(--border)] border-t border-b hairline text-[13.5px]">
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

      {/* Clean Editorial Previous / Next Footer */}
      <nav
        aria-label="Adjacent works"
        className="grid grid-cols-2 gap-6 border-t hairline pt-8"
      >
        <button
          type="button"
          onClick={() => onSelectApp(prevApp.slug)}
          className="group flex flex-col items-start gap-1 text-left cursor-pointer"
        >
          <span className="inline-flex items-center gap-1.5 text-[12px] text-[var(--ink-muted)] transition-colors group-hover:text-[var(--ink)]">
            <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
            <span>{lang === 'zh' ? '上一个' : 'Previous'}</span>
          </span>
          <span className="font-display text-[17px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
            {prevApp.name}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectApp(nextApp.slug)}
          className="group flex flex-col items-end gap-1 text-right cursor-pointer"
        >
          <span className="inline-flex items-center gap-1.5 text-[12px] text-[var(--ink-muted)] transition-colors group-hover:text-[var(--ink)]">
            <span>{lang === 'zh' ? '下一个' : 'Next'}</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
          <span className="font-display text-[17px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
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
    </article>
  )
}
