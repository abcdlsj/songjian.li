export type Theme = 'light' | 'dark'

export function toggleThemeWithRipple(
  current: Theme,
  setTheme: (next: Theme) => void,
  originEl?: HTMLElement | null,
) {
  const next: Theme = current === 'dark' ? 'light' : 'dark'
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const apply = () => {
    document.documentElement.classList.toggle('dark', next === 'dark')
    try {
      localStorage.setItem('sj-theme', next)
    } catch {
      // ignore
    }
    setTheme(next)
  }

  if (typeof document.startViewTransition !== 'function' || reduced) {
    apply()
    return
  }

  const rect = originEl?.getBoundingClientRect()
  const x = rect ? rect.left + rect.width / 2 : window.innerWidth - 44
  const y = rect ? rect.top + rect.height / 2 : 40
  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  )

  const transition = document.startViewTransition(apply)
  transition.ready.then(() => {
    document.documentElement.animate(
      {
        clipPath: [
          `circle(0px at ${x}px ${y}px)`,
          `circle(${endRadius}px at ${x}px ${y}px)`,
        ],
      },
      {
        duration: 540,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        pseudoElement: '::view-transition-new(root)',
      },
    )
  })
}
