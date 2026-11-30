import type { Metadata } from "next"
import Link from "next/link"

import { getSummaries, installName, installUrl, NAMESPACE, skillsCommand } from "@/lib/registry"
import { styleOf, type StyleParams } from "@/lib/ui-style"
import { pageMetadata } from "@/lib/seo"
import { InstallCommand } from "@/components/copy-command"
import { Code, DocPage, Note, Pager, Section, Step, Steps } from "@/components/docs-prose"

export const metadata: Metadata = pageMetadata({
  title: "CLI",
  description: "Install creative-ui components with the shadcn CLI, and Claude skills with the skills CLI.",
  path: "/docs/installation/cli",
})

export default async function CliPage({ params }: { params: StyleParams }) {
  const items = await getSummaries(await styleOf(params))
  const first = items.find((i) => i.kind === "component") ?? items[0]
  const name = first?.name ?? "<name>"
  const skill = items.find((i) => i.kind === "skill")

  return (
    <DocPage
      title="CLI"
      description="Nothing is installed as a package. The shadcn CLI copies each item's source into your project, so you own every file and can change it freely."
    >
      <Section title="Setup">
        <Steps>
          <Step
            n="1"
            title="Initialise shadcn"
            body={
              <>
                Creates <Code>components.json</Code>, theme tokens in <Code>globals.css</Code> and{" "}
                <Code>lib/utils.ts</Code>. Skip if your project already has them.
              </>
            }
          >
            <InstallCommand command="shadcn@latest init" />
          </Step>
          <Step
            n="2"
            title="Install by name"
            body={
              <>
                <Code>{NAMESPACE}</Code> is listed in the shadcn registry directory, so the CLI finds it with no extra
                config.
              </>
            }
          >
            <InstallCommand target={installName(name)} />
          </Step>
          <Step
            n="3"
            title="Or install by URL"
            body={`For older versions of the shadcn CLI that don't recognise the ${NAMESPACE} name.`}
          >
            <InstallCommand target={installUrl(name)} />
          </Step>
        </Steps>
      </Section>

      <Section title="Where files go">
        <Note>
          Components land in <Code>components/</Code>. Each item page lists exactly which files it writes.
        </Note>
      </Section>

      <Section title="Skills">
        <Note className="mb-4">
          Claude skills don&apos;t go through shadcn. The skills CLI reads them straight from the GitHub repo and puts
          them in <Code>.claude/skills/</Code>, where Claude Code picks them up automatically.
        </Note>
        <InstallCommand command={skillsCommand(skill?.name ?? "<name>")} />
        <Note className="mt-4">
          Every skill, ours and others&apos;, is on the{" "}
          <Link href="/skills" className="font-medium text-foreground underline underline-offset-4">
            Skills
          </Link>{" "}
          page.
        </Note>
      </Section>

      <Pager
        prev={{ href: "/docs/installation/utilities", label: "Add utilities" }}
        next={{ href: "/docs/installation/mcp", label: "MCP Server" }}
      />
    </DocPage>
  )
}
