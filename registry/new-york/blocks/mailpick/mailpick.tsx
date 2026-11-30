"use client"

import * as React from "react"
import { createMenuController, Menu, MenuContent, MenuItem, MenuSeparator } from "@ui-sdk/react/menu"
import { CheckIcon, CopyIcon, MailIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import {
  defaultProviderIds,
  resolveProviders,
  type Provider,
  type ProviderId,
} from "@/registry/new-york/lib/mailpick-providers"
import {
  buildMailto,
  isMailto,
  parseMailto,
  type MailtoParts,
  type ParsedMailto,
} from "@/registry/new-york/lib/parse-mailto"

const STORAGE_KEY = "mailpick:last"
const COPIED_FOR = 900

type Payload = { href: string; mail: ParsedMailto }

export type MailpickSelectEvent = {
  /** The id of the option picked, like `"gmail"` or `"copy"`. */
  provider: string
  mail: ParsedMailto
  /** The mailto link the menu was opened with. */
  href: string
}

type MailpickApi = {
  /** Opens the menu for a mailto link or its parts, beside `anchor`, or near the top of the window without one. */
  open: (mailto: string | MailtoParts, anchor?: HTMLElement | null) => void
  close: () => void
  parseMailto: typeof parseMailto
}

const MailpickContext = React.createContext<MailpickApi | null>(null)

type MailpickProviderProps = {
  children?: React.ReactNode
  /** Which choices show, in order. Ids of the built-in ones, or your own. */
  providers?: readonly (ProviderId | Provider)[]
  /** The small label above the address. */
  title?: string
  /** Catch plain mailto links under the provider. With `false`, only `MailpickLink` and `open()` show the menu. */
  intercept?: boolean
  /** On touch screens, let the phone's mail app open, or show the menu as a bottom sheet anyway. */
  mobile?: "native" | "menu"
  /** Focus the visitor's last pick and tag it "Last used". Kept in localStorage only. */
  rememberLast?: boolean
  /** Fires when someone picks an option. For analytics. */
  onSelect?: (event: MailpickSelectEvent) => void
  side?: "top" | "bottom"
  align?: "start" | "center" | "end"
  /** Classes for the menu itself. */
  className?: string
}

function readLast() {
  try {
    return window.localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

function writeLast(id: string) {
  try {
    window.localStorage.setItem(STORAGE_KEY, id)
  } catch {}
}

function isTouch() {
  return typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches
}

/** The old way, for when the clipboard API is missing or refused. */
function copyWithTextarea(text: string) {
  const area = document.createElement("textarea")
  area.value = text
  area.setAttribute("readonly", "")
  area.style.cssText = "position:fixed;top:0;left:0;opacity:0"
  document.body.appendChild(area)
  area.select()
  let copied = false
  try {
    copied = document.execCommand("copy")
  } catch {}
  area.remove()
  if (!copied) throw new Error("Copy failed")
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    copyWithTextarea(text)
  }
}

/** The closest link the click came through, unless it came from inside the menu. */
function linkFrom(event: MouseEvent) {
  const path = event.composedPath().filter((node): node is Element => node instanceof Element)
  if (path.some((node) => node.hasAttribute("data-mailpick-menu"))) return null
  return (path.find((node) => node.tagName === "A") as HTMLAnchorElement | undefined) ?? null
}

/**
 * Turns every mailto link under it into a small menu: Gmail, Outlook, Yahoo Mail, the default mail app,
 * or copy the address. Wrap the app once; existing links don't change.
 */
function MailpickProvider({
  children,
  providers = defaultProviderIds,
  title = "Send with",
  intercept = true,
  mobile = "native",
  rememberLast = true,
  onSelect,
  side = "bottom",
  align = "start",
  className,
}: MailpickProviderProps) {
  const [menu] = React.useState(() => createMenuController<Payload>())
  const [last, setLast] = React.useState<string | null>(null)
  const [copy, setCopy] = React.useState<"idle" | "copied" | "failed">("idle")
  const [centered, setCentered] = React.useState(false)
  const anchorRef = React.useRef<HTMLElement | null>(null)
  const contentRef = React.useRef<HTMLDivElement>(null)
  const copyTimer = React.useRef<number | undefined>(undefined)

  const settings = React.useRef({ intercept, mobile, rememberLast, onSelect })
  React.useEffect(() => {
    settings.current = { intercept, mobile, rememberLast, onSelect }
  })

  const open = React.useCallback<MailpickApi["open"]>(
    (mailto, anchor) => {
      const href = typeof mailto === "string" ? mailto.trim() : buildMailto(mailto)
      const remembered = settings.current.rememberLast ? readLast() : null
      window.clearTimeout(copyTimer.current)
      anchorRef.current = anchor ?? null
      setLast(remembered)
      setCopy("idle")
      setCentered(!anchor)
      void menu.open({
        payload: { href, mail: parseMailto(href) },
        anchor: anchor ?? { x: window.innerWidth / 2, y: window.innerHeight * 0.2 },
        // With a last pick, focus it ourselves once it mounts; it may be hidden now, so fall back to the first.
        focus: remembered ? "none" : "first",
      })
      if (!remembered) return
      let frames = 0
      const focusLast = () => {
        const content = contentRef.current
        if (!content && frames++ < 10) return void requestAnimationFrame(focusLast)
        const item =
          content?.querySelector<HTMLElement>(`[data-provider="${CSS.escape(remembered)}"]`) ??
          content?.querySelector<HTMLElement>("[data-provider]")
        item?.focus({ preventScroll: true })
      }
      requestAnimationFrame(focusLast)
    },
    [menu]
  )

  const close = React.useCallback(() => {
    menu.close()
  }, [menu])

  React.useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link = linkFrom(event)
      const href = link?.getAttribute("href")
      if (!link || !isMailto(href)) return
      if (link.closest('[data-mailpick="off"]')) return
      if (!settings.current.intercept && !link.hasAttribute("data-mailpick-link")) return
      if (settings.current.mobile === "native" && isTouch()) return
      // Also stops the empty tab a target="_blank" mailto link leaves behind.
      event.preventDefault()
      open(href, link)
    }
    const onNavigate = () => menu.close()
    document.addEventListener("click", onClick)
    window.addEventListener("popstate", onNavigate)
    window.addEventListener("hashchange", onNavigate)
    return () => {
      document.removeEventListener("click", onClick)
      window.removeEventListener("popstate", onNavigate)
      window.removeEventListener("hashchange", onNavigate)
      window.clearTimeout(copyTimer.current)
    }
  }, [menu, open])

  const api = React.useMemo<MailpickApi>(() => ({ open, close, parseMailto }), [open, close])
  const options = React.useMemo(() => resolveProviders(providers), [providers])

  const choose = (id: string, payload: Payload) => {
    const { rememberLast, onSelect } = settings.current
    if (rememberLast && id !== "copy") writeLast(id)
    onSelect?.({ provider: id, mail: payload.mail, href: payload.href })
  }

  const copyAddress = (payload: Payload) => {
    choose("copy", payload)
    copyText(payload.mail.to.join(", ")).then(
      () => {
        setCopy("copied")
        copyTimer.current = window.setTimeout(() => menu.close(), COPIED_FOR)
      },
      () => setCopy("failed")
    )
  }

  return (
    <MailpickContext.Provider value={api}>
      {children}
      <span aria-live="polite" className="sr-only">
        {copy === "copied" ? "Copied" : ""}
      </span>
      <Menu
        controller={menu}
        presentation={mobile === "menu" ? "auto" : "popover"}
        onOpenChange={(isOpen) => {
          if (!isOpen) window.clearTimeout(copyTimer.current)
        }}
      >
        <MenuContent<Payload>
          ref={contentRef}
          data-mailpick-menu=""
          side={side}
          align={centered ? "center" : align}
          sideOffset={8}
          collisionPadding={8}
          finalFocus={() => anchorRef.current}
          className={cn(
            "w-64 max-w-[calc(100vw-16px)] rounded-[var(--radius)] border bg-popover p-1.5 text-popover-foreground shadow-lg outline-none",
            "origin-(--transform-origin) transition-[opacity,scale] duration-150 ease-out",
            "data-starting-style:scale-[0.97] data-starting-style:opacity-0",
            "data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-ending-style:duration-100",
            "motion-reduce:transition-none",
            "data-[presentation=sheet]:w-full data-[presentation=sheet]:max-w-none data-[presentation=sheet]:rounded-b-none data-[presentation=sheet]:p-2 data-[presentation=sheet]:pb-[max(0.75rem,env(safe-area-inset-bottom))]",
            className
          )}
          render={(props, state) => {
            const payload = state.payload
            const addresses = payload?.mail.to.join(", ") || "New message"
            return (
              <div {...props} aria-label={`${title} ${addresses}`}>
                {payload && (
                  <MailpickMenu
                    title={title}
                    addresses={addresses}
                    payload={payload}
                    options={options}
                    last={last}
                    copy={copy}
                    onChoose={choose}
                    onCopy={copyAddress}
                  />
                )}
              </div>
            )
          }}
        />
      </Menu>
    </MailpickContext.Provider>
  )
}

