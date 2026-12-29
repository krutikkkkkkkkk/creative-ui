import type { ItemDocs } from "./types"

export const versionStack: ItemDocs = {
  usage: `import { VersionStack } from "@/components/version-stack"

export function History({ versions }) {
  return (
    <VersionStack
      // Newest first.
      versions={versions.map((v) => ({
        id: v.id,
        title: v.title,
        meta: v.savedAt,
        content: <Preview document={v} />,
      }))}
      onRestore={(version) => restore(version.id)}
    />
  )
}`,
  api: [
    {
      name: "VersionStack",
      extends: "div",
      props: [
        {
          name: "versions",
          type: "Version[]",
          required: true,
          description: "Newest first.",
        },
        {
          name: "value",
          type: "number",
          description: "Index of the version on top. 0 is the newest.",
        },
        {
          name: "defaultValue",
          type: "number",
          default: "0",
          description: "Where it starts when uncontrolled.",
        },
        {
          name: "onValueChange",
          type: "(value: number) => void",
          description: "Called with the index of the version now on top.",
        },
        {
          name: "onRestore",
          type: "(version: Version) => void",
          description: "Shows a button on older versions.",
        },
        {
          name: "sheetHeight",
          type: "number",
          default: "260",
          description: "Height of a sheet in pixels.",
        },
      ],
    },
    {
      name: "Version",
      description: "A plain object.",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
          description: "Unique and stable.",
        },
        {
          name: "title",
          type: "string",
          required: true,
          description: "Shown at the top of the sheet.",
        },
        {
          name: "meta",
          type: "string",
          description: "Who and when.",
        },
        {
          name: "content",
          type: "React.ReactNode",
          required: true,
          description: "What the page looked like. Anything taller than the sheet is cut off.",
        },
      ],
    },
  ],
  notes: [
    "Drag up to lift sheets off and down to put them back. How far you drag sets how many go.",
    "The timeline runs from oldest on the left to newest on the right.",
    "Restoring is up to you. The usual way is to add a copy at the front and set `value` to 0, so nothing is lost.",
    "Every version is rendered. For long histories, pass lightweight previews or only the last twenty or so.",
    "Only the top sheet can be focused or read out. The rest are inert.",
    "Dragging the stack doesn't scroll the page on touch, so leave some space around it on phones.",
  ],
}
