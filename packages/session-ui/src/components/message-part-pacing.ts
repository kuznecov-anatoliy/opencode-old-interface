export const TEXT_RENDER_PACE_MS = 24
export const TEXT_RENDER_IMMEDIATE = 512
const TEXT_RENDER_SNAP = /[\s.,!?;:)\]]/

type PacingHandle = Parameters<typeof clearTimeout>[0]

export type PacingTimers = {
  setTimeout: (handler: () => void, timeout?: number) => PacingHandle
  clearTimeout: (handle: PacingHandle) => void
}

const defaultTimers: PacingTimers = {
  setTimeout: (handler, timeout) => setTimeout(handler, timeout),
  clearTimeout: (handle) => clearTimeout(handle),
}

export function step(size: number) {
  if (size <= 12) return 2
  if (size <= 48) return 4
  if (size <= 96) return 8
  return Math.min(256, Math.ceil(size / 4))
}

export function next(text: string, start: number) {
  const end = Math.min(text.length, start + step(text.length - start))
  const max = Math.min(text.length, end + 8)
  for (let i = end; i < max; i++) {
    if (TEXT_RENDER_SNAP.test(text[i] ?? "")) return i + 1
  }
  return end
}

export function createPacing(input: {
  getValue: () => string
  getLive?: () => boolean
  setValue: (value: string) => void
  timers?: PacingTimers
}) {
  const timers = input.timers ?? defaultTimers
  let shown = input.getValue()
  let timeout: PacingHandle

  const clear = () => {
    if (timeout === undefined) return
    timers.clearTimeout(timeout)
    timeout = undefined
  }

  const sync = (text: string) => {
    shown = text
    input.setValue(text)
  }

  const run = () => {
    timeout = undefined
    const text = input.getValue()
    if (!input.getLive?.()) {
      sync(text)
      return
    }
    if (!text.startsWith(shown) || text.length <= shown.length) {
      sync(text)
      return
    }
    if (text.length - shown.length <= TEXT_RENDER_IMMEDIATE) {
      sync(text)
      return
    }
    const end = next(text, shown.length)
    sync(text.slice(0, end))
    if (end < text.length) timeout = timers.setTimeout(run, TEXT_RENDER_PACE_MS)
  }

  const update = () => {
    const text = input.getValue()
    if (!input.getLive?.()) {
      clear()
      sync(text)
      return
    }
    if (!text.startsWith(shown) || text.length < shown.length) {
      clear()
      sync(text)
      return
    }
    if (text.length - shown.length <= TEXT_RENDER_IMMEDIATE) {
      if (timeout === undefined) timeout = timers.setTimeout(run, 0)
      return
    }
    if (text.length === shown.length || timeout !== undefined) return
    timeout = timers.setTimeout(run, TEXT_RENDER_PACE_MS)
  }

  return { update, dispose: clear, shown: () => shown }
}
