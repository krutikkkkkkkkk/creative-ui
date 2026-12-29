"use client"

import * as React from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { MapsIcon } from "@hugeicons/core-free-icons"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { MiuraMap } from "@/registry/new-york/blocks/miura-map/miura-map"
import { DemoControls, DemoPanel, DemoStage, Range, Toggle } from "./controls"

const stops = [
  { name: "Ferry steps", note: "Boats every 20 minutes", x: 23, y: 63 },
  { name: "Print shop", note: "Open studio on Fridays", x: 41, y: 27 },
  { name: "Glasshouse", note: "Quiet before ten", x: 66, y: 36 },
  { name: "Night market", note: "From six, bring cash", x: 81, y: 72 },
]

/** A made-up harbour town, drawn at 640 x 440. */
function TownPrint() {
  return (
    <svg viewBox="0 0 640 440" className="block size-full" aria-hidden>
      <rect width="640" height="440" fill="#f3ecdc" />
      <g fill="#e6dcc5">
        <path d="M196 0H300L286 74L190 62ZM312 0H424L416 88L298 76ZM436 0H540L546 96L428 90Z" />
        <path d="M188 74L284 86L270 160L176 142ZM296 88L414 100L406 182L282 162ZM430 192L418 262L560 288L566 206Z" />
        <path d="M552 0H640V104L558 98ZM576 112L640 116V200L580 196ZM578 208L640 212V300L572 290Z" />
        <path d="M280 174L404 194L392 268L262 246ZM258 258L390 282L376 352L238 326ZM404 284L556 302L548 376L390 356Z" />
        <path d="M234 338L374 364L362 440H214ZM388 368L546 388L540 440H376ZM568 304L640 312V440H554Z" />
        <path d="M120 0H184L178 58L118 52ZM0 0H108L106 50L0 40Z" />
      </g>
      <path d="M426 102L548 108L562 194L418 180Z" fill="#a9bd93" />
      <g fill="#8aa476">
        <circle cx="452" cy="124" r="9" /><circle cx="476" cy="160" r="11" /><circle cx="520" cy="126" r="10" />
        <circle cx="538" cy="172" r="9" /><circle cx="446" cy="164" r="7" /><circle cx="500" cy="142" r="7" />
      </g>
      {/* The harbour and the canal it feeds. */}
      <path d="M0 108L64 116L124 140L170 156L262 176L240 262L216 340L196 440H0Z" fill="#387478" />
      <path d="M258 172Q340 196 402 188T560 200T640 204" fill="none" stroke="#387478" strokeWidth="13" />
      <g fill="none" stroke="#f3ecdc" strokeOpacity=".32">
        <path d="M0 140Q90 150 146 176T214 250Q208 340 170 440" />
        <path d="M0 176Q74 184 122 210T178 282Q172 360 138 440" />
        <path d="M0 214Q58 222 96 244T140 314Q134 380 104 440" />
        <path d="M0 254Q42 262 70 280T102 342Q98 396 70 440" />
      </g>
      <g fill="#d9cdb1">
        <path d="M226 262L150 248L148 258L223 273ZM216 306L128 292L126 302L213 317Z" />
      </g>
      {/* Bridges, rail and the walk itself. */}
      <path d="M296 160L280 200M412 172L406 212M568 186L566 222" stroke="#f3ecdc" strokeWidth="9" />
      <path d="M640 108L426 96L176 68L0 52" stroke="#b9a67e" strokeWidth="2.5" fill="none" />
      <path d="M640 108L426 96L176 68L0 52" stroke="#f3ecdc" strokeWidth="1.2" strokeDasharray="6 6" fill="none" />
      <path
        d="M147 277L250 296L288 168L262 119L420 142V158L396 278L518 317"
        fill="none"
        stroke="#c4502e"
        strokeWidth="3.5"
        strokeLinejoin="round"
        strokeDasharray="1 8"
        strokeLinecap="round"
      />
      <g transform="translate(44 376)" fill="none" stroke="#f3ecdc">
        <circle r="22" strokeOpacity=".6" />
        <path d="M0 -30L5 0L0 30L-5 0Z" fill="#f3ecdc" stroke="none" />
        <path d="M-30 0L0 5L30 0L0 -5Z" fill="#f3ecdc" fillOpacity=".5" stroke="none" />
      </g>
    </svg>
  )
}

