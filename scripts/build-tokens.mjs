#!/usr/bin/env node
/**
 * build-tokens.mjs — single source of truth -> CSS variables.
 *
 * Usage:
 *   node build-tokens.mjs                 # write design-tokens.css
 *   node build-tokens.mjs --check         # fail if generated CSS is stale
 *   node build-tokens.mjs --root <dir>    # explicit project root
 *   node build-tokens.mjs --out <file>    # explicit output path
 *
 * No npm dependencies.
 */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const ALLOWED_SPACE = new Set([0, 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96, 128, 160]);
const ALLOWED_RADIUS = new Set([0, 4, 8, 12, 16, 24, 9999]);
const ALLOWED_FONT_SIZES = new Set([12, 13, 14, 16, 18, 22, 28, 36, 48]);
const ALLOWED_CONTROL_SIZES = new Set([36, 44, 48, 56]);
const REQUIRED_SPACE = [0, 4, 8, 12, 16, 24, 32, 48];
const REQUIRED_BREAKPOINTS = { compact: 0, medium: 600, expanded: 840, large: 1200, xlarge: 1600 };
const REQUIRED_COLOR_KEYS = [
  'bg', 'surface', 'surfaceRaised', 'surfaceMuted', 'border', 'borderStrong',
  'text', 'textSecondary', 'textMuted', 'textInverse', 'accent', 'accentHover',
  'onAccent', 'accentSoft', 'onAccentSoft', 'danger', 'dangerText', 'success',
  'warning', 'info', 'focus', 'disabledBg', 'disabledText', 'overlay'
];

function parseArgs(argv) {
  const args = { check: false, root: null, out: null, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--check') args.check = true;
    else if (a === '--root') args.root = argv[++i];
    else if (a === '--out') args.out = argv[++i];
    else if (a === '-h' || a === '--help') args.help = true;
    else throw new Error(`Unknown argument: ${a}`);
  }
  return args;
}

function findProjectRoot(startDir) {
  let dir = path.resolve(startDir);
  for (let i = 0; i < 12; i++) {
    if (fs.existsSync(path.join(dir, 'DESIGN.tokens.json'))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return null;
}

function tokenValue(node, label) {
  if (!node || typeof node !== 'object' || !('$value' in node)) {
    throw new Error(`Token ${label} is missing $value`);
  }
  return node.$value;
}

function pxNumber(value, label) {
  if (typeof value === 'number') return value;
  const m = /^(-?\d+(?:\.\d+)?)px$/.exec(String(value).trim());
  if (!m) throw new Error(`Token ${label} must be a px value, got: ${value}`);
  return Number(m[1]);
}

function msNumber(value, label) {
  const m = /^(\d+(?:\.\d+)?)ms$/.exec(String(value).trim());
  if (!m) throw new Error(`Token ${label} must be an ms value, got: ${value}`);
  return Number(m[1]);
}

function kebab(key) {
  return String(key)
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[_\s]+/g, '-')
    .toLowerCase();
}

function parseColor(input) {
  const s = String(input).trim().toLowerCase();
  if (/^#[0-9a-f]{6}$/.test(s)) {
    return { r: parseInt(s.slice(1, 3), 16), g: parseInt(s.slice(3, 5), 16), b: parseInt(s.slice(5, 7), 16), a: 1 };
  }
  if (/^#[0-9a-f]{3}$/.test(s)) {
    return { r: parseInt(s[1] + s[1], 16), g: parseInt(s[2] + s[2], 16), b: parseInt(s[3] + s[3], 16), a: 1 };
  }
  const m = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/.exec(s);
  if (m) return { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] };
  throw new Error(`Invalid color token value: ${input}`);
}

function relativeLuminance(c) {
  const f = (v) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
}

