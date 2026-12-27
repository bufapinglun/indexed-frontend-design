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
const projectRoot = path.dirname(componentsPath);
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
    // Flush before process.exit: stdout is async when piped (e.g. `| jq`).
    await new Promise((resolve) => process.stdout.write(JSON.stringify({ schema: system.schema, version: system.version, families }, null, 2) + '\n', resolve));
  } else {
    console.log(`组件系统 ${system.schema} · v${system.version} · ${families.length} 个族 / ${families.reduce((n, f) => n + f.variants.length, 0)} 个款式\n`);
    for (const f of families) {
      console.log(`${f.atlas_id} · ${f.name_zh} / ${f.name}  [${f.id}]`);
      console.log(`  ${f.summary}`);
      console.log(`  款式: ${f.variants.map((v) => `${v.id}=${v.label}`).join(' · ')}  (默认 ${f.default_variant})`);
      if (f.refs?.length) console.log(`  参考实现: ${f.refs.map((r) => `${r.name} ${r.url}`).join(' · ')}`);
    }
    await new Promise((resolve) => process.stdout.write('', resolve));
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

/* ── implementation-priority evidence ──────────────────────────────────
 * Three steps, in order: 1 project implementation (inline here), 2 the
 * upstream registered in components.manifest.json (never assumed installed),
 * 3 the optional public reference. Symbols/selectors are checked against the
 * files next to this components JSON so an outdated claim is visible. */
const implementationCache = new Map();

function projectFileText(rel) {
  try { return fs.readFileSync(path.join(projectRoot, rel), 'utf8'); } catch { return null; }
}

function selectorInText(text, selector) {
  if (!text) return false;
  if (text.includes(selector)) return true;
  // Template code often carries the bare attribute (data-x="…") without the
  // bracketed lookup form, or reads it via dataset.
  const attr = /^\[([A-Za-z0-9_-]+)(?:[~|^$*]?=[^\]]*)?\]$/.exec(selector);
  if (!attr) return false;
  return new RegExp('(?:^|[^A-Za-z0-9_-])' + attr[1] + '(?:=|\\s|>|["\'`])').test(text);
}

function verifyProjectEntry(entry) {
  const text = entry.file ? projectFileText(entry.file) : null;
  return {
    file: entry.file || null,
    exists: text != null,
    symbolsMissing: (entry.symbols || []).filter((s) => !text || !text.includes(s)),
    selectorsMissing: (entry.selectors || []).filter((s) => !selectorInText(text, s)),
  };
}

function verifyDependency(dep, projectEntries) {
  const names = Array.isArray(dep.npm) ? dep.npm : [];
  let pkg = null;
  try { pkg = JSON.parse(fs.readFileSync(path.join(projectRoot, 'package.json'), 'utf8')); } catch { pkg = null; }
  const declared = [];
  if (pkg) {
    for (const block of [pkg.dependencies, pkg.devDependencies, pkg.peerDependencies, pkg.optionalDependencies]) {
      if (!block || typeof block !== 'object') continue;
      for (const n of names) if (Object.prototype.hasOwnProperty.call(block, n) && !declared.includes(n)) declared.push(n);
    }
  }
  const inNodeModules = names.filter((n) => fs.existsSync(path.join(projectRoot, 'node_modules', ...n.split('/'))));
  const imported = [];
  const files = Array.from(new Set((projectEntries || []).map((entry) => entry.file).filter(Boolean)));
  for (const file of files) {
    const text = projectFileText(file);
    if (!text) continue;
    for (const n of names) {
      const escaped = n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (new RegExp('(?:from\\s*|import\\s*\\(|require\\s*\\()\\s*[\'"]' + escaped + '[\'"]').test(text)) imported.push(file + ' ← ' + n);
    }
  }
  let state = 'reference-only';
  if (inNodeModules.length && declared.length) state = 'node-modules-declared';
  else if (inNodeModules.length) state = 'node-modules-only';
  else if (declared.length) state = 'declared-not-installed';
  const label = state === 'reference-only'
    ? '参考 / 未安装'
    : state === 'node-modules-declared'
      ? '检测到 package.json + node_modules（是否实际使用待确认）'
      : state === 'node-modules-only'
        ? 'node_modules 有目录但未声明（待确认）'
        : 'package.json 已声明但 node_modules 缺失（未安装）';
  return { state, label, packageJson: !!pkg, declared, inNodeModules, imported };
}

