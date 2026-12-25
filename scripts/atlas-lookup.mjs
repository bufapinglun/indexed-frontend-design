#!/usr/bin/env node
/**
 * atlas-lookup.mjs — token-saving lookup into atlas.manifest.json.
 * Resolve a name / ID / alias to exact source files, spec section and demo anchor.
 * Open ONLY the matched files instead of reading the whole atlas or all references.
 *
 * Usage:
 *   node atlas-lookup.mjs "MO-08"
 *   node atlas-lookup.mjs "Toast Slide"
 *   node atlas-lookup.mjs UiCalendar --json
 *   node atlas-lookup.mjs --category motion --list
 *   node atlas-lookup.mjs --list
 */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

function parseArgs(argv) {
  const args = { query: '', category: null, list: false, json: false, root: null, limit: 8 };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--category') args.category = argv[++i];
    else if (a === '--list') args.list = true;
    else if (a === '--json') args.json = true;
    else if (a === '--root') args.root = argv[++i];
    else if (a === '--limit') args.limit = Number(argv[++i]) || 8;
    else if (a === '-h' || a === '--help') { args.help = true; }
    else if (!args.query) args.query = a;
  }
  return args;
}

function findRoot(start) {
  let dir = path.resolve(start);
  for (let i = 0; i < 10; i++) {
    if (fs.existsSync(path.join(dir, 'atlas.manifest.json'))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return null;
}

const args = parseArgs(process.argv.slice(2));
if (args.help) {
  console.log(`atlas-lookup.mjs — look up design/motion/component names by ID or alias

Usage:
  node atlas-lookup.mjs <id|name|alias> [--category <style|motion|component|layout>] [--json] [--limit N]
  node atlas-lookup.mjs --list [--category <category>]
  node atlas-lookup.mjs --root <project>

Output is compact and lists only the matched entry's sourceOfTruth, specRef, codeRefs and demo anchor.`);
  process.exit(0);
}

const root = args.root ? path.resolve(args.root) : findRoot(process.cwd());
if (!root) { console.error('Could not find atlas.manifest.json. Pass --root <project>.'); process.exit(1); }
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'atlas.manifest.json'), 'utf8'));
let entries = manifest.entries || [];
if (args.category) entries = entries.filter((e) => e.category === args.category);

if (args.list) {
  if (args.json) console.log(JSON.stringify(entries.map((e) => ({ id: e.id, name: e.name, zhName: e.zhName, category: e.category })), null, 2));
  else entries.forEach((e) => console.log(`${e.id}\t${e.name}\t${e.zhName}`));
  process.exit(0);
}

if (!args.query) { console.error('Provide a query (ID, name or alias) or --list.'); process.exit(1); }
const q = args.query.trim().toLowerCase();
const exact = entries.filter((e) => {
  const fields = [e.id, e.name, e.zhName, e.prompt, ...(e.aliases || []), ...(e.keywords || [])].filter(Boolean).map((x) => String(x).toLowerCase());
  return fields.includes(q);
});
const partial = entries.filter((e) => !exact.includes(e) && [e.id, e.name, e.zhName, ...(e.aliases || []), e.summary, e.whenToUse].filter(Boolean).join(' ').toLowerCase().includes(q));
const matches = [...exact, ...partial].slice(0, args.limit);

if (!matches.length) {
  console.error(`No atlas entry matched "${args.query}". Try: node atlas-lookup.mjs --list`);
  process.exit(1);
}

if (args.json) {
  console.log(JSON.stringify(matches, null, 2));
} else {
  console.log(`${matches.length} match(es) — open only the referenced files below:\n`);
  for (const e of matches) {
    console.log(`${e.prompt || e.id + ' ' + e.name}  [${e.category}]`);
    console.log(`  ${e.summary}`);
    console.log(`  source: ${(e.sourceOfTruth || []).join(', ')}`);
    console.log(`  spec:   ${e.specRef}`);
    console.log(`  code:   ${(e.codeRefs || []).join(' | ')}`);
    console.log(`  demo:   ${e.demoAnchor}${e.galleryLink ? '  ·  ' + e.galleryLink : ''}`);
    console.log('');
  }
  if (exact.length + partial.length > matches.length) console.log(`… ${exact.length + partial.length - matches.length} more; narrow query or use --limit.`);
}
