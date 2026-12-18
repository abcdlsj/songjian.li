import { motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight } from './Icons'
import type { AppEntry, Lang } from '../data/apps'

interface WorkCardProps {
  app: AppEntry
  lang: Lang
  theme: 'light' | 'dark'
  view: 'editorial' | 'index'
  onSelect: (slug: string) => void
  index: number
  isDimmed?: boolean
  onRowHover?: (el: HTMLAnchorElement | null) => void
}

export function resolveShotSrc(
  shot: AppEntry['screenshots'][number] | undefined,
  lang: Lang,
  theme: 'light' | 'dark',
): string | undefined {
  if (!shot) return undefined
  if (theme === 'dark' && lang === 'zh' && shot.srcDarkZh) return shot.srcDarkZh
  if (theme === 'dark' && shot.srcDark) return shot.srcDark
  if (lang === 'zh' && shot.srcZh) return shot.srcZh
  return shot.src
}

const EASE_QUINT = [0.22, 1, 0.36, 1] as const

export function WorkCard({
  app,
  lang,
  theme,
  view,
  onSelect,
  index,
  isDimmed = false,
  onRowHover,
}: WorkCardProps) {
  const primaryShot = app.screenshots[0]
  const shotSrc = resolveShotSrc(primaryShot, lang, theme)
  const isPortrait = primaryShot?.fit === 'portrait'

  function handleNavigate(e: React.MouseEvent<HTMLAnchorElement>) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    onSelect(app.slug)
  }

  /* Compact scannable Index Row with magnetic track + spotlight dimming */
  if (view === 'index') {
    return (
      <a
        href={`/${app.slug}`}
        data-kubai-trigger
        onClick={handleNavigate}
        onMouseEnter={(e) => onRowHover?.(e.currentTarget)}
        className={`group relative z-[1] grid grid-cols-[auto_1fr_auto] items-baseline gap-x-4 gap-y-1.5 border-b hairline py-4 transition-opacity duration-200 sm:grid-cols-[24px_30px_146px_1fr_auto] sm:items-center sm:px-3.5 ${
          isDimmed ? 'opacity-45' : 'opacity-100'
        }`}
      >
        <span className="font-mono-tabular hidden text-[12px] text-[var(--ink-muted)] sm:inline">
          {app.index}
        </span>

        <img
          src={app.icon}
          alt=""
          className="h-7 w-7 self-center rounded-[7.5px] object-cover shadow-[0_1px_3px_rgba(0,0,0,0.14)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110"
        />

        <div className="flex min-w-0 items-baseline gap-2 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[3px]">
          <h2 className="font-display truncate text-[15.5px] font-medium tracking-[-0.025em] text-[var(--ink)]">
            {app.name}
          </h2>
          {app.version && (
            <span className="font-mono-tabular shrink-0 text-[11.5px] text-[var(--ink-muted)]">
              {app.version}
            </span>
          )}
        </div>

        <p className="col-span-3 text-[13.5px] leading-[1.6] text-[var(--ink-secondary)] sm:col-span-1 sm:pr-4">
          {app.oneLiner[lang]}
        </p>

        <div className="hidden items-center gap-3 sm:flex">
          <span className="font-mono-tabular text-[11.5px] text-[var(--ink-muted)]">
            {app.platforms.slice(0, 2).join(' · ')}
          </span>
          <ArrowRight
            size={14}
            strokeWidth={1.8}
            trigger="parent"
            className="text-[var(--ink-muted)] transition-colors duration-200 group-hover:text-[var(--ink)]"
          />
        </div>
      </a>
    )
  }

  /* Editorial Showcase Row — Geist + blur-to-sharp entrance + tactile stage hover */
  const aboveFold = index < 3
  return (
    <motion.article
      initial={{ opacity: 0, y: 16, filter: 'blur(5px)' }}
      animate={aboveFold ? { opacity: 1, y: 0, filter: 'blur(0px)' } : undefined}
      whileInView={aboveFold ? undefined : { opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={aboveFold ? undefined : { once: true, amount: 'some' }}
      transition={{ duration: 0.56, delay: Math.min(index, 2) * 0.06, ease: EASE_QUINT }}
      className="border-b hairline py-10 first:pt-8 last:border-b-0 sm:py-12"
    >
      <div className="grid grid-cols-1 items-center gap-7 md:grid-cols-[minmax(0,1fr)_minmax(0,1.24fr)] md:gap-12">
        {/* Left: Crisp Identity & Copy */}
        <div className="flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center gap-3.5">
              <a
                href={`/${app.slug}`}
                onClick={handleNavigate}
                className="group/icon block shrink-0 focus:outline-none"
              >
                <img
                  src={app.icon}
                  alt={app.name}
                  className="h-11 w-11 rounded-[11px] object-cover shadow-[0_2px_6px_rgba(0,0,0,0.14)] transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/icon:-translate-y-0.5 group-hover/icon:scale-105 dark:shadow-[0_4px_12px_rgba(0,0,0,0.55)]"
                />
              </a>
              <div className="min-w-0">
                <div className="flex items-baseline gap-2.5">
                  <a
                    href={`/${app.slug}`}
                    onClick={handleNavigate}
                    className="font-display text-[21px] font-medium tracking-[-0.035em] text-[var(--ink)] transition-opacity hover:opacity-75"
                  >
                    {app.name}
                  </a>
                  {app.version && (
                    <span className="font-mono-tabular text-[12px] text-[var(--ink-muted)]">
                      {app.version}
                    </span>
                  )}
                </div>
                <p className="font-mono-tabular text-[12px] text-[var(--ink-muted)]">
                  {app.platforms.join(' · ')}
                </p>
              </div>
            </div>

            <p className="max-w-[46ch] text-[15px] leading-[1.72] text-[var(--ink-secondary)]">
              {app.oneLiner[lang]}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-[13px]">
            <a
              href={`/${app.slug}`}
              data-kubai-trigger
              onClick={handleNavigate}
              className="group/link inline-flex items-center gap-1.5 font-medium text-[var(--ink)]"
            >
              <span>{lang === 'zh' ? '查看详情' : 'Inspect'}</span>
              <ArrowRight size={14} strokeWidth={1.8} trigger="parent" />
            </a>

            <a
              href={`https://github.com/${app.repo}`}
              target="_blank"
              rel="noreferrer"
              data-kubai-trigger
              className="group/gh inline-flex items-center gap-1 text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
            >
              <span>GitHub</span>
              <ArrowUpRight
                size={14}
                strokeWidth={1.8}
                trigger="parent"
                className="opacity-60 transition-opacity duration-200 group-hover/gh:opacity-100"
              />
            </a>

            {app.website && (
              <a
                href={app.website}
                target="_blank"
                rel="noreferrer"
                data-kubai-trigger
                className="group/web inline-flex items-center gap-1 text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
              >
                <span>{app.website.replace(/^https?:\/\//, '').replace(/\/$/, '')}</span>
                <ArrowUpRight
                  size={14}
                  strokeWidth={1.8}
                  trigger="parent"
                  className="opacity-60 transition-opacity duration-200 group-hover/web:opacity-100"
                />
              </a>
            )}

            <span className="font-mono-tabular hidden text-[11.5px] text-[var(--ink-muted)] lg:inline">
              {app.license}
            </span>
          </div>
        </div>

        {/* Right: Frosted Architectural Screenshot Stage */}
        {shotSrc ? (
          <a
            href={`/${app.slug}`}
            onClick={handleNavigate}
            className="group block overflow-hidden rounded-2xl border hairline bg-[var(--stage)] shadow-[inset_0_1px_0_var(--inner-highlight)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[var(--border-strong)] hover:bg-[var(--stage-hover)] focus:outline-none"
          >
            <div
              className={`flex aspect-[16/10] w-full items-center justify-center ${
                isPortrait ? 'p-5 sm:p-6' : 'p-4 sm:p-5'
              }`}
            >
              <img
                src={shotSrc}
                alt={`${app.name} — ${primaryShot.label[lang]}`}
                loading={index < 3 ? 'eager' : 'lazy'}
                className={`shot-shadow rounded-lg object-contain transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.018] ${
                  isPortrait ? 'h-full w-auto max-w-full' : 'max-h-full max-w-full'
                }`}
              />
            </div>
          </a>
        ) : (
          <div className="rounded-2xl border hairline bg-[var(--surface)] px-6 py-5 shadow-[inset_0_1px_0_var(--inner-highlight)]">
            <dl className="divide-y divide-[var(--border)] text-[13px]">
              <div className="flex items-baseline justify-between gap-4 py-2.5 first:pt-0">
                <dt className="text-[var(--ink-muted)]">
                  {lang === 'zh' ? '技术架构' : 'Architecture'}
                </dt>
                <dd className="text-right text-[var(--ink-secondary)]">{app.stack}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-2.5">
                <dt className="text-[var(--ink-muted)]">
                  {lang === 'zh' ? '支持平台' : 'Platforms'}
                </dt>
                <dd className="text-right text-[var(--ink)]">{app.platforms.join(', ')}</dd>
              </div>
              {(app.brewCask || app.installCmd) && (
                <div className="flex items-baseline justify-between gap-4 py-2.5 last:pb-0">
                  <dt className="text-[var(--ink-muted)]">
                    {app.brewCask ? 'Homebrew' : lang === 'zh' ? '安装' : 'Install'}
                  </dt>
                  <dd className="font-mono-tabular text-right text-[12px] text-[var(--ink)]">
                    {app.brewCask
                      ? `brew install --cask abcdlsj/tap/${app.brewCask}`
                      : app.installCmd}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        )}
      </div>
    </motion.article>
  )
}
