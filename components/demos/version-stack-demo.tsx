"use client"

import * as React from "react"

import { VersionStack, type Version } from "@/registry/new-york/blocks/version-stack/version-stack"
import { DemoControls, DemoPanel, DemoStage, Range } from "./controls"

const page = (title: string, body: React.ReactNode) => (
  <div className="flex flex-col gap-2.5">
    <p className="text-lg leading-tight font-semibold tracking-tight text-balance">{title}</p>
    <div className="text-sm leading-relaxed text-pretty text-muted-foreground">{body}</div>
  </div>
)

const start: Version[] = [
  { id: "7", title: "Final copy", meta: "Today, 14:20", content: page("Hand-thrown pots, made in small batches", "Every piece is thrown, glazed and fired in our Bristol studio. Orders placed before Thursday leave the same week.") },
  { id: "6", title: "Shorter intro", meta: "Today, 11:05", content: page("Hand-thrown pots, made in small batches", "Every piece is thrown, glazed and fired in our Bristol studio. We post twice a week.") },
  { id: "5", title: "Added delivery", meta: "Yesterday", content: page("Hand-thrown pots from Bristol", "Each piece is thrown, glazed and fired by the four of us in our studio. We post twice a week, on Tuesdays and Fridays.") },
  { id: "4", title: "New headline", meta: "Mon", content: page("Hand-thrown pots from Bristol", "Each piece is thrown, glazed and fired by the four of us in our studio by the harbour.") },
  { id: "3", title: "Second draft", meta: "Mon", content: page("Pots for everyday tables", "We make plates, bowls and mugs by hand, in a studio by the harbour in Bristol.") },
  { id: "2", title: "First draft", meta: "Sun", content: page("Pots for everyday tables", "We make plates, bowls and mugs.") },
  { id: "1", title: "Blank page", meta: "Sun", content: page("Untitled", "Nothing here yet.") },
]

export function VersionStackDemo() {
  const [versions, setVersions] = React.useState(start)
  const [value, setValue] = React.useState(0)
  const [height, setHeight] = React.useState(230)

  return (
    <DemoPanel>
      <DemoStage>
        <VersionStack
          versions={versions}
          value={value}
          onValueChange={setValue}
          onRestore={(version) => {
            setVersions((all) => [{ ...version, id: `${version.id}-${all.length}`, title: `Restored: ${version.title.replace(/^Restored: /, "")}`, meta: "Just now" }, ...all])
            setValue(0)
          }}
          sheetHeight={height}
          className="max-w-md"
        />
      </DemoStage>
      <DemoControls>
        <Range label="Sheet height" value={height} onChange={setHeight} min={190} max={320} step={10} format={(v) => `${v}px`} />
        <p className="text-xs text-pretty text-muted-foreground">Drag the page up to lift it off, or use the slider.</p>
      </DemoControls>
    </DemoPanel>
  )
}
