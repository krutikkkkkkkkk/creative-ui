/**
 * The geometry of a Miura fold: a sheet creased into parallelograms that opens and closes in both
 * directions at once. Every facet stays rigid and flat, so each one is a plain CSS matrix3d.
 */

export type Vec3 = [number, number, number]

export type MiuraSheet = {
  width: number
  height: number
  columns: number
  rows: number
  /** Lean of the zigzag creases, in degrees. 0 would be a plain grid, which can't fold in one move. */
  skew: number
}

export type MiuraFacet = {
  column: number
  row: number
  /** The facet's box on the flat sheet. */
  x: number
  y: number
  width: number
  height: number
  /** The facet's outline inside that box, clockwise from the top left. */
  outline: [number, number][]
}

export type MiuraPose = {
  /** One per facet, in the same order as `miuraFacets`. `normal` faces the viewer when z is positive. */
  facets: { matrix: string; normal: Vec3 }[]
  /** The folded sheet's outline on screen, before perspective. */
  bounds: { width: number; height: number }
}

/** One column's width in the closed stack, as a share of its slanted edge. Zero would put every facet in one plane. */
const CLOSED = 0.05

const rad = (deg: number) => (deg * Math.PI) / 180
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const add = (a: Vec3, b: Vec3, k = 1): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]

function measure({ width, height, columns, rows, skew }: MiuraSheet) {
  const w = width / columns
  const lean = w * Math.tan(rad(skew))
  return { w, h: height / rows, lean }
}

/** Where a crease meets a column edge on the flat sheet. The outer edges are trimmed straight. */
function creaseY(sheet: MiuraSheet, column: number, row: number) {
  const { h, lean } = measure(sheet)
  if (row === 0) return 0
  if (row === sheet.rows) return sheet.height
  return row * h + (column % 2 ? lean / 2 : -lean / 2)
}

export function miuraFacets(sheet: MiuraSheet): MiuraFacet[] {
  const { w } = measure(sheet)
  const facets: MiuraFacet[] = []
  for (let row = 0; row < sheet.rows; row++) {
    for (let column = 0; column < sheet.columns; column++) {
      const tl = creaseY(sheet, column, row)
      const tr = creaseY(sheet, column + 1, row)
      const bl = creaseY(sheet, column, row + 1)
      const br = creaseY(sheet, column + 1, row + 1)
      const y = Math.min(tl, tr)
      facets.push({
        column,
        row,
        x: column * w,
        y,
        width: w,
        height: Math.max(bl, br) - y,
        outline: [
          [0, tl - y],
          [w, tr - y],
          [w, br - y],
          [0, bl - y],
        ],
      })
    }
  }
  return facets
}

/** The row whose first facet ends up on top of the closed stack. The rows below it slide under. */
export function miuraTopRow(sheet: MiuraSheet) {
  return sheet.rows - 1
}

/** The creases as SVG path data, in sheet px. */
export function miuraCreases(sheet: MiuraSheet) {
  const { w } = measure(sheet)
  let d = ""
  for (let c = 1; c < sheet.columns; c++) d += `M${c * w} 0V${sheet.height}`
  for (let r = 1; r < sheet.rows; r++) {
    for (let c = 0; c <= sheet.columns; c++) d += `${c ? "L" : "M"}${c * w} ${creaseY(sheet, c, r)}`
  }
  return d
}

/** A column's width and a row's height, as shares of their creases, when facets tilt by acos(cosTilt). */
function spread(cosTilt: number, angle: number) {
  const ct = cosTilt * Math.tan(angle)
  return {
    across: ct / Math.sqrt(1 + ct * ct),
    down: Math.sqrt(1 - (1 - cosTilt * cosTilt) * Math.sin(angle) ** 2),
  }
}

/**
 * The tilt at which the sheet is `progress` open. Width opens early in a Miura fold and height late,
 * so progress is the average of the two. There's no closed form for that: bisect.
 */
function cosTiltAt(progress: number, angle: number, closed: number) {
  if (progress >= 1) return 1
  if (progress <= 0) return closed
  const a = spread(closed, angle)
  const b = spread(1, angle)
  let lo = closed
  let hi = 1
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2
    const s = spread(mid, angle)
    const done = ((s.across - a.across) / (b.across - a.across) + (s.down - a.down) / (b.down - a.down)) / 2
    if (done < progress) lo = mid
    else hi = mid
  }
  return (lo + hi) / 2
}

