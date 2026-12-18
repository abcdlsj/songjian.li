import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowUpRight, Check, Mail, Moon, Search, Sun } from './Icons'
import { BrandMark } from './BrandMark'
import { DESKTOP_APPS, SELF_HOSTED_APPS } from '../data/apps'
import { MAIN_GAMES, PIXEL_SKETCHES } from '../data/games'
import type { Theme } from '../lib/theme'
import { DotMatrixCanvas, triggerDotRipple } from './DotMatrixCanvas'
import { ElasticDockRow, type DockShelfItem, type ElasticDockRowHandle } from './ElasticDockRow'

const TITLE_CHARS = Array.from('Songjian Li')

interface PersonalHomeProps {
  theme: Theme
  onToggleTheme: (originEl?: HTMLElement | null) => void
  onOpenApps: () => void
  onOpenSelfHosted: () => void
  onOpenAppSlug: (slug: string) => void
  onOpenCmd: () => void
  onCopyEmail: () => void
  emailCopied: boolean
}

export function PersonalHome({
  theme,
  onToggleTheme,
  onOpenApps,
  onOpenSelfHosted,
  onOpenAppSlug,
  onOpenCmd,
  onCopyEmail,
  emailCopied,
}: PersonalHomeProps) {
  const [entered, setEntered] = useState(false)
  const [settledChars, setSettledChars] = useState(false)

  const themeBtnRef = useRef<HTMLButtonElement | null>(null)
  const wordmarkRef = useRef<HTMLHeadingElement | null>(null)
  const charRefs = useRef<(HTMLSpanElement | null)[]>([])
  const appsRowRef = useRef<ElasticDockRowHandle | null>(null)
  const selfHostedRowRef = useRef<ElasticDockRowHandle | null>(null)
  const gamesRowRef = useRef<ElasticDockRowHandle | null>(null)

  // Nav magnetic spring refs
  const navStripRef = useRef<HTMLElement | null>(null)
  const navPillRef = useRef<HTMLDivElement | null>(null)
  const navSpringRef = useRef({
    x: 0,
    vx: 0,
    tx: 0,
    y: 0,
    vy: 0,
    ty: 0,
    w: 0,
    vw: 0,
    tw: 0,
    h: 0,
    vh: 0,
    th: 0,
    op: 0,
    top: 0,
    seeded: false,
    raf: null as number | null,
    last: 0,
  })

  const appItems = useMemo<DockShelfItem[]>(
    () =>
      DESKTOP_APPS.map((a) => ({
        slug: a.slug,
        name: a.name,
        url: `https://apps.songjian.li/${a.slug}`,
        src: a.icon,
        pixel: false,
        isApp: true,
      })),
    [],
  )

  const selfHostedItems = useMemo<DockShelfItem[]>(
    () =>
      SELF_HOSTED_APPS.map((a) => ({
        slug: a.slug,
        name: a.name,
        url: `https://apps.songjian.li/${a.slug}`,
        src: a.icon,
        pixel: false,
        isApp: true,
      })),
    [],
  )

  const gameItems = useMemo<DockShelfItem[]>(
    () => [
      ...MAIN_GAMES.map((g) => ({
        slug: g.slug,
        name: g.name,
        url: g.url,
        src: g.thumb,
        pixel: g.pixel,
        objectPosition: g.objectPosition,
        isApp: false,
      })),
      {
        slug: 'pixel-sketches',
        name: 'Pixel Sketches · 3',
        url: 'https://games.songjian.li',
        src: PIXEL_SKETCHES[0].thumb,
        pixel: true,
        isApp: false,
        collectionItems: PIXEL_SKETCHES.map((g) => ({
          slug: g.slug,
          name: g.name,
          url: g.url,
          src: g.thumb,
          pixel: g.pixel,
        })),
      },
    ],
    [],
  )

  // Initial entrance + replay
  const triggerEntrance = useCallback(() => {
    setEntered(false)
    setSettledChars(false)
    const raf = requestAnimationFrame(() => {
      requestAnimationFrame(() => setEntered(true))
    })
    const t1 = window.setTimeout(() => setSettledChars(true), 1280)
    const t2 = window.setTimeout(() => {
      triggerDotRipple(window.innerWidth / 2, window.innerHeight / 2)
      appsRowRef.current?.triggerRipple()
    }, 800)
    const t3 = window.setTimeout(() => {
      selfHostedRowRef.current?.triggerRipple()
    }, 900)
    const t4 = window.setTimeout(() => {
      gamesRowRef.current?.triggerRipple()
    }, 1000)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(t1)
      clearTimeout(t2)
      clearTimeout(t3)
      clearTimeout(t4)
    }
  }, [])

  useEffect(() => {
    return triggerEntrance()
  }, [triggerEntrance])

  // Nav magnetic pill runner
  const kickNav = useCallback(() => {
    const sp = navSpringRef.current
    if (sp.raf !== null) return
    sp.last = performance.now()
    const step = (now: number) => {
      const dt = Math.min((now - (sp.last || now)) / 1000, 0.032) || 0.016
      sp.last = now
      const s = (v: number, vel: number, t: number): [number, number] => {
        const nv = (vel + (t - v) * 480 * dt) * Math.exp(-34 * dt)
        return [v + nv * dt, nv]
      }
      ;[sp.x, sp.vx] = s(sp.x, sp.vx, sp.tx)
      ;[sp.y, sp.vy] = s(sp.y, sp.vy, sp.ty)
      ;[sp.w, sp.vw] = s(sp.w, sp.vw, sp.tw)
      ;[sp.h, sp.vh] = s(sp.h, sp.vh, sp.th)
      sp.op += (sp.top - sp.op) * Math.min(1, dt * 18)

      if (navPillRef.current) {
        navPillRef.current.style.transform = `translate3d(${sp.x.toFixed(2)}px, ${sp.y.toFixed(2)}px, 0)`
        navPillRef.current.style.width = `${sp.w.toFixed(2)}px`
        navPillRef.current.style.height = `${sp.h.toFixed(2)}px`
        navPillRef.current.style.opacity = sp.op.toFixed(3)
      }

      const done =
        Math.abs(sp.x - sp.tx) < 0.15 &&
        Math.abs(sp.w - sp.tw) < 0.15 &&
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

  const onNavEnter = (el: HTMLElement) => {
    const sp = navSpringRef.current
    sp.tx = el.offsetLeft
    sp.ty = el.offsetTop
    sp.tw = el.offsetWidth
    sp.th = el.offsetHeight
    sp.top = 1
    if (!sp.seeded) {
      sp.x = sp.tx
      sp.y = sp.ty
      sp.w = sp.tw
      sp.h = sp.th
      sp.seeded = true
    }
    kickNav()
  }

  const onNavMagnetMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'touch') return
    const el = e.currentTarget
    const r = el.getBoundingClientRect()
    const dx = (e.clientX - (r.left + r.width / 2)) * 0.14
    const dy = (e.clientY - (r.top + r.height / 2)) * 0.18
    el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`
  }

  const onNavMagnetLeave = (e: React.PointerEvent<HTMLElement>) => {
    const el = e.currentTarget
    el.style.transition = 'transform 380ms cubic-bezier(0.22,1,0.36,1), color 200ms ease'
    el.style.transform = ''
    window.setTimeout(() => {
      el.style.transition = 'color 200ms ease'
    }, 380)
  }

  return (
    <div className="relative min-h-[100svh] w-full overflow-x-hidden bg-[var(--bg)] text-[var(--ink)]">
      <DotMatrixCanvas theme={theme} />
      <div className="ambient-light pointer-events-none fixed inset-0 z-[1]" aria-hidden="true" />

      {/* Top-left minimal mark */}
      <div
        className={`fixed top-[26px] left-[28px] z-40 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          entered ? 'translate-y-0 opacity-100 blur-0' : '-translate-y-1.5 opacity-0 blur-[4px]'
        }`}
        style={{ transitionDelay: '520ms' }}
      >
        <button
          type="button"
          aria-label="Replay"
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect()
            triggerDotRipple(r.left + r.width / 2, r.top + r.height / 2)
            triggerEntrance()
          }}
          className="flex h-8 w-8 items-center justify-center rounded-full transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-110 hover:rotate-12 active:scale-90 cursor-pointer"
        >
          <BrandMark className="h-[22px] w-[22px] text-[var(--ink)]" />
        </button>
      </div>

      {/* Top-right circular-wipe theme toggle */}
      <div
        className={`fixed top-[24px] right-[28px] z-40 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          entered ? 'translate-y-0 opacity-100 blur-0' : '-translate-y-1.5 opacity-0 blur-[4px]'
        }`}
        style={{ transitionDelay: '520ms' }}
      >
        <button
          ref={themeBtnRef}
          type="button"
          data-kubai-trigger
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          onClick={() => onToggleTheme(themeBtnRef.current)}
          className="relative flex h-[34px] w-[34px] items-center justify-center rounded-full border hairline bg-[var(--dock-bg)] text-[var(--ink-secondary)] backdrop-blur-md transition-all duration-200 hover:border-[var(--border-strong)] hover:text-[var(--ink)] active:scale-90 cursor-pointer"
        >
          <Sun
            size={15}
            strokeWidth={1.8}
            trigger="parent"
            className={`absolute transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              theme === 'dark' ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-50 opacity-0'
            }`}
          />
          <Moon
            size={15}
            strokeWidth={1.8}
            trigger="parent"
            className={`absolute transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              theme === 'dark' ? 'rotate-90 scale-50 opacity-0' : 'rotate-0 scale-100 opacity-100'
            }`}
          />
        </button>
      </div>

      {/* Bottom-right whisper-quiet Search */}
      <div
        className={`fixed right-[28px] bottom-[24px] z-40 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          entered ? 'translate-y-0 opacity-100 blur-0' : 'translate-y-1.5 opacity-0 blur-[4px]'
        }`}
        style={{ transitionDelay: '520ms' }}
      >
        <button
          type="button"
          data-kubai-trigger
          onClick={onOpenCmd}
          aria-label="Search"
          className="relative flex h-[34px] w-[34px] items-center justify-center rounded-full border hairline bg-[var(--dock-bg)] text-[var(--ink-secondary)] backdrop-blur-md transition-all duration-200 hover:border-[var(--border-strong)] hover:text-[var(--ink)] active:scale-90 cursor-pointer"
        >
          <Search size={15} strokeWidth={1.8} trigger="parent" />
        </button>
      </div>

      {/* Centered minimal gallery */}
      <main className="relative z-10 flex min-h-[100svh] w-full flex-col items-center justify-center px-6 py-16 sm:py-14">
        <div className="flex flex-col items-center text-center">
          {/* Kinetic Geist Wordmark */}
          <h1
            ref={wordmarkRef}
            aria-label="Songjian Li"
            onPointerMove={(e) => {
              if (e.pointerType === 'touch' || !settledChars) return
              charRefs.current.forEach((span, idx) => {
                if (!span || TITLE_CHARS[idx] === ' ') return
                const r = span.getBoundingClientRect()
                const dist = Math.abs(e.clientX - (r.left + r.width / 2))
                const lift = Math.max(0, 1 - dist / 95)
                const eased = lift * lift * (3 - 2 * lift)
                span.style.transform = `translate3d(0, ${(-eased * 4.2).toFixed(2)}px, 0)`
              })
            }}
            onPointerLeave={() => {
              charRefs.current.forEach((span) => {
                if (span) span.style.transform = ''
              })
            }}
            className="font-display inline-flex cursor-default select-none items-baseline text-[clamp(42px,7vw,64px)] leading-[1.04] font-medium tracking-[-0.048em] text-[var(--ink)]"
          >
            {TITLE_CHARS.map((ch, idx) => (
              <span
                key={idx}
                ref={(el) => {
                  charRefs.current[idx] = el
                }}
                className={`inline-block will-change-transform ${
                  ch === ' ' ? 'w-[0.24em]' : ''
                } ${
                  settledChars
                    ? 'transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]'
                    : 'transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]'
                } ${
                  entered
                    ? 'translate-y-0 scale-100 opacity-100 blur-0'
                    : 'translate-y-5 scale-[0.96] opacity-0 blur-[8px]'
                }`}
                style={{ transitionDelay: settledChars ? '0ms' : `${40 + idx * 28}ms` }}
              >
                {ch === ' ' ? '\u00A0' : ch}
              </span>
            ))}
          </h1>

          {/* Magnetic Shared-Layout Navigation */}
          <div
            className={`mt-[20px] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              entered ? 'translate-y-0 opacity-100 blur-0' : 'translate-y-3.5 opacity-0 blur-[6px]'
            }`}
            style={{ transitionDelay: '280ms' }}
          >
            <nav
              ref={navStripRef}
              aria-label="Links"
              onMouseLeave={() => {
                navSpringRef.current.top = 0
                kickNav()
              }}
              className="relative inline-flex flex-wrap items-center justify-center gap-1 p-1"
            >
              <div
                ref={navPillRef}
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 rounded-[10px] bg-[var(--wash)] opacity-0 will-change-transform"
              />

              <a
                href="https://apps.songjian.li"
                data-kubai-trigger
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
                  e.preventDefault()
                  onOpenApps()
                }}
                onMouseEnter={(e) => onNavEnter(e.currentTarget)}
                onPointerMove={onNavMagnetMove}
                onPointerLeave={onNavMagnetLeave}
                className="group relative z-[1] inline-flex items-center gap-[5px] rounded-[10px] px-[13px] py-2 text-[14px] font-[450] tracking-[-0.01em] text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink)]"
              >
                <span>Apps</span>
                <ArrowUpRight
                  size={13}
                  strokeWidth={1.8}
                  trigger="parent"
                  className="opacity-55 transition-opacity duration-200 group-hover:opacity-100"
                />
              </a>

              <a
                href="https://games.songjian.li"
                target="_blank"
                rel="noreferrer"
                data-kubai-trigger
                onMouseEnter={(e) => onNavEnter(e.currentTarget)}
                onPointerMove={onNavMagnetMove}
                onPointerLeave={onNavMagnetLeave}
                className="group relative z-[1] inline-flex items-center gap-[5px] rounded-[10px] px-[13px] py-2 text-[14px] font-[450] tracking-[-0.01em] text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink)]"
              >
                <span>Games</span>
                <ArrowUpRight
                  size={13}
                  strokeWidth={1.8}
                  trigger="parent"
                  className="opacity-55 transition-opacity duration-200 group-hover:opacity-100"
                />
              </a>

              <a
                href="https://blog.songjian.li"
                target="_blank"
                rel="noreferrer"
                data-kubai-trigger
                onMouseEnter={(e) => onNavEnter(e.currentTarget)}
                onPointerMove={onNavMagnetMove}
                onPointerLeave={onNavMagnetLeave}
                className="group relative z-[1] inline-flex items-center gap-[5px] rounded-[10px] px-[13px] py-2 text-[14px] font-[450] tracking-[-0.01em] text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink)]"
              >
                <span>Blog</span>
                <ArrowUpRight
                  size={13}
                  strokeWidth={1.8}
                  trigger="parent"
                  className="opacity-55 transition-opacity duration-200 group-hover:opacity-100"
                />
              </a>

              <a
                href="/wrapped/2026/"
                data-kubai-trigger
                onMouseEnter={(e) => onNavEnter(e.currentTarget)}
                onPointerMove={onNavMagnetMove}
                onPointerLeave={onNavMagnetLeave}
                className="group relative z-[1] inline-flex items-center gap-[5px] rounded-[10px] px-[13px] py-2 text-[14px] font-[450] tracking-[-0.01em] tabular-nums text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink)]"
              >
                <span>2026</span>
                <ArrowUpRight
                  size={13}
                  strokeWidth={1.8}
                  trigger="parent"
                  className="opacity-55 transition-opacity duration-200 group-hover:opacity-100"
                />
              </a>

              <a
                href="https://github.com/abcdlsj"
                target="_blank"
                rel="noreferrer"
                data-kubai-trigger
                onMouseEnter={(e) => onNavEnter(e.currentTarget)}
                onPointerMove={onNavMagnetMove}
                onPointerLeave={onNavMagnetLeave}
                className="group relative z-[1] inline-flex items-center gap-[5px] rounded-[10px] px-[13px] py-2 text-[14px] font-[450] tracking-[-0.01em] text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink)]"
              >
                <span>GitHub</span>
                <ArrowUpRight
                  size={13}
                  strokeWidth={1.8}
                  trigger="parent"
                  className="opacity-55 transition-opacity duration-200 group-hover:opacity-100"
                />
              </a>

              <button
                type="button"
                data-kubai-trigger
                onClick={onCopyEmail}
                onMouseEnter={(e) => onNavEnter(e.currentTarget)}
                onPointerMove={onNavMagnetMove}
                onPointerLeave={onNavMagnetLeave}
                className="group relative z-[1] inline-flex items-center gap-[5px] rounded-[10px] px-[13px] py-2 text-[14px] font-[450] tracking-[-0.01em] text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink)] cursor-pointer"
              >
                <span className="relative inline-flex h-[14px] w-[14px] items-center justify-center">
                  <Mail
                    size={14}
                    strokeWidth={1.8}
                    trigger="parent"
                    className={`absolute transition-all duration-300 ${
                      emailCopied ? 'scale-50 opacity-0' : 'scale-100 opacity-65 group-hover:opacity-100'
                    }`}
                  />
                  <Check
                    size={14}
                    strokeWidth={1.8}
                    trigger="none"
                    className={`absolute text-[var(--check-color)] transition-all duration-300 ${
                      emailCopied ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
                    }`}
                  />
                </span>
                <span>Mail</span>
              </button>
            </nav>
          </div>

          {/* Three-Row Elastic Glass Shelves (Apps + Self-Hosted + Games) */}
          <div className="mt-8 flex flex-col items-center gap-6 sm:mt-10 sm:gap-7">
            <ElasticDockRow
              ref={appsRowRef}
              mode="apps"
              label="Apps"
              href="https://apps.songjian.li"
              items={appItems}
              theme={theme}
              entered={entered}
              delayMs={380}
              onLabelClick={onOpenApps}
              onOpenAppSlug={onOpenAppSlug}
            />

            <ElasticDockRow
              ref={selfHostedRowRef}
              mode="apps"
              label="Self-Hosted"
              href="https://apps.songjian.li/?category=self-hosted"
              items={selfHostedItems}
              theme={theme}
              entered={entered}
              delayMs={440}
              onLabelClick={onOpenSelfHosted}
              onOpenAppSlug={onOpenAppSlug}
            />

            <ElasticDockRow
              ref={gamesRowRef}
              mode="games"
              label="Games"
              href="https://games.songjian.li"
              external
              items={gameItems}
              theme={theme}
              entered={entered}
              delayMs={500}
            />
          </div>
        </div>
      </main>
    </div>
  )
}
