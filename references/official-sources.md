# 六套官方设计规范：提取笔记与选型决策树

访问日期：2026-12-25。用途：当新项目没有现成 `DESIGN.md`、需要扩展规范、或对某个规则的来源有疑问时读取。所有数值均来自对应官方页面；页面未给出固定值的地方明确标注。

---

## 1. 选型决策树

```
当前 surface 是什么？
├─ 个人网站 / 移动应用 / 展示页 / 内容阅读页 → Apple HIG + Material Design 3
├─ SaaS 后台 / 数据看板 / 高密度表格 / 企业级工作台 → IBM Carbon + Ant Design
├─ 效率工具 / 团队协作 / 项目管理 / 聊天协作 → Microsoft Fluent 2 + Atlassian Design
└─ 混合产品 → 每个 surface 只用一套；共享品牌色可以，刻度不得混用
```

### 为什么默认推荐 HIG + M3

1. 适合移动应用、中文阅读场景与个人网站：HIG 在可读性、44pt 触控与 Dynamic Type 上提供成熟底线。
2. M3 提供五档断点、8dp 间距、canonical layouts 与自适应面板语法，便于从手机扩展到桌面。
3. 当界面以内容阅读和轻量交互为主，而不是高密度企业后台或多人协作工具时，Carbon / Ant 与 Fluent / Atlassian 的体系会更重。
4. 颜色主题可按内容变化，但间距、圆角、字号、组件尺寸与断点必须共享同一套刻度。

### 何时切换

- 新增 `dashboard` surface（表格、筛选器、指标卡、侧边导航）：另建 Carbon + Ant profile，不要修改默认 `paper` / `ink` 的 `space.*`。
- 新增 `workspace` surface（多人协作、任务、评论、看板）：另建 Fluent + Atlassian profile。
- 颜色主题可按内容变，但间距/圆角/字号/组件尺寸/断点不得在同一 surface 内混用。

---

## 2. Apple — Human Interface Guidelines

- Layout: <https://developer.apple.com/design/human-interface-guidelines/layout>
- Typography: <https://developer.apple.com/design/human-interface-guidelines/typography>
- Buttons: <https://developer.apple.com/design/human-interface-guidelines/buttons>

### 栅格与布局
- 不规定 Web 列数；使用 system layout guides、safe areas、SwiftUI / Auto Layout。
- iOS/iPadOS 用 **size classes**：horizontal 与 vertical 各自 compact / regular；必须按可用空间决策，而不是设备型号或朝向。
- tvOS 网格示例：2 列 860pt / 3 列 560pt / 4 列 410pt / 5 列 320pt / 6 列 260pt；水平间距 40pt，最小垂直间距 100pt。
- tvOS 安全区：上下 60pt、左右 80pt。

### 字号与触控
- 默认 / 最小字号：iOS/iPadOS 17 / 11pt；macOS 13 / 10pt；tvOS 29 / 23pt；visionOS 17 / 12pt；watchOS 16 / 12pt。
- 按钮命中区：至少 44×44pt（visionOS 60×60pt）。
- 按钮尺寸：mini 28 / small 32 / regular 44 / large 52 / extra large 64pt。
- Dynamic Type：文本放大时允许横向组合改为纵向堆叠、行高增长、裁切最小化。

### 层级与留白
- 按重要性从顶部→起始侧排序；对齐便于扫读，缩进表达从属。
- 渐进披露：disclosure triangles、menus、nested views、可滚动区块。
- 用负空间、容器形状、分隔线表达分组；控件与内容要区分（Liquid Glass、scroll edge effect）。
- 背景媒体可延伸到侧栏/工具栏下，但关键内容不能被遮挡；用 layout guide 限制文本宽度。

### 平台差异
- macOS：不要把控件或关键信息放在窗口底部；避免内容被摄像头刘海遮挡。
- visionOS：大尺寸布局内容居中；按钮中心间距至少 60pt。
- 全平台：预览最大/最小布局、不同字号与本地化；背景图等比缩放，不改宽高比。

---

## 3. Google — Material Design 3

