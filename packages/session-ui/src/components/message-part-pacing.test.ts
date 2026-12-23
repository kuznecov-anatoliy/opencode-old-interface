import { describe, expect, test } from "bun:test"
import { createPacing, next, step } from "./message-part-pacing"

function fakeTimers() {
  let now = 0
  let sequence = 0
  const queue = new Map<number, { at: number; handler: () => void }>()
  const timers = {
    setTimeout(handler: () => void, timeout = 0) {
      const id = ++sequence
      queue.set(id, { at: now + timeout, handler })
      return id
    },
    clearTimeout(handle: unknown) {
      if (typeof handle === "number") queue.delete(handle)
    },
  }
  const runDue = () => {
    let ran = true
    while (ran) {
      ran = false
      for (const [id, job] of [...queue].sort((a, b) => a[1].at - b[1].at)) {
        if (job.at > now) continue
        queue.delete(id)
        job.handler()
        ran = true
        break
      }
    }
  }
  return {
    timers,
    pending: () => queue.size,
    advance(ms: number) {
      now += ms
      runDue()
    },
    drain() {
      while (queue.size > 0) {
        const [id, job] = [...queue].sort((a, b) => a[1].at - b[1].at)[0]
        queue.delete(id)
        now = Math.max(now, job.at)
        job.handler()
      }
    },
  }
}

function setup(input: { text: string; live?: boolean }) {
  const state = { text: input.text, live: input.live ?? true }
  const values: string[] = []
  const clock = fakeTimers()
  const pacing = createPacing({
    getValue: () => state.text,
    getLive: () => state.live,
    setValue: (value) => values.push(value),
    timers: clock.timers,
  })
  return { state, values, clock, pacing }
}

function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let value = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

describe("message part pacing", () => {
  test("coalesces a burst of prefix deltas into few updates", () => {
    const { state, values, clock, pacing } = setup({ text: "" })
    for (let index = 0; index < 500; index++) {
      state.text += "x"
      pacing.update()
      expect(clock.pending()).toBeLessThanOrEqual(1)
    }
    expect(values.length).toBe(0)
    clock.drain()
    expect(values.length).toBeLessThanOrEqual(5)
    expect(values.at(-1)).toBe(state.text)
  })

  test("drains to the exact latest text", () => {
    const { state, values, clock, pacing } = setup({ text: "" })
    state.text = "word ".repeat(400)
    pacing.update()
    clock.drain()
    expect(values.at(-1)).toBe(state.text)
  })

  test("keeps values as prefixes with non-decreasing lengths on seeded deltas", () => {
    const { state, values, clock, pacing } = setup({ text: "" })
    const random = mulberry32(42)
    for (let index = 0; index < 300; index++) {
      state.text += "abcdefgh".slice(0, 1 + Math.floor(random() * 8))
      pacing.update()
      if (random() < 0.3) clock.advance(24)
      for (const value of values) expect(state.text.startsWith(value)).toBe(true)
      for (let i = 1; i < values.length; i++)
        expect(values[i].length).toBeGreaterThanOrEqual(values[i - 1].length)
    }
    clock.drain()
    expect(values.at(-1)).toBe(state.text)
  })

  test("dispose clears the pending timer", () => {
    const { state, clock, pacing } = setup({ text: "" })
    state.text = "hello"
    pacing.update()
    expect(clock.pending()).toBe(1)
    pacing.dispose()
    expect(clock.pending()).toBe(0)
  })

  test("syncs exactly on a non-prefix replacement", () => {
    const { state, values, clock, pacing } = setup({ text: "hello world" })
    state.text = "HELLO"
    pacing.update()
    expect(values).toEqual(["HELLO"])
    expect(clock.pending()).toBe(0)
  })

  test("syncs exactly when streaming stops", () => {
    const { state, values, clock, pacing } = setup({ text: "" })
    state.text = "x".repeat(1000)
    pacing.update()
    expect(clock.pending()).toBe(1)
    state.live = false
    pacing.update()
    expect(values.at(-1)).toBe(state.text)
    expect(clock.pending()).toBe(0)
  })

  test("keeps the incremental step and snap algorithm", () => {
    expect(step(10)).toBe(2)
    expect(step(20)).toBe(4)
    expect(step(60)).toBe(8)
    expect(step(400)).toBe(100)
    expect(next("hello world", 0)).toBe(6)
    expect(next("abcdefghijklmnop", 0)).toBe(4)
  })
})
