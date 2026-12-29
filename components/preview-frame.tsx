"use client"

import * as React from "react"
import { FullScreenIcon, MinimizeScreenIcon, SlidersHorizontalIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

/**
 * The stage a live preview sits on. It can fill the screen and put the demo's settings away.
 * DemoPanel, DemoStage and DemoControls read both states from here through `group/preview`.
 */
export function PreviewFrame({ children }: { children: React.ReactNode }) {
  const [full, setFull] = React.useState(false)
  const [settings, setSettings] = React.useState(true)
  // Holds the frame's place on the page while it's away filling the screen.
  const [height, setHeight] = React.useState<number>()
  const frame = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const el = frame.current
    if (!full || !el) return
    const root = document.documentElement

    const overflow = root.style.overflow
    root.style.overflow = "hidden"

    // Keeps Tab and screen readers in the frame. Menus a demo opens later are added outside this, so they still work.
    const quiet: Element[] = []
    for (let node: Element = el; node !== document.body && node.parentElement; node = node.parentElement) {
      for (const sibling of node.parentElement.children) {
        if (sibling === node || sibling.hasAttribute("inert")) continue
        sibling.setAttribute("inert", "")
        quiet.push(sibling)
      }
    }

    // A menu that closes on Escape prevents the default, so it doesn't close the frame too.
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) setFull(false)
    }
    // In real full screen the browser keeps Escape for itself and only says that it left.
    const onChange = () => {
      if (!document.fullscreenElement) setFull(false)
    }
    document.addEventListener("keydown", onKey)
    document.addEventListener("fullscreenchange", onChange)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("fullscreenchange", onChange)
      quiet.forEach((node) => node.removeAttribute("inert"))
      root.style.overflow = overflow
      if (document.fullscreenElement === root) void document.exitFullscreen().catch(() => {})
    }
  }, [full])

  const toggleFull = () => {
    if (full) return setFull(false)
    setHeight(frame.current?.offsetHeight)
    setFull(true)
    // The whole page goes full screen, not the frame, so menus and tooltips mounted on <body> stay visible.
    // iPhones don't allow it. There the frame fills the window instead.
    void document.documentElement.requestFullscreen?.().catch(() => {})
  }

  return (
    <div style={full ? { height } : undefined}>
      {/* The dark stage is see-through, so the page needs covering. */}
      {full && <div aria-hidden className="fixed inset-0 z-50 bg-background" />}
      <div
        ref={frame}
        data-preview
        data-full={full || undefined}
        data-settings={settings ? "shown" : "hidden"}
        {...(full && { role: "dialog", "aria-modal": true, "aria-label": "Full screen preview" })}
        className={cn(
          "group/preview grid place-items-center px-4 pt-16 pb-4 classic:paper-grain modern:soft-well sm:px-8 sm:pb-8",
          full
            ? "fixed inset-0 z-50 overflow-x-hidden overflow-y-auto overscroll-contain"
            : "squircle relative min-h-96 rounded-[32px] border modern:border-transparent"
        )}
      >
        <div className={cn("top-4 right-4 z-10 flex gap-1", full ? "fixed" : "absolute")}>
          <Button type="button" variant="ghost" size="sm" onClick={() => setSettings((s) => !s)}>
            <HugeiconsIcon icon={SlidersHorizontalIcon} strokeWidth={2} />
            {settings ? "Hide settings" : "Show settings"}
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={toggleFull}>
            <HugeiconsIcon icon={full ? MinimizeScreenIcon : FullScreenIcon} strokeWidth={2} />
            {full ? "Exit full screen" : "Full screen"}
          </Button>
        </div>
        {children}
      </div>
    </div>
  )
}
