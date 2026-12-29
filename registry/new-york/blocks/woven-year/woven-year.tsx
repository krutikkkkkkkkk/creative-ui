"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { clamp, prefersReducedMotion, useIsoLayoutEffect } from "@/registry/new-york/lib/tactile-spring"

type WovenDay = {
  /** "2026-03-14" */
  date: string
  value: number
}

type WovenYearProps = Omit<React.ComponentProps<"figure">, "children"> & {
  /** Days in any order. Days left out count as nothing. */
  data: WovenDay[]
  /** Last day of the cloth. The newest day in `data` by default. */
  end?: string
  /** Weeks across, 8 to 53. */
  weeks?: number
  /** Thread colours from least to most. */
  threads?: string[]
  /** The thread for a day with nothing on it. */
  empty?: string
  /** The threads that run up and down. */
  warp?: string
  /** What the value counts. Give a pair such as `["commit", "commits"]` for one and many. */
  unit?: string | [one: string, many: string]
  /** For month names and dates. */
  locale?: string
}

const DAY = 86400000
const FRINGE = 9

const iso = (time: number) => new Date(time).toISOString().slice(0, 10)

/** Lightens (up to 1) or darkens (down to -1) a hex colour. */
function shade(hex: string, by: number) {
  const full = hex.length === 4 ? hex.replace(/[^#]/g, "$&$&") : hex
  const n = parseInt(full.slice(1), 16)
  const to = by > 0 ? 255 : 0
  const mix = (c: number) => Math.round(c + (to - c) * Math.abs(by))
  return `rgb(${mix((n >> 16) & 255)},${mix((n >> 8) & 255)},${mix(n & 255)})`
}

function WovenYear({
  data,
  end,
  weeks = 53,
  threads = ["#a9c7bf", "#6fa39c", "#387478", "#d9a441"],
  empty = "#e9e2d2",
  warp = "#d8cdb6",
  unit = "",
  locale = "en",
  className,
  ...props
}: WovenYearProps) {
  const across = clamp(Math.round(weeks), 8, 53)
  const root = React.useRef<HTMLDivElement>(null)
  const canvas = React.useRef<HTMLCanvasElement>(null)
  const [width, setWidth] = React.useState(0)
  const [at, setAt] = React.useState<number | null>(null)
  const woven = React.useRef(0)

  const year = React.useMemo(() => {
    const values = new Map(data.map((d) => [d.date, d.value]))
    const newest = end ?? data.reduce((a, d) => (d.date > a ? d.date : a), "1970-01-01")
    const last = Date.parse(newest)
    const weekday = (new Date(last).getUTCDay() + 6) % 7
    const first = last - weekday * DAY - (across - 1) * 7 * DAY
    const days = Array.from({ length: Math.round((last - first) / DAY) + 1 }, (_, i) => ({ time: first + i * DAY, value: values.get(iso(first + i * DAY)) ?? 0 }))
    const top = Math.max(1, ...days.map((d) => d.value))
    const months: { x: number; label: string }[] = []
    const name = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" })
    for (let w = 0; w < across; w++) {
      const date = new Date(first + w * 7 * DAY)
      if (date.getUTCDate() <= 7 && w < across - 2) months.push({ x: w, label: name.format(date) })
    }
    return { days, top, months, sum: days.reduce((a, d) => a + d.value, 0) }
  }, [data, end, across, locale])

  const cell = Math.max(0, width - FRINGE * 2) / across
  // Narrow screens keep the rows tall enough to touch.
  const row = Math.max(cell, 15)
  const height = row * 7
  const palette = [empty, ...threads].join()

  useIsoLayoutEffect(() => {
    const el = root.current
    if (!el) return
    setWidth(el.clientWidth)
    const observer = new ResizeObserver(() => setWidth(el.clientWidth))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  React.useEffect(() => {
    const el = canvas.current
    const context = el?.getContext("2d")
    if (!el || !context || !width) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const [none, ...colours] = palette.split(",")
    el.width = Math.round(width * dpr)
    el.height = Math.round(height * dpr)

    const layer = () => {
      const sheet = document.createElement("canvas")
      sheet.width = el.width
      sheet.height = el.height
      const c = sheet.getContext("2d")!
      c.scale(dpr, dpr)
      return [sheet, c] as const
    }
    const [loom, warpInk] = layer()
    const [cloth, ink] = layer()

    const up = Math.max(1, Math.round(cell / 3.4))
    const along = Math.max(2, Math.round(row / 3.6))
    const wide = cell / up
    const tall = row / along
    const strand = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, colour: string, flat: boolean) => {
      c.fillStyle = shade(colour, -0.22)
      c.fillRect(x, y, w, h)
      c.fillStyle = colour
      if (flat) c.fillRect(x, y + h * 0.12, w, h * 0.68)
      else c.fillRect(x + w * 0.16, y, w * 0.62, h)
      c.fillStyle = shade(colour, 0.3)
      if (flat) c.fillRect(x + w * 0.14, y + h * 0.2, w * 0.7, h * 0.2)
      else c.fillRect(x + w * 0.26, y + h * 0.12, w * 0.18, h * 0.74)
    }

    for (let i = 0; i < across * up; i++) {
      const x = FRINGE + i * wide
      warpInk.globalAlpha = 0.55
      strand(warpInk, x + wide * 0.22, 0, wide * 0.5, height, warp, false)
    }
    for (let line = 0; line < 7 * along; line++) {
      const y = line * tall
      const day = Math.floor(line / along)
      for (let i = 0; i < across * up; i++) {
        const entry = year.days[Math.floor(i / up) * 7 + day]
        if (!entry) continue
        const level = entry.value ? clamp(Math.ceil((entry.value / year.top) * colours.length), 1, colours.length) : 0
        const colour = level ? colours[level - 1] : none
        const x = FRINGE + i * wide
        // Over one, under one, and the next line does the opposite.
        if ((i + line) % 2) {
          strand(ink, x, y, wide, tall, colour, true)
          strand(ink, x + wide * 0.06, y, wide * 0.88, tall, warp, false)
        } else strand(ink, x - wide * 0.14, y, wide * 1.28, tall, colour, true)
      }
      // Loose ends.
      const curl = Math.sin(line * 2.4) * 1.4
      for (const side of [0, 1]) {
        const edge = year.days[side ? (across - 1) * 7 + day : day]
        if (!edge) continue
        const x = side ? width - FRINGE : FRINGE
        ink.strokeStyle = shade(warp, -0.12)
        ink.lineWidth = Math.min(1.2, tall * 0.4)
        ink.beginPath()
        ink.moveTo(x, y + tall / 2)
        ink.quadraticCurveTo(x + (side ? 5 : -5), y + tall / 2, x + (side ? FRINGE - 1 : 1 - FRINGE), y + tall / 2 + curl)
        ink.stroke()
      }
    }

    let frame = 0
    const paint = () => {
      const edge = Math.round(el.width * woven.current)
      context.clearRect(0, 0, el.width, el.height)
      if (woven.current < 1) context.drawImage(loom, 0, 0)
      if (edge > 0) {
        context.clearRect(0, 0, edge, el.height)
        context.drawImage(cloth, 0, 0, edge, el.height, 0, 0, edge, el.height)
      }
    }
    if (prefersReducedMotion()) woven.current = 1
    paint()
    if (woven.current === 1) return

    // Weaves itself once, the first time it's on screen.
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        seen.disconnect()
        const from = woven.current
        const start = performance.now()
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / 1400)
          woven.current = from + (1 - from) * (1 - (1 - t) ** 3)
          if (t === 1) woven.current = 1
          paint()
          if (t < 1) frame = requestAnimationFrame(tick)
        }
        frame = requestAnimationFrame(tick)
      },
      { threshold: 0.4 }
    )
    seen.observe(el)
    return () => {
      seen.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [year, width, height, cell, row, across, palette, warp])

  const count = (value: number) => {
    const word = typeof unit === "string" ? unit : unit[value === 1 ? 0 : 1]
    return `${value.toLocaleString(locale)}${word ? ` ${word}` : ""}`
  }
  const describe = (index: number) => {
    const day = year.days[index]
    const date = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(day.time)
    return { date, count: count(day.value) }
  }
  const last = year.days.length - 1
  const shown = at === null || at > last ? null : describe(at)
  const spoken = describe(Math.min(at ?? last, last))

  const track = (event: React.PointerEvent) => {
    const r = event.currentTarget.getBoundingClientRect()
    const w = Math.floor((event.clientX - r.left - FRINGE) / cell)
    const d = Math.floor((event.clientY - r.top) / row)
    const index = w * 7 + d
    setAt(w >= 0 && w < across && d >= 0 && d < 7 && index <= last ? index : null)
  }

  return (
    <figure data-slot="woven-year" className={cn("w-full min-w-0", className)} {...props}>
      <div ref={root} className="relative">
        <div
          role="slider"
          tabIndex={0}
          aria-label={`${count(year.sum)} in ${across} weeks. Day`}
          aria-valuemin={0}
          aria-valuemax={last}
          aria-valuenow={Math.min(at ?? last, last)}
          aria-valuetext={`${spoken.date}: ${spoken.count}`}
          onPointerMove={track}
          onPointerDown={track}
          // A finger leaves as soon as it lifts, so a tapped day stays up until something else is tapped.
          onPointerLeave={(event) => event.pointerType === "mouse" && setAt(null)}
          onPointerCancel={() => setAt(null)}
          onFocus={(event) => event.currentTarget.matches(":focus-visible") && setAt((now) => now ?? last)}
          onBlur={() => setAt(null)}
          onKeyDown={(event) => {
            const by = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1, Home: -9999, End: 9999 }[event.key]
            if (!by) return
            event.preventDefault()
            setAt((now) => {
              const next = (now ?? last) + by
              return Math.abs(by) > 100 ? clamp(next, 0, last) : next < 0 || next > last ? (now ?? last) : next
            })
          }}
          className="relative touch-pan-y rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          style={{ height: height || undefined, aspectRatio: height ? undefined : `${across} / 7` }}
        >
          <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full" />
          {at !== null && shown && (
            <div
              aria-hidden
              className="pointer-events-none absolute top-0 left-0 rounded-[2px] shadow-[0_0_0_1.5px_var(--foreground),0_0_0_3px_var(--background)]"
              style={{ width: cell, height: row, transform: `translate(${FRINGE + Math.floor(at / 7) * cell}px, ${(at % 7) * row}px)` }}
            />
          )}
        </div>
        {at !== null && shown && (
          <div
            aria-hidden
            className="pointer-events-none absolute bottom-full z-10 mb-2 rounded-md bg-foreground px-2.5 py-1.5 text-xs whitespace-nowrap text-background"
            style={{ left: clamp(FRINGE + (Math.floor(at / 7) + 0.5) * cell, 78, Math.max(78, width - 78)), transform: "translateX(-50%)" }}
          >
            <span className="font-medium">{shown.count}</span> <span className="opacity-70">{shown.date}</span>
          </div>
        )}
        <div aria-hidden className="relative mt-2 h-4 text-[10px] text-muted-foreground">
          {year.months.map((m, i) =>
            // Every other month once they'd touch.
            cell * 4.3 < 26 && i % 2 ? null : (
              <span key={m.x} className="absolute" style={{ left: FRINGE + m.x * cell }}>
                {m.label}
              </span>
            )
          )}
        </div>
      </div>
    </figure>
  )
}

export { WovenYear }
export type { WovenYearProps, WovenDay }
