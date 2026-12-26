# Design Menu · 设计菜单

A "点菜" layer for frontend design. The human sees pictures, picks a few cards and copies one prompt. The agent resolves only the picked IDs with `menu-lookup.mjs`, then applies the project's own tokens and rules.

- Live page: <https://bufapinglun.github.io/indexed-frontend-design/design-menu.html>
- Source of truth: `design-menu.manifest.json` (schema `design-menu/1`, v3.6.0, 78 entries)
- Human menu: `design-menu.html` + `design-menu.css` + `design-menu.js` + generated `design-menu.data.js`
- Studio: `design-studio.css` + `design-studio.js` (split live preview, component picker, enlarged details)
- Component dishes: `design-menu.components.json` (schema `design-menu-components/1`, 20 families, 100 variant styles, 78 recipes)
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

A DM1 prompt also contains the hard constraints: use the project's tokens/`.ds-*` classes only; no raw px/colour/inline style/CDN; targets ≥44 px; mobile first; do not copy logos, screenshots, illustrations, copy or font files. The page caps the user's extra note at 80 characters. **1600 characters is a warning line, not a hard cap**: a legal 8-card + 6-component + slot-override + 80-char note + tuning state can exceed it; the count turns warning-coloured but copying stays available. Counts are Unicode characters, not tokens; no tokenizer is bundled. Do not present the over-limit prompt as a failed or token-budgeted prompt.

## Studio: live preview and component dishes

Clicking a card's image opens the enlarged Studio dialog. The left pane has two modes: **实时预览** re-draws a demo page from the card's palette and type plus its recommended components (the `实时示意，不是原站复刻` caption is intentional); **参考原图** shows the captured cover/mobile reference. The right pane has **组件选配** and **设计详情** tabs. On narrow screens the two panes stack and the side column scrolls under sticky tabs. The opening uses a FLIP-style scale-from-card animation; it becomes instant under `prefers-reduced-motion`.

