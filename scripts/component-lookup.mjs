#!/usr/bin/env node
/**
 * component-lookup.mjs — token-saving lookup for Design Menu component dishes.
 *
 * Usage:
 *   node component-lookup.mjs "CP-12:outline,CP-14:boxed"
 *   node component-lookup.mjs "button:pill field:search" --json
 *   node component-lookup.mjs --list
 *   node component-lookup.mjs --family button
 *   node component-lookup.mjs --root <project> "CP-12:pill"
 *
 * Input accepts a family id (button) or atlas code (CP-12), followed by an
 * optional :variant (solid, outline, pill, ghost...). With no variant, all
 * variants of that family are printed. It reads
 * design-menu.components.json only — never a font/design library.
 */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
let variantMeta = null;
try { ({ variantMeta } = require('./design-menu-dm2.js')); } catch { variantMeta = null; }

function parseArgs(argv) {
  const args = { picks: [], list: false, family: null, json: false, root: null, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--list') args.list = true;
    else if (a === '--json') args.json = true;
    else if (a === '--family') args.family = argv[++i];
    else if (a === '--root') args.root = argv[++i];
    else if (a === '-h' || a === '--help') args.help = true;
    // '+' inside a variant (outline+pill+block) belongs to the shared axis parser, never a pick separator.
    else if (!args.picks.length && a) args.picks = a.split(/[,\s]+/).filter(Boolean);
  }
  return args;
}
function findComponents(start, rootArg) {
  const candidates = [];
  if (rootArg) candidates.push(path.join(path.resolve(rootArg), 'design-menu.components.json'));
  let dir = path.resolve(start);
  for (let i = 0; i < 9; i++) {
    candidates.push(path.join(dir, 'design-menu.components.json'));
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  candidates.push(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'design-menu.components.json'));
  for (const c of candidates) if (fs.existsSync(c)) return c;
  return null;
}

const args = parseArgs(process.argv.slice(2));
if (args.help) {
  console.log('Usage: component-lookup.mjs "CP-12:outline,CP-14:boxed" [--json] [--root <project>]\n       component-lookup.mjs --family button\n       component-lookup.mjs --list [--json]');
  process.exit(0);
}
const componentsPath = findComponents(process.cwd(), args.root);
if (!componentsPath) { console.error('Could not find design-menu.components.json. Pass --root <project>.'); process.exit(1); }
const system = JSON.parse(fs.readFileSync(componentsPath, 'utf8'));
const families = system.families || [];
const familyById = new Map(families.map((f) => [f.id.toLowerCase(), f]));
const familyByAtlas = new Map(families.map((f) => [String(f.atlas_id || '').toLowerCase(), f]));
const recipeIds = new Map(families.map((f) => [f.id, []]));
for (const [entryId, recipe] of Object.entries(system.recipes || {})) {
  for (const id of recipe.components || []) if (recipeIds.has(id)) recipeIds.get(id).push(entryId);
}
function familyFor(token) {
  const key = String(token || '').toLowerCase();
  return familyById.get(key) || familyByAtlas.get(key) || null;
}

if (args.list) {
  if (args.json) {
    console.log(JSON.stringify({ schema: system.schema, version: system.version, families }, null, 2));
  } else {
    console.log(`组件系统 ${system.schema} · v${system.version} · ${families.length} 个族 / ${families.reduce((n, f) => n + f.variants.length, 0)} 个款式\n`);
    for (const f of families) {
      console.log(`${f.atlas_id} · ${f.name_zh} / ${f.name}  [${f.id}]`);
      console.log(`  ${f.summary}`);
      console.log(`  款式: ${f.variants.map((v) => `${v.id}=${v.label}`).join(' · ')}  (默认 ${f.default_variant})`);
      if (f.refs?.length) console.log(`  参考实现: ${f.refs.map((r) => `${r.name} ${r.url}`).join(' · ')}`);
    }
  }
  process.exit(0);
}

let queries = [];
if (args.family) queries = [args.family];
else if (args.picks.length) queries = args.picks;
if (!queries.length) { console.error('Provide component pick(s) (e.g. "CP-12:outline,CP-14:boxed") or use --list / --family.'); process.exit(1); }

const results = [];
const seen = new Set();
const unknown = [];
const badVariants = [];
for (const raw of queries) {
  const parts = String(raw).split(':');
  const fam = familyFor(parts[0]);
  if (!fam) { unknown.push(raw); continue; }
  const variantToken = parts.length > 1 ? parts.slice(1).join(':').trim() : '';
  if (!variantToken) {
    for (const variant of fam.variants) {
      const key = `${fam.id}:${variant.id}`;
      if (!seen.has(key)) { seen.add(key); results.push({ family: fam, variant }); }
    }
    continue;
  }
  const variant = variantMeta ? variantMeta(fam, variantToken.toLowerCase()) : fam.variants.find((v) => v.id.toLowerCase() === variantToken.toLowerCase());
  if (!variant) { badVariants.push({ family: fam, variant: variantToken }); continue; }
  const key = `${fam.id}:${variant.id}`;
  if (!seen.has(key)) { seen.add(key); results.push({ family: fam, variant }); }
}
if (unknown.length) console.error(`Unknown component family code(s): ${unknown.join(', ')}. Try --list.`);
for (const bad of badVariants) console.error(`${bad.family.atlas_id} (${bad.family.id}) has no variant "${bad.variant}". Valid: ${bad.family.variants.map((v) => v.id).join(', ')}${bad.family.axes ? ' · axes: ' + bad.family.axes.groups.map((g) => g.options.map((o) => Array.isArray(o) ? o[0] : o.id).join('|')).join(' / ') : ''}`);
if (unknown.length || badVariants.length) process.exit(1);

if (args.json) {
  console.log(JSON.stringify({
    schema: system.schema,
    version: system.version,
    picks: results.map(({ family, variant }) => ({
      id: family.id,
      atlas_id: family.atlas_id,
      name: family.name,
      name_zh: family.name_zh,
      group: family.group,
      summary: family.summary,
      default_variant: family.default_variant,
      variant,
      variants: family.variants,
      refs: family.refs || [],
      used_by: recipeIds.get(family.id),
    })),
  }, null, 2));
} else {
  console.log(`组件系统 ${system.schema} · v${system.version} · ${results.length} 个款式 — 只读取以下款式。\n`);
  for (const { family, variant } of results) {
    const used = recipeIds.get(family.id) || [];
    console.log(`${family.atlas_id} · ${family.name} · ${family.name_zh}  [${family.id}]`);
    console.log(`  组: ${family.group}`);
    console.log(`  选款: ${variant.id} · ${variant.label}${variant.id === family.default_variant ? '（默认）' : ''}`);
    console.log(`  配方: ${variant.hint}`);
    console.log(`  组件摘要: ${family.summary}`);
    for (const ref of family.refs || []) console.log(`  参考实现: ${ref.name} — ${ref.note} (${ref.url})`);
    console.log(`  同族变体: ${family.variants.map((v) => `${v.id}=${v.label}${v.id === variant.id ? '*' : ''}`).join(' · ')}`);
    console.log(`  用在 ${used.length} 张卡的组件选配中${used.length ? '：' + used.slice(0, 8).join(', ') + (used.length > 8 ? ' …' : '') : ''}`);
    console.log('');
  }
  console.log('边界：款式 hint 只描述这个组件本身；配色、字体与圆角仍取对应设计卡的 palette / type。不要新增未点菜的组件。');
}
