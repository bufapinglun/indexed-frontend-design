#!/usr/bin/env node
/**
 * design-check.mjs — static token audit + Playwright render audit.
 *
 * Static pass:
 *   • rejects raw px/rem/em spacing, radius, font-size, line-height, component sizes
 *   • rejects raw color literals and shadows outside the generated token file
 *   • validates media-query widths against design breakpoints
 *   • validates viewport meta, lang, img alt, focus-visible
 *   • flags unknown CSS custom properties
 *
 * Render pass (Playwright + system Chrome):
 *   • screenshots at configured viewports (full page)
 *   • horizontal overflow + offending elements
 *   • computed spacing / radius / type scale / control heights
 *   • heading hierarchy + visual size ordering
 *   • WCAG contrast (normal and large text)
 *   • touch-target minimum (44px; inline text links exempt)
 *   • alignment of top-level containers and stacked block children
 *   • section/card breathing room and prose line length
 *   • accessible names for buttons, links, inputs, and SVGs
 *
 * Usage:
 *   node design-check.mjs                      # config-driven audit + render
 *   node design-check.mjs --file page.html     # audit + render one page
 *   node design-check.mjs --files a.html,b.html --theme paper,ink
 *   node design-check.mjs --static-only
 *   node design-check.mjs --render-only
 *   node design-check.mjs --strict             # warnings fail too
 *   node design-check.mjs --selftest           # verify checker detection rules
 */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { createRequire } from 'node:module';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const SKILL_DIR = path.resolve(SCRIPT_DIR, '..');
