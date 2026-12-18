import { useMemo, useRef } from 'react'
import { ArrowUpRight, Check, Moon, Sun } from './Icons'
import { BrandMark } from './BrandMark'
import { DESKTOP_APPS, SELF_HOSTED_APPS, type AppEntry } from '../data/apps'
import { MAIN_GAMES, PIXEL_SKETCHES } from '../data/games'
import type { Theme } from '../lib/theme'

const FEATURED_DESKTOP_SLUGS = ['quiet', 'sumi', 'warren', 'beck'] as const
const FEATURED_SELF_HOSTED_SLUGS = ['vireo', 'rssy', 'cupola', 'weft'] as const

const SHORT_DESC: Record<string, string> = {
  quiet: 'Local-first Markdown writing & knowledge space',
  sumi: 'Self-hosted workspace where humans and AI agents collaborate',
  warren: 'Headless-first workbench for terminals and agent sessions',
  beck: 'Plain-text, zero-noise keyboard command palette for macOS',
  vireo: 'Personal AI agent with isolated threads and persistent memory',
  rssy: 'Dual-stream RSS reader pairing Following and Buzzing feeds',
  cupola: 'Linux fleet monitor for hosts, containers, and AI agents',
  weft: 'Multi-host proxy node and revocable subscription weaver',
}

interface PersonalHomeProps {
  theme: Theme
  onToggleTheme: (originEl?: HTMLElement | null) => void
  onOpenApps: () => void
  onOpenSelfHosted: () => void
  onOpenAppSlug: (slug: string) => void
  onCopyEmail: () => void
  emailCopied: boolean
}

function splitFeatured(list: AppEntry[], slugs: readonly string[]) {
  const map = new Map(list.map((a) => [a.slug, a]))
  const featured = slugs.map((s) => map.get(s)).filter((a): a is AppEntry => Boolean(a))
  const featuredSet = new Set(slugs)
  const rest = list.filter((a) => !featuredSet.has(a.slug))
  return { featured, rest }
}

