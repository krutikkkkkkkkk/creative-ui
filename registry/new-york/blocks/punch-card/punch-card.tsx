"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { prefersReducedMotion } from "@/registry/new-york/lib/tactile-spring"

type PunchCardProps = Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> & {
  /** Printed above the slots. */
  children?: React.ReactNode
  /** Slots on the card, 4 to 12. */
  total?: number
  /** Slots punched so far. */
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  /** Runs when the last slot is punched. */
  onComplete?: () => void
  /** Printed in the last slot. */
  reward?: string
  /** Names what a punch stands for, such as "coffee". */
  unit?: string
  /** False makes the card read-only, for when only the till can punch it. */
  interactive?: boolean
  /** Colour of the card. */
  card?: string
  /** Colour of the print. */
  ink?: string
}

const W = 340

function PunchCard({
  children,
  total: totalProp = 10,
  value: valueProp,
  defaultValue = 0,
  onValueChange,
  onComplete,
  reward = "Free",
  unit = "visit",
  interactive = true,
  card = "#fffdf8",
  ink = "#22201c",
  className,
  ...props
}: PunchCardProps) {
  const total = Math.min(12, Math.max(4, Math.round(totalProp)))
  const [state, setState] = React.useState(defaultValue)
  const value = Math.min(total, Math.max(0, valueProp ?? state))
  const done = value === total

  const paper = React.useRef<HTMLDivElement>(null)
  const chads = React.useRef<HTMLDivElement>(null)

  const columns = total <= 5 ? total : Math.ceil(total / 2)
  const rows = Math.ceil(total / columns)
  const pitch = Math.min(60, (W - 32) / columns)
  const r = pitch * 0.38
  const top = 74
  const height = top + rows * pitch + 16
  const spots = Array.from({ length: total }, (_, i) => ({
    x: W / 2 + ((i % columns) - (columns - 1) / 2) * pitch,
    y: top + (Math.floor(i / columns) + 0.5) * pitch,
  }))

  // The holes are cut out of the card's outline, so whatever is behind it shows through.
  const round = 14
  const outline = `M${round} 0H${W - round}A${round} ${round} 0 0 1 ${W} ${round}V${height - round}A${round} ${round} 0 0 1 ${W - round} ${height}H${round}A${round} ${round} 0 0 1 0 ${height - round}V${round}A${round} ${round} 0 0 1 ${round} 0Z`
  const holes = spots
    .slice(0, value)
    .map(({ x, y }) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`)
    .join("")

  // The hole is already there when the piece drops out of it. This also covers punches made from outside.
  const before = React.useRef(value)
  React.useEffect(() => {
    const was = before.current
    before.current = value
    if (value <= was || prefersReducedMotion()) return
    paper.current?.animate([{ transform: "translateY(3px) scale(.992)" }, { transform: "none" }], {
      duration: 280,
      easing: "cubic-bezier(0.23, 1, 0.32, 1)",
    })
    const chad = chads.current?.children[value - 1] as HTMLElement | undefined
    const lean = value % 2 ? 1 : -1
    chad?.animate(
      [
        { opacity: 1, transform: "none", offset: 0 },
        { opacity: 1, transform: `translate(${lean * 10}px, 46px) rotate3d(1, .4, .2, ${lean * 260}deg)`, offset: 0.55, easing: "linear" },
        { opacity: 0, transform: `translate(${lean * 22}px, 150px) rotate3d(1, .4, .2, ${lean * 560}deg)`, offset: 1 },
      ],
      { duration: 720, easing: "cubic-bezier(0.4, 0, 0.9, 0.6)" }
    )
  }, [value])

  const punch = () => {
    if (done) return
    setState(value + 1)
    onValueChange?.(value + 1)
    if (value + 1 === total) onComplete?.()
  }

  const place = (i: number) => ({
    left: `${((spots[i].x - r) / W) * 100}%`,
    top: `${((spots[i].y - r) / height) * 100}%`,
    width: `${((r * 2) / W) * 100}%`,
  })

  return (
    <div
      data-slot="punch-card"
      role="group"
      aria-label={`Punch card, ${value} of ${total} punched`}
      className={cn("@container relative w-full max-w-md select-none", className)}
      style={{ color: ink }}
      {...props}
    >
      <div ref={paper} className="relative" style={{ aspectRatio: `${W} / ${height}` }}>
        <svg
          aria-hidden
          viewBox={`0 0 ${W} ${height}`}
          className="absolute inset-0 size-full overflow-visible [filter:drop-shadow(0_1px_1px_rgb(0_0_0/.14))_drop-shadow(0_10px_16px_rgb(0_0_0/.13))]"
        >
          <path d={outline + holes} fill={card} fillRule="evenodd" />
        </svg>

        <div className="absolute inset-x-0 top-0 px-[5.5cqw] pt-[4.5cqw]">{children}</div>

        {spots.map((_, i) => {
          const next = i === value
          const last = i === total - 1
          if (i < value) return null
          const print = (
            <span
              className={cn(
                "grid size-full place-items-center rounded-full border text-[max(10px,3.3cqw)] tabular-nums transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                last ? "border-current font-semibold" : "border-current/25",
                next && interactive && "border-current/70 group-active:scale-92"
              )}
            >
              {last ? reward : i + 1}
            </span>
          )
          return next && interactive ? (
            <button
              // One button that moves along the card, so the keyboard keeps its place.
              key="next"
              type="button"
              onClick={punch}
              aria-label={`Punch ${unit} ${i + 1} of ${total}`}
              className="group absolute aspect-square cursor-pointer rounded-full outline-none before:absolute before:-inset-1 focus-visible:ring-2 focus-visible:ring-current focus-visible:ring-offset-2"
              style={place(i)}
            >
              {print}
            </button>
          ) : (
            <span key={i} aria-hidden className="absolute aspect-square" style={place(i)}>
              {print}
            </span>
          )
        })}
      </div>

      <div ref={chads} aria-hidden className="pointer-events-none absolute inset-0">
        {spots.map((_, i) => (
          <span
            key={i}
            className="absolute aspect-square rounded-full opacity-0 shadow-[0_2px_5px_rgb(0_0_0/.2)]"
            style={{ ...place(i), backgroundColor: card }}
          />
        ))}
      </div>
      <span role="status" className="sr-only">
        {done ? `Card full. ${reward}` : `${value} of ${total} punched`}
      </span>
    </div>
  )
}

export { PunchCard }
export type { PunchCardProps }
