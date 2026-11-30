import type { Metadata } from "next"
import Link from "next/link"

import { getSummaries, NAMESPACE, SITE_URL } from "@/lib/registry"
import { pageMetadata } from "@/lib/seo"
import { CodeBlock } from "@/components/code-block"
import { InstallCommand } from "@/components/copy-command"
import { Code, DocPage, Note, Pager, Section, Step, Steps } from "@/components/docs-prose"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export const metadata: Metadata = pageMetadata({
  title: "MCP Server",
  description:
    "Connect creative-ui to Claude, ChatGPT, Cursor or VS Code. Ask for a look and get an art direction, then the components that fit it.",
  path: "/docs/installation/mcp",
})

const URL = `${SITE_URL}/mcp`
const NAME = "creative-ui"

/* The same install links the home page's "Add to" logos use. Cursor and VS Code document links that
   open the app with the server filled in; Claude and ChatGPT have none, so those get the steps. */
const CURSOR_LINK = `cursor://anysphere.cursor-deeplink/mcp/install?name=${NAME}&config=${encodeURIComponent(
  Buffer.from(JSON.stringify({ url: URL })).toString("base64")
)}`
const VSCODE_LINK = `https://vscode.dev/redirect?url=${encodeURIComponent(
  `vscode:mcp/install?${encodeURIComponent(JSON.stringify({ name: NAME, type: "http", url: URL }))}`
)}`

const LINK = "font-medium text-foreground underline underline-offset-4"

