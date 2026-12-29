"use client"

import * as React from "react"

import { WovenYear } from "@/registry/new-york/blocks/woven-year/woven-year"
import { Choice, DemoControls, DemoPanel, DemoStage, Range } from "./controls"

const palettes = {
  loom: { threads: ["#a9c7bf", "#6fa39c", "#387478", "#d9a441"], empty: "#e9e2d2", warp: "#d8cdb6" },
  madder: { threads: ["#eec3a7", "#dd8a63", "#b9492d", "#6f2519"], empty: "#ece4d6", warp: "#d9cdb8" },
  indigo: { threads: ["#b9c8de", "#7f9cc4", "#46689c", "#22365f"], empty: "#e8e6e0", warp: "#d3d0c6" },
}

/** A made-up year: busy weeks, quiet weekends and a summer break. The same on the server and in the browser. */
const data = Array.from({ length: 371 }, (_, i) => {
  const time = Date.UTC(2026, 11, 27) - i * 86400000
  const day = new Date(time).getUTCDay()
  const month = new Date(time).getUTCMonth()
  const noise = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1
  const wave = 0.5 + 0.5 * Math.sin(i / 17) + 0.3 * Math.sin(i / 5)
  const quiet = (day === 0 || day === 6 ? 0.25 : 1) * (month === 7 ? 0.15 : 1)
  return { date: new Date(time).toISOString().slice(0, 10), value: noise < 0.12 ? 0 : Math.round(Math.max(0, wave * quiet * (0.4 + noise)) * 9) }
})

export function WovenYearDemo() {
  const [palette, setPalette] = React.useState<keyof typeof palettes>("loom")
  const [weeks, setWeeks] = React.useState(26)

  return (
    <DemoPanel className="max-w-4xl">
      <DemoStage>
        <WovenYear data={data} weeks={weeks} unit={["commit", "commits"]} {...palettes[palette]} />
      </DemoStage>
      <DemoControls>
        <Choice
          label="Yarn"
          value={palette}
          options={[
            { value: "loom", label: "Teal" },
            { value: "madder", label: "Madder" },
            { value: "indigo", label: "Indigo" },
          ]}
          onChange={setPalette}
        />
        <Range label="Weeks" value={weeks} onChange={setWeeks} min={12} max={53} />
      </DemoControls>
    </DemoPanel>
  )
}
