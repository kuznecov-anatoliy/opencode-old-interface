import { marked, type Tokens } from "marked"
import remend from "remend"
import { completedProjection } from "./markdown-projection"

export type Block = {
  raw: string
  src: string
  mode: "full" | "live" | "code"
  language?: string
  complete?: boolean
}

export type Projection = {
  text: string
  blocks: Block[]
}

function refs(text: string) {
  if (!text.includes("]:")) return false
  return /^[ \t]{0,3}\[[^\]]+\]:[ \t]*(?:\S+|\r?\n[ \t]+\S+)/m.test(text)
}

function language(value: string | undefined) {
  return value?.trim().split(/\s+/, 1)[0] || undefined
}

function openCode(raw: string) {
  const newline = raw.indexOf("\n")
  return newline < 0 ? "" : raw.slice(newline + 1)
}

function open(raw: string) {
  const match = raw.match(/^[ \t]{0,3}(`{3,}|~{3,})/)
  if (!match) return false
  const mark = match[1]
  if (!mark) return false
  const char = mark[0]
  const size = mark.length
  const last = raw.trimEnd().split("\n").at(-1)?.trim() ?? ""
  return !new RegExp(`^[\\t ]{0,3}${char}{${size},}[\\t ]*$`).test(last)
}

function closesFence(raw: string, suffix: string) {
  const mark = raw.match(/^[ \t]{0,3}(`{3,}|~{3,})/)?.[1]
  if (!mark) return suffix.includes("```") || suffix.includes("~~~")
  return `${raw.slice(-(mark.length - 1))}${suffix}`.includes(mark)
}

function heal(text: string) {
  return remend(text, { linkMode: "text-only" })
}

// A suffix without a line break cannot start a new block, so the tail can be extended in place.
const plainSuffix = /^[^\r\n<]+$/
const blockPrefix = /^(?:[ \t]{0,3}(?:[-+*#>`~|_[\]]|\d)|[ \t]{4,}|\t)/

function insideLine(raw: string) {
  const line = raw.slice(raw.lastIndexOf("\n") + 1)
  if (!line.trim()) return false
  return !blockPrefix.test(line)
}

function extendLive(tail: Block, suffix: string): Block | undefined {
  if (tail.mode !== "live" || suffix.length === 0) return undefined
  if (!plainSuffix.test(suffix)) return undefined
  // Trailing whitespace is attributed to the block by the full lexer; appending it in place can disagree.
  if (/\s$/.test(suffix)) return undefined
  if (tail.raw.length === 0 || tail.raw.endsWith("\r") || tail.raw.endsWith("\n")) return undefined
  if (tail.raw.includes("<")) return undefined
  if (!insideLine(tail.raw)) return undefined
  if (open(tail.src)) return undefined
  // heal(raw) is exactly what a full lex would produce for this live tail, so no extra guard is needed.
  const raw = tail.raw + suffix
  return { ...tail, raw, src: heal(raw) }
}

export function stream(text: string, live: boolean): Block[] {
  if (!live) return completedProjection(text).blocks
  return liveBlocks(text, refs(text))
}

function liveBlocks(text: string, hasRefs: boolean): Block[] {
  if (hasRefs) return [{ raw: text, src: heal(text), mode: "live" }] satisfies Block[]
  return lexBlocks(text)
}

function lexBlocks(text: string): Block[] {
  const tokens = marked.lexer(text)
  const tail = tokens.findLastIndex((token) => token.type !== "space")
  if (tail < 0) return [{ raw: text, src: heal(text), mode: "live" }] satisfies Block[]
  const last = tokens[tail]
  if (!last) return [{ raw: text, src: heal(text), mode: "live" }] satisfies Block[]

  const result: Block[] = []
  for (let index = 0; index < tail; index++) {
    const token = tokens[index]
    if (!token || token.type === "space") continue
    let raw = token.raw
    while (tokens[index + 1]?.type === "space" && index + 1 < tail) raw += tokens[++index]!.raw
    if (token.type === "code") {
      const code = token as Tokens.Code
      result.push({ raw, src: code.text, mode: "code", language: language(code.lang), complete: true })
      continue
    }
    result.push({ raw, src: raw, mode: "full" })
  }

  const raw = tokens
    .slice(tail)
    .map((token) => token.raw)
    .join("")
  if (last.type !== "code") return [...result, { raw, src: heal(raw), mode: "live" }]

  const code = last as Tokens.Code
  if (!open(code.raw))
    return [...result, { raw, src: code.text, mode: "code", language: language(code.lang), complete: true }]
  return [...result, { raw, src: openCode(code.raw), mode: "code", language: language(code.lang) }]
}

function reprojectTail(previous: Projection, text: string): Block[] | undefined {
  const tail = previous.blocks.at(-1)
  if (!tail || tail.mode !== "live") return undefined
  // Include the block before the tail: a list item lexed on its own would otherwise restart the list.
  const before = previous.blocks.at(-2)
  const dropped = before ? 2 : 1
  const start = previous.text.length - tail.raw.length - (before?.raw.length ?? 0)
  if (start < 0) return undefined
  // Reprojecting most of the document saves little and can cost more than a full lex.
  if (start * 4 < text.length) return undefined
  const tailText = text.slice(start)
  if (!tailText.startsWith(`${before?.raw ?? ""}${tail.raw}`)) return undefined
  const blocks = lexBlocks(tailText)
  if (blocks.reduce((size, block) => size + block.raw.length, 0) !== tailText.length) return undefined
  return [...previous.blocks.slice(0, previous.blocks.length - dropped), ...blocks]
}

export function project(previous: Projection | undefined, text: string, live: boolean): Projection {
  if (!live) {
    const current =
      previous?.text === text
        ? previous
        : previous && text.startsWith(previous.text)
          ? project(previous, text, true)
          : undefined
    if (!current) return completedProjection(text)
    return {
      text,
      blocks: current.blocks.map((block) => {
        if (block.mode === "live") return { raw: block.raw, src: block.raw, mode: "full" }
        if (block.mode === "code" && !block.complete) return { ...block, complete: true }
        return block
      }),
    }
  }
  if (!previous || !text.startsWith(previous.text)) return { text, blocks: stream(text, live) }
  if (previous.text === text) return previous
  const suffix = text.slice(previous.text.length)
  if (!suffix) return { text, blocks: stream(text, live) }
  // Reference definitions affect the whole document, so no incremental path is valid for them.
  if (refs(text)) return { text, blocks: liveBlocks(text, true) }
  const tail = previous.blocks.at(-1)
  if (tail?.mode === "live") {
    const block = extendLive(tail, suffix)
    if (block) return { text, blocks: [...previous.blocks.slice(0, -1), block] }
    const blocks = reprojectTail(previous, text)
    if (blocks) return { text, blocks }
    return { text, blocks: liveBlocks(text, false) }
  }
  if (tail?.mode !== "code" || tail.complete || !tail.raw.includes("\n") || closesFence(tail.raw, suffix))
    return { text, blocks: stream(text, live) }
  // A CRLF split or a blank line after the fence opener is normalized away by the lexer.
  if (suffix.includes("\r") || (tail.raw.endsWith("\n") && suffix.startsWith("\n")))
    return { text, blocks: stream(text, live) }
  return {
    text,
    blocks: [
      ...previous.blocks.slice(0, -1),
      {
        ...tail,
        raw: tail.raw + suffix,
        src: tail.src + suffix,
      },
    ],
  }
}
