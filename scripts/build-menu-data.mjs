#!/usr/bin/env node
/**
 * build-menu-data.mjs — validate design-menu.manifest.json and emit
 * design-menu.data.js (window.DESIGN_MENU = {...}) for offline file:// use.
 *
 * Usage:
 *   node scripts/build-menu-data.mjs [--root <project>] [--out <file>] [--check]
 */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

function parseArgs(argv) {
  const args = { root: process.cwd(), out: null, check: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--root') args.root = path.resolve(argv[++i]);
    else if (argv[i] === '--out') args.out = path.resolve(argv[++i]);
    else if (argv[i] === '--check') args.check = true;
  }
  return args;
}
const args = parseArgs(process.argv.slice(2));
const ROOT = args.root;
const MANIFEST = path.join(ROOT, 'design-menu.manifest.json');
const OUTPUT = args.out || path.join(ROOT, 'design-menu.data.js');

const validSections = new Set(['web', 'app', 'layout', 'palette', 'type', 'reference']);
const prefixes = { web: 'WEB', app: 'APP', layout: 'LAY', palette: 'PAL', type: 'TYP', reference: 'REF' };
const imageMap = {
  web: {
    cover: ['assets/menu/covers/{id}.jpg', 'assets/menu/covers/{id}.jpeg', 'assets/menu/covers/{id}.png'],
    mobile: ['assets/menu/mobile/{id}.jpg', 'assets/menu/mobile/{id}.jpeg', 'assets/menu/mobile/{id}.png'],
    strip: ['assets/menu/strips/{id}.svg', 'assets/menu/strips/{id}.png'],
  },
  app: {
    cover: ['assets/menu/covers/{id}.jpg', 'assets/menu/covers/{id}.jpeg', 'assets/menu/covers/{id}.png'],
    mobile: ['assets/menu/mobile/{id}.jpg', 'assets/menu/mobile/{id}.jpeg', 'assets/menu/mobile/{id}.png'],
    strip: ['assets/menu/strips/{id}.svg', 'assets/menu/strips/{id}.png'],
  },
  layout: { cover: ['assets/menu/layouts/{id}.png', 'assets/menu/layouts/{id}.svg', 'assets/menu/layouts/{id}.jpg'] },
  palette: { cover: ['assets/menu/palettes/{id}.png', 'assets/menu/palettes/{id}.svg', 'assets/menu/palettes/{id}.jpg'] },
  type: { cover: ['assets/menu/types/{id}.png', 'assets/menu/types/{id}.svg', 'assets/menu/types/{id}.jpg'] },
  reference: { cover: ['assets/menu/refs/{id}.png', 'assets/menu/refs/{id}.svg', 'assets/menu/refs/{id}.jpg'] }
};
const errors = [];
const warnings = [];
const ids = new Set();

function fail(msg) { errors.push(msg); }
function warn(msg) { warnings.push(msg); }
function exists(p) { return fs.existsSync(p); }
function addImage(entry, kind, rel) {
  const abs = path.join(ROOT, rel);
  if (!exists(abs)) return null;
  return rel;
}

if (!exists(MANIFEST)) {
  console.error('✗ design-menu.manifest.json not found at', MANIFEST);
  process.exit(1);
}
const manifest = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
if (manifest.schema !== 'design-menu/1') fail('schema must be "design-menu/1"');
if (!Array.isArray(manifest.sections) || !manifest.sections.length) fail('sections missing');
if (!Array.isArray(manifest.entries) || !manifest.entries.length) fail('entries missing');
if (!manifest.selection_rules) fail('selection_rules missing');

const sectionIds = new Set((manifest.sections || []).map((s) => s.id));
for (const s of manifest.sections || []) {
  if (!validSections.has(s.id)) fail(`unknown section: ${s.id}`);
  if (!s.label || !s.prefix) fail(`section ${s.id} needs label and prefix`);
  if (s.prefix !== prefixes[s.id]) fail(`section ${s.id} prefix should be ${prefixes[s.id]}`);
  if (typeof s.limit !== 'number') fail(`section ${s.id} needs numeric limit`);
}
const sectionCount = {};
for (const entry of manifest.entries || []) {
  if (!entry.id) { fail('entry with missing id'); continue; }
  if (ids.has(entry.id)) fail(`duplicate id: ${entry.id}`);
  ids.add(entry.id);
  if (!validSections.has(entry.section)) fail(`${entry.id}: invalid section ${entry.section}`);
  if (!(manifest.sections || []).some((s) => s.id === entry.section)) fail(`${entry.id}: section ${entry.section} not declared`);
  if (!entry.id.startsWith(prefixes[entry.section] + '-')) fail(`${entry.id}: id prefix does not match section ${entry.section}`);
  for (const key of ['name', 'name_zh', 'summary', 'prompt']) {
    if (!entry[key] || typeof entry[key] !== 'string') fail(`${entry.id}: missing ${key}`);
  }
  for (const key of ['signatures', 'keywords', 'when_to_use', 'avoid']) {
    if (!Array.isArray(entry[key]) || !entry[key].length) fail(`${entry.id}: ${key} should be a non-empty array`);
  }
  if (!entry.source_credit) fail(`${entry.id}: missing source_credit`);
  if (!entry.confidence) fail(`${entry.id}: missing confidence`);
  sectionCount[entry.section] = (sectionCount[entry.section] || 0) + 1;
}
for (const s of manifest.sections || []) {
  if (sectionCount[s.id] !== s.count && s.count !== undefined) fail(`section ${s.id}: count ${s.count} but ${sectionCount[s.id]} entries`);
}

const data = JSON.parse(JSON.stringify(manifest));
data.sections = data.sections.map((s) => ({ ...s, count: sectionCount[s.id] || 0 }));
data.images_checked_at = manifest.generated_at || "unknown";
for (const entry of data.entries) {
  const map = imageMap[entry.section] || {};
  const images = {};
  for (const [kind, templates] of Object.entries(map)) {
    const candidates = Array.isArray(templates) ? templates : [templates];
    let found = null;
    for (const tpl of candidates) {
      const rel = tpl.replace('{id}', entry.id);
      found = addImage(entry, kind, rel);
      if (found) break;
    }
    if (found) images[kind] = found;
  }
  entry.images = images;
  if (!images.cover) warn(`${entry.id}: cover image missing (page will show a placeholder)`);
  if (entry.section === 'web' || entry.section === 'app') {
    if (!images.strip) warn(`${entry.id}: palette strip missing`);
  }
}

if (errors.length) {
  for (const e of errors) console.error('✗', e);
  process.exit(1);
}
const header = '/* AUTO-GENERATED from design-menu.manifest.json by scripts/build-menu-data.mjs — do not edit by hand. */\n';
const body = `window.DESIGN_MENU = ${JSON.stringify(data, null, 2)};\n`;
const output = header + body;
if (args.check) {
  if (!exists(OUTPUT) || fs.readFileSync(OUTPUT, 'utf8') !== output) {
    console.error('✗ design-menu.data.js is out of sync. Run node scripts/build-menu-data.mjs');
    process.exit(1);
  }
  console.log(`✓ design-menu.manifest.json valid (${data.entries.length} entries); design-menu.data.js in sync.`);
} else {
  fs.writeFileSync(OUTPUT, output);
  console.log(`✓ design-menu.data.js written (${data.entries.length} entries, ${data.sections.length} sections).`);
}
for (const w of warnings) console.warn('!', w);