/** Rotation taking the frame (u, v, n) part of the way back to the screen axes. */
function turnTowards(u: Vec3, v: Vec3, n: Vec3, amount: number) {
  // The rows of the inverse are the frame's own axes.
  const cos = Math.min(1, Math.max(-1, (u[0] + v[1] + n[2] - 1) / 2))
  const angle = Math.acos(cos)
  const s = 2 * Math.sin(angle)
  if (angle * amount < 1e-5 || Math.abs(s) < 1e-6) return (p: Vec3) => p
  const axis: Vec3 = [(n[1] - v[2]) / s, (u[2] - n[0]) / s, (v[0] - u[1]) / s]
  const a = angle * amount
  const c = Math.cos(a)
  return (p: Vec3): Vec3 =>
    add(add([p[0] * c, p[1] * c, p[2] * c], cross(axis, p), Math.sin(a)), axis, dot(axis, p) * (1 - c))
}

/**
 * Places every facet for a sheet that is `progress` open: 0 is the closed stack, 1 is flat.
 * Progress is shared between width and height, so the sheet visibly grows both ways under a drag.
 * With `cover` the stack closes with its back to the viewer and turns over on the way open.
 */
export function miuraPose(
  sheet: MiuraSheet,
  progress: number,
  { cover = false, closedScale = 1 }: { cover?: boolean; closedScale?: number } = {}
): MiuraPose {
  const p = Math.min(1, Math.max(0, progress))
  const top = miuraTopRow(sheet)
  const { w, h, lean } = measure(sheet)
  const angle = rad(90 - sheet.skew)
  const edge = w / Math.sin(angle)
  const closed = CLOSED / (Math.tan(angle) * Math.sqrt(1 - CLOSED * CLOSED))
  const tilt = Math.acos(cosTiltAt(p, angle, closed))
  const { across, down } = spread(Math.cos(tilt), angle)
  const S = edge * across
  const V = edge * Math.sqrt(1 - across * across)
  const H = h * Math.sin(tilt) * Math.sin(angle) * (cover === (top % 2 === 0) ? 1 : -1)
  const L = h * down

  const vertex = (c: number, r: number): Vec3 => [c * S, r * L + (c % 2 ? V : 0) - lean / 2, r % 2 ? H : 0]
  const frame = (c: number, r: number) => {
    const o = vertex(c, r)
    const side = add(vertex(c, r + 1), o, -1)
    const v: Vec3 = [side[0] / h, side[1] / h, side[2] / h]
    const slant = c % 2 ? -lean : lean
    const over = add(add(vertex(c + 1, r), o, -1), v, -slant)
    const u: Vec3 = [over[0] / w, over[1] / w, over[2] / w]
    return { o, u, v, n: cross(u, v) }
  }

  // Closed, look straight at the top facet. Open, look straight at the sheet.
  const front = frame(0, top)
  const face = turnTowards(front.u, front.v, front.n, tilt / Math.acos(closed))
  const flip = cover ? Math.PI * (1 - p) ** 1.5 : 0
  const [cf, sf] = [Math.cos(flip), Math.sin(flip)]
  const view = (q: Vec3): Vec3 => {
    const [x, y, z] = face(q)
    return [x * cf + z * sf, y, z * cf - x * sf]
  }

  const lo: Vec3 = [Infinity, Infinity, Infinity]
  const hi: Vec3 = [-Infinity, -Infinity, -Infinity]
  for (let r = 0; r <= sheet.rows; r++) {
    for (let c = 0; c <= sheet.columns; c++) {
      const q = view(vertex(c, r))
      for (let k = 0; k < 3; k++) {
        lo[k] = Math.min(lo[k], q[k])
        hi[k] = Math.max(hi[k], q[k])
      }
    }
  }
  const scale = mix(closedScale, 1, p)
  const cx = (lo[0] + hi[0]) / 2
  const cy = (lo[1] + hi[1]) / 2
  const cz = hi[2]

  const facets = miuraFacets(sheet).map((facet) => {
    const { o, u, v, n } = frame(facet.column, facet.row)
    const originY = facet.row * h + (facet.column % 2 ? lean / 2 : -lean / 2)
    const corner = view(add(o, v, facet.y - originY))
    const [U, W, N] = [view(u), view(v), view(n)]
    const at = [
      (corner[0] - cx) * scale + sheet.width / 2,
      (corner[1] - cy) * scale + sheet.height / 2,
      (corner[2] - cz) * scale,
    ]
    const m = [...U.map((k) => k * scale), 0, ...W.map((k) => k * scale), 0, ...N.map((k) => k * scale), 0, ...at, 1]
    return { matrix: `matrix3d(${m.map((k) => +k.toFixed(5)).join(",")})`, normal: N }
  })

  return {
    facets,
    bounds: {
      width: Math.min(sheet.width, (hi[0] - lo[0]) * scale),
      height: Math.min(sheet.height, (hi[1] - lo[1]) * scale),
    },
  }
}
