// Gives every item a publish date, so the sidebar can mark new pieces. Runs before
// `shadcn build`: an item without `meta.addedAt` is stamped with today's date. Covers the
// components in registry.json and the Claude skills in skills.json.
import fs from "node:fs"

const today = new Date().toISOString().slice(0, 10)

for (const file of ["registry.json", "skills.json"]) {
  const data = JSON.parse(fs.readFileSync(file, "utf8"))
  const stamped = []

  data.items = data.items.map((item) => {
    if (item.meta?.addedAt) return item
    stamped.push(item.name)
    const { files, ...rest } = item
    return { ...rest, meta: { ...item.meta, addedAt: today }, files }
  })

  if (stamped.length) {
    fs.writeFileSync(file, JSON.stringify(data, null, 2) + "\n")
    console.log(`Stamped ${stamped.join(", ")} as added ${today}. Commit ${file}.`)
  }
}
