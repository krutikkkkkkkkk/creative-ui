import * as React from "react"

import { BillowGalleryDemo } from "@/components/demos/billow-gallery-demo"
import { CollageFrameDemo } from "@/components/demos/collage-frame-demo"
import { ContactSheetDemo } from "@/components/demos/contact-sheet-demo"
import { MailpickDemo } from "@/components/demos/mailpick-demo"
import { CyanotypeDemo } from "@/components/demos/cyanotype-demo"
import { DitheringHoverDemo } from "@/components/demos/dithering-hover-demo"
import { DnaCarouselDemo } from "@/components/demos/dna-carousel-demo"
import { DuotoneImageDemo } from "@/components/demos/duotone-image-demo"
import { EtchingDemo } from "@/components/demos/etching-demo"
import { GoldLeafDemo } from "@/components/demos/gold-leaf-demo"
import { GrainOverlayDemo } from "@/components/demos/grain-overlay-demo"
import { HalftoneImageDemo } from "@/components/demos/halftone-image-demo"
import { ImageTrailDemo } from "@/components/demos/image-trail-demo"
import { MarbledPaperDemo } from "@/components/demos/marbled-paper-demo"
import { MiuraMapDemo } from "@/components/demos/miura-map-demo"
import { RotundaCarouselDemo } from "@/components/demos/rotunda-carousel-demo"
import { ScratchCardDemo } from "@/components/demos/scratch-card-demo"
import { StickerDemo } from "@/components/demos/sticker-demo"
import { TearRevealDemo } from "@/components/demos/tear-reveal-demo"
import { DissolvingViewDemo } from "@/components/demos/dissolving-view-demo"
import { VersionStackDemo } from "@/components/demos/version-stack-demo"
import { PunchCardDemo } from "@/components/demos/punch-card-demo"
import { WovenYearDemo } from "@/components/demos/woven-year-demo"
import { WaxSealDemo } from "@/components/demos/wax-seal-demo"

/**
 * Live previews shown on component pages.
 * When you add a component to registry.json, register its preview here by item name,
 * e.g. `"my-component": MyComponent`.
 */
export const previews: Record<string, React.ComponentType> = {
  "halftone-image": HalftoneImageDemo,
  "grain-overlay": GrainOverlayDemo,
  "collage-frame": CollageFrameDemo,
  "duotone-image": DuotoneImageDemo,
  "dna-carousel": DnaCarouselDemo,
  "dithering-hover": DitheringHoverDemo,
  "rotunda-carousel": RotundaCarouselDemo,
  "image-trail": ImageTrailDemo,
  cyanotype: CyanotypeDemo,
  "marbled-paper": MarbledPaperDemo,
  etching: EtchingDemo,
  "gold-leaf": GoldLeafDemo,
  "wax-seal": WaxSealDemo,
  "tear-reveal": TearRevealDemo,
  "scratch-card": ScratchCardDemo,
  "contact-sheet": ContactSheetDemo,
  mailpick: MailpickDemo,
  "miura-map": MiuraMapDemo,
  sticker: StickerDemo,
  "billow-gallery": BillowGalleryDemo,
  "dissolving-view": DissolvingViewDemo,
  "version-stack": VersionStackDemo,
  "punch-card": PunchCardDemo,
  "woven-year": WovenYearDemo,
}
