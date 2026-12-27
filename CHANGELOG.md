# Changelog

## v4.1.0 — 2026-12-27

- **组件库 below App界面.** 20 families × 100 variants, real `DesignStudio.renderFamilyMarkup` previews, per-card variant select, 点菜 via existing componentCart/componentPicks (stable source per family; variant updates picked dish without duplicates; max 6), 在样板里看 link. Native section after App before layouts; old 78 menu cards/6 jump links/counts remain.
- **动效库.** All 17 `DATA.motion_presets` (MO-01…MO-17) in real per-card demos using existing motion classes/`playResolvedMotion`; play/replay only (no autoplay loops); MO-05/09/10/14/15/16 special demos, MO-17 reduced-motion policy card. `state.motionPicks` max 3 separate persisted list; does not change `state.selection`, selectedCount or global motion strength.
- **Prompt honesty.** Motion-only states work; DM1 gets a “动效库偏好（不绑定具体对象…）” block; any motion pick forces explicit DM1 fallback because DM2 cannot express it (removing restores exact prior DM2). My Menu/dock/only-selected/search and clear+undo include library picks.
- **Verification:** review6 98/98 (20 families, 100 variants rendered, 17 motion animations, persistence, max limits, prompt fallback, search); review3 201; review4-flow 522; acceptance 337/0/3 skip; studio 94; review5 456; design-check 0/0; DM2 59.

## v4.0.0 — 2026-12-27

- **换成用户内容.** WEB-01 Studio “换入我的内容” edits product name, eyebrow, two-line title, lead, price, CTA and three carousel titles; presets for short copy, long Chinese, no-image, empty-data, load-error. Content is state-independent and persists to `design-menu-content-v1` across layout changes/reload; user image upload (≤1.5MB via FileReader) adds alt and focus X/Y, affects hero + detail crop framing, is local-only and never written into prompts. A material line lists the filename to attach separately.
- **Honest data states.** Empty `carousel` array renders a true empty state; `loadState=error|loading` is explicit; no-image shows a deliberate placeholder, invalid/broken images show an error state. Long Chinese wraps at 320–1440 with both CTAs visible; default/absent content remains byte-identical to prior rendering.
- **Block composition.** `content.blocks={order,hidden}` reorders/hides hero/details/carousel/footer in product-stage (topbar fixed); split-stage honours hero/footer only and states the limit. UI exposes hide/show, up/down, before-action explanation, batch undo, lock (client-side), reset and 24-step in-memory undo.
- **Prompt honesty.** Custom content or image forces a visible DM2→DM1 fallback (DM2 cannot carry it); DM1 includes the user text and material name but no data URL. With untouched default content the accepted DM2 path is unchanged.
- **Verification:** review5-content 456/456 ×6 cells, review5-render 184/184; review4-flow 522; review3 201; Studio 94; motion 168; DM2 59; design-check 0/0; long/no-image/empty/reload/undo/block cases at 320/375/1440 × paper/ink.

## v3.9.0 — 2026-12-27

- **Preference-first home → compare.** Home opens with the product claim 说不清喜欢什么样的设计？先看图选，再把选择交给 AI。 and a primary 先看图选 → to design-compare.html?pref=1. The pref view shows the same Morrow One / copy / palette in LAY-03 vs LAY-02 live, 我喜欢这个, 再看一组 (order swap only), and a named result with byte-exact undo. Committing only sets `layout` (or the one compared dimension), never infers palette/type/primary.
- **In-place detail editing.** WEB-01 quick rail: real 露边 / 叠片 / 缩略 samples preserve current item; 只借这个组件 vs 沿用这套风格 use real component-cart / whole-card selection; 按住看原版 via pointer, Space/Enter or a tap fallback with zero scroll/focus loss; mobile hides technical slot codes.
- **Human recap before copy.** My Menu shows 一句人话复述, folds 机器可读原文 in details, primary button 复制给 AI, and after copy explains where to paste (⌘V / Ctrl+V). DM1 self-contained fallback remains for sessions without Skill.
- **Project-first implementation lookup.** CP-05 then CP-01/CP-02: component-lookup prints real inline symbols and files → project-adapted dependency with honest 参考 / 未安装 status → optional upstream URL, plus necessary params, missing interactions and acceptance actions. No reference link is reported as installed.
- **Motion & continuity polish.** 200ms FLIP for 再看一组, 150ms soft mobile reveal, 200ms result entrance; quick-edit and hold-original cross-fade only changed blocks with height continuity; all respect reduced motion (0 WAAPI calls). 45 continuity checks, same-document/scroll/focus checks pass.
- **Evidence.** review4-acceptance 337 pass / 0 fail / 3 intentional skips; review4-flow 522; review4-compare 127; review4-motion 168; review4 lookup 81; review3 201; DM2 59; Studio 94; design-check 0/0. Clean-context rebuild from the copied DM2 verified; 1440 WebM, side-by-side shots and cost-method report saved. No controlled token run was performed — cost doc states methodology only and promises no percentage.

