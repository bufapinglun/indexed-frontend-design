const assert = require('assert');
const fs = require('fs');
const path = require('path');
const D = require('./design-menu-dm2.js');
const root = path.resolve(__dirname, '..');
const menu = D.loadDataFromDisk(root);
const opts = { menu };
const studioSource = fs.readFileSync(path.join(root, 'design-studio.js'), 'utf8');
// Slice a top-level studio function so the rendererRef test can prove the
// reported symbol really builds the slot literal (not just that a name exists).
function studioFunctionSource(name) {
  const marker = '\n  function ' + name + '(';
  const start = studioSource.indexOf(marker);
  assert.ok(start >= 0, 'design-studio.js has function ' + name);
  const rest = studioSource.slice(start + 1);
  const next = /\n  function [A-Za-z0-9_$]+\(/.exec(rest);
  return next ? rest.slice(0, next.index) : rest;
}
let passed = 0;
function check(name, fn) { fn(); passed++; console.log('ok', name); }
function ok(code) { return D.resolveDM2(code, opts); }
function badCode(code) { const r = ok(code); assert.equal(r.ok, false, code); assert.ok(r.errors && r.errors.length, 'errors for ' + code); assert.ok(r.fallbackDM1.includes('DM1'), 'fallback'); return r; }
const example = 'DM2 v=2.0.0 base=WEB-01 layout=LAY-03 set=hero.buy@CP-12:outline density=compact';

check('parse + resolve proposed example', () => {
  const r = ok(example);
  assert.equal(r.ok, true);
  assert.equal(r.protocolVersion, '2.0.0');
  assert.equal(r.normalized.base, 'WEB-01');
  assert.deepEqual(r.normalized.layouts, ['LAY-03']);
  assert.equal(r.changedSlots.length, 1);
  assert.equal(r.changedSlots[0].slot, 'hero.buy');
  assert.equal(r.changedSlots[0].value, 'outline');
  assert.equal(r.slots.find((s) => s.slot === 'hero.price').value, 'single');
  assert.equal(r.slots.find((s) => s.slot === 'footer.buy').value, 'outline');
  assert.equal(r.slots.find((s) => s.slot === 'hero.buy').default, 'pill');
});
check('default resolve includes composition, tokens, constraints, refs, no explain', () => {
  const r = ok(example);
  assert.ok(Array.isArray(r.composition) && r.composition.some((x) => x.id === 'WEB-01'));
  assert.equal(r.tokenMap.colors['--dmp-accent'], '#0071E3');
  assert.ok(r.constraints.length > 0);
  assert.ok(r.constraints.some((c) => c.includes('prefers-reduced-motion')));
  assert.equal(r.codeRefs.length, r.slots.length);
  assert.equal(r.codeRefs.find((c) => c.slot === 'hero.buy').family, 'button');
  assert.ok(r.codeRefs.find((c) => c.slot === 'hero.buy').renderer.selector.includes('data-dmp-slot'));
  assert.equal(r.explain, undefined);
  assert.deepEqual(r.conflicts, []);
});
check('--explain adds sources/alternatives/raw measures', () => {
  const r = D.resolveDM2(example, { ...opts, explain: true });
  assert.ok(r.explain.sources.length > 0);
  assert.ok(r.explain.alternatives.length > 0);
  assert.ok(r.explain.rawMeasures[0].note.includes('never write'));
  assert.ok(r.explain.nonDefaultFields.slots === 1);
});
check('final scene uses only its real slots (WEB-01 + LAY-02 = split stage)', () => {
  const split = ok('DM2 v=2.0.0 base=WEB-01 layout=LAY-02 set=split.buy@CP-12:outline');
  assert.equal(split.ok, true);
  assert.deepEqual(split.slots.map((s) => s.slot), ['split.buy']);
  assert.equal(split.changedSlots[0].value, 'outline');
  const wrongStage = badCode('DM2 v=2.0.0 base=WEB-01 layout=LAY-02 set=hero.buy@CP-12:outline');
  assert.equal(wrongStage.errors[0].field, 'set[0].slot');
  assert.ok(wrongStage.errors[0].message.includes('does not exist'));
  assert.deepEqual(D.listSlots('WEB-01', ['LAY-02'], opts).map((s) => s.id), ['split.buy']);
});
check('canonical ids accept lookup-style uppercase while still rejecting unknown ids', () => {
  const r = ok('DM2 v=2.0.0 base=web-01 layout=lay-03 set=HERO.BUY@cp-12:OUTLINE');
  assert.equal(r.ok, true);
  assert.equal(r.normalized.base, 'WEB-01');
  assert.equal(r.normalized.layouts[0], 'LAY-03');
  assert.equal(r.changedSlots[0].value, 'outline');
  assert.equal(ok('DM2 v=2.0.0 base=web-99').ok, false);
});
check('CP-12 axis combo accepted and legacy ids map to the same axis tuples', () => {
  const combo = ok('DM2 v=2.0.0 base=WEB-01 set=hero.buy@CP-12:outline+pill+block');
  assert.equal(combo.ok, true);
  assert.equal(combo.changedSlots[0].value, 'outline+pill+block');
  const f = menu.component_system.families.find((x) => x.id === 'button');
  assert.deepEqual(D.axisValuesFromId(f, 'pill'), { appearance: 'solid', shape: 'pill', width: 'auto', state: 'idle' });
  assert.equal(D.composeAxisId(f, { appearance: 'outline', shape: 'pill', width: 'block', state: 'idle' }), 'outline+pill+block');
  assert.equal(D.variantMeta(f, 'outline+pill+block').label, '描边 · 胶囊 · 通栏');
  assert.ok(D.variantClassList(f, 'outline+pill+block').includes('dmp-actions--pill'));
  assert.equal(D.variantMeta(f, 'bogus+pill'), null);
  assert.equal(ok('DM2 v=2.0.0 base=WEB-01 set=hero.buy@CP-12:outline+pill+bogus').ok, false);
});
check('CP-04 meaning-first compatibility accepts valid combos, hot-aliases and rejects amount+ring', () => {
  const count = ok('DM2 v=2.0.0 base=WEB-01 set=hero.price@CP-04:count+single');
  assert.equal(count.ok, true); assert.equal(count.changedSlots[0].value, 'count');
  assert.equal(ok('DM2 v=2.0.0 base=WEB-01 set=hero.price@CP-04:count+trio').changedSlots[0].value, 'trio');
  assert.equal(ok('DM2 v=2.0.0 base=WEB-01 set=hero.price@CP-04:ratio+ring').changedSlots[0].value, 'ring');
  const bad = badCode('DM2 v=2.0.0 base=WEB-01 set=hero.price@CP-04:amount+ring');
  assert.equal(bad.errors[0].field, 'set[0].variant');
  const n = menu.component_system.families.find((x) => x.id === 'number');
  assert.equal(D.variantMeta(n, 'count').label, '计数 · 单值');
  assert.equal(D.variantMeta(n, 'amount+ring'), null);
  assert.equal(D.variantMeta(n, 'ratio').hint.includes('总量 100%'), true);
});
check('CP-14 field and CP-06 sortable axes validate and canonicalise legacy tuples', () => {
  const f = menu.component_system.families.find((x) => x.id === 'field');
  const s = menu.component_system.families.find((x) => x.id === 'sortable');
  assert.equal(D.variantMeta(f, 'boxed').axes.state, 'empty');
  assert.equal(D.variantMeta(f, 'underline+typing').label, '下划线 · 输入中');
  assert.equal(D.variantMeta(s, 'cardlist').axes.completion, 'on');
  assert.equal(D.variantMeta(s, 'number+card').axes.move, 'number');
  assert.equal(D.variantMeta(s, 'number+card+off').axes.completion, 'off');
  assert.equal(ok('DM2 v=2.0.0 base=APP-01 set=today.add@CP-14:underline+typing').ok, true);
  assert.equal(ok('DM2 v=2.0.0 base=APP-01 set=today.list@CP-06:number+card').ok, true);
  assert.equal(ok('DM2 v=2.0.0 base=APP-01 set=today.list@CP-06:grip+card').changedSlots[0].value, 'cardlist');
});
check('family-level component pick is honored only under a slot-specific override', () => {
  const r = D.resolveState({ base: 'WEB-01', slotPicks: { 'WEB-01': { 'hero.buy': 'soft' } }, componentPicks: { 'WEB-01': { button: 'outline' } } }, opts);
  assert.equal(r.ok, true);
  assert.equal(r.slots.find((s) => s.slot === 'hero.buy').value, 'soft');
  assert.equal(r.slots.find((s) => s.slot === 'footer.buy').value, 'outline');
  assert.ok(r.slots.find((s) => s.slot === 'footer.buy').source.includes('family component pick'));
});
check('conflicting recipe defaults fail loudly with data paths instead of falling back', () => {
  const clone = JSON.parse(JSON.stringify(menu));
  clone.entries.find((e) => e.id === 'WEB-01').defaults['hero.buy'] = 'soft';
  const r = D.resolveDM2('DM2 v=2.0.0 base=WEB-01', { menu: clone });
  assert.equal(r.ok, false);
  assert.equal(r.errors[0].code, 'DEFAULT_CONFLICT');
  assert.ok(r.errors[0].dataPaths.length === 2);
  assert.ok(r.conflicts.some((c) => c.code === 'DEFAULT_CONFLICT'));
  const clone2 = JSON.parse(JSON.stringify(menu));
  clone2.entries.find((e) => e.id === 'WEB-01').slots.find((s) => s.id === 'hero.buy').default = 'not-a-variant';
  assert.equal(D.resolveDM2('DM2 v=2.0.0 base=WEB-01', { menu: clone2 }).ok, false);
});
check('protocol version is separate from manifest version', () => {
  const r = ok(example);
  assert.equal(r.protocolVersion, '2.0.0');
  assert.equal(r.manifestVersion, menu.version);
});
check('protocol version error names field and offers DM1 fallback', () => {
  const r = badCode('DM2 v=9.9.9 base=WEB-01');
  assert.equal(r.errors[0].field, 'v');
  assert.ok(r.errors[0].message.includes('unsupported protocol version'));
});
check('unknown base id is not fuzzed', () => {
  const r = badCode('DM2 v=2.0.0 base=WEB-99');
  assert.equal(r.errors[0].field, 'base');
  assert.ok(r.errors[0].message.includes('unknown Design Menu id'));
});
check('unknown slot names field with choices', () => {
  const r = badCode('DM2 v=2.0.0 base=WEB-01 set=hero.buyy@CP-12:outline');
  assert.equal(r.errors[0].field, 'set[0].slot');
  assert.ok(Array.isArray(r.errors[0].expected));
});
check('wrong atlas for slot is a field error', () => {
  const r = badCode('DM2 v=2.0.0 base=WEB-01 set=hero.buy@CP-04:outline');
  assert.equal(r.errors[0].field, 'set[0].component');
});
check('unknown variant is a field error with expected values', () => {
  const r = badCode('DM2 v=2.0.0 base=WEB-01 set=hero.buy@CP-12:outlin');
  assert.equal(r.errors[0].field, 'set[0].variant');
  assert.ok(r.errors[0].expected.includes('outline'));
});
check('unknown layout field error', () => badCode('DM2 v=2.0.0 base=WEB-01 layout=LAY-99').errors[0].field === 'layout[0]');
check('duplicate conflicting set is reported, not silently overwritten', () => {
  const r = badCode('DM2 v=2.0.0 base=WEB-01 set=hero.buy@CP-12:outline set=hero.buy@CP-12:soft');
  assert.equal(r.errors[0].field, 'set[1].slot');
  assert.ok(r.conflicts.length === 1);
});
check('layout-owned slot resolves when layout is selected', () => {
  const r = ok('DM2 v=2.0.0 base=WEB-01 layout=LAY-02 set=split.buy@CP-12:outline');
  assert.equal(r.ok, true);
  assert.equal(r.slots.find((s) => s.slot === 'split.buy').value, 'outline');
});
check('component-only requires an explicit source card', () => {
  const r = badCode('DM2 v=2.0.0 set=hero.buy@CP-12:outline');
  assert.equal(r.errors[0].field, 'base');
});
check('note is a JSON string and treated as plain text', () => {
  const payload = 'A <img src=x onerror=alert(1)> "quote" \\ end';
  const code = 'DM2 v=2.0.0 base=WEB-01 note=' + JSON.stringify(payload);
  const r = ok(code);
  assert.equal(r.ok, true);
  assert.equal(r.normalized.note, payload);
  assert.ok(r.canonical.includes('note='));
});
check('note rejects non-string JSON and unquoted text', () => {
  assert.equal(ok('DM2 v=2.0.0 base=WEB-01 note={"a":1}').errors[0].field, 'note');
  assert.equal(ok('DM2 v=2.0.0 base=WEB-01 note=plain text').errors[0].field, 'note');
});
check('unknown field is rejected', () => badCode('DM2 v=2.0.0 base=WEB-01 colour=PAL-01').errors[0].field === 'colour');
check('state → code → resolve round-trip preserves order and outer ids', () => {
  const st = { selection: { primary: 'WEB-01', layout: ['LAY-03', 'LAY-09'], palette: 'PAL-08', type: 'TYP-01', reference: ['REF-02', 'REF-06', 'REF-10'] }, slotPicks: { 'WEB-01': { 'hero.buy': 'outline', 'hero.price': 'trend' } }, tuning: { density: 'compact', scale: 'display' }, note: '只保留首屏' };
  const code = D.serializeState(st, opts);
  const r = ok(code);
  assert.equal(r.ok, true);
  assert.deepEqual(r.normalized.layouts, ['LAY-03', 'LAY-09']);
  assert.deepEqual(r.normalized.references, ['REF-02', 'REF-06', 'REF-10']);
  assert.equal(r.normalized.note, '只保留首屏');
  assert.equal(r.slots.find((s) => s.slot === 'hero.price').value, 'trend');
  assert.equal(r.normalized.density, 'compact');
  assert.equal(r.normalized.scale, 'display');
});
check('resolveState returns same slots as resolveDM2 for UI parity', () => {
  const st = { selection: { primary: 'WEB-01', layout: ['LAY-03'], palette: null, type: null, reference: [] }, slotPicks: { 'WEB-01': { 'hero.buy': 'soft' } }, tuning: { density: 'standard', scale: 'standard' }, note: '' };
  const r = D.resolveState(st, opts);
  assert.equal(r.ok, true);
  assert.equal(r.slots.find((s) => s.slot === 'hero.buy').value, 'soft');
  assert.equal(r.canonical, D.serializeState(st, opts));
});
check('diffCodes returns changed fields only and a full canonical for a new session', () => {
  const source = 'DM2 v=2.0.0 base=WEB-01 layout=LAY-03 set=hero.buy@CP-12:outline density=compact';
  const target = 'DM2 v=2.0.0 base=WEB-01 layout=LAY-03 set=hero.buy@CP-12:soft density=compact';
  const d = D.diffCodes(source, target, opts);
  assert.equal(d.ok, true); assert.equal(d.sameVersion, true); assert.equal(d.changed.length, 1);
  assert.ok(d.delta.includes('base=WEB-01')); assert.ok(d.delta.includes('soft'));
  assert.ok(d.full.includes('layout=LAY-03')); assert.ok(d.full.includes('density=compact'));
});
check('measure reports characters and refuses to pretend they are tokens', () => {
  const m = D.measure(example);
  assert.equal(m.chars, example.length);
  assert.equal(m.tokens.status, 'not-measured');
  assert.ok(m.tokens.reason.includes('tokenizer'));
});
check('legacy variant ids and existing DM1 are untouched in data', () => {
  assert.equal(menu.entries.length, 78);
  assert.equal(menu.entries.find((e) => e.id === 'WEB-01').components.length, 5);
  assert.ok(menu.prompt_format.includes('DM1'));
});

check('v2.1 component-only does not invent a page base, even for a default variant', () => {
  const c = 'DM2 v=2.1.0 scope=component from=WEB-01 pick=CP-12:pill';
  const r = ok(c);
  assert.equal(r.ok, true); assert.equal(r.scope, 'component'); assert.equal(r.normalized.base, null);
  assert.equal(r.components.length, 1); assert.equal(r.components[0].status, 'component-only');
  assert.equal(r.components[0].atlas, 'CP-12'); assert.equal(r.components[0].variant, 'pill');
  assert.equal(r.changedSlots.length, 0); assert.equal(r.canonical, c);
});
check('v2.1 component-only explicit carry uses source palette but not a page', () => {
  const r = ok('DM2 v=2.1.0 scope=component from=WEB-01 pick=CP-12:outline carry=palette');
  assert.equal(r.ok, true); assert.equal(r.scope, 'component');
  assert.equal(r.components[0].carryPalette, true); assert.equal(r.tokenMap.source, 'WEB-01');
  assert.equal(r.tokenMap.colors['--dmp-accent'].toLowerCase(), '#0071e3');
});
check('v2.1 page borrow without a target stays pending instead of being dropped or guessed', () => {
  const r = ok('DM2 v=2.1.0 base=WEB-03 from=WEB-01 pick=CP-12:outline');
  assert.equal(r.ok, true); assert.equal(r.scope, 'page'); assert.equal(r.pendingComponents.length, 1);
  assert.equal(r.components[0].status, 'pending'); assert.equal(r.components[0].to, null);
  assert.equal(r.changedSlots.length, 0);
});
check('v2.1 page borrow with @slot applies that slot and keeps source identity', () => {
  const r = ok('DM2 v=2.1.0 base=WEB-01 from=WEB-01 pick=CP-12:outline@hero.buy');
  assert.equal(r.ok, true); assert.equal(r.components[0].status, 'placed'); assert.equal(r.components[0].to, 'hero.buy');
  assert.equal(r.changedSlots[0].slot, 'hero.buy'); assert.equal(r.changedSlots[0].value, 'outline');
});
check('v2.1 rejects unknown target slot and wrong-family target', () => {
  assert.ok(ok('DM2 v=2.1.0 base=WEB-01 from=WEB-01 pick=CP-12:outline@nope').errors.some((e) => e.field === 'pick[0].slot'));
  assert.ok(ok('DM2 v=2.1.0 base=WEB-01 from=WEB-01 pick=CP-12:outline@hero.price').errors.some((e) => e.field === 'pick[0].component'));
});
check('v2.1 scope/from/pick/carry/motion require v2.1.0 and are not retrofitted into v2.0.0', () => {
  assert.ok(badCode('DM2 v=2.0.0 scope=component from=WEB-01 pick=CP-12:outline').errors.some((e) => e.field === 'v'));
  assert.ok(badCode('DM2 v=2.0.0 base=WEB-01 motion=expressive').errors.some((e) => e.field === 'v'));
});
check('v2.1 motion strength round-trips and is visible in normalized state', () => {
  const r = ok('DM2 v=2.1.0 base=WEB-01 density=compact scale=display motion=expressive');
  assert.equal(r.ok, true); assert.equal(r.normalized.motion, 'expressive'); assert.equal(r.canonical, 'DM2 v=2.1.0 base=WEB-01 density=compact scale=display motion=expressive');
});
check('resolveState with v2.1 picks matches the code round-trip', () => {
  const st = { scope: 'component', from: 'WEB-01', picks: [{ code: 'CP-12', variant: 'outline', slot: null }], carry: 'palette' };
  const r = D.resolveState(st, opts);
  assert.equal(r.ok, true); assert.equal(r.scope, 'component'); assert.equal(r.components[0].variant, 'outline');
  assert.equal(r.canonical, 'DM2 v=2.1.0 scope=component from=WEB-01 pick=CP-12:outline carry=palette');
});
check('v2.1 component-only rejects page-level fields rather than silently ignoring them', () => {
  const r = ok('DM2 v=2.1.0 scope=component from=WEB-01 pick=CP-12:outline layout=LAY-02 palette=PAL-03');
  assert.equal(r.ok, false); assert.ok(r.errors.some((e) => e.field === 'scope'));
});


check('v2.1 accepts repeated pick tokens and canonicalises a comma pick list idempotently', () => {
  const c = 'DM2 v=2.1.0 base=WEB-01 from=WEB-01 pick=CP-12:outline@hero.buy pick=CP-04:trend@hero.price';
  const r = ok(c); assert.equal(r.ok, true); assert.equal(r.components.length, 2);
  assert.equal(r.canonical, c); assert.equal(ok(r.canonical).canonical, c);
  const comma = ok('DM2 v=2.1.0 scope=component from=WEB-01 pick=CP-12:outline,CP-04:single');
  assert.equal(comma.ok, true); assert.equal(comma.components.length, 2); assert.equal(ok(comma.canonical).components.length, 2);
});
check('v2.1 rejects empty pick tokens, dangling from and non-card source', () => {
  assert.ok(badCode('DM2 v=2.1.0 base=WEB-01 pick=').errors.some((e) => e.field === 'pick'));
  assert.ok(badCode('DM2 v=2.1.0 base=WEB-01 from=WEB-01').errors.some((e) => e.field === 'from'));
  assert.ok(badCode('DM2 v=2.1.0 base=WEB-01 from=LAY-02 pick=CP-12:outline').errors.some((e) => e.field === 'from'));
});
check('v2.0 gate is presence-based: explicit page/motion defaults are still v2.1 fields', () => {
  assert.ok(badCode('DM2 v=2.0.0 scope=page base=WEB-01').errors.some((e) => e.field === 'v'));
  assert.ok(badCode('DM2 v=2.0.0 base=WEB-01 motion=standard').errors.some((e) => e.field === 'v'));
});
check('concise summary shows component scope, pending placement and carry rather than an empty page', () => {
  const a = D.formatSummary(ok('DM2 v=2.1.0 scope=component from=WEB-01 pick=CP-12:outline carry=palette motion=expressive'));
  assert.ok(a.includes('仅组件点菜')); assert.ok(a.includes('CP-12:outline ← WEB-01')); assert.ok(a.includes('连来源配色')); assert.ok(a.includes('motion=expressive'));
  const b = D.formatSummary(ok('DM2 v=2.1.0 base=WEB-03 from=WEB-01 pick=CP-12:outline'));
  assert.ok(b.includes('待放置')); assert.ok(b.includes('组件: CP-12:outline'));
});


check('diffCodes returns no bare delta when layout or palette context also changed', () => {
  const a = 'DM2 v=2.0.0 base=WEB-01';
  assert.equal(D.diffCodes(a, 'DM2 v=2.0.0 base=WEB-01 layout=LAY-02', opts).delta, null);
  assert.equal(D.diffCodes(a, 'DM2 v=2.0.0 base=WEB-01 palette=PAL-03 set=hero.buy@CP-12:outline', opts).delta, null);
  assert.ok(D.diffCodes(a, 'DM2 v=2.0.0 base=WEB-01 set=hero.buy@CP-12:outline', opts).delta);
});


check('concise summary includes the user note; empty from is rejected', () => {
  const r = ok('DM2 v=2.0.0 base=WEB-01 note="只保留首屏"');
  assert.ok(D.formatSummary(r).includes('补充: 只保留首屏'));
  assert.ok(badCode('DM2 v=2.1.0 base=WEB-01 from=').errors.some((e) => e.field === 'from'));
});
check('page-level carry exposes per-component source palette tokens as well as keeping page tokenMap', () => {
  const r = ok('DM2 v=2.1.0 base=WEB-01 palette=PAL-03 from=WEB-01 pick=CP-12:outline@hero.buy carry=palette');
  assert.equal(r.ok, true); assert.equal(r.components[0].carryPalette, true);
  assert.equal(r.componentTokenMap.length, 1); assert.equal(r.componentTokenMap[0].to, 'hero.buy');
  assert.equal(r.componentTokenMap[0].colors['--dmp-accent'].toLowerCase(), '#0071e3');
  assert.equal(r.tokenMap.colors['--dmp-accent'].toUpperCase(), '#5E6AD2');
});

check('v2.2 local motion round-trips and leaves other slots inheriting the family default', () => {
  const code = 'DM2 v=2.2.0 base=WEB-01 mot=footer.buy@hover:MO-07';
  const r = ok(code);
  assert.equal(r.ok, true);
  assert.equal(r.protocolVersion, '2.2.0');
  assert.deepEqual(r.normalized.mot, [{ slot: 'footer.buy', trigger: 'hover', preset: 'MO-07' }]);
  assert.equal(r.localMotion.length, 1);
  assert.equal(r.localMotion[0].slot, 'footer.buy');
  assert.equal(r.localMotion[0].triggerLabel, '悬停');
  assert.equal(r.localMotion[0].presetName, 'Hover Lift 悬停浮起');
  assert.equal(r.canonical, code);
  assert.equal(ok(r.canonical).canonical, code);
  const footer = r.slots.find((s) => s.slot === 'footer.buy');
  const hero = r.slots.find((s) => s.slot === 'hero.buy');
  assert.equal(footer.motion.local, true); assert.equal(footer.motion.inherited, false);
  assert.equal(footer.motion.trigger, 'hover'); assert.equal(footer.motion.preset, 'MO-07');
  assert.equal(hero.motion.local, false); assert.equal(hero.motion.inherited, true);
  assert.equal(hero.motion.trigger, 'press'); assert.equal(hero.motion.preset, 'MO-06');
});

check('v2.2 documented mot example: a pair equal to the family default is inherit and is omitted', () => {
  const r = ok('DM2 v=2.2.0 base=WEB-01 mot=footer.buy@hover:MO-07,hero.buy@press:MO-06');
  assert.equal(r.ok, true);
  assert.deepEqual(r.normalized.mot, [{ slot: 'footer.buy', trigger: 'hover', preset: 'MO-07' }]);
  assert.equal(r.localMotion.length, 1);
  assert.equal(r.canonical, 'DM2 v=2.2.0 base=WEB-01 mot=footer.buy@hover:MO-07');
  assert.equal(ok(r.canonical).canonical, r.canonical);
  // The explicitly inherited hero.buy is still resolved as the family default.
  assert.equal(r.slots.find((s) => s.slot === 'hero.buy').motion.inherited, true);
});

check('v2.2 mot is local motion, separate from the global motion= strength and from variant sets', () => {
  const code = 'DM2 v=2.2.0 base=WEB-01 motion=expressive density=compact mot=footer.buy@hover:MO-07';
  const r = ok(code);
  assert.equal(r.ok, true);
  assert.equal(r.normalized.motion, 'expressive');
  assert.equal(r.normalized.density, 'compact');
  assert.equal(r.normalized.mot.length, 1);
  assert.equal(r.canonical, 'DM2 v=2.2.0 base=WEB-01 density=compact motion=expressive mot=footer.buy@hover:MO-07');
  assert.equal(ok(r.canonical).normalized.motion, 'expressive');
});

check('v2.2 mot is gated: v2.0/v2.1 reject it and existing older short codes stay readable', () => {
  for (const version of ['2.0.0', '2.1.0']) {
    const r = badCode(`DM2 v=${version} base=WEB-01 mot=footer.buy@hover:MO-07`);
    assert.ok(r.errors.some((e) => e.field === 'v' && e.message.includes('2.2.0')));
  }
  assert.equal(ok(example).ok, true);
  assert.equal(ok('DM2 v=2.1.0 base=WEB-01 motion=expressive').ok, true);
  assert.equal(ok('DM2 v=2.1.0 scope=component from=WEB-01 pick=CP-12:outline').ok, true);
});

check('v2.2 mot rejects unknown slots, undeclared triggers, unknown presets and pair mismatches with field errors', () => {
  const slot = badCode('DM2 v=2.2.0 base=WEB-01 mot=hero.buyy@hover:MO-07');
  assert.equal(slot.errors[0].field, 'mot[0].slot');
  assert.ok(slot.errors[0].expected.includes('hero.buy'));
  const trigger = badCode('DM2 v=2.2.0 base=WEB-01 mot=hero.buy@open:MO-12');
  assert.equal(trigger.errors[0].field, 'mot[0].trigger');
  assert.deepEqual(trigger.errors[0].expected, ['press', 'hover']);
  const pair = badCode('DM2 v=2.2.0 base=WEB-01 mot=hero.buy@hover:MO-06');
  assert.equal(pair.errors[0].field, 'mot[0].preset');
  assert.deepEqual(pair.errors[0].expected, ['MO-07']);
  const unknown = badCode('DM2 v=2.2.0 base=WEB-01 mot=hero.buy@hover:MO-99');
  assert.equal(unknown.errors[0].field, 'mot[0].preset');
  assert.ok(unknown.errors[0].message.includes('unknown motion preset'));
  const wrongFamily = badCode('DM2 v=2.2.0 base=WEB-01 mot=hero.buy@hover:MO-08');
  assert.equal(wrongFamily.errors[0].field, 'mot[0].preset');
});

check('v2.2 mot accepts repeated tokens, dedupes exact repeats and reports conflicting duplicates', () => {
  const r = ok('DM2 v=2.2.0 base=WEB-01 mot=footer.buy@hover:MO-07 mot=footer.buy@hover:MO-07,hero.buy@hover:MO-07');
  assert.equal(r.ok, true);
  assert.deepEqual(r.normalized.mot.map((m) => m.slot), ['footer.buy', 'hero.buy']);
  assert.equal(r.canonical, 'DM2 v=2.2.0 base=WEB-01 mot=footer.buy@hover:MO-07,hero.buy@hover:MO-07');
  const conflict = badCode('DM2 v=2.2.0 base=WEB-01 mot=footer.buy@hover:MO-07,footer.buy@press:MO-06');
  assert.equal(conflict.errors[0].field, 'mot[1].slot');
  assert.ok(conflict.errors[0].message.includes('conflicting local motion'));
  assert.equal(conflict.conflicts.length, 1);
  assert.equal(conflict.conflicts[0].slot, 'footer.buy');
});

check('v2.2 state round-trip by mot array and by the UI slotMotion map', () => {
  const canonical = 'DM2 v=2.2.0 base=WEB-01 mot=footer.buy@hover:MO-07';
  const byMot = D.resolveState({ base: 'WEB-01', mot: [{ slot: 'footer.buy', trigger: 'hover', preset: 'MO-07' }] }, opts);
  assert.equal(byMot.ok, true);
  assert.equal(byMot.canonical, canonical);
  assert.equal(byMot.protocolVersion, '2.2.0');
  assert.deepEqual(byMot.normalized.mot, [{ slot: 'footer.buy', trigger: 'hover', preset: 'MO-07' }]);
  const byMap = D.resolveState({ base: 'WEB-01', slotMotion: { 'WEB-01': { 'footer.buy': { trigger: '悬停', preset: 'MO-07' } } } }, opts);
  assert.equal(byMap.ok, true);
  assert.equal(byMap.canonical, canonical);
  assert.equal(byMap.localMotion[0].trigger, 'hover');
  assert.equal(D.serializeState({ base: 'WEB-01', mot: [{ slot: 'footer.buy', trigger: 'hover', preset: 'MO-07' }] }, opts), canonical);
  // A persisted local motion for another entry must never leak into this base.
  const other = D.resolveState({ base: 'WEB-03', slotMotion: { 'WEB-01': { 'footer.buy': { trigger: '悬停', preset: 'MO-07' } } } }, opts);
  assert.equal(other.ok, true);
  assert.equal(other.localMotion.length, 0);
  assert.equal(other.canonical, 'DM2 v=2.0.0 base=WEB-03');
  // The expected buildDm2State hook can pass activeSlotMotionOverrides() rows
  // directly (slotId + slug + preset) and still canonicalise to the same code.
  const rawOverrides = D.resolveState({ base: 'WEB-01', mot: [{ slotId: 'footer.buy', slug: 'hover', preset: 'MO-07' }] }, opts);
  assert.equal(rawOverrides.ok, true);
  assert.equal(rawOverrides.canonical, canonical);
});

check('v2.2 serializer emits v2.2.0 only for non-default local motion and rejects invalid mot', () => {
  assert.equal(D.serializeState({ base: 'WEB-01', mot: [] }, opts), 'DM2 v=2.0.0 base=WEB-01');
  assert.equal(D.serializeState({ base: 'WEB-01', mot: [{ slot: 'hero.buy', trigger: 'press', preset: 'MO-06' }] }, opts), 'DM2 v=2.0.0 base=WEB-01');
  assert.equal(D.serializeState({ base: 'WEB-01', motion: 'expressive', mot: [] }, opts), 'DM2 v=2.1.0 base=WEB-01 motion=expressive');
  assert.equal(D.serializeState({ base: 'WEB-01', motion: 'expressive', mot: [{ slot: 'footer.buy', trigger: 'hover', preset: 'MO-07' }] }, opts), 'DM2 v=2.2.0 base=WEB-01 motion=expressive mot=footer.buy@hover:MO-07');
  assert.throws(() => D.serializeState({ base: 'WEB-01', mot: [{ slot: 'hero.buy', trigger: 'hover', preset: 'MO-06' }] }, opts), /mot\[0\]\.preset/);
});

check('v2.2 concise summary shows the local override without conflating it with the global strength', () => {
  const summary = D.formatSummary(ok('DM2 v=2.2.0 base=WEB-01 motion=expressive mot=footer.buy@hover:MO-07'));
  assert.ok(summary.includes('局部动效: footer.buy @ hover / MO-07 · 其余槽位继承家族默认'));
  assert.ok(summary.includes('motion=expressive'));
  assert.ok(!summary.includes('demo='));
});

check('v2.2 mot is part of diff context: no bare delta when local motion changes', () => {
  const a = 'DM2 v=2.2.0 base=WEB-01 set=hero.buy@CP-12:outline';
  const b = 'DM2 v=2.2.0 base=WEB-01 set=hero.buy@CP-12:soft mot=footer.buy@hover:MO-07';
  const d = D.diffCodes(a, b, opts);
  assert.equal(d.ok, true);
  assert.equal(d.delta, null);
  assert.ok(d.full.includes('mot=footer.buy@hover:MO-07'));
});

check('rendererRef points at the scene function that really creates each slot node', () => {
  const cases = [
    { code: 'DM2 v=2.0.0 base=WEB-01', scene: 'product-stage', symbol: 'renderProductStage' },
    { code: 'DM2 v=2.0.0 base=WEB-03', scene: 'workbench', symbol: 'renderWorkbench' },
    { code: 'DM2 v=2.0.0 base=APP-01', scene: 'task-list', symbol: 'renderTaskList' },
    { code: 'DM2 v=2.0.0 base=WEB-01 layout=LAY-02', scene: 'split-stage', symbol: 'renderSplitStage' },
  ];
  for (const item of cases) {
    const r = ok(item.code);
    assert.equal(r.ok, true);
    assert.ok(r.slots.length > 0);
    const body = studioFunctionSource(item.symbol);
    assert.ok(body.includes(`dataset.dmpScene = '${item.scene}'`), `${item.symbol} sets the scene marker`);
    for (const s of r.slots) {
      assert.equal(s.rendererRef.kind, 'scene-slot');
      assert.equal(s.rendererRef.scene, item.scene);
      assert.equal(s.rendererRef.symbol, item.symbol);
      assert.equal(s.rendererRef.selector, `[data-dmp-slot="${s.slot}"]`);
      assert.ok(body.includes(`'${s.slot}'`), `${item.symbol} really passes the ${s.slot} slot to sceneBlock`);
      assert.equal(s.evidence, s.rendererRef.evidence);
      assert.ok(Object.prototype.hasOwnProperty.call(D.EVIDENCE_LABELS, s.evidence));
    }
    for (const c of r.codeRefs) {
      assert.equal(c.rendererRef.symbol, item.symbol);
      assert.equal(c.renderer.symbol, item.symbol);
      assert.equal(c.renderer.selector, c.rendererRef.selector);
    }
  }
  const workbench = ok('DM2 v=2.0.0 base=WEB-03');
  assert.equal(workbench.slots.find((s) => s.slot === 'workbench.action').rendererRef.symbol, 'renderWorkbench');
  assert.equal(workbench.slots.find((s) => s.slot === 'workbench.list').rendererRef.symbol, 'renderWorkbench');
  assert.notEqual(workbench.slots.find((s) => s.slot === 'workbench.action').rendererRef.symbol, 'sceneBuyButton');
  assert.notEqual(workbench.slots.find((s) => s.slot === 'workbench.list').rendererRef.symbol, 'renderFamilyMarkup');
  assert.ok(studioSource.includes('data-dmp-slot="${esc(slot)}"'), 'block() creates the slot selector used by rendererRef');
});

check('static component samples keep their own kind and never claim a live scene renderer', () => {
  const r = ok('DM2 v=2.1.0 scope=component from=WEB-01 pick=CP-12:outline');
  assert.equal(r.ok, true);
  const c = r.codeRefs[0];
  assert.equal(c.rendererRef.kind, 'component-sample');
  assert.equal(c.rendererRef.static, true);
  assert.equal(c.rendererRef.selector, null);
  assert.equal(c.rendererRef.symbol, 'renderFamilyMarkup');
  assert.ok(studioFunctionSource('renderFamilyMarkup').length > 0);
  const staticRecipe = ok('DM2 v=2.0.0 base=WEB-02');
  assert.equal(staticRecipe.ok, true);
  assert.equal(staticRecipe.slots.length, 0);
  assert.equal(staticRecipe.codeRefs.length, 0, 'a static recipe without slots has no slot rendererRef');
});

check('evidence is exposed per slot and the default summary labels demo without claiming wired operation', () => {
  const r = ok('DM2 v=2.2.0 base=WEB-01 mot=footer.buy@hover:MO-07');
  const footer = r.slots.find((s) => s.slot === 'footer.buy');
  const price = r.slots.find((s) => s.slot === 'hero.price');
  assert.equal(footer.evidence, 'demo');
  assert.equal(footer.evidenceLabel, '演示');
  assert.equal(price.evidence, 'inferred');
  assert.equal(price.evidenceLabel, '推断');
  assert.equal(footer.rendererRef.evidence, 'demo');
  assert.equal(r.codeRefs.find((c) => c.slot === 'footer.buy').evidence, 'demo');
  const summary = D.formatSummary(r);
  assert.ok(summary.includes('证据: footer.buy=演示'));
  assert.ok(summary.includes('演示＝仅检查器重播，非真实事件触发'));
  assert.ok(!summary.includes('已接入'));
});

check('scene registry JSON is the shared source and the embedded browser copy is in sync', () => {
  const disk = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'scene-registry.json'), 'utf8'));
  assert.deepStrictEqual(D.SCENE_REGISTRY, disk);
  assert.equal(disk.schema, 'design-menu-scene-registry/1');
  assert.deepEqual(Object.keys(D.EVIDENCE_LABELS), ['demo', 'wired', 'inferred']);
  assert.deepEqual(disk.evidenceLabels, { demo: '演示', wired: '已接入', inferred: '推断' });
  assert.ok(Array.isArray(disk.wiredLedger) && disk.wiredLedger.length === 0);
  for (const scene of Object.values(disk.scenes)) {
    for (const slot of Object.values(scene.slots)) {
      assert.ok(Object.prototype.hasOwnProperty.call(D.EVIDENCE_LABELS, slot.evidence), 'known evidence label');
      assert.equal(slot.renderer.file, 'design-studio.js');
    }
  }
  // Every slot that the generated data exposes has a registry descriptor.
  for (const entry of menu.entries) {
    if (!entry.scene || !Array.isArray(entry.slots)) continue;
    const scene = disk.scenes[entry.scene];
    assert.ok(scene, 'registered scene ' + entry.scene);
    for (const slot of entry.slots) assert.ok(scene.slots[slot.id], `${entry.scene} ${slot.id} is registered`);
  }
});

check('workbench.command resolves to its registered rendererRef now that the slot exists', () => {
  const reg = D.SCENE_REGISTRY.scenes.workbench.slots['workbench.command'];
  assert.ok(reg, 'workbench.command is pre-registered for the planned editable slot');
  assert.equal(reg.renderer.symbol, 'renderWorkbench');
  assert.equal(reg.renderer.selector, '[data-dmp-slot="workbench.command"]');
  const has = D.listSlots('WEB-03', [], opts).some((s) => s.id === 'workbench.command');
  if (has) {
    const r = ok('DM2 v=2.0.0 base=WEB-03');
    assert.equal(r.slots.find((s) => s.slot === 'workbench.command').rendererRef.symbol, 'renderWorkbench');
    assert.ok(studioFunctionSource('renderWorkbench').includes("'workbench.command'"));
  } else {
    const r = ok('DM2 v=2.0.0 base=WEB-03 set=workbench.command@CP-02:sheet');
    assert.equal(r.ok, false);
    assert.ok(r.errors.some((e) => e.field === 'set[0].slot'));
  }
});

console.log('PASS', passed, 'DM2 checks');
