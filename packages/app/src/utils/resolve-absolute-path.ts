export function isAbsolutePath(input: string) {
  if (input.startsWith("\\\\")) return true
  if (isForwardUnc(input)) return true
  if (/^[A-Za-z]:[\\/]/.test(input)) return true
  if (input.startsWith("/")) return true
  return false
}

function isForwardUnc(input: string) {
  const m = input.match(/^\/\/([^/]+)\/([^/]+)/)
  if (!m) return false
  if (/^[A-Za-z]:$/.test(m[1])) return false
  return true
}

function isWindowsDriveAbs(input: string) {
  return /^[A-Za-z]:[\\/]/.test(input)
}

function isWindowsDriveRelative(input: string) {
  return /^[A-Za-z]:[^\\/]/.test(input) || /^[A-Za-z]:$/.test(input)
}

function isWindowsRoot(root: string) {
  return /^[A-Za-z]:/.test(root) || root.startsWith("\\") || isForwardUnc(root)
}

function rootStyle(root: string) {
  if (root.includes("\\")) return "\\"
  if (root.includes("/")) return "/"
  if (/^[A-Za-z]:$/.test(root)) return "\\"
  return "/"
}

function normalizeSegments(segments: string[], min: number) {
  const out: string[] = []
  for (const seg of segments) {
    if (!seg || seg === ".") continue
    if (seg === "..") {
      if (out.length > min) out.pop()
      continue
    }
    out.push(seg)
  }
  return out
}

function normalizeWindowsPath(abs: string, sep: string) {
  const s = abs.replace(/\//g, "\\")
  if (s.startsWith("\\\\")) {
    const parts = s.slice(2).split("\\").filter((p) => p.length > 0)
    const server = parts[0] ?? ""
    const share = parts[1] ?? ""
    const rest = normalizeSegments(parts.slice(2), 0)
    let out = "\\\\" + server
    if (share) out += "\\" + share
    if (rest.length) out += "\\" + rest.join("\\")
    return out
  }

  const drive = s.match(/^([A-Za-z]:)(.*)$/)
  if (drive) {
    const d = drive[1]
    const restRaw = (drive[2] ?? "").replace(/^[\\]+/, "")
    const rest = normalizeSegments(restRaw.split("\\").filter((p) => p.length > 0), 0)
    const body = rest.join(sep)
    if (!body) return d + sep
    return d + sep + body
  }

  const rest = normalizeSegments(s.split("\\").filter((p) => p.length > 0), 0)
  return (sep === "/" ? "/" : "\\") + rest.join(sep)
}

function normalizePosixPath(abs: string) {
  const rest = normalizeSegments(abs.split("/").filter((p) => p.length > 0), 0)
  return "/" + rest.join("/")
}

function trimEndSep(input: string) {
  if (/^[A-Za-z]:[\\/]?$/.test(input)) return input.replace(/[\\/]+$/, "")
  if (input === "/") return input
  if (/^[A-Za-z]:$/.test(input)) return input
  return input.replace(/[\\/]+$/, "")
}

function joinWindows(base: string, rel: string) {
  const sep = rootStyle(base)
  const cleanRel = rel.replace(/^\.([\\/])/, "").replace(/^[\\/]+/, "")
  if (!cleanRel) return normalizeWindowsPath(trimEndSep(base) + sep, sep)
  return normalizeWindowsPath(trimEndSep(base) + sep + cleanRel, sep)
}

function joinPosix(base: string, rel: string) {
  const cleanRel = rel.replace(/^\.([\\/])/, "").replace(/^\/+/, "")
  if (!cleanRel) return normalizePosixPath(trimEndSep(base) + "/")
  return normalizePosixPath(trimEndSep(base) + "/" + cleanRel)
}

function isPosixUnderRoot(root: string, value: string) {
  const base = trimEndSep(root)
  if (base === "/") return value.startsWith("/")
  const normBase = normalizePosixPath(base)
  const normValue = normalizePosixPath(value)
  return normValue === normBase || normValue.startsWith(normBase + "/")
}

export function resolveAbsolutePath(root: string, input: string) {
  const value = (input ?? "").trim()
  if (!value) return value
  const base = (root ?? "").trim()

  if (base && isWindowsRoot(base)) {
    if (value.startsWith("\\\\") || isForwardUnc(value)) return normalizeWindowsPath(value, rootStyle(base))
    if (isWindowsDriveAbs(value)) return normalizeWindowsPath(value, rootStyle(base))
    if (isWindowsDriveRelative(value)) return value
    if (/^\/[A-Za-z]:[\\/]/.test(value)) return normalizeWindowsPath(value.slice(1), rootStyle(base))
    return joinWindows(base, value)
  }

  if (value.startsWith("\\\\") || isForwardUnc(value)) return normalizeWindowsPath(value, base ? rootStyle(base) : "\\")
  if (isWindowsDriveAbs(value)) return normalizeWindowsPath(value, "\\")
  if (isWindowsDriveRelative(value)) return value

  if (value.startsWith("/")) return normalizePosixPath(value)

  if (!base) return value
  if (base.startsWith("/")) return joinPosix(base, value)

  const sep = rootStyle(base)
  const joined = trimEndSep(base) + sep + value.replace(/^\.([\\/])/, "").replace(/^[\\/]+/, "")
  if (isWindowsRoot(joined)) return normalizeWindowsPath(joined, sep)
  return joined
}

export function resolveProjectPath(root: string, input: string) {
  const value = (input ?? "").trim()
  if (!value) return value
  const base = (root ?? "").trim()

  if (base && isWindowsRoot(base)) {
    if (value.startsWith("\\\\") || isForwardUnc(value)) return normalizeWindowsPath(value, rootStyle(base))
    if (isWindowsDriveAbs(value)) return normalizeWindowsPath(value, rootStyle(base))
    if (isWindowsDriveRelative(value)) return value
    if (/^\/[A-Za-z]:[\\/]/.test(value)) return normalizeWindowsPath(value.slice(1), rootStyle(base))
    return joinWindows(base, value)
  }

  if (value.startsWith("\\\\") || isForwardUnc(value)) return normalizeWindowsPath(value, base ? rootStyle(base) : "\\")
  if (isWindowsDriveAbs(value)) return normalizeWindowsPath(value, "\\")
  if (isWindowsDriveRelative(value)) return value

  if (value.startsWith("/")) {
    if (base.startsWith("/") && isPosixUnderRoot(base, value)) return normalizePosixPath(value)
    if (!base) return normalizePosixPath(value)
    if (base.startsWith("/")) return joinPosix(base, value)
    return normalizePosixPath(value)
  }

  if (!base) return value
  if (base.startsWith("/")) return joinPosix(base, value)

  const sep = rootStyle(base)
  const joined = trimEndSep(base) + sep + value.replace(/^\.([\\/])/, "").replace(/^[\\/]+/, "")
  if (isWindowsRoot(joined)) return normalizeWindowsPath(joined, sep)
  return joined
}
