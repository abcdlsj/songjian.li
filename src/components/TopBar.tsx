import { useRef } from 'react'
import { BrandMark } from './BrandMark'
import { ArrowUpRight, Moon, Search, Sun } from './Icons'
import type { Lang } from '../data/apps'
import type { Theme } from '../lib/theme'

interface TopBarProps {
  lang: Lang
  onToggleLang: (next: Lang) => void
  theme: Theme
  onToggleTheme: (originEl?: HTMLElement | null) => void
  onGoPersonalHome: () => void
  onGoAppsHome: () => void
  onOpenCmd: () => void
}

export function TopBar({
  lang,
  onToggleLang,
  theme,
  onToggleTheme,
  onGoPersonalHome,
  onGoAppsHome,
  onOpenCmd,
}: TopBarProps) {
  const themeBtnRef = useRef<HTMLButtonElement | null>(null)

  return (
    <header className="sticky top-0 z-40 border-b hairline bg-[var(--bg)]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-[1040px] items-center justify-between px-5 sm:px-8">
        <div className="flex items-center gap-2.5">
          <a
            href="https://songjian.li"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
              e.preventDefault()
              onGoPersonalHome()
            }}
            className="group inline-flex items-center gap-2.5 focus:outline-none"
          >
            <BrandMark className="h-[20px] w-[20px] shrink-0 text-[var(--ink)] transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-110 group-hover:rotate-12" />
            <span className="font-display text-[14.5px] font-medium tracking-[-0.025em] text-[var(--ink)]">
              Songjian Li
            </span>
          </a>

          <span className="select-none text-[var(--ink-muted)] opacity-45">/</span>

          <button
            type="button"
            onClick={onGoAppsHome}
            className="font-display text-[14px] font-medium tracking-[-0.015em] text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink)] cursor-pointer"
          >
            Apps
          </button>
        </div>

        <nav className="flex items-center gap-3.5 text-[13px] sm:gap-4">
          <a
            href="https://games.songjian.li"
            target="_blank"
            rel="noreferrer"
            data-kubai-trigger
            className="group hidden items-center gap-1 text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink)] sm:inline-flex"
          >
            <span>Games</span>
            <ArrowUpRight
              size={14}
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
            className="group hidden items-center gap-1 text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink)] sm:inline-flex"
          >
            <span>Blog</span>
            <ArrowUpRight
              size={14}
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
            className="group hidden items-center gap-1 text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink)] md:inline-flex"
          >
            <span>GitHub</span>
            <ArrowUpRight
              size={14}
              strokeWidth={1.8}
              trigger="parent"
              className="opacity-55 transition-opacity duration-200 group-hover:opacity-100"
            />
          </a>

          <span className="hidden h-3.5 w-[1px] bg-[var(--border)] sm:inline-block" aria-hidden="true" />

          {/* Sliding segmented language switch */}
          <div
            role="group"
            aria-label="Language"
            className="relative inline-grid h-[26px] grid-cols-2 items-center rounded-full border hairline p-[2px]"
            style={{ background: 'var(--seg-bg)' }}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-[2px] left-[2px] h-[calc(100%-4px)] w-[calc(50%-2px)] rounded-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                background: 'var(--seg-thumb)',
                boxShadow: 'var(--seg-thumb-shadow)',
                transform: lang === 'en' ? 'translateX(100%)' : 'translateX(0)',
              }}
            />
            <button
              type="button"
              onClick={() => onToggleLang('zh')}
              aria-pressed={lang === 'zh'}
              className={`relative z-[1] px-2 text-[11px] font-medium transition-colors cursor-pointer ${
                lang === 'zh' ? 'text-[var(--ink)]' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              中
            </button>
            <button
              type="button"
              onClick={() => onToggleLang('en')}
              aria-pressed={lang === 'en'}
              className={`relative z-[1] px-2 text-[11px] font-medium transition-colors cursor-pointer ${
                lang === 'en' ? 'text-[var(--ink)]' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              EN
            </button>
          </div>

          {/* Search button */}
          <button
            type="button"
            data-kubai-trigger
            onClick={onOpenCmd}
            aria-label="Search"
            className="relative flex h-[30px] w-[30px] items-center justify-center rounded-full border hairline bg-[var(--surface)] text-[var(--ink-secondary)] transition-all hover:border-[var(--border-strong)] hover:text-[var(--ink)] active:scale-90 cursor-pointer"
          >
            <Search size={14} strokeWidth={1.8} trigger="parent" />
          </button>

          {/* Circular-wipe theme toggle */}
          <button
            ref={themeBtnRef}
            type="button"
            data-kubai-trigger
            onClick={() => onToggleTheme(themeBtnRef.current)}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="relative flex h-[30px] w-[30px] items-center justify-center rounded-full border hairline bg-[var(--surface)] text-[var(--ink-secondary)] transition-all hover:border-[var(--border-strong)] hover:text-[var(--ink)] active:scale-90 cursor-pointer"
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
        </nav>
      </div>
    </header>
  )
}
