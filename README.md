# Indexed Frontend Design

**English** · [简体中文](./README.zh-CN.md)

**New in v4.1 — component & motion libraries you can order from.** Home now puts two dedicated sections right below App 界面: **组件库** shows all 20 component families and 100 variants as real live component specimens (variant select + 点菜 + 在样板里看), and **动效库** demonstrates all 17 named presets MO-01…MO-17 with a real per-card 播放/重播. Component 点菜 uses the existing component cart; motion 点菜 stores a separate `state.motionPicks` preference list (max 3, local storage) and never touches page selection or motion strength. Both feed search/only-selected/My Menu/prompt; motion preferences force an explicit DM1 fallback because DM2 cannot express them (removing them restores the exact DM2 path).

**New in v4.0 — bring your own content, compose blocks.** In WEB-01 Studio, 换入我的内容 lets you replace the sample with your own product name, eyebrow, two-line title, description, price, button text and carousel titles. Upload a local image (≤1.5MB, local-only) with alt text and focus point for hero + crop framing; reset, undo, lock, or switch back. Built-in presets cover short copy, long Chinese, no image, empty data and load error. Text, image and carousel selection persist across layout changes (including LAY-02) and reload; block details/carousel/footer can be hidden or reordered with undo. The prompt lists attached material names but never embeds the image data; custom content transparently falls back to self-contained DM1 because DM2 cannot carry it. Default content still emits the exact existing DM2.

**v3.9 — from “I can’t say it” to “this one”.** The homepage now opens with one simple choice: compare the same headphone in two compositions and press 我喜欢这个 (or 再看一组 to swap). Choosing records only that dimension, names it, offers undo, and never guesses your palette/type. Back in WEB-01, 就地改细节 gives three real carousel samples (露边 / 叠片 / 缩略), 只借这个组件 vs 沿用这套风格, and 按住看原版 by pointer, Space/Enter or a tap fallback; mobile hides technical IDs. My Menu now leads with a plain-Chinese recap (“用居中产品页。首屏购买按钮改描边…其他项继承。”), folds the machine shortcode, uses 复制给 AI and explains where to paste. Component lookup for CP-05/CP-01/CP-02 now gives a truthful project-first ladder (real inline symbols → uninstalled dependency status → upstream URL), params, missing interactions and acceptance actions. Review-4 acceptance: 337 pass / 0 fail / 3 intentional skip; fresh-context rebuild from the copied DM2, real screen recording kept.

**v3.8 — review-3 art & reading pass.** WEB-01 now tells one original headphone story: a layered 3/4 hero illustration (band joints, cushion thickness, material highlight) and three crops of the same object (ear-cup seal, charging port, headband arc) matched to 降噪 / 续航 / 轻量. The product stage keeps its two-line title, lowers the price one tier and centers it with the buy button, shows 免费配送 only once, and no longer splits 168 克 on mobile. APP-01 now reads like a task list, not a control panel: no duplicate date, smaller visible check circle inside a 44px target, separators aligned to the text, mobile rows show only 勾选 / 任务 / ⋯ (move actions live in the menu; arrows on desktop hover/focus), and 写周报的开头 fits one line at 375. WEB-03 becomes 任务工作台 with a computed 待处理/到期 summary, tabular dates, quieter status pills, no mobile ⌘K hint, and editable-vs-recipe counts shown separately.

**v3.7 — review-3: real variants, precise motion, composable scenes.** CP-05 carousel now has six genuinely different compositions: peek, grid, full, stack, cover, thumbs (real thumbnail buttons, keyboard/touch selection, and current-item preservation by stable `itemId` across variants; temporary browsing state is never exported). Replay/trial/inspector presets now animate only the selected slot and trigger (footer vs hero never cross), with visible 「页脚购买 · 按下 · MO-06」 feedback and visible missing-target handling. DM2 v2.2.0 adds `mot=footer.buy@hover:MO-07` for non-default local actions; `scope`, `from`, `pick`, `carry`, and rendererRef/evidence metadata come from a shared scene registry. WEB-03 gains `workbench.command` (popover/inline/sheet, query+focus preserved); CP-01 toast separates semantics/display/action/repeat with closable, merged, undoable messages; APP-01 has a reachable mobile row menu; WEB-01 inspect closes the non-selected overlay so the table inspect button is clickable. The home uses scenario lines + 能力标签 (实景可操作 / 组件样本 / 资料参考), a `design-compare.html` one-dimension comparison page, and a shorter mobile lead-in. `DM2 v=2.0.0` and `v2.1.0` codes remain readable.