function contrast(a, b) {
  const la = relativeLuminance(parseColor(a));
  const lb = relativeLuminance(parseColor(b));
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

function validateTokens(json) {
  const errors = [];
  const fail = (msg) => errors.push(msg);

  // ── Space scale grammar: 4px micro, 8px rhythm, 12px structural half step ──
  const spaceValues = {};
  for (const [key, node] of Object.entries(json.space || {})) {
    const n = pxNumber(tokenValue(node, `space.${key}`), `space.${key}`);
    spaceValues[key] = n;
    if (n < 0) fail(`space.${key} must be non-negative`);
    if (n > 0 && n % 4 !== 0) fail(`space.${key} (${n}px) must be a multiple of 4`);
    if (n >= 16 && n % 8 !== 0) fail(`space.${key} (${n}px) above 16px must be a multiple of 8`);
    if (n > 0 && n < 16 && ![4, 8, 12].includes(n)) fail(`space.${key} (${n}px) below 16px must be 4, 8, or 12`);
    if (!ALLOWED_SPACE.has(n)) fail(`space.${key} (${n}px) is not in the approved closed spacing scale (${[...ALLOWED_SPACE].join(', ')})`);
  }
  const spaceSet = new Set(Object.values(spaceValues));
  for (const req of REQUIRED_SPACE) {
    if (!spaceSet.has(req)) fail(`space scale must include ${req}px`);
  }

  // ── Radius grammar ──
  for (const [key, node] of Object.entries(json.radius || {})) {
    const n = pxNumber(tokenValue(node, `radius.${key}`), `radius.${key}`);
    if (!ALLOWED_RADIUS.has(n)) {
      fail(`radius.${key} (${n}px) is not in the approved closed radius scale (${[...ALLOWED_RADIUS].join(', ')})`);
    }
  }

  // ── Typography floor ──
  const fontSizes = Object.entries(json.font?.size || {}).map(([k, n]) => [k, pxNumber(tokenValue(n, `font.size.${k}`), `font.size.${k}`)]);
  if (!fontSizes.length) fail('font.size must define at least 12, 16');
  const sizeNums = fontSizes.map(([, n]) => n);
  if (new Set(sizeNums).size !== sizeNums.length) fail('font.size contains duplicate sizes');
  if (!sizeNums.includes(12)) fail('font.size must include 12px (web minimum)');
  if (!sizeNums.includes(16)) fail('font.size must include 16px (web default body)');
  for (const [k, n] of fontSizes) {
    if (!ALLOWED_FONT_SIZES.has(n)) {
      fail(`font.size.${k} (${n}px) is not in the approved closed type scale (${[...ALLOWED_FONT_SIZES].join(', ')})`);
    }
  }
  for (const [k, node] of Object.entries(json.font?.lineHeight || {})) {
    pxNumber(tokenValue(node, `font.lineHeight.${k}`), `font.lineHeight.${k}`);
  }

  // ── Component sizes ──
  const control = json.size?.control || {};
  for (const [k, node] of Object.entries(control)) {
    const n = pxNumber(tokenValue(node, `size.control.${k}`), `size.control.${k}`);
    if (!ALLOWED_CONTROL_SIZES.has(n)) {
      fail(`size.control.${k} (${n}px) is not in the approved control-height scale (${[...ALLOWED_CONTROL_SIZES].join(', ')})`);
    }
  }
  const touchMin = pxNumber(tokenValue(json.size?.touch?.min, 'size.touch.min'), 'size.touch.min');
  if (touchMin < 44) fail(`size.touch.min (${touchMin}px) must be ≥44px (Apple HIG) `);

  // ── Breakpoints: Material 3 canonical set ──
  const bp = {};
  for (const [key, expected] of Object.entries(REQUIRED_BREAKPOINTS)) {
    const node = json.breakpoint?.[key];
    if (!node) { fail(`breakpoint.${key} is required`); continue; }
    const n = pxNumber(tokenValue(node, `breakpoint.${key}`), `breakpoint.${key}`);
    bp[key] = n;
    if (n !== expected) fail(`breakpoint.${key} must be ${expected}px (Material 3), got ${n}px`);
  }

  // ── Grid values must live on the spacing scale ──
  for (const group of ['columns', 'gutter', 'margin', 'sectionPaddingY', 'cardPadding']) {
    for (const key of Object.keys(REQUIRED_BREAKPOINTS)) {
      const node = json.grid?.[group]?.[key];
      if (!node) { fail(`grid.${group}.${key} is required`); continue; }
      if (group === 'columns') {
        const n = Number(tokenValue(node, `grid.${group}.${key}`));
        if (!Number.isInteger(n) || n < 1 || n > 24) fail(`grid.columns.${key} must be an integer 1–24`);
      } else {
        const n = pxNumber(tokenValue(node, `grid.${group}.${key}`), `grid.${group}.${key}`);
        if (!spaceSet.has(n)) fail(`grid.${group}.${key} (${n}px) must use a space token value`);
      }
    }
  }

  // ── Motion ──
  for (const [key, node] of Object.entries(json.motion?.duration || {})) {
    const n = msNumber(tokenValue(node, `motion.duration.${key}`), `motion.duration.${key}`);
    if (n <= 0) fail(`motion.duration.${key} must be > 0ms`);
  }
  for (const [key, node] of Object.entries(json.motion?.ease || {})) {
    const v = String(tokenValue(node, `motion.ease.${key}`));
    if (!/^cubic-bezier\([^)]+\)$|^linear$/.test(v)) fail(`motion.ease.${key} must be cubic-bezier(...) or linear`);
  }

  // ── Colors + WCAG token-level contrast guarantees ──
  const contrastPairs = {
    'text on bg': ['text', 'bg', 4.5],
    'text on surface': ['text', 'surface', 4.5],
    'text on surfaceMuted': ['text', 'surfaceMuted', 4.5],
    'textSecondary on bg': ['textSecondary', 'bg', 4.5],
    'textSecondary on surface': ['textSecondary', 'surface', 4.5],
    'textSecondary on surfaceRaised': ['textSecondary', 'surfaceRaised', 4.5],
    'textSecondary on surfaceMuted': ['textSecondary', 'surfaceMuted', 4.5],
    'textMuted on bg': ['textMuted', 'bg', 4.5],
    'textMuted on surface': ['textMuted', 'surface', 4.5],
    'textMuted on surfaceRaised': ['textMuted', 'surfaceRaised', 4.5],
    'textMuted on surfaceMuted': ['textMuted', 'surfaceMuted', 4.5],
    'accent on bg': ['accent', 'bg', 4.5],
    'accent on surface': ['accent', 'surface', 4.5],
    'accent on surfaceMuted': ['accent', 'surfaceMuted', 4.5],
    'borderStrong on surfaceRaised': ['borderStrong', 'surfaceRaised', 3.0],
    'onAccent on accent': ['onAccent', 'accent', 4.5],
    'onAccentSoft on accentSoft': ['onAccentSoft', 'accentSoft', 4.5],
    'dangerText on surface': ['dangerText', 'surface', 4.5],
    'success on surface': ['success', 'surface', 4.5],
    'warning on surface': ['warning', 'surface', 4.5],
    'info on surface': ['info', 'surface', 4.5],
    'focus on bg': ['focus', 'bg', 3.0],
    'borderStrong on surface': ['borderStrong', 'surface', 3.0]
  };
  for (const theme of ['paper', 'ink']) {
    const colors = json.color?.[theme];
    if (!colors) { fail(`color.${theme} theme is required`); continue; }
    for (const key of REQUIRED_COLOR_KEYS) {
      if (!colors[key]) fail(`color.${theme}.${key} is required`);
      else {
        try { parseColor(tokenValue(colors[key], `color.${theme}.${key}`)); }
        catch (e) { fail(e.message); }
      }
    }
    for (const [label, [fgKey, bgKey, min]] of Object.entries(contrastPairs)) {
      if (!colors[fgKey] || !colors[bgKey]) continue;
      const ratio = contrast(tokenValue(colors[fgKey], fgKey), tokenValue(colors[bgKey], bgKey));
      if (ratio + 0.005 < min) {
        fail(`color.${theme}: ${label} contrast ${ratio.toFixed(2)}:1 is below ${min}:1`);
      }
    }
  }

  return { errors, bp, spaceValues };
}

