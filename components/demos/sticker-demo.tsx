"use client"

import * as React from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { RefreshIcon } from "@hugeicons/core-free-icons"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Sticker, type StickerFinish } from "@/registry/new-york/blocks/sticker/sticker"
import { Choice, DemoControls, DemoPanel, DemoStage, Range, Swatches, Toggle } from "./controls"

const backs = [
  { value: "#eceae4", label: "Paper" },
  { value: "#d9c4a0", label: "Kraft" },
  { value: "#c9cdd3", label: "Silver" },
] as const

const finishes = [
  { value: "set", label: "Mixed" },
  { value: "matte", label: "Matte" },
  { value: "gloss", label: "Gloss" },
  { value: "holo", label: "Holo" },
] as const

type FinishChoice = (typeof finishes)[number]["value"]

const SANS = "var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif"
const MONO = "var(--font-geist-mono), ui-monospace, monospace"

/* The set: the kind of stickers that end up on a developer's laptop. All drawn in code, so each
   one is sharp at any size and its real outline becomes the die cut. */

/** A keyboard key: a dark base with a lighter, slightly smaller top face. */
function Keycap() {
  const id = React.useId()
  return (
    <svg viewBox="0 0 100 100" className="h-auto w-full">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#44464e" />
          <stop offset="1" stopColor="#2a2b31" />
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="94" height="94" rx="21" fill="#17181b" />
      <rect x="9" y="6" width="82" height="80" rx="16" fill={`url(#${id})`} />
      <text x="50" y="57" textAnchor="middle" fill="#fff" fontFamily={SANS} fontWeight="600" fontSize="31" letterSpacing="-1">
        ⌘K
      </text>
    </svg>
  )
}

/** A scalloped seal: `n` bumps around a circle. */
function scallop(n: number, r: number, depth: number) {
  const pts: string[] = []
  for (let i = 0; i <= n * 8; i++) {
    const a = (i / (n * 8)) * Math.PI * 2
    const rr = r + depth * Math.cos(a * n)
    pts.push(`${(50 + Math.cos(a) * rr).toFixed(2)},${(50 + Math.sin(a) * rr).toFixed(2)}`)
  }
  return `M${pts.join("L")}Z`
}

function Shipped() {
  return (
    <svg viewBox="0 0 100 100" className="h-auto w-full">
      <path d={scallop(18, 45.5, 2.6)} fill="#10a05a" />
      <circle cx="50" cy="50" r="36" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="1.2" />
      <path d="M36 43 L46 53 L65 33" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <text x="50" y="72" textAnchor="middle" fill="#fff" fontFamily={SANS} fontWeight="600" fontSize="10.5" letterSpacing="2.2">
        SHIPPED
      </text>
    </svg>
  )
}

function Status() {
  return (
    <div
      className="flex items-center gap-[0.55em] rounded-full bg-[#111214] px-[1.1em] py-[0.55em] text-[clamp(11px,2.1vw,17px)] font-semibold whitespace-nowrap text-white"
      style={{ fontFamily: MONO }}
    >
      <span className="size-[0.6em] rounded-full bg-[#34d399]" />
      200 OK
    </div>
  )
}

/** The site's own mark, as foil. */
function Mark() {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/creative-ui-logo.png" alt="" draggable={false} className="h-auto w-full" />
  )
}

/** A collaborator's cursor with its name tag, as in a multiplayer canvas. */
function LiveCursor() {
  return (
    <svg viewBox="0 0 124 84" className="h-auto w-full">
      <path d="M6 4 V54 L19.5 41.5 L29 62 L38.5 57.5 L29 37.5 H47 Z" fill="#2f6bff" strokeLinejoin="round" />
      <rect x="40" y="46" width="80" height="34" rx="17" fill="#2f6bff" />
      <text x="80" y="69" textAnchor="middle" fill="#fff" fontFamily={SANS} fontWeight="600" fontSize="18">
        you
      </text>
    </svg>
  )
}

/** A sticky note with its corner turned up. */
function Note() {
  return (
    <svg viewBox="0 0 100 100" className="h-auto w-full">
      <path d="M4 4 H96 V68 L68 96 H4 Z" fill="#ffd84a" />
      <path d="M96 68 L68 96 V72 a4 4 0 0 1 4 -4 Z" fill="#e2b332" />
      <text x="14" y="42" fill="#3b3000" fontFamily={SANS} fontWeight="600" fontSize="23" letterSpacing="-0.6">
        ship
      </text>
      <text x="14" y="66" fill="#3b3000" fontFamily={SANS} fontWeight="600" fontSize="23" letterSpacing="-0.6">
        it.
      </text>
    </svg>
  )
}