**v3.6 — DM2 2.1.0 / truthful borrows.** A borrowed component can now travel without its whole page: `DM2 v=2.1.0 scope=component from=WEB-01 pick=CP-12:outline` says only component/scope. Page-level borrows are explicit (`from`, `pick`, optional `@slot` target; no target stays pending), `carry=palette` carries colors only, and `motion=` records strength. The exporter cross-checks intended vs resolved components before success and falls back to DM1 with a diff list. My Menu preview now applies chosen palette and type; DM1 lists slot overrides. v2.0.0 page codes still resolve. **WEB-03** is now a real Linear-style workbench scene (shared task data, command palette filter/Enter/Esc, mobile bottom panel) with `workbench.action` / `workbench.list` slots; a WEB-01 CP-12 borrow binds to the single compatible button slot and visibly renders it. Inspect mode now reveals the selected block at 320–1440.

A lean, index-driven Agent Skill for building and reviewing frontend UI with a named design atlas, closed design tokens and real rendered visual checks.

**Core idea:** do not dump a huge design spec or prewritten component code into `SKILL.md`. Instead, give every style, motion, component and layout a stable name/ID. A prompt can say `ST-02 Ink + MO-08 Toast Slide + CP-01 UiToast`, and the agent looks up only those entries, opens only their source files, then verifies the rendered page with Playwright screenshots.

**New in v3.0 — Design Menu Studio v3:** the home page is image-first (78 cards, truthful counts, direct component search). Three flagship scenes put components back into real pages: **WEB-01 × LAY-03 product stage**, **APP-01 task list** (working add / complete / reorder) and **LAY-02 split stage** reusing the same product data. Default is a clean **试玩** view; **检查** reveals outline, component path, variants and undo. Mobile uses a three-state bottom sheet (看全貌 / 半屏换款 / 全屏精调). My Menu leads with the actual effect, and a new **已安装 Skill · 短码** toggle exports DM2 (`DM2 v=2.0.0 base=WEB-01 layout=LAY-03 set=hero.buy@CP-12:outline density=compact`) through `scripts/design-menu-dm2.js`; DM1 remains for sessions without the skill. **v3.1–v3.2** adds CP-12 composable button axes (appearance × shape × width × state; `outline+pill+block` is valid on one slot) and CP-04 meaning-first numbers (金额 / 计数 / 比例 → compatible views; missing-total ring/progress are explained and disabled). Old variant ids stay aliases.

**中文简介：** 一个索引驱动的 Agent Skill——用命名图鉴、封闭设计 tokens 和真实 Playwright 渲染检查来构建/审阅前端 UI。v2.0 的 Design Menu Studio 可点击左边实时预览的任意组件，在右边的 **组件 / 设计 / 动效 / 事项** 四段检查器里逐项修改；内置 78 张带图卡片、20 个组件族 / 100 个款式、密度与字级微调、三档动效强度和重播。完整中文说明见 [README.zh-CN.md](./README.zh-CN.md)。

## References we studied

The Design Menu is a synthesis of public work, not a moodboard from thin air. These are the best-known starting points and the move we distilled from each. The complete source ledger for all 78 cards is **[REFERENCES.md](./REFERENCES.md)** — 66 cards have a primary source link (53 unique URLs); the 12 layout cards are original syntheses.

### Design foundations

