#!/usr/bin/env node
/**
 * menu-lookup.mjs — token-saving lookup for Design Menu IDs.
 *
 * Usage:
 *   node menu-lookup.mjs "WEB-03,LAY-02,PAL-04,TYP-02"
 *   node menu-lookup.mjs "WEB-03 LAY-02" --json
 *   node menu-lookup.mjs --list [--section web]
 *   node menu-lookup.mjs --root <project> "WEB-03"
 */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

function parseArgs(argv) {
  const args = { ids: [], list: false, json: false, root: null, section: null, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--list') args.list = true;
    else if (a === '--json') args.json = true;
    else if (a === '--section') args.section = argv[++i];
    else if (a === '--root') args.root = argv[++i];
    else if (a === '-h' || a === '--help') args.help = true;
    else if (!args.ids.length && a) args.ids = a.split(/[,\s+]+/).filter(Boolean);
  }
  return args;
}
function findManifest(start, rootArg) {
  const candidates = [];
  if (rootArg) candidates.push(path.join(path.resolve(rootArg), 'design-menu.manifest.json'));
  let dir = path.resolve(start);
  for (let i = 0; i < 9; i++) {
    candidates.push(path.join(dir, 'design-menu.manifest.json'));
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  candidates.push(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'design-menu.manifest.json'));
  for (const c of candidates) if (fs.existsSync(c)) return c;
  return null;
}
const args = parseArgs(process.argv.slice(2));
if (args.help) {
  console.log('Usage: menu-lookup.mjs "[WEB-03,LAY-02,PAL-04,TYP-02]" [--json] [--root <project>]\n       menu-lookup.mjs --list [--section web|app|layout|palette|type|reference]');
  process.exit(0);
}
const manifestPath = findManifest(process.cwd(), args.root);
if (!manifestPath) { console.error('Could not find design-menu.manifest.json. Pass --root <project>.'); process.exit(1); }
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const entries = manifest.entries || [];
const sections = manifest.sections || [];
const byId = new Map(entries.map((e) => [e.id, e]));
const sectionById = new Map(sections.map((s) => [s.id, s]));

if (args.list) {
  let list = entries;
  if (args.section) list = list.filter((e) => e.section === args.section);
  if (args.json) {
    console.log(JSON.stringify(list.map((e) => ({ id: e.id, section: e.section, name: e.name, name_zh: e.name_zh, prompt: e.prompt })), null, 2));
  } else {
    for (const s of sections) {
      const items = list.filter((e) => e.section === s.id);
      if (!items.length) continue;
      console.log(`\n${s.prefix} · ${s.label} · ${items.length}`);
      for (const e of items) console.log(`${e.id}\t${e.name_zh}\t${e.name}`);
    }
  }
  process.exit(0);
}
if (!args.ids.length) { console.error('Provide IDs (e.g. "WEB-03,LAY-02") or --list.'); process.exit(1); }
const ids = [...new Set(args.ids.map((x) => x.toUpperCase()))];
const missing = ids.filter((id) => !byId.has(id));
if (missing.length) { console.error(`Unknown menu id(s): ${missing.join(', ')}. Try --list.`); process.exit(1); }
const matches = ids.map((id) => byId.get(id));
const counts = {};
for (const e of matches) counts[e.section] = (counts[e.section] || 0) + 1;
const rules = manifest.selection_rules || {};
const warnings = [];
const primaryCount = (counts.web || 0) + (counts.app || 0);
const primaryMax = rules.primary?.max ?? 1;
if (primaryCount > primaryMax) warnings.push(`主风格最多 ${primaryMax} 张（WEB/APP 共用名额），当前 ${primaryCount} 张。`);
for (const s of sections) {
  const max = rules[s.id]?.max ?? s.limit;
  if (max && (counts[s.id] || 0) > max) warnings.push(`${s.label}最多 ${max} 张，当前 ${counts[s.id]} 张。`);
}
if (rules.total_max && matches.length > rules.total_max) warnings.push(`总条目建议不超过 ${rules.total_max}，当前 ${matches.length}。`);

if (args.json) {
  console.log(JSON.stringify({ manifest: { schema: manifest.schema, version: manifest.version }, selection: ids.join('+'), warnings, entries: matches }, null, 2));
} else {
  console.log(`设计菜单 ${manifest.schema} · v${manifest.version} · ${matches.length} 条 — 只读取以下条目，不要加载整本清单。\n`);
  for (const e of matches) {
    const sec = sectionById.get(e.section);
    console.log(`${e.id} ${e.name} / ${e.name_zh}  [${sec ? sec.label : e.section}]`);
    console.log(`  prompt: ${e.prompt}`);
    if (e.signatures?.length) console.log(`  signatures: ${e.signatures.join(' | ')}`);
    if (e.palette?.length) console.log(`  palette: ${e.palette.map((p) => `${p.role}:${p.hex}`).join(' ')}`);
    if (e.type) console.log(`  type: display=${e.type.display}; body=${e.type.body}; fallback=${e.type.fallback || ''}`);
    if (e.display) console.log(`  type: display=${e.display}; body=${e.body}; fallback=${e.fallback || ''}`);
    if (e.layout) console.log(`  layout: ${e.layout}`);
    if (e.responsive_rule) console.log(`  responsive: ${e.responsive_rule}`);
    if (e.motion) console.log(`  motion: ${e.motion}`);
    if (e.when_to_use?.length) console.log(`  use when: ${e.when_to_use.join(' | ')}`);
    if (e.avoid?.length) console.log(`  avoid: ${e.avoid.join(' | ')}`);
    if (e.source_url) console.log(`  source: ${e.source_url}`);
    if (e.source_credit) console.log(`  credit: ${e.source_credit}`);
    console.log('');
  }
  if (warnings.length) { console.log('⚠ 选择提示:'); for (const w of warnings) console.log(' -', w); }
}
