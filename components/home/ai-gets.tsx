import Link from "next/link"

import { installCommand, type ItemSummary } from "@/lib/registry"
import { CopyButton } from "@/components/copy-command"
import { CommandLine, Lead, SectionHead } from "@/components/home/sheet"
import { ARROW_LINK, Arrow } from "@/components/home/skill-card"

/* What the headline's promise is made of: the three things creative-ui gives an AI tool, in the
   order you would use them (ask for a look, teach the method, install the parts). Set like the
   rest of the sheet: a ruled head, one sentence, then three columns split by hairlines, each with
   one real thing to copy and one place to go. No boxes. */

/** A prompt the MCP server's direction tool answers. */
const PROMPT = "Give me a look for a jewellery brand's website."

const list = new Intl.ListFormat("en", { style: "long", type: "conjunction" })

export function AiGets({ n, items, className }: { n: string; items: ItemSummary[]; className?: string }) {
  const skills = items.filter((i) => i.kind === "skill")
  const components = items.filter((i) => i.kind === "component")
  const part = components.find((i) => i.look === "modern") ?? components[0]

  return (
    <section className={className}>
      <SectionHead n={n} title="What you get" meta="A look · a method · the parts" />
      <Lead className="max-w-[25em] pt-10">
        Three things for your AI tools.{" "}
        <span className="text-muted-foreground">A look to aim for, a method to follow and the parts to build it.</span>
      </Lead>

      <div className="mt-12 grid border-t lg:grid-cols-3">
        <Column
          label="MCP server · one address"
          title="Ask for a look"
          body="Describe the site or the brand. Your assistant answers with an art direction: a palette, the type, and the components that fit it."
          href="#mcp"
          action="Add it to your tools"
        >
          <div className="flex min-w-0 items-center gap-2 border-b border-foreground/25 pb-1.5">
            <p className="min-w-0 flex-1 truncate text-[13px]">&ldquo;{PROMPT}&rdquo;</p>
            <CopyButton value={PROMPT} label="Copy the prompt" />
          </div>
        </Column>

        {skills.length > 0 && (
          <Column
            label={`Claude skills · ${skills.length}`}
            title="Teach it the method"
            body={`A skill is a folder of instructions Claude Code reads before it starts. ${list.format(skills.map((s) => s.title))}.`}
            href="/skills"
            action="All skills"
          >
            <CommandLine command={installCommand(skills[0].name, "skill")} />
          </Column>
        )}

        {part && (
          <Column
            label={`Components · ${components.length}`}
            title="Install the parts"
            body="Two collections, modern and classical. One shadcn command each, and the file is yours to change."
            href="/docs"
            action="Browse components"
          >
            <CommandLine command={installCommand(part.name, "component")} />
          </Column>
        )}
      </div>
    </section>
  )
}

function Column({
  label,
  title,
  body,
  href,
  action,
  children,
}: {
  label: string
  title: string
  body: string
  href: string
  action: string
  /** The one thing to copy: a prompt or a command, on a ruled line. */
  children: React.ReactNode
}) {
  return (
    <article className="flex min-w-0 flex-col border-b py-8 lg:border-r lg:px-8 lg:first:pl-0 lg:last:border-r-0 lg:last:pr-0">
      <p className="font-mono text-[10px] tracking-[.08em] text-muted-foreground uppercase">{label}</p>
      <h3 className="mt-3 font-serif text-3xl leading-[1.05] tracking-[-0.02em] text-balance">{title}</h3>
      <p className="mt-4 mb-8 leading-relaxed text-pretty text-muted-foreground">{body}</p>
      <div className="mt-auto">{children}</div>
      <Link href={href} className={`${ARROW_LINK} mt-4 self-start`}>
        {action} <Arrow />
      </Link>
    </article>
  )
}