## v3.8.0 — 2026-12-27

- **WEB-01 original headphone narrative.** Replaced the app-icon-like disc/glyph with one layered original SVG: headband shadow, band, highlight, joint pins, far/near cups, cushion ring, mesh, seam, port. Hero is a full 3/4 silhouette; the three below cards are viewBox crops of the same object (ear-cup seal / charging port / headband arc) for 降噪 / 续航 / 轻量. Art backgrounds are neutral.
- **Product hierarchy.** Two-line title; price one tier lower and centered with buy; 免费配送 appears once; NBSP keeps 168 克 together; top/nav padding trimmed; hero art enlarged 208→303px at 375 and 208→344px at 1440; buy stays above the sheetbar at 375.
- **APP-01 reading.** Duplicate date removed; 44px check target with a 24px visible circle; separators start at the text column; mobile default row is 勾选 / 任务 / ⋯ with move actions in the row menu; arrows show on desktop hover/focus; 写周报的开头 is one line at 375.
- **WEB-03 reading.** Title 任务工作台; computed 待处理 · 今天到期 · 稍后 summary; tabular dates; quieter status pills; no ⌘K hint below 600; tab count 3 / 6 with aria-label 当前可编辑 3 个对象，参考配方 6 个组件.
- Tests: DM2 59, Studio 94, P0 27, toast/command 45, review-3 201/201, design-check PASS 0/0.

## v3.7.0 — 2026-12-27

- **CP-05 carousel is now six real variants.** `peek` scroll-snap with next edge, `grid` multi-read, `full` single large item + pager, `stack` layered front/back (only current focusable), `cover` one image with in-frame caption + contrast fallback, `thumbs` main image with real button thumbnails. Keyboard Left/Right/Home/End and touch/click change items, boundary is a no-op, and the current item is preserved by stable itemId across variant changes. Browsing position stays transient and is not exported.
- **Motion targets only the selected slot.** Replay current, trial, preset replay, real-event linkage and reduced-motion feedback share one resolver (`entryId` + exact `slotId` + trigger). Footer selection can no longer animate hero. Feedback e.g. 「页脚购买 · 按下 · MO-06」; missing objects say so and offer a simulated trigger. New animation on the same target replaces only that target; rapid repeats settle on the last.
- **DM2 2.2.0 per-slot motion + renderer evidence.** `DM2 v=2.2.0 base=WEB-01 mot=footer.buy@hover:MO-07` writes only non-default local motions (global `motion=` strength stays separate). v2.0.0 and v2.1.0 codes stay readable. `scripts/scene-registry.json` supplies rendererRef/evidence labels (`演示` / `已接入` / `推断`) and maps slots to the creating function; unknown slots are not guessed.
- **WEB-03 / APP-01 / WEB-01 interaction fixes.** `workbench.command` is an independent slot (placement popover/inline/sheet, invoke both/key/button, state hidden/open, view list/twopane/hero); entering inspect closes the non-selected palette so the list inspect button is clickable; Esc restores focus stepwise. APP-01 mobile task menu becomes an anchored popover (flips up when short, keyboard/Esc returns focus). Purchase toast close is a real button, repeated purchases merge count, task delete undo restores original group/position, and purchase undo now decreases the bag via a design-menu hook.
- **Home and compare.** Card faces use 78 scenario lines, capability labels (实景可操作 4 / 组件样本 37 / 资料参考 37), aligned two-line copy and aligned buttons; the 375 first card moved up from y≈548 to 430 before the inline compare link. `design-compare.html` locks the same WEB-01 content/data/anchor, offers desktop A/B and mobile in-place toggle, calls out the single changed dimension, and its 试一下 never writes menu state.
- **Verification:** DM2 59 checks; review-3 harness 201/201 across 4 widths × 2 themes + reduced motion; Studio 94; CP-01/CP-02 45; compare 71; design-check PASS 0 errors / 0 warnings. TBD final release sync.

