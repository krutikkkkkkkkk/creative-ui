import type { Metadata } from "next"
import Image from "next/image"
import { notFound } from "next/navigation"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  AiMagicIcon,
  CodeIcon,
  FileScriptIcon,
  Folder01Icon,
  LinkSquare02Icon,
  PackageIcon,
  PuzzleIcon,
  ViewIcon,
} from "@hugeicons/core-free-icons"

import {
  bannerOf,
  displayTitle,
  GITHUB_URL,
  getItem,
  getItems,
  getSummaries,
  installName,
  installUrl,
  skillsCommand,
  kindOf,
  readItemFile,
  SITE_URL,
  skillIntro,
  type RegistryFile,
} from "@/lib/registry"
import { docs as allDocs } from "@/lib/docs"
import { AUTHOR, pageMetadata } from "@/lib/seo"
import { isLiveUiStyle, styleOf } from "@/lib/ui-style"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CodeBlock } from "@/components/code-block"
import { InstallCommand } from "@/components/copy-command"
import { CopyForLlmButton } from "@/components/copy-for-llm-button"
import { JsonLd } from "@/components/json-ld"
import { Code, DocFrame, Note, PageHeader, Pager, Section } from "@/components/docs-prose"
import { OpenInV0Button } from "@/components/open-in-v0-button"
import { previews } from "@/components/previews"
import { InlineCode, PropsTable } from "@/components/props-table"

type Props = { params: Promise<{ name: string; style: string }> }

