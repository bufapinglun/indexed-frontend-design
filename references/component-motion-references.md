# Component & motion reference shelf

A short, curated list of upstream implementations suggested for the Design Menu
Studio. These are **references, not dependencies**: the page ships no React,
no npm packages and no third-party code. The previews are re-drawn with the
project's own tokens and CSS. Use these repositories to study interaction
behaviour, accessibility and motion grammar — not to paste code or assets.

Verified against the GitHub API on 2026-12-26. Every repository below reported
an MIT licence at that time. Star counts are a snapshot, not a quality score.
Nothing in the Design Menu prompt requires you to install these packages.

## Component libraries (CP-01…CP-10)

These ten libraries are already the `upstream` attributed in `atlas.manifest.json`.
The Studio now also exposes them as `refs` on the matching families in
`design-menu.components.json`: expand a component and follow its **参考实现**
link. `component-lookup.mjs` prints the same reference and note.

| Family | Upstream | GitHub | What to borrow | ★ |
|---|---|---|---|---:|
| `toast` CP-01 | Sonner | [emilkowalski/sonner](https://github.com/emilkowalski/sonner) | Stacked toasts, promise states, swipe / keyboard dismissal, motion that settles quickly. | 13.8k |
| `command` CP-02 | cmdk | [dip/cmdk](https://github.com/dip/cmdk) | Accessible filtering, grouped results, keyboard selection and an always-visible current row. | 13.5k |
| `otp` CP-03 | input-otp | [guilhermerodz/input-otp](https://github.com/guilhermerodz/input-otp) | One hidden input plus visual slots; paste distributes digits; labels follow the active slot. | 3.4k |
| `number` CP-04 | NumberFlow | [barvian/number-flow](https://github.com/barvian/number-flow) | Per-digit transitions, `Intl` formatting, reduced-motion fallback and a readable static value. | 8.0k |
| `carousel` CP-05 | Embla Carousel | [davidjerleke/embla-carousel](https://github.com/davidjerleke/embla-carousel) | Pointer/touch gesture handling, snapping and responsive slide sizing without hiding key content. | 8.7k |
| `sortable` CP-06 | dnd-kit | [clauderic/dnd-kit](https://github.com/clauderic/dnd-kit) | Drag handles, keyboard sorting, collision detection and a clear insertion position. | 18.1k |
| `calendar` CP-07 | DayPicker | [gpbl/react-day-picker](https://github.com/gpbl/react-day-picker) | Custom day cells, focus management, range selection and accessible grid semantics. | 7.0k |
| `dropzone` CP-08 | React Dropzone | [react-dropzone/react-dropzone](https://github.com/react-dropzone/react-dropzone) | Dragging state, file validation, keyboard-openable input and a readable file list. | 11.1k |
| `table` CP-09 | TanStack Table | [TanStack/table](https://github.com/TanStack/table) | Headless column model: sorting, filtering and pagination state separate from markup. | 28.9k |
| `popover` CP-10 | Floating UI | [floating-ui/floating-ui](https://github.com/floating-ui/floating-ui) | Anchor positioning, flipping / shifting, offset, `autoUpdate` and Escape / outside-click handling. | 33.1k |

The ten remaining families (buttons, fields, cards, badges, alerts and the
Ar / AI-record cards) are local `Ds*` / `Ar*` primitives rather than upstream
wrappers. `CP-11 UiMap` uses MapLibre / mapcn; its source is recorded in the atlas.

## Motion reference shelf (MR-01…MR-09)

These are pattern references, mostly SwiftUI / Flutter / Compose. They are not
web dependencies and most cannot be ported by installing anything. Borrow the
trajectory, timing curve, stagger, layer order or gesture contract, then
re-express it with the project's motion tokens. Eligible motion must still
respect `prefers-reduced-motion`.

| ID | Reference | GitHub | Platform | Pattern to borrow |
|---|---|---|---|---|
| MR-01 | **AnimatedTabBar** · 灵动导航栏 | [exyte/AnimatedTabBar](https://github.com/exyte/AnimatedTabBar) | SwiftUI | Indicator travels on a parabolic, teleport or straight path; the notch grows to meet the selection; `DropletButton` / `WiggleButton` icon feedback. |
| MR-02 | **UnionTabView** · 苹果液态玻璃 | [unionst/union-tab-view](https://github.com/unionst/union-tab-view) | SwiftUI / iOS 26 | Floating liquid-glass capsule, sliding selection indicator, custom tab items and animated badges. |
| MR-03 | **Curved Navigation Bar Pro** · 果冻回弹导航栏 | [aslamambiloly/curved_navigation_bar_pro](https://github.com/aslamambiloly/curved_navigation_bar_pro) | Flutter | Animated notch slides to the active item and a gliding elastic FAB bubble settles with `elasticOut`. |
| MR-04 | **Fluid Bottom Navigation** · 流体导航栏 | [10clouds/FluidBottomNavigation-android](https://github.com/10clouds/FluidBottomNavigation-android) | Android / Kotlin | Material-style fluid active state: the selected item deforms while neighbours follow. |
| MR-05 | **RAMAnimatedTabBarController** · 图标微交互 | [Ramotion/animated-tab-bar](https://github.com/Ramotion/animated-tab-bar) | iOS / UIKit | Per-tab icon animation classes (bounce, scale, etc.) fired only when selection changes. |
| MR-06 | **FloatingButton** · 悬浮按钮展开 | [exyte/FloatingButton](https://github.com/exyte/FloatingButton) | SwiftUI | Main button fans out into straight or circular submenu buttons with staggered delays and a spring open/close. |
| MR-07 | **FoldingCell** · 卡片折叠动画 | [Ramotion/folding-cell](https://github.com/Ramotion/folding-cell) | iOS / UIKit | A paper-like multi-flap cell unfolds in sequence before revealing its detail. |
| MR-08 | **LiquidSwipe** · 液态滑动转场 | [exyte/LiquidSwipe](https://github.com/exyte/LiquidSwipe) | SwiftUI | A drag-driven liquid edge that morphs and snaps between pages (a SwiftUI recreation of Cuberto's original). |
| MR-09 | **Compose Lab** · 创意交互动效合集 | [DimiVlachos/compose-lab](https://github.com/DimiVlachos/compose-lab) | Kotlin / Compose Multiplatform | Material-rich micro-interactions: shadow sculpture, snow globe, French press, fogged mirror, collapsing header. |

The same records are in `design-menu.components.json` under `motion_refs`, so
tooling can list them without scraping this file.

## What the Design Menu actually adopted

- `design-menu.components.json` now has a `refs` array on the ten families above
  (name, repo, URL and a one-line note).
- The Studio's expanded component panel renders a **参考实现** chip that opens
  the source repository in a new tab (`rel="noopener noreferrer"`).
- `scripts/component-lookup.mjs` prints the reference and note for a picked
  variant, including in `--json` output.
- The nine motion references live in `design-menu.components.json` under
  `motion_refs`; they are background, not part of the DM1 prompt and do not
  create new menu cards. The card count remains 78.
- No package, script, font, image or code sample was copied from these repos.

## Caveats

- Platform matters: only the ten component libraries are web-oriented.
  MR-01…MR-09 are native/mobile pattern references. There is no direct
  one-to-one "install this and get that motion" for a static web page.
- Liquid glass is an iOS 26 API. On the web, delicate background blur and
  highlights must pass the 4.5:1 text contrast check; do not trade readability
  for translucency.
- Drag/swipe gestures need a click or keyboard equivalent. Animated icons and
  tab indicators should collapse gracefully under `prefers-reduced-motion`.
- Maintenance snapshot: `10clouds/FluidBottomNavigation-android` was last pushed
  2019, `Ramotion/animated-tab-bar` 2022, `Ramotion/folding-cell` 2024 and
  `dip/cmdk` 2025. They still demonstrate useful interaction patterns, but do
  not treat them as maintained dependencies.
- Stars are not proof of quality. The design decision stays ours: less motion,
  clear feedback, one readable hierarchy per surface.

## Quick links

- Component lookup: `node scripts/component-lookup.mjs "CP-12:outline,CP-14:boxed"`
- List all families and their refs: `node scripts/component-lookup.mjs --list`
- Design Menu routing and DM1 contract: [design-menu.md](./design-menu.md)
