import { ArrowRight, ArrowUpRight } from 'lucide-react'
import type { AppEntry, Lang } from '../data/apps'

interface WorkCardProps {
  app: AppEntry
  lang: Lang
  theme: 'light' | 'dark'
  view: 'editorial' | 'index'
  onSelect: (slug: string) => void
  index: number
}

export function resolveShotSrc(
  shot: AppEntry['screenshots'][number] | undefined,
  lang: Lang,
  theme: 'light' | 'dark',
): string | undefined {
  if (!shot) return undefined
  if (theme === 'dark' && shot.srcDark) return shot.srcDark
  if (lang === 'zh' && shot.srcZh) return shot.srcZh
  return shot.src
}

export function WorkCard({
  app,
  lang,
  theme,
  view,
  onSelect,
  index,
}: WorkCardProps) {
  const primaryShot = app.screenshots[0]
  const shotSrc = resolveShotSrc(primaryShot, lang, theme)
  const isPortrait = primaryShot?.fit === 'portrait'

  function handleNavigate(e: React.MouseEvent<HTMLAnchorElement>) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    onSelect(app.slug)
  }

  /* Compact scannable Index Row */
  if (view === 'index') {
    return (
      <a
        href={`/apps/${app.slug}`}
        onClick={handleNavigate}
        className="group grid grid-cols-[auto_1fr_auto] items-baseline gap-x-4 gap-y-1.5 border-b hairline py-4 transition-colors hover:bg-[var(--surface)] sm:grid-cols-[24px_28px_142px_1fr_auto] sm:items-center sm:px-3 sm:-mx-3 sm:rounded-lg sm:border-b"
      >
        <span className="font-mono-tabular hidden text-[12px] text-[var(--ink-muted)] sm:inline">
          {app.index}
        </span>

        <img
          src={app.icon}
          alt=""
          className="h-7 w-7 self-center rounded-[7px] object-cover"
        />

        <div className="flex min-w-0 items-baseline gap-2">
          <h2 className="font-display truncate text-[15.5px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
            {app.name}
          </h2>
          <span className="font-mono-tabular shrink-0 text-[11.5px] text-[var(--ink-muted)]">
            {app.version}
          </span>
        </div>

        <p className="col-span-3 text-[14px] leading-[1.6] text-[var(--ink-secondary)] sm:col-span-1 sm:pr-4">
          {app.oneLiner[lang]}
        </p>

        <div className="hidden items-center gap-3 sm:flex">
          <span className="text-[12px] text-[var(--ink-muted)]">
            {app.platforms.slice(0, 2).join(' · ')}
          </span>
          <ArrowRight className="h-3.5 w-3.5 text-[var(--ink-muted)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[var(--ink)]" />
        </div>
      </a>
    )
  }

  /* Editorial Showcase Row — Reading-first split layout */
  return (
    <article className="border-b hairline py-10 first:pt-8 last:border-b-0 sm:py-12">
      <div
        className={
          shotSrc
            ? 'grid grid-cols-1 items-center gap-7 md:grid-cols-[minmax(0,1fr)_minmax(0,1.22fr)] md:gap-12'
            : 'grid grid-cols-1 items-start gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.22fr)] md:gap-12'
        }
      >
        {/* Left: Open Editorial Copy */}
        <div className="flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            {/* App identity */}
            <div className="flex items-center gap-3">
              <img
                src={app.icon}
                alt={app.name}
                className="h-10 w-10 shrink-0 rounded-[10px] border hairline object-cover"
              />
              <div className="min-w-0">
                <div className="flex items-baseline gap-2.5">
                  <a
                    href={`/apps/${app.slug}`}
                    onClick={handleNavigate}
                    className="font-display text-[20px] font-semibold tracking-[-0.025em] text-[var(--ink)] transition-opacity hover:opacity-75"
                  >
                    {app.name}
                  </a>
                  <span className="font-mono-tabular text-[12px] text-[var(--ink-muted)]">
                    {app.version}
                  </span>
                </div>
                <p className="text-[12.5px] text-[var(--ink-muted)]">
                  {app.platforms.join(' · ')}
                </p>
              </div>
            </div>

            {/* Readable one-liner — never truncated */}
            <p className="max-w-[46ch] text-[15px] leading-[1.72] text-[var(--ink-secondary)]">
              {app.oneLiner[lang]}
            </p>
          </div>

          {/* Quiet metadata & actions */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-[13px]">
            <a
              href={`/apps/${app.slug}`}
              onClick={handleNavigate}
              className="group/link inline-flex items-center gap-1.5 font-medium text-[var(--ink)]"
            >
              <span>{lang === 'zh' ? '查看详情' : 'Read more'}</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/link:translate-x-0.5" />
            </a>

            <a
              href={`https://github.com/${app.repo}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
            >
              <span>GitHub</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
            </a>

            <span className="font-mono-tabular hidden text-[11.5px] text-[var(--ink-muted)] lg:inline">
              {app.license}
            </span>
          </div>
        </div>

        {/* Right: Clean Screenshot Stage (or intentional spec sheet if no screenshot) */}
        {shotSrc ? (
          <a
            href={`/apps/${app.slug}`}
            onClick={handleNavigate}
            className="group block overflow-hidden rounded-xl border hairline bg-[var(--stage)] transition-colors duration-200 hover:bg-[var(--stage-hover)] focus:outline-none"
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
                className={`shot-shadow rounded-md object-contain ${
                  isPortrait
                    ? 'h-full w-auto max-w-full'
                    : 'max-h-full max-w-full'
                }`}
              />
            </div>
          </a>
        ) : (
          <div className="rounded-xl border hairline bg-[var(--surface)] px-6 py-5">
            <dl className="divide-y divide-[var(--border)] text-[13px]">
              <div className="flex items-baseline justify-between gap-4 py-2.5 first:pt-0">
                <dt className="text-[var(--ink-muted)]">
                  {lang === 'zh' ? '技术架构' : 'Architecture'}
                </dt>
                <dd className="text-right text-[var(--ink-secondary)]">
                  {app.stack}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-2.5">
                <dt className="text-[var(--ink-muted)]">
                  {lang === 'zh' ? '支持平台' : 'Platforms'}
                </dt>
                <dd className="text-right text-[var(--ink)]">
                  {app.platforms.join(', ')}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-2.5 last:pb-0">
                <dt className="text-[var(--ink-muted)]">Homebrew</dt>
                <dd className="font-mono-tabular text-right text-[12px] text-[var(--ink)]">
                  brew install --cask abcdlsj/tap/{app.brewCask}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </div>
    </article>
  )
}
