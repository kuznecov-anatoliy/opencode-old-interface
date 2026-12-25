# OpenCode Old UI — legacy interface build for Windows

> [!WARNING]
> **Unofficial fork.** This repository is a personal, non-commercial fork of
> [anomalyco/opencode](https://github.com/anomalyco/opencode). It is **not affiliated with,
> endorsed by, or supported by Anomaly or the OpenCode team**. It ships an unsigned
> Windows desktop build with local patches and serves its updates from this fork.
> No warranty of any kind.

An unofficial Windows build that restores the **OpenCode old UI** (legacy interface / old layout)
for people who prefer the classic sidebar-based workflow. If you want to **restore the old OpenCode
interface** instead of the newer layout, this fork provides a ready-to-install desktop build with
auto-updates from this repository.

## What this restores

- **Legacy OpenCode interface** — keeps the older layout available (`oldInterfaceSunset` is set far in the future in this build, so the legacy layout remains selectable for existing profiles).
- **Classic left sidebar navigation** — the legacy layout includes a desktop sidebar rail and side panel for project/session navigation (`LegacyLayout`), unlike the newer layout (`NewLayout`).
- **Free-tier retry (60s)** — when a free-tier usage limit is hit (`FreeUsageLimitError`), the build waits a fixed 60 seconds and retries automatically (no retry-attempt cap for this case; abort/interrupt stops it).
- **Faster streaming UI** — coalesced streaming message updates and incremental markdown streaming in the session UI.
- **Auto-updates from this fork** — the Windows desktop app checks GitHub Releases in this repository.

## Download & install

**Latest release:** https://github.com/kuznecov-anatoliy/opencode-old-interface/releases/latest

**Direct exe download:** https://github.com/kuznecov-anatoliy/opencode-old-interface/releases/latest/download/opencode-desktop-win-x64.exe

### Steps

1. Download the `.exe` file from the link above.
2. Run it. Windows SmartScreen will show a warning because the build is unsigned — click **More info** → **Run anyway**.
3. Done. Future updates are downloaded automatically from this repository.

## Why the old OpenCode UI

Some workflows are simply faster with the classic layout: projects and sessions stay visible in the
sidebar, switching context is direct, and the main navigation does not hide behind newer layout
patterns. This fork exists to keep that legacy OpenCode UI available as a practical Windows build,
not as a theme or a mockup.

## Old UI vs the new layout

| Area | Legacy layout (this fork's default target) | New layout (upstream direction) |
|------|---------------------------------------------|---------------------------------|
| Main navigation | Left desktop sidebar rail + collapsible side panel for projects/sessions/workspaces | No sidebar-rail navigation in the same way |
| Project/session access | Project rail and session list in the side panel | Different layout structure (`NewLayout` / `NewHome` / newer session components) |
| Window behavior | Desktop window can be resized; sidebar can collapse to a 48px rail with hover peek | Different shell behavior |
| Availability in this fork | Kept available by patching the sunset gate | Still present in codebase, but not the focus of this fork |

*Naming note:* the codebase uses names like `LegacyLayout` / `NewLayout` internally. Community
discussions sometimes call these "old UI / V1 UI" and "new UI / V2 UI"; this README uses "legacy/old
layout" and "new layout" to stay close to the code.

## Features

- Restores the legacy OpenCode desktop layout on Windows.
- Keeps classic sidebar-based project and session navigation.
- Retries free-tier limit errors every 60 seconds (fixed wait, no retry-attempt cap for free-tier limit).
- Includes session UI streaming performance patches (coalesced updates, incremental markdown streaming).
- Auto-updates from this repository's GitHub Releases.
- Based on OpenCode `v1.18.30` (upstream tag after this fork's base), with fork-specific patches.

## Compatibility and limitations

- **Platform:** Windows x64 desktop build only (NSIS `.exe`). No macOS/Linux builds are published by this fork.
- **Signing:** unsigned build — Windows SmartScreen warning is expected.
- **Base version:** forked from the OpenCode `1.x` line around `v1.18.30`. This is not the latest upstream release.
- **Version numbers:** this fork publishes its own `1.18.x` releases with an independent patch counter (current: `1.18.36`). The number does not mean "latest upstream 1.18.x".
- **Fresh profile limitation:** on a clean profile, the app may open with the new layout and no switcher may be shown. The legacy UI is currently reliable for existing profiles / profiles that already have the legacy layout selected. This is a known limitation.
- **Not official:** unofficial fork, not affiliated with Anomaly or the OpenCode team.

## FAQ

### Can I restore the old OpenCode UI?
Yes. This fork is a Windows desktop build that keeps the legacy OpenCode interface available. Install it from the releases page linked above.

### How do I get the legacy OpenCode layout back?
Download the latest `.exe`, install it, and use an existing profile where the legacy layout is already selected. On a fresh profile the new layout may appear; see the known limitation above.

### What is the difference between the old OpenCode UI and the new layout?
The legacy layout uses a left sidebar rail and side panel for project/session navigation. The newer layout uses a different shell (`NewLayout`) without that same sidebar-rail navigation model.

### Does this restore the classic left sidebar / project navigation?
Yes. That is the main UI difference this fork keeps available: the legacy sidebar-based project/session navigation.

### Is this an official OpenCode project?
No. It is an unofficial, personal fork of [anomalyco/opencode](https://github.com/anomalyco/opencode), not affiliated with or supported by Anomaly or the OpenCode team.

### Does this work with the latest OpenCode version?
No. This fork is based on OpenCode `v1.18.30` and carries its own patches. It does not track the latest upstream automatically.

### Is this a theme or a complete build?
It is a complete Windows desktop build (Electron app), not a theme or CSS tweak.

### Is this an alternative to the new OpenCode UI?
It is an alternative build for users who prefer the legacy layout. Some people informally call the newer layout "V2 UI", but that is not an official name in this repository.

### Do updates come from this repo?
Yes. The desktop updater points to GitHub Releases in `kuznecov-anatoliy/opencode-old-interface`.

## Upstream, fork origin and attribution

- Upstream project: [anomalyco/opencode](https://github.com/anomalyco/opencode)
- Fork: [kuznecov-anatoliy/opencode-old-interface](https://github.com/kuznecov-anatoliy/opencode-old-interface)
- Base: OpenCode `v1.18.30` (legacy UI line), plus fork patches.
- License: MIT (see [LICENSE](./LICENSE) and upstream attribution).

For upstream documentation, features, and official releases, use the upstream project.

## По-русски

**Что это?** Неофициальная Windows-сборка форка OpenCode, которая возвращает старый (legacy) интерфейс со знакомым левым сайдбаром проектов/сессий.

**Что делает сборка:**
- Возвращает старый layout OpenCode (legacy UI / old layout).
- Оставляет боковую навигацию по проектам и сессиям.
- При лимите бесплатных моделей (`FreeUsageLimitError`) ждёт 60 секунд и повторяет запрос автоматически (без лимита попыток для этого случая).
- Содержит патчи ускорения стриминга в UI.
- Обновляется автоматически из релизов этого репозитория.

**Установка:** скачайте `.exe` с [последнего релиза](https://github.com/kuznecov-anatoliy/opencode-old-interface/releases/latest), запустите, при предупреждении SmartScreen нажмите **«Подробнее»** → **«Выполнить в любом случае»**.

**Ограничения:** только Windows x64, установщик неподписан. База — `v1.18.30` (не последний upstream). На чистом профиле может открыться новый layout без переключателя — известное ограничение; надёжнее всего старый UI работает на существующем профиле.

**Важно:** это неофициальный форк, не связан с командой OpenCode/Anomaly.

## License

MIT — see [LICENSE](./LICENSE). Upstream project: [anomalyco/opencode](https://github.com/anomalyco/opencode).
