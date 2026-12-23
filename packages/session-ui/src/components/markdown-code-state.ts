import type { MarkdownToken } from "./markdown-worker-protocol"

export type RenderedCodeState = {
  language: string
  generation: number
  stableCount: number
  unstable: MarkdownToken[]
  raw: string
}

export type LatestCodeState = RenderedCodeState & {
  stable: MarkdownToken[]
}

export type CodeTokenCandidate = {
  language: string
  generation: number
  stableCount: number
  raw: string
}

export function shouldResetCodeTokens(
  previous: RenderedCodeState | undefined,
  next: { language: string; generation: number; stableCount: number; raw: string },
) {
  return (
    !previous ||
    previous.language !== next.language ||
    previous.generation !== next.generation ||
    next.stableCount < previous.stableCount ||
    !next.raw.startsWith(previous.raw)
  )
}

export function canReuseCodeTokens(previous: RenderedCodeState | undefined, next: CodeTokenCandidate | undefined) {
  return (
    !!previous &&
    !!next &&
    previous.language === next.language &&
    next.generation === previous.generation &&
    next.stableCount >= previous.stableCount &&
    next.raw.startsWith(previous.raw)
  )
}

export function rememberCodeTokens(
  latest: Map<string, LatestCodeState>,
  key: string,
  state: LatestCodeState,
  complete: boolean,
) {
  if (complete) {
    latest.delete(key)
    return
  }
  latest.set(key, state)
}

export function reusableCodeTokens(
  latest: Map<string, LatestCodeState>,
  key: string,
  next: CodeTokenCandidate,
) {
  const previous = latest.get(key)
  return previous && canReuseCodeTokens(previous, next) ? previous : undefined
}
