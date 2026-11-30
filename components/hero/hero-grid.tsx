import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"

import { cn } from "@/lib/utils"
import type { ItemSummary } from "@/lib/registry"
import { FRAME } from "@/components/home/soft"
import { delay } from "@/components/home-primitives"
import { HeroWall } from "@/components/hero/hero-wall"
import type { BillowGalleryItem } from "@/registry/new-york/blocks/billow-gallery/billow-gallery"
import { ContactSheet, type ContactSheetPhoto } from "@/registry/new-york/blocks/contact-sheet/contact-sheet"
import { MailpickLink, MailpickProvider } from "@/registry/new-york/blocks/mailpick/mailpick"
import { WaxSeal } from "@/registry/new-york/blocks/wax-seal/wax-seal"

/* The hero's picture: four registry components, each one running, in one tidy grid. Every tile is
   a hairline frame with the component on a plate inside it and a caption row under it that
   opens its docs: no shadow, and only a small squircle corner. Classic pieces are named in serif; modern
   pieces are named in sans and sit in a `data-style="modern"` island, so the modern tokens apply
   to them. Nothing here is a screenshot: every tile can be dragged, pressed, held or opened. */

const CLASSIC_INK = "text-[#94691f] dark:text-[#d2a95a]"
const MODERN_INK = "text-foreground/55"
const NO_BLUE = {
  "--brand": "var(--foreground)",
  "--press": "var(--foreground)",
  "--ring": "color-mix(in oklch, var(--foreground) 40%, transparent)",
} as React.CSSProperties

const WALL: BillowGalleryItem[] = [
  {
    src: "/art/muse-phone.webp",
    alt: "A muse in a white gown reading her phone",
  },
  {
    src: "/demo/rotunda/tholos-ruin.webp",
    alt: "Ruined round temple at golden hour",
    aspect: 0.82,
  },
  { src: "/art/bust-headphones.webp", alt: "Marble bust wearing headphones" },
  {
    src: "/art/scholar-laptop.webp",
    alt: "A woman in white typing on a laptop",
  },
  {
    src: "/demo/rotunda/pantheon-oculus.webp",
    alt: "The Pantheon dome and oculus",
    aspect: 1,
  },
  {
    src: "/art/cherub-swatches.webp",
    alt: "A cherub carrying a paintbrush and colour swatches",
  },
  {
    src: "/art/laureate-laptop.webp",
    alt: "A marble athlete holding a laptop",
  },
  {
    src: "/demo/rotunda/owl-on-capital.webp",
    alt: "Little owl on an Ionic capital",
    aspect: 0.8,
  },
  {
    src: "/art/statue-tablet.webp",
    alt: "A seated statue drawing on a tablet",
  },
]

const unsplash = (id: string, width: number) =>
  `https://images.unsplash.com/photo-${id}?w=${width}&q=80&auto=format&fit=crop`

const photo = (id: string, alt: string, caption: string): ContactSheetPhoto => ({
  src: unsplash(id, 1800),
  thumb: unsplash(id, 240),
  alt,
  caption,
})

const PHOTOS: ContactSheetPhoto[] = [
  photo("1506905925346-21bda4d32df4", "Snow peaks above a sea of cloud at sunset", "Above the cloud line, last light"),
  photo("1501785888041-af3ef285b470", "A rowing boat on a turquoise alpine lake", "Lake, late morning"),
  photo("1470071459604-3b5ec3a7fe05", "Low cloud rolling over a green valley ridge", "Valley under cloud"),
  photo("1486406146926-c627a92ad1ab", "Glass towers seen from street level", "Towers, looking up"),
  photo("1500530855697-b586d89ba3ee", "A desert road between red rock walls", "Desert road"),
  photo("1519681393784-d120267933ba", "The Milky Way over snowy peaks", "Night sky, long exposure"),
]

