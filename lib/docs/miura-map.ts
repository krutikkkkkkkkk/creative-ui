import type { ItemDocs } from "./types"

export const miuraMap: ItemDocs = {
  usage: `import { MiuraMap } from "@/components/miura-map"

export function FindUs() {
  return (
    <MiuraMap label="Map to the venue" cover={<div className="size-full bg-teal-800" />}>
      <img src="/venue-map.jpg" alt="The venue, two streets north of the station" className="block w-full" />
    </MiuraMap>
  )
}

// Real content works too: links and buttons are live once the sheet is flat.
<MiuraMap columns={4} rows={3} defaultOpen onOpenChange={(open) => track("map", open)}>
  <Programme />
</MiuraMap>`,
  api: [
    {
      name: "MiuraMap",
      extends: "div",
      props: [
        {
          name: "children",
          type: "React.ReactNode",
          required: true,
          description: "What's printed on the sheet. Its natural size is the size of the open map, and the space stays reserved while the map is closed.",
        },
        {
          name: "cover",
          type: "React.ReactNode",
          description: "Printed on the outside of the closed map, filling one facet. With a cover the map turns over as it opens. Without one it closes face up. The top edge is cut at a slant; `var(--cover-trim)` is how far down it reaches, so pad by that to keep text clear.",
        },
        { name: "columns", type: "number", default: "5", description: "Facets across, 2 to 9." },
        { name: "rows", type: "number", default: "3", description: "Facets down, 2 to 7." },
        {
          name: "skew",
          type: "number",
          default: "10",
          description: "Lean of the zigzag creases in degrees, 2 to 20. More lean fans the closed stack out further.",
        },
        { name: "paper", type: "string", default: `"#efe8d8"`, description: "Colour of the back of the sheet and the turned-up corner." },
        {
          name: "closedScale",
          type: "number",
          default: "1.25",
          description: "How much larger the closed map is drawn, so a small stack is still easy to grab.",
        },
        { name: "open", type: "boolean", description: "Controls the map. Use with `onOpenChange`." },
        { name: "defaultOpen", type: "boolean", default: "false", description: "Starts open when uncontrolled." },
        { name: "onOpenChange", type: "(open: boolean) => void", description: "Called when a drag, tap or key press opens or closes the map." },
        { name: "label", type: "string", default: `"Folded map"`, description: "Names the map for screen readers." },
      ],
    },
  ],
  exports: [
    {
      signature: "miuraPose(sheet, progress, options?)",
      description: "From `lib/miura-fold`: a `matrix3d` and a normal for every facet at any point of the fold. Use it to drive the fold from scroll.",
    },
    { signature: "miuraFacets(sheet)", description: "From `lib/miura-fold`: each facet's box and outline on the flat sheet." },
  ],
  notes: [
    "This is the fold Koryo Miura worked out for solar panels and maps. The creases lean, so one pull opens the sheet in both directions, and every facet stays rigid all the way.",
    "Drag the closed map in any direction to open it, and push the turned-up corner in to close it. A tap or a flick finishes the move, and you can catch it halfway.",
    "While the sheet moves, `children` is drawn once per facet (15 times at the defaults). Images, SVG and text are fine. Avoid video, canvas, iframes and anything that fetches on mount.",
    "The copies are inert and hidden from screen readers. The real content is hidden until the map is open, so nothing on a folded map takes focus.",
    "`id` attributes inside `children` are duplicated while the sheet moves, so SVG gradients and masks referenced by id should be identical in every copy, which they are if the content doesn't generate ids.",
    "It's one button with `aria-expanded`: Enter or Space opens and closes, and focus stays put. With reduced motion a tap fades between open and closed; dragging still follows the pointer.",
  ],
}
