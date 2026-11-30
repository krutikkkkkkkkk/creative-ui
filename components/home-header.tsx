import Link from "next/link"
import { getStarCount } from "@/lib/github"
import { getSummaries } from "@/lib/registry"
import { ComponentSearch } from "@/components/component-search"
import type { UiStyle } from "@/lib/ui-style"
import { cn } from "@/lib/utils"
import { Logo } from "@/components/logo"
import { Button } from "@/components/ui/button"
import { GithubLink } from "@/components/github-link"
import { StyleToggle } from "@/components/style-toggle"
import { ThemeToggle } from "@/components/theme-toggle"
import { VisitorCount } from "@/components/visitor-count"

export async function HomeHeader({ style }: { style: UiStyle }) {
  const [stars, summaries] = await Promise.all([getStarCount(), getSummaries(style)])
  /* Only what the search shows, so the posters and banners stay out of the client payload. */
  const searchItems = summaries.map(({ name, title, description, kind, isNew }) => ({ name, title, description, kind, isNew }))

  return (
    <header className="sticky top-0 z-20 border-b bg-background/80 backdrop-blur modern:border-b-0 modern:bg-transparent modern:pt-3 modern:backdrop-blur-none">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center gap-2 px-4 sm:px-8 modern:soft-surface modern:w-[calc(100%-2rem)] modern:max-w-6xl modern:rounded-full modern:px-3 modern:sm:px-4">
        <Link href="/" className="mr-1 flex shrink-0 items-center gap-2.5 sm:mr-4">
          <Logo className="size-9" />
          <span className="font-semibold tracking-tight whitespace-nowrap max-sm:sr-only">creative-ui</span>
        </Link>
        <nav className="flex items-center gap-1">
          <NavLink href="/docs">Docs</NavLink>
          <NavLink href="/docs#components" className="hidden sm:inline-flex">
            Components
          </NavLink>
          <NavLink href="/skills" className="hidden sm:inline-flex">
            Skills
          </NavLink>
          <NavLink href="/docs/installation/cli" className="hidden md:inline-flex">
            Installation
          </NavLink>
          <NavLink href="/sponsor" className="max-[379px]:hidden">
            Sponsor
          </NavLink>
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <ComponentSearch items={searchItems} className="mr-1" />
          <VisitorCount className="mr-1 hidden sm:flex" />
          <GithubLink stars={stars} />
          <StyleToggle style={style} hideOnHome className="mx-1" />
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}

function NavLink({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
  return (
    <Button variant="ghost" size="sm" className={cn("px-2.5 font-normal text-muted-foreground", className)} asChild>
      <Link href={href}>{children}</Link>
    </Button>
  )
}