- Canonical layouts: <https://m3.material.io/foundations/layout/canonical-examples/overview>
- Breakpoints: <https://m3.material.io/foundations/layout/breakpoints/overview>
- Grids & spacing: <https://m3.material.io/foundations/layout/grids-spacing/grids>
- Spacing overview: <https://m3.material.io/styles/spacing/overview>

### 断点（替代旧 window size classes）
| 断点 | 宽度 (dp) | 常见设备 |
|---|---|---|
| Compact | <600 | 手机竖屏 |
| Medium | 600–839 | 平板竖屏、折叠屏竖屏 |
| Expanded | 840–1199 | 手机横屏、平板横屏、桌面 |
| Large | 1200–1599 | 桌面 |
| Extra-large | 1600+ | 桌面、超宽屏 |

Android 另有高度断点，但大多数纵向滚动页面不需要按高度调整。

### 面板、导航与动作
| 断点 | 面板数 | 导航 | 对话框/菜单 | 动作 |
|---|---|---|---|---|
| Compact | 1 | navigation bar / modal expanded navigation rail | full-screen dialog | bottom sheet |
| Medium | 1（推荐）或 2 | navigation bar / navigation rail | simple dialog | menu |
| Expanded | 1 或 2（推荐） | modal / standard expanded navigation rail | simple dialog | menu |
| Large | 1 或 2（推荐） | 同上 | simple dialog | menu |
| Extra-large | 1–3（推荐） | 同上 | simple dialog | menu |

### Canonical layouts
- **Feed**：可配置卡片网格，适合大量内容快速浏览。
- **List-detail**：列表 + 详情双栏；大屏并排、小屏堆叠。
- **Supporting pane**：主内容约 2/3，辅助内容约 1/3。
- 布局骨架由 bar / rail / pane 区域组成；可叠加 levitate adaptive strategy 做分层。

### 栅格、对齐线（Rulers）与间距
- 栅格随断点改变列数、列宽与间距；列数随空间增长，而不是把元素简单放大。
- Rulers：margin ruler、bar & safety ruler、title ruler、content ruler（first content ruler + secondary rulers）。
- 8dp spacing scale：`space100 = 8dp`；spacing 分 padding / gap / margin。
- 优先用 padding 与 gap，少用 margin；示例搜索容器：垂直 padding 8dp、水平 gap 8dp、默认 margin 24dp（聚焦 12dp）。
- 卡片高度不一致时仍保持水平间距一致；相似元素同尺寸同间距。

### 留白与层级
- 间距连接相关元素、区隔无关元素。
- 重要内容/任务/操作：更慷慨的间距 + 更亮表面。
- 负空间可框定重要操作；桌面可比移动端更宽松。
- 跨断点决策五问：reveal / divide / resize / reposition / swap。

---

## 4. Microsoft — Fluent 2

来源：<https://fluent2.microsoft.design/layout>

### 间距 ramp（4px 基准）
| Token | px | Token | px |
|---|---|---|---|
| sizeNone | 0 | size160 | 16 |
| size20 | 2 | size200 | 20 |
| size40 | 4 | size240 | 24 |
| size60 | 6 | size280 | 28 |
| size80 | 8 | size320 | 32 |
| size100 | 10 | size360 | 36 |
| size120 | 12 | size400 | 40 |
| | | size480 | 48 |
| | | size520 | 52 |
| | | size560 | 56 |

- 2 / 6 / 10 用于 Fluent 图标与 4px 网格对齐；间距从元素边界框量起。
- 触控目标：iOS/Web 44×44，Android 48×48。
- 不要把“视觉节奏”误做成机械等距：例如列表中为对齐文字与图标，应调整 spacer。

### 栅格
- 构成：columns / gutters / margins / regions。
- 12 列最常见（可被 2/3/4/6 整除）。
- 类型：baseline、column、manuscript、modular；模式：fixed、stretch、hybrid。
- Gutter 为 4px 倍数，可随断点变化；margin 固定或百分比。

### 对齐与留白
- 垂直/水平/对象/居中对齐；对象居中、文字左对齐。
- 邻近性：越近关系越强；留白越多越重要；间距相同的元素被视作同权。
- 留白可以在不用分割线的情况下分区；整页不能过密。
- 响应式方法：reposition / resize / reflow / show-hide / re-architect。

