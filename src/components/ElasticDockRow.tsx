import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { ArrowUpRight } from './Icons'
import type { Theme } from '../lib/theme'

export interface DockCollectionEntry {
  slug: string
  name: string
  url: string
  src: string
  pixel?: boolean
}

export interface DockShelfItem {
  slug: string
  name: string
  url: string
  src: string
  pixel?: boolean
  objectPosition?: string
  isApp: boolean
  collectionItems?: DockCollectionEntry[]
}

export interface ElasticDockRowHandle {
  triggerRipple: () => void
}

interface DockNode {
  slug: string
  name: string
  url: string
  isInternalApp: boolean
  el: HTMLElement
  visual: HTMLElement
  scale: number
  vel: number
  target: number
  pressed: boolean
}

interface ElasticDockRowProps {
  mode: 'apps' | 'games'
  label: string
  count?: number
  href: string
  external?: boolean
  items: DockShelfItem[]
  theme: Theme
  entered: boolean
  delayMs: number
  onLabelClick?: () => void
  onOpenAppSlug?: (slug: string) => void
}

export const ElasticDockRow = forwardRef<ElasticDockRowHandle, ElasticDockRowProps>(
  function ElasticDockRow(
    { mode, label, count, href, external, items, theme, entered, delayMs, onLabelClick, onOpenAppSlug },
    ref,
  ) {
    const [rowHovered, setRowHovered] = useState(false)
    const [openFolderSlug, setOpenFolderSlug] = useState<string | null>(null)
    const sectionRef = useRef<HTMLElement | null>(null)
    const capsuleRef = useRef<HTMLDivElement | null>(null)
    const bgRef = useRef<HTMLDivElement | null>(null)
    const railRef = useRef<HTMLDivElement | null>(null)
    const dotRef = useRef<HTMLDivElement | null>(null)
    const tooltipRef = useRef<HTMLDivElement | null>(null)
    const itemElsRef = useRef<(HTMLElement | null)[]>([])
    const visualElsRef = useRef<(HTMLElement | null)[]>([])
    const themeRef = useRef<Theme>(theme)
    const openFolderRef = useRef<string | null>(openFolderSlug)
    themeRef.current = theme
    openFolderRef.current = openFolderSlug

    const stateRef = useRef({
      nodes: [] as DockNode[],
      mouseX: null as number | null,
      hoveredIdx: -1,
      raf: null as number | null,
      last: 0,
      welcomeCancel: null as (() => void) | null,
      dot: { x: 0, vx: 0, tx: 0, op: 0, top: 0, seeded: false },
      tip: { x: 0, vx: 0, tx: 0, y: -28, vy: 0, ty: -28, op: 0, top: 0, seeded: false },
    })

    const getSpec = useCallback(() => {
      return mode === 'games'
        ? { itemW: 72, itemH: 46, maxBoost: 0.46, sigma: 100, hitRadius: 52, spreadRatio: 0.8 }
        : { itemW: 44, itemH: 44, maxBoost: 0.48, sigma: 80, hitRadius: 38, spreadRatio: 0.72 }
    }, [mode])

    const kickDock = useCallback(() => {
      const st = stateRef.current
      if (st.raf !== null) return
      st.last = performance.now()

      const step = (now: number) => {
        const dt = Math.min((now - (st.last || now)) / 1000, 0.032) || 0.016
        st.last = now
        const isDark = themeRef.current === 'dark'
        const spec = getSpec()
        const desktop = window.innerWidth > 680

        let moving = false
        for (const n of st.nodes) {
          const f = (n.target - n.scale) * 420
          n.vel = (n.vel + f * dt) * Math.exp(-29 * dt)
          n.scale += n.vel * dt
          if (Math.abs(n.scale - n.target) > 0.0008 || Math.abs(n.vel) > 0.004) {
            moving = true
          } else {
            n.scale = n.target
            n.vel = 0
          }
        }

        const extras = st.nodes.map((n) => Math.max(0, n.scale - 1) * spec.itemW * spec.spreadRatio)
        const totalExtra = extras.reduce((a, b) => a + b, 0)
        let activeDx = 0
        let activeLift = 0
        let activeScale = 1

        if (bgRef.current) {
          if (desktop) {
            const padExpand = totalExtra * 0.54
            bgRef.current.style.left = `${(-padExpand).toFixed(2)}px`
            bgRef.current.style.right = `${(-padExpand).toFixed(2)}px`
          } else {
            bgRef.current.style.left = '0px'
            bgRef.current.style.right = '0px'
          }
        }

        if (desktop) {
          let prefix = 0
          st.nodes.forEach((n, i) => {
            const dx = prefix + extras[i] / 2 - totalExtra / 2
            prefix += extras[i]
            const boost = Math.max(0, n.scale - 1)
            const lift = boost * 16
            n.el.style.transform = `translate3d(${dx.toFixed(2)}px, ${(-lift).toFixed(2)}px, 0) scale(${n.scale.toFixed(4)})`
            n.el.style.zIndex = n.scale > 1.04 ? String(Math.round(n.scale * 100)) : '1'

            if (mode === 'apps') {
              const sy = (isDark ? 4 : 2) + boost * 14
              const sb = (isDark ? 10 : 5) + boost * 16
              const sa = isDark ? 0.58 : 0.14 + boost * 0.14
              n.visual.style.filter = `drop-shadow(0 ${sy.toFixed(1)}px ${sb.toFixed(1)}px rgba(0,0,0,${sa.toFixed(2)}))`
            } else {
              const sy = 3 + boost * 14
              const sb = 8 + boost * 20
              const sa = isDark ? 0.65 : 0.18 + boost * 0.14
              n.visual.style.boxShadow = `0 0 0 1px var(--cart-ring), 0 ${sy.toFixed(1)}px ${sb.toFixed(1)}px rgba(0,0,0,${sa.toFixed(2)})`
            }

            if (i === st.hoveredIdx) {
              activeDx = dx
              activeLift = lift
              activeScale = n.scale
            }
          })
        }

        const dot = st.dot
        dot.vx = (dot.vx + (dot.tx - dot.x) * 440 * dt) * Math.exp(-32 * dt)
        dot.x += dot.vx * dt
        dot.op += (dot.top - dot.op) * Math.min(1, dt * 16)
        if (dotRef.current) {
          dotRef.current.style.transform = `translate3d(${(dot.x + activeDx).toFixed(2)}px, 0, 0)`
          dotRef.current.style.opacity = dot.op.toFixed(3)
        }

        const tip = st.tip
        const suppressTip = openFolderRef.current !== null
        const effectiveTipTop = suppressTip ? 0 : tip.top
        const targetTipY = -(activeLift + (activeScale - 1) * spec.itemH + 20)
        tip.ty = st.hoveredIdx >= 0 ? targetTipY : -20
        tip.vx = (tip.vx + (tip.tx + activeDx - tip.x) * 420 * dt) * Math.exp(-31 * dt)
        tip.x += tip.vx * dt
        tip.vy = (tip.vy + (tip.ty - tip.y) * 420 * dt) * Math.exp(-31 * dt)
        tip.y += tip.vy * dt
        tip.op += (effectiveTipTop - tip.op) * Math.min(1, dt * 18)

        if (tooltipRef.current) {
          const tipW = tooltipRef.current.offsetWidth || 48
          const tipScale = 0.92 + tip.op * 0.08
          tooltipRef.current.style.transform = `translate3d(${(tip.x - tipW / 2).toFixed(2)}px, ${tip.y.toFixed(2)}px, 0) scale(${tipScale.toFixed(3)})`
          tooltipRef.current.style.opacity = tip.op.toFixed(3)
        }

        if (
          Math.abs(dot.tx - dot.x) > 0.15 ||
          Math.abs(dot.op - dot.top) > 0.01 ||
          Math.abs(tip.op - effectiveTipTop) > 0.01 ||
          Math.abs(tip.ty - tip.y) > 0.2
        ) {
          moving = true
        }

        if (moving) {
          st.raf = requestAnimationFrame(step)
        } else {
          st.raf = null
          if (effectiveTipTop === 0) tip.seeded = false
        }
      }

      st.raf = requestAnimationFrame(step)
    }, [getSpec, mode])

    const setActiveDock = useCallback(
      (idx: number) => {
        const st = stateRef.current
        st.hoveredIdx = idx
        const spec = getSpec()
        if (idx >= 0 && st.nodes[idx]) {
          const node = st.nodes[idx]
          if (tooltipRef.current) tooltipRef.current.textContent = node.name
          const centerX = node.el.offsetLeft + spec.itemW / 2
          st.dot.tx = centerX - 2
          st.dot.top = 1
          if (!st.dot.seeded) {
            st.dot.x = st.dot.tx
            st.dot.seeded = true
          }
          st.tip.tx = centerX + 16
          st.tip.top = 1
          if (!st.tip.seeded) {
            st.tip.x = st.tip.tx
            st.tip.y = -28
            st.tip.seeded = true
          }
        } else {
          st.dot.top = 0
          st.tip.top = 0
        }
        kickDock()
      },
      [getSpec, kickDock],
    )

    const computeTargets = useCallback(() => {
      const st = stateRef.current
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const desktop = window.innerWidth > 680 && !reduced
      const spec = getSpec()
      if (!desktop || st.mouseX === null) {
        st.nodes.forEach((n) => {
          n.target = n.pressed ? 0.92 : 1
        })
        return
      }
      let nearest = -1
      let minDist = Infinity
      st.nodes.forEach((node, i) => {
        const restCenter = node.el.offsetLeft + spec.itemW / 2
        const dist = Math.abs((st.mouseX ?? 0) - restCenter)
        if (dist < minDist) {
          minDist = dist
          nearest = i
        }
        const gauss = Math.exp(-(dist * dist) / (2 * spec.sigma * spec.sigma))
        node.target = (1 + spec.maxBoost * gauss) * (node.pressed ? 0.91 : 1)
      })

      if (minDist < spec.hitRadius && nearest !== st.hoveredIdx) {
        setActiveDock(nearest)
      }
    }, [getSpec, setActiveDock])

    const triggerRipple = useCallback(() => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const st = stateRef.current
      if (reduced || window.innerWidth <= 680 || st.mouseX !== null || !railRef.current) return
      if (st.welcomeCancel) st.welcomeCancel()

      let start: number | null = null
      const duration = 840
      const railW = railRef.current.offsetWidth
      const spec = getSpec()
      let cancelled = false
      st.welcomeCancel = () => {
        cancelled = true
      }

      const frame = (now: number) => {
        if (cancelled || st.mouseX !== null) return
        if (start === null) start = now
        const t = Math.max(0, Math.min(1, (now - start) / duration))
        if (t >= 1) {
          st.nodes.forEach((n) => {
            n.target = 1
          })
          kickDock()
          return
        }
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
        const vx = -40 + eased * (railW + 80)
        const env = Math.sin(t * Math.PI)
        st.nodes.forEach((node) => {
          const c = node.el.offsetLeft + spec.itemW / 2
          const dist = Math.abs(vx - c)
          const g = Math.exp(-(dist * dist) / (2 * 64 * 64))
          node.target = 1 + 0.25 * g * env
        })
        kickDock()
        requestAnimationFrame(frame)
      }
      requestAnimationFrame(frame)
    }, [getSpec, kickDock])

    useImperativeHandle(ref, () => ({ triggerRipple }), [triggerRipple])

    // Close folder popover on outside click or Escape
    useEffect(() => {
      if (!openFolderSlug) return
      kickDock()
      const onPointerDown = (e: PointerEvent) => {
        if (sectionRef.current && !sectionRef.current.contains(e.target as Node)) {
          setOpenFolderSlug(null)
        }
      }
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') setOpenFolderSlug(null)
      }
      window.addEventListener('pointerdown', onPointerDown)
      window.addEventListener('keydown', onKeyDown)
      return () => {
        window.removeEventListener('pointerdown', onPointerDown)
        window.removeEventListener('keydown', onKeyDown)
      }
    }, [openFolderSlug, kickDock])

    useEffect(() => {
      const st = stateRef.current
      st.nodes = items
        .map((item, i) => {
          const el = itemElsRef.current[i]
          const visual = visualElsRef.current[i]
          if (!el || !visual) return null
          return {
            slug: item.slug,
            name: item.name,
            url: item.url,
            isInternalApp: item.isApp,
            el,
            visual,
            scale: 1,
            vel: 0,
            target: 1,
            pressed: false,
          }
        })
        .filter((x): x is DockNode => x !== null)

      return () => {
        if (st.welcomeCancel) st.welcomeCancel()
        if (st.raf !== null) {
          cancelAnimationFrame(st.raf)
          st.raf = null
        }
      }
    }, [items])

    const activeCollectionItem = openFolderSlug
      ? items.find((it) => it.slug === openFolderSlug && it.collectionItems?.length)
      : null

    return (
      <section
        ref={sectionRef}
        aria-label={label}
        className={`relative flex flex-col items-center transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          rowHovered || openFolderSlug ? 'z-30' : 'z-10'
        } ${
          entered
            ? 'translate-y-0 scale-100 opacity-100 blur-0'
            : 'translate-y-4 scale-[0.97] opacity-0 blur-[8px]'
        }`}
        style={{ transitionDelay: `${delayMs}ms` }}
      >
        <div className="mb-2.5 flex items-center gap-2">
          <a
            href={href}
            target={external ? '_blank' : undefined}
            rel={external ? 'noreferrer' : undefined}
            onClick={(e) => {
              if (!onLabelClick) return
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
              e.preventDefault()
              onLabelClick()
            }}
            className="font-mono text-[11px] font-medium tracking-[0.14em] uppercase text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
          >
            {label}
          </a>
          <span className="font-mono text-[10.5px] text-[var(--ink-muted)] opacity-55">
            {count ?? items.length}
          </span>
        </div>

        {/* Collection mini-folder popover */}
        {activeCollectionItem?.collectionItems && (
          <div
            role="dialog"
            aria-label={activeCollectionItem.name}
            className="dock-glass-surface absolute bottom-[calc(100%-12px)] right-0 z-50 w-[256px] rounded-[18px] p-2.5 text-left shadow-[0_18px_48px_rgba(0,0,0,0.22)] max-[680px]:right-auto max-[680px]:left-1/2 max-[680px]:-translate-x-1/2"
          >
            <div className="mb-2 flex items-center justify-between px-1.5 pt-0.5">
              <span className="font-mono text-[10.5px] font-medium tracking-[0.12em] uppercase text-[var(--ink-muted)]">
                {activeCollectionItem.name}
              </span>
              <span className="font-mono text-[10px] text-[var(--ink-muted)] opacity-60">
                {activeCollectionItem.collectionItems.length}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              {activeCollectionItem.collectionItems.map((sub) => (
                <a
                  key={sub.slug}
                  href={sub.url}
                  target="_blank"
                  rel="noreferrer"
                  data-kubai-trigger
                  onClick={() => setOpenFolderSlug(null)}
                  className="group flex items-center gap-2.5 rounded-[11px] p-1.5 transition-colors hover:bg-[var(--wash)]"
                >
                  <img
                    src={sub.src}
                    alt={sub.name}
                    draggable={false}
                    className={`h-[34px] w-[52px] shrink-0 rounded-[6px] object-cover shadow-[0_0_0_1px_var(--cart-ring)] ${
                      sub.pixel ? 'pixel-art' : ''
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13px] font-medium tracking-[-0.01em] text-[var(--ink)]">
                      {sub.name}
                    </div>
                    <div className="truncate font-mono text-[10.5px] text-[var(--ink-muted)]">
                      /{sub.slug}
                    </div>
                  </div>
                  <ArrowUpRight
                    size={13}
                    strokeWidth={1.8}
                    trigger="parent"
                    className="mr-1 shrink-0 text-[var(--ink-muted)] opacity-55 transition-opacity group-hover:text-[var(--ink)] group-hover:opacity-100"
                  />
                </a>
              ))}
            </div>
          </div>
        )}

        <div
          ref={capsuleRef}
          onPointerEnter={() => setRowHovered(true)}
          onPointerMove={(e) => {
            if (e.pointerType === 'touch' || !railRef.current) return
            const rect = railRef.current.getBoundingClientRect()
            stateRef.current.mouseX = e.clientX - rect.left
            computeTargets()
            kickDock()
          }}
          onPointerLeave={() => {
            setRowHovered(false)
            stateRef.current.mouseX = null
            computeTargets()
            setActiveDock(-1)
          }}
          className="relative inline-flex items-end px-4 pt-[12px] pb-[14px] max-[680px]:max-w-[calc(100vw-32px)]"
        >
          <div
            ref={bgRef}
            aria-hidden="true"
            className="dock-glass-surface pointer-events-none absolute inset-0 rounded-[22px]"
          />

          <div
            ref={tooltipRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 z-50 rounded-full px-2.5 py-1 text-[12px] leading-[1.3] font-medium tracking-[-0.01em] whitespace-nowrap opacity-0 will-change-transform max-[680px]:hidden"
            style={{
              background: 'var(--tooltip-bg)',
              color: 'var(--tooltip-fg)',
              boxShadow: 'var(--tooltip-shadow)',
            }}
          />

          <div
            ref={railRef}
            className={`relative flex h-[46px] select-none items-end justify-center max-[680px]:h-auto max-[680px]:flex-wrap max-[680px]:gap-2.5 ${
              mode === 'games' ? 'gap-[10px]' : 'gap-[9px]'
            }`}
          >
            <div
              ref={dotRef}
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[-9px] left-0 h-1 w-1 rounded-full bg-[var(--ink)] opacity-0 will-change-transform max-[680px]:hidden"
            />

            {items.map((item, idx) => {
              const isCollection = Boolean(item.collectionItems?.length)

              if (isCollection && item.collectionItems) {
                const isOpen = openFolderSlug === item.slug
                const [first, second, third] = item.collectionItems
                return (
                  <button
                    key={`${mode}-${item.slug}`}
                    type="button"
                    ref={(el) => {
                      itemElsRef.current[idx] = el
                    }}
                    aria-label={item.name}
                    aria-expanded={isOpen}
                    onClick={() => setOpenFolderSlug((cur) => (cur === item.slug ? null : item.slug))}
                    onFocus={() => {
                      setRowHovered(true)
                      setActiveDock(idx)
                    }}
                    onBlur={() => {
                      if (stateRef.current.mouseX === null && !openFolderRef.current) {
                        setRowHovered(false)
                        setActiveDock(-1)
                      }
                    }}
                    onPointerDown={() => {
                      const node = stateRef.current.nodes[idx]
                      if (!node) return
                      node.pressed = true
                      computeTargets()
                      kickDock()
                    }}
                    onPointerUp={() => {
                      const node = stateRef.current.nodes[idx]
                      if (!node || !node.pressed) return
                      node.pressed = false
                      computeTargets()
                      kickDock()
                    }}
                    onPointerCancel={() => {
                      const node = stateRef.current.nodes[idx]
                      if (!node || !node.pressed) return
                      node.pressed = false
                      computeTargets()
                      kickDock()
                    }}
                    onPointerLeave={() => {
                      const node = stateRef.current.nodes[idx]
                      if (!node || !node.pressed) return
                      node.pressed = false
                      computeTargets()
                      kickDock()
                    }}
                    className="relative flex h-[46px] w-[72px] shrink-0 origin-bottom items-center justify-center rounded-[9px] will-change-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ink)]"
                  >
                    <div
                      ref={(el) => {
                        visualElsRef.current[idx] = el
                      }}
                      className="pointer-events-none grid h-[46px] w-[72px] grid-cols-2 grid-rows-2 gap-[1.5px] overflow-hidden rounded-[8.5px] bg-[var(--bg)] p-[1.5px] shadow-[0_0_0_1px_var(--cart-ring),0_2px_6px_rgba(0,0,0,0.16)]"
                    >
                      {first && (
                        <img
                          src={first.src}
                          alt=""
                          draggable={false}
                          className={`row-span-2 h-full w-full rounded-[4px] object-cover ${
                            first.pixel ? 'pixel-art' : ''
                          }`}
                        />
                      )}
                      {second && (
                        <img
                          src={second.src}
                          alt=""
                          draggable={false}
                          className={`h-full w-full rounded-[4px] object-cover ${
                            second.pixel ? 'pixel-art' : ''
                          }`}
                        />
                      )}
                      {third && (
                        <img
                          src={third.src}
                          alt=""
                          draggable={false}
                          className={`h-full w-full rounded-[4px] object-cover ${
                            third.pixel ? 'pixel-art' : ''
                          }`}
                        />
                      )}
                    </div>
                  </button>
                )
              }

              return (
                <a
                  key={`${mode}-${item.slug}`}
                  ref={(el) => {
                    itemElsRef.current[idx] = el
                  }}
                  href={item.url}
                  target={item.isApp ? undefined : '_blank'}
                  rel={item.isApp ? undefined : 'noreferrer'}
                  aria-label={item.name}
                  onClick={(e) => {
                    if (!item.isApp || !onOpenAppSlug) return
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
                    e.preventDefault()
                    onOpenAppSlug(item.slug)
                  }}
                  onFocus={() => {
                    setRowHovered(true)
                    setActiveDock(idx)
                  }}
                  onBlur={() => {
                    if (stateRef.current.mouseX === null) {
                      setRowHovered(false)
                      setActiveDock(-1)
                    }
                  }}
                  onPointerDown={() => {
                    const node = stateRef.current.nodes[idx]
                    if (!node) return
                    node.pressed = true
                    computeTargets()
                    kickDock()
                  }}
                  onPointerUp={() => {
                    const node = stateRef.current.nodes[idx]
                    if (!node || !node.pressed) return
                    node.pressed = false
                    computeTargets()
                    kickDock()
                  }}
                  onPointerCancel={() => {
                    const node = stateRef.current.nodes[idx]
                    if (!node || !node.pressed) return
                    node.pressed = false
                    computeTargets()
                    kickDock()
                  }}
                  onPointerLeave={() => {
                    const node = stateRef.current.nodes[idx]
                    if (!node || !node.pressed) return
                    node.pressed = false
                    computeTargets()
                    kickDock()
                  }}
                  className={`relative flex origin-bottom items-center justify-center will-change-transform focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ink)] ${
                    item.isApp
                      ? 'h-[44px] w-[44px] shrink-0 rounded-[11px]'
                      : 'h-[46px] w-[72px] shrink-0 rounded-[9px]'
                  }`}
                >
                  <img
                    ref={(el) => {
                      visualElsRef.current[idx] = el
                    }}
                    src={item.src}
                    alt={item.name}
                    draggable={false}
                    style={item.objectPosition ? { objectPosition: item.objectPosition } : undefined}
                    className={
                      item.isApp
                        ? 'pointer-events-none block h-[44px] w-[44px] rounded-[10.5px] drop-shadow-[0_2px_5px_rgba(0,0,0,0.14)] dark:drop-shadow-[0_4px_10px_rgba(0,0,0,0.58)]'
                        : `pointer-events-none block h-[46px] w-[72px] rounded-[8.5px] object-cover shadow-[0_0_0_1px_var(--cart-ring),0_2px_6px_rgba(0,0,0,0.16)] ${
                            item.pixel ? 'pixel-art' : ''
                          }`
                    }
                  />
                </a>
              )
            })}
          </div>
        </div>
      </section>
    )
  },
)
