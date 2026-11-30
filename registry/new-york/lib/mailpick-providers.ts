import type { ComponentType } from "react"

import type { ParsedMailto } from "@/registry/new-york/lib/parse-mailto"

/**
 * One choice in the Mailpick menu.
 *
 * - `web` options are links that open in a new tab, above the divider.
 * - `app` hands the original mailto link to the visitor's mail app.
 * - `copy` copies the `to` addresses, and is hidden when there are none.
 */
export type Provider = {
  id: string
  label: string
  /** Small grey text under the label, like "Work or school". */
  hint?: string
  /** A logo for the tile beside the label. The built-in providers bring their own; custom ones show `mark`. */
  icon?: ComponentType<{ className?: string }>
  /** One or two letters for the tile when there's no icon. Defaults to the label's first letter. */
  mark?: string
  kind?: "web" | "app" | "copy"
  /** The compose URL for a `web` option. */
  href?: (mail: ParsedMailto) => string
}

export type ProviderId = "gmail" | "outlook" | "office" | "yahoo" | "app" | "copy"

/** Joins the filled fields into a query string, in the order given, with every value encoded. */
export function composeQuery(fields: Record<string, string>) {
  return Object.entries(fields)
    .filter(([, value]) => value)
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&")
}

/** The fields most webmail compose pages read, under the names Outlook and Yahoo use. */
const outlookFields = (mail: ParsedMailto) => ({
  to: mail.to.join(","),
  cc: mail.cc.join(","),
  bcc: mail.bcc.join(","),
  subject: mail.subject,
  body: mail.body,
})

export const mailpickProviders: Record<ProviderId, Provider> = {
  gmail: {
    id: "gmail",
    label: "Gmail",
    mark: "G",
    href: (mail) =>
      `https://mail.google.com/mail/?view=cm&fs=1&${composeQuery({
        to: mail.to.join(","),
        cc: mail.cc.join(","),
        bcc: mail.bcc.join(","),
        su: mail.subject,
        body: mail.body,
      })}`,
  },
  outlook: {
    id: "outlook",
    label: "Outlook",
    hint: "Personal",
    mark: "O",
    href: (mail) => `https://outlook.live.com/mail/0/deeplink/compose?${composeQuery(outlookFields(mail))}`,
  },
  office: {
    id: "office",
    label: "Outlook",
    hint: "Work or school",
    mark: "O",
    href: (mail) => `https://outlook.office.com/mail/deeplink/compose?${composeQuery(outlookFields(mail))}`,
  },
  yahoo: {
    id: "yahoo",
    label: "Yahoo Mail",
    mark: "Y",
    href: (mail) => `https://compose.mail.yahoo.com/?${composeQuery(outlookFields(mail))}`,
  },
  app: { id: "app", label: "Default mail app", kind: "app" },
  copy: { id: "copy", label: "Copy address", kind: "copy" },
}

export const defaultProviderIds: ProviderId[] = ["gmail", "outlook", "office", "yahoo", "app", "copy"]

/** Turns ids and custom providers into providers, skipping unknown ids. */
export function resolveProviders(providers: readonly (ProviderId | Provider)[]): Provider[] {
  return providers.flatMap((p) => {
    const provider = typeof p === "string" ? mailpickProviders[p] : p
    return provider ? [provider] : []
  })
}
