import { ArrowUpRight, Moon, Sun } from 'lucide-react'
import type { Lang } from '../data/apps'

interface TopBarProps {
  lang: Lang
  onToggleLang: (next: Lang) => void
  theme: 'light' | 'dark'
  onToggleTheme: () => void
  onGoHome: () => void
}

export function TopBar({
  lang,
  onToggleLang,
  theme,
  onToggleTheme,
  onGoHome,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-40 border-b hairline bg-[var(--bg)]/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1040px] items-center justify-between px-5 sm:px-8">
        <button
          type="button"
          onClick={onGoHome}
          className="group flex items-center gap-2.5 text-left focus:outline-none cursor-pointer"
        >
          <img
            src="/favicon.svg"
            alt=""
            className="h-[18px] w-[18px] shrink-0 rounded-[4px]"
          />
          <span className="font-display text-[15px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
            abcdlsj
          </span>
        </button>

        <nav className="flex items-center gap-5 text-[13px]">
          <div className="flex items-center gap-1 text-[var(--ink-muted)]" role="group" aria-label="Language">
            <button
              type="button"
              onClick={() => onToggleLang('zh')}
              className={`px-1 py-0.5 transition-colors cursor-pointer ${
                lang === 'zh'
                  ? 'font-medium text-[var(--ink)]'
                  : 'hover:text-[var(--ink)]'
              }`}
            >
              中文
            </button>
            <span className="select-none opacity-40">/</span>
            <button
              type="button"
              onClick={() => onToggleLang('en')}
              className={`px-1 py-0.5 transition-colors cursor-pointer ${
                lang === 'en'
                  ? 'font-medium text-[var(--ink)]'
                  : 'hover:text-[var(--ink)]'
              }`}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex h-7 w-7 items-center justify-center rounded-md text-[var(--ink-secondary)] transition-colors hover:bg-[var(--stage)] hover:text-[var(--ink)] cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="h-[15px] w-[15px]" />
            ) : (
              <Moon className="h-[15px] w-[15px]" />
            )}
          </button>

          <a
            href="https://github.com/abcdlsj"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink)]"
          >
            <span>GitHub</span>
            <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
          </a>
        </nav>
      </div>
    </header>
  )
}
