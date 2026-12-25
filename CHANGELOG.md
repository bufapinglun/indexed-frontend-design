# Changelog

## v1.2.0 — 2026-12-26

- Upgraded the Design Menu to a **Studio**: clicking a card smoothly enlarges it into a split view with a re-drawn live preview on the left and a component picker / details panel on the right. The left pane re-renders in the card's own palette and type; a component click scrolls to and spotlights its block; variant chips update only that block immediately. On narrow screens the panes stack and the dialog is full-screen.
- Added `design-menu.components.json` — **20 component families** (CP-01…CP-20), **54 variant styles** and a 4–6 component **recipe for every one of the 78 cards**. Family, variant and recipe data are validated by `build-menu-data.mjs` and injected into `design-menu.data.js`.
- Added `design-studio.css` / `design-studio.js` and the new Studio markup. Each card has **实时预览 / 参考原图** modes, **组件选配 / 设计详情** tabs, copyable card prompts, source links and confidence notes.
- Added component **点菜**: pick any of a card's 4–6 components with its current variant (≤6 dishes per menu, stored in `localStorage` under `design-menu-components-v1` together with per-card variant choices) and include it independently of the 8-card selection.
- Added `scripts/component-lookup.mjs` (`CP-12:outline`, `button:outline`, `--list`, `--family`, `--json`) so agents read only the picked variant hints.
- Extended the `DM1` prompt with a `组件点菜` block; cards + component dishes are resolved separately. New hard cap: 1600 characters (measured worst case: 8 cards + 6 dishes + 80-char note = 1531; cards only: 1018 / 1097).
- Added a full Chinese introduction: `README.zh-CN.md`; added the curated “References we studied” section to both READMEs; added `REFERENCES.md` with the complete source ledger for all 78 cards (66 linked, 53 unique URLs; 12 synthesized layouts).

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