type MailpickMenuProps = {
  title: string
  addresses: string
  payload: Payload
  options: Provider[]
  last: string | null
  copy: "idle" | "copied" | "failed"
  onChoose: (id: string, payload: Payload) => void
  onCopy: (payload: Payload) => void
}

function MailpickMenu({ title, addresses, payload, options, last, copy, onChoose, onCopy }: MailpickMenuProps) {
  const web = options.filter((option) => (option.kind ?? "web") === "web" && option.href)
  const local = options.filter((option) => option.kind === "app" || (option.kind === "copy" && payload.mail.to.length))

  const row = (option: Provider, content: React.ReactNode) => ({
    "data-provider": option.id,
    label: option.label,
    className: itemClass,
    children: (
      <>
        {content}
        {option.id === last && <span className="shrink-0 text-xs text-muted-foreground">Last used</span>}
      </>
    ),
  })

  return (
    <>
      <div aria-hidden className="flex flex-col gap-0.5 px-2 pt-1.5 pb-2">
        <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{title}</span>
        <span title={addresses} className="truncate font-mono text-sm">
          {addresses}
        </span>
      </div>

      {web.map((option) => (
        <MenuItem
          key={option.id}
          {...row(option, <Label option={option} extra=", opens in new tab" />)}
          render={<a href={option.href!(payload.mail)} target="_blank" rel="noopener noreferrer" />}
          onSelect={() => onChoose(option.id, payload)}
        />
      ))}

      {web.length > 0 && local.length > 0 && <MenuSeparator className="-mx-1.5 my-1.5 h-px bg-border" />}

      {local.map((option) =>
        option.kind === "app" ? (
          <MenuItem
            key={option.id}
            {...row(option, <Label option={option} icon={<MailIcon />} />)}
            render={<a href={payload.href} />}
            onSelect={() => onChoose(option.id, payload)}
          />
        ) : (
          <MenuItem
            key={option.id}
            {...row(
              option,
              copy === "failed" ? (
                <>
                  <Mark icon={<CopyIcon />} />
                  <span className="min-w-0 flex-1 cursor-text font-mono text-sm break-all select-all">
                    {payload.mail.to.join(", ")}
                  </span>
                </>
              ) : (
                <Label
                  option={copy === "copied" ? { ...option, label: "Copied" } : option}
                  icon={copy === "copied" ? <CheckIcon /> : <CopyIcon />}
                  done={copy === "copied"}
                />
              )
            )}
            closeOnSelect={false}
            onSelect={(event) => {
              event.preventDefault()
              if (copy === "idle") onCopy(payload)
            }}
          />
        )
      )}
    </>
  )
}

