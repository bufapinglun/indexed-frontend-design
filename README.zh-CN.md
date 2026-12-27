# Indexed Frontend Design（中文简介）

**简体中文** · [English](./README.md)

**v4.1 更新 · 组件库与动效库，能直接点菜：** 首页 App 界面下方新增两节：**组件库**逐个展示 20 个组件家族、100 款可切换的真实小样（选款、点菜、在样板里看），**动效库**逐个展示 17 个命名动效（MO-01…MO-17，逐卡真实播放/重播）。点菜组件沿用原「我的菜单 → 点菜组件」；动效点菜是独立的 3 条偏好（`state.motionPicks`，本机保存），不改页面已选、不覆盖对象专用动效或强度。两节都进搜索 / 只看已选 / 我的菜单 / 提示词；因为 DM2 短码表达不了动效库偏好，会明确回退 DM1，移除后恢复原 DM2。

**v4.0 更新 · 换入你的内容，组合区块：** WEB-01 详情新增「换入我的内容」：商品名、眉题、两行标题、说明、价格、按钮文案、三条轮播标题都可改为自己的。可上传本地图片（≤1.5MB，仅本机），设置 alt 与焦点位置，同时影响主图与细节裁切；支持恢复、撤销、锁定。内置短文案 / 超长中文 / 无图 / 空数据 / 加载失败样例。文字、图片与轮播当前项切到 LAY-02 或刷新后保留；详情区、轮播、页脚可隐藏或上移下移，整批可撤销。导出只列素材文件名，不写 data URL；自定义内容会明确回退自带说明 DM1，默认内容仍输出原来的 DM2。

**v3.9 更新 · 从「我说不清」到「就要这个」：** 首页第一件事变成一次简单选择：同一副耳机两种构图，点「我喜欢这个」，或「再看一组」只交换左右。选择只写入被选中的那一维、明确说出选了什么并可撤销，不替用户猜配色或主风格。回到 WEB-01，「就地改细节」提供三张真实轮播小样（露边 / 叠片 / 缩略）、「只借这个组件 / 沿用这套风格」，以及鼠标按住、Space/Enter 或点按回退的「按住看原版」；手机隐藏技术编号。我的菜单先给一句人话复述，机器短码折叠，主按钮是「复制给 AI」，复制后告诉你去对话框粘贴。CP-05 / CP-01 / CP-02 的组件查询按「项目实现 → 参考 / 未安装依赖 → 可选上游」给路径、参数、缺少的交互和验收动作。第四轮端到端验收 337 通过 / 0 失败 / 3 项有意跳过，空会话可从复制的 DM2 复原，并保留真实录屏。

**v3.8 更新 · 第三轮美学与阅读节奏：** WEB-01 现在用同一副原创耳机讲一个连续故事：3/4 主视角展示头梁连接、耳垫厚度和材质高光，下方三张卡是同一物件的耳罩密封、充电接口、头梁弧线三个裁切，对应降噪 / 续航 / 轻量。产品舞台保持两行标题，价格降一级并与购买按钮居中成组，免费配送只写一次，手机不再拆开「168 克」。APP-01 不再重复日期：可见勾选圈缩小、命中区仍 44px，分隔线从正文起，手机行只留勾选 / 任务名 / ⋯（移位进菜单，桌面悬停或聚焦才露箭头），375 宽「写周报的开头」一行读完。WEB-03 改叫「任务工作台」，说明由任务数据实时计算，日期等宽、状态胶囊降噪、手机不显示 ⌘K 提示，并把当前可编辑对象与参考配方分开计数。