- **Official systems behind the starter:** [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/), [Material Design 3](https://m3.material.io/), [Fluent 2](https://fluent2.microsoft.design/), [IBM Carbon](https://carbondesignsystem.com/), [Atlassian Design System](https://atlassian.design/), [Ant Design](https://ant.design/). The extracted rules and selection tree are in [`references/official-sources.md`](./references/official-sources.md).
- **Standards and craft references (REF-01…10):** [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/), [Refactoring UI](https://www.refactoringui.com/), [The Elements of Typographic Style](https://en.wikipedia.org/wiki/The_Elements_of_Typographic_Style), [Vercel Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines), [Impeccable craft floor](https://github.com/pbakaus/impeccable), [Designing Fluid Interfaces (WWDC 2018)](https://developer.apple.com/videos/play/wwdc2018/803/), [W3C Design Tokens](https://tr.designtokens.org/format/).

### Website references — 12 featured

| ID | Source | Signature we distilled |
|---|---|---|
| WEB-01 | [Apple](https://www.apple.com/) | Fog-gray stillness; one product as the entire stage. |
| WEB-02 | [Stripe](https://stripe.com/cn) | White editorial grid crossed by an aurora gradient. |
| WEB-03 | [Linear](https://linear.app/) | Dark field, hairline borders, stacked product windows. |
| WEB-04 | [Vercel](https://vercel.com/) | A near-white monolith: one triangle, one statement. |
| WEB-05 | [Figma](https://www.figma.com/) | Gray-violet poster with a white prompt card as the canvas. |
| WEB-06 | [Airbnb](https://www.airbnb.com/) | Blush sky, 3D dollhouse, coral invitation. |
| WEB-07 | [Notion](https://www.notion.com/) | Paper white, giant black type, a watercolor-green accent. |
| WEB-09 | [Spotify](https://open.spotify.com/) | Near-black library shell; the player almost disappears. |
| WEB-11 | [GitHub](https://github.com/) | 1px editorial grid, rainbow cut, mint PR screenshot. |
| WEB-15 | [OpenAI](https://openai.com/) | 70% whitespace; an oversized rounded prompt field. |
| WEB-16 | [Anthropic](https://www.anthropic.com/) | Ivory paper, serif statement, black image card anchoring the column. |
| WEB-20 | [Discord](https://discord.com/) | Deep-indigo night, uppercase headline, 3D characters on the right. |

The rest of the shelf: WEB-08 [Shopify](https://www.shopify.com/) · WEB-10 [Netflix](https://www.netflix.com/jp-en/) · WEB-12 [Atlassian](https://www.atlassian.com/) · WEB-13 [Slack](https://slack.com/) · WEB-14 [Dropbox](https://www.dropbox.com/) · WEB-17 [Microsoft](https://www.microsoft.com/zh-cn) · WEB-18 [IBM](https://www.ibm.com/us-en) · WEB-19 [Google Design](https://design.google/).

### App references — 10 featured

| ID | Source | Signature we distilled |
|---|---|---|
| APP-01 | [Things 3](https://culturedcode.com/things/) | Cool blue-gray paper, three-column lists, colored group icons. |
| APP-03 | [Overcast](https://apps.apple.com/us/app/overcast-podcast-app/id888422857) | Gray listening cards, colored playlist rings, orange only as an accent. |
| APP-05 | [Headspace](https://www.headspace.com/) | Warm cream cards, yellow banner, orange characters. |
| APP-06 | [Calm](https://apps.apple.com/us/app/calm/id571800810) | Sky-blue gradient, rounded white type, deep-blue content cards. |
| APP-11 | [Raycast](https://www.raycast.com/) | Pure black with a diagonal red beam; a docked command capsule. |
| APP-12 | [Arc](https://arc.net/) | Cream grid, royal-blue heavy type, oversized iPhone. |
| APP-13 | [Superhuman](https://superhuman.com/) | Sky photography, frosted cards, yellow/teal labels. |
| APP-14 | [Revolut](https://www.revolut.com/) | Large black numerals; a frosted balance card over photography. |
| APP-16 | [Wise](https://wise.com/) | White canvas, giant all-caps type, acid-green pills. |
| APP-17 | [Craft](https://www.craft.do/) | Torn sky-blue paper, serif title, colorful sticky-card wall. |

The rest of the shelf: APP-02 [Flighty](https://flighty.com/) · APP-04 [Bear](https://bear.app/) · APP-07 [Day One](https://dayoneapp.com/) · APP-08 [Fantastical](https://flexibits.com/fantastical) · APP-09 [Endel](https://endel.io/) · APP-10 [Streaks](https://streaks.app/) · APP-15 [Cash App](https://cash.app/) · APP-18 [Mela](https://mela.recipes/) · APP-19 [Gentler Streak](https://gentlerstreak.com/) · APP-20 [Halide](https://halide.cam/).

### Design-skill research

We read the `SKILL.md` and cited references of 21 widely installed design Skills on 2026-12-25. The ten most-installed entries in that survey:

- [frontend-design](https://github.com/anthropics/skills/tree/main/skills/frontend-design) (anthropics/skills) — prompt-first design planning and an anti-AI-template review.
- [web-design-guidelines](https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines) (vercel-labs/agent-skills) — deterministic interface rules and `file:line` review output.
- [design-taste-frontend](https://github.com/Leonxlnx/taste-skill/tree/main/skills/taste-skill) (Leonxlnx/taste-skill) — taste thresholds and anti-pattern lists.
- [emil-design-eng](https://github.com/emilkowalski/skills/tree/main/skills/emil-design-eng) (emilkowalski/skills) — motion craft and frequency-based motion decisions.
- [ui-ux-pro-max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/tree/main/.claude/skills/ui-ux-pro-max) (nextlevelbuilder) — a large style / palette / UX rule catalogue.
- [vercel-composition-patterns](https://github.com/vercel-labs/agent-skills/tree/main/skills/composition-patterns) (vercel-labs/agent-skills) — component composition patterns.
- [high-end-visual-design](https://github.com/Leonxlnx/taste-skill-classics/tree/main/skills/soft-skill) (Leonxlnx/taste-skill-classics) — the older high-polish direction.
- [apple-design](https://github.com/emilkowalski/skills/tree/main/skills/apple-design) (emilkowalski/skills) — Apple-style interface behaviour and motion.
- [canvas-design](https://github.com/anthropics/skills/tree/main/skills/canvas-design) (anthropics/skills) — visual-art and print direction.
- [web-artifacts-builder](https://github.com/anthropics/skills/tree/main/skills/web-artifacts-builder) (anthropics/skills) — artifact/tooling workflow.

Also relevant: [impeccable](https://github.com/pbakaus/impeccable/tree/main/.agents/skills/impeccable) — its craft-floor reference became REF-08. Full survey with all 21 Skills, snapshot star/install counts, extracted guidance, caveats and links: [`references/research/popular-skills.md`](./references/research/popular-skills.md) and [`popular-skills.json`](./references/research/popular-skills.json).

### Component & motion references

The Studio's component families also have implementation upstreams — verified on GitHub 2026-12-26. They are references only; the page bundles no package or third-party code. Components: [Sonner](https://github.com/emilkowalski/sonner) · [cmdk](https://github.com/dip/cmdk) · [input-otp](https://github.com/guilhermerodz/input-otp) · [NumberFlow](https://github.com/barvian/number-flow) · [Embla Carousel](https://github.com/davidjerleke/embla-carousel) · [dnd-kit](https://github.com/clauderic/dnd-kit) · [DayPicker](https://github.com/gpbl/react-day-picker) · [React Dropzone](https://github.com/react-dropzone/react-dropzone) · [TanStack Table](https://github.com/TanStack/table) · [Floating UI](https://github.com/floating-ui/floating-ui). Motion grammar: [AnimatedTabBar](https://github.com/exyte/AnimatedTabBar) · [UnionTabView](https://github.com/unionst/union-tab-view) · [Curved Navigation Bar Pro](https://github.com/aslamambiloly/curved_navigation_bar_pro) · [Fluid Bottom Navigation](https://github.com/10clouds/FluidBottomNavigation-android) · [animated-tab-bar](https://github.com/Ramotion/animated-tab-bar) · [FloatingButton](https://github.com/exyte/FloatingButton) · [FoldingCell](https://github.com/Ramotion/folding-cell) · [LiquidSwipe](https://github.com/exyte/LiquidSwipe) · [Compose Lab](https://github.com/DimiVlachos/compose-lab). See [`references/component-motion-references.md`](./references/component-motion-references.md) for the mapping, what to borrow, platform caveats and what the Studio adopted (a **参考实现** chip on the ten linked families + `component-lookup` output).

All 78 menu cards, their exact source URLs, source types, capture notes and confidence are listed in **[REFERENCES.md](./REFERENCES.md)** and recorded in [`design-menu.manifest.json`](./design-menu.manifest.json).

## Why this exists

- **Small initial context:** `SKILL.md` stays short and acts as a router; detailed rules live in lazily loaded references.
- **Name-based prompting:** use IDs such as `ST-02`, `MO-08`, `CP-01`, `LY-01` instead of repeating long visual descriptions.
- **Visual taste selection:** the Design Menu puts the reference screenshots, palette strips and page skeletons beside ready-to-paste prompts. `WEB-03 + LAY-02 + PAL-02 + TYP-01` is enough to brief an agent.
- **Closed, auditable tokens:** spacing, radius, type, component sizes, breakpoints and colors live in one token source; raw values are detected and rejected.
- **Real rendered verification:** static lint plus four viewports, two themes, full-page screenshots and DOM/contrast/touch-target/alignment checks via Playwright.
- **No mystery bundle:** all scripts are plain Node/shell files in this repository; review them before running.

## What's included

```text
SKILL.md                       Lean router (when to use -> resolve names -> edit -> verify)
README.zh-CN.md                Chinese introduction
REFERENCES.md                  Complete source ledger for the 78 Design Menu cards
agents/openai.yaml             Codex UI metadata
scripts/
  atlas-lookup.mjs             Token-saving lookup by ID / name / alias
  menu-lookup.mjs              Lookup only picked Design Menu IDs (WEB/APP/LAY/PAL/TYP/REF)
  component-lookup.mjs         Lookup only picked component dish variants (family:variant)
  build-tokens.mjs             Validate DESIGN.tokens.json and generate design-tokens.css
  build-atlas-data.mjs         Validate atlas.manifest.json and generate atlas.data.js
  build-menu-data.mjs          Validate design-menu.manifest.json and emit design-menu.data.js
  design-check.mjs             Static token/a11y audit + Playwright render audit
  install-skill.sh             Link the skill for shared Agent Skills / Claude Code / Codex
  run-with-codex.sh            Optional read-only Codex second-pass review
references/
  official-sources.md          Extracted facts from six official design systems + selection tree
  token-contract.md            Closed scales, naming, component mapping, native/Compose notes
  visual-qa.md                 Screenshot acceptance checklist and fix matrix
  codex-review-prompt.md       Generic review prompt for run-with-codex.sh
  design-menu.md               Design Menu ID routing, DM1 prompt, limits, confidence notes, copyright
  component-motion-references.md  Upstream component libraries + 9 motion pattern references
  research/popular-skills.md   Survey of 21 popular design Skills (optional background)
assets/
  starter/                     Ready-to-copy starter profile (tokens, CSS, motion, atlas, page)
  menu/                        Design Menu covers, mobile shots, strips and generated sample cards
  selftest/                    Fixtures used by design-check.mjs --selftest
design-menu.html               Design Menu page (live site root redirects here)
design-menu.css / .js          Page styles and interactions
design-studio.css / .js        Studio split view, live preview, click-to-inspect, tuning
design-motion.css              Shared motion keyframes used by preview replay
design-menu.components.json    20 component families, 100 variant styles, 78 recipes
design-menu.motion-presets.json  17 motion presets for standalone rebuilds
design-menu.data.js            Generated data used by the page
design-menu.manifest.json      Design Menu source of truth (schema design-menu/1)
```

## Install

### Via the skills CLI (recommended)

```bash
npx skills add bufapinglun/indexed-frontend-design
```

The same command is used by the open skills ecosystem and works with Claude Code, Codex, Cursor and other supported agents.

### Manual install

```bash
git clone https://github.com/bufapinglun/indexed-frontend-design.git
cd indexed-frontend-design
bash scripts/install-skill.sh
```

`install-skill.sh` links the skill into `~/.agents/skills/`, `~/.claude/skills/` and `~/.codex/skills/` (and `<project>/.claude/skills/` when run from inside a project). Restart your agent session after installing.

## Quick start

1. Copy the contents of `assets/starter/` into your project root:

   ```text
   DESIGN.tokens.json
   design-tokens.css
   design-system.css
   design-motion.css
   design.config.json
   atlas.manifest.json
   atlas.data.js
   index.html
   ```

2. From the project root, run the scripts using the skill directory path:

   ```bash
   node "<skill-dir>/scripts/build-tokens.mjs" --root .
   node "<skill-dir>/scripts/build-atlas-data.mjs" --root .
   node "<skill-dir>/scripts/design-check.mjs" --root .
   ```

3. Open `.design/reports/design-check-latest.md` and `.design/screenshots/`.

The starter is an opinionated **Apple HIG × Material Design 3** profile (paper/ink themes, closed spacing/radius/type scales). You can replace it with your own `DESIGN.tokens.json` and atlas as long as the scripts' contracts are respected.

## Design Menu — 设计菜单

Open the live page: <https://bufapinglun.github.io/indexed-frontend-design/design-menu.html> (or open `design-menu.html` in the repository root; it works from `file://`).

1. Browse six shelves: **官网风格** 20 · **App 界面** 20 · **页面版式** 12 · **配色色板** 8 · **字体气质** 8 · **参考书架** 10.
2. Pick: one primary style (Web/App share the slot), ≤2 layouts, ≤1 palette, ≤1 typography pairing, ≤3 references, **≤8 total**. The page tells you when a slot is full and lets you undo replacements.
3. **Open the Studio:** click a card's image or its detail button. The left pane re-draws a live page from the card's palette and type; the right pane lists its 4–6 recommended components. Click a component to scroll and spotlight its block, try its variant chips to re-render immediately, and use **点菜组件** to add that one component variant to the prompt (≤6). **参考原图** shows the captured references; **设计详情** keeps the full card prompt, facts and source notes.
4. Optional 80-character note → **生成 prompt** → copy the `DM1` prompt.
5. Paste the prompt to your agent. When the skill is installed, the agent runs `menu-lookup.mjs` for card IDs and `component-lookup.mjs` for component dishes, and reads only those entries.

```bash
node "<skill-dir>/scripts/menu-lookup.mjs" "WEB-03,LAY-02,PAL-02,TYP-01" --root <project-root>
node "<skill-dir>/scripts/menu-lookup.mjs" --list --section web
node "<skill-dir>/scripts/menu-lookup.mjs" "WEB-03,LAY-02" --json
node "<skill-dir>/scripts/component-lookup.mjs" "CP-12:outline,CP-14:boxed" --root <project-root>
node "<skill-dir>/scripts/component-lookup.mjs" --list
node "<skill-dir>/scripts/component-lookup.mjs" --family button
```

The page is fully static: no analytics, remote fonts or API calls; it only opens source links when clicked. Selection, component dishes and theme live only in your browser's `localStorage`. Screenshots are design research references — see the copyright note below, [`REFERENCES.md`](./REFERENCES.md) and `references/design-menu.md`.

Content notes: 78 entries, schema `design-menu/1`; every card now has a cover. Confidence is 64 high / 14 medium / 0 low. `APP-03` (Overcast) and `APP-06` (Calm) were backfilled from official iPhone/iPad App Store screenshots and remain medium because these are store promo screenshots rather than live captures and motion is unverified. Every medium card carries its reason in `notes`; open the detail dialog or filter by keyword.

The Studio adds **20 component families** (CP-01…CP-20), **100 variant styles** and a **4–6 component recipe per card** in `design-menu.components.json`. A recipe is a recommended starting set, not a claim that the original site has exactly that inventory. A component dish is written `family:variant` (for example `CP-12:outline` → DsButton · 描边). Its palette/type come from the card named on its `组件点菜` line; only the picked variant is implemented, not extra components.

To rebuild the page data after editing the manifest:

```bash
node scripts/build-menu-data.mjs --root .
node scripts/build-menu-data.mjs --check --root .
```

## How name lookup works

```bash
node "<skill-dir>/scripts/atlas-lookup.mjs" "MO-08" --root <project-root>
node "<skill-dir>/scripts/atlas-lookup.mjs" "UiCalendar" --root <project-root>
node "<skill-dir>/scripts/atlas-lookup.mjs" --list --category component --root <project-root>
```

The lookup prints only the matched entry's summary, source files, spec reference, code references and demo anchor. The agent opens those files and nothing else.

Starter ID prefixes:

| Prefix | Category | Starter examples |
|---|---|---|
| `ST` | Styles / token presets | `ST-01 Paper 宣纸`, `ST-02 Ink 墨夜` |
| `MO` | Named motion presets | `MO-08 Toast Slide 消息滑入` |
| `CP` | Components | `CP-01 UiToast 消息提示` |
| `LY` | Layouts | `LY-01 Container & Section 容器与区块` |

Design Menu IDs:

| Prefix | Shelf | Count | Limit |
|---|---|---:|---:|
| `WEB` | Website aesthetics | 20 | 1 primary (shared with APP) |
| `APP` | App interfaces | 20 | 1 primary (shared with WEB) |
| `LAY` | Page layouts | 12 | 2 |
| `PAL` | Colour palettes | 8 | 1 |
| `TYP` | Typography | 8 | 1 |
| `REF` | Reference shelf | 10 | 3 |

Component dishes from the Studio use `family:variant` or `CP-xx:variant` (for example `CP-12:outline`). They are optional (≤6 per prompt), do not consume the 8-card cap, and are resolved with `component-lookup.mjs`. Their palette and type come from the card named on that dish's `组件点菜` line; they never add unselected components.

See `references/design-menu.md` for the full `DM1` protocol, precedence and confidence notes.

Example prompts:

```text
Use ST-02 Ink + MO-08 Toast Slide to build the save-feedback state.
Create a settings page with LY-01 Container & Section and CP-01 UiToast.
Review this page with the visual QA checklist and fix contrast, spacing and mobile overflow.
```

## Commands

| Purpose | Command |
|---|---|
| Generate/validate tokens | `node "<skill-dir>/scripts/build-tokens.mjs" --root <project>` |
| Validate token sync | `node "<skill-dir>/scripts/build-tokens.mjs" --check --root <project>` |
| Validate atlas + emit data | `node "<skill-dir>/scripts/build-atlas-data.mjs" --root <project>` |
| Lookup by ID/name | `node "<skill-dir>/scripts/atlas-lookup.mjs" "MO-08" --root <project>` |
| Design Menu lookup | `node "<skill-dir>/scripts/menu-lookup.mjs" "WEB-03,LAY-02,PAL-02" --root <project>` |
| Component dish lookup | `node "<skill-dir>/scripts/component-lookup.mjs" "CP-12:outline,CP-14:boxed" --root <project>` |
| Rebuild Design Menu data | `node "<skill-dir>/scripts/build-menu-data.mjs" --root <project>` |
| Static audit only | `node "<skill-dir>/scripts/design-check.mjs" --root <project> --static-only` |
| Full audit + screenshots | `node "<skill-dir>/scripts/design-check.mjs" --root <project>` |
| Audit one page | `node "<skill-dir>/scripts/design-check.mjs" --root <project> --file <page.html> --theme paper,ink` |
| Checker self-test | `node "<skill-dir>/scripts/design-check.mjs" --selftest` |
| Optional Codex review | `bash "<skill-dir>/scripts/run-with-codex.sh" --root <project>` |

Exit codes: `0` no errors; `1` errors; `2` `--strict` with warnings.

## What `design-check.mjs` checks

**Static:** raw spacing/radius/font-size/line-height/component-size/color/shadow/border values; unapproved media-query breakpoints; unknown CSS variables; missing viewport meta, language, image alt and `:focus-visible`.

**Rendered (Playwright/Chrome):**

- full-page screenshots at `320×568`, `375×812`, `768×1024`, `1440×900` (configurable) in `paper` and `ink`
- horizontal overflow, clipped content and off-screen elements
- computed spacing, radii, font sizes, line heights and control heights against token whitelists
- heading uniqueness, level skips and size ordering
- WCAG contrast (normal and large text)
- touch-target minimum (44px; inline text links exempt)
- container/child alignment and section/card padding
- prose line length, accessible names/labels/alt, runtime console/page errors

No browser is available: `--static-only` still works; the skill instructs the agent to state clearly that screenshots were not produced.

## Optional Codex review

`run-with-codex.sh` runs `codex exec` read-only with a temporary `CODEX_HOME` and writes the review to `.design/verification/codex-review.md`. It requires the Codex CLI and auth, does not send project files anywhere except the configured model endpoint, and never fabricates a pass when quota/network blocks it.

## Design profile and customization

The starter enforces closed sets:

- space: `0/4/8/12/16/24/32/40/48/64/80/96/128/160px`
- radius: `0/4/8/12/16/24/9999px`
- font sizes: `12/13/14/16/18/22/28/36/48px`
- control heights: `36/44/48/56px`
- breakpoints: `0/600/840/1200/1600px`

To extend a scale intentionally, edit `DESIGN.tokens.json`, update the approved sets and checks in `scripts/build-tokens.mjs`, update `references/token-contract.md`, then run `build-tokens.mjs --check` and `design-check.mjs`.

## Requirements

- Node.js 20+ (Node 22 recommended)
- For rendered checks: Playwright and Google Chrome/Chromium (e.g. `npm i -D playwright` and install Chrome, or have a global Playwright installation)
- Optional: Codex CLI (`@openai/codex`) for `run-with-codex.sh`
- No Python or framework dependency is required; pages are plain HTML/CSS/JS by default

## Privacy and security

- No telemetry, analytics, remote fonts, CDN scripts or network calls in the audit/lookup/token scripts.
- `design-menu.html` is static and local-first: no remote fonts, analytics or API calls; it only opens source links when clicked. Theme, selection and component dishes are stored in `localStorage` (`dm.theme`, `design-menu-v1`, `design-menu-components-v1`).
- `design-check.mjs` launches a local browser and writes screenshots/reports only under `<project>/.design/`.
- `run-with-codex.sh` is the only optional network step and uses the local Codex CLI/auth you already configured; it copies auth into a temporary `CODEX_HOME` that is deleted on exit.
- `install-skill.sh` creates symlinks in your home directory; use `--help` first and inspect the script.
- The repository contains no API keys, credentials, personal email addresses or private project data. Always review `scripts/` and `assets/` before running in a sensitive environment.

## Verification

The public package is checked with:

- `build-tokens.mjs --check` on the starter profile
- `build-atlas-data.mjs --check` on the starter atlas (5 entries, 4 categories)
- `design-check.mjs --selftest` → 13/13 violation classes detected
- full `design-check.mjs` on the starter page → PASS, 0 errors / 0 warnings, 8 renders (2 themes × 4 viewports)
- full `design-check.mjs` on `design-menu.html` → PASS, 0 errors / 0 warnings, 8 renders (2 themes × 4 viewports; 320/375/768/1440)
- 19 implementation references re-verified via GitHub API → all MIT; Studio reference links / `component-lookup` output covered by the interaction suite
- DM1 prompt length: 1600 characters is a warning line (characters, not tokens), not a hard cap. A fully loaded legal state (8 cards + 6 component dishes + slot overrides + 80-char note + tuning) can exceed it and turns warning-coloured; copying stays available.
- interaction regression (92 Playwright checks, 0 console errors): selecting, replacing, deferred undo, section limits, prompt copy, search incl. component words, theme, localStorage; Studio open/close motion, preview-block click → four-section inspector, all 100 variants / 2,511 variant renders, density/type tuning, motion intensity + replay, grouped My Menu, reduced motion, 375/768 stacked scrolling, persistence and `component-lookup`
- manual privacy scan for local paths, private project names, emails, tokens and credentials

## License and attribution

MIT — see [LICENSE](./LICENSE).

The design-system rules in `references/official-sources.md` summarize publicly available official documentation from Apple Human Interface Guidelines, Google Material Design 3, Microsoft Fluent 2, IBM Carbon, Atlassian Design System and Ant Design. All product names and trademarks belong to their respective owners; this project is not affiliated with or endorsed by those companies.

The Design Menu screenshots, page designs, logos, copy and brand fonts shown in `assets/menu/` belong to their respective owners and are included as design-research commentary only. They are **not** covered by this repository's MIT licence for reuse as product assets. Reference cards describe method only. The manifest records the source URL, capture date and credit for each card; [`REFERENCES.md`](./REFERENCES.md) collects them in one place.


## DM2 resolver (v3)

`scripts/design-menu-dm2.js` is a shared UMD resolver (CLI + browser) with strict, non-fuzzy field errors, an explicit DM1 fallback and `--explain` sources/alternatives/raw measures.

```bash
node scripts/design-menu-dm2.js "DM2 v=2.0.0 base=WEB-01 layout=LAY-03 set=hero.buy@CP-12:outline density=compact" --explain
node scripts/design-menu-dm2.test.cjs
```

`v=2.0.0` is the DM2 protocol version, separate from the manifest version. Slots such as `hero.buy` and `footer.buy` are independent; the resolver returns the final composition, selected slots, token map, interaction constraints, code refs and conflicts. The full syntax and precedence notes are in [`references/design-menu.md`](./references/design-menu.md).
