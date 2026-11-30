import "server-only"

import type { McpServer } from "@modelcontextprotocol/server"
import { z } from "zod"

import {
  SITE_URL,
  displayTitle,
  getItems,
  installCommand,
  installUrl,
  kindOf,
  type RegistryItem,
} from "@/lib/registry"
import { COLLECTIONS } from "@/lib/ui-style"

/* get_component: the registry, as the developer side door. Free and uncounted (only the
   knowledge tools are counted). An exact name gives one item in full; anything else searches. */

const MAX_RESULTS = 8

const input = z.object({
  name: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .optional()
    .describe('Exact item name, such as "gold-leaf" or "@creative-ui/gold-leaf".'),
  query: z
    .string()
    .trim()
    .min(1)
    .max(200)
    .optional()
    .describe('Keywords to search names and descriptions, such as "carousel" or "paper texture".'),
})

export function registerGetComponent(server: McpServer) {
  server.registerTool(
    "get_component",
    {
      title: "Get a creative-ui component",
      description:
        "Look up a component (or Claude skill) in the creative-ui shadcn registry. Pass `name` for one item, " +
        "`query` to search by keyword, or nothing to list every item. Returns the install command, " +
        "a description and the docs link. Use it when a design calls for an effect, carousel, texture or " +
        "reveal and the project uses shadcn/ui.",
      inputSchema: input,
      annotations: { readOnlyHint: true, openWorldHint: false, idempotentHint: true },
    },
    async ({ name, query }) => {
      let items: RegistryItem[]
      try {
        items = await getItems()
      } catch (error) {
        console.error("[mcp] get_component: registry read failed", error)
        return text("The creative-ui registry could not be read just now. Try again in a moment.", true)
      }

      if (name) {
        const wanted = normalize(name)
        const item = items.find((i) => i.name === wanted)
        if (item) return text(detail(item))
        // Not an exact name: treat it as a search so a near miss still finds something.
        return text(searchResult(items, query ?? name))
      }
      if (query) return text(searchResult(items, query))
      return text(list(items, `creative-ui has ${items.length} items:`))
    },
  )
}

function text(body: string, isError = false) {
  return { content: [{ type: "text" as const, text: body }], ...(isError ? { isError } : {}) }
}

/** "@creative-ui/Gold Leaf" -> "gold-leaf" */
function normalize(name: string) {
  return name
    .trim()
    .toLowerCase()
    .replace(/^@creative-ui\//, "")
    .replace(/\s+/g, "-")
}

function score(item: RegistryItem, terms: string[]) {
  const name = item.name.toLowerCase()
  const title = displayTitle(item).toLowerCase()
  const description = (item.description ?? "").toLowerCase()
  let total = 0
  for (const term of terms) {
    if (name.includes(term)) total += 3
    if (title.includes(term)) total += 2
    if (description.includes(term)) total += 1
  }
  return total
}

function searchResult(items: RegistryItem[], query: string) {
  const terms = query.toLowerCase().split(/[\s,/-]+/).filter((t) => t.length > 1)
  // Stable sort keeps the registry's curated order among equal scores.
  const matches = items
    .map((item) => ({ item, score: score(item, terms) }))
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((m) => m.item)

  if (matches.length === 0) {
    return list(items, `No creative-ui item matches "${query}". Every item:`)
  }
  if (matches.length === 1) return detail(matches[0])

  const shown = matches.slice(0, MAX_RESULTS)
  const more = matches.length - shown.length
  return [
    list(shown, `${matches.length} items match "${query}":`),
    more > 0 ? `\n…and ${more} more. Narrow the query to see them.` : "",
    "\nCall get_component with a `name` for the install command and docs link.",
  ].join("")
}

function list(items: RegistryItem[], heading: string) {
  const lines = items.map((item) => {
    const kind = kindOf(item) === "skill" ? " (Claude skill)" : ""
    return `- \`${item.name}\`${kind}: ${firstSentence(item.description)}`
  })
  return [heading, ...lines].join("\n")
}

function detail(item: RegistryItem) {
  const look = item.meta?.look
  const collection = look ? `${COLLECTIONS[look].label} (${COLLECTIONS[look].tag})` : "Both collections"
  const isSkill = kindOf(item) === "skill"
  const kind = isSkill ? "Claude skill (installs into .claude/skills with the skills CLI)" : "Component"

  return [
    `## ${displayTitle(item)} (\`${item.name}\`)`,
    item.description ?? "",
    "",
    "Install:",
    "```bash",
    installCommand(item.name, isSkill ? "skill" : "component"),
    "```",
    isSkill ? null : `On an older shadcn CLI: \`npx shadcn@latest add ${installUrl(item.name)}\``,
    "",
    `- Docs and live preview: ${SITE_URL}/docs/${item.name}`,
    `- Type: ${kind}`,
    `- Collection: ${collection}`,
    item.dependencies?.length ? `- npm dependencies: ${item.dependencies.join(", ")}` : null,
  ]
    .filter((line) => line !== null)
    .join("\n")
}

function firstSentence(description = "") {
  const match = description.match(/^.*?[.!?](\s|$)/)
  return (match ? match[0] : description).trim()
}