/** A name-tag label with the licence where the name would go. */
function Licence() {
  return (
    <svg viewBox="0 0 100 72" className="h-auto w-full">
      <rect width="100" height="72" rx="11" fill="#fff" />
      <path d="M0 11 a11 11 0 0 1 11 -11 H89 a11 11 0 0 1 11 11 V27 H0 Z" fill="#e5484d" />
      <text x="50" y="18.5" textAnchor="middle" fill="#fff" fontFamily={SANS} fontWeight="600" fontSize="10.5" letterSpacing="2.4">
        LICENCE
      </text>
      <text x="50" y="59" textAnchor="middle" fill="#111214" fontFamily={SANS} fontWeight="600" fontSize="29" letterSpacing="-0.5">
        MIT
      </text>
    </svg>
  )
}

const stickers: {
  key: string
  label: string
  art: React.ReactNode
  finish: StickerFinish
  className: string
  rotate: number
}[] = [
  { key: "key", label: "Command K key", art: <Keycap />, finish: "gloss", className: "left-[7%] top-[9%] w-[17%]", rotate: -8 },
  { key: "shipped", label: "Shipped seal", art: <Shipped />, finish: "gloss", className: "left-[40%] top-[5%] w-[19%]", rotate: 9 },
  { key: "mark", label: "creative-ui mark, in foil", art: <Mark />, finish: "holo", className: "left-[74%] top-[10%] w-[16%]", rotate: 7 },
  { key: "cursor", label: "Live cursor", art: <LiveCursor />, finish: "gloss", className: "left-[8%] top-[56%] w-[25%]", rotate: -4 },
  { key: "status", label: "200 OK status", art: <Status />, finish: "matte", className: "left-[37%] top-[45%]", rotate: -5 },
  { key: "note", label: "Sticky note", art: <Note />, finish: "matte", className: "left-[73%] top-[52%] w-[18%]", rotate: 6 },
  { key: "licence", label: "MIT licence label", art: <Licence />, finish: "gloss", className: "left-[45%] top-[70%] w-[18%]", rotate: -9 },
]

export function StickerDemo() {
  const [finish, setFinish] = React.useState<FinishChoice>("set")
  const [border, setBorder] = React.useState(6)
  const [back, setBack] = React.useState<string>(backs[0].value)
  const [threshold, setThreshold] = React.useState(0.4)
  const [hoverPeel, setHoverPeel] = React.useState(true)
  const [movable, setMovable] = React.useState(true)
  const [round, setRound] = React.useState(0)
  const [moved, setMoved] = React.useState(0)

  return (
    <DemoPanel>
      <DemoStage>
        {/* A desk mat: a quiet dotted surface in both themes, so the white die cut always shows. */}
        <div
          key={round}
          className={cn(
            "relative isolate aspect-[4/3] w-full max-w-[520px] overflow-hidden rounded-2xl sm:aspect-[16/12]",
            "bg-[#f2f2f4] bg-[radial-gradient(circle,rgb(0_0_0/0.09)_1px,transparent_1.2px)] [background-size:16px_16px] ring-1 ring-black/5",
            "dark:bg-[#1b1c20] dark:bg-[radial-gradient(circle,rgb(255_255_255/0.08)_1px,transparent_1.2px)] dark:ring-white/10"
          )}
        >
          {stickers.map((s) => (
            <Sticker
              key={s.key}
              label={s.label}
              rotate={s.rotate}
              finish={finish === "set" ? s.finish : finish}
              border={border}
              backColor={back}
              threshold={threshold}
              hoverPeel={hoverPeel}
              movable={movable}
              onStick={() => setMoved((m) => m + 1)}
              className={cn("absolute", s.className)}
            >
              {s.art}
            </Sticker>
          ))}
        </div>
      </DemoStage>
      <DemoControls>
        <Choice label="Finish" value={finish} options={finishes} onChange={setFinish} />
        <Range label="Border" value={border} onChange={setBorder} min={0} max={10} format={(v) => `${v} px`} />
        <Swatches label="Back" value={back} options={backs} onChange={setBack} />
        <Range
          label="Comes off at"
          value={threshold}
          onChange={setThreshold}
          min={0.2}
          max={0.7}
          step={0.05}
          format={(v) => `${Math.round(v * 100)}%`}
        />
        <Toggle label="Corner lifts on hover" checked={hoverPeel} onChange={setHoverPeel} />
        <Toggle label="Can be moved" checked={movable} onChange={setMovable} />
        <p className="flex justify-between text-xs text-muted-foreground">
          Restuck
          <span className="font-mono text-foreground tabular-nums">{moved}</span>
        </p>
        <Button
          variant="outline"
          size="sm"
          className="mt-auto"
          disabled={moved === 0}
          onClick={() => {
            setRound((r) => r + 1)
            setMoved(0)
          }}
        >
          <HugeiconsIcon icon={RefreshIcon} />
          Reset
        </Button>
      </DemoControls>
    </DemoPanel>
  )
}
