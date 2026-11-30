/**
 * Reads and writes mailto links (RFC 6068). No React and no DOM, so it runs on the server and in tests.
 */

export type ParsedMailto = {
  to: string[]
  cc: string[]
  bcc: string[]
  subject: string
  body: string
}

/** The parts `buildMailto` and `MailpickLink` accept. A single address or a list for each field. */
export type MailtoParts = {
  to?: string | string[]
  cc?: string | string[]
  bcc?: string | string[]
  subject?: string
  body?: string
}

const MAILTO = /^\s*mailto:/i

export function isMailto(href: string | null | undefined): href is string {
  return typeof href === "string" && MAILTO.test(href)
}

/** Bad percent-encoding falls back to the raw text instead of throwing. */
function decode(value: string) {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

function splitAddresses(value: string) {
  return value
    .split(/[,;]/)
    .map((address) => address.trim())
    .filter(Boolean)
}

/**
 * Splits a mailto link into its addresses and fields. Addresses come from before the `?` and from any
 * `to=` values. Field names are read in any letter case, and `+` stays a plus, as the spec says, so
 * `name+tag@x.com` survives. That's why this doesn't use `URLSearchParams`.
 */
export function parseMailto(href: string): ParsedMailto {
  const rest = String(href ?? "")
    .trim()
    .replace(MAILTO, "")
  const query = rest.indexOf("?")
  const head = query === -1 ? rest : rest.slice(0, query)
  const search = query === -1 ? "" : rest.slice(query + 1)

  const mail: ParsedMailto = { to: splitAddresses(decode(head)), cc: [], bcc: [], subject: "", body: "" }

  for (const pair of search.split("&")) {
    if (!pair) continue
    const eq = pair.indexOf("=")
    const key = (eq === -1 ? pair : pair.slice(0, eq)).toLowerCase()
    const value = eq === -1 ? "" : decode(pair.slice(eq + 1))
    if (key === "to" || key === "cc" || key === "bcc") mail[key] = mail[key].concat(splitAddresses(value))
    else if (key === "subject") mail.subject = value
    else if (key === "body") mail.body = value
  }

  return mail
}

const list = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value : value ? [value] : []).flatMap(splitAddresses)

/** Encodes the way RFC 6068 wants: `@` and `,` left readable in addresses, line breaks as `%0D%0A`. */
function encodeField(value: string) {
  return encodeURIComponent(value.replace(/\r?\n/g, "\r\n"))
}

function encodeAddresses(addresses: string[]) {
  return addresses.map((address) => encodeURIComponent(address).replace(/%40/g, "@")).join(",")
}

/** Builds a mailto link from its parts. Empty fields are left out. */
export function buildMailto(parts: MailtoParts): string {
  const to = list(parts.to)
  const query = [
    ["cc", encodeAddresses(list(parts.cc))],
    ["bcc", encodeAddresses(list(parts.bcc))],
    ["subject", parts.subject ? encodeField(parts.subject) : ""],
    ["body", parts.body ? encodeField(parts.body) : ""],
  ]
    .filter(([, value]) => value)
    .map(([key, value]) => `${key}=${value}`)
    .join("&")
  return `mailto:${encodeAddresses(to)}${query ? `?${query}` : ""}`
}
