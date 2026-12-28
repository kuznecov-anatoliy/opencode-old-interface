import { ContextMenu } from "@opencode-ai/ui/context-menu"
import { showToast } from "@/utils/toast"
import type { ParentProps } from "solid-js"
import { useLanguage } from "@/context/language"
import { usePlatform } from "@/context/platform"
import { useServer } from "@/context/server"
import { useSDK } from "@/context/sdk"
import { isAbsolutePath, resolveProjectPath } from "@/utils/resolve-absolute-path"
import { fileManagerApp } from "@/utils/file-manager"

const errorMessage = (err: unknown) => (err instanceof Error ? err.message : String(err))

export function FileContextMenu(props: ParentProps<{ path: string }>) {
  const language = useLanguage()
  const platform = usePlatform()
  const server = useServer()
  const sdk = useSDK()

  const absolute = () => resolveProjectPath(sdk().directory, props.path)

  const canReveal = () =>
    platform.platform === "desktop" && typeof platform.revealPath === "function" && server.isLocal()

  const revealLabel = () => {
    const os = platform.platform === "desktop" ? platform.os : undefined
    if (os === "macos" || os === "windows" || os === "linux") return language.t(fileManagerApp(os).actionLabel)
    if (typeof navigator === "object") {
      const v = navigator.platform || navigator.userAgent
      if (/Mac/i.test(v)) return language.t(fileManagerApp("macos").actionLabel)
      if (/Win/i.test(v)) return language.t(fileManagerApp("windows").actionLabel)
    }
    return language.t(fileManagerApp("linux").actionLabel)
  }

  const fail = (value?: string) => {
    showToast({
      variant: "error",
      title: language.t("common.requestFailed"),
      description: value,
    })
  }

  const resolved = () => {
    const value = absolute().trim()
    if (!value || !isAbsolutePath(value)) return
    return value
  }

  const copyPath = async () => {
    const value = resolved()
    if (!value) {
      fail(absolute())
      return
    }
    try {
      await navigator.clipboard.writeText(value)
      showToast({
        variant: "success",
        icon: "circle-check",
        title: language.t("session.share.copy.copied"),
        description: value,
      })
    } catch (err) {
      showToast({
        variant: "error",
        title: language.t("common.requestFailed"),
        description: errorMessage(err),
      })
    }
  }

  const revealPath = async () => {
    const value = resolved()
    if (!value) {
      fail(absolute())
      return
    }
    if (!canReveal() || !platform.revealPath) return
    try {
      const ok = await platform.revealPath(value)
      if (ok) return
      fail(value)
    } catch (err) {
      showToast({
        variant: "error",
        title: language.t("common.requestFailed"),
        description: errorMessage(err),
      })
    }
  }

  return (
    <ContextMenu>
      <ContextMenu.Trigger as="div" class="contents">
        {props.children}
      </ContextMenu.Trigger>
      <ContextMenu.Portal>
        <ContextMenu.Content>
          <ContextMenu.Item onSelect={() => void copyPath()}>
            <ContextMenu.ItemLabel>{language.t("session.header.open.copyPath")}</ContextMenu.ItemLabel>
          </ContextMenu.Item>
          {canReveal() && (
            <ContextMenu.Item onSelect={() => void revealPath()}>
              <ContextMenu.ItemLabel>{revealLabel()}</ContextMenu.ItemLabel>
            </ContextMenu.Item>
          )}
        </ContextMenu.Content>
      </ContextMenu.Portal>
    </ContextMenu>
  )
}
