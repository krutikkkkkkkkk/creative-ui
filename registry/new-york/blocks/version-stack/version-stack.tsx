"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { clamp, Flick, useIsoLayoutEffect, useSpring } from "@/registry/new-york/lib/tactile-spring"

type Version = {
  id: string
  title: string
  /** Who and when. */
  meta?: string
  content: React.ReactNode
}

type VersionStackProps = Omit<React.ComponentProps<"div">, "children" | "onChange"> & {
  /** Newest first. */
  versions: Version[]
  /** Index of the version on top. 0 is the newest. */
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  /** Shows a button on older versions. */
  onRestore?: (version: Version) => void
  /** Height of a sheet in pixels. */
  sheetHeight?: number
}

/** How many sheets show behind the top one. */
const BEHIND = 3
const PEEK = 13

function VersionStack({
  versions,
  value: valueProp,
  defaultValue = 0,
  onValueChange,
  onRestore,
  sheetHeight = 260,
  className,
  ...props
}: VersionStackProps) {
  const last = versions.length - 1
  const [state, setState] = React.useState(defaultValue)
  const value = clamp(valueProp ?? state, 0, last)
  const current = versions[value]

  const sheets = React.useRef<(HTMLDivElement | null)[]>([])
  const drag = React.useRef<{ id: number; y: number; from: number; moved: boolean; flick: Flick } | null>(null)

  const spring = useSpring(
    value,
    (p) => {
      sheets.current.forEach((node, i) => {
        if (!node) return
        const depth = i - p
        const lifted = Math.max(0, -depth)
        const back = Math.max(0, depth)
        node.style.visibility = lifted >= 1 || back > BEHIND + 1 ? "hidden" : "visible"
        // A lifted sheet leaves upwards and tips back, the way you'd pull it off a pile.
        // It stays solid until it's nearly gone, so its text never mixes with the page underneath.
        node.style.transform = lifted
          ? `translate3d(0,${(-lifted * 78).toFixed(2)}%,0) rotateX(${(lifted * 24).toFixed(2)}deg)`
          : `translate3d(0,${(-back * PEEK).toFixed(2)}px,0) scale(${(1 - back * 0.045).toFixed(4)})`
        node.style.opacity = String(lifted ? clamp((1 - lifted) * 3, 0, 1) : clamp(BEHIND + 1 - back, 0, 1))
      })
    },
    { stiffness: 210, damping: 28 }
  )
  useIsoLayoutEffect(() => {
    spring.onFrame(spring.value, 0)
  }, [versions, spring])
  React.useEffect(() => {
    if (!drag.current) spring.to(value)
  }, [value, spring])

  const go = (next: number, velocity?: number) => {
    const to = clamp(Math.round(next), 0, last)
    spring.to(to, velocity)
    if (to === value) return
    setState(to)
    onValueChange?.(to)
  }

  const end = (event: React.PointerEvent) => {
    const d = drag.current
    if (!d || d.id !== event.pointerId) return
    drag.current = null
    if (!d.moved) return
    const speed = d.flick.speed(event.timeStamp)
    // A flick turns at least one sheet, however short it was.
    const throwTo = spring.value + speed * 0.12
    go(Math.abs(speed) > 1.5 && Math.round(throwTo) === Math.round(d.from) ? d.from + Math.sign(speed) : throwTo, speed)
  }

  return (
    <div data-slot="version-stack" className={cn("w-full min-w-0", className)} {...props}>
      <div
        onPointerDown={(event) => {
          if (event.button !== 0 || drag.current || (event.target as HTMLElement).closest("a,button,input,textarea,select")) return
          drag.current = { id: event.pointerId, y: event.clientY, from: spring.value, moved: false, flick: new Flick(event.timeStamp, spring.value) }
        }}
        onPointerMove={(event) => {
          const d = drag.current
          if (!d || d.id !== event.pointerId) return
          const dy = d.y - event.clientY
          if (!d.moved) {
            if (Math.abs(dy) < 6) return
            d.moved = true
            event.currentTarget.setPointerCapture(event.pointerId)
          }
          const raw = d.from + dy / (sheetHeight * 0.55)
          // Past either end it gives a little, then comes back.
          spring.set(raw < 0 ? raw * 0.12 : raw > last ? last + (raw - last) * 0.12 : raw)
          d.flick.add(event.timeStamp, spring.value)
        }}
        onPointerUp={end}
        onPointerCancel={end}
        className="relative cursor-grab touch-none select-none active:cursor-grabbing"
        style={{ height: sheetHeight + BEHIND * PEEK, perspective: 900 }}
      >
        {versions.map((version, i) => (
          <div
            key={version.id}
            ref={(node) => {
              sheets.current[i] = node
            }}
            inert={i !== value}
            aria-hidden={i !== value || undefined}
            className="absolute inset-x-0 bottom-0 flex flex-col overflow-hidden rounded-xl border bg-card text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/.05),0_8px_20px_rgb(0_0_0/.07)]"
            style={{
              height: sheetHeight,
              zIndex: versions.length - i,
              transformOrigin: "50% 0%",
              visibility: i < value || i - value > BEHIND ? "hidden" : "visible",
              transform: `translate3d(0,${-Math.max(0, i - value) * PEEK}px,0) scale(${1 - Math.max(0, i - value) * 0.045})`,
            }}
          >
            <div className="flex items-baseline justify-between gap-3 border-b px-4 py-2.5">
              <span className="truncate text-sm font-medium">{version.title}</span>
              {version.meta && <span className="shrink-0 text-xs text-muted-foreground">{version.meta}</span>}
            </div>
            <div className="min-h-0 flex-1 overflow-hidden p-4">{version.content}</div>
          </div>
        ))}
      </div>

      <div className="mt-5 flex min-h-8 items-center gap-4">
        <Slider
          aria-label="Version"
          min={0}
          max={last}
          step={1}
          // Runs oldest to newest, like a timeline.
          value={[last - value]}
          onValueChange={([next]) => go(last - next)}
          className="flex-1"
        />
        <span role="status" className="sr-only">
          {[current?.title, current?.meta].filter(Boolean).join(", ")}
        </span>
        {onRestore && (
          <Button type="button" size="sm" variant={value === 0 ? "ghost" : "default"} disabled={value === 0} onClick={() => onRestore(current)}>
            {value === 0 ? "Current" : "Restore"}
          </Button>
        )}
      </div>
    </div>
  )
}

export { VersionStack }
export type { VersionStackProps, Version }
