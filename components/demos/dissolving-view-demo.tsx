"use client"

import * as React from "react"

import { DissolvingView } from "@/registry/new-york/blocks/dissolving-view/dissolving-view"
import { Choice, DemoControls, DemoPanel, DemoStage, Range, Swatches, Toggle } from "./controls"

const pairs = {
  myth: {
    before: { src: "/demo/painting.jpg", alt: "Socrates reaching for the cup in his cell" },
    after: { src: "/demo/venus.jpg", alt: "Venus arriving on her shell" },
    aspect: 1.55,
  },
  ruins: {
    before: { src: "/demo/rotunda/tholos-ruin.webp", alt: "A round temple in ruins at sunset" },
    after: { src: "/demo/rotunda/pantheon-oculus.webp", alt: "Sunlight through the dome of the Pantheon" },
    aspect: 1.2,
  },
}

export function DissolvingViewDemo() {
  const [pair, setPair] = React.useState<keyof typeof pairs>("myth")
  const [slats, setSlats] = React.useState(10)
  const [orientation, setOrientation] = React.useState<"horizontal" | "vertical">("horizontal")
  const [free, setFree] = React.useState(false)
  const [mount, setMount] = React.useState("#e8dcc3")

  return (
    <DemoPanel>
      <DemoStage>
        <DissolvingView {...pairs[pair]} slats={slats} orientation={orientation} free={free} mount={mount} />
      </DemoStage>
      <DemoControls>
        <Choice
          label="Pictures"
          value={pair}
          options={[
            { value: "myth", label: "Myth" },
            { value: "ruins", label: "Ruins" },
          ]}
          onChange={setPair}
        />
        <Range label="Slats" value={slats} onChange={setSlats} min={4} max={20} />
        <Choice
          label="Slats lie"
          value={orientation}
          options={[
            { value: "horizontal", label: "Across" },
            { value: "vertical", label: "Upright" },
          ]}
          onChange={setOrientation}
        />
        <Swatches
          label="Mount"
          value={mount}
          options={[
            { value: "#e8dcc3", label: "Cream" },
            { value: "#9fbdb9", label: "Pale teal" },
            { value: "#d9a441", label: "Gold" },
          ]}
          onChange={setMount}
        />
        <Toggle label="Stop anywhere" checked={free} onChange={setFree} />
      </DemoControls>
    </DemoPanel>
  )
}
