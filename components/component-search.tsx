"use client"

import * as React from "react"
import Link from "next/link"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"
import {
  AiMagicIcon,
  CommandLineIcon,
  FavouriteIcon,
  Home01Icon,
  McpServerIcon,
  PuzzleIcon,
  Search01Icon,
} from "@hugeicons/core-free-icons"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandItemIcon,
  CommandItemText,
  CommandList,
} from "@ui-sdk/react/command"
import { Dialog, DialogBackdrop, DialogContent, DialogShortcut, DialogTitle, DialogTrigger } from "@ui-sdk/react/dialog"

import type { ItemSummary } from "@/lib/registry"
import { cn } from "@/lib/utils"

export type SearchEntry = Pick<ItemSummary, "name" | "title" | "description" | "kind" | "isNew">

const PAGES: { href: string; label: string; icon: IconSvgElement; keywords: string[] }[] = [
  { href: "/docs", label: "Introduction", icon: Home01Icon, keywords: ["docs", "start"] },
  { href: "/docs/installation/cli", label: "Install with the CLI", icon: CommandLineIcon, keywords: ["setup", "shadcn"] },
  { href: "/docs/installation/mcp", label: "MCP Server", icon: McpServerIcon, keywords: ["ai", "agent", "claude"] },
  { href: "/skills", label: "Skills", icon: AiMagicIcon, keywords: ["claude", "agent"] },
  { href: "/sponsor", label: "Sponsor", icon: FavouriteIcon, keywords: ["support"] },
]

/* Words from the description, so "lightbox" finds Contact Sheet. Short words would match everything. */
function keywordsOf(entry: SearchEntry) {
  const words = entry.description.toLowerCase().match(/[a-z][a-z-]{3,}/g) ?? []
  return [entry.name, ...new Set(words)]
}

/**
 * The site's ⌘K / Ctrl+K search. ui-sdk's Dialog owns the shortcut, focus trap and dismissal;
 * its Command owns filtering, the highlight and the combobox ARIA. Every result is a Next Link,
 * so Enter does a client navigation and ⌘-click still opens a new tab.
 */
