# 设计类 Agent Skills 调研（2026-12-25）

> 目标：为「设计菜单」项目找出目前流行、受认可的设计类 Agent Skills，读它们的 SKILL.md 正文与真正引用的资料，提炼可复用的设计指导。
> 范围：**21 个 skill**（覆盖 `anthropics/skills` 7 个、`vercel-labs/agent-skills` 2 个、`pbakaus/impeccable`、`Leonxlnx/taste-skill` 2 个、`emilkowalski/skills` 2 个，其余为独立仓库）。结构化明细见 [`popular-skills.json`](./popular-skills.json)。

## 方法与口径

- **GitHub**：用已登录的 `gh` 读取 `repos/{owner}/{repo}`、`git/trees`、`contents`（`Accept: application/vnd.github.raw`）。`stars` 为 2026-12-25 的仓库级快照；同一仓库的多个 skill 共享该星标。
- **skills.sh**：读取公开的 `/topic/design` 与各 skill 详情页的安装量。官方文档 `/api/v1/*` 存在，但需要 Vercel OIDC 鉴权，因此**未使用 API**，改用页面显示的 M/K 数值（四舍五入），JSON 中写成整数近似值。
- **正文优先**：每个 skill 都读了 SKILL.md 正文，不只看 description。另按引用链读取了 `impeccable` 的 `reference/craft-floor.md`、`taste-skill` 的 `references/craft.md`、Vercel 的 `references/command.md`、dickwu 的 HIG 索引、Sleek 的 `designing.md` 等。
- **impeccable**：读取的是 v4.5.2 的完整 skill（含 40+ 个 reference）；没有安装或修改任何 skill。
- **未做**：没有抓取或使用任何需要登录的页面；没有安装包；没有修改工作区设计系统文件。

## 排行总表

按 skills.sh 安装量降序；星标为仓库级。`—` 表示页面未提供可靠数字（本次所有条目都拿到了安装量）。

| # | Skill | 仓库 | 星标 | skills.sh 安装 | 类别 |
|---|---|---|---|---:|---|
| 1 | frontend-design | anthropics/skills | 212,079 | 1.3M | frontend/design |
| 2 | web-design-guidelines | vercel-labs/agent-skills | 36,343 | 1.0M | frontend/UX-audit |
| 3 | design-taste-frontend | Leonxlnx/taste-skill | 133,387 | 932.8K | frontend/design |
| 4 | emil-design-eng | emilkowalski/skills | 68,032 | 561.8K | frontend/motion-craft |
| 5 | ui-ux-pro-max | nextlevelbuilder/ui-ux-pro-max-skill | 170,816 | 533.2K | frontend/design-intelligence |
| 6 | vercel-composition-patterns | vercel-labs/agent-skills | 36,343 | 524.6K | frontend/component-architecture |
| 7 | high-end-visual-design | Leonxlnx/taste-skill-classics | 88 | 459.0K | frontend/design |
| 8 | apple-design（Emil Kowalski） | emilkowalski/skills | 68,032 | 400.9K | frontend/motion-apple |
| 9 | canvas-design | anthropics/skills | 212,079 | 160.4K | visual-art/print |
| 10 | web-artifacts-builder | anthropics/skills | 212,079 | 135.1K | frontend/tooling |
| 11 | extract-design-system | arvindrk/extract-design-system | 425 | 133.7K | design-system/tokens |
| 12 | brand-guidelines | anthropics/skills | 212,079 | 133.7K | brand/visual-identity |
| 13 | theme-factory | anthropics/skills | 212,079 | 118.7K | design-system/theming |
| 14 | algorithmic-art | anthropics/skills | 212,079 | 110.1K | visual-art/generative |
| 15 | slack-gif-creator | anthropics/skills | 212,079 | 92.4K | motion/graphic |
| 16 | impeccable | pbakaus/impeccable | 130,742 | 85.2K（polish 命令页） | frontend/design-system |
| 17 | apple-design（dickwu） | dickwu/apple-design-skill | 9,587 | 26.0K | mobile/apple-HIG |
| 18 | superdesign | superdesigndev/superdesign-skill | 1,195 | 13.6K | design/tooling |
| 19 | oil-ui | oil-oil/oil-ui | 4,852 | 9.1K | frontend/design |
| 20 | refactoring-ui | edisonmbli/refactoring-ui-skill | 622 | 48 | frontend/design-rules |
| 21 | sleek-design-mobile-apps | sleekdotdesign/agent-skills | 610 | 13 | mobile/design |

