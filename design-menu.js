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
  const STORAGE_KEY = 'design-menu-v1';
  const COMPONENT_STORAGE_KEY = 'design-menu-components-v1';
  const SLOT_PICKS_STORAGE_KEY = 'design-menu-slot-picks-v1';
  const TUNING_STORAGE_KEY = 'design-menu-tuning-v2';
  const BROWSE_STATE_KEY = 'design-menu-browse-v3';
  const DEFAULT_VISIBLE = 999;
  const MAX_PROMPT = 1600;
  const MAX_COMPONENT_PICKS = 6;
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
    slotPicks: {},
    tuning: { density: 'comfortable', scale: 'standard' },
    sceneTasks: [],
    sceneBag: 0,
    sceneBought: false,
    sceneToast: '',
    sceneOpenMenu: null,
    sceneDraft: '',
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
  const userNote = $('#dm-user-note');
  const copyStatus = $('#dm-copy-status');
  const toast = $('#dm-toast');
  const toastText = $('#dm-toast-text');
  const toastUndo = $('#dm-toast-undo');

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

  function familyOf(id) { return componentFamilies.get(id) || null; }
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
    for (const note of $$('[data-dm-motion-note]')) note.textContent = reduced
      ? '系统已开启减弱动效，预览保持静态；文字与高亮仍会更新。'
      : '强度只缩放已有反馈，不改变内容；↻ 重播当前组件的代表动效。';
    for (const motionReplayNode of $$('[data-dm-motion-replay]')) {
      const motionReplay = motionReplayNode;
      motionReplay.disabled = reduced || !activeStudioFamily;
      motionReplay.setAttribute('aria-label', activeStudioFamily ? `重播 ${familyOf(activeStudioFamily)?.name_zh || '当前组件'} 的动效` : '重播当前组件的动效');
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
          if (family.variants.some((v) => v.id === variantId)) clean[familyId] = variantId;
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
        const slot = slotId ? slotMetaOf(entryId, slotId) : null;
        if (!slot || slot.family !== familyId) continue;
        cartSlots[key] = slotId;
      }
    }
    state.componentCartSlots = cartSlots;
    state.componentPaletteCarry = Array.isArray(raw.paletteCarry) ? raw.paletteCarry.filter((key) => cart.includes(key)) : [];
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
        const slot = slotMetaOf(entryId, slotId);
        const family = slot ? familyOf(slot.family) : null;
        const meta = family ? dm2VariantMeta(family, variantId) : null;
        if (!meta) continue;
        if (!clean[entryId]) clean[entryId] = {};
        clean[entryId][slotId] = meta.id;
      }
    }
    state.slotPicks = clean;
  }
  function setComponentVariant(entryId, familyId, variantId, slotId) {
    const family = familyOf(familyId);
    const entry = byId.get(entryId);
    if (!family || !entry || !(entry.components || []).includes(familyId)) return;
    const variant = dm2VariantMeta(family, variantId);
    if (!variant) return;
    if (activeStudioEntry === entryId && activeReplayCleanup) activeReplayCleanup();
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

  // ── Scene trial state (demo-local, not saved into My Menu) ────────────
  let sceneTaskSeq = 0;
  function sceneTaskById(id) { return state.sceneTasks.find((task) => task.id === id) || null; }
  function sceneRedraw(options = {}) {
    if (activeReplayCleanup) activeReplayCleanup();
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
  }
  function setStudioInspect(on) {
    studioInspectMode = !!on;
    const toggle = $('#dm-studio-inspect');
    if (toggle) toggle.setAttribute('aria-pressed', String(studioInspectMode));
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
    state.onlySelected = !!raw.onlySelected && selectedCount() > 0;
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
    state.selection = snap;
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
    saveSelection();
    syncUi();
    if (undo) {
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
      const entry = entries.find((item) => (item.components || []).includes(family.id));
      if (!entry) return '';
      return `<button class="dm-comp-hit" type="button" data-dm-open-studio="${escHtml(entry.id)}" data-dm-open-block="${escHtml(family.id)}" aria-label="在 ${escHtml(entry.id)} 样板里打开 ${escHtml(family.name_zh)}">
        <span class="dm-comp-hit__atlas">${escHtml(family.atlas_id)} · ${escHtml(family.name)}</span>
        <span class="dm-comp-hit__name">${escHtml(family.name_zh)}</span>
        <span class="dm-comp-hit__sum">${escHtml(family.summary || '')}</span>
        <span class="dm-comp-hit__go">在 ${escHtml(entry.id)} 样板里打开 →</span>
      </button>`;
    }).join('');
    componentHits.innerHTML = `<div class="dm-comp-hits">
      <div class="dm-comp-hits__head"><p class="ds-eyebrow">COMPONENT HITS</p><h2 class="ds-type-title-sm">先直接找到组件</h2><p class="ds-type-caption">点开会在 Studio 里定位这一块；下方同时列出用到它的卡片。</p></div>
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

    if (countLead) countLead.textContent = filterActive ? '匹配' : '共';
    if (visibleCount) visibleCount.textContent = String(filterActive ? shown : entries.length);
    if (countUnit) countUnit.textContent = '张';
    if (totalCount) totalCount.textContent = String(entries.length);
    if (empty) empty.hidden = shown !== 0;
    if (onlySelectedBtn) {
      onlySelectedBtn.hidden = selectedCount() === 0;
      onlySelectedBtn.setAttribute('aria-pressed', String(state.onlySelected));
    }
    if (onlySelectedCount) onlySelectedCount.textContent = String(selectedCount());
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
    const title = el('h3', 'ds-type-title-sm dm-card__title', entry.name_zh);
    title.id = `dm-title-${entry.id}`;
    body.appendChild(title);
    body.appendChild(el('p', 'ds-type-caption dm-card__difference', cardDifference(entry)));
    const add = el('button', 'ds-btn ds-btn--secondary dm-card__add', '＋ 加入');
    add.type = 'button';
    add.dataset.dmAdd = entry.id;
    add.setAttribute('aria-pressed', 'false');
    add.setAttribute('aria-label', `加入 ${entry.name_zh} 到我的菜单`);
    body.appendChild(add);
    card.appendChild(body);
    return card;
  }

  function renderSections() {
    sectionsRoot.replaceChildren();
    DATA.sections.forEach((section, index) => {
      const items = sectionEntries.get(section.id) || [];
      if (!items.length) return;
      const sectionEl = el('section', 'ds-section dm-section');
      sectionEl.id = `dm-sec-${section.id}`;
      sectionEl.setAttribute('aria-labelledby', `dm-sec-title-${section.id}`);
      const container = el('div', 'ds-container');
      const head = el('div', 'dm-section__head');
      const eyebrow = `${String(index + 1).padStart(2, '0')} · ${(section.label_en || section.id).toUpperCase()}`;
      head.appendChild(el('p', 'ds-eyebrow', eyebrow));
      const titleRow = el('div', 'dm-section__title-row');
      const title = el('h2', 'ds-type-headline', section.label);
      title.id = `dm-sec-title-${section.id}`;
      titleRow.appendChild(title);
      titleRow.appendChild(el('p', 'ds-type-caption', `共 ${items.length} 张`));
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

      const grid = el('div', 'dm-section__grid ds-mt-32');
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
    });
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
    const clearSelection = document.getElementById('dm-clear-selection');
    if (clearSelection) clearSelection.disabled = count === 0 && picked.length === 0 && !clearUndoSnapshot;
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
    if (openMenuBtn) openMenuBtn.setAttribute('aria-label', `打开我的菜单，已选 ${count} 项，已点 ${picked.length} 个组件`);
    if (dock) {
      const showDock = count > 0 || picked.length > 0;
      const wasHidden = dock.hidden;
      dock.hidden = !showDock;
      if (showDock && wasHidden && !studioPrefersReducedMotion()) {
        requestAnimationFrame(() => dock.animate([
          { opacity: 0, transform: 'translateY(var(--space-8))' },
          { opacity: 1, transform: 'translateY(var(--space-0))' },
        ], { duration: 300 * motionTimeScale(), easing: cssEasing('--ease-enter') }));
      }
    }
    if (document.body) document.body.classList.toggle('dm-has-dock', count > 0 || picked.length > 0);
    if (onlySelectedBtn) {
      onlySelectedBtn.hidden = count === 0;
      onlySelectedBtn.setAttribute('aria-pressed', String(state.onlySelected));
    }
    if (onlySelectedCount) onlySelectedCount.textContent = String(count);
    if (count === 0 && state.onlySelected) state.onlySelected = false;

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
    shell.animate([
      { transformOrigin: 'center', transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`, opacity: 0.72 },
      { transformOrigin: 'center', transform: 'translate(0, 0) scale(1, 1)', opacity: 1 },
    ], { duration, easing });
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

  function markStudioBlock(familyId, scroll, slotId) {
    if (!previewHost) return;
    let target = null;
    for (const block of $$('[data-dmp-family]', previewHost)) {
      const on = block.dataset.dmpFamily === familyId && (!slotId || block.dataset.dmpSlot === slotId);
      block.classList.toggle('is-dmp-active', on);
      const inspect = block.querySelector('.dmp-block__inspect');
      if (inspect) inspect.setAttribute('aria-pressed', String(on));
      if (on) target = block;
    }
    if (scroll && target && studioViewport) {
      const box = studioViewport.getBoundingClientRect();
      const rect = target.getBoundingClientRect();
      const top = studioViewport.scrollTop + (rect.top - box.top) - Math.max(0, (studioViewport.clientHeight - rect.height) / 2);
      studioViewport.scrollTo({ top: Math.max(0, top), behavior: studioPrefersReducedMotion() ? 'auto' : 'smooth' });
    }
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
      },
    };
  }

  function buildStudioPreview(entry) {
    return window.DesignStudio.renderPreview(
      entry,
      (familyId, slotId) => slotId ? getSlotVariant(entry.id, familyId, slotId) : getChosenVariant(entry.id, familyId),
      sceneOptions(entry),
    );
  }

  function applyPreviewViewMode() {
    const root = previewHost && previewHost.querySelector('.dmp');
    if (root) root.dataset.dmpView = studioInspectMode ? 'inspect' : 'try';
    if (studioInspectMode) neutralizePreviewFocus(previewHost);
  }

  function renderStudioPreview(entryId) {
    const entry = byId.get(entryId);
    if (!entry || !previewHost || !window.DesignStudio) return;
    const node = buildStudioPreview(entry);
    previewHost.replaceChildren(node);
    applyPreviewViewMode();
    applyTuningToPreview();
    if (activeStudioFamily) markStudioBlock(activeStudioFamily, false, activeStudioSlot);
  }

  function patchStudioBlock(entryId, familyId, slotId) {
    const entry = byId.get(entryId);
    if (!entry || !previewHost || !window.DesignStudio) return null;
    const old = previewHost.querySelector(`[data-dmp-family="${familyId}"]${slotId ? `[data-dmp-slot="${CSS.escape(slotId)}"]` : ''}`);
    if (!old) {
      renderStudioPreview(entryId);
      return null;
    }
    const oldTop = old.getBoundingClientRect().top;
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
    if (!studioPrefersReducedMotion()) {
      const style = getComputedStyle(document.documentElement);
      const duration = (parseFloat(style.getPropertyValue('--duration-standard')) || 200) * motionTimeScale();
      const easing = style.getPropertyValue('--ease-standard').trim() || 'ease';
      fresh.animate([
        { opacity: 0.45, transform: 'translateY(var(--space-4))' },
        { opacity: 1, transform: 'translateY(var(--space-0))' },
      ], { duration, easing });
    }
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
    const variantId = slotId ? getSlotVariant(entry.id, familyId, slotId) : getChosenVariant(entry.id, familyId);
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
    const selectedMotionTrigger = motionTriggers.includes(motionTriggerChoice) ? motionTriggerChoice : (motionTriggers[0] || '');
    const selectedMotionPick = motionPickForTrigger(family, selectedMotionTrigger);
    const selectedMotionMeta = selectedMotionPick ? motionPresetOf(selectedMotionPick.preset) : null;
    const motionRows = (family.motions || []).map(({ preset, trigger }) => {
      const meta = motionPresetOf(preset);
      return `<li class="dm-insp__motion"><div><span class="dm-insp__motion-name">${escHtml(preset)} ${escHtml(meta.name || '')} <span class="dm-insp__source">本站实现</span></span><span class="dm-insp__motion-timing">${escHtml(meta.timing || '')} · ${escHtml(trigger || '')}</span></div><button class="dm-insp__replay" type="button" data-dm-replay="${escHtml(preset)}" aria-label="重播 ${escHtml(family.name_zh)} 的 ${escHtml(meta.name || preset)}">↻ 重播</button></li>`;
    }).join('');
    const motionTriggerUI = motionTriggers.length && selectedMotionPick
      ? `<div class="dm-insp__triggerrow"><label class="dm-insp__triggerlabel" for="dm-motion-trigger">触发事件</label><select class="dm-insp__triggerselect" id="dm-motion-trigger" data-dm-motion-trigger>${motionTriggers.map((trigger) => `<option value="${escHtml(trigger)}"${trigger === selectedMotionTrigger ? ' selected' : ''}>${escHtml(trigger)}</option>`).join('')}</select><button class="dm-insp__trial" type="button" data-dm-motion-trial>▶ 试用这个触发</button></div><p class="ds-type-caption dm-insp__triggernote" data-dm-motion-trial-note>试用：${escHtml(selectedMotionTrigger)} → ${escHtml(selectedMotionPick.preset)} ${escHtml(selectedMotionMeta.name || '')} · ${escHtml(selectedMotionMeta.timing || '')}</p>`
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
    if (studioPrefersReducedMotion()) {
      for (const button of $$('[data-dm-replay]', studioInspector)) button.disabled = true;
    }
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
    if (activeReplayCleanup) activeReplayCleanup();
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
      const variant = getVariantObject(family, activeStudioSlot ? getSlotVariant(entry.id, familyId, activeStudioSlot) : getChosenVariant(entry.id, familyId));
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
        if (rect.top < box.top || rect.bottom > box.bottom) {
          studioInspector.scrollIntoView({ block: 'nearest', behavior: studioPrefersReducedMotion() ? 'auto' : 'smooth' });
        }
      });
    }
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
    for (const button of studioModes) {
      button.setAttribute('aria-pressed', String(button.dataset.dmStudioMode === activeStudioMode));
    }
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
  }

  function renderStudioComponentList(entryId) {
    renderBlockIndex(entryId);
  }

  function buildStudio(entry) {
    variantMoreOpen = false;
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
  let activeReplayCleanup = null;
  let motionTriggerChoice = '';

  function motionTriggersOf(family) {
    return [...new Set(((family && family.motions) || []).map((item) => item.trigger).filter(Boolean))];
  }

  function motionPickForTrigger(family, trigger) {
    const presets = (family && family.motions) || [];
    return presets.find((item) => item.trigger === trigger) || presets[0] || null;
  }

  function replayBlockMotion(familyId, presetId) {
    if (studioPrefersReducedMotion() || !previewHost) return false;
    const block = previewHost.querySelector(`[data-dmp-family="${familyId}"]`);
    if (!block) return false;
    const preset = motionPresetOf(presetId);
    if (presetId === 'MO-10') {
      const track = block.querySelector('.dmp-carousel__track,.dmp-stackcards,.dmp-coverd');
      if (track) {
        const style = getComputedStyle(document.documentElement);
        track.animate([{ transform: 'translateX(var(--space-8))' }, { transform: 'translateX(var(--space-0))' }], { duration: 200 * motionTimeScale(), easing: style.getPropertyValue('--ease-standard').trim() || 'ease' });
        return true;
      }
    }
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
    if (!target) return false;
    if (activeReplayCleanup) activeReplayCleanup();
    const classes = String(preset.motionClass || '').split(/\s+/).filter(Boolean);
    target.classList.remove(...classes, 'is-demo', 'is-playing');
    void target.offsetWidth;
    if (presetId === 'MO-05') target.classList.add('mo-stagger', 'is-playing');
    else if (classes.length) target.classList.add(...classes, 'is-demo');
    window.clearTimeout(target.__dmReplayTimer);
    if (target.__dmReplayCleanup) target.removeEventListener('animationend', target.__dmReplayCleanup);
    const cleanupReplay = () => {
      window.clearTimeout(target.__dmReplayTimer);
      target.classList.remove(...classes, 'is-demo', 'is-playing');
      target.removeEventListener('animationend', onReplayEnd);
      target.__dmReplayCleanup = null;
      if (activeReplayCleanup === cleanupReplay) activeReplayCleanup = null;
    };
    const onReplayEnd = (event) => { if (event.target === target) cleanupReplay(); };
    target.__dmReplayCleanup = onReplayEnd;
    activeReplayCleanup = cleanupReplay;
    target.addEventListener('animationend', onReplayEnd);
    target.__dmReplayTimer = window.setTimeout(cleanupReplay, 1000);
    return true;
  }

  function replayCurrentMotion() {
    if (!activeStudioFamily || !activeStudioEntry) return;
    const family = familyOf(activeStudioFamily);
    const presets = (family && family.motions) || [];
    if (!presets.length) {
      if (studioLive) studioLive.textContent = '这个组件还没有可重播的动效预设。';
      return;
    }
    const pick = presets[0];
    const preset = motionPresetOf(pick.preset);
    if (replayBlockMotion(activeStudioFamily, pick.preset) && studioLive) {
      studioLive.textContent = `重播 ${preset.id} ${preset.name || ''}`;
    }
  }

  function nudgeNumberTrialValue() {
    if (!previewHost) return false;
    const block = previewHost.querySelector(`[data-dmp-family="number"]`);
    const valueNode = block && block.querySelector('.dmp-metric__value,.dmp-ring__value,.dmp-summaryring__ring strong,.dmp-summary__card strong');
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
      : triggers.includes(motionTriggerChoice) ? motionTriggerChoice : triggers[0];
    const pick = motionPickForTrigger(family, trigger);
    if (!pick) return;
    motionTriggerChoice = trigger || '';
    const preset = motionPresetOf(pick.preset);
    const valueChangeTrigger = activeStudioFamily === 'number' && trigger === '数值变化';
    const valueChanged = valueChangeTrigger ? nudgeNumberTrialValue() : false;
    if (studioPrefersReducedMotion()) {
      const block = previewHost && previewHost.querySelector(`[data-dmp-family="${activeStudioFamily}"]`);
      if (block) block.dataset.dmMotionTrial = `${pick.preset}:${trigger}`;
      if (studioLive) studioLive.textContent = `减弱动效：${trigger || '触发'} → ${preset.id} 立即呈现最终状态，无动画。`;
      return;
    }
    if (valueChangeTrigger && !valueChanged) {
      if (studioLive) studioLive.textContent = '数值没有变化：不播放滚动，保留当前值。';
      return;
    }
    if (replayBlockMotion(activeStudioFamily, pick.preset) && studioLive) {
      studioLive.textContent = `试用触发：${trigger || '直接'} → ${preset.id} ${preset.name || ''} · ${preset.timing || ''}`;
    }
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
      (familyId, slotId) => slotId ? getSlotVariant(entry.id, familyId, slotId) : getChosenVariant(entry.id, familyId),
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
        },
      },
    );
    preview.dataset.dmpView = 'try';
    preview.setAttribute('inert', '');
    preview.setAttribute('aria-hidden', 'true');
    menuEffectCanvas.replaceChildren(preview);
    const layout = (state.selection.layout || []).find((id) => id !== 'LAY-03');
    if (menuEffectMeta) menuEffectMeta.textContent = `${entry.id} · ${entry.name_zh}${layout ? ` × ${layout}` : ''}`;
    if (menuEffectNote) menuEffectNote.textContent = state.selection.palette || state.selection.type
      ? '这是主风格的实时示意；配色与字体覆盖会在生成的 prompt 中单列，避免把示意误认成最终成品。'
      : '这是当前选择的实时示意。打开 Studio 可以把某个对象改成另一款，再回来看这里的变化。';
  }

  function renderMenuGroups() {
    if (!menuGroups) return;
    const comps = pickedComponents();
    if (menuCounts) menuCounts.textContent = `已选 ${selectedCount()} / ${maxTotal()} · 组件 ${comps.length} / ${MAX_COMPONENT_PICKS}`;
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
    if (!populatedGroups.length && !comps.length) {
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
      const list = group.map((item) => `${item.family.atlas_id}:${item.variantId} ${item.family.name_zh}·${item.variant.label}${item.carryPalette ? '〔连来源配色〕' : ''}`).join('；');
      out.push(`- ${entryId} ${entry.name_zh} → ${list}`);
    }
    const carried = comps.filter((item) => item.carryPalette);
    out.push(carried.length
      ? `显式连来源配色：${carried.map((item) => `${item.entry.id}/${item.family.atlas_id}`).join('、')}。只有这些项额外沿用其来源卡的颜色主题。`
      : '来源配色/字体：不携带（默认只借款式，用主风格或项目 token）。');
    out.push('用 component-lookup.mjs 读取款式说明；只改点菜组件，不新增大组件。只有标〔连来源配色〕的项才额外沿用其来源卡的颜色主题；字体仍用主风格或项目。');
    return out;
  }

  function buildDm2State() {
    const comps = pickedComponents();
    let base = state.selection.primary;
    if (!base && comps.length) base = comps[0].entry.id;
    if (!base) return { error: state.selection.layout.length ? '只选版式还没有 base；请先选一张主风格（或继续用 DM1）。' : '还没有选任何条目。' };
    const baseEntry = byId.get(base);
    if (!baseEntry) return { error: `未知 base：${base}` };
    const sets = [];
    const metas = window.DesignMenuDM2 ? window.DesignMenuDM2.listSlots(base, state.selection.layout, { menu: DATA }) : [];
    for (const meta of metas) {
      const family = familyOf(meta.family);
      if (!family) continue;
      const variant = getSlotVariant(base, meta.family, meta.id);
      const def = meta.default && isKnownVariant(family, meta.default) ? meta.default : family.default_variant;
      if (!variant || variant === def) continue;
      sets.push({ slot: meta.id, variant });
    }
    return {
      base,
      selection: state.selection,
      layouts: state.selection.layout,
      palette: state.selection.palette,
      type: state.selection.type,
      references: state.selection.reference,
      sets,
      density: state.tuning.density,
      scale: state.tuning.scale,
      note: userNote && userNote.value ? userNote.value.trim().slice(0, 500) : '',
    };
  }

  function currentDm2Export() {
    if (!window.DesignMenuDM2) return { ok: false, error: 'DM2 resolver 尚未加载', fallback: currentPrompt() };
    const stateForDm2 = buildDm2State();
    if (!stateForDm2.base) return { ok: false, error: stateForDm2.error, fallback: currentPrompt() };
    if (pickedComponents().some((item) => item.carryPalette)) return { ok: false, error: 'DM2 目前只描述整卡槽位，不能表达组件点菜 / 逐项连来源配色；已给 DM1 回退，避免静默丢失。', fallback: currentPrompt() };
    let code = '';
    try { code = window.DesignMenuDM2.serializeState(stateForDm2, { menu: DATA }); }
    catch (error) { return { ok: false, error: error && error.message || String(error), fallback: currentPrompt() }; }
    const resolved = window.DesignMenuDM2.resolveState(stateForDm2, { menu: DATA, explain: true });
    if (!resolved.ok) {
      const first = resolved.errors && resolved.errors[0];
      return { ok: false, error: first ? `${first.field}: ${first.message}` : 'DM2 校验失败', fallback: resolved.fallbackDM1 || currentPrompt() };
    }
    return { ok: true, code, resolved };
  }

  function currentPrompt() {
    const ids = getSelectedIds();
    const comps = pickedComponents();
    if (!ids.length && !comps.length) return '';
    const primary = state.selection.primary ? byId.get(state.selection.primary) : null;
    const layouts = state.selection.layout.map((id) => byId.get(id)).filter(Boolean);
    const palette = state.selection.palette ? byId.get(state.selection.palette) : null;
    const type = state.selection.type ? byId.get(state.selection.type) : null;
    const refs = state.selection.reference.map((id) => byId.get(id)).filter(Boolean);
    const lines = [];
    lines.push(`DM1 · v${DATA.version || '1.2.0'} · ${ids.length ? `选择：${ids.join(' + ')}` : '仅组件点菜'}`);
    lines.push('');
    lines.push(comps.length
      ? '只读「选择」与「组件点菜」中引用的菜单 ID（不读未选项/整本）；有 frontend-design Skill 就用 menu-lookup；组件款式用 component-lookup。'
      : '只读以下 ID 的菜单条目（不读未选项/整本）；有 frontend-design Skill 就用 menu-lookup。');
    lines.push('');
    if (primary) lines.push(`主风格：${primary.prompt}`);
    else if (comps.length) lines.push('主风格：未整卡选择；组件默认只借款式，只有显式标注的项带来源配色。');
    else lines.push('主风格：未指定（按项目 tokens 与所选维度执行）。');
    for (const item of layouts) lines.push(item.prompt);
    if (palette) lines.push(palette.prompt);
    if (type) lines.push(type.prompt);
    for (const item of refs) lines.push(item.prompt);
    if (comps.length) {
      lines.push('');
      lines.push(...componentPromptLines(comps));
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
    return lines.join('\n');
  }

  function updatePrompt() {
    if (!promptOutput) return;
    const dm1Text = currentPrompt();
    let text = dm1Text;
    let note = '通用说明 DM1 · 给没装 Skill 的会话；完整规则随文自带。';
    if (promptFormat === 'dm2') {
      const result = currentDm2Export();
      if (result.ok) {
        text = result.code;
        note = `已安装 Skill · 短码 DM2 v2.0.0 · ${text.length} 字符（DM1 ${dm1Text.length} 字符）。没有捆绑 tokenizer，只报字符数，不把字符当 token。`;
      } else {
        text = result.fallback || dm1Text;
        note = `短码生成失败：${result.error} · 已给出 DM1 回退。`;
      }
    }
    for (const button of $$('[data-dm-prompt-format]')) button.setAttribute('aria-pressed', String(button.dataset.dmPromptFormat === promptFormat));
    const formatLabel = $('#dm-prompt-format-label');
    if (formatLabel) formatLabel.textContent = promptFormat === 'dm2' ? 'MY MENU · DM2 短码' : 'MY MENU · DM1';
    const protocolNote = $('#dm-prompt-protocol-note');
    if (protocolNote) protocolNote.textContent = note;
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
      if (!motionTriggersOf(family).includes(triggerSelect.value)) return;
      motionTriggerChoice = triggerSelect.value;
      const pick = motionPickForTrigger(family, motionTriggerChoice);
      const meta = motionPresetOf(pick.preset);
      const note = studioInspector && studioInspector.querySelector('[data-dm-motion-trial-note]');
      if (note) note.textContent = `试用：${motionTriggerChoice} → ${pick.preset} ${meta.name || ''} · ${meta.timing || ''}`;
    });
    document.addEventListener('submit', (event) => {
      const form = event.target instanceof Element ? event.target.closest('[data-dmp-task-form]') : null;
      if (!form || !previewHost || !previewHost.contains(form)) return;
      event.preventDefault();
      sceneAddTask();
    });
    document.addEventListener('click', (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;
      const studioMode = target.closest('[data-dm-studio-mode]');
      if (studioMode) { setStudioMode(studioMode.dataset.dmStudioMode); return; }
      const studioTab = target.closest('[data-dm-studio-tab]');
      if (studioTab) { setStudioTab(studioTab.dataset.dmStudioTab); return; }
      const promptFormatButton = target.closest('[data-dm-prompt-format]');
      if (promptFormatButton) {
        promptFormat = promptFormatButton.dataset.dmPromptFormat === 'dm2' ? 'dm2' : 'dm1';
        try { localStorage.setItem('dm.promptFormat.v3', promptFormat); } catch {}
        updatePrompt();
        if (studioLive) studioLive.textContent = promptFormat === 'dm2' ? '已切到：已安装 Skill · 短码 DM2' : '已切到：通用说明 DM1';
        return;
      }
      const inspectToggle = target.closest('#dm-studio-inspect');
      if (inspectToggle) { setStudioInspect(inspectToggle.getAttribute('aria-pressed') !== 'true'); return; }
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
      if (target.closest('[data-dm-motion-replay]')) { replayCurrentMotion(); return; }
      if (target.closest('[data-dm-motion-trial]')) { trialCurrentMotion(); return; }
      const replayButton = target.closest('[data-dm-replay]');
      if (replayButton && activeStudioFamily) {
        const presetId = replayButton.dataset.dmReplay;
        replayBlockMotion(activeStudioFamily, presetId);
        if (studioLive) studioLive.textContent = `重播 ${presetId} ${motionPresetOf(presetId).name || ''}`;
        return;
      }
      const compToggle = target.closest('[data-dm-comp-toggle]');
      if (compToggle) { activateStudioFamily(compToggle.dataset.dmCompToggle); return; }
      const compAxis = target.closest('[data-dm-axis]');
      if (compAxis && activeStudioEntry && activeStudioSlot && studioInspector) {
        const family = familyOf(studioInspector.dataset.dmComp);
        if (!family) return;
        const currentId = getSlotVariant(activeStudioEntry, family.id, activeStudioSlot);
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
        setComponentVariant(activeStudioEntry, family.id, nextVariant, activeStudioSlot);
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
      if (copyStatus) copyStatus.textContent = ok ? '已复制 ✓' : '复制失败，请手动选择文本复制。';
    });
    const clearSelection = $('#dm-clear-selection');
    if (clearSelection) clearSelection.addEventListener('click', () => {
      if (clearUndoSnapshot) {
        state.selection = clearUndoSnapshot.selection;
        state.componentCart = clearUndoSnapshot.componentCart;
        state.componentPicks = clearUndoSnapshot.componentPicks;
        state.slotPicks = clearUndoSnapshot.slotPicks;
        state.componentCartSlots = clearUndoSnapshot.componentCartSlots || {};
        state.componentPaletteCarry = clearUndoSnapshot.componentPaletteCarry || [];
        clearUndoSnapshot = null;
        window.clearTimeout(clearUndoTimer);
        clearSelection.textContent = '清空我的菜单';
        saveSelection();
        saveComponentState();
        saveSlotPicks();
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
        componentCartSlots: { ...state.componentCartSlots },
        componentPaletteCarry: [...state.componentPaletteCarry],
      };
      state.selection = { primary: null, layout: [], palette: null, type: null, reference: [] };
      state.componentCart = [];
      state.componentPicks = {};
      state.slotPicks = {};
      state.componentCartSlots = {};
      state.componentPaletteCarry = [];
      state.onlySelected = false;
      saveSelection();
      saveComponentState();
      saveSlotPicks();
      syncUi();
      renderMenuGroups();
      updatePrompt();
      clearSelection.textContent = '↶ 撤销清空';
      if (copyStatus) copyStatus.textContent = '已清空 · 8 秒内可撤销。';
      window.clearTimeout(clearUndoTimer);
      clearUndoTimer = window.setTimeout(() => {
        clearUndoSnapshot = null;
        clearSelection.textContent = '清空我的菜单';
        clearSelection.disabled = selectedCount() === 0 && pickedComponents().length === 0;
      }, 8000);
    });
    for (const dialog of [detailDialog, promptDialog]) {
      if (!dialog) continue;
      dialog.addEventListener('cancel', (event) => {
        event.preventDefault();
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
      neutralizePreviewFocus(previewHost);
    });
    if (window.matchMedia) {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
      if (reduced.addEventListener) reduced.addEventListener('change', () => syncMotionUI());
    }
  }

  // ── Boot ───────────────────────────────────────────────────────────────
  syncThemeButton();
  loadSelection();
  loadBrowseState();
  loadComponentState();
  loadSlotPicks();
  loadTuning();
  try { if (localStorage.getItem('dm.promptFormat.v3') === 'dm2') promptFormat = 'dm2'; } catch {}
  renderSections();
  renderJumps();
  renderHeroSamples();
  renderResearch();
  renderMotionRefs();
  bindEvents();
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
    let guideSeen = false;
    try { guideSeen = localStorage.getItem('dm.guideSeen.v3') === '1'; } catch {}
    if (!guideSeen) {
      guide.open = true;
      try { localStorage.setItem('dm.guideSeen.v3', '1'); } catch {}
    }
    guide.addEventListener('toggle', () => {
      try { localStorage.setItem('dm.guideSeen.v3', '1'); } catch {}
    });
  }
  if (!location.hash && restoredScrollY > 0) {
    requestAnimationFrame(() => window.scrollTo(0, restoredScrollY));
  }
})();
