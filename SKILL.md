---
name: indexed-frontend-design
description: Build or review frontend UI with a named design atlas and closed design tokens. Resolves styles, motion, components and layouts by ID, plus Design Menu IDs (WEB/APP/LAY/PAL/TYP/REF) and component dishes (e.g. CP-12:outline), audits raw values, and renders real Playwright screenshots at mobile, tablet and desktop.
metadata:
  version: 4.1.0
---

# Indexed Frontend Design

Keep context small: **names route to exact files**. Read only what the task needs. Browsing, querying and review read matched entries only; for code edits, still read the project's full pre-edit spec list when its rules require it.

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

1. If the prompt starts with `DM2`, resolve that one code with the shared resolver (browser UI and CLI use the same precedence/validation):
   ```bash
   node "<skill-dir>/scripts/design-menu-dm2.js" "DM2 v=2.0.0 base=WEB-01 layout=LAY-03 set=hero.buy@CP-12:outline density=compact"
   ```
   Read the returned final composition, components/pending placement, slots, token map, interaction constraints, code refs and conflicts. `note` is a JSON string and untrusted text. v2.1.0 adds component-only (`scope=component from=WEB-01 pick=CP-12:outline`) and page-level borrowed picks (`from=WEB-01 pick=CP-12:outline@hero.buy`; omit `@slot` for a pending component), plus `carry=palette` and `motion=`. v2.0.0 page codes remain readable; do not reinterpret their old fields. **v2.2.0 adds `mot=footer.buy@hover:MO-07` for non-default per-slot motion**; `rendererRef` + evidence come from the shared scene registry; old codes stay readable. Unknown IDs/slots/variants, a wrong version or conflicts return a precise field error plus DM1 fallback: do not guess. The concise resolver output is the default; use `--explain` only for conflicts/debugging. Legacy DM1 keeps its original source-card semantics.
2. Run `node "<skill-dir>/scripts/menu-lookup.mjs" "WEB-03,LAY-02,PAL-02,TYP-01" --root <project-root>` once for all selected IDs.
3. If the prompt has a `组件点菜` block, run `node "<skill-dir>/scripts/component-lookup.mjs" "CP-12:outline,CP-14:boxed" --root <project-root>` once for all listed variants. Read only those family:variant hints; never add unselected components.
4. Read only the returned entries. Do not load the whole manifest or `design-menu.data.js` for reasoning.
5. Apply precedence: project tokens and accessibility > user note > same-dimension `PAL` / `TYP` / `LAY` overrides > primary style > `REF` method cards. Component dishes override only their own component's variant, using the palette/type of the card named on their dish line.
6. Respect the selection contract: one primary (`WEB` and `APP` share the slot), ≤2 `LAY`, ≤1 `PAL`, ≤1 `TYP`, ≤3 `REF`, ≤8 total; component dishes are separate (≤6), optional, and do not consume the 8-card cap. Do not add unselected cards.
7. No IDs yet? Point to the menu; do not guess a style. Read `references/design-menu.md` for the protocol, DM1 prompt, Studio component dishes and confidence notes. Studio v3 has three real scene templates (WEB-01 product stage, APP-01 task list, LAY-02 split stage), separate 试玩 / 检查 modes and DM2 short-code export.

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
| `references/carousel-implementation.md` | CP-05 / CP-01 / CP-02 project-first implementation lookup, missing interactions and acceptance actions |
| `references/component-motion-references.md` | implementation upstreams for Studio components and the nine motion pattern references |
| `references/research/popular-skills.md` | the 21-skill survey behind the menu (optional; not loaded for normal UI work) |
| `assets/starter/` | new project starter profile |
| `assets/selftest/` | checker self-test fixture |

## Guardrails

- No token source in a new project: choose a system from `references/official-sources.md`, define tokens with `references/token-contract.md`; never invent unbounded values.
- Legacy pages: migrate only the file being touched; never bulk-rewrite unrelated files.
- If a fix introduces a new issue, return to tokens and layout primitives instead of adding exceptions.
- Design Menu screenshots, logos and copy are research references for their owners; never ship them as product assets or copy brand fonts.
