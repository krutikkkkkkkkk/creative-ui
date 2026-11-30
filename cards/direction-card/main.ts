import { App } from "@modelcontextprotocol/ext-apps"

// Type-only: erased at build, so zod never ships in the card.
import type { Direction } from "../../lib/mcp/schemas"

/* The Direction card. The host hands it the tool's arguments as soon as the model finishes them
   (toolinput) and then the validated result (toolresult); both render the same way, and only the
   first render animates. Everything from the model goes in as text, never as HTML. */

const SITE_URL = "https://ui.krutikraut.com"
const MODE_LABELS = { classic: "Artistic", modern: "Modern" } as const
const COPIED_FOR_MS = 1200

const root = document.getElementById("root")!
const html = document.documentElement
let hasRendered = false

const app = new App({ name: "creative-ui direction card", version: "0.1.0" })

app.addEventListener("toolinput", (params) => {
  const direction = asDirection(params.arguments)
  if (direction) render(direction)
})

app.addEventListener("toolresult", (params) => {
  if (params.isError) {
    const message = params.content?.find((c) => c.type === "text")?.text
    return showStatus(message ?? "The direction could not be shown.", true)
  }
  const direction = asDirection(params.structuredContent)
  if (direction) render(direction)
})

app.addEventListener("hostcontextchanged", (params) => applyTheme(params.theme))

app
  .connect()
  .then(() => applyTheme(app.getHostContext()?.theme))
  .catch((error) => {
    console.error("[direction-card] connect failed", error)
    showStatus("This card needs an MCP Apps host, such as Claude or ChatGPT.", true)
  })

function applyTheme(theme: string | undefined) {
  if (theme === "light" || theme === "dark") html.dataset.theme = theme
}

function showStatus(message: string, isError = false) {
  root.replaceChildren(h("p", { class: isError ? "status error" : "status" }, message))
}

/* ---------- Data ---------- */