export default async function McpPage() {
  const items = await getSummaries()
  const component = items.find((i) => i.kind === "component")

  const prompts = [
    "Give me a look for a jewellery brand's website.",
    "Art-direct a landing page for a calm note-taking app, in the modern collection.",
    component && `Which creative-ui component fits a gallery of paintings? Give me the install command.`,
    `Show me everything in the ${NAMESPACE} registry.`,
  ].filter(Boolean) as string[]

  return (
    <DocPage
      title="MCP Server"
      description="creative-ui runs its own MCP server. Connect it once and your assistant can art-direct a site or a brand, show the direction as a card, and hand over the components that fit it."
    >
      <Section title="The address">
        <Note className="mb-4">
          One address for every client. It needs no account and no key, and works with any client that supports remote
          MCP servers over HTTP.
        </Note>
        <CodeBlock code={URL} />
      </Section>

      <Section title="Connect it">
        <Tabs defaultValue="claude-code" className="min-w-0 gap-4">
          <TabsList className="h-8 w-fit max-w-full justify-start overflow-x-auto">
            {[
              ["claude-code", "Claude Code"],
              ["claude", "Claude"],
              ["chatgpt", "ChatGPT"],
              ["cursor", "Cursor"],
              ["vscode", "VS Code"],
            ].map(([value, label]) => (
              <TabsTrigger key={value} value={value} className="h-7 px-2.5 text-xs">
                {label}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="claude-code" className="m-0">
            <Note className="mb-4">Run this in a terminal, then restart Claude Code.</Note>
            <CodeBlock code={`claude mcp add --transport http ${NAME} ${URL}`} />
          </TabsContent>

          <TabsContent value="claude" className="m-0">
            <Steps>
              <Step
                n="1"
                title="Open Connectors"
                body={
                  <>
                    In Claude on the web or the desktop app, go to{" "}
                    <a href="https://claude.ai/customize/connectors" target="_blank" rel="noreferrer" className={LINK}>
                      Customize, then Connectors
                    </a>
                    .
                  </>
                }
              />
              <Step
                n="2"
                title="Add a custom connector"
                body={
                  <>
                    Press <Code>Add</Code>, choose <Code>Add custom connector</Code>, name it <Code>{NAME}</Code> and
                    paste the address above as the URL. Leave authentication off.
                  </>
                }
              />
              <Step
                n="3"
                title="Turn it on in a chat"
                body="Press the plus button in a chat, open Connectors and switch creative-ui on."
              />
            </Steps>
          </TabsContent>

          <TabsContent value="chatgpt" className="m-0">
            <Steps>
              <Step
                n="1"
                title="Open Plugins"
                body={
                  <>
                    In ChatGPT on the web, go to{" "}
                    <a href="https://chatgpt.com/plugins" target="_blank" rel="noreferrer" className={LINK}>
                      Plugins
                    </a>
                    .
                  </>
                }
              />
              <Step
                n="2"
                title="Add a custom MCP server"
                body={
                  <>
                    Press the plus button, choose <Code>Add custom MCP server</Code>, name it <Code>{NAME}</Code>, paste
                    the address above as the server URL and pick <Code>No authentication</Code>.
                  </>
                }
              />
              <Step n="3" title="Use it" body="Install the plugin, then type @ in a new chat and pick creative-ui." />
            </Steps>
          </TabsContent>

          <TabsContent value="cursor" className="m-0">
            <Note>
              <a href={CURSOR_LINK} className={LINK}>
                Add creative-ui to Cursor
              </a>
              . Cursor opens and asks to install it. Or add it by hand to <Code>.cursor/mcp.json</Code>:
            </Note>
            <CodeBlock
              className="mt-4"
              title=".cursor/mcp.json"
              code={JSON.stringify({ mcpServers: { [NAME]: { url: URL } } }, null, 2)}
            />
          </TabsContent>

          <TabsContent value="vscode" className="m-0">
            <Note>
              <a href={VSCODE_LINK} target="_blank" rel="noreferrer" className={LINK}>
                Add creative-ui to VS Code
              </a>
              . VS Code shows the server for you to review and install. Or add it by hand to{" "}
              <Code>.vscode/mcp.json</Code>:
            </Note>
            <CodeBlock
              className="mt-4"
              title=".vscode/mcp.json"
              code={JSON.stringify({ servers: { [NAME]: { type: "http", url: URL } } }, null, 2)}
            />
          </TabsContent>
        </Tabs>
      </Section>

      <Section title="What it can do">
        <dl className="grid gap-x-8 gap-y-5 border-t pt-5 sm:grid-cols-[11rem_1fr]">
          <dt>
            <Code>render_direction</Code>
          </dt>
          <dd className="text-sm leading-relaxed text-muted-foreground">
            Shows an art direction as a card: the idea, a palette, a type specimen, layout and imagery rules, what to do
            and avoid, and the components that fit. In classic (artistic) or modern mode. Claude, ChatGPT and VS Code
            draw the card; other clients get the same direction as text.
          </dd>
          <dt>
            <Code>get_component</Code>
          </dt>
          <dd className="text-sm leading-relaxed text-muted-foreground">
            Finds a component or Claude skill by name or keyword and returns what it does, its collection, the install
            command and the link to its docs.
          </dd>
        </dl>
      </Section>

      <Section title="Try it">
        <ul className="flex flex-col gap-2">
          {prompts.map((p) => (
            <li key={p} className="squircle rounded-[14px] border bg-muted/40 px-4 py-2.5 font-mono text-[13px]">
              {p}
            </li>
          ))}
        </ul>
        <Note className="mt-6">
          Installs go through the shadcn CLI, so files land where they always do: components in <Code>components/</Code>
          . Skills install with the skills CLI; see{" "}
          <Link href="/skills" className={LINK}>
            Skills
          </Link>
          .
        </Note>
      </Section>

      <Section title="Or use the shadcn MCP server">
        <Note className="mb-4">
          The shadcn MCP server can also browse and install creative-ui components, because <Code>{NAMESPACE}</Code> is
          in the shadcn registry directory. It installs, but it does not art-direct. In a project with a{" "}
          <Code>components.json</Code>, run:
        </Note>
        <InstallCommand command="shadcn@latest mcp init" />
      </Section>

      <Pager
        prev={{ href: "/docs/installation/cli", label: "CLI" }}
        next={{ href: "/docs", label: "Browse the registry" }}
      />
    </DocPage>
  )
}