**v3.7 更新 · 第三轮：款式真的不同、动效真的落在对象上、场景可组合。** CP-05 轮播现在有六种真的不同的构图：露边 / 网格 / 全幅 / 叠片 / 封面 / 缩略；缩略有可点的真实缩略图按钮，键盘和触屏都能换项，按稳定 `itemId` 跨换款保留当前项（临时浏览位置不写入导出）。重播、试用和单项重播只动当前选中的槽位与触发方式（页脚和首屏不再串台），反馈写明「页脚购买 · 按下 · MO-06」，对象尚未出现会明说。DM2 v2.2.0 新增 `mot=footer.buy@hover:MO-07` 表达非默认的局部动作；渲染器与证据标签来自共享 scene registry。WEB-03 新增 `workbench.command`（浮层 / 内嵌 / 底板，改位置保留查询与焦点）；CP-01 消息把语义 / 展示 / 动作 / 合并分开，可关闭、可合并、可撤销；APP-01 手机行菜单可触达；WEB-01 检查时收起未选中的浮层，表格检查按钮能点。首页改成使用场景句 + 能力标签，新增 `design-compare.html` 同内容一维对照页，并压缩了手机首屏。旧 `v2.0.0` 与 `v2.1.0` 短码继续可读。

**v3.6 更新 · DM2 2.1.0 与如实借用：** 现在可以只借一个组件而不假装选了整页：`DM2 v=2.1.0 scope=component from=WEB-01 pick=CP-12:outline`。整页借用写 `from` + `pick`，可选 `@slot` 目标；不写目标会保留为待放置而不是猜位置。`carry=palette` 只带来源配色，`motion=` 记录动效强度。导出前将意图与解析结果逐项核对（范围 / 组件 / 位置 / 配色继承），不一致就用 DM1 并列出差异。我的菜单预览会真正套用所选配色与字体，DM1 也写明局部覆盖；旧的 v2.0.0 整页短码仍可读。**WEB-03** 现在是真实的 Linear 风工作台场景（复用任务数据、命令面板筛选/Enter/Esc、手机底部面板），有 `workbench.action` / `workbench.list` 槽位；从 WEB-01 借 CP-12 会绑定到唯一兼容按钮槽并真实呈现。检查模式在 320–1440 都会把选中块滚进可视区。

一个索引驱动的 Agent Skill：用命名图鉴（atlas）、封闭的 design tokens 和真实 Playwright 渲染检查，来构建和审阅前端 UI。

**核心思路：** 不把整本设计规范或预写组件代码塞进 `SKILL.md`。每个风格、动效、组件和版式都有稳定的名称/ID；提示词只要写 `ST-02 Ink + MO-08 Toast Slide + CP-01 UiToast`，agent 就只查命中的条目、只打开对应的源文件，再用真实截图验收。

**v3.0 全新 Design Menu Studio：** 首页变成先看图：78 张卡片、诚实计数、搜「数字滚动」先给可直达的组件。三张样板把组件放回真实场景：**WEB-01 × LAY-03 产品舞台**、**APP-01 任务清单**（可新增 / 完成 / 移位）、**LAY-02 左文右物**（复用同一份商品数据）。默认是干净的**试玩**，进入**检查**才出现选区、当前对象路径、款式和恢复继承；手机端是「收起看全貌 / 半屏换款 / 全屏精调」底板。我的菜单先给实际效果，并新增 **已安装 Skill · 短码**：走 `scripts/design-menu-dm2.js` 同一个解析器导出 `DM2 v=2.0.0 base=WEB-01 layout=LAY-03 set=hero.buy@CP-12:outline density=compact`，没装 Skill 时继续用 DM1。

**v3.1 追加：** CP-12 按钮的 外观 × 形状 × 宽度 × 状态 四轴可组合，同一槽位可以用 `outline+pill+block`；旧款式 ID 全部保留为轴别名。检查器先露三种小样，「更多 · 组合轴」里可逐轴组合。

**v3.2 追加：** CP-04 数字先选数据含义（金额 / 计数 / 比例），只给兼容视图：金额 → 单值 / 趋势，计数 → 单值 / 三栏 / 柱列，比例 → 单值 / 环形 / 进度。缺总量时「环形」「进度」禁用并解释原因；计数三栏用真实计数，比例环形/进度不再退化回单值。

**v3.3 追加：** CP-14 字段拆成「控件样式 × 输入状态」：方框 / 下划线 / 搜索 / 多行 / 浮动 / 填色，再分别预览空、输入中、错误、禁用；复用同一场景标签和输入值，切款不丢内容。CP-06 排序拆成「移动方式 × 行外观 × 完成列」，编号与勾选可共存，隐藏勾选后上移下移和结果播报仍在。