function implementationReport(family) {
  if (implementationCache.has(family.id)) return implementationCache.get(family.id);
  if (!family.implementationPriority) {
    implementationCache.set(family.id, null);
    return null;
  }
  const meta = family.implementationPriority;
  const project = (meta.project || []).map(verifyProjectEntry);
  const dependency = meta.adaptedDependency
    ? verifyDependency(meta.adaptedDependency, meta.project || [])
    : null;
  const report = { check: { project, dependency } };
  implementationCache.set(family.id, report);
  return report;
}

function entryCheckText(entry, check) {
  if (!check.exists) return '文件缺失（metadata 描述基准仓库 v3.8.0）';
  const bits = ['文件 ✓'];
  const symbols = entry.symbols || [];
  const selectors = entry.selectors || [];
  if (symbols.length) {
    bits.push(`符号 ${symbols.length - check.symbolsMissing.length}/${symbols.length}${check.symbolsMissing.length ? '（缺 ' + check.symbolsMissing.join(', ') + '）' : ' ✓'}`);
  }
  if (selectors.length && !symbols.length) {
    bits.push(`选择器 ${selectors.length - check.selectorsMissing.length}/${selectors.length}${check.selectorsMissing.length ? '（缺 ' + check.selectorsMissing.join(', ') + '）' : ' ✓'}`);
  }
  return bits.join(' · ');
}

function dependencyCheckText(check) {
  if (!check) return '';
  return [
    `package.json ${check.packageJson ? '有' : '无'}`,
    `声明 ${check.declared.length ? check.declared.join(', ') : '无'}`,
    `node_modules ${check.inNodeModules.length ? check.inNodeModules.join(', ') : '无'}`,
    `import ${check.imported.length ? check.imported.join('; ') : '无'}`,
  ].join(' · ');
}

function printImplementation(family, report) {
  const meta = family.implementationPriority;
  const contract = family.interactionContract || null;
  const check = report.check;
  console.log('  实现优先级（1→2→3；只有 1 是现有实现，2/3 未安装）:');
  (meta.project || []).forEach((entry, index) => {
    const part = (meta.project || []).length > 1 ? ` [${index + 1}/${meta.project.length}]` : '';
    console.log(`  1) 本项目实现${part} · ${entry.file || '?'} → ${entry.entry || entry.name || ''}`);
    if (entry.variantSymbols) {
      console.log(`     变体: ${Object.entries(entry.variantSymbols).map(([id, symbol]) => `${id}→${symbol}`).join(' · ')}`);
    }
    if (entry.surface) {
      console.log(`     实际导入路径/现状: 无 import 路径（内联）；${entry.surface}`);
      console.log(`     状态: ${entry.status || ''}`);
    } else {
      console.log(`     实际导入路径/现状: 无 import 路径（图鉴演示）；${entry.status || ''}`);
    }
    if (entry.wiredIn) console.log(`     接线: ${entry.wiredIn}`);
    console.log(`     校验: ${entryCheckText(entry, check.project[index] || { exists: false, symbolsMissing: [], selectorsMissing: [] })}`);
  });
  const dep = meta.adaptedDependency;
  if (dep) {
    const depCheck = check.dependency;
    const runtimeLabel = depCheck && depCheck.state !== 'reference-only' ? depCheck.label : (dep.status || '参考 / 未安装');
    console.log(`  2) 项目适配依赖: ${dep.name} — ${runtimeLabel}`);
    console.log(`     来源: ${dep.from} · npm ${dep.npm.join(', ')}${dep.versionSeen ? ' · 记录版本 ' + dep.versionSeen : ''}${dep.license ? ' · ' + dep.license : ''}`);
    if (depCheck) console.log(`     运行时检查: ${dependencyCheckText(depCheck)}`);
    if (dep.evidence) console.log(`     证据: ${dep.evidence}`);
    if (dep.install) console.log(`     可选安装（当前未安装，仅换库时）: ${dep.install}`);
  }
  for (const ref of meta.upstream || []) {
    console.log(`  3) 可选上游参考（未安装）: ${ref.name} — ${ref.url} — ${ref.note || ''}`);
  }
  if (contract) {
    console.log('  必要参数:');
    for (const input of contract.inputs || []) {
      const type = input.type ? ` [${input.type}]` : '';
      const values = input.values ? ` (${input.values.join('|')})` : '';
      console.log(`    · ${input.name}${input.required ? '' : '（可选）'}${type}${values}: ${input.note || ''}`);
    }
    if (contract.current) {
      const stateText = String(contract.current.state || '').replace(/[。；;\s]+$/, '');
      console.log(`  状态/回调: ${stateText}；读 ${contract.current.domRead || ''}；onChange ${contract.current.onChange === null ? '无' : '有'}。${contract.current.note || ''}`);
    }
    if (contract.implemented && contract.implemented.length) {
      console.log(`  已实现: ${contract.implemented.length} 项详见 --json → interactionContract.implemented。`);
    }
    if (contract.missing && contract.missing.length) {
      console.log('  缺少的交互（需补）:');
      for (const item of contract.missing) console.log(`    - ${item}`);
    }
    if (contract.acceptance && contract.acceptance.length) {
      console.log('  验收动作:');
      for (const item of contract.acceptance) console.log(`    - ${item}`);
    }
  }
}

