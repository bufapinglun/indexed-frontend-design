# Token Contract：命名、扩展、映射与迁移

## 1. 三层结构

```
Primitive（刻度）
  space.* / radius.* / font.* / size.* / breakpoint.* / grid.* / motion.* / shadow.*
        ↓
Semantic（语义）
  color.paper.* / color.ink.*
  bg, surface, surfaceRaised, surfaceMuted, border, borderStrong,
  text, textSecondary, textMuted, textInverse,
  accent, accentHover, onAccent, accentSoft, onAccentSoft,
  danger, dangerText, success, warning, info, focus,
  disabledBg, disabledText, overlay
        ↓
Component（组件）
  .ds-btn / .ds-input / .ds-card / .ds-alert / .ds-list-item ...
```

- 原始层不可在页面中直接写裸值；语义层不可跨主题硬编码；组件层只能消费前两层。
- 页面可以定义局部别名（如 `--local-gap: var(--space-16)`），但不得包含裸数值或裸颜色。

## 2. CSS 命名规则

| Token 组 | JSON 路径 | CSS 变量 |
|---|---|---|
| Spacing | `space.16` | `--space-16` |
| Radius | `radius.lg` | `--radius-lg` |
| Font family | `font.family.sans` | `--font-family-sans` |
| Font size | `font.size.16` | `--font-size-16` |
| Line height | `font.lineHeight.26` | `--line-height-26` |
| Weight / tracking | `font.weight.semibold` / `font.tracking.tight` | `--font-weight-semibold` / `--tracking-tight` |
| Control size | `size.control.md` | `--control-md` |
| Touch min | `size.touch.min` | `--touch-min` |
| Icon / avatar / swatch | `size.icon.md` / `size.avatar.md` / `size.swatch` | `--icon-md` / `--avatar-md` / `--size-swatch` |
| Layout sizes | `size.layout.containerMax` / `proseMax` / `sidebar` / `splitList` / `topbar` | `--container-max` / `--prose-max` / `--size-sidebar` / `--size-split-list` / `--size-topbar` |
| Border | `size.border.hairline` / `focus` / `accent` | `--border-hairline` / `--border-focus` / `--border-accent` |
| Breakpoint | `breakpoint.expanded` | `--bp-expanded`（媒体查询值由生成器写出） |
| Grid responsive | `grid.columns.expanded` 等 | `--grid-cols` / `--grid-gutter` / `--page-margin-x` / `--section-padding-y` / `--card-padding` |
| Motion | `motion.duration.fast` / `motion.ease.standard` | `--duration-fast` / `--ease-standard` |
| Shadow | `shadow.paper.1` / `shadow.ink.1` | `--shadow-1` / `--shadow-2` / `--shadow-3` |
| Color | `color.ink.textSecondary` | `--color-text-secondary` |

## 3. 闭合刻度规则（由 `build-tokens.mjs` 强制）

- **spacing**：非负；>0 必为 4 的倍数；`<16` 只能是 4/8/12；`≥16` 必为 8 的倍数；必须包含 `0,4,8,12,16,24,32,48`。当前闭合值见 `DESIGN.md §4.2`。
- **radius**：只能是 0、4 的倍数且 ≤32，或 9999（full）。
- **font.size**：必须包含 12 与 16；最小 12、最大 72；不允许重复。
- **breakpoint**：必须为 Material 3 的 `0 / 600 / 840 / 1200 / 1600px`。
- **grid gutter/margin/sectionPaddingY/cardPadding**：必须是 spacing 刻度成员。
- **size.touch.min**：≥44px。
- **color**：两个主题必须包含完整语义键，并通过 token 级 WCAG 对比度校验（正文 ≥4.5、UI 边界 ≥3.0）。

## 4. 新增或修改 Token 的流程

1. 先判断是否真的需要：优先复用现有闭合刻度；能通过布局与留白解决，不加新值。
2. 修改 `DESIGN.tokens.json`；为新增项加 `$description`。
3. 如需扩展闭合规则，同时更新 `scripts/build-tokens.mjs` 的校验逻辑与 `DESIGN.md` 表格。
4. 运行：
   ```bash
   node "<skill-dir>/scripts/build-tokens.mjs"
   node "<skill-dir>/scripts/build-tokens.mjs" --check
   node "<skill-dir>/scripts/design-check.mjs"
   ```
