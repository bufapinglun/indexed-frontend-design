/* AUTO-GENERATED from atlas.manifest.json by build-atlas-data.mjs — do not edit by hand. */
window.ATLAS_MANIFEST = {
  "schemaVersion": 1,
  "name": "My Design Atlas",
  "updated": "2026-12-25",
  "page": "atlas.html",
  "lookupScript": "scripts/atlas-lookup.mjs",
  "lookupProtocol": "Search entries by id, name or alias; open only the matched entry's sourceOfTruth, specRef and codeRefs. Do not preload all references.",
  "categories": [
    {
      "id": "style",
      "prefix": "ST",
      "label": "Styles / 风格",
      "count": 2
    },
    {
      "id": "motion",
      "prefix": "MO",
      "label": "Motion / 动效",
      "count": 1
    },
    {
      "id": "component",
      "prefix": "CP",
      "label": "Components / 组件",
      "count": 1
    },
    {
      "id": "layout",
      "prefix": "LY",
      "label": "Layouts / 布局",
      "count": 1
    }
  ],
  "entries": [
    {
      "id": "ST-01",
      "category": "style",
      "name": "Paper 宣纸",
      "zhName": "浅色主题",
      "aliases": [
        "paper",
        "宣纸",
        "light"
      ],
      "summary": "暖纸底 + 赭石强调的默认浅色主题。",
      "appearance": "bg #F6F3EC / surface #FFFDF8 / accent #7A4216；正文对比度 ≥4.5:1。",
      "whenToUse": "通用页面、阅读页、文档。",
      "specRef": "references/token-contract.md §3",
      "sourceOfTruth": [
        "design-tokens.css",
        "DESIGN.tokens.json"
      ],
      "codeRefs": [
        "design-tokens.css [data-theme=\"paper\"]",
        "design-system.css .ds-card"
      ],
      "preview": "style-paper",
      "demoAnchor": "atlas.html#ST-01",
      "prompt": "ST-01 Paper 宣纸"
    },
    {
      "id": "ST-02",
      "category": "style",
      "name": "Ink 墨夜",
      "zhName": "深色主题",
      "aliases": [
        "ink",
        "墨夜",
        "dark"
      ],
      "summary": "墨底 + 赤金强调 + 宣纸正文的深色主题。",
      "appearance": "bg #0F0E14 / surface #1A1820 / accent #C9A961；raised 控件上仍 ≥4.5:1。",
      "whenToUse": "夜间、沉浸阅读、深色产品界面。",
      "specRef": "references/token-contract.md §3",
      "sourceOfTruth": [
        "design-tokens.css",
        "DESIGN.tokens.json"
      ],
      "codeRefs": [
        "design-tokens.css [data-theme=\"ink\"]"
      ],
      "preview": "style-ink",
      "demoAnchor": "atlas.html#ST-02",
      "prompt": "ST-02 Ink 墨夜"
    },
    {
      "id": "MO-08",
      "category": "motion",
      "name": "Toast Slide 消息滑入",
      "zhName": "Toast 滑入",
      "aliases": [
        "toast",
        "slide",
        "滑入",
        "消息"
      ],
      "summary": "消息提示从下方滑入并轻微缩放。",
      "appearance": "opacity 0→1 + translateY(8px→0) + scale(0.98→1)，200ms ease-emphasized。",
      "whenToUse": "Toast / Snackbar 出现。",
      "specRef": "references/token-contract.md §4",
      "sourceOfTruth": [
        "design-motion.css"
      ],
      "codeRefs": [
        "design-motion.css .mo-toast-in / @keyframes mo-toast-in"
      ],
      "preview": "motion-toast",
      "demoAnchor": "atlas.html#MO-08",
      "prompt": "MO-08 Toast Slide 消息滑入"
    },
    {
      "id": "CP-01",
      "category": "component",
      "name": "UiToast 消息提示",
      "zhName": "消息提示",
      "aliases": [
        "toast",
        "sonner",
        "消息提示"
      ],
      "summary": "屏幕边缘堆叠的消息卡片：图标 + 标题 + 描述 + 可选操作。",
      "appearance": "圆角卡片、shadow-2、语义色图标；出现使用 MO-08 Toast Slide。",
      "whenToUse": "保存成功、异步结果、轻量错误反馈。",
      "specRef": "references/token-contract.md §5",
      "sourceOfTruth": [
        "design-system.css",
        "design-motion.css"
      ],
      "codeRefs": [
        "design-system.css .ds-card / .ds-btn / .ds-badge",
        "design-motion.css .mo-toast-in"
      ],
      "preview": "component-toast",
      "demoAnchor": "atlas.html#CP-01",
      "prompt": "CP-01 UiToast 消息提示"
    },
    {
      "id": "LY-01",
      "category": "layout",
      "name": "Container & Section 容器与区块",
      "zhName": "容器与区块",
      "aliases": [
        "container",
        "section",
        "容器",
        "区块"
      ],
      "summary": "所有内容共享同一容器边界，区块使用统一上下留白。",
      "appearance": "ds-container：max 1200、页边距 16→48；ds-section：区块 padding 48→80。",
      "whenToUse": "页面骨架：用 .ds-container 包住 header / section / footer 内容。",
      "specRef": "references/token-contract.md §3",
      "sourceOfTruth": [
        "design-system.css"
      ],
      "codeRefs": [
        "design-system.css .ds-container, .ds-section, .ds-section--muted"
      ],
      "preview": "layout-container",
      "demoAnchor": "atlas.html#LY-01",
      "prompt": "LY-01 Container & Section 容器与区块"
    }
  ]
};