### 断点（页面所列 size class）
small 320–479、medium 480–639、large 640–1023、x-large 1024–1365、xx-large 1366–1919、xxx-large 1920+。

---

## 5. IBM — Carbon Design System

- Spacing: <https://carbondesignsystem.com/building-blocks/foundations/spacing/overview>
- 2x Grid: <https://carbondesignsystem.com/building-blocks/foundations/2x-grid/overview>
- Typography: <https://carbondesignsystem.com/building-blocks/foundations/typography/overview>

### 间距 token
| Token | px | Token | px |
|---|---|---|---|
| `$spacing-01` | 2 | `$spacing-08` | 40 |
| `$spacing-02` | 4 | `$spacing-09` | 48 |
| `$spacing-03` | 8 | `$spacing-10` | 64 |
| `$spacing-04` | 12 | `$spacing-11` | 80 |
| `$spacing-05` | 16 | `$spacing-12` | 96 |
| `$spacing-06` | 24 | `$spacing-13` | 160 |
| `$spacing-07` | 32 | | |

- 2x Grid 基本单位 8px；列/行/margin/padding 都是 mini unit 的倍数。
- Token 不随屏幕变化，但允许在断点跳级（例如 1440px 用 16px → 768px 用 8px）。
- 使用 Stack 组件把间距交给父容器；百分比可用于页面划分（50%、33%）。
- 类型对齐盒子的 padding 边缘；密集信息允许局部，但整页不能拥挤。

### 2x Grid 断点
| 断点 | 宽度 | 列数 | 列宽 | 列宽% | Padding | Margin |
|---|---|---|---|---|---|---|
| Small | 320px | 4 | 80px | 25% | 16px | 0 |
| Medium | 672px | 8 | 80px | 12.5% | 16px | 16px |
| Large | 1056px | 16 | 64px | 6.25% | 16px | 16px |
| X-Large | 1312px | 16 | 80px | 6.25% | 16px | 16px |
| Max | 1584px | 16 | 96px | 6.25% | 16px | 24px |

- Gutter 可无；有 gutter 时总宽 32px（盒子四周各 16px padding）。
- Fluid / fixed / hybrid 三种网格行为按内容目标选择。

### 字体
- 使用 IBM Plex（Sans / Serif / Mono）；Productive（产品）与 Expressive（叙事）两套 type set。
- 字号阶梯（px）：12, 14, 16, 18, 20, 24, 28, 32, 36, 42, 48, 54, 60, 68, 76, 84, 92。
- 推荐 SiB 字重：Light 300 / Regular 400 / SemiBold 600。

### AI 上下文纪律（Carbon MCP token conservation）
- 只在需要时懒加载当前任务相关的规范；
- 不重复复述已经检索到的内容；
- 明确输出文件与停止条件，减少无意义轮次。本 Skill 的渐进披露结构借鉴了这一点。

---

## 6. Atlassian Design System

来源：
- <https://atlassian.design/foundations/spacing/>
- <https://atlassian.design/foundations/grid/>

### 栅格
- 主内容区网格三要素：columns / gutters / margins。
- 断点与默认列数/间距：
  | 设备 | 断点 | 视口 | 列数 | Gutter | Margin |
  |---|---|---|---|---|---|
  | Mobile | xxs | 320–479px | 2 | 12px | 16px |
  | Tablet | xs | 480–767px | 6 | 12px | 16px |
  | Tablet | s | 768–1023px | 6 | 12px | 16px |
  | Desktop | m | 1024–1439px | 12 | 16px | 32px |
  | Desktop | l | 1440–1767px | 12 | 16px | 32px |
  | Desktop | xl | 1768+px | 12 | 16px | 32px |
- 断点按视口宽度，不按主内容区宽度；侧栏/面板显隐不改变断点。
- 内容容器对齐列；按钮/图标等小元素用 space token；浮层在网格之外；容器内部用 space token 或内部网格。
- 网格类型：fixed-wide 最大 1296px（默认）、fixed-narrow 最大 864px（长文）、fluid 无最大宽度（看板/白板）。

