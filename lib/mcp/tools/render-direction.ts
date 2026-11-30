import "server-only"

import { RESOURCE_MIME_TYPE, registerAppResource, registerAppTool } from "@modelcontextprotocol/ext-apps/server"
import type { McpServer } from "@modelcontextprotocol/server"

import { cards } from "@/lib/mcp/cards.generated"
import { toMarkdown } from "@/lib/mcp/direction-markdown"
import { Direction } from "@/lib/mcp/schemas"
import { getItems } from "@/lib/registry"

/* render_direction: takes the model's finished Direction, validates it, and shows it as the
   Direction card (MCP Apps). Clients without cards get the same direction as markdown. */

export const DIRECTION_CARD_URI = "ui://creative-ui/direction"

const CARD_META = {
  ui: {
    // The type specimen loads the direction's own fonts from Google Fonts when they exist there.
    csp: { resourceDomains: ["https://fonts.googleapis.com", "https://fonts.gstatic.com"] },
    // Swatches copy their hex on click.
    permissions: { clipboardWrite: {} },
    // The card draws its own surface (paper for Artistic), so it asks the host for no frame.
    prefersBorder: false,
  },
}

export function registerRenderDirection(server: McpServer) {
  registerAppTool(
    server,
    "render_direction",
    {
      title: "Show a design direction",
      description:
        "Show a finished design direction to the user as a card: palette swatches, a type specimen, " +
        "layout and imagery rules, do and don't, and matching creative-ui components. Call it once the " +
        "direction is written; fill every field. Clients without cards get the same direction as text.",
      inputSchema: Direction,
      outputSchema: Direction,
      annotations: { readOnlyHint: true, openWorldHint: false, idempotentHint: true },
      _meta: { ui: { resourceUri: DIRECTION_CARD_URI } },
    },
    async (direction) => {
      const { kept, dropped } = await checkComponents(direction.components)
      const result: Direction = { ...direction, components: kept }
      const note = dropped.length
        ? `\n\n(Not in the creative-ui registry, so left out: ${dropped.join(", ")}. Use get_component to find real names.)`
        : ""
      return {
        content: [{ type: "text", text: toMarkdown(result) + note }],
        structuredContent: result,
      }
    },
  )

  registerAppResource(
    server,
    "Direction card",
    DIRECTION_CARD_URI,
    { description: "Palette, type specimen and rules for a creative-ui design direction.", _meta: CARD_META },
    async () => ({
      contents: [{ uri: DIRECTION_CARD_URI, mimeType: RESOURCE_MIME_TYPE, text: cards["direction-card"], _meta: CARD_META }],
    }),
  )
}

/** Keeps only names that exist in the registry, so every card link works. Never fails the call. */
async function checkComponents(names: string[] | undefined) {
  if (!names?.length) return { kept: undefined, dropped: [] as string[] }
  try {
    const known = new Set((await getItems()).map((item) => item.name))
    const normalized = names.map((n) => n.trim().toLowerCase().replace(/^@creative-ui\//, ""))
    return {
      kept: normalized.filter((n) => known.has(n)),
      dropped: normalized.filter((n) => !known.has(n)),
    }
  } catch (error) {
    console.error("[mcp] render_direction: registry read failed", error)
    return { kept: names, dropped: [] as string[] }
  }
}
