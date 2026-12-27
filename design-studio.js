/* design-studio.js — live Design Menu preview for one selected design card.
   Pure renderer: no storage, no selection state, no network.
   Menu state / dialog wiring live in design-menu.js. */
(function () {
  'use strict';

  const DATA = window.DESIGN_MENU;
  if (!DATA || !DATA.component_system) return;

  const FAMILIES = new Map((DATA.component_system.families || []).map((f) => [f.id, f]));
  const SECTION_LABEL = new Map((DATA.sections || []).map((s) => [s.id, s.label]));

  const HERO_LINES = {
    web: ['把复杂，做得更轻。', '让好想法，被一眼看见。', '留白里，总有一个重点。', '为下一步，留出空间。'],
    app: ['今天，也从容一点。', '把注意力，留给重要的事。', '小事做轻，大事做稳。', '按自己的节奏来。'],
    layout: ['一种排布，一种节奏。', '让内容，找到自己的位置。', '先想清楚，再开始排。', '好页面，从骨架开始。'],
    palette: ['颜色先说话。', '一套色，一种语气。', '让颜色有秩序。', '先选对颜色。'],
    type: ['字的语气，就是界面的语气。', '把层级写在字里。', '读得舒服，才看得下去。', '字的节奏。'],
    reference: ['把标准，做成日常。', '有依据的好看。', '把经验，变成方法。', '让判断有据可依。'],
  };

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function numOf(id) {
    const m = /-(\d+)$/.exec(id || '');
    return m ? Number(m[1]) : 0;
  }

  // ── Colour helpers (dynamic palette only; presentation lives in CSS) ──
  function parseHex(value) {
    let h = String(value || '').trim().replace(/^#/, '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    if (!/^[0-9a-f]{6}$/i.test(h)) return null;
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function toHex(rgb) {
    return '#' + rgb.map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')).join('');
  }
  function luminance(rgb) {
    const channel = (v) => {
      const x = v / 255;
      return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * channel(rgb[0]) + 0.7152 * channel(rgb[1]) + 0.0722 * channel(rgb[2]);
  }
  function contrast(a, b) {
    if (!a || !b) return 1;
    const la = luminance(a), lb = luminance(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }
  function mix(a, b, t) {
    return [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t);
  }
  function readable(color, bg, ink, target = 4.5) {
    if (!color || !bg) return ink;
    if (contrast(color, bg) >= target) return color;
    for (let t = 0.2; t <= 1.001; t += 0.1) {
      const candidate = mix(color, ink, Math.min(1, t));
      if (contrast(candidate, bg) >= target) return candidate;
    }
    return ink;
  }
  function pickText(candidates, bg, fallback) {
    const usable = candidates.filter(Boolean);
    if (!usable.length) return fallback;
    let best = usable[0];
    let bestRatio = contrast(best, bg);
    for (const c of usable) {
      const ratio = contrast(c, bg);
      if (ratio > bestRatio) { best = c; bestRatio = ratio; }
    }
    return best;
  }
  function safeFamily(name) {
    const first = String(name || '').split(/\s*\/\s*/)[0].split(/[（(]/)[0].trim();
    if (!first) return '';
    if (/^(serif|sans-serif|monospace|system-ui|ui-|inherit|initial|unset|revert)/i.test(first)) return first;
    return `"${first.replace(/"/g, '')}"`;
  }
  function typeStacks(entry) {
    const type = entry.type || {};
    const displayName = entry.display || type.display || '';
    const fallback = entry.fallback || type.fallback || '';
    const parts = String(fallback).split(/\s+\/\s+/);
    const displayFallback = parts.length > 1 ? parts[0] : (parts[0] || '');
    const bodyFallback = parts.length > 1 ? parts[parts.length - 1] : (parts[0] || '');
    const displayHead = safeFamily(displayName);
    return {
      display: [displayHead, displayFallback].filter(Boolean).join(', ') || 'var(--font-family-sans)',
      body: bodyFallback || 'var(--font-family-sans)',
    };
  }
  function normalizeTheme(entry) {
    const palette = Array.isArray(entry.palette) ? entry.palette : [];
    const roles = new Map();
    for (const p of palette) {
      const c = parseHex(p && p.hex);
      if (c) roles.set(String(p.role || '').toLowerCase(), c);
    }
    if (!roles.size) return null;

    let bg = roles.get('bg') || roles.get('surface') || roles.get('surface-2') || roles.get('surface-alt') || roles.values().next().value;
    let surface = roles.get('surface') || roles.get('surface-2') || roles.get('surface-alt') || null;
    if (!bg) bg = surface || [246, 243, 236];
    if (!surface || toHex(surface) === toHex(bg)) {
      const surfaceAlt = roles.get('surface-alt') || roles.get('surface-2') || roles.get('card');
      surface = surfaceAlt && toHex(surfaceAlt) !== toHex(bg) ? surfaceAlt : mix(bg, [255, 255, 255], 0.6);
      if (contrast(surface, bg) < 1.05) surface = mix(bg, [255, 255, 255], 0.3);
      if (luminance(bg) > 0.55) surface = mix(bg, [255, 255, 255], 0.9);
      else surface = mix(bg, [255, 255, 255], 0.11);
    }
    const inkCandidates = [roles.get('ink'), roles.get('text'), roles.get('contrast')].filter(Boolean);
    const inkFallback = contrast([0, 0, 0], bg) >= contrast([255, 255, 255], bg) ? [0, 0, 0] : [255, 255, 255];
    const ink = readable(pickText(inkCandidates, bg, inkFallback), bg, inkFallback, 4.5);
    const mutedCandidates = [roles.get('text'), roles.get('muted'), roles.get('neutral'), roles.get('lavender')].filter(Boolean);
    const muted = readable(pickText(mutedCandidates, bg, ink), bg, ink, 4.5);
    const accent = roles.get('accent') || roles.get('highlight') || roles.get('accent-2') || roles.get('secondary') || ink;
    const accent2 = roles.get('accent-2') || roles.get('secondary') || roles.get('highlight') || roles.get('accent-3') || accent;
    const accentText = readable(accent, bg, ink, 4.5);
    const onAccent = contrast(accent, [255, 255, 255]) >= contrast(accent, [0, 0, 0]) ? [255, 255, 255] : [0, 0, 0];
    const onAccent2 = contrast(accent2, [255, 255, 255]) >= contrast(accent2, [0, 0, 0]) ? [255, 255, 255] : [0, 0, 0];
    const lineRole = roles.get('border') || roles.get('line');
    const line = lineRole || mix(ink, bg, 0.19);
    const soft = mix(accent, surface, 0.86);
    return {
      bg: toHex(bg),
      surface: toHex(surface),
      ink: toHex(ink),
      muted: toHex(muted),
      accent: toHex(accent),
      accentText: toHex(accentText),
      accent2: toHex(accent2),
      onAccent: toHex(onAccent),
      onAccent2: toHex(onAccent2),
      line: toHex(line),
      soft: toHex(soft),
      dark: luminance(bg) < 0.28,
    };
  }
  function applyTheme(node, entry) {
    const theme = normalizeTheme(entry);
    if (theme) {
      const vars = {
        '--dmp-bg': theme.bg,
        '--dmp-surface': theme.surface,
        '--dmp-ink': theme.ink,
        '--dmp-muted': theme.muted,
        '--dmp-accent': theme.accent,
        '--dmp-accent-text': theme.accentText,
        '--dmp-accent2': theme.accent2,
        '--dmp-on-accent': theme.onAccent,
        '--dmp-on-accent2': theme.onAccent2,
        '--dmp-line': theme.line,
        '--dmp-soft': theme.soft,
      };
      for (const [key, value] of Object.entries(vars)) node.style.setProperty(key, value);
      node.dataset.dmpTone = theme.dark ? 'dark' : 'light';
    } else {
      node.dataset.dmpTone = document.documentElement.dataset.theme === 'ink' ? 'dark' : 'light';
    }
    const stacks = typeStacks(entry);
    if (stacks.display) node.style.setProperty('--dmp-font-display', stacks.display);
    if (stacks.body) node.style.setProperty('--dmp-font-body', stacks.body);
  }

  function applyThemeLayer(node, options) {
    if (!node || !options) return;
    const paletteEntry = options.paletteEntry;
    if (paletteEntry) {
      const theme = normalizeTheme(paletteEntry);
      if (theme) {
        for (const [key, value] of Object.entries({
          '--dmp-bg': theme.bg, '--dmp-surface': theme.surface, '--dmp-ink': theme.ink,
          '--dmp-muted': theme.muted, '--dmp-accent': theme.accent,
          '--dmp-accent-text': theme.accentText, '--dmp-accent2': theme.accent2,
          '--dmp-on-accent': theme.onAccent, '--dmp-on-accent2': theme.onAccent2,
          '--dmp-line': theme.line, '--dmp-soft': theme.soft,
        })) node.style.setProperty(key, value);
        node.dataset.dmpTone = theme.dark ? 'dark' : 'light';
        node.dataset.dmpPalette = paletteEntry.id || '';
      }
    }
    const typeEntry = options.typeEntry;
    if (typeEntry) {
      const stacks = typeStacks(typeEntry);
      if (stacks.display) node.style.setProperty('--dmp-font-display', stacks.display);
      if (stacks.body) node.style.setProperty('--dmp-font-body', stacks.body);
      node.dataset.dmpType = typeEntry.id || '';
    }
  }

  // ── Small shared render helpers ───────────────────────────────────────
  function btn(text, kind, arrow) {
    return `<span class="dmp-btn dmp-btn--${kind}">${esc(text)}${arrow ? ' <span class="dmp-arrow" aria-hidden="true">→</span>' : ''}</span>`;
  }

  // ── One renderer per component family ────────────────────────────────
  const RENDER = {};

  RENDER.button = (v) => {
    const family = FAMILIES.get('button');
    const meta = sceneVariantMeta(family, v);
    const classes = window.DesignMenuDM2 && window.DesignMenuDM2.variantClassList ? window.DesignMenuDM2.variantClassList(family, v) : ['dmp-actions--' + v];
    const actionClasses = classes.filter((name) => name.indexOf('dmp-actions--') === 0).map((name) => ' ' + name).join('');
    const loading = meta && meta.axes && meta.axes.state === 'loading';
    const primary = loading
      ? `<button class="dmp-btn dmp-btn--primary dmp-btn--loading" type="button" disabled aria-busy="true"><span class="dmp-spinner" aria-hidden="true"></span>处理中…</button>`
      : btn('开始体验', 'primary', true);
    return `<div class="dmp-actions${actionClasses}">
      ${primary}
      ${btn('看看示例', 'secondary')}
      ${btn('稍后再说', 'ghost')}
      <span class="dmp-btn dmp-btn--icon" aria-hidden="true">↗</span>
    </div>
    <p class="dmp-caption">主操作只留一个；触控目标保持 ≥ 44px。</p>`;
  };

  RENDER.field = (v) => {
    if (v === 'search') return `<div class="dmp-field dmp-field--search">
      <span class="dmp-field__leading" aria-hidden="true">⌕</span>
      <span class="dmp-field__placeholder">搜索灵感、模板或组件…</span>
      <span class="dmp-field__key">⌘ K</span>
    </div>
    <div class="dmp-suggest"><span>今天的热门</span><span>极简仪表盘</span><span>编辑式排版</span><span>低饱和配色</span></div>`;
    if (v === 'area') return `<div class="dmp-field dmp-field--area">
      <span class="dmp-field__label">告诉我们，你想做什么</span>
      <span class="dmp-field__area">例如：一个安静、可以慢慢看的个人作品集首页…</span>
      <span class="dmp-field__hint">已输入 24 / 200 字</span>
    </div>`;
    return `<div class="dmp-field dmp-field--${v}">
      <span class="dmp-field__label">留下邮箱，收到下一期</span>
      <div class="dmp-field__control">
        <span class="dmp-field__placeholder">you@morrow.studio</span>
        <span class="dmp-field__submit">${v === 'underline' ? '订阅 →' : '订阅'}</span>
      </div>
      <span class="dmp-field__hint">每周一封，随时退订。</span>
    </div>`;
  };

  RENDER.card = (v) => {
    const cards = [
      ['新', '把日常，收进一页', '清晰的层级，让信息自己找到位置。', '5 分钟阅读'],
      ['录', '一个更安静的工作台', '少一点干扰，多一点可以专注的空间。', '设计笔记'],
      ['集', '留白如何形成节奏', '从一行标题，到一整个页面的呼吸。', '第 07 篇'],
    ];
    const art = v === 'split'
      ? cards.slice(0, 2).map(([tag, title, copy, meta]) => `<article class="dmp-card dmp-card--split">
          <div class="dmp-card__text">
            <span class="dmp-card__tag">${esc(tag)}</span>
            <h3>${esc(title)}</h3><p>${esc(copy)}</p><span class="dmp-card__meta">${esc(meta)} →</span>
          </div>
          <div class="dmp-card__art dmp-card__art--${esc(tag)}"></div>
        </article>`).join('')
      : cards.map(([tag, title, copy, meta]) => `<article class="dmp-card">
          <div class="dmp-card__art dmp-card__art--${esc(tag)}"></div>
          <span class="dmp-card__tag">${esc(tag)}</span>
          <h3>${esc(title)}</h3><p>${esc(copy)}</p><span class="dmp-card__meta">${esc(meta)} →</span>
        </article>`).join('');
    return `<div class="dmp-cards dmp-cards--${v}">${art}</div>`;
  };

  RENDER.badge = (v) => `<div class="dmp-badges dmp-badges--${v}">
    <span class="dmp-badge">新发布</span><span class="dmp-badge">精选</span><span class="dmp-badge">Beta</span>
    <span class="dmp-badge">已保存</span><span class="dmp-badge">3 项更新</span>
  </div>`;

  RENDER.table = (v) => `<div class="dmp-tablewrap">
    <table class="dmp-table dmp-table--${v}">
      <thead><tr><th>项目</th><th>负责人</th><th>状态</th><th>更新</th></tr></thead>
      <tbody>
        <tr><td>留白计划</td><td>林见</td><td><span class="dmp-tag">进行中</span></td><td>12 分钟前</td></tr>
        <tr><td>组件词典</td><td>方予</td><td><span class="dmp-tag dmp-tag--done">已完成</span></td><td>今天 09:40</td></tr>
        <tr><td>类型实验</td><td>沈知</td><td><span class="dmp-tag dmp-tag--wait">待确认</span></td><td>昨天</td></tr>
        <tr><td>模块地图</td><td>周遇</td><td><span class="dmp-tag">进行中</span></td><td>12 月 22 日</td></tr>
      </tbody>
    </table>
    <div class="dmp-tablefoot"><span>共 4 条记录</span><span>查看全部 →</span></div>
  </div>`;

  RENDER.alert = (v) => {
    const config = {
      info: ['i', '新版本已准备好', '页面组件与样式已同步，可以先看一眼再发布。'],
      success: ['✓', '保存成功', '这次改动已经收进「留白计划」。'],
      warning: ['!', '还有一项需要确认', '在发布前，请检查 2 个仍未完成的条目。'],
    }[v] || ['i', '提示', '这是一条提示。'];
    return `<div class="dmp-alert dmp-alert--${v}">
      <span class="dmp-alert__icon" aria-hidden="true">${esc(config[0])}</span>
      <div><span class="dmp-alert__title">${esc(config[1])}</span><span class="dmp-alert__text">${esc(config[2])}</span></div>
      <span class="dmp-alert__close" aria-hidden="true">×</span>
    </div>`;
  };

  RENDER.toast = (v) => {
    const config = {
      success: ['✓', '已保存到草稿', '刚刚'],
      error: ['!', '上传失败，请重试', '网络连接中断'],
      action: ['↺', '已移到回收站', '撤销'],
    }[v] || ['✓', '已保存', '刚刚'];
    return `<div class="dmp-toastrow"><div class="dmp-toast dmp-toast--${v}">
      <span class="dmp-toast__icon" aria-hidden="true">${esc(config[0])}</span>
      <div class="dmp-toast__copy"><span class="dmp-toast__title">${esc(config[1])}</span><span class="dmp-toast__meta">${esc(config[2])}</span></div>
      ${v === 'action' ? '<span class="dmp-toast__action">撤销</span>' : '<span class="dmp-toast__close" aria-hidden="true">×</span>'}
    </div></div>`;
  };

  RENDER.number = (v) => {
    if (v === 'trio') return `<div class="dmp-metrics dmp-metrics--trio">
      <div class="dmp-metric"><span class="dmp-metric__value">128</span><span class="dmp-metric__label">个灵感已收集</span></div>
      <div class="dmp-metric"><span class="dmp-metric__value">36<small>%</small></span><span class="dmp-metric__label">本周完成率</span></div>
      <div class="dmp-metric"><span class="dmp-metric__value">4.9</span><span class="dmp-metric__label">平均体验分</span></div>
    </div>`;
    if (v === 'trend') return `<div class="dmp-metric dmp-metric--trend">
      <span class="dmp-metric__label">本周阅读</span>
      <span class="dmp-metric__value">12,480</span>
      <span class="dmp-metric__delta">↑ 18.4%</span>
      <span class="dmp-metric__period">较上周 · 7 天</span>
    </div>`;
    return `<div class="dmp-metric dmp-metric--single">
      <span class="dmp-metric__label">已经发生的好事情</span>
      <span class="dmp-metric__value">128</span>
      <span class="dmp-metric__period">从今年一月开始计数</span>
    </div>`;
  };

  RENDER.carousel = (v) => {
    const items = [
      ['01', '田野笔记', '把风、光与路收进一页。'],
      ['02', '低饱和的下午', '让颜色退后一步，内容就出来了。'],
      ['03', '手写与留白', '纸的温度，可以是一种界面语言。'],
    ];
    return `<div class="dmp-carousel dmp-carousel--${v}">
      <div class="dmp-carousel__track">
        ${items.map(([n, t, d]) => `<article class="dmp-tile"><span class="dmp-tile__num">${n}</span><div class="dmp-tile__art"></div><h3>${esc(t)}</h3><p>${esc(d)}</p></article>`).join('')}
      </div>
      <div class="dmp-cdots" aria-hidden="true"><span class="is-on"></span><span></span><span></span></div>
    </div>`;
  };

  RENDER.command = (v) => `<div class="dmp-command dmp-command--${v}">
    <div class="dmp-command__bar"><span class="dmp-command__search" aria-hidden="true">⌕</span><span class="dmp-command__input">搜索命令、页面或组件…</span><span class="dmp-kbd">⌘ K</span></div>
    <div class="dmp-command__list">
      <div class="dmp-command__group">跳转</div>
      <div class="dmp-command__row is-on"><span>打开工作台</span><span class="dmp-command__path">/工作台</span><span class="dmp-command__enter">↵</span></div>
      <div class="dmp-command__row"><span>查看本周记录</span><span class="dmp-command__path">/记录</span></div>
      <div class="dmp-command__row"><span>切换配色</span><span class="dmp-command__path">/外观</span></div>
      <div class="dmp-command__group">动作</div>
      <div class="dmp-command__row"><span>新建页面</span><span class="dmp-command__path">N</span></div>
    </div>
  </div>`;

  RENDER.otp = (v) => `<div class="dmp-otp-wrap">
    <span class="dmp-otp__label">输入验证码</span>
    <div class="dmp-otp dmp-otp--${v}" aria-hidden="true">
      <span class="dmp-otp__cell">4</span><span class="dmp-otp__cell">8</span><span class="dmp-otp__cell is-on">2</span>
      <span class="dmp-otp__cell">·</span><span class="dmp-otp__cell">·</span><span class="dmp-otp__cell">·</span>
    </div>
    <span class="dmp-otp__hint">验证码已发送到 •••• 4821 · 02:41 后可重发</span>
  </div>`;

  function dayGrid(selected, inRange) {
    const cells = [];
    // December 2026 starts on Tuesday (UTC); sample dates only, no live clock.
    const first = new Date(Date.UTC(2026, 11, 1)).getUTCDay();
    for (let i = 0; i < first; i++) cells.push('<span class="dmp-day dmp-day--pad"></span>');
    for (let d = 1; d <= 31; d++) {
      const classes = ['dmp-day'];
      if (selected === d) classes.push('is-selected');
      if (inRange && d >= inRange[0] && d <= inRange[1]) classes.push('is-range');
      if (d === 25) classes.push('is-today');
      if (d === 7 || d === 14 || d === 21) classes.push('has-event');
      cells.push(`<span class="${classes.join(' ')}">${d}</span>`);
    }
    while (cells.length % 7) cells.push('<span class="dmp-day dmp-day--pad"></span>');
    return `<div class="dmp-days">${['日','一','二','三','四','五','六'].map((d) => `<span class="dmp-dayhead">${d}</span>`).join('')}${cells.join('')}</div>`;
  }

  RENDER.calendar = (v) => {
    if (v === 'range') return `<div class="dmp-calbox dmp-calbox--range">
      <div class="dmp-cal__fields"><span><small>入住</small>12 月 18 日</span><span><small>离店</small>12 月 23 日</span></div>
      <div class="dmp-cal__head"><span class="dmp-cal__arrow">‹</span><strong>2026 年 12 月</strong><span class="dmp-cal__arrow">›</span></div>
      ${dayGrid(null, [18, 23])}
    </div>`;
    return `<div class="dmp-calbox dmp-calbox--picker">
      <div class="dmp-cal__head"><span class="dmp-cal__arrow">‹</span><strong>2026 年 12 月</strong><span class="dmp-cal__arrow">›</span></div>
      ${dayGrid(18)}
      <div class="dmp-cal__foot"><span>12 月 18 日 · 周五</span><span class="dmp-cal__confirm">选择</span></div>
    </div>`;
  };

  RENDER.dropzone = (v) => `<div class="dmp-drop dmp-drop--${v}">
    <span class="dmp-drop__icon" aria-hidden="true">↑</span>
    <div><span class="dmp-drop__title">把文件拖到这里</span><span class="dmp-drop__hint">或点击选择 · PDF / PNG / MD</span></div>
    <span class="dmp-drop__browse">选择文件</span>
  </div>
  <ul class="dmp-filelist">
    <li><span class="dmp-filelist__dot"></span><span>品牌指南.pdf</span><span>2.4 MB</span></li>
    <li><span class="dmp-filelist__dot"></span><span>页面草稿.png</span><span>860 KB</span></li>
  </ul>`;

  RENDER.map = (v) => `<div class="dmp-map dmp-map--${v}">
    <svg class="dmp-map__canvas" viewBox="0 0 640 250" role="presentation" aria-hidden="true">
      <path class="dmp-map__water" d="M0 195 C95 165 130 226 225 206 S395 153 478 180 592 240 640 205 V250 H0Z"/>
      <path class="dmp-map__road" d="M36 70 C175 16 229 120 322 92 S494 20 610 82"/>
      <path class="dmp-map__road" d="M56 246 C132 176 190 170 296 153 S450 124 610 198"/>
      <path class="dmp-map__road dmp-map__road--thin" d="M147 0 C192 54 250 70 302 105 S389 190 464 250"/>
      <path class="dmp-map__road dmp-map__road--thin" d="M470 0 C448 52 451 99 488 135 S531 168 540 250"/>
    </svg>
    <span class="dmp-map__pin" aria-hidden="true"></span>
    <div class="dmp-map__card"><span class="dmp-map__eyebrow">MORROW STUDIO</span><strong>旧金山 · Mission District</strong><span>15 分钟可以到达 · 周一至周五 10:00–18:00</span></div>
  </div>`;

  RENDER.sortable = (v) => {
    const items = ['整理今天的灵感', '读一篇排版笔记', '给首页换一个开头', '把草稿发给朋友'];
    return `<div class="dmp-sortable dmp-sortable--${v}">
      ${items.map((t, i) => `<div class="dmp-sortrow"><span class="dmp-sortrow__handle" aria-hidden="true">${v === 'numbered' ? String(i + 1).padStart(2, '0') : '⠿'}</span><span class="dmp-sortrow__check">✓</span><span class="dmp-sortrow__text">${esc(t)}</span><span class="dmp-sortrow__more">⋯</span></div>`).join('')}
    </div>`;
  };

  RENDER.popover = (v) => `<div class="dmp-pop dmp-pop--${v}">
    <span class="dmp-pop__anchor">${v === 'tip' ? '<span class="dmp-pop__info">?</span> 页面设置' : '更多操作 <span aria-hidden="true">⌄</span>'}</span>
    <div class="dmp-pop__panel">
      ${v === 'tip'
        ? '<span class="dmp-pop__title">小提示</span><span>按 ⌘K 可以随时打开命令面板。</span>'
        : '<span class="dmp-pop__item">复制链接</span><span class="dmp-pop__item">加入收藏</span><span class="dmp-pop__rule"></span><span class="dmp-pop__item">移到文件夹</span><span class="dmp-pop__item dmp-pop__item--danger">删除草稿</span>'}
    </div>
  </div>`;

  RENDER.timeline = (v) => {
    const items = [['09:30', '录入', '把今天的三个小目标写下来。'], ['11:10', '笔记', '把灵感放进一张卡片，慢慢展开。'], ['14:20', '完成', '周报草稿已经归档。']];
    return `<div class="dmp-timeline dmp-timeline--${v}">
      ${items.map(([time, label, text]) => `<article class="dmp-timeline__item"><time>${time}</time><span class="dmp-timeline__dot" aria-hidden="true"></span><div><span class="dmp-timeline__label">${label}</span><p>${esc(text)}</p></div></article>`).join('')}
    </div>`;
  };

  RENDER.summary = (v) => v === 'single'
    ? `<div class="dmp-summary dmp-summary--single"><span class="dmp-summary__glyph">→</span><span class="dmp-summary__main"><small>下一项</small><strong>10:00 产品评审会</strong></span><span class="dmp-summary__meta">还有 25 分钟</span></div>`
    : `<div class="dmp-summary dmp-summary--trio">
        <div class="dmp-summary__card"><span class="dmp-summary__glyph">✓</span><small>待办</small><strong>4</strong><span>今天</span></div>
        <div class="dmp-summary__card"><span class="dmp-summary__glyph">→</span><small>下一项</small><strong>14:00</strong><span>产品评审</span></div>
        <div class="dmp-summary__card"><span class="dmp-summary__glyph">○</span><small>活动</small><strong>3</strong><span>已安排</span></div>
      </div>`;

  RENDER.month = (v) => {
    if (v === 'week') return `<div class="dmp-week">
      <div class="dmp-week__head"><span>12 月 22 — 28 日</span><span>本周</span></div>
      <div class="dmp-week__grid">
        ${['一 22','二 23','三 24','四 25','五 26','六 27','日 28'].map((d, i) => `<div class="dmp-week__day${i === 3 ? ' is-today' : ''}"><span>${d}</span>${i === 1 || i === 3 ? `<b>${i === 1 ? '排版工作坊' : '每周复盘'}</b>` : ''}${i === 4 ? '<b class="dmp-week__soft">读一篇好文章</b>' : ''}</div>`).join('')}
      </div>
    </div>`;
    return `<div class="dmp-month">
      <div class="dmp-cal__head"><span class="dmp-cal__arrow">‹</span><strong>2026 年 12 月</strong><span class="dmp-cal__arrow">›</span></div>
      ${dayGrid(25)}
      <div class="dmp-month__foot"><span>3 项安排</span><span>本月</span></div>
    </div>`;
  };

  RENDER.pending = (v) => `<div class="dmp-pending dmp-pending--${v}">
    <span class="dmp-pending__source">来自 12 月 25 日的记录</span>
    <div class="dmp-pending__body">
      <span class="dmp-pending__dot"></span>
      <div><span class="dmp-pending__label">待确认</span><p>明天 10:00，和朋友在街角咖啡店吃午饭。</p></div>
    </div>
    <div class="dmp-pending__actions"><span class="dmp-btn dmp-btn--primary">确认</span><span class="dmp-btn dmp-btn--ghost">忽略</span></div>
  </div>`;

  // ── v2 variants: richer, still static style samples ─────────────────
  const RENDER_EXTRA = {};

  RENDER_EXTRA.button = {
    loading: () => `<div class="dmp-actions dmp-actions--loading">
      <span class="dmp-btn dmp-btn--primary dmp-btn--loading" aria-hidden="true"><span class="dmp-spinner"></span>处理中…</span>
      ${btn('看看示例', 'secondary')}
      ${btn('稍后再说', 'ghost')}
    </div>
    <p class="dmp-caption">加载时保留原宽度，不把整页按钮挤走。</p>`,
  };

  RENDER_EXTRA.field = {
    floating: () => `<div class="dmp-field dmp-field--floating">
      <div class="dmp-field__control">
        <span class="dmp-field__float">你的邮箱</span>
        <span class="dmp-field__placeholder">you@morrow.studio</span>
        <span class="dmp-field__submit">订阅</span>
      </div>
      <span class="dmp-field__hint">每周一封，随时退订。</span>
    </div>`,
  };

  RENDER_EXTRA.card = {
    cover: () => {
      const cards = [
        ['新', '把日常，收进一页', '清晰的层级，让信息自己找到位置。', '5 分钟阅读'],
        ['录', '一个更安静的工作台', '少一点干扰，多一点可以专注的空间。', '设计笔记'],
      ];
      return `<div class="dmp-cards dmp-cards--cover">${cards.map(([tag, title, copy, meta]) => `<article class="dmp-covercard">
        <div class="dmp-covercard__art dmp-card__art dmp-card__art--${esc(tag)}"></div>
        <div class="dmp-covercard__body"><span class="dmp-card__tag">${esc(tag)}</span><h3>${esc(title)}</h3><p>${esc(copy)}</p><span class="dmp-card__meta">${esc(meta)} →</span></div>
      </article>`).join('')}</div>`;
    },
    list: () => {
      const cards = [
        ['新', '把日常，收进一页', '清晰的层级，让信息自己找到位置。', '5 分钟阅读'],
        ['录', '一个更安静的工作台', '少一点干扰，多一点可以专注的空间。', '设计笔记'],
        ['集', '留白如何形成节奏', '从一行标题，到一整个页面的呼吸。', '第 07 篇'],
      ];
      return `<div class="dmp-cards dmp-cards--list">${cards.map(([tag, title, copy, meta]) => `<article class="dmp-listcard">
        <div class="dmp-listcard__art dmp-card__art"></div>
        <div class="dmp-listcard__text"><span class="dmp-card__tag">${esc(tag)}</span><h3>${esc(title)}</h3><p>${esc(copy)}</p><span class="dmp-card__meta">${esc(meta)} →</span></div>
      </article>`).join('')}</div>`;
    },
    selectable: () => {
      const cards = [
        ['新', '把日常，收进一页', '清晰的层级，让信息自己找到位置。'],
        ['录', '一个更安静的工作台', '少一点干扰，多一点可以专注的空间。'],
      ];
      return `<div class="dmp-cards dmp-cards--selectable">${cards.map(([tag, title, copy], i) => `<article class="dmp-card dmp-card--selectable${i === 0 ? ' is-chosen' : ''}">
        <div class="dmp-card__art"></div><span class="dmp-card__select" aria-hidden="true">${i === 0 ? '✓' : ''}</span>
        <span class="dmp-card__tag">${esc(tag)}</span><h3>${esc(title)}</h3><p>${esc(copy)}</p>
      </article>`).join('')}</div>`;
    },
  };

  RENDER_EXTRA.badge = {
    dot: () => `<div class="dmp-badges dmp-badges--dot">
      <span class="dmp-badge dmp-badge--dot"><span class="dmp-badge__dot" aria-hidden="true"></span>可交付</span>
      <span class="dmp-badge dmp-badge--dot"><span class="dmp-badge__dot dmp-badge__dot--soft" aria-hidden="true"></span>审阅中</span>
      <span class="dmp-badge dmp-badge--dot"><span class="dmp-badge__dot dmp-badge__dot--line" aria-hidden="true"></span>草稿</span>
    </div>`,
    count: () => `<div class="dmp-badges dmp-badges--count">
      <span class="dmp-badge dmp-badge--count"><span aria-hidden="true">✉</span> 收件箱 <b class="dmp-badge__count">12</b></span>
      <span class="dmp-badge dmp-badge--count"><span aria-hidden="true">◌</span> 待确认 <b class="dmp-badge__count">3</b></span>
      <span class="dmp-badge dmp-badge--count"><span aria-hidden="true">★</span> 收藏 <b class="dmp-badge__count">99+</b></span>
    </div>`,
  };

  RENDER_EXTRA.alert = {
    danger: () => `<div class="dmp-alert dmp-alert--danger">
      <span class="dmp-alert__icon" aria-hidden="true">!</span>
      <div><span class="dmp-alert__title">删除后无法恢复</span><span class="dmp-alert__text">此操作会移除 12 条记录，确认前请先备份。</span></div>
      <span class="dmp-alert__close" aria-hidden="true">×</span>
    </div>`,
    banner: () => `<div class="dmp-alert dmp-alert--banner">
      <span class="dmp-alert__icon" aria-hidden="true">i</span>
      <div><span class="dmp-alert__title">新版本可用</span><span class="dmp-alert__text">页面组件与样式已同步，刷新即可看到。</span></div>
      <span class="dmp-alert__close" aria-hidden="true">×</span>
    </div>`,
  };

  RENDER_EXTRA.toast = {
    stacked: () => `<div class="dmp-toaststack">
      <div class="dmp-toast dmp-toast--stacked"><span class="dmp-toast__icon" aria-hidden="true">✓</span><div class="dmp-toast__copy"><span class="dmp-toast__title">已保存到草稿</span><span class="dmp-toast__meta">刚刚</span></div><span class="dmp-toast__close" aria-hidden="true">×</span></div>
      <div class="dmp-toast dmp-toast--stacked"><span class="dmp-toast__icon" aria-hidden="true">↗</span><div class="dmp-toast__copy"><span class="dmp-toast__title">链接已复制</span><span class="dmp-toast__meta">可粘贴给同事</span></div><span class="dmp-toast__close" aria-hidden="true">×</span></div>
      <div class="dmp-toast dmp-toast--stacked"><span class="dmp-toast__icon" aria-hidden="true">↺</span><div class="dmp-toast__copy"><span class="dmp-toast__title">已移到回收站</span><span class="dmp-toast__meta">撤销</span></div><span class="dmp-toast__close" aria-hidden="true">×</span></div>
    </div>`,
    lozenge: () => `<div class="dmp-toastrow"><div class="dmp-toast dmp-toast--lozenge">
      <span class="dmp-toast__icon" aria-hidden="true">✓</span>
      <span class="dmp-toast__title">已保存到草稿</span>
      <span class="dmp-toast__meta">3 秒前</span>
      <span class="dmp-toast__line" aria-hidden="true"></span>
    </div></div>`,
    frosted: () => `<div class="dmp-toastrow"><div class="dmp-toast dmp-toast--frosted">
      <span class="dmp-toast__icon" aria-hidden="true">◇</span>
      <div class="dmp-toast__copy"><span class="dmp-toast__title">灵感已同步</span><span class="dmp-toast__meta">磨砂底 · 高光细边 · 悬浮在内容上</span></div>
      <span class="dmp-toast__close" aria-hidden="true">×</span>
    </div></div>`,
  };

  RENDER_EXTRA.number = {
    ring: () => `<div class="dmp-ringwrap">
      <div class="dmp-ring"><span class="dmp-ring__value">72<small>%</small></span></div>
      <div class="dmp-ring__copy"><span class="dmp-metric__label">本周目标</span><span class="dmp-ring__title">完成了 72%</span><span class="dmp-metric__period">还剩 3 项</span></div>
    </div>`,
    bars: () => `<div class="dmp-bars">
      <span class="dmp-metric__label">本周阅读</span>
      <span class="dmp-metric__value">2,480</span>
      <div class="dmp-bars__chart" aria-hidden="true"><span class="dmp-bars__bar dmp-bars__bar--1"></span><span class="dmp-bars__bar dmp-bars__bar--2"></span><span class="dmp-bars__bar dmp-bars__bar--3"></span><span class="dmp-bars__bar dmp-bars__bar--4"></span><span class="dmp-bars__bar dmp-bars__bar--5"></span><span class="dmp-bars__bar dmp-bars__bar--6"></span><span class="dmp-bars__bar dmp-bars__bar--7"></span></div>
      <span class="dmp-metric__period">周一至周日 · 每天读一点</span>
    </div>`,
    progress: () => `<div class="dmp-progress">
      <span class="dmp-metric__label">本月目标</span>
      <span class="dmp-metric__value">68<small>%</small></span>
      <div class="dmp-progress__track" aria-hidden="true"><span class="dmp-progress__fill"></span></div>
      <div class="dmp-progress__ends"><span>已收款 ¥68,000</span><span>目标 ¥100,000</span></div>
    </div>`,
  };

  RENDER_EXTRA.carousel = {
    stack: () => `<div class="dmp-carousel dmp-carousel--stack">
      <div class="dmp-stackcards">
        <article class="dmp-stackcard"><span class="dmp-tile__num">03</span><div class="dmp-tile__art"></div><h3>手写与留白</h3><p>纸的温度，可以是一种界面语言。</p></article>
        <article class="dmp-stackcard"><span class="dmp-tile__num">02</span><div class="dmp-tile__art"></div><h3>低饱和的下午</h3><p>让颜色退后一步，内容就出来了。</p></article>
        <article class="dmp-stackcard"><span class="dmp-tile__num">01</span><div class="dmp-tile__art"></div><h3>田野笔记</h3><p>把风、光与路收进一页。</p></article>
      </div>
      <div class="dmp-cdots" aria-hidden="true"><span class="is-on"></span><span></span><span></span></div>
    </div>`,
    cover: () => `<div class="dmp-carousel dmp-carousel--cover">
      <article class="dmp-coverd">
        <span class="dmp-tile__num">01 / 03</span>
        <div class="dmp-coverd__art"></div>
        <div class="dmp-coverd__copy"><h3>田野笔记</h3><p>把风、光与路收进一页。</p></div>
      </article>
      <div class="dmp-cdots" aria-hidden="true"><span class="is-on"></span><span></span><span></span></div>
    </div>`,
    thumbs: () => `<div class="dmp-carousel dmp-carousel--thumbs">
      <article class="dmp-tile dmp-tile--hero"><span class="dmp-tile__num">01</span><div class="dmp-tile__art"></div><h3>田野笔记</h3><p>把风、光与路收进一页。</p></article>
      <div class="dmp-thumbs" aria-hidden="true"><span class="dmp-thumb is-on">01</span><span class="dmp-thumb">02</span><span class="dmp-thumb">03</span></div>
    </div>`,
  };

  RENDER_EXTRA.command = {
    hero: () => `<div class="dmp-command dmp-command--hero">
      <div class="dmp-command__bar"><span class="dmp-command__search" aria-hidden="true">⌕</span><span class="dmp-command__heroinput">今天想找什么？</span><span class="dmp-kbd">⌘ K</span></div>
      <div class="dmp-command__list dmp-command__list--twocol">
        <div class="dmp-command__group">最近</div><div class="dmp-command__group">建议</div>
        <div class="dmp-command__row is-on"><span>打开工作台</span><span class="dmp-command__path">/工作台</span></div><div class="dmp-command__row"><span>新建页面</span><span class="dmp-command__path">N</span></div>
        <div class="dmp-command__row"><span>查看本周记录</span><span class="dmp-command__path">/记录</span></div><div class="dmp-command__row"><span>切换配色</span><span class="dmp-command__path">/外观</span></div>
      </div>
    </div>`,
    sheet: () => `<div class="dmp-command dmp-command--sheet">
      <span class="dmp-command__grab" aria-hidden="true"></span>
      <div class="dmp-command__sheethead"><span>快速跳转</span><span class="dmp-kbd">Esc</span></div>
      <div class="dmp-command__list">
        <div class="dmp-command__row is-on"><span>打开工作台</span><span class="dmp-command__path">/工作台</span><span class="dmp-command__enter">↵</span></div>
        <div class="dmp-command__row"><span>查看本周记录</span><span class="dmp-command__path">/记录</span></div>
        <div class="dmp-command__row"><span>切换配色</span><span class="dmp-command__path">/外观</span></div>
        <div class="dmp-command__row"><span>新建页面</span><span class="dmp-command__path">N</span></div>
      </div>
    </div>`,
    twopane: () => `<div class="dmp-command dmp-command--twopane">
      <div class="dmp-command__bar"><span class="dmp-command__search" aria-hidden="true">⌕</span><span class="dmp-command__input">搜索命令、页面或组件…</span><span class="dmp-kbd">⌘ K</span></div>
      <div class="dmp-command__panes">
        <div class="dmp-command__list">
          <div class="dmp-command__group">跳转</div>
          <div class="dmp-command__row is-on"><span>打开工作台</span><span class="dmp-command__path">/工作台</span></div>
          <div class="dmp-command__row"><span>查看本周记录</span><span class="dmp-command__path">/记录</span></div>
          <div class="dmp-command__row"><span>切换配色</span><span class="dmp-command__path">/外观</span></div>
        </div>
        <div class="dmp-command__preview"><span class="dmp-command__previewlabel">快速预览</span><strong>工作台</strong><p>今天有 3 条新记录，2 个未读评论。</p><span class="dmp-command__previewhint">按 ↵ 打开</span></div>
      </div>
    </div>`,
  };

  RENDER_EXTRA.calendar = {
    weekstrip: () => `<div class="dmp-weekstrip">
      <div class="dmp-weekstrip__head"><strong>12 月 22 — 28 日</strong><span>本周</span></div>
      <div class="dmp-weekstrip__days">
        ${[['一', '22'], ['二', '23'], ['三', '24'], ['四', '25'], ['五', '26'], ['六', '27'], ['日', '28']].map(([w, d], i) => `<span class="dmp-weekstrip__day${i === 3 ? ' is-on' : ''}"><span class="dmp-weekstrip__weekday">${w}</span><span class="dmp-weekstrip__date">${d}</span>${i === 1 || i === 3 ? '<span class="dmp-weekstrip__dot" aria-hidden="true"></span>' : ''}</span>`).join('')}
      </div>
      <div class="dmp-weekstrip__foot"><span>12 月 25 日 · 每周复盘</span><span>2 项安排</span></div>
    </div>`,
    dual: () => `<div class="dmp-dual">
      <div class="dmp-calbox"><div class="dmp-cal__head"><span class="dmp-cal__arrow">‹</span><strong>2026 年 12 月</strong><span></span></div>${dayGrid(18, [18, 31])}</div>
      <div class="dmp-calbox"><div class="dmp-cal__head"><span></span><strong>2027 年 1 月</strong><span class="dmp-cal__arrow">›</span></div>${dayGrid(null, null)}</div>
      <div class="dmp-cal__foot dmp-dual__foot"><span>入住 12 月 18 日 · 离店 1 月 3 日</span><span class="dmp-cal__confirm">选择</span></div>
    </div>`,
  };

  RENDER_EXTRA.dropzone = {
    tiles: () => `<div class="dmp-droptiles">
      <div class="dmp-droptile"><span class="dmp-droptile__art dmp-droptile__art--one" aria-hidden="true"></span><span class="dmp-droptile__name">品牌指南.pdf</span><span class="dmp-droptile__size">2.4 MB</span></div>
      <div class="dmp-droptile"><span class="dmp-droptile__art dmp-droptile__art--two" aria-hidden="true"></span><span class="dmp-droptile__name">页面草稿.png</span><span class="dmp-droptile__size">860 KB</span></div>
      <div class="dmp-droptile"><span class="dmp-droptile__art dmp-droptile__art--three" aria-hidden="true"></span><span class="dmp-droptile__name">语气指南.md</span><span class="dmp-droptile__size">18 KB</span></div>
      <div class="dmp-droptile dmp-droptile--add"><span aria-hidden="true">＋</span><span class="dmp-droptile__name">添加文件</span></div>
    </div>`,
    uploading: () => `<div class="dmp-uploads">
      <div class="dmp-upload"><div class="dmp-upload__line"><span>品牌指南.pdf</span><span>64% · 上传中</span></div><div class="dmp-upload__track" aria-hidden="true"><span class="dmp-upload__fill dmp-upload__fill--64"></span></div></div>
      <div class="dmp-upload"><div class="dmp-upload__line"><span>页面草稿.png</span><span>正在等待</span></div><div class="dmp-upload__track" aria-hidden="true"><span class="dmp-upload__fill dmp-upload__fill--0"></span></div></div>
      <div class="dmp-upload is-done"><div class="dmp-upload__line"><span>语气指南.md</span><span>完成 ✓</span></div><div class="dmp-upload__track" aria-hidden="true"><span class="dmp-upload__fill dmp-upload__fill--100"></span></div></div>
    </div>`,
  };

  RENDER_EXTRA.map = {
    route: () => RENDER.map('light')
      .replace('dmp-map--light', 'dmp-map--route')
      .replace(/<\/div>\s*$/, '<span class="dmp-map__stop dmp-map__stop--a" aria-hidden="true"></span><span class="dmp-map__stop dmp-map__stop--b" aria-hidden="true"></span><span class="dmp-map__stop dmp-map__stop--c" aria-hidden="true"></span><span class="dmp-map__route-label">3 站 · 18 分钟</span></div>'),
    cluster: () => RENDER.map('light')
      .replace('dmp-map--light', 'dmp-map--cluster')
      .replace(/<\/div>\s*$/, '<span class="dmp-map__cluster">7</span><span class="dmp-map__cluster dmp-map__cluster--small">3</span><span class="dmp-map__cluster dmp-map__cluster--small dmp-map__cluster--far">5</span></div>'),
  };

  RENDER_EXTRA.popover = {
    richcard: () => `<div class="dmp-pop dmp-pop--richcard">
      <span class="dmp-pop__anchor">更多操作 <span aria-hidden="true">⌄</span></span>
      <div class="dmp-pop__panel dmp-pop__panel--rich">
        <span class="dmp-pop__avatar" aria-hidden="true">林</span>
        <div><span class="dmp-pop__title">林见</span><span class="dmp-pop__desc">产品设计师 · 北京</span><span class="dmp-pop__desc">正在整理「留白计划」的组件。</span></div>
        <span class="dmp-pop__item">查看资料 →</span>
      </div>
    </div>`,
    confirm: () => `<div class="dmp-pop dmp-pop--confirm">
      <span class="dmp-pop__anchor">删除草稿 <span aria-hidden="true">⌄</span></span>
      <div class="dmp-pop__panel dmp-pop__panel--confirm">
        <span class="dmp-pop__title">删除这 3 条草稿？</span>
        <span class="dmp-pop__desc">删掉后无法恢复。</span>
        <div class="dmp-pop__actions"><span class="dmp-pop__cancel">取消</span><span class="dmp-btn dmp-btn--primary">删除</span></div>
      </div>
    </div>`,
  };

  RENDER_EXTRA.summary = {
    quad: () => `<div class="dmp-summary dmp-summary--quad">
      <div class="dmp-summary__card"><span class="dmp-summary__glyph">✓</span><small>待办</small><strong>4</strong><span>今天</span></div>
      <div class="dmp-summary__card"><span class="dmp-summary__glyph">→</span><small>下一项</small><strong>14:00</strong><span>产品评审</span></div>
      <div class="dmp-summary__card"><span class="dmp-summary__glyph">○</span><small>活动</small><strong>3</strong><span>已安排</span></div>
      <div class="dmp-summary__card"><span class="dmp-summary__glyph">↗</span><small>本周完成</small><strong>68%</strong><span>较上周 +12%</span></div>
    </div>`,
    ring: () => `<div class="dmp-summaryring">
      <div class="dmp-summaryring__ring"><strong>68<small>%</small></strong></div>
      <div><span class="dmp-metric__label">本周完成度</span><span class="dmp-summaryring__title">还剩 3 项，继续从容来。</span><span class="dmp-metric__period">下一项 · 14:00 产品评审</span></div>
    </div>`,
  };

  RENDER_EXTRA.month = {
    agenda: () => `<div class="dmp-agenda">
      <div class="dmp-agenda__head"><strong>12 月 25 日 · 周五</strong><span>本周</span></div>
      <div class="dmp-agenda__day"><time>09:30</time><div><strong>每周复盘</strong><span>把今天的三个小目标写下来。</span></div></div>
      <div class="dmp-agenda__day"><time>14:00</time><div><strong>产品评审</strong><span>带上 2 个可选方案。</span></div></div>
      <div class="dmp-agenda__day"><time>18:00</time><div><strong>读一篇好文章</strong><span>留 20 分钟给没有通知的时间。</span></div></div>
    </div>`,
    heat: () => {
      const first = new Date(Date.UTC(2026, 11, 1)).getUTCDay();
      const cells = [];
      for (let i = 0; i < first; i++) cells.push('<span class="dmp-day dmp-day--pad"></span>');
      for (let d = 1; d <= 31; d++) {
        cells.push(`<span class="dmp-day${d === 25 ? ' is-selected' : ''}" data-dmp-heat="${d % 5}">${d}</span>`);
      }
      while (cells.length % 7) cells.push('<span class="dmp-day dmp-day--pad"></span>');
      return `<div class="dmp-month dmp-month--heat">
        <div class="dmp-cal__head"><span class="dmp-cal__arrow">‹</span><strong>2026 年 12 月</strong><span class="dmp-cal__arrow">›</span></div>
        <div class="dmp-days dmp-heatdays">${['日','一','二','三','四','五','六'].map((d) => `<span class="dmp-dayhead">${d}</span>`).join('')}${cells.join('')}</div>
        <div class="dmp-month__foot dmp-heat__legend"><span class="dmp-heat__legendlabel">少</span><span class="dmp-heat__cell" data-dmp-heat="0"></span><span class="dmp-heat__cell" data-dmp-heat="1"></span><span class="dmp-heat__cell" data-dmp-heat="2"></span><span class="dmp-heat__cell" data-dmp-heat="3"></span><span class="dmp-heat__cell" data-dmp-heat="4"></span><span class="dmp-heat__legendlabel">多</span><span>共 28 项安排</span></div>
      </div>`;
    },
  };

  RENDER_EXTRA.pending = {
    diff: () => `<div class="dmp-pending dmp-pending--diff">
      <span class="dmp-pending__source">来自 12 月 25 日的记录 · 共 2 处改动</span>
      <div class="dmp-pending__diff"><span class="dmp-pending__old"><del>周四 10:00</del></span><span aria-hidden="true">→</span><span class="dmp-pending__new"><ins>周五 11:00</ins></span></div>
      <p class="dmp-pending__quote">原句：<span class="dmp-pending__old">周四上午</span>和朋友们在街角咖啡店见。</p>
      <div class="dmp-pending__actions"><span class="dmp-btn dmp-btn--primary">确认</span><span class="dmp-btn dmp-btn--ghost">忽略</span></div>
    </div>`,
    batch: () => `<div class="dmp-pending dmp-pending--batch">
      <span class="dmp-pending__source">3 条待确认建议 · 已选 2 项</span>
      <label class="dmp-batchrow"><input type="checkbox" checked><span><b>周五 11:00</b> · 和朋友吃午饭</span></label>
      <label class="dmp-batchrow"><input type="checkbox" checked><span><b>12 月 28 日</b> · 交周报草稿</span></label>
      <label class="dmp-batchrow"><input type="checkbox"><span><b>每晚 22:30</b> · 读 10 页书</span></label>
      <div class="dmp-pending__actions"><span class="dmp-btn dmp-btn--primary">确认所选 2 项</span><span class="dmp-btn dmp-btn--ghost">忽略全部</span></div>
    </div>`,
  };

  function commandAxisValues(variant) {
    const family = FAMILIES.get('command');
    const meta = family ? sceneVariantMeta(family, variant) : null;
    const axes = (meta && meta.axes) || {};
    return {
      placement: axes.placement === 'inline' || axes.placement === 'sheet' ? axes.placement : 'popover',
      invoke: axes.invoke === 'key' || axes.invoke === 'button' ? axes.invoke : 'both',
      state: axes.state === 'open' ? 'open' : 'hidden',
      view: axes.view === 'twopane' || axes.view === 'hero' ? axes.view : 'list',
    };
  }

  function toastFamilyMarkup(variant) {
    const axes = toastAxisValues(variant);
    const title = axes.semantics === 'error' ? '上传失败，请重试' : axes.action === 'undo' ? '已移到回收站' : '已保存到草稿';
    const meta = axes.semantics === 'error' ? '网络连接中断' : axes.action === 'undo' ? '5 秒内可撤销' : '刚刚';
    return sceneToastBody(title, variant, {
      errorText: '上传失败，请重试',
      errorMeta: '网络连接中断',
      meta,
      sourceText: title,
    });
  }

  function commandFamilyMarkup(variant) {
    const axes = commandAxisValues(variant);
    if (axes.view === 'hero') return RENDER_EXTRA.command.hero();
    if (axes.view === 'twopane') return RENDER_EXTRA.command.twopane();
    if (axes.placement === 'sheet') return RENDER_EXTRA.command.sheet();
    if (axes.placement === 'inline') return RENDER.command('inline');
    return RENDER.command('overlay');
  }

  function renderFamilyMarkup(family, variant) {
    if (family.id === 'toast') return toastFamilyMarkup(variant);
    if (family.id === 'command') return commandFamilyMarkup(variant);
    const extra = RENDER_EXTRA[family.id] && RENDER_EXTRA[family.id][variant];
    if (extra) return extra();
    return RENDER[family.id] ? RENDER[family.id](variant) : '';
  }

  // ── Page assembly ─────────────────────────────────────────────────────
  function hero(entry) {
    const section = entry.section || 'web';
    const arr = HERO_LINES[section] || HERO_LINES.web;
    const line = arr[(numOf(entry.id) + arr.length) % arr.length] || arr[0];
    const sym = entry.section === 'app' ? 'APP SAMPLE' : 'SAMPLING';
    const signature = (entry.keywords || []).slice(0, 3).map((word) => `<span>${esc(word)}</span>`).join('');
    const appStatus = entry.section === 'app' ? '<div class="dmp-appstatus" aria-hidden="true"><span>9:41</span><span>● ▮▮▮</span></div>' : '';
    return `${appStatus}<header class="dmp-top" aria-hidden="true">
        <span class="dmp-brand"><span class="dmp-brand__mark" aria-hidden="true"></span>Morrow</span>
        <span class="dmp-top__nav">工作台<span>记录</span><span>方法</span></span>
        <span class="dmp-top__avatar" aria-hidden="true">M</span>
      </header>
      <section class="dmp-hero" aria-hidden="true">
        <p class="dmp-eyebrow">${sym} · ${esc(entry.id)} / ${esc(entry.name)}</p>
        <p class="dmp-title">${esc(line)}</p>
        <p class="dmp-lead">${esc(entry.summary)}</p>
        <p class="dmp-hero__meta">${esc(SECTION_LABEL.get(entry.section) || '')} · ${esc(entry.name_zh)} · 实时示意，不是原站复刻</p>
        ${signature ? `<div class="dmp-signature" aria-hidden="true">${signature}</div>` : ''}
      </section>`;
  }

  function appTabs(entry) {
    if (entry.section !== 'app') return '';
    return `<nav class="dmp-apptabs" aria-hidden="true">
      <span class="is-on"><i>◉</i>今天</span><span><i>◇</i>浏览</span><span><i>⌕</i>搜索</span><span><i>○</i>我的</span>
    </nav>`;
  }

  function footer(entry) {
    let host = '';
    if (entry.source_url) {
      try { host = new URL(entry.source_url).hostname.replace(/^www\./, ''); } catch {}
    }
    return `<footer class="dmp-footer" aria-hidden="true">
      <span>${esc(entry.id)} · ${esc(entry.name_zh)}</span>
      <span>${host ? '参考 ' + esc(host) + ' · ' : ''}Design Menu 实时示意</span>
    </footer>`;
  }

  // ── Scene templates ──────────────────────────────────────────────────
  // The three flagship scenes restore real page hierarchy: a product stage,
  // a working task list, and the same product content as a split screen.
  const PRODUCT = Object.freeze({
    name: 'Morrow One',
    kicker: 'MORROW ONE · 轻量降噪耳机',
    title: ['让专注，', '轻一点。'],
    lead: '把喧闹留在外面。40 小时续航，轻至 168\u00a0克。',
    price: '¥1,299',
    cta: '购买 Morrow One',
  });
  const DEFAULT_TASKS = [
    { id: 'task-1', text: '给植物浇水', group: '今天', done: true },
    { id: 'task-2', text: '写周报的开头', group: '今天', done: false },
    { id: 'task-3', text: '给妈妈打个电话', group: '今天', done: false },
    { id: 'task-4', text: '读完《慢一点》', group: '稍后', done: false },
    { id: 'task-5', text: '预约周末的展览', group: '稍后', done: false },
  ];

  // Scene registry — a recipe names its scene (`entry.scene`) and each scene
  // advertises the capabilities it really implements. Card-id checks remain
  // only as a legacy fallback when older data has no `scene` field yet.
  const SCENE_REGISTRY = {
    'product-stage': { render: renderProductStage, capabilities: ['commerce', 'price', 'slots'] },
    'task-list': { render: renderTaskList, capabilities: ['tasks', 'slots'] },
    'split-stage': { render: renderSplitStage, capabilities: ['commerce', 'split', 'slots'] },
    'workbench': { render: renderWorkbench, capabilities: ['tasks', 'command-search', 'filter', 'locate', 'dismiss', 'slots'] },
  };
  const SCENE_OVERRIDES = [
    {
      scene: 'split-stage',
      matches: (entry, options) => entry.id === 'WEB-01' && ((options && options.layouts) || []).includes('LAY-02'),
    },
  ];
  const LEGACY_SCENE_BY_ENTRY = Object.freeze({
    'LAY-02': 'split-stage',
    'WEB-01': 'product-stage',
    'APP-01': 'task-list',
  });

  function sceneKind(entry, options) {
    if (!entry) return null;
    const override = SCENE_OVERRIDES.find((rule) => rule.matches(entry, options));
    if (override) return override.scene;
    const declared = entry.scene || LEGACY_SCENE_BY_ENTRY[entry.id] || null;
    return declared && SCENE_REGISTRY[declared] ? declared : null;
  }

  function sceneThemeEntry(entry, options) {
    if (entry.section !== 'layout') return entry;
    const wanted = (options && options.themeEntryId) || 'WEB-01';
    return (DATA.entries || []).find((item) => item.id === wanted) || (DATA.entries || []).find((item) => item.id === 'WEB-01') || entry;
  }

  function sceneVariantMeta(family, variant) {
    return window.DesignMenuDM2 && window.DesignMenuDM2.variantMeta ? window.DesignMenuDM2.variantMeta(family, variant) : null;
  }
  function sceneVariant(family, getVariant, slotId) {
    if (!family) return null;
    const chosen = typeof getVariant === 'function' ? getVariant(family.id, slotId) : null;
    const meta = sceneVariantMeta(family, chosen);
    return meta ? meta.id : family.default_variant;
  }

  function sceneArt(media) {
    if (!media || media.kind === 'default') {
      return `<div class="dmp-product-art" aria-hidden="true">
      ${headphoneArt('hero')}
    </div>`;
    }
    if (media.kind === 'none') {
      return `<div class="dmp-product-art dmp-content-art dmp-content-art--hero" data-dmp-content-art="hero" data-dmp-image-state="empty" data-dmp-image-mode="cover" role="img" aria-label="未添加图片">
      ${contentImagePlaceholder('hero')}
    </div>`;
    }
    return `<div class="dmp-product-art dmp-content-art dmp-content-art--hero" data-dmp-content-art="hero" data-dmp-image-state="ready" data-dmp-image-mode="cover">
      ${contentImageTag(media, 'hero', null, '')}${contentImageFallback()}
    </div>`;
  }

  // One original layered headphone drawing, reused for the hero and for the
  // three below-the-fold narrative crops (matched to the stable item ids):
  //   quiet    → ear-cup seal   endurance → charging port   light → headband arc
  const HEADPHONE_VIEWBOX = Object.freeze({
    hero: '0 0 360 280',
    quiet: '26 110 120 154',
    endurance: '44 200 126 78',
    light: '56 2 266 136',
  });
  const HEADPHONE_PARTS = `
    <path class="dmp-hp__band-shadow" d="M84 146C78 74 128 18 200 18s122 56 110 124"/>
    <path class="dmp-hp__band" d="M88 146C83 78 132 26 199 26s117 54 105 118"/>
    <path class="dmp-hp__bandhi" d="M124 96c16-31 43-50 72-54"/>
    <rect class="dmp-hp__joint" x="70" y="112" width="36" height="34" rx="11" transform="rotate(-12 88 129)"/>
    <rect class="dmp-hp__joint" x="288" y="100" width="32" height="32" rx="10" transform="rotate(12 304 116)"/>
    <circle class="dmp-hp__pin" cx="88" cy="129" r="4"/>
    <circle class="dmp-hp__pin" cx="304" cy="116" r="4"/>
    <g class="dmp-hp__cup dmp-hp__cup--far" transform="rotate(9 296 178)">
      <rect class="dmp-hp__shell" x="260" y="120" width="68" height="112" rx="31"/>
      <rect class="dmp-hp__cushion" x="274" y="136" width="44" height="82" rx="22"/>
      <ellipse class="dmp-hp__mesh" cx="296" cy="177" rx="12" ry="26"/>
      <path class="dmp-hp__hi" d="M313 148c6 13 8 28 6 43"/>
    </g>
    <g class="dmp-hp__cup dmp-hp__cup--near" transform="rotate(-8 82 192)">
      <rect class="dmp-hp__shell" x="44" y="128" width="78" height="128" rx="34"/>
      <rect class="dmp-hp__cushion" x="59" y="145" width="48" height="94" rx="24"/>
      <ellipse class="dmp-hp__mesh" cx="83" cy="191" rx="13" ry="29"/>
      <path class="dmp-hp__seam" d="M51 150c-3 24-3 58 0 82"/>
      <path class="dmp-hp__hi" d="M53 160c0-10 6-18 14-21"/>
      <path class="dmp-hp__hi dmp-hp__hi--soft" d="M113 154c6 22 6 55 0 78"/>
      <rect class="dmp-hp__port" x="71" y="246" width="24" height="8" rx="4"/>
      <rect class="dmp-hp__portpin" x="77" y="249" width="12" height="2" rx="1"/>
    </g>`;

  function headphoneArt(kind) {
    const isHero = kind === 'hero';
    const viewBox = HEADPHONE_VIEWBOX[kind] || HEADPHONE_VIEWBOX.hero;
    const silhouette = `${isHero ? '<ellipse class="dmp-hp__shadow" cx="182" cy="268" rx="104" ry="9"/>' : ''}${HEADPHONE_PARTS}`;
    if (isHero) {
      return `<svg class="dmp-hp dmp-hp--hero" viewBox="${viewBox}" preserveAspectRatio="xMidYMid meet" focusable="false" aria-hidden="true">${silhouette}</svg>`;
    }
    // `<meet>` keeps the detail undistorted; a clip to the viewBox turns the
    // shared silhouette into a real crop (cup seal / charge port / band arc).
    const [vx, vy, vw, vh] = viewBox.split(' ');
    const clipId = `dmp-hp-clip-${esc(kind)}`;
    const clip = `<defs><clipPath id="${clipId}"><rect x="${vx}" y="${vy}" width="${vw}" height="${vh}"/></clipPath></defs>`;
    return `<svg class="dmp-hp dmp-hp--${esc(kind)}" viewBox="${viewBox}" preserveAspectRatio="xMidYMid meet" focusable="false" aria-hidden="true">${clip}<g clip-path="url(#${clipId})">${silhouette}</g></svg>`;
  }

  function sceneBuyButton(variant, content) {
    const family = FAMILIES.get('button');
    const meta = sceneVariantMeta(family, variant);
    const axes = meta && meta.axes;
    const loading = axes ? axes.state === 'loading' : variant === 'loading';
    const classes = window.DesignMenuDM2 && window.DesignMenuDM2.variantClassList
      ? window.DesignMenuDM2.variantClassList(family, variant)
      : ['dmp-actions--' + variant];
    const actionClasses = classes.filter((name) => name.indexOf('dmp-actions--') === 0).map((name) => ' ' + name).join('');
    return `<div class="dmp-actions${actionClasses} dmp-scene-cta">
      <button class="dmp-btn dmp-btn--primary${loading ? ' dmp-btn--loading' : ''}" type="button" data-dmp-action="buy"${contentFieldAttr(content, 'cta')}${loading ? ' disabled aria-busy="true"' : ''}>${loading ? '<span class="dmp-spinner" aria-hidden="true"></span>处理中…' : esc(content ? content.cta : PRODUCT.cta)}</button>
    </div>`;
  }

  function scenePriceBody(variant, content) {
    const nf = FAMILIES.get('number');
    const meta = sceneVariantMeta(nf, variant);
    const axes = meta && meta.axes;
    const view = (axes && axes.view) || variant;
    const meaning = (axes && axes.meaning) || 'amount';
    const isCount = meaning === 'count';
    const price = content ? content.price : PRODUCT.price;
    const priceAttr = content && meaning === 'amount' ? ' data-dmp-content-field="price"' : '';
    if (view === 'trio' && isCount) {
      return `<div class="dmp-metrics dmp-metrics--trio dmp-stage__price" data-dmp-number-view="trio" data-dmp-meaning="count">
        <div class="dmp-metric"><span class="dmp-metric__value">128</span><span class="dmp-metric__label">今日已售</span></div>
        <div class="dmp-metric"><span class="dmp-metric__value">2,480</span><span class="dmp-metric__label">本周已售</span></div>
        <div class="dmp-metric"><span class="dmp-metric__value">18,204</span><span class="dmp-metric__label">累计已售</span></div>
      </div>`;
    }
    if (view === 'trio') {
      return `<div class="dmp-metrics dmp-metrics--trio dmp-stage__price" data-dmp-number-view="trio" data-dmp-meaning="amount"${priceAttr}>
        <div class="dmp-metric"><span class="dmp-metric__value">${esc(price)}</span><span class="dmp-metric__label">到手价 · 含税</span></div>
        <div class="dmp-metric"><span class="dmp-metric__value">40<small>h</small></span><span class="dmp-metric__label">安静续航</span></div>
        <div class="dmp-metric"><span class="dmp-metric__value">168<small>g</small></span><span class="dmp-metric__label">轻量机身</span></div>
      </div>`;
    }
    if (view === 'trend') {
      const label = isCount ? '本周已售' : meaning === 'ratio' ? '本周目标' : '本周选择';
      const value = isCount ? '2,480' : meaning === 'ratio' ? '72%' : esc(price);
      const delta = isCount ? '↑ 8.2%' : meaning === 'ratio' ? '↑ 6.0%' : '↓ 15.4%';
      const period = isCount ? '较上周 · 实时计数' : meaning === 'ratio' ? '较上周 · 已完成' : '较首发价 · 含税';
      return `<div class="dmp-metric dmp-metric--trend dmp-stage__price" data-dmp-number-view="trend" data-dmp-meaning="${meaning}"${priceAttr}>
        <span class="dmp-metric__label">${esc(label)}</span>
        <span class="dmp-metric__value">${value}</span>
        <span class="dmp-metric__delta">${esc(delta)}</span>
        <span class="dmp-metric__period">${esc(period)}</span>
      </div>`;
    }
    if (view === 'ring' && meaning === 'ratio') return RENDER_EXTRA.number.ring();
    if (view === 'bars' && isCount) return `<div class="dmp-bars" data-dmp-number-view="bars" data-dmp-meaning="count">
      <span class="dmp-metric__label">近 7 日已售</span>
      <span class="dmp-metric__value">2,480</span>
      <div class="dmp-bars__chart" aria-hidden="true"><span class="dmp-bars__bar dmp-bars__bar--1"></span><span class="dmp-bars__bar dmp-bars__bar--2"></span><span class="dmp-bars__bar dmp-bars__bar--3"></span><span class="dmp-bars__bar dmp-bars__bar--4"></span><span class="dmp-bars__bar dmp-bars__bar--5"></span><span class="dmp-bars__bar dmp-bars__bar--6"></span><span class="dmp-bars__bar dmp-bars__bar--7"></span></div>
      <span class="dmp-metric__period">周一至周日 · 实时计数</span>
    </div>`;
    if (view === 'progress' && meaning === 'ratio') return RENDER_EXTRA.number.progress();
    const value = isCount ? '2,480' : meaning === 'ratio' ? '72%' : esc(price);
    const label = isCount ? '本周已售 · 实时计数' : meaning === 'ratio' ? '本周目标完成度' : '含税';
    return `<div class="dmp-metric dmp-metric--single dmp-stage__price" data-dmp-number-view="single" data-dmp-meaning="${meaning}"${priceAttr}>
      <span class="dmp-metric__value">${value}</span>
      <span class="dmp-metric__label">${esc(label)}</span>
    </div>`;
  }

  // ── CP-05 · carousel scene ────────────────────────────────────────────
  // Every legacy id now means a different composition, not a class rename:
  //   排布 layout   peek | grid | full | stack | cover | thumbs
  //   导航 navigation  snap | pick | pager | stack | pager | thumbs
  //   图文关系 media  below (or overlay for cover)
  // `item.id` is the source of truth; it is never derived from DOM index.
  const CAROUSEL_ITEMS = Object.freeze([
    { id: 'quiet', num: '01', title: '安静模式', copy: '一键隔开世界的噪音。' },
    { id: 'endurance', num: '02', title: '四十小时', copy: '从周一听到周五。' },
    { id: 'light', num: '03', title: '轻到忘记', copy: '168\u00a0克，挂在耳边。' },
  ]);
  const CAROUSEL_LEGACY_AXES = Object.freeze({
    peek: { layout: 'peek', navigation: 'snap', media: 'below' },
    grid: { layout: 'grid', navigation: 'pick', media: 'below' },
    full: { layout: 'full', navigation: 'pager', media: 'below' },
    stack: { layout: 'stack', navigation: 'stack', media: 'below' },
    cover: { layout: 'cover', navigation: 'pager', media: 'overlay' },
    thumbs: { layout: 'thumbs', navigation: 'thumbs', media: 'below' },
  });

  // ── v5 · user content contract (sceneState.content) ──────────────────
  // Canonical shape (v5-content-ui writes it; every key is optional):
  //   { enabled:true, version:1, fields:{ name, kicker, title1, title2, lead,
  //     price, cta, carousel:[{id?,title,copy}] }, image:null|{dataUrl|src,
  //     name,alt,focusX,focusY}, imageState:'none', noImage:true,
  //     emptyData:true, loadState:'error'|'loading',
  //     blocks:{order:string[],hidden:string[]}, locked:boolean }
  // Flat top-level field aliases and carouselItems[] are accepted too.
  // `content` absent/null or enabled:false keeps the byte-identical old
  // render; while active, explicit `image:null` is an honest no-image state
  // and `carousel:[]` is an honest empty state (never a silent fallback).
  const CONTENT_BLOCK_IDS = Object.freeze(['hero', 'details', 'carousel', 'footer']);
  const PRODUCT_CONTENT = Object.freeze({
    name: PRODUCT.name,
    kicker: PRODUCT.kicker,
    title1: PRODUCT.title[0],
    title2: PRODUCT.title[1],
    lead: PRODUCT.lead,
    price: PRODUCT.price,
    cta: PRODUCT.cta,
    carousel: Object.freeze(CAROUSEL_ITEMS.map((item) => Object.freeze({ id: item.id, title: item.title, copy: item.copy }))),
  });
  const DEFAULT_CONTENT = Object.freeze({
    enabled: false,
    version: 1,
    fields: PRODUCT_CONTENT,
    image: null,
    blocks: Object.freeze({
      order: Object.freeze(['hero', 'details', 'carousel', 'footer']),
      hidden: Object.freeze([]),
    }),
  });

  function contentHas(object, key) {
    return !!object && Object.prototype.hasOwnProperty.call(object, key);
  }

  function contentText(value, fallback, allowEmpty) {
    if (value === undefined || value === null) return fallback;
    const text = String(value);
    if (!allowEmpty && !text.trim()) return fallback;
    return text;
  }

  function contentFocus(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) return 50;
    return Math.max(0, Math.min(100, Math.round(number * 10) / 10));
  }

  function contentImageSrc(value) {
    if (typeof value !== 'string') return '';
    const src = value.trim();
    if (!src) return '';
    if (/^data:image\//i.test(src)) return src;
    if (/^blob:/i.test(src)) return src;
    if (/^https?:\/\//i.test(src)) return src;
    if (/^\.{0,2}\//.test(src)) return src;
    return '';
  }

  function contentCarouselItems(rawItems) {
    const seen = new Set();
    return rawItems.map((rawValue, index) => {
      const fallback = CAROUSEL_ITEMS[index] || null;
      const raw = rawValue && typeof rawValue === 'object' ? rawValue : { title: rawValue };
      let id = raw.id !== undefined && raw.id !== null && String(raw.id).trim() ? String(raw.id).trim() : (fallback ? fallback.id : 'item-' + (index + 1));
      if (seen.has(id)) {
        const baseId = id;
        let suffix = 2;
        while (seen.has(baseId + '-' + suffix)) suffix += 1;
        id = baseId + '-' + suffix;
      }
      seen.add(id);
      return {
        id,
        num: raw.num !== undefined && raw.num !== null ? String(raw.num) : String(index + 1).padStart(2, '0'),
        title: raw.title !== undefined && raw.title !== null ? String(raw.title) : (fallback ? fallback.title : id),
        copy: raw.copy !== undefined && raw.copy !== null ? String(raw.copy) : (fallback ? fallback.copy : ''),
      };
    });
  }

  function normalizeContent(raw) {
    if (!raw || typeof raw !== 'object' || raw.enabled === false) return null;
    const fields = raw.fields && typeof raw.fields === 'object' ? raw.fields : {};
    const pick = (key) => (contentHas(fields, key) && fields[key] !== undefined ? fields[key] : raw[key]);
    const content = {
      enabled: true,
      name: contentText(pick('name'), PRODUCT.name, false),
      kicker: contentText(pick('kicker'), PRODUCT.kicker, true),
      title1: contentText(pick('title1'), PRODUCT.title[0], true),
      title2: contentText(pick('title2'), PRODUCT.title[1], true),
      lead: contentText(pick('lead'), PRODUCT.lead, true),
      price: contentText(pick('price'), PRODUCT.price, false),
      cta: contentText(pick('cta'), PRODUCT.cta, false),
    };
    // Convenience: `title` as one string when neither title line was supplied.
    if (!contentHas(fields, 'title1') && !contentHas(raw, 'title1') && !contentHas(fields, 'title2') && !contentHas(raw, 'title2')) {
      const title = pick('title');
      if (title !== undefined && title !== null) {
        content.title1 = String(title);
        content.title2 = '';
      }
    }
    const loadState = pick('loadState');
    content.loadState = loadState === 'error' || loadState === 'loading' ? loadState : 'ready';

    let given = null;
    for (const candidate of [fields.carousel, raw.carousel, raw.carouselItems]) {
      if (Array.isArray(candidate)) { given = candidate; break; }
    }
    let items = given === null
      ? CAROUSEL_ITEMS.map((item) => ({ id: item.id, num: item.num, title: item.title, copy: item.copy }))
      : contentCarouselItems(given);
    const emptyRequested = raw.emptyData === true || fields.emptyData === true || raw.empty === true;
    if (emptyRequested || content.loadState !== 'ready') items = [];
    content.carouselItems = items;
    content.emptyData = emptyRequested;

    const fieldsImage = contentHas(fields, 'image') && fields.image !== undefined ? fields.image : undefined;
    const hasImage = fieldsImage !== undefined || (contentHas(raw, 'image') && raw.image !== undefined);
    const rawImage = fieldsImage !== undefined ? fieldsImage : raw.image;
    let image = { kind: 'default' };
    if (pick('imageState') === 'none' || pick('noImage') === true) image = { kind: 'none' };
    else if (hasImage) {
      if (rawImage === null) image = { kind: 'none' };
      else if (rawImage && typeof rawImage === 'object') {
        const source = rawImage.src !== undefined && rawImage.src !== null && String(rawImage.src).trim() ? rawImage.src : rawImage.dataUrl;
        const src = contentImageSrc(source);
        if (!src) image = { kind: 'none' };
        else {
          const name = rawImage.name !== undefined && rawImage.name !== null ? String(rawImage.name) : '';
          const alt = rawImage.alt !== undefined && rawImage.alt !== null && String(rawImage.alt).trim() ? String(rawImage.alt) : '';
          image = {
            kind: 'image',
            src,
            name,
            alt: alt || name || '用户内容图片',
            focusX: contentFocus(rawImage.focusX),
            focusY: contentFocus(rawImage.focusY),
          };
        }
      } else {
        image = { kind: 'none' };
      }
    }
    content.image = image;

    const blocks = raw.blocks && typeof raw.blocks === 'object' ? raw.blocks : {};
    const requested = Array.isArray(blocks.order) ? blocks.order : [];
    const hidden = new Set((Array.isArray(blocks.hidden) ? blocks.hidden : []).map(String));
    const order = [];
    for (const id of requested) {
      if (CONTENT_BLOCK_IDS.indexOf(id) >= 0 && order.indexOf(id) < 0) order.push(id);
    }
    for (const id of CONTENT_BLOCK_IDS) if (order.indexOf(id) < 0) order.push(id);
    content.blocks = {
      order,
      hidden: CONTENT_BLOCK_IDS.filter((id) => hidden.has(id)),
    };
    content.blockOrder = order.filter((id) => !hidden.has(id));
    return content;
  }

  function contentFieldAttr(content, field) {
    return content ? ` data-dmp-content-field="${esc(field)}"` : '';
  }

  function contentBlockAttr(content, block) {
    return content ? ` data-dmp-content-block="${esc(block)}"` : '';
  }

  function contentImageAlt(media, item) {
    return media.alt;
  }

  function contentImageStyle(media) {
    return ` style="object-position:${media.focusX}% ${media.focusY}%"`;
  }

  function contentImageTag(media, kind, item, crop) {
    const alt = contentImageAlt(media, kind === 'hero' ? null : item);
    return `<img class="dmp-content-img" src="${esc(media.src)}" alt="${esc(alt)}" data-dmp-content-image="${esc(kind)}"${crop ? ` data-dmp-crop="${esc(crop)}"` : ''} data-dmp-focus-x="${media.focusX}" data-dmp-focus-y="${media.focusY}" data-dmp-content-image-name="${esc(media.name || '')}"${contentImageStyle(media)}>`;
  }

  function contentImageFallback() {
    return '<span class="dmp-content-art__label dmp-content-art__fallback" data-dmp-content-image-fallback hidden>图片无法载入</span>';
  }

  function contentImagePlaceholder(kind, item) {
    const label = item ? '未添加图片：' + item.title : '未添加图片';
    return `<span class="dmp-content-art__label" aria-hidden="true">${esc(label)}</span>`;
  }

  let contentImageDelegated = false;
  function markContentImageError(img) {
    if (!img || !img.closest) return;
    const art = img.closest('[data-dmp-content-art]');
    if (!art) return;
    art.dataset.dmpImageState = 'error';
    art.setAttribute('role', 'img');
    art.setAttribute('aria-label', '图片无法载入');
    img.setAttribute('hidden', '');
    const fallback = art.querySelector('[data-dmp-content-image-fallback]');
    if (fallback) fallback.removeAttribute('hidden');
  }

  function ensureContentImageDelegation() {
    if (contentImageDelegated || typeof document === 'undefined') return;
    contentImageDelegated = true;
    document.addEventListener('error', (event) => {
      const target = event.target;
      if (target && target.matches && target.matches('img[data-dmp-content-image]')) markContentImageError(target);
    }, true);
  }

  const carouselItemsByEntry = new Map();
  const carouselCurrentByEntry = new Map();
  const carouselContentByEntry = new Map();
  let carouselDelegated = false;
  let carouselObserver = null;

  function carouselItemsFor(state) {
    const given = state && Array.isArray(state.carouselItems) ? state.carouselItems : null;
    if (!given || !given.length) return CAROUSEL_ITEMS;
    return given.map((raw, index) => {
      const at = index + 1;
      if (typeof raw === 'string') return { id: raw, num: String(at).padStart(2, '0'), title: raw, copy: '' };
      const id = String(raw && raw.id != null ? raw.id : 'item-' + at);
      return {
        id,
        num: raw && raw.num ? String(raw.num) : String(at).padStart(2, '0'),
        title: raw && raw.title ? String(raw.title) : id,
        copy: raw && raw.copy ? String(raw.copy) : '',
      };
    });
  }

  function carouselIndexOf(items, itemId) {
    const at = items.findIndex((item) => item.id === itemId);
    return at < 0 ? 0 : at;
  }

  function carouselSlideLabel(item, index, total) {
    return `第 ${index + 1} 张，共 ${total} 张：${item.title}`;
  }

  function carouselAria(items, currentId) {
    const index = carouselIndexOf(items, currentId);
    const item = items[index];
    if (items.length === 1) return `细节轮播：共 1 张：${item ? item.title : ''}。`;
    return `细节轮播：第 ${index + 1} 张，共 ${items.length} 张：${item ? item.title : ''}。左右方向键换项，Home / End 到首尾。`;
  }

  const CONTENT_CROPS = ['quiet', 'endurance', 'light'];

  function contentCropFor(index) {
    return index < CONTENT_CROPS.length ? CONTENT_CROPS[index] : 'detail-' + (index + 1);
  }

  function carouselArt(item, media, index) {
    if (!media || media.kind === 'default') {
      return `<div class="dmp-tile__art dmp-tile__art--${esc(item.id)} dmp-hp-art" aria-hidden="true">${headphoneArt(item.id)}</div>`;
    }
    const crop = contentCropFor(Number(index) || 0);
    const base = `dmp-tile__art dmp-tile__art--${esc(item.id)} dmp-content-art dmp-content-art--detail`;
    if (media.kind === 'none') {
      return `<div class="${base}" data-dmp-content-art="detail" data-dmp-image-state="empty" data-dmp-image-mode="crop" data-dmp-crop="${esc(crop)}" role="img" aria-label="${esc('未添加图片：' + item.title)}">${contentImagePlaceholder('detail', item)}</div>`;
    }
    return `<div class="${base}" data-dmp-content-art="detail" data-dmp-image-state="ready" data-dmp-image-mode="crop" data-dmp-crop="${esc(crop)}">${contentImageTag(media, 'detail', item, crop)}${contentImageFallback()}</div>`;
  }

  function carouselCoverArt(item, media, index) {
    if (!media || media.kind === 'default') {
      return `<div class="dmp-coverd__art dmp-coverd__art--${esc(item.id)}" aria-hidden="true">${headphoneArt(item.id)}</div>`;
    }
    const crop = contentCropFor(Number(index) || 0);
    const base = `dmp-coverd__art dmp-coverd__art--${esc(item.id)} dmp-content-art dmp-content-art--cover`;
    if (media.kind === 'none') {
      return `<div class="${base}" data-dmp-content-art="detail" data-dmp-image-state="empty" data-dmp-image-mode="crop" data-dmp-crop="${esc(crop)}" role="img" aria-label="${esc('未添加图片：' + item.title)}">${contentImagePlaceholder('detail', item)}</div>`;
    }
    return `<div class="${base}" data-dmp-content-art="detail" data-dmp-image-state="ready" data-dmp-image-mode="crop" data-dmp-crop="${esc(crop)}">${contentImageTag(media, 'detail', item, crop)}${contentImageFallback()}</div>`;
  }

  function carouselThumbArt(item, media, index) {
    if (!media || media.kind === 'default') {
      return `<span class="dmp-thumb__art dmp-thumb__art--${esc(item.id)}" aria-hidden="true">${headphoneArt(item.id)}</span>`;
    }
    const crop = contentCropFor(Number(index) || 0);
    const base = `dmp-thumb__art dmp-thumb__art--${esc(item.id)} dmp-content-art dmp-content-art--thumb`;
    if (media.kind === 'none') {
      return `<span class="${base}" data-dmp-content-art="detail" data-dmp-image-state="empty" data-dmp-image-mode="crop" data-dmp-crop="${esc(crop)}" aria-hidden="true">${contentImagePlaceholder('detail', item)}</span>`;
    }
    return `<span class="${base}" data-dmp-content-art="detail" data-dmp-image-state="ready" data-dmp-image-mode="crop" data-dmp-crop="${esc(crop)}" aria-hidden="true">${contentImageTag(media, 'detail', item, crop)}</span>`;
  }

  // Non-current slides stay in the DOM (hidden, aria-hidden) so every layout
  // still carries the same three stable item ids and the same title order.
  function carouselGhost(item) {
    return `<div class="dmp-carousel__ghost" data-dmp-carousel-item="${esc(item.id)}" data-dmp-item-id="${esc(item.id)}" hidden aria-hidden="true"><h3>${esc(item.title)}</h3></div>`;
  }

  function carouselRail(items, index) {
    if (items.length < 2) return '';
    return `<div class="dmp-carousel__rail">
      <button class="dmp-carousel__btn" type="button" data-dmp-carousel-prev aria-label="上一张"><span aria-hidden="true">←</span></button>
      <span class="dmp-carousel__count" data-dmp-carousel-count>${String(index + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}</span>
      <button class="dmp-carousel__btn" type="button" data-dmp-carousel-next aria-label="下一张"><span aria-hidden="true">→</span></button>
    </div>`;
  }

  function carouselDots(items, currentId) {
    if (items.length < 2) return '';
    return `<div class="dmp-cnums" role="group" aria-label="选择轮播页码">
      ${items.map((item, i) => `<button type="button" class="dmp-cdot" data-dmp-carousel-go="${esc(item.id)}" aria-pressed="${item.id === currentId}" aria-label="第 ${i + 1} 张：${esc(item.title)}">${String(i + 1).padStart(2, '0')}</button>`).join('')}
    </div>`;
  }

  function carouselPeekInner(items, currentId, media) {
    return `<div class="dmp-carousel__track" data-dmp-carousel-track>
        ${items.map((item, i) => `<article class="dmp-tile dmp-carousel__slide${item.id === currentId ? ' is-current' : ''}" data-dmp-carousel-item="${esc(item.id)}" data-dmp-item-id="${esc(item.id)}"${item.id === currentId ? ' aria-current="true"' : ''} aria-roledescription="slide" aria-label="${esc(carouselSlideLabel(item, i, items.length))}"${item.id === currentId ? '' : ` data-dmp-carousel-go="${esc(item.id)}"`}>
          <span class="dmp-tile__num">${esc(item.num)}</span>
          ${carouselArt(item, media, i)}
          <h3>${esc(item.title)}</h3><p>${esc(item.copy)}</p>
        </article>`).join('')}
      </div>
      ${carouselRail(items, carouselIndexOf(items, currentId))}${items.length > 1 ? `
      <p class="dmp-carousel__hint">当前图完整露出，右边是下一张。左右滑动或按方向键换项。</p>` : ''}`;
  }

  function carouselGridInner(items, currentId, media) {
    return `<div class="dmp-carousel__grid" role="group" aria-label="选择要查看的细节">
      ${items.map((item, i) => {
        const on = item.id === currentId;
        return `<article class="dmp-tile dmp-tile--grid${on ? ' is-current' : ''}" data-dmp-carousel-item="${esc(item.id)}" data-dmp-item-id="${esc(item.id)}"${on ? ' aria-current="true"' : ''}${items.length > 1 ? ` data-dmp-carousel-go="${esc(item.id)}"` : ''}>
          <div class="dmp-tile--grid__head"><span class="dmp-tile__num">${esc(item.num)}</span><span class="dmp-tile__marker">${on ? '✓ 当前' : '可切换'}</span></div>
          ${carouselArt(item, media, i)}
          <h3>${esc(item.title)}</h3><p>${esc(item.copy)}</p>
          ${items.length > 1 ? `<button class="dmp-tile__pick" type="button" data-dmp-carousel-go="${esc(item.id)}" aria-pressed="${on}">${on ? '当前展示' : '看这一张'}</button>` : ''}
        </article>`;
      }).join('')}
    </div>`;
  }

  function carouselFullInner(items, currentId, media) {
    const index = carouselIndexOf(items, currentId);
    const slides = items.map((item, i) => item.id === currentId
      ? `<article class="dmp-tile dmp-tile--full" data-dmp-carousel-item="${esc(item.id)}" data-dmp-item-id="${esc(item.id)}" aria-current="true" aria-roledescription="slide" aria-label="${esc(carouselSlideLabel(item, i, items.length))}">
          ${carouselArt(item, media, i)}
          <div class="dmp-full__copy"><span class="dmp-tile__num">${esc(item.num)} / ${String(items.length).padStart(2, '0')}</span><h3>${esc(item.title)}</h3><p>${esc(item.copy)}</p></div>
        </article>`
      : carouselGhost(item)).join('');
    return `${slides}
      ${carouselRail(items, index)}
      ${carouselDots(items, currentId)}`;
  }

  function carouselStackInner(items, currentId, media) {
    const index = carouselIndexOf(items, currentId);
    let backAt = 0;
    const layers = items.map((item, i) => {
      if (item.id === currentId) {
        return `<article class="dmp-tile dmp-stackitem dmp-stackitem--front" data-dmp-carousel-item="${esc(item.id)}" data-dmp-item-id="${esc(item.id)}" aria-current="true" aria-roledescription="slide" aria-label="${esc(carouselSlideLabel(item, i, items.length))}"${items.length > 1 ? ' data-dmp-carousel-next' : ''}>
          <span class="dmp-tile__num">${esc(item.num)} / ${String(items.length).padStart(2, '0')}</span>
          ${carouselArt(item, media, i)}
          <h3>${esc(item.title)}</h3><p>${esc(item.copy)}</p>
          ${items.length > 1 ? '<span class="dmp-stackitem__cue" aria-hidden="true">点前片，下一张接替 →</span>' : ''}
        </article>`;
      }
      backAt += 1;
      return `<div class="dmp-tile dmp-stackitem dmp-stackitem--back dmp-stackitem--back${backAt}" data-dmp-carousel-item="${esc(item.id)}" data-dmp-item-id="${esc(item.id)}" aria-hidden="true">
          <span class="dmp-tile__num">${esc(item.num)}</span>
          ${carouselArt(item, media, i)}
          <h3>${esc(item.title)}</h3><p>${esc(item.copy)}</p>
        </div>`;
    }).join('');
    return `<div class="dmp-stack">
        ${layers}
      </div>
      ${carouselRail(items, index)}`;
  }

  function carouselCoverInner(items, currentId, media) {
    const index = carouselIndexOf(items, currentId);
    const slides = items.map((item, i) => item.id === currentId
      ? `<figure class="dmp-coverd dmp-coverd--scene" data-dmp-carousel-item="${esc(item.id)}" data-dmp-item-id="${esc(item.id)}" aria-current="true" aria-roledescription="slide" aria-label="${esc(carouselSlideLabel(item, i, items.length))}">
          ${carouselCoverArt(item, media, i)}
          <figcaption class="dmp-coverd__copy">
            <span class="dmp-coverd__num">${esc(item.num)} / ${String(items.length).padStart(2, '0')}</span>
            <h3>${esc(item.title)}</h3>
            <p>${esc(item.copy)}</p>
          </figcaption>
        </figure>`
      : carouselGhost(item)).join('');
    return `${slides}
      ${carouselRail(items, index)}${items.length > 1 ? `
      <p class="dmp-carousel__hint">标题与说明叠在同一画面；对比不足时改为图下标题。</p>` : ''}`;
  }

  function carouselThumbsInner(items, currentId, media) {
    const index = carouselIndexOf(items, currentId);
    const item = items[index];
    const slides = items.map((it, i) => it.id === currentId
      ? `<article class="dmp-tile dmp-tile--hero" data-dmp-carousel-item="${esc(it.id)}" data-dmp-item-id="${esc(it.id)}" aria-current="true" aria-roledescription="slide" aria-label="${esc(carouselSlideLabel(it, i, items.length))}">
          <span class="dmp-tile__num">${esc(it.num)}</span>
          ${carouselArt(it, media, i)}
          <h3>${esc(it.title)}</h3><p>${esc(it.copy)}</p>
        </article>`
      : carouselGhost(it)).join('');
    return `${slides}${items.length > 1 ? `
      <div class="dmp-thumbs" role="group" aria-label="缩略图换项">
        ${items.map((it, i) => `<button type="button" class="dmp-thumb${it.id === currentId ? ' is-on' : ''}" data-dmp-carousel-go="${esc(it.id)}" aria-pressed="${it.id === currentId}" aria-label="${esc(carouselSlideLabel(it, i, items.length))}">
          ${carouselThumbArt(it, media, i)}
          <span class="dmp-thumb__num">${esc(it.num)}</span>
        </button>`).join('')}
      </div>` : ''}`;
  }

  const CAROUSEL_LAYOUTS = {
    peek: carouselPeekInner,
    grid: carouselGridInner,
    full: carouselFullInner,
    stack: carouselStackInner,
    cover: carouselCoverInner,
    thumbs: carouselThumbsInner,
  };

  function carouselLayoutOf(variant) {
    const id = String(variant || '');
    if (CAROUSEL_LAYOUTS[id]) return id;
    const token = id.split('+').find((part) => CAROUSEL_LAYOUTS[part]);
    return token || 'peek';
  }

  function carouselInnerMarkup(variant, items, currentId, media) {
    const layout = carouselLayoutOf(variant);
    return (CAROUSEL_LAYOUTS[layout] || carouselPeekInner)(items, currentId, media);
  }

  function carouselStateBody(variant, entryId, content) {
    const loading = content.loadState === 'loading';
    const error = content.loadState === 'error';
    const kind = error ? 'error' : loading ? 'loading' : 'empty';
    const title = error ? '细节加载失败' : loading ? '正在加载细节…' : '暂无细节内容';
    const text = error
      ? '没有显示替代样例。标题、价格和购买按钮仍可用；请检查网络后重试。'
      : loading
        ? '加载完成前不显示占位样例。'
        : '这里没有可展示的条目，也没有用内置示例填充。添加一条内容，或换回内置示例。';
    const label = error ? '细节加载失败' : loading ? '正在加载细节' : '暂无细节内容';
    return `<div class="dmp-carousel dmp-carousel--state dmp-carousel--${esc(variant)} dmp-stage__carousel" data-dmp-carousel data-dmp-carousel-state="${kind}" data-dmp-carousel-variant="${esc(variant)}" data-dmp-carousel-entry="${esc(entryId)}" data-dmp-carousel-current="" data-dmp-carousel-count="0" role="region" aria-label="${esc(label)}">
      <div class="dmp-carousel-state dmp-carousel-state--${kind}" data-dmp-carousel-state="${kind}"${kind === 'empty' ? ' data-dmp-carousel-empty="true"' : ''}${error ? ' data-dmp-load-state="error"' : ''} role="${error ? 'alert' : 'status'}"${loading ? ' aria-busy="true"' : ''}>
        ${loading ? '<span class="dmp-spinner" aria-hidden="true"></span>' : `<span class="dmp-carousel-state__mark" aria-hidden="true">${error ? '!' : '∅'}</span>`}
        <p class="dmp-carousel-state__title">${esc(title)}</p>
        <p class="dmp-carousel-state__text">${esc(text)}</p>
      </div>
      <p class="dmp-carousel__live" data-dmp-carousel-live role="status" aria-live="polite" aria-atomic="true"></p>
    </div>`;
  }

  function sceneCarouselBody(variant, entryId, state, content) {
    ensureCarouselDelegation();
    if (content && (content.loadState !== 'ready' || !content.carouselItems.length)) {
      carouselItemsByEntry.set(entryId, []);
      carouselContentByEntry.set(entryId, content);
      queueCarouselSync();
      return carouselStateBody(variant, entryId, content);
    }
    const items = content ? content.carouselItems : carouselItemsFor(state);
    const saved = carouselCurrentByEntry.get(entryId);
    const currentId = items.some((item) => item.id === saved) ? saved : (items[0] ? items[0].id : '');
    carouselItemsByEntry.set(entryId, items);
    carouselContentByEntry.set(entryId, content || null);
    if (currentId) carouselCurrentByEntry.set(entryId, currentId);
    queueCarouselSync();
    return `<div class="dmp-carousel dmp-carousel--${esc(variant)} dmp-stage__carousel" data-dmp-carousel data-dmp-carousel-variant="${esc(variant)}" data-dmp-carousel-entry="${esc(entryId)}" data-dmp-carousel-current="${esc(currentId)}" data-dmp-carousel-count="${items.length}" role="region" aria-roledescription="carousel" aria-label="${esc(carouselAria(items, currentId))}" tabindex="0">
      ${carouselInnerMarkup(variant, items, currentId, content ? content.image : null)}
      <p class="dmp-carousel__live" data-dmp-carousel-live role="status" aria-live="polite" aria-atomic="true"></p>
    </div>`;
  }

  function carouselStateOf(root) {
    const entryId = root.dataset.dmpCarouselEntry || '';
    const items = carouselItemsByEntry.get(entryId) || CAROUSEL_ITEMS;
    const currentId = root.dataset.dmpCarouselCurrent || (items[0] ? items[0].id : '');
    return { entryId, items, currentId, index: carouselIndexOf(items, currentId) };
  }

  function carouselAnnounce(root, text) {
    const live = root.querySelector('[data-dmp-carousel-live]');
    if (live) live.textContent = text;
  }

  function carouselUpdateChrome(root, items, currentId) {
    const index = carouselIndexOf(items, currentId);
    root.dataset.dmpCarouselCurrent = currentId;
    root.dataset.dmpCarouselCount = String(items.length);
    root.setAttribute('aria-label', carouselAria(items, currentId));
    const count = root.querySelector('[data-dmp-carousel-count]');
    if (count) count.textContent = `${String(index + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
    for (const node of root.querySelectorAll('[data-dmp-carousel-item]')) {
      const on = node.dataset.dmpCarouselItem === currentId;
      node.classList.toggle('is-current', on);
      if (on) node.setAttribute('aria-current', 'true');
      else node.removeAttribute('aria-current');
    }
    for (const node of root.querySelectorAll('.dmp-thumb')) {
      const on = node.dataset.dmpCarouselGo === currentId;
      node.classList.toggle('is-on', on);
      node.setAttribute('aria-pressed', String(on));
    }
    for (const node of root.querySelectorAll('.dmp-cdot')) {
      node.setAttribute('aria-pressed', String(node.dataset.dmpCarouselGo === currentId));
    }
    for (const node of root.querySelectorAll('.dmp-tile__pick')) {
      const on = node.dataset.dmpCarouselGo === currentId;
      node.setAttribute('aria-pressed', String(on));
      node.textContent = on ? '当前展示' : '看这一张';
    }
    for (const node of root.querySelectorAll('.dmp-tile__marker')) {
      const card = node.closest('[data-dmp-carousel-item]');
      node.textContent = card && card.dataset.dmpCarouselItem === currentId ? '✓ 当前' : '可切换';
    }
    // Peek: only a non-current slide is a click target, so the current
    // slide still lets a normal block click reach inspect in try mode.
    for (const node of root.querySelectorAll('.dmp-carousel__slide')) {
      const on = node.dataset.dmpCarouselItem === currentId;
      if (on) node.removeAttribute('data-dmp-carousel-go');
      else node.setAttribute('data-dmp-carousel-go', node.dataset.dmpCarouselItem);
    }
  }

  function carouselScrollToCurrent(root) {
    const track = root.querySelector('[data-dmp-carousel-track]');
    if (!track) return;
    const { items, currentId, index } = carouselStateOf(root);
    const target = track.querySelector(`[data-dmp-carousel-item="${CSS.escape(currentId)}"]`) || track.querySelectorAll('[data-dmp-carousel-item]')[index];
    if (!target) return;
    const delta = target.getBoundingClientRect().left - track.getBoundingClientRect().left;
    if (Math.abs(delta) < 1 && index === 0) return;
    if (Math.abs(delta) > 1) track.scrollLeft += delta;
  }

  function carouselCoverContrast(root) {
    if (!root.classList.contains('dmp-carousel--cover')) return;
    const style = getComputedStyle(root);
    const ink = parseHex(style.getPropertyValue('--dmp-ink').trim());
    const bg = parseHex(style.getPropertyValue('--dmp-bg').trim());
    const a = parseHex(style.getPropertyValue('--dmp-accent2').trim());
    const b = parseHex(style.getPropertyValue('--dmp-soft').trim());
    let ok = true;
    if (ink && bg && a && b) {
      ok = [a, b].every((art) => contrast(bg, mix(ink, art, 0.28)) >= 4.5);
    }
    root.dataset.dmpCoverContrast = ok ? 'overlay' : 'fallback';
  }

  function syncCarousel(root) {
    if (!root || !root.isConnected) return;
    carouselCoverContrast(root);
    carouselScrollToCurrent(root);
    // Inspect mode still lets the carousel be inspected *and* operated:
    // design-menu.js neutralizes every canvas control, so put the carousel's
    // own focusables back after that pass (they are the interactive sample).
    const view = root.closest('.dmp');
    if (view && view.dataset.dmpView === 'inspect') {
      if (root.tabIndex < 0 && root.hasAttribute('tabindex')) root.setAttribute('tabindex', '0');
      for (const el of root.querySelectorAll('button,[tabindex]')) {
        if (el === root) continue;
        if (el.getAttribute('tabindex') === '-1') el.removeAttribute('tabindex');
      }
    }
  }

  function syncAllCarousels() {
    for (const root of document.querySelectorAll('[data-dmp-carousel]')) syncCarousel(root);
  }

  let carouselSyncQueued = false;
  function queueCarouselSync() {
    if (carouselSyncQueued) return;
    carouselSyncQueued = true;
    queueMicrotask(() => {
      carouselSyncQueued = false;
      syncAllCarousels();
    });
  }

  function carouselFocusAnchor(node) {
    if (!node || !node.hasAttribute) return '';
    if (node.hasAttribute('data-dmp-carousel-prev')) return 'prev';
    if (node.hasAttribute('data-dmp-carousel-next')) return 'next';
    if (node.hasAttribute('data-dmp-carousel-go')) return 'go:' + node.getAttribute('data-dmp-carousel-go');
    return '';
  }

  function carouselSetCurrent(root, itemId, options) {
    const { entryId, items, currentId } = carouselStateOf(root);
    if (!items.length) return;
    const index = carouselIndexOf(items, itemId);
    const nextId = items[index].id;
    if (nextId === currentId) {
      if (options && options.boundary) carouselAnnounce(root, options.boundary);
      return;
    }
    const active = document.activeElement;
    const anchor = active && root.contains(active) ? carouselFocusAnchor(active) : '';
    carouselCurrentByEntry.set(entryId, nextId);
    // Repaint only this carousel; the surrounding scene state (task list,
    // bag, toast) is owned by design-menu.js and stays untouched.
    const content = carouselContentByEntry.get(entryId) || null;
    root.innerHTML = carouselInnerMarkup(root.dataset.dmpCarouselVariant || 'peek', items, nextId, content ? content.image : null) +
      '<p class="dmp-carousel__live" data-dmp-carousel-live role="status" aria-live="polite" aria-atomic="true"></p>';
    carouselUpdateChrome(root, items, nextId);
    carouselAnnounce(root, `第 ${index + 1} 张，共 ${items.length} 张：${items[index].title}`);
    carouselCoverContrast(root);
    carouselScrollToCurrent(root);
    let again = null;
    if (anchor === 'prev') again = root.querySelector('button[data-dmp-carousel-prev]') || root.querySelector('[data-dmp-carousel-prev]');
    else if (anchor === 'next') again = root.querySelector('button[data-dmp-carousel-next]') || root.querySelector('[data-dmp-carousel-next]');
    else if (anchor.indexOf('go:') === 0) {
      const id = anchor.slice(3);
      again = root.querySelector(`button[data-dmp-carousel-go="${CSS.escape(id)}"]`) || root.querySelector(`[data-dmp-carousel-go="${CSS.escape(id)}"]`);
    }
    if (again && (again.tabIndex >= 0 || again.hasAttribute('tabindex'))) again.focus({ preventScroll: true });
    else if (anchor || (active && root.contains(active)) || (options && options.focus)) root.focus({ preventScroll: true });
    queueCarouselSync();
  }

  function carouselKeyboardAction(root, key) {
    const { items, currentId, index } = carouselStateOf(root);
    if (key === 'ArrowLeft') return index > 0 ? { id: items[index - 1].id } : { boundary: '已经是第一张。' };
    if (key === 'ArrowRight') return index < items.length - 1 ? { id: items[index + 1].id } : { boundary: '已经是最后一张。' };
    if (key === 'Home') return index > 0 ? { id: items[0].id } : { boundary: '已经是第一张。' };
    if (key === 'End') return index < items.length - 1 ? { id: items[items.length - 1].id } : { boundary: '已经是最后一张。' };
    return null;
  }

  function onCarouselClick(event) {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const root = target.closest('[data-dmp-carousel]');
    if (!root) return;
    const control = target.closest('[data-dmp-carousel-prev],[data-dmp-carousel-next],[data-dmp-carousel-go]');
    if (!control) return;
    event.preventDefault();
    event.stopPropagation();
    const { items, index } = carouselStateOf(root);
    if (control.hasAttribute('data-dmp-carousel-prev')) {
      if (index <= 0) { carouselAnnounce(root, '已经是第一张。'); return; }
      carouselSetCurrent(root, items[index - 1].id);
      return;
    }
    if (control.hasAttribute('data-dmp-carousel-next')) {
      if (index >= items.length - 1) { carouselAnnounce(root, '已经是最后一张。'); return; }
      carouselSetCurrent(root, items[index + 1].id);
      return;
    }
    const id = control.getAttribute('data-dmp-carousel-go');
    if (id) carouselSetCurrent(root, id);
  }

  function onCarouselKeydown(event) {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const root = target.closest('[data-dmp-carousel]');
    if (!root) return;
    const action = carouselKeyboardAction(root, event.key);
    if (!action) return;
    event.preventDefault();
    event.stopPropagation();
    if (action.boundary) { carouselAnnounce(root, action.boundary); return; }
    carouselSetCurrent(root, action.id);
  }

  function onCarouselScroll(event) {
    const track = event.target instanceof Element ? event.target.closest('[data-dmp-carousel-track]') : null;
    if (!track) return;
    const root = track.closest('[data-dmp-carousel]');
    if (!root) return;
    const { entryId, items, currentId } = carouselStateOf(root);
    const slides = Array.from(track.querySelectorAll('[data-dmp-carousel-item]'));
    if (!slides.length) return;
    const origin = track.getBoundingClientRect().left;
    let at = 0;
    let best = Infinity;
    for (let i = 0; i < slides.length; i++) {
      const diff = Math.abs(slides[i].getBoundingClientRect().left - origin);
      if (diff < best) { best = diff; at = i; }
    }
    const nextId = slides[at].dataset.dmpCarouselItem;
    if (!nextId || nextId === currentId) return;
    carouselCurrentByEntry.set(entryId, nextId);
    carouselUpdateChrome(root, items, nextId);
    carouselAnnounce(root, `第 ${at + 1} 张，共 ${items.length} 张：${items[at].title}`);
  }

  function ensureCarouselDelegation() {
    if (carouselDelegated || typeof document === 'undefined') return;
    carouselDelegated = true;
    document.addEventListener('click', onCarouselClick, true);
    document.addEventListener('keydown', onCarouselKeydown, true);
    document.addEventListener('scroll', onCarouselScroll, true);
    if (typeof MutationObserver !== 'undefined') {
      carouselObserver = new MutationObserver((records) => {
        for (const record of records) {
          const target = record.target;
          if (record.type === 'attributes' && target instanceof Element && target.classList.contains('dmp')) {
            for (const root of target.querySelectorAll('[data-dmp-carousel]')) syncCarousel(root);
          }
        }
      });
      carouselObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'data-dmp-view'], subtree: true });
    }
  }

  // ── CP-01 · toast axes: semantics × display × action × repeat ─────────
  // The old six toast variants are aliases of these four axes (see
  // design-menu.components.json#toast.axes). Everything below reads the
  // shared variantMeta() axes, so DM2 and the Inspector agree.
  const TOAST_AXIS_DEFAULT = { semantics: 'success', display: 'standard', action: 'close', repeat: 'single' };
  // A dismissed toast is only memory until the next trigger: design-menu owns
  // state.sceneToast (a primitive), so a same-text re-render is suppressed and
  // a genuinely new trigger (different text, or an interaction we saw) revives it.
  const lastClosedToast = new Map();
  let toastDelegated = false;
  let pendingTaskUndo = null;   // { entryId, snapshot, focusTaskId }
  let lastTaskArray = null;     // live reference to state.sceneTasks after a connected render

  function toastAxisValues(variant) {
    const family = FAMILIES.get('toast');
    const meta = family ? sceneVariantMeta(family, variant) : null;
    const axes = (meta && meta.axes) || TOAST_AXIS_DEFAULT;
    return {
      semantics: axes.semantics === 'error' ? 'error' : 'success',
      display: axes.display === 'pill' || axes.display === 'stack' || axes.display === 'frosted' ? axes.display : 'standard',
      action: axes.action === 'none' || axes.action === 'undo' ? axes.action : 'close',
      repeat: axes.repeat === 'merged' ? 'merged' : 'single',
    };
  }

  function toastActionsMarkup(action, context) {
    if (action === 'none') return '';
    const undo = action === 'undo'
      ? `<button class="dmp-toast__undo" type="button" data-dmp-toast-undo${context && context.taskId ? ` data-dmp-task-id="${esc(context.taskId)}"` : ''}><span aria-hidden="true">↺</span>撤销</button>`
      : '';
    const close = `<button class="dmp-toast__close" type="button" data-dmp-toast-close aria-label="关闭消息"><span aria-hidden="true">×</span></button>`;
    return `<div class="dmp-toast__actions">${undo}${close}</div>`;
  }

  function sceneToastBody(text, variant, context) {
    context = context || {};
    const axes = toastAxisValues(variant);
    const error = axes.semantics === 'error';
    // Failure must never reuse the success sentence ("已成功"/"已加入…").
    const title = error ? (context.errorText || '操作未完成，请重试') : text;
    const meta = error ? (context.errorMeta || '没有保存任何改动 · 请重试') : (context.meta || '本地演示 · 刚刚');
    const count = Number(context.count) || 0;
    const merged = axes.repeat === 'merged' ? (count > 0 ? count : 3) : 0;
    const icon = error ? '!' : axes.action === 'undo' ? '↺' : '✓';
    const classes = `dmp-toast dmp-toast--${axes.semantics} dmp-toast--${axes.display === 'standard' ? 'standard' : axes.display} dmp-toast--action-${axes.action}${axes.repeat === 'merged' ? ' dmp-toast--merged' : ''}`;
    const sourceText = context.sourceText || text;
    const common = `data-dmp-toast data-dmp-toast-source="${esc(sourceText)}" data-dmp-toast-semantics="${axes.semantics}" data-dmp-toast-display="${axes.display}" data-dmp-toast-action="${axes.action}" data-dmp-toast-repeat="${axes.repeat}"${count > 0 ? ` data-dmp-toast-count="${count}"` : ''}`;
    const role = error ? 'alert' : 'status';
    const live = error ? 'assertive' : 'polite';
    const actions = toastActionsMarkup(axes.action, context);
    const iconMarkup = `<span class="dmp-toast__icon" aria-hidden="true">${icon}</span>`;
    const titleMarkup = `<span class="dmp-toast__title">${esc(title)}</span>`;
    const metaMarkup = `<span class="dmp-toast__meta">${esc(meta)}</span>`;
    const mergedMarkup = merged ? `<span class="dmp-toast__count" aria-label="已合并 ${merged} 次触发">×${merged}</span>` : '';

    if (axes.display === 'pill') {
      return `<div class="dmp-toastrow"><div class="${classes}" role="${role}" aria-live="${live}" ${common}>
        ${iconMarkup}${titleMarkup}${metaMarkup}${mergedMarkup}${actions}
        <span class="dmp-toast__line" aria-hidden="true"></span>
      </div></div>`;
    }
    if (axes.display === 'stack') {
      return `<div class="dmp-toaststack" role="group" aria-label="消息堆叠">
        <span class="dmp-toaststack__ghost dmp-toaststack__ghost--far" aria-hidden="true"></span>
        <span class="dmp-toaststack__ghost" aria-hidden="true"></span>
        <div class="${classes}" role="${role}" aria-live="${live}" ${common}>
          ${iconMarkup}<div class="dmp-toast__copy">${titleMarkup}${metaMarkup}</div>${mergedMarkup}${actions}
        </div>
      </div>`;
    }
    return `<div class="dmp-toastrow"><div class="${classes}" role="${role}" aria-live="${live}" ${common}>
      ${iconMarkup}<div class="dmp-toast__copy">${titleMarkup}${metaMarkup}</div>${mergedMarkup}${actions}
    </div></div>`;
  }

  function sceneBlock(entry, family, variant, body, options) {
    return block(entry, family, (entry.components || []).indexOf(family.id), variant, body, options);
  }

  function renderProductStage(entry, getVariant, options) {
    const root = document.createElement('section');
    root.className = 'dmp dmp--scene dmp--scene-product';
    root.dataset.dmpEntry = entry.id;
    root.dataset.dmpScene = 'product-stage';
    const themeEntry = sceneThemeEntry(entry, options);
    root.dataset.dmpTheme = themeEntry.id;
    applyTheme(root, themeEntry);
    const state = (options && options.sceneState) || {};
    const content = normalizeContent(state.content);
    const bag = Number(state.bag) || 0;
    if (state.bought) root.dataset.dmpBought = 'true';
    const buttonFamily = FAMILIES.get('button');
    const numberFamily = FAMILIES.get('number');
    const carouselFamily = FAMILIES.get('carousel');
    const toastFamily = FAMILIES.get('toast');
    const buyVariant = sceneVariant(buttonFamily, getVariant, 'hero.buy');
    const footerBuyVariant = sceneVariant(buttonFamily, getVariant, 'footer.buy');
    const priceVariant = sceneVariant(numberFamily, getVariant, 'hero.price');
    const carouselVariant = sceneVariant(carouselFamily, getVariant, 'below.carousel');
    const toastVariant = sceneVariant(toastFamily, getVariant, 'buy.toast');
    const priceBlock = numberFamily
      ? sceneBlock(entry, numberFamily, priceVariant, scenePriceBody(priceVariant, content), { slot: 'hero.price', className: 'dmp-scene-block--price', interactive: true })
      : '';
    const buyBlock = buttonFamily
      ? sceneBlock(entry, buttonFamily, buyVariant, sceneBuyButton(buyVariant, content), { slot: 'hero.buy', className: 'dmp-scene-block--buy', interactive: true })
      : '';
    const carouselBlock = carouselFamily
      ? sceneBlock(entry, carouselFamily, carouselVariant, sceneCarouselBody(carouselVariant, entry.id, state, content), { slot: 'below.carousel', className: 'dmp-scene-block--carousel', interactive: true, attrs: content ? 'data-dmp-content-block="carousel"' : '' })
      : '';
    const footerBuyBlock = buttonFamily
      ? sceneBlock(entry, buttonFamily, footerBuyVariant, sceneBuyButton(footerBuyVariant, content), { slot: 'footer.buy', className: 'dmp-scene-block--footer-buy', interactive: true })
      : '';
    if (!state.toast) lastClosedToast.delete(entry.id);
    const toastBlock = toastFamily && state.toast && lastClosedToast.get(entry.id) !== state.toast
      ? sceneBlock(entry, toastFamily, toastVariant, sceneToastBody(state.toast, toastVariant, {
        errorText: '支付未完成，请再试一次',
        errorMeta: '没有扣款 · 网络连接中断',
        count: bag,
      }), { slot: 'buy.toast', className: 'dmp-scene-block--toast', interactive: true })
      : '';
    if (!content) {
    root.innerHTML = `
      <header class="dmp-stage__top">
        <span class="dmp-stage__wordmark">Morrow</span>
        <span class="dmp-stage__nav" aria-hidden="true"><span>声音</span><span>设计</span><span>支持</span></span>
        <span class="dmp-stage__bag">购物袋 <span data-dmp-bag>${bag}</span></span>
      </header>
      <div class="dmp-stage__hero">
        ${sceneArt()}
        <p class="dmp-stage__kicker">${esc(PRODUCT.kicker)}</p>
        <p class="dmp-stage__title"><span>${esc(PRODUCT.title[0])}</span><span>${esc(PRODUCT.title[1])}</span></p>
        <p class="dmp-stage__lead">${esc(PRODUCT.lead)}</p>
        <div class="dmp-stage__buybar">${priceBlock}${buyBlock}</div>
        <p class="dmp-stage__trust">免费配送 · 30 天试听 · 两年保修</p>
      </div>
      <div class="dmp-stage__below">
        <div class="dmp-stage__belowhead"><p class="dmp-stage__kicker">MORROW ONE · 细节</p><h2 class="dmp-stage__heading">安静之间，还有这些细节。</h2></div>
        ${carouselBlock}
        <div class="dmp-stage__footercta"><p class="dmp-stage__heading">把安静，带回去。</p>${footerBuyBlock}</div>
      </div>
      ${toastBlock}`;
    root.setAttribute('aria-label', `WEB-01 × LAY-03 产品舞台：${PRODUCT.name} 的商品页场景。购买按钮与价格相邻；轮播位于下屏。`);
    ensureToastDelegation();
    return root;
    }

    // Content-active path: every field is user-controlled, and the four
    // stabilised content blocks (hero / details / carousel / footer) may be
    // hidden or re-ordered without moving any data-dmp-* slot or carousel hook.
    root.dataset.dmpContent = 'true';
    if (content.loadState === 'error' || content.loadState === 'loading') root.dataset.dmpLoadState = content.loadState;
    if (content.emptyData) root.dataset.dmpEmptyData = 'true';
    ensureContentImageDelegation();
    const top = `<header class="dmp-stage__top">
        <span class="dmp-stage__wordmark">Morrow</span>
        <span class="dmp-stage__nav" aria-hidden="true"><span>声音</span><span>设计</span><span>支持</span></span>
        <span class="dmp-stage__bag">购物袋 <span data-dmp-bag>${bag}</span></span>
      </header>`;
    const hero = `<div class="dmp-stage__hero" data-dmp-content-block="hero">
        ${sceneArt(content.image)}
        <p class="dmp-stage__kicker" data-dmp-content-field="kicker">${esc(content.kicker)}</p>
        <p class="dmp-stage__title"><span data-dmp-content-field="title1">${esc(content.title1)}</span><span data-dmp-content-field="title2">${esc(content.title2)}</span></p>
        <p class="dmp-stage__lead" data-dmp-content-field="lead">${esc(content.lead)}</p>
        <div class="dmp-stage__buybar">${priceBlock}${buyBlock}</div>
        <p class="dmp-stage__trust">免费配送 · 30 天试听 · 两年保修</p>
      </div>`;
    const details = `<div class="dmp-stage__belowhead" data-dmp-content-block="details"><p class="dmp-stage__kicker">MORROW ONE · 细节</p><h2 class="dmp-stage__heading">安静之间，还有这些细节。</h2></div>`;
    const footerCta = `<div class="dmp-stage__footercta" data-dmp-content-block="footer"><p class="dmp-stage__heading">把安静，带回去。</p>${footerBuyBlock}</div>`;
    const fragments = { hero, details, carousel: carouselBlock, footer: footerCta };
    const order = content.blockOrder.filter((id) => fragments[id]);
    if (order.indexOf('hero') <= 0) {
      // Default (or hero hidden/only) shape keeps the original below wrapper
      // so default content looks like the built-in page; hide-only still works.
      const rest = order.filter((id) => id !== 'hero');
      root.innerHTML = `${top}
      ${order.indexOf('hero') === 0 ? hero : ''}
      ${rest.length ? `<div class="dmp-stage__below">${rest.map((id) => fragments[id]).join('')}</div>` : ''}
      ${toastBlock}`;
    } else {
      root.innerHTML = `${top}
      <div class="dmp-stage__flow" data-dmp-content-flow>${order.map((id) => fragments[id]).join('')}</div>
      ${toastBlock}`;
    }
    root.setAttribute('aria-label', `WEB-01 × LAY-03 产品舞台：${content.name} 的商品页场景。购买按钮与价格相邻；轮播位于下屏。`);
    ensureToastDelegation();
    return root;
  }

  function taskGroupDom(tasks, group, state, sortAxes) {
    const groupTasks = tasks.filter((task) => task.group === group);
    if (!groupTasks.length) return '';
    const move = sortAxes && sortAxes.move ? sortAxes.move : 'grip';
    const appearance = sortAxes && sortAxes.appearance ? sortAxes.appearance : 'plain';
    const completion = sortAxes && sortAxes.completion ? sortAxes.completion : 'on';
    return `<div class="dmp-app-group">
      <div class="dmp-app-group__head"><h3>${esc(group)}</h3><span>${groupTasks.length}</span></div>
      <ul class="dmp-app-tasks" data-dmp-task-group="${esc(group)}" data-dmp-task-sort-move="${esc(move)}" data-dmp-task-sort-appearance="${esc(appearance)}" data-dmp-task-sort-completion="${esc(completion)}">
        ${groupTasks.map((task, index) => {
          const id = esc(task.id);
          const handle = move === 'number'
            ? `<span class="dmp-app-task__handle dmp-app-task__handle--num" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span>`
            : move === 'grip' ? '<span class="dmp-app-task__handle" aria-hidden="true">⠿</span>' : '';
          const check = completion === 'off' ? '' : `<button class="dmp-app-task__check" type="button" data-dmp-task-toggle="${id}" aria-pressed="${task.done}" aria-label="${task.done ? '标记为未完成' : '标记为完成'}：${esc(task.text)}"><span aria-hidden="true">${task.done ? '✓' : ''}</span></button>`;
          return `<li class="dmp-app-task${task.done ? ' is-done' : ''}${appearance === 'card' ? ' dmp-app-task--card' : ''}" data-dmp-task-id="${id}">
            ${handle}
            ${check}
            <span class="dmp-app-task__text">${esc(task.text)}</span>
            <span class="dmp-app-task__moves">
              <button type="button" data-dmp-task-move="up" data-dmp-task-target="${id}" aria-label="上移：${esc(task.text)}">↑</button>
              <button type="button" data-dmp-task-move="down" data-dmp-task-target="${id}" aria-label="下移：${esc(task.text)}">↓</button>
            </span>
            <button class="dmp-app-task__menu" type="button" data-dmp-task-menu="${id}" aria-label="打开任务菜单：${esc(task.text)}">⋯</button>
          </li>`;
        }).join('')}
      </ul>
    </div>`;
  }

  function renderTaskList(entry, getVariant, options) {
    const root = document.createElement('section');
    root.className = 'dmp dmp--scene dmp--scene-app';
    root.dataset.dmpEntry = entry.id;
    root.dataset.dmpScene = 'task-list';
    applyTheme(root, entry);
    const state = (options && options.sceneState) || {};
    const tasks = Array.isArray(state.tasks) ? state.tasks : DEFAULT_TASKS;
    const undone = tasks.filter((task) => !task.done).length;
    const fieldFamily = FAMILIES.get('field');
    const sortFamily = FAMILIES.get('sortable');
    const popoverFamily = FAMILIES.get('popover');
    const toastFamily = FAMILIES.get('toast');
    const fieldVariant = sceneVariant(fieldFamily, getVariant, 'today.add');
    const sortVariant = sceneVariant(sortFamily, getVariant, 'today.list');
    const sortMeta = sceneVariantMeta(sortFamily, sortVariant);
    const sortAxes = (sortMeta && sortMeta.axes) || { move: 'grip', appearance: 'plain', completion: 'on' };
    const popoverVariant = sceneVariant(popoverFamily, getVariant, 'task.menu');
    const toastVariant = sceneVariant(toastFamily, getVariant, 'add.toast');
    const fieldMeta = sceneVariantMeta(fieldFamily, fieldVariant);
    const fieldAxes = (fieldMeta && fieldMeta.axes) || { control: fieldVariant || 'boxed', state: 'empty' };
    const fieldControl = fieldAxes.control || 'boxed';
    const fieldState = fieldAxes.state || 'empty';
    const draftValue = state.draft || '';
    const fieldValue = draftValue || (fieldState === 'typing' ? '给妈妈打个电话' : fieldState === 'error' ? '预约周末的展览' : fieldState === 'disabled' ? '周末预约展览' : '');
    const fieldDisabled = fieldState === 'disabled' ? ' disabled' : '';
    const fieldInvalid = fieldState === 'error' ? ' aria-invalid="true" aria-describedby="dmp-app-add-error"' : '';
    const fieldInput = fieldControl === 'area'
      ? `<textarea class="dmp-app-add__input dmp-app-add__textarea" id="dmp-app-task-input" data-dmp-task-input name="task" rows="2" autocomplete="off" placeholder="写下一件小事…"${fieldDisabled}${fieldInvalid}>${esc(fieldValue)}</textarea>`
      : `<input class="dmp-app-add__input" id="dmp-app-task-input" data-dmp-task-input name="task" type="text" autocomplete="off" placeholder="写下一件小事…" value="${esc(fieldValue)}"${fieldDisabled}${fieldInvalid}>`;
    const fieldBody = `<form class="dmp-app-add dmp-app-add--${esc(fieldControl)} dmp-app-add--state-${esc(fieldState)}" data-dmp-task-form data-dmp-field-control="${esc(fieldControl)}" data-dmp-field-state="${esc(fieldState)}">
      <label class="dmp-app-add__label" for="dmp-app-task-input">添加一件小事</label>
      <div class="dmp-app-add__row">
        ${fieldControl === 'search' ? '<span class="dmp-app-add__leading" aria-hidden="true">⌕</span>' : ''}
        ${fieldInput}
        <button class="dmp-app-add__submit" type="submit" data-dmp-action="add-task"${fieldDisabled}>添加</button>
      </div>
      ${fieldState === 'error' ? '<p class="dmp-app-add__error" id="dmp-app-add-error" role="alert">先写下一件小事，再点添加。</p>' : ''}
      ${fieldState === 'disabled' ? '<p class="dmp-app-add__hint">这一项暂时禁用，任务与输入值仍保留。</p>' : ''}
    </form>`;
    const sortableBody = `<div class="dmp-app-board">
      <div class="dmp-app-board__summary"><span class="dmp-app-board__left"><strong data-dmp-app-count>${undone}</strong> 件未完成</span></div>
      ${taskGroupDom(tasks, '今天', state, sortAxes)}
      ${taskGroupDom(tasks, '稍后', state, sortAxes)}
      <p class="dmp-app-board__empty" data-dmp-app-empty${tasks.length ? ' hidden' : ''}>今天空了。去喝杯水，也很好。</p>
      <p class="dmp-app-live" role="status" aria-live="polite" data-dmp-task-live></p>
    </div>`;
    const menuTask = state.openMenu ? tasks.find((task) => task.id === state.openMenu) : null;
    const popoverBody = `<div class="dmp-app-pop" role="group" aria-label="任务操作：${esc(menuTask ? menuTask.text : '任务')}">
      <span class="dmp-app-pop__title">安排「${esc(menuTask ? menuTask.text : '这件小事')}」</span>
      <button type="button" data-dmp-task-action="today">放到今天 <span>1</span></button>
      <button type="button" data-dmp-task-action="later">移到稍后 <span>2</span></button>
      <button type="button" data-dmp-task-menu-move="up" data-dmp-task-menu-id="${esc(menuTask ? menuTask.id : '')}">上移 <span aria-hidden="true">↑</span></button>
      <button type="button" data-dmp-task-menu-move="down" data-dmp-task-menu-id="${esc(menuTask ? menuTask.id : '')}">下移 <span aria-hidden="true">↓</span></button>
      <button type="button" data-dmp-task-action="delete">删除任务 <span>⌫</span></button>
      <button type="button" data-dmp-task-action="close" class="dmp-app-pop__close">收起菜单</button>
    </div>`;
    if (!state.toast) lastClosedToast.delete(entry.id);
    const toastBody = sceneToastBody(state.toast || '已添加一件小事', toastVariant, {
      errorText: '没有保存成功，请再试一次',
      errorMeta: '任务没有改动 · 请重试',
      count: 0,
    });
    const sortableBlock = sortFamily
      ? sceneBlock(entry, sortFamily, sortVariant, sortableBody, { slot: 'today.list', className: 'dmp-app-block dmp-app-block--list', interactive: true })
      : '';
    const fieldBlock = fieldFamily
      ? sceneBlock(entry, fieldFamily, fieldVariant, fieldBody, { slot: 'today.add', className: 'dmp-app-block dmp-app-block--field', interactive: true })
      : '';
    const popoverBlock = state.openMenu && popoverFamily
      ? sceneBlock(entry, popoverFamily, popoverVariant, popoverBody, {
        slot: 'task.menu',
        className: 'dmp-app-block dmp-app-block--menu',
        interactive: true,
        attrs: `data-dmp-task-menu-layer data-dmp-task-menu-for="${esc(state.openMenu)}"`,
      })
      : '';
    const toastBlock = state.toast && toastFamily && lastClosedToast.get(entry.id) !== state.toast
      ? sceneBlock(entry, toastFamily, toastVariant, toastBody, { slot: 'add.toast', className: 'dmp-app-block dmp-app-block--toast', interactive: true })
      : '';
    root.innerHTML = `
      <header class="dmp-app-top">
        <div><p class="dmp-app-top__date">12 月 26 日 · 周六</p><h2 class="dmp-app-top__title">今天</h2></div>
        <span class="dmp-app-top__star" aria-hidden="true">★</span>
      </header>
      <p class="dmp-app-sub">把今天过成想要的样子。</p>
      ${sortableBlock}
      ${fieldBlock}
      ${toastBlock}
      <nav class="dmp-app-nav" aria-hidden="true"><span class="is-on">今天</span><span>计划</span><span>全部</span><span>我的</span></nav>
      ${popoverBlock}`;
    root.setAttribute('aria-label', `APP-01 任务清单：今天有 ${undone} 件未完成。可勾选、移动、添加任务并打开行菜单。`);
    ensureToastDelegation();
    ensureTaskMenuDelegation();
    queueMicrotask(() => syncTaskRowSeparators(root));
    const keepTasks = root.querySelector('[data-dmp-slot="today.list"]');
    queueMicrotask(() => {
      if (keepTasks && keepTasks.isConnected) lastTaskArray = tasks;
    });
    if (popoverBlock) {
      queueMicrotask(() => {
        layoutTaskMenu(root);
        wireTaskMenuDialog(root.closest('dialog'));
      });
    }
    return root;
  }

  // ── CP-01 toast actions · real close button + task undo ───────────────
  // design-menu.js owns state.sceneTasks/sceneToast. We never touch that
  // closure; undo restores the live tasks array by reference (the object it
  // hands to renderPreview) and repaints only the task groups.
  function toastSourceText(block) {
    const source = block && block.querySelector('[data-dmp-toast-source]');
    if (source) return source.getAttribute('data-dmp-toast-source') || '';
    const title = block && block.querySelector('.dmp-toast__title');
    return title ? title.textContent : '';
  }

  function dismissToastBlock(block) {
    if (!block) return;
    const root = block.closest('.dmp');
    if (root && root.dataset.dmpEntry) lastClosedToast.set(root.dataset.dmpEntry, toastSourceText(block));
    block.hidden = true;
    block.setAttribute('data-dmp-toast-dismissed', 'true');
  }

  function rememberTaskUndo(root, target) {
    if (!root || root.dataset.dmpView === 'inspect' || !Array.isArray(lastTaskArray)) return;
    let focusTaskId = null;
    const layer = target && target.closest ? target.closest('[data-dmp-task-menu-layer]') : null;
    if (layer) focusTaskId = layer.getAttribute('data-dmp-task-menu-for');
    else if (target && target.closest) {
      const row = target.closest('[data-dmp-task-id]');
      if (row) focusTaskId = row.dataset.dmpTaskId;
    }
    pendingTaskUndo = {
      entryId: root.dataset.dmpEntry,
      snapshot: lastTaskArray.map((task) => ({ id: task.id, text: task.text, group: task.group, done: !!task.done })),
      focusTaskId,
    };
  }

  function applyTaskUndo(root) {
    if (!pendingTaskUndo || !root || pendingTaskUndo.entryId !== root.dataset.dmpEntry) return false;
    if (!Array.isArray(lastTaskArray)) return false;
    lastTaskArray.splice(0, lastTaskArray.length, ...pendingTaskUndo.snapshot.map((task) => ({ ...task })));
    const board = root.querySelector('.dmp-app-board');
    if (!board) return false;
    const firstGroup = board.querySelector('.dmp-app-tasks');
    const sortAxes = firstGroup ? {
      move: firstGroup.dataset.dmpTaskSortMove,
      appearance: firstGroup.dataset.dmpTaskSortAppearance,
      completion: firstGroup.dataset.dmpTaskSortCompletion,
    } : { move: 'grip', appearance: 'plain', completion: 'on' };
    for (const group of Array.from(board.querySelectorAll('.dmp-app-group'))) group.remove();
    const holder = document.createElement('div');
    holder.innerHTML = taskGroupDom(lastTaskArray, '今天', null, sortAxes) + taskGroupDom(lastTaskArray, '稍后', null, sortAxes);
    const empty = board.querySelector('[data-dmp-app-empty]');
    for (const node of Array.from(holder.children)) board.insertBefore(node, empty);
    const undone = lastTaskArray.filter((task) => !task.done).length;
    const count = board.querySelector('[data-dmp-app-count]');
    if (count) count.textContent = String(undone);
    if (empty) empty.hidden = lastTaskArray.length > 0;
    const live = board.querySelector('[data-dmp-task-live]');
    if (live) live.textContent = '已撤销：任务回到原来的分组和位置。';
    const focusId = pendingTaskUndo.focusTaskId;
    const row = focusId ? board.querySelector(`[data-dmp-task-id="${CSS.escape(focusId)}"]`) : null;
    const focusEl = (row && (row.querySelector('[data-dmp-task-toggle]') || row.querySelector('[data-dmp-task-menu]')))
      || board.querySelector('[data-dmp-task-input]');
    if (focusEl) focusEl.focus({ preventScroll: true });
    return true;
  }

  function onToastDelegatedClick(event) {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const closeBtn = target.closest('[data-dmp-toast-close]');
    const undoBtn = target.closest('[data-dmp-toast-undo]');
    if (closeBtn || undoBtn) {
      const block = target.closest('.dmp-block');
      if (!block) return;
      event.preventDefault();
      event.stopPropagation();
      const root = block.closest('.dmp');
      if (closeBtn) { dismissToastBlock(block); return; }
      if (root && root.classList.contains('dmp--scene-app')) {
        if (applyTaskUndo(root)) {
          dismissToastBlock(block);
          pendingTaskUndo = null;
        } else {
          const live = root.querySelector('[data-dmp-task-live]');
          if (live) live.textContent = '这条消息没有可撤销的操作。';
        }
        return;
      }
      // Purchase undo needs design-menu's bag arithmetic (state.sceneBag is a
      // number, not a shared reference). Emit the hook and mark the pending state.
      block.setAttribute('data-dmp-toast-undo-state', 'awaiting-scene-hook');
      const toastMeta = block.querySelector('.dmp-toast__meta');
      if (toastMeta) toastMeta.textContent = '撤销入口 · 等待购物袋状态 hook';
      try {
        document.dispatchEvent(new CustomEvent('dmp:toast-undo', {
          detail: { entryId: root ? root.dataset.dmpEntry : null, scene: 'product', kind: 'purchase' },
        }));
      } catch (e) { /* CustomEvent unavailable: the visible state still explains */ }
      return;
    }
    const root = target.closest('.dmp--scene-app');
    if (root && root.dataset.dmpView !== 'inspect') {
      const mutate = target.closest('[data-dmp-task-toggle], [data-dmp-task-move], [data-dmp-task-action="today"], [data-dmp-task-action="later"], [data-dmp-task-action="delete"], [data-dmp-action="add-task"]');
      if (mutate) {
        rememberTaskUndo(root, target);
        lastClosedToast.delete(root.dataset.dmpEntry);
      }
    }
    const product = target.closest('.dmp--scene-product');
    if (product && product.dataset.dmpView !== 'inspect' && target.closest('[data-dmp-action="buy"]')) {
      lastClosedToast.delete(product.dataset.dmpEntry);
    }
  }

  function onToastDelegatedSubmit(event) {
    const form = event.target instanceof Element ? event.target.closest('[data-dmp-task-form]') : null;
    if (!form) return;
    const root = form.closest('.dmp--scene-app');
    if (!root || root.dataset.dmpView === 'inspect') return;
    rememberTaskUndo(root, form);
    lastClosedToast.delete(root.dataset.dmpEntry);
  }

  function ensureToastDelegation() {
    if (toastDelegated || typeof document === 'undefined') return;
    toastDelegated = true;
    document.addEventListener('click', onToastDelegatedClick, true);
    document.addEventListener('submit', onToastDelegatedSubmit, true);
  }

  // ── APP-01 · task menu: anchored popover over the fixed mobile sheetbar ──
  let taskMenuDelegated = false;
  let taskMenuLayoutFrame = 0;
  const TASK_MENU_BOUND_DIALOGS = new WeakSet();

  function scheduleTaskMenuLayout() {
    if (taskMenuLayoutFrame) return;
    taskMenuLayoutFrame = requestAnimationFrame(() => {
      taskMenuLayoutFrame = 0;
      for (const layer of document.querySelectorAll('[data-dmp-task-menu-layer]')) {
        const root = layer.closest('.dmp--scene-app');
        if (root) layoutTaskMenu(root);
      }
    });
  }

  let taskSeparatorFrame = 0;

  function syncTaskRowSeparators(root) {
    for (const row of root.querySelectorAll('.dmp-app-task')) {
      const text = row.querySelector('.dmp-app-task__text');
      if (!text) continue;
      let rule = row.querySelector(':scope > .dmp-app-task__rule');
      if (!rule) {
        rule = document.createElement('span');
        rule.className = 'dmp-app-task__rule';
        rule.setAttribute('aria-hidden', 'true');
        row.appendChild(rule);
      }
      rule.style.left = Math.round(text.offsetLeft) + 'px';
    }
  }

  function scheduleTaskRowSeparators() {
    if (taskSeparatorFrame) return;
    taskSeparatorFrame = requestAnimationFrame(() => {
      taskSeparatorFrame = 0;
      for (const root of document.querySelectorAll('#dm-studio-preview .dmp--scene-app')) syncTaskRowSeparators(root);
    });
  }

  function onTaskMenuMoveClick(event) {
    const btn = event.target instanceof Element ? event.target.closest('[data-dmp-task-menu-move]') : null;
    if (!btn) return;
    event.preventDefault();
    event.stopPropagation();
    const root = btn.closest('.dmp--scene-app');
    const id = btn.getAttribute('data-dmp-task-menu-id') || '';
    const direction = btn.getAttribute('data-dmp-task-menu-move') || '';
    if (!root || !id || !direction) return;
    // The row menu has no handle on design-menu's closure: reuse the real
    // move button, which already owns state, announcement and focus policy.
    const move = root.querySelector(`[data-dmp-task-move="${CSS.escape(direction)}"][data-dmp-task-target="${CSS.escape(id)}"]`);
    if (move) move.click();
    requestAnimationFrame(() => {
      // A boundary no-op leaves the menu open; keep focus on the menu item.
      if (document.querySelector('#dm-studio-preview [data-dmp-task-menu-layer]')) return;
      const trigger = document.querySelector(`#dm-studio-preview [data-dmp-task-menu="${CSS.escape(id)}"]`);
      if (trigger) trigger.focus({ preventScroll: true });
    });
  }

  function ensureTaskMenuDelegation() {
    if (taskMenuDelegated || typeof window === 'undefined') return;
    taskMenuDelegated = true;
    window.addEventListener('resize', () => { scheduleTaskMenuLayout(); scheduleTaskRowSeparators(); });
    document.addEventListener('scroll', scheduleTaskMenuLayout, true);
    document.addEventListener('click', onTaskMenuMoveClick, true);
    if (typeof MutationObserver !== 'undefined') {
      const observer = new MutationObserver((records) => {
        for (const record of records) {
          if (record.type !== 'attributes' || record.attributeName !== 'data-dmp-view') continue;
          const target = record.target;
          if (!(target instanceof Element) || target.getAttribute('data-dmp-view') !== 'inspect') continue;
          for (const layer of target.querySelectorAll('[data-dmp-task-menu-layer]')) {
            const close = layer.querySelector('[data-dmp-task-action="close"]');
            if (close) close.click();
          }
        }
      });
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-dmp-view'], subtree: true });
    }
  }

  function taskMenuTriggerOf(root, layer) {
    const id = layer.getAttribute('data-dmp-task-menu-for') || '';
    if (!id) return null;
    return root.querySelector(`[data-dmp-task-menu="${CSS.escape(id)}"]`);
  }

  function layoutTaskMenu(root) {
    const layer = root.querySelector('[data-dmp-task-menu-layer]');
    if (!layer || !layer.isConnected) return;
    const trigger = taskMenuTriggerOf(root, layer);
    if (!trigger) return;
    const tr = trigger.getBoundingClientRect();
    if (!tr.width || !tr.height) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const viewport = root.closest('.dm-studio__viewport');
    const vr = viewport ? viewport.getBoundingClientRect() : { top: 0, bottom: vh };
    const topLimit = Math.max(vr.top, 0);
    let bottomLimit = Math.min(vr.bottom, vh);
    const shell = root.closest('.dm-studio__shell');
    const bar = shell ? shell.querySelector('.dm-sheetbar') : null;
    if (bar) {
      const br = bar.getBoundingClientRect();
      if (br.height > 0 && br.top < bottomLimit) bottomLimit = Math.min(bottomLimit, br.top);
    }
    const gap = 8;

    layer.style.left = '0px';
    layer.style.top = '0px';
    layer.style.maxHeight = '';
    layer.style.overflowY = '';
    layer.style.width = '';
    layer.dataset.dmpTaskPopover = 'down';
    const box = layer.getBoundingClientRect();
    const width = Math.min(box.width || 320, vw - gap * 2);
    const height = box.height;

    let mode = 'down';
    let top = tr.bottom + gap;
    if (bottomLimit - tr.bottom - gap < height) {
      if (tr.top - topLimit - gap >= height) {
        mode = 'up';
        top = tr.top - height - gap;
      } else {
        mode = 'sheet';
      }
    }
    let left = tr.right - width;
    left = Math.max(gap, Math.min(vw - width - gap, left));
    layer.dataset.dmpTaskPopover = mode;
    layer.style.left = Math.round(left) + 'px';
    layer.style.width = Math.round(width) + 'px';
    if (mode === 'sheet') {
      layer.style.top = Math.round(topLimit + gap) + 'px';
      layer.style.maxHeight = Math.round(bottomLimit - topLimit - gap * 2) + 'px';
      layer.style.overflowY = 'auto';
      layer.style.width = Math.round(vw - gap * 2) + 'px';
      layer.style.left = Math.round(gap) + 'px';
    } else {
      layer.style.top = Math.round(top) + 'px';
    }
  }

  function wireTaskMenuDialog(dialog) {
    if (!dialog || TASK_MENU_BOUND_DIALOGS.has(dialog)) return;
    TASK_MENU_BOUND_DIALOGS.add(dialog);
    // Capture so the first Esc only dismisses the row menu (through the
    // existing close action) and the next Esc closes the Studio.
    dialog.addEventListener('cancel', (event) => {
      const layer = dialog.querySelector('#dm-studio-preview [data-dmp-task-menu-layer]');
      if (!layer) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      const close = layer.querySelector('[data-dmp-task-action="close"]');
      if (close) close.click();
    }, true);
  }

  function renderSplitStage(entry, getVariant, options) {
    const root = document.createElement('section');
    root.className = 'dmp dmp--scene dmp--scene-split';
    root.dataset.dmpEntry = entry.id;
    root.dataset.dmpScene = 'split-stage';
    const themeEntry = sceneThemeEntry(entry, options);
    root.dataset.dmpTheme = themeEntry.id;
    applyTheme(root, themeEntry);
    const state = (options && options.sceneState) || {};
    const content = normalizeContent(state.content);
    const buttonFamily = FAMILIES.get('button');
    const buyVariant = sceneVariant(buttonFamily, getVariant, 'split.buy');
    const buttonBlock = buttonFamily
      ? sceneBlock(entry, buttonFamily, buyVariant, sceneBuyButton(buyVariant, content), { slot: 'split.buy', className: 'dmp-scene-block--split-buy', interactive: true })
      : '';
    if (!content) {
    root.innerHTML = `
      <div class="dmp-split">
        <div class="dmp-split__copy">
          <p class="dmp-stage__kicker">${esc(PRODUCT.kicker)}</p>
          <p class="dmp-split__title"><span>${esc(PRODUCT.title[0])}</span><span>${esc(PRODUCT.title[1])}</span></p>
          <p class="dmp-split__lead">${esc(PRODUCT.lead)}</p>
          <p class="dmp-split__price">${esc(PRODUCT.price)} <span>含税</span></p>
          ${buttonBlock}
          <p class="dmp-split__trust">免费配送 · 30 天试听 · 两年保修</p>
        </div>
        <div class="dmp-split__art">${sceneArt()}</div>
      </div>
      <p class="dmp-split__note">同一份产品数据，平移到左右分栏。锁定配色与字体，只换骨架。</p>`;
    root.setAttribute('aria-label', `LAY-02 左文右物：复用 ${PRODUCT.name} 的同一份商品数据与购买按钮。`);
    return root;
    }

    root.dataset.dmpContent = 'true';
    if (content.loadState === 'error' || content.loadState === 'loading') root.dataset.dmpLoadState = content.loadState;
    if (content.emptyData) root.dataset.dmpEmptyData = 'true';
    ensureContentImageDelegation();
    const hero = `<div class="dmp-split" data-dmp-content-block="hero">
        <div class="dmp-split__copy">
          <p class="dmp-stage__kicker" data-dmp-content-field="kicker">${esc(content.kicker)}</p>
          <p class="dmp-split__title"><span data-dmp-content-field="title1">${esc(content.title1)}</span><span data-dmp-content-field="title2">${esc(content.title2)}</span></p>
          <p class="dmp-split__lead" data-dmp-content-field="lead">${esc(content.lead)}</p>
          <p class="dmp-split__price" data-dmp-content-field="price">${esc(content.price)} <span>含税</span></p>
          ${buttonBlock}
          <p class="dmp-split__trust">免费配送 · 30 天试听 · 两年保修</p>
        </div>
        <div class="dmp-split__art">${sceneArt(content.image)}</div>
      </div>`;
    const note = `<p class="dmp-split__note" data-dmp-content-block="footer">同一份产品数据，平移到左右分栏。锁定配色与字体，只换骨架。</p>`;
    const fragments = { hero, footer: note };
    root.innerHTML = content.blockOrder.filter((id) => fragments[id]).map((id) => fragments[id]).join('\n');
    root.setAttribute('aria-label', `LAY-02 左文右物：复用 ${content.name} 的同一份商品数据与购买按钮。`);
    return root;
  }

  // ── WEB-03 · dark workbench over the same task state as APP-01 ───────
  let workbenchSeq = 0;
  let workbenchDelegated = false;
  const WORKBENCH_BOUND_DIALOGS = new WeakSet();
  const workbenchViewHistory = new WeakMap();

  function workbenchStatus(task) {
    if (task && task.done) return { key: 'done', label: '已完成' };
    if (task && task.group === '稍后') return { key: 'later', label: '待开始' };
    return { key: 'doing', label: '进行中' };
  }
  function workbenchDate(task) {
    return task && task.group === '稍后' ? '12 月 28 日' : '12 月 26 日';
  }
  function workbenchSearchText(task) {
    const status = workbenchStatus(task);
    return [task.text, task.group, status.label, workbenchDate(task)].join(' ').toLowerCase();
  }

  function workbenchRootOf(target) {
    if (!(target instanceof Element)) return null;
    const root = target.closest('.dmp--scene-workbench');
    if (!root) return null;
    const dialog = root.closest('dialog');
    return dialog && dialog.open ? root : null;
  }

  // ── CP-02 · command session: query / active result / focus ─────────────
  // design-menu.js re-renders a block by replacing its DOM (patchStudioBlock),
  // and inspect mode re-renders the whole scene. The panel's live operation
  // state lives in the DOM, so keep a tiny per-entry memory to restore it
  // after those re-renders (change of placement, enter/leave inspect).
  const workbenchSessions = new Map();

  function workbenchSession(root) {
    const id = root && root.dataset.dmpEntry;
    if (!id) return null;
    let session = workbenchSessions.get(id);
    if (!session) {
      session = { open: false, query: '', activeId: null, focus: null };
      workbenchSessions.set(id, session);
    }
    return session;
  }

  function captureWorkbenchSession(root) {
    const session = workbenchSession(root);
    if (!session) return;
    const palette = root.querySelector('[data-dmp-wb-palette]');
    const query = root.querySelector('[data-dmp-wb-query]');
    const active = root.querySelector('[data-dmp-wb-result][aria-selected="true"]');
    session.open = !!(palette && !palette.hidden);
    session.query = query ? query.value : '';
    session.activeId = active ? active.dataset.dmpTaskId : null;
    const a = document.activeElement;
    session.focus = a && root.contains(a)
      ? (a.matches('[data-dmp-wb-query]') ? 'query' : a.matches('[data-dmp-wb-close]') ? 'close' : a.matches('[data-dmp-wb-clear]') ? 'clear' : a.matches('[data-dmp-wb-result]') ? 'result' : 'other')
      : null;
  }

  function updateWorkbenchPreview(root, item) {
    const title = root.querySelector('[data-dmp-wb-previewtitle]');
    const meta = root.querySelector('[data-dmp-wb-previewmeta]');
    if (!title || !meta) return;
    if (!item) { title.textContent = '没有匹配的任务'; meta.textContent = '换个关键词，或清除筛选。'; return; }
    const sourceTitle = item.querySelector('.dmp-wb__resulttitle');
    const sourceMeta = item.querySelector('.dmp-wb__resultmeta');
    title.textContent = sourceTitle ? sourceTitle.textContent : '';
    meta.textContent = sourceMeta ? sourceMeta.textContent : '';
  }

  function setWorkbenchActive(root, item) {
    const query = root.querySelector('[data-dmp-wb-query]');
    for (const option of root.querySelectorAll('[data-dmp-wb-result]')) {
      option.setAttribute('aria-selected', String(option === item));
    }
    updateWorkbenchPreview(root, item);
    if (!query) return;
    if (item) query.setAttribute('aria-activedescendant', item.id);
    else query.removeAttribute('aria-activedescendant');
  }

  function filterWorkbench(root) {
    const query = root.querySelector('[data-dmp-wb-query]');
    const count = root.querySelector('[data-dmp-wb-count]');
    const empty = root.querySelector('[data-dmp-wb-empty]');
    const items = Array.from(root.querySelectorAll('[data-dmp-wb-result]'));
    const q = String(query ? query.value : '').trim().toLowerCase();
    let matches = 0;
    let firstMatch = null;
    for (const item of items) {
      const hit = !q || String(item.dataset.dmpWbSearch || '').includes(q);
      item.hidden = !hit;
      if (hit) {
        matches += 1;
        if (!firstMatch) firstMatch = item;
      }
    }
    const prior = items.find((item) => item.getAttribute('aria-selected') === 'true' && !item.hidden);
    setWorkbenchActive(root, prior || firstMatch || null);
    if (count) count.textContent = q ? `${matches} 项匹配` : `${items.length} 项任务`;
    if (empty) {
      empty.hidden = matches > 0;
      const title = empty.querySelector('.dmp-wb__noresult-title');
      const text = empty.querySelector('.dmp-wb__noresult-text');
      const clear = empty.querySelector('[data-dmp-wb-clear]');
      if (title) title.textContent = items.length ? '没有匹配的任务' : '今天空了';
      if (text) text.textContent = items.length ? '换个关键词，或清除筛选。' : '去喝杯水，也很好。';
      if (clear) clear.hidden = !items.length;
    }
  }

  function openWorkbench(root) {
    const palette = root.querySelector('[data-dmp-wb-palette]');
    const query = root.querySelector('[data-dmp-wb-query]');
    if (!palette || !palette.hidden) return false;
    palette.hidden = false;
    root.dataset.dmpWbState = 'open';
    const trigger = root.querySelector('[data-dmp-wb-open]');
    if (trigger) trigger.setAttribute('aria-expanded', 'true');
    const block = root.querySelector('.dmp-wb__commandblock');
    if (block) block.setAttribute('data-dmp-command-visible', 'true');
    if (query) query.value = '';
    filterWorkbench(root);
    if (query) query.focus({ preventScroll: true });
    captureWorkbenchSession(root);
    return true;
  }

  function closeWorkbench(root, options) {
    const palette = root.querySelector('[data-dmp-wb-palette]');
    if (!palette || palette.hidden) return false;
    palette.hidden = true;
    root.dataset.dmpWbState = 'closed';
    const trigger = root.querySelector('[data-dmp-wb-open]');
    if (trigger) trigger.setAttribute('aria-expanded', 'false');
    const block = root.querySelector('.dmp-wb__commandblock');
    if (block) block.removeAttribute('data-dmp-command-visible');
    if (!options || !options.keepSession) {
      const session = workbenchSession(root);
      if (session) session.open = false;
    }
    if (options && options.restoreFocus && trigger) trigger.focus({ preventScroll: true });
    return true;
  }

  function showWorkbenchFromVariant(root) {
    const palette = root.querySelector('[data-dmp-wb-palette]');
    if (!palette || !palette.hidden) return false;
    palette.hidden = false;
    root.dataset.dmpWbState = 'open';
    const trigger = root.querySelector('[data-dmp-wb-open]');
    if (trigger) trigger.setAttribute('aria-expanded', 'true');
    const block = root.querySelector('.dmp-wb__commandblock');
    if (block) block.setAttribute('data-dmp-command-visible', 'true');
    filterWorkbench(root);
    const query = root.querySelector('[data-dmp-wb-query]');
    if (query) query.focus({ preventScroll: true });
    return true;
  }

  function restoreWorkbenchSession(root) {
    const session = workbenchSessions.get(root.dataset.dmpEntry);
    if (!session || !session.open) return false;
    const palette = root.querySelector('[data-dmp-wb-palette]');
    const query = root.querySelector('[data-dmp-wb-query]');
    if (!palette || !query) return false;
    if (palette.hidden) {
      palette.hidden = false;
      root.dataset.dmpWbState = 'open';
      const trigger = root.querySelector('[data-dmp-wb-open]');
      if (trigger) trigger.setAttribute('aria-expanded', 'true');
      const block = root.querySelector('.dmp-wb__commandblock');
      if (block) block.setAttribute('data-dmp-command-visible', 'true');
    }
    query.value = session.query || '';
    filterWorkbench(root);
    const active = session.activeId
      ? Array.from(root.querySelectorAll('[data-dmp-wb-result]')).find((item) => item.dataset.dmpTaskId === session.activeId && !item.hidden)
      : null;
    if (active) setWorkbenchActive(root, active);
    if (session.focus === 'query') query.focus({ preventScroll: true });
    else if (session.focus === 'close') { const b = root.querySelector('[data-dmp-wb-close]'); if (b) b.focus({ preventScroll: true }); }
    else if (session.focus === 'clear') { const b = root.querySelector('[data-dmp-wb-clear]'); if (b) b.focus({ preventScroll: true }); }
    return true;
  }

  // Called in a microtask after a render so design-menu's view attribute is set.
  function settleWorkbenchState(root, axes) {
    if (!root) return;
    // patchStudioBlock() only swaps the command block into the old scene root,
    // so the root-level axis mirror has to be refreshed here too.
    root.dataset.dmpWbPlacement = axes.placement;
    root.dataset.dmpWbInvoke = axes.invoke;
    root.dataset.dmpWbView = axes.view;
    root.dataset.dmpWbStateAxis = axes.state;
    if (root.dataset.dmpView === 'inspect') {
      // Inside 检查 the chosen state axis is the preview: hidden stays hidden,
      // open shows the panel. Leaving inspect restores the session instead.
      if (axes.state === 'open') {
        const session = workbenchSessions.get(root.dataset.dmpEntry);
        if (!(session && session.open && restoreWorkbenchSession(root))) showWorkbenchFromVariant(root);
      }
      return;
    }
    const session = workbenchSessions.get(root.dataset.dmpEntry);
    if (session && session.open) { restoreWorkbenchSession(root); return; }
    if (axes.state === 'open') showWorkbenchFromVariant(root);
  }

  function locateWorkbenchTask(root, taskId) {
    const rows = Array.from(root.querySelectorAll('[data-dmp-wb-row]'));
    let row = null;
    for (const item of rows) {
      const on = item.dataset.dmpTaskId === taskId;
      if (on) {
        item.setAttribute('data-dmp-wb-located', taskId);
        item.setAttribute('aria-current', 'true');
        row = item;
      } else {
        item.removeAttribute('data-dmp-wb-located');
        item.removeAttribute('aria-current');
      }
    }
    const option = Array.from(root.querySelectorAll('[data-dmp-wb-result]'))
      .find((item) => item.dataset.dmpTaskId === taskId);
    if (option) setWorkbenchActive(root, option);
    const live = root.querySelector('[data-dmp-wb-live]');
    if (!row) {
      if (live) live.textContent = '没有找到这条任务。';
      return;
    }
    if (live) {
      const title = row.querySelector('.dmp-wb__task');
      live.textContent = `已定位：${title ? title.textContent : ''}`;
    }
    const reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    row.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
    ensureWorkbenchRowRevealed(root, row);
    if (!reduced) {
      // scrollIntoView ignores the Studio's mobile sheetbar; after the smooth
      // scroll settles, nudge again so the whole row sits in the clear band.
      const scroller = root.closest('.dm-studio__viewport');
      if (scroller) {
        let done = false;
        const settle = () => {
          if (done || !row.isConnected) return;
          done = true;
          window.clearTimeout(timer);
          scroller.removeEventListener('scrollend', settle);
          ensureWorkbenchRowRevealed(root, row);
        };
        const timer = window.setTimeout(settle, 380);
        scroller.addEventListener('scrollend', settle, { once: true });
      }
    }
  }

  function workbenchVisibleBand(root) {
    const scroller = root.closest('.dm-studio__viewport');
    if (!scroller) return null;
    const box = scroller.getBoundingClientRect();
    const cs = getComputedStyle(scroller);
    const gap = parseFloat(cs.paddingTop) || 0;
    let top = box.top + gap;
    let bottom = box.bottom - gap;
    const shell = root.closest('.dm-studio__shell');
    const bar = shell ? shell.querySelector('.dm-sheetbar') : null;
    if (bar) {
      const br = bar.getBoundingClientRect();
      if (br.height > 0 && br.top >= box.top && br.top < box.bottom) bottom = Math.min(bottom, br.top - gap);
    }
    return { scroller, top, bottom };
  }

  function ensureWorkbenchRowRevealed(root, row) {
    const band = workbenchVisibleBand(root);
    if (!band || !row.isConnected) return;
    const rect = row.getBoundingClientRect();
    if (rect.top >= band.top && rect.bottom <= band.bottom) return;
    if (rect.top < band.top) band.scroller.scrollTop += rect.top - band.top - 4;
    else band.scroller.scrollTop += rect.bottom - band.bottom + 4;
  }

  function closeWorkbenchPaletteOnInspect(dmp) {
    if (!(dmp instanceof Element) || dmp.getAttribute('data-dmp-view') !== 'inspect') return;
    const roots = dmp.matches('.dmp--scene-workbench') ? [dmp] : Array.from(dmp.querySelectorAll('.dmp--scene-workbench'));
    for (const root of roots) {
      const palette = root.querySelector('[data-dmp-wb-palette]');
      if (palette && !palette.hidden) {
        closeWorkbench(root, { restoreFocus: false, keepSession: true });
        const live = root.querySelector('[data-dmp-wb-live]');
        if (live && !live.textContent) live.textContent = '已定位并收起搜索面板，可继续检查对象。';
      }
    }
  }

  function moveWorkbenchActive(root, step) {
    const visible = Array.from(root.querySelectorAll('[data-dmp-wb-result]')).filter((item) => !item.hidden);
    if (!visible.length) return;
    let at = visible.findIndex((item) => item.getAttribute('aria-selected') === 'true');
    at = at < 0 ? 0 : (at + step + visible.length) % visible.length;
    setWorkbenchActive(root, visible[at]);
    visible[at].scrollIntoView({ block: 'nearest' });
  }

  function onWorkbenchClick(event) {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const root = workbenchRootOf(target);
    if (!root || root.dataset.dmpView === 'inspect') return;
    if (target.closest('[data-dmp-wb-open]')) {
      event.preventDefault();
      event.stopPropagation();
      if (root.dataset.dmpWbInvoke === 'key') {
        const live = root.querySelector('[data-dmp-wb-live]');
        if (live) live.textContent = '这款命令面板只由 ⌘K 呼出。';
        return;
      }
      const palette = root.querySelector('[data-dmp-wb-palette]');
      if (palette && palette.hidden) openWorkbench(root);
      else {
        const query = root.querySelector('[data-dmp-wb-query]');
        if (query) query.focus({ preventScroll: true });
      }
      captureWorkbenchSession(root);
      return;
    }
    if (!target.closest('[data-dmp-wb-palette]')) return;
    const close = target.closest('[data-dmp-wb-close]');
    if (close) {
      event.preventDefault();
      event.stopPropagation();
      closeWorkbench(root, { restoreFocus: true });
      captureWorkbenchSession(root);
      return;
    }
    const clear = target.closest('[data-dmp-wb-clear]');
    if (clear) {
      event.preventDefault();
      event.stopPropagation();
      const query = root.querySelector('[data-dmp-wb-query]');
      if (query) {
        query.value = '';
        filterWorkbench(root);
        query.focus({ preventScroll: true });
      }
      captureWorkbenchSession(root);
      return;
    }
    const result = target.closest('[data-dmp-wb-result]');
    if (result && !result.hidden) {
      event.preventDefault();
      event.stopPropagation();
      locateWorkbenchTask(root, result.dataset.dmpTaskId);
      captureWorkbenchSession(root);
    }
  }

  function onWorkbenchInput(event) {
    const target = event.target;
    if (!(target instanceof Element) || !target.matches('[data-dmp-wb-query]')) return;
    const root = target.closest('.dmp--scene-workbench');
    if (root) {
      filterWorkbench(root);
      captureWorkbenchSession(root);
    }
  }

  function onWorkbenchKeydown(event) {
    const target = event.target instanceof Element ? event.target : null;
    const dialog = (target && target.closest('dialog')) || document.querySelector('dialog.dm-studio[open]');
    if (!dialog || !dialog.open) return;
    const root = dialog.querySelector('.dmp--scene-workbench');
    if (!root || root.dataset.dmpView === 'inspect') return;
    if ((event.metaKey || event.ctrlKey) && !event.altKey && String(event.key).toLowerCase() === 'k') {
      if (root.dataset.dmpWbInvoke === 'button') return;
      event.preventDefault();
      event.stopPropagation();
      const palette = root.querySelector('[data-dmp-wb-palette]');
      if (palette && palette.hidden) openWorkbench(root);
      else {
        const query = root.querySelector('[data-dmp-wb-query]');
        if (query) query.focus({ preventScroll: true });
      }
      return;
    }
    if (!target || !target.matches('[data-dmp-wb-query]') || event.isComposing) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      moveWorkbenchActive(root, event.key === 'ArrowDown' ? 1 : -1);
      captureWorkbenchSession(root);
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      const active = root.querySelector('[data-dmp-wb-result][aria-selected="true"]');
      if (active && !active.hidden) locateWorkbenchTask(root, active.dataset.dmpTaskId);
      captureWorkbenchSession(root);
    }
  }

  function wireWorkbenchDialog(dialog) {
    if (!dialog || WORKBENCH_BOUND_DIALOGS.has(dialog)) return;
    WORKBENCH_BOUND_DIALOGS.add(dialog);
    // Capture beats design-menu.js' bubble cancel handler: first Esc only
    // dismisses the palette (and returns focus); the next Esc reaches Studio.
    dialog.addEventListener('cancel', (event) => {
      const root = dialog.querySelector('.dmp--scene-workbench');
      if (!root) return;
      const palette = root.querySelector('[data-dmp-wb-palette]');
      if (!palette || palette.hidden) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      closeWorkbench(root, { restoreFocus: true });
    }, true);
  }

  function ensureWorkbenchDelegation() {
    if (workbenchDelegated || typeof document === 'undefined') return;
    workbenchDelegated = true;
    // Escape is handled by the native dialog `cancel` capture so one key
    // press can never both close the palette and the Studio.
    document.addEventListener('click', onWorkbenchClick, true);
    document.addEventListener('input', onWorkbenchInput);
    document.addEventListener('keydown', onWorkbenchKeydown, true);
    document.addEventListener('focusin', (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;
      const root = target.closest('.dmp--scene-workbench');
      if (root && workbenchRootOf(target)) captureWorkbenchSession(root);
    });
    // Entering 检查 must clear the (now non-selected) command palette so the
    // block-level 检查 button under it is hit-testable. design-menu.js flips
    // data-dmp-view after setStudioInspect(); we follow that attribute.
    if (typeof MutationObserver !== 'undefined') {
      const observer = new MutationObserver((records) => {
        for (const record of records) {
          if (record.type !== 'attributes' || record.attributeName !== 'data-dmp-view') continue;
          // applyPreviewViewMode() rewrites the same value after every block
          // patch; only a real transition into 检查 should close the palette,
          // otherwise it would immediately undo an inspect-time state restore.
          const next = record.target.getAttribute('data-dmp-view');
          const previous = workbenchViewHistory.get(record.target);
          if (previous === next) continue;
          workbenchViewHistory.set(record.target, next);
          if (next === 'inspect') closeWorkbenchPaletteOnInspect(record.target);
        }
      });
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-dmp-view'], subtree: true });
    }
  }

  function renderWorkbench(entry, getVariant, options) {
    const root = document.createElement('section');
    root.className = 'dmp dmp--scene dmp--scene-workbench';
    root.dataset.dmpEntry = entry.id;
    root.dataset.dmpScene = 'workbench';
    root.dataset.dmpWbState = 'closed';
    applyTheme(root, entry);
    const state = (options && options.sceneState) || {};
    const tasks = Array.isArray(state.tasks) ? state.tasks : DEFAULT_TASKS;
    const undone = tasks.filter((task) => !task.done).length;
    const uid = 'dmp-wb-' + (++workbenchSeq);

    const buttonFamily = FAMILIES.get('button');
    const tableFamily = FAMILIES.get('table');
    const commandFamily = FAMILIES.get('command');
    const actionVariant = sceneVariant(buttonFamily, getVariant, 'workbench.action');
    const listVariant = sceneVariant(tableFamily, getVariant, 'workbench.list');
    const commandVariant = sceneVariant(commandFamily, getVariant, 'workbench.command');
    const commandAxes = commandAxisValues(commandVariant);
    const actionMeta = sceneVariantMeta(buttonFamily, actionVariant);
    const loading = !!(actionMeta && actionMeta.axes && actionMeta.axes.state === 'loading');
    const actionClassList = window.DesignMenuDM2 && window.DesignMenuDM2.variantClassList
      ? window.DesignMenuDM2.variantClassList(buttonFamily, actionVariant)
      : ['dmp-actions--' + actionVariant];
    const actionClasses = actionClassList.filter((name) => name.indexOf('dmp-actions--') === 0).map((name) => ' ' + name).join('');

    const actionButton = `<div class="dmp-actions${actionClasses} dmp-wb__action">
      <button class="dmp-btn dmp-btn--primary dmp-wb__search${loading ? ' dmp-btn--loading' : ''}" type="button" data-dmp-wb-open aria-haspopup="dialog" aria-controls="${uid}-palette" aria-expanded="false"${loading ? ' disabled aria-busy="true"' : ''}>
        <span class="dmp-wb__searchicon" aria-hidden="true">⌕</span>
        <span class="dmp-wb__searchlabel">${loading ? '处理中…' : '搜索任务'}</span>
        ${loading ? '<span class="dmp-spinner" aria-hidden="true"></span>' : '<span class="dmp-wb__searchkey" aria-hidden="true">⌘K</span>'}
      </button>
    </div>`;

    const resultItems = tasks.map((task, index) => {
      const status = workbenchStatus(task);
      return `<li class="dmp-wb__result" role="option" id="${uid}-opt-${index}" data-dmp-wb-result data-dmp-task-id="${esc(task.id)}" data-dmp-wb-search="${esc(workbenchSearchText(task))}" aria-selected="${index === 0 ? 'true' : 'false'}">
        <span class="dmp-wb__resultmark" aria-hidden="true">${task.done ? '✓' : '›'}</span>
        <span class="dmp-wb__resulttitle">${esc(task.text)}</span>
        <span class="dmp-wb__resultmeta">${esc(task.group)} · ${esc(status.label)}</span>
        <span class="dmp-wb__resultenter" aria-hidden="true">↵</span>
      </li>`;
    }).join('');

    const rowItems = tasks.map((task) => {
      const status = workbenchStatus(task);
      return `<li class="dmp-wb__row${task.done ? ' is-done' : ''}" data-dmp-wb-row data-dmp-task-id="${esc(task.id)}" data-dmp-wb-status="${status.key}" tabindex="-1">
        <span class="dmp-wb__tick" aria-hidden="true">${task.done ? '✓' : ''}</span>
        <span class="dmp-wb__task">${esc(task.text)}</span>
        <span class="dmp-wb__status dmp-wb__status--${status.key}"><span class="dmp-wb__dot" aria-hidden="true"></span>${esc(status.label)}</span>
        <span class="dmp-wb__date">${esc(workbenchDate(task))}</span>
      </li>`;
    }).join('');

    const todayOpen = tasks.filter((task) => task.group === '今天' && !task.done).length;
    const laterOpen = tasks.filter((task) => task.group === '稍后' && !task.done).length;
    const wbSummary = tasks.length
      ? `待处理 ${undone} 件 · 今天到期 ${todayOpen} 件 · 稍后 ${laterOpen} 件`
      : '没有待处理任务。';
    const previewTask = tasks.length ? tasks[0] : null;
    const previewTitle = previewTask ? previewTask.text : '没有匹配的任务';
    const previewMeta = previewTask ? `${previewTask.group} · ${workbenchStatus(previewTask).label}` : '换个关键词，或清除筛选。';
    const palette = `<div class="dmp-wb__palette dmp-wb__palette--${esc(commandAxes.view)}" id="${uid}-palette" data-dmp-wb-palette data-dmp-wb-placement="${esc(commandAxes.placement)}" data-dmp-wb-view="${esc(commandAxes.view)}" role="dialog" aria-label="任务命令面板" hidden>
      <div class="dmp-wb__querybar">
        <span class="dmp-wb__qicon" aria-hidden="true">⌕</span>
        <input class="dmp-wb__query" id="${uid}-query" data-dmp-wb-query type="text" role="combobox" aria-label="搜索任务" aria-expanded="true" aria-controls="${uid}-results" aria-autocomplete="list" aria-activedescendant="${tasks.length ? uid + '-opt-0' : ''}" autocomplete="off" spellcheck="false" placeholder="搜索任务…">
        <button class="dmp-wb__close" type="button" data-dmp-wb-close aria-label="关闭命令面板"><span aria-hidden="true">×</span></button>
      </div>
      <p class="dmp-wb__count" data-dmp-wb-count aria-live="polite">${tasks.length} 项任务</p>
      <div class="dmp-wb__panes">
        <ul class="dmp-wb__results" id="${uid}-results" role="listbox" aria-label="任务结果">${resultItems}</ul>
        <div class="dmp-wb__preview" data-dmp-wb-preview aria-live="polite">
          <span class="dmp-wb__previewlabel">当前结果</span>
          <strong class="dmp-wb__previewtitle" data-dmp-wb-previewtitle>${esc(previewTitle)}</strong>
          <span class="dmp-wb__previewmeta" data-dmp-wb-previewmeta>${esc(previewMeta)}</span>
          <p class="dmp-wb__previewhint">按 ↵ 定位到列表中的这一行。</p>
        </div>
      </div>
      <div class="dmp-wb__noresult" data-dmp-wb-empty hidden>
        <p class="dmp-wb__noresult-title">没有匹配的任务</p>
        <p class="dmp-wb__noresult-text">换个关键词，或清除筛选。</p>
        <button class="dmp-wb__clearbtn" type="button" data-dmp-wb-clear>清除关键词</button>
      </div>
      <div class="dmp-wb__palettefoot" aria-hidden="true">
        <span><span class="dmp-wb__key">↑</span><span class="dmp-wb__key">↓</span> 选择</span>
        <span><span class="dmp-wb__key">↵</span> 定位</span>
        <span><span class="dmp-wb__key">esc</span> 关闭</span>
      </div>
    </div>`;

    const listBody = `<div class="dmp-wb__board dmp-wb__board--${esc(listVariant)}">
      <div class="dmp-wb__listhead">
        <div class="dmp-wb__listtitle">
          <h3 class="dmp-wb__listname">全部任务</h3>
          <span class="dmp-wb__countsum">${undone} 件未完成 · 共 ${tasks.length} 件</span>
        </div>
        <span class="dmp-wb__listhint" aria-hidden="true"><span class="dmp-wb__key">⌘</span><span class="dmp-wb__key">K</span> 搜索</span>
      </div>
      <div class="dmp-wb__colhead" aria-hidden="true"><span></span><span>任务</span><span>状态</span><span>日期</span></div>
      <ul class="dmp-wb__rows" aria-label="任务列表">${rowItems}</ul>
      ${tasks.length ? '' : '<p class="dmp-wb__boardempty">今天空了。去喝杯水，也很好。</p>'}
    </div>`;

    const actionBlock = buttonFamily
      ? sceneBlock(entry, buttonFamily, actionVariant, actionButton, { slot: 'workbench.action', className: 'dmp-wb__actionblock', interactive: true })
      : '';
    const listBlock = tableFamily
      ? sceneBlock(entry, tableFamily, listVariant, listBody, { slot: 'workbench.list', className: 'dmp-wb__listblock', interactive: true })
      : '';
    const commandBlock = commandFamily
      ? sceneBlock(entry, commandFamily, commandVariant, palette, {
        slot: 'workbench.command',
        className: 'dmp-wb__commandblock',
        interactive: true,
        attrs: `data-dmp-placement="${esc(commandAxes.placement)}" data-dmp-invoke="${esc(commandAxes.invoke)}" data-dmp-command-state="${esc(commandAxes.state)}" data-dmp-viewstyle="${esc(commandAxes.view)}"`,
      })
      : '';

    root.innerHTML = `
      <div class="dmp-wb">
        <header class="dmp-wb__bar">
          <span class="dmp-wb__brand"><span class="dmp-wb__mark" aria-hidden="true">M</span><span class="dmp-wb__brandname">Morrow</span><span class="dmp-wb__route" aria-hidden="true">/ 工作台</span></span>
          <span class="dmp-wb__barmeta"><span class="dmp-wb__avatar" aria-hidden="true">林</span></span>
        </header>
        <div class="dmp-wb__body">
          <div class="dmp-wb__headline">
            <div class="dmp-wb__copy">
              <p class="dmp-wb__eyebrow">12 月 26 日 · 周六</p>
              <h2 class="dmp-wb__title">任务工作台</h2>
              <p class="dmp-wb__lead">${esc(wbSummary)}</p>
            </div>
            <div class="dmp-wb__actionwrap">${actionBlock}</div>
          </div>
          ${commandBlock}
          ${listBlock}
          <p class="dmp-wb__live" role="status" aria-live="polite" data-dmp-wb-live></p>
        </div>
      </div>`;
    root.setAttribute('aria-label', `WEB-03 任务工作台：待处理 ${undone} 件。⌘K 打开命令面板，输入筛选，回车定位任务。`);
    root.dataset.dmpWbPlacement = commandAxes.placement;
    root.dataset.dmpWbInvoke = commandAxes.invoke;
    root.dataset.dmpWbView = commandAxes.view;
    root.dataset.dmpWbStateAxis = commandAxes.state;

    filterWorkbench(root);
    ensureWorkbenchDelegation();
    ensureToastDelegation();
    const commandBlockRef = commandBlock ? root.querySelector('[data-dmp-slot="workbench.command"]') : null;
    queueMicrotask(() => {
      if (!commandBlockRef || !commandBlockRef.isConnected) return;
      const liveRoot = commandBlockRef.closest('.dmp--scene-workbench');
      if (liveRoot) settleWorkbenchState(liveRoot, commandAxes);
    });
    queueMicrotask(() => {
      if (!root.isConnected) return;
      wireWorkbenchDialog(root.closest('dialog'));
    });
    queueMicrotask(() => annotateWorkbenchCounts(root, entry));
    return root;
  }

  // The tab pill is a recipe count (6) while the scene only exposes 3
  // editable objects. Show both, and say which is which next to the note.
  function annotateWorkbenchCounts(root, entry) {
    if (!root.isConnected || !root.closest('#dm-studio-preview')) return;
    const dialog = root.closest('dialog');
    if (!dialog || !dialog.open) return;
    const editable = root.querySelectorAll('[data-dmp-slot]').length;
    const recipe = (entry.components || []).length;
    const count = dialog.querySelector('#dm-studio-comp-count');
    if (count) {
      count.textContent = `${editable} / ${recipe}`;
      count.setAttribute('aria-label', `当前可编辑 ${editable} 个对象，参考配方 ${recipe} 个组件`);
      count.setAttribute('title', `当前可编辑 ${editable} 个对象 · 参考配方 ${recipe} 个组件`);
    }
    const note = dialog.querySelector('#dm-studio-component-note');
    if (note) {
      note.textContent = `当前可编辑 ${editable} 个对象 · 参考配方 ${recipe} 个组件 · ${entry.component_note || ''}`;
      note.hidden = false;
    }
  }

  function renderScene(entry, getVariant, options, kind) {
    const scene = SCENE_REGISTRY[kind] || SCENE_REGISTRY['product-stage'];
    return scene.render(entry, getVariant, options);
  }

  function block(entry, family, index, variant, body, options) {
    options = options || {};
    const slot = options.slot || '';
    const slotClass = options.className ? ` ${options.className}` : '';
    const interactive = !!options.interactive;
    const variantMeta = sceneVariantMeta(family, variant);
    const variantLabel = (variantMeta && variantMeta.label) || variant;
    const bodyId = `dmp-block-${entry.id}-${slot ? slot.replace(/[^a-z0-9-]+/gi, '-') : family.id}`;
    const safeIndex = index >= 0 ? index : 0;
    const extraAttrs = options.attrs ? ' ' + options.attrs : '';
    return `<section class="dmp-block dmp-block--${family.id}${slotClass}" id="${esc(bodyId)}" data-dmp-family="${esc(family.id)}"${slot ? ` data-dmp-slot="${esc(slot)}"` : ''} data-dmp-variant="${esc(variant)}" data-dmp-index="${safeIndex}" data-dmp-select="${esc(family.id)}"${extraAttrs}>
      <div class="dmp-block__meta">
        <span class="dmp-block__num">${String(safeIndex + 1).padStart(2, '0')}</span>
        <span class="dmp-block__heading">${esc(family.name_zh)}</span>
        <span class="dmp-block__atlas">${esc(family.atlas_id)} · ${esc(family.name)}</span>
        <button class="dmp-block__inspect" type="button" aria-controls="dm-studio-inspector" aria-pressed="false" aria-label="检查 ${esc(family.name_zh)} 组件：${esc(family.atlas_id)} · ${esc(family.name)} · ${esc(variantLabel)}"><span aria-hidden="true">⌕</span><span class="dmp-block__inspect-text">检查</span></button>
      </div>
      <div class="dmp-block__canvas"${interactive ? '' : ' aria-hidden="true"'}>${body}</div>
    </section>`;
  }
  function renderPreview(entry, getVariant, options) {
    options = options || {};
    const kind = sceneKind(entry, options);
    if (kind) return renderScene(entry, getVariant, options, kind);
    const root = document.createElement('section');
    root.className = `dmp dmp--${entry.section || 'web'}`;
    root.dataset.dmpEntry = entry.id;
    applyTheme(root, entry);

    const parts = [];
    const recipe = (entry.components || []).map((id) => FAMILIES.get(id)).filter(Boolean);
    recipe.forEach((family, index) => {
      const chosen = typeof getVariant === 'function' ? getVariant(family.id) : null;
      const vs = family.variants || [];
      let variant = vs.some((v) => v.id === chosen) ? chosen : family.default_variant;
      // Axis combinations are valid variant ids too (toast / command / button
      // renderers understand them); do not silently fall back to the default.
      if (!vs.some((v) => v.id === chosen) && (family.id === 'toast' || family.id === 'command' || family.id === 'button')) {
        const comboMeta = sceneVariantMeta(family, chosen);
        if (comboMeta) variant = comboMeta.id;
      }
      const body = renderFamilyMarkup(family, variant);
      if (!body) return;
      parts.push(block(entry, family, index, variant, body));
    });
    if (!parts.length) {
      parts.push('<p class="dmp-empty">这张卡还没有组件归类。</p>');
    }
    root.innerHTML = `${hero(entry)}
      <div class="dmp-stream">${parts.join('')}</div>
      ${appTabs(entry)}
      ${footer(entry)}`;
    root.setAttribute('aria-label', `用 ${entry.name_zh} 风格重绘的实时示意页面，包含 ${recipe.length} 个组件。点击任一组件块可检查组件、设计、动效与事项。`);
    return root;
  }

  window.DesignStudio = {
    families: FAMILIES,
    family: (id) => FAMILIES.get(id) || null,
    theme: normalizeTheme,
    renderPreview,
    renderFamilyMarkup,
    applyThemeLayer,
    blockMarkup: block,
    sceneKind,
    sceneCapabilities: (entry, options) => {
      const kind = sceneKind(entry, options);
      return kind ? SCENE_REGISTRY[kind].capabilities.slice() : [];
    },
    sceneVariants: { DEFAULT_TASKS, PRODUCT, CAROUSEL_ITEMS, PRODUCT_CONTENT, DEFAULT_CONTENT },
  };
})();
