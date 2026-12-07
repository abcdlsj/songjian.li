import { motion } from 'framer-motion'
import { Github, Moon, Sun } from 'lucide-react'
import type { Lang } from '../data/apps'

interface TopBarProps {
  lang: Lang
  onToggleLang: (next: Lang) => void
  theme: 'light' | 'dark'
  onToggleTheme: () => void
  onGoHome: () => void
  totalCount: number
}

export function TopBar({
  lang,
  onToggleLang,
  theme,
  onToggleTheme,
  onGoHome,
  totalCount,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-40 border-b hairline bg-[var(--bg)]/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between px-5 sm:px-8">
        <button
          type="button"
          onClick={onGoHome}
          className="group flex items-center gap-2.5 text-left focus:outline-none cursor-pointer"
        >
          <img
            src="/favicon.svg"
            alt=""
            className="h-5 w-5 shrink-0 rounded-[5px]"
          />
          <span className="text-[15px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
            abcdlsj
          </span>
          <span className="hidden h-3.5 w-px bg-[var(--border-strong)] sm:inline-block" />
          <span className="hidden text-[13px] text-[var(--ink-secondary)] sm:inline-block">
            {lang === 'zh' ? '独立软件作品集' : 'Independent Software'}
          </span>
          <span className="font-mono-tabular rounded-full border hairline px-1.5 py-0.5 text-[11px] text-[var(--ink-muted)]">
            {String(totalCount).padStart(2, '0')}
          </span>
        </button>

        <div className="flex items-center gap-2">
          {/* Language segmented toggle */}
          <div
            role="group"
            aria-label="Language"
            className="relative flex h-8 items-center rounded-lg border hairline bg-[var(--surface)] p-0.5 text-[12px]"
          >
            {(['zh', 'en'] as const).map((code) => {
              const active = lang === code
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => onToggleLang(code)}
                  className={`relative flex h-full items-center justify-center rounded-md px-2.5 font-medium transition-colors cursor-pointer ${
                    active
                      ? 'text-[var(--accent-fg)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="lang-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      className="absolute inset-0 rounded-md bg-[var(--accent-bg)]"
                    />
                  )}
                  <span className="relative z-10">{code === 'zh' ? '中' : 'EN'}</span>
                </button>
              )
            })}
          </div>

          {/* Theme toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex h-8 w-8 items-center justify-center rounded-lg border hairline bg-[var(--surface)] text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)] cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>

          {/* GitHub */}
          <a
            href="https://github.com/abcdlsj"
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
            className="flex h-8 w-8 items-center justify-center rounded-lg border hairline bg-[var(--surface)] text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
          >
            <Github className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </header>
  )
}
