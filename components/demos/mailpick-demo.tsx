"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  MailpickLink,
  MailpickProvider,
  useMailpick,
  type ProviderId,
} from "@/registry/new-york/blocks/mailpick/mailpick"
import { Choice, DemoControls, DemoPanel, DemoStage, Toggle } from "./controls"

const providerSets = {
  all: ["gmail", "outlook", "office", "yahoo", "app", "copy"],
  fewer: ["gmail", "outlook", "copy"],
} satisfies Record<string, ProviderId[]>

const providerOptions = [
  { value: "all", label: "All" },
  { value: "fewer", label: "Gmail, Outlook, Copy" },
] as const

const mobileOptions = [
  { value: "menu", label: "Sheet" },
  { value: "native", label: "Native app" },
] as const

export function MailpickDemo() {
  const [set, setSet] = React.useState<keyof typeof providerSets>("all")
  const [mobile, setMobile] = React.useState<"native" | "menu">("menu")
  const [rememberLast, setRememberLast] = React.useState(true)
  const [picked, setPicked] = React.useState<string | null>(null)

  return (
    <DemoPanel>
      <DemoStage>
        <MailpickProvider
          providers={providerSets[set]}
          mobile={mobile}
          rememberLast={rememberLast}
          onSelect={({ provider }) => setPicked(provider)}
        >
          <ContactCard />
        </MailpickProvider>
      </DemoStage>
      <DemoControls>
        <Choice label="Options" value={set} options={providerOptions} onChange={setSet} />
        <Choice label="On phones" value={mobile} options={mobileOptions} onChange={setMobile} />
        <Toggle label="Remember last pick" checked={rememberLast} onChange={setRememberLast} />
        <p className="mt-auto flex justify-between text-xs text-muted-foreground">
          onSelect
          <span className="font-mono text-foreground">{picked ?? "–"}</span>
        </p>
      </DemoControls>
    </DemoPanel>
  )
}

function ContactCard() {
  const { open } = useMailpick()

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-5 squircle rounded-[22px] border bg-card p-6 text-card-foreground">
      <div className="flex flex-col gap-1.5">
        <h3 className="text-lg font-semibold tracking-tight">Start a project with us</h3>
        <p className="text-sm text-pretty text-muted-foreground">
          Tell us what you&apos;re building. We reply within one working day.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button asChild>
          <MailpickLink
            to="hello@studio.com"
            subject="New project"
            body={"Hi,\n\nWe're looking for help with: "}
          >
            Email the studio
          </MailpickLink>
        </Button>
        <Button variant="outline" onClick={(event) => open({ to: "sales@studio.com", subject: "Pricing" }, event.currentTarget)}>
          Talk to sales
        </Button>
      </div>

      <div className="flex flex-col gap-1.5 border-t pt-4 text-sm">
        <p className="text-muted-foreground">
          Press:{" "}
          <a
            className="font-medium text-foreground underline underline-offset-4"
            href="mailto:press@studio.com?cc=hello@studio.com&subject=Press%20request"
          >
            press@studio.com
          </a>
        </p>
        <p className="text-muted-foreground">
          Opted out:{" "}
          <a
            data-mailpick="off"
            className="font-medium text-foreground underline underline-offset-4"
            href="mailto:jobs@studio.com"
          >
            jobs@studio.com
          </a>
        </p>
      </div>
    </div>
  )
}