const DEFAULT_VIEWPORTS = [
  { name: 'xs', width: 320, height: 568, touch: true },
  { name: 'mobile', width: 375, height: 812, touch: true },
  { name: 'tablet', width: 768, height: 1024, touch: true },
  { name: 'desktop', width: 1440, height: 900, touch: false }
];
const DEFAULT_RULES = {
  minTextPx: 12,
  minTouchTargetPx: 44,
  minContrastNormal: 4.5,
  minContrastLarge: 3.0,
  maxBodyLineLengthEm: 42,
  minSectionPaddingPx: 32,
  minCardPaddingPx: 16,
  allowedMediaBreakpointsPx: [600, 840, 1200, 1600],
  ignoreSelectors: ['.ds-skip-link', '.ds-visually-hidden', '.ds-sr-only']
};
const DEFAULT_EXCLUDE = [
  'node_modules/**', '.git/**', '.design/**', 'dist/**', 'build/**',
  'coverage/**', '.next/**', '.venv/**', '**/node_modules/**', '**/build/**',
  '**/dist/**', '**/assets/selftest/**'
];
const SPACING_PROPS = new Set([
  'margin', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left',
  'margin-inline', 'margin-inline-start', 'margin-inline-end',
  'margin-block', 'margin-block-start', 'margin-block-end',
  'padding', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
  'padding-inline', 'padding-inline-start', 'padding-inline-end',
  'padding-block', 'padding-block-start', 'padding-block-end',
  'gap', 'row-gap', 'column-gap',
  'top', 'right', 'bottom', 'left', 'inset',
  'inset-block', 'inset-block-start', 'inset-block-end',
  'inset-inline', 'inset-inline-start', 'inset-inline-end'
]);
const EDGE_PROPS = new Set([
  'top', 'right', 'bottom', 'left', 'inset',
  'inset-block', 'inset-block-start', 'inset-block-end',
  'inset-inline', 'inset-inline-start', 'inset-inline-end'
]);
const RADIUS_PROPS = new Set([
  'border-radius', 'border-top-left-radius', 'border-top-right-radius',
  'border-bottom-left-radius', 'border-bottom-right-radius',
  'border-start-start-radius', 'border-start-end-radius',
  'border-end-start-radius', 'border-end-end-radius'
]);
const SIZE_PROPS = new Set(['width', 'height', 'min-width', 'min-height', 'max-width', 'max-height']);
const BORDER_PROPS = new Set([
  'border', 'border-top', 'border-right', 'border-bottom', 'border-left',
  'border-inline', 'border-block', 'border-width'
]);
const RAW_LEN_RE = /(?:\d+(?:\.\d+)?|\.\d+)(?:px|rem|em)\b/i;
const RAW_LEN_GLOBAL_RE = /(?:\d+(?:\.\d+)?|\.\d+)(?:px|rem|em)\b/gi;
const RAW_COLOR_RE = /(#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\()/;
const AUDITED_PROPS = new Set([
  ...SPACING_PROPS, ...RADIUS_PROPS, ...SIZE_PROPS, ...BORDER_PROPS,
  'font-size', 'font', 'line-height', 'box-shadow', 'outline', 'outline-width',
  'color', 'background', 'background-color', 'background-image',
  'border-color', 'border-top-color', 'border-right-color', 'border-bottom-color', 'border-left-color',
  'outline-color', 'fill', 'stroke', 'text-decoration-color', 'caret-color', 'accent-color'
]);

// ── CLI ────────────────────────────────────────────────────────────────────
function parseArgs(argv) {
  const args = {
    root: null, config: null, tokens: null, files: [], urls: [], themes: null,
    viewports: null, staticOnly: false, renderOnly: false, strict: false,
    noScreenshots: false, outDir: null, selftest: false, help: false
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => {
      if (i + 1 >= argv.length) throw new Error(`Missing value for ${a}`);
      return argv[++i];
    };
    if (a === '--root') args.root = next();
    else if (a === '--config') args.config = next();
    else if (a === '--tokens') args.tokens = next();
    else if (a === '--file') args.files.push(...next().split(',').map((s) => s.trim()).filter(Boolean));
    else if (a === '--files') args.files.push(...next().split(',').map((s) => s.trim()).filter(Boolean));
    else if (a === '--url') args.urls.push(next());
    else if (a === '--theme' || a === '--themes') args.themes = next().split(',').map((s) => s.trim()).filter(Boolean);
    else if (a === '--viewports') args.viewports = parseViewportList(next());
    else if (a === '--static-only') args.staticOnly = true;
    else if (a === '--render-only') args.renderOnly = true;
    else if (a === '--strict') args.strict = true;
    else if (a === '--no-screenshots') args.noScreenshots = true;
    else if (a === '--out-dir') args.outDir = next();
    else if (a === '--selftest') args.selftest = true;
    else if (a === '-h' || a === '--help') args.help = true;
    else throw new Error(`Unknown argument: ${a}`);
  }
  if (args.staticOnly && args.renderOnly) throw new Error('Use either --static-only or --render-only, not both.');
  return args;
}

function printHelp() {
  console.log(`design-check.mjs — design token + rendered visual audit

Usage:
  node design-check.mjs [options]

Options:
  --root <dir>            Project root (auto-detected by DESIGN.tokens.json)
  --config <file>         Config file (default <root>/design.config.json)
  --tokens <file>         Token JSON (default <root>/DESIGN.tokens.json)
  --file <path>           Audit and render one file (repeatable; comma-separated allowed)
  --files <a,b>           Alias for --file
  --url <url>             Render a running page instead of local files (repeatable)
  --theme <paper,ink>     Theme(s) to append as ?theme= when rendering files
  --viewports <list>      e.g. 320x568,375x812,768x1024,1440x900
  --static-only           Skip Playwright render checks
  --render-only           Skip static source checks
  --strict                Treat warnings as failures (exit 2)
  --no-screenshots        Do not write PNG screenshots
  --out-dir <dir>         Output folder (default <root>/.design)
  --selftest              Run detection self-test on bundled fixture
  -h, --help              Show this help

Exit codes:
  0 = no errors (warnings allowed unless --strict)
  1 = one or more errors
  2 = --strict and one or more warnings`);
}

function parseViewportList(value) {
  return value.split(',').map((raw) => {
    const s = raw.trim();
    const m = /^(?:([a-zA-Z0-9_-]+):)?(\d+)x(\d+)$/.exec(s);
    if (!m) throw new Error(`Invalid viewport "${s}". Use [name:]WIDTHxHEIGHT, e.g. mobile:375x812.`);
    const width = Number(m[2]);
    const height = Number(m[3]);
    return { name: m[1] || `vp-${width}`, width, height, touch: width < 1024 };
  });
}

// ── Shared utilities ───────────────────────────────────────────────────────
function findProjectRoot(startDir) {
  let dir = path.resolve(startDir);
  for (let i = 0; i < 12; i++) {
    if (fs.existsSync(path.join(dir, 'DESIGN.tokens.json'))) return dir;
    if (fs.existsSync(path.join(dir, 'DESIGN.md')) && fs.existsSync(path.join(dir, 'design.config.json'))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return null;
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function toPosix(p) {
  return p.split(path.sep).join('/');
}

function countNewlines(text, endIndex) {
  let count = 0;
  for (let i = 0; i < endIndex && i < text.length; i++) if (text.charCodeAt(i) === 10) count++;
  return count;
}

function lineAt(text, index, baseLine = 1) {
  return baseLine + countNewlines(text, index);
}

function maskComments(text) {
  return text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
}

function globToRegExp(glob) {
  let out = '^';
  for (let i = 0; i < glob.length; i++) {
    const ch = glob[i];
    if (ch === '*') {
      if (glob[i + 1] === '*') {
        i++;
        if (glob[i + 1] === '/') { i++; out += '(?:.*/)?'; }
        else out += '.*';
      } else out += '[^/]*';
    } else if (ch === '?') out += '[^/]';
    else out += ch.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  }
  out += '$';
  return new RegExp(out);
}

function walkFiles(dir, ignoreDirNames = new Set(['node_modules', '.git', '.design', '.venv', 'venv', 'dist', 'build', 'coverage', '.next', '.scrapling_venv', '.pylibs', '.tools', 'profile'])) {
  const out = [];
  const stack = [dir];
  while (stack.length) {
    const cur = stack.pop();
    let entries;
    try { entries = fs.readdirSync(cur, { withFileTypes: true }); } catch { continue; }
    for (const entry of entries) {
      if (entry.name.startsWith('.') && entry.name !== '.agents') {
        if (entry.isDirectory()) continue;
      }
      const full = path.join(cur, entry.name);
      if (entry.isDirectory()) {
        if (ignoreDirNames.has(entry.name)) continue;
        stack.push(full);
      } else if (entry.isFile()) {
        out.push(full);
      }
    }
  }
  return out;
}

function fileExists(p) {
  try { return fs.statSync(p).isFile(); } catch { return false; }
}

function slugify(s) {
  return s.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase() || 'page';
}

function rel(root, p) {
  return toPosix(path.relative(root, p)) || path.basename(p);
}

function uniqueBy(arr, keyFn) {
  const seen = new Set();
  const out = [];
  for (const item of arr) {
    const k = keyFn(item);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(item);
  }
  return out;
}

function escapeMd(s) {
  return String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
}

// ── Token model ────────────────────────────────────────────────────────────
function pxVal(node) {
  const v = node && typeof node === 'object' ? node.$value : node;
  if (typeof v === 'number') return v;
  const m = /^(-?\d+(?:\.\d+)?)px$/.exec(String(v).trim());
  return m ? Number(m[1]) : null;
}

function buildTokenModel(json) {
  const space = [];
  for (const node of Object.values(json.space || {})) {
    const v = pxVal(node);
    if (v !== null) space.push(v);
  }
  const radii = [];
  for (const node of Object.values(json.radius || {})) {
    const v = pxVal(node);
    if (v !== null) radii.push(v);
  }
  const fontSizes = [];
  for (const node of Object.values(json.font?.size || {})) {
    const v = pxVal(node);
    if (v !== null) fontSizes.push(v);
  }
  const lineHeights = [];
  for (const node of Object.values(json.font?.lineHeight || {})) {
    const v = pxVal(node);
    if (v !== null) lineHeights.push(v);
  }
  const controlHeights = [];
  for (const node of Object.values(json.size?.control || {})) {
    const v = pxVal(node);
    if (v !== null) controlHeights.push(v);
  }
  const touchMin = pxVal(json.size?.touch?.min);
  if (touchMin !== null) controlHeights.push(touchMin);
  const breakpoints = {};
  for (const [k, node] of Object.entries(json.breakpoint || {})) {
    const v = pxVal(node);
    if (v !== null) breakpoints[k] = v;
  }
  return {
    space: [...new Set(space)].sort((a, b) => a - b),
    radii: [...new Set(radii)].sort((a, b) => a - b),
    fontSizes: [...new Set(fontSizes)].sort((a, b) => a - b),
    lineHeights: [...new Set(lineHeights)].sort((a, b) => a - b),
    controlHeights: [...new Set(controlHeights)].sort((a, b) => a - b),
    breakpoints,
    breakpointSet: new Set(Object.values(breakpoints))
  };
}

// ── Static audit ───────────────────────────────────────────────────────────
function loadConfig(root, configPath) {
  const file = configPath ? path.resolve(configPath) : path.join(root, 'design.config.json');
  const cfg = fileExists(file) ? readJson(file) : {};
  const config = {
    ...cfg,
    audit: {
      include: cfg.audit?.include || [],
      exclude: [...DEFAULT_EXCLUDE, ...(cfg.audit?.exclude || [])],
      legacy: cfg.audit?.legacy || []
    },
    render: {
      paths: cfg.render?.paths || [],
      viewports: cfg.render?.viewports || DEFAULT_VIEWPORTS,
      screenshots: cfg.render?.screenshots !== false
    },
    rules: { ...DEFAULT_RULES, ...(cfg.rules || {}) }
  };
  return { file, config };
}

function resolveAuditFiles({ root, config, explicitFiles, tokensCssPath, systemCssPath }) {
  const files = new Set();
  if (explicitFiles.length) {
    for (const spec of explicitFiles) {
      if (/^https?:\/\//i.test(spec)) continue;
      const clean = spec.split('?')[0];
      const abs = path.resolve(root, clean);
      if (fileExists(abs)) files.add(abs);
    }
  } else {
    const include = config.audit.include || [];
    for (const pattern of include) {
      if (!pattern.includes('*')) {
        const abs = path.resolve(root, pattern);
        if (fileExists(abs)) files.add(abs);
        continue;
      }
      const re = globToRegExp(toPosix(pattern));
      for (const f of walkFiles(root)) {
        if (re.test(rel(root, f))) files.add(f);
      }
    }
  }
  // Drop excluded paths unless explicitly requested
  const excluded = (config.audit.exclude || []).map(globToRegExp);
  const out = new Set();
  for (const f of files) {
    const r = rel(root, f);
    const isExcluded = excluded.some((re) => re.test(r)) || excluded.some((re) => re.test(path.basename(f)));
    if (isExcluded && !explicitFiles.some((e) => path.resolve(root, e.split('?')[0]) === f)) continue;
    out.add(f);
  }
  if (fileExists(tokensCssPath)) out.add(tokensCssPath);
  if (systemCssPath && fileExists(systemCssPath)) out.add(systemCssPath);
  return [...out];
}

function expandLinkedCss(htmlFiles, allFiles) {
  const result = new Set(allFiles);
  for (const f of htmlFiles) {
    if (!/\.html?$/i.test(f)) continue;
    let html;
    try { html = fs.readFileSync(f, 'utf8'); } catch { continue; }
    const re = /<link\b[^>]*>/gi;
    let m;
    while ((m = re.exec(html))) {
      const tag = m[0];
      if (!/\brel\s*=\s*["'][^"']*stylesheet/i.test(tag)) continue;
      const href = /\bhref\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1];
      if (!href || /^https?:\/\//i.test(href) || href.startsWith('//') || href.startsWith('data:')) continue;
      const clean = href.split('?')[0].split('#')[0];
      const abs = path.resolve(path.dirname(f), clean);
      if (fileExists(abs)) result.add(abs);
    }
  }
  return [...result];
}

function makeStaticAudit({ root, config, tokensCssPath, tokenModel, filesToScan }) {
  const allowedMedia = new Set([...tokenModel.breakpointSet, ...(config.rules.allowedMediaBreakpointsPx || []), 0]);
  const violations = [];
  const defs = new Set();
  const refs = [];
  const cssTextsAll = [];
  let filesScanned = 0;

  const push = (file, line, rule, severity, value, message, suggestion = '') => {
    violations.push({ file: rel(root, file), line, rule, severity, value: String(value ?? '').slice(0, 160), message, suggestion });
  };

  const collectVarStats = (clean, file, baseLine) => {
    let m;
    const defRe = /(--[a-zA-Z0-9-]+)\s*:/g;
    while ((m = defRe.exec(clean))) defs.add(m[1]);
    const refRe = /\bvar\(\s*(--[a-zA-Z0-9-]+)/g;
    while ((m = refRe.exec(clean))) {
      refs.push({ name: m[1], file: rel(root, file), line: lineAt(clean, m.index, baseLine) });
    }
  };

  const checkDeclaration = (propRaw, rawValue, file, line, hints = {}) => {
    const prop = propRaw.toLowerCase().trim();
    const value = rawValue.replace(/!important/gi, '').trim();
    if (!value) return;
    if (prop.startsWith('--')) {
      if (RAW_LEN_RE.test(value) || (RAW_COLOR_RE.test(value) && !/data:/i.test(value))) {
        push(file, line, 'token/raw-custom-property', 'error', `${prop}: ${value}`,
          'Local custom property hard-codes a raw dimension or color.',
          'Add the value to DESIGN.tokens.json and consume the generated var(--...) token.');
      }
      return;
    }
    if (prop === 'background-image' && /data:/i.test(value)) return;
    if (RAW_COLOR_RE.test(value)) {
      push(file, line, 'token/raw-color', 'error', `${prop}: ${value}`,
        'Raw color literal outside design-tokens.css.',
        'Replace with a semantic var(--color-*) token.');
    }
    if (prop === 'box-shadow' && !/^(none|inherit|initial|unset|revert)$/i.test(value) && !/var\(--shadow-/.test(value)) {
      push(file, line, 'token/raw-shadow', 'error', `${prop}: ${value}`,
        'Shadow is not using a shadow token.',
        'Use var(--shadow-1), var(--shadow-2), or var(--shadow-3).');
    }
    if (BORDER_PROPS.has(prop) && RAW_LEN_RE.test(value) && !/var\(--border-/.test(value) && !/^(none|0|inherit|initial|unset)$/i.test(value)) {
      push(file, line, 'token/raw-border', 'error', `${prop}: ${value}`,
        'Border width is not using a border token.',
        'Use var(--border-hairline), var(--border-focus), or var(--border-accent).');
    }
    if (SPACING_PROPS.has(prop)) {
      const rawLen = RAW_LEN_RE.test(value);
      const rawPct = !EDGE_PROPS.has(prop) && /(?:\d+(?:\.\d+)?|\.\d+)%/.test(value) && !/calc\(|var\(/.test(value);
      if (rawLen || rawPct) {
        push(file, line, 'token/raw-spacing', 'error', `${prop}: ${value}`,
          'Spacing uses a raw dimension instead of the spacing scale.',
          'Replace with a var(--space-*) token (4/8/12/16/24/32/40/48/64/80/96/128/160).');
      }
    }
    if (RADIUS_PROPS.has(prop) && RAW_LEN_RE.test(value)) {
      push(file, line, 'token/raw-radius', 'error', `${prop}: ${value}`,
        'Border radius uses a raw dimension.',
        'Use var(--radius-none|xs|sm|md|lg|xl|full).');
    }
    if (prop === 'font-size') {
      const allowed = /var\(--font-size-[\w-]+/.test(value) || /^(100%|inherit|initial|unset|revert)$/i.test(value);
      if (!allowed) {
        push(file, line, 'token/raw-font-size', 'error', `${prop}: ${value}`,
          'Font size is not using a type-scale token.',
          'Use var(--font-size-12|13|14|16|18|22|28|36|48).');
      }
    }
    if (prop === 'font') {
      if (!/^(inherit|initial|unset|revert)$/i.test(value)) {
        push(file, line, 'token/raw-font-shorthand', 'error', `${prop}: ${value}`,
          'Font shorthand bypasses tokenized size and line-height.',
          'Use the typography role classes or explicit var(--font-size-*) and var(--line-height-*).');
      }
    }
    if (prop === 'line-height') {
      const allowed = /var\(--line-height-[\w-]+/.test(value) || /^(normal|inherit|initial|unset|revert|\d*\.?\d+)$/i.test(value);
      if (!allowed) {
        push(file, line, 'token/raw-line-height', 'error', `${prop}: ${value}`,
          'Line height uses a raw dimension.',
          'Use var(--line-height-*) or a unitless ratio.');
      }
    }
    if (SIZE_PROPS.has(prop) && RAW_LEN_RE.test(value)) {
      push(file, line, 'token/raw-component-size', 'error', `${prop}: ${value}`,
        'Width/height uses a raw pixel or rem value.',
        hints.selector?.match(/btn|button|input|select|control|icon|chip/)
          ? 'Use var(--control-*), var(--icon-*), var(--touch-min), or a percentage.'
          : 'Use a size token (var(--container-max), var(--prose-max), var(--size-*)) or a percentage.');
    }
  };

  const scanCss = (cssText, file, baseLine, { isTokens = false } = {}) => {
    const clean = maskComments(cssText);
    collectVarStats(clean, file, baseLine);
    cssTextsAll.push(clean);

    const mediaRe = /@media([^{]+)\{/g;
    let mm;
    while ((mm = mediaRe.exec(clean))) {
      const line = lineAt(clean, mm.index, baseLine);
      const cond = mm[1];
      const widthRe = /(min|max)-width\s*:\s*([\d.]+)(px|rem|em)/gi;
      let wm;
      while ((wm = widthRe.exec(cond))) {
        const kind = wm[1].toLowerCase();
        let val = Number(wm[2]);
        const unit = wm[3].toLowerCase();
        if (unit === 'rem' || unit === 'em') val *= 16;
        if (kind === 'min' && !allowedMedia.has(Math.round(val))) {
          push(file, line, 'responsive/unapproved-breakpoint', 'error', mm[0].trim(),
            `Media query min-width ${wm[2]}${wm[3]} is not a design breakpoint (${[...allowedMedia].filter(Boolean).join(', ')}px).`,
            'Use one of the Material 3 breakpoints from DESIGN.tokens.json.');
        }
        if (kind === 'max') {
          push(file, line, 'responsive/max-width-media', 'warning', mm[0].trim(),
            'Max-width media query detected; the system is mobile-first.',
            'Prefer min-width queries so styles cascade upward.');
        }
      }
    }
    if (isTokens) return;

    const masked = clean.replace(/@media[^{]*\{/g, (m) => m.replace(/[^\n]/g, ' '));
    const declRe = /(^|[;{}])\s*(--[a-zA-Z0-9-]+|[a-zA-Z-]+)\s*:\s*([^;{}]+)/g;
    let m;
    while ((m = declRe.exec(masked))) {
      const prop = m[2];
      if (!prop.startsWith('--') && !AUDITED_PROPS.has(prop.toLowerCase())) continue;
      const value = m[3];
      if (!value.trim()) continue;
      const propOffset = m[0].indexOf(prop);
      const line = lineAt(masked, m.index + Math.max(0, propOffset), baseLine);
      checkDeclaration(prop, value, file, line, { selector: '' });
    }
  };

  const scanInlineStyle = (styleText, file, baseLine) => {
    const clean = maskComments(styleText);
    collectVarStats(clean, file, baseLine);
    cssTextsAll.push(clean);
    const declRe = /(--[a-zA-Z0-9-]+|[a-zA-Z-]+)\s*:\s*([^;]+)/g;
    let m;
    while ((m = declRe.exec(clean))) {
      const prop = m[1];
      if (!prop.startsWith('--') && !AUDITED_PROPS.has(prop.toLowerCase())) continue;
      const value = m[2];
      const line = lineAt(clean, m.index, baseLine);
      checkDeclaration(prop, value, file, line, { selector: '' });
    }
  };

  const htmlFiles = [];
  for (const file of filesToScan) {
    if (!fileExists(file)) continue;
    filesScanned++;
    const ext = path.extname(file).toLowerCase();
    const isTokens = path.resolve(file) === path.resolve(tokensCssPath);
    if (ext === '.css') {
      const text = fs.readFileSync(file, 'utf8');
      scanCss(text, file, 1, { isTokens });
    } else if (ext === '.html' || ext === '.htm') {
      htmlFiles.push(file);
      const html = fs.readFileSync(file, 'utf8');
      if (!/<meta\b[^>]*name\s*=\s*["']viewport["']/i.test(html)) {
        push(file, 1, 'a11y/viewport-meta', 'error', 'missing meta viewport',
          'HTML is missing <meta name="viewport" content="width=device-width, initial-scale=1">.',
          'Add the viewport meta tag in <head>.');
      }
      if (!/<html\b[^>]*\blang\s*=/i.test(html)) {
        push(file, 1, 'a11y/html-lang', 'warning', '<html> without lang',
          'Document language is not declared.', 'Add lang="zh-CN" (or the page language).');
      }
      const imgRe = /<img\b[^>]*>/gi;
      let im;
      while ((im = imgRe.exec(html))) {
        if (!/\balt\s*=/i.test(im[0])) {
          push(file, lineAt(html, im.index), 'a11y/img-alt', 'error', im[0].slice(0, 80),
            '<img> is missing an alt attribute.', 'Add descriptive alt text, or alt="" when decorative.');
        }
      }
      const styleBlockRe = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
      let sm;
      while ((sm = styleBlockRe.exec(html))) {
        const contentStart = sm.index + sm[0].indexOf('>') + 1;
        const baseLine = lineAt(html, contentStart);
        scanCss(sm[1], file, baseLine, { isTokens: false });
      }
      const styleAttrRe = /\bstyle\s*=\s*("([^"]*)"|'([^']*)')/gi;
      let sa;
      while ((sa = styleAttrRe.exec(html))) {
        const val = sa[2] !== undefined ? sa[2] : sa[3];
        if (!val || !val.trim()) continue;
        const start = sa.index + sa[0].indexOf(val);
        const baseLine = lineAt(html, start);
        scanInlineStyle(val, file, baseLine);
      }
    }
  }

  // Focus-visible coverage: check linked/system CSS + scanned CSS
  const allCss = cssTextsAll.join('\n');
  for (const file of htmlFiles) {
    const html = fs.readFileSync(file, 'utf8');
    const hasInteractive = /<(a\b[^>]*\bhref\b|button\b|input\b|select\b|textarea\b)/i.test(html);
    if (hasInteractive && !/:focus-visible\b/.test(allCss)) {
      push(file, 1, 'a11y/focus-visible', 'warning', 'no :focus-visible rule',
        'Interactive elements exist but no :focus-visible style was found in scanned styles.',
        'Add a visible focus ring using var(--border-focus) and var(--color-focus).');
    }
  }

  // Unknown CSS variables (warning only; runtime-defined variables are possible)
  for (const ref of refs) {
    if (!defs.has(ref.name)) {
      violations.push({
        file: ref.file, line: ref.line, rule: 'token/unknown-variable', severity: 'warning',
        value: ref.name, message: `CSS variable ${ref.name} is referenced but not defined in any scanned stylesheet or token file.`,
        suggestion: 'Use a token from design-tokens.css, or define the variable in DESIGN.tokens.json.'
      });
    }
  }

  // De-duplicate repetitive violations
  const deduped = uniqueBy(violations, (v) => `${v.file}|${v.line}|${v.rule}|${v.value}`);
  return { violations: deduped, filesScanned, defs, refs };
}

// ── Playwright resolver ────────────────────────────────────────────────────
function loadPlaywright() {
  const require = createRequire(import.meta.url);
  const candidates = [];
  if (process.env.PLAYWRIGHT_MODULE_PATH) candidates.push(process.env.PLAYWRIGHT_MODULE_PATH);
  candidates.push('playwright');
  if (process.env.NODE_PATH) {
    for (const p of process.env.NODE_PATH.split(path.delimiter)) if (p) candidates.push(path.join(p, 'playwright'));
  }
  try {
    const nodeBinDir = path.dirname(process.execPath);
    candidates.push(path.resolve(nodeBinDir, '..', 'lib', 'node_modules', 'playwright'));
  } catch {}
  try {
    const npmRoot = execFileSync('npm', ['root', '-g'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 5000 }).trim();
    if (npmRoot) candidates.push(path.join(npmRoot, 'playwright'));
  } catch {}
  candidates.push(
    '/opt/homebrew/lib/node_modules/playwright',
    '/usr/local/lib/node_modules/playwright'
  );
  const tried = [];
  for (const c of candidates) {
    try { return require(c); } catch { tried.push(c); }
  }
  throw new Error(`Playwright not found. Tried: ${tried.join(', ')}. Install playwright or set PLAYWRIGHT_MODULE_PATH.`);
}

async function launchBrowser(chromium) {
  try {
    return await chromium.launch({ channel: 'chrome', headless: true });
  } catch (e1) {
    try {
      return await chromium.launch({ headless: true });
    } catch (e2) {
      throw new Error(`Could not launch Chrome/Chromium. Chrome channel: ${e1.message}. Bundled chromium: ${e2.message}`);
    }
  }
}

// ── In-browser audit (serialized into page.evaluate) ───────────────────────
function auditPageInBrowser(args) {
  const result = {
    title: document.title || '',
    url: location.href,
    scroll: { scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth, scrollHeight: document.documentElement.scrollHeight },
    overflow: { page: false, elements: [] },
    clipping: { elements: [] },
    headings: { h1Count: 0, count: 0, outline: [], skipped: [], hierarchy: [] },
    font: { min: null, offScale: [], tooSmall: [], lineHeightIssues: [], lineHeightOffScale: [], proseTooWide: [] },
    spacing: { offScale: [] },
    radii: { offScale: [] },
    contrast: { checked: 0, min: null, violations: [] },
    targets: { checked: 0, minWidth: null, minHeight: null, violations: [], exemptions: 0 },
    controls: { offScale: [] },
    alignment: { containerIssues: [], childIssues: [] },
    semantics: { imgMissingAlt: [], svgNoLabel: [], unlabeledControls: [] },
    density: { sectionPadding: [], cardPadding: [] }
  };

  const allowedSpace = new Set(args.allowedSpace);
  const allowedRadii = new Set(args.allowedRadii);
  const allowedFontSizes = new Set(args.allowedFontSizes);
  const allowedLineHeights = new Set(args.allowedLineHeights || []);
  const allowedControlHeights = new Set(args.allowedControlHeights);
  const exemptSelectors = args.exemptSelectors || [];
  const uniqueBy = (arr, keyFn) => {
    const seen = new Set();
    const out = [];
    for (const item of arr) {
      const k = keyFn(item);
      if (seen.has(k)) continue;
      seen.add(k);
      out.push(item);
    }
    return out;
  };
  const style = (el) => getComputedStyle(el);
  const round = (n) => Math.round(n * 100) / 100;
  const pxNum = (v) => { const n = parseFloat(v); return Number.isFinite(n) ? n : 0; };
  const kebab = (p) => p.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());
  const desc = (el) => {
    if (!el || !el.tagName) return 'unknown';
    const tag = el.tagName.toLowerCase();
    if (el instanceof SVGElement) return tag;
    let out = tag;
    if (el.id) out += '#' + el.id;
    const classes = Array.from(el.classList || []).filter((c) => !/^ds-col-/.test(c)).slice(0, 2);
    if (classes.length) out += '.' + classes.join('.');
    return out;
  };
  const matchesAny = (el, selectors) => selectors.some((sel) => { try { return el.matches(sel); } catch { return false; } });
  const closestAny = (el, selectors) => selectors.some((sel) => { try { return !!el.closest(sel); } catch { return false; } });
  const isSvgEl = (el) => el instanceof SVGElement || !!el.closest('svg');
  const isVisuallyHidden = (el) => {
    const s = style(el);
    if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity) === 0) return true;
    if (s.clipPath && s.clipPath !== 'none' && s.clipPath.includes('inset(50%)')) return true;
    if (s.clip && s.clip !== 'auto' && s.clip.includes('rect(0')) return true;
    return false;
  };
  const isVisible = (el) => {
    if (isVisuallyHidden(el)) return false;
    if (matchesAny(el, exemptSelectors)) return false;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return false;
    return true;
  };
  const parseColor = (str) => {
    if (!str) return null;
    const m = /rgba?\(([^)]+)\)/.exec(str);
    if (!m) return null;
    const parts = m[1].split(/[\s,/]+/).map(Number).filter((n) => Number.isFinite(n));
    if (parts.length < 3) return null;
    return { r: parts[0], g: parts[1], b: parts[2], a: parts.length > 3 ? parts[3] : 1 };
  };
  const blend = (fg, bg) => {
    const a = fg.a + bg.a * (1 - fg.a);
    if (a <= 0) return { r: 0, g: 0, b: 0, a: 0 };
    return {
      r: (fg.r * fg.a + bg.r * bg.a * (1 - fg.a)) / a,
      g: (fg.g * fg.a + bg.g * bg.a * (1 - fg.a)) / a,
      b: (fg.b * fg.a + bg.b * bg.a * (1 - fg.a)) / a,
      a
    };
  };
  const luminance = (c) => {
    const f = (v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  };
  const contrastRatio = (a, b) => {
    const la = luminance(a), lb = luminance(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  };
  const effectiveBackground = (el) => {
    const chain = [];
    let node = el;
    while (node && node.nodeType === 1) { chain.push(node); node = node.parentElement; }
    chain.reverse();
    let bg = { r: 255, g: 255, b: 255, a: 1 };
    for (const n of chain) {
      const s = style(n);
      if (s.backgroundImage && s.backgroundImage !== 'none') return null;
      const c = parseColor(s.backgroundColor);
      if (c && c.a > 0) bg = blend(c, bg);
    }
    return bg;
  };

  const all = Array.from(document.querySelectorAll('body *'));
  const visibleEls = all.filter(isVisible);
  const textEls = visibleEls.filter((el) => {
    if (isSvgEl(el)) return false;
    for (const node of el.childNodes) {
      if (node.nodeType === Node.TEXT_NODE && node.textContent.trim().length) return true;
    }
    return false;
  });

  // Overflow
  const innerW = window.innerWidth;
  result.overflow.page = document.documentElement.scrollWidth > innerW + 1;
  if (result.overflow.page) {
    const candidates = [];
    for (const el of visibleEls) {
      if (isSvgEl(el)) continue;
      let p = el.parentElement, scrollable = false;
      while (p && p !== document.body) {
        const ps = style(p);
        if (/(auto|scroll)/.test(ps.overflowX) && p.scrollWidth > p.clientWidth + 1) { scrollable = true; break; }
        p = p.parentElement;
      }
      if (scrollable) continue;
      const r = el.getBoundingClientRect();
      if (r.right > innerW + 1 || r.left < -1) {
        candidates.push({ element: desc(el), left: round(r.left), right: round(r.right), width: round(r.width), overflow: round(Math.max(r.right - innerW, -r.left)) });
      }
    }
    candidates.sort((a, b) => b.overflow - a.overflow);
    result.overflow.elements = candidates.slice(0, 8);
  }

  // Clipped content (intentional ellipsis and form controls excluded)
  for (const el of visibleEls) {
    if (isSvgEl(el) || el.matches('input, select, textarea, option')) continue;
    const s = style(el);
    if (s.textOverflow === 'ellipsis') continue;
    const clipsX = ['hidden', 'clip'].includes(s.overflowX);
    const clipsY = ['hidden', 'clip'].includes(s.overflowY);
    const clipX = clipsX && el.scrollWidth > el.clientWidth + 1;
    const clipY = clipsY && el.scrollHeight > el.clientHeight + 1;
    if (clipX || clipY) {
      result.clipping.elements.push({
        element: desc(el), scrollWidth: el.scrollWidth, clientWidth: el.clientWidth,
        scrollHeight: el.scrollHeight, clientHeight: el.clientHeight
      });
    }
  }
  result.clipping.elements = uniqueBy(result.clipping.elements, (x) => x.element + '|' + x.scrollWidth + '|' + x.scrollHeight).slice(0, 10);

  // Headings
  const headings = visibleEls.filter((el) => /^H[1-6]$/.test(el.tagName));
  result.headings.count = headings.length;
  result.headings.h1Count = headings.filter((h) => h.tagName === 'H1').length;
  let lastLevel = 0;
  const sizesByLevel = {};
  for (const h of headings) {
    const level = parseInt(h.tagName[1], 10);
    const fs = round(pxNum(style(h).fontSize));
    const text = (h.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 60);
    result.headings.outline.push({ level, fontSize: fs, text });
    if (sizesByLevel[level]) sizesByLevel[level].add(fs); else sizesByLevel[level] = new Set([fs]);
    if (lastLevel && level > lastLevel + 1) result.headings.skipped.push({ from: 'h' + lastLevel, to: 'h' + level, text });
    lastLevel = level;
  }
  for (let l = 1; l <= 5; l++) {
    if (sizesByLevel[l] && sizesByLevel[l + 1]) {
      const parentMin = Math.min(...sizesByLevel[l]);
      const childMax = Math.max(...sizesByLevel[l + 1]);
      if (parentMin <= childMax) result.headings.hierarchy.push({ parent: 'h' + l, child: 'h' + (l + 1), parentMin, childMax });
    }
  }

  // Typography
  for (const el of textEls) {
    if (closestAny(el, exemptSelectors)) continue;
    const s = style(el);
    const fs = round(pxNum(s.fontSize));
    const lh = s.lineHeight === 'normal' ? null : round(pxNum(s.lineHeight));
    if (result.font.min === null || fs < result.font.min) result.font.min = fs;
    if (fs < args.minTextPx - 0.01) {
      result.font.tooSmall.push({ element: desc(el), fontSize: fs, text: (el.textContent || '').trim().slice(0, 40) });
    }
    if (!allowedFontSizes.has(fs)) {
      result.font.offScale.push({ element: desc(el), fontSize: fs, text: (el.textContent || '').trim().slice(0, 40) });
    }
    if (lh !== null && allowedLineHeights.size > 0 && !allowedLineHeights.has(Math.round(lh))) {
      result.font.lineHeightOffScale.push({ element: desc(el), lineHeight: lh, text: (el.textContent || '').trim().slice(0, 40) });
    }
    if (lh && fs >= 12) {
      const ratio = lh / fs;
      const isHeading = /^H[1-6]$/.test(el.tagName);
      const isDisplay = /(^|\s)(ds-type-display|ds-type-headline|ds-stat-value)(\s|$)/.test(String(el.className)) || fs >= 24;
      const minRatio = isHeading || isDisplay ? 1.12 : (fs >= 14 ? 1.35 : 1.2);
      if (ratio < minRatio - 0.01) {
        result.font.lineHeightIssues.push({ element: desc(el), fontSize: fs, lineHeight: lh, ratio: round(ratio), minimum: minRatio });
      }
    }
  }
  result.font.offScale = uniqueBy(result.font.offScale, (x) => x.element + '|' + x.fontSize).slice(0, 12);
  result.font.tooSmall = uniqueBy(result.font.tooSmall, (x) => x.element + '|' + x.fontSize).slice(0, 12);
  result.font.lineHeightIssues = uniqueBy(result.font.lineHeightIssues, (x) => x.element + '|' + x.lineHeight).slice(0, 12);
  result.font.lineHeightOffScale = uniqueBy(result.font.lineHeightOffScale, (x) => x.element + '|' + x.lineHeight).slice(0, 12);

  // Prose measure: only reading paragraphs, never captions, commands, or footer text
  for (const el of visibleEls) {
    if (isSvgEl(el) || !/^(P|LI)$/.test(el.tagName)) continue;
    if (el.closest('footer, nav, header, .ds-list, .ds-detail-list')) continue;
    if (el.matches('.ds-type-caption, .ds-type-overline, .ds-type-label, .ds-type-code')) continue;
    if (el.querySelector('code, button, a, input, select, textarea')) continue;
    const s = style(el);
    if (s.whiteSpace === 'nowrap') continue;
    const text = (el.textContent || '').trim();
    if (text.length < 40) continue;
    const fs = pxNum(s.fontSize);
    if (fs < 14) continue;
    const r = el.getBoundingClientRect();
    const maxW = args.maxBodyLineLengthEm * fs;
    if (fs > 0 && r.width > maxW + 2) {
      result.font.proseTooWide.push({ element: desc(el), width: round(r.width), fontSize: round(fs), maxWidth: round(maxW), text: text.slice(0, 40) });
    }
  }
  result.font.proseTooWide = result.font.proseTooWide.slice(0, 8);

  // Computed spacing + radii
  const spacingProps = ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'marginTop', 'marginBottom', 'rowGap', 'columnGap'];
  for (const el of visibleEls) {
    if (isSvgEl(el) || closestAny(el, exemptSelectors)) continue;
    const s = style(el);
    for (const prop of spacingProps) {
      const raw = s[prop];
      if (!raw || raw === 'auto' || raw === 'normal') continue;
      const v = pxNum(raw);
      if (!Number.isFinite(v) || Math.abs(v) < 0.01) continue;
      if (!allowedSpace.has(Math.round(v))) {
        result.spacing.offScale.push({ element: desc(el), property: kebab(prop), value: round(v) });
      }
    }
    for (const prop of ['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius']) {
      const raw = s[prop];
      if (!raw || raw.includes('%')) continue;
      const v = pxNum(raw);
      if (!Number.isFinite(v) || v === 0) continue;
      if (!allowedRadii.has(Math.round(v))) {
        result.radii.offScale.push({ element: desc(el), property: kebab(prop), value: round(v) });
      }
    }
  }
  result.spacing.offScale = uniqueBy(result.spacing.offScale, (x) => x.element + '|' + x.property + '|' + x.value).slice(0, 20);
  result.radii.offScale = uniqueBy(result.radii.offScale, (x) => x.element + '|' + x.property + '|' + x.value).slice(0, 12);

  // Contrast
  for (const el of textEls) {
    if (closestAny(el, ['[disabled]', '[aria-disabled="true"]'])) continue;
    const s = style(el);
    const fg = parseColor(s.color);
    const bg = effectiveBackground(el);
    if (!fg || !bg) continue;
    const opacity = parseFloat(s.opacity);
    const fgEff = blend({ ...fg, a: fg.a * (Number.isFinite(opacity) ? opacity : 1) }, bg);
    const ratio = contrastRatio(fgEff, bg);
    const fs = pxNum(s.fontSize);
    const weight = parseFloat(s.fontWeight) || 400;
    const large = fs >= 24 || (fs >= 18.66 && weight >= 700);
    const min = large ? args.minContrastLarge : args.minContrastNormal;
    result.contrast.checked++;
    if (result.contrast.min === null || ratio < result.contrast.min) result.contrast.min = round(ratio);
    if (ratio + 0.005 < min) {
      result.contrast.violations.push({
        element: desc(el), ratio: round(ratio), foreground: s.color,
        background: `rgb(${Math.round(bg.r)}, ${Math.round(bg.g)}, ${Math.round(bg.b)})`,
        fontSize: round(fs), minimum: min, text: (el.textContent || '').trim().slice(0, 32)
      });
    }
  }
  result.contrast.violations = uniqueBy(result.contrast.violations, (x) => x.element + '|' + x.ratio + '|' + x.foreground).slice(0, 16);

  // Touch targets + accessible names
  const interactiveSel = 'a[href], button, input:not([type="hidden"]), select, textarea, summary, [role="button"]';
  const interactive = visibleEls.filter((el) => { try { return el.matches(interactiveSel); } catch { return false; } });
  for (const el of interactive) {
    const r = el.getBoundingClientRect();
    if (result.targets.minWidth === null || r.width < result.targets.minWidth) result.targets.minWidth = round(r.width);
    if (result.targets.minHeight === null || r.height < result.targets.minHeight) result.targets.minHeight = round(r.height);
    result.targets.checked++;
    const isInlineLink = el.tagName === 'A' && style(el).display === 'inline' && !!el.closest('p, li, .ds-prose');
    if (r.width < args.minTouchTargetPx - 0.5 || r.height < args.minTouchTargetPx - 0.5) {
      if (isInlineLink) result.targets.exemptions++;
      else result.targets.violations.push({ element: desc(el), width: round(r.width), height: round(r.height), minimum: args.minTouchTargetPx });
    }
    const isButtonLike = el.tagName === 'BUTTON' || el.tagName === 'A' || el.getAttribute('role') === 'button';
    if (isButtonLike) {
      let name = (el.innerText || '').trim();
      if (!name) name = el.getAttribute('aria-label') || '';
      if (!name && el.getAttribute('aria-labelledby')) {
        const ids = el.getAttribute('aria-labelledby').split(/\s+/);
        name = ids.map((id) => document.getElementById(id)?.textContent || '').join(' ').trim();
      }
      if (!name && el.querySelector('img[alt]')) name = el.querySelector('img[alt]').getAttribute('alt') || '';
      if (!name) result.semantics.unlabeledControls.push({ element: desc(el), reason: 'missing accessible name' });
    }
  }
  // Form controls need labels
  for (const el of visibleEls.filter((x) => /^(INPUT|SELECT|TEXTAREA)$/.test(x.tagName))) {
    const hasLabel = (el.labels && el.labels.length > 0) || el.getAttribute('aria-label') || el.getAttribute('aria-labelledby');
    if (!hasLabel) result.semantics.unlabeledControls.push({ element: desc(el), reason: 'missing <label> or aria-label' });
  }
  result.semantics.unlabeledControls = uniqueBy(result.semantics.unlabeledControls, (x) => x.element + '|' + x.reason).slice(0, 12);

  // Control heights (tokenized button/input/select)
  for (const el of visibleEls) {
    let exact = false;
    try {
      exact = el.matches('.ds-btn, .ds-input, .ds-select');
    } catch {}
    if (!exact) continue;
    const h = round(pxNum(style(el).height));
    if (!allowedControlHeights.has(Math.round(h))) {
      result.controls.offScale.push({ element: desc(el), height: h, allowed: [...allowedControlHeights] });
    }
  }
  result.controls.offScale = uniqueBy(result.controls.offScale, (x) => x.element + '|' + x.height).slice(0, 12);

  // Alignment: top-level containers share the same page edges
  const topContainers = visibleEls.filter((el) => {
    try { return el.matches('.ds-container') && !el.parentElement?.closest('.ds-container'); } catch { return false; }
  });
  if (topContainers.length > 1) {
    const rects = topContainers.map((el) => ({ left: el.getBoundingClientRect().left, right: el.getBoundingClientRect().right }));
    const lefts = rects.map((r) => r.left), rights = rects.map((r) => r.right);
    const leftDelta = Math.max(...lefts) - Math.min(...lefts);
    const rightDelta = Math.max(...rights) - Math.min(...rights);
    if (leftDelta > 2 || rightDelta > 2) {
      result.alignment.containerIssues.push({ count: topContainers.length, leftDelta: round(leftDelta), rightDelta: round(rightDelta), lefts: lefts.map(round), rights: rights.map(round) });
    }
  }

  // Alignment: stacked block/flex-column children share a left edge
  for (const parent of visibleEls) {
    if (isSvgEl(parent)) continue;
    const ps = style(parent);
    const isColumnFlex = ps.display === 'flex' && /column/.test(ps.flexDirection) && !/center|end/.test(ps.alignItems);
    const isBlock = ['block', 'flow-root', 'list-item'].includes(ps.display);
    if (!isBlock && !isColumnFlex) continue;
    const kids = Array.from(parent.children).filter((c) => {
      if (!isVisible(c) || isSvgEl(c)) return false;
      const cs = style(c);
      if (['absolute', 'fixed'].includes(cs.position)) return false;
      if (['inline', 'inline-block', 'inline-flex', 'inline-grid', 'none'].includes(cs.display)) return false;
      return true;
    });
    if (kids.length < 2) continue;
    const pr = parent.getBoundingClientRect();
    const edges = [];
    for (const c of kids) {
      if (/(^|\s)(ds-bleed|ds-indent)(\s|$)/.test(String(c.className))) continue;
      const cr = c.getBoundingClientRect();
      const leftGap = cr.left - pr.left;
      const rightGap = pr.right - cr.right;
      const centered = Math.abs(leftGap - rightGap) < 2 && cr.width < pr.width - 4;
      if (centered) continue;
      edges.push({ el: c, left: cr.left });
    }
    if (edges.length < 2) continue;
    const lefts = edges.map((e) => e.left);
    const delta = Math.max(...lefts) - Math.min(...lefts);
    if (delta > 2) {
      result.alignment.childIssues.push({
        parent: desc(parent), delta: round(delta),
        children: edges.map((e) => ({ element: desc(e.el), left: round(e.left) })).slice(0, 6)
      });
    }
  }
  result.alignment.childIssues = result.alignment.childIssues.slice(0, 12);

  // Breathable whitespace
  const sections = visibleEls.filter((el) => { try { return el.matches('main > section'); } catch { return false; } });
  for (const sec of sections) {
    const s = style(sec);
    const top = pxNum(s.paddingTop), bottom = pxNum(s.paddingBottom);
    if (top < args.minSectionPaddingPx || bottom < args.minSectionPaddingPx) {
      result.density.sectionPadding.push({ element: desc(sec), paddingTop: round(top), paddingBottom: round(bottom), minimum: args.minSectionPaddingPx });
    }
  }
  for (const card of visibleEls.filter((el) => { try { return el.matches('.ds-card'); } catch { return false; } })) {
    const s = style(card);
    const minPad = Math.min(pxNum(s.paddingTop), pxNum(s.paddingRight), pxNum(s.paddingBottom), pxNum(s.paddingLeft));
    if (minPad < args.minCardPaddingPx) {
      result.density.cardPadding.push({ element: desc(card), padding: round(minPad), minimum: args.minCardPaddingPx });
    }
  }

  // Media / semantics
  for (const img of document.querySelectorAll('img')) {
    if (!img.hasAttribute('alt')) result.semantics.imgMissingAlt.push({ element: desc(img), src: img.getAttribute('src') || '' });
  }
  for (const svg of document.querySelectorAll('svg')) {
    if (!isVisible(svg)) continue;
    const hidden = svg.getAttribute('aria-hidden') === 'true';
    const labelled = svg.getAttribute('role') === 'img' && (svg.getAttribute('aria-label') || svg.querySelector('title'));
    if (!hidden && !labelled) result.semantics.svgNoLabel.push({ element: desc(svg) });
  }

  return result;
}

// Helper passed into browser closure for dedupe (functions cannot capture Node scope)
const BROWSER_HELPERS = {
  _uniqueBy: (arr, key) => {
    const seen = new Set();
    const out = [];
    for (const item of arr) {
      const k = key(item);
      if (seen.has(k)) continue;
      seen.add(k);
      out.push(item);
    }
    return out;
  }
};

// ── Render audit ───────────────────────────────────────────────────────────
function buildRenderTargets({ root, args, config }) {
  const targets = [];
  const normalize = (spec, themesOverride) => {
    if (/^https?:\/\//i.test(spec)) {
      const u = new URL(spec);
      if (themesOverride?.length) {
        for (const theme of themesOverride) {
          const copy = new URL(u.href);
          copy.searchParams.set('theme', theme);
          targets.push({ label: copy.href, url: copy.href, theme: theme });
        }
      } else {
        targets.push({ label: spec, url: spec, theme: u.searchParams.get('theme') || null });
      }
      return;
    }
    const [filePart, queryPart = ''] = spec.split('?');
    const abs = path.resolve(root, filePart);
    if (!fileExists(abs)) throw new Error(`Render target not found: ${spec}`);
    const themes = themesOverride && themesOverride.length ? themesOverride : [null];
    for (const theme of themes) {
      const params = new URLSearchParams(queryPart);
      if (theme) params.set('theme', theme);
      const q = params.toString();
      const url = pathToFileURL(abs).href + (q ? '?' + q : '');
      const label = `${rel(root, abs)}${q ? '?' + q : ''}`;
      targets.push({ label, url, theme, file: abs });
    }
  };

  if (args.urls.length) {
    for (const u of args.urls) normalize(u, args.themes);
  } else if (args.files.length) {
    for (const f of args.files) normalize(f, args.themes);
  } else if (config.render.paths.length) {
    for (const p of config.render.paths) normalize(p, args.themes);
  }
  return targets;
}

function renderAuditToViolations(metrics, { minTextPx, minTouchTargetPx }) {
  const out = [];
  const add = (rule, severity, message, suggestion = '', value = '') => out.push({ rule, severity, message, suggestion, value });
  if (metrics.overflow.page) {
    add('render/page-overflow', 'error', `Horizontal overflow: scrollWidth ${metrics.scroll.scrollWidth}px > viewport ${metrics.scroll.innerWidth}px.`,
      'Remove fixed widths or add min-width: 0 / flex-wrap on the offending elements.', `${metrics.scroll.scrollWidth}px`);
    for (const el of metrics.overflow.elements) {
      add('render/overflow-element', 'error', `Element overflows viewport: ${el.element} (left ${el.left}, right ${el.right}, width ${el.width}).`,
        'Use max-width: 100%, min-width: 0, or allow wrapping.', el.element);
    }
  }
  for (const c of metrics.clipping.elements || []) add('render/clipped-content', 'error', `Content clipped in ${c.element} (${c.scrollWidth}×${c.scrollHeight} content vs ${c.clientWidth}×${c.clientHeight} box).`, 'Allow wrapping/growth or remove fixed height/overflow clipping.', c.element);
  if (metrics.headings.h1Count === 0) add('render/missing-h1', 'error', 'Page has no visible <h1>.', 'Add one <h1> that names the page.');
  if (metrics.headings.h1Count > 1) add('render/multiple-h1', 'error', `Page has ${metrics.headings.h1Count} visible <h1> elements.`, 'Keep exactly one page-level <h1>.');
  for (const s of metrics.headings.skipped) add('render/heading-skip', 'warning', `Heading level jumps from ${s.from} to ${s.to} (${s.text}).`, 'Use sequential heading levels.');
  for (const h of metrics.headings.hierarchy) add('render/heading-size-order', 'error', `Heading size order inverted: ${h.parent} min ${h.parentMin}px ≤ ${h.child} max ${h.childMax}px.`, 'Parent headings must render larger than child headings.');
  for (const f of metrics.font.tooSmall) add('render/font-too-small', 'error', `Text "${f.text}" is ${f.fontSize}px (< ${minTextPx}px floor).`, 'Use var(--font-size-12) or larger.', f.element);
  for (const f of metrics.font.offScale) add('render/font-off-scale', 'error', `Text "${f.text}" renders at ${f.fontSize}px, which is not on the type scale.`, 'Use a var(--font-size-*) token.', f.element);
  for (const f of metrics.font.lineHeightIssues) add('render/line-height-tight', 'error', `${f.element} line-height ${f.ratio} (${f.lineHeight}/${f.fontSize}) is below ${f.minimum}.`, 'Increase to a var(--line-height-*) token.');
  for (const f of metrics.font.lineHeightOffScale) add('render/line-height-off-scale', 'error', `${f.element} line-height computes to ${f.lineHeight}px, not a line-height token.`, 'Use a var(--line-height-*) token.', f.element);
  for (const p of metrics.font.proseTooWide) add('render/prose-too-wide', 'warning', `Long paragraph ${p.element} is ${p.width}px wide (> ${p.maxWidth}px at ${p.fontSize}px).`, 'Constrain with class="ds-prose" (42em).', p.element);
  for (const s of metrics.spacing.offScale) add('render/spacing-off-scale', 'error', `${s.element} ${s.property} computes to ${s.value}px, off the spacing scale.`, 'Replace with a var(--space-*) token.', `${s.value}px`);
  for (const r of metrics.radii.offScale) add('render/radius-off-scale', 'error', `${r.element} ${r.property} computes to ${r.value}px, not a radius token.`, 'Use var(--radius-*) tokens.', `${r.value}px`);
  for (const c of metrics.contrast.violations) add('render/contrast', 'error', `Contrast ${c.ratio}:1 < ${c.minimum}:1 for "${c.text}" (${c.fontSize}px, ${c.foreground} on ${c.background}).`, 'Use semantic color tokens that pass WCAG AA.');
  for (const t of metrics.targets.violations) add('render/touch-target', 'error', `Interactive target ${t.element} is ${t.width}×${t.height}px (< ${minTouchTargetPx}×${minTouchTargetPx}).`, 'Use min-height: var(--touch-min) / var(--control-md) and sufficient width.');
  for (const c of metrics.controls.offScale) add('render/control-size', 'error', `Control ${c.element} is ${c.height}px tall; allowed heights are ${c.allowed.join('/')}px.`, 'Use var(--control-sm|md|lg|xl) or var(--touch-min).');
  for (const a of metrics.alignment.containerIssues) add('render/alignment-container', 'error', `Top-level containers disagree on page edges (Δleft ${a.leftDelta}px, Δright ${a.rightDelta}px).`, 'Use the same .ds-container within every section.');
  for (const a of metrics.alignment.childIssues) add('render/alignment-children', 'error', `Stacked children of ${a.parent} have ${a.delta}px left-edge mismatch (${a.children.map((c) => c.element).join(', ')}).`, 'Align sibling blocks to the same left edge.');
  for (const d of metrics.density.sectionPadding) add('render/section-padding', 'error', `Section ${d.element} padding is ${d.paddingTop}/${d.paddingBottom}px (< ${d.minimum}px).`, 'Use .ds-section (var(--section-padding-y)).');
  for (const d of metrics.density.cardPadding) add('render/card-padding', 'error', `Card ${d.element} padding is ${d.padding}px (< ${d.minimum}px).`, 'Use var(--card-padding).');
  for (const i of metrics.semantics.imgMissingAlt) add('render/img-alt', 'error', `<img> missing alt (${i.src}).`, 'Add alt text or alt="" for decorative images.');
  for (const s of metrics.semantics.svgNoLabel) add('render/svg-label', 'warning', `Visible SVG ${s.element} has no accessible label or aria-hidden.`, 'Add aria-hidden="true" if decorative, or role="img" + <title>.');
  for (const u of metrics.semantics.unlabeledControls) add('render/unlabeled-control', 'error', `${u.element}: ${u.reason}.`, 'Add visible label text or aria-label.');
  return out;
}

async function runRenderAudit({ root, config, targets, viewports, outDir, screenshots, tokenModel, rules }) {
  const renderResults = [];
  const globalErrors = [];
  let chromium;
  try {
    chromium = loadPlaywright().chromium;
  } catch (e) {
    return { renderResults, globalErrors: [e.message], browserUsed: null };
  }
  let browser;
  try {
    browser = await launchBrowser(chromium);
  } catch (e) {
    return { renderResults, globalErrors: [e.message], browserUsed: null };
  }
  const shotsDir = path.join(outDir, 'screenshots');
  if (screenshots) fs.mkdirSync(shotsDir, { recursive: true });

  for (const target of targets) {
    for (const viewport of viewports) {
      const vpName = `${viewport.name}-${viewport.width}x${viewport.height}`;
      const pageSlug = slugify(target.label.replace(/^https?:\/\//, '').replace(/[?#]/g, '-'));
      const shotName = `${pageSlug}__${vpName}.png`;
      const shotPath = path.join(shotsDir, shotName);
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        deviceScaleFactor: 1,
        isMobile: viewport.width < 600,
        hasTouch: viewport.touch !== undefined ? !!viewport.touch : viewport.width < 1024
      });
      const page = await context.newPage();
      const consoleErrors = [];
      const pageErrors = [];
      const failedRequests = [];
      page.on('pageerror', (err) => pageErrors.push(String(err)));
      page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });
      page.on('requestfailed', (req) => {
        const u = req.url();
        if (u.endsWith('/favicon.ico')) return;
        failedRequests.push(`${u} (${req.failure()?.errorText || 'failed'})`);
      });

      let navigationError = null;
      try {
        await page.goto(target.url, { waitUntil: 'load', timeout: 30000 });
        await page.evaluate(async () => { if (document.fonts && document.fonts.ready) await document.fonts.ready; });
        await page.waitForTimeout(250);
        if (screenshots) await page.screenshot({ path: shotPath, fullPage: true });
      } catch (e) {
        navigationError = e.message;
      }

      let metrics = null;
      if (!navigationError) {
        try {
          const args = {
            allowedSpace: tokenModel.space,
            allowedRadii: tokenModel.radii,
            allowedFontSizes: tokenModel.fontSizes,
            allowedLineHeights: tokenModel.lineHeights,
            allowedControlHeights: tokenModel.controlHeights,
            minTextPx: rules.minTextPx,
            minTouchTargetPx: rules.minTouchTargetPx,
            minContrastNormal: rules.minContrastNormal,
            minContrastLarge: rules.minContrastLarge,
            maxBodyLineLengthEm: rules.maxBodyLineLengthEm,
            minSectionPaddingPx: rules.minSectionPaddingPx,
            minCardPaddingPx: rules.minCardPaddingPx,
            exemptSelectors: rules.ignoreSelectors || []
          };
          metrics = await page.evaluate(auditPageInBrowser, args);
        } catch (e) {
          navigationError = `Audit evaluation failed: ${e.message}`;
        }
      }

      const violations = [];
      if (navigationError) {
        violations.push({ rule: 'render/navigation', severity: 'error', message: navigationError, suggestion: 'Check the path/URL and local server.', value: target.url });
      } else {
        for (const v of renderAuditToViolations(metrics, { minTextPx: rules.minTextPx, minTouchTargetPx: rules.minTouchTargetPx })) violations.push(v);
        for (const e of consoleErrors) violations.push({ rule: 'render/console-error', severity: 'error', message: e, suggestion: 'Fix runtime errors before shipping.', value: 'console.error' });
        for (const e of pageErrors) violations.push({ rule: 'render/page-error', severity: 'error', message: e, suggestion: 'Fix uncaught page exceptions.', value: 'pageerror' });
        for (const r of failedRequests) violations.push({ rule: 'render/request-failed', severity: 'error', message: `Resource failed to load: ${r}`, suggestion: 'Fix broken asset paths or server routes.', value: 'requestfailed' });
      }

      renderResults.push({
        target: target.label,
        url: target.url,
        theme: target.theme,
        viewport: { name: viewport.name, width: viewport.width, height: viewport.height },
        screenshot: screenshots ? rel(outDir, shotPath) : null,
        metrics,
        violations
      });
      await context.close();
    }
  }
  await browser.close();
  return { renderResults, globalErrors, browserUsed: 'chrome' };
}

// ── Reports ────────────────────────────────────────────────────────────────
function summarize(staticViolations, renderResults, globalErrors) {
  const staticErrors = staticViolations.filter((v) => v.severity === 'error').length;
  const staticWarnings = staticViolations.filter((v) => v.severity === 'warning').length;
  let renderErrors = 0, renderWarnings = 0;
  for (const r of renderResults) {
    for (const v of r.violations) {
      if (v.severity === 'error') renderErrors++; else renderWarnings++;
    }
  }
  return {
    errors: staticErrors + renderErrors + globalErrors.length,
    warnings: staticWarnings + renderWarnings,
    staticErrors, staticWarnings, renderErrors, renderWarnings,
    renderedPages: renderResults.length
  };
}

function writeMarkdownReport({ root, outFile, generatedAt, summary, staticResult, renderResult, config }) {
  const lines = [];
  lines.push('# Design Check Report');
  lines.push('');
  lines.push(`- Generated: ${generatedAt}`);
  lines.push(`- Root: \`${root}\``);
  lines.push(`- Config: \`design.config.json\``);
  lines.push(`- Result: **${summary.errors === 0 ? 'PASS' : 'FAIL'}** — ${summary.errors} error(s), ${summary.warnings} warning(s)`);
  lines.push(`- Rendered screenshots: ${renderResult.renderResults.filter((r) => r.screenshot).length}`);
  lines.push('');
  lines.push('## Static Token Audit');
  lines.push('');
  lines.push(`Files scanned: ${staticResult.filesScanned} · errors ${summary.staticErrors} · warnings ${summary.staticWarnings}`);
  lines.push('');
  if (staticResult.violations.length) {
    lines.push('| Severity | Rule | Location | Value | Fix |');
    lines.push('|---|---|---|---|---|');
    for (const v of staticResult.violations.slice(0, 200)) {
      lines.push(`| ${v.severity} | \`${v.rule}\` | \`${escapeMd(v.file)}:${v.line}\` | ${escapeMd(v.value)} | ${escapeMd(v.suggestion || v.message)} |`);
    }
    if (staticResult.violations.length > 200) lines.push(`| … | | | | ${staticResult.violations.length - 200} more |`);
  } else {
    lines.push('No static violations.');
  }
  lines.push('');
  lines.push('## Rendered Visual Audit');
  lines.push('');
  if (renderResult.globalErrors.length) {
    lines.push('Global render errors:');
    for (const e of renderResult.globalErrors) lines.push(`- ${e}`);
    lines.push('');
  }
  if (!renderResult.renderResults.length) {
    lines.push('No pages rendered.');
  }
  for (const r of renderResult.renderResults) {
    lines.push(`### ${r.target} — ${r.viewport.name} ${r.viewport.width}×${r.viewport.height}`);
    lines.push('');
    if (r.screenshot) lines.push(`- Screenshot: \`${escapeMd(r.screenshot)}\``);
    if (r.metrics) {
      const m = r.metrics;
      lines.push(`- Overflow: ${m.overflow.page ? 'YES' : 'none'} · Clipped: ${(m.clipping?.elements || []).length} · H1: ${m.headings.h1Count} · Min font: ${m.font.min ?? '—'}px · Min contrast: ${m.contrast.min ?? '—'}:1 · Min target: ${m.targets.minWidth ?? '—'}×${m.targets.minHeight ?? '—'}px`);
      const errs = r.violations.filter((v) => v.severity === 'error');
      const warns = r.violations.filter((v) => v.severity === 'warning');
      if (!errs.length && !warns.length) {
        lines.push('- Issues: none');
      } else {
        for (const v of r.violations.slice(0, 60)) lines.push(`- **${v.severity}** \`${v.rule}\`: ${escapeMd(v.message)}${v.suggestion ? ` — ${escapeMd(v.suggestion)}` : ''}`);
        if (r.violations.length > 60) lines.push(`- … ${r.violations.length - 60} more issue(s)`);
      }
    } else {
      lines.push('- Metrics: unavailable');
      for (const v of r.violations) lines.push(`- **${v.severity}** \`${v.rule}\`: ${escapeMd(v.message)}`);
    }
    lines.push('');
  }
  lines.push('## How to re-run');
  lines.push('');
  lines.push('```bash');
  lines.push('node <skill-dir>/scripts/build-tokens.mjs --check --root <project>');
  lines.push('node <skill-dir>/scripts/design-check.mjs --root <project>');
  lines.push('```');
  lines.push('');
  fs.writeFileSync(outFile, lines.join('\n'));
}

// ── Self-test ──────────────────────────────────────────────────────────────
function runSelftest(root, tokensPath, tokensCssPath, config) {
  const fixtureHtml = path.join(SKILL_DIR, 'assets', 'selftest', 'violations.html');
  const fixtureCss = path.join(SKILL_DIR, 'assets', 'selftest', 'violations.css');
  for (const f of [fixtureHtml, fixtureCss]) {
    if (!fileExists(f)) throw new Error(`Selftest fixture missing: ${f}`);
  }
  const json = readJson(tokensPath);
  const model = buildTokenModel(json);
  const fakeConfig = { ...config, audit: { ...config.audit, include: [], exclude: [], legacy: [] } };
  const filesToScan = expandLinkedCss([fixtureHtml], [fixtureHtml, fixtureCss, tokensCssPath]);
  const res = makeStaticAudit({ root, config: fakeConfig, tokensCssPath, tokenModel: model, filesToScan });
  const rulesFound = new Set(res.violations.map((v) => v.rule));
  const expected = [
    'a11y/viewport-meta', 'a11y/html-lang', 'a11y/img-alt', 'a11y/focus-visible',
    'token/raw-spacing', 'token/raw-radius', 'token/raw-font-size', 'token/raw-line-height',
    'token/raw-component-size', 'token/raw-color', 'token/raw-custom-property',
    'token/unknown-variable', 'responsive/unapproved-breakpoint'
  ];
  const missing = expected.filter((r) => !rulesFound.has(r));
  if (missing.length) {
    console.error(`✗ Selftest FAILED — checker missed: ${missing.join(', ')}`);
    console.error(`  Detected rules: ${[...rulesFound].sort().join(', ')}`);
    process.exit(1);
  }
  console.log(`✓ Selftest PASSED — ${expected.length}/${expected.length} violation classes detected on fixture (${res.violations.length} findings).`);
}

// ── Main ───────────────────────────────────────────────────────────────────
async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) { printHelp(); return; }

  let root = args.root ? path.resolve(args.root) : findProjectRoot(process.cwd());
  const standaloneSelftest = !root && args.selftest;
  if (!root && standaloneSelftest) root = SKILL_DIR;
  if (!root) throw new Error('Could not find DESIGN.tokens.json. Run inside a design-system project or pass --root <dir>.');
  const defaultTokens = standaloneSelftest
    ? path.join('assets', 'starter', 'DESIGN.tokens.json')
    : 'DESIGN.tokens.json';
  const tokensPath = args.tokens ? path.resolve(args.tokens) : path.join(root, defaultTokens);
  if (!fileExists(tokensPath)) throw new Error(`Tokens file not found: ${tokensPath}`);
  const tokensJson = readJson(tokensPath);
  const tokenModel = buildTokenModel(tokensJson);
  const { config } = loadConfig(root, args.config);
  const tokensCssPath = standaloneSelftest
    ? path.join(root, 'assets', 'starter', 'design-tokens.css')
    : path.join(root, tokensJson.meta?.cssOutput || 'design-tokens.css');
  const systemCssPath = path.join(root, 'design-system.css');
  const outDir = args.outDir ? path.resolve(args.outDir) : path.join(root, config.outDir || '.design');
  const rules = config.rules;

  if (args.selftest) {
    runSelftest(root, tokensPath, tokensCssPath, config);
    return;
  }

  const globalErrors = [];
  // Token sync check
  const buildScript = path.join(SCRIPT_DIR, 'build-tokens.mjs');
  if (fileExists(buildScript) && fileExists(tokensCssPath)) {
    const sync = spawnSync(process.execPath, [buildScript, '--check', '--root', root], { encoding: 'utf8' });
    if (sync.status !== 0) {
      globalErrors.push((sync.stderr || sync.stdout || 'design-tokens.css is out of sync').trim());
    }
  } else if (!fileExists(tokensCssPath)) {
    globalErrors.push(`Generated token CSS missing: ${rel(root, tokensCssPath)}. Run build-tokens.mjs.`);
  }

  const viewports = args.viewports || config.render.viewports || DEFAULT_VIEWPORTS;
  const shouldStatic = !args.renderOnly;
  const shouldRender = !args.staticOnly;

  let staticResult = { violations: [], filesScanned: 0, defs: new Set(), refs: [] };
  if (shouldStatic) {
    const files = resolveAuditFiles({
      root, config, explicitFiles: args.files, tokensCssPath, systemCssPath
    });
    const expanded = expandLinkedCss(files.filter((f) => /\.html?$/i.test(f)), files);
    staticResult = makeStaticAudit({ root, config, tokensCssPath, tokenModel, filesToScan: expanded });
  }

  let renderResult = { renderResults: [], globalErrors: [], browserUsed: null };
  if (shouldRender) {
    let targets;
    try {
      targets = buildRenderTargets({ root, args, config });
    } catch (e) {
      globalErrors.push(e.message);
      targets = [];
    }
    if (targets.length) {
      renderResult = await runRenderAudit({
        root, config, targets, viewports, outDir,
        screenshots: !args.noScreenshots && config.render.screenshots,
        tokenModel, rules
      });
    }
  }

  const summary = summarize(staticResult.violations, renderResult.renderResults, [...globalErrors, ...renderResult.globalErrors]);
  const generatedAt = new Date().toISOString();
  const reportsDir = path.join(outDir, 'reports');
  fs.mkdirSync(reportsDir, { recursive: true });
  const stamp = generatedAt.replace(/[:.]/g, '-');
  const jsonReportPath = path.join(reportsDir, `design-check-${stamp}.json`);
  const latestPath = path.join(reportsDir, 'design-check-latest.md');
  const reportPayload = {
    generatedAt, root, tokens: rel(root, tokensPath), tokensCss: rel(root, tokensCssPath),
    summary,
    globalErrors: [...globalErrors, ...renderResult.globalErrors],
    static: {
      filesScanned: staticResult.filesScanned,
      violations: staticResult.violations
    },
    render: {
      targets: renderResult.renderResults.map((r) => ({
        target: r.target, viewport: r.viewport, screenshot: r.screenshot,
        metrics: r.metrics, violations: r.violations
      }))
    }
  };
  fs.writeFileSync(jsonReportPath, JSON.stringify(reportPayload, null, 2));
  writeMarkdownReport({
    root, outFile: latestPath, generatedAt, summary,
    staticResult, renderResult, config
  });

  // Console summary (bounded output)
  console.log(`Design Check — ${summary.errors === 0 ? 'PASS' : 'FAIL'}`);
  console.log(`  errors: ${summary.errors}  warnings: ${summary.warnings}`);
  console.log(`  static files: ${staticResult.filesScanned}  rendered: ${renderResult.renderResults.length}`);
  console.log(`  report: ${rel(root, latestPath)}`);
  console.log(`  json:   ${rel(root, jsonReportPath)}`);
  const shots = renderResult.renderResults.filter((r) => r.screenshot).map((r) => rel(root, path.join(outDir, r.screenshot)));
  if (shots.length) console.log(`  screenshots: ${shots.length} in ${rel(root, path.join(outDir, 'screenshots'))}/`);
  const shown = [];
  for (const e of [...globalErrors, ...renderResult.globalErrors]) shown.push(`✗ ${e}`);
  for (const v of staticResult.violations.filter((x) => x.severity === 'error').slice(0, 8)) {
    shown.push(`✗ [static] ${v.rule} ${v.file}:${v.line} — ${v.message}`);
  }
  for (const r of renderResult.renderResults) {
    for (const v of r.violations.filter((x) => x.severity === 'error').slice(0, 5)) {
      shown.push(`✗ [render] ${r.target} @ ${r.viewport.name} — ${v.rule}: ${v.message}`);
    }
  }
  if (shown.length) console.log(shown.join('\n'));
  if (summary.errors > 0) process.exit(1);
  if (args.strict && summary.warnings > 0) process.exit(2);
}

// main
main().catch((err) => {
  console.error(`✗ design-check failed: ${err.message}`);
  process.exit(1);
});
