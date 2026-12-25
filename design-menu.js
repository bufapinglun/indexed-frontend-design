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
  const DEFAULT_VISIBLE = 8;
  const MAX_NOTE = 1100;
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
  };
  let lastDetailTrigger = null;
  let lastPromptTrigger = null;
  let toastTimer = 0;
  let undoSnapshot = null;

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
  const openMenuBtn = $('#dm-open-menu');
  const detailDialog = $('#dm-detail');
  const promptDialog = $('#dm-prompt');
  const detailBody = $('#dm-detail-body');
  const detailTitle = $('#dm-detail-title');
  const detailEyebrow = $('#dm-detail-eyebrow');
  const selectedList = $('#dm-selected');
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
    if (headerCount) headerCount.textContent = String(count);
    if (dockCount) dockCount.textContent = String(count);
    if (openMenuBtn) openMenuBtn.setAttribute('aria-label', `打开我的菜单，已选 ${count} 项`);
    if (dock) dock.hidden = count === 0;
    if (document.body) document.body.classList.toggle('dm-has-dock', count > 0);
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
      add.textContent = selected ? '✓ 已选' : '＋ 加入';
      if (entry) add.setAttribute('aria-label', selected ? `从我的菜单移除 ${entry.name_zh}` : `加入 ${entry.name_zh} 到我的菜单`);
    }
    for (const card of $$('.dm-card')) {
      card.classList.toggle('is-selected', isSelected(card.dataset.dmId));
    }
    if (promptDialog && promptDialog.open) {
      renderSelectedList();
      updatePrompt();
    }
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
    buildDetail(entry);
    syncUi();
    if (!detailDialog.open) {
      detailDialog.showModal();
      detailDialog.querySelector('.dm-dialog__panel').scrollTop = 0;
    }
    document.body.classList.add('dm-modal-open');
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

  function currentPrompt() {
    const ids = getSelectedIds();
    if (!ids.length) return '';
    const primary = state.selection.primary ? byId.get(state.selection.primary) : null;
    const layouts = state.selection.layout.map((id) => byId.get(id)).filter(Boolean);
    const palette = state.selection.palette ? byId.get(state.selection.palette) : null;
    const type = state.selection.type ? byId.get(state.selection.type) : null;
    const refs = state.selection.reference.map((id) => byId.get(id)).filter(Boolean);
    const lines = [];
    lines.push(`DM1 · v${DATA.version || '1.0.0'} · 选择：${ids.join(' + ')}`);
    lines.push('');
    lines.push(`只读以下 ID 的菜单条目（不读未选项/整本）；有 frontend-design Skill 就用 menu-lookup。`);
    lines.push('');
    if (primary) lines.push(`主风格：${primary.prompt}`);
    else lines.push('主风格：未指定（按项目 tokens 与所选维度执行）。');
    for (const item of layouts) lines.push(item.prompt);
    if (palette) lines.push(palette.prompt);
    if (type) lines.push(type.prompt);
    for (const item of refs) lines.push(item.prompt);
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
    if (promptCount) promptCount.classList.toggle('dm-over', text.length > MAX_NOTE);
    const copy = $('#dm-copy-prompt');
    if (copy) copy.disabled = !text;
    if (copyStatus && !text) copyStatus.textContent = '';
    if (copyStatus && changed) copyStatus.textContent = '';
  }

  function openPrompt(trigger) {
    lastPromptTrigger = trigger || null;
    renderSelectedList();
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
      state.onlySelected = false;
      saveSelection();
      syncUi();
      renderSelectedList();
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
