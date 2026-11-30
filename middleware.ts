import { NextResponse, type NextRequest } from "next/server"

import { DEFAULT_UI_STYLE, UI_STYLE_COOKIE, UI_STYLE_PARAM, isLiveUiStyle, isUiStyle } from "@/lib/ui-style"

/* Every page exists once per live look, at /classic/... and /modern/... (app/[style]). This picks
   one from the visitor's cookie and rewrites to it, so they stay static and the URL never changes. */

const YEAR = 60 * 60 * 24 * 365

/** Pages that look the same in either look: the landing page, which covers more than components. */
const SINGLE_LOOK_PATHS = new Set(["/"])

export function middleware(request: NextRequest) {
  const { nextUrl, cookies } = request

  // A shared link like /docs?style=modern: remember the choice, then drop the param. A look that
  // is not live yet is not remembered, so the link lands on the default look.
  const requested = nextUrl.searchParams.get(UI_STYLE_PARAM)
  if (isUiStyle(requested)) {
    const clean = nextUrl.clone()
    clean.searchParams.delete(UI_STYLE_PARAM)
    const response = NextResponse.redirect(clean)
    if (isLiveUiStyle(requested)) {
      response.cookies.set(UI_STYLE_COOKIE, requested, { path: "/", maxAge: YEAR, sameSite: "lax" })
    }
    return response
  }

  // A cookie saved while the look was live is ignored, not cleared, so it works again at launch.
  // The landing page is one page for everyone, so it always comes from the default look's tree.
  const cookie = cookies.get(UI_STYLE_COOKIE)?.value
  const style = SINGLE_LOOK_PATHS.has(nextUrl.pathname) ? DEFAULT_UI_STYLE : isLiveUiStyle(cookie) ? cookie : DEFAULT_UI_STYLE
  const target = nextUrl.clone()
  target.pathname = `/${style}${nextUrl.pathname === "/" ? "" : nextUrl.pathname}`
  return NextResponse.rewrite(target)
}

export const config = {
  // Pages only: not API routes, the MCP endpoint (app/mcp), Next internals, or anything with a
  // file extension (/r/*.json, /art/*.webp, /llms.txt, /docs/[name]/llms.txt, icons).
  matcher: ["/((?!api|mcp|_next|_vercel|.*\\..*).*)"],
}
