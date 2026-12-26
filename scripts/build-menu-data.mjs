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
const COMPONENTS = path.join(ROOT, 'design-menu.components.json');
const ATLAS = path.join(ROOT, 'atlas.manifest.json');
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

let motionPresets = [];
if (exists(ATLAS)) {
  try {
    const atlas = JSON.parse(fs.readFileSync(ATLAS, 'utf8'));
    motionPresets = (atlas.entries || [])
      .filter((entry) => entry.category === 'motion')
      .map((entry) => ({ id: entry.id, name: entry.name, motionClass: entry.motionClass || '', timing: entry.timing || '', summary: entry.summary || '', appearance: entry.appearance || '', whenToUse: entry.whenToUse || '' }));
  } catch (err) {
    warn(`atlas.manifest.json could not be read: ${err.message}`);
  }
}
if (!motionPresets.length) {
  // The downloadable skill ships only the starter atlas. Keep the menu's
  // 17-motion vocabulary with the menu data so it can be rebuilt standalone.
  const fallback = path.join(ROOT, 'design-menu.motion-presets.json');
  if (exists(fallback)) {
    try {
      const pack = JSON.parse(fs.readFileSync(fallback, 'utf8'));
      if (Array.isArray(pack.presets)) motionPresets = pack.presets;
    } catch (err) {
      warn(`design-menu.motion-presets.json could not be read: ${err.message}`);
    }
  } else if (!exists(ATLAS)) {
    warn('atlas.manifest.json missing: motion preview metadata unavailable');
  }
}
const motionPresetIds = new Set(motionPresets.map((m) => m.id));

