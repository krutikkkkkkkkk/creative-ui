import "server-only"

import { promises as fs } from "fs"
import path from "path"

import type { UiStyle } from "@/lib/ui-style"
/* Imported, not read from disk: the bundler then knows every page depends on them, so an edit
   to either file re-renders those pages in dev instead of serving a stale cached render. */
import registryJson from "@/registry.json"
import skillsJson from "@/skills.json"

export const SITE_URL = "https://ui.krutikraut.com"
export const GITHUB_URL = "https://github.com/krutikkkkkkkkk/creative-ui"
export const NAMESPACE = "@creative-ui"
/* creative-ui is run under Infinity Linkage. */
export const COMPANY_NAME = "Infinity Linkage"
export const COMPANY_URL = "https://www.infinitylinkage.com"

export type RegistryFile = { path: string; type: string; target?: string }

export type RegistryItem = {
  name: string
  type: string
  title?: string
  description?: string
  dependencies?: string[]
  registryDependencies?: string[]
  /** Printed by the shadcn CLI after install. */
  docs?: string
  /**
   * `addedAt` (YYYY-MM-DD) is stamped by scripts/stamp-dates.mjs on registry:build.
   * `look` lists the item under one site look only; without it the item is listed in both.
   * `hidden` takes the item off the site (no listing, no docs page, not offered over MCP) while
   * shadcn still builds it into /r, so installs of it keep working.
   */
  meta?: { addedAt?: string; look?: UiStyle; hidden?: boolean; [key: string]: unknown }
  files?: RegistryFile[]
}

export type ItemKind = "component" | "skill"

export type ItemSummary = {
  name: string
  title: string
  description: string
  kind: ItemKind
  /** The site look this item belongs to, or null when it is shared. */
  look: UiStyle | null
  fileCount: number
  banner: string | null
  poster: string | null
  /** Published within the last NEW_FOR_DAYS days. Shown as a dot in the sidebar. */
  isNew: boolean
}

/** How long a freshly published item keeps its "new" dot. */
export const NEW_FOR_DAYS = 3

/** Evaluated at render time, so on a static deploy the dot clears with the next build. */
export function isNewItem(item: RegistryItem, now = Date.now()) {
  const added = item.meta?.addedAt ? Date.parse(item.meta.addedAt) : NaN
  return Number.isFinite(added) && now - added < NEW_FOR_DAYS * 24 * 60 * 60 * 1000
}

export function kindOf(item: RegistryItem): ItemKind {
  const isSkill = item.files?.some((f) => f.target?.includes(".claude/skills/"))
  return isSkill ? "skill" : "component"
}

export function displayTitle(item: RegistryItem) {
  return (item.title ?? item.name).replace(/\s*\(Claude skill\)\s*$/i, "")
}

/** Components from registry.json (what shadcn builds into /r), then the Claude skills from
    skills.json, which install with the skills CLI and are not in the shadcn registry.
    Items tagged `meta.hidden` are left out: everything on the site reads its items from here. */
export async function getItems(): Promise<RegistryItem[]> {
  const components = (registryJson.items ?? []) as RegistryItem[]
  const skills = (skillsJson.items ?? []) as RegistryItem[]
  return [...components, ...skills].filter((item) => item.meta?.hidden !== true)
}

/** Every item on the site, or with `style` only the ones listed in that look. Item pages serve both looks' items; /r/*.json also serves the hidden ones. */
export async function getSummaries(style?: UiStyle): Promise<ItemSummary[]> {
  const items = (await getItems()).filter((item) => !style || !item.meta?.look || item.meta.look === style)
  return Promise.all(
    items.map(async (item) => ({
      name: item.name,
      title: displayTitle(item),
      description: item.description ?? "",
      kind: kindOf(item),
      look: item.meta?.look ?? null,
      fileCount: item.files?.length ?? 0,
      banner: await bannerOf(item.name),
      poster: await posterOf(item.name),
      isNew: isNewItem(item),
    }))
  )
}

export async function getItem(name: string) {
  const items = await getItems()
  return items.find((i) => i.name === name) ?? null
}

export async function readItemFile(filePath: string) {
  try {
    return await fs.readFile(path.join(process.cwd(), filePath), "utf8")
  } catch {
    return null
  }
}

/** `@creative-ui/<name>`. Resolves with no config because the namespace is in the shadcn registry directory. */
export function installName(name: string) {
  return `${NAMESPACE}/${name}`
}

/** Full JSON URL, for shadcn CLI versions that don't know the namespace. */
export function installUrl(name: string) {
  return `${SITE_URL}/r/${name}.json`
}

/** The repo as `owner/name`, the source the skills CLI clones skills from. */
export const SKILLS_SOURCE = GITHUB_URL.replace("https://github.com/", "")

/** Skills install with the skills CLI straight from the GitHub repo, not with shadcn. Without
    the runner, so InstallCommand can prefix npx, pnpm dlx and the rest. */
export function skillsCommand(name: string) {
  return `skills add ${SKILLS_SOURCE} --skill ${name}`
}

/** The whole install line for an item: the shadcn CLI for a component, the skills CLI for a skill. */
export function installCommand(name: string, kind: ItemKind) {
  return kind === "skill" ? `npx ${skillsCommand(name)}` : `npx shadcn@latest add ${installName(name)}`
}

/** First paragraph of a skill's SKILL.md body (after frontmatter and title). */
export function skillIntro(skillMd: string) {
  const body = skillMd.replace(/^---[\s\S]*?---\s*/, "")
  const paragraphs = body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p && !p.startsWith("#") && !p.startsWith("|") && !p.startsWith("---"))
  return paragraphs[0]?.replace(/\*\*/g, "") ?? ""
}

/**
 * Optional hero banner for an item: drop a `public/banners/<name>.png` and it
 * appears on the item page and as its social preview image.
 */
export async function bannerOf(name: string) {
  return publicFile(`/banners/${name}.png`)
}

/**
 * The still on an item's card: `public/posters/<name>.webp`, captured from its live preview.
 * Falls back to the banner, so skills keep their artwork.
 */
export async function posterOf(name: string) {
  return (await publicFile(`/posters/${name}.webp`)) ?? bannerOf(name)
}

async function publicFile(rel: string) {
  try {
    await fs.access(path.join(process.cwd(), "public", rel))
    return rel
  } catch {
    return null
  }
}