> 说明：`impeccable` 在 skills.sh 被拆成 polish / critique / bolder / delight / distill / quieter 等多个命令条目；表里用安装量最高的 polish 页（85.2K）作为量级，JSON 中也沿用该数值并在 `caveats` 说明。`high-end-visual-design` 的安装名指向 `taste-skill-classics/skills/soft-skill`，这是 v2 之后从主仓迁出的旧世代 skill，安装量仍被 skills.sh 计入。

## 覆盖与取舍

- **anthropics/skills（7）**：frontend-design、web-artifacts-builder、brand-guidelines、canvas-design、theme-factory、algorithmic-art、slack-gif-creator。`webapp-testing` 是测试工具，不计入设计类。
- **vercel-labs/agent-skills（2）**：web-design-guidelines、vercel-composition-patterns。
- **pbakaus/impeccable（1）**：以完整 v4.5.2 skill 计入；各子命令不重复计数。
- **Leonxlnx/taste-skill（2）**：当前主仓的 `design-taste-frontend`（路径 `skills/taste-skill`）与 classics 仓的 `high-end-visual-design`（路径 `skills/soft-skill`）。主仓的 `taste-copywriting` 是文案，不计入。
- **emilkowalski/skills（2）**：emil-design-eng、apple-design。
- **独立仓库（7）**：apple-design（dickwu）、ui-ux-pro-max、extract-design-system、oil-ui、superdesign、refactoring-ui、sleek-design-mobile-apps。
- **obra/superpowers：无 UI/设计类 skill**。main 树上的 15 个 skill 全是工程流程（brainstorming、TDD、systematic-debugging、git worktrees、verification 等），没有视觉/前端设计条目，按要求说明并略过。
- **ComposioHQ/awesome-claude-skills**：只当目录来源使用，**不重复计数**。它列出的 artfacts-builder、brand-guidelines、canvas-design、theme-factory 都指向 anthropics 官方仓库；另有 swiftui-design-skill、anydesign 等独立条目，未在其之上再加计数。
- **skills.sh 设计主题（16 条）**：已覆盖 frontend-design、web-design-guidelines、vercel-composition-patterns、ui-ux-pro-max、sleek-design-mobile-apps、canvas-design、impeccable、extract-design-system、design-taste-frontend、high-end-visual-design、emil-design-eng。`high-end-visual-design` 的旧 slug `taste-skill/taste-skill` 现在只对应 `design-taste-frontend-v1`（1 次安装），不作为当前条目。

## 跨技能主题总结