## v3.6.0 — 2026-12-26

- **DM2 2.1.0 / component-only scope.** `scope=component from=WEB-01 pick=CP-12:outline` preserves a borrowed component without pretending a whole page was chosen. Page-level borrows use `from/pick` with optional `@slot`; an omitted slot is returned as **pending**, never guessed. `carry=palette` records explicit source-color carry and `motion=` records the chosen strength. Existing v2.0.0 page codes remain readable; new fields are rejected under old versions. The exporter now compares intended scope/components/positions/carry against the resolver and falls back to DM1 with differences instead of announcing a lossy success.
- **DM1 matches the preview.** Slot overrides now appear as 局部覆盖 with exact slot paths; component lines show placed target vs pending. Switching to LAY-02 migrates one unambiguous main-buy pick (hero.buy→split.buy) with an undo toast; ambiguous candidates require an explicit position. Hidden/pending intent is never silently dropped.
- **Lookup and preview parity.** `component-lookup.mjs` shares `variantMeta`, so `CP-12:outline+pill+block` works and legacy comma/space lists remain. My Menu applies selected palette/type (contrast-checked semantic colors, real font stacks), density/scale/motion to the effect. Studio Try/原图 exit inspect fully; inspect cannot submit tasks; non-slot axis families now really change; streak: direct component hits prefer a card that renders the block.
- **WEB-03 workbench + inspect parity.** WEB-03 is now a real workbench scene over APP-01's tasks (list status/date, command palette filter/Enter/Esc, mobile bottom panel) with slots `workbench.action` / `workbench.list`; a WEB-01 CP-12 borrow auto-binds when the target has one same-family slot and renders `outline+pill`. Inspect reveals the selected block inside the studio viewport at 320/375/768/1440, page-level carry changes the real target accent, ambiguous layout migrations toast, and family-axis combos/inactive layout slots survive reload. Direct hits prefer cards that really render the block; search-hit Escape restores focus.
- **Home clarity.** Section jumps account for the measured sticky toolbar so headings are no longer hidden; zero-match jumps disappear during search; Studio toolbar wraps at 320px without clipping its close button.
- Tests: DM2 44 checks, Studio UI 94 checks, design-check PASS 0 errors / 0 warnings.

## v3.5.0 — 2026-12-26

- **Cross-card borrow now separates variant from source palette.** Borrowed components default to the site's neutral theme (no source palette or source font). Each picked component has a `连来源配色` checkbox; only ticked components receive their source card's palette variables. The flag persists in component state, is included in clear/undo, and restores focus after toggling.
- DM1 prompt marks `〔连来源配色〕` only on the exact component and lists its entry/atlas scope; otherwise it says 来源配色/字体：不携带. DM2 cannot represent component-cart / palette carry, so it returns an explicit error and the DM1 fallback instead of silently dropping it.
- **Filtered-origin close.** If filter/search state hides the source card while detail is open, closing no longer focuses hidden content: the origin card briefly fades out, focus moves to the search field, and `applyFilters` restores the filtered hidden state/count. Also handles an empty hidden section during the fade.
- Tests: UI 90 checks, DM2 28 checks; design-check PASS 0 errors / 0 warnings. v3.5.0 public page and offline zip.

## v3.4.0 — 2026-12-26

- **Motion is event-based.** Inspector `动效` now offers a trigger selector (e.g. 按钮: 按下 / 悬停; number: 数值变化) plus a `▶ 试用这个触发` button. The trial resolves the declared trigger to its MO preset and plays it on the current slot; the note shows preset id, name and project timing. Existing replay / strength / reduced-motion controls remain.
- Motion source chips distinguish **本站实现** (trialable MO presets) from **静态推断 / 采集观察** on the card's motion description. Trigger labels and chips are visible, not invented claims.
- A number 数值变化 trial actually changes the value (e.g. ¥1,299 → ¥1,300) before `MO-09 Digit Roll`; if the value did not change, no roll runs. A task 上移/下移 animates only the two swapped rows with a FLIP using `--duration-standard` / `--ease-standard`.
- A new replay, variant, block or scene switch cancels the previous trial. Under `prefers-reduced-motion` replay stays disabled, but the trial commits immediately with a static data mark + live message and no animation.
- Tests: UI 81 checks, DM2 28 checks; design-check PASS 0 errors / 0 warnings. v3.4.0 public page and offline zip.

## v3.3.0 — 2026-12-26

