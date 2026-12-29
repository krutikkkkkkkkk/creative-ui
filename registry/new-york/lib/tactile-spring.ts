import * as React from "react"

type SpringOptions = { stiffness?: number; damping?: number; precision?: number }

/** One number on a spring. Drag it with `set`, let go with `to`, and it keeps the speed it had. */
export class Spring {
  value: number
  velocity = 0
  goal: number
  onFrame: (value: number, velocity: number) => void = () => {}
  onRest: () => void = () => {}
  private frame = 0
  private readonly stiffness: number
  private readonly damping: number
  private readonly precision: number

  constructor(value: number, { stiffness = 170, damping = 22, precision = 0.0005 }: SpringOptions = {}) {
    this.value = value
    this.goal = value
    this.stiffness = stiffness
    this.damping = damping
    this.precision = precision
  }

  get moving() {
    return this.frame !== 0
  }

  /** Goes there at once. Use it while a pointer is down. */
  set(value: number) {
    this.stop()
    this.value = value
    this.goal = value
    this.velocity = 0
    this.onFrame(value, 0)
  }

  /** Springs there from wherever it is. Jumps instead when the visitor prefers reduced motion. */
  to(goal: number, velocity = this.velocity) {
    this.goal = goal
    this.velocity = velocity
    if (prefersReducedMotion()) {
      this.set(goal)
      this.onRest()
      return
    }
    if (this.frame) return
    let last = performance.now()
    const step = (now: number) => {
      // Fixed small steps keep the spring stable when a frame is late.
      let dt = Math.min(0.064, (now - last) / 1000)
      last = now
      while (dt > 0) {
        const h = Math.min(dt, 0.008)
        this.velocity += (this.stiffness * (this.goal - this.value) - this.damping * this.velocity) * h
        this.value += this.velocity * h
        dt -= h
      }
      if (Math.abs(this.goal - this.value) < this.precision && Math.abs(this.velocity) < this.precision * 10) {
        this.frame = 0
        this.value = this.goal
        this.velocity = 0
        this.onFrame(this.value, 0)
        this.onRest()
        return
      }
      this.frame = requestAnimationFrame(step)
      this.onFrame(this.value, this.velocity)
    }
    this.frame = requestAnimationFrame(step)
  }

  stop() {
    cancelAnimationFrame(this.frame)
    this.frame = 0
  }
}

/** A spring that lives as long as the component. `onFrame` writes straight to the DOM, so nothing re-renders. */
export function useSpring(
  initial: number,
  onFrame: (value: number, velocity: number) => void,
  options?: SpringOptions & { onRest?: () => void }
) {
  const [spring] = React.useState(() => new Spring(initial, options))
  const onRest = options?.onRest
  useIsoLayoutEffect(() => {
    spring.onFrame = onFrame
    spring.onRest = onRest ?? (() => {})
  })
  React.useEffect(() => () => spring.stop(), [spring])
  return spring
}

/** Speed of the last few moves, in units per second. Seed it on pointerdown: a flick can be a single move. */
export class Flick {
  private samples: { t: number; v: number }[]
  constructor(t: number, v: number) {
    this.samples = [{ t, v }]
  }
  add(t: number, v: number) {
    this.samples.push({ t, v })
    if (this.samples.length > 6) this.samples.shift()
  }
  speed(now: number) {
    const recent = this.samples.filter((s) => now - s.t < 90)
    const a = recent[0]
    const b = recent[recent.length - 1]
    return a && b && b.t > a.t ? ((b.v - a.v) / (b.t - a.t)) * 1000 : 0
  }
}

export const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