1. **能落地的不是形容词，而是可数阈值。** 对比度 4.5:1 / 3:1、触控 44×44px、正文 16px、行高 1.5、正文字宽 45–75ch（或 65–75ch）、字号阶 ≤6rem、tracking 不低于 -0.04em、按钮反馈 100–160ms、modal 200–500ms。头部 skill 都把“好看”翻译成这些能检查的数。
2. **“反模式清单”已经和正面原则同权，甚至更靠前。** 高频被点名：渐变文字、eyebrow/kicker、无真实序列的 01/02、同尺寸卡片三连、嵌套卡片、紫色渐变、统一圆角、Inter、emoji 图标、装饰性玻璃/硬阴影、每段都一样 fade-up、把 placeholder 当 label。
3. **先方向、再 token、再代码。** frontend-design 的“设计计划 → 对照 brief 批判 → 写代码”；impeccable 的“模式 → 世界 → surface brief”；refactoring-ui 的“灰度 → 排序 → 再上色”；taste 的“先研究 3 个同类再选方向”。
4. **SKILL.md 是路由，不是仓库。** impeccable 有 40+ references、dickwu 有 123 页 HIG、ui-ux-pro-max 有 80 风格/194 调色板/141 UX 规则、taste 把组件放进 `assets/` 并在正文引用。正文只保留硬约束与加载规则。
5. **“现有系统优先”是共同底线。** refactoring-ui 的 prime directive、impeccable 的“brief wins”与“refinement 保留”、oil-ui 的“设计文档冲突时挑明按哪份做”，都在防止 skill 的默认审美覆盖项目。
6. **验证必须是真实渲染。** 桌面 1280 + 移动 375（或 desktop/mobile 批量截图）；看键盘焦点、hover/disabled/loading/error/empty、长内容、reduced-motion；不要只凭读代码判断设计。
7. **动效是“频率 + 目的 + 物理”决策，不是统一时长。** emil 的“每天 100+ 次的操作绝不动画”，apple-design 的“响应在 pointerdown、可中断、速度交接、动量投影、弹簧参数”，加上 reduced-motion 的替代方案。
8. **平台/场景分类决定审美权重。** impeccable 的 Persuade/Operate/Read/Experience；oil-ui 的说服页/工具后台/浏览挑选页/小游戏；dickwu 的 HIG 平台约束；sleek 的移动端 user shot/review shot。
9. **权威源头高度集中。** 反复被引用的是《Refactoring UI》、Apple HIG + WWDC、WCAG 2.2、ARIA APG、《The Elements of Typographic Style》、W3C DTCG、Vercel Web Interface Guidelines。这批判准是比“某个模型觉得好看”更稳的地基。
10. **输出要可审计。** file:line 报告、Before/After/Why 表格、10 分制评审、可复制的 token 文件、MASTER.md/page override、checklist 勾选。skill 不只是教设计，更是在约束 agent 的交付格式。

## 关键问题：为什么头部 skill 普遍是“少量硬约束 + 检查清单/索引”，而不是把组件代码塞进 SKILL.md？

1. **上下文预算与渐进披露。** SKILL.md 几乎每次任务都会被加载；组件代码体积大且大部分用不上。impeccable 要求每个任务只读 1–2 个 reference、dickwu 只读 8–12 个 HIG 页、taste 把组件放进 `assets/` 由引用触发，都是同一策略：正文负责路由，细节按需取。
2. **跨栈、跨项目可迁移。** 组件代码会绑定 React/Tailwind/shadcn、版本和某套 token；设计判断必须作用于任意技术栈。原则 + 阈值 + 检查清单在 Vue/Svelte/原生/Flutter 里都成立，而“现有系统优先”要求 skill 不能自带一套默认实现。
3. **AI 的瓶颈不是“写不出代码”，而是“默认审美”。** 生成组件对模型很容易，难的是不做那套模板化的 Inter + 紫色渐变 + 居中卡片。硬约束与反模式清单直接压缩决策空间，比提供更多代码更能改变结果。
4. **质量由结果决定，检查和截图比代码片段更能保证结果。** 对比度、键盘焦点、375/1280 布局、reduced-motion、长内容——这些只有在真实渲染里才能验证。所以头部 skill 把预算花在“怎么检查”而不是“给什么组件”。
5. **维护与合规。** 组件库、框架和潮流半年就变；索引结构可以持续补 reference、更新黑名单、接入自己的检查脚本。另外，直接收录大量组件代码会带来许可证、私有实现和与用户组件库冲突的问题（refactoring-ui、impeccable、vercel 都在显式处理许可/归属/版本漂移）。

> 反证：连“装了很多组件”的 `taste-skill`，也把组件放进 `assets/` 而不是 SKILL.md 正文；它用 index/asset 清单让 agent 按需取。这说明“少放代码”是刻意设计，不是偷懒。

## 给设计菜单的 10 条可直接落地启示

