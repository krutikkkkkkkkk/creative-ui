import "server-only"

import type { McpServer } from "@modelcontextprotocol/server"

import { registerGetComponent } from "./tools/get-component"
import { registerRenderDirection } from "./tools/render-direction"

/* The creative-ui MCP server: one place that registers every tool and card, so app/mcp/route.ts
   stays a thin adapter. art_direct, critique and render_verdict (with its card) join here as they
   land. See docs/plans/mcp-build-plan.md. */

export const SERVER_INFO = { name: "creative-ui", version: "0.1.0" }

/** Sent to the client on connect. Becomes art_direct -> render_direction once the packs exist. */
export const INSTRUCTIONS = [
  "creative-ui is Krutik Raut's design director and shadcn component registry (https://ui.krutikraut.com).",
  "When someone wants a look, art direction or visual identity for a website, brand or post, write the",
  "direction and show it with render_direction, which draws it as a card with palette and type specimen.",
  "Use get_component to find a creative-ui component by name or keyword and get its install command and docs link.",
].join(" ")

export function registerAll(server: McpServer) {
  registerGetComponent(server)
  registerRenderDirection(server)
}
