import type { ItemDocs } from "./types"

export const wovenYear: ItemDocs = {
  usage: `import { WovenYear } from "@/components/woven-year"

export function Activity() {
  return (
    <WovenYear
      data={[
        { date: "2026-12-24", value: 3 },
        { date: "2026-12-25", value: 0 },
        { date: "2026-12-26", value: 7 },
      ]}
      unit={["commit", "commits"]}
    />
  )
}`,
  api: [
    {
      name: "WovenYear",
      extends: "figure",
      props: [
        {
          name: "data",
          type: "WovenDay[]",
          required: true,
          description: "Days in any order. Days left out count as nothing.",
        },
        {
          name: "end",
          type: "string",
          description: "Last day of the cloth. The newest day in `data` by default.",
        },
        {
          name: "weeks",
          type: "number",
          default: "53",
          description: "Weeks across, 8 to 53.",
        },
        {
          name: "threads",
          type: "string[]",
          default: '["#a9c7bf", "#6fa39c", "#387478", "#d9a441"]',
          description: "Thread colours from least to most.",
        },
        {
          name: "empty",
          type: "string",
          default: '"#e9e2d2"',
          description: "The thread for a day with nothing on it.",
        },
        {
          name: "warp",
          type: "string",
          default: '"#d8cdb6"',
          description: "The threads that run up and down.",
        },
        {
          name: "unit",
          type: "string | [one: string, many: string]",
          default: '""',
          description: 'What the value counts. Give a pair such as `["commit", "commits"]` for one and many.',
        },
        {
          name: "locale",
          type: "string",
          default: '"en"',
          description: "For month names and dates.",
        },
      ],
    },
    {
      name: "WovenDay",
      description: "A plain object.",
      props: [
        {
          name: "date",
          type: "string",
          required: true,
          description: '"2026-03-14"',
        },
        {
          name: "value",
          type: "number",
          required: true,
          description: "How much happened that day.",
        },
      ],
    },
  ],
  notes: [
    "Rows are Monday to Sunday and columns are weeks, ending on the newest day in `data`.",
    "Colours are shared out evenly between zero and your busiest day. One huge day makes the rest look pale, so cap outliers first.",
    "`threads`, `empty` and `warp` must be hex colours, because each thread is shaded from them.",
    "A full year needs about 600px. On a phone, 20 to 26 weeks reads better.",
    "Arrow keys move by day and week, and each day is read out. The total is in the label.",
    "It weaves in once, then nothing runs. Under reduced motion it's there from the start.",
  ],
}
