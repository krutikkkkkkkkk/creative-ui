import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"

import { GITHUB_URL, getItem, installCommand, readItemFile, skillIntro, type ItemSummary } from "@/lib/registry"
import { cn } from "@/lib/utils"
import { CommandLine } from "@/components/home/sheet"

/* One of creative-ui's own skills, set on the proof sheet: its number, title, the opening of its
   SKILL.md, the first files it installs and the command. Shared by the home page and /skills. */

export type SkillSheet = Awaited<ReturnType<typeof getSkillSheet>>

/** A skill's summary, the opening of its SKILL.md and the first few files it installs. */
export async function getSkillSheet(summary: ItemSummary) {
  const item = await getItem(summary.name)
  const paths = item?.files?.map((f) => f.path) ?? []
  const skillPath = paths.find((p) => p.endsWith("/SKILL.md"))
  const skillMd = skillPath ? await readItemFile(skillPath) : null
  // Paths as they read inside the skill's own folder, SKILL.md first.
  const root = skillPath ? skillPath.slice(0, -"SKILL.md".length) : ""
  const local = paths.map((p) => (p.startsWith(root) ? p.slice(root.length) : p))
  const ordered = [...local.filter((p) => p === "SKILL.md"), ...local.filter((p) => p !== "SKILL.md")]
  const shown = ordered.slice(0, 5)
  return {
    ...summary,
    intro: plain((skillMd && skillIntro(skillMd)) || summary.description),
    files: shown,
    more: ordered.length - shown.length,
    /** The skill's folder on GitHub, where its SKILL.md and files can be read. */
    source: root ? `${GITHUB_URL}/tree/main/${root.replace(/\/$/, "")}` : GITHUB_URL,
  }
}

/** Markdown emphasis out, and a paragraph that led into a list ends as a sentence. */
function plain(markdown: string) {
  return markdown.replace(/[*_`]/g, "").replace(/:$/, ".")
}

export const ARROW_LINK =
  "group inline-flex items-center gap-1 font-mono text-[11px] tracking-[.08em] uppercase underline-offset-4 hover:underline"

/** The two-column wall of skill cards, ruled in classic and tiled in modern. */
export function SkillCards({ skills, className }: { skills: SkillSheet[]; className?: string }) {
  return (
    <div className={cn("grid md:grid-cols-2 classic:border-t modern:gap-5", className)}>
      {skills.map((s, i) => (
        <article
          key={s.name}
          className="flex min-w-0 flex-col classic:border-b classic:py-8 classic:md:odd:border-r classic:md:odd:pr-10 classic:md:even:pl-10 modern:soft-surface modern:rounded-[28px] modern:p-7"
        >
          <p className="font-mono text-[10px] tracking-[.08em] text-muted-foreground uppercase">
            Skill {String(i + 1).padStart(2, "0")} · {s.fileCount} files
          </p>
          <h3 className="mt-3 font-serif text-3xl leading-[1.05] tracking-[-0.02em] text-balance">{s.title}</h3>
          <p className="mt-4 line-clamp-5 leading-relaxed text-pretty text-muted-foreground">{s.intro}</p>
          <ul className="mt-6 mb-8 font-mono text-[11px] leading-6 text-muted-foreground">
            {s.files.map((f) => (
              <li key={f} className="truncate">
                <span className="mr-2 text-foreground/30 select-none">├</span>
                {f}
              </li>
            ))}
            {s.more > 0 && (
              <li>
                <span className="mr-2 text-foreground/30 select-none">└</span>
                and {s.more} more
              </li>
            )}
          </ul>
          <CommandLine command={installCommand(s.name, "skill")} className="mt-auto" />
          <a href={s.source} target="_blank" rel="noreferrer" className={`${ARROW_LINK} mt-4 self-start`}>
            Read it on GitHub <Arrow />
          </a>
        </article>
      ))}
    </div>
  )
}

export function Arrow() {
  return (
    <HugeiconsIcon
      icon={ArrowRight01Icon}
      className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
      strokeWidth={2}
    />
  )
}
