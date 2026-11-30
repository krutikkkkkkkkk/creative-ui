import type { Metadata } from "next"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons"

import { GITHUB_URL, getSummaries } from "@/lib/registry"
import { pageMetadata } from "@/lib/seo"
import { SKILL_SHELVES, type ExternalSkill } from "@/lib/skills-directory"
import { CommandLine, Lead, SectionHead } from "@/components/home/sheet"
import { ARROW_LINK, SkillCards, getSkillSheet } from "@/components/home/skill-card"
import { Eyebrow } from "@/components/home-primitives"

export const metadata: Metadata = pageMetadata({
  title: "Skills",
  description:
    "Claude skills for UI and design: the ones creative-ui ships, and a short, hand-picked list of the best from elsewhere.",
  path: "/skills",
})

/* The skills page, its own page beside the component docs. Set like the home page's proof
   sheet: ours first, on the same cards as home, then a hand-picked shelf of design skills by
   other people (lib/skills-directory.ts), grouped by the job they do. */

const TEXT = "mx-auto w-full px-4 classic:max-w-5xl classic:sm:px-8 modern:max-w-[74rem]"

export default async function SkillsPage() {
  // Like the home page, this presents every skill in the registry, whichever look it is read in.
  const items = await getSummaries()
  const ours = await Promise.all(items.filter((i) => i.kind === "skill").map((s) => getSkillSheet(s)))
  const theirs = SKILL_SHELVES.reduce((n, shelf) => n + shelf.skills.length, 0)

  return (
    <div className="w-full overflow-x-clip">
      <header className={`${TEXT} pt-16 pb-16 sm:pt-24 sm:pb-24`}>
        <Eyebrow>
          Skills · {ours.length} from creative-ui · {theirs} from elsewhere
        </Eyebrow>
        <h1 className="mt-6 text-[2.75rem] leading-[0.98] tracking-[-0.02em] text-balance sm:text-6xl classic:font-serif modern:font-semibold modern:tracking-[-0.045em]">
          Skills for design work.
          <span className="block text-muted-foreground">Ours, then the best of the rest.</span>
        </h1>
        <p className="mt-7 max-w-[46ch] text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg">
          A skill is a folder of instructions Claude Code reads before it starts. A good one hands it a way of
          working: how to pick a look, when to animate, what to check before calling a page done.
        </p>
      </header>

      {ours.length > 0 && (
        <section id="creative-ui" className={`${TEXT} scroll-mt-20 pb-16 sm:pb-24`}>
          <SectionHead n="01" title="From creative-ui" meta="Installs to .claude/skills" />
          <Lead className="max-w-[26em] pt-10">
            One command each, straight from the GitHub repo.{" "}
            <span className="text-muted-foreground">The files are yours to read and change.</span>
          </Lead>
          <SkillCards skills={ours} className="mt-12" />
        </section>
      )}

      <section id="elsewhere" className={`${TEXT} scroll-mt-20 pb-16 sm:pb-24`}>
        <SectionHead n={ours.length > 0 ? "02" : "01"} title="From elsewhere" meta={`${theirs} skills`} />
        <Lead className="max-w-[26em] pt-10">
          Skills by other people that we&rsquo;d install ourselves.{" "}
          <span className="text-muted-foreground">
            They aren&rsquo;t ours, so read the SKILL.md before you add one.
          </span>
        </Lead>

        <div className="mt-14 grid gap-16">
          {SKILL_SHELVES.map((shelf) => (
            <div key={shelf.id} id={shelf.id} className="grid scroll-mt-20 gap-x-12 gap-y-6 lg:grid-cols-12">
              <div className="lg:col-span-3">
                <h3 className="font-mono text-[11px] tracking-[.08em] uppercase">
                  {shelf.title}
                  <span className="ml-2 text-muted-foreground">{shelf.skills.length}</span>
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-pretty text-muted-foreground">{shelf.note}</p>
              </div>
              <ul className="grid lg:col-span-9 classic:border-t modern:gap-4">
                {shelf.skills.map((skill) => (
                  <li key={`${skill.repo}:${skill.title}`} className="min-w-0">
                    <SkillRow skill={skill} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p className="mt-16 text-sm leading-relaxed text-pretty text-muted-foreground">
          Made a design skill you think belongs here?{" "}
          <a
            href={`${GITHUB_URL}/issues`}
            target="_blank"
            rel="noreferrer"
            className={`${ARROW_LINK} ml-1 text-foreground`}
          >
            Open an issue
            <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-3.5" strokeWidth={2} />
          </a>
        </p>
      </section>
    </div>
  )
}

function SkillRow({ skill }: { skill: ExternalSkill }) {
  return (
    <article className="flex flex-col classic:border-b classic:py-7 modern:soft-surface modern:rounded-[24px] modern:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h4 className="text-2xl leading-tight tracking-[-0.015em] classic:font-serif modern:text-xl modern:font-semibold">
          {skill.title}
        </h4>
        <a
          href={`https://github.com/${skill.repo}`}
          target="_blank"
          rel="noreferrer"
          className="group inline-flex min-w-0 items-center gap-1 font-mono text-[11px] text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
        >
          <span className="truncate">
            {skill.author} · {skill.repo}
          </span>
          <HugeiconsIcon
            icon={ArrowUpRight01Icon}
            className="size-3.5 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            strokeWidth={2}
          />
          <span className="sr-only">(opens GitHub)</span>
        </a>
      </div>
      <p className="mt-2 mb-5 max-w-[60ch] leading-relaxed text-pretty text-muted-foreground">{skill.blurb}</p>
      <CommandLine command={skill.command} />
    </article>
  )
}
