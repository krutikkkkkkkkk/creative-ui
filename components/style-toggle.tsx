"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { COLLECTIONS, LIVE_UI_STYLES, UI_STYLE_COOKIE, isLiveUiStyle, isUiStyle, type UiStyle } from "@/lib/ui-style"
import { cn } from "@/lib/utils"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useSitePathname } from "@/hooks/use-site-pathname"

/* Switches the whole site between its two looks, and with them its two collections. Each option
   is named and set in its own display face (serif "Classic", tight sans "Modern"); phones show
   "Aa" in those faces to save room. A switch saves the cookie and refreshes the route, so the
   server sends the other prerendered tree (middleware rewrites by cookie) and it replaces this one
   in place, crossfaded, keeping the scroll position. If it doesn't arrive, the page reloads. A
   look that is not live yet stays in the toggle, marked as work in progress: it cannot be chosen,
   and pressing it says why. */

const FACES: Record<UiStyle, string> = {
  classic: "font-[family-name:var(--font-geist-serif-regular)] font-normal",
  modern: "font-sans font-semibold tracking-[-0.04em]",
}

const OPTIONS = (Object.keys(FACES) as UiStyle[]).map((value) => {
  const live = LIVE_UI_STYLES.includes(value)
  return {
    value,
    live,
    name: COLLECTIONS[value].label,
    label: live ? `${COLLECTIONS[value].label}: ${COLLECTIONS[value].tag}` : `${COLLECTIONS[value].label}: work in progress`,
    face: FACES[value],
  }
})

/** How long a press holds the work-in-progress note open. A tap has no hover to keep it up. */
const NOTE_MS = 2200
/** The crossfade waits this long at most; the screen is frozen while it waits. */
const FADE_WAIT_MS = 1200
/** After this, the new look is taken not to be coming and the page reloads instead. */
const GIVE_UP_MS = 6000

/** Resolves true once <html data-style> shows `value`, or false after `timeout`. */
function lookApplied(value: UiStyle, timeout: number) {
  return new Promise<boolean>((resolve) => {
    const html = document.documentElement
    if (html.dataset.style === value) return resolve(true)
    const observer = new MutationObserver(() => html.dataset.style === value && done(true))
    const timer = window.setTimeout(() => done(false), timeout)
    function done(ok: boolean) {
      observer.disconnect()
      window.clearTimeout(timer)
      resolve(ok)
    }
    observer.observe(html, { attributes: true, attributeFilter: ["data-style"] })
  })
}

export function StyleToggle({
  style,
  hideOnHome,
  className,
}: {
  style: UiStyle
  /** Hide on the landing page, which is the same in both looks, so switching there would change nothing. */
  hideOnHome?: boolean
  className?: string
}) {
  const router = useRouter()
  const pathname = useSitePathname()
  // Shown at once on press, before the server's answer re-renders the header with the new look.
  const [shown, setShown] = React.useState(style)
  const [switching, setSwitching] = React.useState(false)
  React.useEffect(() => setShown(style), [style])

  const [noteOpen, setNoteOpen] = React.useState(false)
  const heldUntil = React.useRef(0)
  const timer = React.useRef<number | undefined>(undefined)
  React.useEffect(() => () => window.clearTimeout(timer.current), [])

  function holdNote() {
    heldUntil.current = Date.now() + NOTE_MS
    setNoteOpen(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setNoteOpen(false), NOTE_MS)
  }

  // The tooltip closes itself on press; while the note is held, that close is ignored.
  function onNoteOpenChange(open: boolean) {
    if (!open && Date.now() < heldUntil.current) return
    setNoteOpen(open)
  }

  function choose(value: string) {
    if (!isUiStyle(value) || value === shown || switching) return
    if (!isLiveUiStyle(value)) return holdNote()
    document.cookie = `${UI_STYLE_COOKIE}=${value}; path=/; max-age=31536000; samesite=lax`
    setShown(value)
    setSwitching(true)

    // The router scrolls a replaced root segment into view; put the reader back where they were.
    const scrollY = window.scrollY
    const applied = lookApplied(value, GIVE_UP_MS).then((ok) => {
      if (!ok) return window.location.reload()
      window.scrollTo({ top: scrollY, behavior: "instant" })
      setSwitching(false)
      return true
    })

    // Refresh before the transition starts: a refresh started inside its callback never commits.
    router.refresh()
    const html = document.documentElement
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (calm || !document.startViewTransition) return
    html.dataset.lookSwitch = ""
    const fade = document.startViewTransition(() =>
      Promise.race([applied, new Promise((resolve) => window.setTimeout(resolve, FADE_WAIT_MS))])
    )
    // A skipped transition (another one started, or the tab was hidden) rejects `ready`; nothing to do then.
    fade.ready.catch(() => {})
    fade.finished.finally(() => delete html.dataset.lookSwitch)
  }

  if (hideOnHome && pathname === "/") return null

  return (
    <TooltipProvider delayDuration={300}>
      <ToggleGroup
        type="single"
        value={shown}
        onValueChange={choose}
        aria-label="Site look"
        aria-busy={switching || undefined}
        // A spacing other than 0 keeps the items as separate pills; at 0 the group squares them off.
        spacing={0.5}
        className={cn("h-8 rounded-full border p-0.5", className)}
      >
        {OPTIONS.map((o) => (
          <Tooltip
            key={o.value}
            open={o.live ? undefined : noteOpen}
            onOpenChange={o.live ? undefined : onNoteOpenChange}
          >
            <TooltipTrigger asChild>
              <ToggleGroupItem
                value={o.value}
                aria-label={o.label}
                aria-disabled={o.live ? undefined : true}
                onPointerDown={o.live ? undefined : holdNote}
                // Selected is styled from aria-checked: the tooltip trigger overwrites data-state.
                className={cn(
                  "relative h-full min-w-0 rounded-full px-2 text-[13px] leading-none text-muted-foreground xl:px-2.5",
                  "transition-[color,background-color] duration-150 ease-out",
                  "hover:bg-transparent hover:text-foreground",
                  "aria-checked:bg-foreground aria-checked:text-background aria-checked:hover:bg-foreground aria-checked:hover:text-background",
                  // A 44px-tall hit area around a 26px pill, so it's easy to tap without looking bigger.
                  "after:absolute after:-inset-x-px after:-inset-y-[9px] after:content-['']",
                  o.face,
                  !o.live && "cursor-not-allowed gap-1 text-muted-foreground/55 hover:text-muted-foreground/55"
                )}
              >
                {/* Words only where the docs header has room beside the sidebar. */}
                <span className="xl:hidden">Aa</span>
                <span className="max-xl:hidden">{o.name}</span>
                {!o.live && (
                  <span
                    aria-hidden
                    className="hidden font-mono text-[9px] font-medium tracking-[.08em] text-muted-foreground uppercase lg:inline"
                  >
                    WIP
                  </span>
                )}
              </ToggleGroupItem>
            </TooltipTrigger>
            <TooltipContent side="bottom">{o.label}</TooltipContent>
          </Tooltip>
        ))}
      </ToggleGroup>
    </TooltipProvider>
  )
}
