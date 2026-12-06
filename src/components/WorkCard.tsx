import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import type { AppEntry, Lang } from '../data/apps'

interface WorkCardProps {
  app: AppEntry
  lang: Lang
  theme: 'light' | 'dark'
  focused: boolean
  onSelect: (slug: string) => void
  onHover?: () => void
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
  focused,
  onSelect,
  onHover,
  index,
}: WorkCardProps) {
  const cardRef = useRef<HTMLAnchorElement>(null)
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false })

  const primaryShot = app.screenshots[0]
  const shotSrc = resolveShotSrc(primaryShot, lang, theme)
  const isPortrait = primaryShot?.fit === 'portrait'

  function handleMouseMove(e: React.MouseEvent<HTMLAnchorElement>) {
    const rect = cardRef.current?.getBoundingClientRect()
    if (!rect) return
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    setSpot({ x, y, active: true })
  }

  return (
    <motion.a
      ref={cardRef}
      href={`/apps/${app.slug}`}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        onSelect(app.slug)
      }}
      onMouseEnter={() => {
        onHover?.()
        setSpot((s) => ({ ...s, active: true }))
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setSpot((s) => ({ ...s, active: false }))}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.48,
        delay: Math.min(index * 0.04, 0.32),
        ease: [0.22, 1, 0.36, 1],
      }}
      className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-[var(--surface)] transition-[border-color,box-shadow] duration-300 focus:outline-none ${
        focused
          ? 'border-[var(--ink)] ring-1 ring-[var(--ink)]'
          : 'hairline hover:border-[var(--border-strong)]'
      }`}
    >
      {/* Subtle cursor-tracked gallery sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(480px circle at ${spot.x}% ${spot.y}%, var(--sheen), transparent 65%)`,
        }}
      />

      {/* Architectural Screenshot Stage (16:10) */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--stage)] transition-colors duration-300 group-hover:bg-[var(--stage-hover)]">
        {/* Top-left index numeral */}
        <span className="font-mono-tabular pointer-events-none absolute top-3.5 left-4 z-20 rounded-md bg-[var(--bg)]/80 px-2 py-0.5 text-[11px] font-medium text-[var(--ink-secondary)] backdrop-blur-sm">
          {app.index}
        </span>

        {shotSrc ? (
          <div
            className={`flex h-full w-full items-center justify-center ${
              isPortrait ? 'p-5 sm:p-6' : 'p-4 sm:p-5'
            }`}
          >
            <img
              src={shotSrc}
              alt={`${app.name} — ${primaryShot.label[lang]}`}
              loading={index < 4 ? 'eager' : 'lazy'}
              decoding="async"
              className={`shot-shadow rounded-lg object-contain transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.024] ${
                isPortrait ? 'h-full w-auto max-w-full' : 'max-h-full max-w-full'
              }`}
            />
          </div>
        ) : (
          /* Clean architectural specimen stage when screenshot is pending */
          <div className="flex h-full w-full flex-col items-center justify-center gap-3.5 px-8 text-center">
            <img
              src={app.icon}
              alt={app.name}
              className="h-14 w-14 rounded-2xl shadow-sm transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
            />
            <div className="space-y-1">
              <p className="text-[14px] font-medium tracking-[-0.01em] text-[var(--ink)]">
                {app.name}
              </p>
              <p className="font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                {app.platforms.join(' · ')}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Concise Caption Footer */}
      <div className="relative z-20 flex flex-1 flex-col justify-between gap-2.5 px-5 py-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <img
              src={app.icon}
              alt=""
              className="h-6 w-6 shrink-0 rounded-[6px] object-cover"
            />
            <h2 className="truncate text-[16px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
              {app.name}
            </h2>
            <span className="font-mono-tabular shrink-0 text-[11px] text-[var(--ink-muted)]">
              {app.version}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden text-[11px] text-[var(--ink-muted)] sm:inline">
              {app.platforms.slice(0, 3).join(' · ')}
            </span>
            <ArrowUpRight className="h-4 w-4 text-[var(--ink-muted)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--ink)]" />
          </div>
        </div>

        <p className="line-clamp-2 text-[13.5px] leading-[1.58] text-[var(--ink-secondary)]">
          {app.oneLiner[lang]}
        </p>
      </div>
    </motion.a>
  )
}