- **CP-14 field is style × state, not style × sample copy.** Existing six variants are control styles (方框 / 下划线 / 搜索 / 多行 / 浮动 / 填色); the separate state axis is 空 / 输入中 / 错误 / 禁用. The same scene label "添加一件小事" and typed value stay put when switching style; typing state previews a real task line, error sets `aria-invalid` with an alert, disabled disables input + submit but keeps the value. Typing value and axis focus survive a re-render.
- **CP-06 sortable separates three axes.** Move method (拖柄 / 编号 / 无), row appearance (行 / 卡片), and completion column (显示勾选 / 隐藏勾选) can combine: `number+card+off` hides checkboxes while numbered handles and up/down buttons remain. Handle/number + checkbox coexist. Existing 4 legacy ids remain default-tuple aliases; up/down and `aria-live` result announcements still work.
- Shared `variantMeta` renders readable labels/hints; DM2 accepts combos and rejects unknown ones. Tests: UI 71 checks, DM2 28 checks; design-check PASS 0 errors / 0 warnings.

## v3.2.0 — 2026-12-26

- **CP-04 numbers are meaning-first.** Pick 数据含义 (金额 / 计数 / 比例) before views. Compatibility is explicit: 金额 → 单值 / 趋势; 计数 → 单值 / 三栏 / 柱列; 比例 → 单值 / 环形 / 进度. Legacy ids map to the default meaning tuple; invalid pairs such as `amount+ring` fail with a field error.
- Incompatible 环形 and 进度 are visible but disabled when the meaning has no total, with the reason “缺总量（分母/目标）时不能画环形或进度：弧长没有可验证的分母，会变成假数据。” Choosing a new meaning keeps a valid view or falls back to a compatible one.
- Count views use real count values (2,480; 三栏 128 / 2,480 / 18,204; bars), ratio views use 72% ring/progress. Numeric values use tabular numerals and a reserved inline width; the ring/progress rendering is no longer a silent single-value fallback.
- DM2 canonicalises `CP-04:count+single` → `count`, etc. Tests: UI 62 checks, DM2 27 checks; design-check PASS 0 errors / 0 warnings.

## v3.1.0 — 2026-12-26

- **CP-12 button becomes genuinely composable.** Four independent axes: appearance (实心 / 描边 / 幽灵 / 柔色), shape (圆角 / 胶囊), width (自适应 / 通栏), state (默认 / 加载). `outline+pill+block` is valid on one slot; all seven old variant ids are aliases for their default axis tuple.
- The inspector shows only **three representative samples** first; `更多 · 组合轴` reveals the axis buttons and the rest of the family. Current provenance is labelled (局部覆盖 / 主风格槽位默认), and `恢复继承` still clears only the local slot pick.
- Axis combos persist in the same slot-pick state and export as `DM2 … set=hero.buy@CP-12:outline+pill+block`; `design-menu-dm2.js` shares `variantMeta` / `pickVariant` / `variantClassList` so browser axis controls, Studio preview, My Menu and the CLI validate and compose the same value. CP-04 meaning-first views and other P1 axes are still pending.
- Tests: `studio-v3-verify.cjs` 56 checks, `design-menu-dm2.test.cjs` 26 checks; design-check PASS.

## v3.0.0 — 2026-12-26

- **首页先看图**：标题收为「挑一种设计」并把三步说明放回首次使用才展开的「怎么用」；搜索与分类合为一组，默认诚实显示「共 78 张」；搜「数字滚动」先给 CP-04 直达组件，再列使用它的 31 张卡。卡片只留同名构图差异一句和加入动作；恢复筛选与滚动。
- **场景样板 v1**：WEB-01 × LAY-03 产品舞台、APP-01 任务清单、LAY-02 左文右物。新增可选 recipe 字段 `scene` / `slots` / `defaults`，稳定槽位包括 `hero.price`、`hero.buy`、`footer.buy`、`below.carousel`、`buy.toast`、`today.list`、`today.add`、`task.menu`、`split.buy`；同族按钮可独立换款。旧组件拼装渲染器保留为明确标注的「组件样本」回退。
- **试玩 / 检查分离**：默认干净成品，只有进入检查才出现外描边、角标、组件 meta 与技术信息；试玩中按钮、任务表单和排序操作真正可用。手机端为「收起看全貌 / 半屏换款 / 全屏精调」三态底板；整卡加入移到顶栏；动效强度移入「动效」；组件索引折叠，恢复继承只在有局部改款时出现。
- **我的菜单**：首屏先看当前选择的实际效果（组件-only 时直接看组件）；原始 vs 当前对照、实际添加的槽位、空维度合并为「添加其他维度」；清空可撤销。整卡提示词结构保持不变。
- **DM2**：共享 UMD 解析器 / 序列化器 / CLI `scripts/design-menu-dm2.js`，协议 v=2.0.0 与清单 v3.0.0 分开。支持有序 ID、槽位非默认 diff、密度、JSON 字符串 note；未知字段/ID/槽位/款式或版本不匹配给字段错误和 DM1 回退，不做模糊猜测。`--explain` 提供 sources / alternatives / raw measures；不把站点 px 写进 token。旧 DM1 与旧款式 ID 保留。
- **验证**：`studio-v3-verify.cjs` 52 项真实浏览器检查 + `design-menu-dm2.test.cjs` 25 项 resolver 检查；design-check PASS。

