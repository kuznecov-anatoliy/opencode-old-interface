import { isAbsolutePath, resolveAbsolutePath, resolveProjectPath } from "./resolve-absolute-path"

describe("resolveAbsolutePath", () => {
  test("normalizes absolute posix path", () => {
    expect(resolveAbsolutePath("/repo", "/repo/src/a.ts")).toBe("/repo/src/a.ts")
    expect(resolveAbsolutePath("/repo", "/etc/../passwd")).toBe("/passwd")
  })

  test("joins posix root and relative path", () => {
    expect(resolveAbsolutePath("/repo", "src/a.ts")).toBe("/repo/src/a.ts")
    expect(resolveAbsolutePath("/repo/", "src/a.ts")).toBe("/repo/src/a.ts")
  })

  test("handles ./ prefix", () => {
    expect(resolveAbsolutePath("/repo", "./src/a.ts")).toBe("/repo/src/a.ts")
  })

  test("normalizes absolute windows drive path", () => {
    expect(resolveAbsolutePath("C:\\repo", "C:\\repo\\src\\a.ts")).toBe("C:\\repo\\src\\a.ts")
    expect(resolveAbsolutePath("C:/repo", "C:/repo/src/a.ts")).toBe("C:/repo/src/a.ts")
    expect(resolveAbsolutePath("C:\\repo", "C:\\foo\\..\\bar")).toBe("C:\\bar")
    expect(resolveAbsolutePath("C:\\repo", "C:/foo/../bar")).toBe("C:\\bar")
  })

  test("joins windows root and relative path", () => {
    expect(resolveAbsolutePath("C:\\repo", "src\\a.ts")).toBe("C:\\repo\\src\\a.ts")
    expect(resolveAbsolutePath("C:\\repo\\", "src\\a.ts")).toBe("C:\\repo\\src\\a.ts")
    expect(resolveAbsolutePath("C:/repo", "src/a.ts")).toBe("C:/repo/src/a.ts")
  })

  test("treats leading slash/backslash as relative for windows root", () => {
    expect(resolveAbsolutePath("C:\\repo", "/src/a.ts")).toBe("C:\\repo\\src\\a.ts")
    expect(resolveAbsolutePath("C:\\repo", "\\src\\a.ts")).toBe("C:\\repo\\src\\a.ts")
    expect(resolveAbsolutePath("C:/repo", "/src/a.ts")).toBe("C:/repo/src/a.ts")
    expect(resolveAbsolutePath("\\\\server\\share", "/dir/file.txt")).toBe("\\\\server\\share\\dir\\file.txt")
    expect(resolveAbsolutePath("\\\\server\\share", "\\dir\\file.txt")).toBe("\\\\server\\share\\dir\\file.txt")
  })

  test("handles UNC roots and forward-slash UNC inputs", () => {
    expect(resolveAbsolutePath("\\\\server\\share", "dir\\file.txt")).toBe("\\\\server\\share\\dir\\file.txt")
    expect(resolveAbsolutePath("\\\\server\\share\\", "dir\\file.txt")).toBe("\\\\server\\share\\dir\\file.txt")
    expect(resolveAbsolutePath("C:\\repo", "//server/share/x")).toBe("\\\\server\\share\\x")
    expect(resolveAbsolutePath("//server/share", "//server/share/dir/file.txt")).toBe("\\\\server\\share\\dir\\file.txt")
    expect(resolveAbsolutePath("", "//server/share/x")).toBe("\\\\server\\share\\x")
  })

  test("preserves spaces and unicode", () => {
    expect(resolveAbsolutePath("C:\\My Repo", "папка\\файл 1.txt")).toBe("C:\\My Repo\\папка\\файл 1.txt")
    expect(resolveAbsolutePath("/home/user/My Repo", "папка/файл 1.txt")).toBe("/home/user/My Repo/папка/файл 1.txt")
  })

  test("normalizes dot segments without escaping root", () => {
    expect(resolveAbsolutePath("C:\\repo", "src\\..\\a.ts")).toBe("C:\\repo\\a.ts")
    expect(resolveAbsolutePath("C:\\repo", "..\\a.ts")).toBe("C:\\a.ts")
    expect(resolveAbsolutePath("/repo", "../a.ts")).toBe("/a.ts")
    expect(resolveAbsolutePath("C:\\", "..\\a.ts")).toBe("C:\\a.ts")
  })

  test("keeps separator style of root", () => {
    expect(resolveAbsolutePath("C:\\", "src/a.ts")).toBe("C:\\src\\a.ts")
    expect(resolveAbsolutePath("C:/", "src/a.ts")).toBe("C:/src/a.ts")
    expect(resolveAbsolutePath("C:", "src/a.ts")).toBe("C:\\src\\a.ts")
  })

  test("does not mangle drive-relative path without slash", () => {
    expect(resolveAbsolutePath("C:\\repo", "C:foo")).toBe("C:foo")
    expect(resolveAbsolutePath("C:\\repo", "C:")).toBe("C:")
  })

  test("normalizes malformed /C:/foo drive path", () => {
    expect(resolveAbsolutePath("C:\\repo", "/C:/foo")).toBe("C:\\foo")
  })

  test("empty or missing root returns input", () => {
    expect(resolveAbsolutePath("", "src/a.ts")).toBe("src/a.ts")
    expect(resolveAbsolutePath("", "/abs/a.ts")).toBe("/abs/a.ts")
  })

  test("isAbsolutePath detects cases", () => {
    expect(isAbsolutePath("/a")).toBe(true)
    expect(isAbsolutePath("C:/a")).toBe(true)
    expect(isAbsolutePath("C:\\a")).toBe(true)
    expect(isAbsolutePath("\\\\server\\share")).toBe(true)
    expect(isAbsolutePath("//server/share/x")).toBe(true)
    expect(isAbsolutePath("C:")).toBe(false)
    expect(isAbsolutePath("C:foo")).toBe(false)
    expect(isAbsolutePath("a/b")).toBe(false)
    expect(isAbsolutePath("foo.ts")).toBe(false)
  })
})

describe("resolveProjectPath", () => {
  test("joins relative posix paths under project root", () => {
    expect(resolveProjectPath("/home/user/proj", "src/a.ts")).toBe("/home/user/proj/src/a.ts")
    expect(resolveProjectPath("/home/user/proj", "/src/a.ts")).toBe("/home/user/proj/src/a.ts")
  })

  test("keeps real absolute posix path under root", () => {
    expect(resolveProjectPath("/home/user/proj", "/home/user/proj/src/a.ts")).toBe("/home/user/proj/src/a.ts")
  })

  test("handles windows and unc roots", () => {
    expect(resolveProjectPath("C:\\repo", "/src/a.ts")).toBe("C:\\repo\\src\\a.ts")
    expect(resolveProjectPath("C:\\repo", "C:\\repo\\src\\a.ts")).toBe("C:\\repo\\src\\a.ts")
    expect(resolveProjectPath("\\\\server\\share", "/dir/file.txt")).toBe("\\\\server\\share\\dir\\file.txt")
  })

  test("handles edge roots", () => {
    expect(resolveProjectPath("/", "src/a.ts")).toBe("/src/a.ts")
    expect(resolveProjectPath("", "/src/a.ts")).toBe("/src/a.ts")
  })
})
