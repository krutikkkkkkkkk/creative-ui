import { billowGallery } from "./billow-gallery"
import { collageFrame } from "./collage-frame"
import { contactSheet } from "./contact-sheet"
import { mailpick } from "./mailpick"
import { cyanotype } from "./cyanotype"
import { ditheringHover } from "./dithering-hover"
import { dnaCarousel } from "./dna-carousel"
import { duotoneImage } from "./duotone-image"
import { etching } from "./etching"
import { goldLeaf } from "./gold-leaf"
import { grainOverlay } from "./grain-overlay"
import { halftoneImage } from "./halftone-image"
import { imageTrail } from "./image-trail"
import { marbledPaper } from "./marbled-paper"
import { rotundaCarousel } from "./rotunda-carousel"
import { miuraMap } from "./miura-map"
import { scratchCard } from "./scratch-card"
import { sticker } from "./sticker"
import { tearReveal } from "./tear-reveal"
import { waxSeal } from "./wax-seal"
import { dissolvingView } from "./dissolving-view"
import { versionStack } from "./version-stack"
import { punchCard } from "./punch-card"
import { wovenYear } from "./woven-year"
import type { ItemDocs } from "./types"

export type { ComponentApi, ExportDoc, ItemDocs, PropDoc } from "./types"

/**
 * Usage, props and notes shown on component pages.
 * When you add a component to registry.json, add `lib/docs/<name>.ts` and register it here by item name.
 */
export const docs: Record<string, ItemDocs> = {
  "halftone-image": halftoneImage,
  "grain-overlay": grainOverlay,
  "collage-frame": collageFrame,
  "duotone-image": duotoneImage,
  "dna-carousel": dnaCarousel,
  "dithering-hover": ditheringHover,
  "rotunda-carousel": rotundaCarousel,
  "image-trail": imageTrail,
  cyanotype,
  "marbled-paper": marbledPaper,
  etching,
  "gold-leaf": goldLeaf,
  "wax-seal": waxSeal,
  "tear-reveal": tearReveal,
  "miura-map": miuraMap,
  "scratch-card": scratchCard,
  sticker,
  "billow-gallery": billowGallery,
  "contact-sheet": contactSheet,
  mailpick,
  "dissolving-view": dissolvingView,
  "version-stack": versionStack,
  "punch-card": punchCard,
  "woven-year": wovenYear,
}