### 间距
- 8px 基准，`space.100 = 8px`；token 后缀表示基准的百分比。
- 数值：`space.0=0, .025=2, .050=4, .075=6, .100=8, .150=12, .200=16, .250=20, .300=24, .400=32, .500=40, .600=48, .800=64, .1000=80` px。
- 负值 token：`space.negative.025` (-2) 到 `space.negative.400` (-32)；优先使用 Bleed 原语处理负空间。
- 使用区间：
  - 小 0–8px：图标-文字、徽标/图标按钮/表格单元 padding、按钮组 gap、输入内边距、卡片内文字/操作间距、触发器与浮层间距。
  - 中 12–24px：大组件容器 padding、头像-内容间距、卡片垂直间距。
  - 大 32–80px：页面顶部到标题、大区块内容对齐。

### 原则
- 按相似性分组、按邻近性分组；
- 用尺寸与留白排序，不要给所有元素同权；
- 建立可预期的视觉节奏；
- 光学校准：在 token 刻度内微调以获得视觉平衡，而不是死板等距。

---

## 7. Ant Design

- Layout: <https://ant.design/docs/spec/layout/>
- Grid: <https://ant.design/components/grid/>
- Theme tokens: <https://ant.design/docs/react/customize-theme>

### 布局
- 24 栏栅格，网格基数 8；设计画布 1440px，示例内容区宽 1168px。
- 两种适配：左右布局（固定侧栏 + 自适应工作区）；上下布局（两侧留白到下限后中间自适应）。
- 通信四条：明确动态布局区域；尽量偶数；交付关键数字（Gutter、Column）；用开始/结束列定义区块。
- Common Scales：全部为 8 的倍数。

### 栅格与断点
- 列值 1–24；`<Col span={8} />` 即三等分。
- Gutter 建议 `16 + 8n px`；可为响应式对象 `{ xs: 8, sm: 16, md: 24, lg: 32 }`。
- 断点：xs <576、sm ≥576、md ≥768、lg ≥992、xl ≥1200、xxl ≥1600、xxxl ≥1920（6.3.0+）。
- 主题 seed / alias 示例：margin 16、marginXS 8、marginSM 12、marginMD 20、marginLG 24、marginXL 32、marginXXL 48；padding 16 / paddingLG 24；controlPaddingHorizontal 12 / SM 8；borderRadius seed 6（LG 8 / SM 4 / XS 2）；fontSize 14；fontSizeHeading1 38 / 2 30 / 3 24 / 4 20 / 5 16。
- 设计原则：Proximity、Alignment、Contrast、Repetition；布局强调“秩序之美”。

---

## 8. 本 Skill 的取舍

| 维度 | 采用 | 明确舍弃 | 原因 |
|---|---|---|---|
| 基础单位 | 8px 主节奏 + 4px 微步 + 12px 半步 | 2/6/10/20/28 用于布局间距 | 保持闭合、可预测；2/6/10 只适用于图标光学校准，不进入 spacing scale |
| 断点 | M3 五档 | Fluent 六档、Ant 七档、Carbon 固定宽 | M3 覆盖手机→超宽屏且与 Android 平台一致；Web 以 px 表达 |
| 列数 | 4/8/12 | Ant 24 栏；Carbon 16 栏 | 12 列适合移动优先与内容型产品；未来 dashboard 可单独启用 24 栏 |
| 触控 | 44px Web/iOS；48dp Android | Carbon 小型控件直接用于触屏 | 无障碍优先；36px 紧凑控件仅限指针设备且必须扩命中区 |
| 字号 | 12–48 的 9 级阶梯 | Ant 38/30/24 标题、Carbon 68–92 展示字 | 移动端与 Web 共用；展示页保留 48px 上限 |
| 圆角 | 4/8/12/16/24/9999 | Ant 2/6/8；Carbon 小圆角混用 | 与 M3 shape scale 对齐；一套体系用到底 |
| 颜色 | `paper` / `ink` 双主题 | 六套体系默认色板混合 | 品牌气质可控，语义层统一，对比度自动校验 |
