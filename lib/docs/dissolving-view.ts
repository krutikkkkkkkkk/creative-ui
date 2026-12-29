import type { ItemDocs } from "./types"

export const dissolvingView: ItemDocs = {
  usage: `import { DissolvingView } from "@/components/dissolving-view"

export function BeforeAfter() {
  return (
    <DissolvingView
      before={{ src: "/street-1910.jpg", alt: "The high street in 1910" }}
      after={{ src: "/street-now.jpg", alt: "The high street today" }}
    />
  )
}`,
  api: [
    {
      name: "DissolvingView",
      extends: "div",
      props: [
        {
          name: "before",
          type: "{ src: string; alt: string }",
          required: true,
          description: "The picture you see first.",
        },
        {
          name: "after",
          type: "{ src: string; alt: string }",
          required: true,
          description: "The picture that slides out from behind it.",
        },
        {
          name: "slats",
          type: "number",
          default: "10",
          description: "Number of slats, 3 to 24.",
        },
        {
          name: "orientation",
          type: '"horizontal" | "vertical"',
          default: '"horizontal"',
          description: "Which way the slats lie.",
        },
        {
          name: "pulled",
          type: "boolean",
          description: "True shows `after`.",
        },
        {
          name: "defaultPulled",
          type: "boolean",
          default: "false",
          description: "Starts pulled when uncontrolled.",
        },
        {
          name: "onPulledChange",
          type: "(pulled: boolean) => void",
          description: "Called when a drag, tap or key press finishes on the other picture.",
        },
        {
          name: "free",
          type: "boolean",
          default: "false",
          description: "Leaves the slats wherever they're let go, instead of finishing the move.",
        },
        {
          name: "mount",
          type: "string",
          default: '"#e8dcc3"',
          description: "Colour of the mount and the tab.",
        },
        {
          name: "aspect",
          type: "number",
          default: "3 / 2",
          description: "Width divided by height of the pictures.",
        },
        {
          name: "tabLabel",
          type: "string",
          default: '"Pull"',
          description: "Printed on the tab.",
        },
      ],
    },
  ],
  notes: [
    "A Victorian pop-up book mechanism: the second picture is cut into slats that slide out from behind the first.",
    "Both pictures are cropped to the same `aspect`. A pair taken from the same spot works best.",
    "Drag the tab, tap it, or use the arrow keys. Set `free` to stop halfway, for comparing two pictures.",
    "The component leaves room underneath for the tab to come out, so allow about 120px below the pictures.",
  ],
}
