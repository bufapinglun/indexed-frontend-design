# Design Menu · 设计菜单

A "点菜" layer for frontend design. The human sees pictures, picks a few cards and copies one prompt. The agent resolves only the picked IDs with `menu-lookup.mjs`, then applies the project's own tokens and rules.

- Live page: <https://bufapinglun.github.io/indexed-frontend-design/design-menu.html>
- Source of truth: `design-menu.manifest.json` (schema `design-menu/1`, v1.2.1, 78 entries)
- Human menu: `design-menu.html` + `design-menu.css` + `design-menu.js` + generated `design-menu.data.js`
- Studio: `design-studio.css` + `design-studio.js` (split live preview, component picker, enlarged details)
- Component dishes: `design-menu.components.json` (schema `design-menu-components/1`, 20 families, 54 variant styles, 78 recipes)
- Visual assets: `assets/menu/` (covers, mobile shots, colour strips, wireframes, palette/type/reference cards)
- Lookup: `scripts/menu-lookup.mjs` (cards) and `scripts/component-lookup.mjs` (component dishes)
- Rebuild the page data: `scripts/build-menu-data.mjs`

## What is on the menu

| Section | IDs | Count | Limit |
|---|---|---:|---:|
| Website aesthetics | `WEB-01…WEB-20` | 20 | 1 primary slot, shared with App |
| App interfaces | `APP-01…APP-20` | 20 | 1 primary slot, shared with Web |
| Page layouts | `LAY-01…LAY-12` | 12 | 2 |
| Colour palettes | `PAL-01…PAL-08` | 8 | 1 |
| Typography | `TYP-01…TYP-08` | 8 | 1 |
| Reference shelf | `REF-01…REF-10` | 10 | 3 |

**Total ≤ 8.** `WEB` and `APP` share one primary slot: picking a new primary replaces the previous one. `PAL`, `TYP` replace the previous choice in their dimension. `LAY` and `REF` block the next add until the user removes one. The page enforces this; `menu-lookup` also prints warnings for over-cap combinations.

Useful fields per entry: `summary`, `prompt` (ready to paste), `signatures`, `keywords`, `when_to_use`, `avoid`, `source_url`, `source_credit`, `confidence`, `notes`. Web/App entries also have `palette`, `type`, `layout`, `motion`, `company/props`. Layout entries have `responsive_rule`; type/palette entries have their own `display/body` or `palette` data.

