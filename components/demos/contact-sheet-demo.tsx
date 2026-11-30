"use client"

import * as React from "react"

import { ContactSheet, type ContactSheetPhoto } from "@/registry/new-york/blocks/contact-sheet/contact-sheet"
import { Choice, DemoControls, DemoPanel, DemoStage, Toggle } from "./controls"

const unsplash = (id: string, width: number) =>
  `https://images.unsplash.com/photo-${id}?w=${width}&q=80&auto=format&fit=crop`

const photo = (id: string, alt: string, caption: string): ContactSheetPhoto => ({
  src: unsplash(id, 1800),
  thumb: unsplash(id, 400),
  alt,
  caption,
})

const photos: ContactSheetPhoto[] = [
  photo("1506905925346-21bda4d32df4", "Snow peaks above a sea of cloud at sunset", "Above the cloud line, last light"),
  photo("1501785888041-af3ef285b470", "A rowing boat on a turquoise alpine lake", "Lake, late morning"),
  photo("1470071459604-3b5ec3a7fe05", "Low cloud rolling over a green valley ridge", "Valley under cloud"),
  photo("1441974231531-c6227db76b6e", "A path through a tall pine forest", "Forest path"),
  photo("1500530855697-b586d89ba3ee", "A desert road between red rock walls", "Desert road"),
  photo("1493246507139-91e8fad9978e", "Mountains mirrored in a still lake at sunrise", "Reflection at sunrise"),
  photo("1519681393784-d120267933ba", "The Milky Way over snowy peaks", "Night sky, long exposure"),
  photo("1486406146926-c627a92ad1ab", "Glass towers seen from street level", "Towers, looking up"),
  photo("1487958449943-2429e8be8625", "A white angular building with a glass facade", "White facade"),
  photo("1449824913935-59a10b8d2000", "A city avenue of tall buildings and yellow taxis", "Avenue at noon"),
  photo("1464822759023-fed622ff2c3b", "A mountain valley with pines under scattered cloud", "High valley"),
  photo("1518837695005-2083093ee35b", "A dark ocean wave at dusk, at water level", "Water level"),
]

const columnOptions = [
  { value: "auto", label: "Auto" },
  { value: "3", label: "3" },
  { value: "4", label: "4" },
] as const

type Columns = (typeof columnOptions)[number]["value"]

export function ContactSheetDemo() {
  const [columns, setColumns] = React.useState<Columns>("auto")
  const [loop, setLoop] = React.useState(false)
  const [frameNumbers, setFrameNumbers] = React.useState(true)
  const [index, setIndex] = React.useState<number | null>(null)

  return (
    <DemoPanel>
      <DemoStage>
        <ContactSheet
          photos={photos}
          label="Field trip"
          columns={columns === "auto" ? undefined : Number(columns)}
          loop={loop}
          frameNumbers={frameNumbers}
          onIndexChange={setIndex}
        />
      </DemoStage>
      <DemoControls>
        <Choice label="Columns" value={columns} options={columnOptions} onChange={setColumns} />
        <Toggle label="Loop" checked={loop} onChange={setLoop} />
        <Toggle label="Frame numbers" checked={frameNumbers} onChange={setFrameNumbers} />
        <p className="mt-auto flex justify-between text-xs text-muted-foreground">
          Viewing
          <span className="font-mono text-foreground tabular-nums">
            {index === null ? "–" : `${index + 1} of ${photos.length}`}
          </span>
        </p>
      </DemoControls>
    </DemoPanel>
  )
}