**v3.4 追加：** 动效改为按事件试用：在动效区选「按下 / 悬停 / 数值变化…」触发，再点「试用这个触发」，解析到对应 MO 预设与项目时长。来源标为「本站实现」与「静态推断 / 采集观察」；数字数值变化才滚动，排序只动受影响的两行；连续切换会取消前次动画，减弱动效下立即提交静态反馈。

**v3.5 追加：** 跨卡借组件默认只借款式、用站点中性主题，不再默默沿用来源卡配色或字体；每个组件可单独勾「连来源配色」显式带入，并写进 DM1。DM2 无法表达点菜组件/逐项来源配色时明确回退 DM1，不静默丢失。关闭详情时若原卡已被搜索/筛选隐藏，则短暂淡出并以搜索框为焦点落点，随后恢复筛选结果。

在线查看：<https://bufapinglun.github.io/indexed-frontend-design/design-menu.html>

## 参考来源（精选）

Design Menu 是对公开作品的提炼，不是凭空拼出的情绪板。下面列出最知名的起点，以及我们从每张卡里提炼出的手法；**78 张卡的完整来源总表**（66 张有主链接，共 53 个唯一 URL；12 张版式为原创归纳）见 [REFERENCES.md](./REFERENCES.md)。

### 设计体系与基础