/** Tool input arrives before validation, so check the parts the card relies on. */
function asDirection(value: unknown): Direction | null {
  if (!value || typeof value !== "object") return null
  const d = value as Partial<Direction>
  if (typeof d.name !== "string" || !Array.isArray(d.palette) || !d.type) return null
  return {
    mode: d.mode === "modern" ? "modern" : "classic",
    name: d.name,
    idea: d.idea ?? "",
    palette: d.palette.filter((c) => c && /^#[0-9a-f]{6}$/i.test(c.hex ?? "")),
    type: { display: d.type.display ?? "", text: d.type.text ?? "", note: d.type.note ?? "" },
    layout: list(d.layout),
    imagery: d.imagery ?? "",
    do: list(d.do),
    dont: list(d.dont),
    components: list(d.components),
  }
}

function list(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string" && v.length > 0) : []
}

/* ---------- Render ---------- */

function render(d: Direction) {
  const animate = !hasRendered
  hasRendered = true
  let step = 0
  // Each top-level block gets the next stagger index on the first render only.
  const enter = <T extends HTMLElement>(el: T) => {
    if (animate) {
      el.classList.add("enter")
      el.style.setProperty("--i", String(step++))
    }
    return el
  }

  html.dataset.mode = d.mode
  const display = familyOf(d.type.display)
  const text = familyOf(d.type.text)
  html.style.setProperty("--display", cssString(display))
  html.style.setProperty("--text", cssString(text))

  const displayLabel = h("div", { class: "font-label" }, `Display · ${display}`)
  const textLabel = h("div", { class: "font-label" }, `Text · ${text}`)
  loadFont(display, displayLabel)
  if (text !== display) loadFont(text, textLabel)

  const blocks: HTMLElement[] = [
    enter(
      h(
        "header",
        {},
        h("p", { class: "eyebrow" }, "creative-ui · ", h("b", {}, MODE_LABELS[d.mode]), " direction"),
        h("h1", {}, d.name),
        d.idea ? h("p", { class: "idea" }, d.idea) : null,
      ),
    ),
    enter(paletteSection(d)),
    enter(
      h(
        "section",
        {},
        sectionHead("Type"),
        h(
          "div",
          { class: "specimen" },
          h("div", {}, h("div", { class: "specimen-display", "aria-hidden": "true" }, "Aa"), displayLabel),
          h("div", {}, h("p", { class: "specimen-text" }, d.idea || d.name), textLabel),
        ),
        d.type.note ? h("p", { class: "type-note" }, d.type.note) : null,
      ),
    ),
  ]

  if (d.layout.length || d.imagery) {
    blocks.push(
      enter(
        h(
          "section",
          {},
          h(
            "div",
            { class: "columns" },
            d.layout.length ? h("div", {}, sectionHead("Layout"), bullets(d.layout)) : null,
            d.imagery ? h("div", {}, sectionHead("Imagery"), h("p", { class: "imagery" }, d.imagery)) : null,
          ),
        ),
      ),
    )
  }

  if (d.do.length || d.dont.length) {
    blocks.push(
      enter(
        h(
          "section",
          {},
          h(
            "div",
            { class: "columns" },
            d.do.length ? h("div", { class: "do" }, sectionHead("Do"), bullets(d.do)) : null,
            d.dont.length ? h("div", { class: "dont" }, sectionHead("Don't"), bullets(d.dont)) : null,
          ),
        ),
      ),
    )
  }

  if (d.components?.length) {
    blocks.push(
      enter(
        h(
          "section",
          {},
          sectionHead("Components that fit"),
          h(
            "div",
            { class: "components" },
            ...d.components.map((name) =>
              link(`${SITE_URL}/docs/${name}`, { class: "component" }, titleOf(name), h("span", {}, "↗")),
            ),
          ),
        ),
      ),
    )
  }

  blocks.push(enter(h("footer", {}, "Directed with ", link(SITE_URL, {}, "creative-ui"))))
  root.replaceChildren(...blocks)
}

function paletteSection(d: Direction) {
  const copyAll = h("button", { class: "text-button", type: "button" }, "Copy as CSS")
  copyAll.addEventListener("click", async () => {
    const css = `:root {\n${d.palette.map((c) => `  --${slug(c.name)}: ${c.hex.toLowerCase()}; /* ${c.role} */`).join("\n")}\n}`
    if (await copy(css)) flashLabel(copyAll, "Copied")
  })

  return h(
    "section",
    {},
    sectionHead("Palette", copyAll),
    h("div", { class: "swatches" }, ...d.palette.map(swatch)),
  )
}

function swatch(c: Direction["palette"][number]) {
  const hex = c.hex.toUpperCase()
  const button = h(
    "button",
    { class: "swatch", type: "button", "aria-label": `Copy ${c.name}, ${hex}` },
    h(
      "span",
      { class: "chip-color", style: `background:${hex};color:${inkOn(hex)}` },
      h("span", { class: "hex" }, hex),
      h("span", { class: "copied", "aria-hidden": "true" }, "Copied"),
    ),
    h("span", { class: "swatch-name" }, c.name),
    h("span", { class: "swatch-role" }, c.role),
  )
  let timer: number | undefined
  button.addEventListener("click", async () => {
    if (!(await copy(hex))) return
    button.dataset.copied = ""
    window.clearTimeout(timer)
    timer = window.setTimeout(() => delete button.dataset.copied, COPIED_FOR_MS)
  })
  return button
}

function sectionHead(title: string, action?: HTMLElement) {
  return h("div", { class: "section-head" }, h("h2", {}, title), action ?? null)
}

function bullets(items: string[]) {
  return h("ul", {}, ...items.map((item) => h("li", {}, item)))
}

/** Opens through the host (cards can't navigate themselves); a plain new tab if the host can't. */
function link(url: string, attrs: Record<string, string>, ...children: Child[]) {
  const a = h("a", { ...attrs, href: url, target: "_blank", rel: "noopener noreferrer" }, ...children)
  a.addEventListener("click", (event) => {
    event.preventDefault()
    app.openLink({ url }).catch(() => window.open(url, "_blank", "noopener"))
  })
  return a
}

/* ---------- Fonts ---------- */

const requested = new Set<string>()

/**
 * Loads a family from Google Fonts (allowed by the card's CSP) and says on the label whether the
 * specimen shows the real font. Families Google doesn't have fall back to the system stack.
 */
function loadFont(family: string, label: HTMLElement) {
  if (!family) return
  if (!requested.has(family)) {
    requested.add(family)
    const sheet = document.createElement("link")
    sheet.rel = "stylesheet"
    sheet.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family).replace(/%20/g, "+")}&display=swap`
    document.head.append(sheet)
  }
  const timeout = new Promise<FontFace[]>((resolve) => window.setTimeout(() => resolve([]), 4000))
  Promise.race([document.fonts.load(`32px ${cssString(family)}`), timeout])
    .then((faces) => {
      if (faces.length === 0 && !document.fonts.check(`32px ${cssString(family)}`)) markFallback(label)
    })
    .catch(() => markFallback(label))
}

function markFallback(label: HTMLElement) {
  if (label.querySelector(".fallback")) return
  label.append(" ", h("span", { class: "fallback" }, "(not on Google Fonts, shown in a fallback)"))
}

/** "Instrument Serif, 400 (Google)" -> "Instrument Serif" */
function familyOf(value: string) {
  return value.split(/[,(/]/)[0].replace(/["']/g, "").trim()
}

function cssString(value: string) {
  return `"${value.replace(/["\\]/g, "")}"`
}

/* ---------- Utilities ---------- */

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Hosts that don't grant clipboard-write: the old selection route still works in most.
    const area = h("textarea", { "aria-hidden": "true", style: "position:fixed;opacity:0" })
    area.value = text
    document.body.append(area)
    area.select()
    const ok = document.execCommand("copy")
    area.remove()
    return ok
  }
}

function flashLabel(button: HTMLElement, text: string) {
  const original = button.dataset.label ?? button.textContent ?? ""
  button.dataset.label = original
  button.textContent = text
  window.setTimeout(() => (button.textContent = original), COPIED_FOR_MS)
}

/** Readable text on a swatch: dark ink on light colours, white on dark ones. */
function inkOn(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b
  return luminance > 0.4 ? "rgb(0 0 0 / 0.72)" : "rgb(255 255 255 / 0.92)"
}

function slug(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "colour"
}

/** "gold-leaf" -> "Gold Leaf" */
function titleOf(name: string) {
  return name.replace(/-/g, " ").replace(/\b\w/g, (ch) => ch.toUpperCase())
}

type Child = Node | string | null

function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Record<string, string>,
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag)
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value)
  for (const child of children) if (child !== null) el.append(child)
  return el
}
