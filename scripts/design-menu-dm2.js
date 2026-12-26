#!/usr/bin/env node
/*
 * Design Menu DM2 — one compact, order-preserving protocol for a full local reconstitution.
 *
 *   DM2 v=2.0.0 base=WEB-01 layout=LAY-03 set=hero.buy@CP-12:outline density=compact
 *
 * The module is a dependency-free UMD classic script: the browser loads the same
 * resolver via <script src="scripts/design-menu-dm2.js"> and the CLI requires it.
 * It reads the same manifest / component tables as menu-lookup.mjs and
 * component-lookup.mjs; it never fuzzy matches names and never treats the note as markup.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.DesignMenuDM2 = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const PROTOCOL_VERSION = '2.2.0';
  const COMPONENT_PROTOCOL_VERSION = '2.1.0';
  const LOCAL_MOTION_PROTOCOL_VERSION = '2.2.0';
  const LEGACY_PROTOCOL_VERSION = '2.0.0';
  const PROTOCOL_VERSIONS = new Set([LEGACY_PROTOCOL_VERSION, COMPONENT_PROTOCOL_VERSION, LOCAL_MOTION_PROTOCOL_VERSION]);
  const DEFAULT_DENSITY = 'comfortable';
  const DEFAULT_SCALE = 'standard';
  const DENSITIES = new Set(['comfortable', 'compact']);
  const SCALES = new Set(['compact', 'standard', 'display']);
  const MAX_NOTE = 500;
  const FALLBACK_DM1 = 'DM1 · v2.0.0 · 通用说明（DM2 不可用时使用）';
  const EVIDENCE_LABELS = { demo: '演示', wired: '已接入', inferred: '推断' };
  // Slugs mirror design-menu.js motionTriggerSlug() so DM2 tokens and persisted
  // slotMotion state name the same trigger. Chinese labels are accepted as input
  // aliases and canonicalised to these slugs.
  const MOTION_TRIGGER_SLUGS = {
    '按下': 'press', '悬停': 'hover', '出现': 'appear', '数值变化': 'value-change', '滑动': 'slide',
    '聚焦': 'focus', '打开': 'open', '呼出': 'open', '进入': 'enter', '拖动': 'drag', '拖入': 'drop',
    '定位': 'locate', '输入': 'type', '选择': 'select', '切换': 'switch', '状态变化': 'state-change',
  };

  // scripts/scene-registry.json is the shared slot-level renderer metadata.
  // Node reads that file directly (see sceneRegistryFor); the browser has no fs,
  // so this copy is the same JSON and the test suite enforces deep equality.
  /* SCENE_REGISTRY_JSON_START */
  const SCENE_REGISTRY_FALLBACK = {
    "schema": "design-menu-scene-registry/1",
    "version": "1.0.0",
    "updated": "2026-12-27",
    "source": "design-studio.js SCENE_REGISTRY, fixed scene render functions, block/sceneBlock; design-menu.data.js scene+slots; review3-after.json motion evidence",
    "note": "Slot-level rendererRef registry. A scene slot points at the function that creates the [data-dmp-slot] block, not at a generic family renderer. The static component sample is a separate kind and never claims to be a live scene.",
    "evidenceLabels": {
      "demo": "演示",
      "wired": "已接入",
      "inferred": "推断"
    },
    "evidenceMeaning": {
      "demo": "演示：只能在检查器里重播预设；不表示真实操作已接入，也不把演示改称试玩。",
      "wired": "已接入：真实操作经同一目标解析器触发，并有 operation → expectedEndState 的记录。",
      "inferred": "推断：由静态图或共享代码路径推测，尚未单独验证。"
    },
    "wiredLedger": [],
    "entrySceneFallback": {
      "WEB-01": "product-stage",
      "APP-01": "task-list",
      "LAY-02": "split-stage"
    },
    "scenes": {
      "product-stage": {
        "entryIds": [
          "WEB-01"
        ],
        "renderer": {
          "file": "design-studio.js",
          "symbol": "renderProductStage",
          "selector": "[data-dmp-scene=\"product-stage\"]"
        },
        "slots": {
          "hero.price": {
            "family": "number",
            "label": "首屏价格",
            "renderer": {
              "file": "design-studio.js",
              "symbol": "renderProductStage",
              "selector": "[data-dmp-slot=\"hero.price\"]"
            },
            "evidence": "inferred",
            "presence": {
              "kind": "always"
            },
            "evidenceBasis": "Not separately exercised in .design/verification/review3-after.json; shares the scene renderer and the single motion resolver, so inferred only."
          },
          "hero.buy": {
            "family": "button",
            "label": "首屏购买按钮",
            "renderer": {
              "file": "design-studio.js",
              "symbol": "renderProductStage",
              "selector": "[data-dmp-slot=\"hero.buy\"]"
            },
            "evidence": "demo",
            "presence": {
              "kind": "always"
            },
            "evidenceBasis": ".design/verification/review3-after.json motion/* replay/trial assertions pass for this slot; no real-event assertion exists, so demo only.",
            "verifiedIn": ".design/verification/review3-after.json"
          },
          "below.carousel": {
            "family": "carousel",
            "label": "下屏轮播",
            "renderer": {
              "file": "design-studio.js",
              "symbol": "renderProductStage",
              "selector": "[data-dmp-slot=\"below.carousel\"]"
            },
            "evidence": "inferred",
            "presence": {
              "kind": "always"
            },
            "evidenceBasis": "Not separately exercised in .design/verification/review3-after.json; shares the scene renderer and the single motion resolver, so inferred only."
          },
          "footer.buy": {
            "family": "button",
            "label": "下方购买按钮",
            "renderer": {
              "file": "design-studio.js",
              "symbol": "renderProductStage",
              "selector": "[data-dmp-slot=\"footer.buy\"]"
            },
            "evidence": "demo",
            "presence": {
              "kind": "always"
            },
            "evidenceBasis": ".design/verification/review3-after.json motion/* replay/trial assertions pass for this slot; no real-event assertion exists, so demo only.",
            "verifiedIn": ".design/verification/review3-after.json"
          },
          "buy.toast": {
            "family": "toast",
            "label": "购买后消息",
            "renderer": {
              "file": "design-studio.js",
              "symbol": "renderProductStage",
              "selector": "[data-dmp-slot=\"buy.toast\"]"
            },
            "evidence": "inferred",
            "presence": {
              "kind": "conditional",
              "when": "state.toast"
            },
            "evidenceBasis": "Not separately exercised in .design/verification/review3-after.json; shares the scene renderer and the single motion resolver, so inferred only."
          }
        }
      },
      "task-list": {
        "entryIds": [
          "APP-01"
        ],
        "renderer": {
          "file": "design-studio.js",
          "symbol": "renderTaskList",
          "selector": "[data-dmp-scene=\"task-list\"]"
        },
        "slots": {
          "today.list": {
            "family": "sortable",
            "label": "今日任务清单",
            "renderer": {
              "file": "design-studio.js",
              "symbol": "renderTaskList",
              "selector": "[data-dmp-slot=\"today.list\"]"
            },
            "evidence": "inferred",
            "presence": {
              "kind": "always"
            },
            "evidenceBasis": "Not separately exercised in .design/verification/review3-after.json; shares the scene renderer and the single motion resolver, so inferred only."
          },
          "today.add": {
            "family": "field",
            "label": "快速新增输入",
            "renderer": {
              "file": "design-studio.js",
              "symbol": "renderTaskList",
              "selector": "[data-dmp-slot=\"today.add\"]"
            },
            "evidence": "inferred",
            "presence": {
              "kind": "always"
            },
            "evidenceBasis": "Not separately exercised in .design/verification/review3-after.json; shares the scene renderer and the single motion resolver, so inferred only."
          },
          "task.menu": {
            "family": "popover",
            "label": "任务行菜单",
            "renderer": {
              "file": "design-studio.js",
              "symbol": "renderTaskList",
              "selector": "[data-dmp-slot=\"task.menu\"]"
            },
            "evidence": "inferred",
            "presence": {
              "kind": "conditional",
              "when": "state.openMenu"
            },
            "evidenceBasis": "Not separately exercised in .design/verification/review3-after.json; shares the scene renderer and the single motion resolver, so inferred only."
          },
          "add.toast": {
            "family": "toast",
            "label": "添加后消息",
            "renderer": {
              "file": "design-studio.js",
              "symbol": "renderTaskList",
              "selector": "[data-dmp-slot=\"add.toast\"]"
            },
            "evidence": "inferred",
            "presence": {
              "kind": "conditional",
              "when": "state.toast"
            },
            "evidenceBasis": "Not separately exercised in .design/verification/review3-after.json; shares the scene renderer and the single motion resolver, so inferred only."
          }
        }
      },
      "split-stage": {
        "entryIds": [
          "LAY-02"
        ],
        "renderer": {
          "file": "design-studio.js",
          "symbol": "renderSplitStage",
          "selector": "[data-dmp-scene=\"split-stage\"]"
        },
        "slots": {
          "split.buy": {
            "family": "button",
            "label": "左右分栏购买按钮",
            "renderer": {
              "file": "design-studio.js",
              "symbol": "renderSplitStage",
              "selector": "[data-dmp-slot=\"split.buy\"]"
            },
            "evidence": "inferred",
            "presence": {
              "kind": "always"
            },
            "evidenceBasis": "Not separately exercised in .design/verification/review3-after.json; shares the scene renderer and the single motion resolver, so inferred only."
          }
        }
      },
      "workbench": {
        "entryIds": [
          "WEB-03"
        ],
        "renderer": {
          "file": "design-studio.js",
          "symbol": "renderWorkbench",
          "selector": "[data-dmp-scene=\"workbench\"]"
        },
        "slots": {
          "workbench.action": {
            "family": "button",
            "label": "顶部搜索按钮",
            "renderer": {
              "file": "design-studio.js",
              "symbol": "renderWorkbench",
              "selector": "[data-dmp-slot=\"workbench.action\"]"
            },
            "evidence": "inferred",
            "presence": {
              "kind": "always"
            },
            "evidenceBasis": "Not separately exercised in .design/verification/review3-after.json; shares the scene renderer and the single motion resolver, so inferred only."
          },
          "workbench.list": {
            "family": "table",
            "label": "任务列表",
            "renderer": {
              "file": "design-studio.js",
              "symbol": "renderWorkbench",
              "selector": "[data-dmp-slot=\"workbench.list\"]"
            },
            "evidence": "inferred",
            "presence": {
              "kind": "always"
            },
            "evidenceBasis": "Not separately exercised in .design/verification/review3-after.json; shares the scene renderer and the single motion resolver, so inferred only."
          },
          "workbench.command": {
            "family": "command",
            "label": "命令面板",
            "renderer": {
              "file": "design-studio.js",
              "symbol": "renderWorkbench",
              "selector": "[data-dmp-slot=\"workbench.command\"]"
            },
            "evidence": "inferred",
            "presence": {
              "kind": "always"
            },
            "evidenceBasis": "Not separately exercised in .design/verification/review3-after.json; shares the scene renderer and the single motion resolver, so inferred only."
          }
        }
      }
    },
    "componentSample": {
      "kind": "component-sample",
      "renderer": {
        "file": "design-studio.js",
        "symbol": "renderFamilyMarkup",
        "selector": null
      },
      "evidence": "demo",
      "evidenceBasis": "renderFamilyMarkup is the labelled legacy component-sample renderer; it does not create a live scene slot and has no slot selector.",
      "static": true
    }
  };
  /* SCENE_REGISTRY_JSON_END */

  function motionTriggerSlug(trigger) {
    return MOTION_TRIGGER_SLUGS[trigger] || String(trigger || '').replace(/\s+/g, '-');
  }

  function escaper() {} // marker kept out of the public API
  function own(obj, key) { return !!obj && Object.prototype.hasOwnProperty.call(obj, key); }
  function short(v) { return JSON.stringify(v); }
  function error(field, message, extra) {
    return Object.assign({ field, message }, extra || {});
  }
  function uniqPush(list, v) { if (!list.includes(v)) list.push(v); }

  function sceneRegistryFor(options) {
    const opts = options || {};
    const passed = [opts.sceneRegistry, opts.scene_registry, opts.menu && opts.menu.scene_registry].find((r) => r && r.scenes && r.schema);
    if (passed) return passed;
    if (typeof globalThis !== 'undefined' && globalThis.DesignMenuSceneRegistry && globalThis.DesignMenuSceneRegistry.scenes) return globalThis.DesignMenuSceneRegistry;
    if (typeof require === 'function' && typeof __dirname === 'string') {
      try { return require('./scene-registry.json'); } catch (e) { /* browser-like sandbox: use embedded copy */ }
    }
    return SCENE_REGISTRY_FALLBACK;
  }

  // The scene owner is the entry whose scene renderer actually creates the
  // slot. WEB-01 + LAY-02 is the existing split-stage override: the owner is
  // LAY-02, so its renderer is renderSplitStage, not renderProductStage.
  function sceneKindForOwner(owner, registry) {
    if (!owner) return null;
    if (owner.scene) return owner.scene;
    if (registry && registry.entrySceneFallback && registry.entrySceneFallback[owner.id]) return registry.entrySceneFallback[owner.id];
    return null;
  }

  function slotRendererRef(owner, slotId, registry) {
    if (!owner || !registry || !registry.scenes) return null;
    const kind = sceneKindForOwner(owner, registry);
    const scene = kind && registry.scenes[kind];
    const desc = scene && scene.slots && scene.slots[slotId];
    if (!desc || !desc.renderer) return null;
    const evidence = desc.evidence || 'inferred';
    return {
      kind: 'scene-slot',
      scene: kind,
      slot: slotId,
      file: desc.renderer.file,
      symbol: desc.renderer.symbol,
      selector: desc.renderer.selector || null,
      presence: desc.presence || { kind: 'always' },
      evidence,
      evidenceLabel: EVIDENCE_LABELS[evidence] || evidence,
      registry: 'scripts/scene-registry.json',
      registryVersion: registry.version || null,
    };
  }

  function componentSampleRendererRef(registry) {
    const sample = registry && registry.componentSample;
    if (!sample || !sample.renderer) return null;
    const evidence = sample.evidence || 'inferred';
    return {
      kind: 'component-sample',
      scene: null,
      slot: null,
      file: sample.renderer.file,
      symbol: sample.renderer.symbol,
      selector: null,
      evidence,
      evidenceLabel: EVIDENCE_LABELS[evidence] || evidence,
      registry: 'scripts/scene-registry.json',
      registryVersion: registry.version || null,
      static: true,
    };
  }

  function contextOf(options) {
    options = options || {};
    const menu = options.menu || options.DESIGN_MENU || options.DATA || null;
    const components = options.components || (menu && menu.component_system) || null;
    if (!menu || !Array.isArray(menu.entries) || !components || !Array.isArray(components.families)) {
      throw new Error('Design Menu data context is required (menu.entries + component_system.families).');
    }
    const entryById = options.entryById || new Map(menu.entries.map((e) => [e.id, e]));
    const familyById = new Map(components.families.map((f) => [f.id, f]));
    const familyByAtlas = new Map(components.families.map((f) => [f.atlas_id, f]));
    return { menu, components, entries: menu.entries, entryById, familyById, familyByAtlas, sceneRegistry: sceneRegistryFor(options) };
  }

  function tokenize(text) {
    const out = []; let i = 0; let quote = false; let token = '';
    const push = () => { if (token) out.push(token); token = ''; };
    while (i < text.length) {
      const ch = text[i];
      if (!quote && /\s/.test(ch)) { push(); i++; continue; }
      if (ch === '"') {
        quote = !quote; token += ch; i++; continue;
      }
      if (ch === '\\' && quote) {
        if (i + 1 >= text.length) return { tokens: out, error: 'unterminated escape in quoted token' };
        token += ch + text[i + 1]; i += 2; continue;
      }
      token += ch; i++;
    }
    push();
    if (quote) return { tokens: out, error: 'unterminated quoted token' };
    return { tokens: out, error: null };
  }

  function parseScalarList(value) {
    return String(value || '').split(',').map((s) => s.trim()).filter(Boolean);
  }

  function parseSet(value, index) {
    const at = value.indexOf('@');
    if (at < 1) return { error: error(`set[${index}]`, `expected slot@CP-xx:variant, got ${short(value)}`) };
    const slot = value.slice(0, at);
    const dish = value.slice(at + 1);
    const colon = dish.indexOf(':');
    if (colon < 1) return { error: error(`set[${index}].component`, `expected CP-xx:variant after @, got ${short(dish)}`) };
    const code = dish.slice(0, colon);
    const variant = dish.slice(colon + 1);
    if (!variant) return { error: error(`set[${index}].variant`, `variant is required in ${short(value)}; slots may not silently fall back`) };
    return { item: { slot, code, variant, raw: value }, error: null };
  }

  function parsePick(value, index) {
    const raw = String(value || '').trim();
    const at = raw.indexOf('@');
    const dish = at >= 0 ? raw.slice(0, at) : raw;
    const target = at >= 0 ? raw.slice(at + 1) : '';
    const colon = dish.indexOf(':');
    if (colon < 1) return { error: error(`pick[${index}]`, `expected CP-xx:variant, got ${short(value)}`) };
    if (at >= 0 && !target) return { error: error(`pick[${index}].slot`, `expected a slot after @, got ${short(value)}`) };
    const code = dish.slice(0, colon).trim().toUpperCase();
    const variant = dish.slice(colon + 1).trim().toLowerCase();
    if (!variant) return { error: error(`pick[${index}].variant`, 'variant is required; bundles may not silently fall back') };
    return { item: { code, variant, slot: target ? target.toLowerCase() : null, raw }, error: null };
  }

  // v2.2 local motion: <slot>@<triggerSlug>:<MO-xx>. It is a per-slot override
  // only; an omitted slot keeps the family default (inherits). A pair equal to
  // the family's first declared motion is accepted as "inherit" and omitted
  // from the canonical code.
  function parseMot(value, index) {
    const raw = String(value || '').trim();
    const at = raw.indexOf('@');
    if (at < 1) return { error: error(`mot[${index}]`, `expected slot@trigger:MO-xx, got ${short(value)}`) };
    const slot = raw.slice(0, at).trim();
    const rest = raw.slice(at + 1);
    const colon = rest.indexOf(':');
    if (!slot) return { error: error(`mot[${index}].slot`, `slot is required in ${short(value)}`) };
    if (colon < 1) return { error: error(`mot[${index}]`, `expected slot@trigger:MO-xx after the slot, got ${short(value)}`) };
    const trigger = motionTriggerSlug(rest.slice(0, colon).trim());
    const preset = rest.slice(colon + 1).trim().toUpperCase();
    if (!trigger) return { error: error(`mot[${index}].trigger`, `trigger is required in ${short(value)}`) };
    if (!preset) return { error: error(`mot[${index}].preset`, `preset is required in ${short(value)}; slots may not silently fall back`) };
    return { item: { slot: slot.toLowerCase(), trigger, preset, raw }, error: null };
  }

  /**
   * Parse and validate a DM2 string. No fuzzy repair: invalid tokens stay invalid.
   * Returns {ok, errors, parsed} — never throws for malformed short codes.
   */
  function parseDM2(code, options) {
    const opts = options || {};
    const errors = [];
    if (typeof code !== 'string' || !code.trim()) return { ok: false, errors: [error('code', 'DM2 short code is empty')], parsed: null };
    if (code.length > 6000) return { ok: false, errors: [error('code', 'DM2 short code is too long (maximum 6000 characters)')], parsed: null };
    const tk = tokenize(code.trim());
    if (tk.error) return { ok: false, errors: [error('code', tk.error)], parsed: null };
    const tokens = tk.tokens;
    if (!tokens.length || tokens[0] !== 'DM2') return { ok: false, errors: [error('code', 'DM2 short code must start with “DM2”')], parsed: null };
    const parsed = { version: null, scope: 'page', base: null, from: null, picks: [], carry: null, motion: 'standard', layouts: [], palette: null, type: null, references: [], sets: [], mot: [], density: DEFAULT_DENSITY, scale: DEFAULT_SCALE, note: '' };
    const seen = new Set();
    for (let i = 1; i < tokens.length; i++) {
      const token = tokens[i];
      const eq = token.indexOf('=');
      if (eq < 1) { errors.push(error(`token[${i}]`, `expected key=value, got ${short(token)}`)); continue; }
      const key = token.slice(0, eq); const value = token.slice(eq + 1);
      if (['set', 'layout', 'refs', 'reference', 'pick', 'mot'].includes(key)) {
        // repeated keys are meaningful for ordered lists; all other keys are single-use.
      } else if (seen.has(key)) { errors.push(error(key, `duplicate ${key} field`)); continue; }
      seen.add(key);
      if (key === 'v') {
        parsed.version = value;
        if (!PROTOCOL_VERSIONS.has(value)) errors.push(error('v', `unsupported protocol version ${short(value)}; this resolver speaks DM2 v=2.0.0 (legacy), v=2.1.0 (component / borrow) or v=2.2.0 (local motion)`, { expected: [...PROTOCOL_VERSIONS] }));
      } else if (key === 'scope') {
        if (value !== 'component' && value !== 'page') errors.push(error('scope', `unknown scope ${short(value)}; expected component | page`, { expected: ['component', 'page'] }));
        else parsed.scope = value;
      } else if (key === 'from') {
        parsed.from = value;
      } else if (key === 'pick') {
        for (const one of parseScalarList(value)) {
          const p = parsePick(one, parsed.picks.length);
          if (p.error) errors.push(p.error); else parsed.picks.push(p.item);
        }
      } else if (key === 'carry') {
        if (value !== 'palette') errors.push(error('carry', `unknown carry ${short(value)}; expected palette`, { expected: 'palette' }));
        else parsed.carry = value;
      } else if (key === 'motion') {
        if (!['calm', 'standard', 'expressive'].includes(value)) errors.push(error('motion', `unknown motion ${short(value)}; expected calm | standard | expressive`, { expected: ['calm', 'standard', 'expressive'] }));
        else parsed.motion = value;
      } else if (key === 'base') {
        parsed.base = value;
      } else if (key === 'layout') {
        parsed.layouts.push(...parseScalarList(value));
      } else if (key === 'palette') {
        parsed.palette = value;
      } else if (key === 'type') {
        parsed.type = value;
      } else if (key === 'refs' || key === 'reference') {
        parsed.references.push(...parseScalarList(value));
      } else if (key === 'set') {
        for (const one of parseScalarList(value)) {
          const p = parseSet(one, parsed.sets.length);
          if (p.error) errors.push(p.error); else parsed.sets.push(p.item);
        }
      } else if (key === 'mot') {
        for (const one of parseScalarList(value)) {
          const m = parseMot(one, parsed.mot.length);
          if (m.error) errors.push(m.error); else parsed.mot.push(m.item);
        }
      } else if (key === 'density') {
        if (!DENSITIES.has(value)) errors.push(error('density', `unknown density ${short(value)}; expected ${[...DENSITIES].join(' | ')}`, { expected: [...DENSITIES] }));
        else parsed.density = value;
      } else if (key === 'scale') {
        if (!SCALES.has(value)) errors.push(error('scale', `unknown scale ${short(value)}; expected ${[...SCALES].join(' | ')}`, { expected: [...SCALES] }));
        else parsed.scale = value;
      } else if (key === 'note') {
        let n;
        try { n = JSON.parse(value); } catch { errors.push(error('note', 'note must be a JSON string, e.g. note="只保留首屏"', { expected: 'JSON string' })); continue; }
        if (typeof n !== 'string') { errors.push(error('note', 'note must decode to a string; objects/arrays are not accepted')); continue; }
        if (n.length > MAX_NOTE) { errors.push(error('note', `note exceeds ${MAX_NOTE} characters`)); continue; }
        parsed.note = n;
      } else {
        errors.push(error(key, `unknown DM2 field ${short(key)}. Known fields: v, scope, base, from, pick, carry, layout, palette, type, refs, set, mot, density, scale, motion, note`));
      }
    }
    if (!seen.has('v')) errors.push(error('v', 'missing protocol version; add v=2.0.0 (page scope), v=2.1.0 (component pick) or v=2.2.0 (local motion)'));
    const usedNewFields = ['scope', 'from', 'pick', 'carry', 'motion'].filter((key) => seen.has(key));
    if (!parsed.base && parsed.scope !== 'component') errors.push(error('base', 'missing base=<design id>; omit base and use scope=component from=WEB-xx pick=CP-xx:variant for a component-only request'));
    if (parsed.base && parsed.scope === 'component') errors.push(error('base', 'scope=component must not combine a base page; use from=<source entry> and pick=... only'));
    if (parsed.scope === 'component' && !parsed.picks.length) errors.push(error('pick', 'scope=component requires at least one pick=CP-xx:variant'));
    if (seen.has('from') && !parsed.from) errors.push(error('from', 'from cannot be empty'));
    if (parsed.picks.length && !parsed.from) errors.push(error('from', 'pick requires from=<source entry id>; a source card is never guessed'));
    if (parsed.from && !parsed.picks.length) errors.push(error('from', 'from requires at least one pick=CP-xx:variant; a bare from is not a component intent'));
    if (seen.has('pick') && !parsed.picks.length) errors.push(error('pick', 'pick cannot be empty'));
    if (seen.has('mot') && !parsed.mot.length) errors.push(error('mot', 'mot cannot be empty; use mot=<slot>@<trigger>:<MO-xx>[,<slot>@<trigger>:<MO-xx>]'));
    if (parsed.carry && !parsed.picks.length) errors.push(error('carry', 'carry=palette requires at least one pick'));
    if (parsed.version === LEGACY_PROTOCOL_VERSION && usedNewFields.length) errors.push(error('v', `scope/from/pick/carry/motion are v=2.1.0 fields (found ${usedNewFields.join(', ')}); use DM2 v=2.1.0 (v=2.0.0 page syntax remains readable)`));
    if (seen.has('mot') && parsed.version && parsed.version !== LOCAL_MOTION_PROTOCOL_VERSION) errors.push(error('v', `mot is a v=${LOCAL_MOTION_PROTOCOL_VERSION} field (found v=${parsed.version}); local motion is not reinterpreted on older versions — use v=2.2.0 and keep motion= as the global strength`));
    // Match the two lookup CLIs: Design Menu ids are case-insensitive and canonicalised uppercase.
    // This is exact canonicalisation, not fuzzy matching: unknown ids still fail.
    if (parsed.base) parsed.base = String(parsed.base).trim().toUpperCase();
    if (parsed.from) parsed.from = String(parsed.from).trim().toUpperCase();
    parsed.layouts = parsed.layouts.map((x) => String(x).trim().toUpperCase());
    if (parsed.palette) parsed.palette = String(parsed.palette).trim().toUpperCase();
    if (parsed.type) parsed.type = String(parsed.type).trim().toUpperCase();
    parsed.references = parsed.references.map((x) => String(x).trim().toUpperCase());
    parsed.sets = parsed.sets.map((one) => ({ ...one, slot: String(one.slot).trim().toLowerCase(), code: String(one.code).trim().toUpperCase(), variant: String(one.variant).trim().toLowerCase() }));
    parsed.picks = parsed.picks.map((one) => ({ ...one, code: String(one.code).trim().toUpperCase(), variant: String(one.variant).trim().toLowerCase(), slot: one.slot ? String(one.slot).trim().toLowerCase() : null }));
    if (errors.length) return { ok: false, errors, parsed };
    return validateAgainstMenu(parsed, opts);
  }

  // Which recipe actually owns the final rendered scene? Keep this in lockstep with
  // DesignStudio.sceneKind: WEB-01 + LAY-02 switches from product stage to split stage.
  function activeSceneOwner(entry, layouts, ctx) {
    if (entry.id === 'WEB-01' && (layouts || []).includes('LAY-02')) return ctx.entryById.get('LAY-02') || entry;
    if (entry.id === 'LAY-02' || entry.id === 'APP-01' || entry.id === 'WEB-01') return entry;
    return entry.scene ? entry : null;
  }
  function slotCandidates(entry, layouts, ctx) {
    const owner = activeSceneOwner(entry, layouts, ctx);
    if (!owner || !Array.isArray(owner.slots)) return [];
    return owner.slots.map((s) => ({ ...s, owner: owner.id }));
  }
  function listSlots(baseId, layouts, options) {
    const ctx = contextOf(options);
    const key = String(baseId || '').toUpperCase();
    const base = ctx.entryById.get(key);
    if (!base) return [];
    return slotCandidates(base, (layouts || []).map((x) => String(x).toUpperCase()), ctx);
  }

  function validateRecipeDefaults(entry, ctx, errors, conflicts) {
    if (!entry || !Array.isArray(entry.slots) || !entry.slots.length) {
      if (entry && entry.defaults && Object.keys(entry.defaults).length) {
        const e = error('recipe:' + entry.id + '.defaults', 'DEFAULT_CONFLICT: defaults exist but this recipe has no slots');
        e.code = 'DEFAULT_CONFLICT'; errors.push(e);
      }
      return;
    }
    const ids = new Set();
    for (const slot of entry.slots) {
      if (ids.has(slot.id)) { const e = error('recipe:' + entry.id + '.slots.' + slot.id, 'DEFAULT_CONFLICT: duplicate slot id in recipe'); e.code = 'DEFAULT_CONFLICT'; errors.push(e); }
      ids.add(slot.id);
      const family = ctx.familyById.get(slot.family);
      if (!family) { const e = error('recipe:' + entry.id + '.slots.' + slot.id + '.family', 'DEFAULT_CONFLICT: slot references an unknown component family ' + slot.family); e.code = 'DEFAULT_CONFLICT'; errors.push(e); continue; }
      if (!slot.default || !isKnownVariant(family, slot.default)) {
        const e = error('recipe:' + entry.id + '.slots.' + slot.id + '.default', 'DEFAULT_CONFLICT: slot default ' + short(slot.default) + ' is not a variant of ' + family.atlas_id + '; refusing a silent family fallback', { dataPaths: ['recipe:' + entry.id + '.slots.' + slot.id + '.default'], expected: family.variants.map((v) => v.id) });
        e.code = 'DEFAULT_CONFLICT'; errors.push(e);
        conflicts.push({ code: 'DEFAULT_CONFLICT', field: e.field, dataPaths: e.dataPaths, message: e.message });
      }
      if (entry.defaults && own(entry.defaults, slot.id) && entry.defaults[slot.id] !== slot.default) {
        const e = error('recipe:' + entry.id + '.defaults.' + slot.id, 'DEFAULT_CONFLICT: defaults says ' + short(entry.defaults[slot.id]) + ' but slot.default says ' + short(slot.default) + '; refusing to choose silently', { dataPaths: ['recipe:' + entry.id + '.defaults.' + slot.id, 'recipe:' + entry.id + '.slots.' + slot.id + '.default'], values: [entry.defaults[slot.id], slot.default] });
        e.code = 'DEFAULT_CONFLICT'; errors.push(e);
        conflicts.push({ code: 'DEFAULT_CONFLICT', field: e.field, dataPaths: e.dataPaths, values: e.values, message: e.message });
      }
    }
    if (entry.defaults) {
      for (const key of Object.keys(entry.defaults)) {
        if (ids.has(key)) continue;
        const e = error('recipe:' + entry.id + '.defaults.' + key, 'DEFAULT_CONFLICT: orphan default for a slot that does not exist');
        e.code = 'DEFAULT_CONFLICT'; errors.push(e);
        conflicts.push({ code: 'DEFAULT_CONFLICT', field: e.field, message: e.message });
      }
    }
  }

  function familyMotionEntries(family) {
    return ((family && family.motions) || []).map((item) => ({
      slug: motionTriggerSlug(item.trigger),
      label: item.trigger,
      preset: String(item.preset || '').toUpperCase(),
    })).filter((item) => item.slug && item.preset);
  }

  function motionPresetMeta(ctx, id) {
    return ((ctx.menu && ctx.menu.motion_presets) || []).find((p) => String(p.id).toUpperCase() === String(id).toUpperCase()) || null;
  }

  function slotMotionInfo(family, local, ctx) {
    const motions = familyMotionEntries(family);
    const def = motions[0] || null;
    const hit = local ? motions.find((m) => m.slug === local.trigger && m.preset === local.preset) : null;
    const eff = hit || def;
    if (!eff) return null;
    const presetMeta = motionPresetMeta(ctx, eff.preset);
    return {
      trigger: eff.slug,
      triggerLabel: eff.label,
      preset: eff.preset,
      presetName: presetMeta ? presetMeta.name : null,
      local: !!hit,
      inherited: !hit,
      source: hit ? 'local override' : 'family default',
    };
  }

  // Validate mot entries against the slot's family contract. The canonical
  // local list contains only non-default pairs; an explicit pair equal to the
  // family's first declared motion is accepted as "inherits" and omitted.
  function validateLocalMotion(parsed, bySlot, ctx, errors, conflicts) {
    const raw = Array.isArray(parsed.mot) ? parsed.mot : [];
    const local = [];
    const seen = new Map();
    const presetIds = Array.isArray(ctx.menu.motion_presets)
      ? new Set(ctx.menu.motion_presets.map((p) => String(p.id).toUpperCase()))
      : null;
    const baseText = parsed.base + (parsed.layouts && parsed.layouts.length ? ' + ' + parsed.layouts.join(' + ') : '');
    for (let i = 0; i < raw.length; i++) {
      const item = raw[i] || {};
      const slotId = String(item.slot || '').trim().toLowerCase();
      const trigger = motionTriggerSlug(String(item.trigger || '').trim());
      const preset = String(item.preset || '').trim().toUpperCase();
      const slot = bySlot.get(slotId);
      if (!slot) {
        errors.push(error(`mot[${i}].slot`, `slot ${short(slotId)} does not exist on ${baseText}`, { expected: [...bySlot.keys()] }));
        continue;
      }
      const family = ctx.familyById.get(slot.family);
      if (!family) {
        errors.push(error(`mot[${i}].slot`, `slot ${slotId} points at unknown family ${slot.family}`));
        continue;
      }
      const motions = familyMotionEntries(family);
      const sameTrigger = motions.filter((m) => m.slug === trigger);
      if (!sameTrigger.length) {
        errors.push(error(`mot[${i}].trigger`, `trigger ${short(item.trigger)} is not declared by ${family.atlas_id} ${family.name_zh} motions`, { expected: [...new Set(motions.map((m) => m.slug))], slot: slotId }));
        continue;
      }
      const allowed = [...new Set(sameTrigger.map((m) => m.preset))];
      if (presetIds && !presetIds.has(preset)) {
        errors.push(error(`mot[${i}].preset`, `unknown motion preset ${short(item.preset)}; allowed for ${slotId} ${trigger}: ${allowed.join(', ')}`, { expected: allowed, slot: slotId, trigger }));
        continue;
      }
      if (!sameTrigger.some((m) => m.preset === preset)) {
        errors.push(error(`mot[${i}].preset`, `preset ${short(item.preset)} is not declared for ${family.atlas_id} ${family.name_zh} trigger ${short(trigger)}`, { expected: allowed, slot: slotId, trigger }));
        continue;
      }
      const rec = { slot: slotId, trigger, preset };
      if (seen.has(slotId)) {
        const prev = seen.get(slotId);
        if (prev.trigger === trigger && prev.preset === preset) continue;
        conflicts.push({ field: `mot[${i}].slot`, slot: slotId, first: prev, second: rec, message: 'two mot commands disagree; the first local motion is not silently replaced' });
        errors.push(error(`mot[${i}].slot`, `conflicting local motion for ${slotId}; use one trigger:preset pair`));
        continue;
      }
      seen.set(slotId, rec);
      const def = motions[0];
      if (def && def.slug === trigger && def.preset === preset) continue;
      local.push(rec);
    }
    return local;
  }

  function validateAgainstMenu(parsed, options) {
    let ctx;
    try { ctx = contextOf(options); } catch (e) { return { ok: false, errors: [error('context', e.message)], parsed }; }
    const errors = [];
    const warnings = [];
    const conflicts = [];
    const seenLayouts = new Set();
    const scope = parsed.scope === 'component' ? 'component' : 'page';
    const base = parsed.base ? ctx.entryById.get(parsed.base) : null;
    if (scope === 'page') {
      if (!base) errors.push(error('base', `unknown Design Menu id ${short(parsed.base)}; no fuzzy matching was attempted`));
      else if (base.section !== 'web' && base.section !== 'app') errors.push(error('base', `base must be a website or app id (WEB-xx / APP-xx), got ${parsed.base} in section ${base.section}`));
    } else if (parsed.base) {
      errors.push(error('base', 'scope=component must not combine a base page; use from=<source entry> and pick=... only'));
    }
    if (scope === 'component' && (parsed.layouts.length || parsed.palette || parsed.type || parsed.references.length || parsed.sets.length)) {
      errors.push(error('scope', 'scope=component is component-only; remove page fields layout/palette/type/refs/set/mot'));
    }
    for (const [i, id] of parsed.layouts.entries()) {
      const e = ctx.entryById.get(id);
      if (!e) errors.push(error(`layout[${i}]`, `unknown Design Menu id ${short(id)}; no fuzzy matching was attempted`));
      else if (e.section !== 'layout') errors.push(error(`layout[${i}]`, `${id} is not a page-layout entry (LAY-xx)`));
      if (seenLayouts.has(id)) errors.push(error(`layout[${i}]`, `duplicate layout ${id}; order must be explicit and unambiguous`));
      seenLayouts.add(id);
    }
    if (parsed.layouts.length > ((ctx.menu.selection_rules && ctx.menu.selection_rules.layout && ctx.menu.selection_rules.layout.max) ?? 2)) errors.push(error('layout', 'too many layouts for the Design Menu selection contract'));
    if (base) validateRecipeDefaults(base, ctx, errors, conflicts);
    for (const id of parsed.layouts) { const le = ctx.entryById.get(id); if (le && le.section === 'layout') validateRecipeDefaults(le, ctx, errors, conflicts); }
    const paletteEntry = parsed.palette ? ctx.entryById.get(parsed.palette) : null;
    if (parsed.palette && (!paletteEntry || paletteEntry.section !== 'palette')) errors.push(error('palette', `unknown colour palette ${short(parsed.palette)}`));
    const typeEntry = parsed.type ? ctx.entryById.get(parsed.type) : null;
    if (parsed.type && (!typeEntry || typeEntry.section !== 'type')) errors.push(error('type', `unknown typography id ${short(parsed.type)}`));
    for (const [i, id] of parsed.references.entries()) {
      const e = ctx.entryById.get(id);
      if (!e) errors.push(error(`refs[${i}]`, `unknown reference ${short(id)}`));
      else if (e.section !== 'reference') errors.push(error(`refs[${i}]`, `${id} is not a reference-shelf entry (REF-xx)`));
    }
    if (parsed.references.length > ((ctx.menu.selection_rules && ctx.menu.selection_rules.reference && ctx.menu.selection_rules.reference.max) ?? 3)) errors.push(error('refs', 'too many references for the Design Menu selection contract'));
    const candidates = base && !errors.some((e) => e.field === 'base') ? slotCandidates(base, parsed.layouts, ctx) : [];
    const bySlot = new Map(candidates.map((s) => [s.id, s]));
    const usedSlots = new Map();
    if (scope === 'page' && base && !errors.some((e) => e.field === 'base')) {
      parsed.mot = validateLocalMotion(parsed, bySlot, ctx, errors, conflicts);
    }
    if (base && !errors.some((e) => e.field === 'base')) {
      for (const [i, dish] of parsed.sets.entries()) {
        const slot = bySlot.get(dish.slot);
        if (!slot) {
          errors.push(error(`set[${i}].slot`, `slot ${short(dish.slot)} does not exist on ${base.id}${parsed.layouts.length ? ` + ${parsed.layouts.join(' + ')}` : ''}`, { expected: [...bySlot.keys()] }));
          continue;
        }
        const familyByAtlas = ctx.familyByAtlas.get(dish.code);
        const familyById = ctx.familyById.get(slot.family);
        if (!familyByAtlas) { errors.push(error(`set[${i}].component`, `unknown component atlas code ${short(dish.code)}; expected ${familyById ? familyById.atlas_id : 'the slot family atlas code'}`)); continue; }
        if (!familyById || familyByAtlas.id !== slot.family) { errors.push(error(`set[${i}].component`, `${dish.code} (${familyByAtlas.name_zh}) does not match slot ${dish.slot} family ${slot.family}${familyById ? ` (${familyById.atlas_id})` : ''}`)); continue; }
        const dishMeta = variantMeta(familyById, dish.variant);
        if (!dishMeta) { errors.push(error(`set[${i}].variant`, `unknown variant ${short(dish.variant)} for ${familyById.atlas_id} ${familyById.name_zh}`, { expected: familyById.variants.map((v) => v.id), hint: 'legacy ids or a valid axis combination (CP-12 outline+pill+block; CP-04 meaning/view)' })); continue; }
        dish.variant = dishMeta.id;
        if (usedSlots.has(dish.slot) && usedSlots.get(dish.slot).variant !== dish.variant) {
          conflicts.push({ field: `set[${i}].slot`, slot: dish.slot, first: usedSlots.get(dish.slot), second: dish, message: 'two set commands disagree; first value is not silently replaced' });
          errors.push(error(`set[${i}].slot`, `conflicting duplicate slot ${dish.slot}; use one explicit value`));
        }
        usedSlots.set(dish.slot, dish);
      }
    }
    // v2.1 component intents: component-only (scope=component, from source, pick style), or
    // borrowed picks attached to a page (page scope + optional @slot target; no slot = pending placement).
    const source = parsed.from ? ctx.entryById.get(parsed.from) : null;
    if (parsed.from && !source) errors.push(error('from', `unknown source Design Menu id ${short(parsed.from)}; no fuzzy matching was attempted`));
    if (source && source.section !== 'web' && source.section !== 'app') errors.push(error('from', `source must be a website or app entry, got ${parsed.from} in section ${source.section}`));
    const pickTaken = new Map();
    for (const [i, pick] of (parsed.picks || []).entries()) {
      const fam = ctx.familyByAtlas.get(pick.code);
      if (!fam) { errors.push(error(`pick[${i}].component`, `unknown component atlas code ${short(pick.code)}`)); continue; }
      if (source && !(source.components || []).includes(fam.id)) errors.push(error(`pick[${i}].component`, `${source.id} has no ${fam.atlas_id} ${fam.name_zh} component to borrow`));
      const pickMeta = variantMeta(fam, pick.variant);
      if (!pickMeta) { errors.push(error(`pick[${i}].variant`, `unknown variant ${short(pick.variant)} for ${fam.atlas_id} ${fam.name_zh}`, { expected: fam.variants.map((v) => v.id), hint: 'legacy ids or a valid axis combination' })); continue; }
      pick.variant = pickMeta.id;
      if (scope === 'component') {
        if (pick.slot) errors.push(error(`pick[${i}].slot`, 'component-only picks cannot name a page slot; add a page base to place a borrow'));
      } else if (pick.slot) {
        const target = bySlot.get(pick.slot);
        if (!target) { errors.push(error(`pick[${i}].slot`, `target slot ${short(pick.slot)} does not exist on ${parsed.base}${parsed.layouts.length ? ` + ${parsed.layouts.join(' + ')}` : ''}`, { expected: [...bySlot.keys()] })); continue; }
        if (target.family !== fam.id) { errors.push(error(`pick[${i}].component`, `${pick.code} does not match target slot ${pick.slot} family ${target.family}`)); continue; }
        const priorSet = usedSlots.get(pick.slot) || pickTaken.get(pick.slot);
        if (priorSet && priorSet.variant !== pick.variant) {
          conflicts.push({ field: `pick[${i}].slot`, slot: pick.slot, first: priorSet, second: pick, message: 'set/pick disagree; the existing value is not silently replaced' });
          errors.push(error(`pick[${i}].slot`, `conflicting value for ${pick.slot}; use one explicit value`));
        }
        pickTaken.set(pick.slot, pick);
      }
    }
    return errors.length ? { ok: false, errors, conflicts, warnings, parsed } : { ok: true, errors: [], conflicts, warnings, parsed };
  }

  // CP-12 axis combinations are canonical variant ids: e.g. outline+pill+block.
  // Legacy ids (solid/outline/pill/ghost/soft/block/loading) map to the same axis tuple.
  function axisGroups(family) { return family && family.axes && Array.isArray(family.axes.groups) ? family.axes.groups : null; }
  function axisDefaults(family) { const out = {}; for (const g of axisGroups(family) || []) out[g.key] = g.default; return out; }
  function axisOption(family, groupKey, value) {
    const g = (axisGroups(family) || []).find((x) => x.key === groupKey);
    return g ? g.options.find((o) => (Array.isArray(o) ? o[0] : o.id) === value) : null;
  }
  function axisValuesFromLegacy(family, id) {
    const legacy = family && family.axes && family.axes.legacy;
    if (!legacy || !Array.isArray(legacy[id])) return null;
    const groups = axisGroups(family); if (!groups) return null;
    const out = {};
    for (let i = 0; i < groups.length; i++) {
      const group = groups[i];
      const val = legacy[id][i];
      if (!group.options.some((o) => (Array.isArray(o) ? o[0] : o.id) === val)) return null;
      out[group.key] = val;
    }
    return out;
  }
  function axisValuesFromId(family, id) {
    const groups = axisGroups(family);
    if (!groups || typeof id !== 'string' || !id) return null;
    if (!id.includes('+')) {
      const legacy = axisValuesFromLegacy(family, id);
      if (legacy) return legacy;
      // A canonical single non-default axis token (e.g. CP-04 meaning=count with view=single) is valid without a plus.
    }
    const out = axisDefaults(family); const seen = new Set();
    for (const token of id.split('+')) {
      let hit = null;
      for (const group of groups) {
        if (group.options.some((o) => (Array.isArray(o) ? o[0] : o.id) === token)) { hit = group; break; }
      }
      if (!hit || seen.has(hit.key)) return null;
      seen.add(hit.key); out[hit.key] = token;
    }
    return out;
  }
  function axisMeaningKey(family) { return (family.axes && family.axes.meaning_key) || 'meaning'; }
  function axisViewKey(family) { return (family.axes && family.axes.view_key) || 'view'; }
  function axesCompatible(family, axes) {
    const compat = family && family.axes && family.axes.compatible;
    if (!compat || !axes) return true;
    const mk = axisMeaningKey(family); const vk = axisViewKey(family);
    if (!axes[mk] || !axes[vk]) return true;
    return Array.isArray(compat[axes[mk]]) && compat[axes[mk]].includes(axes[vk]);
  }
  function composeAxisId(family, axes) {
    const groups = axisGroups(family); if (!groups || !axes) return null;
    for (const group of groups) {
      if (!group.options.some((o) => (Array.isArray(o) ? o[0] : o.id) === axes[group.key])) return null;
    }
    if (!axesCompatible(family, axes)) return null;
    const legacy = (family.axes && family.axes.legacy) || {};
    for (const [id, tuple] of Object.entries(legacy)) {
      if (groups.every((group, i) => tuple[i] === axes[group.key])) return id;
    }
    const tokens = [];
    for (const group of groups) if (axes[group.key] !== group.default) tokens.push(axes[group.key]);
    return tokens.length ? tokens.join('+') : (family.default_variant || 'solid');
  }
  function variantMeta(family, id) {
    if (!family || !id) return null;
    const literal = (family.variants || []).find((v) => v.id === id);
    if (literal) {
      const axes = axisValuesFromLegacy(family, id);
      return { id: literal.id, label: literal.label, hint: literal.hint, legacy: true, axes: axes || null };
    }
    const axes = axisValuesFromId(family, id);
    if (!axes || !axesCompatible(family, axes)) return null;
    const canonical = composeAxisId(family, axes); if (!canonical) return null;
    const groups = axisGroups(family) || [];
    const labels = [];
    for (const group of groups) {
      if (axes[group.key] === group.default && !(family.axes && family.axes.label_all)) continue;
      const opt = group.options.find((o) => (Array.isArray(o) ? o[0] : o.id) === axes[group.key]);
      if (opt) labels.push(Array.isArray(opt) ? opt[1] : opt.label);
    }
    if (!labels.length) {
      const opt = groups[0] && groups[0].options.find((o) => (Array.isArray(o) ? o[0] : o.id) === axes[groups[0].key]);
      if (opt) labels.push(Array.isArray(opt) ? opt[1] : opt.label);
    }
    const classMap = (family.axes && family.axes.class_map) || {};
    const classes = groups.filter((g) => axes[g.key] !== g.default).map((g) => classMap[g.key + '.' + axes[g.key]]).filter(Boolean);
    let hint = classes.length
      ? '组合只改当前槽位：' + classes.join(' ') + '。沿用同一套 tokens / class，不新增大组件。'
      : (family.axes && family.axes.ui_note ? family.axes.ui_note : (literal ? literal.hint : '沿用旧款式的默认轴组合。'));
    const meaningNote = family.axes && family.axes.notes && family.axes.notes[axes[axisMeaningKey(family)]];
    if (meaningNote) hint = meaningNote + ' ' + hint;
    if (family.axes && family.axes.compatible) {
      const vk = axisViewKey(family); const mk = axisMeaningKey(family);
      const compat = family.axes.compatible[axes[mk]] || [];
      hint += ' 可用视图：' + compat.join(' / ') + '。';
      const needs = (family.axes.requires_total || []).filter((v) => !compat.includes(v));
      if (needs.length) hint += ' ' + (family.axes.missing_total_reason || '缺少总量时不能用这些视图。');
    }
    return { id: canonical, label: labels.join(' · '), hint, legacy: false, axes };
  }
  function isKnownVariant(family, id) { return !!variantMeta(family, id); }
  function axisOptions(family) {
    const groups = axisGroups(family); if (!groups) return null;
    return groups.map((g) => ({ key: g.key, label: g.label, default: g.default, options: g.options.map((o) => ({ id: Array.isArray(o) ? o[0] : o.id, label: Array.isArray(o) ? o[1] : o.label })) }));
  }
  function variantClassList(family, id) {
    const meta = variantMeta(family, id); if (!meta) return [];
    if (!family.axes) return [];
    const groups = axisGroups(family) || []; const classMap = family.axes.class_map || {};
    const out = [];
    for (const g of groups) {
      const val = meta.axes && meta.axes[g.key];
      if (val && val !== g.default) {
        const cls = classMap[g.key + '.' + val];
        if (cls) out.push(cls.replace(/^\./, ''));
      }
    }
    return out;
  }
  function variantChangedState(family, id) { const m = variantMeta(family, id); return !!(m && m.axes && m.axes.state === 'loading'); }

  // ONE precedence function, called by the DM2 resolver and by design-menu.js getSlotVariant().
  // Explicit slot pick > family/global component pick > card/scene slot default > family default.
  function pickVariant(input) {
    const family = input && input.family;
    if (!family) return { variant: null, changed: false, source: 'unknown family' };
    const def = input.slotDefault && isKnownVariant(family, input.slotDefault) ? input.slotDefault : family.default_variant;
    if (input.slotPick && isKnownVariant(family, input.slotPick)) return { variant: input.slotPick, source: 'slot override', changed: input.slotPick !== def };
    if (input.familyPick && isKnownVariant(family, input.familyPick)) return { variant: input.familyPick, source: 'family component pick', changed: input.familyPick !== def };
    if (input.slotDefault && isKnownVariant(family, input.slotDefault)) return { variant: input.slotDefault, source: 'scene slot default', changed: false };
    return { variant: family.default_variant, source: 'family default', changed: false };
  }

  function chosenVariantForSlot(slot, setBySlot, family, familyPick) {
    const explicit = setBySlot.get(slot.id);
    const picked = pickVariant({ family, slotDefault: slot.default, slotPick: explicit && explicit.variant, familyPick });
    if (picked.source === 'slot override') picked.source = 'local override · set=' + slot.id + '@' + family.atlas_id + ':' + picked.variant;
    if (picked.source === 'family component pick') picked.source = 'family component pick · only when no slot override';
    return picked;
  }

  function normalizeState(state) {
    if (!state || typeof state !== 'object') return null;
    const selection = state.selection && typeof state.selection === 'object' ? state.selection : null;
    const base = state.base || state.primary || (selection && selection.primary) || null;
    const layouts = state.layouts || (Array.isArray(state.layout) ? state.layout : (selection && Array.isArray(selection.layout) ? selection.layout : []));
    const palette = state.palette || (selection && selection.palette) || null;
    const type = state.type || (selection && selection.type) || null;
    const references = state.references || state.reference || (selection && selection.reference) || [];
    let sets = [];
    if (Array.isArray(state.sets)) sets = state.sets.map((s) => ({ ...s }));
    else {
      const picks = state.slotPicks || {};
      const entryPicks = picks[base] || {};
      sets = Object.keys(entryPicks).map((slot) => ({ slot, variant: entryPicks[slot] }));
    }
    const tuning = state.tuning || {};
    const scope = state.scope === 'component' ? 'component' : 'page';
    const from = state.from ? String(state.from).trim().toUpperCase() : null;
    const picks = Array.isArray(state.picks) ? state.picks.map((pick) => ({
      code: String(pick.code || pick.atlas || '').trim().toUpperCase(),
      variant: String(pick.variant || pick.value || '').trim().toLowerCase(),
      slot: pick.slot || pick.to ? String(pick.slot || pick.to).trim().toLowerCase() : null,
      raw: pick.raw || '',
    })) : [];
    // Local motion can arrive either in the protocol-shaped `mot` array or as
    // the UI's persisted slotMotion map (entryId -> slotId -> {trigger,preset}).
    // Both are normalised to canonical trigger slugs; validation still runs
    // against the slot's family.motions below.
    const mot = [];
    const pushMot = (slot, rec) => {
      if (typeof rec === 'string') {
        const p = parseMot(rec, mot.length);
        if (!p.error) mot.push({ slot: p.item.slot, trigger: p.item.trigger, preset: p.item.preset });
        return;
      }
      if (!rec || typeof rec !== 'object') return;
      const id = String(rec.slot || rec.slotId || rec.id || slot || '').trim().toLowerCase();
      if (!id) return;
      mot.push({
        slot: id,
        trigger: motionTriggerSlug(String(rec.trigger || rec.slug || '').trim()),
        preset: String(rec.preset || '').trim().toUpperCase(),
      });
    };
    if (Array.isArray(state.mot)) {
      for (const rec of state.mot) pushMot('', rec);
    } else if (Array.isArray(state.localMotion)) {
      for (const rec of state.localMotion) pushMot('', rec);
    } else if (state.mot && typeof state.mot === 'object') {
      for (const [slot, rec] of Object.entries(state.mot)) pushMot(slot, rec);
    } else if (state.localMotion && typeof state.localMotion === 'object') {
      for (const [slot, rec] of Object.entries(state.localMotion)) pushMot(slot, rec);
    } else if (state.slotMotion && typeof state.slotMotion === 'object' && base) {
      let bySlot = state.slotMotion;
      if (own(bySlot, base) && bySlot[base] && typeof bySlot[base] === 'object') bySlot = bySlot[base];
      else if (Object.keys(bySlot).some((key) => /^[A-Z]{2,}-\d+$/.test(key))) bySlot = null; // entry-keyed map for other pages: not this base
      for (const [slot, rec] of Object.entries(bySlot || {})) pushMot(slot, rec);
    }
    return {
      version: state.version || null,
      scope, from, picks,
      carry: state.carry === 'palette' ? 'palette' : null,
      base,
      layouts: Array.isArray(layouts) ? [...layouts] : [],
      palette, type,
      references: Array.isArray(references) ? [...references] : [],
      sets,
      mot,
      density: state.density || tuning.density || DEFAULT_DENSITY,
      scale: state.scale || tuning.scale || DEFAULT_SCALE,
      motion: state.motion || 'standard',
      note: typeof state.note === 'string' ? state.note : '',
      componentPicks: state.componentPicks && typeof state.componentPicks === 'object' ? state.componentPicks : {},
    };
  }

  function materializeState(state, options) {
    const ctx = contextOf(options);
    let parsed = normalizeState(state);
    if (!parsed) return { ok: false, errors: [error('state', 'no menu state supplied')], parsed: null, ctx };
    // Attach atlas codes from slot metadata. This is the same validation path the parser uses.
    const enriched = { ...parsed, sets: [] };
    const validationErrors = [];
    if (!parsed.base) {
      return { ok: false, errors: [error('base', 'component-only short codes must still name their source card (base=WEB-xx / APP-xx)')], parsed, ctx };
    }
    const base = ctx.entryById.get(parsed.base);
    if (!base) return { ok: false, errors: [error('base', `unknown Design Menu id ${short(parsed.base)}`)], parsed, ctx };
    const candidates = slotCandidates(base, parsed.layouts, ctx);
    const slotMap = new Map(candidates.map((s) => [s.id, s]));
    for (const [i, set] of parsed.sets.entries()) {
      const slot = slotMap.get(set.slot);
      if (!slot) { validationErrors.push(error(`set[${i}].slot`, `slot ${short(set.slot)} does not exist on ${base.id}`)); continue; }
      const fam = ctx.familyById.get(slot.family);
      if (!fam) { validationErrors.push(error(`set[${i}].slot`, `slot ${set.slot} points at unknown family ${slot.family}`)); continue; }
      const setMeta = variantMeta(fam, set.variant);
      if (!setMeta) { validationErrors.push(error(`set[${i}].variant`, `unknown variant ${short(set.variant)} for ${fam.atlas_id} ${fam.name_zh}`, { expected: fam.variants.map((v) => v.id), hint: 'legacy ids or a valid axis combination (CP-12 outline+pill+block; CP-04 meaning/view)' })); continue; }
      if (set.code && set.code !== fam.atlas_id) { validationErrors.push(error(`set[${i}].component`, `${set.code} does not match slot ${set.slot} (${fam.atlas_id})`)); continue; }
      enriched.sets.push({ slot: set.slot, variant: setMeta.id, code: fam.atlas_id, raw: `${set.slot}@${fam.atlas_id}:${setMeta.id}` });
    }
    if (validationErrors.length) return { ok: false, errors: validationErrors, parsed, ctx };
    const parsedValid = validateAgainstMenu({ ...enriched, sets: enriched.sets.map((s) => ({ ...s })) }, options);
    return Object.assign({}, parsedValid, { normalized: parsed, ctx });
  }

  function buildFallback(parsed, errors) {
    const lines = [FALLBACK_DM1];
    const known = [];
    if (parsed && parsed.base) known.push(parsed.base);
    if (parsed && parsed.layouts) known.push(...parsed.layouts);
    if (parsed && parsed.palette) known.push(parsed.palette);
    if (parsed && parsed.type) known.push(parsed.type);
    if (parsed && parsed.references) known.push(...parsed.references);
    if (known.length) lines.push('已能读出的有序菜单 ID：' + known.join(' + '));
    lines.push('DM2 未通过校验：' + (errors || []).map((e) => `${e.field}: ${e.message}`).join('；'));
    lines.push('回退：请按 DM1 通用说明重述完整选择，再用 menu-lookup.mjs / component-lookup.mjs 读取；不要猜 ID 或款式。');
    return lines.join('\n');
  }

  function resolveComponentOnly(validated, options) {
    const ctx = contextOf(options);
    const p = validated.parsed;
    const source = ctx.entryById.get(p.from);
    const sampleRef = componentSampleRendererRef(ctx.sceneRegistry);
    const picked = p.picks.map((pick) => {
      const family = ctx.familyByAtlas.get(pick.code);
      const meta = variantMeta(family, pick.variant);
      return {
        kind: 'component', from: source.id, fromName: source.name_zh,
        family: family.id, familyName: family.name_zh, atlas: family.atlas_id, atlasName: family.name,
        variant: meta.id, variantLabel: meta.label, to: null, status: 'component-only',
        carryPalette: p.carry === 'palette',
      };
    });
    const colors = {}; const rawRoles = {};
    if (p.carry === 'palette') {
      const roleAlias = { text: 'muted', secondary: 'accent2', highlight: 'accent', 'accent-2': 'accent2', 'accent-3': 'accent2', contrast: 'ink', border: 'line' };
      for (const item of source.palette || []) {
        if (!item || !item.role) continue;
        const tokenRole = roleAlias[item.role] || item.role;
        rawRoles[`--dmp-${item.role}`] = item.hex;
        colors[`--dmp-${tokenRole}`] = item.hex;
      }
    }
    const constraints = [
      '项目 DESIGN.md / tokens / 可访问性 > 我的补充 > 同维度覆盖 > 主风格 > 参考；未选维度沿用项目或主风格。',
      '只用项目语义 tokens；rawMeasures 是原始研究测量，不是可复制成项目 token 的 px。',
      '可交互目标至少 44×44，键盘可达，focus-visible 清楚；状态不只靠颜色表达。',
      'prefers-reduced-motion: reduce 时立即呈现结果状态，移除位移、缩放与循环动画。',
    ];
    if (p.carry === 'palette') constraints.unshift(`只带来源卡 ${source.id} 的配色主题；不带来源字体，也不生成整张官网。`);
    else constraints.unshift('只借组件款式；不沿用来源卡配色、字体，也不生成整张官网。');
    const result = {
      ok: true, protocol: 'DM2', protocolVersion: p.version || minimalProtocolVersion(p),
      manifestVersion: ctx.menu.version || null, normalized: p, canonical: serializeState(p, options),
      scope: 'component', composition: [], components: picked, pendingComponents: picked,
      slots: [], changedSlots: [], tokenMap: { source: p.carry === 'palette' ? source.id : null, colors, rawRoles },
      constraints: [...new Set(constraints)], conflicts: validated.conflicts || [],
      codeRefs: picked.map((c) => {
        const family = ctx.familyById.get(c.family);
        return {
          slot: null, family: c.family, atlas: c.atlas, atlasName: c.atlasName, value: c.variant,
          renderer: sampleRef ? { file: sampleRef.file, symbol: sampleRef.symbol, selector: sampleRef.selector } : null,
          rendererRef: sampleRef,
          evidence: sampleRef ? sampleRef.evidence : null,
          evidenceLabel: sampleRef ? sampleRef.evidenceLabel : null,
          lookup: `node scripts/component-lookup.mjs "${c.atlas}:${c.variant}"`, design: family.design || null, refs: (family.refs || []).map((r) => ({ name: r.name, url: r.url })),
        };
      }),
    };
    if (options && options.explain) result.explain = { sources: picked.map((c) => ({ field: 'pick', source: 'component-only · from=' + c.from, chosen: c.variant, options: (ctx.familyById.get(c.family).variants || []).map((v) => v.id) })), nonDefaultFields: { density: p.density !== DEFAULT_DENSITY, scale: p.scale !== DEFAULT_SCALE, note: !!p.note, picks: picked.length } };
    return result;
  }

  function minimalProtocolVersion(state) {
    if ((state.mot || []).length) return LOCAL_MOTION_PROTOCOL_VERSION;
    if (state.scope === 'component' || (state.picks || []).length || (state.motion && state.motion !== 'standard')) return COMPONENT_PROTOCOL_VERSION;
    return LEGACY_PROTOCOL_VERSION;
  }

  function resolveParsed(validated, options) {
    const opts = options || {};
    if (!validated.ok) return { ok: false, protocol: 'DM2', protocolVersion: PROTOCOL_VERSION, errors: validated.errors, conflicts: validated.conflicts || [], fallbackDM1: buildFallback(validated.parsed, validated.errors), parsed: validated.parsed };
    const ctx = contextOf(opts);
    const p = validated.parsed;
    if (p.scope === 'component') return resolveComponentOnly(validated, opts);
    const base = ctx.entryById.get(p.base);
    const layouts = p.layouts.map((id) => ctx.entryById.get(id));
    const paletteEntry = p.palette ? ctx.entryById.get(p.palette) : null;
    const typeEntry = p.type ? ctx.entryById.get(p.type) : null;
    const references = p.references.map((id) => ctx.entryById.get(id));
    const slotsAll = slotCandidates(base, p.layouts, ctx);
    const setBySlot = new Map();
    for (const s of p.sets) setBySlot.set(s.slot, s);
    const intents = (p.picks || []).map((pick) => {
      const family = ctx.familyByAtlas.get(pick.code);
      const meta = variantMeta(family, pick.variant);
      return { kind: 'component', from: p.from, fromName: ctx.entryById.get(p.from) ? ctx.entryById.get(p.from).name_zh : p.from, family: family.id, familyName: family.name_zh, atlas: family.atlas_id, atlasName: family.name, variant: meta.id, variantLabel: meta.label, to: pick.slot || null, status: pick.slot ? 'placed' : 'pending', carryPalette: p.carry === 'palette' };
    });
    const intentBySlot = new Map(intents.filter((c) => c.to).map((c) => [c.to, c]));
    const familyPicks = (p.componentPicks && p.componentPicks[p.base]) || {};
    const motBySlot = new Map((p.mot || []).map((m) => [m.slot, m]));
    const slotResults = slotsAll.map((slot) => {
      const family = ctx.familyById.get(slot.family);
      const chosen = intentBySlot.has(slot.id)
        ? { variant: intentBySlot.get(slot.id).variant, source: 'borrowed component · from=' + p.from, changed: intentBySlot.get(slot.id).variant !== (slot.default || family.default_variant) }
        : chosenVariantForSlot(slot, setBySlot, family, familyPicks[slot.family]);
      const ownerEntry = ctx.entryById.get(slot.owner) || null;
      const rendererRef = slotRendererRef(ownerEntry, slot.id, ctx.sceneRegistry);
      return {
        slot: slot.id,
        owner: slot.owner,
        family: family.id,
        atlas: family.atlas_id,
        label: slot.label || slot.id,
        default: slot.default || family.default_variant,
        value: chosen.variant,
        source: chosen.source,
        changed: chosen.changed,
        component: `${family.atlas_id}:${chosen.variant}`,
        rendererRef,
        evidence: rendererRef ? rendererRef.evidence : null,
        evidenceLabel: rendererRef ? rendererRef.evidenceLabel : null,
        motion: slotMotionInfo(family, motBySlot.get(slot.id) || null, ctx),
      };
    });
    const changedSlots = slotResults.filter((s) => s.changed);
    const localMotion = (p.mot || []).map((m) => {
      const slot = slotResults.find((s) => s.slot === m.slot);
      const family = ctx.familyById.get(slot.family);
      const motions = familyMotionEntries(family);
      const hit = motions.find((x) => x.slug === m.trigger && x.preset === m.preset) || null;
      const def = motions[0] || null;
      const presetMeta = motionPresetMeta(ctx, m.preset);
      return {
        slot: m.slot,
        owner: slot.owner,
        family: slot.family,
        atlas: slot.atlas,
        trigger: m.trigger,
        triggerLabel: hit ? hit.label : null,
        preset: m.preset,
        presetName: presetMeta ? presetMeta.name : null,
        default: def ? { trigger: def.slug, triggerLabel: def.label, preset: def.preset } : null,
        source: 'local override',
      };
    });
    const conflicts = validated.conflicts || [];
    const composition = [
      { kind: 'primary', id: base.id, name_zh: base.name_zh, section: base.section },
      ...layouts.map((e) => ({ kind: 'layout', id: e.id, name_zh: e.name_zh, section: e.section })),
      ...(paletteEntry ? [{ kind: 'palette', id: paletteEntry.id, name_zh: paletteEntry.name_zh, section: paletteEntry.section }] : []),
      ...(typeEntry ? [{ kind: 'type', id: typeEntry.id, name_zh: typeEntry.name_zh, section: typeEntry.section }] : []),
      ...references.map((e) => ({ kind: 'reference', id: e.id, name_zh: e.name_zh, section: e.section })),
    ];
    const themePalette = (paletteEntry && paletteEntry.palette) || base.palette || [];
    const colors = {};
    const rawRoles = {};
    const roleAlias = { text: 'muted', secondary: 'accent2', highlight: 'accent', 'accent-2': 'accent2', 'accent-3': 'accent2', contrast: 'ink', border: 'line' };
    for (const item of themePalette) {
      if (!item || !item.role) continue;
      const tokenRole = roleAlias[item.role] || item.role;
      rawRoles[`--dmp-${item.role}`] = item.hex;
      colors[`--dmp-${tokenRole}`] = item.hex;
    }
    if (paletteEntry && paletteEntry.bg) colors['--dmp-bg'] = paletteEntry.bg;
    const themeSource = paletteEntry ? paletteEntry.id : base.id;
    const displayType = (typeEntry && (typeEntry.display || typeEntry.body)) || (base.type && base.type.display) || '';
    const bodyType = (typeEntry && (typeEntry.body || typeEntry.display)) || (base.type && base.type.body) || '';
    if (displayType) colors['--dmp-font-display'] = displayType;
    if (bodyType) colors['--dmp-font-body'] = bodyType;
    const constraints = [];
    for (const slot of slotResults) {
      const family = ctx.familyById.get(slot.family);
      if (family && family.notes && family.notes.a11y) constraints.push(...family.notes.a11y.map((t) => (`${slot.slot}: ${t}`)));
      if (slot.family === 'button' && slot.value === 'loading') constraints.push(`${slot.slot}: loading is a state; disable to prevent duplicate submit, then restore focus after the result.`);
      if (slot.family === 'number' && /ring|progress|bars/.test(slot.value)) constraints.push(`${slot.slot}: ${slot.value} needs a known total or unit for an honest fill; otherwise explain and use a plain value.`);
    }
    const globalConstraints = [
      '项目 DESIGN.md / tokens / 可访问性 > 我的补充 > 同维度覆盖 > 主风格 > 参考；未选维度沿用项目或主风格。',
      '只用项目语义 tokens；rawMeasures 是原始研究测量，不是可复制成项目 token 的 px。',
      '可交互目标至少 44×44，键盘可达，focus-visible 清楚；状态不只靠颜色表达。',
      'prefers-reduced-motion: reduce 时立即呈现结果状态，移除位移、缩放与循环动画。',
    ];
    constraints.push(...globalConstraints);
    const tokenMap = { source: themeSource, colors, rawRoles };
    if (typeEntry && typeEntry.display) tokenMap['--dmp-font-display'] = typeEntry.display;
    if (typeEntry && typeEntry.body) tokenMap['--dmp-font-body'] = typeEntry.body;
    const result = {
      ok: true,
      protocol: 'DM2',
      protocolVersion: p.version || minimalProtocolVersion(p),
      manifestVersion: ctx.menu.version || null,
      normalized: p,
      canonical: serializeState(p, opts),
      composition,
      slots: slotResults,
      changedSlots,
      localMotion,
      tokenMap,
      constraints: [...new Set(constraints)],
      codeRefs: slotResults.map((s) => {
        const family = ctx.familyById.get(s.family);
        return {
          slot: s.slot, family: family.id, atlas: family.atlas_id, atlasName: family.name, value: s.value,
          renderer: s.rendererRef ? { file: s.rendererRef.file, symbol: s.rendererRef.symbol, selector: s.rendererRef.selector } : null,
          rendererRef: s.rendererRef,
          evidence: s.evidence,
          evidenceLabel: s.evidenceLabel,
          lookup: `node scripts/component-lookup.mjs "${family.atlas_id}:${s.value}"`,
          design: family.design || null, refs: (family.refs || []).map((r) => ({ name: r.name, url: r.url })),
        };
      }),
      conflicts,
      scope: 'page',
      components: intents,
      pendingComponents: intents.filter((c) => c.status === 'pending'),
    };
    if (p.carry === 'palette' && intents.length) {
      result.constraints.push(`借用配色：${intents.filter((c) => c.carryPalette).map((c) => `${c.atlas}:${c.variant} ← ${c.from}`).join('、')}（只带来源卡配色；字体仍用主风格或项目）。`);
      const src = ctx.entryById.get(p.from);
      const alias = { text: 'muted', secondary: 'accent2', highlight: 'accent', 'accent-2': 'accent2', 'accent-3': 'accent2', contrast: 'ink', border: 'line' };
      const cc = {}; const rr = {};
      for (const item of (src && src.palette) || []) {
        if (!item || !item.role) continue;
        rr[`--dmp-${item.role}`] = item.hex;
        cc[`--dmp-${alias[item.role] || item.role}`] = item.hex;
      }
      result.componentTokenMap = intents.filter((c) => c.carryPalette).map((c) => ({ atlas: c.atlas, variant: c.variant, to: c.to, source: p.from, colors: cc, rawRoles: rr }));
    }
    if (intents.some((c) => c.status === 'pending')) result.constraints.push(`待放置组件：${intents.filter((c) => c.status === 'pending').map((c) => `${c.from} ${c.atlas}:${c.variant}`).join('、')}；目标页 ${p.base} 没有匹配槽位，不要猜位置或扩展成整页。`);
    if (opts.explain) {
      result.explain = {
        sources: slotsAll.map((slot) => {
          const family = ctx.familyById.get(slot.family);
          const picked = intentBySlot.get(slot.id);
          const chosen = picked ? { variant: picked.variant, source: 'borrowed component · from=' + p.from } : chosenVariantForSlot(slot, setBySlot, family, familyPicks[slot.family]);
          return { field: `slot:${slot.id}`, chosen: chosen.variant, source: chosen.source, default: slot.default || family.default_variant, familyDefault: family.default_variant, familyPick: familyPicks[slot.family] || null, borrowedFrom: picked ? p.from : null, options: family.variants.map((v) => v.id), owner: slot.owner };
        }),
        alternatives: slotResults.map((s) => {
          const family = ctx.familyById.get(s.family);
          return { slot: s.slot, chosen: s.value, alternatives: family.variants.filter((v) => v.id !== s.value).map((v) => ({ variant: v.id, label: v.label })) };
        }),
        rawMeasures: [{
          source: `${base.id}.type.scale_note`,
          note: 'Original research measurement only; never write these raw site px values into project tokens.',
          value: base.type && base.type.scale_note ? base.type.scale_note : null,
        }],
        localMotion: localMotion.map((m) => {
          const family = ctx.familyById.get(m.family);
          return {
            field: `mot:${m.slot}`, chosen: `${m.trigger}:${m.preset}`, triggerLabel: m.triggerLabel,
            default: familyMotionEntries(family)[0] ? `${familyMotionEntries(family)[0].slug}:${familyMotionEntries(family)[0].preset}` : null,
            options: familyMotionEntries(family).map((x) => `${x.slug}:${x.preset}`),
          };
        }),
        nonDefaultFields: { density: p.density !== DEFAULT_DENSITY, scale: p.scale !== DEFAULT_SCALE, note: !!p.note, slots: changedSlots.length, localMotion: localMotion.length },
      };
    }
    return result;
  }

  function resolveState(state, options) {
    const normalized = normalizeState(state);
    if (normalized && (normalized.scope === 'component' || normalized.picks.length)) {
      let code;
      try { code = serializeState(state, options); } catch (error) { return { ok: false, protocol: 'DM2', protocolVersion: PROTOCOL_VERSION, errors: [error('state', error.message || String(error))], conflicts: [] }; }
      return resolveDM2(code, options);
    }
    const m = materializeState(state, options);
    if (!m.ok) return { ok: false, protocol: 'DM2', protocolVersion: PROTOCOL_VERSION, errors: m.errors, conflicts: m.conflicts || [], fallbackDM1: buildFallback(m.parsed, m.errors) };
    const parsedForResolve = { ...m.parsed, base: m.parsed.base, layouts: m.parsed.layouts, sets: m.sets };
    return resolveParsed(m, options);
  }

  function resolveDM2(code, options) {
    const parsed = parseDM2(code, options);
    if (!parsed.ok) return { ok: false, protocol: 'DM2', protocolVersion: PROTOCOL_VERSION, errors: parsed.errors, conflicts: parsed.conflicts || [], fallbackDM1: buildFallback(parsed.parsed, parsed.errors), parsed: parsed.parsed };
    return resolveParsed(parsed, options);
  }

  function canonicalOrder(state) {
    return {
      base: state.base,
      layouts: [...(state.layouts || [])],
      palette: state.palette || null,
      type: state.type || null,
      references: [...(state.references || [])],
      sets: [...(state.sets || [])],
      density: state.density || DEFAULT_DENSITY,
      scale: state.scale || DEFAULT_SCALE,
      note: state.note || '',
    };
  }

  function localMotionForSerialize(s, ctx) {
    const raw = Array.isArray(s.mot) ? s.mot : [];
    if (!raw.length) return [];
    if (s.scope === 'component' || !s.base) throw new Error('mot= is only valid on a page scope with a base page');
    const base = ctx.entryById.get(s.base);
    if (!base) throw new Error(`cannot serialize mot: unknown base ${s.base}`);
    const bySlot = new Map(slotCandidates(base, s.layouts, ctx).map((x) => [x.id, x]));
    const errors = [];
    const conflicts = [];
    const local = validateLocalMotion({ base: s.base, layouts: s.layouts, mot: raw }, bySlot, ctx, errors, conflicts);
    if (errors.length) throw new Error(`${errors[0].field}: ${errors[0].message}`);
    return local;
  }

  function serializeState(state, options) {
    const s = normalizeState(state);
    if (!s) throw new Error('serializeDM2 requires a menu state');
    if (s.scope !== 'component' && !s.base) throw new Error('serializeDM2 requires state.base (or selection.primary) for page scope');
    if (s.scope === 'component' && s.base) throw new Error('component scope cannot serialize a base page');
    if (s.picks.length && !s.from) throw new Error('serializeDM2 requires from=<source entry> for pick records');
    if (s.picks.length && !(s.scope === 'component')) {
      if (Array.isArray(state.picks) && state.picks.some((pick) => pick.from && String(pick.from).toUpperCase() !== s.from)) throw new Error('v2.1.0 draft can only carry picks from one source; split or use DM1');
    }
    const ctx = contextOf(options);
    const mot = localMotionForSerialize(s, ctx);
    const v21 = s.scope === 'component' || s.picks.length > 0 || (s.motion && s.motion !== 'standard');
    const version = mot.length ? LOCAL_MOTION_PROTOCOL_VERSION : (v21 ? COMPONENT_PROTOCOL_VERSION : LEGACY_PROTOCOL_VERSION);
    const parts = ['DM2', `v=${version}`];
    if (s.scope === 'component') parts.push('scope=component');
    if (s.base) parts.push(`base=${s.base}`);
    if (s.layouts.length) parts.push(`layout=${s.layouts.join(',')}`);
    if (s.palette) parts.push(`palette=${s.palette}`);
    if (s.type) parts.push(`type=${s.type}`);
    if (s.references.length) parts.push(`refs=${s.references.join(',')}`);
    for (const set of s.sets) {
      const code = set.code || (() => { const slot = slotCandidates(ctx.entryById.get(s.base), s.layouts, ctx).find((x) => x.id === set.slot); const fam = slot && ctx.familyById.get(slot.family); return fam ? fam.atlas_id : ''; })();
      if (!code) throw new Error(`cannot serialize slot ${set.slot}: not found on ${s.base}`);
      parts.push(`set=${set.slot}@${code}:${set.variant}`);
    }
    if (s.picks.length) {
      parts.push(`from=${s.from}`);
      for (const pick of s.picks) {
        if (!pick.code) throw new Error('cannot serialize pick: component atlas code is missing');
        parts.push(`pick=${pick.code}:${pick.variant}${pick.slot ? '@' + pick.slot : ''}`);
      }
      if (s.carry === 'palette') parts.push('carry=palette');
    }
    if (s.density !== DEFAULT_DENSITY) parts.push(`density=${s.density}`);
    if (s.scale !== DEFAULT_SCALE) parts.push(`scale=${s.scale}`);
    if (s.motion && s.motion !== 'standard') parts.push(`motion=${s.motion}`);
    if (mot.length) parts.push(`mot=${mot.map((m) => `${m.slot}@${m.trigger}:${m.preset}`).join(',')}`);
    if (s.note) parts.push(`note=${JSON.stringify(s.note)}`);
    return parts.join(' ');
  }

  // The short-code path is intentionally measured separately from lookup output and injected specs.
  function measure(code) {
    const text = typeof code === 'string' ? code : JSON.stringify(code);
    return {
      chars: Array.from(text).length,
      bytesUtf8: typeof Buffer !== 'undefined' ? Buffer.byteLength(text, 'utf8') : new TextEncoder().encode(text).length,
      tokens: { status: 'not-measured', reason: 'no model tokenizer is bundled; do not present chars as tokens' },
    };
  }

  function diffCodes(beforeCode, afterCode, options) {
    const a = resolveDM2(beforeCode, options);
    const b = resolveDM2(afterCode, options);
    if (!a.ok) return { ok: false, errors: a.errors };
    if (!b.ok) return { ok: false, errors: b.errors };
    const changed = [];
    for (const [i, slot] of b.slots.entries()) {
      const prev = a.slots.find((s) => s.slot === slot.slot);
      if (!prev || prev.value !== slot.value) changed.push({ slot: slot.slot, from: prev ? prev.value : null, to: slot.value });
    }
    const sameVersion = a.protocolVersion === b.protocolVersion && a.manifestVersion === b.manifestVersion;
    const sameContext = ['layouts', 'palette', 'type', 'references', 'density', 'scale', 'motion', 'note', 'scope', 'from', 'picks', 'carry', 'mot']
      .every((key) => JSON.stringify(a.normalized[key]) === JSON.stringify(b.normalized[key]));
    const shouldDelta = sameVersion && changed.length && a.normalized.base === b.normalized.base && sameContext;
    const delta = shouldDelta ? `DM2 v=${minimalProtocolVersion(b.normalized)} base=${b.normalized.base} set=${changed.map((c) => `${c.slot}@${(b.slots.find((s) => s.slot === c.slot) || {}).atlas}:${c.to}`).join(' ')}` : null;
    return { ok: true, sameVersion, changed, delta, full: b.canonical };
  }

  function loadDataFromDisk(rootDir) {
    if (typeof require !== 'function') throw new Error('loadDataFromDisk is Node-only');
    const fs = require('fs'); const path = require('path'); const vm = require('vm');
    const root = rootDir || path.resolve(__dirname, '..');
    const file = path.join(root, 'design-menu.data.js');
    const code = fs.readFileSync(file, 'utf8');
    const sandbox = { window: {} };
    vm.runInNewContext(code, sandbox, { filename: file });
    return sandbox.window.DESIGN_MENU;
  }

  function formatSummary(r) {
    if (!r.ok) {
      return ['DM2 FAILED', ...r.errors.map((e) => `- ${e.field}: ${e.message}`), 'DM1 fallback:', r.fallbackDM1].join('\n');
    }
    const lines = [];
    lines.push(`DM2 ✓ v${r.protocolVersion} · manifest v${r.manifestVersion}`);
    lines.push(r.scope === 'component' ? '范围: 仅组件点菜（不生成整页）' : '范围: 整页');
    if (r.components && r.components.length) {
      lines.push('组件: ' + r.components.map((c) => `${c.atlas}:${c.variant} ← ${c.from}${c.carryPalette ? ' · 连来源配色' : ''}${c.status === 'pending' ? ' → 待放置（未指定 slot）' : c.to ? ` → ${c.to}` : ''}`).join(' · '));
    }
    if (r.scope !== 'component') {
      lines.push('构图: ' + r.composition.map((x) => `${x.id} ${x.name_zh}`).join(' → '));
      if (r.changedSlots.length) {
        lines.push('槽位: ' + r.changedSlots.map((s) => `${s.slot}=${s.atlas}:${s.value} (默认 ${s.default})`).join(' · ') + (r.slots.length > r.changedSlots.length ? ` · 其余 ${r.slots.length - r.changedSlots.length} 槽继承默认` : ''));
      } else lines.push('槽位: 无非默认改款');
      if (r.localMotion && r.localMotion.length) {
        lines.push('局部动效: ' + r.localMotion.map((m) => `${m.slot} @ ${m.trigger} / ${m.preset}`).join(' · ') + ' · 其余槽位继承家族默认');
      }
    } else {
      lines.push('槽位: 仅组件，没有页面槽位；不得补出页面 base');
    }
    if (r.scope === 'component') {
      lines.push(r.tokenMap.source ? `tokens: 只沿用 ${r.tokenMap.source} 的配色（不透传来源字体）` : 'tokens: 仅组件，站点中性主题；不沿用来源配色或字体');
    } else {
      const colors = Object.entries(r.tokenMap.colors).filter(([k]) => !k.includes('font')).map(([k, v]) => `${k.replace('--dmp-', '')}:${v}`).join(' ');
      const fd = r.tokenMap.colors['--dmp-font-display']; const fb = r.tokenMap.colors['--dmp-font-body'];
      lines.push('tokens: ' + colors + (fd ? ` · type ${fd === fb ? fd : fd + '/' + fb}` : ''));
    }
    const carried = (r.components || []).filter((c) => c.carryPalette);
    if (r.scope === 'page' && carried.length) lines.push('组件配色: ' + carried.map((c) => `${c.atlas}:${c.variant} ← ${c.from}`).join(' · ') + '（逐项连来源配色）');
    const changedNames = r.changedSlots.map((s) => s.slot);
    for (const name of changedNames) {
      const cs = r.constraints.filter((c) => c.startsWith(name + ': ')).map((c) => c.slice(name.length + 2)
        .replace('落地用原生 button；图标按钮加 aria-label。', '原生 button；图标 aria-label。')
        .replace('可点击区域至少 44×44，按压缩放不能替代 focus-visible。', '≥44×44；focus-visible。')
        .replace('图标按钮加 aria-label。', '图标 aria-label。')
        .replace('；图标 aria-label。', '/图标 aria-label。'));
      if (cs.length) lines.push(`约束 ${name}: ` + cs.join(' '));
    }
    const tuning = [];
    if (r.normalized.density !== DEFAULT_DENSITY) tuning.push('density=' + r.normalized.density);
    if (r.normalized.scale !== DEFAULT_SCALE) tuning.push('scale=' + r.normalized.scale);
    if (r.normalized.motion !== 'standard') tuning.push('motion=' + r.normalized.motion);
    if (tuning.length) lines.push('微调: ' + tuning.join(' '));
    if (r.normalized.note) lines.push('补充: ' + r.normalized.note);
    if (r.constraints.length) lines.push('全局: 语义 tokens、rawPx 不回写；≥44×44 键盘可达；状态不只靠色；reduced-motion 直接出结果');
    const refsToShow = r.codeRefs.filter((c) => (c.slot ? changedNames.includes(c.slot) : r.components && r.components.length));
    for (const c of refsToShow) {
      const rr = c.rendererRef || c.renderer;
      if (!rr || !rr.symbol) { lines.push(`代码: 未登记 rendererRef · ${c.atlas}:${c.value}`); continue; }
      lines.push(`代码: ${rr.file}#${rr.symbol}${rr.selector ? ' ' + rr.selector : ''} · ${c.atlas}:${c.value}${c.evidence ? ` · ${c.evidenceLabel || EVIDENCE_LABELS[c.evidence] || c.evidence}` : ''}`);
    }
    const evidenceItems = [];
    const evidenceSeen = new Set();
    const addEvidence = (key, evidence, label) => {
      if (!evidence || evidenceSeen.has(key)) return;
      evidenceSeen.add(key);
      evidenceItems.push(`${key}=${label || EVIDENCE_LABELS[evidence] || evidence}`);
    };
    for (const c of refsToShow) addEvidence(c.slot || c.atlas, c.evidence, c.evidenceLabel);
    for (const m of r.localMotion || []) {
      const slot = r.slots.find((x) => x.slot === m.slot);
      if (slot) addEvidence(slot.slot, slot.evidence, slot.evidenceLabel);
    }
    if (evidenceItems.length) lines.push('证据: ' + evidenceItems.join(' · ') + '（演示＝仅检查器重播，非真实事件触发）');
    if (r.conflicts.length) lines.push('冲突: ' + JSON.stringify(r.conflicts));
    return lines.join('\n');
  }

  function cli(argv) {
    const fs = require('fs'); const path = require('path');
    let explain = false, jsonMode = false, stateFile = null, emit = false, input = '';
    for (let i = 0; i < argv.length; i++) {
      const a = argv[i];
      if (a === '--explain') explain = true;
      else if (a === '--json') jsonMode = true;
      else if (a === '--state') stateFile = argv[++i];
      else if (a === '--emit') emit = true;
      else if (a === '-h' || a === '--help') { console.log('node scripts/design-menu-dm2.js "DM2 v=2.0.0 base=..." [--json|--explain] | --state state.json [--emit]'); return 0; }
      else input = (input ? input + ' ' : '') + a;
    }
    const menu = loadDataFromDisk(path.resolve(__dirname, '..'));
    let result;
    if (stateFile) {
      const st = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
      const code = serializeState(st, { menu });
      if (emit) { console.log(code); return 0; }
      result = resolveDM2(code, { menu, explain });
      result.code = code;
      result.measure = measure(code);
    } else {
      result = resolveDM2(input, { menu, explain });
      result.measure = measure(input);
    }
    if (!result.ok || jsonMode || explain) console.log(JSON.stringify(result, null, 2));
    else console.log(formatSummary(result));
    return result.ok ? 0 : 2;
  }

  const api = { PROTOCOL_VERSION, COMPONENT_PROTOCOL_VERSION, LOCAL_MOTION_PROTOCOL_VERSION, DEFAULT_DENSITY, DEFAULT_SCALE, EVIDENCE_LABELS, SCENE_REGISTRY: SCENE_REGISTRY_FALLBACK, sceneRegistryFor, motionTriggerSlug, pickVariant, variantMeta, isKnownVariant, axisOptions, axesCompatible, variantClassList, axisValuesFromId, composeAxisId, parseDM2, listSlots, resolveDM2, resolveState, serializeState: serializeState, serializeDM2: serializeState, diffCodes, measure, loadDataFromDisk, buildFallback, formatSummary };
  if (typeof require === 'function' && require.main === module) {
    try { process.exitCode = cli(process.argv.slice(2)); } catch (e) { console.error(e && e.stack || e); process.exitCode = 1; }
  }
  return api;
});
