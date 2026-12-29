"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { miuraCreases, miuraFacets, miuraPose, miuraTopRow, type MiuraSheet } from "@/registry/new-york/lib/miura-fold"

type MiuraMapProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** What's printed on the sheet. Its size sets the size of the open map. */
  children: React.ReactNode
  /** Printed on the outside of the closed map, on one facet. Without it the map closes face up. */
  cover?: React.ReactNode
  columns?: number
  rows?: number
  /** Lean of the zigzag creases in degrees, 2 to 20. */
  skew?: number
  /** Colour of the back of the sheet. */
  paper?: string
  /** How much larger the closed map is drawn, so a small stack is still easy to grab. */
  closedScale?: number
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Names the map for screen readers. */
  label?: string
}

type Drag = {
  id: number
  x: number
  y: number
  /** Progress when the pointer went down. */
  from: number
  opening: boolean
  moved: boolean
  samples: { t: number; p: number }[]
}

const LIGHT = [-0.42, -0.5, 0.757]
const STIFFNESS = 130
const DAMPING = 21
const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** Darkens a facet turned from the light, and warms one turned towards it. */
function shade(facing: number) {
  const d = facing - LIGHT[2]
  return d < 0
    ? `rgb(30 22 14 / ${Math.min(0.62, -d * 0.55).toFixed(3)})`
    : `rgb(255 252 244 / ${Math.min(0.4, d * 0.9).toFixed(3)})`
}

