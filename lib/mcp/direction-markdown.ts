import { MODE_LABELS, type Direction } from "@/lib/mcp/schemas"

/* A Direction as markdown: what render_direction sends clients that can't show the card, and
   what the home page shows as the text version. Links point at the live registry. */

const SITE_URL = "https://ui.krutikraut.com"

export function toMarkdown(d: Direction) {
  const list = (items: string[]) => items.map((item) => `- ${item}`).join("\n")
  return [
    `# ${d.name}`,
    `*${MODE_LABELS[d.mode]} direction.* ${d.idea}`,
    "",
    "## Palette",
    "| Colour | Hex | Role |",
    "| --- | --- | --- |",
    ...d.palette.map((c) => `| ${c.name} | \`${c.hex}\` | ${c.role} |`),
    "",
    "## Type",
    `- Display: **${d.type.display}**`,
    `- Text: **${d.type.text}**`,
    d.type.note ? `- ${d.type.note}` : null,
    d.layout.length ? `\n## Layout\n${list(d.layout)}` : null,
    d.imagery ? `\n## Imagery\n${d.imagery}` : null,
    d.do.length ? `\n## Do\n${list(d.do)}` : null,
    d.dont.length ? `\n## Don't\n${list(d.dont)}` : null,
    d.components?.length
      ? `\n## Components that fit\n${list(d.components.map((n) => `[${n}](${SITE_URL}/docs/${n})`))}`
      : null,
  ]
    .filter((line) => line !== null)
    .join("\n")
}
