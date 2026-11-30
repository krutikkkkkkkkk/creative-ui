import { z } from "zod"

import { UI_STYLES } from "@/lib/ui-style"

/* Shapes the model fills and the render tools validate. Kept free of server-only imports so the
   cards can share the types. Verdict joins this file with its card. */

export const Mode = z.enum(UI_STYLES).describe('"classic" (shown as Artistic) or "modern".')
export type Mode = z.infer<typeof Mode>

/** What people see. The code and URLs keep `classic`, the name of the site look it maps to. */
export const MODE_LABELS: Record<Mode, string> = { classic: "Artistic", modern: "Modern" }

// Both cases spelled out: JSON Schema patterns carry no flags, so a /i would be lost on the wire
// and clients would reject uppercase hex that the server accepts.
const Hex = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, "Use a 6-digit hex colour like #387478.")

export const Direction = z.object({
  mode: Mode,
  name: z.string().min(1).max(40).describe('The direction\'s name, such as "Gilded Archive".'),
  idea: z.string().min(1).max(280).describe("The one-line concept the whole look comes from."),
  palette: z
    .array(
      z.object({
        name: z.string().min(1).max(32).describe('Colour name, such as "Burnished Gold".'),
        hex: Hex,
        role: z.string().min(1).max(60).describe('What it does, such as "accent on calls to action".'),
      }),
    )
    .min(3)
    .max(6),
  type: z.object({
    display: z.string().min(1).max(60).describe('Display font family, such as "Instrument Serif".'),
    text: z.string().min(1).max(60).describe('Body font family, such as "Inter".'),
    note: z.string().max(200).describe("How to set them: sizes, case, tracking, pairing logic."),
  }),
  layout: z.array(z.string().min(1).max(200)).max(5).describe("Layout rules, one per item."),
  imagery: z.string().max(400).describe("What the pictures are and how they are treated."),
  do: z.array(z.string().min(1).max(160)).max(4),
  dont: z.array(z.string().min(1).max(160)).max(4),
  components: z
    .array(z.string())
    .max(4)
    .optional()
    .describe("creative-ui registry item names that fit this direction (see get_component)."),
})
export type Direction = z.infer<typeof Direction>
