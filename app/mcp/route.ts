import { createMcpHandler } from "mcp-handler"

import { INSTRUCTIONS, SERVER_INFO, registerAll } from "@/lib/mcp/server"

/* The MCP endpoint, one stateless Streamable HTTP route (mcp-handler 2.x on MCP SDK v2). It serves
   the 2026-07-28 spec and falls back to stateless Streamable HTTP for 2025-era clients; there is no
   SSE and no session store. middleware.ts leaves /mcp alone so it isn't rewritten to /classic/mcp. */

const handler = createMcpHandler(registerAll, {
  serverInfo: SERVER_INFO,
  instructions: INSTRUCTIONS,
})

export const maxDuration = 60

export { handler as GET, handler as POST, handler as DELETE }
