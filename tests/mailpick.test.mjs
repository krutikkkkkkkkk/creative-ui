// Run with: npm test
// Node 24 strips the TypeScript types itself, so these import the registry sources directly.
import assert from "node:assert/strict"
import { test } from "node:test"

import { buildMailto, isMailto, parseMailto } from "../registry/new-york/lib/parse-mailto.ts"
import { composeQuery, mailpickProviders, resolveProviders } from "../registry/new-york/lib/mailpick-providers.ts"

test("several addresses, split on commas or semicolons", () => {
  assert.deepEqual(parseMailto("mailto:a@x.com, b@x.com;c@x.com").to, ["a@x.com", "b@x.com", "c@x.com"])
})

test("to= values are added to the addresses before the ?", () => {
  assert.deepEqual(parseMailto("mailto:a@x.com?to=b@x.com&TO=c@x.com").to, ["a@x.com", "b@x.com", "c@x.com"])
})

test("an address only in to=", () => {
  assert.deepEqual(parseMailto("mailto:?to=a@x.com").to, ["a@x.com"])
})

test("cc, bcc, subject and body, in any letter case", () => {
  const mail = parseMailto("mailto:a@x.com?CC=b@x.com&Bcc=c@x.com,d@x.com&Subject=Hi%20there&BODY=Hello")
  assert.deepEqual(mail, { to: ["a@x.com"], cc: ["b@x.com"], bcc: ["c@x.com", "d@x.com"], subject: "Hi there", body: "Hello" })
})

test("a body with line breaks", () => {
  assert.equal(parseMailto("mailto:a@x.com?body=One%0D%0ATwo%0AThree").body, "One\r\nTwo\nThree")
})

test("+ stays a plus", () => {
  const mail = parseMailto("mailto:name+tag@x.com?subject=1+1")
  assert.deepEqual(mail.to, ["name+tag@x.com"])
  assert.equal(mail.subject, "1+1")
})

test("bad percent-encoding falls back to the raw text", () => {
  assert.equal(parseMailto("mailto:a@x.com?subject=100%").subject, "100%")
  assert.deepEqual(parseMailto("mailto:a%ZZ@x.com").to, ["a%ZZ@x.com"])
})

test("uppercase MAILTO: and surrounding space", () => {
  assert.deepEqual(parseMailto("  MAILTO:a@x.com ").to, ["a@x.com"])
  assert.ok(isMailto(" MailTo:a@x.com"))
  assert.ok(!isMailto("https://x.com"))
  assert.ok(!isMailto(null))
})

test("an empty link is a new message", () => {
  assert.deepEqual(parseMailto("mailto:"), { to: [], cc: [], bcc: [], subject: "", body: "" })
})

test("buildMailto round-trips through parseMailto", () => {
  const parts = { to: ["a+b@x.com", "c@x.com"], cc: "d@x.com", subject: "Hi & bye", body: "Line 1\nLine 2" }
  const href = buildMailto(parts)
  assert.equal(href, "mailto:a%2Bb@x.com,c@x.com?cc=d@x.com&subject=Hi%20%26%20bye&body=Line%201%0D%0ALine%202")
  assert.deepEqual(parseMailto(href), { to: ["a+b@x.com", "c@x.com"], cc: ["d@x.com"], bcc: [], subject: "Hi & bye", body: "Line 1\r\nLine 2" })
})

test("buildMailto leaves out empty fields", () => {
  assert.equal(buildMailto({ to: "a@x.com" }), "mailto:a@x.com")
  assert.equal(buildMailto({}), "mailto:")
})

const mail = parseMailto("mailto:a@x.com,b@x.com?cc=c@x.com&bcc=d@x.com&subject=New%20project&body=Hi%2C%0AThanks")

test("gmail compose URL", () => {
  assert.equal(
    mailpickProviders.gmail.href(mail),
    "https://mail.google.com/mail/?view=cm&fs=1&to=a%40x.com%2Cb%40x.com&cc=c%40x.com&bcc=d%40x.com&su=New%20project&body=Hi%2C%0AThanks"
  )
})

test("outlook compose URL", () => {
  assert.equal(
    mailpickProviders.outlook.href(mail),
    "https://outlook.live.com/mail/0/deeplink/compose?to=a%40x.com%2Cb%40x.com&cc=c%40x.com&bcc=d%40x.com&subject=New%20project&body=Hi%2C%0AThanks"
  )
})

test("outlook work or school compose URL", () => {
  assert.equal(
    mailpickProviders.office.href(mail),
    "https://outlook.office.com/mail/deeplink/compose?to=a%40x.com%2Cb%40x.com&cc=c%40x.com&bcc=d%40x.com&subject=New%20project&body=Hi%2C%0AThanks"
  )
})

test("yahoo compose URL", () => {
  assert.equal(
    mailpickProviders.yahoo.href(mail),
    "https://compose.mail.yahoo.com/?to=a%40x.com%2Cb%40x.com&cc=c%40x.com&bcc=d%40x.com&subject=New%20project&body=Hi%2C%0AThanks"
  )
})

test("compose URLs leave out empty fields", () => {
  assert.equal(composeQuery({ to: "a@x.com", cc: "", subject: "" }), "to=a%40x.com")
  assert.equal(mailpickProviders.gmail.href(parseMailto("mailto:a@x.com")), "https://mail.google.com/mail/?view=cm&fs=1&to=a%40x.com")
})

test("resolveProviders keeps order, takes custom options and skips unknown ids", () => {
  const custom = { id: "acme", label: "Acme Mail", href: () => "https://mail.acme.com" }
  assert.deepEqual(
    resolveProviders(["copy", custom, "nope", "gmail"]).map((p) => p.id),
    ["copy", "acme", "gmail"]
  )
})
