import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"

import { SITE_URL, type ItemSummary } from "@/lib/registry"
import type { UiStyle } from "@/lib/ui-style"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { delay } from "@/components/home-primitives"
import { HeroGrid } from "@/components/hero/hero-grid"
import { McpConnect } from "@/components/hero/mcp-connect"
import { CARD } from "@/components/home/soft"
import { GoldLeaf } from "@/registry/new-york/blocks/gold-leaf/gold-leaf"
import { GrainOverlay } from "@/registry/new-york/blocks/grain-overlay/grain-overlay"

/* Hero. It sells creative-ui as a taste maker for AI tools, not only a component library: the
   headline, one line, the two ways in and the MCP server on the left; on the right a grid of registry
   components, all of them running, classic above and modern below. Both columns stay inside
   the header's column, so the hero's edges line up with the logo and the theme switch.
   The home page is always the classic look. */

const KEY =
  "soft-key inline-flex h-11 items-center gap-2 rounded-full pr-4 pl-5 text-foreground outline-none transition-transform duration-150 ease-out focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]"

export function Hero({ items }: { items: ItemSummary[]; style: UiStyle }) {
  const mcp = `${SITE_URL}/mcp`

  return (
    // One screen with the sticky header above it (h-14 plus its 1px border). A minimum, so a short
    // screen grows the hero instead of clipping it.
    <section className="relative isolate flex min-h-[calc(100dvh-57px)] flex-col overflow-hidden border-b bg-paper">
      <GrainOverlay opacity={0.14} className="-z-10" />

      <div className="mx-auto flex w-full max-w-5xl flex-1 items-center px-4 py-10 sm:px-8 sm:py-12">
        <div className="grid w-full gap-x-10 gap-y-10 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] xl:items-center">
          <div className="min-w-0">
            {/* Three weights carry it: quiet words in thin, the words that matter in semibold, and
                "classical" in the serif's regular. Each collection is marked in its own way: modern
                with a blue underline, classical laid in gold by the registry's Gold Leaf. */}
            <h1 className="cc-rise font-sans text-[clamp(2.25rem,7vw,4rem)] leading-[0.98] font-thin tracking-[-0.045em] text-balance text-foreground/75 xl:text-[2.75rem] xl:leading-[1.02]">
              <span className="font-semibold text-foreground">Taste</span> for your{" "}
              <span className="font-semibold whitespace-nowrap text-foreground">AI tools:</span>{" "}
              <span className="whitespace-nowrap">
                <span className="font-semibold text-foreground underline decoration-[oklch(0.68_0.16_264)] decoration-[0.055em] underline-offset-[0.16em]">
                  modern
                </span>{" "}
                and{" "}
                <GoldLeaf
                  lay
                  leafSize={40}
                  cracks={0.25}
                  className="font-serif text-[1.04em] font-normal tracking-[-0.03em]"
                >
                  classical
                </GoldLeaf>
                .
              </span>
            </h1>
            {/* em, not ch: a ch width follows the font's "0", so it resized (a layout shift) when Geist loaded. */}
            <p className="cc-rise mt-5 max-w-[32em] leading-[1.5] text-pretty text-muted-foreground" style={delay(120)}>
              Components, Claude skills and an MCP server by Krutik Raut. They teach Claude, ChatGPT and Cursor a look,
              then hand over the parts to build it.
            </p>
            {/* One way into each collection: a raised key for modern, a plain outline button for
                classic. Full navigations on purpose: a <Link> would prefetch, and the middleware would
                switch the look on the prefetch. */}
            <div className="cc-rise mt-6 flex flex-wrap items-center gap-2.5" style={delay(180)}>
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a
                href="/docs?style=modern"
                className={cn(KEY, "font-sans text-[15px] font-semibold tracking-[-0.015em]")}
              >
                Browse modern
                <HugeiconsIcon icon={ArrowRight01Icon} className="size-4 opacity-60" strokeWidth={2} />
              </a>
              <Button
                asChild
                variant="outline"
                className="h-11 rounded-full pr-4 pl-5 font-sans text-[15px] font-semibold tracking-[-0.015em] has-[>svg]:pr-4 has-[>svg]:pl-5"
              >
                {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
                <a href="/docs?style=classic">
                  Browse classic
                  <HugeiconsIcon icon={ArrowRight01Icon} className="size-4 opacity-60" strokeWidth={2} />
                </a>
              </Button>
            </div>

            {/* The MCP server, in the same soft card as the tiles. */}
            <div
              id="mcp"
              className={cn(CARD, "cc-rise mt-7 scroll-mt-24 rounded-[22px] p-1.5 font-sans")}
              style={delay(240)}
            >
              <McpConnect url={mcp} />
            </div>
          </div>

          <HeroGrid items={items} />
        </div>
      </div>
    </section>
  )
}