- **Starter 依据的官方体系：** [Apple 人机界面指南](https://developer.apple.com/design/human-interface-guidelines/)、[Material Design 3](https://m3.material.io/)、[Fluent 2](https://fluent2.microsoft.design/)、[IBM Carbon](https://carbondesignsystem.com/)、[Atlassian Design System](https://atlassian.design/)、[Ant Design](https://ant.design/)。提取出的规则与选型树在 [`references/official-sources.md`](./references/official-sources.md)。
- **标准与工艺参考（REF-01…10）：** [WCAG 2.2](https://www.w3.org/TR/WCAG22/)、[WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/)、[Refactoring UI](https://www.refactoringui.com/)、[The Elements of Typographic Style](https://en.wikipedia.org/wiki/The_Elements_of_Typographic_Style)、[Vercel Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines)、[Impeccable craft floor](https://github.com/pbakaus/impeccable)、[Designing Fluid Interfaces（WWDC 2018）](https://developer.apple.com/videos/play/wwdc2018/803/)、[W3C Design Tokens](https://tr.designtokens.org/format/)。

### 官网参考 —— 12 张精选

| ID | 来源 | 提炼到的视觉手法 |
|---|---|---|
| WEB-01 | [Apple](https://www.apple.com/) | 雾灰留白里的单品仪式，安静而笃定。 |
| WEB-02 | [Stripe](https://stripe.com/cn) | 白底编辑网格上，一道极光把长句写成主角。 |
| WEB-03 | [Linear](https://linear.app/) | 黑场、细边与叠层产品窗，冷静的工程师夜班。 |
| WEB-04 | [Vercel](https://vercel.com/) | 几乎全白的无字纪念碑：一枚三角，一句宣言。 |
| WEB-05 | [Figma](https://www.figma.com/) | 灰紫竖幅上的白卡，把 prompt 当新画布。 |
| WEB-06 | [Airbnb](https://www.airbnb.com/) | 粉霞、3D 玩具屋与一抹珊瑚红，把邀约做成礼物。 |
| WEB-07 | [Notion](https://www.notion.com/) | 白纸、黑巨字、水彩绿，像一张聪明文档的封面。 |
| WEB-09 | [Spotify](https://open.spotify.com/) | 空无一物的深色播放器，把界面收成黑胶色的壳。 |
| WEB-11 | [GitHub](https://github.com/) | 1px 细线报纸网格里，一道彩虹切出浅薄荷 PR 截图。 |
| WEB-15 | [OpenAI](https://openai.com/) | 70% 留白，把大圆角 prompt 输入框当成主角。 |
| WEB-16 | [Anthropic](https://www.anthropic.com/) | 象牙纸底上大字衬线，黑色大图卡压住版心。 |
| WEB-20 | [Discord](https://discord.com/) | 深靛星空里的大写标题，右侧 3D 角色群。 |

本栏其余：WEB-08 [Shopify](https://www.shopify.com/) · WEB-10 [Netflix](https://www.netflix.com/jp-en/) · WEB-12 [Atlassian](https://www.atlassian.com/) · WEB-13 [Slack](https://slack.com/) · WEB-14 [Dropbox](https://www.dropbox.com/) · WEB-17 [Microsoft](https://www.microsoft.com/zh-cn) · WEB-18 [IBM](https://www.ibm.com/us-en) · WEB-19 [Google Design](https://design.google/)。

### App 参考 —— 10 张精选

| ID | 来源 | 提炼到的视觉手法 |
|---|---|---|
| APP-01 | [Things 3](https://culturedcode.com/things/) | 冷蓝灰纸面、白底三栏清单、彩色分组小图标。 |
| APP-03 | [Overcast](https://apps.apple.com/us/app/overcast-podcast-app/id888422857) | 白底浅灰收听卡、彩色 Playlist 圆环；橙色只点图标与进度。 |
| APP-05 | [Headspace](https://www.headspace.com/) | 暖米色圆角卡、黄色通栏、橙色角色与四列彩卡。 |
| APP-06 | [Calm](https://apps.apple.com/us/app/calm/id571800810) | 天蓝柔和渐变、圆润白字与深蓝内容卡，安静治愈。 |
| APP-11 | [Raycast](https://www.raycast.com/) | 纯黑场上一道斜向红光；深色圆角浮层与胶囊输入坞。 |
| APP-12 | [Arc](https://arc.net/) | 奶油格纹配宝蓝粗字，巨大 iPhone 模型占满画面。 |
| APP-13 | [Superhuman](https://superhuman.com/) | 天空蓝摄影加毛玻璃浮卡，白屏邮件列表点黄青标签。 |
| APP-14 | [Revolut](https://www.revolut.com/) | 纯黑大数字，照片上叠磨砂余额卡，三格统计并排。 |
| APP-16 | [Wise](https://wise.com/) | 白底全大写巨字，荧光绿胶囊与巨大金额。 |
| APP-17 | [Craft](https://www.craft.do/) | 天蓝撕纸与衬线大标题，卡片墙铺着彩色描边便签。 |

本栏其余：APP-02 [Flighty](https://flighty.com/) · APP-04 [Bear](https://bear.app/) · APP-07 [Day One](https://dayoneapp.com/) · APP-08 [Fantastical](https://flexibits.com/fantastical) · APP-09 [Endel](https://endel.io/) · APP-10 [Streaks](https://streaks.app/) · APP-15 [Cash App](https://cash.app/) · APP-18 [Mela](https://mela.recipes/) · APP-19 [Gentler Streak](https://gentlerstreak.com/) · APP-20 [Halide](https://halide.cam/)。

### 设计类 Skill 调研

2026-12-25，我们通读了 21 个安装量较高的设计类 Skill 的 `SKILL.md` 与它们引用的资料。其中安装量最高的 10 个：

- [frontend-design](https://github.com/anthropics/skills/tree/main/skills/frontend-design)（anthropics/skills）—— prompt 优先的设计计划与反模板检查。
- [web-design-guidelines](https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines)（vercel-labs/agent-skills）—— 可判定的界面规则与 `file:line` 输出。
- [design-taste-frontend](https://github.com/Leonxlnx/taste-skill/tree/main/skills/taste-skill)（Leonxlnx/taste-skill）—— 品味阈值与反模式清单。
- [emil-design-eng](https://github.com/emilkowalski/skills/tree/main/skills/emil-design-eng)（emilkowalski/skills）—— 动效工艺与按频率决定是否做动画。
- [ui-ux-pro-max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/tree/main/.claude/skills/ui-ux-pro-max)（nextlevelbuilder）—— 很大的风格 / 调色板 / UX 规则库。
- [vercel-composition-patterns](https://github.com/vercel-labs/agent-skills/tree/main/skills/composition-patterns)（vercel-labs/agent-skills）—— 组件组合模式。
- [high-end-visual-design](https://github.com/Leonxlnx/taste-skill-classics/tree/main/skills/soft-skill)（Leonxlnx/taste-skill-classics）—— 较早的柔光高质感方向。
- [apple-design](https://github.com/emilkowalski/skills/tree/main/skills/apple-design)（emilkowalski/skills）—— Apple 风格的界面行为与动效。
- [canvas-design](https://github.com/anthropics/skills/tree/main/skills/canvas-design)（anthropics/skills）—— 视觉艺术 / 印刷方向。
- [web-artifacts-builder](https://github.com/anthropics/skills/tree/main/skills/web-artifacts-builder)（anthropics/skills）—— artifact / 工具工作流。

另：[impeccable](https://github.com/pbakaus/impeccable/tree/main/.agents/skills/impeccable) 的 craft-floor 参考成了 REF-08。完整 21 个 Skill、星标与安装量快照、逐条提炼、注意事项和链接，见 [`references/research/popular-skills.md`](./references/research/popular-skills.md) 与 [`popular-skills.json`](./references/research/popular-skills.json)。

### 组件与动效参考

Studio 的组件族也核对了各自的实现上游（2026-12-26 在 GitHub 验证过）。它们只作参考，页面不打包任何依赖或第三方代码。组件：[Sonner](https://github.com/emilkowalski/sonner) · [cmdk](https://github.com/dip/cmdk) · [input-otp](https://github.com/guilhermerodz/input-otp) · [NumberFlow](https://github.com/barvian/number-flow) · [Embla Carousel](https://github.com/davidjerleke/embla-carousel) · [dnd-kit](https://github.com/clauderic/dnd-kit) · [DayPicker](https://github.com/gpbl/react-day-picker) · [React Dropzone](https://github.com/react-dropzone/react-dropzone) · [TanStack Table](https://github.com/TanStack/table) · [Floating UI](https://github.com/floating-ui/floating-ui)。动效语汇：[AnimatedTabBar](https://github.com/exyte/AnimatedTabBar) · [UnionTabView](https://github.com/unionst/union-tab-view) · [Curved Navigation Bar Pro](https://github.com/aslamambiloly/curved_navigation_bar_pro) · [Fluid Bottom Navigation](https://github.com/10clouds/FluidBottomNavigation-android) · [animated-tab-bar](https://github.com/Ramotion/animated-tab-bar) · [FloatingButton](https://github.com/exyte/FloatingButton) · [FoldingCell](https://github.com/Ramotion/folding-cell) · [LiquidSwipe](https://github.com/exyte/LiquidSwipe) · [Compose Lab](https://github.com/DimiVlachos/compose-lab)。逐条对应、可借鉴什么、平台限制和 Studio 的落地（10 个组件族在展开面板多了一枚 **参考实现** 链接，`component-lookup` 也会打印）见 [`references/component-motion-references.md`](./references/component-motion-references.md)。

全部 78 张菜单卡的准确来源 URL、来源类型、采集备注和置信度见 [REFERENCES.md](./REFERENCES.md)，原始字段记录在 [`design-menu.manifest.json`](./design-menu.manifest.json)。

## 为什么用这个 Skill

- **先看名字，缩小上下文：** `SKILL.md` 是路由，细则按需加载。
- **按名字下提示词：** 用 `ST-02`、`MO-08`、`CP-01`、`LY-01` 这类 ID 代替反复描述视觉风格。
- **先看图再点菜：** Design Menu 把截图、色板、版式骨架和可复制的 prompt 放在一起；`WEB-03 + LAY-02 + PAL-02 + TYP-01` 就够交代方向。
- **封闭、可审计的 token：** 间距、圆角、字号、组件尺寸、断点、颜色共用一个来源；裸值会被检测。
- **真实渲染验收：** 静态检查加 4 个视口、2 个主题、整页截图、对比度、触控目标、对齐与溢出检查。

## 安装

```bash
npx skills add bufapinglun/indexed-frontend-design
```

手动安装：

```bash
git clone https://github.com/bufapinglun/indexed-frontend-design.git
cd indexed-frontend-design
bash scripts/install-skill.sh
```

`install-skill.sh` 会链接到 `~/.agents/skills/`、`~/.claude/skills/`、`~/.codex/skills/`；安装后重开 agent 会话。

## 快速开始

1. 把 `assets/starter/` 里的文件复制到项目根目录：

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

2. 在项目根目录运行：

   ```bash
   node "<skill-dir>/scripts/build-tokens.mjs" --root .
   node "<skill-dir>/scripts/build-atlas-data.mjs" --root .
   node "<skill-dir>/scripts/design-check.mjs" --root .
   ```

3. 查看 `.design/reports/design-check-latest.md` 和 `.design/screenshots/`。

starter 是一个偏 **Apple HIG × Material Design 3** 的 profile（paper / ink 主题，封闭的间距、圆角、字号刻度）。可以换成自己的 `DESIGN.tokens.json` 和 atlas，只要遵守脚本的约定。

## Design Menu 怎么用

1. 浏览六个板块：**官网风格** 20 · **App 界面** 20 · **页面版式** 12 · **配色色板** 8 · **字体气质** 8 · **参考书架** 10。
2. 选择：1 个主风格（Web 与 App 共用一个名额）、≤2 个版式、≤1 个配色、≤1 个字体、≤3 个参考、总计 ≤8 张。名额满时会提示，可以替换或撤销。
3. **打开 Studio：** 点击卡片图片或详情按钮。左边按主色 / 字体实时重绘一张示意页，右边列出这一卡的 4–6 个推荐组件。点击组件会滚动到左边并高亮居中；切换款式立即重绘。「点菜组件」把单个款式加入 prompt（最多 6 个）。「参考原图」显示采集截图，「设计详情」保留这张卡原来的提示词、事实与来源。
4. 可选 80 字备注 → **生成 prompt** → 复制 `DM1` prompt。
5. 把 prompt 贴给 agent。安装 Skill 后，agent 会用 `menu-lookup.mjs` 读取卡片 ID、用 `component-lookup.mjs` 读取点菜组件款式：

   ```bash
   node "<skill-dir>/scripts/menu-lookup.mjs" "WEB-03,LAY-02,PAL-02,TYP-01" --root <项目根>
   node "<skill-dir>/scripts/menu-lookup.mjs" --list --section web
   node "<skill-dir>/scripts/menu-lookup.mjs" "WEB-03,LAY-02" --json
   node "<skill-dir>/scripts/component-lookup.mjs" "CP-12:outline,CP-14:boxed" --root <项目根>
   node "<skill-dir>/scripts/component-lookup.mjs" --list
   node "<skill-dir>/scripts/component-lookup.mjs" --family button
   ```

页面完全静态：无 analytics、无远程字体、无 API 请求；只在点击来源链接时打开外部页面。选择、组件点菜和主题存在浏览器 `localStorage`。

内容备注：78 条，schema `design-menu/1`；全部有封面。置信度 64 高 / 14 中 / 0 低。`APP-03`（Overcast）和 `APP-06`（Calm）来自官方 iPhone / iPad App Store 截图，仍是中等置信（商店宣传截图，动效未验证）；每条中等置信卡都在 `notes` 中写明原因。截图是设计研究参考，版权见 [REFERENCES.md](./REFERENCES.md) 与 [references/design-menu.md](./references/design-menu.md)。

Studio 新增 **20 个组件族**（CP-01…CP-20）、**100 个款式**和每卡 **4–6 个组件的推荐 recipe**，在 `design-menu.components.json`。recipe 是推荐起点，不是说原站一定有这些组件。点菜组件写成 `family:variant`（例：`CP-12:outline` → DsButton · 描边），配色与字体取它 `组件点菜` 行所写的设计卡，只实现被点菜的那一个款式，不新增其他组件。

ID 前缀：`WEB` 官网风格 · `APP` App 界面 · `LAY` 页面版式 · `PAL` 配色 · `TYP` 字体 · `REF` 参考书架。完整的 `DM1` 协议、优先级与置信度说明见 [`references/design-menu.md`](./references/design-menu.md)。

## 检查与验证

- `build-tokens.mjs --check`、`build-atlas-data.mjs --check`、`build-menu-data.mjs --check`：通过
- `design-check.mjs --selftest`：13/13 违规类别都能检出
- `design-check.mjs` on `design-menu.html`：PASS，0 errors / 0 warnings，8 renders（2 themes × 4 viewports：320/375/768/1440）
- 19 个实现参考通过 GitHub API 重新核对 → 均为 MIT；Studio 的参考链接与 `component-lookup` 输出已进交互回归
- 交互回归（92 项 Playwright 检查、0 条控制台错误）：选择、替换、延迟撤销、版块上限、复制 prompt、含组件词的搜索、主题、localStorage；Studio 开 / 关动效、点击预览块 → 四段检查器、100 个款式 / 2,511 次渲染、密度 / 字级微调、动效强度与重播、分组 My Menu、减弱动效、375 / 768 堆叠滚动、持久化与 `component-lookup`
- DM1 prompt 的 1600 字是提醒线（字符数，不是 token 数），不是硬上限。合法的满载状态（8 张卡 + 6 个点菜组件 + 槽位覆盖 + 80 字备注 + 微调）可以超过并变黄提醒；仍可复制。
- 隐私扫描：无本地路径、私有项目名、邮箱、token 或凭据

## 目录概览

```text
SKILL.md                       精简路由（何时用 → 解析名称 → 编辑 → 验证）
README.zh-CN.md                中文简介
REFERENCES.md                  78 张 Design Menu 卡的完整来源总表
agents/openai.yaml             Codex UI 元数据
scripts/                       lookups、token/atlas/menu 生成与 design-check
references/
  official-sources.md          六套官方设计体系的提取笔记与选型树
  token-contract.md            封闭刻度、命名与组件映射
  visual-qa.md                 截图验收清单
  design-menu.md               Design Menu 路由、DM1、限制、版权
  component-motion-references.md  组件上游库与 9 个动效参考
  research/popular-skills.md   21 个设计类 Skill 调研
assets/
  starter/                     starter profile
  menu/                        Design Menu 封面、手机截图、色板与样张
  selftest/                    design-check 自测用 fixtures
design-menu.html / .css / .js  Design Menu 页面与交互
design-studio.css / .js        Studio 左右分栏、实时预览、点击检查与微调
design-motion.css              预览重播共用的动效 keyframes
design-menu.components.json    20 个组件族、100 个款式、78 条 recommended recipe
design-menu.motion-presets.json  供单独重建页面数据的 17 条动效预设
design-menu.data.js            生成的页面数据
design-menu.manifest.json      Design Menu 数据真源（schema design-menu/1）
```

完整的命令表、渲染检查项和自定义说明见 [English README](./README.md)。

## 隐私、版权与许可

- 项目代码采用 MIT 许可，见 [LICENSE](./LICENSE)。
- `references/official-sources.md` 的规则摘要来自 Apple HIG、Google Material Design 3、Microsoft Fluent 2、IBM Carbon、Atlassian Design System、Ant Design 的公开文档。产品名与商标归各自所有者，本项目与它们没有关联，也未获其背书。
- `assets/menu/` 里的截图、页面设计、logo、文案与品牌字体归各自所有者，仅作为设计研究评论使用，**不适用** MIT 许可再作为产品素材使用。参考卡只描述方法；每张卡的来源 URL、采集说明、可信度与版权说明都记录在 manifest 与 [REFERENCES.md](./REFERENCES.md)。
- 页面为静态本地优先：无远程字体、analytics 或 API 调用；选择与主题仅保存在 `localStorage`。`design-check.mjs` 只在本机 Chrome 运行并把截图/报告写到 `<project>/.design/`。

## DM2 短码（v3）

`scripts/design-menu-dm2.js` 同时是 CLI 和浏览器共用的 UMD 解析器；未知字段 / ID / 槽位 / 款式会返回具体字段错误和 DM1 回退，不做模糊匹配。`--explain` 给出 source / alternatives / raw measures。

```bash
node scripts/design-menu-dm2.js "DM2 v=2.0.0 base=WEB-01 layout=LAY-03 set=hero.buy@CP-12:outline density=compact" --explain
node scripts/design-menu-dm2.test.cjs
```

`v=2.0.0` 是 DM2 协议版本，与清单版本分开。`hero.buy`、`footer.buy` 是各自独立的槽位；解析返回最终构图、槽位、token 映射、交互约束、代码位置与冲突。完整语法见 [`references/design-menu.md`](./references/design-menu.md)。
