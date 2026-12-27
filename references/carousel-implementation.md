# Component implementation lookup (CP-05 · CP-01 · CP-02)

Companion to `scripts/component-lookup.mjs` and the family-level
`implementationPriority` / `interactionContract` in
`design-menu.components.json` (v3.9.0). Only these three families carry it;
other families keep the older `refs` line.

## Read in this order

1. **Project implementation** — what is actually wired in this repository.
   It is inline in a browser IIFE. There is no import path and no `Ui*`
   package file. The only public surface is
   `window.DesignStudio.renderPreview(entry, getVariant, options)`.
2. **Project-adapted dependency** — the upstream registered in
   `components.manifest.json`. On this baseline it is **参考 / 未安装**:
   no root `package.json` / `node_modules`, and no import specifier in
   `design-studio.js` or `component-gallery.js`. The install command is
   optional (only for a deliberate switch); never report it as installed.
3. **Optional upstream reference** — a URL. Read only after 1 and 2.

`component-lookup.mjs "CP-05:thumbs"` prints this ladder in text; add
`--json` to get the same fields plus `implementationCheck`:

```json
{
  "implementationPriority": {
    "order": ["project", "adaptedDependency", "upstream"]
  },
  "interactionContract": {
    "inputs": [],
    "current": {},
    "implemented": [],
    "missing": [],
    "acceptance": []
  },
  "implementationCheck": {
    "project": [
      { "file": "design-studio.js", "exists": true, "symbolsMissing": [], "selectorsMissing": [] }
    ],
    "dependency": {
      "state": "reference-only",
      "label": "参考 / 未安装",
      "packageJson": false,
      "declared": [],
      "inNodeModules": [],
      "imported": []
    }
  }
}
```

`implementationCheck` is computed at lookup time from the directory holding
`design-menu.components.json`: file exists, symbol/selector substring exists,
and dependency checks (`package.json` deps/dev/peer/optional keys,
`node_modules/<name>`, and explicit `from 'x'` / `import('x')` /
`require('x')` forms). A moved file or renamed symbol shows up as missing
instead of silently claiming the old implementation.

Every JSON pick also carries the family-level `axes` (`groups`, `legacy`,
`class_map`, …). That is what `DesignMenuDM2.variantClassList(pick,
variantId)` needs: `pick.variant.axes` alone has only the axis values, not the
CSS class names. Example: for `CP-12:outline`,
`pick.axes.class_map["appearance.outline"] === ".dmp-actions--outline"`, so
`variantClassList(pick, "outline")` returns `["dmp-actions--outline"]`.
Carousel has no axes (`axes: null`). Read the class list from the JSON before
re-drawing an axis-based variant in a minimal rebuild.

## CP-05 UiCarousel — `thumbs` (first target)

Actual route: `window.DesignStudio.renderPreview(entry, getVariant, options)`
→ WEB-01 `product-stage` → `renderProductStage` → `slot: below.carousel` →
`sceneCarouselBody(variant, entryId, state)` → `[data-dmp-carousel]`.

| | truth |
|---|---|
| Files / symbols | `design-studio.js` → `sceneCarouselBody`, `carouselInnerMarkup`, `CAROUSEL_LAYOUTS`, and the six layout functions `carouselPeekInner` / `carouselGridInner` / `carouselFullInner` / `carouselStackInner` / `carouselCoverInner` / `carouselThumbsInner` |
| Demo only | `component-gallery.js` → `[data-carousel]` block: 4 cards, horizontal scroll, arrows/dots. No thumbnails and no arrow-key code — not the `thumbs` product. |
| Inputs | `variant` ∈ `peek·grid·full·stack·cover·thumbs`; optional `state.carouselItems` (`Array<string \| { id, num?, title?, copy? }>`; `id` stable and unique); `entryId`. |
| Current | internal `carouselCurrentByEntry` Map (`entryId → item.id`); DOM mirror `data-dmp-carousel-current`; no controlled `current`, no `onChange`, no CustomEvent. |
| Works now | six compositions; ArrowLeft / ArrowRight / Home / End; real `<button class="dmp-thumb">` with `aria-pressed`; `aria-current` on the current slide; `item.id` kept across variant switches; one item → no rail/dots/prev/next; reduced motion → immediate repaint. |
| Missing | pointer-drag inertia / loop / autoplay / slide options (peek uses native `overflow-x:auto` + `scroll-snap-type:x mandatory`); empty state (`[]` falls back to the 3 built-in items via `carouselItemsFor`, with no empty copy); external `onChange`; focus after clicking a non-focusable peek slide; the 320px thumbs case is not asserted yet. |
| Evidence | `review3-v380-final.json` 201/201 (CP-05 70/70 at 375 + 1440; reduced 7/7); checks include `preserve.*`, `keyboard.thumbs`, `structure.thumbs.*`. |

