"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { PunchCard } from "@/registry/new-york/blocks/punch-card/punch-card"
import { DemoControls, DemoPanel, DemoStage, Range, Swatches } from "./controls"

const cards = {
  "#fffdf8": "#22201c",
  "#387478": "#fbf6e9",
  "#f2b9a0": "#3a1d14",
} as const

export function PunchCardDemo() {
  const [value, setValue] = React.useState(6)
  const [total, setTotal] = React.useState(10)
  const [card, setCard] = React.useState<string>("#fffdf8")
  const punched = Math.min(value, total)

  return (
    <DemoPanel>
      <DemoStage>
        <PunchCard value={punched} onValueChange={setValue} total={total} unit="coffee" reward="Free" card={card} ink={cards[card as keyof typeof cards]}>
          <div className="flex items-start justify-between gap-3">
            <p className="text-[5.6cqw] leading-none font-semibold tracking-tight">Corner Coffee</p>
            <p className="pt-[0.6cqw] text-[max(11px,3.1cqw)] leading-snug opacity-70">{punched === total ? "This one's on us" : `${total - punched} to go`}</p>
          </div>
        </PunchCard>
      </DemoStage>
      <DemoControls>
        <Range label="Slots" value={total} onChange={setTotal} min={5} max={12} />
        <Swatches
          label="Card"
          value={card}
          options={[
            { value: "#fffdf8", label: "White" },
            { value: "#387478", label: "Teal" },
            { value: "#f2b9a0", label: "Peach" },
          ]}
          onChange={setCard}
        />
        <Button variant="outline" size="sm" className="mt-auto" onClick={() => setValue(0)}>
          New card
        </Button>
      </DemoControls>
    </DemoPanel>
  )
}