function cssValue(v) {
  return String(v).replace(/\n/g, ' ').trim();
}

function generateCss(json) {
  const lines = [];
  const push = (s = '') => lines.push(s);

  push('/* AUTO-GENERATED from DESIGN.tokens.json — DO NOT EDIT BY HAND.');
  push(' * Run: node <skill-dir>/scripts/build-tokens.mjs --root <project>');
  push(' */');
  push('');
  push(':root {');
  push('  /* ── Spacing: 4px micro / 8px rhythm / 12px structural half step ── */');
  for (const [key, node] of Object.entries(json.space)) {
    push(`  --space-${kebab(key)}: ${cssValue(node.$value)};`);
  }
  push('');
  push('  /* ── Shape ── */');
  for (const [key, node] of Object.entries(json.radius)) {
    push(`  --radius-${kebab(key)}: ${cssValue(node.$value)};`);
  }
  push('');
  push('  /* ── Typography ── */');
  for (const [key, node] of Object.entries(json.font.family)) {
    push(`  --font-family-${kebab(key)}: ${cssValue(node.$value)};`);
  }
  for (const [key, node] of Object.entries(json.font.size)) {
    push(`  --font-size-${kebab(key)}: ${cssValue(node.$value)};`);
  }
  for (const [key, node] of Object.entries(json.font.lineHeight)) {
    push(`  --line-height-${kebab(key)}: ${cssValue(node.$value)};`);
  }
  for (const [key, node] of Object.entries(json.font.weight)) {
    push(`  --font-weight-${kebab(key)}: ${cssValue(node.$value)};`);
  }
  for (const [key, node] of Object.entries(json.font.tracking)) {
    push(`  --tracking-${kebab(key)}: ${cssValue(node.$value)};`);
  }
  push('');
  push('  /* ── Component and layout sizes ── */');
  for (const [key, node] of Object.entries(json.size.control)) {
    push(`  --control-${kebab(key)}: ${cssValue(node.$value)};`);
  }
  push(`  --touch-min: ${cssValue(json.size.touch.min.$value)};`);
  for (const [key, node] of Object.entries(json.size.icon)) {
    push(`  --icon-${kebab(key)}: ${cssValue(node.$value)};`);
  }
  for (const [key, node] of Object.entries(json.size.avatar)) {
    push(`  --avatar-${kebab(key)}: ${cssValue(node.$value)};`);
  }
  push(`  --size-swatch: ${cssValue(json.size.swatch.$value)};`);
  for (const [key, node] of Object.entries(json.size.layout)) {
    const name = key === 'containerMax' ? 'container-max'
      : key === 'proseMax' ? 'prose-max'
      : `size-${kebab(key)}`;
    push(`  --${name}: ${cssValue(node.$value)};`);
  }
  for (const [key, node] of Object.entries(json.size.border)) {
    push(`  --border-${kebab(key)}: ${cssValue(node.$value)};`);
  }
  push(`  --size-visually-hidden: ${cssValue(json.size.utility.visuallyHidden.$value)};`);
  push('');
  push('  /* ── Breakpoints (reference values; media queries below match them) ── */');
  for (const [key, node] of Object.entries(json.breakpoint)) {
    push(`  --bp-${kebab(key)}: ${cssValue(node.$value)};`);
  }
  push('');
  push('  /* ── Motion ── */');
  for (const [key, node] of Object.entries(json.motion.duration)) {
    push(`  --duration-${kebab(key)}: ${cssValue(node.$value)};`);
  }
  for (const [key, node] of Object.entries(json.motion.ease)) {
    push(`  --ease-${kebab(key)}: ${cssValue(node.$value)};`);
  }
  push('');
  push('  /* ── Responsive defaults (compact) ── */');
  push(`  --grid-cols: ${json.grid.columns.compact.$value};`);
  push(`  --grid-gutter: ${cssValue(json.grid.gutter.compact.$value)};`);
  push(`  --page-margin-x: ${cssValue(json.grid.margin.compact.$value)};`);
  push(`  --section-padding-y: ${cssValue(json.grid.sectionPaddingY.compact.$value)};`);
  push(`  --card-padding: ${cssValue(json.grid.cardPadding.compact.$value)};`);
  push('  --font-size-display: var(--font-size-36);');
  push('  --line-height-display: var(--line-height-44);');
  push('}');
  push('');

  // Theme colors + shadows
  for (const theme of ['paper', 'ink']) {
    const colors = json.color[theme];
    const shadows = json.shadow[theme];
    if (theme === 'paper') {
      push(':root,');
      push('[data-theme="paper"] {');
      push('  color-scheme: light;');
    } else {
      push('[data-theme="ink"] {');
      push('  color-scheme: dark;');
    }
    for (const [key, node] of Object.entries(colors)) {
      push(`  --color-${kebab(key)}: ${cssValue(node.$value)};`);
    }
    for (const [key, node] of Object.entries(shadows)) {
      push(`  --shadow-${kebab(key)}: ${cssValue(node.$value)};`);
    }
    push('}');
    push('');
  }

  // Responsive overrides (Material 3 breakpoints)
  const bpOrder = ['medium', 'expanded', 'large', 'xlarge'];
  for (const key of bpOrder) {
    const min = json.breakpoint[key].$value;
    push(`@media (min-width: ${cssValue(min)}) {`);
    push('  :root {');
    push(`    --grid-cols: ${json.grid.columns[key].$value};`);
    push(`    --grid-gutter: ${cssValue(json.grid.gutter[key].$value)};`);
    push(`    --page-margin-x: ${cssValue(json.grid.margin[key].$value)};`);
    push(`    --section-padding-y: ${cssValue(json.grid.sectionPaddingY[key].$value)};`);
    push(`    --card-padding: ${cssValue(json.grid.cardPadding[key].$value)};`);
    if (key === 'expanded') {
      push('    --font-size-display: var(--font-size-48);');
      push('    --line-height-display: var(--line-height-56);');
    }
    push('  }');
    push('}');
    push('');
  }

  // Reduced motion
  push('@media (prefers-reduced-motion: reduce) {');
  push('  :root {');
  for (const key of Object.keys(json.motion.duration)) {
    push(`    --duration-${kebab(key)}: 0.01ms;`);
  }
  for (const key of Object.keys(json.motion.ease)) {
    push(`    --ease-${kebab(key)}: linear;`);
  }
  push('  }');
  push('}');
  push('');
  return lines.join('\n');
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log(`build-tokens.mjs — generate design-tokens.css from DESIGN.tokens.json

Options:
  --check          Verify design-tokens.css is up to date (exit 1 when stale)
  --root <dir>     Project root containing DESIGN.tokens.json
  --out <file>     Output CSS path (default: <root>/design-tokens.css)
  -h, --help       Show this help

Rules enforced before writing:
  • spacing values are members of the approved closed 14-step scale
  • radius values are members of the approved closed 7-step scale
  • type sizes are members of the approved closed 9-step scale (12px floor, 16px body)
  • control heights are members of the approved closed 4-step scale (36/44/48/56px)
  • breakpoints equal Material 3's 0/600/840/1200/1600px set
  • grid gutters, margins, and section/card paddings are members of the spacing scale
  • both themes pass WCAG contrast checks for text/background and UI-border pairs
  • editing the approved sets is an intentional change: update this validator and DESIGN.md together`);
    return;
  }

  const root = args.root ? path.resolve(args.root) : findProjectRoot(process.cwd());
  if (!root) throw new Error('Could not find DESIGN.tokens.json. Pass --root <dir>.');
  const tokensPath = path.join(root, 'DESIGN.tokens.json');
  const outPath = args.out ? path.resolve(args.out) : path.join(root, 'design-tokens.css');
  const json = JSON.parse(fs.readFileSync(tokensPath, 'utf8'));

  const { errors } = validateTokens(json);
  if (errors.length) {
    console.error(`✗ Token validation failed (${errors.length}):`);
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }

  const css = generateCss(json);

  if (args.check) {
    if (!fs.existsSync(outPath)) {
      console.error(`✗ ${path.relative(root, outPath)} is missing. Run build-tokens.mjs first.`);
      process.exit(1);
    }
    const current = fs.readFileSync(outPath, 'utf8');
    if (current !== css) {
      console.error(`✗ ${path.relative(root, outPath)} is out of sync with DESIGN.tokens.json.`);
      console.error('  Run: node <skill-dir>/scripts/build-tokens.mjs --root <project>');
      process.exit(1);
    }
    console.log(`✓ Tokens valid; ${path.relative(root, outPath)} is in sync.`);
    return;
  }

  fs.writeFileSync(outPath, css);
  const tokenCount = css.split('\n').filter((l) => /^\s*--[a-z0-9-]+:/.test(l)).length;
  console.log(`✓ Wrote ${path.relative(root, outPath)} (${tokenCount} CSS custom properties).`);
}

try {
  main();
} catch (err) {
  console.error(`✗ build-tokens failed: ${err.message}`);
  process.exit(1);
}