5. 确认项目页面在 `paper` / `ink` 双主题、4 视口下均通过。

## 5. 组件尺寸映射（CSS）

| 组件 | 高度 | 水平内边距 | 圆角 | 字号/行高 |
|---|---|---|---|---|
| `.ds-btn` | `--control-md` (44) | `--space-24` | `--radius-sm` | 16 / 22 |
| `.ds-btn--lg` | `--control-lg` (48) | `--space-32` | `--radius-sm` | 18 / 26 |
| `.ds-btn--icon` | 44×44 | 0 | `--radius-full` | — |
| `.ds-input` / `.ds-select` | `--control-md` (44) | `--space-16` | `--radius-sm` | 16 / 22 |
| `.ds-textarea` | ≥`--space-96` (96) | `--space-16` | `--radius-sm` | 16 / 22 |
| `.ds-list-item` | ≥`--control-lg` (48) | `--space-12` | `--radius-sm` | 14 / 22 + 12 / 16 |
| `.ds-chip-link` | ≥`--touch-min` (44) | `--space-16` | `--radius-full` | 14 / 22 |
| `.ds-card` | 内容自适应 | `--card-padding` | `--radius-lg` | 角色类 |

**禁止**：为按钮写 `height: 50px`、为输入框写 `height: 38px`、为卡片写 `border-radius: 18px`。紧凑控件 `--control-sm`（36px）仅可用于 `pointer: fine` 的桌面工具栏，且必须用额外命中区扩到 44px。

## 6. 原生 / Compose 映射

- 保持 `DESIGN.tokens.json` 为唯一真源；为平台生成文件（如 Compose 的 `DesignTokens.kt`、SwiftUI 的 `DesignTokens.swift`），不要手写第二套刻度。
- Compose 映射建议：
  - `space.*` → `Dp`；`radius.*` → `RoundedCornerShape`；`font.size` / `font.lineHeight` → `TextStyle(sp, lineHeight)`；`color.*` → 浅/深色 `ColorScheme`。
  - 触控目标：Android ≥48dp、iOS ≥44pt；安全区使用 `WindowInsets` / safe area，不要把操作区压在系统栏下。
  - 单位：Web 用 CSS px，Android 用 dp/sp，iOS 用 pt；保持闭合刻度数值一致。
  - 已有项目若使用集中式 token 对象（如 `Theme.kt` / `Tokens.kt`），把它视为该平台的 token 入口：数值与 Web 对齐，新 UI 不得再写裸 sp/dp 或裸颜色。
- WebView / 跨端页面：加载同一份 `design-tokens.css` + `design-system.css`，通过 `data-theme="paper|ink"` 切换主题，不要复制另一套 CSS。
- 原生端同样需要实际截图验收：手机竖屏 + 横屏/折叠宽度，触控目标与 Dynamic Type 不裁切。

## 7. 反模式

```css
/* ❌ 裸值、裸色、裸阴影、裸字体 */
.card { padding: 18px; border-radius: 10px; font-size: 15px; box-shadow: 0 4px 12px rgba(0,0,0,.2); color: #333; }

/* ❌ 自创断点 */
@media (min-width: 777px) { .grid { grid-template-columns: 1fr 1fr; } }

/* ❌ 局部自定义变量含裸值 */
:root { --card-gap: 14px; }

/* ❌ 移除焦点 */
button:focus { outline: none; }

/* ✅ 只消费 token */
.card {
  padding: var(--card-padding);
  border-radius: var(--radius-lg);
  font-size: var(--font-size-16);
  line-height: var(--line-height-26);
  box-shadow: var(--shadow-1);
  color: var(--color-text);
}
```

## 8. Token 守恒（给 AI 的上下文纪律）

借鉴 Carbon MCP 的 token conservation：
- 只加载当前任务需要的参考（先 `SKILL.md`，需要时再读 `visual-qa.md` / `official-sources.md` / `token-contract.md`）。
- 不把完整规范复制到每次回复里；用文件链接与命令。
- 每次只处理明确列出的页面与文件；完成后立即运行检查并给出证据，不扩展无关范围。
