/* AUTO-GENERATED from design-menu.manifest.json by scripts/build-menu-data.mjs — do not edit by hand. */
window.DESIGN_MENU = {
  "schema": "design-menu/1",
  "name": "Design Menu / 设计菜单",
  "version": "4.1.0",
  "skill_version": "4.1.0",
  "generated_at": "2026-12-25",
  "prompt_format": "DM1",
  "page": "design-menu.html",
  "lookup_script": "scripts/menu-lookup.mjs",
  "component_lookup_script": "scripts/component-lookup.mjs",
  "component_system_path": "design-menu.components.json",
  "lookup_protocol": "Only read the entries whose IDs appear in the selected prompt, plus only the component family:variant pairs in component picks via component-lookup. Do not load the whole manifest. Project design rules and accessibility win.",
  "source_note": "Web/app cards are based on public pages captured 2026-12-25. Layout/palette/type/reference cards are synthesized from the survey. Screenshots are used for design research only.",
  "sections": [
    {
      "id": "web",
      "prefix": "WEB",
      "label": "官网风格",
      "label_en": "Website Aesthetics",
      "limit": 1,
      "default_visible": 8,
      "description": "20 家大公司官网的首屏气质：从极简白场到暗夜光晕。先选一张主风格，再看版式和配色。",
      "count": 20
    },
    {
      "id": "app",
      "prefix": "APP",
      "label": "App 界面",
      "label_en": "App Interfaces",
      "limit": 1,
      "default_visible": 8,
      "description": "20 个口碑 App 的界面语言：导航、卡片、密度、图标与强调色。与官网风格共用一个主风格名额。",
      "count": 20
    },
    {
      "id": "layout",
      "prefix": "LAY",
      "label": "页面版式",
      "label_en": "Page Layouts",
      "limit": 2,
      "default_visible": 8,
      "description": "12 种页面骨架。先用骨架图定结构，再用主风格决定气质；最多选 2 张。",
      "count": 12
    },
    {
      "id": "palette",
      "prefix": "PAL",
      "label": "配色色板",
      "label_en": "Color Palettes",
      "limit": 1,
      "default_visible": 8,
      "description": "8 套来自真实页面的配色，不只给色值，也给出颜色角色和面积建议。",
      "count": 8
    },
    {
      "id": "type",
      "prefix": "TYP",
      "label": "字体气质",
      "label_en": "Typography",
      "limit": 1,
      "default_visible": 8,
      "description": "8 组字体搭配。标题与正文如何分工，比单个字体名更重要。",
      "count": 8
    },
    {
      "id": "reference",
      "prefix": "REF",
      "label": "参考书架",
      "label_en": "Reference Shelf",
      "limit": 3,
      "default_visible": 8,
      "description": "10 条标准、书与检查清单——来自流行设计 Skill 的共同参考，只作方法，不改变视觉。",
      "count": 10
    }
  ],
  "selection_rules": {
    "primary": {
      "from": [
        "web",
        "app"
      ],
      "max": 1,
      "replace": true
    },
    "layout": {
      "max": 2,
      "replace": false
    },
    "palette": {
      "max": 1,
      "replace": true
    },
    "type": {
      "max": 1,
      "replace": true
    },
    "reference": {
      "max": 3,
      "replace": false
    },
    "total_max": 8,
    "precedence": [
      "project_design_system",
      "user_note",
      "same-dimension PAL/TYP/LAY",
      "primary_style",
      "reference"
    ]
  },
  "skill_research": {
    "surveyed_at": "2026-12-25",
    "count": 21,
    "source_report": "references/research/popular-skills.md",
    "top": [
      {
        "name": "frontend-design",
        "repo": "anthropics/skills",
        "installs": "1.3M",
        "url": "https://github.com/anthropics/skills"
      },
      {
        "name": "web-design-guidelines",
        "repo": "vercel-labs/agent-skills",
        "installs": "1.0M",
        "url": "https://github.com/vercel-labs/agent-skills"
      },
      {
        "name": "design-taste-frontend",
        "repo": "Leonxlnx/taste-skill",
        "installs": "932.8K",
        "url": "https://github.com/Leonxlnx/taste-skill"
      },
      {
        "name": "emil-design-eng",
        "repo": "emilkowalski/skills",
        "installs": "561.8K",
        "url": "https://github.com/emilkowalski/skills"
      },
      {
        "name": "ui-ux-pro-max",
        "repo": "nextlevelbuilder/ui-ux-pro-max-skill",
        "installs": "533.2K",
        "url": "https://github.com/nextlevelbuilder/ui-ux-pro-max-skill"
      }
    ],
    "findings": [
      "头部 Skill 共享的不是组件代码，而是可数阈值 + 反模式清单 + 真实渲染验收。",
      "SKILL.md 应该短，只做触发与路由；细节、例子和检查表放在 references，按需读取。",
      "流行 ≠ 一致：旧派高安装 Skill 仍在推 eyebrow / 玻璃 / bento，而新派把它列入黑名单；菜单要显式标注分歧。"
    ]
  },
  "entries": [
    {
      "id": "WEB-01",
      "section": "web",
      "slug": "apple",
      "name": "Apple Center Stage",
      "name_zh": "苹果居中舞台",
      "company": "Apple",
      "source_type": "official",
      "source_url": "https://www.apple.com/",
      "summary": "雾灰留白里的单品仪式，安静而笃定。",
      "palette": [
        {
          "hex": "#F5F5F7",
          "role": "bg",
          "label": "Fog Gray"
        },
        {
          "hex": "#FFFFFF",
          "role": "surface",
          "label": "Pure Paper"
        },
        {
          "hex": "#1D1D1F",
          "role": "ink",
          "label": "Ink"
        },
        {
          "hex": "#6E6E73",
          "role": "text",
          "label": "Cool Gray"
        },
        {
          "hex": "#0071E3",
          "role": "accent",
          "label": "Apple Blue"
        },
        {
          "hex": "#EB3E1E",
          "role": "secondary",
          "label": "Holiday Red"
        }
      ],
      "type": {
        "display": "SF Pro Text",
        "body": "SF Pro Text",
        "fallback": "-apple-system, BlinkMacSystemFont, \"Helvetica Neue\", Helvetica, Arial, sans-serif",
        "scale_note": "导航 12px/400、字距 -0.12px；首屏大标题约 56px/600，两行紧排（行高约 60px）；说明约 24px、CTA 17px。同族字体只用字号与字重拉层级，字距收得很轻。"
      },
      "layout": "1440×900 雾灰画布：48px 高的 12px 细导航下留约 100px 空白，中央 260×320px 的彩色苹果图形 → 两行 56px 粗黑标题 → 24px 说明 → 44px 高蓝色胶囊；左右各 400px+ 留白，底部白色段只露出下一张产品图的上缘。",
      "motion": "静态推断：居中图形与两行标题做轻微上浮/淡入，商品切换以整块淡出为主，无弹跳、无粒子；CTA 悬停只加深一档蓝。",
      "signatures": [
        "雾灰 #F5F5F7 上只放一个近 300px 高的彩色符号；红/粉 pattern 面积不足 10%，其余全部让位给留白。",
        "严格居中轴：图形 → 两行约 56px/600 黑字 → 24px 说明 → 17px 蓝胶囊，垂直间距约 20/16/22px，节奏向下收紧。",
        "12px 细字导航居中、字距 -0.12px；两端只放搜索与购物袋图标，整条导航 48px 高、白底。",
        "唯一功能色是 #0071E3，仅用于主 CTA；节日红只存在于图形内部，绝不复用到按钮或标题。",
        "雾灰 hero 与白色下一屏硬切，用背景色交替分段；没有阴影、没有边框，靠留白与色温分层。"
      ],
      "keywords": [
        "居中舞台",
        "雾灰留白",
        "单点彩色",
        "高对比无衬线",
        "胶囊 CTA",
        "节日图形",
        "苹果式克制"
      ],
      "when_to_use": [
        "硬件/礼品/季节性促销的首屏",
        "只推一个主角的产品发布",
        "需要把信任与溢价感做轻的 DTC 官网",
        "极简落地的品牌活动页"
      ],
      "avoid": [
        "需要放大量卖点与多条 CTA 的 B2B 页面",
        "大面积高饱和插画或渐变，会破坏雾灰留白",
        "照搬 12px 导航到触屏小屏（触点不够）"
      ],
      "prompt": "WEB-01 苹果居中舞台（Apple Center Stage）：雾灰底 + 居中彩色图形 + 两行 56px 粗黑标题 + 宝蓝胶囊 CTA；忌堆多个按钮或彩色底。",
      "source_credit": "Screenshot captured from https://www.apple.com/ on 2026-12-25; all trademarks and content belong to Apple. Used for design research only.",
      "confidence": "high",
      "notes": "2026-12-25 09:02 UTC，英语页面，桌面 1440×900；无 Cookie 弹窗。可见 hero 文案为节日礼品活动；h1 元数据是隐藏的 'Apple'（34px/600），不是首屏大标题；动效为静态推断。",
      "components": [
        "button",
        "number",
        "carousel",
        "badge",
        "toast"
      ],
      "component_note": "居中单品舞台：蓝胶囊按钮、价格数字、轮播与新品徽标",
      "scene": "product-stage",
      "slots": [
        {
          "id": "hero.price",
          "family": "number",
          "label": "首屏价格",
          "default": "single"
        },
        {
          "id": "hero.buy",
          "family": "button",
          "label": "首屏购买按钮",
          "default": "pill"
        },
        {
          "id": "below.carousel",
          "family": "carousel",
          "label": "下屏轮播",
          "default": "peek"
        },
        {
          "id": "footer.buy",
          "family": "button",
          "label": "下方购买按钮",
          "default": "outline"
        },
        {
          "id": "buy.toast",
          "family": "toast",
          "label": "购买后消息",
          "default": "success"
        }
      ],
      "defaults": {
        "hero.price": "single",
        "hero.buy": "pill",
        "below.carousel": "peek",
        "footer.buy": "outline",
        "buy.toast": "success"
      },
      "images": {
        "cover": "assets/menu/covers/WEB-01.jpg",
        "mobile": "assets/menu/mobile/WEB-01.jpg",
        "strip": "assets/menu/strips/WEB-01.svg"
      }
    },
    {
      "id": "WEB-02",
      "section": "web",
      "slug": "stripe",
      "name": "Stripe Aurora Ledger",
      "name_zh": "极光账本",
      "company": "Stripe",
      "source_type": "official",
      "source_url": "https://stripe.com/cn",
      "summary": "白底编辑网格上，一道极光把长句写成主角。",
      "palette": [
        {
          "hex": "#FFFFFF",
          "role": "bg",
          "label": "Paper White"
        },
        {
          "hex": "#EEF1F4",
          "role": "surface",
          "label": "Cool Haze"
        },
        {
          "hex": "#061B31",
          "role": "ink",
          "label": "Midnight Navy"
        },
        {
          "hex": "#4E6881",
          "role": "text",
          "label": "Aurora Slate"
        },
        {
          "hex": "#543AFD",
          "role": "accent",
          "label": "Blurple"
        },
        {
          "hex": "#FE82AD",
          "role": "secondary",
          "label": "Aurora Pink"
        }
      ],
      "type": {
        "display": "sohne-var",
        "body": "sohne-var",
        "fallback": "\"SF Pro Display\", sans-serif",
        "scale_note": "H1 48px/55.2px（1.15）、w400、tracking -0.96px（-2%），中文与拉丁共用 sohne-var；H2 32px、正文 16px；靠 48px 长句与渐变而非字重作层级。"
      },
      "layout": "1440×900 白底细线网格：64px 顶栏下，左侧 48px 长句（约 4 行）从 x≈207 起排；右上 40% 被一条橙→粉→紫的丝带斜切；CTA 在长句下方；695px 处一条 1px 横线，接客户字标等距一行，下一节 32px 标题从底边压入。",
      "motion": "静态推断：橙粉紫丝带缓慢呼吸、扭曲，渐变字随波变色；客户 logo 带匀速横移，转场是长缓动而非弹跳。",
      "signatures": [
        "48px/55px、w400 的长句当 h1：首句纯深海军蓝，后面 40+ 字整段做蓝→紫→粉渐变填充，让说明文直接变成主视觉。",
        "右上一条橙 #FE9614→粉 #FE82AD→紫的 3D 宽丝带从顶边压到 logo 带；白底仍占 53%，色彩集中在这 40% 区域。",
        "极淡的 1px 网格线把页面切成栏；内容不装卡片、没有阴影，间距靠 64-140px 的空白控制。",
        "主 CTA 是无图标的 #543AFD 实心小圆角矩形；导航右侧用白底描边按钮与它成对；圆角比其它站更硬。",
        "信任带用真实客户字标等距一行（OpenAI、Amazon、NVIDIA、Ford、MINIMAX、Google、Shopify 等），紧接 1px 分隔线；没有大幅 hero 图。"
      ],
      "keywords": [
        "极光丝带",
        "渐变长标题",
        "白底网格",
        "信任带",
        "金融基础设施",
        "字重克制",
        "冷白底"
      ],
      "when_to_use": [
        "B2B 金融/云平台讲宏大叙事",
        "有强渐变品牌资产的产品发布",
        "需要展示很多客户 logo 的信任页",
        "想用编辑式排版而不是图片的英雄区"
      ],
      "avoid": [
        "把渐变文字用于长中文正文（对比不足）",
        "严肃合规、零装饰的金融文档",
        "同时用两套以上渐变强调色，容易糊成糖水"
      ],
      "prompt": "WEB-02 极光账本（Stripe Aurora Ledger）：白底细网格 + 右上橙色到粉紫的斜切丝带 + 48px 长句后半段渐变字；忌渐变铺满全页或加厚阴影。",
      "source_credit": "Screenshot captured from https://stripe.com/cn on 2026-12-25; all trademarks and content belong to Stripe. Used for design research only.",
      "confidence": "high",
      "notes": "2026-12-25 09:03 UTC，简体中文（stripe.com/cn，含港币定价），桌面 1440×900；无 Cookie 弹窗。h1 元数据的 color 为 rgb(129,184,26)，与截图不符，色值按截图校色；动效为静态推断。",
      "components": [
        "table",
        "summary",
        "number",
        "badge",
        "alert",
        "button"
      ],
      "component_note": "白底网格账本：交易表、汇总数字与测试模式提示条",
      "images": {
        "cover": "assets/menu/covers/WEB-02.jpg",
        "mobile": "assets/menu/mobile/WEB-02.jpg",
        "strip": "assets/menu/strips/WEB-02.svg"
      }
    },
    {
      "id": "WEB-03",
      "section": "web",
      "slug": "linear",
      "name": "Linear Nocturne",
      "name_zh": "曜夜协奏",
      "company": "Linear",
      "source_type": "official",
      "source_url": "https://linear.app/",
      "summary": "黑场、细边与叠层产品窗，冷静的工程师夜班。",
      "palette": [
        {
          "hex": "#08090B",
          "role": "bg",
          "label": "Obsidian"
        },
        {
          "hex": "#121315",
          "role": "surface",
          "label": "Graphite Panel"
        },
        {
          "hex": "#F7F8F8",
          "role": "ink",
          "label": "Snow White"
        },
        {
          "hex": "#8A8F98",
          "role": "text",
          "label": "Ash Gray"
        },
        {
          "hex": "#2ABBC0",
          "role": "accent",
          "label": "Signal Teal"
        },
        {
          "hex": "#2A2B2D",
          "role": "border",
          "label": "Hairline"
        }
      ],
      "type": {
        "display": "Inter Variable",
        "body": "Inter Variable",
        "fallback": "\"SF Pro Display\", -apple-system, \"system-ui\", \"Segoe UI\", Roboto, sans-serif",
        "scale_note": "H1 44px/44px（1.0）、w590、tracking -0.44px；section H2 32px/40px；正文 16px/24px；移动 H1 24px。字重几乎固定 590，用字号和明度排列层级。"
      },
      "layout": "60px 白色公告条下是一块 16px 圆角、占满宽度的近黑画布；80px 左边距处 44px 两行标题 + 两个胶囊 CTA，右侧同一基线挂 'New Workbench' 链接；550px 起是横向产品窗，右下再叠一张 AI 命令浮窗，首屏在浮窗中段截断。",
      "motion": "静态推断：产品窗自下上浮、AI 命令条从右下斜向叠入并点亮 1px 边框；动效短、幅度小、无弹跳，hover 只提亮边线和灰字。",
      "signatures": [
        "近黑 #08090B 铺 90% 画面，顶部只留一条白色公告栏；黑白之外唯一色是应用图标里的 #2ABBC0，面积不到 1%。",
        "44px/44px、w590、-0.44px 的 Inter Variable 左对齐标题；行高等于字号，两行像块金属，而不是大字报。",
        "产品窗用 #121315 面 + #2A2B2D 1px 边 + 16px 圆角贴在暗底；右下再叠命令浮窗，以边界亮线而非投影造纵深。",
        "双主按钮：白色实心 Get started + 暗底 1px 描边 Contact sales；右侧 'New Workbench →' 细边 pill 是三等奖，层级清晰。",
        "导航 13-14px 灰字排成一条，右侧 Sign up 白胶囊；白公告条与 16px 圆角黑画布相接，制造'应用窗口感'。"
      ],
      "keywords": [
        "暗黑工作台",
        "叠层产品窗",
        "细边线",
        "信号青",
        "紧行标题",
        "胶囊按钮",
        "AI 命令条"
      ],
      "when_to_use": [
        "开发者工具、设计/项目管理 SaaS",
        "必须展示密集产品界面的官网",
        "AI agent 功能发布",
        "想要冷静、精准、非霓虹的暗色品牌"
      ],
      "avoid": [
        "以暖色/生活方式为主的品牌",
        "大面积长文阅读场景",
        "高饱和渐变或粗阴影，会让它变成普通科技模板"
      ],
      "prompt": "WEB-03 曜夜协奏（Linear Nocturne）：#08090B暗场＋左对齐44px/590紧行标题＋叠层产品窗与AI命令条，青色仅1%；忌大面积亮色。",
      "source_credit": "Screenshot captured from https://linear.app/ on 2026-12-25; all trademarks and content belong to Linear. Used for design research only.",
      "confidence": "high",
      "notes": "2026-12-25 09:04 UTC，英语，1440×900；无 Cookie 弹窗。body_bg 元数据为白色但首屏实为黑画布，以截图为准；h1 44px/590/-0.44px；motion 为静态推断。",
      "scene": "workbench",
      "slots": [
        {
          "id": "workbench.action",
          "family": "button",
          "label": "顶部搜索按钮",
          "default": "solid"
        },
        {
          "id": "workbench.command",
          "family": "command",
          "label": "命令面板",
          "default": "overlay"
        },
        {
          "id": "workbench.list",
          "family": "table",
          "label": "任务列表",
          "default": "comfortable"
        }
      ],
      "defaults": {
        "workbench.action": "solid",
        "workbench.list": "comfortable",
        "workbench.command": "overlay"
      },
      "components": [
        "command",
        "table",
        "pending",
        "badge",
        "sortable",
        "button"
      ],
      "component_note": "暗场工作台：⌘K 命令面板、问题表与待分诊条目",
      "images": {
        "cover": "assets/menu/covers/WEB-03.jpg",
        "mobile": "assets/menu/mobile/WEB-03.jpg",
        "strip": "assets/menu/strips/WEB-03.svg"
      }
    },
    {
      "id": "WEB-04",
      "section": "web",
      "slug": "vercel",
      "name": "Vercel White Monolith",
      "name_zh": "白碑宣言",
      "company": "Vercel",
      "source_type": "official",
      "source_url": "https://vercel.com/",
      "summary": "几乎全白的无字纪念碑：一枚三角，一句宣言。",
      "palette": [
        {
          "hex": "#FAFAFA",
          "role": "bg",
          "label": "Avenue White"
        },
        {
          "hex": "#FFFFFF",
          "role": "surface",
          "label": "Pure White"
        },
        {
          "hex": "#000000",
          "role": "ink",
          "label": "Triangle Black"
        },
        {
          "hex": "#171717",
          "role": "text",
          "label": "Carbon"
        },
        {
          "hex": "#125397",
          "role": "accent",
          "label": "Link Blue"
        },
        {
          "hex": "#E5E5E6",
          "role": "border",
          "label": "Hairline"
        }
      ],
      "type": {
        "display": "GeistSans",
        "body": "GeistSans",
        "fallback": "\"GeistSans Fallback\", system-ui, sans-serif",
        "scale_note": "H1 64/64px、w400、tracking -3.84px（-6%）；H2 56/56px、w450、tracking -3.36px；正文 16px。极端负字距只给大字，小字回归 normal，64px 仍不散。"
      },
      "layout": "1440×900 #FAFAFA 白场：64px 顶栏 + 居中 16px 公告行；主体三栏：左 64px 两行 H1 + 双胶囊，中间约 280px 高的黑三角带浅灰光晕，右侧 16px 三行说明；底部是客户 logo 等距黑字一行，留白约占八成。",
      "motion": "静态推断：三角从'落点'展开成面（DOM 中有 Drop to deploy / Loading），之后保持静止，不旋转不闪烁；滚动段落保持同一留白系统，几乎无装饰动效。",
      "signatures": [
        "#FAFAFA 上唯一图形是一枚约 280px 高的黑色 Vercel 三角，周围一圈淡灰柔光；无卡片、无背景图、无投影。",
        "64px/64px、w400、tracking -3.84px 的 GeistSans 左对齐 H1；与右侧 16px 三行说明形成 4:1 的尺度反差。",
        "三栏 triptych：左标题 / 中三角 / 右三行说明，三条垂直轴互相平衡；右侧只讲三个动词短语（For… / To… / Automated…）。",
        "黑白胶囊并排（#000 实心 Deploy now + 1px 描边 Talk to sales）；全页唯一彩色是公告行的淡蓝 #E1ECFF chip 与 #125397 蓝字。",
        "客户 logo 带在 820px 之下等距铺开（Meta / DoorDash / OpenAI / SpaceX / The Weather Company / Polymarket），全是黑白字标，无底托。"
      ],
      "keywords": [
        "白场巨碑",
        "三栏对称",
        "黑色三角",
        "超紧字距",
        "负空间",
        "单点蓝",
        "客户字标"
      ],
      "when_to_use": [
        "AI 基础设施/开发平台的宣言式首页",
        "有强几何符号可放大的品牌",
        "想用极少内容造最大记忆点的 launch",
        "强调效率、工程、克制的产品"
      ],
      "avoid": [
        "需要放很多功能点/截图的页面",
        "把 -6% 字距套到中文长句（会挤）",
        "暖色或亲和型消费品牌"
      ],
      "prompt": "WEB-04 白碑宣言（Vercel White Monolith）：#FAFAFA三分栏＋中央巨型黑三角光晕＋64px/400超紧字距，蓝只给公告；忌加渐变或厚卡片。",
      "source_credit": "Screenshot captured from https://vercel.com/ on 2026-12-25; all trademarks and content belong to Vercel. Used for design research only.",
      "confidence": "high",
      "notes": "2026-12-25 09:05 UTC，英语，1440×900；无 Cookie 弹窗。h1 64px/64px、tracking -3.84px；DOM 还留有 'Drop to deploy / Loading' 字样，三角可能是入口动画终帧；motion 为静态推断。",
      "components": [
        "table",
        "badge",
        "timeline",
        "number",
        "toast",
        "button"
      ],
      "component_note": "白场部署台：部署表、构建时间线、耗时数字与成功提示",
      "images": {
        "cover": "assets/menu/covers/WEB-04.jpg",
        "mobile": "assets/menu/mobile/WEB-04.jpg",
        "strip": "assets/menu/strips/WEB-04.svg"
      }
    },
    {
      "id": "WEB-05",
      "section": "web",
      "slug": "figma",
      "name": "Figma Cursor Collage",
      "name_zh": "光标画布",
      "company": "Figma",
      "source_type": "official",
      "source_url": "https://www.figma.com/",
      "summary": "灰紫竖幅上的白卡，把 prompt 当新画布。",
      "palette": [
        {
          "hex": "#FFFFFF",
          "role": "bg",
          "label": "Paper White"
        },
        {
          "hex": "#F9F9F9",
          "role": "surface",
          "label": "Soft Plate"
        },
        {
          "hex": "#000000",
          "role": "ink",
          "label": "Pure Black"
        },
        {
          "hex": "#706F72",
          "role": "text",
          "label": "Warm Graphite"
        },
        {
          "hex": "#00B5FF",
          "role": "accent",
          "label": "Figma Cyan"
        },
        {
          "hex": "#CBCBD6",
          "role": "secondary",
          "label": "Lavender Haze"
        }
      ],
      "type": {
        "display": "figmaSans",
        "body": "figmaSans",
        "fallback": "\"SF Pro Display\", system-ui, helvetica, sans-serif",
        "scale_note": "页面 H1 声明 72/72px、w400（此轮播帧未显示）；卡内 prompt 约 60px/1.05、w400；section 小标用 figmaMono 14px/1.3 + 0.5px 字距；nav 16px。大小反差就是层级。"
      },
      "layout": "1440×900：约 64px 白色顶栏下，5 块 400-560px 高不等的灰紫渐变竖幅从屏幕左缘铺到右缘（中间最高、两侧渐低）；画面中心一张约 770×240px、圆角约 20px 的白卡压住竖幅，卡内左上是两行约 60px 黑字，右下黑色小胶囊；右下角常驻轮播控件，底边是客户字标带。",
      "motion": "元数据含 'SLIDE 2 OF 8'：8 帧自动轮播，右下圆形上/暂停/下控件常驻；换帧主要是背后 5 块竖幅的柔焦横向替换与 prompt 句替换，没有弹跳。",
      "signatures": [
        "五块顶边/底边参差的竖幅色板（#D6D6D4 灰 → #CBCBD6 薰衣草）像手风琴：中心最高、越往外越矮，并从屏幕左右 bleed 出去。",
        "全幅只有一张约 770×240 的白卡，圆角约 20px、极浅阴影；卡内大字约 60px 左对齐，黑色 Get started 小胶囊贴右下角。",
        "把 AI prompt 当 hero：'Make my cursor reveal an image' 用正常句式和大字号直接呈现，背景暂为抽象空板，演示“下令→结果”。",
        "高饱和只留在 20px Figma 多色 logo（#F24E1E/#A259FF/#1ABCFE/#0ACF83）与蓝色 #00B5FF 小点；其余全部去饱和。",
        "底边一排 20-22px 黑白客户字标（duolingo / GitHub / … / Netflix / Pentagram），右下 3 枚 32px 圆形控件：←、暂停、→，编辑式节奏。"
      ],
      "keywords": [
        "灰紫竖幅",
        "浮动白卡",
        "prompt hero",
        "自动轮播",
        "低饱和",
        "编辑式 logo 带",
        "figmaSans"
      ],
      "when_to_use": [
        "AI 设计/创意工具的官网首屏",
        "需要讲解自然语言输入的产品",
        "内容/图像/视频生成类产品",
        "想用大面积柔和色块但仍克制的品牌"
      ],
      "avoid": [
        "不能接受自动轮播的强转化单 CTA 页",
        "高饱和科技/游戏视觉",
        "把多色 logo 当主色铺开（会毁掉低饱和基调）"
      ],
      "prompt": "WEB-05 光标画布（Figma Cursor Collage）：五块灰紫渐变竖幅 + 居中白色圆角 prompt 卡 + 约 60px 黑字与右下黑胶囊；忌彩色插画或厚阴影。",
      "source_credit": "Screenshot captured from https://www.figma.com/ on 2026-12-25; all trademarks and content belong to Figma. Used for design research only.",
      "confidence": "high",
      "notes": "2026-12-25 09:06 UTC，英语，1440×900；无 Cookie 弹窗。h1 元数据 72px 属页面声明，此帧显示的是轮播第 2 帧的 prompt 卡；heroCandidates 含 'SLIDE 2 OF 8'，8 帧轮播是页面文案；动效节奏仍为静态推断。",
      "components": [
        "field",
        "card",
        "carousel",
        "dropzone",
        "button",
        "toast"
      ],
      "component_note": "白卡 prompt 场：竖幅轮播、参考图拖拽区与生成提示",
      "images": {
        "cover": "assets/menu/covers/WEB-05.jpg",
        "mobile": "assets/menu/mobile/WEB-05.jpg",
        "strip": "assets/menu/strips/WEB-05.svg"
      }
    },
    {
      "id": "WEB-06",
      "section": "web",
      "slug": "airbnb",
      "name": "Airbnb Blush Invite",
      "name_zh": "粉霞邀约",
      "company": "Airbnb",
      "source_type": "official",
      "source_url": "https://www.airbnb.com/",
      "summary": "粉霞、3D 玩具屋与一抹珊瑚红，把邀约做成礼物。",
      "palette": [
        {
          "hex": "#FEFDFE",
          "role": "bg",
          "label": "Warm White"
        },
        {
          "hex": "#F2D3D9",
          "role": "surface",
          "label": "Blush Wash"
        },
        {
          "hex": "#222222",
          "role": "ink",
          "label": "Cereal Ink"
        },
        {
          "hex": "#6D6D6D",
          "role": "text",
          "label": "Soft Gray"
        },
        {
          "hex": "#E61E4F",
          "role": "accent",
          "label": "Strawberry Rose"
        },
        {
          "hex": "#C08050",
          "role": "secondary",
          "label": "Sandalwood"
        }
      ],
      "type": {
        "display": "Airbnb Cereal VF",
        "body": "Airbnb Cereal VF",
        "fallback": "Circular, -apple-system, system-ui, Roboto, \"Helvetica Neue\", sans-serif",
        "scale_note": "弹窗标题约 28px/700 两行居中；释义 16px/400（#6D6D6D）；CTA 16px/600；搜索栏占位 14px。Cereal 轮廓圆、字面大，主要用粗与常规两档。"
      },
      "layout": "首屏被约 40% 黑遮罩压暗：正中约 480×470px、28px 圆角的白色弹窗压在搜索页上；上半是粉→白渐变里的 3D 微缩屋（约 300px 宽），下半 28px 居中标题 + 16px 灰色解释 + 440px 宽单 CTA；遮罩后隐约可见 emoji 品类 tab 和约 70px 高全圆角搜索条。",
      "motion": "静态推断：弹窗以缩放 0.96→1 + 遮罩淡入进场，3D 微缩屋轻微悬浮；CTA hover 只把 #E61E4F 压暗 5-8%，不做旋转/粒子。",
      "signatures": [
        "白色居中卡（约 480×470、圆角约 28px）浮在约 40% 黑色遮罩上；整屏只留一个 440px 宽的 #E61E4F 大圆角 CTA。",
        "卡顶是从 #F2D3D9 淡出到白的粉色渐变，上面摆一座 3D 玩具感微缩屋：棕榈、木栅、蓝绿泳池、暖木与阴影，精致但不写实。",
        "居中排版三连：28px/700 两行标题、16px 灰色说明 + 下划线 Terms apply、16px 白字 CTA；CTA 下留约 33px 呼吸。",
        "底图的搜索条用 32px 全圆角 1px 浅灰描边，内部 Where / When / Who 三段分隔，右端 48px 深红圆按钮 + 放大镜。",
        "品类 tab 用 3D 感小图标（地球 / 小房 / 酒店 / 热气球）+ 14px label，当前项下方 2px 黑线；这是页面里最活泼的图形层。"
      ],
      "keywords": [
        "暖白弹窗",
        "粉色渐变",
        "3D 微缩屋",
        "珊瑚红 CTA",
        "圆角搜索",
        "品类 emoji",
        "款待感"
      ],
      "when_to_use": [
        "旅行/民宿/本地生活的新客优惠弹窗",
        "需要把促销做得温柔、不硬广的场景",
        "订阅挽留/首单券",
        "暖色消费品牌的活动页"
      ],
      "avoid": [
        "B2B 或严肃金融",
        "大面积文字说明（弹窗不能承载）",
        "第二个同等权重的按钮/链接",
        "冷色科技感或硬阴影"
      ],
      "prompt": "WEB-06 粉霞邀约（Airbnb Blush Invite）：居中白卡 + 粉白渐变 + 3D 微缩屋插画 + 单个 #E61E4F 圆角大按钮；忌多按钮或冷色科技感。",
      "source_credit": "Screenshot captured from https://www.airbnb.com/ on 2026-12-25; all trademarks and content belong to Airbnb. Used for design research only.",
      "confidence": "medium",
      "notes": "2026-12-25 09:10 UTC，英语，1440×900；无 Cookie 弹窗。桌面首屏被 'Take 10% off your next stay' 促销弹窗覆盖、底层整页被约 40% 黑遮罩压暗，h1 元数据不是 hero；风格判断结合 modal 与 mobile 首屏的搜索条/品类 tab，置信度 medium；动效为推断。",
      "components": [
        "card",
        "button",
        "field",
        "calendar",
        "map",
        "badge"
      ],
      "component_note": "暖白邀约弹窗：搜索字段、日期选择、地图与优惠徽标",
      "images": {
        "cover": "assets/menu/covers/WEB-06.jpg",
        "mobile": "assets/menu/mobile/WEB-06.jpg",
        "strip": "assets/menu/strips/WEB-06.svg"
      }
    },
    {
      "id": "WEB-07",
      "section": "web",
      "slug": "notion",
      "name": "Notion Paper Brain",
      "name_zh": "纸页大脑",
      "company": "Notion",
      "source_type": "official",
      "source_url": "https://www.notion.com/",
      "summary": "白纸、黑巨字、水彩绿，像一张聪明文档的封面。",
      "palette": [
        {
          "hex": "#FFFFFF",
          "role": "bg",
          "label": "Pure Paper"
        },
        {
          "hex": "#F9F8F6",
          "role": "surface",
          "label": "Warm Sheet"
        },
        {
          "hex": "#0D0D0D",
          "role": "ink",
          "label": "Ink 95"
        },
        {
          "hex": "#646464",
          "role": "text",
          "label": "Graphite"
        },
        {
          "hex": "#FE0000",
          "role": "accent",
          "label": "Signal Red"
        },
        {
          "hex": "#50815F",
          "role": "secondary",
          "label": "Watercolor Green"
        }
      ],
      "type": {
        "display": "Die Grotesk",
        "body": "NotionInter (Inter)",
        "fallback": "Inter, -apple-system, system-ui, \"Segoe UI\", Helvetica, sans-serif",
        "scale_note": "H1 80/80px、w500（normal tracking）；section H2 54/56px；副文 16/24px；按钮 16px；mobile H1 40/40px、w600。巨型几何字压满两行，正文极小形成约 5:1 反差。"
      },
      "layout": "1440×900：约 64px 白导航（Logo 居中，左右各一组链接/动作）下留约 150px 开始 80px 两行居中黑字；再下副文与两枚胶囊居中；约 484px 处一块 1250px 宽、上角 28px 圆角的全幅水彩图（绿 / 肉粉）里嵌 1030px 宽 Notion 窗口，窗口下半被 900px 截断。",
      "motion": "静态推断：水彩底图缓慢流动、窗口上浮 1-2px 的视差；按钮 hover 仅变浅灰；像翻文档一样匀速，基本没有弹跳。",
      "signatures": [
        "80px/80px、w500 的 Die Grotesk 两行居中巨字，几乎无字距调整；字块宽约 700px，是唯一主视觉。",
        "白底 0 阴影 / 0 边框，靠约 25px 的短间距把 16px 副文与黑、浅灰双胶囊压在大标题下，层级反差约 5:1。",
        "全宽水彩 hero：祖母绿 #50815F 与肉粉 #D4B3AA 的云雾纹理，配一条 #FE0000 的纯红横带；在极素的白页上形成唯一大图。",
        "图里叠一张 1030px 宽的 Notion 窗口，保留真实 chrome（红黄绿圆点、侧栏、文档标题），截图即 proof。",
        "导航把 Notion 立方体 logo 放正中央，左右各四组 14px 文本 + Request a demo / Try Notion；整体像文档顶栏。"
      ],
      "keywords": [
        "白纸巨字",
        "水彩底图",
        "文档窗口",
        "祖母绿",
        "双胶囊",
        "编辑式留白",
        "居中 Logo"
      ],
      "when_to_use": [
        "知识管理/协作/AI 助理",
        "内容型产品、文档/模板官网",
        "要表达平静、聪明、可信的 SaaS",
        "模板库或方法论文档式落地页"
      ],
      "avoid": [
        "暗色电竞/霓虹视觉",
        "把 80px 用于超长中文句子",
        "同时多加彩虹色或厚卡片，会抢走水彩图焦点"
      ],
      "prompt": "WEB-07 纸页大脑（Notion Paper Brain）：纯白底 + 80px 居中几何巨字 + 祖母绿水彩底图 + 黑灰双胶囊；红只一条细带，忌彩色按钮或厚阴影。",
      "source_credit": "Screenshot captured from https://www.notion.com/ on 2026-12-25; all trademarks and content belong to Notion. Used for design research only.",
      "confidence": "high",
      "notes": "2026-12-25 09:10 UTC，英语，1440×900；无 Cookie 弹窗。h1 80/80 w500，字体族为 Die Grotesk；水彩图顶部有 #FE0000 高饱和红带，截到的是动画/轮播的某一帧；motion 为静态推断。",
      "components": [
        "table",
        "command",
        "badge",
        "month",
        "card",
        "button"
      ],
      "component_note": "白纸文档页：数据库表、⌘K 搜索、标签与月历视图",
      "images": {
        "cover": "assets/menu/covers/WEB-07.jpg",
        "mobile": "assets/menu/mobile/WEB-07.jpg",
        "strip": "assets/menu/strips/WEB-07.svg"
      }
    },
    {
      "id": "WEB-08",
      "section": "web",
      "slug": "shopify",
      "name": "Shopify Midnight Billboard",
      "name_zh": "墨夜巨幕",
      "company": "Shopify",
      "source_type": "official",
      "source_url": "https://www.shopify.com/",
      "summary": "墨夜广告牌：96px 超轻巨字在黑场里轮播喊话。",
      "palette": [
        {
          "hex": "#01090B",
          "role": "bg",
          "label": "Midnight"
        },
        {
          "hex": "#1D2326",
          "role": "surface",
          "label": "Slate Card"
        },
        {
          "hex": "#FFFFFF",
          "role": "ink",
          "label": "White Ink"
        },
        {
          "hex": "#B5B7B8",
          "role": "text",
          "label": "Ash"
        },
        {
          "hex": "#515658",
          "role": "secondary",
          "label": "Quarter Gray"
        },
        {
          "hex": "#10181A",
          "role": "border",
          "label": "Seam"
        }
      ],
      "type": {
        "display": "Shopify-Inter",
        "body": "Shopify-Inter",
        "fallback": "Helvetica, Arial, sans-serif",
        "scale_note": "可见标题 96/103.68px（1.08）、w300、tracking -1.92px；次要标题 56-64px、w330；副文约 24px；nav 16px；mobile 56px。靠超轻字重与巨大字号，而非加粗。"
      },
      "layout": "1440×900 #01090B 黑场：35px 细导航贴顶；左 90px 留白后 96px 两行超轻标题（占 55% 宽），其下 24px 两行副文 + 白胶囊；右下同基线挂 1px 描边 pill（内嵌三个头像）；770px 处切到下一屏，露出 56px 的灰白预告句。",
      "motion": "静态推断：h1 与 h2 两组词轮换（meta 同时含 'Be the next AI all-star' 与 'store they line up for'），逐词切换像 billboard；黑底不闪、按钮白黑反转，无渐变光效。",
      "signatures": [
        "#01090B 单黑场铺 90%，96px / w300 / -1.92px 的 Shopify-Inter 两行巨字撑满左上；和 24px 副文的对比同时靠字号与字重。",
        "白色实心 Start for free 胶囊 + 1px 白描边的 Start with your agent 胶囊；后者内嵌 3 个 24px 白底 agent 头像，是唯一彩色细节。",
        "页面几乎无图：靠 20-40px 留白、左对齐的极简 left rail 和超轻字称体重；黑场唯一纹理是 1px 暗缝。",
        "底部下一屏以 24px 顶圆角的暗面板切入，第二行标题后半句变 #515658 灰，制造'滚动预告'和纵深。",
        "标题是轮播句：h1/h2 同字号并置 'Be the next AI all-star' / 'store they line up for'，文案本身承担 motion；导航右角 = Start for free 白胶囊。"
      ],
      "keywords": [
        "黑场巨字",
        "超轻字重",
        "午夜广告牌",
        "胶囊 CTA",
        "agent 头像",
        "轮播文案",
        "单色"
      ],
      "when_to_use": [
        "面向创业者的平台/电商 campaign",
        "品牌有强口号、需要大字记忆点",
        "发布新 AI 功能的暗色首屏",
        "与摄影无关、靠排版立住的 hero"
      ],
      "avoid": [
        "多图/多信息的产品介绍",
        "浅色、亲和、生活方式品牌",
        "把 96px 照搬到中文长标题会爆行"
      ],
      "prompt": "WEB-08 墨夜巨幕（Shopify Midnight Billboard）：#01090B黑场＋96px/w300超轻巨字＋白实心/描边双胶囊＋底部圆角预告；忌彩色块或插图。",
      "source_credit": "Screenshot captured from https://www.shopify.com/ on 2026-12-25; all trademarks and content belong to Shopify. Used for design research only.",
      "confidence": "medium",
      "notes": "2026-12-25 09:14 UTC，英语，1440×900；无 Cookie 弹窗。截图左上 Shopify 图标加载失败（破图 icon），不计入风格；可见标题是 h1+h2 轮播拼接 'Be the next store they line up for'（meta 还含 'Be the next AI all-star'），h1 96px/w300；动效为推断。",
      "components": [
        "carousel",
        "button",
        "table",
        "number",
        "badge",
        "toast"
      ],
      "component_note": "黑场轮播巨字：白胶囊按钮配订单表、销量数字与成功提示",
      "images": {
        "cover": "assets/menu/covers/WEB-08.jpg",
        "mobile": "assets/menu/mobile/WEB-08.jpg",
        "strip": "assets/menu/strips/WEB-08.svg"
      }
    },
    {
      "id": "WEB-09",
      "section": "web",
      "slug": "spotify",
      "name": "Spotify Night Library",
      "name_zh": "夜色乐库",
      "company": "Spotify",
      "source_type": "official",
      "source_url": "https://open.spotify.com/",
      "summary": "空无一物的深色播放器，把界面收成黑胶色的壳。",
      "palette": [
        {
          "hex": "#121212",
          "role": "bg",
          "label": "Charcoal"
        },
        {
          "hex": "#1F1F1F",
          "role": "surface",
          "label": "Hint Card"
        },
        {
          "hex": "#FFFFFF",
          "role": "ink",
          "label": "Pure White"
        },
        {
          "hex": "#B3B3B3",
          "role": "text",
          "label": "Muted Gray"
        },
        {
          "hex": "#000000",
          "role": "secondary",
          "label": "Top Bar Black"
        },
        {
          "hex": "#1ED760",
          "role": "accent",
          "label": "Premium Green"
        }
      ],
      "type": {
        "display": "SpotifyMixUI",
        "body": "SpotifyMixUI",
        "fallback": "\"Helvetica Neue\", helvetica, arial, sans-serif",
        "scale_note": "H1 'Your Library' 16px/700；卡片标题 16/700、说明 16/400（#B3B3B3）；nav 14-16px。几乎不用大字号，层级全靠 700 与 400 的同号对比和明度。"
      },
      "layout": "1440×900 的 Web Player 壳：顶部 64px 全黑栏（圆形 Spotify 标 + 约 480px 圆角搜索条 + 右侧灰字链接 + 白 Log in 胶囊）；下方左右分栏：约 335px 左 library（#121212 圆角 8，内有两张 #1F1F1F 提示卡），右侧约 1050px 主面板同色、空荡，仅中心 3 个灰点；最右还有一条折叠的窄 rail。",
      "motion": "静态推断：主面板 3 点呼吸加载，左卡由暗到亮淡入；hover 把 #1F1F1F 提到 #282828，按钮保持 #FFF 不闪绿，过渡 150-200ms。",
      "signatures": [
        "全屏三种近黑：#000 顶栏、#121212 主面板、#1F1F1F 提示卡；亮度只差 5-7 个点，靠圆角与 1px #2E2E2E 缝分层，而非阴影；高饱和只留给移动首屏 #1ED760 的 Premium 按钮。",
        "约 335px 固定左栏：16/700 的 'Your Library' + 32px 圆形加号，两张 #1F1F1F 圆角 8 卡各带 16px 灰说明和 40px 高白胶囊 CTA。",
        "顶栏中央是 32px 圆角、约 56px 高的深灰搜索框，内嵌放大镜与 'What do you want to play?'；右侧 1px 竖分隔 + 白色 Log in 胶囊。",
        "右侧主内容区故意留空，只有三个 6px 灰点居中加载——空状态本身当首屏；桌面此帧没有封面，也没有绿色。",
        "底部一组 12px 灰链接 + 地球图标语言药丸；圆角统一 8px（卡片）/32px（搜索与按钮），无一处玻璃或渐变。"
      ],
      "keywords": [
        "近黑层级",
        "圆角三栏",
        "空状态",
        "胶囊搜索",
        "白色按钮",
        "绿色点缀",
        "播放器壳"
      ],
      "when_to_use": [
        "音乐/播客/内容型工作台",
        "需要展示实际产品壳层而非营销",
        "深色 app 的空状态/加载页",
        "做设计系统里的近黑配色拆层"
      ],
      "avoid": [
        "大面积品牌绿铺底的主页营销",
        "需要大标题与转化文案的 campaign",
        "明亮、暖色或高饱和视觉"
      ],
      "prompt": "WEB-09 夜色乐库（Spotify Night Library）：#000顶栏＋#121212三栏＋#1F1F1F提示卡＋白胶囊，空态只留三点；绿只做小按钮，忌大块绿或封面图。",
      "source_credit": "Screenshot captured from https://open.spotify.com/ on 2026-12-25; all trademarks and content belong to Spotify. Used for design research only.",
      "confidence": "medium",
      "notes": "2026-12-25 09:31 UTC，英语，1440×900；采集的是 https://open.spotify.com/ 的未登录 Web Player（不是 spotify.com 营销页）。内容区正在加载、无封面，Spotify 绿在桌面首屏缺席；mobile 辅图有 Premium 促销卡（#1ED760）、Trending songs / Popular artists 封面与底部 tab 导航，#1ED760 取自该图。DOM 含 cookie 文案但首屏无可见弹窗。这是产品壳而非营销 hero，置信度 medium；motion 推断。",
      "components": [
        "field",
        "card",
        "sortable",
        "badge",
        "toast",
        "button"
      ],
      "component_note": "近黑播放器壳：搜索字段、提示卡、可排序歌单与徽标",
      "images": {
        "cover": "assets/menu/covers/WEB-09.jpg",
        "mobile": "assets/menu/mobile/WEB-09.jpg",
        "strip": "assets/menu/strips/WEB-09.svg"
      }
    },
    {
      "id": "WEB-10",
      "section": "web",
      "slug": "netflix",
      "name": "Netflix Crimson Marquee",
      "name_zh": "红幕影院",
      "company": "Netflix",
      "source_type": "official",
      "source_url": "https://www.netflix.com/jp-en/",
      "summary": "倾斜片墙压成夜色，只留红与白做转化。",
      "palette": [
        {
          "hex": "#0B0A0A",
          "role": "bg",
          "label": "Noir"
        },
        {
          "hex": "#101010",
          "role": "surface",
          "label": "Input Charcoal"
        },
        {
          "hex": "#FFFFFF",
          "role": "ink",
          "label": "Pure White"
        },
        {
          "hex": "#BCBCBA",
          "role": "text",
          "label": "Warm Gray"
        },
        {
          "hex": "#E50913",
          "role": "accent",
          "label": "Netflix Red"
        },
        {
          "hex": "#290808",
          "role": "secondary",
          "label": "Vignette Wine"
        }
      ],
      "type": {
        "display": "Netflix Sans",
        "body": "Netflix Sans",
        "fallback": "\"Helvetica Neue\", \"Segoe UI\", Roboto, Ubuntu, sans-serif",
        "scale_note": "H1 56/70px（1.25）、w700、居中；副文 18px、说明 16px；section H2 24/500；mobile H1 32/40px。圆润粗体 + 1.25 行高，无字距调整。"
      },
      "layout": "1440×900 满幅：背景 4-5 排约 -14° 倾斜的影视海报拼贴 + 深色遮罩 / 酒红 vignette；顶端左红字标、右语言下拉与红 Sign in；中心 56px 两行粗白标题 → 18px 副文 → 16px 提示 → 约 370px 输入框 + 约 210px 红按钮一行；底部一条 #E50913 弧线和深蓝紫 promo 卡起头。",
      "motion": "静态推断：海报墙缓慢横/纵向漂移、vignette 保持压暗；输入聚焦时边框提亮为白；CTA hover 压深到 #B20710；底部弧线轻微呼吸，无弹跳。",
      "signatures": [
        "满幅倾斜海报拼贴（多排错位、约 -10°~-15°）作为纹理，外加约 65% 黑 scrim 与 #290808 酒红 vignette；字始终可读。",
        "56px/70px、w700 的 Netflix Sans 居中两行白标题；下面 18px 副文 + 16px 说明，短句一句一层，点到即止。",
        "唯一彩色是 #E50913：字标、Sign in、Get Started 三处，面积 <8%；其余纯黑白灰，绝无渐变。",
        "转化表单横排：约 370×56px 的 #101010 输入框（1px 灰边）+ 约 210px 红按钮（白箭头 ›），就在标题下方而非下一页。",
        "首屏底部以 2px 红色弧线把内容劈开，接一条深蓝紫促销卡（'The Netflix you love for just JPY 990.'）——预告下一屏。"
      ],
      "keywords": [
        "倾斜片墙",
        "暗场压图",
        "红白黑",
        "居中粗体",
        "表单首屏",
        "酒红 vignette",
        "流媒体"
      ],
      "when_to_use": [
        "流媒体/游戏/体育等以内容库为王的平台",
        "需要把注册直接放首屏的高转化页",
        "有大片 IP 可用于搭建拼贴纹理",
        "本地化定价/活动的落地页"
      ],
      "avoid": [
        "没有图片版权或素材的团队",
        "低带宽/需极速加载",
        "明亮、轻盈的品牌调性"
      ],
      "prompt": "WEB-10 红幕影院（Netflix Crimson Marquee）：倾斜片墙压暗＋56px粗白居中标题＋#E50913单一动作色＋横向邮箱表单；忌多主色或红底。",
      "source_credit": "Screenshot captured from https://www.netflix.com/jp-en/ on 2026-12-25; all trademarks and content belong to Netflix. Used for design research only.",
      "confidence": "high",
      "notes": "2026-12-25 09:32 UTC，英语（日本区 /jp-en，JPY 定价），1440×900；cookie/consent 文本在 DOM 但首屏无可见弹窗。h1 56/70 w700 Netflix Sans；海报墙为版权素材（研究用截图）；动效为静态推断。",
      "components": [
        "field",
        "button",
        "carousel",
        "card",
        "otp",
        "popover"
      ],
      "component_note": "红幕影院：邮箱字段与红按钮，片墙轮播、验证码与语言浮层",
      "images": {
        "cover": "assets/menu/covers/WEB-10.jpg",
        "mobile": "assets/menu/mobile/WEB-10.jpg",
        "strip": "assets/menu/strips/WEB-10.svg"
      }
    },
    {
      "id": "WEB-11",
      "section": "web",
      "slug": "github",
      "name": "Mona Grid Editorial",
      "name_zh": "莫纳网格社论",
      "company": "GitHub",
      "source_type": "official",
      "source_url": "https://github.com/",
      "summary": "1px 细线报纸网格里，一道彩虹切出浅薄荷 PR 截图。",
      "palette": [
        {
          "hex": "#FFFFFF",
          "role": "surface",
          "label": "Paper White"
        },
        {
          "hex": "#F3F5F4",
          "role": "surface-alt",
          "label": "Mint Grid"
        },
        {
          "hex": "#1F2328",
          "role": "ink",
          "label": "GitHub Ink"
        },
        {
          "hex": "#08882B",
          "role": "accent",
          "label": "Commit Green"
        },
        {
          "hex": "#E7E7E7",
          "role": "line",
          "label": "Grid Hairline"
        },
        {
          "hex": "#C49BFF",
          "role": "highlight",
          "label": "Octocat Lilac"
        }
      ],
      "type": {
        "display": "Mona Sans",
        "body": "Mona Sans VF",
        "fallback": "-apple-system, \"system-ui\", \"Segoe UI\", Helvetica, Arial, sans-serif",
        "scale_note": "H1 56px/61.6px，字重 440，移动 36px/43.2px；栏目标签用 Mona Sans Mono 小号；标题不靠加粗，靠 56px 体量与字号差。"
      },
      "layout": "白底 + 1px #E7E7E7 细线外框；居中两行 56px 标题 + 邮箱注册条与灰色次按钮并排；一条多色 4px 彩虹线横切后，浅薄荷底上嵌入放大的 Pull request 评审界面，顶部 mascot 探头、底部被首屏裁掉。",
      "motion": "首屏没有大动效；节奏由 4px 彩虹分隔线、网格纹理与整屏产品截图换场承担，按钮只做绿/灰两态与下划线反馈（静态推断）。",
      "signatures": [
        "1px #E7E7E7 外框 + 4px 彩虹横线把版面切成报纸式上下栏",
        "56px 仅 440 字重的居中标题，字重比常规 700 轻一档",
        "4px 高彩虹色带 + 像素 Octocat 是全页唯一跳色",
        "以浅薄荷 #F3F5F4 底放真实 PR 评审 UI，窗口底部裁切出画",
        "Mona Sans Mono 微型 label 与 225M+ 数据点构成社论节奏"
      ],
      "keywords": [
        "网格社论",
        "薄荷绿",
        "1px 细线",
        "Mona Sans",
        "产品截屏",
        "像素吉祥物",
        "开发者工具"
      ],
      "when_to_use": [
        "开发者工具 / API 产品官网",
        "需要同时展示品牌口号与真实产品界面的首屏",
        "开源社区、文档站、版本发布页",
        "想要编辑刊物质感但不想太冰冷的技术品牌"
      ],
      "avoid": [
        "奢华 / 生活方式品牌（网格与截屏都不成立）",
        "大段营销正文——网格会把文字切碎",
        "把彩虹线 / 绿色放大成主视觉会立刻廉价"
      ],
      "prompt": "WEB-11 莫纳网格社论：白底 1px 细线外框、56px 轻字重黑标题、4px 彩虹线与薄荷绿产品截图；禁止用强渐变、发光蓝或把绿色铺满整屏。",
      "source_credit": "Screenshot captured from https://github.com/ on 2026-12-25; all trademarks and content belong to GitHub, Inc. Used for design research only.",
      "confidence": "high",
      "notes": "2026-12-25 09:06 UTC 抓取，英文；桌面 1440×900、整页 1440×8515、移动 780×1688；无 cookie 弹窗。页面含 Copilot 推广与 225M+ 开发者数据；H1 字重 440 取自 meta。",
      "components": [
        "field",
        "card",
        "timeline",
        "number",
        "badge",
        "button"
      ],
      "component_note": "邮箱注册条接PR评审卡，时间线、状态徽标与225M+数字点题",
      "images": {
        "cover": "assets/menu/covers/WEB-11.jpg",
        "mobile": "assets/menu/mobile/WEB-11.jpg",
        "strip": "assets/menu/strips/WEB-11.svg"
      }
    },
    {
      "id": "WEB-12",
      "section": "web",
      "slug": "atlassian",
      "name": "Charlie Signal",
      "name_zh": "查理信号白场",
      "company": "Atlassian",
      "source_type": "official",
      "source_url": "https://www.atlassian.com/",
      "summary": "Charlie 大标题居中，Jira 蓝胶囊与一块浅灰描边看板。",
      "palette": [
        {
          "hex": "#FFFFFF",
          "role": "surface",
          "label": "Auditorium White"
        },
        {
          "hex": "#101214",
          "role": "ink",
          "label": "Charlie Ink"
        },
        {
          "hex": "#1868DB",
          "role": "accent",
          "label": "Jira Blue"
        },
        {
          "hex": "#FFAB00",
          "role": "highlight",
          "label": "Cookie Amber"
        },
        {
          "hex": "#F8F9F9",
          "role": "surface-alt",
          "label": "Cool Mist"
        },
        {
          "hex": "#2B2B2D",
          "role": "muted",
          "label": "Subcopy Graphite"
        }
      ],
      "type": {
        "display": "Charlie Display",
        "body": "Charlie Text",
        "fallback": "-apple-system, \"system-ui\", \"Segoe UI\", Roboto, sans-serif",
        "scale_note": "H1 64px/66.56px，字重 500，tracking -1.28px；移动 44px/45.76px。副文 20px Charlie Text，看板截图内 12–14px。"
      },
      "layout": "白底单列居中：64px 标题、两行 20px 副文、蓝色胶囊 CTA 与蓝色文本链并排；下方一张 1px 浅灰描边的 Jira “Checkout roadmap” 看板截图占约 80% 宽，底部被 cookie 横幅遮住。再往下是 44% + 48% 巨号数字与深色 Teamwork Graph 大块。",
      "motion": "看板截图右下有暂停按钮，说明是可暂停的自动演示 / 轮播；其余为轻微 hover（蓝色加深、文本链箭头移动）；下方用巨号数字和深色图谱块换场。",
      "signatures": [
        "Charlie Display 64px、tracking -1.28px 的居中标题",
        "全圆角 #1868DB 胶囊主按钮 + 同色箭头文本链",
        "1px 浅灰描边的应用窗口，放真实 Jira 看板（信息密度高）",
        "CTA 下方极淡的方格底纹；长页大量 44% / 48% 巨号数据",
        "深色网络图谱块与彩底数据卡作为长页节奏"
      ],
      "keywords": [
        "看板窗口",
        "蓝胶囊",
        "Charlie",
        "浅灰描边",
        "数据大字",
        "协作工具",
        "居中式"
      ],
      "when_to_use": [
        "B2B 协作 / 项目工具的落地页",
        "需要把真实产品 UI 当作首屏主角",
        "企业级但不想显得冰冷的 SaaS 品牌",
        "需要数据背书与客户案例的长页"
      ],
      "avoid": [
        "消费品牌或文艺内容（工业感过强）",
        "把 Jira 看板压到 12px 以下会不可读",
        "同屏放多个主 CTA 或再叠大插画"
      ],
      "prompt": "WEB-12 查理信号白场：Charlie 64px 居中标题、#1868DB 胶囊 CTA 与 1px 描边的 Jira 看板截图；禁止用深色科技渐变、霓虹或堆多层大按钮。",
      "source_credit": "Screenshot captured from https://www.atlassian.com/ on 2026-12-25; all trademarks and content belong to Atlassian. Used for design research only.",
      "confidence": "high",
      "notes": "2026-12-25 09:07 UTC 抓取，英文；桌面 1440×900、整页 1440×7434、移动 780×1688。底部 cookie 横幅（黄 #FFAB00 Accept）挡住看板底部约 100px；页面出现 44% + 48% 数据与深色 Teamwork Graph 块。",
      "components": [
        "number",
        "card",
        "badge",
        "field",
        "table",
        "button"
      ],
      "component_note": "44%/48%巨号数据配Jira看板卡，状态表格加筛选字段",
      "images": {
        "cover": "assets/menu/covers/WEB-12.jpg",
        "mobile": "assets/menu/mobile/WEB-12.jpg",
        "strip": "assets/menu/strips/WEB-12.svg"
      }
    },
    {
      "id": "WEB-13",
      "section": "web",
      "slug": "slack",
      "name": "Aubergine Channel",
      "name_zh": "茄紫频道",
      "company": "Slack",
      "source_type": "official",
      "source_url": "https://slack.com/",
      "summary": "白底茄紫双按钮，一扇 Slack 大窗占满下半屏。",
      "palette": [
        {
          "hex": "#FFFFFF",
          "role": "surface",
          "label": "Paper White"
        },
        {
          "hex": "#181818",
          "role": "ink",
          "label": "Slack Ink"
        },
        {
          "hex": "#730395",
          "role": "accent",
          "label": "Channel Violet"
        },
        {
          "hex": "#460062",
          "role": "deep",
          "label": "Aubergine Deep"
        },
        {
          "hex": "#F0D5FF",
          "role": "soft",
          "label": "Lilac Haze"
        },
        {
          "hex": "#DFCFE9",
          "role": "line",
          "label": "Lilac Edge"
        }
      ],
      "type": {
        "display": "Salesforce Avant Garde",
        "body": "Salesforce Sans",
        "fallback": "system-ui, -apple-system, \"Segoe UI\", Roboto, \"Helvetica Neue\", Arial, sans-serif",
        "scale_note": "H1 64px/68px，700，tracking -0.77px；移动 32px/40px。全大写按钮 14px 宽字距；副题 20px Salesforce Sans。"
      },
      "layout": "白底大居中两行标题（64px）+ 20px 说明 + 紫实心 / 紫描边双按钮；下接灰化客户 logo 横排；底部是紫顶栏 #460062 的 Slack 桌面窗，Slackbot 输入框里写着 “Where is my team's pipeline most at risk?”，窗下用紫到浅紫渐变收底。",
      "motion": "Slack 窗从首屏底部升起并被裁切；移动端首屏改为横向轮播（两张 UI 卡 + 胶囊分页条，带暂停按钮）；按钮 hover 加深紫，箭头轻移。",
      "signatures": [
        "Aubergine 紫 #730395 实心 + 1.5px 描边按钮，全部大写",
        "64px 700 字重 Salesforce Avant Garde 居中双行标题",
        "紫顶栏 Slack UI 大窗占满下半屏，把 AI 输入框当卖点",
        "灰化客户 logo 信任带（GM、OpenAI、Target、Paramount、Stripe、IBM）",
        "浅紫渐变背景 + #460062 侧栏形成同色系层次"
      ],
      "keywords": [
        "茄紫",
        "全大写按钮",
        "AI 工作台",
        "Slack 窗口",
        "浅紫渐变",
        "信任 logo 带"
      ],
      "when_to_use": [
        "协作 / 沟通 / 办公产品的“能干活”主张",
        "要在首屏放复杂的真实聊天界面",
        "AI agent 能力融入工作流的 B2B 营销",
        "品牌翻新需要更鲜明紫色时"
      ],
      "avoid": [
        "奢华或极简编辑风格",
        "大面积紫渐变配 3D 会产生 AI 模板气",
        "别用普通圆角按钮替代全大写与描边"
      ],
      "prompt": "WEB-13 茄紫频道：茄紫 #730395 全大写双按钮、64px 几何无衬线居中标题、底部紫顶栏 Slack 聊天窗；禁止蓝紫霓虹光晕或堆砌 3D 图标。",
      "source_credit": "Screenshot captured from https://slack.com/ on 2026-12-25; all trademarks and content belong to Slack Technologies, LLC, a Salesforce company. Used for design research only.",
      "confidence": "high",
      "notes": "2026-12-25 11:16 UTC 重采成功：桌面 1440×900 已恢复为正常紫白 marketing hero（Salesforce 字体），移动 780×1688；英文，无 cookie 弹窗。无 desktop_full（本次只重采首屏）；移动控制台 1 条 Failed to fetch，画面正常。",
      "components": [
        "field",
        "card",
        "timeline",
        "badge",
        "button"
      ],
      "component_note": "Slack窗内AI输入字段与消息时间线，配双紫按钮和徽标",
      "images": {
        "cover": "assets/menu/covers/WEB-13.jpg",
        "mobile": "assets/menu/mobile/WEB-13.jpg",
        "strip": "assets/menu/strips/WEB-13.svg"
      }
    },
    {
      "id": "WEB-14",
      "section": "web",
      "slug": "dropbox",
      "name": "Sharp Blue Field",
      "name_zh": "锐体蓝场",
      "company": "Dropbox",
      "source_type": "official",
      "source_url": "https://www.dropbox.com/",
      "summary": "满幅柔焦蓝渐变，白字配一条青柠公告。",
      "palette": [
        {
          "hex": "#FFFFFF",
          "role": "surface",
          "label": "Page White"
        },
        {
          "hex": "#1A1819",
          "role": "ink",
          "label": "Graphite Ink"
        },
        {
          "hex": "#0062FE",
          "role": "accent",
          "label": "Dropbox Blue"
        },
        {
          "hex": "#0175BE",
          "role": "hero-cobalt",
          "label": "Field Cobalt"
        },
        {
          "hex": "#DFF2A0",
          "role": "highlight",
          "label": "Offer Lime"
        },
        {
          "hex": "#243F5D",
          "role": "deep",
          "label": "Deep Navy"
        }
      ],
      "type": {
        "display": "Sharp Grotesk",
        "body": "Atlas Grotesk",
        "fallback": "-apple-system, \"system-ui\", \"Segoe UI\", Helvetica, Arial, sans-serif",
        "scale_note": "H1 66.24px/71.54px，字重 500，tracking -0.99px；移动 35.88px/39.47px；导航 13–14px，正文 Atlas Grotesk。"
      },
      "layout": "顶部 lime 公告条 + 白色导航（右端 #0062FE Get started 实心按钮）；满幅蓝到深海军蓝 / 灰紫的柔焦渐变 hero 居中排布：描边 “New from Dropbox” 胶囊 → 66px 白色两行标题 → 两行白字说明 → 白描边圆角按钮；底部淡出到白并接 6 个灰化客户 logo。",
      "motion": "首屏背景是大面积柔焦渐变（像被模糊的摄影），无插画；按钮两端描边；整体静态，以色彩场与字面撑场（静态图未见强动效）。",
      "signatures": [
        "全幅蓝 → 深海军蓝 → 灰紫的柔焦渐变场",
        "白色描边胶囊标签与 1.5px 白描边按钮（无填充）",
        "Sharp Grotesk 66px 500 字重、tight tracking 的居中白字",
        "lime #DFF2A0 公告条与蓝色主按钮的互补对比",
        "单色灰化客户 logo 带（Zoom、McLaren、NASA 等）"
      ],
      "keywords": [
        "柔焦蓝场",
        "白描边按钮",
        "lime 公告条",
        "Sharp Grotesk",
        "居中大字"
      ],
      "when_to_use": [
        "存储 / 效率 / AI 工具落地页",
        "缺少插画素材、想靠大色彩场撑首屏",
        "品牌蓝强、想更鲜明时",
        "B2C 自助注册场景"
      ],
      "avoid": [
        "暗色编辑或极简黑白风",
        "蓝渐变上的白字对比要校验，别把正文也压小",
        "插画 / 3D 会冲淡渐变的唯一性"
      ],
      "prompt": "WEB-14 锐体蓝场：满幅蓝到灰紫柔焦渐变、Sharp Grotesk 66px 白字两行标题、lime 公告条与白描边胶囊按钮；禁止 3D 插画、几何拼贴或纯白首屏。",
      "source_credit": "Screenshot captured from https://www.dropbox.com/ on 2026-12-25; all trademarks and content belong to Dropbox, Inc. Used for design research only.",
      "confidence": "high",
      "notes": "2026-12-25 09:34 UTC，英文；桌面 1440×900、移动 780×1688；无 cookie 弹窗。desktop_full 1440×8399 多处内容懒加载成空白，不用于判断；移动端左下角出现日文 Google One-Tap 提示（截图干扰）。meta 的 body font 探测为 Times 属失真，字体以 h1 font stack 的 Sharp Grotesk / Atlas Grotesk 为准。",
      "components": [
        "alert",
        "button",
        "badge",
        "field",
        "card",
        "toast"
      ],
      "component_note": "lime公告条配白描边按钮、注册字段与提交成功提示",
      "images": {
        "cover": "assets/menu/covers/WEB-14.jpg",
        "mobile": "assets/menu/mobile/WEB-14.jpg",
        "strip": "assets/menu/strips/WEB-14.svg"
      }
    },
    {
      "id": "WEB-15",
      "section": "web",
      "slug": "openai",
      "name": "Quiet Prompt Canvas",
      "name_zh": "留白问答场",
      "company": "OpenAI",
      "source_type": "official",
      "source_url": "https://openai.com/",
      "summary": "70% 留白，把大圆角 prompt 输入框当成主角。",
      "palette": [
        {
          "hex": "#FFFFFF",
          "role": "surface",
          "label": "Paper White"
        },
        {
          "hex": "#000000",
          "role": "ink",
          "label": "Ink Black"
        },
        {
          "hex": "#E6FFFF",
          "role": "soft",
          "label": "Mint Wash"
        },
        {
          "hex": "#BDFB8C",
          "role": "highlight",
          "label": "Voyager Lime"
        },
        {
          "hex": "#F5F5F5",
          "role": "field",
          "label": "Field Gray"
        },
        {
          "hex": "#7D7D7D",
          "role": "muted",
          "label": "Quiet Gray"
        }
      ],
      "type": {
        "display": "OpenAI Sans",
        "body": "OpenAI Sans",
        "fallback": "sans-serif",
        "scale_note": "无传统 H1：hero 问句约 28px/1.3；H2 24px/26.4px（500），正文 16px/24.64px，tracking -0.16px；靠字号差与留白，而非粗大标题。"
      },
      "layout": "白场超过 70%：顶部轻量导航（右端灰胶囊 Talk to us 与黑胶囊 Try ChatGPT）；中央 28px “What can I help with?” → 约 760px 宽 1px 细边大圆角输入框（placeholder + 右下圆形 ↑）→ 5 枚灰色描边建议胶囊；下半接 “OpenAI Voyager” 编辑卡（细线绿色网格 + 点阵生成图）。",
      "motion": "meta 显示 placeholder 在轮换多条建议（Plan a surf trip… / India stock market today）；输入框聚焦有细描边 / 浅阴影；Voyager 是静态细线网格；没有夸张滚动动画。",
      "signatures": [
        "把 prompt 输入框当 hero：白底约 760px 宽 + 大圆角 + 右下圆形 ↑",
        "5 枚 1px 描边建议胶囊，14px 灰字，替代功能卖点列表",
        "70%+ 纯白负空间，标题只有 28px，不用巨型 H1",
        "黑胶囊 Try ChatGPT 与灰胶囊 Talk to us 双层次 CTA",
        "下方 “OpenAI Voyager” 编辑卡用线网格 + 荧绿点阵提供唯一彩色"
      ],
      "keywords": [
        "输入框首屏",
        "大留白",
        "建议胶囊",
        "OpenAI Sans",
        "线网格",
        "编辑卡片"
      ],
      "when_to_use": [
        "AI 助手 / 搜索 / 对话入口产品首页",
        "想突出“直接开始”而不是功能列表",
        "需要极简、克制、编辑感的科技品牌",
        "内容型资源入口多的站点"
      ],
      "avoid": [
        "需要强营销大图的发布页",
        "没留白预算的密集页面",
        "再加渐变 / 插画会东施效颦"
      ],
      "prompt": "WEB-15 留白问答场：70% 白场悬浮大圆角 prompt 输入框、5 枚细描边建议胶囊、下部细线网格荧绿插画卡；禁止大标题、彩色渐变或喧宾夺主的实心按钮。",
      "source_credit": "Screenshot captured from https://openai.com/ on 2026-12-25; all trademarks and content belong to OpenAI. Used for design research only.",
      "confidence": "high",
      "notes": "2026-12-25 09:35 UTC，英文；桌面 1440×900、移动 780×1688；无桌面 cookie 弹窗（移动端底部有 “We use cookies” 白底弹层，三枚灰按钮）。desktop_full 6238px 中许多编辑卡 lazy-load 为灰块；heroCandidates 显示 placeholder 轮换。页面无语义 h1。",
      "components": [
        "field",
        "command",
        "badge",
        "dropzone",
        "button",
        "card"
      ],
      "component_note": "留白里的大圆角Prompt输入框，配建议胶囊与附件上传",
      "images": {
        "cover": "assets/menu/covers/WEB-15.jpg",
        "mobile": "assets/menu/mobile/WEB-15.jpg",
        "strip": "assets/menu/strips/WEB-15.svg"
      }
    },
    {
      "id": "WEB-16",
      "section": "web",
      "slug": "anthropic",
      "name": "Ivory Serif Dispatch",
      "name_zh": "象牙衬线报",
      "company": "Anthropic",
      "source_type": "official",
      "source_url": "https://www.anthropic.com/",
      "summary": "象牙纸底上大字衬线，黑色大图卡压住版心。",
      "palette": [
        {
          "hex": "#FAF9F5",
          "role": "surface",
          "label": "Ivory Paper"
        },
        {
          "hex": "#141413",
          "role": "ink",
          "label": "Soft Black Ink"
        },
        {
          "hex": "#060606",
          "role": "hero-surface",
          "label": "Hero Black"
        },
        {
          "hex": "#F5F5ED",
          "role": "card",
          "label": "Card Sand"
        },
        {
          "hex": "#FFFFFF",
          "role": "highlight",
          "label": "Pure White"
        },
        {
          "hex": "#A6A6A5",
          "role": "muted",
          "label": "Warm Gray"
        }
      ],
      "type": {
        "display": "anthropicSerif",
        "body": "anthropicSans",
        "fallback": "serif / sans-serif",
        "scale_note": "H1 40.78px/50.98px，400，tracking -0.41px；移动 25px/32.5px。首句用粗无衬线断句，后文转衬线；正文 anthropicSans 16–18px。"
      },
      "layout": "象牙底 + 顶部胶囊描边导航（中置 ANTHROPIC 字标）；通栏 3 行 40.8px 衬线宣言靠左；下方接 通栏（左右 72px 边距）#060606 黑色大图卡（8px 圆角），居中白衬线 “Claude Opus 5.6 and Sonnet 5.6”，底缘露出地球 / 太空弧线照片；再下为 3 张米色公告卡与 4 张古典拼贴研究卡。",
      "motion": "hero 黑卡右下有暂停按钮 → 可自动切换的 hero 轮播；卡片 hover 只轻微提亮；整体静态、编辑式。",
      "signatures": [
        "暖象牙 #FAF9F5 底 + #141413 软黑，全页无冷色",
        "40.8px anthropicSerif 衬线宣言，首句粗无衬线断句",
        "黑色通栏大图卡 + 白色衬线居中标题，8px 小圆角",
        "顶部 pill 描边导航 + 中央字标的非对称品牌头",
        "公告 / 研究卡用米色 #F5F5ED 卡面 + 古典拼贴插画"
      ],
      "keywords": [
        "象牙底",
        "衬线标题",
        "黑色大图卡",
        "胶囊导航",
        "古典拼贴",
        "研究机构"
      ],
      "when_to_use": [
        "研究机构 / 知识型品牌",
        "AI 安全与政策传播",
        "长文 + 产品并重的官网",
        "要用 editorial 气质区分于科技模板时"
      ],
      "avoid": [
        "高饱和消费 / 游戏娱乐品牌",
        "用无衬线替换衬线会失去一半气质",
        "不要加冷蓝渐变、玻璃拟态"
      ],
      "prompt": "WEB-16 象牙衬线报：暖象牙底 + 40px 衬线宣言、描边胶囊导航、通栏黑底大图卡托白色衬线标题；禁止蓝白科技渐变或把标题换成粗黑无衬线。",
      "source_credit": "Screenshot captured from https://www.anthropic.com/ on 2026-12-25; all trademarks and content belong to Anthropic. Used for design research only.",
      "confidence": "high",
      "notes": "2026-12-25 09:15 UTC，英文；桌面 1440×900、整页 1440×3288、移动 780×1688；无 cookie 弹窗。移动端 logo 换成 “A\\” 字标，标题 25px 排 7 行。",
      "components": [
        "card",
        "summary",
        "badge",
        "button",
        "timeline"
      ],
      "component_note": "黑通栏图卡配三张米色摘要卡，衬线标题加徽标时间线",
      "images": {
        "cover": "assets/menu/covers/WEB-16.jpg",
        "mobile": "assets/menu/mobile/WEB-16.jpg",
        "strip": "assets/menu/strips/WEB-16.svg"
      }
    },
    {
      "id": "WEB-17",
      "section": "web",
      "slug": "microsoft",
      "name": "Mosaic Product Stage",
      "name_zh": "四色产品橱窗",
      "company": "Microsoft",
      "source_type": "official",
      "source_url": "https://www.microsoft.com/zh-cn",
      "summary": "淡紫渐变里的 45/55 分栏，Surface 渲染配中文大标题。",
      "palette": [
        {
          "hex": "#FFFFFF",
          "role": "surface",
          "label": "Page White"
        },
        {
          "hex": "#0E1726",
          "role": "ink",
          "label": "Midnight Ink"
        },
        {
          "hex": "#F5EDEB",
          "role": "soft",
          "label": "Lilac Mist"
        },
        {
          "hex": "#882A8B",
          "role": "promo",
          "label": "Promo Plum"
        },
        {
          "hex": "#0079D6",
          "role": "accent",
          "label": "Surface Blue"
        },
        {
          "hex": "#8878B6",
          "role": "lavender",
          "label": "Lavender Haze"
        }
      ],
      "type": {
        "display": "Segoe UI Variable Display",
        "body": "Segoe UI Variable Text",
        "fallback": "\"Segoe UI\", Helvetica, Arial, sans-serif",
        "scale_note": "H1 48px/56px，500，tracking -1.2px（meta 抓到 “Surface Laptop 低至5折”，截图是另一张 “Surface Pro 低至6.7折”）；导航 / icon 说明 13–14px；按钮 16px。"
      },
      "layout": "白底 + 顶部四色方格 logo 导航；全宽 #882A8B 公告条；hero 左右分栏：左 ~44% 紫 Surface 产品渲染，右 48px 中文标题 + 紫色标签 + 4px 圆角 #0079D6 小按钮；背景淡紫 → 暖白柔焦渐变。其下白带横排 6 个线描 icon + 下划线快捷链接，再有轮播箭头与 dash 指示器。",
      "motion": "首屏是自动轮播（圆形左右箭头、中间 dash + 暂停按钮）；meta 与截图分别抓到 Surface Laptop / Surface Pro 两张文案；产品渲染静止，只有整张 slide 切换。",
      "signatures": [
        "45 / 55 左右分栏：左产品渲染、右文案，不做居中对称",
        "四色 Microsoft 方格 logo（红绿蓝黄）是唯一纯色记号",
        "#0079D6 小面积小圆角按钮（4px），不做胶囊",
        "淡紫 #F5EDEB → 暖白柔焦渐变 + 紫色标签 chip",
        "6 个等距线描 icon + 下划线文字的快捷白带"
      ],
      "keywords": [
        "左右分栏",
        "产品渲染",
        "淡紫渐变",
        "四色方格",
        "线描图标",
        "轮播"
      ],
      "when_to_use": [
        "硬件 / 生产力产品促销 hero",
        "需要陈列真实产品渲染的企业官网",
        "大型导航 + 多入口的首页",
        "中文市场节点大促"
      ],
      "avoid": [
        "极简创作者 / 艺术机构站点",
        "别只写“蓝色科技感”，会丢掉紫灰渐变与四色 logo",
        "一屏塞太多入口会稀释主 CTA"
      ],
      "prompt": "WEB-17 四色产品橱窗：淡紫暖白渐变上 45/55 分栏放产品渲染与 48px 中文标题、#0079D6 小按钮、紫公告条；禁止蓝白科技模板或大胶囊按钮。",
      "source_credit": "Screenshot captured from https://www.microsoft.com/zh-cn on 2026-12-25; all trademarks and content belong to Microsoft Corporation. Used for design research only.",
      "confidence": "medium",
      "notes": "2026-12-25 11:14 UTC 抓取到 zh-CN 首页；桌面 1440×900 + 移动 780×1688，无 desktop_full（整页抓取失败）。轮播随机：meta h1 为 “Surface Laptop 低至5折”，截图是 “Surface Pro 低至6.7折”；含 “双旦焕新” 紫色公告条；控制台 1 条 querySelectorAllDeep 报错。",
      "components": [
        "carousel",
        "card",
        "badge",
        "button",
        "popover"
      ],
      "component_note": "45/55分栏产品卡配轮播箭头，紫标签与小按钮驱动",
      "images": {
        "cover": "assets/menu/covers/WEB-17.jpg",
        "mobile": "assets/menu/mobile/WEB-17.jpg",
        "strip": "assets/menu/strips/WEB-17.svg"
      }
    },
    {
      "id": "WEB-18",
      "section": "web",
      "slug": "ibm",
      "name": "Plex Quantum Editorial",
      "name_zh": "量子编辑部",
      "company": "IBM",
      "source_type": "official",
      "source_url": "https://www.ibm.com/us-en",
      "summary": "IBM Plex 轻字重靛蓝标题，左文、中图、右新闻三栏。",
      "palette": [
        {
          "hex": "#FFFFFF",
          "role": "surface",
          "label": "Paper White"
        },
        {
          "hex": "#161616",
          "role": "ink",
          "label": "Plex Black"
        },
        {
          "hex": "#0F62FE",
          "role": "accent",
          "label": "IBM Blue"
        },
        {
          "hex": "#0C1840",
          "role": "deep",
          "label": "Quantum Navy"
        },
        {
          "hex": "#2E3681",
          "role": "display",
          "label": "Indigo Display (dimmed capture)"
        },
        {
          "hex": "#D1D1D2",
          "role": "line",
          "label": "Card Hairline"
        }
      ],
      "type": {
        "display": "IBM Plex Sans",
        "body": "IBM Plex Sans",
        "fallback": "\"Helvetica Neue\", Arial, sans-serif",
        "scale_note": "H1 53.65px/62.77px，字重 300，tracking normal；移动 32.8px/41px。轻字重是标志；说明 18px，卡片标题 18–20px。"
      },
      "layout": "顶部 utility bar + 主导航 + 蓝色促销条；首屏三栏：左侧约 35% 的靛蓝 300 字重标题 + 说明 + 一个实心深蓝按钮 / 一个描边按钮，中间约 47% 的深海军蓝量子计算机特写，右窄栏 “Latest News” 列表与 1 2 3 4 数字分页；下方 “Recommended for you” 四卡与多组 1px 边框等宽卡片。",
      "motion": "静态为主：最新新闻轮播（数字分页 1 2 3 4）、图中 30s 圆环刻度、右下蓝色圆形聊天按钮；区域弹窗是遮罩层。没有位移或发光动效。",
      "signatures": [
        "IBM Plex Sans 300 字重 + 53.65px 大字号靛蓝标题",
        "左文 / 中图 / 右新闻的三栏偏置（约 35 / 47 / 12），方角无圆角",
        "深海军蓝 #0C1840 量子计算机特写作为中心视觉",
        "1px 细线等宽卡片四列，角上只有 ↗ 箭头",
        "#0F62FE IBM Blue 只用于按钮 / 链接 / 确认按钮"
      ],
      "keywords": [
        "IBM Plex 细体",
        "三栏网格",
        "方角卡片",
        "海军蓝大图",
        "新闻侧栏",
        "靛蓝标题"
      ],
      "when_to_use": [
        "深度科技 / 企业研究机构",
        "To B 解决方案与咨询门户",
        "资讯、报告、活动、产品并存的超级官网",
        "强调可信与工程感的页面"
      ],
      "avoid": [
        "轻松消费 / 娱乐主题",
        "把 300 字重标题加粗成粗黑（灵魂没了）",
        "乱加圆角、阴影、发光蓝"
      ],
      "prompt": "WEB-18 量子编辑部：IBM Plex Sans 300 的 54px 靛蓝标题、左中右三栏 + 深海军蓝量子图、1px 方角细线卡片；禁止粗黑标题、大圆角或科技渐变海报。",
      "source_credit": "Screenshot captured from https://www.ibm.com/us-en on 2026-12-25; all trademarks and content belong to IBM. Used for design research only.",
      "confidence": "medium",
      "notes": "2026-12-25 10:03 UTC，英文 us-en；桌面 1440×900、整页 1440×4534、移动 780×1688。首屏中央覆盖 “美国（英语）” 地区切换弹窗（白底，取消 / 确认），整屏被约 55% 黑遮罩压暗——靛蓝 #2E3681 是压暗实测，原色待复核；#0F62FE 取自未遮罩的确认按钮。meta h1 color 为 rgb(22,22,22)，截图是靛蓝渐变，取色以图为准。",
      "components": [
        "card",
        "button",
        "table",
        "badge",
        "carousel"
      ],
      "component_note": "方角细线卡片配双按钮，右栏新闻表格与推荐轮播",
      "images": {
        "cover": "assets/menu/covers/WEB-18.jpg",
        "mobile": "assets/menu/mobile/WEB-18.jpg",
        "strip": "assets/menu/strips/WEB-18.svg"
      }
    },
    {
      "id": "WEB-19",
      "section": "web",
      "slug": "google-design",
      "name": "Nocturne Type Index",
      "name_zh": "暗夜字体索引",
      "company": "Google",
      "source_type": "official",
      "source_url": "https://design.google/",
      "summary": "深棕黑底配 61.7px 白色重字，右栏放一块直角视频。",
      "palette": [
        {
          "hex": "#12110C",
          "role": "surface",
          "label": "Warm Black"
        },
        {
          "hex": "#FFFFFF",
          "role": "ink",
          "label": "Pure White Ink"
        },
        {
          "hex": "#000000",
          "role": "media",
          "label": "Video Black"
        },
        {
          "hex": "#616264",
          "role": "muted",
          "label": "Cookie Gray"
        },
        {
          "hex": "#1A73E9",
          "role": "accent",
          "label": "Google Link Blue"
        },
        {
          "hex": "#E4D4A3",
          "role": "highlight",
          "label": "Editorial Cream"
        }
      ],
      "type": {
        "display": "Roboto Flex",
        "body": "Roboto",
        "fallback": "sans-serif",
        "scale_note": "Hero H2 61.67px/67.83px，800；移动 28.8px/43.2px；Recent 48.3px；正文 16–18px/24px。页面 h1 为空，主标题是 h2。"
      },
      "layout": "深棕黑 #12110C 的编辑页：顶栏细 hairline；hero 左约 45% 为 61px 粗体标题 + 18px 副题，右约 45% 为无圆角视频框（带静音 / 暂停圆钮），垂直居中；下方 “Recent” 三列错落图卡（1:1、4:3、16:9）＋ 12px 描边胶囊标签；底部白 cookie 条。",
      "motion": "hero 视频自动播放（静音 / 暂停控件可见，截图截到黑屏帧）；下接硬切图片卡片网格，hover 是下划线 + 箭头；无过渡花活。",
      "signatures": [
        "深棕黑 #12110C + Roboto Flex 800 的 61.7px 白字",
        "左文右视频的 约 45 / 45 非对称两列，视频无圆角",
        "全页 3 列错落图卡（1:1 / 4:3 / 16:9）",
        "顶栏极简：字标 + 搜索 + 汉堡，无主导航项",
        "栏目用 12px 描边胶囊标签（Spawn / UX / Policy），像目录索引"
      ],
      "keywords": [
        "暗色编辑",
        "Roboto Flex",
        "巨字",
        "视频框",
        "错落网格",
        "胶囊标签"
      ],
      "when_to_use": [
        "设计 / 文化 / 学术内容媒体",
        "文章索引与合集页",
        "品牌内容院 / 研究博客",
        "摄影与视频素材多的站点"
      ],
      "avoid": [
        "明亮轻盈的 SaaS 落地页",
        "给视频加大圆角或投影会破坏气质",
        "图片质量不够时黑底会显空"
      ],
      "prompt": "WEB-19 暗夜字体索引：深棕黑底 + 61px Roboto Flex 800 白字、左文右方无圆角视频框、错落图卡与描边胶囊标签；禁止高饱和渐变、圆角阴影和营销大字报。",
      "source_credit": "Screenshot captured from https://design.google/ on 2026-12-25; all trademarks and content belong to Google LLC. Used for design research only.",
      "confidence": "high",
      "notes": "2026-12-25 10:04 UTC，英文；桌面 1440×900、整页 1440×7854、移动 780×1688；首屏底部有白色 cookie 条（蓝色 OK, got it）。hero 视频黑屏（只截到未播放帧）；页面 h1 为空，主标题为 h2 Roboto Flex 800。",
      "components": [
        "card",
        "badge",
        "field",
        "command",
        "sortable",
        "button"
      ],
      "component_note": "深棕黑底错落图卡与描边标签，顶栏搜索弹出命令面板",
      "images": {
        "cover": "assets/menu/covers/WEB-19.jpg",
        "mobile": "assets/menu/mobile/WEB-19.jpg",
        "strip": "assets/menu/strips/WEB-19.svg"
      }
    },
    {
      "id": "WEB-20",
      "section": "web",
      "slug": "discord",
      "name": "Starfield Blurple",
      "name_zh": "星野蓝紫",
      "company": "Discord",
      "source_type": "official",
      "source_url": "https://discord.com/",
      "summary": "深靛星空里的大写标题，右侧 3D 角色群。",
      "palette": [
        {
          "hex": "#04052C",
          "role": "surface",
          "label": "Night Sky"
        },
        {
          "hex": "#FFFFFF",
          "role": "ink",
          "label": "Starlight White"
        },
        {
          "hex": "#5865F2",
          "role": "accent",
          "label": "Blurple"
        },
        {
          "hex": "#181C7C",
          "role": "indigo",
          "label": "Indigo Mid"
        },
        {
          "hex": "#2B2E93",
          "role": "violet",
          "label": "Violet Mid"
        },
        {
          "hex": "#8C8BBE",
          "role": "lavender",
          "label": "Haze Lavender"
        }
      ],
      "type": {
        "display": "ABC Ginto Discord Nord",
        "body": "GG Sans",
        "fallback": "Arial, sans-serif",
        "scale_note": "H1 56px/48px，700，tracking -0.56px（行高 < 字号）；移动 27px/24px。全大写 Ginto Nord；H2 36px/33.48px 800；正文 16–18px GG Sans。"
      },
      "layout": "满幅深靛蓝星空；顶部白色 Discord logo + 9 项导航 + 白色 Log In 胶囊；左侧三行 56px 全大写标题 + 4 行白色说明，右侧约 55% 是显示器 / 手机 / 手柄 / 3D 角色群的大型插画；下方两个并排大按钮（白实心 Download for Mac、#5865F2 的 Open Discord in your browser）。",
      "motion": "长页是星夜渐变 + 视差漂浮插画，功能块用交替左右的大圆角 32px 卡片 + 手机 UI 截图，中间夹 “CHAT ✦ HANG OUT ✦ TALK ✦ PLAY” 跑马灯；角色插画在 CTA 下聚成一群。",
      "signatures": [
        "深靛蓝星空 + 紫粉 3D 角色群，全幅无白底",
        "ABC Ginto Discord Nord 全大写 56px/48px，超紧行高",
        "白色大圆角按钮（Download）+ #5865F2 blurple 按钮",
        "交替左右的大圆角 28–32px 功能卡，插画与手机截图对半",
        "跑马灯文字条、星星与幽灵贴纸做转场"
      ],
      "keywords": [
        "星夜靛蓝",
        "3D 角色",
        "全大写",
        "紧行高",
        "blurple",
        "跑马灯"
      ],
      "when_to_use": [
        "游戏 / 社区 / 年轻向产品",
        "有角色 IP 或 3D 插画资产",
        "需要热闹长页 + 大量功能叙事",
        "活动 / 赛事落地页"
      ],
      "avoid": [
        "严肃 B2B / 金融 / 医疗",
        "别用扁平图标替代 3D 角色群",
        "星空 + 粉紫容易变“赛博夜店”，要保留留白"
      ],
      "prompt": "WEB-20 星野蓝紫：深靛星空 + 全大写 56px Ginto 标题、右侧 3D 角色群插画、白色与 #5865F2 双大按钮；禁止扁平图标替代 3D 角色或蓝紫霓虹光。",
      "source_credit": "Screenshot captured from https://discord.com/ on 2026-12-25; all trademarks and content belong to Discord Inc. Used for design research only.",
      "confidence": "high",
      "notes": "2026-12-25 10:05 UTC，英文；桌面 1440×900、整页 1440×7870、移动 780×1688；无 cookie 弹窗；桌面 hero H1 56px、移动 27px；导航 9 项。",
      "components": [
        "button",
        "card",
        "carousel",
        "badge",
        "number",
        "toast"
      ],
      "component_note": "深靛星空的双大按钮与角色卡，跑马灯轮播配社区数据",
      "images": {
        "cover": "assets/menu/covers/WEB-20.jpg",
        "mobile": "assets/menu/mobile/WEB-20.jpg",
        "strip": "assets/menu/strips/WEB-20.svg"
      }
    },
    {
      "id": "APP-01",
      "section": "app",
      "slug": "things3",
      "name": "Gentle Order",
      "name_zh": "温柔秩序",
      "company": "Cultured Code",
      "source_type": "official",
      "source_url": "https://culturedcode.com/things/",
      "platform": "iOS / iPadOS / macOS / watchOS / visionOS",
      "summary": "冷蓝灰纸面、白底三栏清单、彩色分组小图标。",
      "palette": [
        {
          "hex": "#F2F5F7",
          "role": "surface",
          "label": "Cool Mist"
        },
        {
          "hex": "#FFFFFF",
          "role": "surface-2",
          "label": "Card White"
        },
        {
          "hex": "#303336",
          "role": "ink",
          "label": "Graphite"
        },
        {
          "hex": "#3D91F4",
          "role": "accent",
          "label": "Things Blue"
        },
        {
          "hex": "#F01850",
          "role": "highlight",
          "label": "Badge Pink"
        },
        {
          "hex": "#F0D038",
          "role": "accent-2",
          "label": "Star Yellow"
        }
      ],
      "type": {
        "display": "ui-sans-serif / -apple-system（SF Pro 系统字）",
        "body": "ui-sans-serif / -apple-system（SF Pro 系统字）",
        "fallback": "-apple-system, BlinkMacSystemFont, system-ui, sans-serif",
        "scale_note": "官网 section 标题 36px/700，正文 17-19px；App 内回到系统字号（约 15-17px），项目标题略大，无装饰字体"
      },
      "layout": "冷蓝灰底的居中图标式 hero；产品图是 Mac 三栏窗口（侧栏 / 项目 / 任务）+ iPhone 单列清单 + iPad + Watch 圆环，叠放在白色衬底上。",
      "motion": "静态截图不显动静；官网文案强调 smoothly 的勾选与拖拽排序，App 气质为系统级轻动效（勾选圈、下划线式拖动排序、蓝色 FAB 弹出新建）。",
      "signatures": [
        "侧栏用蓝 / 黄 / 红 / 绿 / 棕五彩小图标区隔 Inbox、Today、Upcoming、Anytime、Someday、Logbook",
        "任务行 = 细描边圆形勾选框 + 单行标题 + 灰色角标；行距松，每行只放一件事",
        "项目分组标题用蓝色小字与细分隔线，右上角三点菜单弱化编辑入口",
        "iPhone 右下角唯一的蓝色圆形 FAB，主操作醒目；Today 用黄色星标",
        "冷蓝灰纸面 + 纯白内容面板的低对比层级，正文只用 #303336 深灰"
      ],
      "keywords": [
        "冷蓝灰",
        "白卡片",
        "三栏清单",
        "彩色分组图标",
        "原生 iOS",
        "轻动效",
        "中等密度",
        "秩序感"
      ],
      "when_to_use": [
        "待办 / 项目 / 任务管理类 iOS 原生工具",
        "列表密度中等、需要清晰分组与层级的效率 App",
        "Apple 全家桶产品的官网页，用多设备 mockup 讲生态",
        "需要冷、静、可信气质的 B2C 效率产品"
      ],
      "avoid": [
        "高密度数据后台 / 监控台：节奏偏慢，承载不了太多列",
        "霓虹、暗黑重金属或潮流品牌：冷蓝灰太克制",
        "需要大量彩色标签的 Kanban 看板；分组体系很小巧",
        "把官网大留白直接照搬到 App 界面；产品本身是中等密度"
      ],
      "prompt": "APP-01 温柔秩序：冷蓝灰纸面、白底三栏清单、彩色分组小图标加圆形勾选；禁用高饱和糖果渐变。",
      "source_credit": "Screenshot captured from https://culturedcode.com/things/ on 2026-12-25; all trademarks and content belong to Cultured Code. Used for design research only.",
      "confidence": "high",
      "notes": "2026-12-25 抓取英文官网。首屏是 Things 图标 + 一句话 slogan 的品牌海报，产品界面在 desktop_full 中段（Mac 三栏 / iPhone / iPad / Apple Watch 蓝色进度环）；Apple Watch 截图是深色背景。无 cookie 弹窗；页面下方是评语墙与 2026 App Store Awards Winner 标记。",
      "components": [
        "sortable",
        "field",
        "badge",
        "popover",
        "toast",
        "button"
      ],
      "component_note": "三栏待办靠可排序清单、分组徽标与快捷新增演示",
      "scene": "task-list",
      "slots": [
        {
          "id": "today.list",
          "family": "sortable",
          "label": "今日任务清单",
          "default": "handle"
        },
        {
          "id": "today.add",
          "family": "field",
          "label": "快速新增输入",
          "default": "boxed"
        },
        {
          "id": "task.menu",
          "family": "popover",
          "label": "任务行菜单",
          "default": "menu"
        },
        {
          "id": "add.toast",
          "family": "toast",
          "label": "添加后消息",
          "default": "action"
        }
      ],
      "defaults": {
        "today.list": "handle",
        "today.add": "boxed",
        "task.menu": "menu",
        "add.toast": "action"
      },
      "images": {
        "cover": "assets/menu/covers/APP-01.jpg",
        "mobile": "assets/menu/mobile/APP-01.jpg",
        "strip": "assets/menu/strips/APP-01.svg"
      }
    },
    {
      "id": "APP-02",
      "section": "app",
      "slug": "flighty",
      "name": "Flight Signal",
      "name_zh": "航班信号",
      "company": "Flighty",
      "source_type": "official",
      "source_url": "https://flighty.com/",
      "platform": "iOS / iPadOS / macOS / Apple Watch / visionOS（官网 meta 未逐一点名，待核实）",
      "summary": "白底粗黑大标题、悬浮通知卡、纯黑 feature 与信号黄。",
      "palette": [
        {
          "hex": "#FFFFFF",
          "role": "surface",
          "label": "Clear White"
        },
        {
          "hex": "#000000",
          "role": "ink",
          "label": "Ramp Black"
        },
        {
          "hex": "#0B1A44",
          "role": "surface-dark",
          "label": "Passport Navy"
        },
        {
          "hex": "#F6BD07",
          "role": "accent",
          "label": "Signal Yellow"
        },
        {
          "hex": "#269CD9",
          "role": "accent-2",
          "label": "Map Blue"
        },
        {
          "hex": "#CEE7BF",
          "role": "tint",
          "label": "Runway Mint"
        }
      ],
      "type": {
        "display": "system-ui / SF Pro Display",
        "body": "system-ui / SF Pro Text",
        "fallback": "-apple-system, system-ui, sans-serif",
        "scale_note": "官网 H1 65px/700、字距 -1px，H2 56px/700；App 内航班号 / 登机口 / 时间用大号粗数字，标签是 11-13px 小字"
      },
      "layout": "白底居中大标题 + 手机握持实拍 + 左右悬浮通知卡 + 底部黑色胶囊 tab；随后切到纯黑 feature 长区：媒体 logo 墙、超大白色标题、2-3 列圆角深色卡片、紫色 Passport 数据卡、机场看板。",
      "motion": "以实时更新为叙事：通知卡悬浮错位，登机口 / 延误状态用红黄绿小胶囊提示；分段胶囊的选中项用亮黄指示当前阶段。",
      "signatures": [
        "白底超大紧凑黑体标题 + 灰色副文，信息层级像登机牌",
        "iPhone 两侧悬浮票务通知卡（错位、圆角、轻阴影）表达实时提醒",
        "feature 区切纯黑底，深色卡片里用黄 / 绿 / 红信号色标注登机口、ETA 与延误",
        "黑色软胶囊分段导航 Preflight / At the airport / After landing / Download，选中项亮黄",
        "Passport 区用紫罗兰深底 + 表格线框与时刻牌式大数字"
      ],
      "keywords": [
        "粗黑标题",
        "实时通知卡",
        "深色 feature",
        "信号黄",
        "登机牌",
        "原生 iOS",
        "高对比",
        "航空仪表"
      ],
      "when_to_use": [
        "航班 / 行程 / 实时提醒类工具",
        "需要强调信息可信、更新快的产品",
        "深色数据卡片 + 高对比信号色的仪表盘",
        "iOS 原生旅游 App 的官网首屏"
      ],
      "avoid": [
        "睡眠、冥想等需要柔和的品类",
        "大段文案阅读页：粗黑大标题压迫感强",
        "想用大量品牌色铺满的作品；这里几乎只有黑白 + 一个黄",
        "弱化状态差异的界面：它依赖颜色传达延误 / 正常"
      ],
      "prompt": "APP-02 航班信号：白底粗黑大标题、悬浮通知卡、纯黑分段深色卡；黄色只做状态信号，忌柔粉治愈风。",
      "source_credit": "Screenshot captured from https://flighty.com/ on 2026-12-25; all trademarks and content belong to Flighty. Used for design research only.",
      "confidence": "high",
      "notes": "2026-12-25 英文官网（www.flighty.com 跳转到 flighty.com）。桌面与手机首屏都有 Cookie Settings 弹窗（右下 / 遮挡下半屏），hero 仍可读。desktop_full 含纯黑 feature 区、Passport 紫色数据卡、机场看板与评论墙；产品界面以 iPhone 实拍 + 官方截图呈现。",
      "components": [
        "number",
        "badge",
        "table",
        "toast",
        "field",
        "button"
      ],
      "component_note": "登机口大数字、状态徽标与航班看板表，配实时提醒",
      "images": {
        "cover": "assets/menu/covers/APP-02.jpg",
        "mobile": "assets/menu/mobile/APP-02.jpg",
        "strip": "assets/menu/strips/APP-02.svg"
      }
    },
    {
      "id": "APP-03",
      "section": "app",
      "slug": "overcast",
      "name": "Orange Pod",
      "name_zh": "播客橙调",
      "company": "Overcast",
      "source_type": "official_app_store",
      "source_url": "https://apps.apple.com/us/app/overcast-podcast-app/id888422857",
      "platform": "iOS（iPhone / iPad）",
      "summary": "白底浅灰收听卡、彩色 Playlist 圆环；橙色只点图标与进度。",
      "palette": [
        {
          "hex": "#FFFFFF",
          "role": "surface",
          "label": "Clean White"
        },
        {
          "hex": "#1C1C1E",
          "role": "ink",
          "label": "Carbon"
        },
        {
          "hex": "#FD990F",
          "role": "accent",
          "label": "Overcast Orange"
        },
        {
          "hex": "#F2F2F7",
          "role": "surface-2",
          "label": "System Gray 6"
        },
        {
          "hex": "#8E8E93",
          "role": "muted",
          "label": "System Gray"
        },
        {
          "hex": "#AF53DE",
          "role": "accent-2",
          "label": "Playlist Purple"
        }
      ],
      "type": {
        "display": "SF Pro Display（iOS 系统字）",
        "body": "SF Pro Text（iOS 系统字）",
        "fallback": "-apple-system, BlinkMacSystemFont, system-ui, sans-serif",
        "scale_note": "App Store 截图 1242×2208：顶栏标题约 52px、区块标题约 50px、列表标题约 38px、辅助说明 28–30px（截图像素）；标题粗，辅助字用灰，层级靠字号与灰度。"
      },
      "layout": "iPhone 首屏：顶栏 gear / 居中 Overcast / 搜索；顶部 2×2 收听进度卡（大封面 + 状态 + 截断标题），随后四枚彩色 Playlist 圆环（All Episodes / Car / Most Recent / Queue）→ Podcasts 列表。iPad 版把信息拆成多列：列表、播放列表与队列并排。",
      "motion": "App Store 截图为静态，未核实动效。可推断分段控件、播放进度环与列表的轻量状态变化；不要当作动效证据。",
      "signatures": [
        "白底系统灰卡：2×2 收听进度卡各带大封面、PAUSED / 剩余时间状态和一行截断标题。",
        "四枚 Playlist 圆环是主要色彩：橙、紫、蓝、绿分别绑定 All Episodes / Car / Most Recent / Queue。",
        "橙色只出现在 gear、搜索图标、All Episodes 环线和进度中；没有大面积橙色块。",
        "列表像 iOS 分组设置：方形封面 + 两行文字 + 右侧 chevron，靠细分隔线与留白分层。",
        "iPad 多列：收听卡、播放列表图标和队列网格并排，同一套白底与颜色语义。"
      ],
      "keywords": [
        "播客",
        "橙色点睛",
        "彩色圆环",
        "白底列表",
        "iOS 原生",
        "封面卡片",
        "大圆角"
      ],
      "when_to_use": [
        "播客、音频、收藏库类 App 的首页或列表页",
        "想用彩色圆环做功能分类、正文保持系统灰白的 iOS 界面",
        "需要把手机端模式扩展到 iPad 多列的资料库"
      ],
      "avoid": [
        "不要大面积铺橙；截图里的橙只在图标、进度与选中态",
        "四色圆环必须绑定功能，否则只是装饰噪声",
        "不适合信息密集的仪表盘或强沉浸深色播放器"
      ],
      "prompt": "APP-03 播客橙调：白底浅灰收听卡、彩色 Playlist 圆环、大封面列表；橙色只点图标与进度，忌大面积铺橙。",
      "source_credit": "Official Overcast Podcast App iOS App Store screenshots (US), fetched 2026-12-25 via the iTunes lookup API; all trademarks belong to Overcast Radio, LLC. Used for design research only.",
      "confidence": "medium",
      "notes": "2026-12-25：官网 overcast.fm 未能连接；改从美区 App Store 官方 listing 取得 iPhone（1242×2208）与 iPad（2048×1535）截图。无实时网页与录屏，动效未验证；原推广素材右侧文字有裁切。",
      "components": [
        "carousel",
        "card",
        "badge",
        "sortable",
        "field",
        "button"
      ],
      "component_note": "收听进度卡横滑，彩色分类徽标与可排序播放队列",
      "images": {
        "cover": "assets/menu/covers/APP-03.jpg",
        "mobile": "assets/menu/mobile/APP-03.jpg",
        "strip": "assets/menu/strips/APP-03.svg"
      }
    },
    {
      "id": "APP-04",
      "section": "app",
      "slug": "bear",
      "name": "Cozy Markdown",
      "name_zh": "暖意书写",
      "company": "Shiny Frog",
      "source_type": "official",
      "source_url": "https://bear.app/",
      "platform": "iOS / iPadOS / macOS / Web",
      "summary": "白底青色手绘下划线、深色侧栏、紫青大色块。",
      "palette": [
        {
          "hex": "#FFFFFF",
          "role": "surface",
          "label": "Paper White"
        },
        {
          "hex": "#2E3235",
          "role": "ink",
          "label": "Bear Slate"
        },
        {
          "hex": "#9CD4E4",
          "role": "accent",
          "label": "Aqua Marker"
        },
        {
          "hex": "#E08C44",
          "role": "accent-2",
          "label": "Callout Orange"
        },
        {
          "hex": "#A585AA",
          "role": "accent-3",
          "label": "Berry Blob"
        },
        {
          "hex": "#F0C860",
          "role": "accent-4",
          "label": "Butter Blob"
        }
      ],
      "type": {
        "display": "Bear Sans Headline",
        "body": "Bear Sans",
        "fallback": "system-ui, -apple-system, sans-serif",
        "scale_note": "官网 H1 51.2px/400、H2 30px；编辑器的标题 / 正文回到系统无衬线，代码块用等宽字体"
      },
      "layout": "白底居中大标题 + 平台 tab + App Store 徽章；主视觉是深色侧栏的三栏 Mac 窗口。中段用紫 / 青 / 绿 / 黄的大有机色块交错左右托住 App 截图，收尾是双列特性卡与价格卡。",
      "motion": "以滚动时大色块慢慢露出、平台 tab 下青色手绘线切换为主；App 内即写即渲染、聚焦模式与主题换肤（截图未验证动画）。",
      "signatures": [
        "白底大标题里给关键词加青色手绘下划线（#9CD4E4）",
        "Mac 三栏：深色 #2E3235 侧栏（Notes / Untagged / Todo / Today…）+ 笔记列表卡 + 大留白编辑器",
        "编辑器内联 Markdown：#hobby/3D printing# 浅灰标签胶囊 + 橙色左边框的 Callout 块",
        "整页用 #A585AA / #9CD4E4 / #F0C860 大有机色块托住 App 截图，左右交替",
        "平台切换 tab（Mac / iPhone / iPad / Web NEW）与黑白 Mac App Store 徽章"
      ],
      "keywords": [
        "有机色块",
        "青色下划线",
        "三栏笔记",
        "Markdown",
        "暖白",
        "熊系治愈",
        "主题皮肤",
        "松弛密度"
      ],
      "when_to_use": [
        "笔记、写作、Markdown 工具",
        "需要温度感的 Mac / iOS 效率 App",
        "主题化 / 自定义肤色的编辑器产品",
        "长页内容需要大色块破单调"
      ],
      "avoid": [
        "冷峻的开发者工具或高密度数据后台",
        "品牌必须严格单色的 B 端企业产品",
        "只用小圆角的精密仪表风格；Bear 的形是软的"
      ],
      "prompt": "APP-04 暖意书写：白底大标题配青色手绘下划线、深色三栏笔记窗、紫青大色块；忌把侧栏做成纯白。",
      "source_credit": "Screenshot captured from https://bear.app/ on 2026-12-25; all trademarks and content belong to Shiny Frog. Used for design research only.",
      "confidence": "high",
      "notes": "2026-12-25 英文官网。首屏能看到 Mac 窗口：深色侧栏、笔记列表、编辑器 Callout / 表格式 Markdown；desktop_full 还有主题色、涂鸦、Web 版与价格卡。无 cookie 弹窗。",
      "components": [
        "field",
        "badge",
        "popover",
        "card",
        "command",
        "button"
      ],
      "component_note": "Markdown 编辑器配标签胶囊、主题浮层与 ⌘K 搜索",
      "images": {
        "cover": "assets/menu/covers/APP-04.jpg",
        "mobile": "assets/menu/mobile/APP-04.jpg",
        "strip": "assets/menu/strips/APP-04.svg"
      }
    },
    {
      "id": "APP-05",
      "section": "app",
      "slug": "headspace",
      "name": "Playful Calm",
      "name_zh": "暖心乐园",
      "company": "Headspace",
      "source_type": "official",
      "source_url": "https://www.headspace.com/",
      "platform": "iOS / Android / Web",
      "summary": "暖米色圆角卡、黄色通栏、橙色角色与四列彩卡。",
      "palette": [
        {
          "hex": "#F9F4F1",
          "role": "surface",
          "label": "Warm Sand"
        },
        {
          "hex": "#282828",
          "role": "ink",
          "label": "Soft Black"
        },
        {
          "hex": "#FECE00",
          "role": "accent",
          "label": "Sunburst Yellow"
        },
        {
          "hex": "#0161EC",
          "role": "accent-2",
          "label": "Headspace Blue"
        },
        {
          "hex": "#F68E3E",
          "role": "accent-3",
          "label": "Tangerine"
        },
        {
          "hex": "#8345A6",
          "role": "accent-4",
          "label": "Plum Night"
        }
      ],
      "type": {
        "display": "Headspace Apercu",
        "body": "Headspace Apercu",
        "fallback": "sans-serif, system-ui",
        "scale_note": "官网 H2 52px/700（手机 36px）；标题与按钮都是圆润几何无衬线、字重厚，正文 18-20px"
      },
      "layout": "白底 + #FECE00 通栏促销条；双暖米色大圆角 hero 卡（左 App、右 therapy），下接问题分类胶囊、粉色 Feel-good library、彩底卡片图书馆与蓝色云朵大 CTA。",
      "motion": "标题词像在呼吸式切换（首屏有重影 / 模糊字），星星、云、笑脸小插画浮在卡片边；图书馆区块是带箭头的横滑 carousel。",
      "signatures": [
        "暖米色 #F9F4F1 大圆角卡片 + #FECE00 通栏促销条",
        "橙色笑脸角色（Ebb）与 3D 角色贴在卡片边缘，俏皮但柔和",
        "App 内首页是黄 / 紫 / 绿的彩色横条卡片书架：插画占上半、白字标题压在下半",
        "4 列内容卡片：高饱和渐变底 + 3D 角色 + 白色粗体标题 + 两行描述",
        "黑色实心胶囊做选中态筛选（其余浅灰底、带 emoji 图标）"
      ],
      "keywords": [
        "暖米色",
        "黄色通栏",
        "圆润插画",
        "橙色角色",
        "四列彩卡",
        "黑色胶囊",
        "冥想",
        "亲和"
      ],
      "when_to_use": [
        "冥想 / 心理健康 / 睡眠类 App",
        "需要专业但不高冷的内容产品",
        "带插画 IP 的引导页与空状态",
        "大卡片横滑的内容库首页"
      ],
      "avoid": [
        "极简奢华 / 高冷品牌；角色 IP 太亲民",
        "高密度数据后台，彩卡会抢注意力",
        "只允许黑白或纯系统化的极简页面"
      ],
      "prompt": "APP-05 暖心乐园：暖米色圆角卡、黄色通栏、橙色笑脸插画、四列彩底 3D 角色卡；忌用冷灰蓝调。",
      "source_credit": "Screenshot captured from https://www.headspace.com/ on 2026-12-25; all trademarks and content belong to Headspace, Inc. Used for design research only.",
      "confidence": "high",
      "notes": "2026-12-25 英文官网。首屏两块暖米色大圆角卡（App / 治疗），手机内是黄色 Managing Anxiety 播放卡；desktop_full 有粉色 Feel-good library 区块、彩底内容卡（橙 / 紫 / 黄 / 蓝）与 Explore our library 4 列卡墙。无 cookie 弹窗。",
      "components": [
        "carousel",
        "card",
        "badge",
        "alert",
        "button"
      ],
      "component_note": "暖色大卡横滑内容库，分类胶囊与黄色促销提示条",
      "images": {
        "cover": "assets/menu/covers/APP-05.jpg",
        "mobile": "assets/menu/mobile/APP-05.jpg",
        "strip": "assets/menu/strips/APP-05.svg"
      }
    },
    {
      "id": "APP-06",
      "section": "app",
      "slug": "calm",
      "name": "Midnight Tide",
      "name_zh": "午夜潮汐",
      "company": "Calm",
      "source_type": "official_app_store",
      "source_url": "https://apps.apple.com/us/app/calm/id571800810",
      "platform": "iOS（iPhone / iPad）",
      "summary": "天蓝柔和渐变、圆润白字与深蓝内容卡，安静治愈。",
      "palette": [
        {
          "hex": "#55A8E9",
          "role": "surface",
          "label": "Sky Blue"
        },
        {
          "hex": "#2F6895",
          "role": "surface-2",
          "label": "Deep Ocean"
        },
        {
          "hex": "#F4F7FC",
          "role": "ink",
          "label": "Cloud White"
        },
        {
          "hex": "#8C9FD9",
          "role": "accent",
          "label": "Periwinkle"
        },
        {
          "hex": "#D3B59C",
          "role": "warm",
          "label": "Sunrise Sand"
        },
        {
          "hex": "#1C1C1D",
          "role": "night",
          "label": "Night Ink"
        }
      ],
      "type": {
        "display": "圆润无衬线（App Store 海报观感；近似 SF Pro Rounded）",
        "body": "SF Pro / 系统无衬线",
        "fallback": "\"SF Pro Rounded\", \"SF Pro Display\", -apple-system, BlinkMacSystemFont, system-ui, sans-serif",
        "scale_note": "App Store 海报 1242×2208：主文案约 100px；App 内 Daily Practice 标题约 52px、正文约 28px（2× 截图量级）。海报宣传字号不是 UI 字号，不要直接复刻。"
      },
      "layout": "App Store 海报：天蓝渐变 + 白色圆润大标题；黑框 iPhone 里是深蓝 Daily Practice 面板和 2×2 渐变小卡。其他截图可见 Sleep Stories、Soundscapes、Daily Calm / Jay / Move / Trip 卡片。",
      "motion": "App Store 截图为静态，未核实动效。不要从宣传图推断转场；以项目动效规范为准。",
      "signatures": [
        "天蓝→深蓝的柔和渐变摄影底；白色大标题居中，字重中等，留白充足。",
        "App 内是深蓝面板 + 白色圆润字：Daily Practice 标题、两行说明、2×2 小卡。",
        "卡片用淡蓝、紫、暖金渐变区分 Daily Calm / Jay / Move / Trip，人物照与标题形成节奏。",
        "黑色 iPhone 边框与白色天空对比强烈，但整体亮度仍中低，适合夜间场景。",
        "圆角很大：手机、卡片、按钮都用柔和圆角语言，没有锐利分隔线。"
      ],
      "keywords": [
        "冥想",
        "天蓝渐变",
        "圆润字形",
        "深蓝面板",
        "柔和",
        "治愈",
        "2×2 卡片"
      ],
      "when_to_use": [
        "睡眠、冥想、情绪记录类产品的引导页或首页",
        "需要天蓝渐变、圆润字与安静留白的移动界面",
        "2×2 内容卡、人物主题系列入口"
      ],
      "avoid": [
        "不要把它当深色夜模式；这是明亮天蓝的日间视觉",
        "高饱和霓虹、纯黑、尖锐工业风信息面板",
        "把 App Store 海报宣传字号直接当 App 内字号"
      ],
      "prompt": "APP-06 午夜潮汐：天蓝渐变摄影底、圆润白字、深蓝 UI 面板与 2×2 渐变小卡；留白安静，忌高饱和霓虹和尖角。",
      "source_credit": "Official Calm iOS App Store screenshots (US), fetched 2026-12-25 via the iTunes lookup API; all trademarks belong to Calm.com, Inc. Used for design research only.",
      "confidence": "medium",
      "notes": "2026-12-25：calm.com 仍 HTTP 403；改从美区 App Store 官方 listing 取得 6 张 iPhone 竖图（1242×2208）与 iPad 图。结构、色彩来自 calm-4/5/6；无实时网页与录屏，动效未验证。推广图的大标题是营销字号，不应直接复刻到 App UI。",
      "components": [
        "card",
        "calendar",
        "number",
        "carousel",
        "toast",
        "button"
      ],
      "component_note": "深蓝练习卡配每日日历、连续天数与横滑睡眠故事",
      "images": {
        "cover": "assets/menu/covers/APP-06.jpg",
        "mobile": "assets/menu/mobile/APP-06.jpg",
        "strip": "assets/menu/strips/APP-06.svg"
      }
    },
    {
      "id": "APP-07",
      "section": "app",
      "slug": "dayone",
      "name": "Airy Journal",
      "name_zh": "通透日记",
      "company": "Day One (Automattic)",
      "source_type": "official",
      "source_url": "https://dayoneapp.com/",
      "platform": "iOS / iPadOS / macOS / Android / Web / Apple Watch",
      "summary": "白与单一蓝、照片日记网格、大留白。",
      "palette": [
        {
          "hex": "#FFFFFF",
          "role": "surface",
          "label": "Journal White"
        },
        {
          "hex": "#333B40",
          "role": "ink",
          "label": "Slate Ink"
        },
        {
          "hex": "#68B8F8",
          "role": "accent",
          "label": "Journal Sky"
        },
        {
          "hex": "#EBE0D7",
          "role": "warm",
          "label": "Dawn Paper"
        },
        {
          "hex": "#EEF2F3",
          "role": "muted",
          "label": "Fog Surface"
        },
        {
          "hex": "#000000",
          "role": "contrast",
          "label": "Badge Black"
        }
      ],
      "type": {
        "display": "Avenir Next",
        "body": "Avenir Next",
        "fallback": "-apple-system, BlinkMacSystemFont, system-ui, sans-serif",
        "scale_note": "H1 72px/700、字距 0.24px，H2 48px/700；行高松，正文 18-20px"
      },
      "layout": "白底大留白，居中 72px 大标题 + 一排黑色下载徽章 + 银色奖项字样；下方 iPhone 与 Mac 的 Day One 窗口叠放，中段手机 mockup 与说明左右交替，灰底页脚收束。",
      "motion": "静态为主，照片内容（日记图集）承担情绪；App 内以 List / Calendar / Media 的轻推入与日期切换为节奏。",
      "signatures": [
        "三栏 Mac：左侧彩色期刊圆点 + 中日历时间轴（每条带照片）+ 右编辑器；蓝色选中行",
        "iPhone 的 List / Calendar / Media / Map 四 tab，日期块在左、文字居中、照片缩略图在右",
        "单一强调蓝 #68B8F8 只给 logo、选中态与新增 FAB，其余是白和照片",
        "用暖橙到天蓝的晨光照片渐层做 hero 背景；大片留白 + 72px 大标题",
        "字距拉开的 DAY ONE wordmark 与蓝色书签图标"
      ],
      "keywords": [
        "通透白",
        "照片日记",
        "单一蓝",
        "留白",
        "三栏编辑",
        "Avenir Next",
        "生活感",
        "影像网格"
      ],
      "when_to_use": [
        "日记 / 相册 / 生活记录类产品",
        "要温暖但不过分甜的消费级 App",
        "以内容（照片）为王的长文 / 案例页",
        "强调隐私与长期存档的正式气质"
      ],
      "avoid": [
        "高饱和年轻化社交 App；它更像低调的笔记本",
        "以暗色为主的极客工具",
        "信息密度极高的后台"
      ],
      "prompt": "APP-07 通透日记：白底超大 Avenir 标题、单一蓝色强调、三栏照片日记网格；忌彩色渐变糖果按钮。",
      "source_credit": "Screenshot captured from https://dayoneapp.com/ on 2026-12-25; all trademarks and content belong to Automattic Inc. Used for design research only.",
      "confidence": "high",
      "notes": "2026-12-25 英文站。desktop 正常；mobile 抓取撞 Cloudflare「Confirm you are human」人机验证（403），未放入 images。首屏可见 iPhone + Mac 的 Day One 窗口；desktop_full 有 List / Calendar / Media 的手机截图、照片网格与三栏编辑器。无 cookie 弹窗。",
      "components": [
        "timeline",
        "calendar",
        "map",
        "badge",
        "dropzone",
        "button"
      ],
      "component_note": "照片日记用时间线、日历与地图回顾，拖拽补照片",
      "images": {
        "cover": "assets/menu/covers/APP-07.jpg",
        "strip": "assets/menu/strips/APP-07.svg"
      }
    },
    {
      "id": "APP-08",
      "section": "app",
      "slug": "fantastical",
      "name": "Pop Calendar",
      "name_zh": "彩色日历",
      "company": "Flexibits",
      "source_type": "official",
      "source_url": "https://flexibits.com/fantastical",
      "platform": "iOS / iPadOS / macOS / watchOS / visionOS",
      "summary": "白底红字标，四角半透明果冻方块。",
      "palette": [
        {
          "hex": "#FFFFFF",
          "role": "surface",
          "label": "Clean White"
        },
        {
          "hex": "#181818",
          "role": "ink",
          "label": "Soft Black"
        },
        {
          "hex": "#3C8CFC",
          "role": "accent",
          "label": "Action Blue"
        },
        {
          "hex": "#38C838",
          "role": "accent-2",
          "label": "Lime Block"
        },
        {
          "hex": "#FFA40D",
          "role": "accent-3",
          "label": "Amber Block"
        },
        {
          "hex": "#EA71CE",
          "role": "accent-4",
          "label": "Orchid Block"
        }
      ],
      "type": {
        "display": "Effra",
        "body": "Effra",
        "fallback": "Helvetica Neue, Arial, sans-serif",
        "scale_note": "H1 40px/500、字距 -0.64px，H2 40px/500，副文 24px；圆润人文无衬线"
      },
      "layout": "白底居中字标与价值句，四角悬浮蓝 / 绿 / 橙 / 粉半透明圆角方块；双 CTA，下方是浅灰视频封面（倾斜的黑色任务卡 + 彩色小图标）。",
      "motion": "四角色块像柔软气球轻微浮动（官网视频封面暗示）；Don't believe us? 的产品视频是主要动效载体。",
      "signatures": [
        "Fantastical 字标：黑色 Fantasti + 红色 cal 色块",
        "四角的半透明果冻感 App 图标方块（蓝 / 绿 / 橙 / 粉），带高光与投影",
        "蓝色 #3C8CFC 胶囊主按钮 + 浅灰次按钮，圆角 999",
        "白底大留白、文案居中，用 emoji 小图标做贴纸点缀",
        "倾斜的黑色日程 / 任务卡截图 + 彩色小图标做视频封面"
      ],
      "keywords": [
        "半透明果冻",
        "四色方块",
        "红字标",
        "胶囊按钮",
        "Effra",
        "日历",
        "轻快营销",
        "圆润"
      ],
      "when_to_use": [
        "日历 / 日程 / 任务类工具",
        "需要把系统工具做得轻快的消费级 App",
        "有 App 图标家族色的品牌页",
        "想用 3D 软方块 + 半透明做 hero 的页面"
      ],
      "avoid": [
        "严肃企业后台",
        "深色沉浸风",
        "需要克制的单色品牌"
      ],
      "prompt": "APP-08 彩色日历：白底红 cal 字标、四角半透明蓝绿橙粉方块、蓝色胶囊 CTA；忌灰暗表格版日历截图。",
      "source_credit": "Screenshot captured from https://flexibits.com/fantastical on 2026-12-25; all trademarks and content belong to Flexibits Inc. Used for design research only.",
      "confidence": "medium",
      "notes": "2026-12-25 英文官网。仅 desktop_hero 与 mobile_hero；desktop_full 未采到。产品界面只在 hero 底部的视频封面（倾斜黑色日程卡）里露一角，完整的日历视图未见 → confidence medium；需补采官方 App Store 截图才能确认日历 UI 的列表密度、日期栏与任务样式。",
      "components": [
        "month",
        "field",
        "popover",
        "badge",
        "calendar",
        "button"
      ],
      "component_note": "月历周览配自然语言输入、事件浮层与彩色分类",
      "images": {
        "cover": "assets/menu/covers/APP-08.jpg",
        "mobile": "assets/menu/mobile/APP-08.jpg",
        "strip": "assets/menu/strips/APP-08.svg"
      }
    },
    {
      "id": "APP-09",
      "section": "app",
      "slug": "endel",
      "name": "Monoline Night",
      "name_zh": "单线夜色",
      "company": "Endel",
      "source_type": "official",
      "source_url": "https://endel.io/",
      "platform": "iOS / Android / macOS / Apple Watch / Apple TV / Web / Amazon Alexa",
      "summary": "纯黑底、白色生成式线稿、细字重。",
      "palette": [
        {
          "hex": "#000000",
          "role": "surface",
          "label": "Void Black"
        },
        {
          "hex": "#FFFFFF",
          "role": "ink",
          "label": "Signal White"
        },
        {
          "hex": "#282827",
          "role": "surface-2",
          "label": "Graphite"
        },
        {
          "hex": "#565352",
          "role": "muted",
          "label": "Smoke"
        },
        {
          "hex": "#E57B2F",
          "role": "accent",
          "label": "Candle Ember"
        }
      ],
      "type": {
        "display": "Apercu Pro",
        "body": "Apercu Pro",
        "fallback": "Helvetica Neue, Arial, sans-serif",
        "scale_note": "H1 60px/400、字距 0.35px，H2 44px/400（细字重）；手机 36px / 28px。App 内小标签用 11-13px 全大写 + 宽字距"
      },
      "layout": "纯黑首屏，白色细体 wordmark + 一排设备（iPhone / 桌面 / Watch / Vision / 音箱）扇形排开；往下是四个模式卡、数据墙、各类设备的 2 列线稿截屏、FAQ 手风琴。",
      "motion": "波形 / 同心椭圆的生成式线稿随声音缓慢呼吸；设备屏里的线条动画是主要视觉动效。",
      "signatures": [
        "黑底白线：以等高线 / 波形 / 同心椭圆 / 网格的生成式线稿当唯一图像",
        "细字重 Apercu + 宽字距，标题约 44px 仍然很轻",
        "设备全家桶一字排开（iPhone、Mac、Apple Watch、Vision Pro、HomePod）",
        "控件是细描边圆形图标（i / ×）+ 细线方块，不用实心按钮",
        "唯一暖色只在 Candle 卡片（#E57B2F），整体近乎纯黑白"
      ],
      "keywords": [
        "纯黑",
        "线稿生成",
        "单色",
        "细字重",
        "白线",
        "沉浸",
        "科技冥想",
        "设备全家桶"
      ],
      "when_to_use": [
        "声音 / 音乐 / 专注类 App",
        "夜间、沉浸式的产品页",
        "想用代码生成图形（waveform）当主视觉",
        "多设备生态展示"
      ],
      "avoid": [
        "白天户外、亮色效率工具",
        "需要暖色亲和力的家庭 / 健康产品",
        "大段文字阅读；黑底细字易疲劳"
      ],
      "prompt": "APP-09 单线夜色：纯黑底、白色细线波形与同心椭圆、细字重宽字距标题；点缀 #E57B2F，忌彩色渐变。",
      "source_credit": "Screenshot captured from https://endel.io/ on 2026-12-25; all trademarks and content belong to Endel. Used for design research only.",
      "confidence": "high",
      "notes": "2026-12-25 英文官网。hero 是黑底设备群像（内部可读：Focus / Relax 场景界面、生成线稿、图标按钮）；desktop_full 有 Backed by neuroscience 数据墙、Endel Mobile / Watch / TV / Mac / Web 截屏和 FAQ。另见 本地抓取图：官方 App Store 宣传图，可看到 852 Hz 同心椭圆、Focus 网格线稿与 Tune Sound / Block Apps 控件。",
      "components": [
        "card",
        "number",
        "popover",
        "timeline",
        "carousel",
        "button"
      ],
      "component_note": "纯黑模式卡配数据墙、线稿浮层与生成音景记录",
      "images": {
        "cover": "assets/menu/covers/APP-09.jpg",
        "mobile": "assets/menu/mobile/APP-09.jpg",
        "strip": "assets/menu/strips/APP-09.svg"
      }
    },
    {
      "id": "APP-10",
      "section": "app",
      "slug": "streaks",
      "name": "Ring Habit",
      "name_zh": "圆环打卡",
      "company": "Crunchy Bagel",
      "source_type": "official",
      "source_url": "https://streaks.app/",
      "platform": "iOS / iPadOS / macOS / watchOS / visionOS",
      "summary": "橙红大字，蓝紫粉渐变圆环任务。",
      "palette": [
        {
          "hex": "#FFFFFF",
          "role": "surface",
          "label": "Pure White"
        },
        {
          "hex": "#000000",
          "role": "ink",
          "label": "Black"
        },
        {
          "hex": "#FF714D",
          "role": "accent",
          "label": "Streak Orange"
        },
        {
          "hex": "#527DFF",
          "role": "gradient-top",
          "label": "Sky Start"
        },
        {
          "hex": "#9269EB",
          "role": "gradient-mid",
          "label": "Violet Mid"
        },
        {
          "hex": "#DA53D4",
          "role": "gradient-bottom",
          "label": "Orchid End"
        }
      ],
      "type": {
        "display": "Roboto Condensed",
        "body": "-apple-system / SF Pro Text",
        "fallback": "Arial Narrow, Arial, sans-serif",
        "scale_note": "官网 H1 150px/700、字距 1.5px（手机 76px）；section 标题 54px/700；App 内数字大、标签全大写且加字距"
      },
      "layout": "满屏 #FF714D 橙红底，左白字超大 STREAKS，右侧 iPhone 蓝紫渐变界面；后面白 / 米色章节点缀橙红大色块与手机截图，交替排列。",
      "motion": "点按圆环后整圆反白完成、环形进度填充；长按进入编辑（官网文案），还有倒计时与页面圆点；气质是即点即反馈。",
      "signatures": [
        "2 列圆形任务按钮：整颗大圆 = 图标 + 环形进度 + 内嵌计数",
        "满屏蓝 → 紫 → 粉垂直渐变（#527DFF → #9269EB → #DA53D4）",
        "完成态整圆反白、图标反黑；未完成是半透明描边圆环",
        "Roboto Condensed 超粗全大写标题 + 字距拉开的标签，口号式排版",
        "橙红 #FF714D 与粉 #F9104F 作为强调，统计页切白底"
      ],
      "keywords": [
        "高饱和橙红",
        "渐变圆环",
        "全大写",
        "粗体压缩字",
        "游戏化打卡",
        "圆角图标",
        "原生 iOS",
        "多设备"
      ],
      "when_to_use": [
        "习惯打卡 / 健身 / 任务类 App",
        "需要强激励与游戏感",
        "单屏大按钮适合手指操作",
        "watchOS 小组件 / 表盘"
      ],
      "avoid": [
        "高端严肃医疗 / 金融；饱和度和游戏感过强",
        "长文本阅读 / 设置页",
        "整页多色渐变滥用（它其实只在一张屏用渐变）"
      ],
      "prompt": "APP-10 圆环打卡：满屏蓝紫粉渐变、两列圆形任务环、橙红与全大写 Roboto Condensed；忌降低饱和度。",
      "source_credit": "Screenshot captured from https://streaks.app/ on 2026-12-25; all trademarks and content belong to Crunchy Bagel. Used for design research only.",
      "confidence": "high",
      "notes": "2026-12-25 英文官网（streaksapp.com 跳转到 streaks.app）。hero 有 iPhone 蓝紫渐变任务屏；desktop_full 有多设备（iPad / Watch）与部分懒加载白块。另见 本地抓取图：官方 App Store 截图，有主屏任务环、白底粉红统计页、橙红备注页与 Add Task 列表。无 cookie。",
      "components": [
        "number",
        "calendar",
        "badge",
        "toast",
        "summary",
        "button"
      ],
      "component_note": "超大连续天数、打卡日历、统计摘要与完成反馈",
      "images": {
        "cover": "assets/menu/covers/APP-10.jpg",
        "mobile": "assets/menu/mobile/APP-10.jpg",
        "strip": "assets/menu/strips/APP-10.svg"
      }
    },
    {
      "id": "APP-11",
      "section": "app",
      "slug": "raycast",
      "name": "Raycast Redline",
      "name_zh": "红线发射台",
      "company": "Raycast",
      "source_type": "official",
      "source_url": "https://www.raycast.com/",
      "summary": "纯黑场上一道斜向红光；iOS 是深色圆角浮层与胶囊输入坞。",
      "palette": [
        {
          "hex": "#07080A",
          "role": "ink",
          "label": "Obsidian"
        },
        {
          "hex": "#060608",
          "role": "surface",
          "label": "Panel Black"
        },
        {
          "hex": "#FFFFFF",
          "role": "text",
          "label": "Signal White"
        },
        {
          "hex": "#DC3454",
          "role": "accent",
          "label": "Ray Red"
        },
        {
          "hex": "#A74858",
          "role": "accent-soft",
          "label": "Smoked Rose"
        },
        {
          "hex": "#DF6C80",
          "role": "accent-light",
          "label": "Glow Pink"
        }
      ],
      "type": {
        "display": "Inter（官网） / SF Pro Display（iOS App）",
        "body": "Inter（官网） / SF Pro Text（iOS App）",
        "fallback": "Inter, system-ui, -apple-system, sans-serif",
        "scale_note": "官网 H1 64px/600、字距 -1.28px、行高 64px；H2 20px/500；App 内走 iOS 系统字号，正文 15–17px、注释 ~13px，行距偏松。"
      },
      "layout": "官网是 1440×900 纯黑场：顶部一条描边胶囊导航，正中 2 行白字，下面白胶囊 CTA，斜向红光束从左上扫到右下，黑色公告胶囊贴在底部。iOS 封面用深红噪点底 + 大号白字，手机屏内为单列深色浮层：胶囊输入栏置底、圆形工具按钮、引用数字入句。",
      "motion": "静态截图推断：斜向红光像余烬慢呼吸；启动时输入栏上浮并自动聚焦、结果列表逐行淡入；命令面板用 120–180ms 的短缓动，不用回弹。",
      "signatures": [
        "纯黑 #07080A 上只留一道斜向红色光痕，白色 600 字重标题居中，留白 50% 以上",
        "iOS 内所有浮层是深灰大圆角（18–24px）卡片，半透明输入坞底部悬浮，红色小图标只做点睛",
        "回答里的引用数字做成灰色小圆点嵌在句尾（3、4、5），保留检索/可验证的感觉",
        "工具条用 44px 圆形图标按钮，列表行 56px 紧凑，一屏能塞下高密度命令",
        "黑白两态按钮：白底黑字是主 CTA，白字细描边是次操作，不出现第三色按钮"
      ],
      "keywords": [
        "黑场红光",
        "命令面板",
        "高密度列表",
        "圆角浮层",
        "快捷键文化",
        "单色按钮",
        "居中排版"
      ],
      "when_to_use": [
        "效率工具 / 启动器 / AI 助手的深邃暗色界面",
        "需要一眼聚焦一个输入的极简搜索落地页",
        "键盘优先、以命令为入口的桌面或移动工作台",
        "高密度但克制的暗色命令列表与快捷键提示"
      ],
      "avoid": [
        "信息少的温暖生活方式页面会显得过冷",
        "红色光效不能铺大面，超过约 10% 就廉价",
        "别把文字压在发光带的高光上，要留 2 行安全区",
        "不要同时上第三种高亮色（绿、蓝）"
      ],
      "prompt": "APP-11 Raycast Redline：纯黑底加斜向红光束、居中白色无衬线标题、深灰大圆角浮层与白色胶囊按钮；禁忌：彩色渐变铺满或第三种高亮色。",
      "source_credit": "Screenshots captured from https://www.raycast.com/ on 2026-12-25 (desktop/mobile hero) and the official Raycast iOS App Store listing (app_store); all trademarks and content belong to Raycast Inc. Used for design research only.",
      "confidence": "high",
      "notes": "平台：macOS 启动器 + iOS App。2026-12-25 采集，官网英文，无 cookie 弹窗；桌面 1440×900、整页与移动 780×1688 齐全。App 界面另据官方 iOS App Store 4 张竖版图（1237×2688）：AI Chat、Notes、Dictation、Quicklinks；深色 SF Pro、圆形图标按钮、句尾圆点引用、红色强调。App Store 图为竖版素材，若当封面将合成 3:2。",
      "components": [
        "command",
        "field",
        "badge",
        "popover",
        "button"
      ],
      "component_note": "黑场红光配胶囊搜索坞，用命令面板、快捷键徽标和浮层做调用演示",
      "images": {
        "cover": "assets/menu/covers/APP-11.jpg",
        "mobile": "assets/menu/mobile/APP-11.jpg",
        "strip": "assets/menu/strips/APP-11.svg"
      }
    },
    {
      "id": "APP-12",
      "section": "app",
      "slug": "arc",
      "name": "Arc Cotton Chrome",
      "name_zh": "奶油蓝字浏览器",
      "company": "The Browser Company",
      "source_type": "official",
      "source_url": "https://arc.net/",
      "summary": "奶油格纹配宝蓝粗字，巨大 iPhone 模型占满画面。",
      "palette": [
        {
          "hex": "#F5F4E1",
          "role": "surface",
          "label": "Butter Cream"
        },
        {
          "hex": "#2632FE",
          "role": "accent",
          "label": "Arc Ultramarine"
        },
        {
          "hex": "#FFFFFF",
          "role": "text",
          "label": "Screen White"
        },
        {
          "hex": "#2F2C32",
          "role": "ink",
          "label": "Incognito Charcoal"
        },
        {
          "hex": "#02CA4A",
          "role": "accent-2",
          "label": "Toggle Green"
        },
        {
          "hex": "#B2B0C5",
          "role": "haze",
          "label": "Lilac Haze"
        }
      ],
      "type": {
        "display": "SF Pro / SF Pro Rounded（App Store 海报观感）",
        "body": "SF Pro Text（App 界面）",
        "fallback": "-apple-system, BlinkMacSystemFont, \"SF Pro Text\", sans-serif",
        "scale_note": "海报文案 3–4 行居中、约 48–56px、字重 700、行高 0.95；App 内 15–17px 常规；搜索空心胶囊 ~60px 高、圆角全满。"
      },
      "layout": "整张是奶油格纹底的海报，顶部 3–4 行宝蓝粗标题，下面一部占画面约 2/3 的 iPhone 模型；屏内依次展示深色 Incognito 搜索页（大胶囊搜索框 + 键盘）、白色广告拦截设置卡（3 个圆角图标 + 绿色开关）、粉紫渐变底上的标签页层叠卡。",
      "motion": "静态截图推断：标签页像卡片堆一样可堆叠滑动；设置卡自下而上弹出并带弹性，绿色开关左右滑动；紫雾渐变的头图缓慢流动。",
      "signatures": [
        "奶油纸色 #F5F4E1 + 宝蓝 #2632FE 的高反差，标题字重 700、四行居中",
        "手机模型占画面 2/3 以上，透出灵动岛与 iOS 系统字，保持“真机”感",
        "App 内搜索用全圆角半透明黑胶囊，配大号 “Incognito” 胶囊 + 双小圈",
        "设置卡：白底 28px 大圆角 + 彩色圆角方图标 + 右对齐 iOS 绿开关，一行一功能",
        "标签页压缩成带 30px 圆角、粉紫渐变的全屏卡片堆，用颜色区分而非小图标"
      ],
      "keywords": [
        "奶油格纹",
        "宝蓝大字",
        "设备模型",
        "半透明胶囊",
        "隐私承诺",
        "标签页层叠",
        "iOS 原味"
      ],
      "when_to_use": [
        "带强烈观点/承诺的浏览器、隐私工具或 AI 产品发布页",
        "为 iOS App 做一组卖点海报/封面",
        "奶油纸底 + 单一高饱和蓝的强识别视觉",
        "需要把多标签/隐私开关讲清楚的引导页"
      ],
      "avoid": [
        "别把宝蓝文字压在深色照片上，会失去奶油底的清爽",
        "不要小字密排，此风格靠大字号与 40% 以上留白",
        "不适合 enterprise 严肃金融（太像消费级海报）",
        "不要混入第二种高饱和强调色"
      ],
      "prompt": "APP-12 Arc Cotton Chrome：奶油格纹底、钴蓝粗标题、巨大 iPhone 模型，界面用黑胶囊搜索条与绿色开关；禁忌：多彩渐变和细小字号。",
      "source_credit": "Official iOS App Store listing screenshots for Arc, captured 2026-12-25; the official product page https://arc.net/ rendered blank at capture time; all trademarks and content belong to The Browser Company. Used for design research only.",
      "confidence": "medium",
      "notes": "App Store 截图兜底：官网 arc.net / thebrowser.company 抓取为空白（arc-company-* 图未采用）。使用官方 iOS App Store 三张竖版宣传图（1242×2208），竖版素材，封面将合成 3:2。画面是奶油格纹海报 + 巨大 iPhone 模型，界面信息量约一半：可见 Incognito 搜索页、拦截广告/跟踪器设置卡、层叠标签页；未覆盖完整 App 导航与空状态。截图英文，无 cookie 弹窗。平台：iOS。",
      "components": [
        "field",
        "card",
        "carousel",
        "toast",
        "button"
      ],
      "component_note": "奶油格纹海报内演示胶囊搜索、白底隐私设置卡与层叠标签轮播",
      "images": {
        "cover": "assets/menu/covers/APP-12.jpg",
        "strip": "assets/menu/strips/APP-12.svg"
      }
    },
    {
      "id": "APP-13",
      "section": "app",
      "slug": "superhuman",
      "name": "Superhuman Sky Glass",
      "name_zh": "暮空玻璃",
      "company": "Superhuman",
      "source_type": "official",
      "source_url": "https://superhuman.com/",
      "summary": "天空蓝摄影加毛玻璃浮卡，白屏邮件列表点黄青标签。",
      "palette": [
        {
          "hex": "#291C31",
          "role": "ink",
          "label": "Plum Shadow"
        },
        {
          "hex": "#85A6D9",
          "role": "sky",
          "label": "Superhuman Sky"
        },
        {
          "hex": "#FFFFFF",
          "role": "text",
          "label": "Mail White"
        },
        {
          "hex": "#767FB5",
          "role": "glass",
          "label": "Glass Indigo"
        },
        {
          "hex": "#F0EEFB",
          "role": "surface",
          "label": "Lilac Mist"
        },
        {
          "hex": "#E4745C",
          "role": "accent",
          "label": "Sunset Coral"
        }
      ],
      "type": {
        "display": "Super Sans VF（官网） / SF Pro Display（iOS App）",
        "body": "Super Sans VF（官网） / SF Pro Text（iOS App）",
        "fallback": "system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif",
        "scale_note": "官网 H1 64px/440、行高 61.44px；副标 26px/360；App Store 海报标题约 48px/400；App 内 15–17px 常规，全用低字重，靠字号差建立层级。"
      },
      "layout": "官网整屏是天空蓝到暮紫的摄影渐变：中央 64px 白字 + 深色胶囊 CTA，下面漂浮 3 张半透明玻璃卡片（对话、文档、列表）围住侧脸人物。App Store 用橙→粉→紫夕阳渐变 + 白屏 iPhone：纯白邮件列表、左侧蓝点、黄/青胶囊标签、底部悬浮 Important/VIP/Review tab 条。",
      "motion": "静态截图推断：玻璃卡片随滚动有轻微视差与高光流动；AI 回复从底部卡片上推、逐字打出；语音输入时波形呼吸，紫色圆形发送按钮做 1.05 放大。",
      "signatures": [
        "天空蓝→暮紫的摄影渐变做整屏背景，白色 64px/440 轻字重标题，衬线感来自画面而非字体",
        "毛玻璃卡片：1px 浅色描边、16–20px 圆角、透出背景，位置像系统浮窗而非贴图",
        "白屏邮件列表：无分隔线、4px 蓝色小圆点、黄色/青色小胶囊标签（review/recruiting），密度低而不空",
        "悬浮圆角胶囊 tab 条（Important 6 / VIP 5 / Review 3）压住列表底部，打断常规的平铺导航",
        "App Store 海报用橙→粉→紫日落渐变 + 全白 400 字重，和官网同一套天空色系"
      ],
      "keywords": [
        "暮蓝玻璃",
        "渐变摄影",
        "毛玻璃卡片",
        "邮件列表",
        "AI 草稿",
        "胶囊标签",
        "轻字重"
      ],
      "when_to_use": [
        "邮件、文档、AI 生产力工具的官网首屏与发布页",
        "高可读的邮件列表 + AI 草稿卡片层",
        "用摄影 + 玻璃拟态传达高级且温暖的产品感",
        "需要轻松、非科技的工作流叙事"
      ],
      "avoid": [
        "别把所有卡片都做成玻璃；数据列表必须保持纯白高可读",
        "渐变背景上不要放小字或低对比灰字",
        "不要混入高饱和品牌色抢走天空渐变",
        "App 内的白底列表不能照搬官网的透明玻璃"
      ],
      "prompt": "APP-13 Superhuman Sky Glass：天蓝暮紫摄影背景、超轻白字、毛玻璃卡片，App 内白底邮件列表加黄蓝胶囊标签；禁忌：深色高饱和或密集边框。",
      "source_credit": "Screenshots captured from https://superhuman.com/ on 2026-12-25 (desktop/mobile hero) and the official Superhuman iOS App Store listing (app_store); all trademarks and content belong to Superhuman Labs, Inc. Used for design research only.",
      "confidence": "high",
      "notes": "平台：Web / macOS / iOS。2026-12-25 采集，官网英文，无 cookie 弹窗；桌面 1440×900、整页、移动 780×1688 齐全。官网是天空蓝摄影 + 毛玻璃 UI 卡；另看官方 iOS App Store 4 张竖版（1242×2208）确认白底邮件列表、Split Inbox 胶囊 tab、Auto Draft 绿标题、语音打字、欢迎照片页。App Store 图为竖版素材，若当封面将合成 3:2。",
      "components": [
        "card",
        "badge",
        "summary",
        "pending",
        "toast",
        "button"
      ],
      "component_note": "天空玻璃卡叠白底邮件列表，用彩色标签、分流摘要与 AI 草稿",
      "images": {
        "cover": "assets/menu/covers/APP-13.jpg",
        "mobile": "assets/menu/mobile/APP-13.jpg",
        "strip": "assets/menu/strips/APP-13.svg"
      }
    },
    {
      "id": "APP-14",
      "section": "app",
      "slug": "revolut",
      "name": "Revolut Onyx Glass",
      "name_zh": "黑曜玻璃金融",
      "company": "Revolut",
      "source_type": "official",
      "source_url": "https://www.revolut.com/",
      "summary": "纯黑大数字，照片上叠磨砂余额卡，三格统计并排。",
      "palette": [
        {
          "hex": "#000000",
          "role": "ink",
          "label": "Onyx"
        },
        {
          "hex": "#FFFFFF",
          "role": "text",
          "label": "White"
        },
        {
          "hex": "#3A3A3A",
          "role": "surface",
          "label": "Chat Graphite"
        },
        {
          "hex": "#D787E7",
          "role": "accent",
          "label": "Card Orchid"
        },
        {
          "hex": "#5063BB",
          "role": "accent-2",
          "label": "Card Cobalt"
        },
        {
          "hex": "#6FA0FF",
          "role": "accent-3",
          "label": "Rate Blue"
        }
      ],
      "type": {
        "display": "Revolut Sans（截图观感，圆润几何无衬线）",
        "body": "Revolut Sans（截图观感）",
        "fallback": "system-ui, -apple-system, \"Segoe UI\", sans-serif",
        "scale_note": "海报标题约 48–56px/500 白色居中、行高极紧；App 内金额 56–64px/600 超大，说明文字 13–15px 浅灰，形成 4 倍字号差。"
      },
      "layout": "纯黑 9:16 海报：顶部白色大标题，下方是一部占屏 2/3 的手机模型。界面把行李箱照片铺满，照片上叠 5 张半透明磨砂卡：大余额居中、圆角胶囊 Accounts、Interest paid 玻璃卡、三格等宽统计卡；聊天屏用 #3A3A3A 气泡对话，左侧收付款卡。",
      "motion": "静态截图推断：账户数字上滚动画、磨砂卡上滑入场并保留照片视差；转账用气泡逐条弹出；大圆形 % 图标与 小 ＋ 角标轻微弹；页面切换不用花哨转场，靠透明度与位移。",
      "signatures": [
        "纯黑 #000 画布 + 白色 500 字重巨型文案，行高 <1.0，无一点多余装饰",
        "照片上叠 16–20px 圆角磨砂玻璃卡：可透出照片高光/暗部，配 1px 白色 10% 描边",
        "金额大数字 + 小标签的强层级：$5,325.80 一行撑满，标题 15px 浅灰",
        "三枚等宽统计卡并排：20px 线框图标 + 15px 标签 + 24px/600 数值",
        "深色气泡/卡片一律 #3A3A3A，强调色只交给金属渐变卡（紫→蓝）"
      ],
      "keywords": [
        "纯黑画布",
        "磨砂玻璃",
        "金融大数字",
        "渐变金属卡",
        "聊天转账",
        "照片压底",
        "等宽统计卡"
      ],
      "when_to_use": [
        "金融/钱包/储蓄类 App 的账户总览与营销海报",
        "用照片 + 磨砂卡营造高端感的深色首屏",
        "展示大数字余额与交易/统计的暗色界面",
        "需要“金属实体卡”作为品牌资产的金融产品"
      ],
      "avoid": [
        "纯黑 + 玻璃在低端屏幕上容易糊，务必保证文字对比度",
        "浅色/可爱金融工具不适合这套，会显沉重",
        "玻璃卡不宜超过 3 层叠放，谨防低对比小字",
        "别把渐变卡用到按钮、正文等所有地方"
      ],
      "prompt": "APP-14 Revolut Onyx Glass：纯黑画布、超大白色数字、照片上的磨砂玻璃卡与三格统计卡；禁忌：浅色背景、彩色描边或超三层玻璃。",
      "source_credit": "Screenshots from the official Revolut iOS App Store listing, captured 2026-12-25; https://www.revolut.com/ timed out at capture time; all trademarks and content belong to Revolut Ltd. Used for design research only.",
      "confidence": "medium",
      "notes": "App Store 截图兜底：官网 revolut.com/en-US 抓取两次均超时，无桌面图。四张官方 App Store 宣传图（1206×2622），竖版素材，封面将合成 3:2。第 1 张只有金属渐变卡与奖项（无 UI），第 2 张储蓄账户磨砂玻璃界面（UI 信息最多），第 3 张聊天转账，第 4 张卡面自定义。desktop_hero 选第 2 张；界面信息量中等，只看到账户总览/转账/卡面三屏，无导航、空状态。平台：iOS。",
      "components": [
        "number",
        "summary",
        "card",
        "table",
        "badge",
        "button"
      ],
      "component_note": "纯黑磨砂账户页，用超大余额、三格统计卡和交易表做演示",
      "images": {
        "cover": "assets/menu/covers/APP-14.jpg",
        "strip": "assets/menu/strips/APP-14.svg"
      }
    },
    {
      "id": "APP-15",
      "section": "app",
      "slug": "cashapp",
      "name": "Cash App Neon Ledger",
      "name_zh": "霓虹荧光账本",
      "company": "Cash App",
      "source_type": "official",
      "source_url": "https://cash.app/",
      "summary": "荧光绿与纯黑硬切，白 sheet 上超大余额配双胶囊。",
      "palette": [
        {
          "hex": "#01E013",
          "role": "accent",
          "label": "Neon Bill"
        },
        {
          "hex": "#000000",
          "role": "ink",
          "label": "Pure Black"
        },
        {
          "hex": "#FFFFFF",
          "role": "surface",
          "label": "Cash White"
        },
        {
          "hex": "#C457E6",
          "role": "accent-2",
          "label": "Header Violet"
        },
        {
          "hex": "#E283B6",
          "role": "accent-3",
          "label": "Header Pink"
        },
        {
          "hex": "#CFFF01",
          "role": "highlight",
          "label": "Shop Chartreuse"
        }
      ],
      "type": {
        "display": "Cash Sans（截图观感，几何无衬线）",
        "body": "Cash Sans（截图观感）",
        "fallback": "system-ui, -apple-system, \"Helvetica Neue\", sans-serif",
        "scale_note": "海报标题 72–90px/500、行高 0.9、左对齐；App 内余额 56px/600；卡片标题 16–20px/600；按钮 16px/600；小字 13–14px。"
      },
      "layout": "整屏荧光绿或纯黑，左上角超大黑/白文案，中央 9:16 手机模型。屏内是粉紫渐变头图 + 白色大圆角 sheet：余额大数字 → 两枚胶囊按钮 → Green status 进度条 → 储蓄/Bitcoin 白卡依次叠下；另两张是转账数字键盘与星空白卡商店。",
      "motion": "静态截图推断：sheet 上滑后圆角收边；余额数字与绿条进度有数值滚动；键盘略过场直接出现；霓虹绿页面开关式硬切、几乎没有过渡。",
      "signatures": [
        "荧光绿 #01E013 占画面 40–50%，与纯黑 #000 像素级硬切、无渐变",
        "手机内粉→紫渐变头图与白色 24px 大圆角 sheet 叠层，卡片一层接一层",
        "双胶囊按钮（Add money / Withdraw）等宽并排，黑字白底，全圆角",
        "超大余额卡：左对齐 56px 数字，右对齐小眼睛/箭头图标，卡片间 8–12px 间距",
        "白卡列表以 20px 圆角 + 1px 淡灰描边叠放，标签 14–16px，金额 30px/600"
      ],
      "keywords": [
        "荧光绿",
        "黑白硬切",
        "超大余额",
        "圆角白卡",
        "渐变头图",
        "胶囊按钮",
        "街头感"
      ],
      "when_to_use": [
        "面向年轻人的消费金融/转账 App 的品牌与主界面",
        "需要强对比、一眼记住的促销海报/应用商店图",
        "用大卡片承载账户/余额信息的移动端首页",
        "想让 发钱/收款 动作显得即时、轻快的场景"
      ],
      "avoid": [
        "荧光绿比例过高会刺眼，严肃金融场景慎用",
        "不适合 enterprise B2B 或高净值理财",
        "不要再引入第三种荧光色，黑白绿已经足够",
        "别用低对比浅灰放金额说明，会输掉信息层级"
      ],
      "prompt": "APP-15 Cash App Neon Ledger：荧光绿底、超大黑字、白色圆角账户卡，配粉紫渐变头与双胶囊按钮；禁忌：低对比灰字或第三种荧光色。",
      "source_credit": "Screenshots from the official Cash App iOS App Store listing, captured 2026-12-25; https://cash.app/ capture failed at the time; all trademarks and content belong to Block, Inc. Used for design research only.",
      "confidence": "high",
      "notes": "App Store 截图兜底：官网 cash.app 抓取失败、无 meta。使用官方 iOS App Store 4 张竖版图（1242×2687），竖版素材，封面将合成 3:2。第 1 张是账户首页、第 2 张是转账数字键盘、第 3 张是卡面商店（有 16 items 浮层），均含 UI；第 4 张只有卡面设计，无 UI。界面信息量中等：覆盖账户/转账/卡片商店三屏，缺导航细节与空状态。平台：iOS。",
      "components": [
        "number",
        "card",
        "badge",
        "table",
        "toast",
        "button"
      ],
      "component_note": "荧光绿黑白硬切，大余额、白色圆角卡和霓虹账本表做转账演示",
      "images": {
        "cover": "assets/menu/covers/APP-15.jpg",
        "strip": "assets/menu/strips/APP-15.svg"
      }
    },
    {
      "id": "APP-16",
      "section": "app",
      "slug": "wise",
      "name": "Wise Lime Poster",
      "name_zh": "青柠大字报",
      "company": "Wise",
      "source_type": "official",
      "source_url": "https://wise.com/",
      "summary": "白底全大写 Wise Sans 巨字，荧光绿胶囊与巨大金额。",
      "palette": [
        {
          "hex": "#FFFFFF",
          "role": "surface",
          "label": "Wise White"
        },
        {
          "hex": "#0E0F0C",
          "role": "ink",
          "label": "Ink Black"
        },
        {
          "hex": "#9FE970",
          "role": "accent",
          "label": "Wise Lime"
        },
        {
          "hex": "#173300",
          "role": "accent-2",
          "label": "Forest Deep"
        },
        {
          "hex": "#F6D15F",
          "role": "accent-3",
          "label": "Coin Gold"
        },
        {
          "hex": "#98E1D9",
          "role": "accent-4",
          "label": "Globe Aqua"
        }
      ],
      "type": {
        "display": "Wise Sans",
        "body": "Inter",
        "fallback": "\"Wise Sans\", Inter, \"Noto Sans SC\", system-ui, sans-serif",
        "scale_note": "官网 H1 103.5px/800、行高 0.87、全大写；小节 44.75px/600；App 内 14–17px，按钮 16px/600，金额 48–64px/700。"
      },
      "layout": "白底大字报：顶部巨型全大写粗黑标题 → 灰黑说明 → 荧光绿胶囊 CTA；下方 3D 地球与金币。App 是白底：荧光绿 56px 圆形快捷按钮一排 4 个（Add/Convert/Send/Request），胶囊分段控件，国旗 + 金额列表，底部胶囊 tab bar。",
      "motion": "静态图推断：地球/金币缓慢自转（截图里已有暂停按钮），金币有 3D 视差；按钮按下由 #9FE970 变深；数值输入实时换算，列表逐项升降；tab 选中态是灰胶囊滑移。",
      "signatures": [
        "Wise Sans 超粗全大写（103px/800、行高 0.87）加 95% 黑，字几乎相碰",
        "荧光绿 #9FE970 只给 CTA、圆形快捷图标、选中态与进度，占比 <10%",
        "App 内 4 个等距荧光绿圆形图标 + 13px 标签，排成一行 56px 圆",
        "巨大黑色金额右对齐，汇率/手续费行用 1px 浅灰线分隔，左侧闪电/文档小图标解释",
        "白卡/分段控件：全圆角胶囊 + 1px #E5E5E5 细边，0 阴影；底部 tab 选中为灰底胶囊"
      ],
      "keywords": [
        "荧光绿",
        "全大写超粗",
        "3D 金币",
        "纯白界面",
        "超大金额",
        "国旗头像",
        "圆环按钮"
      ],
      "when_to_use": [
        "跨境转账/多币种钱包的账户首页与汇率换算表单",
        "需要大字报式品牌宣传的消费金融产品",
        "白底 + 亮黄绿单色强调的清爽界面",
        "金额与手续费需要同等清晰的场景"
      ],
      "avoid": [
        "全大写超粗不适合大段正文，只适合标题/按钮",
        "绿色用量不要 >15%，否则会变成促销 banner",
        "3D 金币与汇率数字抢主次，把数字挤小",
        "不要在白底加彩色渐变底纹，会破坏清爽"
      ],
      "prompt": "APP-16 Wise Lime Poster：白底、极粗全大写黑标题、荧光绿胶囊（圆形快捷键与巨大金额）；禁忌：柔光渐变或多色强调。",
      "source_credit": "Screenshots captured from https://wise.com/ on 2026-12-25 (desktop/mobile hero) and the official Wise iOS App Store listing (app_store); all trademarks and content belong to Wise Payments Limited. Used for design research only.",
      "confidence": "high",
      "notes": "平台：iOS App + Web。2026-12-25 采集，官网英文，无 cookie 弹窗；桌面 1440×900、整页、移动 780×1688；meta 实测 H1 为 Wise Sans 103.5px/800。App 界面另据官方 iOS App Store 4 张竖版（1242×2208）：账户总览、跨境汇率表单、Explore 信任卡、币种搜索；白色底 + 荧光绿圆形按钮 + 国旗头像。App Store 图为竖版素材，若当封面将合成 3:2。",
      "components": [
        "number",
        "field",
        "card",
        "table",
        "alert",
        "button"
      ],
      "component_note": "白底大字报，荧光绿胶囊配汇率表单、费率表与大金额提示",
      "images": {
        "cover": "assets/menu/covers/APP-16.jpg",
        "mobile": "assets/menu/mobile/APP-16.jpg",
        "strip": "assets/menu/strips/APP-16.svg"
      }
    },
    {
      "id": "APP-17",
      "section": "app",
      "slug": "craft",
      "name": "Craft Paper Collage",
      "name_zh": "纸屑拼贴笔记",
      "company": "Craft",
      "source_type": "official",
      "source_url": "https://www.craft.do/",
      "summary": "天蓝撕纸与衬线大标题，卡片墙铺着彩色描边便签。",
      "palette": [
        {
          "hex": "#FDFAF7",
          "role": "surface",
          "label": "Craft Paper"
        },
        {
          "hex": "#030302",
          "role": "ink",
          "label": "Print Black"
        },
        {
          "hex": "#9CD4EC",
          "role": "accent",
          "label": "Sky Torn"
        },
        {
          "hex": "#FCE492",
          "role": "accent-2",
          "label": "Butter Yellow"
        },
        {
          "hex": "#A4BBF4",
          "role": "accent-3",
          "label": "Periwinkle"
        },
        {
          "hex": "#F2E0F0",
          "role": "highlight",
          "label": "Sticky Pink"
        }
      ],
      "type": {
        "display": "Untitled Serif",
        "body": "Untitled Sans",
        "fallback": "Georgia, ui-serif, serif / -apple-system, \"Helvetica Neue\", Arial, sans-serif",
        "scale_note": "H1 66px/400、字距 -1.98px、行高 66px；小节 46px；斜体引文 ~20px；App 卡片内 11–13px，正文行距松。"
      },
      "layout": "天空蓝撕纸拼贴背景上，居中 66px 衬线标题 + 半透明胶囊 CTA；下方叠一个带柔影的 macOS 窗口：左侧 Spaces 侧边栏，右侧彩色描边卡片墙。下方是超大留白 + 3–6 列用户卡片 + 大色块功能段（紫、绿、黄），结尾绿 CTA 与黑页脚。",
      "motion": "静态截图推断：撕纸边缘轻微浮动，卡片 hover 抬起 4px 带软阴影；侧边栏折叠；导航滚动后由透明变白胶囊；看板卡片可拖动般的弹性。",
      "signatures": [
        "奶油白纸 #FDFAF7 + 400 字重衬线大标题（-1.98px 字距）+ 大面积留白",
        "撕纸/云朵/横线纸拼贴把天空蓝 #9CD4EC 切成大色块，完全不用渐变",
        "macOS 窗口叠在拼贴纸上，约 12–18px 圆角 + 20–30px 柔和阴影",
        "看板卡片墙：白底小卡 + 3–4px 彩色描边（粉、黄、绿、紫），卡内为 11–13px 粗标题和正文",
        "功能段用 3 列等宽圆角卡（Spaces/Folders/Collections）配局部 UI 截图；强调引文用衬线斜体"
      ],
      "keywords": [
        "撕纸拼贴",
        "衬线标题",
        "奶油纸白",
        "便签卡片墙",
        "天空蓝",
        "斜体引语",
        "大留白"
      ],
      "when_to_use": [
        "笔记/文档/协作 App 的官网与卡片墙界面",
        "文艺、手工、不冷的 AI 写作文档产品",
        "把“个人空间”表达成彩色卡片墙的看板",
        "需要衬线审美 + 大留白的品牌长页"
      ],
      "avoid": [
        "衬线 + 撕纸适合叙事，不适合数据密集仪表盘",
        "彩色描边不要超过 2px，否则变儿童拼贴",
        "不要与玻璃拟态、重阴影混搭",
        "大段文字不要用衬线 66px，需降到 13px 无衬线"
      ],
      "prompt": "APP-17 Craft Paper Collage：奶油纸白、衬线大标题、天蓝撕纸拼贴，卡片墙用粉黄绿描边便签卡；禁忌：玻璃拟态或深色背景。",
      "source_credit": "Screenshots captured from https://www.craft.do/ on 2026-12-25; all trademarks and content belong to Craft Docs Limited. Used for design research only.",
      "confidence": "high",
      "notes": "平台：Web 官网 + 内嵌 macOS/iOS App 截屏。2026-12-25 采集，英文（价格显示 CNY）；无 cookie 弹窗。桌面 1440×900、整页与 4 段 1440×2800（desktop_section_1..4）、移动 780×1688。hero 是天空蓝撕纸拼贴 + 衬线大字 + macOS 窗口；下方有 Docs/Tasks/Calendar/Whiteboards、Spaces/Folders/Collections、Calendar/Tasks/Journal/Reminders。没有独立 App Store 截图。",
      "components": [
        "card",
        "sortable",
        "field",
        "badge",
        "popover",
        "button"
      ],
      "component_note": "奶油纸白便签卡墙，拖柄排序、彩色描边与编辑浮层做笔记演示",
      "images": {
        "cover": "assets/menu/covers/APP-17.jpg",
        "mobile": "assets/menu/mobile/APP-17.jpg",
        "strip": "assets/menu/strips/APP-17.svg"
      }
    },
    {
      "id": "APP-18",
      "section": "app",
      "slug": "mela",
      "name": "Mela Mustard Cookbook",
      "name_zh": "芥黄食谱书",
      "company": "Mela",
      "source_type": "official",
      "source_url": "https://mela.recipes/",
      "summary": "芥末黄与炭黑硬切，白纸菜谱与暖调食物照片。",
      "palette": [
        {
          "hex": "#FFD60A",
          "role": "accent",
          "label": "Mela Yellow"
        },
        {
          "hex": "#1D1E18",
          "role": "ink",
          "label": "Charcoal"
        },
        {
          "hex": "#FFFFFF",
          "role": "surface",
          "label": "Recipe Paper"
        },
        {
          "hex": "#B3ADA3",
          "role": "muted",
          "label": "Warm Grey"
        },
        {
          "hex": "#8D7A5F",
          "role": "accent-2",
          "label": "Sepia"
        },
        {
          "hex": "#CE724A",
          "role": "accent-3",
          "label": "Paprika"
        }
      ],
      "type": {
        "display": "Charter / ui-serif（macOS 衬线）",
        "body": "SF Pro Rounded（system-ui-rounded）",
        "fallback": "ui-serif, Georgia, Charter, serif / -apple-system-ui-rounded, system-ui, sans-serif",
        "scale_note": "官网 wordmark 64px/800 衬线；正文/标签 17.6px/700 圆体；App 菜谱标题 ~24px 衬线 700、正文 12–13px，元信息 11px。"
      },
      "layout": "首屏一半高度是纯 #FFD60A 黄色块：圆角方形 App 图标 + 800 衬线 Mela 字标 + 一句说明；硬切到 #1D1E18 炭黑区，App Store 徽章、奖项与功能说明；再下是白底菜谱文档截图：左侧正文，右侧整幅食物照片。",
      "motion": "静态截图推断：黄/黑两块无渐变直切；菜谱卡 hover 抬 3px；Cook/Groceries/Adjust 标签下划线滑动，食材勾选后划线并变灰；黄块不做动画。",
      "signatures": [
        "高饱和 #FFD60A 黄占首屏约 42%，与 #1D1E18 炭黑硬切，不渐变",
        "App 图标是黄底圆角方形里套 3 道同心圆线，和衬线 800 字标并排",
        "菜谱页像白纸：左侧 12–13px 正文、右侧整幅 4:3 食物照片，图文约 55:45",
        "元信息用 11px 图标 + 数值并排（15min / 60min / 1h15min），标签 Cook / Groceries / Adjust 用小号彩色 dot",
        "正文用圆润 system 字体，标题用衬线，整体像印刷食谱而不是科技 App"
      ],
      "keywords": [
        "芥末黄",
        "炭黑",
        "衬线字标",
        "食谱文档",
        "食物摄影",
        "印刷感",
        "硬切色块"
      ],
      "when_to_use": [
        "食谱/内容收藏类 App 的阅读详情页",
        "纯色块 + 衬线字体建立纸质杂志感的产品",
        "左文右食物照片的详情页",
        "想表达“个人收藏、慢阅读”的非科技类产品"
      ],
      "avoid": [
        "高饱和黄与食物照片同屏时，黄色要成块不能散",
        "不要用粗黑无衬线替代衬线字标（会丢食谱感）",
        "深色大底不要放浅灰小字（对比不足）",
        "不要把黄块与渐变背景混用"
      ],
      "prompt": "APP-18 Mela Mustard Cookbook：芥末黄与炭黑硬切、衬线字标、白纸菜谱左文右食物照片；禁忌：渐变、玻璃拟态与粗黑无衬线。",
      "source_credit": "Screenshots captured from https://mela.recipes/ on 2026-12-25; all trademarks and content belong to Mela. Used for design research only.",
      "confidence": "medium",
      "notes": "平台：macOS/iOS（官网有 App Store 与 Mac App Store 徽章，界面窗口为 Mac 样式）。2026-12-25 采集，官网英文，无 cookie 弹窗。只有桌面 1440×900 与移动 780×1688 两张；移动图露出更多菜谱详情：左文右图、11–12px 元信息、Cook/Groceries/Adjust 标签。未见完整导航/空状态，confidence=medium。",
      "components": [
        "card",
        "timeline",
        "number",
        "badge",
        "field",
        "button"
      ],
      "component_note": "芥末黄与白纸菜谱，衬线卡配步骤时间线、用量字段和食材徽标",
      "images": {
        "cover": "assets/menu/covers/APP-18.jpg",
        "mobile": "assets/menu/mobile/APP-18.jpg",
        "strip": "assets/menu/strips/APP-18.svg"
      }
    },
    {
      "id": "APP-19",
      "section": "app",
      "slug": "gentler",
      "name": "Gentler Dusk Trail",
      "name_zh": "暮色温热步道",
      "company": "Gentler Streak",
      "source_type": "official",
      "source_url": "https://gentlerstreak.com/",
      "summary": "暮色草原摄影配白色大字，白卡里有插画小人与绿面积图。",
      "palette": [
        {
          "hex": "#030F0F",
          "role": "ink",
          "label": "Dusk Black"
        },
        {
          "hex": "#FFFFFF",
          "role": "surface",
          "label": "Card White"
        },
        {
          "hex": "#F47C4C",
          "role": "accent",
          "label": "Heart Orange"
        },
        {
          "hex": "#2ACA86",
          "role": "accent-2",
          "label": "Chart Green"
        },
        {
          "hex": "#9FDECC",
          "role": "accent-3",
          "label": "Mint Wash"
        },
        {
          "hex": "#ECEBDA",
          "role": "neutral",
          "label": "Field Cream"
        }
      ],
      "type": {
        "display": "Inter",
        "body": "Inter",
        "fallback": "Inter, system-ui, -apple-system, sans-serif",
        "scale_note": "官网 H1 60px/700、字距 -1.8px、行高 1.2；小节 44px/600；App 内 15–16px 常规 + 12px 标注，数值 20–28px。"
      },
      "layout": "整屏草原跑步照片压暗，左侧白字 “Gentler Streak” + 60px 标题 + 说明 + App Store 徽章；右侧手持 iPhone 模型。手机内是浅蓝插画 + 白底数据页：橙色小人、Hi Katarina / Great Effort Today、绿色面积图 + 黑点线、彩色日点条、建议胶囊、底部 4-tab 胶囊栏。",
      "motion": "静态截图推断：绿色面积图平滑补间并随数据呼吸，黑点依次弹起；底部 tab 选中为浅灰胶囊；建议胶囊横向滚动；插画小人跑动。",
      "signatures": [
        "逆光照片暗部压到 #030F0F，白色 60px Inter 700 标题（-1.8px 紧字距）",
        "暖橙 #F47C4C 只给心形 logo、吉祥物和极小的 Today 图标",
        "双层绿面积图（#2ACA86 / #9FDECC）+ 黑色圆点折线，图下用 iOS 天气式彩条",
        "圆角 20px 白卡叠浅蓝插画，右上有 30 days 灰胶囊下拉；文案温柔（Great Effort Today）",
        "底部 tab 栏是半透明灰胶囊 + 4 个图标，当前 Today 用橙色实心图标 + 浅灰 pill"
      ],
      "keywords": [
        "暮色运动",
        "暖橙吉祥物",
        "绿色面积图",
        "插画加照片",
        "圆角白卡",
        "温柔文案",
        "胶囊 tab"
      ],
      "when_to_use": [
        "健康/运动追踪 App 的数据首页与品牌官网",
        "不制造焦虑的连续打卡/趋势图",
        "照片 + 手持设备模型的首屏",
        "需要温柔插画与数据并存的健康类产品"
      ],
      "avoid": [
        "别把绿色面积图用于非数据装饰，会误导",
        "暖橙不能铺大面，只能点睛",
        "照片必须压暗，否则白字丢对比",
        "不要用硬核仪表盘/冷科技蓝"
      ],
      "prompt": "APP-19 Gentler Dusk Trail：暮色草原摄影、白色 Inter 大标题、暖橙吉祥物、绿色面积图与灰胶囊 tab；禁忌：冷科技蓝或硬核仪表盘。",
      "source_credit": "Screenshots captured from https://gentlerstreak.com/ (redirected to https://gentlerstories.com/gentlerstreak) on 2026-12-25; all trademarks and content belong to Gentler Streak. Used for design research only.",
      "confidence": "medium",
      "notes": "平台：iOS（手机模型）。2026-12-25 采集，官网英文，无 cookie 弹窗。https://gentlerstreak.com/ 重定向到 gentlerstories.com/gentlerstreak；桌面 1440×900、移动 780×1688。移动图放大可见 App 界面：插画头像 + Great Effort Today、绿色面积图 + 黑点线、彩色日点带、Go Gentler Suggestions 胶囊、底部 Today/Health/Workouts/Insights 胶囊 tab；未见其他屏与空状态。",
      "components": [
        "number",
        "card",
        "carousel",
        "month",
        "map",
        "button"
      ],
      "component_note": "暮色绿面积图白卡，大数字、建议轮播、月历和跑步路线",
      "images": {
        "cover": "assets/menu/covers/APP-19.jpg",
        "mobile": "assets/menu/mobile/APP-19.jpg",
        "strip": "assets/menu/strips/APP-19.svg"
      }
    },
    {
      "id": "APP-20",
      "section": "app",
      "slug": "halide",
      "name": "Halide Darkroom",
      "name_zh": "暗房黄标",
      "company": "Halide",
      "source_type": "official",
      "source_url": "https://halide.cam/",
      "summary": "近黑镜头暗纹、宽字距白色大写，只点一笔荧光黄。",
      "palette": [
        {
          "hex": "#010508",
          "role": "ink",
          "label": "Darkroom Black"
        },
        {
          "hex": "#110F10",
          "role": "surface",
          "label": "Camera Shadow"
        },
        {
          "hex": "#FFFFFF",
          "role": "text",
          "label": "Engrave White"
        },
        {
          "hex": "#FCFC54",
          "role": "accent",
          "label": "Display Yellow"
        },
        {
          "hex": "#514D49",
          "role": "muted",
          "label": "Lens Greige"
        },
        {
          "hex": "#F2F2F2",
          "role": "neutral",
          "label": "Silver"
        }
      ],
      "type": {
        "display": "HalideRouterNeue",
        "body": "HalideRouterNeue",
        "fallback": "system-ui, -apple-system, \"Segoe UI\", sans-serif",
        "scale_note": "大标题全大写 48px/400、字距 +1.17px；正文 16px；字重轻而字距宽，像老相机铭牌；Pro 面板用等宽小字。"
      },
      "layout": "近黑 #010508 全屏，顶部白线 logo + “HALIDE MARK III”（MARK III 荧光黄）；中间 iPad 与 iPhone 两台设备斜插悬浮，背景一圈失焦镜头/相机零件暗纹；底部全大写白标题 + 16px 灰说明。iPad 内是 FILM 预设条 + 多列 EXPOSURE/BALANCE 滑块。",
      "motion": "静态截图推断：镜头与设备缓慢悬浮/环绕漂移；滑块拖动时刻度即时点亮黄色；暗房界面只用黄高亮当前参数；转场是黑场淡入，不用弹跳。",
      "signatures": [
        "近黑占 90%，荧光黄 #FCFC54 只给一个词 MARK III、确认按钮与少量刻度",
        "全大写、400 字重、+1.17px 宽字距的铭牌式标题；白色线框圆环 logo",
        "失焦镜头与相机零件铺满背景，像暗房器械平铺；设备斜向 15–20° 悬浮",
        "iPad 内是专业相机编辑台：FILM 预设缩略图 + EXPOSURE/BALANCE 等多列滑块刻度",
        "iPhone 内用胶片窗前预览 + 黄边 “Valencia” 预设卡，屏幕几乎全是画面"
      ],
      "keywords": [
        "暗房黑",
        "荧光黄标",
        "机械相机",
        "宽字距大写",
        "镜头虚化",
        "RAW 滑块",
        "工业铭牌"
      ],
      "when_to_use": [
        "专业相机/影像/修图工具的官网首屏与 Pro 功能展示",
        "需要强调精密、手动控制的暗色控制面板",
        "产品名/Mark 代际的工业铭牌式排版",
        "摄影类产品用整屏暗房氛围做品牌记忆"
      ],
      "avoid": [
        "不要增加彩色区块，只用白/灰/黄",
        "不要用圆润可爱字重或插画，破坏硬核感",
        "不要把大图放在纯黑上却不提升对比",
        "不要用大号衬线或渐变大字，会冲突"
      ],
      "prompt": "APP-20 Halide Darkroom：近黑镜头虚化背景、宽字距白色大写、一点荧光黄，Pro 界面用多列滑块刻度；禁忌：彩色渐变或圆润插画。",
      "source_credit": "Screenshots captured from https://halide.cam/ on 2026-12-25; all trademarks and content belong to Halide. Used for design research only.",
      "confidence": "medium",
      "notes": "平台：iOS/iPadOS。2026-12-25 采集，官网英文，无 cookie 弹窗。桌面 1440×900、移动 780×1688 是同一首屏。官网首屏 iPad/iPhone 模型里可见 Halide Mark III 的 RAW 编辑界面：FILM 预设条、EXPOSURE/BALANCE 多列滑块；其余是相机镜头失焦暗纹。无完整 App Store 截图，导航与空状态未知。",
      "components": [
        "carousel",
        "field",
        "card",
        "dropzone",
        "badge",
        "button"
      ],
      "component_note": "近黑暗房编辑台，胶片预设轮播、参数滑块与 RAW 拖拽导入",
      "images": {
        "cover": "assets/menu/covers/APP-20.jpg",
        "mobile": "assets/menu/mobile/APP-20.jpg",
        "strip": "assets/menu/strips/APP-20.svg"
      }
    },
    {
      "id": "LAY-01",
      "section": "layout",
      "name": "Centered Manifesto",
      "name_zh": "大字宣言",
      "summary": "顶部导航下，用一句超大标题和一行副文案抢占注意力，只留一个主 CTA。",
      "layout": "居中单列；导航 → 超大标题（两行内）→ 一行副文案 → 单个主 CTA → 信任条。",
      "responsive_rule": "≤600：标题 2-3 行，CTA 竖排；600-839：标题保持居中，副文案压到两行内；≥840：整块保持居中、最大宽度 42em。",
      "signatures": [
        "超大标题",
        "单 CTA",
        "大面积留白",
        "信任条 / logo 云"
      ],
      "keywords": [
        "首页",
        "发布页",
        "品牌宣言",
        "大字",
        "居中"
      ],
      "when_to_use": [
        "品牌发布页",
        "SaaS 首页",
        "个人品牌主页"
      ],
      "avoid": [
        "需要高密度信息的产品页",
        "首屏已经有多个并列 CTA"
      ],
      "prompt": "版式 LAY-01 大字宣言：居中单列，超大标题最多两行，只保留一个主 CTA，底部放信任条；避免小字堆叠和多个并列按钮。",
      "system_ref": "LY-01",
      "source_credit": "Layout reference synthesized from observed websites; no screenshot reproduced.",
      "confidence": "high",
      "source_type": "synthesized",
      "components": [
        "button",
        "field",
        "number",
        "badge",
        "toast"
      ],
      "component_note": "居中大字后只留单CTA，配订阅输入与信任数据",
      "images": {
        "cover": "assets/menu/layouts/LAY-01.png"
      }
    },
    {
      "id": "LAY-02",
      "section": "layout",
      "name": "Split Stage",
      "name_zh": "左文右物",
      "summary": "左侧讲价值，右侧放产品界面或物件；两边共享同一条水平基线。",
      "layout": "两栏 5:5 或 6:6；左上标题 + 短说明 + 一个主 CTA，右侧产品图 / UI 视窗；底部可接 logo 条。",
      "responsive_rule": "≤600：改为文案在上、产品图在下，产品图不裁掉关键界面；600-839：仍可左右分栏但间距收窄；≥840：左右分栏，右图可轻微越出容器。",
      "signatures": [
        "左右对分",
        "产品即证据",
        "单一主 CTA",
        "基线对齐"
      ],
      "keywords": [
        "SaaS",
        "产品页",
        "分栏",
        "左右结构",
        "发布页"
      ],
      "when_to_use": [
        "SaaS 官网",
        "开发者工具",
        "金融科技产品页"
      ],
      "avoid": [
        "两边都在讲长文案",
        "右侧图片只是无信息量的装饰图"
      ],
      "prompt": "版式 LAY-02 左文右物：左侧标题、短说明和单一主 CTA，右侧产品 UI/物件，底部接信任条；避免两侧同时长文案。",
      "system_ref": "LY-01",
      "source_credit": "Layout reference synthesized from observed websites; no screenshot reproduced.",
      "confidence": "high",
      "source_type": "synthesized",
      "components": [
        "otp",
        "field",
        "button",
        "card",
        "badge",
        "toast"
      ],
      "component_note": "左文右界面，用登录卡演示验证码、输入框与验证按钮",
      "scene": "split-stage",
      "slots": [
        {
          "id": "split.buy",
          "family": "button",
          "label": "左右分栏购买按钮",
          "default": "pill"
        }
      ],
      "defaults": {
        "split.buy": "pill"
      },
      "images": {
        "cover": "assets/menu/layouts/LAY-02.png"
      }
    },
    {
      "id": "LAY-03",
      "section": "layout",
      "name": "Product Stage",
      "name_zh": "产品舞台",
      "summary": "首屏上半部讲一句话，下半部用整块产品界面作为主角。",
      "layout": "上方标题 + 副文案 + 1-2 个 CTA；下方大幅产品界面，允许圆角遮罩与轻微透视；底部渐隐。",
      "responsive_rule": "≤600：产品界面只保留一个核心视窗，避免横向裁切；600-839：产品界面保持整宽；≥840：产品界面可占 10-12 列。",
      "signatures": [
        "产品界面占主位",
        "上半屏讲一句",
        "大面积产品图",
        "底部渐隐"
      ],
      "keywords": [
        "产品展示",
        "界面截图",
        "SaaS",
        "工具",
        "首屏"
      ],
      "when_to_use": [
        "工具型 SaaS",
        "开发者产品",
        "项目管理 / 协作产品"
      ],
      "avoid": [
        "产品界面本身没有设计细节",
        "首屏还要同时塞价格表和长段说明"
      ],
      "prompt": "版式 LAY-03 产品舞台：上面一句价值主张加 1-2 个 CTA，下面用大幅产品界面占满 10-12 列；避免产品图太小或首屏信息过载。",
      "system_ref": "LY-01",
      "source_credit": "Layout reference synthesized from observed websites; no screenshot reproduced.",
      "confidence": "high",
      "source_type": "synthesized",
      "components": [
        "command",
        "table",
        "number",
        "badge",
        "button",
        "toast"
      ],
      "component_note": "产品大窗主打命令面板，配指标、表格与操作反馈",
      "images": {
        "cover": "assets/menu/layouts/LAY-03.png"
      }
    },
    {
      "id": "LAY-04",
      "section": "layout",
      "name": "Bento Grid",
      "name_zh": "便当格",
      "summary": "用大小不一的格子把多个功能证据放在同一张首屏里；最大格承担主叙事。",
      "layout": "3-4 列不等宽网格；一个大主格 + 2-4 个小格；每格只讲一个点，一格一张图或一个数据。",
      "responsive_rule": "≤600：单列，保留一个主格，其余合并成 2 列小格；600-839：2 列；≥840：3-4 列不等宽。",
      "signatures": [
        "不等宽网格",
        "一格一事",
        "主次格明确",
        "圆角容器"
      ],
      "keywords": [
        "Bento",
        "功能总览",
        "多卖点",
        "网格",
        "卡片"
      ],
      "when_to_use": [
        "功能总览",
        "产品发布页",
        "个人主页"
      ],
      "avoid": [
        "所有格子同尺寸同权重",
        "一张图被切成多格却没有新信息"
      ],
      "prompt": "版式 LAY-04 便当格：3-4 列不等宽网格，一个大主格加 2-4 个小格，一格只讲一个点；避免所有卡片同尺寸同权重。",
      "system_ref": "LY-02",
      "source_credit": "Layout reference synthesized from observed websites; no screenshot reproduced.",
      "confidence": "high",
      "source_type": "synthesized",
      "components": [
        "card",
        "month",
        "number",
        "map",
        "summary",
        "button"
      ],
      "component_note": "便当格用功能卡承载月历、地图、指标与摘要",
      "images": {
        "cover": "assets/menu/layouts/LAY-04.png"
      }
    },
    {
      "id": "LAY-05",
      "section": "layout",
      "name": "Cinema Full-bleed",
      "name_zh": "全幅影院",
      "summary": "用一张有情绪的大图铺满首屏，文案压在图片的安全区上。",
      "layout": "全幅图 / 视频作背景；左上或左中放短标题 + 一句副文案 + 主 CTA；底部可放播放 / 滚动提示。",
      "responsive_rule": "≤600：文案放到图片上半部的纯色安全区，CTA 不压住人脸/主体；600-839：保留全幅；≥840：图片保持全宽，文案限制在 42em 内。",
      "signatures": [
        "全幅影像",
        "情绪优先",
        "文案压在安全区",
        "电影感"
      ],
      "keywords": [
        "电影感",
        "大图",
        "沉浸",
        "娱乐",
        "旅行"
      ],
      "when_to_use": [
        "娱乐 / 流媒体",
        "旅行 / 酒店",
        "品牌活动页"
      ],
      "avoid": [
        "图片没有留出文字安全区",
        "正文很长还要压在大图上"
      ],
      "prompt": "版式 LAY-05 全幅影院：全幅情绪大图作背景，文案放在纯色安全区，主 CTA 不压主体；避免文字覆盖人脸或细节。",
      "system_ref": "LY-01",
      "source_credit": "Layout reference synthesized from observed websites; no screenshot reproduced.",
      "confidence": "high",
      "source_type": "synthesized",
      "components": [
        "carousel",
        "number",
        "badge",
        "timeline",
        "button",
        "toast"
      ],
      "component_note": "全幅轮播叠加评分徽标，底部时间线与CTA收口",
      "images": {
        "cover": "assets/menu/layouts/LAY-05.png"
      }
    },
    {
      "id": "LAY-06",
      "section": "layout",
      "name": "Editorial Longform",
      "name_zh": "编辑长文",
      "summary": "把页面当文章排版：窄栏正文、大标题、大量留白、引用和图表作为节奏点。",
      "layout": "居中窄栏（≈42em）；大标题 → 作者/日期 → 正文 → 引用 / 图表 / 小标题；两侧留白，不使用满宽背景块。",
      "responsive_rule": "≤600：正文全宽，字号 16/26；600-839：正文最大 42em；≥840：保持 42em，允许左侧放目录或右侧放注释。",
      "signatures": [
        "42em 行宽",
        "衬线标题",
        "长留白",
        "编辑式节奏"
      ],
      "keywords": [
        "编辑",
        "文章",
        "研究",
        "长文",
        "阅读"
      ],
      "when_to_use": [
        "研究 / 观点页",
        "设计团队博客",
        "品牌故事"
      ],
      "avoid": [
        "需要扫读的后台表格",
        "信息密度远高于可读性的运营页"
      ],
      "prompt": "版式 LAY-06 编辑长文：居中窄栏约 42em，大标题、短导语、正文、引用/图表形成节奏；避免满宽背景块。",
      "system_ref": "LY-01",
      "source_credit": "Layout reference synthesized from observed websites; no screenshot reproduced.",
      "confidence": "high",
      "source_type": "synthesized",
      "components": [
        "timeline",
        "summary",
        "table",
        "popover",
        "field",
        "button"
      ],
      "component_note": "窄栏长文以时间线与摘要卡分段，脚注用浮层",
      "images": {
        "cover": "assets/menu/layouts/LAY-06.png"
      }
    },
    {
      "id": "LAY-07",
      "section": "layout",
      "name": "Dark Glow",
      "name_zh": "暗夜光晕",
      "summary": "深色底上用一束紫/蓝光晕把主产品托出来；文字克制，留白大于装饰。",
      "layout": "深色全屏；左上标题 + 一句副文案 + 一个主 CTA；右侧/下方产品界面；边缘一束低饱和光晕。",
      "responsive_rule": "≤600：光晕改为顶部渐变，产品界面单列；600-839：产品界面下移；≥840：左右分栏或居中产品舞台。",
      "signatures": [
        "深色底",
        "一束光晕",
        "高对比主标题",
        "紫蓝强调"
      ],
      "keywords": [
        "深色",
        "科技",
        "开发者",
        "AI",
        "光晕"
      ],
      "when_to_use": [
        "开发者工具",
        "AI 产品",
        "夜间产品页"
      ],
      "avoid": [
        "大面积高饱和霓虹",
        "在深色底上使用低对比灰字"
      ],
      "prompt": "版式 LAY-07 暗夜光晕：深色全屏，标题/副文案/一个主 CTA，右侧产品界面，边缘一束低饱和紫蓝光晕；避免高饱和霓虹。",
      "system_ref": "LY-01",
      "source_credit": "Layout reference synthesized from observed websites; no screenshot reproduced.",
      "confidence": "high",
      "source_type": "synthesized",
      "components": [
        "button",
        "card",
        "command",
        "number",
        "badge",
        "toast"
      ],
      "component_note": "深底光晕托起 CTA 与产品窗，命令面板演示 AI 搜索，数字徽标点睛",
      "images": {
        "cover": "assets/menu/layouts/LAY-07.png"
      }
    },
    {
      "id": "LAY-08",
      "section": "layout",
      "name": "Search & Discover",
      "name_zh": "搜索发现",
      "summary": "首屏就是一个搜索框加一组分类入口，把“找东西”作为主叙事。",
      "layout": "居中搜索框 → 分类 chips / 推荐目的地 → 图片卡片流；搜索框是页面第一焦点。",
      "responsive_rule": "≤600：搜索框吸顶，分类横向滚动但不用隐藏式轮播；600-839：搜索框 + 2 列卡片；≥840：搜索框居中，下方 3-4 列卡片。",
      "signatures": [
        "搜索框主位",
        "分类 chips",
        "图片卡片流",
        "发现感"
      ],
      "keywords": [
        "搜索",
        "目录",
        "发现",
        "marketplace",
        "图片网格"
      ],
      "when_to_use": [
        "旅行 / 民宿",
        "电商 / 目录",
        "灵感库 / 图库"
      ],
      "avoid": [
        "没有内容支撑的空搜索框",
        "把搜索藏在折叠菜单里"
      ],
      "prompt": "版式 LAY-08 搜索发现：搜索框是首屏第一焦点，下面放分类 chips 和图片卡片流；移动端保持搜索框可见，避免隐藏搜索。",
      "system_ref": "LY-01",
      "source_credit": "Layout reference synthesized from observed websites; no screenshot reproduced.",
      "confidence": "high",
      "source_type": "synthesized",
      "components": [
        "field",
        "card",
        "badge",
        "popover",
        "toast",
        "button"
      ],
      "component_note": "居中搜索框配分类徽标、图片卡流与筛选浮层，收藏轻提示和按钮收口",
      "images": {
        "cover": "assets/menu/layouts/LAY-08.png"
      }
    },
    {
      "id": "LAY-09",
      "section": "layout",
      "name": "Proof Strip",
      "name_zh": "信任背书",
      "summary": "在 hero 下方用一条 logo 云、数据或客户评价把“谁在用”说清楚。",
      "layout": "hero 之后一条低对比 logo 云 / 3 个数字 / 2-3 条客户引语；每项只读一行。",
      "responsive_rule": "≤600：logo 云分 2 行或横向滚动，数字卡竖排；600-839：logo 一行、数据 3 列；≥840：全部一行，限制在容器内。",
      "signatures": [
        "logo 云",
        "数据证明",
        "低对比",
        "社会证明"
      ],
      "keywords": [
        "信任",
        "客户",
        "logo",
        "数据",
        "社会证明"
      ],
      "when_to_use": [
        "B2B 官网",
        "SaaS 首页",
        "企业服务"
      ],
      "avoid": [
        "没有真实证据的虚构 logo",
        "把信任条做成第二个 hero"
      ],
      "prompt": "版式 LAY-09 信任背书：hero 下方用一行 logo 云、3 个数字或 2-3 条客户引语证明可信度；避免虚构 logo 和过长文案。",
      "system_ref": "LY-01",
      "source_credit": "Layout reference synthesized from observed websites; no screenshot reproduced.",
      "confidence": "high",
      "source_type": "synthesized",
      "components": [
        "number",
        "card",
        "badge",
        "summary",
        "carousel",
        "button"
      ],
      "component_note": "数字与客户引语卡为证，摘要卡、徽标与轮播补强信任，按钮引导转化",
      "images": {
        "cover": "assets/menu/layouts/LAY-09.png"
      }
    },
    {
      "id": "LAY-10",
      "section": "layout",
      "name": "Feed Wall",
      "name_zh": "卡片瀑布",
      "summary": "多条目内容用等高或瀑布流卡片铺开，筛选和分组在顶部或左侧。",
      "layout": "顶部筛选条 → 3-4 列卡片网格；卡片统一为图 + 标题 + 一行元信息；允许左栏筛选。",
      "responsive_rule": "≤600：2 列卡片，筛选收成 chips；600-839：2-3 列；≥840：3-4 列，左侧可放筛选栏。",
      "signatures": [
        "等高卡片",
        "筛选先行",
        "图文节奏",
        "可扫描"
      ],
      "keywords": [
        "目录",
        "列表",
        "卡片墙",
        "内容",
        "筛选"
      ],
      "when_to_use": [
        "内容目录",
        "组件图鉴",
        "项目管理列表"
      ],
      "avoid": [
        "卡片内部再塞嵌套卡片",
        "筛选项超过一屏"
      ],
      "prompt": "版式 LAY-10 卡片瀑布：顶部筛选条加 3-4 列等高卡片，图+标题+一行元信息；移动端 2 列，避免嵌套卡片。",
      "system_ref": "LY-05",
      "source_credit": "Layout reference synthesized from observed websites; no screenshot reproduced.",
      "confidence": "high",
      "source_type": "synthesized",
      "components": [
        "card",
        "badge",
        "field",
        "popover",
        "toast",
        "button"
      ],
      "component_note": "卡片墙配顶部分类徽标与筛选浮层，搜索字段、按钮与轻提示做操作",
      "images": {
        "cover": "assets/menu/layouts/LAY-10.png"
      }
    },
    {
      "id": "LAY-11",
      "section": "layout",
      "name": "App Shell",
      "name_zh": "应用壳",
      "summary": "移动端“顶栏 + 内容 + 底部 tab”的应用骨架，桌面端升级为侧栏 + 内容。",
      "layout": "手机：状态栏 / 顶部标题 → 主内容卡片或列表 → 底部 tab（3-5 个）；桌面：左侧 rail/侧栏 + 主内容。",
      "responsive_rule": "≤600：底部 tab 固定，主内容留出安全区；600-839：可保留 rail；≥840：展开侧栏。",
      "signatures": [
        "底部 tab",
        "顶部标题",
        "列表/卡片为主",
        "桌面侧栏"
      ],
      "keywords": [
        "App",
        "底部导航",
        "侧栏",
        "移动端",
        "壳层"
      ],
      "when_to_use": [
        "iOS / Android App",
        "PWA 工具",
        "日历 / 清单 / 记录类产品"
      ],
      "avoid": [
        "把 marketing hero 硬塞进 tab",
        "底部 tab 超过 5 个"
      ],
      "prompt": "版式 LAY-11 应用壳：移动端顶部标题加底部 3-5 个 tab，主内容用列表或卡片；桌面端升级为侧栏。避免底部 tab 超过 5 个。",
      "system_ref": "LY-04",
      "source_credit": "Layout reference synthesized from observed websites and apps; no screenshot reproduced.",
      "confidence": "high",
      "source_type": "synthesized",
      "components": [
        "card",
        "month",
        "timeline",
        "sortable",
        "number",
        "button"
      ],
      "component_note": "App 壳以卡片、月历、时间线与可排序清单承载记录，数字和按钮操作",
      "images": {
        "cover": "assets/menu/layouts/LAY-11.png"
      }
    },
    {
      "id": "LAY-12",
      "section": "layout",
      "name": "Device Theatre",
      "name_zh": "设备剧场",
      "summary": "用一台或多台真实设备与悬浮 UI 卡片制造“产品就在眼前”的舞台感。",
      "layout": "产品界面放在设备框里；2-3 张悬浮卡片/数据条在设备周围；背景可以是纯色、渐变或带纹理。",
      "responsive_rule": "≤600：只保留 1 台设备 + 1 张悬浮卡，避免裁切；600-839：2 台设备；≥840：2-3 台设备 + 悬浮卡片。",
      "signatures": [
        "设备框",
        "悬浮卡片",
        "舞台感",
        "产品即主角"
      ],
      "keywords": [
        "设备",
        "手机",
        "悬浮卡",
        "App 展示",
        "超级碗"
      ],
      "when_to_use": [
        "App 官网",
        "硬件产品页",
        "消费级 SaaS"
      ],
      "avoid": [
        "设备框里的界面太小看不清",
        "背景装饰比产品更抢眼"
      ],
      "prompt": "版式 LAY-12 设备剧场：真实设备框里放产品界面，周围 2-3 张悬浮卡片；移动端只留一台设备，避免界面太小。",
      "system_ref": "LY-01",
      "source_credit": "Layout reference synthesized from observed websites; no screenshot reproduced.",
      "confidence": "high",
      "source_type": "synthesized",
      "components": [
        "card",
        "map",
        "number",
        "toast",
        "badge",
        "button"
      ],
      "component_note": "设备框内地图界面配悬浮卡片，数字、徽标与轻提示环绕，按钮引导下载",
      "images": {
        "cover": "assets/menu/layouts/LAY-12.png"
      }
    },
    {
      "id": "PAL-01",
      "section": "palette",
      "name": "Apple Mist",
      "name_zh": "苹果雾白",
      "summary": "冷白灰阶 + 一个高纯度蓝色强调，产品图和留白承担叙事。",
      "palette": [
        {
          "hex": "#F5F5F7",
          "role": "bg",
          "label": "Mist"
        },
        {
          "hex": "#FFFFFF",
          "role": "surface",
          "label": "Pure White"
        },
        {
          "hex": "#1D1D1F",
          "role": "text",
          "label": "Graphite"
        },
        {
          "hex": "#86868B",
          "role": "muted",
          "label": "Fog"
        },
        {
          "hex": "#0071E3",
          "role": "accent",
          "label": "Apple Blue"
        },
        {
          "hex": "#D2D2D7",
          "role": "border",
          "label": "Silver Line"
        }
      ],
      "signatures": [
        "冷白灰阶",
        "单一高纯度蓝",
        "低饱和",
        "产品图优先"
      ],
      "keywords": [
        "极简",
        "冷白",
        "科技",
        "苹果",
        "消费电子"
      ],
      "when_to_use": [
        "硬件产品页",
        "消费电子官网",
        "需要高可信度的浅色页面"
      ],
      "avoid": [
        "需要暖调手作感的品牌",
        "高密度后台"
      ],
      "prompt": "配色 PAL-01 苹果雾白：#F5F5F7 背景、#1D1D1F 文字、#0071E3 强调控制在 5% 面积，卡片纯白，用灰阶过渡；避免暖色和高饱和色。",
      "source_url": "https://www.apple.com/",
      "source_credit": "Palette sampled from apple.com screenshot captured 2026-12-25; all trademarks belong to Apple Inc. Used for design research only.",
      "confidence": "high",
      "source_type": "sampled",
      "components": [
        "card",
        "carousel",
        "number",
        "badge",
        "button"
      ],
      "component_note": "冷白硬件页，用商品卡、图集轮播与规格数字示范",
      "images": {
        "cover": "assets/menu/palettes/PAL-01.png"
      }
    },
    {
      "id": "PAL-02",
      "section": "palette",
      "name": "Stripe Aurora",
      "name_zh": "极光金融",
      "summary": "深海军蓝文字 + 紫/蓝/橙光谱色，彩色只出现在一条大面积图像里。",
      "palette": [
        {
          "hex": "#F6F9FC",
          "role": "bg",
          "label": "Cloud"
        },
        {
          "hex": "#FFFFFF",
          "role": "surface",
          "label": "White"
        },
        {
          "hex": "#0A2540",
          "role": "text",
          "label": "Navy"
        },
        {
          "hex": "#635BFF",
          "role": "accent",
          "label": "Iris"
        },
        {
          "hex": "#00D4FF",
          "role": "secondary",
          "label": "Cyan"
        },
        {
          "hex": "#FF5C35",
          "role": "tertiary",
          "label": "Coral"
        }
      ],
      "signatures": [
        "海军蓝文字",
        "紫蓝橙光谱",
        "网格底",
        "浅色页面"
      ],
      "keywords": [
        "金融",
        "Stripe",
        "极光",
        "渐变",
        "开发者"
      ],
      "when_to_use": [
        "金融科技",
        "开发者平台",
        "基础设施产品"
      ],
      "avoid": [
        "把光谱色铺满整页",
        "在正文里使用低对比紫"
      ],
      "prompt": "配色 PAL-02 极光金融：#F6F9FC 背景、#0A2540 深海军蓝文字，紫/蓝/橙光谱只出现在大面积图像里；避免整页铺彩色渐变。",
      "source_url": "https://stripe.com/",
      "source_credit": "Palette sampled from stripe.com screenshot captured 2026-12-25; all trademarks belong to Stripe, Inc. Used for design research only.",
      "confidence": "high",
      "source_type": "sampled",
      "components": [
        "table",
        "number",
        "badge",
        "toast",
        "button"
      ],
      "component_note": "极光金融后台，以交易表、金额指标与状态反馈演示",
      "images": {
        "cover": "assets/menu/palettes/PAL-02.png"
      }
    },
    {
      "id": "PAL-03",
      "section": "palette",
      "name": "Linear Night",
      "name_zh": "线性墨夜",
      "summary": "近黑底 + 冷灰字 + 一支克制的紫蓝强调；光晕只作为产品边缘的低饱和氛围。",
      "palette": [
        {
          "hex": "#08090A",
          "role": "bg",
          "label": "Void"
        },
        {
          "hex": "#1A1B1E",
          "role": "surface",
          "label": "Panel"
        },
        {
          "hex": "#F7F8F8",
          "role": "text",
          "label": "Snow"
        },
        {
          "hex": "#8A8F98",
          "role": "muted",
          "label": "Fog"
        },
        {
          "hex": "#5E6AD2",
          "role": "accent",
          "label": "Indigo"
        },
        {
          "hex": "#2A2B2F",
          "role": "border",
          "label": "Hairline"
        }
      ],
      "signatures": [
        "近黑底",
        "冷灰层级",
        "紫蓝强调",
        "低饱和光晕"
      ],
      "keywords": [
        "深色",
        "开发者",
        "线性",
        "紫蓝",
        "科技"
      ],
      "when_to_use": [
        "开发者工具",
        "AI 产品",
        "夜间产品页"
      ],
      "avoid": [
        "大面积纯黑 + 纯白高对比正文",
        "霓虹光效过强"
      ],
      "prompt": "配色 PAL-03 线性墨夜：#08090A 底、#F7F8F8 字、#5E6AD2 强调，灰阶分出 3 级层次；避免大面积纯黑纯白和霓虹光。",
      "source_url": "https://linear.app/",
      "source_credit": "Palette sampled from linear.app screenshot captured 2026-12-25; all trademarks belong to Linear Orbit, Inc. Used for design research only.",
      "confidence": "high",
      "source_type": "sampled",
      "components": [
        "command",
        "sortable",
        "badge",
        "toast",
        "button"
      ],
      "component_note": "墨夜开发者工具，命令面板配可排序议题与状态徽标",
      "images": {
        "cover": "assets/menu/palettes/PAL-03.png"
      }
    },
    {
      "id": "PAL-04",
      "section": "palette",
      "name": "Notion Paper",
      "name_zh": "手账纸白",
      "summary": "暖白纸底 + 深褐墨字 + 一个极小的红色信号；像一本打开的笔记本。",
      "palette": [
        {
          "hex": "#FFFFFF",
          "role": "bg",
          "label": "Page"
        },
        {
          "hex": "#F7F6F3",
          "role": "surface",
          "label": "Paper"
        },
        {
          "hex": "#37352F",
          "role": "text",
          "label": "Ink"
        },
        {
          "hex": "#787774",
          "role": "muted",
          "label": "Pencil"
        },
        {
          "hex": "#EB5757",
          "role": "accent",
          "label": "Signal Red"
        },
        {
          "hex": "#E9E9E7",
          "role": "border",
          "label": "Ruled Line"
        }
      ],
      "signatures": [
        "暖白纸底",
        "深褐墨字",
        "红色极小面积",
        "柔和边界"
      ],
      "keywords": [
        "笔记",
        "暖白",
        "纸感",
        "中性",
        "工具"
      ],
      "when_to_use": [
        "笔记 / 文档工具",
        "手账风格官网",
        "内容型 SaaS"
      ],
      "avoid": [
        "需要强烈未来感的页面",
        "红色超过 3% 面积"
      ],
      "prompt": "配色 PAL-04 手账纸白：#FFFFFF 页面、#F7F6F3 纸面、#37352F 墨字、#EB5757 只做极小信号；避免冷蓝灰和高饱和大面积色。",
      "source_url": "https://www.notion.com/",
      "source_credit": "Palette sampled from notion.com screenshot captured 2026-12-25; all trademarks belong to Notion Labs, Inc. Used for design research only.",
      "confidence": "high",
      "source_type": "sampled",
      "components": [
        "summary",
        "timeline",
        "calendar",
        "field",
        "badge",
        "button"
      ],
      "component_note": "纸白知识库，摘要卡、更新线与日期筛选表单",
      "images": {
        "cover": "assets/menu/palettes/PAL-04.png"
      }
    },
    {
      "id": "PAL-05",
      "section": "palette",
      "name": "Spotify Nocturne",
      "name_zh": "黑胶暗夜",
      "summary": "近黑内容区 + 极高纯度的绿色品牌信号；绿色只做按钮、状态和图形。",
      "palette": [
        {
          "hex": "#121212",
          "role": "bg",
          "label": "Vinyl"
        },
        {
          "hex": "#181818",
          "role": "surface",
          "label": "Deck"
        },
        {
          "hex": "#FFFFFF",
          "role": "text",
          "label": "Stage Light"
        },
        {
          "hex": "#B3B3B3",
          "role": "muted",
          "label": "Smoke"
        },
        {
          "hex": "#1DB954",
          "role": "accent",
          "label": "Spotify Green"
        },
        {
          "hex": "#282828",
          "role": "border",
          "label": "Amp Line"
        }
      ],
      "signatures": [
        "近黑内容区",
        "高纯度绿",
        "白色粗体",
        "音乐感"
      ],
      "keywords": [
        "音乐",
        "娱乐",
        "深色",
        "绿色",
        "流媒体"
      ],
      "when_to_use": [
        "娱乐 / 音乐产品",
        "深色内容 App",
        "直播 / 播客"
      ],
      "avoid": [
        "大面积绿色作背景",
        "低对比深灰正文"
      ],
      "prompt": "配色 PAL-05 黑胶暗夜：#121212 底、#181818 卡片、#FFFFFF 粗体字，绿色只做按钮/状态/图形；避免大面积绿色背景。",
      "source_url": "https://www.spotify.com/",
      "source_credit": "Palette sampled from spotify.com screenshot captured 2026-12-25; all trademarks belong to Spotify AB. Used for design research only.",
      "confidence": "high",
      "source_type": "sampled",
      "components": [
        "carousel",
        "card",
        "sortable",
        "badge",
        "button"
      ],
      "component_note": "黑胶音乐应用，专辑轮播、歌曲排序队列与播放按钮",
      "images": {
        "cover": "assets/menu/palettes/PAL-05.png"
      }
    },
    {
      "id": "PAL-06",
      "section": "palette",
      "name": "GitHub Primer",
      "name_zh": "开发者白板",
      "summary": "白色主画布 + 冷灰面板 + 蓝色链接，边框清晰但不过重。",
      "palette": [
        {
          "hex": "#FFFFFF",
          "role": "bg",
          "label": "Canvas"
        },
        {
          "hex": "#F6F8FA",
          "role": "surface",
          "label": "Panel"
        },
        {
          "hex": "#24292F",
          "role": "text",
          "label": "Ink"
        },
        {
          "hex": "#57606A",
          "role": "muted",
          "label": "Slate"
        },
        {
          "hex": "#0969DA",
          "role": "accent",
          "label": "Link Blue"
        },
        {
          "hex": "#D0D7DE",
          "role": "border",
          "label": "Hairline"
        }
      ],
      "signatures": [
        "白底灰面板",
        "蓝链接",
        "清晰边框",
        "开发者气质"
      ],
      "keywords": [
        "开发者",
        "代码",
        "白色",
        "文档",
        "GitHub"
      ],
      "when_to_use": [
        "开发者文档",
        "开源项目",
        "技术博客"
      ],
      "avoid": [
        "需要强编辑感或奢侈感的页面",
        "把蓝色用于大面积背景"
      ],
      "prompt": "配色 PAL-06 开发者白板：#FFFFFF 主画布、#F6F8FA 面板、#24292F 文字、#0969DA 链接与强调；避免重阴影和暖色。",
      "source_url": "https://github.com/",
      "source_credit": "Palette sampled from github.com screenshot captured 2026-12-25; all trademarks belong to GitHub, Inc. Used for design research only.",
      "confidence": "high",
      "source_type": "sampled",
      "components": [
        "table",
        "command",
        "dropzone",
        "badge",
        "button"
      ],
      "component_note": "开发者白板，议题表格、命令搜索与附件拖拽区",
      "images": {
        "cover": "assets/menu/palettes/PAL-06.png"
      }
    },
    {
      "id": "PAL-07",
      "section": "palette",
      "name": "Anthropic Ivory",
      "name_zh": "象牙编辑",
      "summary": "象牙纸底 + 炭黑正文 + 赤陶色强调；像一本研究出版物。",
      "palette": [
        {
          "hex": "#F0EEE6",
          "role": "bg",
          "label": "Ivory"
        },
        {
          "hex": "#FAF9F5",
          "role": "surface",
          "label": "Paper"
        },
        {
          "hex": "#141413",
          "role": "text",
          "label": "Charcoal"
        },
        {
          "hex": "#6B6B66",
          "role": "muted",
          "label": "Stone"
        },
        {
          "hex": "#D97757",
          "role": "accent",
          "label": "Terracotta"
        },
        {
          "hex": "#DAD5C7",
          "role": "border",
          "label": "Deckle"
        }
      ],
      "signatures": [
        "象牙纸底",
        "炭黑字",
        "赤陶强调",
        "编辑排版"
      ],
      "keywords": [
        "AI",
        "研究",
        "象牙",
        "编辑",
        "暖色"
      ],
      "when_to_use": [
        "AI / 研究机构",
        "观点与报告页",
        "高端品牌"
      ],
      "avoid": [
        "高饱和科技蓝紫",
        "密集后台表格"
      ],
      "prompt": "配色 PAL-07 象牙编辑：#F0EEE6 象牙底、#141413 炭黑字、#D97757 赤陶强调；避免冷白与霓虹色，留白要大。",
      "source_url": "https://www.anthropic.com/",
      "source_credit": "Palette sampled from anthropic.com screenshot captured 2026-12-25; all trademarks belong to Anthropic. Used for design research only.",
      "confidence": "high",
      "source_type": "sampled",
      "components": [
        "card",
        "pending",
        "summary",
        "timeline",
        "badge",
        "button"
      ],
      "component_note": "象牙研究出版，待审候选卡、摘要与时间线",
      "images": {
        "cover": "assets/menu/palettes/PAL-07.png"
      }
    },
    {
      "id": "PAL-08",
      "section": "palette",
      "name": "Discord Night",
      "name_zh": "社区夜色",
      "summary": "深灰紫底 + 高饱和靛蓝/绿色状态色，适合高密度社区界面。",
      "palette": [
        {
          "hex": "#313338",
          "role": "bg",
          "label": "Night"
        },
        {
          "hex": "#2B2D31",
          "role": "surface",
          "label": "Channel"
        },
        {
          "hex": "#F2F3F5",
          "role": "text",
          "label": "Cloud"
        },
        {
          "hex": "#B5BAC1",
          "role": "muted",
          "label": "Steel"
        },
        {
          "hex": "#5865F2",
          "role": "accent",
          "label": "Blurple"
        },
        {
          "hex": "#57F287",
          "role": "success",
          "label": "Online Green"
        }
      ],
      "signatures": [
        "深灰紫底",
        "靛蓝主强调",
        "高饱和状态色",
        "高密度"
      ],
      "keywords": [
        "社区",
        "游戏",
        "深色",
        "Discord",
        "高密度"
      ],
      "when_to_use": [
        "社区 / 聊天",
        "游戏产品",
        "高密度深色 UI"
      ],
      "avoid": [
        "低密度品牌页",
        "大面积亮蓝背景"
      ],
      "prompt": "配色 PAL-08 社区夜色：#313338 底、#2B2D31 面板、#F2F3F5 字、#5865F2 主强调，绿/黄只做在线与警告状态；避免大面积亮蓝。",
      "source_url": "https://discord.com/",
      "source_credit": "Palette sampled from discord.com screenshot captured 2026-12-25; all trademarks belong to Discord Inc. Used for design research only.",
      "confidence": "high",
      "source_type": "sampled",
      "components": [
        "sortable",
        "popover",
        "badge",
        "toast",
        "button"
      ],
      "component_note": "社区夜色，成员排序列表、浮层菜单与在线状态徽标",
      "images": {
        "cover": "assets/menu/palettes/PAL-08.png"
      }
    },
    {
      "id": "TYP-01",
      "section": "type",
      "name": "System Clarity",
      "name_zh": "系统清晰",
      "summary": "中性无衬线 + 清晰的 48/56 展示字 + 16/26 正文，适合跨设备产品。",
      "display": "SF Pro Display",
      "body": "SF Pro Text",
      "fallback": "-apple-system, BlinkMacSystemFont, \"PingFang SC\", \"Noto Sans SC\", system-ui, sans-serif",
      "scale_note": "展示 48/56 半粗，字距 -0.02em；正文 16/26；说明 12/16。",
      "signatures": [
        "中性无衬线",
        "高可读性",
        "系统字体",
        "中英兼容"
      ],
      "keywords": [
        "系统",
        "干净",
        "中性",
        "苹果",
        "App"
      ],
      "when_to_use": [
        "App",
        "工具类官网",
        "中英双语产品"
      ],
      "avoid": [
        "需要强烈时尚/艺术个性的页面"
      ],
      "prompt": "字体 TYP-01 系统清晰：标题 SF Pro Display 48/56 半粗、字距 -0.02em，正文 SF Pro Text 16/26，中文回退苹方；避免全大写和装饰字体。",
      "source_url": "https://developer.apple.com/design/human-interface-guidelines/typography",
      "source_credit": "Type pairing inspired by Apple HIG and observed product sites; no font files bundled.",
      "confidence": "high",
      "source_type": "inspired",
      "components": [
        "field",
        "otp",
        "alert",
        "toast",
        "button"
      ],
      "component_note": "系统清晰登录页，字段、分格验证码与错误提示",
      "images": {
        "cover": "assets/menu/types/TYP-01.png"
      }
    },
    {
      "id": "TYP-02",
      "section": "type",
      "name": "Geist Technical",
      "name_zh": "技术中性",
      "summary": "略窄的技术无衬线 + 等宽标签，理性、克制、适合开发者产品。",
      "display": "Geist",
      "body": "Geist",
      "fallback": "inter, \"SF Pro Text\", system-ui, sans-serif",
      "scale_note": "展示 56/60 半粗；正文 16/24；标签用 12/16 等宽。",
      "signatures": [
        "技术无衬线",
        "等宽标签",
        "紧凑标题",
        "理性"
      ],
      "keywords": [
        "开发者",
        "技术",
        "Geist",
        "理性",
        "SaaS"
      ],
      "when_to_use": [
        "开发者工具",
        "AI 平台",
        "技术文档首页"
      ],
      "avoid": [
        "需要圆润治愈感的健康/儿童产品"
      ],
      "prompt": "字体 TYP-02 技术中性：标题 Geist 56/60、正文 16/24、标签用等宽 12；避免圆角和花体，保持紧凑理性。",
      "source_url": "https://vercel.com/",
      "source_credit": "Type pairing inspired by observed product sites; no font files bundled.",
      "confidence": "high",
      "source_type": "inspired",
      "components": [
        "command",
        "table",
        "alert",
        "badge",
        "button"
      ],
      "component_note": "技术中性文档，命令搜索、接口表格与提示条",
      "images": {
        "cover": "assets/menu/types/TYP-02.png"
      }
    },
    {
      "id": "TYP-03",
      "section": "type",
      "name": "Editorial Serif",
      "name_zh": "编辑衬线",
      "summary": "大号衬线标题 + 系统无衬线正文，像一本被认真排版的刊物。",
      "display": "New York",
      "body": "SF Pro Text",
      "fallback": "\"New York\", \"Songti SC\", Georgia, serif / -apple-system, BlinkMacSystemFont, \"PingFang SC\", sans-serif",
      "scale_note": "展示 48/52 半粗；正文 16/26；引用可用 22/30 衬线。",
      "signatures": [
        "衬线大标题",
        "无衬线正文",
        "编辑感",
        "大留白"
      ],
      "keywords": [
        "编辑",
        "研究",
        "衬线",
        "长文",
        "高端"
      ],
      "when_to_use": [
        "研究机构",
        "观点长文",
        "设计团队官网"
      ],
      "avoid": [
        "高密度数据表格",
        "非常年轻化的游戏产品"
      ],
      "prompt": "字体 TYP-03 编辑衬线：标题 New York 48/52，正文系统无衬线 16/26，引用用 22/30 衬线；避免整页衬线和花体。",
      "source_url": "https://www.anthropic.com/",
      "source_credit": "Type pairing inspired by editorial websites; no font files bundled.",
      "confidence": "high",
      "source_type": "inspired",
      "components": [
        "card",
        "summary",
        "timeline",
        "badge",
        "button"
      ],
      "component_note": "编辑衬线长文，文章卡、摘要与发表时间线",
      "images": {
        "cover": "assets/menu/types/TYP-03.png"
      }
    },
    {
      "id": "TYP-04",
      "section": "type",
      "name": "Songti Humanist",
      "name_zh": "宋体人文",
      "summary": "宋体标题 + 苹方正文，东方、安静、适合中文阅读与仪式感产品。",
      "display": "Songti SC",
      "body": "PingFang SC",
      "fallback": "\"Songti SC\", \"STSong\", \"Noto Serif SC\", serif / \"PingFang SC\", \"Noto Sans SC\", sans-serif",
      "scale_note": "展示 36/44 半粗；正文 16/28；小标题 22/32。",
      "signatures": [
        "宋体标题",
        "苹方正文",
        "东方气质",
        "大行距"
      ],
      "keywords": [
        "中文",
        "宋体",
        "阅读",
        "东方",
        "人文"
      ],
      "when_to_use": [
        "中文阅读产品",
        "东方品牌",
        "仪式/记录类产品"
      ],
      "avoid": [
        "英文占 90% 的技术开发者页面"
      ],
      "prompt": "字体 TYP-04 宋体人文：标题宋体 36/44，正文苹方 16/28，行距宽松；避免全篇衬线和过小字号。",
      "source_url": "https://developer.apple.com/design/human-interface-guidelines/typography",
      "source_credit": "Type pairing inspired by the workspace design system and Chinese reading products; no font files bundled.",
      "confidence": "high",
      "source_type": "inspired",
      "components": [
        "month",
        "timeline",
        "field",
        "toast",
        "button"
      ],
      "component_note": "宋体人文记录，月周日历、时间线与书写字段",
      "images": {
        "cover": "assets/menu/types/TYP-04.png"
      }
    },
    {
      "id": "TYP-05",
      "section": "type",
      "name": "Mono Data",
      "name_zh": "等宽数据",
      "summary": "等宽字体负责状态、数字和标签，正文仍用系统无衬线。",
      "display": "SF Mono",
      "body": "SF Pro Text",
      "fallback": "\"SF Mono\", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace / -apple-system, BlinkMacSystemFont, sans-serif",
      "scale_note": "等宽标签 12/16；数据 22-28/32；正文 16/26。",
      "signatures": [
        "等宽标签",
        "数据优先",
        "技术感",
        "对齐清晰"
      ],
      "keywords": [
        "等宽",
        "数据",
        "终端",
        "开发者",
        "标签"
      ],
      "when_to_use": [
        "开发者工具",
        "数据面板",
        "命令行产品"
      ],
      "avoid": [
        "长段正文全部用等宽",
        "需要柔软阅读体验的页面"
      ],
      "prompt": "字体 TYP-05 等宽数据：标签/数字用 SF Mono 12/16，数据 22-28/32，正文保持系统无衬线 16/26；避免整段正文用等宽。",
      "source_url": "https://github.com/",
      "source_credit": "Type pairing inspired by developer tools; no font files bundled.",
      "confidence": "high",
      "source_type": "inspired",
      "components": [
        "number",
        "table",
        "badge",
        "toast",
        "button"
      ],
      "component_note": "等宽数据面板，大数字指标、数据表与状态徽标",
      "images": {
        "cover": "assets/menu/types/TYP-05.png"
      }
    },
    {
      "id": "TYP-06",
      "section": "type",
      "name": "Rounded Wellness",
      "name_zh": "圆润疗愈",
      "summary": "圆润无衬线 + 大字号 + 松弛行距，降低压力感，适合健康与陪伴型产品。",
      "display": "SF Pro Rounded",
      "body": "SF Pro Rounded",
      "fallback": "\"SF Pro Rounded\", \"Arial Rounded MT Bold\", ui-rounded, \"PingFang SC\", system-ui, sans-serif",
      "scale_note": "展示 40/48 半粗；正文 16/28；按钮 16/24。",
      "signatures": [
        "圆润字面",
        "松弛行距",
        "低攻击性",
        "陪伴感"
      ],
      "keywords": [
        "健康",
        "疗愈",
        "圆润",
        "陪伴",
        "温和"
      ],
      "when_to_use": [
        "健康 / 冥想",
        "亲子产品",
        "习惯养成"
      ],
      "avoid": [
        "金融风控 / 企业安全等需要锋利感的页面"
      ],
      "prompt": "字体 TYP-06 圆润疗愈：标题与正文都用圆润无衬线，展示 40/48、正文 16/28；避免窄体、全大写和尖锐几何字。",
      "source_url": "https://www.headspace.com/",
      "source_credit": "Type pairing inspired by wellness products; no font files bundled.",
      "confidence": "high",
      "source_type": "inspired",
      "components": [
        "month",
        "number",
        "card",
        "toast",
        "button"
      ],
      "component_note": "圆润疗愈应用，月历打卡、连续天数与陪伴卡片",
      "images": {
        "cover": "assets/menu/types/TYP-06.png"
      }
    },
    {
      "id": "TYP-07",
      "section": "type",
      "name": "Bold Fintech",
      "name_zh": "金融黑体",
      "summary": "大号粗黑体 + 紧字距，用排版制造速度感和力量感。",
      "display": "Helvetica Neue Bold",
      "body": "Helvetica Neue",
      "fallback": "\"Helvetica Neue\", \"Arial Narrow\", \"SF Pro Display\", Arial, sans-serif",
      "scale_note": "展示 56/56 Bold，字距 -0.03em；正文 16/24；数字等宽或紧排。",
      "signatures": [
        "大号粗体",
        "紧字距",
        "高对比",
        "速度感"
      ],
      "keywords": [
        "金融",
        "支付",
        "粗体",
        "速度",
        "黑体"
      ],
      "when_to_use": [
        "金融科技",
        "支付产品",
        "需要力量感的品牌"
      ],
      "avoid": [
        "需要安静阅读的长文",
        "儿童/疗愈产品"
      ],
      "prompt": "字体 TYP-07 金融黑体：标题 Helvetica Neue Bold 56/56、字距 -0.03em，正文 16/24；避免细体和过多字重。",
      "source_url": "https://wise.com/",
      "source_credit": "Type pairing inspired by fintech sites; no font files bundled.",
      "confidence": "high",
      "source_type": "inspired",
      "components": [
        "number",
        "field",
        "table",
        "toast",
        "button"
      ],
      "component_note": "粗黑金融支付，大号金额、转账字段与交易表",
      "images": {
        "cover": "assets/menu/types/TYP-07.png"
      }
    },
    {
      "id": "TYP-08",
      "section": "type",
      "name": "Fashion Didone",
      "name_zh": "高反差时尚",
      "summary": "细衬线大字 + 简洁无衬线正文，适合时尚、美妆与高端品牌。",
      "display": "Didot",
      "body": "Helvetica Neue",
      "fallback": "\"Didot\", \"Bodoni 72\", \"Songti SC\", Georgia, serif / \"Helvetica Neue\", Arial, sans-serif",
      "scale_note": "展示 64/68 常规，字距 -0.01em；正文 14/22；小标签 11/16 大写。",
      "signatures": [
        "高反差衬线",
        "大字号",
        "时尚感",
        "克制正文"
      ],
      "keywords": [
        "时尚",
        "高端",
        "衬线",
        "杂志",
        "美妆"
      ],
      "when_to_use": [
        "时尚 / 美妆",
        "珠宝 / 酒店",
        "高端活动页"
      ],
      "avoid": [
        "开发者工具",
        "需要高可读性的长正文"
      ],
      "prompt": "字体 TYP-08 高反差时尚：标题 Didot 64/68、细粗对比明显，正文 Helvetica Neue 14/22；避免圆润无衬线和花体。",
      "source_url": "https://developer.apple.com/design/human-interface-guidelines/typography",
      "source_credit": "Type pairing inspired by editorial and fashion references; no font files bundled.",
      "confidence": "medium",
      "source_type": "inspired",
      "components": [
        "carousel",
        "card",
        "map",
        "badge",
        "button"
      ],
      "component_note": "高反差时尚刊，商品轮播、活动场地地图与徽标",
      "images": {
        "cover": "assets/menu/types/TYP-08.png"
      }
    },
    {
      "id": "REF-01",
      "section": "reference",
      "name": "Apple Human Interface Guidelines",
      "name_zh": "苹果人机界面指南",
      "summary": "布局、可读性、44pt 触控、Dynamic Type 与平台惯例的官方底线。",
      "author": "Apple",
      "category": "官方指南",
      "url": "https://developer.apple.com/design/human-interface-guidelines/",
      "takeaway": "先读 Layout / Typography / Buttons：触控 44pt、可读性、Dynamic Type、清晰层级。",
      "prompt": "参考 REF-01 Apple HIG：以 44pt 触控、可读性、Dynamic Type 和清晰层级作为交互底线。",
      "signatures": [
        "44pt 触控",
        "Dynamic Type",
        "布局引导",
        "可读性"
      ],
      "keywords": [
        "苹果",
        "HIG",
        "移动端",
        "可访问性"
      ],
      "when_to_use": [
        "iOS / 移动界面",
        "需要无障碍底线的产品"
      ],
      "avoid": [
        "把平台控件原样照搬到 Web 桌面"
      ],
      "source_credit": "Official public reference link; no screenshot reproduced.",
      "confidence": "high",
      "source_type": "official_reference",
      "source_url": "https://developer.apple.com/design/human-interface-guidelines/",
      "components": [
        "button",
        "field",
        "otp",
        "alert",
        "badge",
        "toast"
      ],
      "component_note": "44pt大触控按钮与验证码字段，演示动态字体和可读性底线",
      "images": {
        "cover": "assets/menu/refs/REF-01.png"
      }
    },
    {
      "id": "REF-02",
      "section": "reference",
      "name": "Material Design 3",
      "name_zh": "Material 设计 3",
      "summary": "五档断点、4/8/12 栅格、canonical layouts 与设计 token 的系统化指南。",
      "author": "Google",
      "category": "官方指南",
      "url": "https://m3.material.io/",
      "takeaway": "用 breakpoint、canonical layouts、spacing scale 和 semantic color roles 组织响应式页面。",
      "prompt": "参考 REF-02 Material 3：使用五档断点、canonical layouts、8dp 间距与 semantic color roles。",
      "signatures": [
        "五档断点",
        "Canonical layouts",
        "8dp 间距",
        "Color roles"
      ],
      "keywords": [
        "Material",
        "Google",
        "栅格",
        "响应式"
      ],
      "when_to_use": [
        "Android / Web 响应式",
        "需要系统化布局的项目"
      ],
      "avoid": [
        "把 8dp 和另一套 4px 系统混用于同一页面"
      ],
      "source_credit": "Official public reference link; no screenshot reproduced.",
      "confidence": "high",
      "source_type": "official_reference",
      "source_url": "https://m3.material.io/",
      "components": [
        "summary",
        "table",
        "button",
        "field",
        "badge",
        "month"
      ],
      "component_note": "断点切换下用摘要卡、数据表与月历演示栅格与间距体系",
      "images": {
        "cover": "assets/menu/refs/REF-02.png"
      }
    },
    {
      "id": "REF-03",
      "section": "reference",
      "name": "WCAG 2.2",
      "name_zh": "WCAG 无障碍标准",
      "summary": "对比度、键盘焦点、语义、触控与动态内容的可验证底线。",
      "author": "W3C",
      "category": "标准",
      "url": "https://www.w3.org/TR/WCAG22/",
      "takeaway": "正文对比度 ≥4.5:1、大文本 ≥3:1、焦点可见、语义与标签可读、不能只靠颜色传达状态。",
      "prompt": "参考 REF-03 WCAG 2.2：正文对比度 ≥4.5:1、焦点可见、语义完整、状态不只靠颜色。",
      "signatures": [
        "4.5:1 对比",
        "可见焦点",
        "语义结构",
        "不只靠颜色"
      ],
      "keywords": [
        "无障碍",
        "对比度",
        "焦点",
        "语义"
      ],
      "when_to_use": [
        "所有网页",
        "需要合规/公共服务的产品"
      ],
      "avoid": [
        "为了视觉牺牲正文对比度"
      ],
      "source_credit": "Official public standard link; no screenshot reproduced.",
      "confidence": "high",
      "source_type": "official_reference",
      "source_url": "https://www.w3.org/TR/WCAG22/",
      "components": [
        "field",
        "calendar",
        "button",
        "alert",
        "badge",
        "toast"
      ],
      "component_note": "可访问的日期选择器表单，验证焦点、对比度与语义错误提示",
      "images": {
        "cover": "assets/menu/refs/REF-03.png"
      }
    },
    {
      "id": "REF-04",
      "section": "reference",
      "name": "Refactoring UI",
      "name_zh": "重构 UI",
      "summary": "从灰度层级、留白、光影、颜色和组件状态解释“为什么看起来专业”。",
      "author": "Adam Wathan & Steve Schoger",
      "category": "书",
      "url": "https://www.refactoringui.com/",
      "takeaway": "先做灰度层级、再上色；用间距与对比建立层级；按钮、表单、空状态都要有完整状态。",
      "prompt": "参考 REF-04 Refactoring UI：先灰度排序，再上色；用间距与对比建立层级。",
      "signatures": [
        "灰度先行",
        "间距分组",
        "光影层级",
        "完整状态"
      ],
      "keywords": [
        "UI",
        "层级",
        "颜色",
        "留白"
      ],
      "when_to_use": [
        "任何界面的诊断与翻修"
      ],
      "avoid": [
        "把书中规则当成唯一审美"
      ],
      "source_credit": "Public book site; no book content reproduced.",
      "confidence": "high",
      "source_type": "official_reference",
      "source_url": "https://www.refactoringui.com/",
      "components": [
        "card",
        "button",
        "field",
        "alert",
        "badge",
        "pending"
      ],
      "component_note": "卡片、按钮与表单展示各状态，用灰度层级与间距建立主次",
      "images": {
        "cover": "assets/menu/refs/REF-04.png"
      }
    },
    {
      "id": "REF-05",
      "section": "reference",
      "name": "The Elements of Typographic Style",
      "name_zh": "排版风格的元素",
      "summary": "字体选择、行宽、行距、对齐与页面节奏的经典排版原则。",
      "author": "Robert Bringhurst",
      "category": "书",
      "url": "https://en.wikipedia.org/wiki/The_Elements_of_Typographic_Style",
      "takeaway": "正文行宽约 45-75 字符、行距与字号成比例、少用字重、让版面节奏服务于阅读。",
      "prompt": "参考 REF-05 排版风格的元素：控制行宽与行距，少用字重，让排版节奏服务于阅读。",
      "signatures": [
        "行宽 45-75ch",
        "比例行距",
        "少用字重",
        "阅读节奏"
      ],
      "keywords": [
        "排版",
        "字体",
        "行宽",
        "阅读"
      ],
      "when_to_use": [
        "长文 / 文档 / 编辑型页面"
      ],
      "avoid": [
        "用超过 3 种字重和 2 种字体"
      ],
      "source_credit": "Public reference entry; no book content reproduced.",
      "confidence": "high",
      "source_type": "official_reference",
      "source_url": "https://en.wikipedia.org/wiki/The_Elements_of_Typographic_Style",
      "components": [
        "card",
        "summary",
        "field",
        "timeline",
        "badge",
        "button"
      ],
      "component_note": "长文卡片配摘要与章节时间线，演示65字符行宽和行距节奏",
      "images": {
        "cover": "assets/menu/refs/REF-05.png"
      }
    },
    {
      "id": "REF-06",
      "section": "reference",
      "name": "Vercel Web Interface Guidelines",
      "name_zh": "Vercel Web 界面指南",
      "summary": "面向现代 Web 的交互、无障碍、性能与内容检查清单。",
      "author": "Vercel",
      "category": "检查清单",
      "url": "https://github.com/vercel-labs/web-interface-guidelines",
      "takeaway": "检查键盘焦点、表单标签、loading/error/empty、对比度、内容顺序与 375/1280 的真实渲染。",
      "prompt": "参考 REF-06 Vercel Web Interface Guidelines：检查键盘、表单、状态、对比度和 375/1280 真实渲染。",
      "signatures": [
        "键盘可达",
        "状态完整",
        "真实渲染",
        "检查清单"
      ],
      "keywords": [
        "Web",
        "交互",
        "检查清单",
        "可访问性"
      ],
      "when_to_use": [
        "Web 产品",
        "设计验收"
      ],
      "avoid": [
        "只读规则不跑页面"
      ],
      "source_credit": "Official public repository link; no content reproduced.",
      "confidence": "high",
      "source_type": "official_reference",
      "source_url": "https://github.com/vercel-labs/web-interface-guidelines",
      "components": [
        "field",
        "dropzone",
        "button",
        "alert",
        "pending",
        "toast"
      ],
      "component_note": "上传表单的加载空态与错误提示，检查键盘、对比度和真实渲染",
      "images": {
        "cover": "assets/menu/refs/REF-06.png"
      }
    },
    {
      "id": "REF-07",
      "section": "reference",
      "name": "WAI-ARIA Authoring Practices",
      "name_zh": "ARIA 编写实践",
      "summary": "常见交互组件的键盘与语义模式：dialog、menu、tabs、tooltip 等。",
      "author": "W3C WAI",
      "category": "标准",
      "url": "https://www.w3.org/WAI/ARIA/apg/",
      "takeaway": "用原生语义优先；dialog 要能 Esc 关闭、焦点回位；menu/tabs 要支持方向键和明确状态。",
      "prompt": "参考 REF-07 ARIA APG：用原生语义，dialog 支持 Esc 与焦点回位，menu/tabs 支持键盘。",
      "signatures": [
        "原生语义",
        "键盘模式",
        "焦点管理",
        "组件状态"
      ],
      "keywords": [
        "ARIA",
        "键盘",
        "焦点",
        "Dialog"
      ],
      "when_to_use": [
        "自定义交互组件",
        "弹层 / 菜单 / Tabs"
      ],
      "avoid": [
        "用 div 模拟按钮却没有键盘支持"
      ],
      "source_credit": "Official public standard link; no content reproduced.",
      "confidence": "high",
      "source_type": "official_reference",
      "source_url": "https://www.w3.org/WAI/ARIA/apg/",
      "components": [
        "button",
        "popover",
        "command",
        "sortable",
        "badge",
        "field"
      ],
      "component_note": "键盘驱动的浮层菜单、命令面板与可排序列表演示焦点管理",
      "images": {
        "cover": "assets/menu/refs/REF-07.png"
      }
    },
    {
      "id": "REF-08",
      "section": "reference",
      "name": "Impeccable Craft Floor",
      "name_zh": "Impeccable 工艺底线",
      "summary": "流行设计 Skill 的反模式与工艺底线：避免 AI 模板感，先方向、再 token、再验证。",
      "author": "Paul Bakaus / Impeccable",
      "category": "Skill / 反模式",
      "url": "https://github.com/pbakaus/impeccable",
      "takeaway": "把“不要做什么”写成清单：渐变文字、无意义 eyebrow、嵌套卡片、同尺寸三连、无节制动效。",
      "prompt": "参考 REF-08 Impeccable Craft Floor：先选方向再写代码，检查 AI 模板感与反模式。",
      "signatures": [
        "反模式清单",
        "先方向",
        "工艺底线",
        "真实渲染"
      ],
      "keywords": [
        "反模式",
        "craft",
        "AI 模板感",
        "设计检查"
      ],
      "when_to_use": [
        "任何设计审查",
        "从 0 到 1 的页面"
      ],
      "avoid": [
        "把反模式清单当成禁止一切风格的教条"
      ],
      "source_credit": "Public repository link; no content reproduced. Popular-skill survey: 21 skills, 2026-12-25.",
      "confidence": "high",
      "source_type": "official_reference",
      "source_url": "https://github.com/pbakaus/impeccable",
      "components": [
        "table",
        "button",
        "badge",
        "alert",
        "number",
        "summary"
      ],
      "component_note": "反模式审核表与评分数字，用徽标和提示条标出AI模板感",
      "images": {
        "cover": "assets/menu/refs/REF-08.png"
      }
    },
    {
      "id": "REF-09",
      "section": "reference",
      "name": "Designing Fluid Interfaces",
      "name_zh": "流体界面设计",
      "summary": "Apple WWDC 的动效与手势原则：即时响应、可中断、速度交接、动量与弹簧。",
      "author": "Apple WWDC 2018",
      "category": "视频 / 动效",
      "url": "https://developer.apple.com/videos/play/wwdc2018/803/",
      "takeaway": "响应要立刻、手势可中断、速度必须在动画之间交接；高频操作不加装饰动画。",
      "prompt": "参考 REF-09 流体界面：立即响应、可中断、速度交接、尊重 reduced-motion。",
      "signatures": [
        "即时响应",
        "可中断",
        "速度交接",
        "弹簧"
      ],
      "keywords": [
        "动效",
        "手势",
        "Apple",
        "交互"
      ],
      "when_to_use": [
        "移动端手势",
        "弹层 / 拖拽",
        "高频操作"
      ],
      "avoid": [
        "每个区块都做入场动画"
      ],
      "source_credit": "Official public video link; no content reproduced.",
      "confidence": "high",
      "source_type": "official_reference",
      "source_url": "https://developer.apple.com/videos/play/wwdc2018/803/",
      "components": [
        "sortable",
        "carousel",
        "map",
        "popover",
        "toast",
        "button"
      ],
      "component_note": "拖拽排序、轮播与地图手势，演示即时响应、动量与弹簧",
      "images": {
        "cover": "assets/menu/refs/REF-09.png"
      }
    },
    {
      "id": "REF-10",
      "section": "reference",
      "name": "Design Tokens Format",
      "name_zh": "设计 Token 格式",
      "summary": "W3C DTCG 的设计 token 文件格式，适合跨工具、跨平台共享变量。",
      "author": "W3C Design Tokens CG",
      "category": "标准",
      "url": "https://tr.designtokens.org/format/",
      "takeaway": "用单一真源管理 primitive / semantic / component 三层 token，并让页面只消费语义 token。",
      "prompt": "参考 REF-10 DTCG：primitive → semantic → component 三层 token，页面只消费语义 token。",
      "signatures": [
        "单一真源",
        "三层 token",
        "跨平台",
        "可审计"
      ],
      "keywords": [
        "Design Tokens",
        "DTCG",
        "变量",
        "跨平台"
      ],
      "when_to_use": [
        "设计系统",
        "多端产品",
        "设计到代码交付"
      ],
      "avoid": [
        "在页面里写零散 hex/px"
      ],
      "source_credit": "Official public standard link; no content reproduced.",
      "confidence": "high",
      "source_type": "official_reference",
      "source_url": "https://tr.designtokens.org/format/",
      "components": [
        "table",
        "field",
        "badge",
        "number",
        "popover",
        "button"
      ],
      "component_note": "Token表配筛选与大数字，用徽标和浮层演示三层变量审计",
      "images": {
        "cover": "assets/menu/refs/REF-10.png"
      }
    }
  ],
  "images_checked_at": "2026-12-25",
  "motion_presets": [
    {
      "id": "MO-01",
      "name": "Fade Up 淡入上移",
      "motionClass": "mo-fade-up",
      "timing": "300ms / ease-enter",
      "summary": "命名动效预设：Fade Up 淡入上移。",
      "appearance": "opacity 0→1 + translateY 8px→0。",
      "whenToUse": "区块和卡片首次进入、列表项出现。"
    },
    {
      "id": "MO-02",
      "name": "Fade In 淡入",
      "motionClass": "mo-fade-in",
      "timing": "200ms / ease-standard",
      "summary": "命名动效预设：Fade In 淡入。",
      "appearance": "仅 opacity 0→1。",
      "whenToUse": "图片、蒙层、提示条出现。"
    },
    {
      "id": "MO-03",
      "name": "Scale In 缩放入场",
      "motionClass": "mo-scale-in",
      "timing": "300ms / ease-emphasized",
      "summary": "命名动效预设：Scale In 缩放入场。",
      "appearance": "opacity 0→1 + scale 0.96→1。",
      "whenToUse": "弹窗、菜单、卡片入场。"
    },
    {
      "id": "MO-04",
      "name": "Slide In Right 右侧滑入",
      "motionClass": "mo-slide-in-right",
      "timing": "300ms / ease-enter",
      "summary": "命名动效预设：Slide In Right 右侧滑入。",
      "appearance": "opacity 0→1 + translateX 16px→0。",
      "whenToUse": "抽屉、侧栏、辅助面板。"
    },
    {
      "id": "MO-05",
      "name": "Stagger List 列表错峰",
      "motionClass": "mo-stagger",
      "timing": "200ms × 子项 / ease-enter",
      "summary": "命名动效预设：Stagger List 列表错峰。",
      "appearance": "子项依次 Fade Up，每项延迟 35% instant。",
      "whenToUse": "3–5 项列表或卡片组首次进入。"
    },
    {
      "id": "MO-06",
      "name": "Press Scale 按压缩放",
      "motionClass": "mo-press",
      "timing": "100ms / ease-standard",
      "summary": "命名动效预设：Press Scale 按压缩放。",
      "appearance": "active / 演示时 scale(0.97)。",
      "whenToUse": "按钮、图标按钮、可点击卡片。"
    },
    {
      "id": "MO-07",
      "name": "Hover Lift 悬停浮起",
      "motionClass": "mo-hover-lift",
      "timing": "200ms / ease-standard",
      "summary": "命名动效预设：Hover Lift 悬停浮起。",
      "appearance": "hover / 演示时上移 2px + shadow-2。",
      "whenToUse": "可点击卡片、资源项（指针设备）。"
    },
    {
      "id": "MO-08",
      "name": "Toast Slide 消息滑入",
      "motionClass": "mo-toast-in",
      "timing": "200ms / ease-emphasized",
      "summary": "命名动效预设：Toast Slide 消息滑入。",
      "appearance": "从下方滑入 8px + scale 0.98→1。",
      "whenToUse": "UiToast 出现；离开用 150ms ease-exit。"
    },
    {
      "id": "MO-09",
      "name": "Digit Roll 数字滚动",
      "motionClass": "mo-digit-roll",
      "timing": "300ms / ease-emphasized",
      "summary": "命名动效预设：Digit Roll 数字滚动。",
      "appearance": "两行数字垂直滚动，等宽数字防抖动。",
      "whenToUse": "UiAnimatedNumber、指标变化。"
    },
    {
      "id": "MO-10",
      "name": "Carousel Snap 滑动吸附",
      "motionClass": "mo-snap-x",
      "timing": "原生滚动 / 无 duration",
      "summary": "命名动效预设：Carousel Snap 滑动吸附。",
      "appearance": "横向滚动 + scroll-snap x mandatory。",
      "whenToUse": "UiCarousel、横向卡片轨道。"
    },
    {
      "id": "MO-11",
      "name": "Drag Lift 拖拽浮起",
      "motionClass": "mo-drag-lift",
      "timing": "150ms / ease-standard",
      "summary": "命名动效预设：Drag Lift 拖拽浮起。",
      "appearance": "拖动时上移 4px、scale 1.02、opacity 0.86 + shadow-2。",
      "whenToUse": "UiSortableList 拖动中的条目。"
    },
    {
      "id": "MO-12",
      "name": "Popover Pop 浮层弹出",
      "motionClass": "mo-popover-pop",
      "timing": "200ms / ease-emphasized",
      "summary": "命名动效预设：Popover Pop 浮层弹出。",
      "appearance": "从锚点方向 scale 0.96→1 + 上移 4px→0。",
      "whenToUse": "UiPopover、菜单、Tooltip。"
    },
    {
      "id": "MO-13",
      "name": "Map Zoom 地图缩放",
      "motionClass": "mo-map-zoom",
      "timing": "300ms / ease-emphasized",
      "summary": "命名动效预设：Map Zoom 地图缩放。",
      "appearance": "scale 1→1.08→1 的缩放呼吸；真实地图用 MapLibre easeTo。",
      "whenToUse": "UiMap 缩放与定位回中。"
    },
    {
      "id": "MO-14",
      "name": "Caret Blink 光标闪烁",
      "motionClass": "mo-caret-blink",
      "timing": "500ms / steps(2)",
      "summary": "命名动效预设：Caret Blink 光标闪烁。",
      "appearance": "500ms steps(2) 无限闪烁；reduced-motion 时静止。",
      "whenToUse": "UiOTPInput 与输入聚焦。"
    },
    {
      "id": "MO-15",
      "name": "Skeleton Pulse 骨架呼吸",
      "motionClass": "mo-skeleton-pulse",
      "timing": "1s / ease-standard",
      "summary": "命名动效预设：Skeleton Pulse 骨架呼吸。",
      "appearance": "opacity 0.55↔1 循环。",
      "whenToUse": "加载中的卡片与列表占位。"
    },
    {
      "id": "MO-16",
      "name": "Spinner 旋转加载",
      "motionClass": "mo-spin",
      "timing": "1s / linear",
      "summary": "命名动效预设：Spinner 旋转加载。",
      "appearance": "linear 1s 无限旋转，仅用于小范围加载。",
      "whenToUse": "按钮 loading、局部刷新。"
    },
    {
      "id": "MO-17",
      "name": "Reduced Motion 减弱动效",
      "motionClass": "",
      "timing": "系统偏好驱动",
      "summary": "命名动效预设：Reduced Motion 减弱动效。",
      "appearance": "prefers-reduced-motion 下关闭动画、取消过渡与 transform 复位。",
      "whenToUse": "所有动效必须支持；开启后不播放装饰动画。"
    }
  ],
  "component_system": {
    "schema": "design-menu-components/1",
    "version": "4.1.0",
    "updated": "2026-12-26",
    "source": "Workspace atlas CP-01…CP-20 + design-system.css; recipes classified by subagents.",
    "note": "Component families add a live component sandbox on top of each Design Menu card. Recipes are recommended component sets, not a literal inventory of the source website.",
    "families": [
      {
        "id": "button",
        "atlas_id": "CP-12",
        "name": "DsButton",
        "name_zh": "按钮",
        "group": "行动 Action",
        "summary": "主/次/幽灵/大号按钮；CTA 与操作。",
        "default_variant": "solid",
        "variants": [
          {
            "id": "solid",
            "label": "实心",
            "hint": "主按钮用强调色实心填充；次按钮描边；补充操作可用文字。"
          },
          {
            "id": "outline",
            "label": "描边",
            "hint": "主按钮只用强调色描边；次按钮为幽灵文字；减少大面积实心色。"
          },
          {
            "id": "pill",
            "label": "胶囊",
            "hint": "按钮全圆角胶囊，主按钮强调色填充；保留高 44px 的触控区。"
          },
          {
            "id": "ghost",
            "label": "幽灵",
            "hint": "按钮只用文字与轻底色，无实心大色块；悬停时出现浅色背景。"
          },
          {
            "id": "soft",
            "label": "柔色",
            "hint": "主按钮改成浅色底 + 深色字，声量更低。"
          },
          {
            "id": "block",
            "label": "通栏",
            "hint": "主按钮拉满整行，其他操作退成轻量文字按钮。"
          },
          {
            "id": "loading",
            "label": "加载",
            "hint": "主按钮显示加载指示与「处理中」，尺寸不跳。"
          }
        ],
        "notes": {
          "do": [
            "每个视图只留一个主操作，主按钮用醒目色。",
            "主次操作靠填充/描边区分，别只靠字号。"
          ],
          "avoid": [
            "同一行放两个同权重主按钮。",
            "把图标当按钮却没有文字或 aria-label。"
          ],
          "a11y": [
            "落地用原生 button；图标按钮加 aria-label。",
            "可点击区域至少 44×44，按压缩放不能替代 focus-visible。"
          ]
        },
        "design": {
          "colors": [
            "accent",
            "on-accent",
            "ink",
            "bg",
            "surface",
            "line"
          ],
          "type": "14 / 22 · semibold",
          "radius": "--radius-sm",
          "density": "--control-md · gap --space-8"
        },
        "motions": [
          {
            "preset": "MO-06",
            "trigger": "按下"
          },
          {
            "preset": "MO-07",
            "trigger": "悬停"
          }
        ],
        "axes": {
          "legacy": {
            "solid": [
              "solid",
              "round",
              "auto",
              "idle"
            ],
            "outline": [
              "outline",
              "round",
              "auto",
              "idle"
            ],
            "pill": [
              "solid",
              "pill",
              "auto",
              "idle"
            ],
            "ghost": [
              "ghost",
              "round",
              "auto",
              "idle"
            ],
            "soft": [
              "soft",
              "round",
              "auto",
              "idle"
            ],
            "block": [
              "solid",
              "round",
              "block",
              "idle"
            ],
            "loading": [
              "solid",
              "round",
              "auto",
              "loading"
            ]
          },
          "groups": [
            {
              "key": "appearance",
              "label": "外观",
              "default": "solid",
              "options": [
                [
                  "solid",
                  "实心"
                ],
                [
                  "outline",
                  "描边"
                ],
                [
                  "ghost",
                  "幽灵"
                ],
                [
                  "soft",
                  "柔色"
                ]
              ]
            },
            {
              "key": "shape",
              "label": "形状",
              "default": "round",
              "options": [
                [
                  "round",
                  "圆角"
                ],
                [
                  "pill",
                  "胶囊"
                ]
              ]
            },
            {
              "key": "width",
              "label": "宽度",
              "default": "auto",
              "options": [
                [
                  "auto",
                  "自适应"
                ],
                [
                  "block",
                  "通栏"
                ]
              ]
            },
            {
              "key": "state",
              "label": "状态",
              "default": "idle",
              "options": [
                [
                  "idle",
                  "默认"
                ],
                [
                  "loading",
                  "加载"
                ]
              ]
            }
          ],
          "class_map": {
            "appearance.outline": ".dmp-actions--outline",
            "appearance.ghost": ".dmp-actions--ghost",
            "appearance.soft": ".dmp-actions--soft",
            "shape.pill": ".dmp-actions--pill",
            "width.block": ".dmp-actions--block",
            "state.loading": ".dmp-btn--loading"
          }
        }
      },
      {
        "id": "field",
        "atlas_id": "CP-14",
        "name": "DsField",
        "name_zh": "表单字段",
        "group": "输入 Input",
        "summary": "标签 + 输入框 + 提示；表单、搜索与订阅。",
        "default_variant": "boxed",
        "variants": [
          {
            "id": "boxed",
            "label": "方框",
            "hint": "标签在上，输入框使用包围式描边，提示文字在下。"
          },
          {
            "id": "underline",
            "label": "下划线",
            "hint": "输入只保留底部细线，无四周边框；标签与提示仍保留。"
          },
          {
            "id": "search",
            "label": "搜索",
            "hint": "带前置搜索图标的单行输入，无标签，适合全局搜索。"
          },
          {
            "id": "area",
            "label": "多行",
            "hint": "多行文本域 + 标签 + 字符提示，可用于写一段话。"
          },
          {
            "id": "floating",
            "label": "浮动",
            "hint": "占位文案变成浮动标签，聚焦时上移到边线上。"
          },
          {
            "id": "filled",
            "label": "填色",
            "hint": "输入框以浅色填底代替边框，更轻更柔和。"
          }
        ],
        "notes": {
          "do": [
            "标签永远可见；placeholder 只做示例，不代替 label。",
            "错误信息写在输入框下方，并关联 aria-describedby。"
          ],
          "avoid": [
            "只用颜色表示错误/成功。",
            "把输入框做成低于 44px 的装饰条。"
          ],
          "a11y": [
            "input 关联 label；错误/帮助有 id 并被 aria-describedby 引用。",
            "搜索框用 type=search，提交键可键盘到达。"
          ]
        },
        "design": {
          "colors": [
            "surface",
            "ink",
            "muted",
            "line",
            "accent"
          ],
          "type": "16 / 26 · regular",
          "radius": "--radius-sm",
          "density": "--control-md"
        },
        "motions": [
          {
            "preset": "MO-14",
            "trigger": "聚焦"
          }
        ],
        "axes": {
          "legacy": {
            "boxed": [
              "boxed",
              "empty"
            ],
            "underline": [
              "underline",
              "empty"
            ],
            "search": [
              "search",
              "empty"
            ],
            "area": [
              "area",
              "empty"
            ],
            "floating": [
              "floating",
              "empty"
            ],
            "filled": [
              "filled",
              "empty"
            ]
          },
          "groups": [
            {
              "key": "control",
              "label": "控件样式",
              "default": "boxed",
              "options": [
                [
                  "boxed",
                  "方框"
                ],
                [
                  "underline",
                  "下划线"
                ],
                [
                  "search",
                  "搜索"
                ],
                [
                  "area",
                  "多行"
                ],
                [
                  "floating",
                  "浮动"
                ],
                [
                  "filled",
                  "填色"
                ]
              ]
            },
            {
              "key": "state",
              "label": "输入状态",
              "default": "empty",
              "options": [
                [
                  "empty",
                  "空"
                ],
                [
                  "typing",
                  "输入中"
                ],
                [
                  "error",
                  "错误"
                ],
                [
                  "disabled",
                  "禁用"
                ]
              ]
            }
          ],
          "label_all": true,
          "ui_caption": "控件样式 × 输入状态 · 场景标签与输入内容不变。",
          "ui_note": "只改当前字段的控件样式或输入状态；场景标签与输入值保持稳定。"
        }
      },
      {
        "id": "card",
        "atlas_id": "CP-13",
        "name": "DsCard",
        "name_zh": "卡片",
        "group": "内容 Content",
        "summary": "内容卡片、功能卡、文章卡、商品卡。",
        "default_variant": "elevated",
        "variants": [
          {
            "id": "elevated",
            "label": "浮起",
            "hint": "卡片用轻阴影浮在背景上，留白与圆角更明显。"
          },
          {
            "id": "outlined",
            "label": "描边",
            "hint": "卡片用细描边区分轮廓，不使用明显阴影。"
          },
          {
            "id": "flat",
            "label": "平铺",
            "hint": "卡片用低对比底色平铺，无阴影；层次靠留白和字号。"
          },
          {
            "id": "split",
            "label": "分栏",
            "hint": "左文右图的横向内容卡，图文分成两栏；窄屏改为堆叠。"
          },
          {
            "id": "cover",
            "label": "封面",
            "hint": "图占上半，文字压在下缘的暗部上，像杂志封面。"
          },
          {
            "id": "list",
            "label": "列表",
            "hint": "卡片收成横向排布，图小字大，适合列表流。"
          },
          {
            "id": "selectable",
            "label": "可选",
            "hint": "卡角带勾选圆点，整卡是可选中的卡片。"
          }
        ],
        "notes": {
          "do": [
            "一张卡只承担一个主题；标题、说明、元信息按层级排。",
            "整卡可点时，给清晰 hover 与键盘焦点。"
          ],
          "avoid": [
            "全页面每张卡都加阴影和大圆角，层次会糊。",
            "卡片内再嵌套整张可点击卡片。"
          ],
          "a11y": [
            "如果整卡可点击，用真实链接/按钮包标题。",
            "别只靠 hover 才显示关键操作。"
          ]
        },
        "design": {
          "colors": [
            "surface",
            "ink",
            "muted",
            "line",
            "accent"
          ],
          "type": "display 18 / 28 · body 14 / 22",
          "radius": "--radius-lg",
          "density": "16px 内距 · 16px gap"
        },
        "motions": [
          {
            "preset": "MO-07",
            "trigger": "悬停"
          }
        ]
      },
      {
        "id": "badge",
        "atlas_id": "CP-15",
        "name": "DsBadge",
        "name_zh": "徽标",
        "group": "内容 Content",
        "summary": "状态、分类、标签徽标。",
        "default_variant": "soft",
        "variants": [
          {
            "id": "soft",
            "label": "柔色",
            "hint": "徽标用强调色的浅底，文字用同色系深色。"
          },
          {
            "id": "outline",
            "label": "描边",
            "hint": "透明底 + 细描边，文字使用当前墨色。"
          },
          {
            "id": "solid",
            "label": "实心",
            "hint": "徽标用强调色实心填充，文字使用对比色。"
          },
          {
            "id": "dot",
            "label": "圆点",
            "hint": "小圆点 + 文字，用来标状态而不是装饰。"
          },
          {
            "id": "count",
            "label": "计数",
            "hint": "圆角计数泡 + 图标，适合通知与未读数。"
          }
        ],
        "notes": {
          "do": [
            "只给真正需要被扫到的状态，不把普通说明做成徽标。",
            "用文字或图形补充颜色，不只靠色相。"
          ],
          "avoid": [
            "一行塞五六个相互竞争的徽标。",
            "把徽标当作按钮却无点击反馈。"
          ],
          "a11y": [
            "状态徽标有可读文本；纯装饰圆点加 aria-hidden。",
            "对比度至少 4.5:1，小字号不要用浅色文字。"
          ]
        },
        "design": {
          "colors": [
            "soft",
            "ink",
            "line",
            "accent",
            "on-accent"
          ],
          "type": "12 / 16 · medium",
          "radius": "--radius-full",
          "density": "4 / 8px padding"
        },
        "motions": [
          {
            "preset": "MO-03",
            "trigger": "状态变化"
          }
        ]
      },
      {
        "id": "table",
        "atlas_id": "CP-09",
        "name": "UiDataTable",
        "name_zh": "数据表格",
        "group": "数据 Data",
        "summary": "多列数据表格：表头、行、状态列。",
        "default_variant": "comfortable",
        "variants": [
          {
            "id": "comfortable",
            "label": "舒适",
            "hint": "行高更宽松，单元格间留足呼吸感，适合 3–5 列。"
          },
          {
            "id": "compact",
            "label": "紧凑",
            "hint": "压缩行高与单元格留白，优先显示更多行。"
          },
          {
            "id": "striped",
            "label": "隔行",
            "hint": "隔行使用弱底色，表头不加粗重黑线。"
          },
          {
            "id": "ruled",
            "label": "网格",
            "hint": "行列都画细线，数字对齐，信息一目了然。"
          },
          {
            "id": "ledger",
            "label": "账本",
            "hint": "数字右对齐、等宽，表头用字距小字，像账本。"
          }
        ],
        "refs": [
          {
            "name": "TanStack Table",
            "repo": "TanStack/table",
            "url": "https://github.com/TanStack/table",
            "note": "headless 列模型、排序 / 筛选 / 分页"
          }
        ],
        "notes": {
          "do": [
            "数字列右对齐且用等宽数字；表头固定对齐规则。",
            "窄屏优先保留前几列或转为卡片行。"
          ],
          "avoid": [
            "每格都用重边框，变成 Excel 墙。",
            "仅靠色彩表达行状态。"
          ],
          "a11y": [
            "用真实 table、th scope=col 与 caption。",
            "排序/筛选用按钮并提供 aria-sort；键盘可操作。"
          ]
        },
        "design": {
          "colors": [
            "surface",
            "ink",
            "muted",
            "line",
            "accent"
          ],
          "type": "13 / 20",
          "radius": "--radius-lg",
          "density": "12px cell · compact 8px"
        },
        "motions": [
          {
            "preset": "MO-05",
            "trigger": "进入"
          }
        ]
      },
      {
        "id": "alert",
        "atlas_id": "CP-16",
        "name": "DsAlert",
        "name_zh": "提示条",
        "group": "反馈 Feedback",
        "summary": "页面内的信息/成功/警告提示条。",
        "default_variant": "info",
        "variants": [
          {
            "id": "info",
            "label": "信息",
            "hint": "信息提示：左侧细语义边 + 标题 + 说明。"
          },
          {
            "id": "success",
            "label": "成功",
            "hint": "成功提示：使用成功语义色边与文案，不只依赖颜色。"
          },
          {
            "id": "warning",
            "label": "警示",
            "hint": "警示提示：使用警示语义色边与明确下一步。"
          },
          {
            "id": "danger",
            "label": "危险",
            "hint": "危险操作的提示样式，语气更重。"
          },
          {
            "id": "banner",
            "label": "通栏",
            "hint": "贴边的通栏提示，没有圆角，像横幅。"
          }
        ],
        "notes": {
          "do": [
            "显示发生了什么、为什么以及下一步。",
            "按严重级别配图标 + 文字 + 左侧色条。"
          ],
          "avoid": [
            "整页同时弹多个警告。",
            "用警报样式呈现不紧急的营销信息。"
          ],
          "a11y": [
            "重要错误用 role=alert 或 aria-live；提供关闭/行动按钮。",
            "不要只靠色条区分信息/成功/警示。"
          ]
        },
        "design": {
          "colors": [
            "surface",
            "ink",
            "muted",
            "line",
            "accent"
          ],
          "type": "14 / 22",
          "radius": "--radius-md",
          "density": "16px padding"
        },
        "motions": [
          {
            "preset": "MO-02",
            "trigger": "出现"
          }
        ]
      },
      {
        "id": "toast",
        "atlas_id": "CP-01",
        "name": "UiToast",
        "name_zh": "消息提示",
        "group": "反馈 Feedback",
        "summary": "操作后的短暂反馈消息，成功/错误/可撤销。",
        "default_variant": "success",
        "variants": [
          {
            "id": "success",
            "label": "成功",
            "hint": "右下角浮出的成功消息，图标 + 一行文案。"
          },
          {
            "id": "error",
            "label": "错误",
            "hint": "错误消息带图标与明确原因，提供重试操作。"
          },
          {
            "id": "action",
            "label": "可撤销",
            "hint": "行内反馈条：左边说明，右边「撤销」操作。"
          },
          {
            "id": "stacked",
            "label": "堆叠",
            "hint": "多条提示叠成一摞，悬停展开并逐条关闭。"
          },
          {
            "id": "lozenge",
            "label": "胶囊条",
            "hint": "单行胶囊条，图标文案同排，底部带倒计时线。"
          },
          {
            "id": "frosted",
            "label": "磨砂",
            "hint": "半透明磨砂底配高光细边，压在内容之上。"
          }
        ],
        "refs": [
          {
            "name": "Sonner",
            "repo": "emilkowalski/sonner",
            "url": "https://github.com/emilkowalski/sonner",
            "note": "堆叠 toast、promise 状态、滑动与键盘关闭"
          }
        ],
        "notes": {
          "do": [
            "自动消失前给足阅读时间；重要操作可撤销。",
            "一条只讲一件事，位置固定不遮住主操作。"
          ],
          "avoid": [
            "用 toast 承载必须确认的法律/错误信息。",
            "堆叠超过三条并无处关闭。"
          ],
          "a11y": [
            "容器用 role=status / aria-live=polite；错误可 assertive。",
            "hover/focus 时暂停计时器，关闭按钮键盘可达。",
            "关闭与撤销是真实 button（命中区 ≥44×44），不是 aria-hidden 的 span。",
            "失败用 role=alert，成功用 role=status；不能只换颜色不改文案。"
          ]
        },
        "design": {
          "colors": [
            "surface",
            "ink",
            "muted",
            "line",
            "accent",
            "on-accent"
          ],
          "type": "14 / 22 · 12 / 16",
          "radius": "--radius-md",
          "density": "16px padding"
        },
        "motions": [
          {
            "preset": "MO-08",
            "trigger": "出现"
          }
        ],
        "axes": {
          "legacy": {
            "success": [
              "success",
              "standard",
              "close",
              "single"
            ],
            "error": [
              "error",
              "standard",
              "close",
              "single"
            ],
            "action": [
              "success",
              "standard",
              "undo",
              "single"
            ],
            "stacked": [
              "success",
              "stack",
              "close",
              "single"
            ],
            "lozenge": [
              "success",
              "pill",
              "close",
              "single"
            ],
            "frosted": [
              "success",
              "frosted",
              "close",
              "single"
            ]
          },
          "groups": [
            {
              "key": "semantics",
              "label": "语义",
              "default": "success",
              "options": [
                [
                  "success",
                  "成功"
                ],
                [
                  "error",
                  "失败"
                ]
              ]
            },
            {
              "key": "display",
              "label": "展示",
              "default": "standard",
              "options": [
                [
                  "standard",
                  "标准"
                ],
                [
                  "pill",
                  "胶囊"
                ],
                [
                  "stack",
                  "叠放"
                ],
                [
                  "frosted",
                  "磨砂"
                ]
              ]
            },
            {
              "key": "action",
              "label": "动作",
              "default": "close",
              "options": [
                [
                  "none",
                  "无动作"
                ],
                [
                  "close",
                  "关闭"
                ],
                [
                  "undo",
                  "撤销"
                ]
              ]
            },
            {
              "key": "repeat",
              "label": "重复触发",
              "default": "single",
              "options": [
                [
                  "single",
                  "单次"
                ],
                [
                  "merged",
                  "合并计数"
                ]
              ]
            }
          ],
          "class_map": {
            "semantics.error": ".dmp-toast--error",
            "display.pill": ".dmp-toast--pill",
            "display.stack": ".dmp-toast--stack",
            "display.frosted": ".dmp-toast--frosted",
            "action.undo": ".dmp-toast--action-undo",
            "repeat.merged": ".dmp-toast--merged"
          },
          "ui_caption": "语义 × 展示 × 动作 × 重复触发 · 一条消息只讲一件事；旧款式 ID 仍是同一组轴的别名。",
          "ui_note": "只改当前槽位的消息：成功/失败决定图标与文案，标准/胶囊/叠放决定版面，关闭/撤销是真实按钮；缺省值就是旧的 success。"
        },
        "implementationPriority": {
          "policy": "project-first",
          "order": [
            "project",
            "adaptedDependency",
            "upstream"
          ],
          "rule": "按 1→2→3 读取：先读本项目实现，再看项目适配依赖，最后才是可选上游参考。2/3 未安装，不能当成现有实现。",
          "project": [
            {
              "name": "设计点菜 Studio · CP-01 场景",
              "file": "design-studio.js",
              "symbols": [
                "sceneToastBody",
                "toastAxisValues",
                "toastActionsMarkup",
                "toastFamilyMarkup",
                "dismissToastBlock",
                "onToastDelegatedClick",
                "ensureToastDelegation"
              ],
              "selectors": [
                "[data-dmp-toast]",
                "[data-dmp-toast-close]",
                "[data-dmp-toast-undo]",
                "[data-dmp-toast-source]"
              ],
              "kind": "inline-scene-renderer",
              "importable": false,
              "entry": "sceneToastBody(text, variant, context) → [data-dmp-toast]",
              "wiredIn": "renderProductStage → slot buy.toast；renderTaskList → slot add.toast",
              "surface": "window.DesignStudio.renderPreview(entry, getVariant, options)；IIFE 内联，无 ES export，没有独立 UiToast 包文件。",
              "status": "本项目已接线：共享 variantMeta 轴 + 关闭/撤销 button + live region；不是可 import 的组件。"
            },
            {
              "name": "组件图鉴 · toast 演示",
              "file": "component-gallery.js",
              "symbols": [
                "showToast",
                "dismissToast"
              ],
              "selectors": [
                "[data-toast]",
                "#toaster"
              ],
              "kind": "gallery-demo",
              "importable": false,
              "entry": "component-gallery.html#toast → [data-toast] 闭包",
              "status": "图鉴演示：4.2s 自动消失、最多 3 条、aria-live；不是 CP-01 的轴实现。"
            }
          ],
          "adaptedDependency": {
            "name": "Sonner",
            "from": "components.manifest.json · components[id=toast].upstream",
            "wrapperName": "UiToast",
            "repo": "https://github.com/emilkowalski/sonner",
            "docs": "https://sonner.emilkowal.ski/",
            "npm": [
              "sonner"
            ],
            "versionSeen": "2.0.8",
            "license": "MIT",
            "runtime": "React",
            "install": "pnpm add sonner",
            "shadcn": "npx shadcn@latest add sonner",
            "installed": false,
            "status": "参考 / 未安装",
            "evidence": "基线仓库根没有 package.json / node_modules；design-studio.js 与 component-gallery.js 都没有 import sonner；components.manifest.json 只是上游选型登记，UiToast 只是命名计划、没有实现文件。",
            "note": "只有决定换用 Sonner 时才可选安装；当前轴组合是无依赖的内联实现。"
          },
          "upstream": [
            {
              "name": "Sonner",
              "url": "https://github.com/emilkowalski/sonner",
              "note": "堆叠 toast、promise 状态、滑动与键盘关闭；仅参考。"
            }
          ]
        },
        "interactionContract": {
          "entry": "sceneToastBody(text, variant, context)",
          "publicSurface": "window.DesignStudio.renderPreview(entry, getVariant, options) → WEB-01 buy.toast / APP-01 add.toast",
          "inputs": [
            {
              "name": "text",
              "required": true,
              "type": "string",
              "note": "成功文案；semantics=error 时标题改用 context.errorText，不沿用成功句子。"
            },
            {
              "name": "variant",
              "required": true,
              "type": "string",
              "note": "走共享 variantMeta：旧别名 success|error|action|stacked|lozenge|frosted；轴 semantics=success|error × display=standard|pill|stack|frosted × action=none|close|undo × repeat=single|merged。"
            },
            {
              "name": "context.errorText",
              "required": false,
              "type": "string",
              "note": "错误标题；缺省 '操作未完成，请重试'。"
            },
            {
              "name": "context.meta / context.errorMeta",
              "required": false,
              "type": "string",
              "note": "辅助行；缺省分别是 本地演示 · 刚刚 / 没有保存任何改动 · 请重试。"
            },
            {
              "name": "context.count",
              "required": false,
              "type": "number",
              "note": "repeat=merged 的合并计数；>0 显示 ×N。购买场景由 design-menu 的 state 传入。"
            },
            {
              "name": "context.sourceText / context.taskId",
              "required": false,
              "type": "string",
              "note": "sourceText 用于关闭后的同文案抑制键；taskId 写到 data-dmp-task-id，供应用内任务撤销用。"
            }
          ],
          "current": {
            "controlledProp": null,
            "onChange": null,
            "state": "由 design-menu.js 的 state.sceneToast 驱动（text/empty）；design-studio 不拥有状态。",
            "domRead": "data-dmp-toast-semantics / display / action / repeat / count / source",
            "setter": "重新触发（set state.sceneToast）或点击关闭；没有对外 setToast。",
            "note": "没有 onChange，也没有 JS 计时器；关闭后 lastClosedToast 按 entryId 抑制同文案再显示。"
          },
          "implemented": [
            "共享 variantMeta 的四个轴与六个旧别名（lozenge→pill、stacked→stack 等）。",
            "role=status/aria-live=polite（成功）或 role=alert/aria-live=assertive（错误）；错误文案不复用成功句。",
            "close/undo 是真实 button（关闭有 aria-label，≥44×44）；action=none 时按钮全部移除。",
            "close：block.hidden=true + data-dmp-toast-dismissed=true，记住 sourceText；后续不同触发可再次显示。",
            "undo：APP-01 用任务快照恢复原分组/位置并归还焦点；WEB-01 发 dmp:toast-undo，design-menu.js 扣减购物袋。",
            "repeat=merged 显示 ×N 计数；display=stack 有两层装饰 ghost，pill 有底线，frosted 有磨砂底色。",
            "data-dmp-toast-* 镜像轴值，便于检查器与验收脚本读取。"
          ],
          "missing": [
            "CP-01 场景没有自动消失计时器，也没有 hover/focus 暂停；toast 会一直留到 close 或 state.sceneToast 清空。",
            "display=stack 只是静态两层 ghost，没有悬停展开或逐条关闭。",
            "关闭后不把焦点送回触发按钮；同一 state 重复触发会被 lastClosedToast 抑制（需要换文案/重新触发）。",
            "没有 toast 队列（同一 scene 只有一个 state.sceneToast 字符串），也没有 promise/loading 状态。",
            "没有计时器/hover 暂停的自动化断言（因为尚未实现）。"
          ],
          "acceptance": [
            "选 CP-01:error+pill+undo+merged（或旧别名 lozenge/action）：DOM 的 data-dmp-toast-* 与 role 随轴变化；错误为 alert+assertive 且不复用成功句。",
            "点 [data-dmp-toast-close]：block.hidden 为 true；不改其它槽位；下一次真实触发出现新文案。",
            "APP-01 删除任务 → undo：任务回到原分组/原位置并归还焦点；WEB-01 购买 → undo（dmp:toast-undo）：购物袋数减一。",
            "context.count=2 且 repeat=merged：只出现一条 toast，计数芯片为 ×2；action=none：无关闭/撤销按钮。",
            "关闭按钮是 <button> 且 aria-label=关闭消息，命中区 ≥44×44；重焦/键盘 Enter 可操作。",
            "320px 与 375px 宽：toast 不产生横向文档溢出（toast 的 320 用例待补）。",
            "同文案关闭后不自动复现；新触发 / 新文案后重现（lastClosedToast）。"
          ]
        }
      },
      {
        "id": "number",
        "atlas_id": "CP-04",
        "name": "UiAnimatedNumber",
        "name_zh": "数字滚动",
        "group": "数据 Data",
        "summary": "大数字指标、计数、金额或统计。",
        "default_variant": "single",
        "variants": [
          {
            "id": "single",
            "label": "单一大数",
            "hint": "一个大数字 + 一行指标说明，数字是视觉焦点。"
          },
          {
            "id": "trio",
            "label": "三栏",
            "hint": "三栏并排的指标数字，每栏带单位与说明。"
          },
          {
            "id": "trend",
            "label": "带趋势",
            "hint": "大数字配趋势徽标（+18%）与一行周期说明。"
          },
          {
            "id": "ring",
            "label": "环形",
            "hint": "数字嵌在环形进度中，弧线按比例展开。"
          },
          {
            "id": "bars",
            "label": "柱列",
            "hint": "数字下方七根周柱，高低变化一眼可见。"
          },
          {
            "id": "progress",
            "label": "进度",
            "hint": "大数字加一条进度轨，端点标出目标值。"
          }
        ],
        "refs": [
          {
            "name": "NumberFlow",
            "repo": "barvian/number-flow",
            "url": "https://github.com/barvian/number-flow",
            "note": "逐位滚动、Intl 格式化、尊重减弱动效"
          }
        ],
        "notes": {
          "do": [
            "先给最终数字，再让数字滚动；变化过程不要拖。",
            "用等宽数字避免宽度跳动（font-variant-numeric）。"
          ],
          "avoid": [
            "数字每秒都在动，变成装饰噪音。",
            "把关键数字只放在动画里没静态文本。"
          ],
          "a11y": [
            "最终值在 DOM 中可读取；动态更新限定播报。",
            "prefers-reduced-motion 下直接显示最终值。"
          ]
        },
        "design": {
          "colors": [
            "ink",
            "muted",
            "accent",
            "accent2",
            "bg"
          ],
          "type": "display 48 / 56",
          "radius": "--radius-sm",
          "density": "8–24px gap"
        },
        "motions": [
          {
            "preset": "MO-09",
            "trigger": "数值变化"
          }
        ],
        "axes": {
          "legacy": {
            "single": [
              "amount",
              "single"
            ],
            "trio": [
              "count",
              "trio"
            ],
            "trend": [
              "amount",
              "trend"
            ],
            "ring": [
              "ratio",
              "ring"
            ],
            "bars": [
              "count",
              "bars"
            ],
            "progress": [
              "ratio",
              "progress"
            ]
          },
          "groups": [
            {
              "key": "meaning",
              "label": "数据含义",
              "default": "amount",
              "options": [
                [
                  "amount",
                  "金额"
                ],
                [
                  "count",
                  "计数"
                ],
                [
                  "ratio",
                  "比例"
                ]
              ]
            },
            {
              "key": "view",
              "label": "视图",
              "default": "single",
              "options": [
                [
                  "single",
                  "单值"
                ],
                [
                  "trio",
                  "三栏"
                ],
                [
                  "trend",
                  "趋势"
                ],
                [
                  "ring",
                  "环形"
                ],
                [
                  "bars",
                  "柱列"
                ],
                [
                  "progress",
                  "进度"
                ]
              ]
            }
          ],
          "compatible": {
            "amount": [
              "single",
              "trend"
            ],
            "count": [
              "single",
              "trio",
              "bars"
            ],
            "ratio": [
              "single",
              "ring",
              "progress"
            ]
          },
          "requires_total": [
            "ring",
            "progress"
          ],
          "missing_total_reason": "缺总量（分母/目标）时不能画环形或进度：弧长没有可验证的分母，会变成假数据。",
          "notes": {
            "amount": "金额先定币种与单位；没有总量时不能用环形/进度。",
            "count": "计数先定单位；缺总量时不能用环形/进度。",
            "ratio": "比例自带总量 100%，环形的弧长与进度才有可验证的分母。"
          },
          "label_all": true
        }
      },
      {
        "id": "carousel",
        "atlas_id": "CP-05",
        "name": "UiCarousel",
        "name_zh": "轮播图",
        "group": "内容 Content",
        "summary": "横向轮播、推荐卡、图集。",
        "default_variant": "peek",
        "variants": [
          {
            "id": "peek",
            "label": "露边",
            "hint": "横向滚动卡列，下一张露出边缘，提示可滑动。"
          },
          {
            "id": "grid",
            "label": "网格",
            "hint": "以 2–3 列网格展示同一组卡片，无横向滚动。"
          },
          {
            "id": "full",
            "label": "全幅",
            "hint": "一张大卡片占满整行，底部用圆点显示页数。"
          },
          {
            "id": "stack",
            "label": "叠片",
            "hint": "三张卡叠成一摞，点击顶层翻到下一张。"
          },
          {
            "id": "cover",
            "label": "封面",
            "hint": "整幅图卡，标题叠在底部渐暗遮罩上。"
          },
          {
            "id": "thumbs",
            "label": "缩略",
            "hint": "大图在上，三张缩略图在下，点按切换。"
          }
        ],
        "refs": [
          {
            "name": "Embla Carousel",
            "repo": "davidjerleke/embla-carousel",
            "url": "https://github.com/davidjerleke/embla-carousel",
            "note": "指针/触控手势、吸附与响应式 slide"
          }
        ],
        "notes": {
          "do": [
            "保留前后按钮与键盘方向键；当前页有清晰指示。",
            "露出下一张的边缘，告诉用户还能滑。"
          ],
          "avoid": [
            "自动轮播且没有暂停按钮。",
            "把核心信息只放在第二屏。"
          ],
          "a11y": [
            "用 role=region aria-roledescription=carousel；每页有标签。",
            "支持键盘切换，尊重减弱动效。"
          ]
        },
        "design": {
          "colors": [
            "surface",
            "ink",
            "muted",
            "line",
            "accent2",
            "soft"
          ],
          "type": "display 18 / 28",
          "radius": "--radius-lg",
          "density": "16px padding · 16px gap"
        },
        "motions": [
          {
            "preset": "MO-10",
            "trigger": "滑动"
          }
        ],
        "implementationPriority": {
          "policy": "project-first",
          "order": [
            "project",
            "adaptedDependency",
            "upstream"
          ],
          "rule": "按 1→2→3 读取：先读本项目实现，再看项目适配依赖，最后才是可选上游参考。2/3 未安装，不能当成现有实现。",
          "project": [
            {
              "name": "设计点菜 Studio · CP-05 场景",
              "file": "design-studio.js",
              "symbols": [
                "sceneCarouselBody",
                "carouselInnerMarkup",
                "CAROUSEL_LAYOUTS",
                "carouselPeekInner",
                "carouselGridInner",
                "carouselFullInner",
                "carouselStackInner",
                "carouselCoverInner",
                "carouselThumbsInner",
                "carouselSetCurrent",
                "carouselKeyboardAction",
                "onCarouselClick",
                "onCarouselKeydown",
                "onCarouselScroll",
                "carouselCurrentByEntry"
              ],
              "selectors": [
                "[data-dmp-carousel]",
                "[data-dmp-carousel-current]",
                "[data-dmp-carousel-go]",
                "[data-dmp-carousel-item]",
                ".dmp-thumb"
              ],
              "kind": "inline-scene-renderer",
              "importable": false,
              "entry": "sceneCarouselBody(variant, entryId, state) → [data-dmp-carousel]",
              "variantSymbols": {
                "peek": "carouselPeekInner",
                "grid": "carouselGridInner",
                "full": "carouselFullInner",
                "stack": "carouselStackInner",
                "cover": "carouselCoverInner",
                "thumbs": "carouselThumbsInner"
              },
              "wiredIn": "renderProductStage → sceneBlock(..., slot: below.carousel)；WEB-01 product-stage 场景",
              "surface": "window.DesignStudio.renderPreview(entry, getVariant, options)；IIFE 内联，无 ES export，没有独立 UiCarousel 包文件。",
              "status": "本项目已接线：内联渲染 + 事件委托；不是可 import 的组件。"
            },
            {
              "name": "组件图鉴 · carousel 演示",
              "file": "component-gallery.js",
              "symbols": [],
              "selectors": [
                "[data-carousel]",
                "[data-carousel-track]",
                "[data-carousel-dot]",
                "data-carousel-prev"
              ],
              "kind": "gallery-demo",
              "importable": false,
              "entry": "component-gallery.html#carousel → $('[data-carousel]') 闭包",
              "status": "图鉴演示：4 张横向滚动卡 + 前后按钮/分页点；无缩略图、无方向键；不是可 import 组件，也不是 CP-05:thumbs 的成品。"
            }
          ],
          "adaptedDependency": {
            "name": "Embla Carousel",
            "from": "components.manifest.json · components[id=carousel].upstream",
            "wrapperName": "UiCarousel",
            "repo": "https://github.com/davidjerleke/embla-carousel",
            "docs": "https://www.embla-carousel.com/",
            "npm": [
              "embla-carousel",
              "embla-carousel-react"
            ],
            "versionSeen": "8.6.0",
            "license": "MIT",
            "runtime": "TS / React / Vue / Svelte",
            "install": "pnpm add embla-carousel-react embla-carousel",
            "installed": false,
            "status": "参考 / 未安装",
            "evidence": "基线仓库根没有 package.json / node_modules；design-studio.js 与 component-gallery.js 都没有 import embla；components.manifest.json 只是上游选型登记，UiCarousel 只是命名计划、没有实现文件。",
            "note": "只有在决定换用 Embla 时才可选安装；当前六变体是无依赖的内联实现。"
          },
          "upstream": [
            {
              "name": "Embla Carousel",
              "url": "https://github.com/davidjerleke/embla-carousel",
              "note": "指针/触控手势、吸附与响应式 slide；仅参考。"
            }
          ]
        },
        "interactionContract": {
          "entry": "sceneCarouselBody(variant, entryId, state)",
          "publicSurface": "window.DesignStudio.renderPreview(entry, getVariant, options) → WEB-01 product-stage → [data-dmp-slot=\"below.carousel\"]",
          "inputs": [
            {
              "name": "variant",
              "required": true,
              "values": [
                "peek",
                "grid",
                "full",
                "stack",
                "cover",
                "thumbs"
              ],
              "note": "DM2 pick CP-05:<variant>。thumbs = 大图 + 缩略图。CP-05 没有 axes 组合。"
            },
            {
              "name": "state.carouselItems",
              "required": false,
              "type": "Array<string | { id, num?, title?, copy? }>",
              "note": "id 需稳定且唯一（当前不校验重复 id）。缺省或 [] 会回退内置 CAROUSEL_ITEMS 三条：quiet / endurance / light。"
            },
            {
              "name": "entryId",
              "required": true,
              "type": "string",
              "note": "同一槽位的内部状态键：carouselCurrentByEntry(entryId → item.id)。"
            }
          ],
          "current": {
            "controlledProp": null,
            "onChange": null,
            "state": "carouselCurrentByEntry（模块内 Map）",
            "domRead": "data-dmp-carousel-current / data-dmp-carousel-count",
            "setter": "carouselSetCurrent(root, itemId)（内部，不是公开 API）",
            "note": "没有 current 入参、没有 onChange 回调、没有 CustomEvent；宿主回调需要另加。"
          },
          "implemented": [
            "六变体：peek 横向 scroll-snap + 露边；grid 网格；full 全幅 + 数字分页；stack 叠片；cover 封面；thumbs 缩略图。",
            "键盘 ArrowLeft / ArrowRight / Home / End；到达边界时 no-op 并用 live region 播报。",
            "thumbs 是真实 button，aria-pressed 随当前项更新；当前 slide 有 aria-current=true；aria-roledescription=slide；有 live region。",
            "缩略图、前后按钮、分页点、peek 非当前卡点击都走 carouselSetCurrent；当前项按 item.id 跨变体保留。",
            "只有 1 条时 carouselRail 和 carouselDots 返回空（没有前后按钮/计数/圆点）；该 1 个缩略图 button 仍显示。",
            "focus 恢复：从前后按钮或带 data-dmp-carousel-go 的 button 触发后，按锚点找到重绘后的同一控件并 focus；root tabindex=0。",
            "reduced motion：换项直接重绘并同步 scrollLeft；review-3 reduced 用例通过（无 preview 动画）。"
          ],
          "missing": [
            "没有 Embla 式 pointer drag 惯性 / loop / autoplay / 响应式 slide 参数；peek 只靠原生 overflow-x:auto + scroll-snap-type:x mandatory。",
            "空态 guard 缺失：state.carouselItems: [] 被 carouselItemsFor 当作缺省 → 回退内置 3 条；没有空态文案；重复 id 不校验。",
            "没有对外 onChange 回调 / 受控 current / CustomEvent；只能读 DOM data-dmp-carousel-current 或 live region。",
            "点击 peek 的非当前 article（非可聚焦触发源）重绘后焦点会丢；这里只按 prev/next/go 控件锚点恢复。",
            "没有专门的触摸/拖拽自动化断言；也没有 autoplay 暂停（规范本身不建议无暂停 autoplay）。"
          ],
          "acceptance": [
            "聚焦 [data-dmp-carousel] 根，按 ArrowRight / ArrowLeft / Home / End：当前 slide 标题改变，首尾不越界。",
            "thumbs：点第 2 个 .dmp-thumb → 主图标题切到第 2 条；该缩略图 aria-pressed=true，当前 slide aria-current=true。",
            "切换六变体后当前项的稳定 id 仍保留（review3-v380-final.json 的 preserve.* 已覆盖）。",
            "state.carouselItems 仅 1 条：无 [data-dmp-carousel-prev]/[data-dmp-carousel-next]、无计数/圆点；1 个缩略图仍在。",
            "state.carouselItems: []：应显示空态而非内置 3 条（当前未实现，先补 guard 再验收）。",
            "320px 与 375px 宽：document.documentElement.scrollWidth <= innerWidth，缩略图行不撑破容器（CP-05 的 320 thumbs 用例待补；matrix 的 320 默认态无横向溢出已覆盖）。",
            "prefers-reduced-motion：切项立即到达；document.getAnimations() 内无 preview 动画。"
          ]
        }
      },
      {
        "id": "command",
        "atlas_id": "CP-02",
        "name": "UiCommandPalette",
        "name_zh": "搜索命令面板",
        "group": "导航 Navigation",
        "summary": "⌘K 命令面板 / 全局搜索 / 结果列表。",
        "default_variant": "overlay",
        "variants": [
          {
            "id": "overlay",
            "label": "浮层",
            "hint": "居中浮层：搜索输入 + 分组结果 + 键盘提示。"
          },
          {
            "id": "inline",
            "label": "行内",
            "hint": "页面内展开的搜索区：输入框 + 若干建议结果。"
          },
          {
            "id": "hero",
            "label": "巨搜",
            "hint": "超大搜索字段居中，分组结果排成两列。"
          },
          {
            "id": "sheet",
            "label": "底抽",
            "hint": "自底部上滑的抽屉，圆角顶边与拖拽把手。"
          },
          {
            "id": "twopane",
            "label": "分栏",
            "hint": "左列结果、右列预览，方向键切换内容。"
          }
        ],
        "refs": [
          {
            "name": "cmdk",
            "repo": "dip/cmdk",
            "url": "https://github.com/dip/cmdk",
            "note": "无障碍筛选、分组结果、键盘选择"
          }
        ],
        "notes": {
          "do": [
            "输入即筛选，当前行始终清晰高亮；Esc 关闭。",
            "分组结果 + 每行显示路径/快捷键。"
          ],
          "avoid": [
            "把命令菜单当全站导航的替代品。",
            "结果为空却没有任何提示。"
          ],
          "a11y": [
            "输入框用 combobox 语义 + aria-activedescendant。",
            "上下键/Enter/Esc 全可键盘完成。",
            "隐藏状态保留 aria-expanded=false；展开后焦点回到查询框。",
            "位置、呼出与可见性是三个独立维度，不能用一个「款式」混在一起。"
          ]
        },
        "design": {
          "colors": [
            "surface",
            "bg",
            "ink",
            "muted",
            "line",
            "soft",
            "accent"
          ],
          "type": "14 / 22 · 12 / 16",
          "radius": "--radius-lg",
          "density": "12–16px row padding"
        },
        "motions": [
          {
            "preset": "MO-12",
            "trigger": "呼出"
          }
        ],
        "axes": {
          "legacy": {
            "overlay": [
              "popover",
              "both",
              "hidden",
              "list"
            ],
            "inline": [
              "inline",
              "both",
              "hidden",
              "list"
            ],
            "hero": [
              "popover",
              "both",
              "hidden",
              "hero"
            ],
            "sheet": [
              "sheet",
              "both",
              "hidden",
              "list"
            ],
            "twopane": [
              "popover",
              "both",
              "hidden",
              "twopane"
            ]
          },
          "groups": [
            {
              "key": "placement",
              "label": "位置",
              "default": "popover",
              "options": [
                [
                  "popover",
                  "浮层"
                ],
                [
                  "inline",
                  "内嵌"
                ],
                [
                  "sheet",
                  "底板"
                ]
              ]
            },
            {
              "key": "invoke",
              "label": "呼出",
              "default": "both",
              "options": [
                [
                  "both",
                  "按钮 + ⌘K"
                ],
                [
                  "key",
                  "仅 ⌘K"
                ],
                [
                  "button",
                  "仅按钮"
                ]
              ]
            },
            {
              "key": "state",
              "label": "状态",
              "default": "hidden",
              "options": [
                [
                  "hidden",
                  "隐藏"
                ],
                [
                  "open",
                  "展开"
                ]
              ]
            },
            {
              "key": "view",
              "label": "结果视图",
              "default": "list",
              "options": [
                [
                  "list",
                  "列表"
                ],
                [
                  "twopane",
                  "分栏预览"
                ],
                [
                  "hero",
                  "巨搜"
                ]
              ]
            }
          ],
          "class_map": {
            "placement.inline": ".dmp-command--inline",
            "placement.sheet": ".dmp-command--sheet",
            "invoke.key": ".dmp-command--invoke-key",
            "invoke.button": ".dmp-command--invoke-button",
            "state.open": ".dmp-command--open",
            "view.twopane": ".dmp-command--twopane",
            "view.hero": ".dmp-command--hero"
          },
          "ui_caption": "位置 × 呼出 × 状态 × 结果视图 · 「放在哪」和「怎么呼出」是两条独立的轴。",
          "ui_note": "位置改版面（桌面浮层/内嵌/底部底板），呼出改入口（按钮与 ⌘K），状态是可见性，视图是结果的排布；换位置保留查询、活动结果与焦点。"
        },
        "implementationPriority": {
          "policy": "project-first",
          "order": [
            "project",
            "adaptedDependency",
            "upstream"
          ],
          "rule": "按 1→2→3 读取：先读本项目实现，再看项目适配依赖，最后才是可选上游参考。2/3 未安装，不能当成现有实现。",
          "project": [
            {
              "name": "设计点菜 Studio · CP-02 workbench.command",
              "file": "design-studio.js",
              "symbols": [
                "renderWorkbench",
                "commandAxisValues",
                "filterWorkbench",
                "moveWorkbenchActive",
                "setWorkbenchActive",
                "openWorkbench",
                "closeWorkbench",
                "onWorkbenchClick",
                "onWorkbenchInput",
                "onWorkbenchKeydown",
                "locateWorkbenchTask",
                "workbenchSession",
                "captureWorkbenchSession",
                "restoreWorkbenchSession"
              ],
              "selectors": [
                "[data-dmp-wb-palette]",
                "[data-dmp-wb-query]",
                "[data-dmp-wb-result]",
                "[data-dmp-wb-open]",
                "[data-dmp-wb-live]"
              ],
              "kind": "inline-scene-renderer",
              "importable": false,
              "entry": "renderWorkbench(entry, getVariant, options) → sceneBlock(commandFamily, …, { slot: 'workbench.command' })",
              "wiredIn": "WEB-03 workbench 场景（scene=workbench） → [data-dmp-slot=\"workbench.command\"]",
              "surface": "window.DesignStudio.renderPreview(entry, getVariant, options)；IIFE 内联，无 ES export，没有独立 UiCommandPalette 包文件。",
              "status": "本项目已接线：任务搜索/定位面板（不是通用命令执行器）；commandFamilyMarkup / RENDER.command 只是不可交互的静态 family 预览。"
            },
            {
              "name": "组件图鉴 · command 演示",
              "file": "component-gallery.js",
              "symbols": [],
              "selectors": [
                "[data-cmd-input]",
                "[data-cmd-item]",
                "#cmd-list"
              ],
              "kind": "gallery-demo",
              "importable": false,
              "entry": "component-gallery.html#command-palette → [data-cmd-input] 闭包",
              "status": "图鉴演示：输入筛选 + ↑↓ + Enter + 点击 + ⌘K 聚焦搜索框；没有 Esc、命令注册或分组键盘；不是 workbench.command。"
            }
          ],
          "adaptedDependency": {
            "name": "cmdk",
            "from": "components.manifest.json · components[id=command-palette].upstream",
            "wrapperName": "UiCommandPalette",
            "repo": "https://github.com/dip/cmdk",
            "docs": "https://github.com/dip/cmdk",
            "npm": [
              "cmdk"
            ],
            "versionSeen": "1.1.1",
            "license": "MIT",
            "runtime": "React",
            "install": "pnpm add cmdk",
            "shadcn": "npx shadcn@latest add command",
            "installed": false,
            "status": "参考 / 未安装",
            "evidence": "基线仓库根没有 package.json / node_modules；design-studio.js 与 component-gallery.js 都没有 import cmdk；components.manifest.json 只是上游选型登记，UiCommandPalette 只是命名计划、没有实现文件。",
            "note": "只有决定换用 cmdk 时才可选安装；当前 workbench.command 是无依赖的内联实现。"
          },
          "upstream": [
            {
              "name": "cmdk",
              "url": "https://github.com/dip/cmdk",
              "note": "无障碍筛选、分组结果、键盘选择；仅参考。"
            }
          ]
        },
        "interactionContract": {
          "entry": "renderWorkbench(entry, getVariant, options) → workbench.command 槽位",
          "publicSurface": "window.DesignStudio.renderPreview(entry, getVariant, options) → WEB-03 workbench → [data-dmp-slot=\"workbench.command\"]",
          "inputs": [
            {
              "name": "variant",
              "required": true,
              "type": "string",
              "note": "共享 variantMeta 轴或旧别名：legacy overlay|inline|hero|sheet|twopane；轴 placement=popover|inline|sheet × invoke=both|key|button × state=hidden|open × view=list|twopane|hero。"
            },
            {
              "name": "state.tasks",
              "required": false,
              "type": "Array<{ id, text, group, done }>",
              "note": "唯一数据源，缺省 DEFAULT_TASKS；搜索字段为 text/group/状态/日期（workbenchSearchText）。不是注册的命令。"
            },
            {
              "name": "entryId",
              "required": true,
              "type": "string",
              "note": "workbenchSessions 的模块内键：{open, query, activeId, focus}；跨重渲染保留。"
            }
          ],
          "current": {
            "controlledProp": null,
            "onChange": null,
            "state": "workbenchSessions（entryId → { open, query, activeId, focus }，模块内 Map）",
            "domRead": "root.dataset.dmpWbState · [data-dmp-wb-query] · [data-dmp-wb-result][aria-selected=true]",
            "setter": "openWorkbench / closeWorkbench / filterWorkbench（内部）",
            "note": "没有对外 onSelect/onChange；Enter 只定位任务行（aria-current），不执行命令。"
          },
          "implemented": [
            "轴：placement popover|inline|sheet；invoke both|key|button（⌘K/Ctrl+K 或按钮）；state hidden|open（检查模式预览）；view list|twopane|hero。",
            "输入即 filterWorkbench：text/group/状态/日期的小写 includes 筛选；count 更新；空结果有 noresult + 清除关键词按钮。",
            "ArrowUp/ArrowDown 循环选择并更新 aria-selected + aria-activedescendant；Enter 调 locateWorkbenchTask：任务行 aria-current=true、滚到可见带（reduced-motion 用 auto），面板不关闭。",
            "Esc 经外层 Studio dialog 的 cancel 捕获 closeWorkbench({restoreFocus:true})；关闭按钮也 restoreFocus；打开时让 query 获得焦点。",
            "query / activeId / focus 存在 workbenchSessions，切换 placement 或进出检查后恢复；inspect 时非选中的面板被收起。",
            "ARIA：role=dialog + aria-label；input role=combobox、aria-expanded、aria-controls、aria-activedescendant；列表 role=listbox/option + aria-selected。",
            "320/375 打开面板无横向文档溢出（review4-toast-command 已覆盖）；view=twopane 显示预览面板。"
          ],
          "missing": [
            "不是通用命令面板：只能筛 state.tasks 并定位一行任务；没有命令注册/执行、分组命令定义、最近使用、权限过滤、异步/promise。",
            "role=dialog 是普通 div：没有 focus trap / inert，Tab 可以移出面板。",
            "Esc 关闭只挂在 Studio 外层 dialog 的 cancel 捕获上；离开 Studio 复用时要自己补 Escape 监听。",
            "没有对外 onSelect/onChange 回调或命令事件；Enter 只加 aria-current 并滚动，不关闭面板。",
            "没有子串之外的模糊搜索/匹配高亮；view=hero/twopane 只是版式，不是权限或行为开关。"
          ],
          "acceptance": [
            "DM2 v2.1.0 base=WEB-03 set=workbench.command@CP-02:sheet+key+open+twopane 可解析；WEB-03 有 3 个 slot，workbench.command 默认 overlay。",
            "invoke=button：按钮可开；⌘K / Ctrl+K 不响应。invoke=key：按钮被忽略并播报，⌘K / Ctrl+K 可开。",
            "输入 '周报' 只留匹配任务；空结果出现 noresult 且可清除；点清除后 query 为空、列表恢复、焦点回 query。",
            "↑↓ 移动 aria-selected 与 aria-activedescendant；Enter 让对应任务行 aria-current=true 并滚到可见带，面板保持打开。",
            "点关闭或 Esc：palette.hidden、aria-expanded=false、焦点回触发按钮；placement 切换或进出检查后 query/active/focus 保留。",
            "320px / 375px 打开无横向溢出（review4-toast-command 已覆盖）。"
          ]
        }
      },
      {
        "id": "otp",
        "atlas_id": "CP-03",
        "name": "UiOTPInput",
        "name_zh": "验证码输入",
        "group": "输入 Input",
        "summary": "验证码分格输入。",
        "default_variant": "boxes",
        "variants": [
          {
            "id": "boxes",
            "label": "方格",
            "hint": "6 个分隔的方形验证码格，当前格有焦点。"
          },
          {
            "id": "underline",
            "label": "下划线",
            "hint": "6 个只用底部线的输入位，数字居中。"
          },
          {
            "id": "pill",
            "label": "胶囊",
            "hint": "6 个胶囊形输入位，强调色填充当前格。"
          },
          {
            "id": "joined",
            "label": "连格",
            "hint": "六格连成一个圆角框，只在内部画分隔线。"
          },
          {
            "id": "spaced",
            "label": "字距",
            "hint": "无格子的大号宽字距数字，只有一根光标。"
          }
        ],
        "refs": [
          {
            "name": "input-otp",
            "repo": "guilhermerodz/input-otp",
            "url": "https://github.com/guilhermerodz/input-otp",
            "note": "单一隐藏输入 + 视觉分格，粘贴自动分配"
          }
        ],
        "notes": {
          "do": [
            "单一输入或自动前进的格子；粘贴可填分布。",
            "显示重发倒计时与错误提示。"
          ],
          "avoid": [
            "六位输入分散在六个独立 input 里破坏自动填充。",
            "错误只让边框变红。"
          ],
          "a11y": [
            "最好用一个 autocomplete=one-time-code 的 input；若分格，用 aria-label。",
            "输入后自动播报状态，不只靠颜色。"
          ]
        },
        "design": {
          "colors": [
            "surface",
            "ink",
            "muted",
            "line",
            "accent"
          ],
          "type": "mono 18 / 28",
          "radius": "--radius-sm",
          "density": "48px cell · 8px gap"
        },
        "motions": [
          {
            "preset": "MO-14",
            "trigger": "输入"
          }
        ]
      },
      {
        "id": "calendar",
        "atlas_id": "CP-07",
        "name": "UiCalendar",
        "name_zh": "日历 / 日期选择",
        "group": "输入 Input",
        "summary": "日期选择、月历与日期范围。",
        "default_variant": "picker",
        "variants": [
          {
            "id": "picker",
            "label": "日期选择",
            "hint": "紧凑单月日历 + 一个已选日期，可嵌入表单。"
          },
          {
            "id": "range",
            "label": "日期范围",
            "hint": "起止两个日期高亮，中间日期为浅色范围。"
          },
          {
            "id": "weekstrip",
            "label": "周条",
            "hint": "一周七天横排成条，所选日期放大为胶囊。"
          },
          {
            "id": "dual",
            "label": "双月",
            "hint": "两个月份并排，共用一条连续日期范围。"
          }
        ],
        "refs": [
          {
            "name": "DayPicker",
            "repo": "gpbl/react-day-picker",
            "url": "https://github.com/gpbl/react-day-picker",
            "note": "可定制的日格、焦点管理、范围选择"
          }
        ],
        "notes": {
          "do": [
            "今天、选中、范围三者各有清晰不同表现。",
            "支持方向键按日/周移动、Home 到本月。"
          ],
          "avoid": [
            "把 12 个月都平铺进一个弹窗。",
            "只靠颜色区分选择与范围。"
          ],
          "a11y": [
            "用 role=grid + gridcell + aria-selected；日期按钮可访问名。",
            "前后月按钮要有名称，范围两端的文本都要读到。"
          ]
        },
        "design": {
          "colors": [
            "surface",
            "ink",
            "muted",
            "line",
            "accent",
            "soft"
          ],
          "type": "13 / 20",
          "radius": "--radius-lg",
          "density": "36px day · 4px gap"
        },
        "motions": [
          {
            "preset": "MO-03",
            "trigger": "选择"
          }
        ]
      },
      {
        "id": "dropzone",
        "atlas_id": "CP-08",
        "name": "UiFileDropzone",
        "name_zh": "文件上传区",
        "group": "输入 Input",
        "summary": "拖拽上传区与文件列表。",
        "default_variant": "dashed",
        "variants": [
          {
            "id": "dashed",
            "label": "虚线",
            "hint": "虚线边框的上传区 + 文件图标 + 一句提示。"
          },
          {
            "id": "compact",
            "label": "紧凑",
            "hint": "紧贴输入区的单行上传按钮 + 已选文件列表。"
          },
          {
            "id": "tinted",
            "label": "色底",
            "hint": "用强调色浅底的填充上传区，配文件列表。"
          },
          {
            "id": "tiles",
            "label": "缩略墙",
            "hint": "已选文件排成缩略图墙，悬停出现移除钮。"
          },
          {
            "id": "uploading",
            "label": "上传中",
            "hint": "每条文件带进度条与百分比，完成后打勾。"
          }
        ],
        "refs": [
          {
            "name": "React Dropzone",
            "repo": "react-dropzone/react-dropzone",
            "url": "https://github.com/react-dropzone/react-dropzone",
            "note": "拖入状态、文件校验、键盘打开与无障碍"
          }
        ],
        "notes": {
          "do": [
            "明确说支持哪些文件、可以拖或点。",
            "上传中显示进度，失败能重试。"
          ],
          "avoid": [
            "只接受拖拽，却不给点选文件按钮。",
            "拒绝格式后只说“失败”。"
          ],
          "a11y": [
            "真实 input type=file 需可键盘操作；dropzone 用 label 关联。",
            "上传状态用 aria-live 播报；目标区域≥44px。"
          ]
        },
        "design": {
          "colors": [
            "bg",
            "ink",
            "muted",
            "line",
            "accent",
            "on-accent"
          ],
          "type": "14 / 22",
          "radius": "--radius-lg",
          "density": "24px padding"
        },
        "motions": [
          {
            "preset": "MO-11",
            "trigger": "拖入"
          }
        ]
      },
      {
        "id": "map",
        "atlas_id": "CP-11",
        "name": "UiMap",
        "name_zh": "地图",
        "group": "地图 Map",
        "summary": "地图、地点、路线。",
        "default_variant": "light",
        "variants": [
          {
            "id": "light",
            "label": "浅色",
            "hint": "浅色地图画布、圆角地点卡与单个图钉。"
          },
          {
            "id": "dark",
            "label": "深色",
            "hint": "深色地图画布、白色地点文字与高亮图钉。"
          },
          {
            "id": "route",
            "label": "路线",
            "hint": "一条路线串起多个点，途经点用小圆标。"
          },
          {
            "id": "cluster",
            "label": "聚合",
            "hint": "附近地点聚成数字气泡，放大再散开。"
          }
        ],
        "notes": {
          "do": [
            "地图只服务位置选择；旁侧提供地址/列表兜底。",
            "标记有名称与选中态，点击弹出简要信息。"
          ],
          "avoid": [
            "低对比线稿上叠小字。",
            "把地图当装饰背景并加载巨大瓦片。"
          ],
          "a11y": [
            "提供搜索与地点列表，键盘可达。",
            "地图信息有文本替代；不可只靠颜色。"
          ]
        },
        "design": {
          "colors": [
            "surface",
            "soft",
            "line",
            "ink",
            "muted",
            "accent"
          ],
          "type": "12 / 16 · 14 / 22",
          "radius": "--radius-lg",
          "density": "16px card padding"
        },
        "motions": [
          {
            "preset": "MO-13",
            "trigger": "定位"
          }
        ]
      },
      {
        "id": "sortable",
        "atlas_id": "CP-06",
        "name": "UiSortableList",
        "name_zh": "拖拽排序",
        "group": "输入 Input",
        "summary": "带拖柄的可排序列表。",
        "default_variant": "handle",
        "variants": [
          {
            "id": "handle",
            "label": "拖柄",
            "hint": "每行左侧是六点拖柄，任务文字与拖拽提示。"
          },
          {
            "id": "numbered",
            "label": "编号",
            "hint": "每行左侧换成编号，拖动时保持顺序状态。"
          },
          {
            "id": "cardlist",
            "label": "卡片",
            "hint": "每行独立卡片，抓取时抬起并微微倾斜。"
          },
          {
            "id": "checklist",
            "label": "勾选",
            "hint": "行首换成复选框，整行都能抓取排序。"
          }
        ],
        "refs": [
          {
            "name": "dnd-kit",
            "repo": "clauderic/dnd-kit",
            "url": "https://github.com/clauderic/dnd-kit",
            "note": "拖拽把手、键盘排序、碰撞与插入位置"
          }
        ],
        "notes": {
          "do": [
            "给出清晰拖柄，拖动时保留占位与顺序预览。",
            "支持键盘上移/下移与 Esc 取消。"
          ],
          "avoid": [
            "整行靠不明显的拖拽且无备选操作。",
            "拖动后不播报新顺序。"
          ],
          "a11y": [
            "使用按钮拖柄 + 清晰的拖动说明。",
            "提供上下移按钮作为键盘等价路径。"
          ]
        },
        "design": {
          "colors": [
            "surface",
            "ink",
            "muted",
            "line",
            "accent"
          ],
          "type": "14 / 22",
          "radius": "--radius-sm",
          "density": "48px row · 8px gap"
        },
        "motions": [
          {
            "preset": "MO-11",
            "trigger": "拖动"
          }
        ],
        "axes": {
          "legacy": {
            "handle": [
              "grip",
              "plain",
              "on"
            ],
            "numbered": [
              "number",
              "plain",
              "on"
            ],
            "cardlist": [
              "grip",
              "card",
              "on"
            ],
            "checklist": [
              "none",
              "plain",
              "on"
            ]
          },
          "groups": [
            {
              "key": "move",
              "label": "移动方式",
              "default": "grip",
              "options": [
                [
                  "grip",
                  "拖柄"
                ],
                [
                  "number",
                  "编号"
                ],
                [
                  "none",
                  "无"
                ]
              ]
            },
            {
              "key": "appearance",
              "label": "行外观",
              "default": "plain",
              "options": [
                [
                  "plain",
                  "行"
                ],
                [
                  "card",
                  "卡片"
                ]
              ]
            },
            {
              "key": "completion",
              "label": "完成列",
              "default": "on",
              "options": [
                [
                  "on",
                  "显示勾选"
                ],
                [
                  "off",
                  "隐藏勾选"
                ]
              ]
            }
          ],
          "ui_caption": "移动方式 × 行外观 × 完成列 · 手柄与勾选可共存。",
          "ui_note": "只改当前列表的移动方式、行外观或完成列；上移下移与结果播报保留。"
        }
      },
      {
        "id": "popover",
        "atlas_id": "CP-10",
        "name": "UiPopover",
        "name_zh": "气泡浮层",
        "group": "浮层 Overlay",
        "summary": "锚定在触发器旁的气泡菜单/浮层。",
        "default_variant": "menu",
        "variants": [
          {
            "id": "menu",
            "label": "菜单",
            "hint": "点击按钮后弹出的 4 项操作菜单，含一条分隔线。"
          },
          {
            "id": "tip",
            "label": "提示",
            "hint": "悬停信息图标后弹出的短提示气泡，带小箭头。"
          },
          {
            "id": "richcard",
            "label": "信息卡",
            "hint": "带头像、标题与两行说明的富信息气泡。"
          },
          {
            "id": "confirm",
            "label": "确认",
            "hint": "标题加后果说明，底部两个按钮再确认。"
          }
        ],
        "refs": [
          {
            "name": "Floating UI",
            "repo": "floating-ui/floating-ui",
            "url": "https://github.com/floating-ui/floating-ui",
            "note": "翻转 / 避让、偏移、autoUpdate 与无障碍"
          }
        ],
        "notes": {
          "do": [
            "触发器与面板用 aria-controls/expanded 关联；Esc 关闭并归还焦点。",
            "小提示用纯文本；复杂操作才放按钮。"
          ],
          "avoid": [
            "大段表单全塞进 popover。",
            "点击外部关闭却没有焦点管理。"
          ],
          "a11y": [
            "用 aria-haspopup + aria-expanded；面板内首个可聚焦元素要可达。",
            "避免 hover-only 触发；可点击或键盘可开。"
          ]
        },
        "design": {
          "colors": [
            "surface",
            "ink",
            "muted",
            "line",
            "soft"
          ],
          "type": "13 / 20",
          "radius": "--radius-md",
          "density": "8–12px padding"
        },
        "motions": [
          {
            "preset": "MO-12",
            "trigger": "打开"
          }
        ]
      },
      {
        "id": "timeline",
        "atlas_id": "CP-17",
        "name": "ArTimelineItem",
        "name_zh": "记录时间线",
        "group": "内容 Content",
        "summary": "时间线 / 记录条目。",
        "default_variant": "line",
        "variants": [
          {
            "id": "line",
            "label": "线式",
            "hint": "时间轴 + 小圆点 + 日期 + 一段记录，列表纵向排列。"
          },
          {
            "id": "cards",
            "label": "卡片",
            "hint": "记录被包成一张张小卡，左侧保留日期与状态。"
          },
          {
            "id": "connected",
            "label": "连线",
            "hint": "一条竖线串起每个事件，节点落在时间轴上。"
          },
          {
            "id": "alternate",
            "label": "交错",
            "hint": "左右交错的时间线，中间留一根细线。"
          }
        ],
        "notes": {
          "do": [
            "时间放左、内容在右，顺序从上到下。",
            "用一条细线或节点强化时间方向，别重复阴影。"
          ],
          "avoid": [
            "每项都大卡片导致时间线断裂。",
            "使用超过两种节点颜色。"
          ],
          "a11y": [
            "用有序列表；当前节点用 aria-current=step。",
            "装饰线与圆点 aria-hidden；读屏保留文字。"
          ]
        },
        "design": {
          "colors": [
            "bg",
            "muted",
            "accent",
            "ink",
            "line"
          ],
          "type": "12 / 16 · 14 / 22",
          "radius": "--radius-md",
          "density": "16px stack"
        },
        "motions": [
          {
            "preset": "MO-05",
            "trigger": "进入"
          }
        ]
      },
      {
        "id": "summary",
        "atlas_id": "CP-18",
        "name": "ArSummaryCard",
        "name_zh": "摘要筛选卡",
        "group": "数据 Data",
        "summary": "摘要 / 筛选卡（通常 2–3 张并列）。",
        "default_variant": "trio",
        "variants": [
          {
            "id": "trio",
            "label": "三张",
            "hint": "三张并列摘要卡，每张一个数字 + 标签 + 箭头。"
          },
          {
            "id": "single",
            "label": "单张",
            "hint": "单张横向摘要条：图标 + 说明 + 数字。"
          },
          {
            "id": "quad",
            "label": "四宫格",
            "hint": "四项摘要排成四宫格，每格一个小指标。"
          },
          {
            "id": "ring",
            "label": "圆环",
            "hint": "一个环形完成度 + 两行下一步，焦点更集中。"
          }
        ],
        "notes": {
          "do": [
            "只显示 3–4 个最该被看到的数字。",
            "大数字与单位、周期说明成组出现。"
          ],
          "avoid": [
            "摘要卡里塞详情和二级操作。",
            "用颜色替代变化方向；↑/↓ 要有文字。"
          ],
          "a11y": [
            "指标是定义列表或组；数字与标签在同一可访问项里。",
            "变化用可见文字 + 图标，不只靠红绿。"
          ]
        },
        "design": {
          "colors": [
            "surface",
            "soft",
            "muted",
            "accent",
            "ink",
            "line"
          ],
          "type": "display 28 / 36 · 12 / 16",
          "radius": "--radius-md",
          "density": "16px padding · 16px gap"
        },
        "motions": [
          {
            "preset": "MO-01",
            "trigger": "进入"
          }
        ]
      },
      {
        "id": "month",
        "atlas_id": "CP-19",
        "name": "ArMonthWeekCalendar",
        "name_zh": "月/周日历",
        "group": "输入 Input",
        "summary": "月/周切换日历。",
        "default_variant": "month",
        "variants": [
          {
            "id": "month",
            "label": "月",
            "hint": "6 行月历，今天与已选日期高亮。"
          },
          {
            "id": "week",
            "label": "周",
            "hint": "单周 7 列，突出本周与某一天的事件条。"
          },
          {
            "id": "agenda",
            "label": "议程",
            "hint": "月历换成按日期分组的议程列表，窄屏好读。"
          },
          {
            "id": "heat",
            "label": "热力",
            "hint": "日期格按安排数量由浅到深填色，看密度。"
          }
        ],
        "notes": {
          "do": [
            "星期与日期对齐；今天与选中不会混淆。",
            "点到某一天能看当天议程；小屏可改周视图。"
          ],
          "avoid": [
            "把所有事件文字堆进日期格。",
            "没有年月标题与前后切换。"
          ],
          "a11y": [
            "用 grid + rowheader/columnheader；aria-current=date 标今天。",
            "日期/事件可读；事件数量用文字而非仅圆点。"
          ]
        },
        "design": {
          "colors": [
            "surface",
            "ink",
            "muted",
            "line",
            "accent",
            "soft"
          ],
          "type": "13 / 20 · 12 / 16",
          "radius": "--radius-lg",
          "density": "36px day"
        },
        "motions": [
          {
            "preset": "MO-03",
            "trigger": "切换"
          }
        ]
      },
      {
        "id": "pending",
        "atlas_id": "CP-20",
        "name": "ArPendingCard",
        "name_zh": "待确认候选卡",
        "group": "数据 Data",
        "summary": "待确认候选卡 / 建议 / 审核条目。",
        "default_variant": "card",
        "variants": [
          {
            "id": "card",
            "label": "卡片",
            "hint": "一张待确认卡：来源说明 + 建议内容 + 接受/忽略。"
          },
          {
            "id": "row",
            "label": "行",
            "hint": "一张紧凑的待确认行：一句建议 + 两个小操作。"
          },
          {
            "id": "diff",
            "label": "差异",
            "hint": "旧值与新建议并排标出增删，确认前先看改动。"
          },
          {
            "id": "batch",
            "label": "批量",
            "hint": "多条候选并成一组，勾选后一次确认或忽略。"
          }
        ],
        "notes": {
          "do": [
            "确认前展示来源与完整建议；保留确认/忽略两条路。",
            "批量时显示已选数量，并允许撤回。"
          ],
          "avoid": [
            "高风险动作自动提交。",
            "省略原句上下文只给修改结果。"
          ],
          "a11y": [
            "确认/忽略用真实按钮；批量选择用 fieldset+legend。",
            "来源/置信度与变更需可读；不以颜色作唯一差异。"
          ]
        },
        "design": {
          "colors": [
            "surface",
            "ink",
            "muted",
            "line",
            "accent"
          ],
          "type": "16 / 26 · 12 / 16",
          "radius": "--radius-md",
          "density": "16px padding"
        },
        "motions": [
          {
            "preset": "MO-01",
            "trigger": "出现"
          }
        ]
      }
    ],
    "recipes": {
      "WEB-01": {
        "components": [
          "button",
          "number",
          "carousel",
          "badge",
          "toast"
        ],
        "note": "居中单品舞台：蓝胶囊按钮、价格数字、轮播与新品徽标",
        "scene": "product-stage",
        "slots": [
          {
            "id": "hero.price",
            "family": "number",
            "label": "首屏价格",
            "default": "single"
          },
          {
            "id": "hero.buy",
            "family": "button",
            "label": "首屏购买按钮",
            "default": "pill"
          },
          {
            "id": "below.carousel",
            "family": "carousel",
            "label": "下屏轮播",
            "default": "peek"
          },
          {
            "id": "footer.buy",
            "family": "button",
            "label": "下方购买按钮",
            "default": "outline"
          },
          {
            "id": "buy.toast",
            "family": "toast",
            "label": "购买后消息",
            "default": "success"
          }
        ],
        "defaults": {
          "hero.price": "single",
          "hero.buy": "pill",
          "below.carousel": "peek",
          "footer.buy": "outline",
          "buy.toast": "success"
        }
      },
      "WEB-02": {
        "components": [
          "table",
          "summary",
          "number",
          "badge",
          "alert",
          "button"
        ],
        "note": "白底网格账本：交易表、汇总数字与测试模式提示条"
      },
      "WEB-03": {
        "components": [
          "command",
          "table",
          "pending",
          "badge",
          "sortable",
          "button"
        ],
        "note": "暗场工作台：⌘K 命令面板、问题表与待分诊条目"
      },
      "WEB-04": {
        "components": [
          "table",
          "badge",
          "timeline",
          "number",
          "toast",
          "button"
        ],
        "note": "白场部署台：部署表、构建时间线、耗时数字与成功提示"
      },
      "WEB-05": {
        "components": [
          "field",
          "card",
          "carousel",
          "dropzone",
          "button",
          "toast"
        ],
        "note": "白卡 prompt 场：竖幅轮播、参考图拖拽区与生成提示"
      },
      "WEB-06": {
        "components": [
          "card",
          "button",
          "field",
          "calendar",
          "map",
          "badge"
        ],
        "note": "暖白邀约弹窗：搜索字段、日期选择、地图与优惠徽标"
      },
      "WEB-07": {
        "components": [
          "table",
          "command",
          "badge",
          "month",
          "card",
          "button"
        ],
        "note": "白纸文档页：数据库表、⌘K 搜索、标签与月历视图"
      },
      "WEB-08": {
        "components": [
          "carousel",
          "button",
          "table",
          "number",
          "badge",
          "toast"
        ],
        "note": "黑场轮播巨字：白胶囊按钮配订单表、销量数字与成功提示"
      },
      "WEB-09": {
        "components": [
          "field",
          "card",
          "sortable",
          "badge",
          "toast",
          "button"
        ],
        "note": "近黑播放器壳：搜索字段、提示卡、可排序歌单与徽标"
      },
      "WEB-10": {
        "components": [
          "field",
          "button",
          "carousel",
          "card",
          "otp",
          "popover"
        ],
        "note": "红幕影院：邮箱字段与红按钮，片墙轮播、验证码与语言浮层"
      },
      "WEB-11": {
        "components": [
          "field",
          "card",
          "timeline",
          "number",
          "badge",
          "button"
        ],
        "note": "邮箱注册条接PR评审卡，时间线、状态徽标与225M+数字点题"
      },
      "WEB-12": {
        "components": [
          "number",
          "card",
          "badge",
          "field",
          "table",
          "button"
        ],
        "note": "44%/48%巨号数据配Jira看板卡，状态表格加筛选字段"
      },
      "WEB-13": {
        "components": [
          "field",
          "card",
          "timeline",
          "badge",
          "button"
        ],
        "note": "Slack窗内AI输入字段与消息时间线，配双紫按钮和徽标"
      },
      "WEB-14": {
        "components": [
          "alert",
          "button",
          "badge",
          "field",
          "card",
          "toast"
        ],
        "note": "lime公告条配白描边按钮、注册字段与提交成功提示"
      },
      "WEB-15": {
        "components": [
          "field",
          "command",
          "badge",
          "dropzone",
          "button",
          "card"
        ],
        "note": "留白里的大圆角Prompt输入框，配建议胶囊与附件上传"
      },
      "WEB-16": {
        "components": [
          "card",
          "summary",
          "badge",
          "button",
          "timeline"
        ],
        "note": "黑通栏图卡配三张米色摘要卡，衬线标题加徽标时间线"
      },
      "WEB-17": {
        "components": [
          "carousel",
          "card",
          "badge",
          "button",
          "popover"
        ],
        "note": "45/55分栏产品卡配轮播箭头，紫标签与小按钮驱动"
      },
      "WEB-18": {
        "components": [
          "card",
          "button",
          "table",
          "badge",
          "carousel"
        ],
        "note": "方角细线卡片配双按钮，右栏新闻表格与推荐轮播"
      },
      "WEB-19": {
        "components": [
          "card",
          "badge",
          "field",
          "command",
          "sortable",
          "button"
        ],
        "note": "深棕黑底错落图卡与描边标签，顶栏搜索弹出命令面板"
      },
      "WEB-20": {
        "components": [
          "button",
          "card",
          "carousel",
          "badge",
          "number",
          "toast"
        ],
        "note": "深靛星空的双大按钮与角色卡，跑马灯轮播配社区数据"
      },
      "APP-01": {
        "components": [
          "sortable",
          "field",
          "badge",
          "popover",
          "toast",
          "button"
        ],
        "note": "三栏待办靠可排序清单、分组徽标与快捷新增演示",
        "scene": "task-list",
        "slots": [
          {
            "id": "today.list",
            "family": "sortable",
            "label": "今日任务清单",
            "default": "handle"
          },
          {
            "id": "today.add",
            "family": "field",
            "label": "快速新增输入",
            "default": "boxed"
          },
          {
            "id": "task.menu",
            "family": "popover",
            "label": "任务行菜单",
            "default": "menu"
          },
          {
            "id": "add.toast",
            "family": "toast",
            "label": "添加后消息",
            "default": "action"
          }
        ],
        "defaults": {
          "today.list": "handle",
          "today.add": "boxed",
          "task.menu": "menu",
          "add.toast": "action"
        }
      },
      "APP-02": {
        "components": [
          "number",
          "badge",
          "table",
          "toast",
          "field",
          "button"
        ],
        "note": "登机口大数字、状态徽标与航班看板表，配实时提醒"
      },
      "APP-03": {
        "components": [
          "carousel",
          "card",
          "badge",
          "sortable",
          "field",
          "button"
        ],
        "note": "收听进度卡横滑，彩色分类徽标与可排序播放队列"
      },
      "APP-04": {
        "components": [
          "field",
          "badge",
          "popover",
          "card",
          "command",
          "button"
        ],
        "note": "Markdown 编辑器配标签胶囊、主题浮层与 ⌘K 搜索"
      },
      "APP-05": {
        "components": [
          "carousel",
          "card",
          "badge",
          "alert",
          "button"
        ],
        "note": "暖色大卡横滑内容库，分类胶囊与黄色促销提示条"
      },
      "APP-06": {
        "components": [
          "card",
          "calendar",
          "number",
          "carousel",
          "toast",
          "button"
        ],
        "note": "深蓝练习卡配每日日历、连续天数与横滑睡眠故事"
      },
      "APP-07": {
        "components": [
          "timeline",
          "calendar",
          "map",
          "badge",
          "dropzone",
          "button"
        ],
        "note": "照片日记用时间线、日历与地图回顾，拖拽补照片"
      },
      "APP-08": {
        "components": [
          "month",
          "field",
          "popover",
          "badge",
          "calendar",
          "button"
        ],
        "note": "月历周览配自然语言输入、事件浮层与彩色分类"
      },
      "APP-09": {
        "components": [
          "card",
          "number",
          "popover",
          "timeline",
          "carousel",
          "button"
        ],
        "note": "纯黑模式卡配数据墙、线稿浮层与生成音景记录"
      },
      "APP-10": {
        "components": [
          "number",
          "calendar",
          "badge",
          "toast",
          "summary",
          "button"
        ],
        "note": "超大连续天数、打卡日历、统计摘要与完成反馈"
      },
      "APP-11": {
        "components": [
          "command",
          "field",
          "badge",
          "popover",
          "button"
        ],
        "note": "黑场红光配胶囊搜索坞，用命令面板、快捷键徽标和浮层做调用演示"
      },
      "APP-12": {
        "components": [
          "field",
          "card",
          "carousel",
          "toast",
          "button"
        ],
        "note": "奶油格纹海报内演示胶囊搜索、白底隐私设置卡与层叠标签轮播"
      },
      "APP-13": {
        "components": [
          "card",
          "badge",
          "summary",
          "pending",
          "toast",
          "button"
        ],
        "note": "天空玻璃卡叠白底邮件列表，用彩色标签、分流摘要与 AI 草稿"
      },
      "APP-14": {
        "components": [
          "number",
          "summary",
          "card",
          "table",
          "badge",
          "button"
        ],
        "note": "纯黑磨砂账户页，用超大余额、三格统计卡和交易表做演示"
      },
      "APP-15": {
        "components": [
          "number",
          "card",
          "badge",
          "table",
          "toast",
          "button"
        ],
        "note": "荧光绿黑白硬切，大余额、白色圆角卡和霓虹账本表做转账演示"
      },
      "APP-16": {
        "components": [
          "number",
          "field",
          "card",
          "table",
          "alert",
          "button"
        ],
        "note": "白底大字报，荧光绿胶囊配汇率表单、费率表与大金额提示"
      },
      "APP-17": {
        "components": [
          "card",
          "sortable",
          "field",
          "badge",
          "popover",
          "button"
        ],
        "note": "奶油纸白便签卡墙，拖柄排序、彩色描边与编辑浮层做笔记演示"
      },
      "APP-18": {
        "components": [
          "card",
          "timeline",
          "number",
          "badge",
          "field",
          "button"
        ],
        "note": "芥末黄与白纸菜谱，衬线卡配步骤时间线、用量字段和食材徽标"
      },
      "APP-19": {
        "components": [
          "number",
          "card",
          "carousel",
          "month",
          "map",
          "button"
        ],
        "note": "暮色绿面积图白卡，大数字、建议轮播、月历和跑步路线"
      },
      "APP-20": {
        "components": [
          "carousel",
          "field",
          "card",
          "dropzone",
          "badge",
          "button"
        ],
        "note": "近黑暗房编辑台，胶片预设轮播、参数滑块与 RAW 拖拽导入"
      },
      "LAY-01": {
        "components": [
          "button",
          "field",
          "number",
          "badge",
          "toast"
        ],
        "note": "居中大字后只留单CTA，配订阅输入与信任数据"
      },
      "LAY-02": {
        "components": [
          "otp",
          "field",
          "button",
          "card",
          "badge",
          "toast"
        ],
        "note": "左文右界面，用登录卡演示验证码、输入框与验证按钮",
        "scene": "split-stage",
        "slots": [
          {
            "id": "split.buy",
            "family": "button",
            "label": "左右分栏购买按钮",
            "default": "pill"
          }
        ],
        "defaults": {
          "split.buy": "pill"
        }
      },
      "LAY-03": {
        "components": [
          "command",
          "table",
          "number",
          "badge",
          "button",
          "toast"
        ],
        "note": "产品大窗主打命令面板，配指标、表格与操作反馈"
      },
      "LAY-04": {
        "components": [
          "card",
          "month",
          "number",
          "map",
          "summary",
          "button"
        ],
        "note": "便当格用功能卡承载月历、地图、指标与摘要"
      },
      "LAY-05": {
        "components": [
          "carousel",
          "number",
          "badge",
          "timeline",
          "button",
          "toast"
        ],
        "note": "全幅轮播叠加评分徽标，底部时间线与CTA收口"
      },
      "LAY-06": {
        "components": [
          "timeline",
          "summary",
          "table",
          "popover",
          "field",
          "button"
        ],
        "note": "窄栏长文以时间线与摘要卡分段，脚注用浮层"
      },
      "LAY-07": {
        "components": [
          "button",
          "card",
          "command",
          "number",
          "badge",
          "toast"
        ],
        "note": "深底光晕托起 CTA 与产品窗，命令面板演示 AI 搜索，数字徽标点睛"
      },
      "LAY-08": {
        "components": [
          "field",
          "card",
          "badge",
          "popover",
          "toast",
          "button"
        ],
        "note": "居中搜索框配分类徽标、图片卡流与筛选浮层，收藏轻提示和按钮收口"
      },
      "LAY-09": {
        "components": [
          "number",
          "card",
          "badge",
          "summary",
          "carousel",
          "button"
        ],
        "note": "数字与客户引语卡为证，摘要卡、徽标与轮播补强信任，按钮引导转化"
      },
      "LAY-10": {
        "components": [
          "card",
          "badge",
          "field",
          "popover",
          "toast",
          "button"
        ],
        "note": "卡片墙配顶部分类徽标与筛选浮层，搜索字段、按钮与轻提示做操作"
      },
      "LAY-11": {
        "components": [
          "card",
          "month",
          "timeline",
          "sortable",
          "number",
          "button"
        ],
        "note": "App 壳以卡片、月历、时间线与可排序清单承载记录，数字和按钮操作"
      },
      "LAY-12": {
        "components": [
          "card",
          "map",
          "number",
          "toast",
          "badge",
          "button"
        ],
        "note": "设备框内地图界面配悬浮卡片，数字、徽标与轻提示环绕，按钮引导下载"
      },
      "PAL-01": {
        "components": [
          "card",
          "carousel",
          "number",
          "badge",
          "button"
        ],
        "note": "冷白硬件页，用商品卡、图集轮播与规格数字示范"
      },
      "PAL-02": {
        "components": [
          "table",
          "number",
          "badge",
          "toast",
          "button"
        ],
        "note": "极光金融后台，以交易表、金额指标与状态反馈演示"
      },
      "PAL-03": {
        "components": [
          "command",
          "sortable",
          "badge",
          "toast",
          "button"
        ],
        "note": "墨夜开发者工具，命令面板配可排序议题与状态徽标"
      },
      "PAL-04": {
        "components": [
          "summary",
          "timeline",
          "calendar",
          "field",
          "badge",
          "button"
        ],
        "note": "纸白知识库，摘要卡、更新线与日期筛选表单"
      },
      "PAL-05": {
        "components": [
          "carousel",
          "card",
          "sortable",
          "badge",
          "button"
        ],
        "note": "黑胶音乐应用，专辑轮播、歌曲排序队列与播放按钮"
      },
      "PAL-06": {
        "components": [
          "table",
          "command",
          "dropzone",
          "badge",
          "button"
        ],
        "note": "开发者白板，议题表格、命令搜索与附件拖拽区"
      },
      "PAL-07": {
        "components": [
          "card",
          "pending",
          "summary",
          "timeline",
          "badge",
          "button"
        ],
        "note": "象牙研究出版，待审候选卡、摘要与时间线"
      },
      "PAL-08": {
        "components": [
          "sortable",
          "popover",
          "badge",
          "toast",
          "button"
        ],
        "note": "社区夜色，成员排序列表、浮层菜单与在线状态徽标"
      },
      "TYP-01": {
        "components": [
          "field",
          "otp",
          "alert",
          "toast",
          "button"
        ],
        "note": "系统清晰登录页，字段、分格验证码与错误提示"
      },
      "TYP-02": {
        "components": [
          "command",
          "table",
          "alert",
          "badge",
          "button"
        ],
        "note": "技术中性文档，命令搜索、接口表格与提示条"
      },
      "TYP-03": {
        "components": [
          "card",
          "summary",
          "timeline",
          "badge",
          "button"
        ],
        "note": "编辑衬线长文，文章卡、摘要与发表时间线"
      },
      "TYP-04": {
        "components": [
          "month",
          "timeline",
          "field",
          "toast",
          "button"
        ],
        "note": "宋体人文记录，月周日历、时间线与书写字段"
      },
      "TYP-05": {
        "components": [
          "number",
          "table",
          "badge",
          "toast",
          "button"
        ],
        "note": "等宽数据面板，大数字指标、数据表与状态徽标"
      },
      "TYP-06": {
        "components": [
          "month",
          "number",
          "card",
          "toast",
          "button"
        ],
        "note": "圆润疗愈应用，月历打卡、连续天数与陪伴卡片"
      },
      "TYP-07": {
        "components": [
          "number",
          "field",
          "table",
          "toast",
          "button"
        ],
        "note": "粗黑金融支付，大号金额、转账字段与交易表"
      },
      "TYP-08": {
        "components": [
          "carousel",
          "card",
          "map",
          "badge",
          "button"
        ],
        "note": "高反差时尚刊，商品轮播、活动场地地图与徽标"
      },
      "REF-01": {
        "components": [
          "button",
          "field",
          "otp",
          "alert",
          "badge",
          "toast"
        ],
        "note": "44pt大触控按钮与验证码字段，演示动态字体和可读性底线"
      },
      "REF-02": {
        "components": [
          "summary",
          "table",
          "button",
          "field",
          "badge",
          "month"
        ],
        "note": "断点切换下用摘要卡、数据表与月历演示栅格与间距体系"
      },
      "REF-03": {
        "components": [
          "field",
          "calendar",
          "button",
          "alert",
          "badge",
          "toast"
        ],
        "note": "可访问的日期选择器表单，验证焦点、对比度与语义错误提示"
      },
      "REF-04": {
        "components": [
          "card",
          "button",
          "field",
          "alert",
          "badge",
          "pending"
        ],
        "note": "卡片、按钮与表单展示各状态，用灰度层级与间距建立主次"
      },
      "REF-05": {
        "components": [
          "card",
          "summary",
          "field",
          "timeline",
          "badge",
          "button"
        ],
        "note": "长文卡片配摘要与章节时间线，演示65字符行宽和行距节奏"
      },
      "REF-06": {
        "components": [
          "field",
          "dropzone",
          "button",
          "alert",
          "pending",
          "toast"
        ],
        "note": "上传表单的加载空态与错误提示，检查键盘、对比度和真实渲染"
      },
      "REF-07": {
        "components": [
          "button",
          "popover",
          "command",
          "sortable",
          "badge",
          "field"
        ],
        "note": "键盘驱动的浮层菜单、命令面板与可排序列表演示焦点管理"
      },
      "REF-08": {
        "components": [
          "table",
          "button",
          "badge",
          "alert",
          "number",
          "summary"
        ],
        "note": "反模式审核表与评分数字，用徽标和提示条标出AI模板感"
      },
      "REF-09": {
        "components": [
          "sortable",
          "carousel",
          "map",
          "popover",
          "toast",
          "button"
        ],
        "note": "拖拽排序、轮播与地图手势，演示即时响应、动量与弹簧"
      },
      "REF-10": {
        "components": [
          "table",
          "field",
          "badge",
          "number",
          "popover",
          "button"
        ],
        "note": "Token表配筛选与大数字，用徽标和浮层演示三层变量审计"
      }
    },
    "motion_refs": [
      {
        "id": "MR-01",
        "name": "AnimatedTabBar",
        "name_zh": "灵动导航栏",
        "repo": "exyte/AnimatedTabBar",
        "url": "https://github.com/exyte/AnimatedTabBar",
        "platform": "SwiftUI",
        "note": "选中指示器的 parabolic / teleport / straight 轨迹、凹陷 notch 随选中项伸缩，DropletButton / WiggleButton 图标回弹。",
        "caution": "SwiftUI 实现；只借鉴轨迹、阻尼和分阶段节奏，不搬运球体资产，改用项目 motion tokens。"
      },
      {
        "id": "MR-02",
        "name": "UnionTabView",
        "name_zh": "苹果液态玻璃",
        "repo": "unionst/union-tab-view",
        "url": "https://github.com/unionst/union-tab-view",
        "platform": "SwiftUI / iOS 26",
        "note": "Liquid Glass 胶囊、滑动选择指示、自定义 tab item 与 animated badge。",
        "caution": "glassEffect 是 iOS 26 API；Web 只能用背景模糊与高光模拟，必须保证对比度和文字可读。"
      },
      {
        "id": "MR-03",
        "name": "Curved Navigation Bar Pro",
        "name_zh": "果冻回弹导航栏",
        "repo": "aslamambiloly/curved_navigation_bar_pro",
        "url": "https://github.com/aslamambiloly/curved_navigation_bar_pro",
        "platform": "Flutter",
        "note": "弧形 notch 滑向选中项，FAB 气泡弹性滑行（gliding elastic bubble）与 elasticOut 预设。",
        "caution": "Flutter 包；只参考弹性曲线与可中断的 spring 行为，颜色与形态换成项目 tokens。"
      },
      {
        "id": "MR-04",
        "name": "Fluid Bottom Navigation",
        "name_zh": "流体导航栏",
        "repo": "10clouds/FluidBottomNavigation-android",
        "url": "https://github.com/10clouds/FluidBottomNavigation-android",
        "platform": "Kotlin / Android",
        "note": "Material 风格的 fluid bottom navigation：选中项形变、相邻图标随动。",
        "caution": "最后推送 2019，仅作视觉模式参考，不当依赖，不背书其维护状态。"
      },
      {
        "id": "MR-05",
        "name": "RAMAnimatedTabBarController",
        "name_zh": "图标微交互",
        "repo": "Ramotion/animated-tab-bar",
        "url": "https://github.com/Ramotion/animated-tab-bar",
        "platform": "Swift / UIKit",
        "note": "每个 tab 图标有自己的选中动画（弹跳、缩放等），切换时一起播放。",
        "caution": "最后推送 2022；参考图标动画分解，控制幅度与时长，避免每次都弹。"
      },
      {
        "id": "MR-06",
        "name": "FloatingButton",
        "name_zh": "悬浮按钮展开",
        "repo": "exyte/FloatingButton",
        "url": "https://github.com/exyte/FloatingButton",
        "platform": "SwiftUI",
        "note": "主按钮展开为直线 / 圆形子菜单，分步延迟（delays）与 spring 开合。",
        "caution": "参考 stagger 与半径布局；Web 补齐焦点管理、Escape 关闭与点击外部关闭。"
      },
      {
        "id": "MR-07",
        "name": "FoldingCell",
        "name_zh": "卡片折叠动画",
        "repo": "Ramotion/folding-cell",
        "url": "https://github.com/Ramotion/folding-cell",
        "platform": "Swift / UIKit",
        "note": "纸质卡片的多层折叠展开：多段 flap 依次展开，再露出详情。",
        "caution": "最后推送 2024；可用 clip-path/3D transform 借鉴，不要复制其纸纹图。"
      },
      {
        "id": "MR-08",
        "name": "LiquidSwipe",
        "name_zh": "液态滑动转场",
        "repo": "exyte/LiquidSwipe",
        "url": "https://github.com/exyte/LiquidSwipe",
        "platform": "SwiftUI",
        "note": "拖拽驱动的液态边缘转场，在前后页之间切换；最初复刻 Cuberto liquid-swipe。",
        "caution": "手势重；必须提供点击/键盘替代，并为 prefers-reduced-motion 做静态切换。"
      },
      {
        "id": "MR-09",
        "name": "Compose Lab",
        "name_zh": "创意交互动效合集",
        "repo": "DimiVlachos/compose-lab",
        "url": "https://github.com/DimiVlachos/compose-lab",
        "platform": "Kotlin / Compose Multiplatform",
        "note": "大量材质与层级驱动的创意交互：shadow sculpture、snow globe、french press、fogged mirror、collapsing header 等。",
        "caution": "Compose 实现；挑单个效果拆成细小输入 + 明确状态机，产品界面不要整段照搬玩梗。"
      }
    ],
    "refs_updated": "2026-12-26"
  }
};