## v2.0.0 — 2026-12-26

- **Design Menu Studio v2 — click-to-inspect.** Every block in the live preview is interactive; clicking one sets the active block, centres it, and fills the right inspector with **组件 / 设计 / 动效 / 事项** sections. Sections expose real tokens and provenance, motion presets with per-block replay, do/avoid/a11y notes, variant chips, density and type-scale tuning, and a sticky section jump strip.
- **100 variants (was 54) across 20 families** (every family now has ≥4). New contracts: `notes` (do / avoid / a11y), `design` (colour roles, type, shape, density) and `motions` (MO preset + trigger) for every family; `build-menu-data.mjs` now hard-checks the 100-variant count, slug ids, required v2 fields and version sync.
- **Motion v2:** loads `design-motion.css` on the menu; open FLIP, animated close on all routes (× / Esc / backdrop), tab indicator, inspector/variant swaps, toast, dock and replay. Add a three-level **动效强度** bar (克制 / 标准 / 生动) that scales CSS and WAAPI timing, plus per-block replay. `prefers-reduced-motion` disables every replay dynamically and removes stage motion.
- **More Web/App depth:** App previews get a phone shell and status/tab bars; Web/App cards get signature chips, richer colour/type provenance, the 9 motion references and clearer detail copy that no longer duplicates the summary or add action. Theme-derived colours now respect manifest ink declaration and keep ≥4.5 contrast.
- **Grouped My Menu:** selections are grouped by 主风格 / 版式 / 配色 / 字体 / 参考书架 and point-dishes get their own group with an inline variant select; empty groups collapse and an empty menu is one guided state; component and card dish counts are shown. Component add actions now use a visible in-Studio toast.
- **A11y & responsive:** preview canvases are inert/aria-hidden so embedded demo checkboxes and carousels leave the tab order, a keyboard 检查 button and tablist arrow support work on every block, stacked dialogs return focus, sticky tabs and the four-section jump nav work at 375 and 768, and source/target links reach 44px.
- **Verification:** `studio-verify.cjs` rewritten to **92 Playwright checks** (100 variants / 2,511 variant renders / 445 blocks across 78 recipes; click→inspect; tuning; motion; grouped My Menu; reduced motion; 375/768; hover/active, tab-scroll reset, deferred undo, pending:batch tab stops, persistence); `design-check` PASS 0 errors / 0 warnings; build-menu-data --check PASS. Worst DM1 prompt stays 1531 chars (1578 with tuning) under the 1600 cap.
- No packages added; 78 cards and DM1 protocol unchanged.

## v1.2.1 — 2026-12-26

- Added and verified 19 implementation references: ten component libraries (Sonner, cmdk, input-otp, NumberFlow, Embla Carousel, dnd-kit, DayPicker, React Dropzone, TanStack Table, Floating UI) and nine motion pattern references (AnimatedTabBar, UnionTabView, Curved Navigation Bar Pro, Fluid Bottom Navigation, animated-tab-bar, FloatingButton, FoldingCell, LiquidSwipe, Compose Lab).
- Added optional `refs` to the CP-01…CP-10 families in `design-menu.components.json`; the Studio's expanded component panel now shows a **参考实现** link, and `component-lookup.mjs` prints the same reference + note.
- Added top-level `motion_refs` records and a new [`references/component-motion-references.md`](./references/component-motion-references.md) with what to borrow, platform caveats and maintenance notes.
- No packages were added, no third-party code/assets were copied, the 78-card count and DM1 prompt structure are unchanged.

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