**Click to inspect (v2).** Every block in the live preview is clickable (its 检查 button is the keyboard path). Selecting a block gives it the `is-dmp-active` outline, centres it and fills the right inspector with four sections: **组件** (family, Atlas link, chosen variant, reference implementations), **设计** (resolved `--dmp-*` colour tokens and swatches, type, shape, density, plus the original card palette as provenance), **动效** (matching MO preset, timing, trigger, replay and the card's motion note) and **事项** (do / avoid / accessibility). A sticky jump strip scrolls to any of the four; the original 4–6 components also remain as a block index in **组件选配**. The card summary stays in the inspector head.

**Tuning and motion (v2).** Variant chips at the inspector head re-render only that block. **密度** (舒适 / 紧凑) and **字级** (小 / 标准 / 大) change preview-level density/scale; the **动效强度** bar (克制 / 标准 / 生动) scales motion timing via `data-motion`, and each MO row has a per-block **重播**. Under `prefers-reduced-motion`, replays are disabled and motion becomes effectively instant. Web/App previews carry signature chips and App gets a phone shell so the two most-used shelves are the deepest. My Menu groups selections by 主风格 / 版式 / 配色 / 字体 / 参考书架, collapses empty groups, and lists component dishes separately with a live variant select. **点菜组件** adds that one `family:variant` dish to the prompt (up to 6; click again or use My Menu to remove). It does not add the whole card and does not consume the 8-card cap. Component state is stored locally under `design-menu-components-v1` together with the chosen variants, e.g.

```json
{"version":1,"picks":{"WEB-01":{"button":"outline"}},"cart":["WEB-01::button"]}
```

`design-menu.components.json` is the source of truth for component dishes. Each family has an `atlas_id` (CP-01…CP-20), name, group, summary and variants with a one-line `hint`. A recipe is a *recommended* set for that design card, not a literal inventory of the source site. The variant hint describes the component only; palette, font and radius still come from the card.

| Family | Atlas | Variants |
|---|---|---|
| `button` | CP-12 DsButton | solid · outline · pill · ghost · soft · block · loading |
| `field` | CP-14 DsField | boxed · underline · search · area · floating · filled |
| `card` | CP-13 DsCard | elevated · outlined · flat · split · cover · list · selectable |
| `badge` | CP-15 DsBadge | soft · outline · solid · dot · count |
| `table` | CP-09 UiDataTable | comfortable · compact · striped · ruled · ledger |
| `alert` | CP-16 DsAlert | info · success · warning · danger · banner |
| `toast` | CP-01 UiToast | success · error · action · stacked · lozenge · frosted |
| `number` | CP-04 UiAnimatedNumber | single · trio · trend · ring · bars · progress |
| `carousel` | CP-05 UiCarousel | peek · grid · full · stack · cover · thumbs |
| `command` | CP-02 UiCommandPalette | overlay · inline · hero · sheet · twopane |
| `otp` | CP-03 UiOTPInput | boxes · underline · pill · joined · spaced |
| `calendar` | CP-07 UiCalendar | picker · range · weekstrip · dual |
| `dropzone` | CP-08 UiFileDropzone | dashed · compact · tinted · tiles · uploading |
| `map` | CP-11 UiMap | light · dark · route · cluster |
| `sortable` | CP-06 UiSortableList | handle · numbered · cardlist · checklist |
| `popover` | CP-10 UiPopover | menu · tip · richcard · confirm |
| `timeline` | CP-17 ArTimelineItem | line · cards · connected · alternate |
| `summary` | CP-18 ArSummaryCard | trio · single · quad · ring |
| `month` | CP-19 ArMonthWeekCalendar | month · week · agenda · heat |
| `pending` | CP-20 ArPendingCard | card · row · diff · batch |

Ten families (CP-01…CP-10) carry an optional `refs` array in `design-menu.components.json` — the verified upstream library (`name`, `repo`, `url`, one-line `note`). The Studio renders a **参考实现** link inside the 组件 inspector so it can be opened directly, and `component-lookup` prints the same line. Every family also carries v2 `notes` (do / avoid / a11y), `design` (colour roles, type, shape, density) and `motions` (MO preset + trigger) contracts validated by `build-menu-data.mjs`; the 20 families sum to 100 unique variants. The nine motion-pattern references and the platform / maintenance caveats are in [`component-motion-references.md`](./component-motion-references.md); their raw records live under top-level `motion_refs` in the components JSON. They do not change the DM1 prompt or the 78-card count.

The DM1 prompt appends a block like this when dishes are picked:

```text
组件点菜（按 CP 号 : 款式 ID 读取；底风格沿用对应设计卡）：
- WEB-01 苹果居中舞台 → CP-12:outline 按钮·描边；CP-14:boxed 表单字段·方框
用 component-lookup.mjs 读取款式说明；只改点菜组件，用对应卡的 palette/type，不新增大组件。
```

With component dishes but no selected cards, the first line reads `DM1 · v2.0.0 · 仅组件点菜`. Dishes and cards are separate lists in My Menu; the v2 My Menu hides empty groups and has a single guided empty state.

The page's "Generate prompt" button is the normal way to create this contract; it is deterministic and copies the exact same IDs in selection order. Do not append extra cards on the agent side.

## If the user has a mood but no IDs

They want to browse, not to have you guess. Point them to the live menu (`design-menu.html`) and give them a short example: "先选一个主风格，再选 0–2 张版式、最多 1 套配色、1 组字体和最多 3 条参考". If they explicitly ask for recommendations, suggest at most a small set and say why (name + ID); wait for their pick before running `menu-lookup`.

## Confidence and known gaps

`confidence` describes how well the evidence supports the card, not the quality of the design:

- **high** — direct screenshot inspection at desktop/mobile, clear evidence.
- **medium** — partial/obstructed capture, a logged-out state, an App Store fallback composite, or a carousel frame. Read the entry's `notes`.
- **low** — no usable capture; the prompt is brand-level and must be re-verified before being treated as a screenshot fact.

Known gaps as of 2026-12-25 (v2.0.0): every one of the 78 entries has a cover. `APP-03` Overcast and `APP-06` Calm were backfilled from official US App Store screenshots after their websites could not be captured; they stay **medium** because these are store promo screenshots rather than live captures and their motion is unverified. Current counts: 64 high, 14 medium, 0 low. Other medium cards (for example Airbnb promo dialog, Shopify broken image, Microsoft carousel frame, IBM region dialog, App Store fallback for Arc/Revolut/Cash App) carry their reason in `notes`. Re-check a medium card's notes before treating it as live evidence; when capturing a better source, update the image and manifest, then rerun `build-menu-data.mjs`.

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

Privacy: the page stores only local UI state (theme, card selection, component picks, slot overrides, tuning, guide/browse position) in `localStorage`; there is no analytics or remote font. No private paths, emails, tokens or project names are part of the package. All screenshots were captured or fetched from public pages on 2026-12-25; `source_credit` and `source_url` identify each source.

## Copyright and use

Screenshots, page designs, trademarks, logos and copy visible in them belong to their respective owners. They are included for design research commentary only. The cards are not stock assets: do **not** reuse the screenshots, copy the brand logos or text, bundle brand fonts, or treat the reference shelf as a replacement style. Reference cards (`REF-*`) describe method only and never add a visual style on their own. The code in this repository is MIT-licensed; that licence does not extend to the third-party visual material.

## v3.0 Studio: scenes, slots and DM2

- **Three real scene templates.** `WEB-01` is a product stage (price, primary buy, below-fold carousel, footer buy, toast); `APP-01` is a live task-list demo (add, complete, move, per-row menu); `LAY-02` is a split product stage. They are rendered from the same shared product/task sample data. Other cards keep the labelled legacy recipe renderer as a component sample.
- **Stable slot paths.** The opt-in recipe fields are `scene`, `slots` and `defaults`; the generated entry copies them. For example WEB-01 has `hero.price`, `hero.buy`, `below.carousel`, `footer.buy`, `buy.toast`. A same-family primary and footer button can therefore take different variants. `WEB-01 + LAY-02` is the split stage and exposes only `split.buy`.
- **Try vs inspect.** The default preview is clean and interactive. `检查` adds the outline, path, variant picker, "恢复继承" and collapsed component index. Inspect is not the default preview chrome.
- **My Menu first shows the actual effect.** It renders the chosen primary/layout scene or the chosen component-only sample from current data before the prompt. The old/new summary, merged empty dimensions and 8-second undo remain.
- **DM2 after the installed Skill.** My Menu offers `通用说明 DM1` (unchanged, no-Skill fallback) and `已安装 Skill · 短码`.

```text
DM2 v=2.0.0 base=WEB-01 layout=LAY-03 set=hero.buy@CP-12:outline density=compact
```

Fields in **v2.1.0**: `v`, `scope=component|page` (page is the default), `base` for page scope, ordered `layout`/`refs`, optional `palette`/`type`, repeated `set=<slot>@<CP-xx>:<variant>`, optional `density`/`scale`/`motion=calm|expressive`, and JSON `note`. Borrowed components are explicit: `from=WEB-01 pick=CP-12:outline+pill` for component-only scope (no `base`, never a full page), or on a page `base=WEB-03 from=WEB-01 pick=CP-12:outline[@slot]`. An omitted `@slot` is a **pending** component (never infer a target). `carry=palette` is the single explicit source-palette flag. v2.0.0 page syntax is still accepted; `scope/from/pick/carry/motion` require v2.1.0. **v2.2.0 adds `mot=` for non-default per-slot motion** (see “DM2 2.2.0” below); it is rejected by v2.0.0/v2.1.0 and does not reinterpret any older field. The default CLI summary is concise; `--json` / `--explain` are for debugging.

```bash
node scripts/design-menu-dm2.js "DM2 v=2.0.0 base=WEB-01 layout=LAY-03 set=hero.buy@CP-12:outline density=compact"
node scripts/design-menu-dm2.js "<same code>" --json       # full structured result
node scripts/design-menu-dm2.js "<same code>" --explain    # + sources, alternatives, raw measures
node scripts/design-menu-dm2.test.cjs
```

The default CLI summary returns only final composition, selected slots, token map, constraints, code refs and conflicts. `--json` / `--explain` add implementation detail; raw site px measures stay there and never become project tokens. Unknown fields/IDs/slots/variants, a version mismatch or conflicting declarations return a precise `field: message` error and a DM1 fallback; no fuzzy matching is attempted. A same-version change to exactly one variant returns both a `DM2 v=… base=… set=…` delta and a full self-contained code for a fresh session.

Precedence is one shared helper (`pickVariant`): explicit slot pick > family/global component pick > the slot's scene default > family default. The Studio preview calls it, the UI export calls the same serializer and resolver, and `/scripts/design-menu-dm2.js` is also the Node CLI. Effective uniqueness and default-vs-slot conflicts are reported rather than silently dropped.

Measured by the real UI in `.design/verification/dm2-compare.json` (only-component / one-card+button / full config): copied text 592→58, 706→90, 1333→354 characters; including the respective lookup/resolver tool output, total characters 1015→309, 2408→547, 7530→1794 (69.6%, 77.3%, 76.2% lower). The compare checks scope and component identities, not just slot deltas. These are Unicode terminal characters, not model tokens — no tokenizer was bundled or invoked; cache is not measured.

### CP-12 composable axes (v3.1)

The button family exposes four independent axes: appearance (`solid`, `outline`, `ghost`, `soft`), shape (`round`, `pill`), width (`auto`, `block`) and state (`idle`, `loading`). A canonical combination is the plus-joined non-default values, e.g. `outline+pill+block`; all seven legacy ids (`solid`, `outline`, `pill`, `ghost`, `soft`, `block`, `loading`) remain exact aliases. With `outline+pill+block+loading` the primary action is disabled with a spinner (`aria-busy`), so previewing loading does not submit.

The shared UMD helper exports `axisOptions`, `variantMeta`, `axisValuesFromId`, `composeAxisId`, `isKnownVariant` and `variantClassList`; `pickVariant` and the DM2 parser accept canonical combos. `DM2 v=2.0.0 base=WEB-01 set=hero.buy@CP-12:outline+pill+block` round-trips. In Inspect, only three representative samples are shown first and `更多 · 组合轴` reveals the axis buttons and remaining legacy samples; changing one axis re-renders only that slot, provenance reads 局部覆盖 / 主风格槽位默认, and `恢复继承` clears the local pick. CP-04 meaning-first views and the remaining P1 axes are not yet implemented.

### CP-04 meaning-first numbers (v3.2)

A number slot asks for data meaning before a view: **金额** → `single`, `trend`; **计数** → `single`, `trio`, `bars`; **比例** → `single`, `ring`, `progress`. All six legacy ids map to a default tuple, e.g. `ring` = ratio/ring, `trio` = count/trio. Canonical combos use the shared helpers (for example `ratio+ring` normalises to legacy `ring`, and `count+single` normalises to `count`). Incompatible combinations such as `amount+ring` are rejected with a `set[i].variant` field error.

In Inspect, only views compatible with the current meaning are shown as the representative samples. `更多 · 含义与视图` lists meaning first and marks view buttons that need a total as disabled, with the visible reason (缺总量 / 分母 / 目标). Choosing a meaning keeps the existing view if compatible, otherwise falls back to a compatible single. The preview uses count data (`2,480`, trio `128 / 2,480 / 18,204`, bars) and ratio data (`72%` ring/progress). Numeric displays use tabular numerals plus a reserved inline width. `DM2 v=2.0.0 base=WEB-01 set=hero.price@CP-04:ratio+ring` round-trips as `ring`.

Still pending from P1: CP-14 field copy/states, CP-06 sort axes and the complete motion event model.

### CP-14 fields and CP-06 sort (v3.3)

**CP-14** separates control style (boxed / underline / search / area / floating / filled) from copy state (empty / typing / error / disabled). The scene label “添加一件小事” and the same typed value are reused in every preview; `typing` falls back to a real task line only when the input is empty. `error` sets `aria-invalid` + a role=alert message, `disabled` disables input and submit while keeping the text. Changing an axis re-renders only the field, the draft value is kept in scene state, and focus returns to the clicked axis button. Legacy field ids map to control + empty.

**CP-06** separates move method (拖柄 / 编号 / 无), row appearance (行 / 卡片) and completion column (显示勾选 / 隐藏勾选). Handles and checkboxes can coexist; `number+card+off` is canonical while still retaining the up/down buttons and live region. Legacy handle/numbered/cardlist/checklist map to default tuples through the same `variantMeta` helper; `DM2 v=2.0.0 base=APP-01 set=today.add@CP-14:underline+typing` and `set=today.list@CP-06:number+card` round-trip.

Still pending from P1: motion event trigger model and the remaining truthfulness labels.

### Motion event trial (v3.4)

The inspector's 动效 section keeps 动效强度 (克制 / 标准 / 生动), ↻ 重播当前 and per-preset ↻ 重播, and adds **触发事件** + **▶ 试用这个触发**. The select lists the triggers declared by that family (button: 按下 / 悬停; number: 数值变化; field: 聚焦; etc.); the trial resolves the selected trigger to its MO preset and plays it on the active slot with the preset timing (`MO-06` 100ms, `MO-07` 200ms, `MO-09` 300ms …). The live region announces `试用触发：…`.

Source chips now separate **本站实现** (for trialable MO presets) from **静态推断 / 采集观察** on the card's motion note. The number trial changes the value (¥1,299 → ¥1,300) before MO-09 and skips the roll when nothing changed. Task moves animate only the two swapped rows with FLIP. A new trial / variant / block / scene render cancels the previous replay; rapid switches end on the last state. Under reduced motion replay stays disabled, but the trial still commits a static state (`data-dm-motion-trial`) and announces the reduced-motion outcome without animation.

### Cross-card borrow and filtered-origin close (v3.5)

Borrowing a component from another card is **variant-only by default**: its preview uses the site's neutral `.dmp` theme (no source card palette or source font). Each picked component in 我的菜单 has a `连来源配色` checkbox; only checked components get that source card's palette CSS variables. The flag is persisted with the component cart, survives reload, is cleared/restored with 清空/撤销, and does not carry source typography. DM1 marks the exact borrowed item `〔连来源配色〕` and names `entry/CP` scope; otherwise it says `来源配色/字体：不携带`.

**v3.6 / DM2 2.1.0 update:** component-only requests now use `scope=component from=<source> pick=<CP:variant>` and must not get a page `base`. Page-level borrows add `from/pick` (with optional `@slot`; without it the resolver returns the component as pending), and `carry=palette` records source-color carry. The UI auto-binds a cross-card borrow only when the target has exactly one slot of that family (for example WEB-03 `workbench.action`); multiple candidates stay pending for an explicit choice. DM2's effective scope/components/positions are compared with the chosen state before export; a lossy round-trip falls back to DM1 with the differences listed rather than reporting success. `scope/from/pick/carry/motion` are rejected under v2.0.0, while existing v2.0.0 page codes still resolve unchanged. DM1 now includes local slot overrides (`局部覆盖`) and pending-placement notes. Switching to LAY-02 migrates a single unambiguous main-buy pick (hero.buy→split.buy) with an undoable toast; ambiguous candidates require an explicit choice. `--json` returns page-level `tokenMap` plus `componentTokenMap` entries (`source` + semantic `colors`) for each carried pick. Both lookups use the shared `variantMeta`, so `component-lookup.mjs "CP-12:outline+pill+block"` works and comma/space multi-lookups remain.

Closing a detail while its origin card has been hidden by search/筛选 no longer tries to focus hidden content. The origin card briefly fades out (`data-dm-origin-fade="running"`), focus goes to `#dm-search`, and `applyFilters` restores the filtered hidden state and count after the fade.

### DM2 2.2.0: per-slot motion and slot rendererRef (review-3)

**Grammar.** DM2 v2.2.0 adds one optional, repeatable field:

```text
mot=<slot>@<triggerSlug>:<MO-xx>[,<slot>@<triggerSlug>:<MO-xx>]
DM2 v=2.2.0 base=WEB-01 mot=footer.buy@hover:MO-07
```

The slot is the exact slot path on the active scene (after layout ownership, e.g. `WEB-01 + LAY-02` exposes only `split.buy`). `triggerSlug` is the canonical lowercase trigger name derived from the family's own `motions` contract: `press`, `hover`, `appear`, `value-change`, `slide`, `focus`, `open`, `enter`, `drag`, `drop`, `locate`, `type`, `select`, `switch`, `state-change`. The Chinese family label (`按下`, `悬停`, …) is accepted as an input alias and is canonicalised to the slug. The preset must be a pair actually declared in that slot family's `motions` list **and** exist in `motion_presets` when the menu data ships that table.

**Semantics.** `mot` is a *local* override only: `footer.buy@hover:MO-07` means that slot uses hover `MO-07`; every omitted slot inherits its family's first declared motion (for button that is press `MO-06`). A pair equal to that family default is accepted as “inherits”, dropped from the canonical code and not reported as a local override. The same-family sibling is never implicitly changed. Repeat `mot=` or comma-separate entries with the same meaning; exact duplicates are deduplicated, conflicting duplicates fail with `mot[i].slot` plus a conflict record. `motion=calm|standard|expressive` stays the global strength; it is not a trigger/preset and `mot` never changes it. Replay counts, search text, transient hover state and animation progress are not serialized.

**Validation and versions.** `mot` requires `v=2.2.0`: v2.0.0 and v2.1.0 reject it with a `v` error, so older short codes are never reinterpreted. Errors name the exact part: `mot[i].slot` (with expected slot list), `mot[i].trigger` (expected slugs declared by that family), `mot[i].preset` (expected preset for that trigger), plus a conflict entry for disagreeing duplicates. v2.0.0 and v2.1.0 remain readable exactly as before; v2.2.0 also accepts their fields. The serializer emits `v=2.2.0` only when at least one non-default local motion survives; otherwise it emits the minimal older version (`2.1.0` for component/borrow/motion-strength codes, `2.0.0` for plain page codes). `mot` is emitted after `motion=` and before `note=`; entry order is preserved. Round-trip is idempotent.

**State API.** Normalised state carries `mot: [{slot, trigger, preset}]`. `resolveState` also accepts the UI's persisted shape `slotMotion[entryId][slotId] = {trigger, preset}` (or a flat `{slot: {trigger, preset}}`), and `serializeState` accepts `mot`. `resolveDM2`/`resolveState` expose `normalized.mot`, the enriched `localMotion` array (slot, atlas, trigger label, preset name, default pair), and `slots[].motion` (`{trigger, triggerLabel, preset, presetName, local, inherited, source}`). `--explain` adds the local-motion options; the default summary prints one concise `局部动效: footer.buy @ hover / MO-07 · 其余槽位继承家族默认` line.

**Renderer references.** `scripts/scene-registry.json` (schema `design-menu-scene-registry/1`) is the shared slot-level metadata. Each scene names its creating function and marker; each slot names its creating function + exact `[data-dmp-slot="…"]` selector:

- `product-stage` → `renderProductStage`; `task-list` → `renderTaskList`; `split-stage` → `renderSplitStage`; `workbench` → `renderWorkbench`.
- `workbench.action`, `workbench.list` and `workbench.command` all resolve to **`renderWorkbench`**, the function that really creates those `[data-dmp-slot]` blocks. They no longer claim the generic per-family map (`sceneBuyButton` / `renderFamilyMarkup`).
- `codeRefs[].rendererRef` = `{kind:"scene-slot", scene, slot, file, symbol, selector, presence, evidence, evidenceLabel, registry, registryVersion}`; `slots[].rendererRef` is the same object. `codeRefs[].renderer` remains as the `{file, symbol, selector}` compatibility alias. A static component-only sample is explicitly `kind:"component-sample", static:true, symbol:"renderFamilyMarkup", selector:null` — it never claims a live scene slot. A recipe with no slots emits no slot rendererRef. A slot that exists in data without a registry descriptor resolves with `rendererRef: null` and the summary says `未登记 rendererRef` rather than guessing a family renderer. `workbench.command` is now an editable command-family slot; the registry entry and `renderWorkbench`'s `sceneBlock(..., {slot:'workbench.command'})` both exist (the renderer test requires the literal).

**Evidence labels.** `evidence` is per slot, sourced from the registry: **`demo` = 演示** (only an inspector replay of the preset; this alone does not mean a real event is wired — the summary does not call a demo a trial), **`wired` = 已接入** (a real operation uses the same target resolver and the registry has an operation → expected end-state record in `wiredLedger` for Playwright), **`inferred` = 推断** (inferred from a static image or an unexercised shared code path). The default summary prints `证据: <slot>=演示（演示＝仅检查器重播，非真实事件触发）` and never calls a demo a wire-up. In this slice only `hero.buy` and `footer.buy` have a recorded replay/trial assertion (`demo`); other scene slots are `inferred`; no `wired` record is registered yet (`wiredLedger: []`). A wired record must add a real operation and expected end state before its label changes.

**Compatibility.** v2.0.0 page codes and v2.1.0 component/borrow codes continue to parse; existing fields, field order and summaries are unchanged except that the summary may add renderer/evidence detail. The resolver never widens permissions: no file, network or browser permission was added; the new registry is read-only metadata. In Node, DM2 reads `scripts/scene-registry.json` from disk; the browser uses the embedded equal copy (the test suite enforces deep equality). `renderFamilyMarkup` stays the labelled legacy component-sample renderer only.