The generated page data also adds `components` (the ordered family ids for this card's recipe) and `component_note` from `design-menu.components.json`. Edit the component JSON, not the generated data.

## Routing: when a prompt is a Design Menu prompt

If a prompt starts with `设计菜单 DM1` or contains IDs such as `WEB-03`, `APP-02`, `LAY-01`, `PAL-02`, `TYP-01`, `REF-01`:

1. Extract the IDs. Do not infer a style from a vague name.
2. Run the lookup once for all IDs:
   ```bash
   node "<skill-dir>/scripts/menu-lookup.mjs" "WEB-03,LAY-01,LAY-02,PAL-02,TYP-01,REF-01,REF-02,REF-03" --root <project-root>
   ```
   If the project has no local `design-menu.manifest.json`, the script falls back to this skill's copy. `--root` should point at the project root (the directory with `DESIGN.tokens.json` / `design.config.json`).
3. **Read only the returned entries.** Do not read the whole `design-menu.manifest.json`, do not load `design-menu.data.js` for reasoning, and do not infer unselected entries. `menu-lookup --json` is available for machine cleanup. `menu-lookup --list --section web` lists names without loading bodies.
4. If the prompt has a `组件点菜` block, run `component-lookup.mjs` once for all its variants:
   ```bash
   node "<skill-dir>/scripts/component-lookup.mjs" "CP-12:outline,CP-14:boxed" --root <project-root>
   node "<skill-dir>/scripts/component-lookup.mjs" --list
   node "<skill-dir>/scripts/component-lookup.mjs" --family button
   ```
   Accepts `family:variant` or `CP-xx:variant`. If the variant is omitted it lists that family's variants. Read only the returned hints; never add unselected components.
5. If an ID or dish is unknown: report it, list a few valid IDs (or run `--list`) and ask. Never silently substitute an ID.
6. Follow the prompt's precedence:
   **project `DESIGN.md` / tokens + accessibility > user's note > same-dimension overrides (`PAL` colour, `TYP` type, `LAY` structure) > primary style > reference shelf**.
   A component dish overrides only its own component's variant; take that component's palette/type from the card named on the dish line and do not invent new components.
7. No dimension selected? Keep the project's tokens or the primary style. Do not invent a second system.
8. The menu does not overrule the project's existing design system. A primary card is a *direction*, not a licence to change tokens, ignore WCAG, or bring in another token scale.

A DM1 prompt also contains the hard constraints: use the project's tokens/`.ds-*` classes only; no raw px/colour/inline style/CDN; targets ≥44 px; mobile first; do not copy logos, screenshots, illustrations, copy or font files. The page caps the user's extra note at 80 characters. Current worst case after Studio: 8 cards + 6 component dishes + 80-character note = 1531 characters (8 cards without dishes: 1018 / 1097) — inside the 1600-character hard cap. The count turns warning-coloured if a future manifest change goes over; do not deliver a longer prompt.

## Studio: live preview and component dishes

Clicking a card's image opens the enlarged Studio dialog. The left pane has two modes: **实时预览** re-draws a demo page from the card's palette and type plus its recommended components (the `实时示意，不是原站复刻` caption is intentional); **参考原图** shows the captured cover/mobile reference. The right pane has **组件选配** and **设计详情** tabs. On narrow screens the two panes stack. The opening uses a FLIP-style scale-from-card animation; it becomes instant under `prefers-reduced-motion`.

In **组件选配**, the card's 4–6 recipe components are listed in order. Click one to expand its variant chips, scroll the left preview to that block and give it the `is-dmp-active` outline. Clicking a chip updates only that block immediately and remembers the choice. **点菜组件** adds that one `family:variant` dish to the prompt (up to 6; click again or use My Menu to remove). It does not add the whole card and does not consume the 8-card cap. Component state is stored locally under `design-menu-components-v1` together with the chosen variants, e.g.

```json
{"version":1,"picks":{"WEB-01":{"button":"outline"}},"cart":["WEB-01::button"]}
```

`design-menu.components.json` is the source of truth for component dishes. Each family has an `atlas_id` (CP-01…CP-20), name, group, summary and variants with a one-line `hint`. A recipe is a *recommended* set for that design card, not a literal inventory of the source site. The variant hint describes the component only; palette, font and radius still come from the card.

| Family | Atlas | Variants |
|---|---|---|
| `button` | CP-12 DsButton | solid · outline · pill · ghost |
| `field` | CP-14 DsField | boxed · underline · search · area |
| `card` | CP-13 DsCard | elevated · outlined · flat · split |
| `badge` | CP-15 DsBadge | soft · outline · solid |
| `table` | CP-09 UiDataTable | comfortable · compact · striped |
| `alert` | CP-16 DsAlert | info · success · warning |
| `toast` | CP-01 UiToast | success · error · action |
| `number` | CP-04 UiAnimatedNumber | single · trio · trend |
| `carousel` | CP-05 UiCarousel | peek · grid · full |
| `command` | CP-02 UiCommandPalette | overlay · inline |
| `otp` | CP-03 UiOTPInput | boxes · underline · pill |
| `calendar` | CP-07 UiCalendar | picker · range |
| `dropzone` | CP-08 UiFileDropzone | dashed · compact · tinted |
| `map` | CP-11 UiMap | light · dark |
| `sortable` | CP-06 UiSortableList | handle · numbered |
| `popover` | CP-10 UiPopover | menu · tip |
| `timeline` | CP-17 ArTimelineItem | line · cards |
| `summary` | CP-18 ArSummaryCard | trio · single |
| `month` | CP-19 ArMonthWeekCalendar | month · week |
| `pending` | CP-20 ArPendingCard | card · row |

Ten families (CP-01…CP-10) carry an optional `refs` array in `design-menu.components.json` — the verified upstream library (`name`, `repo`, `url`, one-line `note`). The Studio renders a **参考实现** chip inside the expanded component panel, and `component-lookup` prints the same line. The nine motion-pattern references and the platform / maintenance caveats are in [`component-motion-references.md`](./component-motion-references.md); their raw records live under top-level `motion_refs` in the components JSON. They do not change the DM1 prompt or the 78-card count.

The DM1 prompt appends a block like this when dishes are picked:

```text
组件点菜（按 CP 号 : 款式 ID 读取；底风格沿用对应设计卡）：
- WEB-01 苹果居中舞台 → CP-12:outline 按钮·描边；CP-14:boxed 表单字段·方框
用 component-lookup.mjs 读取款式说明；只改点菜组件，用对应卡的 palette/type，不新增大组件。
```

With component dishes but no selected cards, the first line reads `DM1 · v1.2.1 · 仅组件点菜`. Dishes and cards are separate lists in My Menu.

The page's "Generate prompt" button is the normal way to create this contract; it is deterministic and copies the exact same IDs in selection order. Do not append extra cards on the agent side.

## If the user has a mood but no IDs

They want to browse, not to have you guess. Point them to the live menu (`design-menu.html`) and give them a short example: "先选一个主风格，再选 0–2 张版式、最多 1 套配色、1 组字体和最多 3 条参考". If they explicitly ask for recommendations, suggest at most a small set and say why (name + ID); wait for their pick before running `menu-lookup`.

## Confidence and known gaps

`confidence` describes how well the evidence supports the card, not the quality of the design:

- **high** — direct screenshot inspection at desktop/mobile, clear evidence.
- **medium** — partial/obstructed capture, a logged-out state, an App Store fallback composite, or a carousel frame. Read the entry's `notes`.
- **low** — no usable capture; the prompt is brand-level and must be re-verified before being treated as a screenshot fact.

Known gaps as of 2026-12-25 (v1.2.1): every one of the 78 entries has a cover. `APP-03` Overcast and `APP-06` Calm were backfilled from official US App Store screenshots after their websites could not be captured; they stay **medium** because these are store promo screenshots rather than live captures and their motion is unverified. Current counts: 64 high, 14 medium, 0 low. Other medium cards (for example Airbnb promo dialog, Shopify broken image, Microsoft carousel frame, IBM region dialog, App Store fallback for Arc/Revolut/Cash App) carry their reason in `notes`. Re-check a medium card's notes before treating it as live evidence; when capturing a better source, update the image and manifest, then rerun `build-menu-data.mjs`.

## Maintain

1. Edit `design-menu.manifest.json` (stable IDs; never renumber for a style tweak). Keep `source_credit` and capture dates.
   Component recipes and variant hints live separately in `design-menu.components.json`. Keep family ids and atlas ids stable; every recipe needs 4–6 distinct families (always including `button`) plus a one-line Chinese note. Validate the whole set with `build-menu-data.mjs` after editing.
2. Put or replace images under the expected path:
   - `assets/menu/covers/`, `assets/menu/mobile/`, `assets/menu/strips/`
   - `assets/menu/layouts/`, `assets/menu/palettes/`, `assets/menu/types/`, `assets/menu/refs/`
   The builder resolves `.jpg/.jpeg/.png` alternatives. Do not fake a missing screenshot: a missing cover makes the page show "待补图" and the build emits a warning.
3. Rebuild and validate:
   ```bash
   node scripts/build-menu-data.mjs --root .
   node scripts/build-menu-data.mjs --check --root .
   node scripts/component-lookup.mjs --list
   ```
4. From this repository root (optional, needs Playwright + Chrome):
   ```bash
   node scripts/design-check.mjs --root . --file design-menu.html --theme paper,ink
   ```
   The same page is checked at 320 / 375 / 768 / 1440 and paper / ink. Re-run after any visual change.
5. Bump the manifest `version` for content changes and the skill `metadata.version` for skill changes. The page reads the manifest at build time only; it makes no network calls.

Privacy: the page stores only `dm.theme`, `design-menu-v1` (cards) and `design-menu-components-v1` (component variants + dishes) in `localStorage`; there is no analytics or remote font. No private paths, emails, tokens or project names are part of the package. All screenshots were captured or fetched from public pages on 2026-12-25; `source_credit` and `source_url` identify each source.

## Copyright and use

Screenshots, page designs, trademarks, logos and copy visible in them belong to their respective owners. They are included for design research commentary only. The cards are not stock assets: do **not** reuse the screenshots, copy the brand logos or text, bundle brand fonts, or treat the reference shelf as a replacement style. Reference cards (`REF-*`) describe method only and never add a visual style on their own. The code in this repository is MIT-licensed; that licence does not extend to the third-party visual material.