const itemClass = cn(
  "flex min-h-9 w-full cursor-pointer items-center gap-2.5 rounded-md px-2 py-1 text-left text-sm outline-none select-none",
  "data-highlighted:bg-accent data-highlighted:text-accent-foreground",
  "focus-visible:ring-2 focus-visible:ring-ring",
  "pointer-coarse:min-h-11"
)

function Mark({ icon, text, done }: { icon?: React.ReactNode; text?: string; done?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-[26px] shrink-0 place-items-center rounded-[7px] text-[13px] font-semibold [&_svg]:size-[15px]",
        "transition-colors duration-150 ease-out",
        done ? "bg-primary text-primary-foreground" : "bg-muted text-primary"
      )}
    >
      {icon ?? text}
    </span>
  )
}

function Label({
  option,
  icon,
  extra,
  done,
}: {
  option: Provider
  icon?: React.ReactNode
  /** Said to screen readers only. */
  extra?: string
  done?: boolean
}) {
  return (
    <>
      <Mark icon={icon} text={option.mark ?? option.label.charAt(0)} done={done} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate">
          {option.label}
          {extra && <span className="sr-only">{extra}</span>}
        </span>
        {option.hint && <span className="truncate text-xs text-muted-foreground">{option.hint}</span>}
      </span>
    </>
  )
}

type MailpickLinkProps = Omit<React.ComponentProps<"a">, "href"> &
  MailtoParts & {
    /** A ready mailto link. Wins over the parts. */
    href?: string
  }

/**
 * A real `<a href="mailto:…">` built from its parts, so it still works with JavaScript off. It opens the
 * menu even when the provider's `intercept` is off. Wrap it in `<Button asChild>` to look like a button.
 */
function MailpickLink({ to, cc, bcc, subject, body, href, ...props }: MailpickLinkProps) {
  return (
    <a
      data-slot="mailpick-link"
      data-mailpick-link=""
      href={href ?? buildMailto({ to, cc, bcc, subject, body })}
      {...props}
    />
  )
}

/** Without a provider, `open()` falls back to the plain mailto link. */
const fallback: MailpickApi = {
  open: (mailto) => {
    window.location.href = typeof mailto === "string" ? mailto : buildMailto(mailto)
  },
  close: () => {},
  parseMailto,
}

/** Opens and closes the menu from code, like a "Talk to sales" button. */
function useMailpick(): MailpickApi {
  return React.useContext(MailpickContext) ?? fallback
}

export { MailpickLink, MailpickProvider, useMailpick, buildMailto, parseMailto }
export type { MailpickProviderProps, MailpickLinkProps, MailtoParts, ParsedMailto, Provider, ProviderId }