export function ComponentSearch({ items, className }: { items: SearchEntry[]; className?: string }) {
  const [open, setOpen] = React.useState(false)
  const components = items.filter((i) => i.kind === "component")
  const skills = items.filter((i) => i.kind === "skill")

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        shortcut="mod+k"
        aria-label="Search components"
        className={cn(
          "group inline-flex h-8 shrink-0 items-center gap-2 rounded-md text-sm text-muted-foreground outline-none",
          "transition-colors duration-150 ease-out focus-visible:ring-[3px] focus-visible:ring-ring/50",
          // A field-shaped button from sm up, an icon button below.
          "w-8 justify-center hover:bg-accent hover:text-accent-foreground",
          "sm:w-44 sm:justify-start sm:border sm:bg-muted/40 sm:pr-1.5 sm:pl-2.5 sm:hover:bg-muted xl:w-60",
          className
        )}
      >
        <HugeiconsIcon icon={Search01Icon} className="size-4 shrink-0" strokeWidth={2} />
        <span className="truncate max-sm:sr-only">
          Search<span className="hidden xl:inline"> components</span>…
        </span>
        <DialogShortcut className="pointer-events-none ml-auto hidden h-5 items-center rounded-sm border bg-background px-1.5 font-sans text-[11px] font-medium tracking-wide text-muted-foreground select-none sm:inline-flex" />
      </DialogTrigger>

      <DialogBackdrop
        className={cn(
          "fixed inset-0 bg-black/40 backdrop-blur-[2px] dark:bg-black/60",
          "transition-opacity duration-200 ease-out",
          "data-starting-style:opacity-0 data-ending-style:opacity-0 data-ending-style:duration-150"
        )}
      />
      <DialogContent
        className={cn(
          "fixed inset-x-0 top-[12vh] mx-auto my-0 h-fit w-[calc(100%-2rem)] max-w-xl p-0",
          "overflow-hidden squircle rounded-[36px] border bg-popover text-popover-foreground outline-none",
          "origin-top transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
          "data-starting-style:scale-[0.97] data-starting-style:opacity-0",
          "data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-ending-style:duration-150",
          "motion-reduce:data-starting-style:scale-100 motion-reduce:data-ending-style:scale-100"
        )}
      >
        <DialogTitle className="sr-only">Search creative-ui</DialogTitle>
        <Command onAction={() => setOpen(false)} loop>
          <div className="flex items-center gap-2.5 border-b px-4">
            <HugeiconsIcon icon={Search01Icon} className="size-4 shrink-0 text-muted-foreground" strokeWidth={2} />
            <CommandInput
              aria-label="Search components, skills and docs"
              placeholder="Search components, skills and docs…"
              className="h-12 w-full min-w-0 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground"
            />
            <kbd className="pointer-events-none hidden h-5 items-center rounded-sm border bg-muted px-1.5 font-sans text-[11px] font-medium text-muted-foreground select-none sm:inline-flex">
              Esc
            </kbd>
          </div>

          {/* Always mounted, as a live region; it only takes room while nothing matches. */}
          <CommandEmpty className="text-center text-sm text-muted-foreground data-empty:px-4 data-empty:py-10">
            {(state) => (state.empty ? <>Nothing matches “{state.query}”.</> : null)}
          </CommandEmpty>

          <CommandList className="max-h-[min(26rem,60vh)] scroll-py-2 overflow-y-auto overscroll-contain p-2 empty:hidden">
            <EntryGroup label="Components" entries={components} />
            <EntryGroup label="Skills" entries={skills} />
            <CommandGroup className="not-first:mt-2">
              <CommandGroupLabel className={groupLabel}>Pages</CommandGroupLabel>
              {PAGES.map((page) => (
                <CommandItem
                  key={page.href}
                  value={page.href}
                  label={page.label}
                  keywords={page.keywords}
                  render={<Link href={page.href} />}
                  className={itemClass}
                >
                  <CommandItemIcon className={iconClass}>
                    <HugeiconsIcon icon={page.icon} className="size-4" strokeWidth={2} />
                  </CommandItemIcon>
                  <CommandItemText className={textClass}>{page.label}</CommandItemText>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>

          <div className="flex items-center gap-4 border-t px-4 py-2 text-xs text-muted-foreground max-sm:hidden">
            <Hint keys={["↑", "↓"]}>to move</Hint>
            <Hint keys={["↵"]}>to open</Hint>
          </div>
        </Command>
      </DialogContent>
    </Dialog>
  )
}

const groupLabel = "px-2 pt-1 pb-1.5 text-xs font-medium text-muted-foreground"
const itemClass = cn(
  "flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 text-sm outline-none select-none",
  "data-highlighted:bg-accent data-highlighted:text-accent-foreground"
)
const iconClass =
  "grid size-8 shrink-0 place-items-center rounded-md border bg-background text-muted-foreground [[data-highlighted]_&]:text-foreground"
/* The matched letters stay in the text's own weight and go full strength; the rest stays muted. */
const textClass = "truncate [&_mark]:bg-transparent [&_mark]:font-semibold [&_mark]:text-foreground"

function EntryGroup({ label, entries }: { label: string; entries: SearchEntry[] }) {
  if (entries.length === 0) return null
  return (
    <CommandGroup className="not-first:mt-2">
      <CommandGroupLabel className={groupLabel}>{label}</CommandGroupLabel>
      {entries.map((entry) => (
        <CommandItem
          key={entry.name}
          value={entry.name}
          label={entry.title}
          keywords={keywordsOf(entry)}
          render={<Link href={`/docs/${entry.name}`} />}
          className={itemClass}
        >
          <CommandItemIcon className={iconClass}>
            <HugeiconsIcon icon={entry.kind === "skill" ? AiMagicIcon : PuzzleIcon} className="size-4" strokeWidth={2} />
          </CommandItemIcon>
          <span className="grid min-w-0 flex-1">
            <span className="flex min-w-0 items-center gap-2">
              <CommandItemText className={textClass}>{entry.title}</CommandItemText>
              {entry.isNew && (
                <span className="size-1.5 shrink-0 rounded-full bg-brand" title="New">
                  <span className="sr-only">New</span>
                </span>
              )}
            </span>
            {entry.description && (
              <span className="truncate text-xs text-muted-foreground">{entry.description}</span>
            )}
          </span>
        </CommandItem>
      ))}
    </CommandGroup>
  )
}

function Hint({ keys, children }: { keys: string[]; children: React.ReactNode }) {
  return (
    <span className="flex items-center gap-1.5">
      {keys.map((key) => (
        <kbd
          key={key}
          className="inline-flex h-5 min-w-5 items-center justify-center rounded-sm border bg-muted px-1 font-sans text-[11px] font-medium"
        >
          {key}
        </kbd>
      ))}
      {children}
    </span>
  )
}