function MiuraMap({
  children,
  cover,
  columns = 5,
  rows = 3,
  skew = 10,
  paper = "#efe8d8",
  closedScale = 1.25,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  label = "Folded map",
  className,
  style,
  ...props
}: MiuraMapProps) {
  const id = React.useId()
  const [openState, setOpenState] = React.useState(defaultOpen)
  const open = openProp ?? openState
  // Bumped on every release, so a drag that ends where it began still springs home.
  const [release, setRelease] = React.useState(0)
  const [phase, setPhase] = React.useState<"open" | "closed" | "moving">(open ? "open" : "closed")
  const [size, setSize] = React.useState<{ width: number; height: number } | null>(null)

  const live = React.useRef<HTMLDivElement>(null)
  const stage = React.useRef<HTMLDivElement>(null)
  const shadow = React.useRef<HTMLDivElement>(null)
  const facetRefs = React.useRef<(HTMLDivElement | null)[]>([])
  const drag = React.useRef<Drag | null>(null)
  const skipClick = React.useRef(false)
  const motion = React.useRef({ p: open ? 1 : 0, v: 0, frame: 0 })

  const hasCover = cover != null
  const cols = clamp(Math.round(columns), 2, 9)
  const rowCount = clamp(Math.round(rows), 2, 7)
  const lean = clamp(skew, 2, 20)
  const sheet = React.useMemo<MiuraSheet | null>(
    () => (size ? { ...size, columns: cols, rows: rowCount, skew: lean } : null),
    [size, cols, rowCount, lean]
  )
  const facets = React.useMemo(() => (sheet ? miuraFacets(sheet) : []), [sheet])
  const creases = React.useMemo(() => (sheet ? miuraCreases(sheet) : ""), [sheet])

  const draw = React.useCallback(() => {
    if (!sheet) return
    const { p } = motion.current
    const pose = miuraPose(sheet, p, { cover: hasCover, closedScale })
    pose.facets.forEach(({ matrix, normal }, i) => {
      const el = facetRefs.current[i]
      if (!el) return
      el.style.transform = matrix
      const facing = normal[0] * LIGHT[0] + normal[1] * LIGHT[1] + normal[2] * LIGHT[2]
      const [back, front] = el.querySelectorAll<HTMLElement>(":scope > * > [data-shade]")
      back.style.backgroundColor = shade(-facing)
      front.style.backgroundColor = shade(facing)
    })
    if (shadow.current) {
      const lift = Math.sin(Math.PI * p)
      const sx = pose.bounds.width / sheet.width
      const sy = pose.bounds.height / sheet.height
      shadow.current.style.transform = `translateY(${8 + lift * 14}px) scale(${sx * 0.97}, ${sy * 0.97})`
      shadow.current.style.opacity = String(0.3 - lift * 0.12)
    }
  }, [sheet, hasCover, closedScale])

  useIsoLayoutEffect(() => {
    const el = live.current
    if (!el) return
    const read = () => {
      const { offsetWidth: width, offsetHeight: height } = el
      if (!width || !height) return
      setSize((s) => (s && s.width === width && s.height === height ? s : { width, height }))
    }
    read()
    const observer = new ResizeObserver(read)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // The facets mount on the commit that leaves "open", so place them before that commit paints.
  useIsoLayoutEffect(draw, [draw, phase])

  // Spring to wherever `open` says, from wherever the sheet is now, at the speed it's moving.
  const drawRef = React.useRef(draw)
  useIsoLayoutEffect(() => {
    drawRef.current = draw
  }, [draw])
  React.useEffect(() => {
    if (drag.current) return
    const m = motion.current
    const goal = open ? 1 : 0
    const settle = () => {
      m.p = goal
      m.v = 0
      drawRef.current()
      setPhase(open ? "open" : "closed")
    }
    if (m.p === goal) {
      settle()
      return
    }
    if (reducedMotion()) {
      settle()
      live.current?.parentElement?.animate({ opacity: [0, 1] }, { duration: 180, easing: "ease-out" })
      return
    }
    setPhase("moving")
    let last = performance.now()
    const step = (now: number) => {
      // Fixed small steps keep the spring stable when a frame is late.
      let dt = Math.min(0.064, (now - last) / 1000)
      last = now
      while (dt > 0) {
        const h = Math.min(dt, 0.008)
        m.v += (STIFFNESS * (goal - m.p) - DAMPING * m.v) * h
        m.p += m.v * h
        dt -= h
      }
      // Paper can't open past flat or close past shut.
      if (m.p <= 0 || m.p >= 1 || (Math.abs(goal - m.p) < 0.0004 && Math.abs(m.v) < 0.004)) {
        const at = clamp(m.p, 0, 1)
        if (Math.abs(at - goal) < 0.001) {
          settle()
          return
        }
        m.p = at
        m.v = 0
      }
      drawRef.current()
      m.frame = requestAnimationFrame(step)
    }
    m.frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(m.frame)
  }, [open, release])

  const request = (next: boolean) => {
    if (next !== open) {
      setOpenState(next)
      onOpenChange?.(next)
    }
    setRelease((r) => r + 1)
  }

  const onPointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0 || drag.current || !sheet) return
    skipClick.current = false
    event.currentTarget.setPointerCapture(event.pointerId)
    cancelAnimationFrame(motion.current.frame)
    motion.current.v = 0
    drag.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      from: motion.current.p,
      opening: !open,
      moved: false,
      // Seeded, because a quick flick can arrive as a single move.
      samples: [{ t: event.timeStamp, p: motion.current.p }],
    }
  }

  const onPointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    const d = drag.current
    if (!d || d.id !== event.pointerId || !sheet) return
    // Opening works in any direction, since either side can be pulled out. Closing pushes the corner in.
    const dx = event.clientX - d.x
    const dy = event.clientY - d.y
    const pull = d.opening ? Math.hypot(dx, dy) : -(dx + dy * (sheet.height / sheet.width))
    if (!d.moved) {
      if (Math.hypot(dx, dy) < 4) return
      d.moved = true
      setPhase("moving")
    }
    // The sheet grows from its middle, so an edge travels about half the change in width.
    const travel = pull / (sheet.width * 0.5)
    const p = clamp(d.from + (d.opening ? travel : -travel), 0, 1)
    motion.current.p = p
    d.samples.push({ t: event.timeStamp, p })
    if (d.samples.length > 6) d.samples.shift()
    draw()
  }

  const endDrag = (event: React.PointerEvent<HTMLButtonElement>) => {
    const d = drag.current
    if (!d || d.id !== event.pointerId) return
    drag.current = null
    if (!d.moved) {
      // A press that caught the sheet mid-flight and let go: the click that follows decides.
      if (event.type !== "pointerup") setRelease((r) => r + 1)
      return
    }
    skipClick.current = true
    const recent = d.samples.filter((s) => event.timeStamp - s.t < 90)
    const [a, b] = [recent[0], recent[recent.length - 1]]
    const v = a && b && b.t > a.t ? clamp(((b.p - a.p) / (b.t - a.t)) * 1000, -6, 6) : 0
    motion.current.v = v
    const landing = motion.current.p + v * 0.12
    if (event.type === "pointercancel") setRelease((r) => r + 1)
    else request(d.opening ? landing > 0.3 : landing > 0.7)
  }

  const print = (
    <>
      {children}
      <svg aria-hidden className="pointer-events-none absolute inset-0 size-full" fill="none">
        <path d={creases} stroke="rgb(30 22 14 / 0.13)" />
        <path d={creases} stroke="rgb(255 255 255 / 0.28)" transform="translate(1 1)" />
      </svg>
    </>
  )

  const flat = phase === "open"
  const topRow = sheet ? miuraTopRow(sheet) : 0
  const stack = sheet && {
    width: Math.max(44, (sheet.width / cols) * closedScale * 1.15),
    height: Math.max(44, (sheet.height / rowCount) * closedScale * 1.2),
  }

  return (
    <div
      data-slot="miura-map"
      data-state={open ? "open" : "closed"}
      role="group"
      aria-label={label}
      className={cn("relative w-full", className)}
      style={style}
      {...props}
    >
      <div
        ref={shadow}
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[50%/40%] bg-[#1e160e] blur-xl"
        style={{ opacity: size ? undefined : 0 }}
      />

      {/* The real content. It sets the size, and takes over from the facets once the sheet is flat. */}
      <div
        ref={live}
        id={id}
        className={cn(
          "relative overflow-hidden transition-[clip-path] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
          "[clip-path:polygon(0_0,100%_0,100%_calc(100%_-_var(--ear)),calc(100%_-_var(--ear))_100%,0_100%)]",
          !flat && "invisible"
        )}
        style={{ "--ear": flat ? "28px" : "0px", backgroundColor: paper } as React.CSSProperties}
      >
        {print}
      </div>

      {!flat && sheet && (
        <div
          ref={stage}
          aria-hidden
          inert
          className="pointer-events-none absolute inset-0 select-none"
          style={{ perspective: Math.max(900, sheet.width * 2.4) }}
        >
          <div className="absolute inset-0 transform-3d">
            {facets.map((facet, i) => {
              // Grown by a hair so neighbours overlap and no light shows through the creases.
              const outline = facet.outline.map(([x, y], k) => [
                x + (k === 1 || k === 2 ? 0.4 : -0.4),
                y + (k > 1 ? 0.4 : -0.4),
              ])
              const clipPath = `polygon(${outline.map(([x, y]) => `${x}px ${y}px`).join(",")})`
              const box = { width: facet.width, height: facet.height, clipPath }
              return (
                <div
                  key={`${facet.column}-${facet.row}`}
                  ref={(el) => {
                    facetRefs.current[i] = el
                  }}
                  className="absolute top-0 left-0 origin-top-left transform-3d"
                  style={{ width: facet.width, height: facet.height }}
                >
                  <div
                    className="absolute top-0 left-0 [transform:translateZ(-0.4px)]"
                    style={{ ...box, backgroundColor: paper }}
                  >
                    {hasCover && facet.column === 0 && facet.row === topRow && (
                      <div
                        className="absolute inset-0 -scale-x-100"
                        style={{ "--cover-trim": `${Math.max(facet.outline[0][1], facet.outline[1][1])}px` } as React.CSSProperties}
                      >
                        {cover}
                      </div>
                    )}
                    <div data-shade className="absolute inset-0" />
                  </div>
                  <div className="absolute top-0 left-0 backface-hidden" style={{ ...box, backgroundColor: paper }}>
                    <div
                      className="absolute"
                      style={{ width: sheet.width, height: sheet.height, left: -facet.x, top: -facet.y }}
                    >
                      {print}
                    </div>
                    <div data-shade className="absolute inset-0" />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* One button throughout, so focus survives: the stack when closed, the turned-up corner when open. */}
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-label={open ? "Fold the map" : "Unfold the map"}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClick={() => {
          if (skipClick.current) skipClick.current = false
          else request(!open)
        }}
        onKeyDown={() => {
          skipClick.current = false
        }}
        className={cn(
          "group absolute cursor-grab touch-pan-y rounded-sm outline-none select-none active:cursor-grabbing",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          flat
            ? "right-0 bottom-0 size-11"
            : phase === "moving"
              ? "inset-0"
              : "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
        )}
        style={phase === "closed" && stack ? stack : undefined}
      >
        {flat && (
          <span
            aria-hidden
            className={cn(
              "absolute right-0 bottom-0 size-7 origin-bottom-right [clip-path:polygon(0_0,100%_0,0_100%)]",
              "transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none starting:scale-0",
              "group-active:scale-110"
            )}
            style={{
              backgroundColor: paper,
              backgroundImage: "linear-gradient(135deg, rgb(255 255 255 / .55), rgb(30 22 14 / .05) 32%, rgb(30 22 14 / .3) 50%)",
            }}
          />
        )}
      </button>
    </div>
  )
}

export { MiuraMap }
export type { MiuraMapProps }
