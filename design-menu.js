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
  const DEFAULT_VISIBLE = 8;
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
  };
  let lastDetailTrigger = null;
  let lastPromptTrigger = null;
  let toastTimer = 0;
  let undoSnapshot = null;
  let activeStudioEntry = null;
  let activeStudioFamily = null;
  let activeStudioTab = 'components';
  let activeStudioMode = 'live';

  const tabs = $('#dm-theme-toggle');
  const searchInput = $('#dm-search');
  const onlySelectedBtn = $('#dm-only-selected');
  const onlySelectedCount = $('#dm-only-count');
  const visibleCount = $('#dm-visible-count');
  const totalCount = $('#dm-total-count');
  const sectionsRoot = $('#dm-sections');
  const jumps = $('#dm-jumps');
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
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('dm.theme', next); } catch {}
    try {
      const url = new URL(location.href);
      url.searchParams.set('theme', next);
      history.replaceState(null, '', url.toString());
    } catch {}
    syncThemeButton();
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
    return family.variants.some((v) => v.id === picked) ? picked : family.default_variant;
  }
  function getVariantObject(family, variantId) {
    if (!family) return null;
    return family.variants.find((v) => v.id === variantId) || family.variants.find((v) => v.id === family.default_variant) || family.variants[0] || null;
  }
  function pickedComponents() {
    return state.componentCart.map((key) => {
      const [entryId, familyId] = splitComponentKey(key);
      const entry = byId.get(entryId);
      const family = familyOf(familyId);
      if (!entry || !family || !(entry.components || []).includes(familyId)) return null;
      const variantId = getChosenVariant(entryId, familyId);
      return { key, entry, family, variantId, variant: getVariantObject(family, variantId) };
    }).filter(Boolean);
  }
  function isComponentPicked(entryId, familyId) {
    return state.componentCart.includes(componentKey(entryId, familyId));
  }
  function saveComponentState() {
    try {
      localStorage.setItem(COMPONENT_STORAGE_KEY, JSON.stringify({ version: 1, picks: state.componentPicks, cart: state.componentCart }));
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
  }
  function setComponentVariant(entryId, familyId, variantId) {
    const family = familyOf(familyId);
    const entry = byId.get(entryId);
    if (!family || !entry || !(entry.components || []).includes(familyId)) return;
    const variant = family.variants.find((v) => v.id === variantId);
    if (!variant) return;
    state.componentPicks[entryId] = state.componentPicks[entryId] || {};
    state.componentPicks[entryId][familyId] = variantId;
    saveComponentState();
    if (activeStudioEntry === entryId) {
      renderStudioPreview(entryId);
      updateStudioVariantUI(entryId, familyId);
    }
    if (promptDialog && promptDialog.open) updatePrompt();
  }
  function toggleComponentPick(entryId, familyId) {
    const entry = byId.get(entryId);
    const family = familyOf(familyId);
    if (!entry || !family || !(entry.components || []).includes(familyId)) return;
    const key = componentKey(entryId, familyId);
    const i = state.componentCart.indexOf(key);
    if (i >= 0) {
      state.componentCart.splice(i, 1);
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
    saveComponentState();
    syncUi();
    const variant = getVariantObject(family, getChosenVariant(entryId, familyId));
    showToast(`已点菜：${entry.id} · ${family.name_zh} · ${variant ? variant.label : ''}`);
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
    if (Array.isArray(raw.layout)) next.layout = raw.layout.filter((id) => byId.has(id) && byId.get(id).section === 'layout').slice(0, maxForSection('layout'));
    if (typeof raw.palette === 'string' && byId.has(raw.palette) && byId.get(raw.palette).section === 'palette') next.palette = raw.palette;
    if (typeof raw.type === 'string' && byId.has(raw.type) && byId.get(raw.type).section === 'type') next.type = raw.type;
    if (Array.isArray(raw.reference)) next.reference = raw.reference.filter((id) => byId.has(id) && byId.get(id).section === 'reference').slice(0, maxForSection('reference'));
    state.selection = next;
    const total = getSelectedIds().length;
    if (total > maxTotal()) state.selection.reference = state.selection.reference.slice(0, Math.max(0, state.selection.reference.length - (total - maxTotal())));
  }
  function snapshotSelection() { return JSON.parse(JSON.stringify(state.selection)); }
  function restoreSelection(snap) {
    state.selection = snap;
    saveSelection();
    syncUi();
  }

  function showToast(message, undoable = false, snapshot = null) {
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toastUndo.hidden = !undoable;
    undoSnapshot = undoable ? (snapshot || snapshotSelection()) : null;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
      undoSnapshot = null;
    }, 5200);
  }
  function hideToast() {
    if (!toast) return;
    toast.hidden = true;
    undoSnapshot = null;
    window.clearTimeout(toastTimer);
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
    return parts.filter(Boolean).join(' ').toLowerCase();
  }
  const searchIndex = new Map(entries.map((e) => [e.id, makeSearchText(e)]));

  function applyFilters() {
    const tokens = state.search.trim().toLowerCase().split(/\s+/).filter(Boolean);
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
      const defaultVisible = section.default_visible ?? DEFAULT_VISIBLE;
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

    if (visibleCount) visibleCount.textContent = String(shown);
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
  function renderCard(entry) {
    const section = sectionById.get(entry.section);
    const card = el('article', 'dm-card');
    card.dataset.dmId = entry.id;
    card.id = `dm-card-${entry.id}`;
    card.setAttribute('aria-labelledby', `dm-title-${entry.id}`);

    const media = el('button', 'dm-card__media');
    media.type = 'button';
    media.dataset.dmDetail = entry.id;
    media.setAttribute('aria-label', `查看 ${entry.name_zh} 详情`);
    if (entry.images && entry.images.cover) {
      media.appendChild(img(entry.images.cover, altFor(entry), 'dm-card__img'));
    } else {
      const placeholder = el('span', 'dm-card__placeholder', '待补图');
      media.appendChild(placeholder);
    }
    media.appendChild(el('span', 'dm-card__id', entry.id));
    card.appendChild(media);

    const body = el('div', 'dm-card__body');
    const sourceLine = el('p', 'ds-type-caption dm-card__source', sourceLabel(entry));
    if (entry.confidence) {
      sourceLine.appendChild(document.createTextNode(' · '));
      sourceLine.appendChild(el('span', `dm-confidence dm-confidence--${entry.confidence}`, confidenceLabel(entry.confidence)));
    }
    body.appendChild(sourceLine);
    const title = el('h3', 'ds-type-title-sm dm-card__title', entry.name_zh);
    title.id = `dm-title-${entry.id}`;
    body.appendChild(title);
    body.appendChild(el('p', 'ds-type-caption dm-card__english', entry.name));
    body.appendChild(el('p', 'ds-type-body-sm ds-muted dm-card__summary', entry.summary));

    const tags = el('div', 'dm-card__tags');
    for (const key of (entry.keywords || []).slice(0, 2)) tags.appendChild(el('span', 'ds-badge', key));
    body.appendChild(tags);

    const foot = el('div', 'dm-card__foot');
    if (entry.images && entry.images.strip) {
      foot.appendChild(img(entry.images.strip, `${entry.name_zh} 配色条`, 'dm-card__strip'));
    }
    const add = el('button', 'ds-btn ds-btn--secondary dm-card__add', '＋ 加入');
    add.type = 'button';
    add.dataset.dmAdd = entry.id;
    add.setAttribute('aria-pressed', 'false');
    add.setAttribute('aria-label', `加入 ${entry.name_zh} 到我的菜单`);
    foot.appendChild(add);
    body.appendChild(foot);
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
      head.appendChild(el('p', 'ds-type-body ds-prose ds-muted', section.description || ''));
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
      more.hidden = items.length <= (section.default_visible ?? DEFAULT_VISIBLE);
      more.textContent = `展开其余 ${Math.max(0, items.length - (section.default_visible ?? DEFAULT_VISIBLE))} 张`;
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
    if (headerCount) headerCount.textContent = String(count);
    if (dockCount) dockCount.textContent = String(count);
    if (dockComponents) dockComponents.hidden = picked.length === 0;
    if (dockCompCount) dockCompCount.textContent = String(picked.length);
    if (openMenuBtn) openMenuBtn.setAttribute('aria-label', `打开我的菜单，已选 ${count} 项，已点 ${picked.length} 个组件`);
    if (dock) dock.hidden = count === 0 && picked.length === 0;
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
      renderSelectedList();
      renderSelectedComponentsList();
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

    const summary = el('p', 'ds-type-body', entry.summary || '');
    detailBody.appendChild(summary);

    if (entry.prompt) {
      const promptBlock = el('div', 'dm-detail__prompt');
      promptBlock.appendChild(el('p', 'ds-type-caption ds-mb-8', '可直接粘贴给 AI'));
      promptBlock.appendChild(el('p', 'ds-type-body', entry.prompt));
      detailBody.appendChild(promptBlock);
    }

    const actions = el('div', 'dm-detail__actions');
    const add = el('button', 'ds-btn ds-btn--secondary dm-card__add', '＋ 加入');
    add.type = 'button';
    add.dataset.dmAdd = entry.id;
    add.setAttribute('aria-pressed', String(isSelected(entry.id)));
    actions.appendChild(add);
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
    const wasOpen = detailDialog.open;
    buildStudio(entry);
    syncUi();
    if (!wasOpen) {
      detailDialog.showModal();
      document.body.classList.add('dm-modal-open');
      animateStudioOpen(trigger);
    }
    if (studioViewport) studioViewport.scrollTop = 0;
  }

  function studioPrefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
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
    const duration = parseFloat(style.getPropertyValue('--duration-slow')) || 500;
    const easing = style.getPropertyValue('--ease-standard').trim() || 'ease';
    shell.animate([
      { transformOrigin: 'center', transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`, opacity: 0.72 },
      { transformOrigin: 'center', transform: 'translate(0, 0) scale(1, 1)', opacity: 1 },
    ], { duration, easing });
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

  function markStudioBlock(familyId, scroll) {
    if (!previewHost) return;
    let target = null;
    for (const block of $$('[data-dmp-family]', previewHost)) {
      const on = block.dataset.dmpFamily === familyId;
      block.classList.toggle('is-dmp-active', on);
      if (on) target = block;
    }
    if (scroll && target && studioViewport) {
      const box = studioViewport.getBoundingClientRect();
      const rect = target.getBoundingClientRect();
      const top = studioViewport.scrollTop + (rect.top - box.top) - Math.max(0, (studioViewport.clientHeight - rect.height) / 2);
      studioViewport.scrollTo({ top: Math.max(0, top), behavior: studioPrefersReducedMotion() ? 'auto' : 'smooth' });
    }
  }

  function renderStudioPreview(entryId) {
    const entry = byId.get(entryId);
    if (!entry || !previewHost || !window.DesignStudio) return;
    const node = window.DesignStudio.renderPreview(entry, (familyId) => getChosenVariant(entryId, familyId));
    previewHost.replaceChildren(node);
    if (activeStudioFamily) markStudioBlock(activeStudioFamily, false);
  }

  function updateStudioVariantUI(entryId, familyId) {
    if (!studioCompList) return;
    const article = studioCompList.querySelector(`[data-dm-comp="${familyId}"]`);
    if (!article) return;
    const family = familyOf(familyId);
    const variantId = getChosenVariant(entryId, familyId);
    const variant = getVariantObject(family, variantId);
    for (const button of $$('[data-dm-variant]', article)) {
      button.setAttribute('aria-pressed', String(button.dataset.dmVariant === variantId));
    }
    const hint = $('[data-dm-comp-hint]', article);
    if (hint && variant) hint.textContent = variant.hint;
  }

  function syncStudioActiveRows() {
    if (!studioCompList) return;
    for (const article of $$('[data-dm-comp]', studioCompList)) {
      const on = article.dataset.dmComp === activeStudioFamily;
      article.classList.toggle('is-active', on);
      const head = $('[data-dm-comp-toggle]', article);
      if (head) head.setAttribute('aria-expanded', String(on));
      const chev = $('.dm-comp__chev', article);
      if (chev) chev.textContent = on ? '−' : '＋';
      const body = $('.dm-comp__body', article);
      if (body) body.hidden = !on;
    }
  }

  function activateStudioFamily(familyId) {
    const entry = activeStudioEntry ? byId.get(activeStudioEntry) : null;
    if (!entry || !(entry.components || []).includes(familyId)) return;
    activeStudioFamily = familyId;
    markStudioBlock(familyId, true);
    syncStudioActiveRows();
    updateStudioPickState();
    const family = familyOf(familyId);
    if (studioLive) studioLive.textContent = family ? `已定位：${family.name_zh}` : '';
  }

  function setStudioTab(tab) {
    activeStudioTab = tab === 'details' ? 'details' : 'components';
    for (const button of studioTabs) {
      const on = button.id === `dm-studio-tab-${activeStudioTab}`;
      button.setAttribute('aria-selected', String(on));
      button.tabIndex = on ? 0 : -1;
    }
    if (studioPanelComponents) studioPanelComponents.hidden = activeStudioTab !== 'components';
    if (studioPanelDetails) studioPanelDetails.hidden = activeStudioTab !== 'details';
  }

  function setStudioMode(mode) {
    activeStudioMode = mode === 'shots' ? 'shots' : 'live';
    for (const button of studioModes) {
      button.setAttribute('aria-pressed', String(button.dataset.dmStudioMode === activeStudioMode));
    }
    if (previewHost) previewHost.hidden = activeStudioMode !== 'live';
    if (shotsHost) shotsHost.hidden = activeStudioMode !== 'shots';
    if (studioViewport) studioViewport.scrollTop = 0;
  }

  function updateStudioPickState() {
    if (!studioCompList || !activeStudioEntry) return;
    for (const button of $$('[data-dm-comp-add]', studioCompList)) {
      const familyId = button.dataset.dmCompAdd;
      const family = familyOf(familyId);
      const on = isComponentPicked(activeStudioEntry, familyId);
      button.setAttribute('aria-pressed', String(on));
      button.textContent = on ? '✓ 已点菜' : '＋ 点菜组件';
      button.setAttribute('aria-label', on ? `从我的菜单移除 ${family ? family.name_zh : '组件'}` : `点菜组件 ${family ? family.name_zh : ''}`.trim());
      const status = button.closest('.dm-comp__actions')?.querySelector('.dm-comp__status');
      if (status) status.textContent = on ? '已加入我的菜单' : '';
    }
    if (studioAddStatus && activeStudioEntry) {
      const count = pickedComponents().filter((item) => item.entry.id === activeStudioEntry).length;
      studioAddStatus.textContent = count ? `已点 ${count} 个组件` : '';
    }
  }

  function renderStudioComponentList(entryId) {
    if (!studioCompList) return;
    const entry = byId.get(entryId);
    if (!entry) return;
    studioCompList.replaceChildren();
    const recipe = entry.components || [];
    if (!recipe.length) {
      studioCompList.appendChild(el('p', 'dm-studio__empty', '这张卡还没有组件归类。'));
      return;
    }
    recipe.forEach((familyId, index) => {
      const family = familyOf(familyId);
      if (!family) return;
      const article = el('article', 'dm-comp');
      article.dataset.dmComp = familyId;
      const bodyId = `dm-comp-body-${entry.id}-${familyId}`;
      const isOpen = activeStudioFamily === familyId;
      article.classList.toggle('is-active', isOpen);

      const head = el('button', 'dm-comp__head');
      head.type = 'button';
      head.dataset.dmCompToggle = familyId;
      head.setAttribute('aria-expanded', String(isOpen));
      head.setAttribute('aria-controls', bodyId);
      head.appendChild(el('span', 'dm-comp__num', String(index + 1).padStart(2, '0')));
      const main = el('span', 'dm-comp__main');
      main.appendChild(el('span', 'dm-comp__name', family.name_zh));
      main.appendChild(el('span', 'dm-comp__atlas', `${family.atlas_id} · ${family.name}`));
      head.appendChild(main);
      head.appendChild(el('span', 'dm-comp__chev', isOpen ? '−' : '＋'));
      article.appendChild(head);

      const body = el('div', 'dm-comp__body');
      body.id = bodyId;
      body.hidden = !isOpen;
      const variantId = getChosenVariant(entry.id, familyId);
      const variant = getVariantObject(family, variantId);
      const hint = el('p', 'dm-comp__hint', variant ? variant.hint : '');
      hint.dataset.dmCompHint = '';
      body.appendChild(hint);
      if (Array.isArray(family.refs) && family.refs.length) {
        const refLine = el('p', 'dm-comp__ref');
        refLine.appendChild(el('span', 'dm-comp__ref-label', '参考实现'));
        for (const ref of family.refs) {
          const link = el('a', 'dm-comp__ref-link', `${ref.name} ↗`);
          link.href = ref.url;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          if (ref.note) {
            link.setAttribute('aria-label', `${ref.name} 参考实现：${ref.note}`);
            link.title = ref.note;
          }
          refLine.appendChild(link);
        }
        body.appendChild(refLine);
      }

      const fieldset = el('fieldset', 'dm-comp__variants');
      fieldset.appendChild(el('legend', '', '款式'));
      for (const item of family.variants) {
        const button = el('button', 'dm-variant', item.label);
        button.type = 'button';
        button.dataset.dmVariant = item.id;
        button.setAttribute('aria-pressed', String(item.id === variantId));
        button.setAttribute('aria-label', `${family.name_zh}款式：${item.label}`);
        fieldset.appendChild(button);
      }
      body.appendChild(fieldset);

      const actions = el('div', 'dm-comp__actions');
      const add = el('button', 'ds-btn ds-btn--secondary dm-comp__add', '＋ 点菜组件');
      add.type = 'button';
      add.dataset.dmCompAdd = familyId;
      add.setAttribute('aria-pressed', String(isComponentPicked(entry.id, familyId)));
      actions.appendChild(add);
      actions.appendChild(el('span', 'dm-comp__status', ''));
      body.appendChild(actions);
      article.appendChild(body);
      studioCompList.appendChild(article);
    });
    syncStudioActiveRows();
    updateStudioPickState();
  }

  function buildStudio(entry) {
    activeStudioEntry = entry.id;
    activeStudioFamily = null;
    activeStudioTab = 'components';
    activeStudioMode = 'live';
    buildDetail(entry);
    if (detailId) detailId.textContent = entry.id;
    if (detailSection) {
      const sec = sectionById.get(entry.section);
      detailSection.textContent = sec ? sec.label : entry.section;
    }
    if (studioSummary) studioSummary.textContent = entry.summary || '';
    if (studioCompCount) studioCompCount.textContent = String((entry.components || []).length);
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
    renderStudioShots(entry);
    renderStudioComponentList(entry.id);
    setStudioTab('components');
    setStudioMode('live');
    if (studioPanelComponents) studioPanelComponents.scrollTop = 0;
    if (studioPanelDetails) studioPanelDetails.scrollTop = 0;
    if (studioLive) studioLive.textContent = '';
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
    out.push('组件点菜（按 CP 号 : 款式 ID 读取；底风格沿用对应设计卡）：');
    const groups = new Map();
    for (const item of comps) {
      if (!groups.has(item.entry.id)) groups.set(item.entry.id, []);
      groups.get(item.entry.id).push(item);
    }
    for (const [entryId, group] of groups) {
      const entry = byId.get(entryId);
      const list = group.map((item) => `${item.family.atlas_id}:${item.variantId} ${item.family.name_zh}·${item.variant.label}`).join('；');
      out.push(`- ${entryId} ${entry.name_zh} → ${list}`);
    }
    out.push('用 component-lookup.mjs 读取款式说明；只改点菜组件，用对应卡的 palette/type，不新增大组件。');
    return out;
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
    else if (comps.length) lines.push('主风格：未整卡选择；组件按对应卡的 palette/type 落地。');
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
    lines.push('');
    lines.push(`补充：${userNote && userNote.value.trim() ? userNote.value.trim() : '无'}`);
    return lines.join('\n');
  }

  function updatePrompt() {
    if (!promptOutput) return;
    const text = currentPrompt();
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
    renderSelectedList();
    renderSelectedComponentsList();
    updatePrompt();
    if (!promptDialog.open) {
      promptDialog.showModal();
      document.body.classList.add('dm-modal-open');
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
    });
    if (onlySelectedBtn) onlySelectedBtn.addEventListener('click', () => {
      state.onlySelected = !state.onlySelected;
      onlySelectedBtn.setAttribute('aria-pressed', String(state.onlySelected));
      applyFilters();
    });
    const clearFilters = $('#dm-clear-filters');
    if (clearFilters) clearFilters.addEventListener('click', () => {
      state.search = '';
      state.onlySelected = false;
      if (searchInput) searchInput.value = '';
      applyFilters();
    });
    document.addEventListener('click', (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;
      const studioMode = target.closest('[data-dm-studio-mode]');
      if (studioMode) { setStudioMode(studioMode.dataset.dmStudioMode); return; }
      const studioTab = target.closest('[data-dm-studio-tab]');
      if (studioTab) { setStudioTab(studioTab.dataset.dmStudioTab); return; }
      const compToggle = target.closest('[data-dm-comp-toggle]');
      if (compToggle) { activateStudioFamily(compToggle.dataset.dmCompToggle); return; }
      const compVariant = target.closest('[data-dm-variant]');
      if (compVariant) {
        const article = compVariant.closest('[data-dm-comp]');
        if (article && activeStudioEntry) setComponentVariant(activeStudioEntry, article.dataset.dmComp, compVariant.dataset.dmVariant);
        return;
      }
      const compAdd = target.closest('[data-dm-comp-add]');
      if (compAdd) { if (activeStudioEntry) toggleComponentPick(activeStudioEntry, compAdd.dataset.dmCompAdd); return; }
      const add = target.closest('[data-dm-add]');
      if (add) { event.preventDefault(); addOrToggle(add.dataset.dmAdd); return; }
      const detail = target.closest('[data-dm-detail]');
      if (detail) { event.preventDefault(); openDetail(detail.dataset.dmDetail, detail); return; }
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
        if (dialog) dialog.close();
        return;
      }
      if (target === detailDialog || target === promptDialog) {
        if (target.open) target.close();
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
      state.selection = { primary: null, layout: [], palette: null, type: null, reference: [] };
      state.componentCart = [];
      state.componentPicks = {};
      state.onlySelected = false;
      saveSelection();
      saveComponentState();
      syncUi();
      renderSelectedList();
      renderSelectedComponentsList();
      updatePrompt();
    });
    for (const dialog of [detailDialog, promptDialog]) {
      if (!dialog) continue;
      dialog.addEventListener('close', () => {
        const trigger = dialog === detailDialog ? lastDetailTrigger : lastPromptTrigger;
        if (!$$('dialog[open]').length) document.body.classList.remove('dm-modal-open');
        if (trigger && trigger.isConnected) trigger.focus();
      });
    }
  }

  // ── Boot ───────────────────────────────────────────────────────────────
  syncThemeButton();
  loadSelection();
  loadComponentState();
  renderSections();
  renderJumps();
  renderHeroSamples();
  renderResearch();
  bindEvents();
  const counts = Object.fromEntries(sectionOrder.map((id) => [id, (sectionEntries.get(id) || []).length]));
  const heroCounts = $('#dm-hero-counts');
  if (heroCounts) {
    heroCounts.textContent = `${counts.web || 0} 官网 · ${counts.app || 0} App · ${counts.layout || 0} 版式 · ${counts.palette || 0} 色板 · ${counts.type || 0} 字体 · ${counts.reference || 0} 参考`;
  }
  if (totalCount) totalCount.textContent = String(entries.length);
  syncUi();
})();
