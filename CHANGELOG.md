# Changelog

All notable changes to this fork are documented here, based on repository releases and commit history.
This project is an unofficial fork of [anomalyco/opencode](https://github.com/anomalyco/opencode).

## [1.18.37] - 2026-12-28

### Added
- Context menu on right-click for files and folders in the project tree (legacy and new layout) and in search results: "Copy path" and "Show in Explorer" (desktop, local projects).

### Changed
- Updated README/SEO text and reassigned historical release metadata to the `1.x` line for consistency.

## [1.18.36] - 2026-12-23

### Changed
- Returned fork versioning to the `1.x` line (`1.18.36`) to match the legacy-UI base line; independent fork patch counter.
- Session UI performance: paced/coalesced streaming message updates (`c4cc6e52c`).
- Session UI performance: incremental markdown streaming with keyed parse queue (`7bab83408`).

### Fixed
- Renamed local `tool_search` handling for OpenAI-compatible providers and skipped `reasoning_details` injection (`0d037e148`).
- CI/docs cleanup around renderer version checks and versioning notes.

## [1.18.35] - 2026-12-19 (historical release)

### Notes
- Historical release; release/tag numbering aligned to the `1.x` line in Dec 2026 (previously published under a temporary numbering experiment).
- Not part of the intended ongoing release line after `1.18.36`.

## [1.18.34] - 2026-10-05 (historical release)

### Notes
- Historical release; release/tag numbering aligned to the `1.x` line in Dec 2026 (see 1.18.35 note).

## [1.18.33] - 2026-10-05 (historical release)

### Notes
- Historical release; release/tag numbering aligned to the `1.x` line in Dec 2026 (see 1.18.35 note).

## [1.18.32] - 2026-09-15

### Notes
- Earlier `1.x` fork release on the legacy-UI line (see GitHub release notes/assets for exact packaged artifacts).
