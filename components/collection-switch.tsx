"use client"

import * as React from "react"

import type { ItemSummary } from "@/lib/registry"
import { cn } from "@/lib/utils"

/* Which collection of components the docs show: Modern or Classic. One theme for the whole site;
   this only filters the list. The choice is shared by the sidebar and the docs index, remembered
   in localStorage, and set by a /docs#modern or /docs#classic link. Components with no collection
   (the two carousels) show under both. */

export type Collection = "modern" | "classic"

const KEY = "creative-ui:collection"
const EVENT = "creative-ui:collection"
const DEFAULT: Collection = "modern"

const OPTIONS: { value: Collection; label: string }[] = [
  { value: "modern", label: "Modern" },
  { value: "classic", label: "Classic" },
]

function read(): Collection {
  try {
    const stored = window.localStorage.getItem(KEY)
    return stored === "classic" || stored === "modern" ? stored : DEFAULT
  } catch {
    return DEFAULT
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange)
  window.addEventListener("storage", onChange)
  return () => {
    window.removeEventListener(EVENT, onChange)
    window.removeEventListener("storage", onChange)
  }
}

export function setCollection(value: Collection) {
  try {
    window.localStorage.setItem(KEY, value)
  } catch {
    // Private mode or blocked storage: the switch still works for this page.
  }
  window.dispatchEvent(new Event(EVENT))
}

/** The chosen collection. The server and the first client render use the default, so it hydrates cleanly. */
export function useCollection(): Collection {
  return React.useSyncExternalStore(subscribe, read, () => DEFAULT)
}

/** Components in the chosen collection, plus the ones that belong to both. */
export function inCollection(item: Pick<ItemSummary, "look">, collection: Collection) {
  return item.look === null || item.look === collection
}

/** A /docs#modern or /docs#classic link picks that collection when the page opens. */
export function useCollectionFromHash() {
  React.useEffect(() => {
    const apply = () => {
      const hash = window.location.hash.slice(1)
      if (hash === "modern" || hash === "classic") setCollection(hash)
    }
    apply()
    window.addEventListener("hashchange", apply)
    return () => window.removeEventListener("hashchange", apply)
  }, [])
}

/** The Modern | Classic switch: two flat segments, the chosen one filled. */
export function CollectionSwitch({ className }: { className?: string }) {
  const value = useCollection()
  return (
    <div
      role="radiogroup"
      aria-label="Collection"
      className={cn("squircle inline-flex h-7 items-center rounded-[14px] border p-0.5 text-xs", className)}
    >
      {OPTIONS.map((o) => {
        const on = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => setCollection(o.value)}
            className={cn(
              "squircle h-full rounded-[9px] px-2.5 font-medium outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring",
              on ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}