let components = null;
if (!exists(COMPONENTS)) {
  fail('design-menu.components.json is missing');
} else {
  components = JSON.parse(fs.readFileSync(COMPONENTS, 'utf8'));
  if (!components || components.schema !== 'design-menu-components/1') fail('component system schema must be "design-menu-components/1"');
  if (!Array.isArray(components.families) || !components.families.length) fail('component families missing');
  if (components.version && components.version !== manifest.version) fail(`component version ${components.version} does not match manifest version ${manifest.version}`);
  const familyIds = new Set();
  let variantTotal = 0;
  for (const family of components.families || []) {
    if (!family.id || familyIds.has(family.id)) fail(`component family id missing or duplicate: ${family.id || '(empty)'}`);
    if (!/^[a-z0-9-]+$/.test(family.id)) fail(`component family id must be a slug: ${family.id}`);
    familyIds.add(family.id);
    for (const key of ['atlas_id', 'name', 'name_zh', 'group', 'summary', 'default_variant']) {
      if (!family[key] || typeof family[key] !== 'string') fail(`component family ${family.id}: missing ${key}`);
    }
    if (!Array.isArray(family.variants) || family.variants.length < 2) fail(`component family ${family.id}: needs at least 2 variants`);
    const variantIds = new Set();
    for (const variant of family.variants || []) {
      if (!variant.id || variantIds.has(variant.id)) fail(`component family ${family.id}: variant id missing or duplicate`);
      if (!/^[a-z0-9-]+$/.test(variant.id)) fail(`component family ${family.id}: variant id must be a slug: ${variant.id}`);
      variantIds.add(variant.id);
      variantTotal += 1;
      if (!variant.label || !variant.hint) fail(`component family ${family.id}/${variant.id}: missing label or hint`);
    }
    if (!variantIds.has(family.default_variant)) fail(`component family ${family.id}: default_variant ${family.default_variant} not found`);
    for (const key of ['notes', 'design', 'motions']) {
      if (family[key] === undefined) fail(`component family ${family.id}: missing v2 ${key}`);
    }
    if (family.refs !== undefined) {
      if (!Array.isArray(family.refs)) fail(`component family ${family.id}: refs must be an array`);
      for (const ref of family.refs || []) {
        if (!ref.name || !ref.url || !ref.note) fail(`component family ${family.id}: ref needs name, url and note`);
        if (ref.url && !/^https:\/\//.test(ref.url)) fail(`component family ${family.id}: ref url must be https`);
      }
    }
    if (family.notes !== undefined) {
      for (const key of ['do', 'avoid', 'a11y']) {
        if (!Array.isArray(family.notes?.[key]) || !family.notes[key].length) fail(`component family ${family.id}: notes.${key} must be a non-empty array`);
      }
    }
    if (family.design !== undefined) {
      if (!Array.isArray(family.design.colors) || !family.design.colors.length) fail(`component family ${family.id}: design.colors missing`);
      for (const key of ['type', 'radius', 'density']) {
        if (!family.design[key] || typeof family.design[key] !== 'string') fail(`component family ${family.id}: design.${key} missing`);
      }
    }
    if (family.motions !== undefined) {
      if (!Array.isArray(family.motions)) fail(`component family ${family.id}: motions must be an array`);
      for (const motion of family.motions || []) {
        if (!motion.preset || !motionPresetIds.has(motion.preset)) fail(`component family ${family.id}: unknown motion preset ${motion.preset || '(empty)'}`);
        if (!motion.trigger) fail(`component family ${family.id}: motion trigger missing`);
      }
    }
  }
  if (components.motion_refs !== undefined) {
    if (!Array.isArray(components.motion_refs)) fail('motion_refs must be an array');
    const motionIds = new Set();
    for (const ref of components.motion_refs || []) {
      if (!ref.id || motionIds.has(ref.id)) fail(`motion ref id missing or duplicate: ${ref.id || '(empty)'}`);
      motionIds.add(ref.id);
      for (const key of ['name', 'name_zh', 'url', 'platform', 'note']) {
        if (!ref[key] || typeof ref[key] !== 'string') fail(`motion ref ${ref.id}: missing ${key}`);
      }
      if (ref.url && !/^https:\/\//.test(ref.url)) fail(`motion ref ${ref.id}: url must be https`);
    }
  }
  if (variantTotal !== 100) fail(`v2 component vocabulary should have 100 variants, found ${variantTotal}`);
}
const familyIdSet = new Set((components?.families || []).map((f) => f.id));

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

const recipeSet = components?.recipes || {};
for (const id of Object.keys(recipeSet)) {
  if (!ids.has(id)) fail(`component recipe: unknown Design Menu id ${id}`);
}
for (const entry of manifest.entries || []) {
  const recipe = recipeSet[entry.id];
  if (!recipe) { fail(`${entry.id}: component recipe missing`); continue; }
  if (!Array.isArray(recipe.components) || recipe.components.length < 4 || recipe.components.length > 6) {
    fail(`${entry.id}: component recipe needs 4–6 component ids`);
    continue;
  }
  if (new Set(recipe.components).size !== recipe.components.length) fail(`${entry.id}: duplicate components in recipe`);
  if (!recipe.components.includes('button')) fail(`${entry.id}: component recipe must include button`);
  for (const slug of recipe.components) {
    if (!familyIdSet.has(slug)) fail(`${entry.id}: unknown component "${slug}"`);
  }
  if (!recipe.note || typeof recipe.note !== 'string') fail(`${entry.id}: component_note missing`);
}

const data = JSON.parse(JSON.stringify(manifest));
data.sections = data.sections.map((s) => ({ ...s, count: sectionCount[s.id] || 0 }));
data.images_checked_at = manifest.generated_at || "unknown";
data.motion_presets = motionPresets;
data.component_system = components;
for (const entry of data.entries) {
  const recipe = recipeSet[entry.id];
  if (recipe) {
    entry.components = recipe.components;
    entry.component_note = recipe.note;
    for (const key of ['scene', 'slots', 'defaults']) {
      if (recipe[key] !== undefined) entry[key] = recipe[key];
    }
  }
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
