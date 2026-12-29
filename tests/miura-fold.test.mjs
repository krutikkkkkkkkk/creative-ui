import assert from "node:assert/strict"
import test from "node:test"

import { miuraFacets, miuraPose, miuraTopRow } from "../registry/new-york/lib/miura-fold.ts"

const sheet = { width: 640, height: 440, columns: 5, rows: 3, skew: 7 }
const parse = (matrix) => matrix.slice(9, -1).split(",").map(Number)
const place = (m, [x, y]) => [0, 1, 2].map((k) => m[k] * x + m[4 + k] * y + m[12 + k])
const near = (a, b, tolerance, label) =>
  assert.ok(Math.hypot(...a.map((v, i) => v - b[i])) < tolerance, `${label}: ${a} vs ${b}`)

/** Facet-local coordinates of a point on the flat sheet. */
const local = (facet, x, y) => [x - facet.x, y - facet.y]

for (const cover of [false, true]) {
  test(`neighbours stay joined along every crease (cover: ${cover})`, () => {
    const facets = miuraFacets(sheet)
    for (const p of [0, 0.2, 0.5, 0.8, 0.99, 1]) {
      const pose = miuraPose(sheet, p, { cover, closedScale: 1.3 })
      const m = pose.facets.map((f) => parse(f.matrix))
      facets.forEach((facet, i) => {
        const [, tr, br, bl] = facet.outline.map(([x, y]) => [x + facet.x, y + facet.y])
        const share = (j, points) =>
          points.forEach(([x, y]) =>
            near(place(m[i], local(facet, x, y)), place(m[j], local(facets[j], x, y)), 0.1, `p=${p} ${i}-${j}`)
          )
        // The outer rows are trimmed or extended past their crease, so only inner corners are shared exactly.
        if (facet.column < sheet.columns - 1) share(i + 1, [tr, br].filter(([, y]) => y > 0 && y < sheet.height))
        if (facet.row < sheet.rows - 1) share(i + sheet.columns, [bl, br])
      })
    }
  })
}

test("facets never stretch or shear", () => {
  for (const p of [0, 0.3, 0.7, 1]) {
    for (const { matrix } of miuraPose(sheet, p).facets) {
      const m = parse(matrix)
      const [u, v] = [m.slice(0, 3), m.slice(4, 7)]
      assert.ok(Math.abs(Math.hypot(...u) - 1) < 1e-3)
      assert.ok(Math.abs(Math.hypot(...v) - 1) < 1e-3)
      assert.ok(Math.abs(u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) < 1e-3)
    }
  }
})

test("fully open, every facet sits exactly where it belongs on the flat sheet", () => {
  const facets = miuraFacets(sheet)
  miuraPose(sheet, 1, { closedScale: 1.3 }).facets.forEach(({ matrix }, i) => {
    near(place(parse(matrix), [0, 0]), [facets[i].x, facets[i].y, 0], 0.01, `facet ${i}`)
  })
})

test("closed, the top facet faces the viewer and nothing is in front of it", () => {
  for (const cover of [false, true]) {
    for (const rows of [2, 3, 4]) {
      for (const columns of [3, 4, 5, 7]) {
        const s = { ...sheet, rows, columns }
        const facets = miuraFacets(s)
        const top = facets.findIndex((f) => f.column === 0 && f.row === miuraTopRow(s))
        const pose = miuraPose(s, 0, { cover })
        const zs = facets.map((f, i) => place(parse(pose.facets[i].matrix), [f.width / 2, f.height / 2])[2])
        const label = `cover ${cover} ${columns}x${rows}: ${zs.map((z) => z.toFixed(1))}`
        assert.ok(cover ? pose.facets[top].normal[2] < -0.99 : pose.facets[top].normal[2] > 0.99, label)
        assert.equal(Math.max(...zs), zs[top], label)
      }
    }
  }
})