1. **一条风格 = 一张卡片，字段固定**：`id`、中文名、5–6 色（含明确 ink/surface）、display/body 字族、布局骨架、动效气质、3–5 个签名手法、4–8 个中文关键词、适合/避免、可直接粘贴的中文 prompt。沿用现有 `web-*`/`app-*` schema 即可。
2. **每条风格必须带“3–5 条硬阈值 + 2–4 条禁忌”**，并且阈值要能被 `design-check.mjs` 消费（对比度、行宽、圆角范围、字号上限、tracking 下限、触控尺寸、动效时长）。否则卡片只是情绪板。
3. **一级分类用“页面任务/模式”，风格名做二级**：说服/品牌、工具/后台、阅读/文档、作品/展示，再按需要分出移动端 HIG。这样 agent 能先选对场景，再选风格，避免把 landing page 的张力套到设置页。
4. **建一份跨风格的“负向索引”**：把 eyebrow、渐变文字、嵌套卡片、无序列 01/02、emoji 图标、装饰性玻璃、每段同款入场等写成黑名单。它是各 skill 重叠度最高、最能拉开质量的部分。
5. **每张卡配真实截图（桌面首屏 + 移动首屏），截图即证据**。`impeccable`/`oil-ui`/`refactoring-ui` 都强调从像素判断；我们的菜单天然有图，应该把“看截图点菜”和“给 AI 复用”闭环起来。
6. **prompt 模板照 `frontend-design` 改**：`ID + 风格名 + 主题母题 + 3 个决定性视觉特征 + 一条禁忌`。不要写成“高端大气”，要写字重、字距、圆角、留白节奏、图像处理、强调色比例。
7. **token 先行，复用现有 DESIGN.md/tokens**。每条新风格只新增语义层与少量组件变体；禁止把裸 hex/px 写进业务页面，也禁止在不同风格间混用刻度（呼应 workspace AGENTS.md）。
8. **把动效卡量化**：写清频率限制（高频动作不做）、时长区间、easing 曲线、是否用弹簧/可中断、reduced-motion 替代。不要只写“丝滑”。
9. **给每卡写“什么时候不要用”**：例如高饱和/大对比风格不适合运营后台，编辑式衬线不适合密集表格，HIG 风格不适合 Windows 原生。`when_to_use` 与 `avoid` 要和截图一起展示。
10. **保持菜单轻量、可审计**：SKILL.md/atlas 只做路由与硬约束，细则、案例和长解释放 `references/` 或菜单 JSON；每季度用脚本刷新星标/安装量，人工复核“黑名单”是否与最新共识脱节。

## 引用 URL 表（外部权威资料 / 标准 / 官方站）

> 完整逐 skill 引用（含每个仓库的 SKILL.md 与 skills.sh 详情页）共 89 个唯一 URL，全部在 `popular-skills.json` 的 `references` 中并已用 HTTP 200 校验；下表只列跨技能复用的外部源头与官方站。