export async function generateStaticParams() {
  return (await getItems()).map((i) => ({ name: i.name }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = await getItem((await params).name)
  if (!item) return {}
  const banner = await bannerOf(item.name)
  const title = displayTitle(item)
  const path = `/docs/${item.name}`
  const meta = pageMetadata({
    title,
    description: item.description,
    path,
    image: banner ? { url: banner, width: 3200, height: 1800, alt: `${title} banner` } : undefined,
  })
  return {
    ...meta,
    keywords: [title, item.name, installName(item.name), "shadcn", kindOf(item) === "skill" ? "Claude skill" : "React component"],
    alternates: { ...meta.alternates, types: { "text/markdown": `${path}/llms.txt` } },
  }
}

export default async function ItemPage({ params }: Props) {
  const { name } = await params
  const [item, style] = await Promise.all([getItem(name), styleOf(params)])
  if (!item) notFound()

  const kind = kindOf(item)
  const isSkill = kind === "skill"
  const files = item.files ?? []
  const Preview = previews[item.name]
  const docs = isSkill ? undefined : allDocs[item.name]
  const banner = await bannerOf(item.name)
  /* Listed in the other look only. The page still renders, so shared links never 404. */
  const otherLook = item.meta?.look && item.meta.look !== style ? item.meta.look : null

  const contents = await Promise.all(files.map(async (f) => ({ file: f, code: await readItemFile(f.path) })))
  const skillMd = isSkill ? contents.find((c) => c.file.path.endsWith("/SKILL.md"))?.code : null
  const intro = skillMd ? skillIntro(skillMd) : null

  /* Neighbours in this look's listing, in sidebar order. An item from the other look has none. */
  const listed = await getSummaries(style)
  const at = listed.findIndex((i) => i.name === item.name)
  const link = (i: (typeof listed)[number] | undefined) => i && { href: `/docs/${i.name}`, label: i.title }
  const prev = at > 0 ? link(listed[at - 1]) : undefined
  const next = at >= 0 ? link(listed[at + 1]) : undefined

  const preview = !isSkill && (
    <Section title="Preview">
      <Tabs defaultValue={Preview ? "preview" : "code"} className="gap-4">
        <TabsList>
          {Preview && (
            <TabsTrigger value="preview">
              <HugeiconsIcon icon={ViewIcon} strokeWidth={2} />
              Preview
            </TabsTrigger>
          )}
          <TabsTrigger value="code">
            <HugeiconsIcon icon={CodeIcon} strokeWidth={2} />
            Code
          </TabsTrigger>
        </TabsList>
        {Preview && (
          <TabsContent value="preview">
            <div
              data-preview
              className="grid min-h-96 place-items-center rounded-xl border p-4 classic:paper-grain modern:soft-well modern:border-transparent sm:p-8"
            >
              <Preview />
            </div>
          </TabsContent>
        )}
        <TabsContent value="code" className="flex flex-col gap-4">
          {contents.map(({ file, code }) =>
            code ? <CodeBlock key={file.path} code={code} title={fileLabel(file)} /> : null
          )}
        </TabsContent>
      </Tabs>
    </Section>
  )

  const installation = (
    <Section title="Installation">
      {isSkill ? (
        <>
          <InstallCommand command={skillsCommand(item.name)} />
          <Note className="mt-4">
            The skills CLI reads the skill straight from the creative-ui GitHub repo. For Claude Code, the files go
            into <Code>.claude/skills/{item.name}/</Code>.
          </Note>
        </>
      ) : (
        <>
          <InstallCommand target={installName(item.name)} />
          <Note className="mt-4">
            On an older shadcn CLI, use the URL:{" "}
            <Code>
              npx shadcn@latest add {installUrl(item.name)}
            </Code>
          </Note>
        </>
      )}
      {item.docs && <Note className="mt-3">{item.docs}</Note>}
    </Section>
  )

  return (
    <DocFrame>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "SoftwareSourceCode",
          name: displayTitle(item),
          description: item.description,
          url: `${SITE_URL}/docs/${item.name}`,
          codeRepository: GITHUB_URL,
          programmingLanguage: isSkill ? "Markdown" : "TypeScript",
          runtimePlatform: isSkill ? "Claude Code" : "React",
          license: "https://opensource.org/licenses/MIT",
          author: { "@type": "Person", name: AUTHOR.name, url: AUTHOR.url },
          ...(banner && { image: `${SITE_URL}${banner}` }),
        }}
      />
      {/* Banner */}
      {banner && (
        <div className="mb-10 overflow-hidden rounded-2xl border bg-muted/30 shadow-sm sm:mb-12">
          <Image
            src={banner}
            alt={`${displayTitle(item)} banner`}
            width={3200}
            height={1800}
            priority
            sizes="(min-width: 1536px) 976px, (min-width: 768px) 70vw, 100vw"
            className="h-auto w-full"
          />
        </div>
      )}

      <PageHeader
        eyebrow={
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="gap-1 font-normal">
              <HugeiconsIcon icon={isSkill ? AiMagicIcon : PuzzleIcon} className="size-3" strokeWidth={2} />
              {isSkill ? "Claude skill" : "Component"}
            </Badge>
            <Badge variant="outline" className="font-mono font-normal text-muted-foreground">
              {item.type}
            </Badge>
          </div>
        }
        title={displayTitle(item)}
        description={item.description && (isSkill ? (intro ?? item.description) : item.description)}
      >
        {otherLook && isLiveUiStyle(otherLook) && (
          <Note>
            Part of the {otherLook} collection.{" "}
            <a href={`?style=${otherLook}`} className="font-medium text-foreground underline underline-offset-4">
              View it in the {otherLook} look
            </a>
            .
          </Note>
        )}
        <div className="flex flex-wrap gap-2">
          {!isSkill && <OpenInV0Button name={item.name} className="h-8" />}
          <CopyForLlmButton name={item.name} />
          <Button variant="outline" size="sm" asChild>
            {/* Skills aren't in the shadcn registry: their source is the folder the skills CLI reads. */}
            <a
              href={isSkill ? `${GITHUB_URL}/tree/main/registry/skills/${item.name}` : `/r/${item.name}.json`}
              target="_blank"
              rel="noreferrer"
            >
              <HugeiconsIcon icon={LinkSquare02Icon} strokeWidth={2} />
              {isSkill ? "View on GitHub" : "Registry JSON"}
            </a>
          </Button>
        </div>
      </PageHeader>

      {/* A component is shown first, then installed. A skill has nothing to show, so it opens on the install. */}
      {preview}
      {installation}

      {/* Reference docs for components */}
      {docs && (
        <>
          <Section title="Usage">
            <CodeBlock code={docs.usage} title="Example.tsx" />
          </Section>

          <Section title="Props" aside={docs.api.length > 1 ? `${docs.api.length} components` : undefined}>
            <div className="flex flex-col gap-12">
              {docs.api.map((api) => (
                <PropsTable key={api.name} api={api} showName={docs.api.length > 1} />
              ))}
            </div>
          </Section>

          {Boolean(docs.exports?.length) && (
            <Section title="Also exported">
              <div className="@container">
                <dl className="divide-y overflow-hidden rounded-xl border">
                  {docs.exports!.map((e) => (
                    <div
                      key={e.signature}
                      className="grid gap-1.5 px-4 py-3.5 @2xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] @2xl:gap-6"
                    >
                      <dt className="font-mono text-[13px] leading-relaxed break-words">{e.signature}</dt>
                      <dd className="text-sm leading-relaxed text-pretty text-muted-foreground">
                        <InlineCode text={e.description} />
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </Section>
          )}

          {Boolean(docs.notes?.length) && (
            <Section title="Notes">
              <ul className="flex max-w-3xl list-disc flex-col gap-2.5 pl-5 text-sm leading-relaxed text-pretty text-muted-foreground marker:text-border">
                {docs.notes!.map((n) => (
                  <li key={n} className="pl-1">
                    <InlineCode text={n} />
                  </li>
                ))}
              </ul>
            </Section>
          )}
        </>
      )}

      {/* Skill contents */}
      {isSkill && (
        <>
          <Section title="What gets installed" aside={`${files.length} files`}>
            <FileTree files={files} root={item.name} />
          </Section>
          {skillMd && (
            <Section title="SKILL.md">
              <CodeBlock code={skillMd} title={`.claude/skills/${item.name}/SKILL.md`} maxHeight="36rem" wrap />
            </Section>
          )}
        </>
      )}

      {/* Dependencies */}
      {Boolean(item.dependencies?.length || item.registryDependencies?.length) && (
        <Section title="Dependencies">
          <div className="flex flex-wrap gap-2">
            {item.dependencies?.map((d) => (
              <Badge key={d} variant="outline" className="gap-1 font-mono font-normal">
                <HugeiconsIcon icon={PackageIcon} className="size-3" strokeWidth={2} />
                {d}
              </Badge>
            ))}
            {item.registryDependencies?.map((d) => (
              <Badge key={d} variant="secondary" className="gap-1 font-mono font-normal">
                <HugeiconsIcon icon={PuzzleIcon} className="size-3" strokeWidth={2} />
                shadcn/{d}
              </Badge>
            ))}
          </div>
        </Section>
      )}

      {(prev || next) && <Pager prev={prev} next={next} />}
    </DocFrame>
  )
}

function fileLabel(file: RegistryFile) {
  return file.target?.replace(/^~\//, "") ?? file.path.split("/").pop() ?? file.path
}

/** Groups a skill's files by folder, relative to .claude/skills/<root>/. */
function FileTree({ files, root }: { files: RegistryFile[]; root: string }) {
  const prefix = `~/.claude/skills/${root}/`
  const rel = files.map((f) => (f.target ?? f.path).replace(prefix, ""))
  const groups = new Map<string, string[]>()
  for (const r of rel) {
    const dir = r.includes("/") ? r.slice(0, r.lastIndexOf("/")) : ""
    groups.set(dir, [...(groups.get(dir) ?? []), r.slice(r.lastIndexOf("/") + 1)])
  }
  const dirs = [...groups.keys()].sort((a, b) => (a === "" ? -1 : b === "" ? 1 : a.localeCompare(b)))

  return (
    <div className="@container">
      {/* Columns, not a grid: folders differ a lot in length, and columns pack them without holes. */}
      <div className="-mb-4 gap-4 @xl:columns-2 @4xl:columns-3">
        {dirs.map((dir) => (
          <Card key={dir || "root"} className="mb-4 break-inside-avoid gap-3 p-4 shadow-none">
            <div className="flex items-center gap-2 text-sm font-medium">
              <HugeiconsIcon icon={Folder01Icon} className="size-4 text-amber-500" strokeWidth={2} />
              <span className="font-mono">{dir ? `${dir}/` : `${root}/`}</span>
              <span className="ml-auto font-mono text-xs font-normal text-muted-foreground">
                {groups.get(dir)!.length}
              </span>
            </div>
            <ul className="space-y-1.5">
              {groups.get(dir)!.map((f) => (
                <li key={f} className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
                  <HugeiconsIcon icon={FileScriptIcon} className="size-3.5 shrink-0" strokeWidth={1.75} />
                  <span className="truncate">{f}</span>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </div>
  )
}
