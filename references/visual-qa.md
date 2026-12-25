# Visual QA：截图验收与修正清单

每次新建/修改前端页面，在交付前完成本清单。目标不是“跑完脚本”，而是**用真实渲染证据确认页面可读、对齐、留白合理且在手机上可用**。

---

## 1. 验收矩阵

| 视口 | 宽度 | 用途 |
|---|---|---|
| xs | 320×568 | 压力下限：无横向滚动、无裁切、按钮可换行 |
| mobile | 375×812 | 主要手机尺寸：首屏、触控目标、字体可读性 |
| tablet | 768×1024 | 2 栏/堆叠临界点（M3 medium） |
| desktop | 1440×900 | 最大内容宽度、双栏、留白 |

- 主题：`paper` 与 `ink` 都要检查（若页面只支持一个主题，至少检查一个；支持切换则两个都截）。
- 命令：
  ```bash
  node "<skill-dir>/scripts/design-check.mjs" --file <page.html> --theme paper,ink
  ```
- 输出：`.design/screenshots/` 全页 PNG + `.design/reports/design-check-latest.md` / JSON。

---

## 2. 机器检查项（必须 0 error）

| 规则 | 检查内容 | 通过标准 |
|---|---|---|
| `token/raw-*` | 裸 spacing / radius / font-size / line-height / component size / color / shadow / border / custom property | 0 |
| `responsive/*` | `@media` 宽度是否在白名单 | 只用 600/840/1200/1600px |
| `token/unknown-variable` | 引用了未定义的 CSS 变量 | 0（warning 也建议清零） |
| `render/page-overflow` / `overflow-element` | 页面或元素横向超出视口 | 0 |
| `render/clipped-content` | 容器 `overflow: hidden/clip` 裁掉文字或子元素 | 0 |
| `render/spacing-off-scale` / `radius-off-scale` | 计算值不在 token 白名单 | 0 |
| `render/font-too-small` / `font-off-scale` | 最小字号、字号刻度 | 最小 ≥12px，全部在 12/13/14/16/18/22/28/36/48 |
| `render/line-height-tight` | 行高过紧 | 正文 ≥1.35；大字/标题 ≥1.12 |
| `render/prose-too-wide` | 长段落行宽 | ≤42em；阅读段落加 `.ds-prose` |
| `render/contrast` | WCAG 对比度 | 普通文字 ≥4.5:1；大字 ≥3:1 |
| `render/touch-target` | 触控目标尺寸 | ≥44×44px（正文内联链接豁免） |
| `render/control-size` | 按钮/输入框高度 | 36/44/48/56 之一（默认 44/48） |
| `render/alignment-container` / `alignment-children` | 顶层容器边界、堆叠子元素左边缘 | 偏差 ≤2px |
| `render/section-padding` / `card-padding` | 区块与卡片留白 | 区块 ≥32px；卡片 ≥16px |
| `render/heading-*` | h1 唯一、层级不跳级、尺寸不倒置 | 通过 |
| `render/unlabeled-control` / `img-alt` / `svg-label` | 可访问名称 | 通过 |
| `render/console-error` / `page-error` / `request-failed` | 运行时与资源 | 0 |

---

## 3. 人工截图复核（脚本查不到的 8 件事）

逐张看 `mobile` 与 `desktop`（再看 `tablet` 如果有多栏）：

1. **首屏焦点**：打开第一眼，标题与主操作是否立即被看到？是否有多个同权重主按钮？
2. **对齐骨架**：header、各 section、footer 的左右内容边缘是否在同一条竖线上？卡片内文字是否共享左边缘？
3. **间距节奏**：区块之间是否有足够呼吸？卡片内标题→描述→操作是否按 8/16px 成组？有没有因为换行导致的意外 2 行标签？
4. **视觉层级**：h1 > h2 > h3 > 正文 是否一眼可辨？说明文字是否退后但不至于看不清？
5. **移动端**：375px 下有没有按钮文字挤压、列表项过矮、表格/代码溢出、标题孤字、横向滚动条？
6. **触控**：手指点击区域是否 ≥44px？相邻按钮之间是否有 ≥8px 间隔？图标按钮是否容易误触？
7. **留白与密度**：整页有没有一块过密、另一块空洞？长正文是否被卡片宽度拉得过长？
8. **主题**：在 `paper` 与 `ink` 下，表面层次（bg / surface / raised）是否可区分？强调色是否仍可读？

> 如果截图显示问题但脚本没报错，以截图为准：说明检查器需要补规则或页面需要人工修正。修完再运行脚本。

---

## 4. 问题 → 修复对照

| 截图/报告现象 | 修复方式（只用 token） |
|---|---|
| 320px 横向滚动 | 给 flex/grid 子项加 `min-width: 0`；容器 `flex-wrap: wrap`；长文本 `overflow-wrap: anywhere`；图片/代码 `max-width: 100%` |
| 按钮文字换行或撑破 | 用 `.ds-btn`（`white-space: nowrap`）；移动端允许 `.ds-cluster` 换行，不要缩小字号 |
| 卡片内容挤在一起 | 卡片内用 `.ds-stack` / `.ds-stack--tight`；不要手写 margin |
| 区块之间太近 | 用 `.ds-section`；确认 `--section-padding-y` 未被覆盖 |
| 标题层级倒置 | 用 `.ds-type-display / headline / title / title-sm`，不要给 h3 加更大的类 |
| 正文太长难读 | 加 `.ds-prose`（42em）；在卡片中保持内边距 `--card-padding` |
| 对比度不足 | 改用语义色 token（`--color-text*`、`--color-on-accent*`、`--color-danger-text`）；不要用 alpha 稀释正文 |
| 焦点不可见 | 不要写 `outline: none`；保留全局 `:focus-visible`，用 `--color-focus` |
| 触控目标太小 | 高度用 `--control-md` / `--touch-min`；图标按钮设为 `--control-md` 方形 |
| 标签宽度不够导致换行 | 使用更宽的 token（如 `--space-128`）+ `white-space: nowrap`，并在 320px 下确认不挤 |
| 主题面板文字不可读 | 检查 `data-theme` 是否包住整块面板；caption 等弱文字用 `--color-text-muted`（在 raised 上也必须 ≥4.5:1） |
| 控制台报错/资源 404 | 修路径；不要用外部 CDN 字体/图标 |

---

## 5. 修正循环（有界）

1. 先修所有 **error** 与明显肉眼缺陷。
2. 重跑 `design-check`，确认 0 error。
3. 若仍有 warning（如长段落），评估是否影响阅读；影响则修，否则记录原因。
4. 确认渲染一次后停止。不要为了微小 1–2px 光学校准反复循环；若需要调整，只能用 `--space-4` 微步并重新验收。
5. 交付记录：
   - 修改文件列表
   - `design-check` 结果（PASS / errors / warnings）
   - 截图路径
   - 人工复核结论（8 件事）
   - Codex 复核状态（若执行）

---

## 6. 原生 Android / iOS 补充

- Android Compose：优先使用项目集中管理的 Compose token 对象（由 `DESIGN.tokens.json` 映射）；触控目标至少 48dp；安全区用 `WindowInsets`；截图用 `adb exec-out screencap -p > shot.png`，至少检查手机竖屏与横屏/折叠宽度。
- iOS：遵守 HIG size class、44pt 命中区、Dynamic Type 与 safe area；不要用固定 frame 代替自适应布局。
- 原生端没有浏览器时，仍必须提供真机/模拟器截图，并人工完成上述 8 项检查。