Acceptance actions (not claims):

- focus `[data-dmp-carousel]`; ArrowRight / ArrowLeft / Home / End changes the current slide; boundaries do not wrap.
- `thumbs`: click the 2nd `.dmp-thumb` → main title is item 2, that thumb has `aria-pressed=true`, the current slide has `aria-current=true`.
- with one item: no `[data-dmp-carousel-prev]`, no next, no count/dots; the single thumbnail remains.
- with `[]`: should show an empty state rather than the built-in 3 items — implement that guard first.
- 320 and 375: `document.documentElement.scrollWidth <= innerWidth` for the thumbs layout (the CP-05 320 thumbs case is still to add).
- `prefers-reduced-motion`: switch is immediate; no preview animations.

Reference-only dependency: **Embla Carousel** (`components.manifest.json` →
`components[id=carousel].upstream`, seen 8.6.0, MIT, npm `embla-carousel` +
`embla-carousel-react`). Not installed. Optional install command:
`pnpm add embla-carousel-react embla-carousel`. Upstream URL:
<https://github.com/davidjerleke/embla-carousel>.

## CP-01 UiToast and CP-02 UiCommandPalette (extended)

Both were extended after CP-05, once the review-4 CP-01/CP-02 work was in
place. They use the same ladder and contract fields.

- **CP-01 toast** — `design-studio.js` → `sceneToastBody(text, variant, context)`
  → `[data-dmp-toast]`; wired at WEB-01 `buy.toast` (`renderProductStage`) and
  APP-01 `add.toast` (`renderTaskList`). `variant` goes through shared
  `variantMeta` / `toastAxisValues` axes (semantics × display × action ×
  repeat; the six old ids are aliases). Real close/undo buttons and live
  region are implemented; APP-01 undo restores the task snapshot, WEB-01 undo
  decrements the bag through `dmp:toast-undo`. Missing: auto-dismiss timer +
  hover/focus pause, hover-expand stack, focus return after close, toast
  queue/promise. Dependency: Sonner, **参考 / 未安装**; optional
  `pnpm add sonner`.
- **CP-02 command** — `design-studio.js` → `renderWorkbench(entry,
  getVariant, options)` → `sceneBlock(commandFamily, …, { slot:
  'workbench.command' })`; wired only in the WEB-03 workbench. It is a **task
  search/locate panel over `state.tasks`**, not a general command palette:
  no command registration or execution. Shared axes: placement × invoke ×
  state × view; query filter, ArrowUp/Down, Enter → `aria-current` task row +
  scroll, Esc via the Studio dialog cancel hook, `⌘K`/Ctrl+K.
  `commandFamilyMarkup` / `RENDER.command` stays a static, non-interactive
  family preview. Missing: focus trap/inert, standalone Escape, onSelect,
  recent/permission/async command features. Dependency: cmdk,
  **参考 / 未安装**; optional `pnpm add cmdk`.

## Changing this metadata

- Edit family-level `implementationPriority` and `interactionContract` in
  `design-menu.components.json`; then run
  `node scripts/build-menu-data.mjs` to regenerate `design-menu.data.js`.
- `implementationPriority.project[].symbols` / `selectors` are what the
  lookup checks in the file. Add every symbol you claim; keep
  `importable: false` when it is an inline IIFE (today all three are).
- Keep `adaptedDependency.installed: false` unless the package is actually
  installed; `implementationCheck.dependency` is recomputed each lookup and
  takes precedence for the printed availability label.
- Evidence for the checks is under `.design/verification/review4-skill-lookup/`;
  the cost/measurement protocol (no controlled token run yet) is
  `.design/reports/review4-cost-method.md`.