function Town({ stop, onStop }: { stop: number; onStop: (i: number) => void }) {
  return (
    <div className="@container relative aspect-[16/11] w-full font-serif text-[#2a2118]">
      <TownPrint />
      <p className="absolute top-[15.5%] left-[2.5%] text-[4.4cqw] leading-[0.95] font-medium tracking-tight">
        Low Harbour
        <span className="mt-[1cqw] block font-sans text-[1.9cqw] tracking-normal opacity-70">A walk in four stops</span>
      </p>
      {stops.map((s, i) => (
        <button
          key={s.name}
          type="button"
          aria-pressed={stop === i}
          onClick={() => onStop(i)}
          className="absolute grid size-9 -translate-1/2 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#2a2118]"
          style={{ left: `${s.x}%`, top: `${s.y}%` }}
        >
          <span
            className={cn(
              "grid size-5 place-items-center rounded-full border-2 font-sans text-[10px] leading-none font-semibold transition-[background-color,color,scale] duration-150 ease-out sm:size-6 sm:text-[11px]",
              stop === i
                ? "scale-110 border-[#f3ecdc] bg-[#c4502e] text-white"
                : "border-[#c4502e] bg-[#f3ecdc] text-[#9c3a1d]"
            )}
          >
            {i + 1}
          </span>
          <span className="sr-only">{s.name}</span>
        </button>
      ))}
      <p className="absolute bottom-[4%] left-[36%] rounded-[3px] bg-[#2a2118] text-[#f3ecdc] px-[1.6cqw] py-[1.1cqw] font-sans text-[max(10px,2cqw)] leading-tight">
        <span className="font-semibold">{stops[stop].name}</span>
        <span className="block opacity-75">{stops[stop].note}</span>
      </p>
    </div>
  )
}

function Cover() {
  return (
    <div className="@container size-full">
      <div className="flex size-full flex-col justify-between bg-[#387478] p-[10cqw] pt-[calc(var(--cover-trim)+5cqw)] font-serif text-[#f3ecdc]">
        <span className="text-[18cqw] leading-none font-medium">
          Low
          <br />
          Harbour
        </span>
        <svg viewBox="0 0 60 26" className="w-full" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
          <path d="M0 6q7.5-6 15 0t15 0 15 0 15 0M0 14q7.5-6 15 0t15 0 15 0 15 0M0 22q7.5-6 15 0t15 0 15 0 15 0" />
        </svg>
      </div>
    </div>
  )
}

export function MiuraMapDemo() {
  const [open, setOpen] = React.useState(false)
  const [stop, setStop] = React.useState(0)
  const [columns, setColumns] = React.useState(5)
  const [rows, setRows] = React.useState(3)
  const [skew, setSkew] = React.useState(10)
  const [cover, setCover] = React.useState(true)

  return (
    <DemoPanel>
      <DemoStage className="py-4">
        <MiuraMap
          open={open}
          onOpenChange={setOpen}
          columns={columns}
          rows={rows}
          skew={skew}
          cover={cover ? <Cover /> : undefined}
          label="Walking map of Low Harbour"
        >
          <Town stop={stop} onStop={setStop} />
        </MiuraMap>
      </DemoStage>
      <DemoControls>
        <Range label="Columns" value={columns} onChange={setColumns} min={3} max={8} />
        <Range label="Rows" value={rows} onChange={setRows} min={2} max={5} />
        <Range label="Crease lean" value={skew} onChange={setSkew} min={3} max={18} format={(v) => `${v}°`} />
        <Toggle label="Printed cover" checked={cover} onChange={setCover} />
        <Button variant="outline" size="sm" className="mt-auto" onClick={() => setOpen((o) => !o)}>
          <HugeiconsIcon icon={MapsIcon} />
          {open ? "Fold" : "Unfold"}
        </Button>
      </DemoControls>
    </DemoPanel>
  )
}