if (args.json) {
  console.log(JSON.stringify({
    schema: system.schema,
    version: system.version,
    picks: results.map(({ family, variant }) => {
      const report = implementationReport(family);
      const pick = {
        id: family.id,
        atlas_id: family.atlas_id,
        name: family.name,
        name_zh: family.name_zh,
        group: family.group,
        summary: family.summary,
        default_variant: family.default_variant,
        variant,
        variants: family.variants,
        // Family-level axis metadata is what variantClassList(family, id) needs
        // (class_map, defaults). Variant.axes alone is not enough to reconstruct
        // the class names of an axis-based variant.
        axes: family.axes || null,
        refs: family.refs || [],
        used_by: recipeIds.get(family.id),
      };
      if (report) {
        pick.implementationPriority = family.implementationPriority;
        pick.interactionContract = family.interactionContract;
        pick.implementationCheck = report.check;
      }
      return pick;
    }),
  }, null, 2));
} else {
  console.log(`组件系统 ${system.schema} · v${system.version} · ${results.length} 个款式 — 只读取以下款式。\n`);
  const shownImplementation = new Set();
  for (const { family, variant } of results) {
    const used = recipeIds.get(family.id) || [];
    console.log(`${family.atlas_id} · ${family.name} · ${family.name_zh}  [${family.id}]`);
    console.log(`  组: ${family.group}`);
    console.log(`  选款: ${variant.id} · ${variant.label}${variant.id === family.default_variant ? '（默认）' : ''}`);
    console.log(`  配方: ${variant.hint}`);
    console.log(`  组件摘要: ${family.summary}`);
    const report = implementationReport(family);
    if (report) {
      if (shownImplementation.has(family.id)) console.log('  实现优先级: 同族同款，已在本族第一项给出（见上）。');
      else { printImplementation(family, report); shownImplementation.add(family.id); }
    } else {
      for (const ref of family.refs || []) console.log(`  参考实现: ${ref.name} — ${ref.note} (${ref.url})`);
    }
    console.log(`  同族变体: ${family.variants.map((v) => `${v.id}=${v.label}${v.id === variant.id ? '*' : ''}`).join(' · ')}`);
    console.log(`  用在 ${used.length} 张卡的组件选配中${used.length ? '：' + used.slice(0, 8).join(', ') + (used.length > 8 ? ' …' : '') : ''}`);
    console.log('');
  }
  console.log('边界：款式 hint 只描述这个组件本身；配色、字体与圆角仍取对应设计卡的 palette / type。不要新增未点菜的组件。');
}