| 资料 | URL | 被哪些 skill 引用 |
|---|---|---|
| The Elements of Typographic Style（Wikipedia 条目） | https://en.wikipedia.org/wiki/The_Elements_of_Typographic_Style | frontend-design |
| shadcn/ui Components 文档 | https://ui.shadcn.com/docs/components | web-artifacts-builder |
| SIL Open Font License | https://openfontlicense.org/ | canvas-design |
| p5.js | https://p5js.org/ | algorithmic-art |
| DESIGN.md 规范 | https://raw.githubusercontent.com/google-labs-code/design.md/main/docs/spec.md | impeccable |
| WCAG 2.2 | https://www.w3.org/TR/WCAG22/ | impeccable、web-design-guidelines |
| WAI-ARIA Authoring Practices | https://www.w3.org/WAI/ARIA/apg/ | web-design-guidelines |
| Vercel Web Interface Guidelines（上游） | https://github.com/vercel-labs/web-interface-guidelines | web-design-guidelines |
| 固定版本的规则快照 command.md | https://github.com/vercel-labs/web-interface-guidelines/blob/434b7f91364665f2f733b310ec54809bf8f37937/command.md | web-design-guidelines |
| W3C Design Tokens (DTCG) 格式 | https://tr.designtokens.org/format/ | ui-ux-pro-max |
| easing.dev | https://easing.dev/ | emil-design-eng |
| easings.co | https://easings.co/ | emil-design-eng |
| Motion | https://motion.dev/ | emil-design-eng、apple-design |
| WWDC 2018 — Designing Fluid Interfaces | https://developer.apple.com/videos/play/wwdc2018/803/ | apple-design（Emil） |
| WWDC 2020 — The Details of UI Typography | https://developer.apple.com/videos/play/wwdc2020/10107/ | apple-design（Emil） |
| Apple Human Interface Guidelines | https://developer.apple.com/design/human-interface-guidelines/ | apple-design（dickwu） |
| Apple HIG — Design Principles | https://developer.apple.com/design/human-interface-guidelines/design-principles | apple-design（dickwu） |
| Refactoring UI | https://www.refactoringui.com | refactoring-ui |
| Impeccable / Craft floor | https://impeccable.style · https://github.com/pbakaus/impeccable/blob/main/.agents/skills/impeccable/reference/craft-floor.md | impeccable |
| UI/UX Pro Max | https://www.uupm.cc | ui-ux-pro-max |
| oil-ui live gallery | https://ui.oiloil.org/en/ | oil-ui |
| oil-tone（文案配套） | https://github.com/oil-oil/oil-tone | oil-ui |
| Superdesign | https://superdesign.dev | superdesign |
| Sleek / API | https://sleek.design · https://sleek.design/api/v1/docs | sleek-design-mobile-apps |
| Chrome DevTools Protocol — Page.setFontSizes | https://chromedevtools.github.io/devtools-protocol/tot/Page/#method-setFontSizes | design-taste-frontend |
| taste-skill craft.md | https://github.com/Leonxlnx/taste-skill/blob/main/skills/taste-skill/references/craft.md | design-taste-frontend |
| Refactoring UI skill 的 ATTRIBUTION | https://github.com/edisonmbli/refactoring-ui-skill/blob/main/ATTRIBUTION.md | refactoring-ui |
| skills.sh Design & UI 主题 | https://www.skills.sh/topic/design | 本轮取样入口（非某 skill 引用） |

## 最有信心的 3 条

1. **impeccable**：读到了完整 v4.5.2 与 craft-floor，信息密度最高、反模式清单最可直接复用；且与我们的 atlas 路由式 skill 结构同构。
2. **web-design-guidelines**：1M 安装、规则有固定 commit 与 SHA-256、输出格式明确（file:line），最容易转成 `design-check` 的确定性规则。
3. **frontend-design**：Anthropic 官方、1.3M 安装，是“如何把风格写成 prompt 与两遍式设计流程”的最佳范例。

（refactoring-ui 的规则质量同样很高，但它是非官方社区实现、安装量仅 48，且需要尊重原书版权与 ATTRIBUTION，故不作为“最可信”首选，而作为“约束/诊断层”的补充。）

## 附：对设计菜单最有价值的三条发现

- **流行 ≠ 一致**：安装量榜前列共享一套“反 AI 模板”共识，但 45.9 万安装的 `high-end-visual-design` 仍在推 eyebrow、玻璃拟态、bento、滚动入场——这恰是其余头部 skill 的禁用项。菜单必须允许“经典风格”，但要显式标注它与当前共识的冲突。
- **真正的“复用单元”是门槛，不是代码**：把风格拆成“阈值 + 禁忌 + 截图 + prompt”，agent 在不同栈上都能执行；组件代码只会绑定实现。
- **顶尖 skill 的正文都很短，值钱的是 references 与检查**。我们要控制菜单 JSON 的体积，把长解释放进可引用的 reference，把可判定项交给 design-check。