export function PersonalHome({
  theme,
  onToggleTheme,
  onOpenApps,
  onOpenSelfHosted,
  onOpenAppSlug,
  onCopyEmail,
  emailCopied,
}: PersonalHomeProps) {
  const themeBtnRef = useRef<HTMLButtonElement | null>(null)

  const desktop = useMemo(
    () => splitFeatured(DESKTOP_APPS, FEATURED_DESKTOP_SLUGS),
    [],
  )
  const selfHosted = useMemo(
    () => splitFeatured(SELF_HOSTED_APPS, FEATURED_SELF_HOSTED_SLUGS),
    [],
  )

  return (
    <div className="min-h-[100svh] w-full overflow-x-hidden bg-[var(--bg)] text-[var(--ink)]">
      <main className="mx-auto max-w-[640px] px-5 pt-14 pb-20 sm:px-6 sm:pt-20 sm:pb-24">
        {/* Header */}
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center justify-between sm:justify-start">
            <a
              href="https://songjian.li"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
                e.preventDefault()
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              className="group inline-flex items-center gap-2.5 focus:outline-none"
            >
              <BrandMark className="h-[20px] w-[20px] shrink-0 text-[var(--ink)] transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-110 group-hover:rotate-12" />
              <h1 className="font-display text-[19px] font-medium tracking-[-0.03em] text-[var(--ink)]">
                Songjian Li
              </h1>
            </a>

            {/* Mobile theme toggle */}
            <button
              type="button"
              data-kubai-trigger
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              onClick={(e) => onToggleTheme(e.currentTarget)}
              className="relative flex h-[30px] w-[30px] items-center justify-center rounded-full border hairline bg-[var(--surface)] text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)] active:scale-90 sm:hidden cursor-pointer"
            >
              <Sun
                size={14}
                strokeWidth={1.8}
                trigger="parent"
                className={`absolute transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  theme === 'dark' ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-50 opacity-0'
                }`}
              />
              <Moon
                size={14}
                strokeWidth={1.8}
                trigger="parent"
                className={`absolute transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  theme === 'dark' ? 'rotate-90 scale-50 opacity-0' : 'rotate-0 scale-100 opacity-100'
                }`}
              />
            </button>
          </div>

          <nav aria-label="Links" className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13.5px] text-[var(--ink-secondary)]">
            <a
              href="https://apps.songjian.li"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
                e.preventDefault()
                onOpenApps()
              }}
              className="transition-colors hover:text-[var(--ink)]"
            >
              Apps
            </a>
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
            <button
              type="button"
              onClick={onCopyEmail}
              className="inline-flex items-center gap-1 transition-colors hover:text-[var(--ink)] cursor-pointer"
            >
              <span>{emailCopied ? 'Copied' : 'Mail'}</span>
              {emailCopied && (
                <Check size={13} strokeWidth={2} trigger="none" className="text-[var(--check-color)]" />
              )}
            </button>

            {/* Desktop theme toggle */}
            <button
              ref={themeBtnRef}
              type="button"
              data-kubai-trigger
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              onClick={() => onToggleTheme(themeBtnRef.current)}
              className="relative ml-0.5 hidden h-[28px] w-[28px] items-center justify-center rounded-full border hairline bg-[var(--surface)] text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)] active:scale-90 sm:flex cursor-pointer"
            >
              <Sun
                size={13.5}
                strokeWidth={1.8}
                trigger="parent"
                className={`absolute transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  theme === 'dark' ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-50 opacity-0'
                }`}
              />
              <Moon
                size={13.5}
                strokeWidth={1.8}
                trigger="parent"
                className={`absolute transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  theme === 'dark' ? 'rotate-90 scale-50 opacity-0' : 'rotate-0 scale-100 opacity-100'
                }`}
              />
            </button>
          </nav>
        </header>

        {/* Featured 2026 Wrapped highlight strip — intentional Wrapped night/lime CTA */}
        <div className="mt-7">
          <a
            href="/wrapped/2026/"
            data-kubai-trigger
            className={`group relative flex items-center justify-between gap-3 overflow-hidden rounded-[12px] border px-4 py-3 transition-all duration-200 hover:-translate-y-[1px] ${
              theme === 'dark'
                ? 'border-[#c6f432]/28 shadow-[0_10px_28px_-14px_rgba(198,244,50,0.22),inset_0_1px_0_rgba(198,244,50,0.12)] hover:border-[#c6f432]/60 hover:shadow-[0_14px_32px_-12px_rgba(198,244,50,0.34),inset_0_1px_0_rgba(198,244,50,0.2)]'
                : 'border-[#1d1647] shadow-[0_10px_26px_-12px_rgba(15,11,42,0.52),inset_0_1px_0_rgba(255,255,255,0.09)] hover:border-[#c6f432]/45 hover:shadow-[0_14px_30px_-12px_rgba(15,11,42,0.68),0_0_0_1px_rgba(198,244,50,0.16)]'
            }`}
            style={{
              background:
                'linear-gradient(100deg, #0f0b2a 0%, #15103a 62%, #1d154a 100%)',
            }}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-75 transition-opacity duration-300 group-hover:opacity-100"
              style={{
                background:
                  'radial-gradient(ellipse 46% 120% at 90% 50%, rgba(198, 244, 50, 0.14), transparent 70%), radial-gradient(ellipse 35% 120% at 14% 0%, rgba(124, 92, 255, 0.22), transparent 68%)',
              }}
            />

            <div className="relative flex min-w-0 flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="h-[7px] w-[7px] shrink-0 rounded-full bg-[#c6f432] shadow-[0_0_10px_rgba(198,244,50,0.85)]"
                />
                <span className="shrink-0 text-[13.5px] font-semibold tracking-[-0.015em] text-white tabular-nums">
                  abcdlsj&apos;s 2026 Wrapped
                </span>
              </div>
              <span className="truncate pl-[17px] font-mono-tabular text-[11.5px] text-white/65 sm:pl-0">
                9,490 prompts · 11,951 commits
              </span>
            </div>

            <span className="relative inline-flex shrink-0 items-center gap-1 font-mono-tabular text-[12px] font-medium tracking-[-0.01em] text-[#c6f432] transition-transform duration-200 group-hover:translate-x-[1px]">
              <span>Open</span>
              <ArrowUpRight size={13.5} strokeWidth={2} trigger="parent" />
            </span>
          </a>
        </div>

        {/* Desktop Apps */}
        <section className="mt-11">
          <div className="flex items-baseline justify-between border-b hairline pb-2">
            <h2 className="text-[12px] font-medium tracking-[-0.005em] text-[var(--ink-muted)]">
              Desktop Apps
            </h2>
            <button
              type="button"
              onClick={onOpenApps}
              className="text-[12px] text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)] cursor-pointer"
            >
              All {DESKTOP_APPS.length} →
            </button>
          </div>

          <ul className="mt-1.5 divide-y divide-transparent">
            {desktop.featured.map((app) => (
              <li key={app.slug}>
                <a
                  href={`https://apps.songjian.li/${app.slug}`}
                  data-kubai-trigger
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
                    e.preventDefault()
                    onOpenAppSlug(app.slug)
                  }}
                  className="group -mx-2.5 flex items-center gap-3 rounded-[10px] px-2.5 py-2.5 transition-colors duration-150 hover:bg-[var(--wash)]"
                >
                  <img
                    src={app.icon}
                    alt=""
                    width={24}
                    height={24}
                    className="h-6 w-6 shrink-0 select-none"
                  />
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-3">
                    <span className="w-[88px] shrink-0 text-[14px] font-medium tracking-[-0.015em] text-[var(--ink)]">
                      {app.name}
                    </span>
                    <span className="text-[13.5px] leading-snug text-[var(--ink-secondary)] sm:truncate sm:leading-normal">
                      {SHORT_DESC[app.slug] ?? app.oneLiner.en}
                    </span>
                  </div>
                  <ArrowUpRight
                    size={13}
                    strokeWidth={1.8}
                    trigger="parent"
                    className="shrink-0 text-[var(--ink-muted)] opacity-0 transition-opacity duration-150 group-hover:opacity-100 sm:opacity-35"
                  />
                </a>
              </li>
            ))}
          </ul>

          <div className="mt-2 flex flex-wrap items-baseline gap-x-1.5 gap-y-1 text-[12.5px] text-[var(--ink-muted)]">
            <span className="mr-0.5">+{desktop.rest.length} more:</span>
            {desktop.rest.map((app, i) => (
              <span key={app.slug} className="inline-flex items-baseline gap-1.5">
                <a
                  href={`https://apps.songjian.li/${app.slug}`}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
                    e.preventDefault()
                    onOpenAppSlug(app.slug)
                  }}
                  className="transition-colors hover:text-[var(--ink)]"
                >
                  {app.name}
                </a>
                {i < desktop.rest.length - 1 && <span aria-hidden="true" className="opacity-45">·</span>}
              </span>
            ))}
          </div>
        </section>

        {/* Self-Hosted */}
        <section className="mt-10">
          <div className="flex items-baseline justify-between border-b hairline pb-2">
            <h2 className="text-[12px] font-medium tracking-[-0.005em] text-[var(--ink-muted)]">
              Self-Hosted
            </h2>
            <button
              type="button"
              onClick={onOpenSelfHosted}
              className="text-[12px] text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)] cursor-pointer"
            >
              All {SELF_HOSTED_APPS.length} →
            </button>
          </div>

          <ul className="mt-1.5">
            {selfHosted.featured.map((app) => (
              <li key={app.slug}>
                <a
                  href={`https://apps.songjian.li/${app.slug}`}
                  data-kubai-trigger
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
                    e.preventDefault()
                    onOpenAppSlug(app.slug)
                  }}
                  className="group -mx-2.5 flex items-center gap-3 rounded-[10px] px-2.5 py-2.5 transition-colors duration-150 hover:bg-[var(--wash)]"
                >
                  <img
                    src={app.icon}
                    alt=""
                    width={24}
                    height={24}
                    className="h-6 w-6 shrink-0 select-none"
                  />
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-3">
                    <span className="w-[88px] shrink-0 text-[14px] font-medium tracking-[-0.015em] text-[var(--ink)]">
                      {app.name}
                    </span>
                    <span className="text-[13.5px] leading-snug text-[var(--ink-secondary)] sm:truncate sm:leading-normal">
                      {SHORT_DESC[app.slug] ?? app.oneLiner.en}
                    </span>
                  </div>
                  <ArrowUpRight
                    size={13}
                    strokeWidth={1.8}
                    trigger="parent"
                    className="shrink-0 text-[var(--ink-muted)] opacity-0 transition-opacity duration-150 group-hover:opacity-100 sm:opacity-35"
                  />
                </a>
              </li>
            ))}
          </ul>

          <div className="mt-2 flex flex-wrap items-baseline gap-x-1.5 gap-y-1 text-[12.5px] text-[var(--ink-muted)]">
            <span className="mr-0.5">+{selfHosted.rest.length} more:</span>
            {selfHosted.rest.map((app, i) => (
              <span key={app.slug} className="inline-flex items-baseline gap-1.5">
                <a
                  href={`https://apps.songjian.li/${app.slug}`}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
                    e.preventDefault()
                    onOpenAppSlug(app.slug)
                  }}
                  className="transition-colors hover:text-[var(--ink)]"
                >
                  {app.name}
                </a>
                {i < selfHosted.rest.length - 1 && <span aria-hidden="true" className="opacity-45">·</span>}
              </span>
            ))}
          </div>
        </section>

        {/* Games */}
        <section className="mt-10">
          <div className="flex items-baseline justify-between border-b hairline pb-2">
            <h2 className="text-[12px] font-medium tracking-[-0.005em] text-[var(--ink-muted)]">
              Games
            </h2>
            <a
              href="https://games.songjian.li"
              target="_blank"
              rel="noreferrer"
              className="text-[12px] text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
            >
              All {MAIN_GAMES.length + PIXEL_SKETCHES.length} →
            </a>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {MAIN_GAMES.map((game) => (
              <a
                key={game.slug}
                href={game.url}
                target="_blank"
                rel="noreferrer"
                data-kubai-trigger
                className="group overflow-hidden rounded-[12px] border hairline bg-[var(--surface)] transition-colors duration-200 hover:border-[var(--border-strong)]"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[var(--stage)]">
                  <img
                    src={game.thumb}
                    alt={game.name}
                    loading="lazy"
                    style={game.objectPosition ? { objectPosition: game.objectPosition } : undefined}
                    className="h-full w-full object-cover transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                  />
                </div>
                <div className="flex items-center justify-between px-2.5 py-2 text-[12px] font-medium tracking-[-0.01em] text-[var(--ink)]">
                  <span className="truncate">{game.name}</span>
                  <ArrowUpRight
                    size={12}
                    strokeWidth={1.8}
                    trigger="parent"
                    className="shrink-0 text-[var(--ink-muted)] opacity-45 transition-opacity group-hover:opacity-100"
                  />
                </div>
              </a>
            ))}
          </div>

          <div className="mt-2.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-1 text-[12.5px] text-[var(--ink-muted)]">
            <span className="mr-0.5">+{PIXEL_SKETCHES.length} pixel sketches:</span>
            {PIXEL_SKETCHES.map((game, i) => (
              <span key={game.slug} className="inline-flex items-baseline gap-1.5">
                <a
                  href={game.url}
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-[var(--ink)]"
                >
                  {game.name}
                </a>
                {i < PIXEL_SKETCHES.length - 1 && <span aria-hidden="true" className="opacity-45">·</span>}
              </span>
            ))}
          </div>
        </section>

        {/* Quiet Footer */}
        <footer className="mt-14 flex flex-wrap items-center justify-between gap-3 border-t hairline pt-5 text-[12.5px] text-[var(--ink-muted)]">
          <span>songjian.li</span>
          <div className="flex items-center gap-4">
            <a
              href="https://github.com/abcdlsj/wrapped"
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-[var(--ink)]"
            >
              Wrapped CLI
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
    </div>
  )
}
