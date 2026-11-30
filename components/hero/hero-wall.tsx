"use client"

import * as React from "react"

import { BillowGallery, type BillowGalleryItem } from "@/registry/new-york/blocks/billow-gallery/billow-gallery"

/* The hero's Billow Gallery. It drags with a mouse or pen only: on a touch screen a draggable wall
   takes the finger, and this tile is full width there, so the page could not be scrolled past it.
   The wheel is off for the same reason. It still drifts on its own and pans with the arrow keys. */

const FINE_POINTER = "(pointer: fine)"

function subscribe(onChange: () => void) {
  const query = window.matchMedia(FINE_POINTER)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

export function HeroWall({ items }: { items: BillowGalleryItem[] }) {
  const finePointer = React.useSyncExternalStore(
    subscribe,
    () => window.matchMedia(FINE_POINTER).matches,
    () => false
  )

  return (
    <BillowGallery
      items={items}
      aria-label={finePointer ? "Classical artworks, a wall you can drag" : "Classical artworks"}
      columnWidth={128}
      gap={12}
      radius={16}
      perspective={900}
      drift={14}
      wheel={false}
      draggable={finePointer}
      shadowColor="#2a2118"
      className="size-full"
    />
  )
}
