"use client"

import type { ItemSummary } from "@/lib/registry"
import { inCollection, useCollection, useCollectionFromHash } from "@/components/collection-switch"
import { ItemGrid } from "@/components/item-card"

/* The docs index's component list, filtered by the Modern | Classic switch in the header. The empty anchors let
   /docs#modern and /docs#classic land here; the hash also picks the collection. */
export function DocsComponents({ items }: { items: ItemSummary[] }) {
  useCollectionFromHash()
  const collection = useCollection()
  const shown = items.filter((i) => inCollection(i, collection))

  return (
    <section id="components" className="mt-14 scroll-mt-24 sm:mt-16">
      <span id="modern" aria-hidden className="block scroll-mt-24" />
      <span id="classic" aria-hidden className="block scroll-mt-24" />
      <div className="mb-6 flex items-center justify-between gap-4 border-b pb-3">
        <h2 className="font-serif text-2xl tracking-tight">Components</h2>
        <span className="font-mono text-xs text-muted-foreground tabular-nums">{shown.length}</span>
      </div>
      <ItemGrid items={shown} />
    </section>
  )
}
