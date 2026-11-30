"use client"

import Link from "next/link"

import type { ItemSummary } from "@/lib/registry"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import { CollectionSwitch } from "@/components/collection-switch"
import { ComponentSearch } from "@/components/component-search"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { GithubLink } from "@/components/github-link"
import { ThemeToggle } from "@/components/theme-toggle"
import { useSitePathname } from "@/hooks/use-site-pathname"

export function SiteHeader({ items, stars }: { items: ItemSummary[]; stars: number | null }) {
  const pathname = useSitePathname()
  const name = pathname.startsWith("/docs/") ? pathname.split("/")[2] : null
  const item = name ? items.find((i) => i.name === name) : null

  return (
    <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
      <Breadcrumb className="min-w-0 flex-1">
        <BreadcrumbList className="flex-nowrap">
          {/* On a phone the site crumb is the first to go, so the page title keeps its room. */}
          <BreadcrumbItem className={item ? "max-sm:hidden" : undefined}>
            <BreadcrumbLink asChild>
              <Link href="/" className="whitespace-nowrap">
                creative-ui
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator className={item ? "max-sm:hidden" : undefined} />
          <BreadcrumbItem>
            {item ? (
              <BreadcrumbLink asChild>
                <Link href="/docs">Docs</Link>
              </BreadcrumbLink>
            ) : (
              <BreadcrumbPage>Docs</BreadcrumbPage>
            )}
          </BreadcrumbItem>
          {item && (
            <>
              <BreadcrumbSeparator className="hidden sm:block" />
              <BreadcrumbItem className="hidden sm:block">
                {item.kind === "skill" ? "Skills" : "Components"}
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem className="min-w-0">
                <BreadcrumbPage className="truncate">{item.title}</BreadcrumbPage>
              </BreadcrumbItem>
            </>
          )}
        </BreadcrumbList>
      </Breadcrumb>
      <div className="flex items-center gap-1">
        <CollectionSwitch className="mr-1 h-8" />
        <ComponentSearch items={items} className="mr-1" />
        <GithubLink stars={stars} />
        <ThemeToggle />
      </div>
    </header>
  )
}
