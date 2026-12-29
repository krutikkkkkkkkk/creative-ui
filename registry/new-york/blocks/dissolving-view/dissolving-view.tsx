"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { clamp, Flick, useIsoLayoutEffect, useSpring } from "@/registry/new-york/lib/tactile-spring"

type Picture = { src: string; alt: string }

type DissolvingViewProps = Omit<React.ComponentProps<"div">, "children" | "onChange"> & {
  /** The picture you see first. */
  before: Picture
  /** The picture that slides out from behind it. */
  after: Picture
  /** Number of slats, 3 to 24. */
  slats?: number
  /** Which way the slats lie. */
  orientation?: "horizontal" | "vertical"
  /** True shows `after`. */
  pulled?: boolean
  defaultPulled?: boolean
  onPulledChange?: (pulled: boolean) => void
  /** Leaves the slats wherever they're let go, instead of finishing the move. */
  free?: boolean
  /** Colour of the mount and the tab. */
  mount?: string
  /** Width divided by height of the pictures. */
  aspect?: number
  /** Printed on the tab. */
  tabLabel?: string
}

const TRAVEL = 72

function DissolvingView({
  before,
  after,
  slats = 10,
  orientation = "horizontal",
  pulled: pulledProp,
  defaultPulled = false,
  onPulledChange,
  free = false,
  mount = "#e8dcc3",
  aspect = 3 / 2,
  tabLabel = "Pull",
  className,
  ...props
}: DissolvingViewProps) {
  const [state, setState] = React.useState(defaultPulled)
  const pulled = pulledProp ?? state
  const count = clamp(Math.round(slats), 3, 24)
  const across = orientation === "vertical"

  const strips = React.useRef<HTMLDivElement>(null)
  const tab = React.useRef<HTMLButtonElement>(null)
  const drag = React.useRef<{ id: number; y: number; from: number; moved: boolean; flick: Flick } | null>(null)
  const skipClick = React.useRef(false)

  const spring = useSpring(
    pulled ? 1 : 0,
    (p) => {
      const t = `${((p - 1) * 100).toFixed(3)}%`
      for (const el of strips.current?.children ?? []) {
        const strip = el.firstElementChild as HTMLElement
        // Hidden when it's fully in, or its shadow would mark the joins.
        strip.style.visibility = p < 0.002 ? "hidden" : "visible"
        strip.style.transform = across ? `translate3d(${t},0,0)` : `translate3d(0,${t},0)`
      }
      if (tab.current) {
        tab.current.style.transform = `translate3d(-50%,${(p * TRAVEL).toFixed(2)}px,0)`
        tab.current.setAttribute("aria-valuenow", String(Math.round(clamp(p, 0, 1) * 100)))
      }
    },
    { stiffness: 150, damping: 23 }
  )

  useIsoLayoutEffect(() => {
    // New strips mount closed, so put them where the tab is.
    spring.onFrame(spring.value, 0)
  }, [count, across, spring])
  React.useEffect(() => {
    if (!drag.current) spring.to(pulled ? 1 : 0)
  }, [pulled, spring])

  const settle = (next: boolean, velocity = 0) => {
    spring.to(next ? 1 : 0, velocity)
    if (next === pulled) return
    setState(next)
    onPulledChange?.(next)
  }

  const end = (event: React.PointerEvent) => {
    const d = drag.current
    if (!d || d.id !== event.pointerId) return
    drag.current = null
    if (!d.moved) return
    skipClick.current = true
    const speed = d.flick.speed(event.timeStamp)
    if (!free) settle(spring.value + speed * 0.15 > 0.5, speed)
  }

  return (
    <div data-slot="dissolving-view" className={cn("relative w-full select-none", className)} {...props}>
      <div className="relative z-10 p-[4%] shadow-[0_1px_0_rgb(255_255_255/.5)_inset,0_10px_28px_rgb(40_28_12/.28)]" style={{ backgroundColor: mount }}>
        <div
          className="relative overflow-hidden shadow-[0_0_0_1px_rgb(40_28_12/.45)]"
          style={{ aspectRatio: aspect }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={before.src} alt={before.alt} draggable={false} className="absolute inset-0 size-full object-cover" />
          <div ref={strips} role="img" aria-label={after.alt} className={cn("absolute inset-0 flex", !across && "flex-col")}>
            {Array.from({ length: count }, (_, i) => (
              <div key={i} className="relative flex-1 overflow-hidden">
                <div
                  className="absolute inset-0"
                  style={{
                    visibility: "hidden",
                    transform: across ? "translate3d(-100%,0,0)" : "translate3d(0,-100%,0)",
                    boxShadow: across ? "2px 0 5px rgb(0 0 0 / .55)" : "0 2px 5px rgb(0 0 0 / .55)",
                  }}
                >
                  <div className="absolute inset-0 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={after.src}
                      alt=""
                      draggable={false}
                      className="absolute max-w-none object-cover"
                      style={
                        across
                          ? { width: `${count * 100}%`, height: "100%", left: `${-i * 100}%`, top: 0 }
                          : { height: `${count * 100}%`, width: "100%", top: `${-i * 100}%`, left: 0 }
                      }
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div aria-hidden className="pointer-events-none absolute inset-0 shadow-[inset_0_2px_6px_rgb(0_0_0/.45)]" />
        </div>
      </div>

      {/* Room for the tab to come out into. */}
      <div className="relative overflow-hidden" style={{ height: TRAVEL + 48 }}>
        <button
          ref={tab}
          type="button"
          role="slider"
          aria-label={`${before.alt}, changing to ${after.alt}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pulled ? 100 : 0}
          onPointerDown={(event) => {
            if (event.button !== 0 || drag.current) return
            skipClick.current = false
            event.currentTarget.setPointerCapture(event.pointerId)
            spring.set(spring.value)
            drag.current = {
              id: event.pointerId,
              y: event.clientY,
              from: spring.value,
              moved: false,
              flick: new Flick(event.timeStamp, spring.value),
            }
          }}
          onPointerMove={(event) => {
            const d = drag.current
            if (!d || d.id !== event.pointerId) return
            const dy = event.clientY - d.y
            if (!d.moved && Math.abs(dy) < 3) return
            d.moved = true
            spring.set(clamp(d.from + dy / TRAVEL, 0, 1))
            d.flick.add(event.timeStamp, spring.value)
          }}
          onPointerUp={end}
          onPointerCancel={end}
          onClick={() => {
            if (skipClick.current) skipClick.current = false
            else settle(spring.goal < 0.5)
          }}
          onKeyDown={(event) => {
            skipClick.current = false
            const way = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]
            if (event.key === "Home" || event.key === "End") {
              event.preventDefault()
              settle(event.key === "End")
            } else if (way) {
              event.preventDefault()
              if (free) spring.to(clamp(spring.goal + way * 0.1, 0, 1))
              else settle(way > 0)
            }
          }}
          className="absolute left-1/2 cursor-grab touch-none rounded-b-xl px-8 pb-3 text-sm font-medium text-[#3a2c18] shadow-[0_6px_14px_rgb(40_28_12/.3)] outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
          style={{ top: -TRAVEL, height: TRAVEL + 46, transform: "translate3d(-50%,0,0)", backgroundColor: mount }}
        >
          <span className="flex h-full flex-col items-center justify-end gap-1">
            {tabLabel}
            <svg aria-hidden viewBox="0 0 16 8" className="h-2 w-4" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M2 1.5l6 5 6-5" />
            </svg>
          </span>
        </button>
      </div>
    </div>
  )
}

export { DissolvingView }
export type { DissolvingViewProps }
