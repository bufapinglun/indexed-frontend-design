(() => {
  'use strict';

  const DATA = window.DESIGN_MENU;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const img = (src, alt, className) => {
    const node = document.createElement('img');
    node.className = className;
    node.src = src;
    node.alt = alt;
    node.loading = 'lazy';
    node.decoding = 'async';
    return node;
  };
  const escHtml = (value) => String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  if (!DATA) {
    const main = $('#dm-sections');
    if (main) main.textContent = '设计菜单数据没有加载成功。请确认 design-menu.data.js 与 design-menu.html 在同一个文件夹。';
    return;
  }

  const entries = DATA.entries || [];
  const byId = new Map(entries.map((e) => [e.id, e]));
  const sectionById = new Map((DATA.sections || []).map((s) => [s.id, s]));
  const rules = DATA.selection_rules || {};
  // Home-card scenario lines + capability fallback copy (design-menu-usage.js).
  const USAGE_COPY = window.DESIGN_MENU_USAGE || {};
  const CAPABILITY_META = {
    '实景可操作': { key: 'live', hint: '场景登记了可编辑槽位：可以直接试玩、勾选与换款。' },
    '组件样本': { key: 'sample', hint: '按组件配方叠放的样本，不是完整场景，不能当作真实可编辑页。' },
    '资料参考': { key: 'reference', hint: '版式、配色、字体与方法参考，不能试玩。' },
  };
  const STORAGE_KEY = 'design-menu-v1';
  const COMPONENT_STORAGE_KEY = 'design-menu-components-v1';
  const SLOT_PICKS_STORAGE_KEY = 'design-menu-slot-picks-v1';
  const SLOT_MOTION_STORAGE_KEY = 'design-menu-slot-motion-v1';
  const TUNING_STORAGE_KEY = 'design-menu-tuning-v2';
  const BROWSE_STATE_KEY = 'design-menu-browse-v3';
  const DEFAULT_VISIBLE = 999;
  const MAX_PROMPT = 1600;
  const MAX_COMPONENT_PICKS = 6;
  const MOTION_PICKS_STORAGE_KEY = 'design-menu-motion-picks-v1';
  const MAX_MOTION_PICKS = 3;
  const CONTENT_STORAGE_KEY = 'design-menu-content-v1';
  const CONTENT_IMAGE_MAX_BYTES = Math.round(1.5 * 1024 * 1024);
  const CONTENT_TEXT_KEYS = ['name', 'kicker', 'title1', 'title2', 'lead', 'price', 'cta'];
  const CONTENT_BLOCK_DEFS = Object.freeze([
    { id: 'hero', label: '首屏', hint: '主图、眉题、标题、说明、价格与购买按钮' },
    { id: 'details', label: '细节标题', hint: '「安静之间，还有这些细节。」这一行小标题' },
    { id: 'carousel', label: '细节轮播', hint: '三张细节图与切换控件' },
    { id: 'footer', label: '页脚购买', hint: '「把安静，带回去。」与底部购买按钮' },
  ]);
  const CONTENT_BLOCK_ORDER = CONTENT_BLOCK_DEFS.map((block) => block.id);
  const CONTENT_FALLBACK = Object.freeze({
    name: 'Morrow One',
    kicker: 'MORROW ONE · 轻量降噪耳机',
    title1: '让专注，',
    title2: '轻一点。',
    lead: '把喧闹留在外面。40 小时续航，轻至 168\u00a0克。',
    price: '¥1,299',
    cta: '购买 Morrow One',
    carousel: Object.freeze([
      Object.freeze({ id: 'quiet', title: '安静模式', copy: '一键隔开世界的噪音。' }),
      Object.freeze({ id: 'endurance', title: '四十小时', copy: '从周一听到周五。' }),
      Object.freeze({ id: 'light', title: '轻到忘记', copy: '168\u00a0克，挂在耳边。' }),
    ]),
  });
  const CONTENT_PRESET_SHORT = {
    name: 'Morrow One',
    kicker: 'Morrow One · 轻量降噪耳机',
    title1: '安静，',
    title2: '轻一点。',
    lead: '40 小时续航，168 克。',
    price: '¥1,299',
    cta: '立即购买',
    carousel: [
      { id: 'quiet', title: '安静', copy: '一键降噪。' },
      { id: 'endurance', title: '40 小时', copy: '一周续航。' },
      { id: 'light', title: '168 克', copy: '轻到忘记。' },
    ],
  };
  const CONTENT_PRESET_LONG = {
    name: 'Morrow One 晨雾限定版 · 轻量无线降噪头戴式耳机',
    kicker: 'MORROW ONE · 为长时间通勤、专注工作与安静阅读而生的轻量降噪耳机',
    title1: '世界很吵，先把喧嚣',
    title2: '轻轻关在门外。',
    lead: '地铁进站的轰隆、咖啡馆里此起彼伏的交谈、办公室里断续的键盘声——戴上它，把不属于此刻的声音留在外面。40 小时续航，168 克机身，通勤一周也不用来回充电；柔软的记忆棉耳罩，让长时间专注也依然舒适。',
    price: '¥1,299.00（含税 · 支持 24 期免息）',
    cta: '把 Morrow One 加入购物袋 · 今日下单明日送达',
    carousel: [
      { id: 'quiet', title: '安静模式：把噪音关在门外，只留下你正在听的声音', copy: '双击耳罩即可切换降噪与通透；在地铁、机舱与人声嘈杂的咖啡馆里，仍能保留清晰的低频与细腻的人声。' },
      { id: 'endurance', title: '四十小时续航：从周一听歌到周五，不必惦记充电', copy: '快充十分钟，可继续聆听约三小时；出差时用 USB-C 与手机共用一根线。' },
      { id: 'light', title: '轻到忘记：168 克机身与柔软耳罩，长时间佩戴也自在', copy: '头梁压力均匀分散，戴眼镜也不夹头；折叠后收进随身包，随时继续今天的歌单。' },
    ],
  };
  const sectionOrder = (DATA.sections || []).map((s) => s.id);
  const sectionEntries = new Map(sectionOrder.map((id) => [id, []]));
  for (const entry of entries) {
    if (sectionEntries.has(entry.section)) sectionEntries.get(entry.section).push(entry);
  }

  const state = {
    selection: { primary: null, layout: [], palette: null, type: null, reference: [] },
    onlySelected: false,
    expanded: new Set(),
    search: '',
    componentPicks: {},
    componentCart: [],
    componentCartSlots: {},
    componentPaletteCarry: [],
    motionPicks: [],
    slotPicks: {},
    slotMotion: {},
    tuning: { density: 'comfortable', scale: 'standard' },
    sceneTasks: [],
    sceneBag: 0,
    sceneBought: false,
    sceneToast: '',
    sceneOpenMenu: null,
    sceneDraft: '',
    content: null,
  };
  state.sceneTasks = ((window.DesignStudio && window.DesignStudio.sceneVariants && window.DesignStudio.sceneVariants.DEFAULT_TASKS) || []).map((task) => ({ ...task }));
  let lastDetailTrigger = null;
  let lastPromptTrigger = null;
  let toastTimer = 0;
  let studioFlashTimer = 0;
  let pendingDetailToast = null;
  let undoSnapshot = null;
  let clearUndoSnapshot = null;
  let clearUndoTimer = 0;
  let activeStudioEntry = null;
  let activeStudioFamily = null;
  let activeStudioSlot = null;
  let activeStudioTab = 'components';
  let activeStudioMode = 'live';
  let studioInspectMode = false;
  let promptFormat = 'dm1';
  let browseSaveTimer = 0;
  let restoredScrollY = 0;
  const studioInspectedByEntry = new Map();
  let studioRevealFrame = 0;
  let quickOriginalHeld = false;
  let quickOriginalSticky = false;
  let quickOriginalPointerId = null;
  let contentUndoStack = [];
  let contentEditSession = null;
  let contentDialogReturnFocus = null;
  let contentBlocksSignature = '';
  let contentSaveFailed = false;
  let contentReturnScroll = 0;
  let contentFileReadSeq = 0;
  let contentDefaultsCache = null;

  const tabs = $('#dm-theme-toggle');
  const searchInput = $('#dm-search');
  const onlySelectedBtn = $('#dm-only-selected');
  const onlySelectedCount = $('#dm-only-count');
  const visibleCount = $('#dm-visible-count');
  const totalCount = $('#dm-total-count');
  const countLead = $('#dm-count-lead');
  const countUnit = $('#dm-count-unit');
  const sectionsRoot = $('#dm-sections');
  const jumps = $('#dm-jumps');
  const componentHits = $('#dm-component-hits');
  const empty = $('#dm-empty');
  const dock = $('#dm-dock');
  const headerCount = $('#dm-header-count');
  const dockCount = $('#dm-dock-count');
  const dockComponents = $('#dm-dock-components');
  const dockCompCount = $('#dm-dock-comp-count');
  const dockMotion = $('#dm-dock-motion');
  const dockMotionCount = $('#dm-dock-motion-count');
  const libraryCount = $('#dm-library-count');
  const openMenuBtn = $('#dm-open-menu');
  const detailDialog = $('#dm-detail');
  const promptDialog = $('#dm-prompt');
  const detailBody = $('#dm-detail-body');
  const detailTitle = $('#dm-detail-title');
  const detailEyebrow = $('#dm-detail-eyebrow');
  const detailId = $('#dm-detail-id');
  const detailSection = $('#dm-detail-section');
  const studioSummary = $('#dm-studio-summary');
  const previewHost = $('#dm-studio-preview');
  const shotsHost = $('#dm-studio-shots');
  const studioViewport = $('#dm-studio-viewport');
  const studioAdd = $('#dm-studio-add');
  const studioAddStatus = $('#dm-studio-add-status');
  const studioCompList = $('#dm-comp-list');
  const studioCompCount = $('#dm-studio-comp-count');
  const studioCompNote = $('#dm-studio-component-note');
  const studioPanelComponents = $('#dm-studio-panel-components');
  const studioPanelDetails = $('#dm-studio-panel-details');
  const studioTabs = $$('.dm-studio__tab');
  const studioModes = $$('.dm-studio__mode');
  const studioLive = $('#dm-studio-live');
  const studioFlash = $('#dm-studio-flash');
  const studioShell = $('#dm-studio-shell');
  const studioSide = $('.dm-studio__side');
  const studioInspector = $('#dm-studio-inspector');
  const motionRefsList = $('#dm-motionrefs-list');
  const menuTaste = $('#dm-menu-taste');
  const menuEffect = $('#dm-menu-effect');
  const menuEffectCanvas = $('#dm-menu-effect-canvas');
  const menuEffectMeta = $('#dm-menu-effect-meta');
  const menuEffectNote = $('#dm-menu-effect-note');
  const menuGroups = $('#dm-menu-groups');
  const menuCounts = $('#dm-menu-counts');
  const selectedList = $('#dm-selected');
  const selectedCompList = $('#dm-selected-components');
  const selectedCompCount = $('#dm-comp-selected-count');
  const promptOutput = $('#dm-prompt-output');
  const promptCount = $('#dm-prompt-count');
  const promptHuman = $('#dm-prompt-human');
  const promptMachine = $('#dm-prompt-machine');
  const userNote = $('#dm-user-note');
  const copyStatus = $('#dm-copy-status');
  const quickRail = $('#dm-quick');
  const quickBody = $('#dm-quick-body');
  const quickStatus = $('#dm-quick-status');
  const toast = $('#dm-toast');
  const toastText = $('#dm-toast-text');
  const toastUndo = $('#dm-toast-undo');
  const contentBar = $('#dm-contentbar');
  const contentBarState = $('#dm-contentbar-state');
  const contentOpen = $('#dm-content-open');
  const contentBarUndo = $('#dm-contentbar-undo');
  const contentDialog = $('#dm-content-dialog');
  const contentBody = $('#dm-content-body');
  const contentStatus = $('#dm-content-status');
  const contentBlockPreview = $('#dm-content-blockpreview');
  const contentBlocksHost = $('#dm-content-blocks');
  const contentBlocksSupport = $('#dm-content-blocks-support');
  const contentUndo = $('#dm-content-undo');
  const contentUndoHint = $('#dm-content-undo-hint');
  const contentReset = $('#dm-content-reset');
  const contentLock = $('#dm-content-lock');
  const contentFileInput = $('#dm-content-file');
  const contentFileInfo = $('#dm-content-fileinfo');
  const contentImageDefault = $('#dm-content-image-default');
  const contentBlocksReset = $('#dm-content-blocks-reset');
  const promptMaterials = $('#dm-prompt-materials');

  // ── Theme ──────────────────────────────────────────────────────────────
  function syncThemeButton() {
    if (!tabs) return;
    const ink = document.documentElement.dataset.theme === 'ink';
    tabs.textContent = ink ? '宣纸' : '墨夜';
    tabs.setAttribute('aria-label', ink ? '切换到宣纸主题' : '切换到墨夜主题');
  }
  function toggleTheme() {
    const next = document.documentElement.dataset.theme === 'ink' ? 'paper' : 'ink';
    const root = document.documentElement;
    root.dataset.themeSwapping = '';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('dm.theme', next); } catch {}
    try {
      const url = new URL(location.href);
      url.searchParams.set('theme', next);
      history.replaceState(null, '', url.toString());
    } catch {}
    syncThemeButton();
    void root.offsetWidth;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => { delete root.dataset.themeSwapping; });
    });
  }

  // ── Selection state ────────────────────────────────────────────────────
  function getSelectedIds() {
    const ids = [];
    if (state.selection.primary) ids.push(state.selection.primary);
    ids.push(...state.selection.layout);
    if (state.selection.palette) ids.push(state.selection.palette);
    if (state.selection.type) ids.push(state.selection.type);
    ids.push(...state.selection.reference);
    return ids;
  }
  function selectedCount() { return getSelectedIds().length; }
  function isSelected(id) { return getSelectedIds().includes(id); }
  const componentFamilies = new Map((DATA.component_system?.families || []).map((f) => [f.id, f]));
  const motionPresets = DATA.motion_presets || [];
  const motionPresetIndex = new Map(motionPresets.map((preset) => [preset.id, preset]));
  // Stable library source per family: computed once, prefers a live editable scene.
  const libraryFamilySource = new Map();

  function familyOf(id) { return componentFamilies.get(id) || null; }
  function motionPresetOfId(id) { return motionPresetIndex.get(id) || null; }
  function pickedMotionPresets() { return state.motionPicks.map(motionPresetOfId).filter(Boolean); }
  function componentKey(entryId, familyId) { return `${entryId}::${familyId}`; }
  function splitComponentKey(key) {
    const i = String(key || '').indexOf('::');
    return i < 0 ? [null, null] : [key.slice(0, i), key.slice(i + 2)];
  }
  function getChosenVariant(entryId, familyId) {
    const family = familyOf(familyId);
    const entry = byId.get(entryId);
    if (!family || !entry || !(entry.components || []).includes(familyId)) return null;
    const picked = state.componentPicks[entryId] && state.componentPicks[entryId][familyId];
    return isKnownVariant(family, picked) ? picked : family.default_variant;
  }
  function dm2VariantMeta(family, variantId) {
    return window.DesignMenuDM2 && window.DesignMenuDM2.variantMeta ? window.DesignMenuDM2.variantMeta(family, variantId) : null;
  }
  function isKnownVariant(family, variantId) {
    if (!family || !variantId) return false;
    if ((family.variants || []).some((variant) => variant.id === variantId)) return true;
    return !!dm2VariantMeta(family, variantId);
  }
  function getSlotVariant(entryId, familyId, slotId) {
    const family = familyOf(familyId);
    if (!family) return null;
    const slotPick = slotId && state.slotPicks[entryId] ? state.slotPicks[entryId][slotId] : null;
    const familyPick = state.componentPicks[entryId] && state.componentPicks[entryId][familyId];
    const slot = slotId ? slotMetaOf(entryId, slotId) : null;
    if (window.DesignMenuDM2 && typeof window.DesignMenuDM2.pickVariant === 'function') {
      return window.DesignMenuDM2.pickVariant({ family, slotDefault: slot && slot.default, slotPick, familyPick }).variant;
    }
    if (isKnownVariant(family, slotPick)) return slotPick;
    if (isKnownVariant(family, familyPick)) return familyPick;
    if (slot && isKnownVariant(family, slot.default)) return slot.default;
    return getChosenVariant(entryId, familyId);
  }
  function getDisplaySlotVariant(entryId, familyId, slotId) {
    const raw = getSlotVariant(entryId, familyId, slotId);
    const explicit = state.slotPicks[entryId] && state.slotPicks[entryId][slotId];
    if (explicit) return raw;
    if (entryId === state.selection.primary) {
      const target = pickedComponents().find((item) => item.family.id === familyId && componentBorrowTarget(item) === slotId);
      if (target) return target.variantId;
    }
    return raw;
  }

  function componentBorrowTarget(item) {
    const primary = state.selection.primary;
    if (!primary || !window.DesignMenuDM2) return null;
    const metas = window.DesignMenuDM2.listSlots(primary, state.selection.layout, { menu: DATA });
    if (item.slotId && metas.some((meta) => meta.id === item.slotId && meta.family === item.family.id)) return item.slotId;
    if (item.entry.id === primary) {
      const same = metas.filter((meta) => meta.family === item.family.id && getSlotVariant(primary, meta.family, meta.id) === item.variantId);
      if (same.length === 1) return same[0].id;
    }
    // Across cards: bind only when the target exposes exactly one slot of this family.
    // Two or more candidates stay pending for an explicit choice (never family-global replace).
    const compatible = metas.filter((meta) => meta.family === item.family.id);
    if (compatible.length === 1) return compatible[0].id;
    return null;
  }

  function activeSlotOverrides() {
    const baseId = state.selection.primary;
    if (!baseId) return [];
    const base = byId.get(baseId);
    if (!base) return [];
    const slots = window.DesignMenuDM2 && window.DesignMenuDM2.listSlots
      ? window.DesignMenuDM2.listSlots(baseId, state.selection.layout, { menu: DATA })
      : (base.slots || []);
    const out = [];
    for (const slot of slots) {
      const family = familyOf(slot.family);
      if (!family) continue;
      const effective = getSlotVariant(baseId, slot.family, slot.id);
      const def = slot.default && isKnownVariant(family, slot.default) ? slot.default : family.default_variant;
      if (!effective || effective === def) continue;
      const meta = dm2VariantMeta(family, effective);
      out.push({ entryId: baseId, slot: slot.id, family: family.id, atlas: family.atlas_id, name: family.name_zh, variant: effective, label: meta ? meta.label : effective });
    }
    return out;
  }

  function migrateSlotPicksForLayout(previousSelection) {
    const baseId = state.selection.primary;
    if (!baseId) return null;
    const picks = state.slotPicks[baseId];
    if (!picks) return null;
    if (!window.DesignMenuDM2 || !window.DesignMenuDM2.listSlots) return null;
    const oldSlots = window.DesignMenuDM2.listSlots(baseId, previousSelection.layout, { menu: DATA });
    const newSlots = window.DesignMenuDM2.listSlots(baseId, state.selection.layout, { menu: DATA });
    const byFamily = new Map();
    for (const [slotId, variant] of Object.entries(picks)) {
      if (newSlots.some((slot) => slot.id === slotId)) continue;
      const oldSlot = oldSlots.find((slot) => slot.id === slotId);
      if (!oldSlot) continue;
      if (!byFamily.has(oldSlot.family)) byFamily.set(oldSlot.family, []);
      byFamily.get(oldSlot.family).push({ slotId, variant });
    }
    const additions = {};
    const migrated = [];
    const blockers = [];
    for (const [family, oldPicks] of byFamily) {
      const candidates = newSlots.filter((slot) => slot.family === family && !picks[slot.id]);
      if (oldPicks.length === 1 && candidates.length === 1) {
        const oldPick = oldPicks[0];
        additions[candidates[0].id] = oldPick.variant;
        migrated.push({ from: oldPick.slotId, to: candidates[0].id, variant: oldPick.variant });
      } else {
        // Never replace by family globally. Keep old picks intact and let the user choose.
        for (const oldPick of oldPicks) blockers.push({ from: oldPick.slotId, family, candidates: candidates.map((slot) => slot.id) });
      }
    }
    if (Object.keys(additions).length) Object.assign(state.slotPicks[baseId], additions);
    if (migrated.length) saveSlotPicks();
    return { migrated, blockers };
  }

  function slotMetaOf(entryId, slotId) {
    const entry = byId.get(entryId);
    let slot = entry ? (entry.slots || []).find((item) => item.id === slotId) : null;
    if (!slot) {
      for (const candidate of entries) {
        slot = (candidate.slots || []).find((item) => item.id === slotId);
        if (slot) break;
      }
    }
    return slot || null;
  }
  // Stored picks must belong to this entry (or be part of the slots its
  // active layout switches in). The global slotMetaOf fallback is for labels
  // only; using it here leaks a same-named slot from another entry.
  function entrySlotMeta(entryId, slotId) {
    const entry = byId.get(entryId);
    if (!entry || !slotId) return null;
    const own = (entry.slots || []).find((slot) => slot.id === slotId);
    if (own) return own;
    if (!window.DesignMenuDM2 || !window.DesignMenuDM2.listSlots) return null;
    const active = window.DesignMenuDM2.listSlots(entryId, state.selection.layout, { menu: DATA })
      .find((slot) => slot.id === slotId);
    if (active) return active;
    // Keep a slot value from a temporarily removed layout so "旧值保留" survives reload;
    // this still never accepts another entry's same-named slot.
    if (entry.section === 'web' || entry.section === 'app') {
      for (const layout of entries) {
        if (layout.section !== 'layout') continue;
        const slot = (layout.slots || []).find((item) => item.id === slotId);
        if (slot) return slot;
      }
    }
    return null;
  }
  function slotLabel(entry, slotId) {
    const slot = (entry && (entry.slots || []).find((item) => item.id === slotId)) || slotMetaOf(entry && entry.id, slotId);
    return slot && slot.label ? slot.label : slotId;
  }
  function getVariantObject(family, variantId) {
    if (!family) return null;
    const meta = dm2VariantMeta(family, variantId);
    if (meta) return meta;
    return family.variants.find((v) => v.id === family.default_variant) || family.variants[0] || null;
  }
  function pickedComponents() {
    return state.componentCart.map((key) => {
      const [entryId, familyId] = splitComponentKey(key);
      const entry = byId.get(entryId);
      const family = familyOf(familyId);
      if (!entry || !family || !(entry.components || []).includes(familyId)) return null;
      const slotId = state.componentCartSlots[key] || null;
      const variantId = slotId ? getSlotVariant(entryId, familyId, slotId) : getChosenVariant(entryId, familyId);
      return { key, entry, family, variantId, variant: getVariantObject(family, variantId), slotId, carryPalette: state.componentPaletteCarry.includes(key) };
    }).filter(Boolean);
  }
  function isComponentPicked(entryId, familyId, slotId) {
    const key = componentKey(entryId, familyId);
    if (!state.componentCart.includes(key)) return false;
    if (!slotId) return true;
    const stored = state.componentCartSlots[key];
    return !stored || stored === slotId;
  }
  function loadTuning() {
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(TUNING_STORAGE_KEY) || 'null'); } catch {}
    if (!raw || typeof raw !== 'object') return;
    if (raw.density === 'comfortable' || raw.density === 'compact') state.tuning.density = raw.density;
    if (raw.scale === 'compact' || raw.scale === 'standard' || raw.scale === 'display') state.tuning.scale = raw.scale;
  }
  function saveTuning() {
    try { localStorage.setItem(TUNING_STORAGE_KEY, JSON.stringify(state.tuning)); } catch {}
  }
  function applyTuningToPreview() {
    const root = previewHost && previewHost.querySelector('.dmp');
    if (!root) return;
    root.dataset.dmpDensity = state.tuning.density;
    root.dataset.dmpScale = state.tuning.scale;
    root.dataset.dmpMotion = currentMotionLevel();
    if (window.DesignStudio && window.DesignStudio.applyThemeLayer) {
      window.DesignStudio.applyThemeLayer(root, {
        paletteEntry: state.selection.palette ? byId.get(state.selection.palette) : null,
        typeEntry: state.selection.type ? byId.get(state.selection.type) : null,
      });
    }
    applyComponentPaletteCarry(root);
  }
  function applyComponentPaletteCarry(root) {
    if (!root || !window.DesignStudio || !window.DesignStudio.applyThemeLayer) return;
    for (const item of pickedComponents()) {
      if (!item.carryPalette) continue;
      const target = componentBorrowTarget(item);
      if (!target) continue;
      const block = root.querySelector(`[data-dmp-family="${item.family.id}"][data-dmp-slot="${CSS.escape(target)}"]`);
      if (block) window.DesignStudio.applyThemeLayer(block, { paletteEntry: item.entry });
    }
  }
  function syncTuningUI() {
    for (const button of $$('[data-dm-tune]')) {
      button.setAttribute('aria-pressed', String(state.tuning[button.dataset.dmTune] === button.dataset.dmTuneValue));
    }
  }
  function setTuning(key, value) {
    if (key === 'density' && ['comfortable', 'compact'].includes(value)) state.tuning.density = value;
    else if (key === 'scale' && ['compact', 'standard', 'display'].includes(value)) state.tuning.scale = value;
    else return;
    saveTuning();
    applyTuningToPreview();
    syncTuningUI();
    if (promptDialog && promptDialog.open) updatePrompt();
    if (studioLive) studioLive.textContent = key === 'density'
      ? `密度：${value === 'compact' ? '紧凑' : '舒适'}`
      : `字级：${value === 'compact' ? '小' : value === 'display' ? '大' : '标准'}`;
    if (studioInspectMode) scheduleStudioReveal();
  }
  function currentMotionLevel() {
    return document.documentElement.dataset.motion || 'standard';
  }
  function motionTimeScale() {
    const level = currentMotionLevel();
    return level === 'calm' ? 0.6 : level === 'expressive' ? 1.2 : 1;
  }
  function syncMotionUI() {
    const level = currentMotionLevel();
    if (studioShell) studioShell.dataset.motion = level;
    for (const button of $$('[data-dm-motion-level]')) {
      button.setAttribute('aria-pressed', String(button.dataset.dmMotionLevel === level));
    }
    const reduced = studioPrefersReducedMotion();
    const objectLabel = activeStudioFamily ? motionObjectLabel(activeStudioEntry, activeStudioSlot, activeStudioFamily) : '';
    for (const note of $$('[data-dm-motion-note]')) note.textContent = reduced
      ? `系统已开启减弱动效：${objectLabel ? `${objectLabel} · ` : ''}预览保持静态；文字与高亮仍会更新。`
      : `强度只缩放已有反馈，不改变内容；↻ 重播当前${objectLabel ? `（${objectLabel}）` : ''}。`;
    for (const motionReplayNode of $$('[data-dm-motion-replay]')) {
      const motionReplay = motionReplayNode;
      motionReplay.disabled = reduced || !activeStudioFamily;
      motionReplay.setAttribute('aria-label', activeStudioFamily ? `重播 ${objectLabel || '当前组件'} 的动效` : '重播当前组件的动效');
    }
    for (const button of $$('[data-dm-replay]')) button.disabled = reduced;
  }
  function setMotionLevel(level) {
    if (!['calm', 'standard', 'expressive'].includes(level)) return;
    document.documentElement.dataset.motion = level;
    if (studioShell) studioShell.dataset.motion = level;
    try { localStorage.setItem('dm.motion.v2', level); } catch {}
    syncMotionUI();
    if (promptDialog && promptDialog.open) updatePrompt();
    if (studioLive) studioLive.textContent = `动效强度：${level === 'calm' ? '克制' : level === 'expressive' ? '生动' : '标准'}`;
  }
  function saveComponentState() {
    try {
      localStorage.setItem(COMPONENT_STORAGE_KEY, JSON.stringify({ version: 1, picks: state.componentPicks, cart: state.componentCart, cartSlots: state.componentCartSlots, paletteCarry: state.componentPaletteCarry }));
    } catch {}
  }
  function loadComponentState() {
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(COMPONENT_STORAGE_KEY) || 'null'); } catch {}
    if (!raw || typeof raw !== 'object') return;
    const picks = {};
    if (raw.picks && typeof raw.picks === 'object') {
      for (const entry of entries) {
        const incoming = raw.picks[entry.id];
        if (!incoming || typeof incoming !== 'object') continue;
        const clean = {};
        for (const familyId of entry.components || []) {
          const family = familyOf(familyId);
          if (!family) continue;
          const variantId = incoming[familyId];
          if (!isKnownVariant(family, variantId)) continue;
          const meta = dm2VariantMeta(family, variantId);
          clean[familyId] = meta ? meta.id : variantId;
        }
        if (Object.keys(clean).length) picks[entry.id] = clean;
      }
    }
    const cart = [];
    if (Array.isArray(raw.cart)) {
      for (const key of raw.cart) {
        const [entryId, familyId] = splitComponentKey(key);
        const entry = byId.get(entryId);
        const family = familyOf(familyId);
        if (!entry || !family || !(entry.components || []).includes(familyId)) continue;
        if (!cart.includes(key)) cart.push(key);
        if (cart.length >= MAX_COMPONENT_PICKS) break;
      }
    }
    state.componentPicks = picks;
    state.componentCart = cart;
    const cartSlots = {};
    if (raw.cartSlots && typeof raw.cartSlots === 'object') {
      for (const key of cart) {
        const slotId = raw.cartSlots[key];
        const [entryId, familyId] = splitComponentKey(key);
        const slot = slotId ? entrySlotMeta(entryId, slotId) : null;
        if (!slot || slot.family !== familyId) continue;
        cartSlots[key] = slotId;
      }
    }
    state.componentCartSlots = cartSlots;
    state.componentPaletteCarry = Array.isArray(raw.paletteCarry) ? raw.paletteCarry.filter((key) => cart.includes(key)) : [];
  }
  function saveMotionPicks() {
    try { localStorage.setItem(MOTION_PICKS_STORAGE_KEY, JSON.stringify(state.motionPicks)); } catch {}
  }
  function loadMotionPicks() {
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(MOTION_PICKS_STORAGE_KEY) || 'null'); } catch {}
    if (raw && !Array.isArray(raw) && Array.isArray(raw.picks)) raw = raw.picks;
    if (!Array.isArray(raw)) return;
    const clean = [];
    for (const id of raw) {
      if (!motionPresetIndex.has(id) || clean.includes(id)) continue;
      clean.push(id);
      if (clean.length >= MAX_MOTION_PICKS) break;
    }
    state.motionPicks = clean;
    saveMotionPicks();
  }
  function saveSlotPicks() {
    try { localStorage.setItem(SLOT_PICKS_STORAGE_KEY, JSON.stringify({ version: 1, picks: state.slotPicks })); } catch {}
  }
  function loadSlotPicks() {
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(SLOT_PICKS_STORAGE_KEY) || 'null'); } catch {}
    if (!raw || typeof raw !== 'object' || !raw.picks || typeof raw.picks !== 'object') return;
    const clean = {};
    for (const [entryId, incoming] of Object.entries(raw.picks)) {
      const entry = byId.get(entryId);
      if (!entry || !incoming || typeof incoming !== 'object') continue;
      for (const [slotId, variantId] of Object.entries(incoming)) {
        const slot = entrySlotMeta(entryId, slotId);
        const family = slot ? familyOf(slot.family) : null;
        const meta = family ? dm2VariantMeta(family, variantId) : null;
        if (!meta) continue;
        if (!clean[entryId]) clean[entryId] = {};
        clean[entryId][slotId] = meta.id;
      }
    }
    state.slotPicks = clean;
  }
  function saveSlotMotion() {
    try { localStorage.setItem(SLOT_MOTION_STORAGE_KEY, JSON.stringify({ version: 1, picks: state.slotMotion })); } catch {}
  }
  function loadSlotMotion() {
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(SLOT_MOTION_STORAGE_KEY) || 'null'); } catch {}
    if (!raw || typeof raw !== 'object' || !raw.picks || typeof raw.picks !== 'object') return;
    const clean = {};
    for (const [entryId, incoming] of Object.entries(raw.picks)) {
      if (!byId.has(entryId) || !incoming || typeof incoming !== 'object') continue;
      for (const [slotId, rec] of Object.entries(incoming)) {
        const slot = entrySlotMeta(entryId, slotId);
        const family = slot ? familyOf(slot.family) : null;
        if (!family || !rec || typeof rec !== 'object') continue;
        const pick = (family.motions || []).find((item) => item.trigger === rec.trigger && item.preset === rec.preset);
        if (!pick) continue;
        const base = defaultMotionPick(family);
        if (base && base.trigger === pick.trigger && base.preset === pick.preset) continue;
        if (!clean[entryId]) clean[entryId] = {};
        clean[entryId][slotId] = { trigger: pick.trigger, preset: pick.preset };
      }
    }
    state.slotMotion = clean;
  }
  function setComponentVariant(entryId, familyId, variantId, slotId) {
    const family = familyOf(familyId);
    const entry = byId.get(entryId);
    if (!family || !entry || !(entry.components || []).includes(familyId)) return;
    const variant = dm2VariantMeta(family, variantId);
    if (!variant) return;
    if (activeStudioEntry === entryId) cancelAllMotionReplays();
    const focusedVariant = document.activeElement instanceof Element && document.activeElement.matches('[data-dm-variant]')
      ? document.activeElement.dataset.dmVariant
      : null;
    if (slotId) {
      state.slotPicks[entryId] = state.slotPicks[entryId] || {};
      state.slotPicks[entryId][slotId] = variant.id;
      saveSlotPicks();
    } else {
      state.componentPicks[entryId] = state.componentPicks[entryId] || {};
      state.componentPicks[entryId][familyId] = variant.id;
      saveComponentState();
    }
    if (activeStudioEntry === entryId) {
      patchStudioBlock(entryId, familyId, slotId || null);
      syncStudioBlockIndex();
      renderInspector(entry, familyId);
      updateStudioPickState();
      syncTuningUI();
      if (focusedVariant) {
        const nextButton = studioInspector && studioInspector.querySelector(`[data-dm-variant="${focusedVariant}"]`);
        if (nextButton) nextButton.focus({ preventScroll: true });
      }
      if (studioLive) studioLive.textContent = `已换为 ${variant.label} · ${family.name_zh} · ${family.atlas_id}`;
    }
    if (promptDialog && promptDialog.open) {
      renderMenuGroups();
      updatePrompt();
    }
  }
  function resetSlotVariant(slotId) {
    if (!activeStudioEntry || !activeStudioSlot || !state.slotPicks[activeStudioEntry]) return;
    const entry = byId.get(activeStudioEntry);
    if (!entry || !state.slotPicks[activeStudioEntry][slotId]) return;
    delete state.slotPicks[activeStudioEntry][slotId];
    saveSlotPicks();
    patchStudioBlock(activeStudioEntry, activeStudioFamily, slotId);
    renderInspector(entry, activeStudioFamily);
    syncStudioBlockIndex();
    updateStudioPickState();
    if (studioLive) studioLive.textContent = `已恢复继承：${slotId} · ${familyOf(activeStudioFamily)?.name_zh || ''}`;
    requestAnimationFrame(() => {
      const selected = studioInspector && studioInspector.querySelector('[data-dm-variant][aria-pressed="true"]');
      if (selected) selected.focus({ preventScroll: true });
    });
  }
  function toggleComponentPick(entryId, familyId, slotId) {
    const entry = byId.get(entryId);
    const family = familyOf(familyId);
    if (!entry || !family || !(entry.components || []).includes(familyId)) return;
    const key = componentKey(entryId, familyId);
    const i = state.componentCart.indexOf(key);
    if (i >= 0) {
      const storedSlot = state.componentCartSlots[key];
      if (slotId && storedSlot && storedSlot !== slotId) {
        state.componentCartSlots[key] = slotId;
        saveComponentState();
        syncUi();
        const variant = getVariantObject(family, getSlotVariant(entryId, familyId, slotId));
        showToast(`已把这个点菜位置移到：${slotId} · ${variant ? variant.label : ''}`);
        return;
      }
      state.componentCart.splice(i, 1);
      delete state.componentCartSlots[key];
      state.componentPaletteCarry = state.componentPaletteCarry.filter((carryKey) => carryKey !== key);
      saveComponentState();
      syncUi();
      showToast(`已从点菜移除组件：${family.name_zh}`);
      return;
    }
    if (state.componentCart.length >= MAX_COMPONENT_PICKS) {
      showToast(`组件最多点 ${MAX_COMPONENT_PICKS} 个，请先移除一个。`);
      return;
    }
    state.componentCart.push(key);
    if (slotId) state.componentCartSlots[key] = slotId;
    else delete state.componentCartSlots[key];
    saveComponentState();
    syncUi();
    const variant = getVariantObject(family, slotId ? getSlotVariant(entryId, familyId, slotId) : getChosenVariant(entryId, familyId));
    showToast(`已点菜：${entry.id} · ${family.name_zh} · ${variant ? variant.label : ''}`);
  }

  // ── Library sections: component families + motion presets ──────────────
  // The source entry for each family is chosen once and reused for the
  // "在样板里看" link and for the cart key. Prefer a scene that really renders
  // this family now (then a live editable scene).
  function sourceEntryForFamily(familyId) {
    if (libraryFamilySource.has(familyId)) return libraryFamilySource.get(familyId);
    const candidates = entries.filter((entry) => (entry.components || []).includes(familyId));
    if (!candidates.length) { libraryFamilySource.set(familyId, null); return null; }
    const ranked = candidates.slice().sort((a, b) => (capabilityOf(b) === '实景可操作' ? 1 : 0) - (capabilityOf(a) === '实景可操作' ? 1 : 0));
    let chosen = null;
    if (window.DesignStudio && window.DesignStudio.renderPreview) {
      for (const entry of ranked) {
        try {
          if (window.DesignStudio.sceneKind && !window.DesignStudio.sceneKind(entry)) continue;
          const probe = window.DesignStudio.renderPreview(entry, () => null, {
            layouts: [],
            themeEntryId: entry.section === 'layout' ? 'WEB-01' : entry.id,
            sceneState: {
              bag: 0,
              bought: false,
              toast: '',
              tasks: ((window.DesignStudio.sceneVariants && window.DesignStudio.sceneVariants.DEFAULT_TASKS) || []).map((task) => ({ ...task })),
              openMenu: null,
              draft: '',
            },
          });
          if (probe.querySelector(`[data-dmp-family="${familyId}"]`)) { chosen = entry; break; }
        } catch {}
      }
    }
    if (!chosen) chosen = ranked[0] || candidates[0];
    libraryFamilySource.set(familyId, chosen.id);
    return chosen.id;
  }
  function libraryFamilyKey(familyId) {
    return state.componentCart.find((key) => splitComponentKey(key)[1] === familyId) || null;
  }
  function libraryDisplayVariant(familyId) {
    const family = familyOf(familyId);
    if (!family) return null;
    const picked = pickedComponents().find((item) => item.family.id === familyId);
    if (picked) return picked.variantId;
    const sourceId = sourceEntryForFamily(familyId);
    const choice = sourceId && state.componentPicks[sourceId] ? state.componentPicks[sourceId][familyId] : null;
    return isKnownVariant(family, choice) ? choice : family.default_variant;
  }
  function paintLibraryFamily(familyId, variantId) {
    const family = familyOf(familyId);
    const preview = document.querySelector(`[data-dm-lib-preview="${CSS.escape(familyId)}"]`);
    if (!family || !preview || !window.DesignStudio || !window.DesignStudio.renderFamilyMarkup) return;
    if (preview.dataset.dmLibShown === variantId) return;
    preview.dataset.dmLibShown = variantId;
    preview.innerHTML = window.DesignStudio.renderFamilyMarkup(family, variantId)
      || '<span class="ds-type-caption">这一款暂无可预览的组件。</span>';
    neutralizeLibraryPreview(preview);
    if (preview.parentElement) preview.parentElement.scrollTop = 0;
  }
  function neutralizeLibraryPreview(preview) {
    if (!preview) return;
    preview.setAttribute('inert', '');
    preview.setAttribute('aria-hidden', 'true');
    // Markup is a specimen, not a control surface. Keep its look, drop its
    // keyboard/click affordances so the library never triggers studio logic.
    for (const button of [...preview.querySelectorAll('button')]) {
      const chip = document.createElement('span');
      for (const attr of [...button.attributes]) {
        if (attr.name === 'type' || attr.name === 'disabled') continue;
        if (attr.name === 'data-dmp-toast-close' || attr.name === 'data-dmp-toast-undo') continue;
        chip.setAttribute(attr.name, attr.value);
      }
      while (button.firstChild) chip.appendChild(button.firstChild);
      button.replaceWith(chip);
    }
    for (const input of [...preview.querySelectorAll('input')]) {
      const mark = document.createElement('span');
      mark.className = `dm-lib__check${input.checked ? ' is-on' : ''}`;
      mark.setAttribute('aria-hidden', 'true');
      input.replaceWith(mark);
    }
    for (const node of preview.querySelectorAll('[tabindex]')) node.setAttribute('tabindex', '-1');
  }
  function setLibraryFamilyVariant(familyId, variantId) {
    const family = familyOf(familyId);
    if (!family || !isKnownVariant(family, variantId)) return;
    const meta = dm2VariantMeta(family, variantId);
    const canonical = meta && meta.id ? meta.id : variantId;
    const sourceId = sourceEntryForFamily(familyId);
    if (sourceId) {
      state.componentPicks[sourceId] = state.componentPicks[sourceId] || {};
      state.componentPicks[sourceId][familyId] = canonical;
    }
    const existingKey = libraryFamilyKey(familyId);
    if (existingKey) {
      const [entryId] = splitComponentKey(existingKey);
      if (entryId && entryId !== sourceId) {
        state.componentPicks[entryId] = state.componentPicks[entryId] || {};
        state.componentPicks[entryId][familyId] = canonical;
      }
      const slotId = state.componentCartSlots[existingKey];
      if (entryId && slotId) {
        state.slotPicks[entryId] = state.slotPicks[entryId] || {};
        state.slotPicks[entryId][slotId] = canonical;
        saveSlotPicks();
      }
    }
    saveComponentState();
    paintLibraryFamily(familyId, canonical);
    syncLibraryUi();
    if (promptDialog && promptDialog.open) {
      renderMenuGroups();
      updatePrompt();
    }
    if (existingKey) {
      const variant = family.variants.find((item) => item.id === canonical);
      showToast(`已更新点菜：${family.name_zh} · ${variant ? variant.label : canonical}`);
    }
  }
  function toggleLibraryFamilyPick(familyId) {
    const family = familyOf(familyId);
    if (!family) return;
    const existingKey = libraryFamilyKey(familyId);
    if (existingKey) {
      const [entryId] = splitComponentKey(existingKey);
      if (entryId) toggleComponentPick(entryId, familyId);
      return;
    }
    const sourceId = sourceEntryForFamily(familyId);
    if (!sourceId) return;
    toggleComponentPick(sourceId, familyId, null);
  }
  function toggleMotionPick(presetId) {
    const preset = motionPresetOfId(presetId);
    if (!preset) return;
    const i = state.motionPicks.indexOf(presetId);
    if (i >= 0) {
      state.motionPicks.splice(i, 1);
      saveMotionPicks();
      syncUi();
      showToast(`已从点菜移除动效：${preset.id} ${preset.name}`);
      return;
    }
    if (state.motionPicks.length >= MAX_MOTION_PICKS) {
      showToast(`动效最多点 ${MAX_MOTION_PICKS} 个，请先移除一个。`);
      return;
    }
    state.motionPicks.push(presetId);
    saveMotionPicks();
    syncUi();
    showToast(`已点菜：${preset.id} ${preset.name}`);
  }
  const LIBRARY_MOTION_STATIC = {
    'MO-01': '内容直接可见：opacity 1、位移归零。',
    'MO-02': '内容直接可见：opacity 1。',
    'MO-03': '内容直接可见：opacity 1、scale 1。',
    'MO-04': '内容直接可见：opacity 1、位移归零。',
    'MO-05': '列表全部直接可见，没有错峰延迟。',
    'MO-06': '按钮保持 scale 1，不缩放。',
    'MO-07': '卡片保持原位，没有上移与阴影变化。',
    'MO-08': '提示条直接出现在终态：opacity 1、位移归零。',
    'MO-09': '数字直接显示最终值 39，不滚动。',
    'MO-10': '轨道停在静止位置，不位移、不吸附滚动。',
    'MO-11': '条目保持原位与不透明度 1，没有拖拽浮起。',
    'MO-12': '浮层直接显示终态：opacity 1、scale 1、位移归零。',
    'MO-13': '地图保持 scale 1，没有缩放呼吸。',
    'MO-14': '光标保持可见，不闪烁。',
    'MO-15': '骨架保持可见的不透明静态占位，不呼吸。',
    'MO-16': '加载图标静止在终态，不旋转。',
  };
  function playLibraryMotion(presetId, button) {
    const preset = motionPresetOfId(presetId);
    if (!preset) return;
    const card = document.querySelector(`[data-dm-lib-motion="${CSS.escape(presetId)}"]`);
    const status = card ? card.querySelector('[data-dm-lib-motion-status]') : null;
    if (presetId === 'MO-17') {
      const reduced = studioPrefersReducedMotion();
      if (status) status.textContent = `静态规则：prefers-reduced-motion: reduce 时关闭动画与过渡、静态呈现终态。当前系统：${reduced ? '已开启减弱动效' : '未开启'}。`;
      return;
    }
    if (studioPrefersReducedMotion()) {
      if (status) status.textContent = `系统已开启减弱动效：不播放。静态终态：${LIBRARY_MOTION_STATIC[presetId] || '内容直接呈现最终状态。'}`;
      if (button) button.textContent = '↻ 重播';
      return;
    }
    const target = card ? card.querySelector('[data-dm-mo-target]') : null;
    if (!target) {
      if (status) status.textContent = '这一张暂时没有可播放的目标。';
      return;
    }
    const played = playResolvedMotion({ ok: true, target, presetId });
    if (status) status.textContent = played ? `正在播放 · ${preset.timing || ''}` : '这段动画暂时无法播放。';
    if (button) {
      button.textContent = '↻ 重播';
      button.setAttribute('aria-label', `重播 ${preset.id} ${preset.name}`);
    }
  }

  // ── Scene trial state (demo-local, not saved into My Menu) ────────────
  let sceneTaskSeq = 0;
  function sceneTaskById(id) { return state.sceneTasks.find((task) => task.id === id) || null; }
  function sceneRedraw(options = {}) {
    cancelAllMotionReplays();
    if (!activeStudioEntry || !previewHost) return;
    const previousScroll = studioViewport ? studioViewport.scrollTop : 0;
    renderStudioPreview(activeStudioEntry);
    renderBlockIndex(activeStudioEntry);
    if (studioViewport) studioViewport.scrollTop = previousScroll;
    if (options.message && studioLive) studioLive.textContent = options.message;
    requestAnimationFrame(() => {
      const focusTarget = options.focusSelector && previewHost ? previewHost.querySelector(options.focusSelector) : null;
      if (focusTarget) focusTarget.focus({ preventScroll: true });
      if (options.message) {
        const localLive = previewHost && previewHost.querySelector('[data-dmp-task-live]');
        if (localLive) localLive.textContent = options.message;
      }
    });
  }
  function sceneAddTask() {
    const input = previewHost && previewHost.querySelector('[data-dmp-task-input]');
    const text = String((input && input.value) || state.sceneDraft || '').trim();
    if (!text) {
      if (studioLive) studioLive.textContent = '先写下一件小事，再添加。';
      if (input) input.focus();
      return;
    }
    sceneTaskSeq += 1;
    state.sceneTasks.push({ id: `task-new-${Date.now()}-${sceneTaskSeq}`, text: text.slice(0, 80), group: '今天', done: false });
    state.sceneDraft = '';
    state.sceneOpenMenu = null;
    state.sceneToast = '已添加一件小事';
    sceneRedraw({ message: `已添加：${text.slice(0, 80)}`, focusSelector: '[data-dmp-task-input]' });
    playSlotEventMotion('add.toast', '出现');
  }
  function sceneToggleTask(id) {
    const task = sceneTaskById(id);
    if (!task) return;
    task.done = !task.done;
    state.sceneToast = task.done ? `已完成：${task.text}` : `已恢复：${task.text}`;
    sceneRedraw({
      message: `${task.done ? '已完成' : '已恢复'}：${task.text}`,
      focusSelector: `[data-dmp-task-toggle="${CSS.escape(id)}"]`,
    });
  }
  function animateMovedTaskRows(beforeRects, ids) {
    if (studioPrefersReducedMotion() || !previewHost) return;
    const style = getComputedStyle(document.documentElement);
    const duration = (parseFloat(style.getPropertyValue('--duration-standard')) || 200) * motionTimeScale();
    const easing = style.getPropertyValue('--ease-standard').trim() || 'ease';
    for (const taskId of ids) {
      const row = previewHost.querySelector(`.dmp-app-task[data-dmp-task-id="${CSS.escape(taskId)}"]`);
      const before = beforeRects.get(taskId);
      if (!row || !before) continue;
      const delta = before.top - row.getBoundingClientRect().top;
      if (Math.abs(delta) < 1) continue;
      row.animate([{ transform: `translateY(${delta}px)` }, { transform: 'translateY(0)' }], { duration, easing });
    }
  }

  function sceneMoveTask(id, direction) {
    const index = state.sceneTasks.findIndex((task) => task.id === id);
    if (index < 0) return;
    const task = state.sceneTasks[index];
    const groupTasks = state.sceneTasks.filter((item) => item.group === task.group);
    const at = groupTasks.findIndex((item) => item.id === id);
    const nextAt = at + (direction === 'up' ? -1 : 1);
    if (nextAt < 0 || nextAt >= groupTasks.length) {
      if (studioLive) studioLive.textContent = `${task.text} 已经在这组的${direction === 'up' ? '最上面' : '最下面'}。`;
      return;
    }
    const other = groupTasks[nextAt];
    const otherIndex = state.sceneTasks.findIndex((item) => item.id === other.id);
    const beforeRects = new Map([...previewHost.querySelectorAll('.dmp-app-task[data-dmp-task-id]')].map((row) => [row.dataset.dmpTaskId, row.getBoundingClientRect()]));
    [state.sceneTasks[index], state.sceneTasks[otherIndex]] = [state.sceneTasks[otherIndex], state.sceneTasks[index]];
    state.sceneOpenMenu = null;
    sceneRedraw({
      message: `已${direction === 'up' ? '上移' : '下移'}：${task.text} · 第 ${nextAt + 1} 位`,
      focusSelector: `[data-dmp-task-move="${direction}"][data-dmp-task-target="${CSS.escape(id)}"]`,
    });
    animateMovedTaskRows(beforeRects, [id, other.id]);
  }
  function sceneTaskMenu(action) {
    const id = state.sceneOpenMenu;
    const task = id ? sceneTaskById(id) : null;
    if (action === 'close') {
      state.sceneOpenMenu = null;
      sceneRedraw({ message: '已收起任务菜单。', focusSelector: id ? `[data-dmp-task-menu="${CSS.escape(id)}"]` : '[data-dmp-task-input]' });
      return;
    }
    if (!task) return;
    if (action === 'delete') {
      state.sceneTasks = state.sceneTasks.filter((item) => item.id !== id);
      state.sceneToast = `已删除：${task.text}`;
      state.sceneOpenMenu = null;
      sceneRedraw({ message: `已删除：${task.text}`, focusSelector: '[data-dmp-task-input]' });
      return;
    }
    if (action === 'today' || action === 'later') {
      task.group = action === 'today' ? '今天' : '稍后';
      state.sceneToast = `已移到${task.group}：${task.text}`;
      state.sceneOpenMenu = null;
      sceneRedraw({ message: `已移到${task.group}：${task.text}`, focusSelector: `[data-dmp-task-menu="${CSS.escape(id)}"]` });
    }
  }
  function sceneBuy() {
    state.sceneBag += 1;
    state.sceneBought = true;
    state.sceneToast = `已加入购物袋 · 共 ${state.sceneBag} 件`;
    sceneRedraw({ message: '已加入购物袋。', focusSelector: '[data-dmp-action="buy"]' });
    playSlotEventMotion('buy.toast', '出现');
  }
  function setMobileSheet(mode, options = {}) {
    if (!studioShell) return;
    const next = ['overview', 'half', 'full'].includes(mode) ? mode : 'overview';
    if (next === 'overview' && studioInspectMode) setStudioInspect(false);
    studioShell.dataset.sheet = next;
    for (const button of $$('[data-dm-sheet]', studioShell)) {
      button.setAttribute('aria-pressed', String(button.dataset.dmSheet === next));
    }
    if (!options.silent && studioLive) {
      studioLive.textContent = next === 'overview' ? '已收起抽屉：看完整场景。' : next === 'half' ? '半屏换款：点款式立刻看变化。' : '全屏精调：查看当前对象的完整信息。';
    }
    if (studioInspectMode) scheduleStudioReveal();
  }
  function setStudioInspect(on) {
    if (on && activeStudioMode !== 'live') setStudioMode('live');
    studioInspectMode = !!on;
    syncStudioModeButtons();
    if (studioViewport) studioViewport.classList.toggle('is-inspecting', studioInspectMode);
    if (studioShell) studioShell.classList.toggle('is-inspecting', studioInspectMode);
    if (studioInspectMode) {
      applyPreviewViewMode();
      if (window.innerWidth < 840 && studioShell && studioShell.dataset.sheet === 'overview') setMobileSheet('half', { silent: true });
      if (!activeStudioFamily && activeStudioEntry) {
        const entry = byId.get(activeStudioEntry);
        const first = entry && previewHost ? previewHost.querySelector('[data-dmp-family]') : null;
        if (first && entry) selectStudioBlock(first.dataset.dmpFamily, { scroll: 'none', slot: first.dataset.dmpSlot || null, revealInspector: false });
      } else if (activeStudioFamily && previewHost) {
        markStudioBlock(activeStudioFamily, false, activeStudioSlot);
      }
      if (studioLive) studioLive.textContent = activeStudioSlot ? `检查模式：${activeStudioSlot}` : '检查模式：点一个对象查看路径、款式与参数。';
      scheduleStudioReveal();
    } else {
      renderStudioPreview(activeStudioEntry);
      if (studioLive) studioLive.textContent = '试用模式：可以直接操作场景，界面保持干净。';
    }
  }
  function sectionOf(id) {
    const entry = byId.get(id);
    return entry ? entry.section : null;
  }
  function isPrimarySection(section) { return section === 'web' || section === 'app'; }
  function maxForSection(section) {
    if (isPrimarySection(section)) return rules.primary?.max ?? 1;
    return rules[section]?.max ?? sectionById.get(section)?.limit ?? 99;
  }
  function maxTotal() { return rules.total_max ?? 8; }
  function saveSelection() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.selection)); } catch {}
  }
  function loadSelection() {
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); } catch {}
    if (!raw || typeof raw !== 'object') return;
    const next = { primary: null, layout: [], palette: null, type: null, reference: [] };
    if (typeof raw.primary === 'string' && byId.has(raw.primary) && isPrimarySection(byId.get(raw.primary).section)) next.primary = raw.primary;
    if (Array.isArray(raw.layout)) next.layout = [...new Set(raw.layout.filter((id) => byId.has(id) && byId.get(id).section === 'layout'))].slice(0, maxForSection('layout'));
    if (typeof raw.palette === 'string' && byId.has(raw.palette) && byId.get(raw.palette).section === 'palette') next.palette = raw.palette;
    if (typeof raw.type === 'string' && byId.has(raw.type) && byId.get(raw.type).section === 'type') next.type = raw.type;
    if (Array.isArray(raw.reference)) next.reference = [...new Set(raw.reference.filter((id) => byId.has(id) && byId.get(id).section === 'reference'))].slice(0, maxForSection('reference'));
    state.selection = next;
    const total = getSelectedIds().length;
    if (total > maxTotal()) state.selection.reference = state.selection.reference.slice(0, Math.max(0, state.selection.reference.length - (total - maxTotal())));
  }
  function loadBrowseState() {
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(BROWSE_STATE_KEY) || 'null'); } catch {}
    if (!raw || typeof raw !== 'object') return;
    if (typeof raw.search === 'string') {
      state.search = raw.search.slice(0, 120);
      if (searchInput) searchInput.value = state.search;
    }
    state.onlySelected = !!raw.onlySelected && (selectedCount() > 0 || pickedComponents().length > 0 || state.motionPicks.length > 0);
    restoredScrollY = Number.isFinite(raw.scrollY) ? Math.max(0, Number(raw.scrollY)) : 0;
  }
  function saveBrowseState() {
    try {
      localStorage.setItem(BROWSE_STATE_KEY, JSON.stringify({
        search: state.search,
        onlySelected: state.onlySelected,
        scrollY: Math.round(window.scrollY || 0),
      }));
    } catch {}
  }
  function snapshotSelection() { return JSON.parse(JSON.stringify(state.selection)); }
  function restoreSelection(snap) {
    if (snap && snap.__slotPicks) {
      state.slotPicks = JSON.parse(JSON.stringify(snap.__slotPicks));
      saveSlotPicks();
    }
    const { __slotPicks, ...selection } = snap || {};
    state.selection = selection;
    saveSelection();
    syncUi();
  }

  function showStudioFlash(message) {
    if (!studioFlash) return;
    studioFlash.textContent = message;
    studioFlash.hidden = false;
    if (typeof studioFlash.getAnimations === 'function') {
      for (const animation of studioFlash.getAnimations()) animation.cancel();
    }
    if (!studioPrefersReducedMotion()) {
      studioFlash.animate([
        { opacity: 0, transform: 'translateY(var(--space-4))' },
        { opacity: 1, transform: 'translateY(var(--space-0))' },
      ], { duration: 200 * motionTimeScale(), easing: cssEasing('--ease-emphasized') });
    }
    window.clearTimeout(studioFlashTimer);
    studioFlashTimer = window.setTimeout(() => { if (studioFlash) studioFlash.hidden = true; }, 3600);
  }

  function showToast(message, undoable = false, snapshot = null) {
    if (!toast || !toastText) return;
    if (detailDialog && detailDialog.open) {
      if (studioLive) studioLive.textContent = message;
      showStudioFlash(message);
      pendingDetailToast = undoable ? { message, snapshot: snapshot || snapshotSelection() } : null;
      return;
    }
    toastText.textContent = message;
    toastUndo.hidden = !undoable;
    undoSnapshot = undoable ? (snapshot || snapshotSelection()) : null;
    const wasHidden = toast.hidden;
    if (typeof toast.getAnimations === 'function') {
      for (const animation of toast.getAnimations()) animation.cancel();
    }
    toast.hidden = false;
    if (wasHidden && !studioPrefersReducedMotion()) {
      toast.animate([
        { opacity: 0, transform: 'translateY(var(--space-8)) scale(0.98)' },
        { opacity: 1, transform: 'translateY(var(--space-0)) scale(1)' },
      ], { duration: 200 * motionTimeScale(), easing: cssEasing('--ease-emphasized') });
    }
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      hideToast();
    }, 5200);
  }
  function hideToast() {
    if (!toast) return;
    undoSnapshot = null;
    window.clearTimeout(toastTimer);
    if (toast.hidden) return;
    if (studioPrefersReducedMotion() || typeof toast.animate !== 'function') {
      toast.hidden = true;
      return;
    }
    const animation = toast.animate([
      { opacity: 1 },
      { opacity: 0 },
    ], { duration: 150 * motionTimeScale(), easing: cssEasing('--ease-exit'), fill: 'forwards' });
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      try { animation.cancel(); } catch {}
      if (toast) toast.hidden = true;
    };
    animation.finished.then(finish, finish);
    window.setTimeout(finish, 280);
  }

  function addOrToggle(id) {
    const entry = byId.get(id);
    if (!entry) return;
    const section = entry.section;
    const previous = snapshotSelection();
    let undo = false;

    if (isPrimarySection(section)) {
      if (state.selection.primary === id) {
        state.selection.primary = null;
      } else {
        const old = state.selection.primary;
        state.selection.primary = id;
        undo = !!old;
      }
    } else if (section === 'layout') {
      const i = state.selection.layout.indexOf(id);
      if (i >= 0) state.selection.layout.splice(i, 1);
      else {
        if (state.selection.layout.length >= maxForSection('layout')) {
          showToast('版式最多选 2 张，请先移除一张。');
          return;
        }
        state.selection.layout.push(id);
      }
    } else if (section === 'palette') {
      if (state.selection.palette === id) state.selection.palette = null;
      else {
        const old = state.selection.palette;
        state.selection.palette = id;
        undo = !!old;
      }
    } else if (section === 'type') {
      if (state.selection.type === id) state.selection.type = null;
      else {
        const old = state.selection.type;
        state.selection.type = id;
        undo = !!old;
      }
    } else if (section === 'reference') {
      const i = state.selection.reference.indexOf(id);
      if (i >= 0) state.selection.reference.splice(i, 1);
      else {
        if (state.selection.reference.length >= maxForSection('reference')) {
          showToast('参考最多选 3 条，请先移除一条。');
          return;
        }
        state.selection.reference.push(id);
      }
    } else {
      return;
    }

    if (selectedCount() > maxTotal()) {
      state.selection = previous;
      showToast(`整份菜单最多 ${maxTotal()} 条，请先移除一条。`);
      return;
    }
    let layoutMigration = null;
    let beforeLayoutSlotPicks = null;
    let layoutRemovalNotice = [];
    if (section === 'layout' && state.selection.primary && state.selection.layout.length > previous.layout.length) {
      beforeLayoutSlotPicks = JSON.parse(JSON.stringify(state.slotPicks));
      layoutMigration = migrateSlotPicksForLayout(previous);
    }
    if (section === 'layout' && state.selection.primary && state.selection.layout.length < previous.layout.length && window.DesignMenuDM2) {
      const activeIds = new Set(window.DesignMenuDM2.listSlots(state.selection.primary, state.selection.layout, { menu: DATA }).map((slot) => slot.id));
      layoutRemovalNotice = Object.keys(state.slotPicks[state.selection.primary] || {}).filter((slotId) => !activeIds.has(slotId));
    }
    saveSelection();
    syncUi();
    if (layoutMigration && (layoutMigration.migrated.length || layoutMigration.blockers.length)) {
      const migratedText = layoutMigration.migrated.map((m) => `${m.from} → ${m.to}`).join('、');
      const blockedText = [...new Set(layoutMigration.blockers.map((b) => b.from))].join('、');
      const msg = layoutMigration.migrated.length && layoutMigration.blockers.length
        ? `版式已切换：${migratedText} 已迁移；${blockedText} 未能自动落位（旧值保留，请到 Studio 指定）。可撤销`
        : layoutMigration.migrated.length
          ? `版式已切换：${migratedText} 已迁移，可撤销`
          : `版式已切换，但 ${blockedText} 未能自动迁移：候选位不足或有多个；旧值已保留，请到 Studio 指定，不按组件族全局替换。`;
      showToast(msg, true, Object.assign({}, previous, { __slotPicks: beforeLayoutSlotPicks }));
    } else if (layoutRemovalNotice.length) {
      showToast(`已移除版式：${layoutRemovalNotice.join('、')} 的覆盖在当前版式没有对应槽位，暂不生效；旧值保留，可撤销。`, true, previous);
    } else if (undo) {
      if (isPrimarySection(section)) showToast(`已替换主风格：${entry.name_zh}（${entry.id}）`, true, previous);
      else if (section === 'palette') showToast(`已替换配色：${entry.name_zh}（${entry.id}）`, true, previous);
      else if (section === 'type') showToast(`已替换字体：${entry.name_zh}（${entry.id}）`, true, previous);
    }
    if (selectedCount() > 0 && section === 'layout' && state.selection.layout.length === 2) {
      // no toast needed; the limit note explains the behavior
    }
  }

  // ── Search / filtering ─────────────────────────────────────────────────
  function makeSearchText(entry) {
    const parts = [
      entry.id, entry.section, entry.name, entry.name_zh, entry.company, entry.author,
      entry.summary, entry.prompt, entry.layout, entry.motion, entry.takeaway,
      entry.source_url, entry.category,
      ...(entry.keywords || []), ...(entry.signatures || []), ...(entry.when_to_use || []), ...(entry.avoid || []),
    ];
    const usageCopy = USAGE_COPY[entry.id];
    if (usageCopy) parts.push(usageCopy.usage, usageCopy.capability);
    if (entry.palette) parts.push(...entry.palette.map((p) => `${p.role} ${p.label} ${p.hex}`));
    if (entry.type) parts.push(entry.type.display, entry.type.body, entry.type.fallback, entry.type.scale_note);
    if (entry.display) parts.push(entry.display, entry.body, entry.fallback, entry.scale_note);
    for (const familyId of entry.components || []) {
      const family = familyOf(familyId);
      if (!family) continue;
      parts.push(family.atlas_id, family.name, family.name_zh, family.summary || '');
      for (const variant of family.variants || []) parts.push(variant.id, variant.label, variant.hint || '');
    }
    return parts.filter(Boolean).join(' ').toLowerCase();
  }
  const searchIndex = new Map(entries.map((e) => [e.id, makeSearchText(e)]));
  const familySearchIndex = new Map((DATA.component_system.families || []).map((family) => [
    family.id,
    [
      family.atlas_id, family.name, family.name_zh, family.summary, family.group,
      ...(family.variants || []).flatMap((variant) => [variant.id, variant.label, variant.hint || '']),
    ].filter(Boolean).join(' ').toLowerCase(),
  ]));
  const flattenLibraryText = (value) => {
    if (value == null) return '';
    if (typeof value === 'string' || typeof value === 'number') return String(value);
    if (Array.isArray(value)) return value.map(flattenLibraryText).join(' ');
    if (typeof value === 'object') return Object.values(value).map(flattenLibraryText).join(' ');
    return '';
  };
  // Independent indexes for the two library sections. They never change the
  // classic entry search index / visible count.
  const libraryFamilySearchIndex = new Map((DATA.component_system.families || []).map((family) => [
    family.id,
    [
      family.id, family.atlas_id, family.name, family.name_zh, family.group, family.summary, family.default_variant,
      flattenLibraryText(family.notes), flattenLibraryText(family.design), flattenLibraryText(family.axes), flattenLibraryText(family.motions),
      ...(family.variants || []).flatMap((variant) => [variant.id, variant.label, variant.hint || '']),
    ].filter(Boolean).join(' ').toLowerCase(),
  ]));
  const libraryMotionSearchIndex = new Map(motionPresets.map((preset) => [
    preset.id,
    [preset.id, preset.name, preset.motionClass || '', preset.timing, preset.summary, preset.appearance, preset.whenToUse]
      .filter(Boolean).join(' ').toLowerCase(),
  ]));

  function renderComponentHits(tokens) {
    if (!componentHits) return;
    if (!tokens.length) {
      componentHits.hidden = true;
      componentHits.innerHTML = '';
      return;
    }
    const matches = (DATA.component_system.families || []).filter((family) => {
      const haystack = familySearchIndex.get(family.id) || '';
      return tokens.every((token) => haystack.includes(token));
    }).slice(0, 4);
    if (!matches.length) {
      componentHits.hidden = true;
      componentHits.innerHTML = '';
      return;
    }
    const cards = matches.map((family) => {
      const candidates = entries.filter((item) => (item.components || []).includes(family.id));
      // Special scenes intentionally omit some recipe components (e.g. badge in WEB-01, toast
      // before buying). Probe the initial scene render; fall back to the next card whose generic
      // recipe actually shows this family instead of landing on an invisible block.
      const rendersNow = (item) => {
        if (!window.DesignStudio || !window.DesignStudio.renderPreview) return true;
        if (window.DesignStudio.sceneKind && !window.DesignStudio.sceneKind(item)) return true;
        try {
          const probe = window.DesignStudio.renderPreview(item, () => null, {
            layouts: state.selection.layout || [],
            themeEntryId: item.section === 'layout' ? (state.selection.primary || 'WEB-01') : item.id,
            sceneState: { bag: 0, bought: false, toast: '', tasks: ((window.DesignStudio.sceneVariants && window.DesignStudio.sceneVariants.DEFAULT_TASKS) || []).map((task) => ({ ...task })), openMenu: null, draft: '' },
          });
          return !!probe.querySelector(`[data-dmp-family="${family.id}"]`);
        } catch { return false; }
      };
      const entry = candidates.find(rendersNow) || candidates[0];
      if (!entry) return '';
      return `<button class="dm-comp-hit" type="button" data-dm-open-studio="${escHtml(entry.id)}" data-dm-open-block="${escHtml(family.id)}" aria-label="在 ${escHtml(entry.id)} 样板里打开 ${escHtml(family.name_zh)}">
        <span class="dm-comp-hit__atlas">${escHtml(family.atlas_id)} · ${escHtml(family.name)}</span>
        <span class="dm-comp-hit__name">${escHtml(family.name_zh)}</span>
        <span class="dm-comp-hit__sum">${escHtml(family.summary || '')}</span>
        <span class="dm-comp-hit__go">在 ${escHtml(entry.id)} 样板里打开 →</span>
      </button>`;
    }).join('');
    componentHits.innerHTML = `<div class="dm-comp-hits">
      <div class="dm-comp-hits__head"><h2 class="ds-type-title-sm">先直接找到组件</h2><p class="ds-type-caption">点开会在 Studio 里定位这一块；下方同时列出用到它的卡片。</p></div>
      <div class="dm-comp-hits__list">${cards}</div>
    </div>`;
    componentHits.hidden = false;
  }

  function applyFilters() {
    const tokens = state.search.trim().toLowerCase().split(/\s+/).filter(Boolean);
    renderComponentHits(tokens);
    const searchActive = tokens.length > 0;
    const filterActive = searchActive || state.onlySelected;
    let shown = 0;

    for (const section of DATA.sections) {
      const sectionEl = document.getElementById(`dm-sec-${section.id}`);
      if (!sectionEl) continue;
      const grid = $('.dm-section__grid', sectionEl);
      if (!grid) continue;
      const cards = $$('.dm-card', grid);
      const more = $('[data-dm-more]', sectionEl);
      const defaultVisible = DEFAULT_VISIBLE;
      const isExpanded = state.expanded.has(section.id) || filterActive;
      let matching = 0;

      cards.forEach((card, index) => {
        const id = card.dataset.dmId;
        let matches = true;
        if (tokens.length) {
          const haystack = searchIndex.get(id) || '';
          matches = tokens.every((t) => haystack.includes(t));
        }
        if (state.onlySelected && !isSelected(id)) matches = false;
        const visible = matches && (isExpanded || index < defaultVisible);
        card.hidden = !visible;
        if (matches) matching += 1;
        if (!card.hidden) shown += 1;
      });

      sectionEl.hidden = filterActive ? matching === 0 : false;
      if (more) {
        if (filterActive) {
          more.hidden = true;
        } else {
          more.hidden = cards.length <= defaultVisible;
          const expanded = state.expanded.has(section.id);
          more.setAttribute('aria-expanded', String(expanded));
          more.textContent = expanded ? `收起（只看前 ${defaultVisible} 张）` : `展开其余 ${cards.length - defaultVisible} 张`;
        }
      }
    }

    // Component + motion libraries have their own indexes; the classic
    // visible count above stays entries-only (78 at rest).
    const pickedFamilyIds = new Set(pickedComponents().map((item) => item.family.id));
    const pickedMotionIds = new Set(state.motionPicks);
    let libraryFamilyShown = 0;
    let libraryFamilyMatched = 0;
    for (const card of $$('[data-dm-lib-family]')) {
      const familyId = card.dataset.dmLibFamily;
      let matches = !tokens.length || tokens.every((token) => (libraryFamilySearchIndex.get(familyId) || '').includes(token));
      if (state.onlySelected && !pickedFamilyIds.has(familyId)) matches = false;
      card.hidden = !matches;
      if (matches) libraryFamilyMatched += 1;
      if (!card.hidden) libraryFamilyShown += 1;
    }
    let libraryMotionShown = 0;
    let libraryMotionMatched = 0;
    for (const card of $$('[data-dm-lib-motion]')) {
      const presetId = card.dataset.dmLibMotion;
      let matches = !tokens.length || tokens.every((token) => (libraryMotionSearchIndex.get(presetId) || '').includes(token));
      if (state.onlySelected && !pickedMotionIds.has(presetId)) matches = false;
      card.hidden = !matches;
      if (matches) libraryMotionMatched += 1;
      if (!card.hidden) libraryMotionShown += 1;
    }
    const componentSection = document.getElementById('dm-sec-component');
    if (componentSection) componentSection.hidden = filterActive ? libraryFamilyMatched === 0 : false;
    const motionSection = document.getElementById('dm-sec-motion');
    if (motionSection) motionSection.hidden = filterActive ? libraryMotionMatched === 0 : false;

    if (countLead) countLead.textContent = filterActive ? '匹配' : '共';
    if (visibleCount) visibleCount.textContent = String(filterActive ? shown : entries.length);
    if (countUnit) countUnit.textContent = '张';
    if (totalCount) totalCount.textContent = String(entries.length);
    if (empty) empty.hidden = filterActive ? (shown + libraryFamilyShown + libraryMotionShown) !== 0 : shown !== 0;
    if (libraryCount) libraryCount.textContent = filterActive
      ? `组件 ${libraryFamilyShown} / ${(DATA.component_system.families || []).length} · 动效 ${libraryMotionShown} / ${motionPresets.length}`
      : `组件 ${(DATA.component_system.families || []).length} · 动效 ${motionPresets.length}`;
    if (onlySelectedBtn) {
      onlySelectedBtn.hidden = selectedCount() === 0 && pickedFamilyIds.size === 0 && state.motionPicks.length === 0;
      onlySelectedBtn.setAttribute('aria-pressed', String(state.onlySelected));
    }
    if (onlySelectedCount) onlySelectedCount.textContent = String(selectedCount());
    if (jumps) {
      for (const link of $$('a', jumps)) {
        const targetId = (link.getAttribute('href') || '').slice(1);
        const target = targetId ? document.getElementById(targetId) : null;
        link.hidden = !target || target.hidden;
      }
    }
  }

  // ── Card rendering ─────────────────────────────────────────────────────
  function altFor(entry) {
    const sec = sectionById.get(entry.section);
    if (entry.section === 'web' || entry.section === 'app') {
      return `${entry.name_zh}（${entry.name}）参考页面截图，来源：${entry.company || entry.source_url || '官方页面'}`;
    }
    if (entry.section === 'palette') {
      return `${entry.name_zh} 色板：${(entry.palette || []).map((p) => `${p.role} ${p.hex}`).join('，')}`;
    }
    if (entry.section === 'type') {
      return `${entry.name_zh} 字体样张：标题 ${entry.display}，正文 ${entry.body}`;
    }
    if (entry.section === 'layout') {
      return `${entry.name_zh} 页面骨架示意：${entry.summary || ''}`;
    }
    return `${entry.name_zh} 参考封面：${entry.name}`;
  }
  function confidenceLabel(conf) {
    if (conf === 'high') return '高置信';
    if (conf === 'medium') return '中置信';
    if (conf === 'low') return '低置信';
    return conf || '未标';
  }
  function sourceLabel(entry) {
    const sec = sectionById.get(entry.section);
    if (entry.section === 'web' || entry.section === 'app') return entry.company || '官方页面';
    if (entry.section === 'reference') return entry.author || 'Reference';
    if (entry.source_url) {
      try { return new URL(entry.source_url).hostname.replace(/^www\./, ''); } catch {}
    }
    return sec ? sec.label : '';
  }
  function cardDifference(entry) {
    const raw = (entry.section === 'web' || entry.section === 'app')
      ? ((entry.signatures && entry.signatures[0]) || entry.summary || '')
      : (entry.summary || '');
    const first = String(raw).split(/[。；]/)[0].trim();
    return first.length > 46 ? `${first.slice(0, 45)}…` : first;
  }

  // Capability is derived from the scene registry (the scene must also expose
  // real editable slots), never from a per-card hardcode. The usage mapping's
  // capability is only used when DesignStudio has not loaded.
  function capabilityOf(entry) {
    const studio = window.DesignStudio;
    if (studio && typeof studio.sceneKind === 'function') {
      const kind = studio.sceneKind(entry);
      const capabilities = kind && typeof studio.sceneCapabilities === 'function'
        ? studio.sceneCapabilities(entry)
        : [];
      if (kind && capabilities.includes('slots')) return '实景可操作';
      if (entry.section === 'web' || entry.section === 'app') return '组件样本';
      return '资料参考';
    }
    const mapped = USAGE_COPY[entry.id] && USAGE_COPY[entry.id].capability;
    if (mapped && CAPABILITY_META[mapped]) return mapped;
    return entry.section === 'web' || entry.section === 'app' ? '组件样本' : '资料参考';
  }

  function usageOf(entry) {
    const mapped = USAGE_COPY[entry.id];
    return mapped && mapped.usage ? mapped.usage : cardDifference(entry);
  }

  // Guard the hierarchy counts (4 / 37 / 37) against the QA copy mapping, so a
  // scene-registry regression cannot silently promote sample cards to live.
  function auditCapabilities() {
    const counts = { '实景可操作': 0, '组件样本': 0, '资料参考': 0 };
    const mismatches = [];
    for (const entry of entries) {
      const derived = capabilityOf(entry);
      counts[derived] = (counts[derived] || 0) + 1;
      const mapped = USAGE_COPY[entry.id] && USAGE_COPY[entry.id].capability;
      if (mapped && mapped !== derived) mismatches.push(entry.id);
    }
    const audit = {
      counts,
      mismatches,
      liveIds: entries.filter((entry) => capabilityOf(entry) === '实景可操作').map((entry) => entry.id),
    };
    window.__dmCapabilityAudit = audit;
    return audit;
  }

  function renderCard(entry) {
    const card = el('article', 'dm-card dm-card--v3');
    card.dataset.dmId = entry.id;
    card.dataset.dmSection = entry.section;
    card.id = `dm-card-${entry.id}`;
    card.setAttribute('aria-labelledby', `dm-title-${entry.id}`);

    const media = el('button', 'dm-card__media');
    media.type = 'button';
    media.dataset.dmDetail = entry.id;
    media.setAttribute('aria-label', `查看 ${entry.id} ${entry.name_zh} 的 Studio 与详情`);
    if (entry.images && entry.images.cover) {
      media.appendChild(img(entry.images.cover, altFor(entry), 'dm-card__img'));
    } else {
      const placeholder = el('span', 'dm-card__placeholder', '待补图');
      media.appendChild(placeholder);
    }
    media.appendChild(el('span', 'dm-card__chosen', '✓ 已选'));
    card.appendChild(media);

    const body = el('div', 'dm-card__body');
    const capability = capabilityOf(entry);
    const capabilityMeta = CAPABILITY_META[capability] || CAPABILITY_META['资料参考'];
    const meta = el('div', 'dm-card__meta');
    const cap = el('span', `dm-card__cap dm-card__cap--${capabilityMeta.key}`, capability);
    cap.dataset.dmCapability = capability;
    cap.title = capabilityMeta.hint;
    meta.appendChild(cap);
    body.appendChild(meta);
    const title = el('h3', 'ds-type-title-sm dm-card__title', entry.name_zh);
    title.id = `dm-title-${entry.id}`;
    body.appendChild(title);
    body.appendChild(el('p', 'ds-type-body-sm dm-card__difference', usageOf(entry)));
    const spacer = el('span', 'dm-card__spacer');
    spacer.setAttribute('aria-hidden', 'true');
    body.appendChild(spacer);
    const add = el('button', 'ds-btn ds-btn--secondary dm-card__add', '＋ 加入');
    add.type = 'button';
    add.dataset.dmAdd = entry.id;
    add.setAttribute('aria-pressed', 'false');
    add.setAttribute('aria-label', `加入 ${entry.name_zh} 到我的菜单`);
    body.appendChild(add);
    card.appendChild(body);
    return card;
  }

  // ── Library sections: markup (components) ──────────────────────────────
  function renderLibraryFamilyCard(family) {
    const card = el('article', 'dm-lib-card dm-lib-card--component');
    card.dataset.dmLibFamily = family.id;
    card.id = `dm-lib-family-${family.id}`;
    card.setAttribute('aria-labelledby', `dm-lib-family-title-${family.id}`);

    const head = el('div', 'dm-lib-card__head');
    const meta = el('p', 'dm-lib-card__meta');
    meta.append(el('span', 'dm-lib-card__atlas', family.atlas_id), el('span', 'dm-lib-card__latin', family.name));
    if (family.group) meta.append(el('span', 'dm-lib-card__group', family.group));
    head.append(meta);
    const title = el('h3', 'ds-type-title-sm', family.name_zh);
    title.id = `dm-lib-family-title-${family.id}`;
    head.append(title);
    head.append(el('p', 'ds-type-body-sm ds-muted dm-lib-card__summary', family.summary || ''));
    card.append(head);

    const stage = el('div', 'dm-lib-card__stage dm-lib-card__stage--component');
    const preview = el('div', 'dmp dm-lib__preview');
    preview.dataset.dmLibPreview = family.id;
    preview.setAttribute('inert', '');
    preview.setAttribute('aria-hidden', 'true');
    stage.append(preview);
    stage.tabIndex = 0;
    stage.setAttribute('role', 'group');
    stage.setAttribute('aria-label', `${family.name_zh} 组件预览，可滚动查看完整内容`);
    card.append(stage);

    const controls = el('div', 'dm-lib-card__controls');
    const field = el('div', 'dm-lib-field');
    const label = el('label', 'dm-lib-field__label', '款式');
    label.htmlFor = `dm-lib-variant-${family.id}`;
    const select = el('select', 'ds-select dm-lib__select');
    select.id = `dm-lib-variant-${family.id}`;
    select.dataset.dmLibVariant = family.id;
    select.setAttribute('aria-label', `${family.name_zh} 款式`);
    for (const variant of family.variants || []) {
      const option = el('option', '', variant.label);
      option.value = variant.id;
      if (variant.id === family.default_variant) option.selected = true;
      select.append(option);
    }
    field.append(label, select);
    controls.append(field);

    const actions = el('div', 'dm-lib-card__actions');
    const pick = el('button', 'ds-btn ds-btn--secondary dm-lib__pick', '点菜');
    pick.type = 'button';
    pick.dataset.dmLibPick = family.id;
    pick.setAttribute('aria-pressed', 'false');
    pick.setAttribute('aria-label', `点菜组件 ${family.name_zh}`);
    const sourceId = sourceEntryForFamily(family.id);
    const view = el('button', 'ds-btn ds-btn--ghost dm-lib__view', '在样板里看');
    view.type = 'button';
    if (sourceId) {
      view.dataset.dmOpenStudio = sourceId;
      view.dataset.dmOpenBlock = family.id;
      view.setAttribute('aria-label', `在 ${sourceId} 样板里看 ${family.name_zh}`);
    } else {
      view.disabled = true;
      view.setAttribute('aria-label', `${family.name_zh} 暂无样板`);
    }
    actions.append(pick, view);
    controls.append(actions);
    card.append(controls);
    return card;
  }

  function renderComponentLibrarySection() {
    const families = DATA.component_system.families || [];
    const variantTotal = families.reduce((n, family) => n + (family.variants || []).length, 0);
    const section = el('section', 'ds-section dm-section dm-lib-section');
    section.id = 'dm-sec-component';
    section.setAttribute('aria-labelledby', 'dm-sec-title-component');
    const container = el('div', 'ds-container');
    const head = el('div', 'dm-section__head');
    const titleRow = el('div', 'dm-section__title-row');
    const title = el('h2', 'ds-type-headline', '组件库');
    title.id = 'dm-sec-title-component';
    const picked = el('p', 'ds-type-caption dm-lib__picked');
    picked.dataset.dmLibPicked = 'component';
    picked.textContent = `已点 0 / ${MAX_COMPONENT_PICKS}`;
    titleRow.append(title, picked);
    head.append(titleRow);
    head.append(el('p', 'ds-type-body ds-prose ds-muted dm-section__desc',
      `${families.length} 个组件家族 · ${variantTotal} 款。每一张卡都是一个真实组件样本，预览框可滚动看全；换款只重画这一张卡，点菜后进入「我的菜单」，按 CP 号 : 款式 ID 写进提示词。最多点 ${MAX_COMPONENT_PICKS} 个。`));
    container.append(head);
    const grid = el('div', 'dm-lib__grid');
    grid.id = 'dm-lib-component-grid';
    for (const family of families) grid.append(renderLibraryFamilyCard(family));
    container.append(grid);
    section.append(container);
    return section;
  }

  // ── Library sections: markup (motion) ──────────────────────────────────
  function motionDemoMarkup(id) {
    const demo = (inner) => `<div class="dm-lib-mo__demo">${inner}</div>`;
    const tile = (text) => `<span class="dm-lib-mo__tile" data-dm-mo-target="${id}">${text}</span>`;
    if (id === 'MO-01') return demo(tile('<span class="dm-lib-mo__glyph" aria-hidden="true">↑</span>淡入上移'));
    if (id === 'MO-02') return demo(tile('<span class="dm-lib-mo__glyph" aria-hidden="true">◐</span>淡入'));
    if (id === 'MO-03') return demo(tile('缩放入场'));
    if (id === 'MO-04') return demo(tile('右侧滑入 <span aria-hidden="true">→</span>'));
    if (id === 'MO-05') return demo(`<div class="dm-lib-mo__list" data-dm-mo-target="MO-05">
      <span class="dm-lib-mo__row"><span class="dm-lib-mo__dot" aria-hidden="true"></span>先看主风格</span>
      <span class="dm-lib-mo__row"><span class="dm-lib-mo__dot" aria-hidden="true"></span>再定版式</span>
      <span class="dm-lib-mo__row"><span class="dm-lib-mo__dot" aria-hidden="true"></span>配好配色</span>
      <span class="dm-lib-mo__row"><span class="dm-lib-mo__dot" aria-hidden="true"></span>补齐细节</span>
    </div>`);
    if (id === 'MO-06') return demo(tile('按一下'));
    if (id === 'MO-07') return demo(tile('悬停浮起'));
    if (id === 'MO-08') return demo(`<span class="dm-lib-mo__toast" data-dm-mo-target="MO-08"><span class="dm-lib-mo__tick" aria-hidden="true">✓</span><span>已保存到草稿</span></span>`);
    if (id === 'MO-09') return demo(`<span class="dm-lib-mo__digit"><span class="dm-lib-mo__digit-track" data-dm-mo-target="MO-09"><span>38</span><span>39</span></span></span>`);
    if (id === 'MO-10') return demo(`<div class="dm-lib-mo__snap mo-snap-x">
      <span class="dm-lib-mo__snapitem" data-dm-mo-target="MO-10">01</span>
      <span class="dm-lib-mo__snapitem">02</span>
      <span class="dm-lib-mo__snapitem">03</span>
    </div>`);
    if (id === 'MO-11') return demo(tile('<span class="dm-lib-mo__handle" aria-hidden="true">⋮⋮</span>拖拽中的条目'));
    if (id === 'MO-12') return demo(`<span class="dm-lib-mo__pop"><span class="dm-lib-mo__popanchor">更多操作 <span aria-hidden="true">⌄</span></span><span class="dm-lib-mo__panel" data-dm-mo-target="MO-12"><b>编辑</b><span>复制链接</span><span>删除</span></span></span>`);
    if (id === 'MO-13') return demo(`<span class="dm-lib-mo__map" data-dm-mo-target="MO-13"><span class="dm-lib-mo__pin" aria-hidden="true">◎</span><span>定位回中</span></span>`);
    if (id === 'MO-14') return demo(`<span class="dm-lib-mo__otp"><span class="dm-lib-mo__cell">8</span><span class="dm-lib-mo__cell">8</span><span class="dm-lib-mo__cell">8</span><span class="dm-lib-mo__caret" data-dm-mo-target="MO-14"></span></span>`);
    if (id === 'MO-15') return demo(`<span class="dm-lib-mo__skeleton" data-dm-mo-target="MO-15"><span></span><span></span><span></span></span>`);
    if (id === 'MO-16') return demo(`<span class="dm-lib-mo__loader"><span class="dm-lib-mo__spinner" data-dm-mo-target="MO-16"></span><span>加载中</span></span>`);
    if (id === 'MO-17') return demo(`<span class="dm-lib-mo__still"><span class="dm-lib-mo__stillmark" aria-hidden="true">⊘</span><span>prefers-reduced-motion</span></span>`);
    return demo('');
  }

  function renderLibraryMotionCard(preset) {
    const card = el('article', 'dm-lib-card dm-lib-card--motion');
    card.dataset.dmLibMotion = preset.id;
    card.id = `dm-lib-motion-${preset.id}`;
    card.setAttribute('aria-labelledby', `dm-lib-motion-title-${preset.id}`);
    const head = el('div', 'dm-lib-card__head');
    const meta = el('p', 'dm-lib-card__meta');
    meta.append(el('span', 'dm-lib-card__atlas', preset.id), el('span', 'dm-lib-card__latin', preset.timing || '—'));
    head.append(meta);
    const title = el('h3', 'ds-type-title-sm', preset.name);
    title.id = `dm-lib-motion-title-${preset.id}`;
    head.append(title);
    card.append(head);

    const stage = el('div', 'dm-lib-card__stage dm-lib-mo__stage');
    stage.setAttribute('aria-hidden', 'true');
    stage.innerHTML = motionDemoMarkup(preset.id);
    card.append(stage);

    const facts = el('dl', 'dm-lib-mo__facts');
    for (const [key, value] of [['外观', preset.appearance], ['何时用', preset.whenToUse]]) {
      const row = el('div', 'dm-lib-mo__fact');
      row.append(el('dt', 'dm-lib-mo__factkey', key), el('dd', 'dm-lib-mo__facttext', value || ''));
      facts.append(row);
    }
    card.append(facts);

    const controls = el('div', 'dm-lib-card__controls');
    const actions = el('div', 'dm-lib-card__actions');
    const replay = el('button', 'ds-btn ds-btn--secondary dm-lib__replay', preset.id === 'MO-17' ? '查看规则' : '▶ 播放');
    replay.type = 'button';
    replay.dataset.dmLibMotionPlay = preset.id;
    replay.setAttribute('aria-label', preset.id === 'MO-17' ? '查看 MO-17 减弱动效的静态规则' : `播放 ${preset.id} ${preset.name}`);
    const pick = el('button', 'ds-btn ds-btn--secondary dm-lib__pick', '点菜');
    pick.type = 'button';
    pick.dataset.dmLibMotionPick = preset.id;
    pick.setAttribute('aria-pressed', 'false');
    pick.setAttribute('aria-label', `点菜动效 ${preset.id} ${preset.name}`);
    actions.append(replay, pick);
    controls.append(actions);
    const status = el('p', 'ds-type-caption dm-lib-mo__status');
    status.dataset.dmLibMotionStatus = preset.id;
    status.setAttribute('aria-live', 'polite');
    status.textContent = preset.id === 'MO-17'
      ? '静态规则：prefers-reduced-motion: reduce 时关闭动画与过渡。'
      : (studioPrefersReducedMotion() ? '系统已开启减弱动效：点「播放」只显示静态终态。' : '点「播放」，只在这一张卡上播放一次。');
    controls.append(status);
    card.append(controls);
    return card;
  }

  function renderMotionLibrarySection() {
    const section = el('section', 'ds-section dm-section dm-lib-section');
    section.id = 'dm-sec-motion';
    section.setAttribute('aria-labelledby', 'dm-sec-title-motion');
    const container = el('div', 'ds-container');
    const head = el('div', 'dm-section__head');
    const titleRow = el('div', 'dm-section__title-row');
    const title = el('h2', 'ds-type-headline', '动效库');
    title.id = 'dm-sec-title-motion';
    const picked = el('p', 'ds-type-caption dm-lib__picked');
    picked.dataset.dmLibPicked = 'motion';
    picked.textContent = `已点 0 / ${MAX_MOTION_PICKS}`;
    titleRow.append(title, picked);
    head.append(titleRow);
    head.append(el('p', 'ds-type-body ds-prose ds-muted dm-section__desc',
      `${motionPresets.length} 个命名动效。逐张点「播放 / 重播」看一次真实反馈；点菜只记成「动效库偏好」，不绑定对象，也不覆盖对象专用动效与强度。最多 ${MAX_MOTION_PICKS} 条。`));
    container.append(head);
    const grid = el('div', 'dm-lib__grid');
    grid.id = 'dm-lib-motion-grid';
    for (const preset of motionPresets) grid.append(renderLibraryMotionCard(preset));
    container.append(grid);
    section.append(container);
    return section;
  }

  function syncLibraryUi() {
    const comps = pickedComponents();
    const pickedFamilies = new Map();
    for (const item of comps) if (!pickedFamilies.has(item.family.id)) pickedFamilies.set(item.family.id, item);
    const motionPicked = new Set(state.motionPicks);
    for (const card of $$('[data-dm-lib-family]')) {
      const familyId = card.dataset.dmLibFamily;
      const family = familyOf(familyId);
      if (!family) continue;
      const picked = pickedFamilies.get(familyId) || null;
      const variantId = picked ? picked.variantId : libraryDisplayVariant(familyId);
      const select = card.querySelector('[data-dm-lib-variant]');
      if (select && variantId && [...select.options].some((option) => option.value === variantId) && select.value !== variantId) {
        select.value = variantId;
      }
      paintLibraryFamily(familyId, variantId);
      const pick = card.querySelector('[data-dm-lib-pick]');
      if (pick) {
        pick.setAttribute('aria-pressed', String(!!picked));
        pick.textContent = picked ? '已点菜' : '点菜';
        pick.setAttribute('aria-label', picked ? `从点菜移除组件 ${family.name_zh}` : `点菜组件 ${family.name_zh}`);
      }
      card.classList.toggle('is-picked', !!picked);
    }
    for (const card of $$('[data-dm-lib-motion]')) {
      const presetId = card.dataset.dmLibMotion;
      const preset = motionPresetOfId(presetId);
      if (!preset) continue;
      const picked = motionPicked.has(presetId);
      const pick = card.querySelector('[data-dm-lib-motion-pick]');
      if (pick) {
        pick.setAttribute('aria-pressed', String(picked));
        pick.textContent = picked ? '已点菜' : '点菜';
        pick.setAttribute('aria-label', picked ? `从动效偏好移除 ${preset.id} ${preset.name}` : `点菜动效 ${preset.id} ${preset.name}`);
      }
      card.classList.toggle('is-picked', picked);
    }
    for (const node of $$('[data-dm-lib-picked="component"]')) node.textContent = `已点 ${pickedFamilies.size} / ${MAX_COMPONENT_PICKS}`;
    for (const node of $$('[data-dm-lib-picked="motion"]')) node.textContent = `已点 ${state.motionPicks.length} / ${MAX_MOTION_PICKS}`;
  }

  function renderSections() {
    sectionsRoot.replaceChildren();
    let librariesInserted = false;
    DATA.sections.forEach((section) => {
      const items = sectionEntries.get(section.id) || [];
      if (!items.length) return;
      const sectionEl = el('section', 'ds-section dm-section');
      sectionEl.id = `dm-sec-${section.id}`;
      sectionEl.setAttribute('aria-labelledby', `dm-sec-title-${section.id}`);
      const container = el('div', 'ds-container');
      const head = el('div', 'dm-section__head');
      const titleRow = el('div', 'dm-section__title-row');
      const title = el('h2', 'ds-type-headline', section.label);
      title.id = `dm-sec-title-${section.id}`;
      titleRow.appendChild(title);
      head.appendChild(titleRow);
      head.appendChild(el('p', 'ds-type-body ds-prose ds-muted dm-section__desc', section.description || ''));
      let limit = `最多选 ${maxForSection(section.id)} 张。`;
      if (isPrimarySection(section.id)) limit = '主风格 1 个名额（官网与 App 共用）；点新的会替换旧的。';
      else if (section.id === 'layout') limit = '最多 2 张；第一张管整页，第二张管局部。';
      else if (section.id === 'palette') limit = '最多 1 套；会覆盖主风格的颜色。';
      else if (section.id === 'type') limit = '最多 1 组；会覆盖主风格的字体。';
      else if (section.id === 'reference') limit = '最多 3 条；只作方法，不改变视觉。';
      head.appendChild(el('p', 'ds-type-caption dm-section__limit', limit));
      const pending = items.filter((e) => !(e.images && e.images.cover));
      if (pending.length) {
        head.appendChild(el('p', 'ds-type-caption dm-section__pending', `${pending.length} 张截图暂缺（${pending.map((e) => e.id).join('、')}），已标为待补图；仍可参考文字、配色与提示词。`));
      }
      container.appendChild(head);

      const grid = el('div', 'dm-section__grid');
      grid.id = `dm-grid-${section.id}`;
      for (const entry of items) grid.appendChild(renderCard(entry));
      container.appendChild(grid);

      const more = el('button', 'ds-btn ds-btn--ghost dm-section__more');
      more.type = 'button';
      more.dataset.dmMore = section.id;
      more.setAttribute('aria-controls', `dm-grid-${section.id}`);
      more.setAttribute('aria-expanded', 'false');
      more.hidden = items.length <= (DEFAULT_VISIBLE);
      more.textContent = `展开其余 ${Math.max(0, items.length - (DEFAULT_VISIBLE))} 张`;
      container.appendChild(more);
      sectionEl.appendChild(container);
      sectionsRoot.appendChild(sectionEl);
      if (section.id === 'app') {
        sectionsRoot.appendChild(renderComponentLibrarySection());
        sectionsRoot.appendChild(renderMotionLibrarySection());
        librariesInserted = true;
      }
    });
    if (!librariesInserted) {
      const layout = document.getElementById('dm-sec-layout');
      const component = renderComponentLibrarySection();
      const motion = renderMotionLibrarySection();
      if (layout) {
        sectionsRoot.insertBefore(component, layout);
        sectionsRoot.insertBefore(motion, layout);
      } else {
        sectionsRoot.append(component, motion);
      }
    }
    syncLibraryUi();
  }

  function syncStickyOffset() {
    const wrap = document.querySelector('.dm-toolbar-wrap');
    if (!wrap) return;
    const offset = `${Math.ceil(wrap.getBoundingClientRect().height) + 16}px`;
    for (const target of $$('.dm-section, #dm-how')) target.style.scrollMarginTop = offset;
  }

  function renderJumps() {
    if (!jumps) return;
    jumps.replaceChildren();
    DATA.sections.forEach((section) => {
      const count = (sectionEntries.get(section.id) || []).length;
      const a = el('a', 'ds-chip-link');
      a.href = `#dm-sec-${section.id}`;
      a.append(document.createTextNode(section.label), el('span', 'ds-type-caption', String(count)));
      jumps.appendChild(a);
    });
  }

  function renderHeroSamples() {
    const host = $('#dm-hero-samples');
    if (!host) return;
    host.replaceChildren();
    const preferred = ['WEB-03', 'APP-02', 'PAL-05'].map((id) => byId.get(id)).filter((e) => e && e.images && e.images.cover);
    const fallback = entries.filter((e) => e.images && e.images.cover && (e.section === 'web' || e.section === 'app' || e.section === 'palette'));
    const chosen = preferred.length >= 2 ? preferred : fallback.slice(0, 3);
    for (const entry of chosen.slice(0, 3)) {
      host.appendChild(img(entry.images.cover, '', 'dm-hero__sample'));
    }
  }

  function renderResearch() {
    const findings = $('#dm-research-findings');
    const top = $('#dm-research-top');
    const research = DATA.skill_research;
    if (findings) {
      findings.replaceChildren();
      for (const finding of (research && research.findings) || []) findings.appendChild(el('li', '', finding));
    }
    if (top) {
      top.replaceChildren();
      (research && research.top) || [];
      for (let i = 0; i < ((research && research.top) || []).length; i++) {
        const item = research.top[i];
        const card = el('article', 'ds-card dm-research-card');
        const rank = el('p', 'ds-type-caption dm-research-card__rank', `${String(i + 1).padStart(2, '0')} · ${item.installs} installs`);
        card.appendChild(rank);
        const link = el('a', 'ds-type-title-sm', item.name);
        link.href = item.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        card.appendChild(link);
        card.appendChild(el('p', 'ds-type-caption dm-research-card__meta', item.repo));
        top.appendChild(card);
      }
    }
  }

  // ── Selection sync ─────────────────────────────────────────────────────
  function syncUi() {
    const count = selectedCount();
    const picked = pickedComponents();
    if (menuCounts) menuCounts.textContent = `已选 ${count} / ${maxTotal()} · 组件 ${picked.length} / ${MAX_COMPONENT_PICKS} · 动效 ${state.motionPicks.length} / ${MAX_MOTION_PICKS}`;
    const clearSelection = document.getElementById('dm-clear-selection');
    if (clearSelection) clearSelection.disabled = count === 0 && picked.length === 0 && state.motionPicks.length === 0 && !clearUndoSnapshot;
    if (headerCount) {
      const previous = headerCount.dataset.dmCount;
      headerCount.textContent = String(count);
      headerCount.dataset.dmCount = String(count);
      if (previous !== undefined && previous !== String(count) && !studioPrefersReducedMotion()) {
        headerCount.animate([
          { transform: 'scale(1)' },
          { transform: 'scale(1.18)' },
          { transform: 'scale(1)' },
        ], { duration: 200 * motionTimeScale(), easing: cssEasing('--ease-emphasized') });
      }
    }
    if (dockCount) dockCount.textContent = String(count);
    if (dockComponents) dockComponents.hidden = picked.length === 0;
    if (dockCompCount) dockCompCount.textContent = String(picked.length);
    if (dockMotion) dockMotion.hidden = state.motionPicks.length === 0;
    if (dockMotionCount) dockMotionCount.textContent = String(state.motionPicks.length);
    if (openMenuBtn) openMenuBtn.setAttribute('aria-label', `打开我的菜单，已选 ${count} 项，已点 ${picked.length} 个组件，${state.motionPicks.length} 个动效偏好`);
    if (dock) {
      const showDock = count > 0 || picked.length > 0 || state.motionPicks.length > 0;
      const wasHidden = dock.hidden;
      dock.hidden = !showDock;
      if (showDock && wasHidden && !studioPrefersReducedMotion()) {
        requestAnimationFrame(() => dock.animate([
          { opacity: 0, transform: 'translateY(var(--space-8))' },
          { opacity: 1, transform: 'translateY(var(--space-0))' },
        ], { duration: 300 * motionTimeScale(), easing: cssEasing('--ease-enter') }));
      }
    }
    if (document.body) document.body.classList.toggle('dm-has-dock', count > 0 || picked.length > 0 || state.motionPicks.length > 0);
    if (onlySelectedBtn) {
      onlySelectedBtn.hidden = count === 0 && picked.length === 0 && state.motionPicks.length === 0;
      onlySelectedBtn.setAttribute('aria-pressed', String(state.onlySelected));
    }
    if (onlySelectedCount) onlySelectedCount.textContent = String(count);
    if (count === 0 && picked.length === 0 && state.motionPicks.length === 0 && state.onlySelected) state.onlySelected = false;

    for (const add of $$('[data-dm-add]')) {
      const id = add.dataset.dmAdd;
      const entry = byId.get(id);
      const selected = isSelected(id);
      add.setAttribute('aria-pressed', String(selected));
      if (add === studioAdd) add.textContent = selected ? '✓ 已加入我的菜单' : '＋ 加入我的菜单';
      else add.textContent = selected ? '✓ 已选' : '＋ 加入';
      if (entry) add.setAttribute('aria-label', selected ? `从我的菜单移除 ${entry.name_zh}` : `加入 ${entry.name_zh} 到我的菜单`);
    }
    for (const card of $$('.dm-card')) {
      card.classList.toggle('is-selected', isSelected(card.dataset.dmId));
    }
    if (promptDialog && promptDialog.open) {
      renderMenuGroups();
      updatePrompt();
    }
    updateStudioPickState();
    syncContentUi();
    syncLibraryUi();
    applyFilters();
  }

  // ── Detail dialog ──────────────────────────────────────────────────────
  function addFact(host, key, value) {
    if (!value) return;
    const fact = el('div', 'dm-fact');
    fact.appendChild(el('span', 'ds-type-caption dm-fact__key', key));
    fact.appendChild(el('span', 'ds-type-body-sm dm-fact__value', value));
    host.appendChild(fact);
  }
  function addBulletSection(host, title, items) {
    if (!items || !items.length) return;
    const sec = el('section', 'dm-detail__section');
    sec.appendChild(el('h3', 'ds-type-title-sm', title));
    const ul = el('ul', 'dm-bullets');
    for (const item of items) ul.appendChild(el('li', '', item));
    sec.appendChild(ul);
    host.appendChild(sec);
  }
  function addImageFigure(host, src, alt, caption) {
    if (!src) return;
    const fig = el('figure', 'dm-detail__media');
    const frame = el('div', 'dm-detail__image');
    frame.appendChild(img(src, alt, ''));
    fig.appendChild(frame);
    if (caption) fig.appendChild(el('figcaption', 'ds-type-caption', caption));
    host.appendChild(fig);
  }
  function buildDetail(entry) {
    detailBody.replaceChildren();
    const section = sectionById.get(entry.section);
    detailTitle.textContent = `${entry.name_zh}`;
    detailEyebrow.textContent = `${entry.id} · ${section ? section.label : entry.section} · ${sourceLabel(entry)}`;

    const mediaGrid = el('div', 'dm-detail__media-grid');
    addImageFigure(mediaGrid, entry.images && entry.images.cover, altFor(entry), entry.section === 'web' || entry.section === 'app' ? '桌面首屏参考' : '预览');
    if (entry.images && entry.images.mobile) addImageFigure(mediaGrid, entry.images.mobile, `${entry.name_zh} 移动端首屏参考`, '移动端首屏参考');
    if (mediaGrid.children.length) detailBody.appendChild(mediaGrid);

    if (entry.prompt) {
      const promptBlock = el('div', 'dm-detail__prompt');
      promptBlock.appendChild(el('p', 'ds-type-caption ds-mb-8', '可直接粘贴给 AI'));
      promptBlock.appendChild(el('p', 'ds-type-body', entry.prompt));
      detailBody.appendChild(promptBlock);
    }

    const actions = el('div', 'dm-detail__actions');
    const copy = el('button', 'ds-btn ds-btn--ghost', '复制这张卡的提示词');
    copy.type = 'button';
    copy.dataset.dmCopyCard = entry.id;
    actions.appendChild(copy);
    const copyNote = el('span', 'ds-type-caption', '');
    copyNote.dataset.dmDetailCopyStatus = '';
    actions.appendChild(copyNote);
    detailBody.appendChild(actions);

    const facts = el('div', 'dm-detail__facts');
    if (entry.section === 'web' || entry.section === 'app') {
      addFact(facts, 'Display', entry.type?.display);
      addFact(facts, 'Body', entry.type?.body);
      addFact(facts, '字阶', entry.type?.scale_note);
      addFact(facts, '构图', entry.layout);
      addFact(facts, '动效气质', entry.motion);
    } else if (entry.section === 'layout') {
      addFact(facts, '骨架', entry.layout);
      addFact(facts, '响应式', entry.responsive_rule);
      addFact(facts, '映射', entry.system_ref);
    } else if (entry.section === 'palette') {
      addFact(facts, '来源', sourceLabel(entry));
    } else if (entry.section === 'type') {
      addFact(facts, 'Display', entry.display);
      addFact(facts, 'Body', entry.body);
      addFact(facts, '字阶', entry.scale_note);
      addFact(facts, '回退', entry.fallback);
    } else if (entry.section === 'reference') {
      addFact(facts, '作者', entry.author);
      addFact(facts, '类型', entry.category);
      addFact(facts, '方法', entry.takeaway);
    }
    addFact(facts, '置信度', confidenceLabel(entry.confidence));
    if (facts.children.length) detailBody.appendChild(facts);
    if (entry.notes) detailBody.appendChild(el('p', 'ds-type-caption dm-detail__note', `采集备注：${entry.notes}`));

    if (entry.palette && entry.palette.length) {
      const sec = el('section', 'dm-detail__section');
      sec.appendChild(el('h3', 'ds-type-title-sm', '配色角色'));
      const ul = el('ul', 'dm-bullets');
      for (const p of entry.palette) ul.appendChild(el('li', '', `${p.role} · ${p.label || ''} · ${p.hex}`));
      sec.appendChild(ul);
      detailBody.appendChild(sec);
    }
    if (entry.images && entry.images.strip) {
      const strip = el('img', 'dm-card__strip');
      strip.src = entry.images.strip;
      strip.alt = `${entry.name_zh} 配色条`;
      detailBody.appendChild(strip);
    }
    addBulletSection(detailBody, '签名手法', entry.signatures);
    addBulletSection(detailBody, '适合用在', entry.when_to_use);
    addBulletSection(detailBody, '什么时候不要用', entry.avoid);

    if (entry.source_url) {
      const p = el('p', 'ds-type-body-sm dm-detail__source');
      p.append(document.createTextNode('来源：'));
      const a = el('a', '', '打开原页面 ↗');
      a.href = entry.source_url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      p.appendChild(a);
      detailBody.appendChild(p);
    }
    if (entry.source_credit) detailBody.appendChild(el('p', 'ds-type-caption', entry.source_credit));
  }

  function openDetail(id, trigger) {
    const entry = byId.get(id);
    if (!entry) return;
    lastDetailTrigger = trigger || null;
    const triggerBlock = trigger && trigger.dataset ? trigger.dataset.dmOpenBlock : '';
    const wasOpen = detailDialog.open;
    buildStudio(entry);
    syncUi();
    if (promptDialog && promptDialog.open && trigger && !trigger.isConnected) {
      const base = `[data-dm-open-studio="${id}"]`;
      const fresh = promptDialog.querySelector(triggerBlock ? `${base}[data-dm-open-block="${triggerBlock}"]` : base);
      if (fresh) lastDetailTrigger = fresh;
    }
    if (!wasOpen) {
      detailDialog.showModal();
      document.body.classList.add('dm-modal-open');
      animateStudioOpen(trigger);
    }
    if (studioViewport) studioViewport.scrollTop = 0;
    requestAnimationFrame(() => {
      positionStudioTabIndicator(false);
      if (studioInspectMode) neutralizePreviewFocus(previewHost);
      syncMotionUI();
    });
  }

  function studioPrefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function cssEasing(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || 'ease';
  }

  // A quiet arrival for the prompt recap and its copied result. No layout
  // movement beyond a token-sized rise, no loop, and nothing at all when the
  // system asks for reduced motion.
  function quietReveal(node, options = {}) {
    if (!node || studioPrefersReducedMotion()) return null;
    const style = getComputedStyle(document.documentElement);
    const duration = Math.max(1, (parseFloat(style.getPropertyValue(options.duration || '--duration-standard')) || 200) * motionTimeScale());
    const fromOpacity = typeof options.opacity === 'number' ? options.opacity : 0.55;
    const keyframes = options.rise === false
      ? [{ opacity: fromOpacity }, { opacity: 1 }]
      : [{ opacity: fromOpacity, transform: 'translateY(var(--space-4))' }, { opacity: 1, transform: 'translateY(var(--space-0))' }];
    return node.animate(keyframes, { duration, easing: cssEasing(options.easing || '--ease-enter') });
  }

  function animateStudioOpen(trigger) {
    if (!detailDialog || studioPrefersReducedMotion()) return;
    const shell = detailDialog.querySelector('.dm-studio__shell');
    if (!shell || !trigger || !trigger.getBoundingClientRect) return;
    const from = trigger.getBoundingClientRect();
    const to = shell.getBoundingClientRect();
    if (!from.width || !from.height || !to.width || !to.height) return;
    const cx = from.left + from.width / 2;
    const cy = from.top + from.height / 2;
    const tx = to.left + to.width / 2;
    const ty = to.top + to.height / 2;
    const sx = from.width / to.width;
    const sy = from.height / to.height;
    const dx = cx - tx;
    const dy = cy - ty;
    const style = getComputedStyle(document.documentElement);
    const duration = (parseFloat(style.getPropertyValue('--duration-slow')) || 500) * motionTimeScale();
    const easing = style.getPropertyValue('--ease-standard').trim() || 'ease';
    const opening = shell.animate([
      { transformOrigin: 'center', transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`, opacity: 0.72 },
      { transformOrigin: 'center', transform: 'translate(0, 0) scale(1, 1)', opacity: 1 },
    ], { duration, easing });
    // The whole shell is scaled while it opens; if inspection was requested
    // from a search hit during the intro, re-check once the transform settles.
    if (opening && opening.finished) {
      opening.finished.then(() => {
        if (studioInspectMode) scheduleStudioReveal();
      }).catch(() => {});
    }
  }

  function requestCloseDialog(dialog) {
    if (!dialog || !dialog.open || dialog.dataset.closing) return;
    const target = dialog === detailDialog
      ? dialog.querySelector('.dm-studio__shell')
      : dialog.querySelector('.dm-dialog__panel');
    if (!target || studioPrefersReducedMotion() || typeof target.animate !== 'function') {
      dialog.close();
      return;
    }
    dialog.dataset.closing = '';
    target.inert = true;
    const style = getComputedStyle(document.documentElement);
    const duration = (parseFloat(style.getPropertyValue('--duration-fast')) || 150) * motionTimeScale();
    const easing = style.getPropertyValue('--ease-exit').trim() || 'ease-in';
    const animation = target.animate([
      { opacity: 1, transform: 'translateY(var(--space-0))' },
      { opacity: 0, transform: 'translateY(var(--space-4))' },
    ], { duration, easing, fill: 'forwards' });
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      try { animation.cancel(); } catch {}
      dialog.removeAttribute('data-closing');
      target.inert = false;
      if (dialog.open) dialog.close();
    };
    animation.finished.then(finish, finish);
    window.setTimeout(finish, duration + 120);
  }

  function fadeFilteredOriginCard(originId) {
    if (studioPrefersReducedMotion() || !originId) return false;
    const card = document.getElementById(`dm-card-${originId}`);
    if (!card || !card.hidden) return false;
    const style = getComputedStyle(document.documentElement);
    const duration = (parseFloat(style.getPropertyValue('--duration-fast')) || 150) * motionTimeScale();
    const easing = style.getPropertyValue('--ease-exit').trim() || 'ease-in';
    const section = card.closest('[id^="dm-sec-"]');
    if (section) section.hidden = false;
    card.hidden = false;
    card.classList.add('dm-card--filtered-origin');
    card.dataset.dmOriginFade = 'running';
    let finished = false;
    const animation = card.animate([
      { opacity: 1, transform: 'translateY(var(--space-0))' },
      { opacity: 0, transform: 'translateY(var(--space-4))' },
    ], { duration, easing });
    const finish = () => {
      if (finished) return;
      finished = true;
      try { animation.cancel(); } catch {}
      delete card.dataset.dmOriginFade;
      card.classList.remove('dm-card--filtered-origin');
      applyFilters();
    };
    animation.finished.then(finish, finish);
    window.setTimeout(finish, duration + 120);
    return true;
  }

  // ── Studio: live preview, component picker and enlarged details ────────
  function renderStudioShots(entry) {
    if (!shotsHost) return;
    shotsHost.replaceChildren();
    const addShot = (src, alt, caption) => {
      if (!src) return;
      const fig = el('figure', 'dm-studio__shot');
      const frame = el('div', 'dm-studio__shot-img');
      frame.appendChild(img(src, alt, ''));
      fig.appendChild(frame);
      fig.appendChild(el('figcaption', 'ds-type-caption', caption));
      shotsHost.appendChild(fig);
    };
    addShot(entry.images && entry.images.cover, altFor(entry), '参考原图 · 主画面');
    if (entry.images && entry.images.mobile) addShot(entry.images.mobile, `${entry.name_zh} 移动端参考`, '参考原图 · 移动端');

    const source = el('div', 'dm-studio__source-box');
    const note = el('p', 'ds-type-caption', '原图来自公开页面 / 官方商店截图，版权归原作者；仅作设计研究参考，不是可复用素材。');
    source.appendChild(note);
    if (entry.source_url) {
      const line = el('p', 'ds-type-caption');
      const link = el('a', '', '打开原页面 ↗');
      link.href = entry.source_url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      line.appendChild(link);
      line.appendChild(document.createTextNode(` · 采集置信度：${confidenceLabel(entry.confidence)}`));
      source.appendChild(line);
    } else {
      source.appendChild(el('p', 'ds-type-caption', `原创归纳 / 采样 · 置信度：${confidenceLabel(entry.confidence)}`));
    }
    shotsHost.appendChild(source);
  }

  // ── Quick detail rail: WEB-01 · below.carousel ────────────────────────
  const QUICK_CAROUSEL_IDS = ['peek', 'stack', 'thumbs'];

  function quickCarouselLabel(variantId) {
    const family = familyOf('carousel');
    const meta = family ? dm2VariantMeta(family, variantId) : null;
    return meta && meta.label ? meta.label : variantId;
  }

  function quickPreviewCarousel() {
    const root = previewHost && previewHost.querySelector('[data-dmp-carousel]');
    if (!root) return null;
    const id = root.dataset.dmpCarouselCurrent || '';
    const itemIds = [];
    for (const node of root.querySelectorAll('[data-dmp-carousel-item]')) {
      const itemId = node.dataset.dmpCarouselItem;
      if (itemId && !itemIds.includes(itemId)) itemIds.push(itemId);
    }
    const itemNode = id ? root.querySelector(`[data-dmp-carousel-item="${CSS.escape(id)}"]`) : null;
    const titleNode = itemNode ? itemNode.querySelector('h3') : null;
    return {
      id,
      index: itemIds.indexOf(id) + 1,
      total: Number(root.dataset.dmpCarouselCount || itemIds.length || 0) || itemIds.length,
      title: titleNode ? titleNode.textContent.trim() : '',
    };
  }

  function quickCarouselMomentText(moment) {
    if (!moment || !moment.index) return '';
    return moment.title ? `第 ${moment.index} 张「${moment.title}」` : `第 ${moment.index} 张`;
  }

  function setQuickFeedback(message) {
    if (quickStatus) quickStatus.textContent = message || '';
    if (studioLive && message) studioLive.textContent = message;
  }

  function quickOriginalActive() {
    return quickOriginalHeld || quickOriginalSticky;
  }

  function syncQuickOriginalUI() {
    const active = quickOriginalActive();
    for (const hold of $$('[data-dm-original-hold]')) hold.setAttribute('aria-pressed', String(active));
    for (const toggle of $$('[data-dm-original-toggle]')) {
      toggle.setAttribute('aria-pressed', String(quickOriginalSticky));
      toggle.textContent = quickOriginalSticky ? '回到改动后' : '点一下看原版';
    }
    for (const state of $$('[data-dm-original-state]')) state.hidden = !active;
  }

  function syncQuickRail() {
    if (!quickRail || quickRail.hidden || !quickBody || activeStudioEntry !== 'WEB-01') return;
    const activeVariant = getDisplaySlotVariant('WEB-01', 'carousel', 'below.carousel');
    for (const button of $$('[data-dm-quick-carousel]', quickBody)) {
      button.setAttribute('aria-pressed', String(button.dataset.dmQuickCarousel === activeVariant));
    }
    const componentOn = isComponentPicked('WEB-01', 'carousel', 'below.carousel');
    const pageOn = isSelected('WEB-01');
    for (const button of $$('[data-dm-quick-scope]', quickBody)) {
      const on = button.dataset.dmQuickScope === 'component' ? componentOn : pageOn;
      button.setAttribute('aria-pressed', String(on));
      if (button.dataset.dmQuickScope === 'component') button.textContent = on ? '✓ 只借这个组件' : '只借这个组件';
      else button.textContent = on ? '✓ 沿用这套风格' : '沿用这套风格';
    }
    const hasOverride = quickHasLocalOverride();
    const hint = quickBody.querySelector('#dm-quick-orig-hint');
    for (const hold of $$('[data-dm-original-hold]')) hold.disabled = !hasOverride;
    for (const toggle of $$('[data-dm-original-toggle]')) toggle.disabled = !hasOverride;
    if (hint) hint.textContent = hasOverride
      ? '按住按钮对照改动前的主风格；松开（或按 Esc）就回来。'
      : '先用上面的三种小样改一处，再按住对照改动前的主风格。';
    if (!hasOverride && quickOriginalActive()) {
      quickOriginalHeld = false;
      quickOriginalSticky = false;
      if (previewHost && previewHost.dataset.dmOriginalView === 'true') renderQuickOriginalPreview(false);
    }
    syncQuickOriginalUI();
  }

  function quickCarouselAvailable() {
    if (!window.DesignMenuDM2 || !window.DesignMenuDM2.listSlots) return true;
    return window.DesignMenuDM2.listSlots('WEB-01', state.selection.layout, { menu: DATA })
      .some((slot) => slot.id === 'below.carousel' && slot.family === 'carousel');
  }

  function renderQuickRail(entry) {
    if (!quickRail || !quickBody) return;
    const show = !!entry && entry.id === 'WEB-01' && quickCarouselAvailable();
    quickRail.hidden = !show;
    if (!show) {
      quickBody.replaceChildren();
      quickStatus.textContent = '';
      return;
    }
    const family = familyOf('carousel');
    if (!family || !window.DesignStudio || !window.DesignStudio.renderFamilyMarkup) {
      quickRail.hidden = true;
      return;
    }
    const samples = QUICK_CAROUSEL_IDS.map((id) => {
      const meta = dm2VariantMeta(family, id);
      const label = meta ? meta.label : id;
      return `<button class="dm-quick__pick" type="button" data-dm-quick-carousel="${escHtml(id)}" aria-pressed="false">
        <span class="dm-quick__sample" aria-hidden="true"><span class="dmp dm-quick__sample-page">${window.DesignStudio.renderFamilyMarkup(family, id)}</span></span>
        <span class="dm-quick__picklabel">${escHtml(label)}</span>
      </button>`;
    }).join('');
    quickBody.innerHTML = `
      <div class="dm-quick__labelrow">
        <span class="dm-quick__label" id="dm-quick-carousel-label">下面这张轮播</span>
        <span class="dm-quick__code">${escHtml(entry.id)} · below.carousel · ${escHtml(family.atlas_id)}</span>
      </div>
      <div class="dm-quick__picks" role="group" aria-labelledby="dm-quick-carousel-label">${samples}</div>
      <div class="dm-quick__scope">
        <p class="ds-type-caption dm-quick__scope-hint">「只借这个组件」只把下面这张轮播带进菜单，不换整页风格；「沿用这套风格」才把整张卡设为主风格。</p>
        <div class="dm-quick__scope-actions">
          <button class="ds-btn ds-btn--secondary" type="button" data-dm-quick-scope="component" aria-pressed="false">只借这个组件</button>
          <button class="ds-btn ds-btn--secondary" type="button" data-dm-quick-scope="page" aria-pressed="false">沿用这套风格</button>
        </div>
      </div>
      <div class="dm-quick__original">
        <div class="dm-quick__originalrow">
          <button class="ds-btn ds-btn--secondary dm-quick__hold" type="button" id="dm-quick-original" data-dm-original-hold aria-pressed="false" disabled>按住看原版</button>
          <button class="ds-btn ds-btn--ghost" type="button" id="dm-quick-original-toggle" data-dm-original-toggle aria-pressed="false" disabled>点一下看原版</button>
        </div>
        <p class="ds-type-caption dm-quick__orig-hint" id="dm-quick-orig-hint">先用上面的三种小样改一处，再按住对照改动前的主风格。</p>
        <p class="ds-type-caption dm-quick__original-state" id="dm-quick-original-state" data-dm-original-state hidden>正在看原版 · 松开或按 Esc 回到当前</p>
      </div>`;
    const theme = window.DesignStudio.theme ? window.DesignStudio.theme(entry) : null;
    for (const node of quickBody.querySelectorAll('.dm-quick__sample-page')) {
      if (theme) {
        for (const [key, themeKey] of Object.entries(INSPECT_COLOR_VARS)) {
          if (theme[themeKey]) node.style.setProperty(`--dmp-${key}`, theme[themeKey]);
        }
      }
      if (window.DesignStudio.applyThemeLayer) {
        window.DesignStudio.applyThemeLayer(node, {
          paletteEntry: state.selection.palette ? byId.get(state.selection.palette) : null,
          typeEntry: state.selection.type ? byId.get(state.selection.type) : null,
        });
      }
    }
    quickStatus.textContent = '';
    syncQuickRail();
  }

  function quickDefaultSlotVariant(entryId, familyId, slotId) {
    const family = familyOf(familyId);
    if (!family) return null;
    let meta = null;
    if (window.DesignMenuDM2 && window.DesignMenuDM2.listSlots) {
      meta = window.DesignMenuDM2.listSlots(entryId, state.selection.layout, { menu: DATA }).find((slot) => slot.id === slotId) || null;
    }
    if (!meta) meta = entrySlotMeta(entryId, slotId);
    const def = meta && meta.default && isKnownVariant(family, meta.default) ? meta.default : family.default_variant;
    return isKnownVariant(family, def) ? def : family.default_variant;
  }

  function quickHasLocalOverride() {
    if (!activeStudioEntry) return false;
    const entry = byId.get(activeStudioEntry);
    if (!entry) return false;
    const slots = window.DesignMenuDM2 && window.DesignMenuDM2.listSlots
      ? window.DesignMenuDM2.listSlots(activeStudioEntry, state.selection.layout, { menu: DATA })
      : (entry.slots || []);
    for (const slot of slots) {
      const family = familyOf(slot.family);
      if (!family) continue;
      const effective = getSlotVariant(activeStudioEntry, slot.family, slot.id);
      const def = slot.default && isKnownVariant(family, slot.default) ? slot.default : family.default_variant;
      if (effective && effective !== def) return true;
    }
    return false;
  }

  function renderQuickOriginalPreview(on) {
    if (!activeStudioEntry || !previewHost) return;
    const entry = byId.get(activeStudioEntry);
    if (!entry) return;
    const top = studioViewport ? studioViewport.scrollTop : 0;
    settlePreviewSwaps();
    const node = buildStudioPreview(entry, !!on);
    const oldRoot = previewHost.querySelector('.dmp');
    let partial = false;
    if (oldRoot && node && !studioPrefersReducedMotion()) {
      const oldBlocks = new Map();
      for (const block of oldRoot.querySelectorAll('[data-dmp-slot]')) oldBlocks.set(block.dataset.dmpSlot, block);
      const nextBlocks = [...node.querySelectorAll('[data-dmp-slot]')];
      // Same scene, same slots: only the blocks whose variant actually changed
      // cross-fade. The page around them (and the viewport scroll) stays put.
      if (oldBlocks.size && oldBlocks.size === nextBlocks.length && nextBlocks.every((block) => oldBlocks.has(block.dataset.dmpSlot))) {
        for (const nextBlock of nextBlocks) {
          const oldBlock = oldBlocks.get(nextBlock.dataset.dmpSlot);
          if (oldBlock.dataset.dmpVariant === nextBlock.dataset.dmpVariant) continue;
          const oldHeight = oldBlock.getBoundingClientRect().height;
          oldBlock.replaceWith(nextBlock);
          animatePreviewBlockSwap(oldBlock, nextBlock, oldHeight);
        }
        for (const [key, value] of Object.entries(node.dataset)) oldRoot.dataset[key] = value;
        partial = true;
      }
    }
    if (!partial) previewHost.replaceChildren(node);
    if (on) previewHost.dataset.dmOriginalView = 'true';
    else delete previewHost.dataset.dmOriginalView;
    applyPreviewViewMode();
    applyTuningToPreview();
    if (activeStudioFamily) markStudioBlock(activeStudioFamily, false, activeStudioSlot);
    if (on) previewHost.setAttribute('inert', '');
    else previewHost.removeAttribute('inert');
    if (studioViewport) studioViewport.scrollTop = top;
  }

  function startQuickOriginal(kind) {
    if (!activeStudioEntry || !previewHost || !quickHasLocalOverride()) return;
    if (kind === 'sticky') {
      if (quickOriginalSticky) {
        endQuickOriginal();
        return;
      }
      quickOriginalSticky = true;
    } else {
      quickOriginalHeld = true;
    }
    if (previewHost.dataset.dmOriginalView !== 'true') renderQuickOriginalPreview(true);
    syncQuickOriginalUI();
    if (studioLive) studioLive.textContent = '正在看原版：改动前的主风格。松开（或按 Esc）回到当前。';
  }

  function releaseQuickOriginalHold() {
    if (!quickOriginalHeld) return;
    quickOriginalHeld = false;
    if (!quickOriginalSticky) {
      if (previewHost && previewHost.dataset.dmOriginalView === 'true') renderQuickOriginalPreview(false);
      if (studioLive) studioLive.textContent = '已回到当前改动。';
    }
    syncQuickOriginalUI();
  }

  function endQuickOriginal(options = {}) {
    if (!quickOriginalHeld && !quickOriginalSticky) return;
    quickOriginalHeld = false;
    quickOriginalSticky = false;
    quickOriginalPointerId = null;
    if (previewHost && previewHost.dataset.dmOriginalView === 'true') renderQuickOriginalPreview(false);
    syncQuickOriginalUI();
    if (studioLive && !options.silent) studioLive.textContent = '已回到当前改动。';
  }

  function toggleQuickOriginalSticky() {
    if (!quickHasLocalOverride()) return;
    if (quickOriginalSticky) {
      quickOriginalSticky = false;
      if (!quickOriginalHeld && previewHost && previewHost.dataset.dmOriginalView === 'true') renderQuickOriginalPreview(false);
      syncQuickOriginalUI();
      if (studioLive) studioLive.textContent = '已回到当前改动。';
      return;
    }
    quickOriginalSticky = true;
    if (!quickOriginalHeld && previewHost && previewHost.dataset.dmOriginalView !== 'true') renderQuickOriginalPreview(true);
    syncQuickOriginalUI();
    if (studioLive) studioLive.textContent = '正在看原版：改动前的主风格。再点一下或按 Esc 回到当前。';
  }

  function chooseQuickCarousel(variantId) {
    if (activeStudioEntry !== 'WEB-01') return;
    const family = familyOf('carousel');
    if (!family || !isKnownVariant(family, variantId)) return;
    if (quickOriginalActive()) endQuickOriginal({ silent: true });
    const label = quickCarouselLabel(variantId);
    const current = getDisplaySlotVariant(activeStudioEntry, 'carousel', 'below.carousel');
    const before = quickPreviewCarousel();
    if (current === variantId) {
      setQuickFeedback(`下面轮播已经是「${label}」，${quickCarouselMomentText(before) || '当前项'}保持不变。`);
      syncQuickRail();
      return;
    }
    selectStudioBlock('carousel', { slot: 'below.carousel', silent: true, revealInspector: false });
    setComponentVariant(activeStudioEntry, 'carousel', variantId, 'below.carousel');
    const after = quickPreviewCarousel();
    syncQuickRail();
    setQuickFeedback(after && before && after.id && after.id === before.id
      ? `已换为「${label}」；${quickCarouselMomentText(after)}保持不变。`
      : `已换为「${label}」；${quickCarouselMomentText(after) || '当前项'}。`);
  }

  function chooseQuickScope(scope) {
    if (activeStudioEntry !== 'WEB-01') return;
    if (scope === 'component') {
      const key = componentKey('WEB-01', 'carousel');
      const inCart = state.componentCart.includes(key);
      const stored = state.componentCartSlots[key] || null;
      if (!inCart) {
        if (state.componentCart.length >= MAX_COMPONENT_PICKS) {
          setQuickFeedback(`组件最多点 ${MAX_COMPONENT_PICKS} 个，请先移除一个。`);
          return;
        }
        toggleComponentPick('WEB-01', 'carousel', 'below.carousel');
      } else if (stored !== 'below.carousel') {
        if (stored) {
          toggleComponentPick('WEB-01', 'carousel', 'below.carousel');
        } else {
          state.componentCartSlots[key] = 'below.carousel';
          saveComponentState();
          syncUi();
        }
      } else {
        setQuickFeedback('已经只借了这个轮播组件，没有换整页风格。');
        syncQuickRail();
        return;
      }
      syncQuickRail();
      if (isComponentPicked('WEB-01', 'carousel', 'below.carousel')) {
        setQuickFeedback('已只借这个组件：轮播加进菜单，整页风格没有换。');
      }
      return;
    }
    if (isSelected('WEB-01')) {
      setQuickFeedback('已经在沿用这套风格：整张卡是主风格，其他项继承。');
      syncQuickRail();
      return;
    }
    const previous = state.selection.primary;
    addOrToggle('WEB-01');
    syncQuickRail();
    if (state.selection.primary === 'WEB-01') {
      setQuickFeedback(previous && previous !== 'WEB-01'
        ? '已把主风格换成「苹果居中舞台」：沿用这套风格，其他项继承。'
        : '已沿用这套风格：整张卡设为主风格，其他项继承。');
    }
  }

  function markStudioBlock(familyId, scroll, slotId) {
    if (!previewHost) return;
    for (const block of $$('[data-dmp-family]', previewHost)) {
      const on = block.dataset.dmpFamily === familyId && (!slotId || block.dataset.dmpSlot === slotId);
      block.classList.toggle('is-dmp-active', on);
      const inspect = block.querySelector('.dmp-block__inspect');
      if (inspect) inspect.setAttribute('aria-pressed', String(on));
    }
    if (scroll) scheduleStudioReveal({ center: true });
  }

  // ── Inspect reveal: keep the checked object inside the studio scroller ──
  // Only explicit transitions (inspect on, select, variant, sheet change,
  // resize, keyboard, rotation) ask for a reveal. Nothing watches scroll, so
  // once the reader scrolls away the stage stays where they put it.
  function studioVisibleBand() {
    if (!studioViewport) return null;
    const box = studioViewport.getBoundingClientRect();
    if (box.width < 1 || box.height < 1) return null;
    const style = getComputedStyle(studioViewport);
    const px = (value) => parseFloat(value) || 0;
    let top = box.top + px(style.paddingTop);
    let bottom = box.bottom - px(style.paddingBottom);
    const vv = window.visualViewport;
    // Keyboard / browser chrome shrink the *visual* viewport without changing
    // the layout box; honour that when we can compare like with like.
    if (vv && Math.abs(vv.width - window.innerWidth) < 2) {
      top = Math.max(top, vv.offsetTop);
      bottom = Math.min(bottom, vv.offsetTop + vv.height);
    }
    if (bottom - top < 1) return null;
    return {
      top,
      bottom,
      // scroll-padding is the comfortable reveal margin; it is only usable
      // when the target still fits (rotated phones can make the stage tiny).
      softTop: top + px(style.scrollPaddingTop),
      softBottom: bottom - px(style.scrollPaddingBottom),
    };
  }

  function revealStudioSelection(options = {}) {
    if (!studioInspectMode || !studioViewport || !previewHost) return;
    if (!detailDialog || !detailDialog.open) return;
    if (!activeStudioFamily) return;
    let block = null;
    for (const candidate of $$('[data-dmp-family]', previewHost)) {
      if (candidate.dataset.dmpFamily !== activeStudioFamily) continue;
      if (activeStudioSlot && candidate.dataset.dmpSlot !== activeStudioSlot) continue;
      block = candidate;
    }
    if (!block) return;
    const band = studioVisibleBand();
    if (!band) return;
    const bandHeight = band.bottom - band.top;
    // Variant switches play a 4px entrance translate on the block; measure the
    // settled layout box so the animation does not induce an extra nudge.
    let settledOffsetY = 0;
    const transform = getComputedStyle(block).transform;
    if (transform && transform !== 'none') {
      try { settledOffsetY = new DOMMatrixReadOnly(transform).m42; } catch {}
    }
    const rectOf = (node) => {
      const rect = node.getBoundingClientRect();
      return { top: rect.top - settledOffsetY, bottom: rect.bottom - settledOffsetY, width: rect.width, height: rect.height };
    };
    const blockRect = rectOf(block);
    if (!blockRect.width && !blockRect.height) return;

    const softFits = blockRect.height <= band.softBottom - band.softTop;
    const edgeTop = softFits ? band.softTop : band.top;
    const edgeBottom = softFits ? band.softBottom : band.bottom;
    const inBand = (rect) => rect.top >= edgeTop - 0.5 && rect.bottom <= edgeBottom + 0.5;
    const scrollBy = (delta) => {
      if (!Number.isFinite(delta) || Math.abs(delta) < 1) return;
      const max = Math.max(0, studioViewport.scrollHeight - studioViewport.clientHeight);
      const next = Math.min(max, Math.max(0, studioViewport.scrollTop + delta));
      if (Math.abs(next - studioViewport.scrollTop) < 1) return;
      studioViewport.scrollTo({ top: next, behavior: studioPrefersReducedMotion() ? 'auto' : 'smooth' });
    };

    if (blockRect.height > bandHeight) {
      // A block taller than the stage (long tables / forms) can never fit in
      // full. Do not centre its middle: prefer the table header plus the
      // selected row, falling back to the block's own inspect header.
      const header = block.querySelector('thead') || block.querySelector('.dmp-block__meta');
      const row = block.querySelector('tbody tr[aria-selected="true"], tbody tr.is-selected, tbody tr.is-chosen, tbody tr.is-on, tbody tr[aria-current]:not([aria-current="false"]), tr[aria-selected="true"], tr.is-selected, tr.is-chosen, tr.is-on, [aria-selected="true"], .is-selected, .is-chosen, .is-on, [aria-current]:not([aria-current="false"])');
      const headerRect = header ? rectOf(header) : null;
      const rowRect = row ? rectOf(row) : null;
      if (headerRect && rowRect && rowRect.bottom - headerRect.top <= bandHeight) {
        if (headerRect.top >= band.top - 0.5 && rowRect.bottom <= band.bottom + 0.5) return;
        scrollBy(headerRect.top - band.top);
        return;
      }
      if (rowRect && rowRect.height <= bandHeight) {
        if (inBand(rowRect)) return;
        if (rowRect.top < edgeTop) scrollBy(rowRect.top - edgeTop);
        else scrollBy(rowRect.bottom - edgeBottom);
        return;
      }
      const anchor = headerRect || blockRect;
      if (inBand(anchor)) return;
      scrollBy(anchor.top - edgeTop);
      return;
    }

    if (options.center) {
      scrollBy((blockRect.top + blockRect.bottom) / 2 - (edgeTop + edgeBottom) / 2);
      return;
    }
    if (inBand(blockRect)) return;
    if (blockRect.top < edgeTop) scrollBy(blockRect.top - edgeTop);
    else scrollBy(blockRect.bottom - edgeBottom);
  }

  function scheduleStudioReveal(options = {}) {
    if (studioRevealFrame) cancelAnimationFrame(studioRevealFrame);
    studioRevealFrame = requestAnimationFrame(() => {
      studioRevealFrame = 0;
      revealStudioSelection(options);
    });
  }

  function neutralizePreviewFocus(root) {
    if (!root || !root.querySelectorAll) return;
    for (const el of root.querySelectorAll('.dmp-block__canvas a[href], .dmp-block__canvas button, .dmp-block__canvas input, .dmp-block__canvas select, .dmp-block__canvas textarea, .dmp-block__canvas summary, .dmp-block__canvas [tabindex]')) {
      el.setAttribute('tabindex', '-1');
    }
    // Chrome makes scrollable containers tabbable even without tabindex.
    for (const el of root.querySelectorAll('.dmp-block__canvas *')) {
      const style = getComputedStyle(el);
      if (/(auto|scroll)/.test(style.overflowX + style.overflowY) && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)) {
        el.setAttribute('tabindex', '-1');
      }
    }
  }

  // ── Review 5 · 换入我的内容（WEB-01） ─────────────────────────────────
  // state.content is null until the first edit. That keeps the existing
  // default preview / prompt / DM2 export byte-identical. The exact shape
  // handed to DesignStudio via sceneOptions(entry).sceneState.content is:
  //   { version:1, enabled:true,
  //     fields:{name,kicker,title1,title2,lead,price,cta,carousel:[{id,title,copy}]},
  //     image?: {dataUrl,name,size,type,alt,focusX,focusY} | null,
  //     blocks:{order:['hero','details','carousel','footer'],hidden:[]} }

  function contentDefaults() {
    if (contentDefaultsCache) return contentDefaultsCache;
    const variants = window.DesignStudio && window.DesignStudio.sceneVariants;
    const exported = variants && (variants.PRODUCT_CONTENT || (variants.DEFAULT_CONTENT && variants.DEFAULT_CONTENT.fields));
    let fields;
    if (exported && Array.isArray(exported.carousel)) {
      fields = {};
      for (const key of CONTENT_TEXT_KEYS) {
        fields[key] = typeof exported[key] === 'string' ? exported[key] : CONTENT_FALLBACK[key];
      }
      fields.carousel = CONTENT_FALLBACK.carousel.map((base, index) => {
        const item = exported.carousel[index] || {};
        return {
          id: typeof item.id === 'string' && item.id ? item.id : base.id,
          title: typeof item.title === 'string' ? item.title : base.title,
          copy: typeof item.copy === 'string' ? item.copy : base.copy,
        };
      });
    } else {
      fields = {
        ...CONTENT_FALLBACK,
        carousel: CONTENT_FALLBACK.carousel.map((item) => ({ ...item })),
      };
    }
    contentDefaultsCache = fields;
    return fields;
  }

  function contentMergeFields(source) {
    const defaults = contentDefaults();
    const src = source && typeof source === 'object' ? source : {};
    const fields = {};
    for (const key of CONTENT_TEXT_KEYS) {
      fields[key] = typeof src[key] === 'string' ? src[key] : defaults[key];
    }
    const given = Array.isArray(src.carousel) ? src.carousel : null;
    fields.carousel = defaults.carousel.map((base, index) => {
      const item = given && given[index] && typeof given[index] === 'object' ? given[index] : null;
      return {
        id: item && typeof item.id === 'string' && item.id ? item.id : base.id,
        title: item && typeof item.title === 'string' ? item.title : base.title,
        copy: item && typeof item.copy === 'string' ? item.copy : base.copy,
      };
    });
    return fields;
  }

  function contentFields(content) {
    if (content && content.fields && typeof content.fields === 'object') return contentMergeFields(content.fields);
    return contentMergeFields(content);
  }

  function contentFieldsEqual(a, b) {
    if (!a || !b) return false;
    for (const key of CONTENT_TEXT_KEYS) if (String(a[key]) !== String(b[key])) return false;
    for (let index = 0; index < 3; index += 1) {
      const left = (a.carousel && a.carousel[index]) || {};
      const right = (b.carousel && b.carousel[index]) || {};
      if (String(left.title) !== String(right.title) || String(left.copy) !== String(right.copy)) return false;
    }
    return true;
  }

  function contentFieldsDiffer(content) {
    return !contentFieldsEqual(contentFields(content), contentDefaults());
  }

  function contentBlocks(content) {
    const src = content && content.blocks && typeof content.blocks === 'object' ? content.blocks : {};
    const order = [];
    for (const id of Array.isArray(src.order) ? src.order : []) {
      if (CONTENT_BLOCK_ORDER.includes(id) && !order.includes(id)) order.push(id);
    }
    for (const id of CONTENT_BLOCK_ORDER) if (!order.includes(id)) order.push(id);
    const hidden = [];
    for (const id of Array.isArray(src.hidden) ? src.hidden : []) {
      if (CONTENT_BLOCK_ORDER.includes(id) && !hidden.includes(id)) hidden.push(id);
    }
    return { order, hidden };
  }

  function contentBlocksDiffer(content) {
    const blocks = contentBlocks(content);
    return blocks.order.join('|') !== CONTENT_BLOCK_ORDER.join('|') || blocks.hidden.length > 0;
  }

  function contentImageState(content) {
    if (!content || typeof content !== 'object') return 'default';
    const img = content.image;
    if (img && typeof img === 'object' && ((typeof img.dataUrl === 'string' && img.dataUrl) || (typeof img.src === 'string' && img.src))) return 'upload';
    if (img === null) return 'none';
    if (!Object.prototype.hasOwnProperty.call(content, 'image') && content.imageState === 'none') return 'none';
    return 'default';
  }

  function contentClampNumber(value, fallback) {
    const number = Number(value);
    return Number.isFinite(number) ? Math.max(0, Math.min(100, number)) : fallback;
  }

  function contentIsActive(content) {
    return !!(content && content.enabled !== false);
  }

  function contentDiffersFromDefault(content) {
    if (!content) return false;
    return contentFieldsDiffer(content)
      || contentImageState(content) !== 'default'
      || contentBlocksDiffer(content)
      || content.emptyData === true
      || content.loadState === 'error'
      || content.loadState === 'loading';
  }

  function contentAppliesToPrompt() {
    return contentIsActive(state.content) && state.selection.primary === 'WEB-01';
  }

  function contentAddsPromptLines() {
    return contentAppliesToPrompt() && (contentDiffersFromDefault(state.content) || state.content.locked === true);
  }

  function contentSceneInfo() {
    const entry = byId.get('WEB-01');
    let kind = null;
    if (entry && window.DesignStudio && window.DesignStudio.sceneKind) {
      try { kind = window.DesignStudio.sceneKind(entry, { layouts: state.selection.layout || [] }); } catch {}
    }
    if (!kind) kind = (state.selection.layout || []).includes('LAY-02') ? 'split-stage' : 'product-stage';
    return { kind, split: kind === 'split-stage' };
  }

  function contentBlank() {
    return {
      version: 1,
      enabled: true,
      fields: contentFields(null),
      blocks: { order: [...CONTENT_BLOCK_ORDER], hidden: [] },
      locked: false,
    };
  }

  function contentClone(content) {
    const base = contentIsActive(content) ? {
      version: 1,
      enabled: true,
      fields: contentFields(content),
      blocks: contentBlocks(content),
      locked: content.locked === true,
    } : contentBlank();
    if (content && Object.prototype.hasOwnProperty.call(content, 'image')) {
      if (content.image && typeof content.image === 'object') base.image = { ...content.image };
      else if (content.image === null) base.image = null;
    }
    if (content && content.imageState === 'none') base.imageState = 'none';
    if (content && content.emptyData === true) base.emptyData = true;
    if (content && (content.loadState === 'error' || content.loadState === 'loading')) base.loadState = content.loadState;
    return base;
  }

  function contentFromStored(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    if (raw.enabled === false) return null;
    const fieldsSource = raw.fields && typeof raw.fields === 'object' ? raw.fields : raw;
    const content = {
      version: 1,
      enabled: true,
      fields: contentMergeFields(fieldsSource),
      blocks: contentBlocks(raw),
      locked: raw.locked === true,
    };
    if (raw.emptyData === true) content.emptyData = true;
    if (raw.loadState === 'error' || raw.loadState === 'loading') content.loadState = raw.loadState;
    const img = raw.image;
    if (img && typeof img === 'object') {
      const url = typeof img.dataUrl === 'string' ? img.dataUrl : '';
      if (/^data:image\/(?:png|jpe?g|webp|gif|avif);base64,/i.test(url) && url.length <= CONTENT_IMAGE_MAX_BYTES * 2) {
        content.image = {
          dataUrl: url,
          name: String(img.name || 'image').slice(0, 200),
          size: Math.max(0, Number(img.size) || 0),
          type: typeof img.type === 'string' ? img.type : '',
          alt: typeof img.alt === 'string' ? img.alt.slice(0, 500) : '',
          focusX: contentClampNumber(img.focusX, 50),
          focusY: contentClampNumber(img.focusY, 50),
        };
      }
    } else if (img === null || raw.imageState === 'none') {
      content.image = null;
      content.imageState = 'none';
    }
    return content;
  }

  function loadContentState() {
    try {
      const raw = localStorage.getItem(CONTENT_STORAGE_KEY);
      if (!raw) return;
      state.content = contentFromStored(JSON.parse(raw));
    } catch {}
  }

  function saveContentState() {
    try {
      if (state.content === null) localStorage.removeItem(CONTENT_STORAGE_KEY);
      else localStorage.setItem(CONTENT_STORAGE_KEY, JSON.stringify(state.content));
      contentSaveFailed = false;
    } catch {
      contentSaveFailed = true;
    }
  }

  function contentFieldValue(content, path) {
    const fields = contentFields(content);
    if (CONTENT_TEXT_KEYS.includes(path)) return fields[path];
    const match = /^carousel\.([0-2])\.(title|copy)$/.exec(path);
    if (match) return fields.carousel[Number(match[1])][match[2]] || '';
    const img = contentImageState(content) === 'upload' ? content.image : null;
    if (path === 'image.alt') return img ? String(img.alt || '') : '';
    if (path === 'image.focusX') return img ? String(contentClampNumber(img.focusX, 50)) : '50';
    if (path === 'image.focusY') return img ? String(contentClampNumber(img.focusY, 50)) : '50';
    return '';
  }

  function contentFieldLabel(path) {
    if (path === 'name') return '商品名';
    if (path === 'kicker') return '眉题';
    if (path === 'title1') return '标题第 1 行';
    if (path === 'title2') return '标题第 2 行';
    if (path === 'lead') return '说明';
    if (path === 'price') return '价格';
    if (path === 'cta') return '按钮文案';
    if (path === 'image.alt') return '图片说明';
    if (path === 'image.focusX') return '图片焦点 X';
    if (path === 'image.focusY') return '图片焦点 Y';
    const match = /^carousel\.([0-2])\.(title|copy)$/.exec(path);
    if (match) return `第 ${Number(match[1]) + 1} 张轮播${match[2] === 'title' ? '标题' : '说明'}`;
    return '内容';
  }

  function contentApplyField(path, value) {
    const base = contentClone(state.content);
    if (CONTENT_TEXT_KEYS.includes(path)) {
      base.fields[path] = String(value).slice(0, 5000);
    } else {
      const match = /^carousel\.([0-2])\.(title|copy)$/.exec(path);
      if (match) base.fields.carousel[Number(match[1])][match[2]] = String(value).slice(0, 5000);
      else if (path === 'image.alt') {
        if (!base.image || typeof base.image !== 'object') return null;
        base.image.alt = String(value).slice(0, 500);
      } else if (path === 'image.focusX' || path === 'image.focusY') {
        if (!base.image || typeof base.image !== 'object') return null;
        const key = path === 'image.focusX' ? 'focusX' : 'focusY';
        base.image[key] = contentClampNumber(value, 50);
      } else return null;
    }
    return base;
  }

  function contentBlockDef(id) {
    return CONTENT_BLOCK_DEFS.find((block) => block.id === id) || null;
  }

  function contentBlockOrderText(order) {
    return order.map((id) => (contentBlockDef(id) || { label: id }).label).join(' → ');
  }

  function contentBlockPreviewFor(action, id) {
    const def = contentBlockDef(id);
    if (!def) return '';
    const blocks = contentBlocks(state.content);
    const index = blocks.order.indexOf(id);
    const order = blocks.order.slice();
    if (action === 'up' && index > 0) {
      [order[index - 1], order[index]] = [order[index], order[index - 1]];
      return `上移「${def.label}」：移到「${contentBlockDef(order[index - 1]).label}」之前。新顺序：${contentBlockOrderText(order)}。`;
    }
    if (action === 'down' && index < order.length - 1) {
      [order[index + 1], order[index]] = [order[index], order[index + 1]];
      return `下移「${def.label}」：移到「${contentBlockDef(order[index + 1]).label}」之后。新顺序：${contentBlockOrderText(order)}。`;
    }
    if (action === 'toggle') {
      if (blocks.hidden.includes(id)) return `显示「${def.label}」：${def.hint}。它会回到第 ${index + 1} 位。`;
      return `隐藏「${def.label}」：${def.hint}。隐藏后还在列表里，随时能显示。`;
    }
    return '';
  }

  function contentBlockButton(def, action, text, id, locked, disabled) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'ds-btn ds-btn--secondary dm-contentdlg__blockbtn';
    button.textContent = text;
    button.dataset.dmContentBlockAction = action;
    button.dataset.dmContentBlockId = id;
    button.setAttribute('aria-label', `${text}${def.label}`);
    button.setAttribute('aria-describedby', 'dm-content-blockpreview');
    const preview = contentBlockPreviewFor(action, id);
    if (preview) button.setAttribute('data-dm-block-preview', preview);
    if (preview) button.title = preview;
    if (locked || disabled) button.disabled = true;
    return button;
  }

  function renderContentBlocks() {
    if (!contentBlocksHost) return;
    const info = contentSceneInfo();
    const blocks = contentBlocks(state.content);
    const locked = !!(state.content && state.content.locked === true);
    contentBlocksHost.replaceChildren();
    blocks.order.forEach((id, index) => {
      const def = contentBlockDef(id);
      if (!def) return;
      const hidden = blocks.hidden.includes(id);
      const item = document.createElement('li');
      item.className = 'dm-contentdlg__block';
      item.dataset.dmContentBlock = id;
      item.dataset.dmBlockHidden = String(hidden);

      const infoBox = document.createElement('div');
      infoBox.className = 'dm-contentdlg__blockinfo';
      const name = document.createElement('p');
      name.className = 'dm-contentdlg__blockname';
      name.textContent = `${String(index + 1).padStart(2, '0')} ${def.label}`;
      if (hidden) {
        const stateLabel = document.createElement('span');
        stateLabel.className = 'dm-contentdlg__blockstate';
        stateLabel.textContent = '已隐藏';
        name.appendChild(stateLabel);
      }
      infoBox.appendChild(name);
      const hint = document.createElement('p');
      hint.className = 'ds-type-caption dm-contentdlg__blockhint';
      let hintText = def.hint;
      if (info.split && (id === 'details' || id === 'carousel')) hintText += ' · 当前 LAY-02 不显示此块，设置会保留';
      hint.textContent = hintText;
      infoBox.appendChild(hint);
      item.appendChild(infoBox);

      const actions = document.createElement('div');
      actions.className = 'dm-contentdlg__blockactions';
      actions.appendChild(contentBlockButton(def, 'up', '上移', id, locked, index === 0));
      actions.appendChild(contentBlockButton(def, 'down', '下移', id, locked, index === blocks.order.length - 1));
      actions.appendChild(contentBlockButton(def, 'toggle', hidden ? '显示' : '隐藏', id, locked, false));
      item.appendChild(actions);
      contentBlocksHost.appendChild(item);
    });
    contentBlocksSignature = JSON.stringify([blocks.order, blocks.hidden, locked, info.kind]);
  }

  function contentSummaryText() {
    if (!contentIsActive(state.content)) return '正在用默认示例内容';
    const bits = [];
    if (contentFieldsDiffer(state.content)) bits.push('已换文案');
    const imageState = contentImageState(state.content);
    if (imageState === 'upload') bits.push(`图片 ${state.content.image.name || '已换入'}`);
    else if (imageState === 'none') bits.push('无图占位');
    if (contentBlocksDiffer(state.content)) bits.push('区块已调整');
    if (state.content.emptyData === true) bits.push('空数据');
    if (state.content.loadState === 'error') bits.push('加载失败');
    if (state.content.locked === true) bits.push('已锁定');
    if (!bits.length) bits.push('已填默认文案');
    let text = bits.join(' · ');
    if (contentSceneInfo().split && contentBlocksDiffer(state.content)) text += ' · LAY-02 只呈现首屏/页脚';
    if (contentSaveFailed) text += ' · 本机存储写入失败，只在当前页面有效';
    return text;
  }

  function contentMaterialLine() {
    if (!contentAddsPromptLines()) return '';
    if (contentImageState(state.content) !== 'upload') return '';
    return `请随消息附上：${state.content.image.name}（本地图片，不写进提示词）`;
  }

  function contentHumanBits() {
    if (!contentAddsPromptLines()) return [];
    const fields = contentFields(state.content);
    const clamp = (value, size) => {
      const text = String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
      return text.length > size ? `${text.slice(0, size)}…` : text;
    };
    const bits = [`换入了我的内容：商品名「${clamp(fields.name, 28)}」、标题「${clamp(fields.title1, 20)}」「${clamp(fields.title2, 20)}」、价格「${clamp(fields.price, 20)}」、按钮「${clamp(fields.cta, 22)}」`];
    const imageState = contentImageState(state.content);
    if (imageState === 'upload') bits.push(`图片用本机的「${state.content.image.name}」，只在本地预览`);
    else if (imageState === 'none') bits.push('图片设为无图占位');
    const blocks = contentBlocks(state.content);
    if (contentBlocksDiffer(state.content)) {
      bits.push(`区块顺序：${contentBlockOrderText(blocks.order)}`);
      if (blocks.hidden.length) bits.push(`隐藏了：${blocks.hidden.map((id) => contentBlockDef(id).label).join('、')}`);
    }
    if (state.content.emptyData === true) bits.push('轮播为空数据状态');
    if (state.content.loadState === 'error') bits.push('轮播为加载失败状态');
    if (state.content.loadState === 'loading') bits.push('轮播为加载中状态');
    if (state.content.locked === true) bits.push('我的内容已锁定，请不要改写它');
    return bits;
  }

  function contentPromptLines() {
    if (!contentAddsPromptLines()) return [];
    const content = state.content;
    const fields = contentFields(content);
    const out = [];
    out.push('换入的用户内容（WEB-01 · 仅本机预览；请逐字使用，不要改写成示例文案）：');
    out.push(`- 商品名：${fields.name}`);
    out.push(`- 眉题：${fields.kicker}`);
    out.push(`- 标题第 1 行：${fields.title1}`);
    out.push(`- 标题第 2 行：${fields.title2}`);
    out.push(`- 说明：${fields.lead}`);
    out.push(`- 价格：${fields.price}`);
    out.push(`- 按钮文案：${fields.cta}`);
    for (let index = 0; index < 3; index += 1) {
      out.push(`- 轮播 ${index + 1}：标题「${fields.carousel[index].title}」；说明「${fields.carousel[index].copy}」`);
    }
    const imageState = contentImageState(content);
    if (imageState === 'upload') {
      const img = content.image;
      out.push(`- 图片：${img.name}（本地图片，只在本机；alt「${img.alt || img.name}」；焦点 X ${contentClampNumber(img.focusX, 50)}% / Y ${contentClampNumber(img.focusY, 50)}%）`);
    } else if (imageState === 'none') {
      out.push('- 图片：用户选择「无图」，使用诚实占位；不要生成或补示例图。');
    } else {
      out.push('- 图片：沿用默认耳机示意。');
    }
    const blocks = contentBlocks(content);
    out.push(`- 区块顺序（从顶到底）：${contentBlockOrderText(blocks.order)}；隐藏：${blocks.hidden.length ? blocks.hidden.map((id) => contentBlockDef(id).label).join('、') : '无'}`);
    if (contentSceneInfo().split) out.push('- 当前版式 LAY-02（左文右物）只呈现首屏与页脚；细节标题、细节轮播在这套骨架里没有对应块。');
    if (content.emptyData === true) out.push('- 数据状态：轮播为空数据，不要补三条示例。');
    if (content.loadState === 'error') out.push('- 数据状态：轮播为加载失败，请给出错误信息与重试；不要伪造数据。');
    if (content.loadState === 'loading') out.push('- 数据状态：轮播为加载中，请保留加载占位。');
    if (content.locked === true) out.push('- 用户已锁定这些内容与区块：不要改写、删减或换图。');
    if (imageState === 'upload') out.push(`请随消息附上：${content.image.name}（本地图片，不写进提示词）`);
    out.push('只替换上面的文字、本地图片与区块；页面结构、样式、配色、字体和动效仍按已选设计，不要改版。');
    return out;
  }

  function contentSetStatus(text, options = {}) {
    if (!contentStatus) return;
    contentStatus.textContent = text || '';
    if (options.quiet !== true) quietReveal(contentStatus, { opacity: 0.65, rise: false });
  }

  function contentRefreshAfterChange() {
    saveContentState();
    if (activeStudioEntry) {
      const top = studioViewport ? studioViewport.scrollTop : 0;
      renderStudioPreview(activeStudioEntry);
      if (studioViewport) studioViewport.scrollTop = top;
    }
    syncContentUi();
    if (promptDialog && promptDialog.open) updatePrompt();
  }

  function syncContentDialog() {
    if (!contentDialog || !contentDialog.open) return;
    const fields = contentFields(state.content);
    for (const key of CONTENT_TEXT_KEYS) {
      const node = document.getElementById(`dm-content-${key}`);
      if (node && node.value !== String(fields[key])) node.value = fields[key];
    }
    for (let index = 0; index < 3; index += 1) {
      for (const key of ['title', 'copy']) {
        const node = document.getElementById(`dm-content-carousel-${index}-${key}`);
        const value = String(fields.carousel[index][key]);
        if (node && node.value !== value) node.value = value;
      }
    }

    const imageState = contentImageState(state.content);
    const img = imageState === 'upload' ? state.content.image : null;
    const altInput = $('#dm-content-alt');
    const focusX = $('#dm-content-focus-x');
    const focusY = $('#dm-content-focus-y');
    if (altInput) {
      const value = img ? String(img.alt || '') : '';
      if (altInput.value !== value) altInput.value = value;
      altInput.placeholder = img ? (img.name || '换入的图片') : '换入图片后可填';
    }
    if (focusX) {
      const value = img ? String(contentClampNumber(img.focusX, 50)) : '50';
      if (focusX.value !== value) focusX.value = value;
    }
    if (focusY) {
      const value = img ? String(contentClampNumber(img.focusY, 50)) : '50';
      if (focusY.value !== value) focusY.value = value;
    }
    if (contentFileInfo) {
      if (img) {
        contentFileInfo.textContent = `已换入：${img.name} · ${contentBytesLabel(img.size)} · ${img.alt ? 'alt 已填' : 'alt 未填，用文件名'}`;
      } else if (imageState === 'none') {
        contentFileInfo.textContent = '无图占位：预览显示「无图」的诚实占位，不显示示例插画。';
      } else {
        contentFileInfo.textContent = '还没有换图：预览仍用默认耳机示意。';
      }
    }
    if (contentFileInput && imageState !== 'upload' && contentFileInput.value) contentFileInput.value = '';

    const presetState = {
      default: contentFieldsEqual(fields, contentDefaults()),
      short: contentFieldsEqual(fields, CONTENT_PRESET_SHORT),
      long: contentFieldsEqual(fields, CONTENT_PRESET_LONG),
      noimage: imageState === 'none',
      empty: !!(state.content && state.content.emptyData === true),
      error: !!(state.content && state.content.loadState === 'error'),
    };
    for (const button of $$('[data-dm-content-preset]', contentDialog)) {
      button.setAttribute('aria-pressed', String(presetState[button.dataset.dmContentPreset] === true));
    }

    const locked = !!(state.content && state.content.locked === true);
    const upload = imageState === 'upload';
    for (const node of $$('[data-dm-content-field]', contentDialog)) {
      const path = node.dataset.dmContentField || '';
      node.disabled = locked || ((path === 'image.alt' || path.startsWith('image.focus')) && !upload);
    }
    for (const node of $$('[data-dm-content-preset]', contentDialog)) node.disabled = locked;
    if (contentFileInput) contentFileInput.disabled = locked;
    if (contentImageDefault) contentImageDefault.disabled = locked || imageState === 'default';
    if (contentBlocksReset) contentBlocksReset.disabled = locked || !contentBlocksDiffer(state.content);
    if (contentUndo) {
      contentUndo.disabled = locked || !contentUndoStack.length;
      contentUndo.setAttribute('aria-label', contentUndoStack.length ? `撤销上次内容修改：${contentUndoStack[contentUndoStack.length - 1].label}` : '撤销上次内容修改');
    }
    if (contentUndoHint) contentUndoHint.textContent = contentUndoStack.length ? `将撤销：${contentUndoStack[contentUndoStack.length - 1].label}` : '还没有可撤销的修改';
    if (contentReset) contentReset.disabled = locked || state.content === null;
    if (contentLock) {
      contentLock.setAttribute('aria-pressed', String(locked));
      contentLock.textContent = locked ? '解锁我的内容' : '锁定我的内容';
    }

    const info = contentSceneInfo();
    if (contentBlocksSupport) {
      contentBlocksSupport.textContent = info.split
        ? '当前版式 LAY-02（左文右物）只渲染「首屏」和「页脚」；「细节标题」「细节轮播」在这里没有对应块。你的顺序与显隐设置会原样保留，切回其它版式后生效。'
        : '这四个区块是 WEB-01 产品页的顶层结构；只改顺序与显隐，不改样式。';
    }
    const blocks = contentBlocks(state.content);
    const signature = JSON.stringify([blocks.order, blocks.hidden, locked, info.kind]);
    if (signature !== contentBlocksSignature) {
      renderContentBlocks();
      if (contentBlockPreview) contentBlockPreview.textContent = '聚焦或点一个区块按钮，这里会先说清它将移动或隐藏什么。';
    }
  }

  function syncContentUi() {
    if (!contentBar) return;
    const isWeb = activeStudioEntry === 'WEB-01';
    contentBar.hidden = !isWeb;
    if (!isWeb) return;
    if (contentBarState) contentBarState.textContent = contentSummaryText();
    if (contentBarUndo) {
      const top = contentUndoStack.length ? contentUndoStack[contentUndoStack.length - 1] : null;
      contentBarUndo.hidden = !top;
      contentBarUndo.disabled = !!(state.content && state.content.locked === true);
      contentBarUndo.setAttribute('aria-label', top ? `撤销上次内容修改：${top.label}` : '撤销上次内容修改');
    }
    if (contentDialog && contentDialog.open) syncContentDialog();
  }

  function contentBytesLabel(bytes) {
    const value = Number(bytes) || 0;
    if (value >= 1024 * 1024) return `${(value / (1024 * 1024)).toFixed(2)} MB`;
    if (value >= 1024) return `${Math.max(1, Math.round(value / 1024))} KB`;
    return `${value} B`;
  }

  function contentCommit(next, label) {
    contentPushUndo(state.content, label);
    state.content = next;
    contentRefreshAfterChange();
  }

  function contentPushUndo(snapshot, label) {
    contentUndoStack.push({ snapshot, label });
    if (contentUndoStack.length > 24) contentUndoStack.shift();
  }

  function contentOpenDialog(trigger) {
    if (!contentDialog || contentDialog.open) return;
    contentDialogReturnFocus = trigger instanceof Element ? trigger : contentOpen;
    contentReturnScroll = studioViewport ? studioViewport.scrollTop : 0;
    contentEditSession = null;
    if (typeof contentDialog.showModal === 'function') contentDialog.showModal();
    else contentDialog.setAttribute('open', '');
    syncContentUi();
    if (contentStatus) {
      contentStatus.textContent = contentIsActive(state.content)
        ? '正在编辑你的内容；每次修改都能撤销。'
        : '还没有换入内容；改一个字或选一张图就开始。';
    }
    if (contentBody) contentBody.scrollTop = 0;
    const heading = $('#dm-content-title');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true, focusVisible: false });
    }
    if (!studioPrefersReducedMotion()) {
      const panel = contentDialog.querySelector('.dm-contentdlg__panel');
      const style = getComputedStyle(document.documentElement);
      if (panel) {
        panel.animate([
          { opacity: 0, transform: 'translateY(var(--space-8))' },
          { opacity: 1, transform: 'translateY(var(--space-0))' },
        ], {
          duration: (parseFloat(style.getPropertyValue('--duration-standard')) || 200) * motionTimeScale(),
          easing: style.getPropertyValue('--ease-emphasized').trim() || 'ease',
        });
      }
    }
  }

  function contentCloseDialog() {
    if (!contentDialog || !contentDialog.open || contentDialog.dataset.closing) return;
    contentEditSession = null;
    if (studioPrefersReducedMotion()) {
      contentDialog.close();
      return;
    }
    const panel = contentDialog.querySelector('.dm-contentdlg__panel');
    if (!panel) {
      contentDialog.close();
      return;
    }
    contentDialog.dataset.closing = 'true';
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      delete contentDialog.dataset.closing;
      if (contentDialog.open) contentDialog.close();
    };
    try {
      const style = getComputedStyle(document.documentElement);
      const duration = (parseFloat(style.getPropertyValue('--duration-fast')) || 150) * motionTimeScale();
      const animation = panel.animate([
        { opacity: 1, transform: 'translateY(var(--space-0))' },
        { opacity: 0, transform: 'translateY(var(--space-4))' },
      ], { duration, easing: style.getPropertyValue('--ease-exit').trim() || 'ease-in', fill: 'forwards' });
      animation.finished.then(finish, finish);
      window.setTimeout(finish, duration + 120);
    } catch {
      finish();
    }
  }

  function contentDialogClosed() {
    if (!contentDialog) return;
    delete contentDialog.dataset.closing;
    contentEditSession = null;
    if (studioViewport) studioViewport.scrollTop = contentReturnScroll;
    const target = contentDialogReturnFocus;
    contentDialogReturnFocus = null;
    window.setTimeout(() => {
      if (target && target.isConnected && typeof target.focus === 'function') target.focus({ preventScroll: true });
      else if (contentOpen && contentOpen.isConnected) contentOpen.focus({ preventScroll: true });
    }, 0);
  }

  function contentUndoLast() {
    if (!contentUndoStack.length) return;
    if (state.content && state.content.locked === true) return;
    const entry = contentUndoStack.pop();
    state.content = entry.snapshot;
    contentEditSession = null;
    contentRefreshAfterChange();
    contentSetStatus(`已撤销：${entry.label}。`);
    if (!contentDialog || !contentDialog.open) {
      if (contentBarUndo && contentBarUndo.hidden && contentOpen) contentOpen.focus({ preventScroll: true });
    }
  }

  function contentApplyPreset(preset) {
    if (!preset) return;
    if (state.content && state.content.locked === true) return;
    contentEditSession = null;
    const current = state.content;
    const imageState = contentImageState(current);
    let next = null;
    let undoLabel = '';
    let message = '';
    if (preset === 'default' || preset === 'short' || preset === 'long') {
      const fields = preset === 'short' ? CONTENT_PRESET_SHORT : preset === 'long' ? CONTENT_PRESET_LONG : contentDefaults();
      if (contentFieldsEqual(contentFields(current), fields)) {
        contentSetStatus('文案已经是这一组，没有改动。');
        return;
      }
      next = contentClone(current);
      next.fields = contentMergeFields(fields);
      undoLabel = `换文案：${preset === 'short' ? '短文案' : preset === 'long' ? '超长中文' : '默认'}`;
      message = `已填入「${preset === 'short' ? '短文案' : preset === 'long' ? '超长中文' : '默认'}」文案；图片与区块不动，可撤销。`;
    } else if (preset === 'noimage') {
      if (imageState === 'none') {
        contentSetStatus('现在已经是无图占位。');
        return;
      }
      next = contentClone(current);
      next.image = null;
      next.imageState = 'none';
      undoLabel = '图片：无图占位';
      message = '已把图片设为无图占位（诚实占位，不显示示例插画）；可撤销。';
    } else if (preset === 'empty') {
      const on = current && current.emptyData === true;
      next = contentClone(current);
      if (on) delete next.emptyData;
      else {
        next.emptyData = true;
        delete next.loadState;
      }
      undoLabel = `状态：${on ? '清除空数据' : '空数据'}`;
      message = on ? '已清除空数据状态；可撤销。' : '已切到空数据；再点一次可清除。可撤销。';
    } else if (preset === 'error') {
      const on = current && current.loadState === 'error';
      next = contentClone(current);
      if (on) delete next.loadState;
      else {
        next.loadState = 'error';
        delete next.emptyData;
      }
      undoLabel = `状态：${on ? '清除加载失败' : '加载失败'}`;
      message = on ? '已清除加载失败状态；可撤销。' : '已切到加载失败；再点一次可清除。可撤销。';
    } else return;
    contentCommit(next, undoLabel);
    contentSetStatus(message);
  }

  function contentApplyBlockAction(action, id) {
    const def = contentBlockDef(id);
    if (!def) return;
    if (state.content && state.content.locked === true) return;
    const current = state.content;
    const previewText = contentBlockPreviewFor(action, id);
    const next = contentClone(current);
    next.blocks = contentBlocks(next);
    let label = '';
    let message = '';
    if (action === 'up' || action === 'down') {
      const index = next.blocks.order.indexOf(id);
      const swapWith = action === 'up' ? index - 1 : index + 1;
      if (index < 0 || swapWith < 0 || swapWith >= next.blocks.order.length) return;
      [next.blocks.order[index], next.blocks.order[swapWith]] = [next.blocks.order[swapWith], next.blocks.order[index]];
      label = `${action === 'up' ? '上移' : '下移'}${def.label}`;
      message = `已${label}。新顺序：${contentBlockOrderText(next.blocks.order)}。可撤销。`;
    } else if (action === 'toggle') {
      const hidden = next.blocks.hidden.includes(id);
      if (hidden) next.blocks.hidden = next.blocks.hidden.filter((value) => value !== id);
      else next.blocks.hidden.push(id);
      label = `${hidden ? '显示' : '隐藏'}${def.label}`;
      message = hidden ? `已显示「${def.label}」。可撤销。` : `已隐藏「${def.label}」：${def.hint}。可撤销。`;
    } else return;
    contentCommit(next, label);
    if (contentSceneInfo().split && (id === 'details' || id === 'carousel')) {
      message += ' 当前 LAY-02 不显示这个区块，设置已保留，切回其它版式后生效。';
    }
    contentSetStatus(message);
    if (contentBlockPreview) contentBlockPreview.textContent = previewText;
  }

  function contentBlocksRestore() {
    if (!contentBlocksDiffer(state.content)) return;
    if (state.content && state.content.locked === true) return;
    contentEditSession = null;
    const next = contentClone(state.content);
    next.blocks = { order: [...CONTENT_BLOCK_ORDER], hidden: [] };
    contentCommit(next, '恢复默认区块');
    contentSetStatus('已恢复默认区块顺序，全部区块显示。可撤销。');
  }

  function contentRestoreDefaultImage() {
    if (contentImageState(state.content) === 'default') return;
    if (state.content && state.content.locked === true) return;
    contentEditSession = null;
    const next = contentClone(state.content);
    delete next.image;
    delete next.imageState;
    contentCommit(next, '用回默认示意');
    contentSetStatus('已用回默认耳机示意，文案与区块不动。可撤销。');
  }

  function contentResetAll() {
    if (state.content === null) return;
    if (state.content && state.content.locked === true) return;
    contentEditSession = null;
    contentPushUndo(state.content, '恢复原内容');
    state.content = null;
    contentRefreshAfterChange();
    contentSetStatus('已恢复原内容（默认耳机示例）。可撤销。');
    if (contentBlockPreview) contentBlockPreview.textContent = '聚焦或点一个区块按钮，这里会先说清它将移动或隐藏什么。';
  }

  function contentToggleLock() {
    const current = state.content;
    const next = contentClone(current);
    const locked = !(current && current.locked === true);
    next.locked = locked;
    contentCommit(next, locked ? '锁定我的内容' : '解锁我的内容');
    contentSetStatus(locked
      ? '已锁定我的内容：字段、预设、图片与区块按钮暂时停用；预览和导出仍用这份内容。再点一次解锁。'
      : '已解锁我的内容，可以继续修改。');
  }

  function contentReadFile(file) {
    if (!file) return;
    if (state.content && state.content.locked === true) return;
    if (!file.type || !file.type.startsWith('image/') || file.type === 'image/svg+xml') {
      contentSetStatus('请选择 PNG、JPEG、WebP 或 GIF 图片。');
      return;
    }
    if (file.size > CONTENT_IMAGE_MAX_BYTES) {
      contentSetStatus(`图片 ${contentBytesLabel(file.size)}，超过 1.5 MB 上限；没有换图。`);
      return;
    }
    const seq = ++contentFileReadSeq;
    const reader = new FileReader();
    reader.onload = () => {
      if (seq !== contentFileReadSeq) return;
      if (!contentDialog || !contentDialog.open) return;
      const url = typeof reader.result === 'string' ? reader.result : '';
      if (!/^data:image\//.test(url)) {
        contentSetStatus('这张图读不出来，换一张试试。');
        return;
      }
      const current = state.content;
      const previous = current && current.image && typeof current.image === 'object' ? current.image : null;
      const next = contentClone(current);
      next.image = {
        dataUrl: url,
        name: file.name || 'image',
        size: file.size || 0,
        type: file.type || '',
        alt: previous ? (previous.alt || '') : '',
        focusX: previous ? contentClampNumber(previous.focusX, 50) : 50,
        focusY: previous ? contentClampNumber(previous.focusY, 50) : 50,
      };
      delete next.imageState;
      contentPushUndo(current, `换入图片 ${file.name || 'image'}`);
      state.content = next;
      if (contentFileInput) contentFileInput.value = '';
      contentRefreshAfterChange();
      contentSetStatus(`已换入 ${file.name || 'image'} · ${contentBytesLabel(file.size || 0)} · 仅本机预览。可撤销。`);
    };
    reader.onerror = () => {
      if (seq === contentFileReadSeq) contentSetStatus('这张图读不出来，换一张试试。');
    };
    reader.readAsDataURL(file);
  }

  function contentShowBlockPreview(button) {
    if (!contentBlockPreview || !button) return;
    const text = button.getAttribute('data-dm-block-preview');
    if (text) contentBlockPreview.textContent = text;
  }

  function contentHandleInput(event) {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const path = target.dataset ? target.dataset.dmContentField : '';
    if (!path) return;
    if (state.content && state.content.locked === true) return;
    if (contentFieldValue(state.content, path) === String(target.value)) return;
    if (!contentEditSession || contentEditSession.path !== path) {
      contentEditSession = { path, pushed: false };
    }
    if (!contentEditSession.pushed) {
      contentPushUndo(state.content, `修改${contentFieldLabel(path)}`);
      contentEditSession.pushed = true;
    }
    const next = contentApplyField(path, target.value);
    if (!next) return;
    state.content = next;
    contentRefreshAfterChange();
  }

  function contentHandleChange(event) {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (target === contentFileInput) {
      const file = target.files && target.files[0];
      contentReadFile(file);
      return;
    }
    if (target.dataset && target.dataset.dmContentField) {
      contentSetStatus('已保存到本机 · 可撤销。', { quiet: true });
    }
  }

  function contentHandleFocusIn(event) {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const field = target.closest('[data-dm-content-field]');
    if (field) contentEditSession = { path: field.dataset.dmContentField, pushed: false };
    const button = target.closest('[data-dm-content-block-action]');
    if (button) contentShowBlockPreview(button);
  }

  function contentHandleFocusOut(event) {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const field = target.closest('[data-dm-content-field]');
    if (field && contentEditSession && contentEditSession.path === field.dataset.dmContentField) contentEditSession = null;
  }

  function contentHandlePointerOver(event) {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const button = target.closest('[data-dm-content-block-action]');
    if (!button) return;
    // A focused action's explanation wins while the keyboard user is on it;
    // a stationary pointer lighting up a different button must not replace it.
    const active = document.activeElement;
    if (active && active !== button && active.matches && active.matches('[data-dm-content-block-action]')) return;
    contentShowBlockPreview(button);
  }

  function contentHandleClick(event) {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (target.closest('#dm-content-close')) { contentCloseDialog(); return; }
    const presetButton = target.closest('[data-dm-content-preset]');
    if (presetButton) { contentApplyPreset(presetButton.dataset.dmContentPreset); return; }
    if (target.closest('#dm-content-image-default')) { contentRestoreDefaultImage(); return; }
    if (target.closest('#dm-content-blocks-reset')) { contentBlocksRestore(); return; }
    if (target.closest('#dm-content-undo')) { contentUndoLast(); return; }
    if (target.closest('#dm-content-reset')) { contentResetAll(); return; }
    if (target.closest('#dm-content-lock')) { contentToggleLock(); return; }
    const blockButton = target.closest('[data-dm-content-block-action]');
    if (blockButton) {
      contentApplyBlockAction(blockButton.dataset.dmContentBlockAction, blockButton.dataset.dmContentBlockId);
    }
  }

  function bindContentEvents() {
    if (contentOpen) contentOpen.addEventListener('click', () => contentOpenDialog(contentOpen));
    if (contentBarUndo) contentBarUndo.addEventListener('click', () => contentUndoLast());
    if (!contentDialog) return;
    contentDialog.addEventListener('click', contentHandleClick);
    contentDialog.addEventListener('input', contentHandleInput);
    contentDialog.addEventListener('change', contentHandleChange);
    contentDialog.addEventListener('focusin', contentHandleFocusIn);
    contentDialog.addEventListener('focusout', contentHandleFocusOut);
    contentDialog.addEventListener('pointerover', contentHandlePointerOver);
    contentDialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      event.stopPropagation();
      contentCloseDialog();
    });
    contentDialog.addEventListener('close', contentDialogClosed);
  }

  function sceneOptions(entry) {
    return {
      layouts: state.selection.layout || [],
      themeEntryId: entry.section === 'layout' ? (state.selection.primary || 'WEB-01') : entry.id,
      sceneState: {
        bag: state.sceneBag,
        bought: state.sceneBought,
        toast: state.sceneToast,
        tasks: state.sceneTasks,
        openMenu: state.sceneOpenMenu,
        draft: state.sceneDraft,
        content: state.content,
      },
    };
  }

  function buildStudioPreview(entry, ignoreOverrides = false) {
    const pick = (familyId, slotId) => {
      if (ignoreOverrides) {
        if (slotId) return quickDefaultSlotVariant(entry.id, familyId, slotId) || (familyOf(familyId) && familyOf(familyId).default_variant) || null;
        return (familyOf(familyId) && familyOf(familyId).default_variant) || getChosenVariant(entry.id, familyId);
      }
      return slotId ? getDisplaySlotVariant(entry.id, familyId, slotId) : getChosenVariant(entry.id, familyId);
    };
    return window.DesignStudio.renderPreview(entry, pick, sceneOptions(entry));
  }

  function applyPreviewViewMode() {
    const root = previewHost && previewHost.querySelector('.dmp');
    if (root) root.dataset.dmpView = studioInspectMode ? 'inspect' : 'try';
    if (studioInspectMode) neutralizePreviewFocus(previewHost);
  }

  let previewSwapAnimations = [];

  // Variant switches are a continuity move, not a reveal: the old block stays
  // over the new one just long enough to cross-fade while the new block's own
  // height eases into place. Everything outside that one block is untouched.
  function settlePreviewSwaps() {
    if (!previewHost) return;
    for (const animation of previewSwapAnimations) {
      try { animation.cancel(); } catch {}
    }
    previewSwapAnimations = [];
    for (const layer of previewHost.querySelectorAll('.dm-preview-swap')) layer.remove();
    for (const fresh of previewHost.querySelectorAll('[data-dm-swap-fresh]')) {
      fresh.removeAttribute('data-dm-swap-fresh');
      fresh.style.removeProperty('height');
      fresh.style.removeProperty('overflow');
    }
  }

  function animatePreviewBlockSwap(oldNode, freshNode, oldHeight) {
    if (!previewHost || !oldNode || !freshNode || !freshNode.isConnected) return;
    if (studioPrefersReducedMotion()) return;
    const freshRect = freshNode.getBoundingClientRect();
    const hostRect = previewHost.getBoundingClientRect();
    const newHeight = freshRect.height;
    if (!newHeight) return;
    const duration = Math.max(1, (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--duration-instant')) || 100) * motionTimeScale());
    const easing = cssEasing('--ease-standard');
    // The old block becomes an inert picture of the previous variant. Strip its
    // ids and data-dmp-* handles first so the live block stays the only one any
    // locator or delegated handler can find while the picture fades out.
    for (const node of [oldNode, ...oldNode.querySelectorAll('*')]) {
      node.removeAttribute('id');
      for (const attr of [...node.attributes]) {
        if (!attr.name.startsWith('data-dmp-')) continue;
        node.setAttribute(`data-dm-ghost-${attr.name.slice(9)}`, attr.value);
        node.removeAttribute(attr.name);
      }
    }
    const layer = document.createElement('div');
    layer.className = 'dm-preview-swap';
    layer.setAttribute('aria-hidden', 'true');
    layer.inert = true;
    layer.style.top = `${freshRect.top - hostRect.top}px`;
    layer.style.height = `${oldHeight}px`;
    layer.appendChild(oldNode);
    previewHost.appendChild(layer);
    const animations = [
      freshNode.animate([{ opacity: 0 }, { opacity: 1 }], { duration, easing }),
      layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration, easing }),
    ];
    if (Math.abs(oldHeight - newHeight) > 0.5) {
      freshNode.setAttribute('data-dm-swap-fresh', '');
      freshNode.style.height = `${oldHeight}px`;
      freshNode.style.overflow = 'hidden';
      animations.push(freshNode.animate([
        { height: `${oldHeight}px` },
        { height: `${newHeight}px` },
      ], { duration, easing }));
    }
    previewSwapAnimations.push(...animations);
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      if (layer.isConnected) layer.remove();
      if (freshNode.hasAttribute('data-dm-swap-fresh')) {
        freshNode.removeAttribute('data-dm-swap-fresh');
        freshNode.style.removeProperty('height');
        freshNode.style.removeProperty('overflow');
      }
    };
    Promise.allSettled(animations.map((animation) => animation.finished)).then(finish);
    // Remove the old-block picture just before the cross-fade window closes.
    // Without this, a 100 ms post-swap sample can still see two task lists
    // (the old ghost + the live block) for a frame and count the old rows.
    window.setTimeout(finish, Math.max(1, duration - 10));
  }

  function renderStudioPreview(entryId) {
    const entry = byId.get(entryId);
    if (!entry || !previewHost || !window.DesignStudio) return;
    settlePreviewSwaps();
    const node = buildStudioPreview(entry);
    previewHost.replaceChildren(node);
    applyPreviewViewMode();
    applyTuningToPreview();
    if (activeStudioFamily) markStudioBlock(activeStudioFamily, false, activeStudioSlot);
    if (studioInspectMode) scheduleStudioReveal();
  }

  function patchStudioBlock(entryId, familyId, slotId) {
    const entry = byId.get(entryId);
    if (!entry || !previewHost || !window.DesignStudio) return null;
    settlePreviewSwaps();
    const old = previewHost.querySelector(`[data-dmp-family="${familyId}"]${slotId ? `[data-dmp-slot="${CSS.escape(slotId)}"]` : ''}`);
    if (!old) {
      renderStudioPreview(entryId);
      return null;
    }
    const oldRect = old.getBoundingClientRect();
    const oldTop = oldRect.top;
    const oldHeight = oldRect.height;
    const freshRoot = buildStudioPreview(entry);
    const fresh = freshRoot.querySelector(`[data-dmp-family="${familyId}"]${slotId ? `[data-dmp-slot="${CSS.escape(slotId)}"]` : ''}`);
    if (!fresh) {
      renderStudioPreview(entryId);
      return null;
    }
    old.replaceWith(fresh);
    applyPreviewViewMode();
    applyTuningToPreview();
    markStudioBlock(activeStudioFamily, false, activeStudioSlot);
    if (studioViewport) {
      const delta = fresh.getBoundingClientRect().top - oldTop;
      if (delta) studioViewport.scrollTop += delta;
    }
    animatePreviewBlockSwap(old, fresh, oldHeight);
    if (studioInspectMode) scheduleStudioReveal();
    return fresh;
  }

  function syncStudioBlockIndex() {
    if (!studioCompList) return;
    for (const button of $$('[data-dm-block-pick]', studioCompList)) {
      const familyId = button.dataset.dmBlockPick;
      const slotId = button.dataset.dmBlockSlot || null;
      button.setAttribute('aria-pressed', String(familyId === activeStudioFamily && (!slotId || slotId === activeStudioSlot)));
      const variantId = activeStudioEntry ? (slotId ? getSlotVariant(activeStudioEntry, familyId, slotId) : getChosenVariant(activeStudioEntry, familyId)) : null;
      const variant = getVariantObject(familyOf(familyId), variantId);
      const label = button.querySelector('[data-dm-block-variant]');
      if (label && variant) label.textContent = variant.label;
    }
  }

  const INSPECT_COLOR_VARS = {
    accent: 'accent', 'on-accent': 'onAccent', ink: 'ink', bg: 'bg', surface: 'surface', muted: 'muted',
    line: 'line', soft: 'soft', accent2: 'accent2', 'accent-text': 'accentText', 'on-accent2': 'onAccent2',
  };

  function paletteNameFor(entry, value) {
    if (!value) return '';
    const found = (entry.palette || []).find((p) => String(p.hex || '').toLowerCase() === String(value).toLowerCase());
    return found ? [found.label, found.hex].filter(Boolean).join(' · ') : '';
  }

  function motionPresetOf(id) {
    return (DATA.motion_presets || []).find((item) => item.id === id) || { id, name: id, motionClass: '', timing: '' };
  }

  function expandCssTokenText(text) {
    return String(text || '').replace(/--[a-z0-9-]+/g, (token) => {
      const value = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
      return value ? `${token} · ${value}` : token;
    });
  }

  let variantMoreOpen = false;

  function variantChip(family, variantId, currentId, className) {
    const meta = dm2VariantMeta(family, variantId);
    if (!meta) return '';
    return `<button class="${className || 'dm-variant'}" type="button" data-dm-variant="${escHtml(meta.id)}" aria-pressed="${meta.id === currentId}" aria-label="${escHtml(family.name_zh)}款式：${escHtml(meta.label)}">${escHtml(meta.label)}</button>`;
  }

  function renderVariantChooser(family, variantId, slotId) {
    const all = (family.variants || []).map((v) => v.id);
    const axisMeta = family.axes && window.DesignMenuDM2 && window.DesignMenuDM2.axisOptions ? window.DesignMenuDM2.axisOptions(family) : null;
    const current = dm2VariantMeta(family, variantId);
    const currentAxes = current && current.axes;
    const compat = family.axes && family.axes.compatible ? family.axes.compatible : null;
    const meaningKey = (family.axes && family.axes.meaning_key) || 'meaning';
    const currentMeaning = currentAxes ? currentAxes[meaningKey] : null;
    const allowedViews = compat && currentMeaning ? compat[currentMeaning] : null;
    let reps;
    if (axisMeta) {
      if (compat && allowedViews && currentAxes && window.DesignMenuDM2 && window.DesignMenuDM2.composeAxisId) {
        reps = allowedViews.slice(0, 3).map((view) => window.DesignMenuDM2.composeAxisId(family, { ...currentAxes, view })).filter((id) => id && isKnownVariant(family, id));
      } else {
        reps = ['solid', 'outline', 'outline+pill+block'].filter((id) => isKnownVariant(family, id));
      }
      if (!reps.length) reps = all.slice(0, 3);
    } else reps = all.slice(0, 3);
    if (!reps.includes(variantId) && isKnownVariant(family, variantId)) {
      if (reps.length < 3) reps.push(variantId); else reps[reps.length - 1] = variantId;
    }
    reps = [...new Set(reps)].slice(0, 3);
    const rest = all.filter((id) => !reps.includes(id));
    const hasMore = rest.length > 0 || (axisMeta && axisMeta.length);
    let compatNote = '';
    if (compat && axisMeta) {
      const meaningGroup = axisMeta.find((group) => group.key === meaningKey);
      const meaningOption = meaningGroup && meaningGroup.options.find((option) => option.id === currentMeaning);
      const viewGroup = axisMeta.find((group) => group.key === 'view');
      const allowedLabels = viewGroup ? viewGroup.options.filter((option) => (allowedViews || []).includes(option.id)).map((option) => option.label).join('、') : '';
      const blockedTotals = (family.axes.requires_total || []).filter((view) => !(allowedViews || []).includes(view));
      compatNote = `当前数据含义：${meaningOption ? meaningOption.label : currentMeaning}。先选含义，再给兼容视图；可用：${allowedLabels}。${blockedTotals.length ? (family.axes.missing_total_reason || '') : ''}`;
    }
    const axisCaption = (family.axes && family.axes.ui_caption) ? family.axes.ui_caption : '组合轴 · 点任意一轴即应用到当前槽位；旧 ID 仍是同一轴的别名。';
    const more = hasMore ? `<details class="dm-variant-more" data-dm-variant-more${variantMoreOpen ? ' open' : ''}>
      <summary>更多${axisMeta ? (family.id === 'number' ? ' · 含义与视图' : ' · 组合轴') : ''} <span aria-hidden="true">＋</span></summary>
      <div class="dm-variant-more__body">
        ${axisMeta ? `<p class="dm-variant-more__caption">${escHtml(axisCaption)}</p>
        <div class="dm-axis">${axisMeta.map((group) => `<div class="dm-axis__group" role="group" aria-label="${escHtml(group.label)}">
          <span class="dm-axis__label">${escHtml(group.label)}</span>
          ${group.options.map((option) => { const incompatible = compat && group.key === 'view' && allowedViews && !allowedViews.includes(option.id); return `<button class="dm-axis__btn" type="button" data-dm-axis="${escHtml(group.key)}" data-dm-axis-value="${escHtml(option.id)}" aria-pressed="${!!(currentAxes && currentAxes[group.key] === option.id)}"${incompatible ? ' disabled title="当前数据含义下缺总量或视图不兼容" aria-describedby="dm-axis-note"' : ''}>${escHtml(option.label)}</button>`; }).join('')}
        </div>`).join('')}</div>
        ${compatNote ? `<p class="dm-variant-more__caption dm-axis__note" id="dm-axis-note" data-dm-axis-note>${escHtml(compatNote)}</p>` : ''}
        <p class="dm-variant-more__caption dm-axis__mapping">${escHtml(current && current.hint ? current.hint : '')}</p>` : ''}
        ${rest.length ? `<p class="dm-variant-more__caption">其余同族小样</p><div class="dm-variant-more__rest">${rest.map((id) => variantChip(family, id, variantId)).join('')}</div>` : ''}
      </div>
    </details>` : '';
    return `<div class="dm-comp__variants dm-inspector__variants" role="group" aria-label="${escHtml(family.name_zh)}的款式">
      <span class="dm-inspector__variants-label">${slotId ? `先看三种小样 · 点选即应用到 ${escHtml(slotId)}` : `先看三种小样 · ${escHtml(family.variants.length)} 种旧款 ID 仍可用`}</span>
      ${reps.map((id) => variantChip(family, id, variantId)).join('')}
      ${more}
    </div>`;
  }

  function renderProvenance(family, entryId, familyId, slotId) {
    if (!slotId) return '<p class="dm-insp__provenance" data-dm-provenance>来源：项目 / 主风格默认（款式选择未写进提示词）</p>';
    const slotPick = state.slotPicks[entryId] && state.slotPicks[entryId][slotId];
    const familyPick = state.componentPicks[entryId] && state.componentPicks[entryId][familyId];
    const source = slotPick ? '局部覆盖' : (familyPick ? '主风格 · 同族组件点选' : '主风格 · 槽位默认');
    return `<p class="dm-insp__provenance" data-dm-provenance>当前来源：${escHtml(source)} · 项目 tokens / 可访问性始终优先</p>`;
  }

  function renderInspector(entry, familyId) {
    if (!studioInspector) return;
    const family = familyOf(familyId);
    if (!family) {
      studioInspector.replaceChildren();
      studioInspector.removeAttribute('data-dm-inspected');
      delete studioInspector.dataset.dmComp;
      return;
    }
    const activeSlotMeta = activeStudioSlot ? slotMetaOf(entry.id, activeStudioSlot) : null;
    const slotId = activeSlotMeta && activeSlotMeta.family === familyId ? activeStudioSlot : '';
    const variantId = slotId ? getDisplaySlotVariant(entry.id, familyId, slotId) : getChosenVariant(entry.id, familyId);
    const variant = getVariantObject(family, variantId);
    const index = (entry.components || []).indexOf(familyId);
    const theme = (window.DesignStudio && window.DesignStudio.theme(entry)) || {};
    for (const [key, themeKey] of Object.entries(INSPECT_COLOR_VARS)) {
      if (theme[themeKey]) studioInspector.style.setProperty(`--dmp-${key}`, theme[themeKey]);
      else studioInspector.style.removeProperty(`--dmp-${key}`);
    }
    const colors = (family.design && family.design.colors) || [];
    const colorRows = colors.map((key) => {
      const themeKey = INSPECT_COLOR_VARS[key] || key;
      const value = theme[themeKey] || '';
      if (!value) return '';
      return `<li class="dm-insp__token"><span class="dm-insp__swatch" data-role="${escHtml(key)}" aria-hidden="true"></span><code>--dmp-${escHtml(key)}</code><span class="dm-insp__tokenval">${escHtml(value)}</span></li>`;
    }).join('');
    const originalPaletteRows = (entry.palette || []).map((p) => `<li class="dm-insp__token dm-insp__paletteitem"><span class="dm-insp__swatch" style="background:${escHtml(p.hex || 'transparent')}" aria-hidden="true"></span><code>${escHtml(p.role || '')}</code><span class="dm-insp__tokenval">${escHtml(p.label || '')} · ${escHtml(p.hex || '')}</span></li>`).join('');
    const variantChooser = renderVariantChooser(family, variantId, slotId);
    const provenanceLine = renderProvenance(family, entry.id, familyId, slotId);
    const slotPick = slotId && state.slotPicks[entry.id] ? state.slotPicks[entry.id][slotId] : null;
    const slotReset = slotId ? `<button class="dm-insp__reset" type="button" data-dm-slot-reset="${escHtml(slotId)}"${slotPick ? '' : ' hidden'}>↶ 恢复继承</button>` : '';
    const refs = (family.refs || []).map((ref) => `<a class="dm-comp__ref-link" href="${escHtml(ref.url)}" target="_blank" rel="noopener noreferrer" aria-label="${escHtml(ref.name)} 参考实现：${escHtml(ref.note || '')}" title="${escHtml(ref.note || '')}">${escHtml(ref.name)} ↗</a>`).join('');
    const motionTriggers = motionTriggersOf(family);
    const motionChoice = effectiveMotionChoice(entry.id, slotId, family);
    const selectedMotionTrigger = motionTriggers.includes(motionChoice.trigger) ? motionChoice.trigger : (motionTriggers[0] || '');
    const selectedMotionPick = motionPickForTrigger(family, selectedMotionTrigger);
    const selectedMotionMeta = selectedMotionPick ? motionPresetOf(selectedMotionPick.preset) : null;
    const localMotion = slotId ? slotMotionOverride(entry.id, slotId) : null;
    const motionRows = (family.motions || []).map(({ preset, trigger }) => {
      const meta = motionPresetOf(preset);
      return `<li class="dm-insp__motion"><div><span class="dm-insp__motion-name">${escHtml(preset)} ${escHtml(meta.name || '')} <span class="dm-insp__source">本站实现</span></span><span class="dm-insp__motion-timing">${escHtml(meta.timing || '')} · ${escHtml(trigger || '')}</span></div><button class="dm-insp__replay" type="button" data-dm-replay="${escHtml(preset)}" aria-label="重播 ${escHtml(family.name_zh)} 的 ${escHtml(meta.name || preset)}">↻ 重播</button></li>`;
    }).join('');
    const motionTriggerUI = motionTriggers.length && selectedMotionPick
      ? `<div class="dm-insp__triggerrow"><label class="dm-insp__triggerlabel" for="dm-motion-trigger">触发事件</label><select class="dm-insp__triggerselect" id="dm-motion-trigger" data-dm-motion-trigger>${motionTriggers.map((trigger) => `<option value="${escHtml(trigger)}"${trigger === selectedMotionTrigger ? ' selected' : ''}>${escHtml(trigger)}</option>`).join('')}</select><button class="dm-insp__trial" type="button" data-dm-motion-trial>▶ 试用这个触发</button>${slotId ? `<button class="dm-insp__replay" type="button" data-dm-motion-inherit${localMotion ? '' : ' hidden'}>沿用全局</button>` : ''}</div><p class="ds-type-caption dm-insp__triggernote" data-dm-motion-trial-note>试用：${escHtml(selectedMotionTrigger)} → ${escHtml(selectedMotionPick.preset)} ${escHtml(selectedMotionMeta.name || '')} · ${escHtml(selectedMotionMeta.timing || '')}</p><p class="ds-type-caption dm-insp__triggernote" data-dm-motion-scope-note>${localMotion ? `本对象覆盖：${escHtml(selectedMotionTrigger)} → ${escHtml(selectedMotionPick.preset)}；其他位置沿用全局。` : `沿用全局：${escHtml(selectedMotionTrigger)} → ${escHtml(selectedMotionPick.preset)}${slotId ? '；改成另一个触发只影响当前对象。' : '（无槽位 · 本族唯一样本）。'}`}</p><p class="ds-type-caption dm-insp__triggernote" data-dm-motion-missing hidden></p>`
      : '';
    const motionEvidence = entry.motion ? (/静态推断|未核实|未验证|可推断|推断/.test(String(entry.motion)) ? '静态推断' : '采集观察') : '';
    const motionNote = entry.motion ? `<p class="ds-type-caption dm-insp__motion-note" data-dm-motion-evidence="${motionEvidence}"><span class="dm-insp__source">${motionEvidence}</span> 整卡动效气质：${escHtml(String(entry.motion).replace(/^静态推断[：:]\s*/, ''))}</p>` : '';
    const motionLegend = family.motions && family.motions.length || entry.motion
      ? '<p class="ds-type-caption dm-insp__evidencelegend">来源：本站实现＝可在当前组件试用；采集观察／静态推断＝原卡描述的证据等级。</p>'
      : '';
    const noteItem = (key, label, modifier) => {
      const items = family.notes && family.notes[key] ? family.notes[key] : [];
      if (!items.length) return '';
      return `<div class="dm-insp__note dm-insp__note--${modifier}"><dt>${escHtml(label)}</dt><dd><ul>${items.map((item) => `<li>${escHtml(item)}</li>`).join('')}</ul></dd></div>`;
    };
    const type = entry.type || {};
    const displayName = type.display || entry.display || '';
    const bodyName = type.body || entry.body || '';
    const scaleNote = type.scale_note || entry.scale_note || '';
    const cardSignatures = (entry.signatures || []).map((item) => `<li>${escHtml(item)}</li>`).join('');
    const cardLayout = entry.layout || '';
    const tuneRow = (key, label, options) => `<div class="dm-tune__group" role="group" aria-label="${escHtml(label)}"><span class="dm-tune__label">${escHtml(label)}</span>${options.map(([value, text]) => `<button class="dm-tune__btn" type="button" data-dm-tune="${escHtml(key)}" data-dm-tune-value="${escHtml(value)}" aria-pressed="${state.tuning[key] === value}">${escHtml(text)}</button>`).join('')}</div>`;
    const designFont = [...new Set([displayName, bodyName].filter(Boolean))].join(' / ') || '沿用页面字体';
    const radiusText = expandCssTokenText(family.design && family.design.radius);
    const densityText = expandCssTokenText(family.design && family.design.density);
    const originalRow = entry.id === 'WEB-01' && quickCarouselAvailable()
      ? `<div class="dm-insp__original">
          <button class="ds-btn ds-btn--secondary dm-quick__hold" type="button" data-dm-original-hold aria-pressed="false" disabled>按住看原版</button>
          <button class="ds-btn ds-btn--ghost" type="button" data-dm-original-toggle aria-pressed="false" disabled>点一下看原版</button>
          <span class="ds-type-caption dm-quick__original-state" data-dm-original-state hidden>正在看原版 · 松开或按 Esc 回到当前</span>
        </div>`
      : '';
    studioInspector.dataset.dmComp = familyId;
    studioInspector.dataset.dmInspected = familyId;
    studioInspector.dataset.dmSlot = slotId;
    studioInspector.setAttribute('aria-label', `${family.name_zh} 组件检查器`);
    studioInspector.innerHTML = `
      <nav class="dm-insp__nav" aria-label="检查器分区">
        <button class="dm-insp__navbtn" type="button" data-dm-insp-jump="component">组件</button>
        <button class="dm-insp__navbtn" type="button" data-dm-insp-jump="design">设计</button>
        <button class="dm-insp__navbtn" type="button" data-dm-insp-jump="motion">动效</button>
        <button class="dm-insp__navbtn" type="button" data-dm-insp-jump="notes">事项</button>
      </nav>
      <header class="dm-inspector__head">
        <p class="ds-type-caption dm-inspector__kicker"><span class="dm-inspector__path">${escHtml(entry.id)} › ${escHtml(slotId || familyId)}</span> · ${String(index + 1).padStart(2, '0')} · ${escHtml(family.atlas_id)} · ${escHtml(family.name)} · <span data-dm-insp-variant-label>${escHtml(variant ? variant.label : '')}</span></p>
        <h3 class="ds-type-title-sm" id="dm-inspector-title">${escHtml(family.name_zh)}</h3>
        <p class="ds-type-body-sm ds-muted">${escHtml(family.summary || '')}</p>
        ${variantChooser}
        <p class="dm-comp__hint" data-dm-comp-hint>${escHtml(variant ? variant.hint : '')}</p>
        ${provenanceLine}
        ${slotReset}
        ${originalRow}
        <div class="dm-comp__actions">
          <button class="ds-btn ds-btn--secondary dm-comp__add" type="button" data-dm-comp-add="${escHtml(familyId)}" aria-pressed="${String(isComponentPicked(entry.id, familyId, slotId || undefined))}">＋ 点菜组件</button>
          <span class="dm-comp__status"></span>
        </div>
        <div class="dm-tune" role="group" aria-label="预览微调">
          ${tuneRow('density', '密度', [['comfortable', '舒适'], ['compact', '紧凑']])}
          ${tuneRow('scale', '字级', [['compact', '小'], ['standard', '标准'], ['display', '大']])}
        </div>
      </header>
      <div class="dm-insp__grid">
        <section class="dm-insp__sec" data-dm-insp="component" aria-labelledby="dm-insp-h-component">
          <h4 class="dm-insp__title" id="dm-insp-h-component">组件</h4>
          <dl class="dm-insp__facts">
            <div><dt>家族</dt><dd>${escHtml(family.name_zh)} · ${escHtml(family.group)}</dd></div>
            <div><dt>Atlas</dt><dd><a href="atlas.html#${escHtml(family.atlas_id)}" target="_blank" rel="noopener noreferrer">${escHtml(family.atlas_id)} · ${escHtml(family.name)}</a></dd></div>
            <div><dt>款式</dt><dd>${escHtml(variant ? variant.label : '')} <code>${escHtml(variantId || '')}</code></dd></div>
          </dl>
          ${refs ? `<p class="dm-inspector__refs"><span>参考实现</span>${refs}</p>` : ''}
        </section>
        <section class="dm-insp__sec" data-dm-insp="design" aria-labelledby="dm-insp-h-design">
          <h4 class="dm-insp__title" id="dm-insp-h-design">设计</h4>
          <p class="ds-type-caption dm-insp__caption">预览解析（含可读性修正）</p>
          <ul class="dm-insp__tokens">${colorRows || '<li class="ds-type-caption">本卡没有配色数据，沿用页面 theme。</li>'}</ul>
          <dl class="dm-insp__metrics">
            <div><dt>字体</dt><dd>${escHtml(designFont)}<span> · ${escHtml((family.design && family.design.type) || '')}</span></dd></div>
            <div><dt>形状</dt><dd>${escHtml(radiusText || '—')}</dd></div>
            <div><dt>密度</dt><dd>${escHtml(densityText || '—')}</dd></div>
          </dl>
          ${originalPaletteRows ? `<details class="dm-insp__more"><summary>这张卡的原始色板 · ${entry.palette.length} 色</summary><ul class="dm-insp__tokens dm-insp__palette">${originalPaletteRows}</ul></details>` : ''}
          ${scaleNote ? `<details class="dm-insp__more"><summary>这张卡的字阶观察</summary><p class="ds-type-caption">${escHtml(scaleNote)}</p></details>` : ''}
          ${cardLayout ? `<details class="dm-insp__more"><summary>这张卡的构图细节</summary><p class="ds-type-caption">${escHtml(cardLayout)}</p></details>` : ''}
          ${cardSignatures ? `<details class="dm-insp__more"><summary>这张卡的 ${entry.signatures.length} 条签名手法</summary><ul class="dm-insp__signatures">${cardSignatures}</ul></details>` : ''}
        </section>
        <section class="dm-insp__sec" data-dm-insp="motion" aria-labelledby="dm-insp-h-motion">
          <h4 class="dm-insp__title" id="dm-insp-h-motion">动效</h4>
          <div class="dm-insp__motionctl">
            <div class="dm-insp__levelrow">
              <span class="dm-insp__levellabel">动效强度</span>
              <div class="dm-insp__levels" role="group" aria-label="动效强度">
                <button class="dm-motion-option" type="button" data-dm-motion-level="calm" aria-pressed="${currentMotionLevel() === 'calm'}">克制</button>
                <button class="dm-motion-option" type="button" data-dm-motion-level="standard" aria-pressed="${currentMotionLevel() === 'standard'}">标准</button>
                <button class="dm-motion-option" type="button" data-dm-motion-level="expressive" aria-pressed="${currentMotionLevel() === 'expressive'}">生动</button>
              </div>
              <button class="dm-motion-replay" type="button" data-dm-motion-replay>↻ 重播当前</button>
            </div>
            <p class="ds-type-caption dm-insp__motionnote" data-dm-motion-note></p>
          </div>
          ${motionTriggerUI}
          <ul class="dm-insp__motion-list">${motionRows || '<li class="ds-type-caption">本块还没有动效预设。</li>'}</ul>
          ${motionNote}
          ${motionLegend}
        </section>
        <section class="dm-insp__sec" data-dm-insp="notes" aria-labelledby="dm-insp-h-notes">
          <h4 class="dm-insp__title" id="dm-insp-h-notes">事项</h4>
          <dl class="dm-insp__notes">
            ${noteItem('do', '宜', 'do')}
            ${noteItem('avoid', '忌', 'avoid')}
            ${noteItem('a11y', '无障碍', 'a11y')}
          </dl>
        </section>
      </div>`;
    studioInspector.dataset.dmMotionScope = slotId ? (localMotion ? 'local' : 'inherit') : 'family';
    if (studioPrefersReducedMotion()) {
      for (const button of $$('[data-dm-replay]', studioInspector)) button.disabled = true;
    }
    if (originalRow) syncQuickOriginalUI();
  }

  // The slot id only applies to the family currently shown in the inspector.
  function inspectedMotionSlot(familyId) {
    if (!activeStudioSlot || !activeStudioEntry) return '';
    const meta = entrySlotMeta(activeStudioEntry, activeStudioSlot);
    return meta && meta.family === (familyId || activeStudioFamily) ? activeStudioSlot : '';
  }

  // Patch the trigger-row text/state after a select change without rebuilding
  // the inspector (keeps focus on the select).
  function updateMotionChoiceUI() {
    if (!studioInspector || !activeStudioEntry || !activeStudioFamily) return;
    const family = familyOf(activeStudioFamily);
    const triggers = motionTriggersOf(family);
    if (!triggers.length) return;
    const slotId = inspectedMotionSlot(activeStudioFamily);
    const choice = effectiveMotionChoice(activeStudioEntry, activeStudioSlot, family);
    const pick = motionPickForTrigger(family, choice.trigger);
    if (!pick) return;
    const meta = motionPresetOf(pick.preset);
    const select = studioInspector.querySelector('[data-dm-motion-trigger]');
    if (select && triggers.includes(choice.trigger)) select.value = choice.trigger;
    const note = studioInspector.querySelector('[data-dm-motion-trial-note]');
    if (note) note.textContent = `试用：${choice.trigger} → ${pick.preset} ${meta.name || ''} · ${meta.timing || ''}`;
    const local = slotId ? slotMotionOverride(activeStudioEntry, slotId) : null;
    const scope = studioInspector.querySelector('[data-dm-motion-scope-note]');
    if (scope) scope.textContent = local
      ? `本对象覆盖：${choice.trigger} → ${pick.preset}；其他位置沿用全局。`
      : `沿用全局：${choice.trigger} → ${pick.preset}${slotId ? '；改成另一个触发只影响当前对象。' : '（无槽位 · 本族唯一样本）。'}`;
    const inherit = studioInspector.querySelector('[data-dm-motion-inherit]');
    if (inherit) inherit.hidden = !local;
    studioInspector.dataset.dmMotionScope = slotId ? (local ? 'local' : 'inherit') : 'family';
    const missing = studioInspector.querySelector('[data-dm-motion-missing]');
    if (missing) missing.hidden = true;
  }

  function renderBlockIndex(entryId) {
    if (!studioCompList) return;
    const entry = byId.get(entryId);
    if (!entry) return;
    studioCompList.replaceChildren();
    studioCompList.className = 'dm-block-index';
    studioCompList.setAttribute('role', 'group');
    const sceneTargets = previewHost ? $$('[data-dmp-slot]', previewHost) : [];
    const indexSummary = studioCompList.closest('details')?.querySelector('summary');
    if (sceneTargets.length) {
      studioCompList.setAttribute('aria-label', `本页可检查对象（${sceneTargets.length}）`);
      if (indexSummary) indexSummary.textContent = `组件索引 · ${sceneTargets.length} 个对象`;
      sceneTargets.forEach((target, index) => {
        const familyId = target.dataset.dmpFamily;
        const family = familyOf(familyId);
        const slotId = target.dataset.dmpSlot;
        if (!family || !slotId) return;
        const variantId = target.dataset.dmpVariant || getSlotVariant(entry.id, familyId, slotId);
        const variant = getVariantObject(family, variantId);
        const button = el('button', 'dm-block-index__btn');
        button.type = 'button';
        button.dataset.dmBlockPick = familyId;
        button.dataset.dmBlockSlot = slotId;
        button.setAttribute('aria-controls', 'dm-studio-inspector');
        button.setAttribute('aria-pressed', String(familyId === activeStudioFamily && slotId === activeStudioSlot));
        button.innerHTML = `<span class="dm-block-index__num">${String(index + 1).padStart(2, '0')}</span><span class="dm-block-index__text"><span class="dm-block-index__name">${escHtml(slotLabel(entry, slotId))}</span><span class="dm-block-index__variant" data-dm-block-variant>${escHtml(family.name_zh)} · ${escHtml(variant ? variant.label : '')}</span></span>`;
        studioCompList.appendChild(button);
      });
      syncStudioBlockIndex();
      return;
    }
    const recipe = entry.components || [];
    studioCompList.setAttribute('aria-label', `本卡组件索引（${recipe.length}）`);
    if (indexSummary) indexSummary.textContent = `组件索引 · ${recipe.length} 个对象`;
    if (!recipe.length) {
      studioCompList.appendChild(el('p', 'dm-studio__empty', '这张卡还没有组件归类。'));
      return;
    }
    for (const familyId of recipe) {
      const family = familyOf(familyId);
      if (!family) continue;
      const variant = getVariantObject(family, getChosenVariant(entry.id, familyId));
      const button = el('button', 'dm-block-index__btn');
      button.type = 'button';
      button.dataset.dmBlockPick = familyId;
      button.setAttribute('aria-controls', 'dm-studio-inspector');
      button.setAttribute('aria-pressed', String(familyId === activeStudioFamily));
      const index = recipe.indexOf(familyId);
      button.innerHTML = `<span class="dm-block-index__num">${String(index + 1).padStart(2, '0')}</span><span class="dm-block-index__text"><span class="dm-block-index__name">${escHtml(family.name_zh)}</span><span class="dm-block-index__variant" data-dm-block-variant>${escHtml(variant ? variant.label : '')}</span></span>`;
      studioCompList.appendChild(button);
    }
    syncStudioBlockIndex();
  }

  function selectStudioBlock(familyId, options = {}) {
    const entry = activeStudioEntry ? byId.get(activeStudioEntry) : null;
    if (!entry || !(entry.components || []).includes(familyId)) return;
    cancelAllMotionReplays();
    let nextSlot = options.slot || null;
    if (!nextSlot && previewHost) {
      const target = previewHost.querySelector(`[data-dmp-family="${familyId}"]`);
      nextSlot = target ? (target.dataset.dmpSlot || null) : null;
    }
    const previous = activeStudioFamily;
    const previousSlot = activeStudioSlot;
    activeStudioFamily = familyId;
    activeStudioSlot = nextSlot;
    replayCursor = 0;
    studioInspectedByEntry.set(entry.id, familyId);
    if (activeStudioTab !== 'components') setStudioTab('components');
    markStudioBlock(familyId, options.scroll === 'center', activeStudioSlot);
    syncStudioBlockIndex();
    renderInspector(entry, familyId);
    updateStudioPickState();
    syncMotionUI();
    if (studioLive && !options.silent) {
      const family = familyOf(familyId);
      const variant = getVariantObject(family, activeStudioSlot ? getDisplaySlotVariant(entry.id, familyId, activeStudioSlot) : getChosenVariant(entry.id, familyId));
      studioLive.textContent = `已打开 ${activeStudioSlot ? `${activeStudioSlot} · ` : ''}${family.name_zh} 组件 · ${family.atlas_id} · ${variant ? variant.label : ''}`;
    }
    if ((previous !== familyId || previousSlot !== activeStudioSlot) && studioInspector && !studioPrefersReducedMotion()) {
      const style = getComputedStyle(document.documentElement);
      studioInspector.animate([
        { opacity: 0.4, transform: 'translateY(var(--space-4))' },
        { opacity: 1, transform: 'translateY(var(--space-0))' },
      ], { duration: (parseFloat(style.getPropertyValue('--duration-standard')) || 200) * motionTimeScale(), easing: style.getPropertyValue('--ease-standard').trim() || 'ease' });
    }
    if (options.revealInspector !== false && studioInspector && studioPanelComponents) {
      requestAnimationFrame(() => {
        const scroller = window.innerWidth < 840 && studioSide ? studioSide : studioPanelComponents;
        const box = scroller.getBoundingClientRect();
        const rect = studioInspector.getBoundingClientRect();
        let delta = 0;
        if (rect.top < box.top) delta = rect.top - box.top;
        else if (rect.bottom > box.bottom) delta = rect.bottom - box.bottom;
        if (!delta) return;
        scroller.scrollTo({
          top: Math.max(0, scroller.scrollTop + delta),
          behavior: studioPrefersReducedMotion() ? 'auto' : 'smooth',
        });
      });
    }
    if (studioInspectMode) scheduleStudioReveal(options.scroll === 'center' ? { center: true } : {});
  }

  function activateStudioFamily(familyId) {
    const target = previewHost ? previewHost.querySelector(`[data-dmp-family="${familyId}"]`) : null;
    selectStudioBlock(familyId, { scroll: 'center', slot: target && target.dataset.dmpSlot });
  }

  function setStudioTab(tab, options = {}) {
    const next = tab === 'details' ? 'details' : 'components';
    const previous = activeStudioTab;
    activeStudioTab = next;
    for (const button of studioTabs) {
      const on = button.id === `dm-studio-tab-${activeStudioTab}`;
      button.setAttribute('aria-selected', String(on));
      button.tabIndex = on ? 0 : -1;
    }
    if (studioPanelComponents) studioPanelComponents.hidden = activeStudioTab !== 'components';
    if (studioPanelDetails) studioPanelDetails.hidden = activeStudioTab !== 'details';
    if (options.animate !== false && previous !== next) {
      if (window.innerWidth < 840 && studioSide && studioTabs.length) {
        studioSide.scrollTop = 0;
        const tabsTop = studioTabs[0].getBoundingClientRect().top - studioSide.getBoundingClientRect().top;
        studioSide.scrollTop = Math.max(0, tabsTop);
      } else {
        const panel = activeStudioTab === 'details' ? studioPanelDetails : studioPanelComponents;
        if (panel) panel.scrollTop = 0;
      }
    }
    if (options.focusTab && studioTabs.length) {
      const current = studioTabs.find((button) => button.getAttribute('aria-selected') === 'true');
      if (current) current.focus();
    }
    positionStudioTabIndicator(options.animate !== false && previous !== next);
  }

  function positionStudioTabIndicator(animate) {
    if (!studioTabs.length) return;
    const current = studioTabs.find((button) => button.getAttribute('aria-selected') === 'true');
    const indicator = $('.dm-studio__tab-indicator');
    if (!current || !indicator) return;
    const left = current.offsetLeft;
    const width = current.offsetWidth;
    if (!width) return;
    const oldLeft = parseFloat(indicator.dataset.left || 'NaN');
    const oldWidth = parseFloat(indicator.dataset.width || 'NaN');
    indicator.style.transform = `translateX(${left}px)`;
    indicator.style.width = `${width}px`;
    indicator.dataset.left = String(left);
    indicator.dataset.width = String(width);
    if (animate && !studioPrefersReducedMotion() && Number.isFinite(oldLeft) && Number.isFinite(oldWidth) && oldWidth > 0) {
      indicator.animate([
        { transform: `translateX(${oldLeft}px) scaleX(${oldWidth / width})` },
        { transform: `translateX(${left}px) scaleX(1)` },
      ], { duration: 200 * motionTimeScale(), easing: (getComputedStyle(document.documentElement).getPropertyValue('--ease-standard') || 'ease').trim() });
    }
  }

  function setStudioMode(mode) {
    const previous = activeStudioMode;
    activeStudioMode = mode === 'shots' ? 'shots' : 'live';
    const changed = previous !== activeStudioMode;
    syncStudioModeButtons();
    if (previewHost) previewHost.hidden = activeStudioMode !== 'live';
    if (shotsHost) shotsHost.hidden = activeStudioMode !== 'shots';
    if (studioViewport) studioViewport.scrollTop = 0;
    if (changed && studioViewport && !studioPrefersReducedMotion()) {
      const target = activeStudioMode === 'shots' ? shotsHost : previewHost;
      if (target) {
        const style = getComputedStyle(document.documentElement);
        target.animate([
          { opacity: 0.3, transform: `translateX(calc(var(--space-8) * ${activeStudioMode === 'shots' ? '1' : '-1'}))` },
          { opacity: 1, transform: 'translateX(var(--space-0))' },
        ], { duration: 200 * motionTimeScale(), easing: style.getPropertyValue('--ease-standard').trim() || 'ease' });
      }
    }
  }

  function syncStudioModeButtons() {
    for (const button of studioModes) {
      const on = studioInspectMode
        ? button.id === 'dm-studio-inspect'
        : button.dataset.dmStudioMode === activeStudioMode;
      button.setAttribute('aria-pressed', String(on));
    }
  }

  function updateStudioPickState() {
    if (!activeStudioEntry || !studioInspector) return;
    for (const button of $$('[data-dm-comp-add]', studioInspector)) {
      const familyId = button.dataset.dmCompAdd;
      const family = familyOf(familyId);
      const on = isComponentPicked(activeStudioEntry, familyId, activeStudioSlot || undefined);
      button.setAttribute('aria-pressed', String(on));
      button.textContent = on ? '✓ 已点菜' : '＋ 点菜组件';
      button.setAttribute('aria-label', on ? `从我的菜单移除 ${family ? family.name_zh : '组件'}` : `点菜组件 ${family ? family.name_zh : ''}`.trim());
      const status = button.closest('.dm-comp__actions')?.querySelector('.dm-comp__status');
      if (status) status.textContent = on ? '已加入我的菜单' : '';
    }
    if (studioAddStatus) {
      const count = pickedComponents().filter((item) => item.entry.id === activeStudioEntry).length;
      studioAddStatus.textContent = count ? `本卡已点菜 ${count} 个` : '';
    }
    syncQuickRail();
  }

  function renderStudioComponentList(entryId) {
    renderBlockIndex(entryId);
  }

  function buildStudio(entry) {
    variantMoreOpen = false;
    quickOriginalHeld = false;
    quickOriginalSticky = false;
    quickOriginalPointerId = null;
    if (previewHost) {
      previewHost.removeAttribute('inert');
      delete previewHost.dataset.dmOriginalView;
    }
    if (activeStudioEntry !== entry.id) {
      state.sceneBag = 0;
      state.sceneBought = false;
      state.sceneTasks = ((window.DesignStudio && window.DesignStudio.sceneVariants && window.DesignStudio.sceneVariants.DEFAULT_TASKS) || []).map((task) => ({ ...task }));
    }
    state.sceneToast = '';
    state.sceneOpenMenu = null;
    state.sceneDraft = '';
    studioInspectMode = false;
    if (studioShell) studioShell.classList.remove('is-inspecting');
    setMobileSheet('overview', { silent: true });
    activeStudioEntry = entry.id;
    activeStudioSlot = null;
    const remembered = studioInspectedByEntry.get(entry.id);
    activeStudioFamily = remembered && (entry.components || []).includes(remembered)
      ? remembered
      : (entry.components || [])[0] || null;
    activeStudioTab = 'components';
    activeStudioMode = 'live';
    buildDetail(entry);
    if (detailId) detailId.textContent = entry.id;
    if (detailSection) {
      const sec = sectionById.get(entry.section);
      detailSection.textContent = sec ? sec.label : entry.section;
    }
    if (studioSummary) studioSummary.textContent = entry.summary || '';
    if (studioCompCount) {
      const componentCount = (entry.components || []).length;
      studioCompCount.textContent = String(componentCount);
      studioCompCount.setAttribute('aria-label', `本卡 ${componentCount} 个组件`);
    }
    if (studioCompNote) {
      studioCompNote.textContent = entry.component_note ? `组件归类：${entry.component_note}` : '';
      studioCompNote.hidden = !entry.component_note;
    }
    if (studioAdd) {
      studioAdd.dataset.dmAdd = entry.id;
      studioAdd.setAttribute('aria-pressed', String(isSelected(entry.id)));
    }
    if (studioAddStatus) studioAddStatus.textContent = '';
    renderStudioPreview(entry.id);
    if (previewHost) {
      const targets = $$('[data-dmp-slot]', previewHost);
      if (targets.length) {
        if (!targets.some((target) => target.dataset.dmpFamily === activeStudioFamily)) activeStudioFamily = targets[0].dataset.dmpFamily;
        const firstTarget = targets.find((target) => target.dataset.dmpFamily === activeStudioFamily);
        activeStudioSlot = firstTarget ? firstTarget.dataset.dmpSlot || null : null;
        markStudioBlock(activeStudioFamily, false, activeStudioSlot);
      }
    }
    renderStudioShots(entry);
    renderBlockIndex(entry.id);
    renderInspector(entry, activeStudioFamily);
    setStudioTab('components', { animate: false });
    setStudioMode('live');
    syncStudioBlockIndex();
    updateStudioPickState();
    syncTuningUI();
    syncMotionUI();
    renderQuickRail(entry);
    syncContentUi();
    const inspectToggle = $('#dm-studio-inspect');
    if (inspectToggle) inspectToggle.setAttribute('aria-pressed', 'false');
    if (studioViewport) studioViewport.classList.remove('is-inspecting');
    if (studioPanelComponents) studioPanelComponents.scrollTop = 0;
    if (studioPanelDetails) studioPanelDetails.scrollTop = 0;
    if (studioSide) studioSide.scrollTop = 0;
    if (studioLive) studioLive.textContent = '';
    if (studioFlash) { studioFlash.hidden = true; studioFlash.textContent = ''; }
    window.clearTimeout(studioFlashTimer);
  }

  const MOTION_REF_HOME = {
    'MR-01': 'Studio 标签指示条',
    'MR-02': '实时预览 / 参考原图 切换',
    'MR-03': '按钮按下与勾选强调',
    'MR-04': '底部菜单 dock 的出现',
    'MR-05': '标签选中时的图标微动',
    'MR-06': '点菜按钮与计数反馈',
    'MR-07': '块检查器的折叠节奏',
    'MR-08': '实时预览 ↔ 参考原图转场',
    'MR-09': '重播与整页反馈语汇',
  };

  function renderMotionRefs() {
    if (!motionRefsList) return;
    const refs = DATA.component_system && Array.isArray(DATA.component_system.motion_refs) ? DATA.component_system.motion_refs : [];
    motionRefsList.innerHTML = refs.map((ref) => `<article class="dm-motionref" data-dm-motion-ref="${escHtml(ref.id)}">
      <div class="dm-motionref__head"><span class="dm-motionref__id">${escHtml(ref.id)}</span><h4 class="ds-type-title-sm">${escHtml(ref.name_zh)}</h4><span class="dm-motionref__platform">${escHtml(ref.platform)}</span></div>
      <p class="ds-type-caption dm-motionref__name">${escHtml(ref.name)} · ${escHtml(ref.repo || '')}</p>
      <p class="dm-motionref__note">${escHtml(ref.note || '')}</p>
      <p class="ds-type-caption dm-motionref__caution">${escHtml(ref.caution || '')}</p>
      <p class="ds-type-caption dm-motionref__home"><b>Studio 落地：</b>${escHtml(MOTION_REF_HOME[ref.id] || '')}</p>
      <a class="dm-motionref__link" href="${escHtml(ref.url)}" target="_blank" rel="noopener noreferrer" aria-label="${escHtml(ref.name)} 来源 GitHub">来源 ↗</a>
    </article>`).join('');
  }

  let replayCursor = 0;
  let motionTriggerChoice = '';
  // One cleanup record per animated element. A new replay on the same element
  // replaces only that element's record; other objects keep their animation.
  const motionReplays = new Map();
  let lastHoverMotionTarget = null;

  function motionTriggersOf(family) {
    return [...new Set(((family && family.motions) || []).map((item) => item.trigger).filter(Boolean))];
  }

  function motionPickForTrigger(family, trigger) {
    const presets = (family && family.motions) || [];
    return presets.find((item) => item.trigger === trigger) || presets[0] || null;
  }

  function defaultMotionPick(family) {
    return ((family && family.motions) || [])[0] || null;
  }

  // Short object labels for feedback, derived from the slot/action context.
  // NEVER reuse a family-level label for a slot: footer.buy stays 页脚购买.
  const MOTION_SLOT_WORDS = {
    hero: '首屏', footer: '页脚', below: '下屏', price: '价格', buy: '购买', carousel: '轮播',
    toast: '消息', action: '操作', list: '列表', field: '输入', menu: '菜单', add: '添加',
    today: '今日', task: '任务', workbench: '工作台', split: '分栏', command: '命令', query: '查询',
    sort: '排序', edit: '编辑', detail: '详情', sheet: '面板', dialog: '弹窗', step: '步骤',
    form: '表单', nav: '导航', header: '页头', sidebar: '侧栏', primary: '主', secondary: '次',
  };
  const MOTION_TRIGGER_SLUGS = {
    '按下': 'press', '悬停': 'hover', '出现': 'appear', '数值变化': 'value-change', '滑动': 'slide',
    '聚焦': 'focus', '打开': 'open', '呼出': 'open', '进入': 'enter', '拖动': 'drag', '拖入': 'drop',
    '定位': 'locate', '输入': 'type', '选择': 'select', '切换': 'switch', '状态变化': 'state-change',
  };

  function motionTriggerSlug(trigger) {
    return MOTION_TRIGGER_SLUGS[trigger] || String(trigger || '').replace(/\s+/g, '-');
  }

  function motionObjectLabel(entryId, slotId, familyId) {
    if (slotId) {
      const short = String(slotId).split('.').map((part) => part.split(/[-_]+/).map((token) => MOTION_SLOT_WORDS[token] || token).join('')).join('');
      if (short) return short;
      const entry = entryId ? byId.get(entryId) : null;
      const label = entry ? slotLabel(entry, slotId) : '';
      if (label && label !== slotId) return label;
    }
    const family = familyOf(familyId);
    return (family && family.name_zh) || '当前对象';
  }

  function slotMotionOverride(entryId, slotId) {
    if (!entryId || !slotId) return null;
    const rec = state.slotMotion[entryId] && state.slotMotion[entryId][slotId];
    if (!rec) return null;
    const meta = entrySlotMeta(entryId, slotId);
    const family = meta ? familyOf(meta.family) : null;
    if (!family) return null;
    const pick = (family.motions || []).find((item) => item.trigger === rec.trigger && item.preset === rec.preset);
    if (!pick) return null;
    const base = defaultMotionPick(family);
    if (base && base.trigger === pick.trigger && base.preset === pick.preset) return null;
    return { trigger: pick.trigger, preset: pick.preset };
  }

  function effectiveMotionChoice(entryId, slotId, family) {
    const local = slotMotionOverride(entryId, slotId);
    if (local) return { trigger: local.trigger, preset: local.preset, local: true };
    const triggers = motionTriggersOf(family);
    if (!slotId && triggers.includes(motionTriggerChoice)) {
      const pick = motionPickForTrigger(family, motionTriggerChoice);
      if (pick) return { trigger: pick.trigger, preset: pick.preset, local: false };
    }
    const pick = defaultMotionPick(family);
    return pick ? { trigger: pick.trigger, preset: pick.preset, local: false } : { trigger: '', preset: '', local: false };
  }

  // Per-slot motion intent is UI state, not a variant pick: default is inherit,
  // only a non-default trigger/preset pair is stored (and later exported).
  function setSlotMotionChoice(entryId, slotId, trigger) {
    if (!entryId || !slotId) return false;
    const meta = entrySlotMeta(entryId, slotId);
    const family = meta ? familyOf(meta.family) : null;
    const pick = family ? (family.motions || []).find((item) => item.trigger === trigger) : null;
    if (!family || !pick) return false;
    const base = defaultMotionPick(family);
    if (!state.slotMotion[entryId]) state.slotMotion[entryId] = {};
    if (base && base.trigger === pick.trigger && base.preset === pick.preset) delete state.slotMotion[entryId][slotId];
    else state.slotMotion[entryId][slotId] = { trigger: pick.trigger, preset: pick.preset };
    if (!Object.keys(state.slotMotion[entryId]).length) delete state.slotMotion[entryId];
    saveSlotMotion();
    return true;
  }

  function inheritSlotMotion(entryId, slotId) {
    if (!entryId || !slotId || !state.slotMotion[entryId] || !state.slotMotion[entryId][slotId]) return false;
    delete state.slotMotion[entryId][slotId];
    if (!Object.keys(state.slotMotion[entryId]).length) delete state.slotMotion[entryId];
    saveSlotMotion();
    return true;
  }

  function activeSlotMotionOverrides() {
    const baseId = state.selection.primary;
    if (!baseId) return [];
    const base = byId.get(baseId);
    if (!base) return [];
    const slots = window.DesignMenuDM2 && window.DesignMenuDM2.listSlots
      ? window.DesignMenuDM2.listSlots(baseId, state.selection.layout, { menu: DATA })
      : (base.slots || []);
    const out = [];
    for (const slot of slots) {
      const rec = slotMotionOverride(baseId, slot.id);
      if (!rec) continue;
      const family = familyOf(slot.family);
      const meta = motionPresetOf(rec.preset);
      out.push({
        entryId: baseId, slotId: slot.id, family: slot.family,
        atlas: family ? family.atlas_id : '', trigger: rec.trigger,
        slug: motionTriggerSlug(rec.trigger), preset: rec.preset, name: meta.name || rec.preset,
      });
    }
    return out;
  }

  // The single target resolver for replay / trial / single-preset replay /
  // reduced-motion state / real events. A slot is always matched exactly with
  // CSS.escape; only a slotless, family-unique sample may fall back to family.
  function motionBlockFor(entryId, slotId, familyId) {
    if (!previewHost) return { block: null, code: 'no-preview' };
    const root = previewHost.querySelector('[data-dmp-entry]');
    if (!root) return { block: null, code: 'no-preview' };
    if (entryId && root.dataset.dmpEntry && root.dataset.dmpEntry !== entryId) return { block: null, code: 'other-entry' };
    if (slotId) {
      const block = previewHost.querySelector(`[data-dmp-family="${CSS.escape(familyId)}"][data-dmp-slot="${CSS.escape(slotId)}"]`);
      return block ? { block } : { block: null, code: 'missing-slot' };
    }
    const blocks = $$(`[data-dmp-family="${CSS.escape(familyId)}"]`, previewHost);
    if (blocks.length === 1) return { block: blocks[0] };
    return { block: null, code: blocks.length > 1 ? 'ambiguous-family' : 'missing-family' };
  }

  function motionTargetNode(block, presetId) {
    if (!block) return null;
    if (presetId === 'MO-10') return block.querySelector('.dmp-carousel__track,.dmp-stackcards,.dmp-coverd') || block.querySelector('.dmp-block__canvas') || block;
    let target = null;
    if (presetId === 'MO-05') target = block.querySelector('.dmp-timeline,.dmp-tablewrap,.dmp-command__list,.dmp-bars') || block.querySelector('.dmp-block__canvas') || block;
    else if (presetId === 'MO-09') target = block.querySelector('.dmp-metric__value,.dmp-ring__value,.dmp-summaryring__ring strong,.dmp-summary__card strong') || block.querySelector('.dmp-block__canvas');
    else if (presetId === 'MO-13') target = block.querySelector('.dmp-map__canvas') || block.querySelector('.dmp-block__canvas');
    else if (presetId === 'MO-12') target = block.querySelector('.dmp-pop__panel,.dmp-command,.dmp-toast') || block.querySelector('.dmp-block__canvas');
    else if (presetId === 'MO-08') target = block.querySelector('.dmp-toast') || block.querySelector('.dmp-toaststack') || block.querySelector('.dmp-block__canvas');
    else if (presetId === 'MO-06') target = block.querySelector('.dmp-btn--primary') || block.querySelector('.dmp-block__canvas');
    else if (presetId === 'MO-07') target = block.querySelector('.dmp-card,.dmp-tile,.dmp-btn--primary') || block.querySelector('.dmp-block__canvas');
    else if (presetId === 'MO-14') target = block.querySelector('.dmp-otp__cell.is-on,.dmp-field__placeholder') || block.querySelector('.dmp-block__canvas');
    else target = block.querySelector('.dmp-block__canvas') || block;
    return target || null;
  }

  function resolveMotionTarget(input = {}) {
    const entryId = input.entryId || activeStudioEntry;
    const familyId = input.familyId || activeStudioFamily;
    const slotId = Object.prototype.hasOwnProperty.call(input, 'slotId') ? input.slotId : activeStudioSlot;
    const family = familyOf(familyId);
    const result = {
      ok: false, code: '', message: '', entryId: entryId || null, slotId: slotId || null,
      familyId: familyId || null, trigger: '', presetId: '', label: motionObjectLabel(entryId, slotId, familyId),
      block: null, target: null, local: false,
    };
    if (!family) { result.code = 'unknown-family'; result.message = '这个对象还没有可用的动效。'; return result; }
    const located = motionBlockFor(entryId, slotId, familyId);
    if (!located.block) {
      result.code = located.code || 'missing';
      result.message = result.code === 'ambiguous-family' ? '这个家族有多个对象，请先选中具体对象。' : '该对象尚未出现';
      return result;
    }
    const triggers = motionTriggersOf(family);
    let trigger = input.trigger && triggers.includes(input.trigger) ? input.trigger : '';
    let presetId = input.presetId || '';
    const local = slotId ? slotMotionOverride(entryId, slotId) : null;
    if (!trigger) trigger = local ? local.trigger : effectiveMotionChoice(entryId, slotId, family).trigger;
    if (!presetId) presetId = local && local.trigger === trigger ? local.preset : ((motionPickForTrigger(family, trigger) || {}).preset || '');
    if (!trigger && presetId) {
      const paired = (family.motions || []).find((item) => item.preset === presetId);
      if (paired) trigger = paired.trigger;
    }
    if (!presetId) { result.code = 'no-preset'; result.message = '这个对象还没有可重播的动效预设。'; return result; }
    result.trigger = trigger;
    result.presetId = presetId;
    result.local = !!local;
    result.block = located.block;
    result.target = motionTargetNode(located.block, presetId);
    if (!result.target) { result.code = 'missing-target'; result.message = '该对象尚未出现'; return result; }
    result.ok = true;
    return result;
  }

  function motionSentence(resolved) {
    const meta = motionPresetOf(resolved.presetId);
    let sentence = `${resolved.label} · ${resolved.trigger || '直接'} · ${resolved.presetId}${meta.name ? ` ${meta.name}` : ''}`;
    if (resolved.slotId) {
      const entry = resolved.entryId ? byId.get(resolved.entryId) : null;
      const longLabel = entry ? slotLabel(entry, resolved.slotId) : '';
      const tail = [resolved.slotId, longLabel && longLabel !== resolved.label ? longLabel : ''].filter(Boolean).join(' · ');
      if (tail) sentence += `（${tail}）`;
    }
    return sentence;
  }

  function stopMotionReplay(target) {
    const record = target && motionReplays.get(target);
    if (record) record.stop();
  }

  function cancelAllMotionReplays() {
    for (const record of [...motionReplays.values()]) record.stop();
    motionReplays.clear();
  }

  // Replaces only the previous replay on THIS target. Cleanup removes the
  // preset classes, clears the timer/listener and settles any transition that
  // the class removal created, so no transform is left behind.
  function playResolvedMotion(resolved) {
    if (!resolved || !resolved.ok || !resolved.target || studioPrefersReducedMotion()) return false;
    const target = resolved.target;
    const previous = motionReplays.get(target);
    if (previous) previous.stop();
    const presetId = resolved.presetId;
    const preset = motionPresetOf(presetId);
    const classes = presetId === 'MO-10' ? [] : String(preset.motionClass || '').split(/\s+/).filter(Boolean);
    const style = getComputedStyle(document.documentElement);
    const record = {
      target, presetId, animation: null, timer: 0, onEnd: null, alive: true,
      stop() {
        if (!record.alive) return;
        record.alive = false;
        window.clearTimeout(record.timer);
        if (record.onEnd) target.removeEventListener('animationend', record.onEnd);
        if (record.animation) { try { record.animation.cancel(); } catch {} }
        const before = new Set(target.getAnimations());
        target.classList.remove(...classes, 'is-demo', 'is-playing');
        for (const anim of target.getAnimations()) {
          if (before.has(anim)) continue;
          try { anim.finish(); } catch {}
        }
        if (motionReplays.get(target) === record) motionReplays.delete(target);
      },
    };
    motionReplays.set(target, record);
    if (presetId === 'MO-10') {
      const duration = 200 * motionTimeScale();
      const animation = target.animate(
        [{ transform: 'translateX(var(--space-8))' }, { transform: 'translateX(var(--space-0))' }],
        { duration, easing: style.getPropertyValue('--ease-standard').trim() || 'ease' },
      );
      record.animation = animation;
      animation.addEventListener('finish', () => record.stop());
      record.timer = window.setTimeout(() => record.stop(), duration + 100);
      return true;
    }
    target.classList.remove(...classes, 'is-demo', 'is-playing');
    void target.offsetWidth;
    if (presetId === 'MO-05') target.classList.add('mo-stagger', 'is-playing');
    else if (classes.length) target.classList.add(...classes, 'is-demo');
    else { record.stop(); return false; }
    record.onEnd = (event) => { if (event.target === target) record.stop(); };
    target.addEventListener('animationend', record.onEnd);
    record.timer = window.setTimeout(() => record.stop(), 1000);
    return true;
  }

  function showMotionMissing(resolved) {
    const idText = resolved && resolved.slotId ? `（${resolved.slotId}）` : '';
    const label = resolved && resolved.label ? resolved.label : '这个对象';
    const ambiguous = resolved && resolved.code === 'ambiguous-family';
    const missing = studioInspector && studioInspector.querySelector('[data-dm-motion-missing]');
    if (missing) {
      missing.hidden = false;
      missing.textContent = ambiguous
        ? `${resolved.message} ${label} 未播放。`
        : `该对象尚未出现：${label}${idText}。可点「▶ 试用这个触发」模拟一次，不会改播其他对象。`;
    }
    if (studioLive) studioLive.textContent = ambiguous
      ? `${resolved.message} ${label} 未播放。`
      : `该对象尚未出现：${label}${idText} · 可试用/模拟这个触发，不会改播其他对象。`;
  }

  function replayCurrentMotion() {
    if (!activeStudioFamily || !activeStudioEntry) return;
    const family = familyOf(activeStudioFamily);
    const choice = effectiveMotionChoice(activeStudioEntry, activeStudioSlot, family);
    if (!choice.preset) {
      if (studioLive) studioLive.textContent = '这个组件还没有可重播的动效预设。';
      return;
    }
    const resolved = resolveMotionTarget({ entryId: activeStudioEntry, slotId: activeStudioSlot, familyId: activeStudioFamily, trigger: choice.trigger, presetId: choice.preset });
    if (!resolved.ok) { showMotionMissing(resolved); return; }
    if (studioPrefersReducedMotion()) {
      resolved.block.dataset.dmMotionTrial = `${resolved.presetId}:${resolved.trigger}`;
      if (studioLive) studioLive.textContent = `减弱动效：${motionSentence(resolved)} 立即呈现最终状态，无动画。`;
      return;
    }
    if (playResolvedMotion(resolved) && studioLive) studioLive.textContent = `重播当前：${motionSentence(resolved)}`;
  }

  function replayPresetMotion(presetId) {
    if (!activeStudioFamily || !activeStudioEntry) return;
    const family = familyOf(activeStudioFamily);
    const paired = ((family && family.motions) || []).find((item) => item.preset === presetId);
    const trigger = paired ? paired.trigger : effectiveMotionChoice(activeStudioEntry, activeStudioSlot, family).trigger;
    const resolved = resolveMotionTarget({ entryId: activeStudioEntry, slotId: activeStudioSlot, familyId: activeStudioFamily, trigger, presetId });
    if (!resolved.ok) { showMotionMissing(resolved); return; }
    if (studioPrefersReducedMotion()) {
      resolved.block.dataset.dmMotionTrial = `${resolved.presetId}:${resolved.trigger}`;
      if (studioLive) studioLive.textContent = `减弱动效：${motionSentence(resolved)} 立即呈现最终状态，无动画。`;
      return;
    }
    if (playResolvedMotion(resolved) && studioLive) studioLive.textContent = `重播：${motionSentence(resolved)}`;
  }

  function nudgeNumberTrialValue(block) {
    const root = block || previewHost;
    if (!root) return false;
    const valueNode = root.querySelector('.dmp-metric__value,.dmp-ring__value,.dmp-summaryring__ring strong,.dmp-summary__card strong');
    if (!valueNode) return false;
    const before = String(valueNode.textContent || '').trim();
    const match = before.match(/-?\d[\d,]*/);
    if (!match) return false;
    const next = Number(match[0].replace(/,/g, '')) + 1;
    if (!Number.isFinite(next)) return false;
    const formatted = match[0].includes(',') ? next.toLocaleString('en-US') : String(next);
    valueNode.textContent = before.replace(match[0], formatted);
    valueNode.dataset.dmNumberChanged = 'true';
    return valueNode.textContent.trim() !== before;
  }

  function trialCurrentMotion() {
    if (!activeStudioFamily || !activeStudioEntry) return;
    const family = familyOf(activeStudioFamily);
    const triggers = motionTriggersOf(family);
    const select = studioInspector && studioInspector.querySelector('[data-dm-motion-trigger]');
    const trigger = select && triggers.includes(select.value)
      ? select.value
      : effectiveMotionChoice(activeStudioEntry, activeStudioSlot, family).trigger;
    const pick = motionPickForTrigger(family, trigger);
    if (!pick) return;
    if (!activeStudioSlot) motionTriggerChoice = trigger || '';
    const local = activeStudioSlot ? slotMotionOverride(activeStudioEntry, activeStudioSlot) : null;
    const presetId = local && local.trigger === trigger ? local.preset : pick.preset;
    const resolved = resolveMotionTarget({ entryId: activeStudioEntry, slotId: activeStudioSlot, familyId: activeStudioFamily, trigger, presetId });
    if (!resolved.ok) { showMotionMissing(resolved); return; }
    const preset = motionPresetOf(resolved.presetId);
    const valueChangeTrigger = activeStudioFamily === 'number' && trigger === '数值变化';
    const valueChanged = valueChangeTrigger ? nudgeNumberTrialValue(resolved.block) : false;
    if (studioPrefersReducedMotion()) {
      resolved.block.dataset.dmMotionTrial = `${resolved.presetId}:${resolved.trigger}`;
      if (studioLive) studioLive.textContent = `减弱动效：${motionSentence(resolved)} 立即呈现最终状态，无动画。`;
      return;
    }
    if (valueChangeTrigger && !valueChanged) {
      if (studioLive) studioLive.textContent = '数值没有变化：不播放滚动，保留当前值。';
      return;
    }
    if (playResolvedMotion(resolved)) {
      if (studioLive) studioLive.textContent = `试用触发：${motionSentence(resolved)} · ${preset.timing || ''}`;
    }
  }

  // Real events use the same resolver, but only when the target's chosen
  // trigger is the event (e.g. footer.buy 按下 → press, 悬停 → hover).
  function playRealMotionEvent(event, trigger) {
    if (studioInspectMode || studioPrefersReducedMotion() || !previewHost) return false;
    const eventTarget = event.target instanceof Element ? event.target : null;
    if (!eventTarget || !previewHost.contains(eventTarget)) return false;
    const block = eventTarget.closest('[data-dmp-slot]');
    if (!block) return false;
    const slotId = block.dataset.dmpSlot;
    const familyId = block.dataset.dmpFamily;
    const family = familyOf(familyId);
    if (!family) return false;
    const choice = effectiveMotionChoice(activeStudioEntry, slotId, family);
    if (choice.trigger !== trigger) return false;
    const root = previewHost.querySelector('[data-dmp-entry]');
    const entryId = root && root.dataset.dmpEntry ? root.dataset.dmpEntry : activeStudioEntry;
    const resolved = resolveMotionTarget({ entryId, slotId, familyId, trigger, presetId: choice.preset });
    if (!resolved.ok) return false;
    if (!(eventTarget === resolved.target || resolved.target.contains(eventTarget) || eventTarget.contains(resolved.target))) return false;
    return playResolvedMotion(resolved);
  }

  function playSlotEventMotion(slotId, trigger) {
    if (!previewHost || studioPrefersReducedMotion()) return false;
    const block = previewHost.querySelector(`[data-dmp-slot="${CSS.escape(slotId)}"]`);
    if (!block) return false;
    const familyId = block.dataset.dmpFamily;
    const family = familyOf(familyId);
    const choice = effectiveMotionChoice(activeStudioEntry, slotId, family);
    if (choice.trigger !== trigger) return false;
    const root = previewHost.querySelector('[data-dmp-entry]');
    const entryId = root && root.dataset.dmpEntry ? root.dataset.dmpEntry : activeStudioEntry;
    const resolved = resolveMotionTarget({ entryId, slotId, familyId, trigger, presetId: choice.preset });
    if (!resolved.ok) return false;
    return playResolvedMotion(resolved);
  }

  function renderMenuTaste() {
    if (!menuTaste) return;
    const pick = state.selection.primary ? byId.get(state.selection.primary)
      : state.selection.layout.length ? byId.get(state.selection.layout[0]) : null;
    if (!pick) {
      menuTaste.innerHTML = '';
      return;
    }
    const keywords = (pick.keywords || []).slice(0, 4).map((word) => `<li class="dm-taste__chip">${escHtml(word)}</li>`).join('');
    const accent = (pick.palette || []).find((p) => /accent|highlight|primary/i.test(p.role || ''));
    const meta = [accent ? `配色 ${accent.label || accent.role} ${accent.hex}` : '', pick.type && pick.type.display ? `字体 ${pick.type.display}` : ''].filter(Boolean).join(' · ');
    const motionLine = pick.motion ? pick.motion.split(/[；;。]/)[0] : '';
    const overrides = [];
    if (state.selection.palette) {
      const paletteEntry = byId.get(state.selection.palette);
      if (paletteEntry) overrides.push(`配色 ${paletteEntry.id} ${paletteEntry.name_zh}`);
    }
    if (state.selection.type) {
      const typeEntry = byId.get(state.selection.type);
      if (typeEntry) overrides.push(`字体 ${typeEntry.id} ${typeEntry.name_zh}`);
    }
    menuTaste.innerHTML = `<section class="dm-taste" aria-label="主风格气质">
      <p class="ds-type-caption">${state.selection.primary ? '主风格自带气质' : '所选气质'} · ${escHtml(pick.id)} ${escHtml(pick.name_zh)}</p>
      <ul class="dm-taste__chips" aria-label="关键词">${keywords}</ul>
      ${meta ? `<p class="ds-type-caption dm-taste__meta">${escHtml(meta)}</p>` : ''}
      ${motionLine ? `<p class="ds-type-caption dm-taste__motion">动效：${escHtml(motionLine)}</p>` : ''}
      ${overrides.length ? `<p class="ds-type-caption dm-taste__override">另选覆盖：${escHtml(overrides.join(' · '))}</p>` : ''}
    </section>`;
  }

  function menuEntryItem(entry) {
    const cover = entry.images && entry.images.cover
      ? `<span class="dm-menu-pick__thumb"><img src="${escHtml(entry.images.cover)}" alt="" loading="lazy"></span>` : '';
    const keywords = (entry.keywords || []).slice(0, 3).join(' · ');
    const motion = entry.motion ? `<span class="dm-menu-pick__motion">动效 ${escHtml(entry.motion.split(/[；;。]/)[0])}</span>` : '';
    return `<li class="dm-menu-pick" data-dm-pick="${escHtml(entry.id)}">
      <button class="dm-menu-pick__open" type="button" data-dm-open-studio="${escHtml(entry.id)}" aria-label="在 Studio 打开 ${escHtml(entry.id)} ${escHtml(entry.name_zh)}">
        ${cover}
        <span class="dm-menu-pick__text">
          <span class="dm-menu-pick__id">${escHtml(entry.id)}</span>
          <span class="dm-menu-pick__name">${escHtml(entry.name_zh)}</span>
          <span class="dm-menu-pick__taste">${escHtml(keywords)}</span>
          ${motion}
        </span>
        <span class="dm-menu-pick__openmark" aria-hidden="true">↗</span>
      </button>
      <button class="dm-menu-pick__remove" type="button" data-dm-remove="${escHtml(entry.id)}" aria-label="从我的菜单移除 ${escHtml(entry.name_zh)}">移除</button>
    </li>`;
  }

  function renderMenuEffect() {
    if (!menuEffect || !menuEffectCanvas) return;
    let entry = state.selection.primary ? byId.get(state.selection.primary) : null;
    if (!entry && state.selection.layout.length) entry = byId.get(state.selection.layout[0]);
    if (!entry) {
      const comps = pickedComponents();
      if (!comps.length || !window.DesignStudio) {
        menuEffect.hidden = true;
        menuEffectCanvas.replaceChildren();
        return;
      }
      menuEffect.hidden = false;
      const holder = document.createElement('div');
      holder.className = 'dmp dm-menu-effect__single';
      holder.setAttribute('aria-hidden', 'true');
      holder.innerHTML = comps.map((item) => `<div class="dm-menu-effect__item" data-dm-effect-item="${escHtml(item.key)}">${window.DesignStudio.renderFamilyMarkup(item.family, item.variantId)}</div>`).join('');
      const carried = comps.filter((item) => item.carryPalette);
      [...holder.children].forEach((node, index) => {
        const item = comps[index];
        if (!item || !item.carryPalette) return;
        const theme = window.DesignStudio.theme(item.entry) || {};
        for (const [key, value] of Object.entries(theme)) {
          if (value) node.style.setProperty(`--dmp-${key.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}`, value);
        }
        node.dataset.dmPaletteFrom = item.entry.id;
      });
      menuEffectCanvas.replaceChildren(holder);
      const sourceIds = [...new Set(comps.map((item) => item.entry.id))].join(' + ');
      if (menuEffectMeta) menuEffectMeta.textContent = `只选了组件 · ${sourceIds} · ${comps.map((item) => item.family.atlas_id).join(' / ')}`;
      if (menuEffectNote) menuEffectNote.textContent = carried.length
        ? `只选组件：默认只借款式；已显式对 ${carried.length} 个组件连来源配色，其余仍是站点中性主题。勾选「连来源配色」可逐项切换；添加主风格后变成完整页面示意。`
        : '只选组件：默认只借款式，用当前站点中性主题，不带来源卡的配色或字体。需要时在下面点「连来源配色」；添加主风格后变成完整页面示意。';
      return;
    }
    if (!entry || !window.DesignStudio) {
      menuEffect.hidden = true;
      menuEffectCanvas.replaceChildren();
      return;
    }
    menuEffect.hidden = false;
    const preview = window.DesignStudio.renderPreview(
      entry,
      (familyId, slotId) => slotId ? getDisplaySlotVariant(entry.id, familyId, slotId) : getChosenVariant(entry.id, familyId),
      {
        layouts: state.selection.layout,
        themeEntryId: entry.section === 'layout' ? (state.selection.primary || 'WEB-01') : entry.id,
        sceneState: {
          bag: 0,
          bought: false,
          toast: '',
          tasks: ((window.DesignStudio.sceneVariants && window.DesignStudio.sceneVariants.DEFAULT_TASKS) || []).map((task) => ({ ...task })),
          openMenu: null,
          draft: '',
          content: state.content,
        },
      },
    );
    preview.dataset.dmpView = 'try';
    preview.dataset.dmpDensity = state.tuning.density;
    preview.dataset.dmpScale = state.tuning.scale;
    preview.dataset.dmpMotion = currentMotionLevel();
    if (window.DesignStudio.applyThemeLayer) {
      window.DesignStudio.applyThemeLayer(preview, {
        paletteEntry: state.selection.palette ? byId.get(state.selection.palette) : null,
        typeEntry: state.selection.type ? byId.get(state.selection.type) : null,
      });
    }
    applyComponentPaletteCarry(preview);
    preview.setAttribute('inert', '');
    preview.setAttribute('aria-hidden', 'true');
    menuEffectCanvas.replaceChildren(preview);
    const layout = (state.selection.layout || []).find((id) => id !== 'LAY-03');
    if (menuEffectMeta) menuEffectMeta.textContent = `${entry.id} · ${entry.name_zh}${layout ? ` × ${layout}` : ''}`;
    if (menuEffectNote) menuEffectNote.textContent = state.selection.palette || state.selection.type
      ? `这是当前选择的实时示意：已把所选 ${state.selection.palette || '主风格'} 配色与 ${state.selection.type || '主风格'} 字体套到主风格上（对比度不足时用语义回退）；组件改款与槽位覆盖也同步。`
      : '这是当前选择的实时示意：已套用局部换款、密度与字级。打开 Studio 可以把某个对象改成另一款，再回来看这里的变化。';
  }

  function renderMenuGroups() {
    if (!menuGroups) return;
    const comps = pickedComponents();
    if (menuCounts) menuCounts.textContent = `已选 ${selectedCount()} / ${maxTotal()} · 组件 ${comps.length} / ${MAX_COMPONENT_PICKS} · 动效 ${state.motionPicks.length} / ${MAX_MOTION_PICKS}`;
    renderMenuEffect();
    renderMenuTaste();
    const groupDefs = [
      { key: 'primary', label: '主风格', ids: state.selection.primary ? [state.selection.primary] : [], max: rules.primary?.max ?? 1, hint: '官网风格 / App 界面共用' },
      { key: 'layout', label: '版式', ids: state.selection.layout, max: rules.layout?.max ?? 2, hint: '第一张管整页，第二张管局部' },
      { key: 'palette', label: '配色', ids: state.selection.palette ? [state.selection.palette] : [], max: rules.palette?.max ?? 1 },
      { key: 'type', label: '字体', ids: state.selection.type ? [state.selection.type] : [], max: rules.type?.max ?? 1 },
      { key: 'reference', label: '参考书架', ids: state.selection.reference, max: rules.reference?.max ?? 3 },
    ];
    let html = '';
    const populatedGroups = groupDefs.filter((group) => group.ids.length);
    if (!populatedGroups.length && !comps.length && !state.motionPicks.length) {
      menuGroups.innerHTML = `<div class="dm-menu-empty">
        <p class="ds-type-title-sm">还没有选任何设计</p>
        <p class="ds-type-caption">回到目录，点一张「官网风格」或「App 界面」最容易开始；打开任意卡片，也能在组件检查器里单独点菜。</p>
        <div class="ds-cluster ds-mt-16">
          <button class="ds-btn ds-btn--secondary" type="button" data-dm-menu-go="dm-sec-web">去看官网风格</button>
          <button class="ds-btn ds-btn--ghost" type="button" data-dm-menu-go="dm-sec-app">去看 App 界面</button>
        </div>
      </div>`;
      return;
    }
    const baseEntry = state.selection.primary ? byId.get(state.selection.primary) : (state.selection.layout.length ? byId.get(state.selection.layout[0]) : null);
    if (baseEntry) {
      const baseNames = (baseEntry.components || []).map((id) => familyOf(id)?.name_zh || id).join(' / ');
      const nowBits = [];
      if (state.selection.layout.length) nowBits.push(`版式 ${state.selection.layout.join(' + ')}`);
      if (state.selection.palette) nowBits.push(`配色 ${state.selection.palette}`);
      if (state.selection.type) nowBits.push(`字体 ${state.selection.type}`);
      const carriedNow = comps.filter((item) => item.carryPalette).length;
      const overridesNow = activeSlotOverrides();
      if (overridesNow.length) nowBits.push(`局部覆盖 ${overridesNow.map((item) => `${item.slot}=${item.label}`).join(' / ')}`);
      if (comps.length) nowBits.push(`另点 ${comps.map((item) => `${item.family.name_zh}·${item.variant.label}`).join(' / ')}${carriedNow ? ` · 连来源配色 ${carriedNow}` : ''}`);
      if (state.selection.reference.length) nowBits.push(`参考 ${state.selection.reference.length} 条`);
      html += `<details class="dm-menu-compare">
        <summary>生成前对照：原始 vs 当前</summary>
        <div class="dm-menu-compare__row"><span>原始</span><p>${escHtml(baseEntry.id)} ${escHtml(baseEntry.name_zh)} · ${escHtml(baseNames)}</p></div>
        <div class="dm-menu-compare__row"><span>当前</span><p>${escHtml(nowBits.length ? nowBits.join(' · ') : '只用原始主风格，不额外覆盖')}</p></div>
      </details>`;
    }
    for (const group of populatedGroups) {
      const items = group.ids.map((id) => byId.get(id)).filter(Boolean).map(menuEntryItem).join('');
      html += `<section class="dm-menu-group" aria-labelledby="dm-menu-g-${group.key}">
        <div class="dm-menu-group__head"><h3 class="ds-type-title-sm" id="dm-menu-g-${group.key}">${escHtml(group.label)}</h3><span class="ds-type-caption">${group.ids.length} / ${group.max}${group.hint ? ` · ${escHtml(group.hint)}` : ''}</span></div>
        <ul class="dm-menu-list">${items}</ul>
      </section>`;
    }
    const compItems = comps.map((item) => {
      const legacyOptions = item.family.variants.map((v) => `<option value="${escHtml(v.id)}"${v.id === item.variantId ? ' selected' : ''}>${escHtml(v.label)}</option>`).join('');
      const compositeOption = item.family.variants.some((v) => v.id === item.variantId) ? '' : `<option value="${escHtml(item.variantId)}" selected>${escHtml(item.variant ? item.variant.label : item.variantId)}</option>`;
      const options = compositeOption + legacyOptions;
      const firstMotion = (item.family.motions || [])[0];
      const motionMeta = firstMotion ? motionPresetOf(firstMotion.preset) : null;
      return `<li class="dm-menu-pick dm-menu-pick--comp" data-dm-pick="${escHtml(item.key)}">
        <button class="dm-menu-pick__open" type="button" data-dm-open-studio="${escHtml(item.entry.id)}" data-dm-open-block="${escHtml(item.family.id)}" aria-label="在 Studio 调整 ${escHtml(item.entry.id)} 的 ${escHtml(item.family.name_zh)} 组件">
          <span class="dm-menu-pick__text">
            <span class="dm-menu-pick__id">${escHtml(item.entry.id)} · ${escHtml(item.family.atlas_id)}</span>
            <span class="dm-menu-pick__name">${escHtml(item.family.name_zh)} · ${escHtml(item.variant.label)}</span>
            <span class="dm-menu-pick__taste">${motionMeta ? `${escHtml(motionMeta.id)} ${escHtml(motionMeta.name)} · ${escHtml(motionMeta.timing)}` : '无动效预设'}</span>
          </span>
          <span class="dm-menu-pick__openmark" aria-hidden="true">↗</span>
        </button>
        <div class="dm-menu-pick__ctrl">
          <label class="ds-visually-hidden" for="dm-menu-var-${escHtml(item.entry.id)}-${escHtml(item.family.id)}">${escHtml(item.family.name_zh)} 款式</label>
          <select class="dm-menu-pick__select" id="dm-menu-var-${escHtml(item.entry.id)}-${escHtml(item.family.id)}" data-dm-menu-variant="${escHtml(item.key)}" data-dm-menu-slot="${escHtml(item.slotId || '')}">${options}</select>
          <label class="dm-menu-pick__carry" title="默认只借款式；勾选后才带入 ${escHtml(item.entry.id)} 的配色主题。"><input type="checkbox" data-dm-carry-palette="${escHtml(item.key)}"${item.carryPalette ? ' checked' : ''}><span>连来源配色</span></label>
          <button class="dm-menu-pick__remove" type="button" data-dm-remove-component="${escHtml(item.key)}" aria-label="移除点菜组件 ${escHtml(item.family.name_zh)} · ${escHtml(item.variant.label)}">移除</button>
        </div>
      </li>`;
    }).join('');
    if (comps.length) html += `<section class="dm-menu-group" aria-labelledby="dm-menu-g-components">
      <div class="dm-menu-group__head"><h3 class="ds-type-title-sm" id="dm-menu-g-components">点菜组件</h3><span class="ds-type-caption">${comps.length} / ${MAX_COMPONENT_PICKS}</span></div>
      <ul class="dm-menu-list">${compItems}</ul>
    </section>`;
    const motionPicked = pickedMotionPresets();
    const motionItems = motionPicked.map((preset) => `<li class="dm-menu-pick dm-menu-pick--motion" data-dm-motion-pick="${escHtml(preset.id)}">
      <div class="dm-menu-pick__text">
        <span class="dm-menu-pick__id">${escHtml(preset.id)}</span>
        <span class="dm-menu-pick__name">${escHtml(preset.name)}</span>
        <span class="dm-menu-pick__taste">${escHtml(preset.timing)} · ${escHtml(preset.whenToUse || '')}</span>
      </div>
      <button class="dm-menu-pick__remove" type="button" data-dm-remove-motion="${escHtml(preset.id)}" aria-label="移除动效点菜 ${escHtml(preset.name)}">移除</button>
    </li>`).join('');
    if (motionPicked.length) html += `<section class="dm-menu-group" aria-labelledby="dm-menu-g-motion">
      <div class="dm-menu-group__head"><h3 class="ds-type-title-sm" id="dm-menu-g-motion">动效点菜</h3><span class="ds-type-caption">${motionPicked.length} / ${MAX_MOTION_PICKS}</span></div>
      <p class="ds-type-caption dm-lib-menu__note">不绑定具体对象；适合的场景使用，不覆盖对象专用动效与强度。</p>
      <ul class="dm-menu-list">${motionItems}</ul>
    </section>`;
    const emptyDimensions = groupDefs.filter((group) => !group.ids.length);
    if (emptyDimensions.length) {
      const target = { primary: 'web', layout: 'layout', palette: 'palette', type: 'type', reference: 'reference' }[emptyDimensions[0].key] || 'web';
      html += `<div class="dm-menu-adddim"><button class="ds-btn ds-btn--ghost" type="button" data-dm-menu-go="dm-sec-${target}">＋ 添加其他维度 <span class="ds-type-caption">${emptyDimensions.length} 个空槽已合并</span></button></div>`;
    }
    menuGroups.innerHTML = html;
  }

  // ── Prompt dialog ──────────────────────────────────────────────────────
  function renderSelectedList() {
    if (!selectedList) return;
    selectedList.replaceChildren();
    const ids = getSelectedIds();
    if (!ids.length) {
      selectedList.appendChild(el('li', 'dm-selected__empty', '还没有选。关闭后点几张喜欢的卡，再回来。'));
      return;
    }
    for (const id of ids) {
      const entry = byId.get(id);
      if (!entry) continue;
      const li = el('li', 'dm-selected__item');
      li.appendChild(el('span', '', `${entry.id} · ${entry.name_zh}`));
      const remove = el('button', '', '移除');
      remove.type = 'button';
      remove.dataset.dmRemove = id;
      remove.setAttribute('aria-label', `移除 ${entry.name_zh}`);
      li.appendChild(remove);
      selectedList.appendChild(li);
    }
  }

  function renderSelectedComponentsList() {
    if (!selectedCompList) return;
    selectedCompList.replaceChildren();
    const comps = pickedComponents();
    if (selectedCompCount) selectedCompCount.textContent = comps.length ? `${comps.length} / ${MAX_COMPONENT_PICKS}` : '0';
    if (!comps.length) {
      selectedCompList.appendChild(el('li', 'dm-selected__empty', '还没有点菜组件。打开任意设计卡，在「组件选配」里选一个款式点菜。'));
      return;
    }
    for (const item of comps) {
      const li = el('li', 'dm-selected__item');
      li.appendChild(el('span', '', `${item.entry.id} · ${item.family.name_zh} · ${item.variant.label}`));
      const remove = el('button', '', '移除');
      remove.type = 'button';
      remove.dataset.dmRemoveComponent = item.key;
      remove.setAttribute('aria-label', `移除点菜组件 ${item.family.name_zh} · ${item.variant.label}`);
      li.appendChild(remove);
      selectedCompList.appendChild(li);
    }
  }

  function componentPromptLines(comps) {
    const out = [];
    out.push('组件点菜（按 CP 号 : 款式 ID 读取；默认只借款式）：');
    const groups = new Map();
    for (const item of comps) {
      if (!groups.has(item.entry.id)) groups.set(item.entry.id, []);
      groups.get(item.entry.id).push(item);
    }
    for (const [entryId, group] of groups) {
      const entry = byId.get(entryId);
      const list = group.map((item) => {
        const target = componentBorrowTarget(item);
        const placed = state.selection.primary
          ? (target ? ` → ${target}` : ' → 待放置（目标页无匹配槽位：请指定，不要猜位置或生成整页）')
          : '';
        return `${item.family.atlas_id}:${item.variantId} ${item.family.name_zh}·${item.variant.label}${item.carryPalette ? '〔连来源配色〕' : ''}${placed}`;
      }).join('；');
      out.push(`- ${entryId} ${entry.name_zh} → ${list}`);
    }
    if (!state.selection.primary) out.push('范围：仅组件点菜，不生成整张官网。');
    const carried = comps.filter((item) => item.carryPalette);
    out.push(carried.length
      ? `显式连来源配色：${carried.map((item) => `${item.entry.id}/${item.family.atlas_id}`).join('、')}。只有这些项额外沿用其来源卡的颜色主题。`
      : '来源配色/字体：不携带（默认只借款式，用主风格或项目 token）。');
    const pending = state.selection.primary ? comps.filter((item) => !componentBorrowTarget(item)) : [];
    if (pending.length) out.push(`待处理项：${pending.map((item) => `${item.entry.id} ${item.family.atlas_id}:${item.variantId}`).join('、')} 尚未指定目标位置。可补选一个兼容槽位；不要静默丢弃或扩展成整页。`);
    out.push('用 component-lookup.mjs 读取款式说明；只改点菜组件，不新增大组件。只有标〔连来源配色〕的项才额外沿用其来源卡的颜色主题；字体仍用主风格或项目。');
    return out;
  }

  function buildDm2State() {
    const comps = pickedComponents();
    const primary = state.selection.primary;
    const otherDimensions = state.selection.layout.length || state.selection.palette || state.selection.type || state.selection.reference.length;
    if (!primary && !comps.length) {
      return { error: state.selection.layout.length ? '只选版式还没有 base；请先选一张主风格（或继续用 DM1）。' : '还没有选任何条目。' };
    }
    if (!primary) {
      if (otherDimensions) return { error: '只有组件时的 DM2 短码不携带版式/配色/字体/参考；这些全局维度请先选主风格，或继续用 DM1。' };
      const sources = [...new Set(comps.map((item) => item.entry.id))];
      if (sources.length !== 1) return { error: 'DM2 v2.1.0 的 scope=component 只能写一个 from 来源；当前组件来自多个来源，请用 DM1。' };
      const carried = comps.map((item) => !!item.carryPalette);
      if (carried.some(Boolean) && !carried.every(Boolean)) return { error: '组件点菜里有的连来源配色、有的不连；DM2 的 carry 只能统一标，请统一勾选或继续用 DM1。' };
      return {
        scope: 'component', base: null, layouts: [],
        palette: null, type: null, references: [],
        sets: [],
        from: sources[0],
        picks: comps.map((item) => ({ code: item.family.atlas_id, variant: item.variantId, slot: null })),
        carry: carried[0] ? 'palette' : null,
        density: state.tuning.density, scale: state.tuning.scale, motion: currentMotionLevel(),
        note: userNote && userNote.value ? userNote.value.trim().slice(0, 500) : '',
      };
    }
    const baseEntry = byId.get(primary);
    if (!baseEntry) return { error: `未知 base：${primary}` };
    const sets = [];
    const metas = window.DesignMenuDM2 ? window.DesignMenuDM2.listSlots(primary, state.selection.layout, { menu: DATA }) : [];
    for (const meta of metas) {
      const family = familyOf(meta.family);
      if (!family) continue;
      const variant = getSlotVariant(primary, meta.family, meta.id);
      const def = meta.default && isKnownVariant(family, meta.default) ? meta.default : family.default_variant;
      if (!variant || variant === def) continue;
      sets.push({ slot: meta.id, variant });
    }
    const sources = [...new Set(comps.map((item) => item.entry.id))];
    if (sources.length > 1) return { error: 'DM2 v2.1.0 的借用 pick 只能写一个 from 来源；当前组件来自多个来源，请用 DM1。' };
    const carried = comps.map((item) => !!item.carryPalette);
    if (carried.some(Boolean) && !carried.every(Boolean)) return { error: '借用组件里有的连来源配色、有的不连；DM2 的 carry 只能统一标，请统一勾选或继续用 DM1。' };
    const picks = comps.map((item) => ({ code: item.family.atlas_id, variant: item.variantId, slot: componentBorrowTarget(item) }));
    return {
      scope: 'page', base: primary,
      selection: state.selection,
      layouts: state.selection.layout,
      palette: state.selection.palette,
      type: state.selection.type,
      references: state.selection.reference,
      sets,
      from: sources.length ? sources[0] : null,
      picks,
      carry: carried.length && carried.every(Boolean) ? 'palette' : null,
      density: state.tuning.density,
      scale: state.tuning.scale,
      motion: currentMotionLevel(),
      mot: activeSlotMotionOverrides().map((item) => ({ slot: item.slotId, trigger: item.slug, preset: item.preset })),
      note: userNote && userNote.value ? userNote.value.trim().slice(0, 500) : '',
    };
  }

  function dm2ParityDifferences(planned, resolved) {
    const diff = [];
    const n = resolved.normalized || {};
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    if (planned.scope !== resolved.scope) diff.push(`范围 ${planned.scope} → ${resolved.scope}`);
    if (planned.scope === 'page' && planned.base !== n.base) diff.push(`主卡 ${planned.base || '无'} → ${n.base || '无'}`);
    if (!same(planned.layouts || [], n.layouts || [])) diff.push('版式顺序不一致');
    if ((planned.palette || null) !== (n.palette || null)) diff.push('配色不一致');
    if ((planned.type || null) !== (n.type || null)) diff.push('字体不一致');
    if (!same(planned.references || [], n.references || [])) diff.push('参考顺序不一致');
    if ((planned.density || 'comfortable') !== (n.density || 'comfortable')) diff.push('密度不一致');
    if ((planned.scale || 'standard') !== (n.scale || 'standard')) diff.push('字级不一致');
    if ((planned.motion || 'standard') !== (n.motion || 'standard')) diff.push('动效强度不一致');
    if (String(planned.note || '') !== String(n.note || '')) diff.push('补充说明不一致');
    if ((planned.carry || null) !== (n.carry || null)) diff.push('连来源配色范围不一致');
    if ((planned.from || null) !== (n.from || null)) diff.push('组件来源不一致');
    const wantSets = (planned.sets || []).map((x) => [x.slot, x.variant]);
    const gotSets = (n.sets || []).map((x) => [x.slot, x.variant]);
    if (!same(wantSets, gotSets)) diff.push(`槽位覆盖 ${wantSets.length} → ${gotSets.length}`);
    const wantPicks = (planned.picks || []).map((pick) => ({
      atlas: pick.code, variant: pick.variant, from: planned.from,
      to: pick.slot || null, status: planned.scope === 'component' ? 'component-only' : (pick.slot ? 'placed' : 'pending'),
      carryPalette: planned.carry === 'palette',
    }));
    const gotPicks = (resolved.components || []).map((c) => ({ atlas: c.atlas, variant: c.variant, from: c.from, to: c.to || null, status: c.status, carryPalette: !!c.carryPalette }));
    if (!same(wantPicks, gotPicks)) diff.push(`组件意图 ${wantPicks.length} → ${gotPicks.length}（来源/位置/款式/配色）`);
    for (const set of planned.sets || []) {
      const got = (resolved.changedSlots || []).find((x) => x.slot === set.slot);
      if (!got || got.value !== set.variant) diff.push(`槽位 ${set.slot} 的 ${set.variant} 未进入结果`);
    }
    for (const pick of planned.picks || []) {
      if (!pick.slot) continue;
      const got = (resolved.slots || []).find((x) => x.slot === pick.slot || x.id === pick.slot);
      if (!got || (got.value || got.variant) !== pick.variant) diff.push(`组件位置 ${pick.slot} 未保持 ${pick.variant}`);
    }
    const wantMot = (planned.mot || []).map((x) => `${x.slot}@${x.trigger}:${x.preset}`);
    const gotMot = (resolved.localMotion || []).map((x) => `${x.slot}@${x.trigger}:${x.preset}`);
    if (!same(wantMot, gotMot)) diff.push(`局部动效 ${wantMot.length} → ${gotMot.length}`);
    if (planned.scope === 'component' && (resolved.changedSlots || []).length) diff.push('仅组件结果意外产生了整页槽位覆盖');
    return diff;
  }

  function currentDm2Export() {
    if (!window.DesignMenuDM2) return { ok: false, error: 'DM2 resolver 尚未加载', fallback: currentPrompt() };
    const stateForDm2 = buildDm2State();
    if (stateForDm2.error) return { ok: false, error: stateForDm2.error, fallback: currentPrompt() };
    let code = '';
    try { code = window.DesignMenuDM2.serializeState(stateForDm2, { menu: DATA }); }
    catch (error) { return { ok: false, error: error && error.message || String(error), fallback: currentPrompt() }; }
    const resolved = window.DesignMenuDM2.resolveState(stateForDm2, { menu: DATA, explain: true });
    if (!resolved.ok) {
      const first = resolved.errors && resolved.errors[0];
      return { ok: false, error: first ? `${first.field}: ${first.message}` : 'DM2 校验失败', fallback: currentPrompt() };
    }
    const parity = dm2ParityDifferences(stateForDm2, resolved);
    if (parity.length) return { ok: false, error: `导出前对照不一致：${parity.slice(0, 2).join('；')}。已改用 DM1，未给出会丢信息的短码。`, fallback: currentPrompt() };
    return { ok: true, code, resolved };
  }

  function currentPrompt() {
    const ids = getSelectedIds();
    const comps = pickedComponents();
    const motionPicked = pickedMotionPresets();
    if (!ids.length && !comps.length && !motionPicked.length) return '';
    const primary = state.selection.primary ? byId.get(state.selection.primary) : null;
    const layouts = state.selection.layout.map((id) => byId.get(id)).filter(Boolean);
    const palette = state.selection.palette ? byId.get(state.selection.palette) : null;
    const type = state.selection.type ? byId.get(state.selection.type) : null;
    const refs = state.selection.reference.map((id) => byId.get(id)).filter(Boolean);
    const lines = [];
    const scopeLabel = ids.length
      ? `选择：${ids.join(' + ')}`
      : (comps.length ? (motionPicked.length ? '仅组件与动效库偏好' : '仅组件点菜') : '仅动效库偏好');
    lines.push(`DM1 · v${DATA.version || '1.2.0'} · ${scopeLabel}`);
    lines.push('');
    if (comps.length) lines.push('只读「选择」与「组件点菜」中引用的菜单 ID（不读未选项/整本）；有 frontend-design Skill 就用 menu-lookup；组件款式用 component-lookup。');
    else if (!ids.length && motionPicked.length) lines.push('只读「动效库偏好」的 MO 号（design-motion.css / design-menu.motion-presets.json）；有 frontend-design Skill 就按 MO 名称查 atlas-lookup。');
    else lines.push('只读以下 ID 的菜单条目（不读未选项/整本）；有 frontend-design Skill 就用 menu-lookup。');
    lines.push('');
    if (primary) lines.push(`主风格：${primary.prompt}`);
    else if (comps.length) lines.push('主风格：未整卡选择；组件默认只借款式，只有显式标注的项带来源配色。');
    else lines.push('主风格：未指定（按项目 tokens 与所选维度执行）。');
    for (const item of layouts) lines.push(item.prompt);
    const overrides = activeSlotOverrides();
    if (overrides.length) {
      lines.push('');
      lines.push('局部覆盖（只改下列位置；同族其他位置保持主风格默认）：');
      for (const item of overrides) lines.push(`- ${item.slot} @ ${item.atlas}:${item.variant} ${item.name}·${item.label}`);
    }
    const motionOverrides = activeSlotMotionOverrides();
    if (motionOverrides.length) {
      lines.push('');
      lines.push('局部动效（只写非默认位置；同族其他位置沿用全局动作；与「动效强度」分开；DM2 v2.2.0 用 mot=<slot>@<trigger>:<MO-xx>）：');
      for (const item of motionOverrides) {
        lines.push(`- ${item.slotId} / ${item.slug}（${item.trigger}） / ${item.preset} ${item.name}${item.atlas ? ` @ ${item.atlas}` : ''}`);
      }
      lines.push('其余同族位置继承全局，不要整体替换同族；延续期间的状态、次数、hover 与播放进度不要写入。');
    }
    if (palette) lines.push(palette.prompt);
    if (type) lines.push(type.prompt);
    for (const item of refs) lines.push(item.prompt);
    if (comps.length) {
      lines.push('');
      lines.push(...componentPromptLines(comps));
    }
    if (motionPicked.length) {
      lines.push('');
      lines.push('动效库偏好（不绑定具体对象；适合的场景使用，不覆盖对象专用动效与强度）：');
      for (const preset of motionPicked) {
        lines.push(`- ${preset.id} ${preset.name} · ${preset.timing || '系统偏好驱动'} · ${preset.summary || ''}`);
      }
      if (motionPicked.some((preset) => preset.id === 'MO-17')) {
        lines.push('其中 MO-17 是系统规则：prefers-reduced-motion: reduce 时关闭动画与过渡、静态呈现终态。');
      }
      lines.push('这些偏好只指导合适的场景；对象自己声明的动效与局部覆盖、以及全局「动效强度」优先，保持原样。');
    }
    lines.push('');
    lines.push('优先级：项目 DESIGN.md/tokens/可访问性 > 我的补充 > 同维度覆盖（PAL/TYP/LAY）> 主风格 > 参考；未选维度沿用项目或主风格。');
    lines.push('');
    lines.push('只用项目 tokens 与 .ds-* 类；禁裸 px/色值/内联 style/CDN；触控 ≥44px，移动优先。别复制品牌 logo/截图/插画/文案/字体；缺 token 用最近值并说明。');
    lines.push('');
    lines.push('先回述；缺 ID 询问；完成后 design-check；不改 manifest/ID。');
    const tweaks = [];
    if (state.tuning.density === 'compact') tweaks.push('密度=紧凑');
    if (state.tuning.scale !== 'standard') tweaks.push(`字级=${state.tuning.scale === 'display' ? '大' : '小'}`);
    if (currentMotionLevel() !== 'standard') tweaks.push(`动效强度=${currentMotionLevel() === 'calm' ? '克制' : '生动'}`);
    if (tweaks.length) {
      lines.push('');
      lines.push(`预览微调：${tweaks.join(' · ')}（只影响对应细节，不改菜单 ID）。`);
    }
    lines.push('');
    lines.push(`补充：${userNote && userNote.value.trim() ? userNote.value.trim() : '无'}`);
    if (contentAddsPromptLines()) {
      lines.push('');
      lines.push(...contentPromptLines());
    }
    return lines.join('\n');
  }

  function humanVariantName(familyId, variantId, fallback) {
    if (familyId === 'carousel' && variantId === 'thumbs') return '缩略导航';
    return fallback;
  }

  // A plain-language recap of the current composition, shown before the
  // folded machine text. It never invents a choice that is not in state.
  function humanRecap() {
    const ids = getSelectedIds();
    const comps = pickedComponents();
    const motionPicked = pickedMotionPresets();
    if (!ids.length && !comps.length && !motionPicked.length) return '还没有选任何设计。先回菜单看两张图，点一张喜欢的，再回来。';
    const bits = [];
    const primary = state.selection.primary ? byId.get(state.selection.primary) : null;
    const layouts = state.selection.layout.map((id) => byId.get(id)).filter(Boolean);
    const palette = state.selection.palette ? byId.get(state.selection.palette) : null;
    const type = state.selection.type ? byId.get(state.selection.type) : null;
    const refs = state.selection.reference.map((id) => byId.get(id)).filter(Boolean);

    if (primary) bits.push(`用「${primary.name_zh}」做主风格`);
    else if (comps.length) bits.push('只借组件，不选整张页面风格');
    else if (motionPicked.length) bits.push('只点动效库偏好，不选整张页面风格');
    else bits.push('主风格还没选');

    if (layouts.length) {
      bits.push(layouts.length === 1
        ? `版式用「${layouts[0].name_zh}」`
        : `版式先用「${layouts[0].name_zh}」，再用「${layouts[1].name_zh}」`);
    }
    if (palette) bits.push(`配色用「${palette.name_zh}」`);
    if (type) bits.push(`字体用「${type.name_zh}」`);
    if (refs.length) bits.push(`参考书架带上 ${refs.length} 条方法：${refs.map((item) => `「${item.name_zh}」`).join('、')}`);

    for (const item of activeSlotOverrides()) {
      const owner = byId.get(item.entryId);
      const slotName = owner ? slotLabel(owner, item.slot) : item.slot;
      bits.push(`「${slotName}」改用「${humanVariantName(item.family, item.variant, item.label)}」`);
    }

    const pending = state.selection.primary ? comps.filter((item) => !componentBorrowTarget(item)) : [];
    if (comps.length) {
      for (const item of comps) {
        const variantName = humanVariantName(item.family.id, item.variantId, item.variant ? item.variant.label : item.variantId);
        let line = `借「${item.entry.name_zh}」的${item.family.name_zh}，用「${variantName}」`;
        if (item.carryPalette) line += '，连来源配色一起';
        if (state.selection.primary) {
          const target = componentBorrowTarget(item);
          if (target) line += `，放在「${slotLabel(byId.get(state.selection.primary), target)}」`;
          else line += '，位置还没定';
        }
        bits.push(line);
      }
      if (pending.length) {
        bits.push(`有 ${pending.length} 个组件位置待定（${pending.map((item) => item.family.name_zh).join('、')}），请先补选一个位置，不要让 AI 猜`);
      }
    }

    if (motionPicked.length) {
      bits.push(`动效库偏好：${motionPicked.map((preset) => `${preset.id} ${preset.name}（${preset.timing}）`).join('、')}；不绑定具体对象，适合的场景使用，不覆盖对象专用动效与强度`);
    }

    const motionOverrides = activeSlotMotionOverrides();
    if (motionOverrides.length) {
      const owner = primary || layouts[0] || null;
      for (const item of motionOverrides) {
        const slotName = owner ? slotLabel(owner, item.slotId) : item.slotId;
        bits.push(`「${slotName}」的「${item.trigger}」动效改用「${item.name}」`);
      }
    }

    const tweaks = [];
    if (state.tuning.density === 'compact') tweaks.push('密度紧凑');
    if (state.tuning.scale === 'display') tweaks.push('字级放大');
    else if (state.tuning.scale === 'compact') tweaks.push('字级缩小');
    if (currentMotionLevel() === 'calm') tweaks.push('动效克制');
    else if (currentMotionLevel() === 'expressive') tweaks.push('动效更生动');
    if (tweaks.length) bits.push(`预览微调：${tweaks.join('、')}`);
    else bits.push('密度、字级和动效强度保持默认');

    if (contentAddsPromptLines()) bits.push(...contentHumanBits());
    else if (contentIsActive(state.content) && contentDiffersFromDefault(state.content) && state.selection.primary !== 'WEB-01') {
      bits.push('你在 WEB-01 换入的内容已保存在本机；当前主风格不是 WEB-01，所以没有写进这份提示词');
    }

    const note = userNote && userNote.value ? userNote.value.trim() : '';
    if (note) bits.push(`补充要求：${note.replace(/[。．.!！]+$/, '')}`);

    return `${bits.join('。')}。其他项继承。`;
  }

  function updatePrompt() {
    if (!promptOutput) return;
    const humanText = humanRecap();
    const humanChanged = !!promptHuman && promptHuman.textContent !== humanText;
    if (promptHuman) promptHuman.textContent = humanText;
    if (humanChanged && promptDialog && promptDialog.open && promptHuman && document.activeElement !== userNote) {
      quietReveal(promptHuman, { opacity: 0.65 });
    }
    const dm1Text = currentPrompt();
    let text = dm1Text;
    let note = '通用说明 DM1 · 给没装 Skill 的会话；完整规则随文自带。';
    const contentForcesDm1 = contentAddsPromptLines();
    const motionForcesDm1 = state.motionPicks.length > 0;
    if (promptFormat === 'dm2') {
      if (contentForcesDm1) {
        text = dm1Text;
        note = '短码 DM2 v2.2.0 不能表达换入的内容、图片或区块；已改用带「用户内容」的 DM1 全文，没有丢你的内容。图片只在素材清单里，不写进提示词。';
      } else if (motionForcesDm1) {
        text = dm1Text;
        note = '短码 DM2 v2.2.0 不能表达「动效库偏好」；已改用 DM1 全文，没有丢你的动效选择。';
      } else {
        const result = currentDm2Export();
        if (result.ok) {
          text = result.code;
          note = `已安装 Skill · 短码 DM2 ${String(result.code).match(/v=([\d.]+)/)?.[1] || '2.0.0'} · ${text.length} 字符（DM1 ${dm1Text.length} 字符）。没有捆绑 tokenizer，只报字符数，不把字符当 token。`;
        } else {
          // resolved.fallbackDM1 is a generic legacy fallback that can drop the
          // current picks; the live DM1 text always reflects what is selected.
          text = dm1Text;
          note = `短码生成失败：${result.error} · 已给出 DM1 回退。`;
        }
      }
    }
    const effectivePromptFormat = (contentForcesDm1 || motionForcesDm1) ? 'dm1' : promptFormat;
    for (const button of $$('[data-dm-prompt-format]')) {
      const isDm2 = button.dataset.dmPromptFormat === 'dm2';
      button.setAttribute('aria-pressed', String(button.dataset.dmPromptFormat === effectivePromptFormat));
      button.disabled = isDm2 && (contentForcesDm1 || motionForcesDm1);
      if (isDm2) {
        if (contentForcesDm1) button.title = 'DM2 短码还表达不了换入的内容、图片或区块；已改用 DM1 全文。';
        else if (motionForcesDm1) button.title = 'DM2 短码还表达不了动效库偏好；已改用 DM1 全文。';
        else button.removeAttribute('title');
      }
    }
    const formatLabel = $('#dm-prompt-format-label');
    if (formatLabel) formatLabel.textContent = contentForcesDm1
      ? 'MY MENU · DM1 · 内容回退'
      : (motionForcesDm1 ? 'MY MENU · DM1 · 动效库回退' : (promptFormat === 'dm2' ? 'MY MENU · DM2 短码' : 'MY MENU · DM1'));
    const protocolNote = $('#dm-prompt-protocol-note');
    if (protocolNote) protocolNote.textContent = note;
    if (promptMaterials) {
      const material = contentMaterialLine();
      if (promptMaterials.textContent !== material) promptMaterials.textContent = material;
      promptMaterials.hidden = !material;
    }
    const changed = promptOutput.value !== text;
    promptOutput.value = text;
    if (promptCount) promptCount.textContent = `${text.length} 字`;
    if (promptCount) promptCount.classList.toggle('dm-over', text.length > MAX_PROMPT);
    const copy = $('#dm-copy-prompt');
    if (copy) copy.disabled = !text;
    if (copyStatus && !text) copyStatus.textContent = '';
    if (copyStatus && changed) copyStatus.textContent = '';
  }

  function openPrompt(trigger) {
    lastPromptTrigger = trigger || null;
    renderMenuGroups();
    updatePrompt();
    if (promptMachine) promptMachine.open = false;
    if (copyStatus) copyStatus.textContent = '';
    if (!promptDialog.open) {
      promptDialog.showModal();
      document.body.classList.add('dm-modal-open');
      const panel = promptDialog.querySelector('.dm-dialog__panel');
      if (panel && !studioPrefersReducedMotion()) {
        const style = getComputedStyle(document.documentElement);
        panel.animate([
          { opacity: 0, transform: 'translateY(var(--space-8))' },
          { opacity: 1, transform: 'translateY(var(--space-0))' },
        ], { duration: (parseFloat(style.getPropertyValue('--duration-standard')) || 200) * motionTimeScale(), easing: style.getPropertyValue('--ease-emphasized').trim() || 'ease' });
      }
      if (promptHuman) quietReveal(promptHuman, { opacity: 0.65 });
    }
  }

  async function copyText(text) {
    if (!text) return false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {}
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.className = 'ds-visually-hidden';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch { return false; }
  }

  // ── Events ─────────────────────────────────────────────────────────────
  function bindEvents() {
    if (searchInput) searchInput.addEventListener('input', () => {
      state.search = searchInput.value;
      applyFilters();
      saveBrowseState();
    });
    if (onlySelectedBtn) onlySelectedBtn.addEventListener('click', () => {
      state.onlySelected = !state.onlySelected;
      onlySelectedBtn.setAttribute('aria-pressed', String(state.onlySelected));
      applyFilters();
      saveBrowseState();
    });
    const clearFilters = $('#dm-clear-filters');
    if (clearFilters) clearFilters.addEventListener('click', () => {
      state.search = '';
      state.onlySelected = false;
      if (searchInput) searchInput.value = '';
      applyFilters();
      saveBrowseState();
    });
    window.addEventListener('scroll', () => {
      window.clearTimeout(browseSaveTimer);
      browseSaveTimer = window.setTimeout(saveBrowseState, 160);
    }, { passive: true });
    window.addEventListener('pagehide', saveBrowseState);
    document.addEventListener('input', (event) => {
      const field = event.target instanceof Element ? event.target.closest('[data-dmp-task-input]') : null;
      if (!field || !previewHost || !previewHost.contains(field)) return;
      state.sceneDraft = field.value;
    });
    document.addEventListener('change', (event) => {
      const libraryVariant = event.target instanceof Element ? event.target.closest('[data-dm-lib-variant]') : null;
      if (libraryVariant) {
        setLibraryFamilyVariant(libraryVariant.dataset.dmLibVariant, libraryVariant.value);
        return;
      }
      const carryToggle = event.target instanceof Element ? event.target.closest('[data-dm-carry-palette]') : null;
      if (carryToggle) {
        const key = carryToggle.dataset.dmCarryPalette;
        if (!state.componentCart.includes(key)) return;
        state.componentPaletteCarry = state.componentPaletteCarry.filter((carryKey) => carryKey !== key);
        if (carryToggle.checked) state.componentPaletteCarry.push(key);
        saveComponentState();
        renderMenuGroups();
        updatePrompt();
        const again = document.querySelector(`[data-dm-carry-palette="${CSS.escape(key)}"]`);
        if (again) again.focus({ preventScroll: true });
        if (copyStatus) copyStatus.textContent = carryToggle.checked ? '这个组件已显式连来源配色。' : '这个组件改为只借款式。';
        return;
      }
      const triggerSelect = event.target instanceof Element ? event.target.closest('[data-dm-motion-trigger]') : null;
      if (!triggerSelect || !activeStudioFamily) return;
      const family = familyOf(activeStudioFamily);
      const trigger = triggerSelect.value;
      if (!motionTriggersOf(family).includes(trigger)) return;
      const slotId = inspectedMotionSlot(activeStudioFamily);
      if (slotId) setSlotMotionChoice(activeStudioEntry, slotId, trigger);
      else motionTriggerChoice = trigger;
      updateMotionChoiceUI();
      const choice = effectiveMotionChoice(activeStudioEntry, activeStudioSlot, family);
      const local = slotId ? !!slotMotionOverride(activeStudioEntry, slotId) : false;
      if (studioLive) studioLive.textContent = `触发：${motionObjectLabel(activeStudioEntry, activeStudioSlot, activeStudioFamily)} · ${choice.trigger} · ${choice.preset}${local ? '（本对象覆盖）' : '（沿用全局）'}`;
    });
    document.addEventListener('submit', (event) => {
      const form = event.target instanceof Element ? event.target.closest('[data-dmp-task-form]') : null;
      if (!form || !previewHost || !previewHost.contains(form)) return;
      event.preventDefault();
      if (studioInspectMode) return;
      sceneAddTask();
    });
    if (previewHost) {
      previewHost.addEventListener('pointerdown', (event) => {
        playRealMotionEvent(event, '按下');
      });
      previewHost.addEventListener('pointerover', (event) => {
        if (studioInspectMode || studioPrefersReducedMotion()) return;
        const target = event.target instanceof Element ? event.target : null;
        if (!target) return;
        const block = target.closest('[data-dmp-slot]');
        if (!block) { lastHoverMotionTarget = null; return; }
        const family = familyOf(block.dataset.dmpFamily);
        const choice = effectiveMotionChoice(activeStudioEntry, block.dataset.dmpSlot, family);
        if (choice.trigger !== '悬停') return;
        const motionTarget = motionTargetNode(block, choice.preset);
        if (!motionTarget) return;
        if (!(target === motionTarget || motionTarget.contains(target))) return;
        if (lastHoverMotionTarget === motionTarget) return;
        lastHoverMotionTarget = motionTarget;
        playRealMotionEvent(event, '悬停');
      });
      previewHost.addEventListener('pointerout', (event) => {
        if (!lastHoverMotionTarget) return;
        const to = event.relatedTarget instanceof Node ? event.relatedTarget : null;
        if (to && lastHoverMotionTarget.contains(to)) return;
        lastHoverMotionTarget = null;
      });
    }
    if (quickBody) {
      document.addEventListener('pointerdown', (event) => {
        const button = event.target instanceof Element ? event.target.closest('[data-dm-original-hold]') : null;
        if (!button || button.disabled) return;
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        quickOriginalPointerId = event.pointerId;
        try { button.setPointerCapture(event.pointerId); } catch {}
        startQuickOriginal('hold');
      });
      const releasePointer = (event) => {
        if (quickOriginalPointerId === null) return;
        if (event.pointerId !== undefined && event.pointerId !== quickOriginalPointerId) return;
        const pointerId = quickOriginalPointerId;
        quickOriginalPointerId = null;
        const button = event.target instanceof Element ? event.target.closest('[data-dm-original-hold]') : null;
        if (button) { try { button.releasePointerCapture(pointerId); } catch {} }
        releaseQuickOriginalHold();
      };
      document.addEventListener('pointerup', releasePointer);
      document.addEventListener('pointercancel', releasePointer);
      document.addEventListener('lostpointercapture', () => {
        if (quickOriginalPointerId === null) return;
        quickOriginalPointerId = null;
        releaseQuickOriginalHold();
      }, true);
      document.addEventListener('keydown', (event) => {
        const button = event.target instanceof Element ? event.target.closest('[data-dm-original-hold]') : null;
        if (!button || button.disabled) return;
        if (event.key !== ' ' && event.key !== 'Enter' && event.key !== 'Spacebar') return;
        event.preventDefault();
        if (event.repeat) return;
        startQuickOriginal('hold');
      });
      document.addEventListener('keyup', (event) => {
        const button = event.target instanceof Element ? event.target.closest('[data-dm-original-hold]') : null;
        if (!button) return;
        if (event.key !== ' ' && event.key !== 'Enter' && event.key !== 'Spacebar') return;
        event.preventDefault();
        releaseQuickOriginalHold();
      });
    }
    window.addEventListener('blur', () => {
      if (quickOriginalActive()) endQuickOriginal({ silent: true });
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && quickOriginalActive()) {
        event.preventDefault();
        event.stopPropagation();
        endQuickOriginal();
      }
    }, true);
    document.addEventListener('click', (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;
      const libPick = target.closest('[data-dm-lib-pick]');
      if (libPick) { event.preventDefault(); toggleLibraryFamilyPick(libPick.dataset.dmLibPick); return; }
      const libMotionPick = target.closest('[data-dm-lib-motion-pick]');
      if (libMotionPick) { event.preventDefault(); toggleMotionPick(libMotionPick.dataset.dmLibMotionPick); return; }
      const libMotionPlay = target.closest('[data-dm-lib-motion-play]');
      if (libMotionPlay) { event.preventDefault(); playLibraryMotion(libMotionPlay.dataset.dmLibMotionPlay, libMotionPlay); return; }
      const libMotionRemove = target.closest('[data-dm-remove-motion]');
      if (libMotionRemove) { event.preventDefault(); toggleMotionPick(libMotionRemove.dataset.dmRemoveMotion); return; }
      const quickPick = target.closest('[data-dm-quick-carousel]');
      if (quickPick) { chooseQuickCarousel(quickPick.dataset.dmQuickCarousel); return; }
      const quickScope = target.closest('[data-dm-quick-scope]');
      if (quickScope) { chooseQuickScope(quickScope.dataset.dmQuickScope); return; }
      const quickToggle = target.closest('[data-dm-original-toggle]');
      if (quickToggle) { toggleQuickOriginalSticky(); return; }
      const quickHold = target.closest('[data-dm-original-hold]');
      if (quickHold && event.detail === 0) { toggleQuickOriginalSticky(); return; }
      const studioMode = target.closest('[data-dm-studio-mode]');
      if (studioMode) {
        if (studioInspectMode) setStudioInspect(false);
        setStudioMode(studioMode.dataset.dmStudioMode);
        return;
      }
      const studioTab = target.closest('[data-dm-studio-tab]');
      if (studioTab) { setStudioTab(studioTab.dataset.dmStudioTab); return; }
      const promptFormatButton = target.closest('[data-dm-prompt-format]');
      if (promptFormatButton) {
        if (promptFormatButton.disabled) return;
        promptFormat = promptFormatButton.dataset.dmPromptFormat === 'dm2' ? 'dm2' : 'dm1';
        try { localStorage.setItem('dm.promptFormat.v3', promptFormat); } catch {}
        updatePrompt();
        if (studioLive) studioLive.textContent = promptFormat === 'dm2' ? '已切到：已安装 Skill · 短码 DM2' : '已切到：通用说明 DM1';
        return;
      }
      const inspectToggle = target.closest('#dm-studio-inspect');
      if (inspectToggle) {
        const next = inspectToggle.getAttribute('aria-pressed') !== 'true';
        if (next) { if (activeStudioMode !== 'live') setStudioMode('live'); setStudioInspect(true); }
        else setStudioInspect(false);
        return;
      }
      const sheetButton = target.closest('[data-dm-sheet]');
      if (sheetButton) { setMobileSheet(sheetButton.dataset.dmSheet); return; }
      const slotReset = target.closest('[data-dm-slot-reset]');
      if (slotReset) { resetSlotVariant(slotReset.dataset.dmSlotReset); return; }
      if (previewHost && previewHost.contains(target) && !studioInspectMode) {
        const sceneAction = target.closest('[data-dmp-action]');
        if (sceneAction) {
          event.preventDefault();
          if (sceneAction.dataset.dmpAction === 'buy') { sceneBuy(); return; }
          if (sceneAction.dataset.dmpAction === 'add-task') { sceneAddTask(); return; }
        }
        const taskToggle = target.closest('[data-dmp-task-toggle]');
        if (taskToggle) { sceneToggleTask(taskToggle.dataset.dmpTaskToggle); return; }
        const taskMove = target.closest('[data-dmp-task-move]');
        if (taskMove) { sceneMoveTask(taskMove.dataset.dmpTaskTarget, taskMove.dataset.dmpTaskMove); return; }
        const taskMenu = target.closest('[data-dmp-task-menu]');
        if (taskMenu) {
          state.sceneOpenMenu = state.sceneOpenMenu === taskMenu.dataset.dmpTaskMenu ? null : taskMenu.dataset.dmpTaskMenu;
          sceneRedraw({ message: state.sceneOpenMenu ? '已打开任务菜单。' : '已收起任务菜单。', focusSelector: state.sceneOpenMenu ? '[data-dmp-task-action="today"]' : `[data-dmp-task-menu="${CSS.escape(taskMenu.dataset.dmpTaskMenu)}"]` });
          if (state.sceneOpenMenu) playSlotEventMotion('task.menu', '打开');
          return;
        }
        const taskMenuAction = target.closest('[data-dmp-task-action]');
        if (taskMenuAction) { sceneTaskMenu(taskMenuAction.dataset.dmpTaskAction); return; }
      }
      const previewPick = target.closest('[data-dmp-select]');
      if (previewPick && previewHost && previewHost.contains(previewPick)) {
        if (!studioInspectMode) setStudioInspect(true);
        selectStudioBlock(previewPick.dataset.dmpSelect, { scroll: 'none', slot: previewPick.dataset.dmpSlot || null });
        return;
      }
      const blockPick = target.closest('[data-dm-block-pick]');
      if (blockPick) {
        if (!studioInspectMode) setStudioInspect(true);
        selectStudioBlock(blockPick.dataset.dmBlockPick, { scroll: 'center', slot: blockPick.dataset.dmBlockSlot || null });
        return;
      }
      const tuneButton = target.closest('[data-dm-tune]');
      if (tuneButton) { setTuning(tuneButton.dataset.dmTune, tuneButton.dataset.dmTuneValue); return; }
      const menuGo = target.closest('[data-dm-menu-go]');
      if (menuGo) {
        const destination = document.getElementById(menuGo.dataset.dmMenuGo);
        if (promptDialog && promptDialog.open) requestCloseDialog(promptDialog);
        window.setTimeout(() => {
          if (destination) destination.scrollIntoView({ block: 'start', behavior: studioPrefersReducedMotion() ? 'auto' : 'smooth' });
        }, studioPrefersReducedMotion() ? 0 : 180);
        return;
      }
      const inspJump = target.closest('[data-dm-insp-jump]');
      if (inspJump && studioInspector) {
        const section = studioInspector.querySelector(`[data-dm-insp="${inspJump.dataset.dmInspJump}"]`);
        if (section) {
          for (const button of $$('[data-dm-insp-jump]', studioInspector)) button.removeAttribute('aria-current');
          inspJump.setAttribute('aria-current', 'true');
          section.scrollIntoView({ block: 'start', behavior: studioPrefersReducedMotion() ? 'auto' : 'smooth' });
        }
        return;
      }
      const motionOption = target.closest('[data-dm-motion-level]');
      if (motionOption) { setMotionLevel(motionOption.dataset.dmMotionLevel); return; }
      const motionInherit = target.closest('[data-dm-motion-inherit]');
      if (motionInherit) {
        if (activeStudioEntry && activeStudioSlot && inheritSlotMotion(activeStudioEntry, activeStudioSlot)) {
          updateMotionChoiceUI();
          const family = familyOf(activeStudioFamily);
          const choice = effectiveMotionChoice(activeStudioEntry, activeStudioSlot, family);
          if (studioLive) studioLive.textContent = `沿用全局：${motionObjectLabel(activeStudioEntry, activeStudioSlot, activeStudioFamily)} · ${choice.trigger} · ${choice.preset}`;
        }
        return;
      }
      if (target.closest('[data-dm-motion-replay]')) { replayCurrentMotion(); return; }
      if (target.closest('[data-dm-motion-trial]')) { trialCurrentMotion(); return; }
      const replayButton = target.closest('[data-dm-replay]');
      if (replayButton && activeStudioFamily) {
        replayPresetMotion(replayButton.dataset.dmReplay);
        return;
      }
      const compToggle = target.closest('[data-dm-comp-toggle]');
      if (compToggle) { activateStudioFamily(compToggle.dataset.dmCompToggle); return; }
      const compAxis = target.closest('[data-dm-axis]');
      if (compAxis && activeStudioEntry && studioInspector) {
        const family = familyOf(studioInspector.dataset.dmComp);
        if (!family) return;
        const currentId = activeStudioSlot
          ? getSlotVariant(activeStudioEntry, family.id, activeStudioSlot)
          : getChosenVariant(activeStudioEntry, family.id);
        const currentMeta = dm2VariantMeta(family, currentId);
        const axisOptions = window.DesignMenuDM2.axisOptions(family) || [];
        const axes = {};
        for (const group of axisOptions) axes[group.key] = currentMeta && currentMeta.axes ? currentMeta.axes[group.key] : group.default;
        axes[compAxis.dataset.dmAxis] = compAxis.dataset.dmAxisValue;
        let nextVariant = window.DesignMenuDM2.composeAxisId(family, axes);
        if (!nextVariant && compAxis.dataset.dmAxis === 'meaning' && family.axes && family.axes.compatible) {
          const allowed = family.axes.compatible[compAxis.dataset.dmAxisValue] || [];
          axes.view = allowed.includes(axes.view) ? axes.view : (allowed.includes('single') ? 'single' : allowed[0]);
          nextVariant = window.DesignMenuDM2.composeAxisId(family, axes);
        }
        if (!nextVariant || nextVariant === currentId) return;
        variantMoreOpen = true;
        const axisKey = compAxis.dataset.dmAxis;
        const axisValue = compAxis.dataset.dmAxisValue;
        setComponentVariant(activeStudioEntry, family.id, nextVariant, activeStudioSlot || null);
        requestAnimationFrame(() => {
          const again = studioInspector && studioInspector.querySelector(`[data-dm-axis="${axisKey}"][data-dm-axis-value="${axisValue}"]`);
          if (again) again.focus({ preventScroll: true });
        });
        return;
      }
      const compVariant = target.closest('[data-dm-variant]');
      if (compVariant) {
        const article = compVariant.closest('[data-dm-comp]');
        if (article && activeStudioEntry) {
          const more = studioInspector && studioInspector.querySelector('[data-dm-variant-more]');
          if (more) variantMoreOpen = more.open;
          setComponentVariant(activeStudioEntry, article.dataset.dmComp, compVariant.dataset.dmVariant, studioInspector && studioInspector.dataset.dmSlot);
        }
        return;
      }
      const compAdd = target.closest('[data-dm-comp-add]');
      if (compAdd) { if (activeStudioEntry) toggleComponentPick(activeStudioEntry, compAdd.dataset.dmCompAdd, activeStudioSlot || null); return; }
      const add = target.closest('[data-dm-add]');
      if (add) { event.preventDefault(); addOrToggle(add.dataset.dmAdd); return; }
      const detail = target.closest('[data-dm-detail]');
      if (detail) { event.preventDefault(); openDetail(detail.dataset.dmDetail, detail); return; }
      const openStudio = target.closest('[data-dm-open-studio]');
      if (openStudio) {
        event.preventDefault();
        const entryId = openStudio.dataset.dmOpenStudio;
        const blockId = openStudio.dataset.dmOpenBlock;
        if (blockId) studioInspectedByEntry.set(entryId, blockId);
        openDetail(entryId, openStudio);
        if (blockId && previewHost) {
          setStudioInspect(true);
          const target = previewHost.querySelector(`[data-dmp-family="${blockId}"]`);
          selectStudioBlock(blockId, { slot: target ? target.dataset.dmpSlot || null : null, scroll: 'center' });
        }
        return;
      }
      const more = target.closest('[data-dm-more]');
      if (more) {
        const id = more.dataset.dmMore;
        if (state.expanded.has(id)) state.expanded.delete(id); else state.expanded.add(id);
        applyFilters();
        return;
      }
      const remove = target.closest('[data-dm-remove]');
      if (remove) { event.preventDefault(); addOrToggle(remove.dataset.dmRemove); return; }
      const removeComp = target.closest('[data-dm-remove-component]');
      if (removeComp) {
        event.preventDefault();
        const [entryId, familyId] = splitComponentKey(removeComp.dataset.dmRemoveComponent);
        toggleComponentPick(entryId, familyId);
        return;
      }
      const copyCard = target.closest('[data-dm-copy-card]');
      if (copyCard) {
        event.preventDefault();
        const entry = byId.get(copyCard.dataset.dmCopyCard);
        if (!entry) return;
        copyText(entry.prompt).then((ok) => {
          const status = target.closest('.dm-detail__actions')?.querySelector('[data-dm-detail-copy-status]');
          if (status) status.textContent = ok ? '已复制 ✓' : '复制失败，请手动选择文本。';
        });
        return;
      }
      const close = target.closest('[data-dm-close]');
      if (close) {
        const dialog = close.closest('dialog');
        if (dialog) requestCloseDialog(dialog);
        return;
      }
      if (target === detailDialog || target === promptDialog) {
        if (target.open) requestCloseDialog(target);
      }
    });
    if (tabs) tabs.addEventListener('click', toggleTheme);
    if (openMenuBtn) openMenuBtn.addEventListener('click', () => openPrompt(openMenuBtn));
    const dockMenu = $('#dm-dock-menu');
    const dockPrompt = $('#dm-dock-prompt');
    if (dockMenu) dockMenu.addEventListener('click', () => openPrompt(dockMenu));
    if (dockPrompt) dockPrompt.addEventListener('click', () => openPrompt(dockPrompt));
    if (toastUndo) toastUndo.addEventListener('click', () => {
      if (undoSnapshot) {
        restoreSelection(undoSnapshot);
        hideToast();
      }
    });
    if (userNote) userNote.addEventListener('input', updatePrompt);
    const copyPrompt = $('#dm-copy-prompt');
    if (copyPrompt) copyPrompt.addEventListener('click', async () => {
      const text = promptOutput ? promptOutput.value : '';
      if (!text) return;
      const ok = await copyText(text);
      if (ok) {
        if (copyStatus) {
          const contentForcesDm1 = contentAddsPromptLines();
          const motionForcesDm1 = state.motionPicks.length > 0;
          const what = contentForcesDm1
            ? 'DM1 通用说明（带你的内容，未用短码）'
            : (motionForcesDm1 ? 'DM1 通用说明（带动效库偏好，未用短码）' : (promptFormat === 'dm2' ? 'DM2 短码' : 'DM1 通用说明（自带规则）'));
          let statusText = `已复制 ${what}，共 ${text.length} 字符。到 AI 对话框的输入框里，按 ⌘V（Windows：Ctrl+V）粘贴。`;
          if (contentForcesDm1 && contentImageState(state.content) === 'upload') {
            statusText += ` 复制后请随消息附上 ${state.content.image.name}（本地图片，不写进提示词）。`;
          }
          copyStatus.textContent = statusText;
        }
      } else {
        if (copyStatus) copyStatus.textContent = '复制没有成功。已展开「机器可读原文」，请手动全选（⌘A / Ctrl+A）后复制。';
        if (promptMachine) promptMachine.open = true;
        if (promptOutput && typeof promptOutput.select === 'function') {
          promptOutput.focus();
          promptOutput.select();
        }
      }
      if (copyStatus) quietReveal(copyStatus, { opacity: 0.5, rise: false });
    });
    const clearSelection = $('#dm-clear-selection');
    if (clearSelection) clearSelection.addEventListener('click', () => {
      if (clearUndoSnapshot) {
        state.selection = clearUndoSnapshot.selection;
        state.componentCart = clearUndoSnapshot.componentCart;
        state.componentPicks = clearUndoSnapshot.componentPicks;
        state.slotPicks = clearUndoSnapshot.slotPicks;
        state.slotMotion = clearUndoSnapshot.slotMotion || {};
        state.componentCartSlots = clearUndoSnapshot.componentCartSlots || {};
        state.componentPaletteCarry = clearUndoSnapshot.componentPaletteCarry || [];
        state.motionPicks = clearUndoSnapshot.motionPicks || [];
        clearUndoSnapshot = null;
        window.clearTimeout(clearUndoTimer);
        clearSelection.textContent = '清空我的菜单';
        saveSelection();
        saveComponentState();
        saveSlotPicks();
        saveSlotMotion();
        saveMotionPicks();
        syncUi();
        renderMenuGroups();
        updatePrompt();
        if (copyStatus) copyStatus.textContent = '已撤销清空。';
        return;
      }
      clearUndoSnapshot = {
        selection: JSON.parse(JSON.stringify(state.selection)),
        componentCart: [...state.componentCart],
        componentPicks: JSON.parse(JSON.stringify(state.componentPicks)),
        slotPicks: JSON.parse(JSON.stringify(state.slotPicks)),
        slotMotion: JSON.parse(JSON.stringify(state.slotMotion)),
        componentCartSlots: { ...state.componentCartSlots },
        componentPaletteCarry: [...state.componentPaletteCarry],
        motionPicks: [...state.motionPicks],
      };
      state.selection = { primary: null, layout: [], palette: null, type: null, reference: [] };
      state.componentCart = [];
      state.componentPicks = {};
      state.slotPicks = {};
      state.slotMotion = {};
      state.componentCartSlots = {};
      state.componentPaletteCarry = [];
      state.motionPicks = [];
      state.onlySelected = false;
      saveSelection();
      saveComponentState();
      saveSlotPicks();
      saveSlotMotion();
      saveMotionPicks();
      syncUi();
      renderMenuGroups();
      updatePrompt();
      clearSelection.textContent = '↶ 撤销清空';
      if (copyStatus) copyStatus.textContent = '已清空 · 8 秒内可撤销。';
      window.clearTimeout(clearUndoTimer);
      clearUndoTimer = window.setTimeout(() => {
        clearUndoSnapshot = null;
        clearSelection.textContent = '清空我的菜单';
        clearSelection.disabled = selectedCount() === 0 && pickedComponents().length === 0 && state.motionPicks.length === 0;
      }, 8000);
    });
    for (const dialog of [detailDialog, promptDialog]) {
      if (!dialog) continue;
      dialog.addEventListener('cancel', (event) => {
        event.preventDefault();
        if (dialog === detailDialog && quickOriginalActive()) {
          endQuickOriginal();
          return;
        }
        requestCloseDialog(dialog);
      });
      dialog.addEventListener('close', () => {
        const trigger = dialog === detailDialog ? lastDetailTrigger : lastPromptTrigger;
        if (!$$('dialog[open]').length) document.body.classList.remove('dm-modal-open');
        if (!$$('dialog[open]').length && pendingDetailToast) {
          const pending = pendingDetailToast;
          pendingDetailToast = null;
          showToast(pending.message, true, pending.snapshot);
        }
        window.setTimeout(() => {
          let target = trigger;
          if ((!target || !target.isConnected) && trigger && trigger.dataset && promptDialog && promptDialog.open) {
            const entryId = trigger.dataset.dmOpenStudio;
            const blockId = trigger.dataset.dmOpenBlock;
            if (entryId) {
              target = promptDialog.querySelector(`[data-dm-open-studio="${entryId}"]${blockId ? `[data-dm-open-block="${blockId}"]` : ''}`)
                || promptDialog.querySelector('[data-dm-open-studio]')
                || promptDialog.querySelector('[data-dm-close]')
                || promptDialog;
            }
          }
          if (dialog === detailDialog && trigger && trigger.classList && trigger.classList.contains('dm-comp-hit') && (!target || !target.isConnected)) {
            const entryId = trigger.dataset.dmOpenStudio || '';
            const blockId = trigger.dataset.dmOpenBlock || '';
            const fresh = document.querySelector(`.dm-comp-hit[data-dm-open-studio="${CSS.escape(entryId)}"]${blockId ? `[data-dm-open-block="${CSS.escape(blockId)}"]` : ''}`) || document.querySelector('.dm-comp-hit');
            if (fresh && fresh.isConnected) target = fresh;
          }
          const originId = trigger && (trigger.dataset.dmDetail || trigger.dataset.dmOpenStudio) || '';
          const originCard = originId ? document.getElementById(`dm-card-${originId}`) : null;
          const originFiltered = originCard && originCard.hidden && (state.search.trim() || state.onlySelected);
          if (dialog === detailDialog && !(promptDialog && promptDialog.open) && originFiltered) {
            fadeFilteredOriginCard(originId);
            const fallback = $('#dm-search');
            if (fallback && typeof fallback.focus === 'function') fallback.focus({ preventScroll: true });
            return;
          }
          if (target && target.isConnected && typeof target.focus === 'function') target.focus();
        }, 60);
      });
    }
    if (promptDialog) {
      promptDialog.addEventListener('change', (event) => {
        const picker = event.target instanceof Element ? event.target.closest('[data-dm-menu-variant]') : null;
        if (!picker) return;
        const [entryId, familyId] = splitComponentKey(picker.dataset.dmMenuVariant);
        if (!entryId || !familyId) return;
        setComponentVariant(entryId, familyId, picker.value, picker.dataset.dmMenuSlot || null);
        const next = Array.from(menuGroups.querySelectorAll('[data-dm-menu-variant]')).find((node) => node.dataset.dmMenuVariant === picker.dataset.dmMenuVariant);
        if (next) next.focus({ preventScroll: true });
      });
    }
    if (studioTabs.length) {
      const tablist = $('.dm-studio__tabs');
      if (tablist) tablist.addEventListener('keydown', (event) => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const current = studioTabs.findIndex((button) => button === document.activeElement || button.getAttribute('aria-selected') === 'true');
        let next = 0;
        if (event.key === 'End') next = studioTabs.length - 1;
        else if (event.key === 'Home') next = 0;
        else next = (current + (event.key === 'ArrowRight' ? 1 : -1) + studioTabs.length) % studioTabs.length;
        setStudioTab(studioTabs[next].dataset.dmStudioTab, { focusTab: true });
      });
    }
    window.addEventListener('resize', () => {
      positionStudioTabIndicator(false);
      if (studioInspectMode) {
        neutralizePreviewFocus(previewHost);
        scheduleStudioReveal();
      }
    });
    window.addEventListener('orientationchange', () => {
      if (studioInspectMode) scheduleStudioReveal();
    });
    if (window.visualViewport) {
      let lastVisualWidth = window.visualViewport.width;
      window.visualViewport.addEventListener('resize', () => {
        const vv = window.visualViewport;
        const widthChanged = Math.abs(vv.width - lastVisualWidth) > 1;
        lastVisualWidth = vv.width;
        if (!studioInspectMode) return;
        const active = document.activeElement;
        // Height-only changes are usually the mobile URL bar while reading.
        // Re-reveal only for rotation (width) or an editable that raises a keyboard.
        const typing = !!active && detailDialog && detailDialog.contains(active)
          && typeof active.matches === 'function'
          && active.matches('input:not([type="button"]):not([type="checkbox"]):not([type="radio"]), textarea, [contenteditable="true"]');
        if (widthChanged || typing) scheduleStudioReveal();
      });
    }
    if (window.matchMedia) {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
      if (reduced.addEventListener) reduced.addEventListener('change', () => syncMotionUI());
    }
  }

  document.addEventListener('dmp:toast-undo', (event) => {
    const detail = event && event.detail ? event.detail : {};
    if (detail.scene !== 'product' || detail.entryId !== activeStudioEntry || !state.sceneBag) return;
    state.sceneBag = Math.max(0, state.sceneBag - 1);
    state.sceneBought = state.sceneBag > 0;
    state.sceneToast = state.sceneBag ? `已撤销购买 · 共 ${state.sceneBag} 件` : '';
    sceneRedraw({ message: '已撤销上一次购买。', focusSelector: '[data-dmp-action="buy"]' });
  });

  // ── Boot ───────────────────────────────────────────────────────────────
  syncThemeButton();
  loadSelection();
  loadComponentState();
  loadSlotPicks();
  loadSlotMotion();
  loadMotionPicks();
  loadBrowseState();
  loadTuning();
  loadContentState();
  try { if (localStorage.getItem('dm.promptFormat.v3') === 'dm2') promptFormat = 'dm2'; } catch {}
  auditCapabilities();
  renderSections();
  renderJumps();
  syncStickyOffset();
  const toolbarWrap = document.querySelector('.dm-toolbar-wrap');
  if (toolbarWrap && window.ResizeObserver) new ResizeObserver(syncStickyOffset).observe(toolbarWrap);
  window.addEventListener('resize', syncStickyOffset);
  renderHeroSamples();
  renderResearch();
  renderMotionRefs();
  bindEvents();
  bindContentEvents();
  syncMotionUI();
  const counts = Object.fromEntries(sectionOrder.map((id) => [id, (sectionEntries.get(id) || []).length]));
  const heroCounts = $('#dm-hero-counts');
  if (heroCounts) {
    heroCounts.textContent = `${counts.web || 0} 官网 · ${counts.app || 0} App · ${counts.layout || 0} 版式 · ${counts.palette || 0} 色板 · ${counts.type || 0} 字体 · ${counts.reference || 0} 参考`;
  }
  if (totalCount) totalCount.textContent = String(entries.length);
  syncUi();
  const guide = $('#dm-guide');
  if (guide) {
    const guideSummary = guide.querySelector('summary');
    const closeGuide = () => {
      if (!guide.open) return;
      guide.open = false;
      if (guideSummary) guideSummary.focus();
    };
    let guideSeen = false;
    try { guideSeen = localStorage.getItem('dm.guideSeen.v3') === '1'; } catch {}
    if (!guideSeen) guide.dataset.first = 'true';
    guide.addEventListener('toggle', () => {
      try { localStorage.setItem('dm.guideSeen.v3', '1'); } catch {}
    });
    const guideClose = guide.querySelector('[data-dm-guide-close]');
    if (guideClose) guideClose.addEventListener('click', closeGuide);
    const guideMore = guide.querySelector('.dm-guide__more');
    if (guideMore) guideMore.addEventListener('click', () => { guide.open = false; });
    document.addEventListener('click', (event) => {
      if (guide.open && event.target instanceof Node && !guide.contains(event.target)) guide.open = false;
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && guide.open) closeGuide();
    });
  }
  if (!location.hash && restoredScrollY > 0) {
    requestAnimationFrame(() => window.scrollTo(0, restoredScrollY));
  }
})();
