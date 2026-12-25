#!/usr/bin/env node
/**
 * build-atlas-data.mjs — validate atlas.manifest.json and emit atlas.data.js
 * so an atlas page can run from file:// without fetch.
 *
 * Usage:
 *   node build-atlas-data.mjs [--root <project>]
 *   node build-atlas-data.mjs --check [--root <project>]
 */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

function parseArgs(argv) {
  const args = { root: null, check: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--root') args.root = argv[++i];
    else if (a === '--check') args.check = true;
    else if (a === '-h' || a === '--help') args.help = true;
    else throw new Error(`Unknown argument: ${a}`);
  }
  return args;
}

function findRoot(start) {
  let dir = path.resolve(start);
  for (let i = 0; i < 12; i++) {
    if (fs.existsSync(path.join(dir, 'atlas.manifest.json'))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return null;
}

const args = parseArgs(process.argv.slice(2));
if (args.help) {
  console.log(`build-atlas-data.mjs — validate atlas.manifest.json and emit atlas.data.js

Options:
  --root <dir>    Project root containing atlas.manifest.json
  --check         Fail if atlas.data.js is stale (do not write)
  -h, --help      Show this help`);
  process.exit(0);
}

const root = args.root ? path.resolve(args.root) : findRoot(process.cwd());
if (!root) {
  console.error('✗ Could not find atlas.manifest.json. Run inside a project or pass --root <dir>.');
  process.exit(1);
}
const manifestPath = path.join(root, 'atlas.manifest.json');
const outputPath = path.join(root, 'atlas.data.js');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

const errors = [];
const ids = new Set();
const validCategories = new Set((manifest.categories || []).map((c) => c.id));
const fileCache = new Map();
const read = (file) => {
  if (!fileCache.has(file)) {
    const full = path.join(root, file);
    fileCache.set(file, fs.existsSync(full) ? fs.readFileSync(full, 'utf8') : null);
  }
  return fileCache.get(file);
};

for (const entry of manifest.entries || []) {
  if (!entry.id) { errors.push('entry missing id'); continue; }
  if (ids.has(entry.id)) errors.push(`duplicate id: ${entry.id}`);
  ids.add(entry.id);
  if (!validCategories.has(entry.category)) errors.push(`${entry.id}: invalid category ${entry.category}`);
  if (!entry.name || !entry.summary || !entry.specRef) errors.push(`${entry.id}: missing name/summary/specRef`);
  if (!Array.isArray(entry.sourceOfTruth) || !entry.sourceOfTruth.length) errors.push(`${entry.id}: missing sourceOfTruth`);
  for (const src of entry.sourceOfTruth || []) {
    const file = String(src).split('#')[0];
    if (read(file) === null) errors.push(`${entry.id}: source file missing -> ${src}`);
  }
  if (entry.galleryLink) {
    const [file, anchor] = entry.galleryLink.split('#');
    const text = read(file);
    if (text === null) errors.push(`${entry.id}: gallery file missing -> ${file}`);
    else if (anchor && !new RegExp(`id=["']${anchor.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["']`).test(text)) {
      errors.push(`${entry.id}: gallery anchor #${anchor} not found in ${file}`);
    }
  }
}

if (errors.length) {
  for (const e of errors) console.error(`✗ ${e}`);
  process.exit(1);
}

const output = `/* AUTO-GENERATED from atlas.manifest.json by build-atlas-data.mjs — do not edit by hand. */\n`
  + `window.ATLAS_MANIFEST = ${JSON.stringify(manifest, null, 2)};\n`;

if (args.check) {
  if (!fs.existsSync(outputPath)) {
    console.error('✗ atlas.data.js missing. Run build-atlas-data.mjs first.');
    process.exit(1);
  }
  if (fs.readFileSync(outputPath, 'utf8') !== output) {
    console.error('✗ atlas.data.js is out of sync with atlas.manifest.json. Run build-atlas-data.mjs.');
    process.exit(1);
  }
  console.log(`✓ atlas.manifest.json valid (${manifest.entries.length} entries); atlas.data.js in sync.`);
} else {
  fs.writeFileSync(outputPath, output);
  console.log(`✓ Wrote atlas.data.js (${manifest.entries.length} entries) after validating ${manifest.categories.length} categories.`);
}