function Tile({
  name,
  title,
  look,
  index,
  className,
  stageClassName,
  children,
}: {
  /** Registry name, for the docs link. */
  name: string
  title: string
  look: "classic" | "modern"
  /** Place in the grid, for the staggered rise. */
  index: number
  /** Grid placement. */
  className?: string
  /** Classes for the stage, the plate the component runs on. */
  stageClassName?: string
  children: React.ReactNode
}) {
  const modern = look === "modern"
  return (
    <div
      data-style={modern ? "modern" : undefined}
      className={cn(FRAME, "cc-rise flex min-w-0 flex-col p-1.5 text-foreground", className)}
      // The home page has no blue: inside the modern tiles the accent and the focus ring take the ink.
      style={modern ? { ...delay(200 + index * 70), ...NO_BLUE } : delay(200 + index * 70)}
    >
      <div
        className={cn(
          "squircle relative flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-[22px]",
          modern && "bg-background",
          stageClassName
        )}
      >
        {children}
      </div>
      <Link
        href={`/docs/${name}`}
        className="group squircle flex h-12 shrink-0 items-center justify-between gap-3 rounded-[22px] pr-2 pl-2.5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="flex min-w-0 flex-col gap-1">
          <span
            className={cn(
              "truncate leading-tight",
              modern ? "font-sans text-[14px] font-semibold tracking-[-0.015em]" : "font-serif text-[16px]"
            )}
          >
            {title}
          </span>
          <span
            className={cn(
              "font-mono text-[10px] leading-none tracking-[.08em] uppercase",
              modern ? MODERN_INK : CLASSIC_INK
            )}
          >
            {look}
          </span>
        </span>
        <HugeiconsIcon
          icon={ArrowRight01Icon}
          aria-hidden
          className="size-4 shrink-0 text-foreground/45 transition-[translate,color] duration-200 ease-out group-hover:translate-x-0.5 group-hover:text-foreground"
          strokeWidth={2}
        />
      </Link>
    </div>
  )
}

export function HeroGrid({ items, className }: { items: ItemSummary[]; className?: string }) {
  // Names come from the registry, so a renamed item is renamed here too.
  const title = (name: string, fallback: string) => items.find((i) => i.name === name)?.title ?? fallback

  return (
    // Two rows: the classic pair above, the modern pair below. Six columns, so the top row splits
    // two to one (the wall is wide, the seal is square) and the bottom row splits evenly.
    <div className={cn("grid grid-cols-2 gap-3 sm:grid-cols-6", className)}>
      <Tile
        name="billow-gallery"
        title={title("billow-gallery", "Billow Gallery")}
        look="classic"
        index={0}
        className="col-span-2 sm:col-span-4"
        stageClassName="min-h-52 bg-[#e9e4d8] dark:bg-[#1b1e23]"
      >
        <div className="absolute inset-0">
          <HeroWall items={WALL} />
        </div>
      </Tile>

      <Tile
        name="wax-seal"
        title={title("wax-seal", "Wax Seal")}
        look="classic"
        index={1}
        className="sm:col-span-2"
        stageClassName="min-h-36 bg-[#f4f1ea] py-4 dark:bg-[#1c1916]"
      >
        {/* Starts stamped, so the tile shows wax: a click breaks it and a hold seals it again. */}
        <WaxSeal size={72} defaultSealed resetOnClick>
          <span className="font-serif text-[1.45em]">C</span>
        </WaxSeal>
      </Tile>

      <Tile
        name="mailpick"
        title={title("mailpick", "Mailpick")}
        look="modern"
        index={2}
        className="sm:col-span-3"
        stageClassName="min-h-36 flex-col gap-2.5 bg-[#efeeea] px-3 py-5 dark:bg-[#1f1f21]"
      >
        <MailpickProvider>
          <p className="text-[12px] text-muted-foreground">hello@example.com</p>
          <MailpickLink
            to="hello@example.com"
            subject="New project"
            className="squircle inline-flex h-10 items-center rounded-[14px] bg-foreground px-4 text-[14px] font-semibold tracking-[-0.01em] whitespace-nowrap text-background outline-none transition-[scale,background-color] duration-150 ease-out hover:bg-foreground/85 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.97]"
          >
            Email the studio
          </MailpickLink>
        </MailpickProvider>
      </Tile>

      <Tile
        name="contact-sheet"
        title={title("contact-sheet", "Contact Sheet")}
        look="modern"
        index={3}
        className="col-span-2 sm:col-span-3"
        // The thumbnails take the frame's small corner here; the component itself ships them rounder.
        stageClassName="min-h-36 p-3 [&_[data-slot=contact-sheet]_button]:squircle [&_[data-slot=contact-sheet]_button]:rounded-[22px]"
      >
        <ContactSheet photos={PHOTOS} label="Field trip" columns={3} frameNumbers={false} />
      </Tile>
    </div>
  )
}
