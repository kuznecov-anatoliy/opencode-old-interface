import { expect, test } from "bun:test"
import {
  canReuseCodeTokens,
  rememberCodeTokens,
  reusableCodeTokens,
  shouldResetCodeTokens,
  type LatestCodeState,
} from "./markdown-code-state"

const previous = {
  language: "ts",
  generation: 1,
  stableCount: 3,
  unstable: [],
  raw: "```ts\nconst x = 1\n```",
}

const candidate = {
  language: "ts",
  generation: 1,
  stableCount: 3,
  raw: previous.raw,
}

test("resets tokens for a non-prefix replacement with the same generation and token count", () => {
  expect(
    shouldResetCodeTokens(previous, {
      language: "ts",
      generation: 1,
      stableCount: 3,
      raw: "```ts\nlet y = 2\n```",
    }),
  ).toBe(true)
})

test("retains tokens for an append-only streaming update", () => {
  expect(
    shouldResetCodeTokens(previous, {
      language: "ts",
      generation: 1,
      stableCount: 4,
      raw: `${previous.raw}\nmore`,
    }),
  ).toBe(false)
})

test("does not reuse tokens across languages", () => {
  expect(canReuseCodeTokens(previous, { ...candidate, language: "js" })).toBe(false)
})

test("does not reuse tokens across generations", () => {
  expect(canReuseCodeTokens(previous, { ...candidate, generation: 2 })).toBe(false)
})

test("does not reuse tokens when the stable token count shrinks", () => {
  expect(canReuseCodeTokens(previous, { ...candidate, stableCount: 2 })).toBe(false)
})

test("does not reuse tokens for a non-prefix raw", () => {
  expect(canReuseCodeTokens(previous, { ...candidate, raw: "```ts\nlet y = 2\n```" })).toBe(false)
})

test("does not reuse tokens without a previous render", () => {
  expect(canReuseCodeTokens(undefined, candidate)).toBe(false)
})

test("reuses tokens for a valid prefix extension", () => {
  expect(canReuseCodeTokens(previous, { ...candidate, stableCount: 4, raw: `${previous.raw}\nmore` })).toBe(true)
})

test("does not reuse a completed render for the same key", () => {
  const latest = new Map<string, LatestCodeState>()
  rememberCodeTokens(latest, "key", { ...previous, stable: [] }, true)
  expect(reusableCodeTokens(latest, "key", candidate)).toBeUndefined()

  rememberCodeTokens(latest, "key", { ...previous, stable: [] }, false)
  expect(reusableCodeTokens(latest, "key", candidate)).toEqual({ ...previous, stable: [] })
  expect(reusableCodeTokens(latest, "other", candidate)).toBeUndefined()
})
