---
name: indexed-frontend-design
description: Build or review frontend UI with a named design atlas and closed design tokens. Resolves styles, motion, components and layouts by ID, plus Design Menu IDs (WEB/APP/LAY/PAL/TYP/REF) and component dishes (e.g. CP-12:outline), audits raw values, and renders real Playwright screenshots at mobile, tablet and desktop.
metadata:
  version: 2.0.0
---

# Indexed Frontend Design

Keep context small: **names route to exact files**. Read only what the task needs.

## When to Use

- Creating or modifying any page, layout, component, style, form, animation or responsive rule.
- Visual QA: alignment, whitespace, hierarchy, contrast, touch targets, overflow or mobile adaptation.
- Adding or changing design tokens, atlas entries or motion presets.
- A prompt contains Design Menu IDs (`WEB-…`, `APP-…`, `LAY-…`, `PAL-…`, `TYP-…`, `REF-…`), a component dish (`CP-12:outline`), or starts with `DM1`.

## Quick Start

- `<project-root>` = directory containing `atlas.manifest.json` / `DESIGN.tokens.json` / `design.config.json`.
- New project: copy the contents of `assets/starter/` into the project root, then run:
  ```bash
  node "<skill-dir>/scripts/build-tokens.mjs" --root <project-root>
  node "<skill-dir>/scripts/build-atlas-data.mjs" --root <project-root>
  ```
- Existing project: provide `DESIGN.tokens.json`, `design-tokens.css`, `design-system.css`, `atlas.manifest.json` and optionally `design.config.json`.

## Design Menu route

The human menu is `design-menu.html` (live: <https://bufapinglun.github.io/indexed-frontend-design/design-menu.html>); the machine-readable source is `design-menu.manifest.json`.

If the prompt contains menu IDs or starts with `DM1`:

1. Run `node "<skill-dir>/scripts/menu-lookup.mjs" "WEB-03,LAY-02,PAL-02,TYP-01" --root <project-root>` once for all selected IDs.
2. If the prompt has a `组件点菜` block, run `node "<skill-dir>/scripts/component-lookup.mjs" "CP-12:outline,CP-14:boxed" --root <project-root>` once for all listed variants. Read only those family:variant hints; never add unselected components.
3. Read only the returned entries. Do not load the whole manifest or `design-menu.data.js` for reasoning.
4. Apply precedence: project tokens and accessibility > user note > same-dimension `PAL` / `TYP` / `LAY` overrides > primary style > `REF` method cards. Component dishes override only their own component's variant, using the palette/type of the card named on their dish line.
5. Respect the selection contract: one primary (`WEB` and `APP` share the slot), ≤2 `LAY`, ≤1 `PAL`, ≤1 `TYP`, ≤3 `REF`, ≤8 total; component dishes are separate (≤6), optional, and do not consume the 8-card cap. Do not add unselected cards.
6. No IDs yet? Point to the menu; do not guess a style. Read `references/design-menu.md` for the protocol, DM1 prompt, Studio component dishes and confidence notes. Studio v2 has 20 component families / 100 variants; clicking any preview block opens 组件 / 设计 / 动效 / 事项 inspector sections.

## Workflow

1. **Resolve names first**
   - If the prompt names an entry (e.g. `ST-02 Ink`, `MO-08 Toast Slide`, `CP-01 UiToast`), run:
     ```bash
     node "<skill-dir>/scripts/atlas-lookup.mjs" "<id|name|alias>" --root <project-root>
     ```
     Open only the returned `sourceOfTruth`, `specRef`, `codeRefs` and demo anchor.
   - List names without reading bodies: `atlas-lookup.mjs --list [--category style|motion|component|layout] --root <project-root>`.
   - If a project has `components.manifest.json`, check it before writing a new interactive component; prefer wrapping a proven library over rebuilding it.
2. **Edit with tokens only**
   - Reuse `.ds-*` primitives/layout and named motion classes from `design-motion.css`. Use `.ui-*` for wrappers and page-scoped prefixes for one-off styles.
   - **Forbidden:** raw spacing, radius, font-size, line-height, component sizes, colors, shadows, borders, unapproved breakpoints, inline `style`, editing generated `design-tokens.css`.
   - One design system per surface. Never mix token scales from different systems.
   - Accessibility floor: interactive targets ≥44×44px, visible `:focus-visible`, accessible names/labels/alt, `prefers-reduced-motion` respected.
   - Atlas edits: update `atlas.manifest.json`, then run `build-atlas-data.mjs`.
3. **Verify with a real render**
   ```bash
   node "<skill-dir>/scripts/build-tokens.mjs" --check --root <project-root>
   node "<skill-dir>/scripts/design-check.mjs" --root <project-root>
   # one page:
   node "<skill-dir>/scripts/design-check.mjs" --root <project-root> --file <page.html> --theme paper,ink
   ```
   - Open `.design/reports/design-check-latest.md` and `.design/screenshots/`. Inspect overflow, alignment, whitespace, hierarchy, contrast, touch targets and mobile layout.
   - Fix every error and visible defect, then re-run once. PASS = 0 errors.
   - No browser available: run `--static-only` and state clearly that screenshots were not produced.
   - Optional Codex second pass: `bash "<skill-dir>/scripts/run-with-codex.sh" --root <project-root>`. If quota/network blocks it, keep the log and never fabricate a pass.

## References — open only when needed

| File | Read when |
|---|---|
| `references/visual-qa.md` | screenshot acceptance / fixing visual defects |
| `references/token-contract.md` | adding tokens, native/Compose mapping, cleaning raw values |
| `references/official-sources.md` | choosing a design system or verifying upstream rules |
| `references/design-menu.md` | Design Menu ID routing, DM1 prompt, Studio component dishes, selection rules and screenshot copyright |
| `references/component-motion-references.md` | implementation upstreams for Studio components and the nine motion pattern references |
| `references/research/popular-skills.md` | the 21-skill survey behind the menu (optional; not loaded for normal UI work) |
| `assets/starter/` | new project starter profile |
| `assets/selftest/` | checker self-test fixture |

## Guardrails

- No token source in a new project: choose a system from `references/official-sources.md`, define tokens with `references/token-contract.md`; never invent unbounded values.
- Legacy pages: migrate only the file being touched; never bulk-rewrite unrelated files.
- If a fix introduces a new issue, return to tokens and layout primitives instead of adding exceptions.
- Design Menu screenshots, logos and copy are research references for their owners; never ship them as product assets or copy brand fonts.
