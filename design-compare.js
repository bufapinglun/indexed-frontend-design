/* design-compare.js — 一维对照工具（WEB-01 同内容、同数据、同图像、同锚点）。
   Read-only: never writes design-menu-v1 or any localStorage key. */
(function () {
  'use strict';

  const DATA = window.DESIGN_MENU;
  const DS = window.DesignStudio;
  const DM2 = window.DesignMenuDM2;
  const BASE_ID = 'WEB-01';
  const DIM_ORDER = ['palette', 'type', 'layout', 'slot'];
  const DIM_LABEL = { palette: '配色', type: '字体', layout: '版式', slot: '槽位' };
  const ANCHOR_DEFS = [
    { id: 'top', label: '首屏', sel: null },
    { id: 'buy', label: '购买区', sel: '[data-dmp-slot="hero.buy"], [data-dmp-slot="split.buy"]' },
    { id: 'details', label: '细节轮播', sel: '[data-dmp-slot="below.carousel"]' },
    { id: 'footer', label: '页脚购买', sel: '[data-dmp-slot="footer.buy"]' }
  ];
  const SLOT_PAIRS = {
    'hero.buy': { a: 'pill', b: 'outline' },
    'hero.price': { a: 'single', b: 'trend' },
    'below.carousel': { a: 'peek', b: 'grid' },
    'footer.buy': { a: 'outline', b: 'solid' }
  };
  const SLOT_ORDER = ['hero.buy', 'hero.price', 'below.carousel', 'footer.buy'];
  const DEFAULT_PAIR = {
    palette: { a: 'PAL-01', b: 'PAL-03' },
    type: { a: 'TYP-01', b: 'TYP-04' },
    layout: { a: 'LAY-03', b: 'LAY-02' }
  };

  const byId = new Map((DATA && DATA.entries ? DATA.entries : []).map((entry) => [entry.id, entry]));
  const base = byId.get(BASE_ID) || null;
  const familyById = new Map((DATA && DATA.component_system && DATA.component_system.families ? DATA.component_system.families : []).map((family) => [family.id, family]));
  const paletteEntries = DATA && DATA.entries ? DATA.entries.filter((entry) => entry.section === 'palette') : [];
  const typeEntries = DATA && DATA.entries ? DATA.entries.filter((entry) => entry.section === 'type') : [];
  const layoutEntries = ['LAY-03', 'LAY-02'].map((id) => byId.get(id)).filter(Boolean);
  const slots = (base && base.slots ? base.slots : [])
    .filter((slot) => SLOT_PAIRS[slot.id] && familyById.has(slot.family))
    .sort((a, b) => SLOT_ORDER.indexOf(a.id) - SLOT_ORDER.indexOf(b.id));
  const slotById = new Map(slots.map((slot) => [slot.id, slot]));

  const $ = (id) => document.getElementById(id);
  const els = {
    fatal: $('dc-fatal'),
    controls: $('dc-controls'),
    tabs: Array.from(document.querySelectorAll('.dc-tab')),
    panel: $('dc-panel'),
    candA: $('dc-cand-a'),
    candB: $('dc-cand-b'),
    hintA: $('dc-a-hint'),
    hintB: $('dc-b-hint'),
    slotfield: $('dc-slotfield'),
    slot: $('dc-slot'),
    diffBadge: $('dc-diff-badge'),
    diffTitle: $('dc-diff-title'),
    diffText: $('dc-diff-text'),
    diffFoot: $('dc-diff-foot'),
    fixedState: $('dc-fixed-state'),
    trialState: $('dc-trial-state'),
    menuState: $('dc-menu-state'),
    stageBadge: $('dc-stage-badge'),
    stageLead: $('dc-stage-lead'),
    colWidth: $('dc-colwidth'),
    stage: document.querySelector('.dc-stage'),
    anchorbar: $('dc-anchorbar'),
    anchorBtns: Array.from(document.querySelectorAll('[data-anchor]')),
    mobilebar: $('dc-mobilebar'),
    abBtns: Array.from(document.querySelectorAll('[data-ab]')),
    abA: $('dc-ab-a'),
    abB: $('dc-ab-b'),
    trialbar: $('dc-trialbar'),
    trialTitle: $('dc-trial-title'),
    trialText: $('dc-trial-text'),
    trialExit: $('dc-trial-exit'),
    grid: $('dc-grid'),
    cards: { a: $('dc-card-a'), b: $('dc-card-b') },
    preview: { a: $('dc-preview-a'), b: $('dc-preview-b') },
    name: { a: $('dc-name-a'), b: $('dc-name-b') },
    sub: { a: $('dc-sub-a'), b: $('dc-sub-b') },
    role: { a: $('dc-role-a'), b: $('dc-role-b') },
    tryBtn: { a: document.querySelector('[data-try="a"]'), b: document.querySelector('[data-try="b"]') },
    empty: $('dc-empty'),
    emptyTitle: $('dc-empty-title'),
    emptyText: $('dc-empty-text'),
    live: $('dc-live'),
    themeToggle: $('dc-theme-toggle')
  };

  let state;
  let frameGen = 0;
  let frameState = { a: null, b: null };
  let urlTouched = false;
  const mqDesktop = window.matchMedia('(min-width: 840px)');

  function clip(text, max) {
    const s = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
    return s.length > max ? s.slice(0, max - 1) + '…' : s;
  }

  function variantMeta(family, id) {
    if (DM2 && typeof DM2.variantMeta === 'function') {
      const meta = DM2.variantMeta(family, id);
      if (meta) return meta;
    }
    const literal = (family.variants || []).find((v) => v.id === id);
    return literal ? { id: literal.id, label: literal.label, axes: null } : null;
  }

  function slotVariants(slotId) {
    const slot = slotById.get(slotId);
    if (!slot) return [];
    const family = familyById.get(slot.family);
    if (!family) return [];
    const defaultId = (base.defaults && base.defaults[slotId]) || slot.default || family.default_variant;
    const defaultMeta = variantMeta(family, defaultId);
    const defaultMeaning = defaultMeta && defaultMeta.axes ? defaultMeta.axes.meaning : null;
    return (family.variants || []).filter((variant) => {
      const meta = variantMeta(family, variant.id);
      if (meta && meta.axes) {
        if (meta.axes.state === 'loading') return false;
        if (defaultMeaning && meta.axes.meaning && meta.axes.meaning !== defaultMeaning) return false;
      }
      return true;
    });
  }

  function optionList(dim) {
    if (dim === 'palette') {
      return paletteEntries.map((entry) => ({ id: entry.id, name: entry.name_zh || entry.id, text: entry.id + ' · ' + (entry.name_zh || entry.name || ''), entry }));
    }
    if (dim === 'type') {
      return typeEntries.map((entry) => ({ id: entry.id, name: entry.name_zh || entry.id, text: entry.id + ' · ' + (entry.name_zh || entry.name || ''), entry }));
    }
    if (dim === 'layout') {
      return layoutEntries.map((entry) => ({ id: entry.id, name: entry.name_zh || entry.id, text: entry.id + ' · ' + (entry.name_zh || entry.name || ''), entry }));
    }
    if (dim === 'slot') {
      const slot = slotById.get(state.slot);
      return slotVariants(state.slot).map((variant) => ({
        id: variant.id,
        name: variant.label || variant.id,
        text: (variant.label || variant.id) + '（' + variant.id + '）',
        variant,
        slot
      }));
    }
    return [];
  }

  function optionOf(dim, id) {
    return optionList(dim).find((option) => option.id === id) || null;
  }

  function defaultSlotPair(slotId) {
    const spec = SLOT_PAIRS[slotId] || SLOT_PAIRS['hero.buy'];
    const variants = slotVariants(slotId).map((variant) => variant.id);
    const fallback = variants[0] || '';
    const a = variants.includes(spec.a) ? spec.a : fallback;
    let b = variants.includes(spec.b) ? spec.b : variants.find((id) => id !== a) || a;
    if (b === a && variants.length > 1) b = variants.find((id) => id !== a) || a;
    return { a, b };
  }

  function defaultPair(dim) {
    if (dim === 'slot') return defaultSlotPair(state.slot);
    const wanted = DEFAULT_PAIR[dim] || { a: '', b: '' };
    const options = optionList(dim).map((option) => option.id);
    const a = options.includes(wanted.a) ? wanted.a : options[0] || '';
    let b = options.includes(wanted.b) ? wanted.b : options.find((id) => id !== a) || a;
    if (b === a && options.length > 1) b = options.find((id) => id !== a) || a;
    return { a, b };
  }

  function candidateShort(dim, id) {
    if (dim === 'slot') {
      const o = optionOf(dim, id);
      return o ? o.name : id;
    }
    const entry = byId.get(id);
    return entry ? (entry.name_zh || entry.name || id) : id;
  }

  function candidateSub(dim, id) {
    if (dim === 'slot') {
      const slot = slotById.get(state.slot);
      return (slot ? slot.id : '') + ' · ' + (slot ? slot.label : '');
    }
    const entry = byId.get(id);
    if (!entry) return id;
    if (dim === 'type') return entry.id + ' · ' + (entry.display || '') + ' / ' + (entry.body || '');
    if (dim === 'layout') return entry.id + ' · ' + (entry.name || '');
    return entry.id + ' · ' + (entry.name || '');
  }

  function candidateHint(dim, id) {
    if (dim === 'slot') {
      const option = optionOf(dim, id);
      return option ? (option.id + ' · ' + clip(option.variant && option.variant.hint, 86)) : '';
    }
    const entry = byId.get(id);
    if (!entry) return '';
    if (dim === 'type') return entry.id + ' · ' + (entry.display || '') + ' / ' + (entry.body || '') + ' · ' + clip(entry.summary, 54);
    return entry.id + ' · ' + clip(entry.summary, 86);
  }

  function equivalenceKey(dim, id) {
    if (dim === 'palette') {
      const entry = byId.get(id);
      const theme = entry && typeof DS.theme === 'function' ? DS.theme(entry) : null;
      return theme ? JSON.stringify(theme) : id;
    }
    if (dim === 'type') {
      const entry = byId.get(id);
      if (!entry) return id;
      return [entry.display || '', entry.body || '', entry.fallback || ''].join('|');
    }
    if (dim === 'layout') {
      const kind = typeof DS.sceneKind === 'function' ? DS.sceneKind(base, { layouts: [id] }) : '';
      return kind || id;
    }
    return id;
  }

  function isNoDifference(dim, pair) {
    return equivalenceKey(dim, pair.a) === equivalenceKey(dim, pair.b);
  }

  function fillSelect(select, options, value) {
    select.replaceChildren();
    for (const option of options) {
      const node = document.createElement('option');
      node.value = option.id;
      node.textContent = option.text;
      select.appendChild(node);
    }
    select.value = value;
    if (select.value !== value && options.length) select.value = options[0].id;
  }

  function fillSlotSelect() {
    els.slot.replaceChildren();
    for (const slot of slots) {
      const node = document.createElement('option');
      node.value = slot.id;
      node.textContent = slot.id + ' · ' + slot.label;
      els.slot.appendChild(node);
    }
    els.slot.value = state.slot;
  }

  function syncTabUI() {
    els.tabs.forEach((tab) => {
      const on = tab.dataset.dim === state.dim;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
    });
    const active = els.tabs.find((tab) => tab.dataset.dim === state.dim);
    if (active) els.panel.setAttribute('aria-labelledby', active.id);
  }

  function updateDimText(dim, pair) {
    const slot = slotById.get(state.slot);
    const slotPart = dim === 'slot' && slot ? ' · ' + slot.id : '';
    els.diffTitle.textContent = DIM_LABEL[dim] + slotPart;

    if (dim === 'palette') {
      els.diffText.textContent = 'A ' + candidateShort(dim, pair.a) + ' → B ' + candidateShort(dim, pair.b) + '。只换背景、表面、文字与强调色；字体、版式、槽位、内容与图像照旧。';
    } else if (dim === 'type') {
      els.diffText.textContent = 'A ' + candidateShort(dim, pair.a) + ' → B ' + candidateShort(dim, pair.b) + '。只换展示与正文的字体栈；配色、版式、槽位、内容与图像照旧。';
    } else if (dim === 'layout') {
      els.diffText.textContent = 'A ' + candidateShort(dim, pair.a) + ' → B ' + candidateShort(dim, pair.b) + '。只换整页骨架：同一份 PRODUCT（标题、导语、¥1,299、购买 CTA 与耳机 SVG）改用另一套排布。其中 LAY-02 在当前并排列宽下会按它自己的窄屏规则上下堆叠；点「试一下」放大到整行可看它的宽屏排布。';
    } else {
      const slotName = slot ? slot.label : state.slot;
      els.diffText.textContent = '只换槽位 ' + state.slot + '（' + slotName + '）：' + candidateShort(dim, pair.a) + ' → ' + candidateShort(dim, pair.b) + '。其他槽位沿用 WEB-01 的默认。';
    }

    els.diffFoot.textContent = '锁定 内容 · 数据 · 图像 · 滚动锚点；除「' + DIM_LABEL[dim] + '」以外的语义保持不变。';
    els.stageBadge.textContent = '只变 1 维 · ' + DIM_LABEL[dim];
  }

  function updateFixedStateText() {
    if (!state) return;
    const pair = state.pairs[state.dim];
    if (state.noDiff) {
      els.fixedState.textContent = '无差异 · ' + DIM_LABEL[state.dim];
      return;
    }
    els.fixedState.textContent = urlTouched
      ? DIM_LABEL[state.dim] + ' · ' + candidateShort(state.dim, pair.a) + ' → ' + candidateShort(state.dim, pair.b)
      : '默认示例 · ' + DIM_LABEL[state.dim];
  }

  function readCommittedMenu() {
    let raw = null;
    try { raw = localStorage.getItem('design-menu-v1'); } catch (error) { return '读取被浏览器阻止'; }
    if (!raw) return '未发现已提交选择';
    try {
      const selection = JSON.parse(raw);
      if (!selection || typeof selection !== 'object') return '未发现已提交选择';
      const bits = [];
      if (selection.primary) {
        const primary = byId.get(selection.primary);
        bits.push(selection.primary + (primary && primary.name_zh ? ' ' + primary.name_zh : ''));
      }
      if (Array.isArray(selection.layout) && selection.layout.length) bits.push(selection.layout.join(' + '));
      if (selection.palette) bits.push(selection.palette);
      if (selection.type) bits.push(selection.type);
      if (!bits.length) return '已提交，但主风格为空';
      return clip(bits.join(' · '), 82);
    } catch (error) {
      return 'design-menu-v1 无法解析';
    }
  }

  function updateThemeButton() {
    const ink = document.documentElement.dataset.theme === 'ink';
    els.themeToggle.textContent = ink ? '宣纸' : '墨夜';
    els.themeToggle.setAttribute('aria-label', ink ? '切换到宣纸主题' : '切换到墨夜主题');
  }

  function announce(text) {
    if (!els.live) return;
    els.live.textContent = text;
  }

  function isDesktop() {
    return mqDesktop.matches;
  }

  function getScroll(key) {
    const fs = frameState[key];
    if (!fs || !fs.ready) return 0;
    try { return fs.win.scrollY || fs.doc.documentElement.scrollTop || 0; } catch (error) { return 0; }
  }

  function markProgrammatic(key, y, ms) {
    state.ignore[key] = {
      y: typeof y === 'number' ? Math.round(y * 100) / 100 : null,
      until: performance.now() + (ms || 260)
    };
  }

  function isProgrammaticScroll(key) {
    const exp = state.ignore[key];
    if (!exp || performance.now() > exp.until) return false;
    return exp.y == null || Math.abs(getScroll(key) - exp.y) <= 1.5;
  }

  function maxScroll(key) {
    const fs = frameState[key];
    if (!fs || !fs.ready) return 0;
    try {
      const doc = fs.doc;
      return Math.max(0, doc.documentElement.scrollHeight - fs.iframe.clientHeight);
    } catch (error) { return 0; }
  }

  function framesReady() {
    return !!(frameState.a && frameState.a.ready && frameState.b && frameState.b.ready);
  }

  function frameHasAnchor(doc, selector) {
    if (!doc || !selector) return false;
    try { return !!doc.querySelector(selector); } catch (error) { return false; }
  }

  function anchorAvailable(id) {
    if (id === 'top') return true;
    const def = ANCHOR_DEFS.find((item) => item.id === id);
    if (!def || !def.sel || !framesReady()) return false;
    return frameHasAnchor(frameState.a.doc, def.sel) && frameHasAnchor(frameState.b.doc, def.sel);
  }

  function visibleKeys() {
    return ['a', 'b'].filter((key) => els.cards[key] && !els.cards[key].hidden);
  }

  function targetY(key, id) {
    if (id === 'top') return 0;
    const def = ANCHOR_DEFS.find((item) => item.id === id);
    if (!def || !def.sel) return null;
    const fs = frameState[key];
    if (!fs || !fs.ready) return null;
    let target = null;
    try { target = fs.doc.querySelector(def.sel); } catch (error) { target = null; }
    if (!target) return null;
    const box = target.getBoundingClientRect();
    return Math.max(0, Math.round(box.top + (fs.win.scrollY || 0)));
  }

  function updateAnchorUI() {
    for (const button of els.anchorBtns) {
      const id = button.dataset.anchor;
      const available = anchorAvailable(id);
      button.hidden = !available;
      button.setAttribute('aria-pressed', String(state.anchor === id));
    }
  }

  function applyAnchor(id, options) {
    options = options || {};
    if (id !== 'free') {
      if (!anchorAvailable(id)) id = 'top';
      state.anchor = id;
      for (const key of visibleKeys()) {
        let y = targetY(key, id);
        if (y == null) continue;
        y = Math.min(y, maxScroll(key));
        markProgrammatic(key, y, 260);
        try { frameState[key].win.scrollTo(0, y); } catch (error) {}
      }
    }
    updateAnchorUI();
    if (options.syncUrl) syncURL();
  }

  function syncURL() {
    try {
      const url = new URL(location.href);
      const params = url.searchParams;
      const pair = state.pairs[state.dim];
      params.set('dim', state.dim);
      params.set('a', pair.a);
      params.set('b', pair.b);
      if (state.dim === 'slot') params.set('slot', state.slot);
      else params.delete('slot');
      if (state.anchor !== 'top' && state.anchor !== 'free') params.set('anchor', state.anchor);
      else params.delete('anchor');
      params.set('theme', document.documentElement.dataset.theme === 'ink' ? 'ink' : 'paper');
      history.replaceState(null, '', url.href);
      urlTouched = true;
    } catch (error) {
      // A hardened file:// context can reject history updates. The in-page
      // state still works; nothing is written to localStorage as a fallback.
    }
    updateFixedStateText();
  }

  function onFrameScroll(key) {
    const fs = frameState[key];
    if (!fs || !fs.ready) return;
    if (isProgrammaticScroll(key)) return;
    if (state.noDiff || state.trial) return;

    if (state.anchor !== 'free') {
      state.anchor = 'free';
      updateAnchorUI();
      syncURL();
    }

    if (!isDesktop() || !framesReady()) return;
    const other = key === 'a' ? 'b' : 'a';
    const fromMax = maxScroll(key);
    const toMax = maxScroll(other);
    if (fromMax <= 0 || toMax <= 0) return;
    const from = getScroll(key);
    const target = Math.max(0, Math.min(toMax, (from / fromMax) * toMax));
    if (Math.abs(getScroll(other) - target) < 1) return;
    markProgrammatic(other, target, 220);
    try { frameState[other].win.scrollTo(0, target); } catch (error) {}
  }

  function onFrameLoad(key, iframe, gen) {
    if (gen !== frameGen) return;
    if (!iframe.isConnected) return;
    let doc = null;
    let win = null;
    try {
      doc = iframe.contentDocument;
      win = iframe.contentWindow;
    } catch (error) { return; }
    if (!doc || !win) return;

    try {
      doc.documentElement.style.scrollBehavior = 'auto';
      if (doc.body) doc.body.inert = true;
    } catch (error) {}

    frameState[key] = { iframe, doc, win, ready: true, gen };
    markProgrammatic(key, 0, 280);
    try {
      win.addEventListener('scroll', () => {
        if (gen !== frameGen) return;
        onFrameScroll(key);
      }, { passive: true });
    } catch (error) {}

    if (framesReady()) {
      updateAnchorUI();
      updateColumnWidth();
      window.requestAnimationFrame(() => {
        if (gen !== frameGen) return;
        applyAnchor(state.anchor, { syncUrl: false });
      });
      updateTrialUI();
    }
  }

  function makeSrcdoc(markup) {
    const baseHref = String(document.baseURI).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
    return [
      '<!doctype html>',
      '<html lang="zh-CN" data-theme="paper">',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<base href="' + baseHref + '">',
      '<link rel="stylesheet" href="design-tokens.css">',
      '<link rel="stylesheet" href="design-system.css">',
      '<link rel="stylesheet" href="design-studio.css">',
      '<style>html{scroll-behavior:auto;overscroll-behavior:contain}body{margin:0;background:var(--color-bg)}</style>',
      '</head>',
      '<body>',
      markup,
      '</body>',
      '</html>'
    ].join('');
  }

  function makeVariantGetter(dim, candidateId) {
    const defaults = base.defaults || {};
    const splitDefault = (byId.get('LAY-02') && byId.get('LAY-02').defaults && byId.get('LAY-02').defaults['split.buy']) || 'pill';
    return function getVariant(familyId, slotId) {
      if (slotId) {
        if (dim === 'slot' && slotId === state.slot) return candidateId;
        if (dim === 'layout' && slotId === 'split.buy') return splitDefault;
        if (Object.prototype.hasOwnProperty.call(defaults, slotId)) return defaults[slotId];
      }
      return null;
    };
  }

  function buildPreviewRoot(dim, candidateId) {
    const options = {
      layouts: dim === 'layout' ? [candidateId] : [],
      themeEntryId: BASE_ID,
      sceneState: {
        bag: 0,
        bought: false,
        toast: '',
        tasks: (DS.sceneVariants && DS.sceneVariants.DEFAULT_TASKS ? DS.sceneVariants.DEFAULT_TASKS : []).map((task) => Object.assign({}, task)),
        openMenu: null,
        draft: ''
      }
    };
    const root = DS.renderPreview(base, makeVariantGetter(dim, candidateId), options);
    if (!root) return null;
    root.dataset.dmpView = 'try';
    root.setAttribute('aria-hidden', 'true');
    root.querySelectorAll('svg').forEach((svg) => svg.setAttribute('aria-hidden', 'true'));
    if (dim === 'palette') {
      const entry = byId.get(candidateId);
      if (entry && DS.applyThemeLayer) DS.applyThemeLayer(root, { paletteEntry: entry });
    } else if (dim === 'type') {
      const entry = byId.get(candidateId);
      if (entry && DS.applyThemeLayer) DS.applyThemeLayer(root, { typeEntry: entry });
    }
    return root;
  }

  function disposeFrames() {
    frameGen += 1;
    frameState = { a: null, b: null };
    if (els.preview.a) els.preview.a.replaceChildren();
    if (els.preview.b) els.preview.b.replaceChildren();
  }

  function iframeTitle(key, dim, candidateId) {
    const letter = key.toUpperCase();
    const short = candidateShort(dim, candidateId);
    let what;
    if (dim === 'palette') what = '配色 ' + candidateId + ' ' + short;
    else if (dim === 'type') what = '字体 ' + candidateId + ' ' + short;
    else if (dim === 'layout') what = '版式 ' + candidateId + ' ' + short;
    else what = '槽位 ' + state.slot + ' 的 ' + candidateId + ' ' + short;
    return '候选 ' + letter + ' 实时预览：WEB-01 产品舞台，只变' + DIM_LABEL[dim] + '（' + what + '）。';
  }

  function buildFrames() {
    disposeFrames();
    const gen = frameGen;
    const dim = state.dim;
    const pair = state.pairs[dim];

    for (const key of ['a', 'b']) {
      const candidateId = key === 'a' ? pair.a : pair.b;
      const root = buildPreviewRoot(dim, candidateId);
      const host = els.preview[key];
      host.replaceChildren();
      if (!root) continue;

      const iframe = document.createElement('iframe');
      iframe.className = 'dc-preview__frame';
      iframe.title = iframeTitle(key, dim, candidateId);
      iframe.tabIndex = -1;
      iframe.setAttribute('sandbox', 'allow-same-origin');
      iframe.srcdoc = makeSrcdoc(root.outerHTML);
      iframe.addEventListener('load', () => onFrameLoad(key, iframe, gen), { once: true });
      host.appendChild(iframe);
    }
  }

  function applyVisibility() {
    if (!els.grid) return;
    els.grid.dataset.active = state.mobileActive;
    if (state.trial) els.grid.dataset.trial = state.trial;
    else els.grid.removeAttribute('data-trial');

    const desktop = isDesktop();
    for (const key of ['a', 'b']) {
      const show = state.noDiff ? false : (state.trial ? state.trial === key : (desktop || state.mobileActive === key));
      if (!els.cards[key].hidden && !show) markProgrammatic(key, null, 450);
      els.cards[key].hidden = !show;
    }
    els.mobilebar.hidden = !!state.noDiff || !!state.trial;
    for (const button of els.abBtns) {
      button.setAttribute('aria-pressed', String(button.dataset.ab === state.mobileActive));
    }
  }

  function updateTrialUI() {
    const trial = state.trial;
    els.trialbar.hidden = !trial;
    if (trial) {
      els.trialTitle.textContent = '试一下 · 临时预览（候选 ' + trial.toUpperCase() + '）';
      els.trialText.textContent = '只放大候选 ' + trial.toUpperCase() + '。未写入 URL，未写入 design-menu-v1，不占设计菜单名额。';
      els.trialState.textContent = '正在试 ' + trial.toUpperCase() + ' · 临时，未写入';
    } else {
      els.trialState.textContent = '未开始';
    }
    for (const key of ['a', 'b']) {
      const button = els.tryBtn[key];
      if (!button) continue;
      const letter = key.toUpperCase();
      button.textContent = trial === key ? '退出试一下' : '试一下 ' + letter;
      button.setAttribute('aria-label', trial === key
        ? '退出试一下候选 ' + letter
        : '试一下候选 ' + letter + '：临时放大，不写入设计菜单');
    }
  }

  function updateABLabels(dim, pair) {
    els.abA.textContent = candidateShort(dim, pair.a);
    els.abB.textContent = candidateShort(dim, pair.b);
  }

  function updateColumnWidth() {
    if (!els.colWidth) return;
    if (state.noDiff || !framesReady()) {
      els.colWidth.hidden = true;
      return;
    }
    const key = state.trial || (isDesktop() ? 'a' : state.mobileActive);
    const frame = frameState[key];
    if (!frame || !frame.ready) {
      els.colWidth.hidden = true;
      return;
    }
    const w = frame.win.innerWidth;
    const h = frame.iframe.clientHeight;
    els.colWidth.hidden = false;
    els.colWidth.textContent = state.trial
      ? '试一下临时视口：' + w + ' × ' + h + ' px；退出后回到并排对照。'
      : isDesktop()
      ? '当前每侧实时视口：' + w + ' × ' + h + ' px，两侧同宽；手动滚动任一侧，另一侧按同一比例跟随。'
      : '当前实时视口：' + w + ' × ' + h + ' px，A/B 同一列宽与断点；切换时保持滚动位置。';
  }

  function updateCandidateLabels(dim, pair) {
    for (const key of ['a', 'b']) {
      const id = key === 'a' ? pair.a : pair.b;
      els.name[key].textContent = candidateShort(dim, id);
      els.sub[key].textContent = candidateSub(dim, id);
      els.role[key].textContent = '只变：' + DIM_LABEL[dim];
    }
    els.stageLead.textContent = '两侧显示同一份 WEB-01 产品舞台的实时 DOM：内容、数据、图像与滚动锚点锁定，只换' + DIM_LABEL[dim] + '。极窄列宽下由候选自己的响应式规则重排，两侧始终同宽。';
  }

  function updateEmptyState(dim, pair) {
    const aId = pair.a;
    const bId = pair.b;
    const aName = candidateShort(dim, aId);
    const bName = candidateShort(dim, bId);
    if (aId === bId) {
      els.emptyText.textContent = '候选 A 与候选 B 都选了「' + aName + '」（' + aId + '）。同一个选择没有东西可比；换一个 B，或换一个维度。';
    } else {
      els.emptyText.textContent = '候选 A「' + aName + '」与候选 B「' + bName + '」在这套锁定参数下得到相同结果，没有可比较的差异。换一个 B，或换一个维度。';
    }
  }

  function render() {
    const dim = state.dim;
    const pair = state.pairs[dim];
    let options = optionList(dim);

    // Never allow an invalid choice (deep link, stale data) to render silently.
    if (!options.some((option) => option.id === pair.a)) pair.a = defaultPair(dim).a;
    if (!options.some((option) => option.id === pair.b)) pair.b = defaultPair(dim).b;
    if (!options.length) {
      showFatal();
      return;
    }

    state.trial = null;
    state.trialFrom = null;
    state.noDiff = isNoDifference(dim, pair);

    syncTabUI();
    if (els.stage) els.stage.dataset.dim = dim;
    fillSlotSelect();
    els.slotfield.hidden = dim !== 'slot';
    fillSelect(els.candA, options, pair.a);
    fillSelect(els.candB, options, pair.b);
    els.hintA.textContent = candidateHint(dim, pair.a);
    els.hintB.textContent = candidateHint(dim, pair.b);
    updateCandidateLabels(dim, pair);
    updateDimText(dim, pair);
    updateABLabels(dim, pair);
    updateTrialUI();
    updateFixedStateText();

    if (state.noDiff) {
      disposeFrames();
      els.grid.hidden = true;
      els.anchorbar.hidden = true;
      els.empty.hidden = false;
      els.emptyTitle.textContent = '没有可比较的差异';
      updateEmptyState(dim, pair);
      els.diffBadge.textContent = '没有差异';
      els.diffTitle.textContent = 'A 与 B 相同';
      els.diffText.textContent = '没有生成对照画面。同一个候选摆两份只是假装比较；换一个 B 或换一个维度再看。';
      els.diffFoot.textContent = '没有数据被改动；这里也没有动效对照。';
      els.stageBadge.textContent = '无差异 · 没有生成对照';
      els.stageLead.textContent = '候选 A 与候选 B 在这套锁定参数下结果相同，所以没有渲染两份一样的画面。';
      els.mobilebar.hidden = true;
      if (els.colWidth) els.colWidth.hidden = true;
      updateAnchorUI();
      return;
    }

    els.empty.hidden = true;
    els.grid.hidden = false;
    els.anchorbar.hidden = false;
    els.colWidth.hidden = true;
    els.diffBadge.textContent = '只变 1 维';
    els.diffFoot.textContent = '锁定 内容 · 数据 · 图像 · 滚动锚点；除「' + DIM_LABEL[dim] + '」以外的语义保持不变。';

    applyVisibility();
    buildFrames();
    updateAnchorUI();
    updateTrialUI();
  }

  function chooseDim(next) {
    if (!DIM_ORDER.includes(next) || next === state.dim) return;
    state.dim = next;
    state.trial = null;
    state.trialFrom = null;
    state.anchor = state.anchor === 'free' ? 'free' : state.anchor;
    syncURL();
    render();
    const label = DIM_LABEL[next];
    announce('已切换到 ' + label + ' 对照。只变这一个维度。');
  }

  function chooseCandidate(which, value) {
    const dim = state.dim;
    const pair = state.pairs[dim];
    if (!optionList(dim).some((option) => option.id === value)) return;
    if (value === pair[which]) return;
    pair[which] = value;
    state.trial = null;
    state.trialFrom = null;
    syncURL();
    render();
    announce('候选 ' + which.toUpperCase() + ' 改为 ' + candidateShort(dim, value) + '。');
  }

  function chooseSlot(value) {
    if (!slotById.has(value) || value === state.slot) return;
    state.slot = value;
    state.pairs.slot = defaultSlotPair(value);
    state.trial = null;
    state.trialFrom = null;
    syncURL();
    render();
    announce('已选择槽位 ' + value + '。');
  }

  function switchMobile(key) {
    if (state.trial || state.noDiff || key === state.mobileActive) return;
    const previous = state.mobileActive;
    const y = getScroll(previous);
    state.mobileActive = key;
    applyVisibility();
    if (state.anchor !== 'free' && state.anchor !== 'top') {
      applyAnchor(state.anchor, { syncUrl: false });
    } else if (frameState[key] && frameState[key].ready) {
      markProgrammatic(key, y, 280);
      try { frameState[key].win.scrollTo(0, y); } catch (error) {}
    }
    updateAnchorUI();
    updateTrialUI();
    updateColumnWidth();
    announce('已原地切换到候选 ' + key.toUpperCase() + '。页面滚动位置保持。');
  }

  function startTrial(key) {
    if (state.noDiff) return;
    if (state.trial === key) {
      exitTrial();
      return;
    }
    if (state.trial) exitTrial();

    const pageY = window.scrollY || window.pageYOffset || 0;
    state.trialFrom = state.mobileActive;
    state.trial = key;
    state.mobileActive = key;
    applyVisibility();
    updateTrialUI();
    updateAnchorUI();
    updateColumnWidth();
    if (state.anchor !== 'free' && state.anchor !== 'top') {
      applyAnchor(state.anchor, { syncUrl: false });
    }
    window.requestAnimationFrame(() => {
      if (window.scrollY !== pageY) window.scrollTo(0, pageY);
    });
    announce('试一下候选 ' + key.toUpperCase() + '：临时放大，未写入 URL，未写入 design-menu-v1，不占菜单名额。');
  }

  function exitTrial() {
    if (!state.trial) return;
    const trialKey = state.trial;
    const previousMobile = state.trialFrom || 'a';
    const pageY = window.scrollY || window.pageYOffset || 0;
    state.trial = null;
    state.trialFrom = null;
    state.mobileActive = previousMobile;
    applyVisibility();
    updateTrialUI();
    updateAnchorUI();
    updateColumnWidth();
    if (state.anchor !== 'free' && state.anchor !== 'top') {
      applyAnchor(state.anchor, { syncUrl: false });
    }
    window.requestAnimationFrame(() => {
      if (window.scrollY !== pageY) window.scrollTo(0, pageY);
    });
    const focusTarget = els.tryBtn[trialKey];
    if (focusTarget && !focusTarget.hidden) focusTarget.focus({ preventScroll: true });
    announce('已退出试一下。对照与设计菜单选择都没有变。');
  }

  function showFatal() {
    if (els.fatal) els.fatal.hidden = false;
    if (els.controls) els.controls.hidden = true;
    if (els.anchorbar) els.anchorbar.hidden = true;
    if (els.grid) els.grid.hidden = true;
    if (els.mobilebar) els.mobilebar.hidden = true;
    if (els.empty) els.empty.hidden = true;
    if (els.stageBadge) els.stageBadge.textContent = '无法渲染';
  }

  function initTheme() {
    updateThemeButton();
    els.themeToggle.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'ink' ? 'paper' : 'ink';
      document.documentElement.dataset.theme = next;
      updateThemeButton();
      syncURL();
      announce('已切换到 ' + (next === 'ink' ? '墨夜' : '宣纸') + ' 主题。');
    });
  }

  function init() {
    const params = new URLSearchParams(location.search);

    if (!DATA || !DS || !base) {
      showFatal();
      initTheme();
      return;
    }

    const requestedDim = params.get('dim');
    const dim = DIM_ORDER.includes(requestedDim) ? requestedDim : 'palette';
    const requestedSlot = params.get('slot');
    const slot = slotById.has(requestedSlot) ? requestedSlot : (slotById.has('hero.buy') ? 'hero.buy' : (slots[0] ? slots[0].id : ''));

    state = {
      dim,
      slot,
      pairs: {},
      mobileActive: 'a',
      trial: null,
      trialFrom: null,
      anchor: 'top',
      noDiff: false,
      ignore: { a: null, b: null }
    };

    for (const d of DIM_ORDER) state.pairs[d] = defaultPair(d);
    if (state.slot) state.pairs.slot = defaultSlotPair(state.slot);

    // Only the current dimension comes from the URL. Other tabs keep defaults.
    const current = state.pairs[dim];
    const currentOptions = optionList(dim).map((option) => option.id);
    if (currentOptions.includes(params.get('a'))) current.a = params.get('a');
    if (currentOptions.includes(params.get('b'))) current.b = params.get('b');
    if (dim === 'slot' && slotById.has(params.get('slot'))) state.slot = params.get('slot');

    const requestedAnchor = params.get('anchor');
    if (requestedAnchor && requestedAnchor !== 'free' && ANCHOR_DEFS.some((item) => item.id === requestedAnchor)) state.anchor = requestedAnchor;

    urlTouched = ['dim', 'a', 'b', 'slot', 'anchor'].some((key) => params.has(key));

    initTheme();
    bindEvents();
    els.menuState.textContent = readCommittedMenu();
    updateFixedStateText();
    render();
  }

  function bindEvents() {
    for (const tab of els.tabs) {
      tab.addEventListener('click', () => chooseDim(tab.dataset.dim));
    }
    els.tabs[0].parentElement.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const current = els.tabs.findIndex((tab) => tab.dataset.dim === state.dim);
      let next = current;
      if (event.key === 'ArrowRight') next = (current + 1) % els.tabs.length;
      if (event.key === 'ArrowLeft') next = (current - 1 + els.tabs.length) % els.tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = els.tabs.length - 1;
      const target = els.tabs[next];
      if (!target) return;
      chooseDim(target.dataset.dim);
      target.focus({ preventScroll: true });
    });

    els.candA.addEventListener('change', () => chooseCandidate('a', els.candA.value));
    els.candB.addEventListener('change', () => chooseCandidate('b', els.candB.value));
    els.slot.addEventListener('change', () => chooseSlot(els.slot.value));

    for (const button of els.anchorBtns) {
      button.addEventListener('click', () => {
        applyAnchor(button.dataset.anchor, { syncUrl: true });
        announce('两侧已对齐到滚动锚点：' + button.textContent + '。');
      });
    }

    for (const button of els.abBtns) {
      button.addEventListener('click', () => switchMobile(button.dataset.ab));
    }
    els.abBtns[0].parentElement.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      const next = state.mobileActive === 'a' ? 'b' : 'a';
      switchMobile(next);
      const target = els.abBtns.find((button) => button.dataset.ab === next);
      if (target) target.focus({ preventScroll: true });
    });

    for (const key of ['a', 'b']) {
      if (els.tryBtn[key]) els.tryBtn[key].addEventListener('click', () => startTrial(key));
    }
    els.trialExit.addEventListener('click', exitTrial);

    if (mqDesktop.addEventListener) mqDesktop.addEventListener('change', onBreakpointChange);
    else if (mqDesktop.addListener) mqDesktop.addListener(onBreakpointChange);
    window.addEventListener('resize', updateColumnWidth, { passive: true });
  }

  function onBreakpointChange() {
    if (!state || state.noDiff) return;
    applyVisibility();
    updateTrialUI();
    updateAnchorUI();
    updateColumnWidth();
    if (state.anchor !== 'free' && state.anchor !== 'top') {
      applyAnchor(state.anchor, { syncUrl: false });
    }
  }

  init();
})();
