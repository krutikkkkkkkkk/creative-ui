import type { ItemDocs } from "./types"

export const punchCard: ItemDocs = {
  usage: `import { PunchCard } from "@/components/punch-card"

export function CoffeeCard({ visits }) {
  return (
    <PunchCard value={visits} total={10} unit="coffee" reward="Free" interactive={false}>
      <p className="text-xl font-semibold">Corner Coffee</p>
    </PunchCard>
  )
}

// Or let people punch it themselves, for a checklist or a streak.
<PunchCard defaultValue={2} total={7} unit="day" onComplete={() => celebrate()} />`,
  api: [
    {
      name: "PunchCard",
      extends: "div",
      props: [
        {
          name: "children",
          type: "React.ReactNode",
          description: "Printed above the slots.",
        },
        {
          name: "total",
          type: "number",
          default: "10",
          description: "Slots on the card, 4 to 12.",
        },
        {
          name: "value",
          type: "number",
          description: "Slots punched so far.",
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
          description: "Called with the new number of punches.",
        },
        {
          name: "onComplete",
          type: "() => void",
          description: "Runs when the last slot is punched.",
        },
        {
          name: "reward",
          type: "string",
          default: '"Free"',
          description: "Printed in the last slot.",
        },
        {
          name: "unit",
          type: "string",
          default: '"visit"',
          description: 'Names what a punch stands for, such as "coffee".',
        },
        {
          name: "interactive",
          type: "boolean",
          default: "true",
          description: "False makes the card read-only, for when only the till can punch it.",
        },
        {
          name: "card",
          type: "string",
          default: '"#fffdf8"',
          description: "Colour of the card.",
        },
        {
          name: "ink",
          type: "string",
          default: '"#22201c"',
          description: "Colour of the print.",
        },
      ],
    },
  ],
  notes: [
    "The holes are cut out of the card's shape, so they show whatever you put it on.",
    "For real rewards, set `interactive={false}` and change `value` from your server. Anything punched in the browser can be faked.",
    "Raising `value` from outside plays the same punch as pressing it.",
    "`children` has room for about two short lines above the slots.",
    "Each punch is announced, and focus moves along the card with the next slot. Under reduced motion the disc doesn't fall.",
  ],
}
