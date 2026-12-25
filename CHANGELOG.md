# Changelog

## Unreleased — documentation

- Added a full Chinese introduction: `README.zh-CN.md`.
- Added a curated “References we studied” section to `README.md` (and the Chinese README): official design systems, standards, featured website and App references, direct links, and the 10 most-installed Skills from the survey.
- Added `REFERENCES.md`, the complete source ledger for all 78 Design Menu cards (66 linked cards, 53 unique URLs; 12 synthesized layouts), with source type and confidence.
- No code, Design Menu data or runtime behaviour changed.

## v1.1.0 — 2026-12-25

- Added the **Design Menu**: 78 cards across 20 website styles, 20 App interfaces, 12 layouts, 8 palettes, 8 typography pairings and 10 reference cards.
- Added `design-menu.html` / `.css` / `.js` / `.data.js` and `design-menu.manifest.json` (schema `design-menu/1`).
- Added `scripts/menu-lookup.mjs` (read only the selected IDs) and `scripts/build-menu-data.mjs` (validate + emit page data).
- Added `references/design-menu.md` and the 21-skill survey under `references/research/`.
- Added selection rules: one shared Web/App primary, ≤2 layouts, ≤1 palette, ≤1 type pairing, ≤3 references, ≤8 total; DM1 prompt with a 1100-character hard cap.
- Added confidence labels and capture notes. Backfilled `APP-03` (Overcast) and `APP-06` (Calm) with official App Store screenshots; all 78 cards now have covers (64 high, 14 medium, 0 low confidence).
- No starter breaking changes; existing atlas, lookup, token and design-check commands remain compatible.

## v1.0.0 — 2026-12-25

- Initial public release: indexed atlas lookup, closed design tokens, design-check static + rendered audit, starter profile and selftest fixtures.
