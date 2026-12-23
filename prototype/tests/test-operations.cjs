// Presentable Phase 2: Operations contract tests.
// Run: node --test prototype/tests/test-operations.cjs
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const test = require('node:test');

const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');
function mod(id) {
  const m = html.match(new RegExp(`<script id="${id}">([\\s\\S]*?)</script>`));
  assert.ok(m, `module ${id}`);
  return m[1];
}
const ids = [
  'radial-core',
  'rreverie-lens',
  'temporal-core',
  'segment-core',
  'timed-reader-core',
  'composition-core',
  'rreverie-core',
  'project-core',
  'preset-core',
  'operations-core',
];
const M = vm.runInThisContext(
  ids.map(mod).join('\n') +
    '\n({Radial,Lens,Temporal,Segments,TimedReader,Composition,RReverie,Project,Preset,Operations})',
);
const { Radial, Lens, Temporal, Segments, Project, Preset, Operations } = M;

function baseProject() {
  const layer = Radial.defaults('layer-1');
  return {
    schema: 'rreverie.project/2',
    state: { workspace: 'reader', draft: '', source: '', revision: 0, textSize: 22 },
    reader: { mode: 'words', anchor: { revision: 0, offset: 0 }, rate: 120, hold: 500 },
    geometry: {
      layers: [layer],
      clocks: [{ id: layer.id, events: Temporal.create(layer.phase) }],
      selected: 'layer-1',
      nextId: 2,
      cursor: 0,
    },
    lens: {
      params: Lens.defaults(),
      probe: { w: 600, h: 600, x: 300, y: 300, crop: null },
      clock: Temporal.create(),
      identity: 0,
      asset: null,
    },
    composition: { anchor: { revision: 0, offset: 0 }, cues: [], visual: true, text: true },
  };
}
const layerWithoutId = () => {
  const { id, ...rest } = Radial.defaults('layer-2');
  return rest;
};

test('text flow: setDraft + applyText commits revision and resets anchors', () => {
  const text = 'One two three. Four five.';
  const { project, applied } = Operations.apply(baseProject(), [
    { kind: 'setDraft', text },
    { kind: 'applyText' },
    { kind: 'setReaderSettings', mode: 'phrases', rate: 240 },
    { kind: 'setTextSize', size: 28 },
  ]);
  assert.equal(applied, 4);
  assert.equal(project.state.source, text);
  assert.equal(project.state.revision, 1);
  assert.deepEqual(project.reader.anchor, { revision: 1, offset: 0 });
  assert.equal(project.reader.mode, 'phrases');
  assert.equal(project.state.textSize, 28);
  Project.encode(project); // validates
});

test('layer flow: add, edit (phase edits clock), move, select, remove', () => {
  const { project } = Operations.apply(baseProject(), [
    {
      kind: 'addLayer',
      layer: { ...layerWithoutId(), shape: 'disk', phase: 10 },
      motion: { rate: 30, paused: false },
    },
    { kind: 'editLayer', id: 'layer-2', patch: { phase: 40, count: 8 } },
    { kind: 'moveLayer', id: 'layer-2', delta: -1 },
    { kind: 'selectLayer', id: 'layer-1' },
  ]);
  assert.deepEqual(
    project.geometry.layers.map(l => l.id),
    ['layer-2', 'layer-1'],
  );
  assert.equal(project.geometry.layers[0].count, 8);
  assert.equal(project.geometry.selected, 'layer-1');
  assert.equal(project.geometry.nextId, 3);
  const clock = project.geometry.clocks.find(c => c.id === 'layer-2');
  assert.equal(Temporal.evaluate(clock.events, 0).rate, 30);
  const { project: p2 } = Operations.apply(project, [{ kind: 'removeLayer', id: 'layer-1' }]);
  assert.deepEqual(
    p2.geometry.layers.map(l => l.id),
    ['layer-2'],
  );
  assert.equal(p2.geometry.selected, 'layer-2');
});

test('lens flow: params edit moves clock phase; probe and cursor are validated', () => {
  const { project } = Operations.apply(baseProject(), [
    { kind: 'setLensParams', patch: { count: 8, phase: 15 } },
    { kind: 'setLensProbe', probe: { w: 600, h: 600, x: 450, y: 150, crop: null } },
    { kind: 'editLensClock', patch: { rate: -45 } },
    { kind: 'setCursor', t: 2.5 },
  ]);
  assert.equal(project.lens.params.count, 8);
  assert.equal(project.geometry.cursor, 2.5);
  assert.equal(Temporal.evaluate(project.lens.clock, 2.5).rate, -45);
  assert.throws(
    () =>
      Operations.apply(baseProject(), [
        { kind: 'setLensProbe', probe: { w: 600, h: 600, x: 100, y: 100, crop: [0, 0, 10, 10] } },
      ]),
    /Crop needs an asset/,
  );
});

test('cue flow: putCue requires a word start on the current revision', () => {
  const seeded = Operations.apply(baseProject(), [
    { kind: 'setDraft', text: 'Alpha beta gamma.' },
    { kind: 'applyText' },
  ]).project;
  const word2 = Segments.build(seeded.state.source, seeded.state.revision).words[1].start;
  const { project } = Operations.apply(seeded, [
    { kind: 'putCue', offset: word2, target: 'layer-1' },
    { kind: 'setCompositionAnchor', offset: word2 },
    { kind: 'setCompositionFlags', visual: false },
  ]);
  assert.deepEqual(project.composition.cues, [{ revision: 1, offset: word2, target: 'layer-1' }]);
  assert.equal(project.composition.visual, false);
  assert.throws(
    () => Operations.apply(seeded, [{ kind: 'putCue', offset: word2 + 1, target: 'neutral' }]),
    /Operation 1 \(putCue\) refused/,
  );
  const { project: cleared } = Operations.apply(project, [{ kind: 'removeCue', offset: word2 }]);
  assert.equal(cleared.composition.cues.length, 0);
});

test('applyPreset operation equals direct Preset.candidate (GUI path equivalence)', () => {
  const base = baseProject();
  const preset = {
    schema: 'rreverie.preset/1',
    kind: 'reader',
    data: {
      mode: 'sentences',
      rate: 300,
      hold: 250,
      size: 30,
      font: 'sans',
      line: '1.65',
      align: 'center',
    },
  };
  const viaOp = Operations.apply(base, [{ kind: 'applyPreset', preset }]).project;
  const direct = Preset.candidate(preset, base);
  assert.deepEqual(viaOp, direct);
});

test('atomicity: a failing batch leaves the input project untouched and reports diagnostics', () => {
  const base = baseProject();
  const before = JSON.stringify(base);
  let err;
  try {
    Operations.apply(base, [
      { kind: 'setTextSize', size: 30 },
      { kind: 'editLayer', id: 'layer-99', patch: { count: 3 } },
    ]);
  } catch (e) {
    err = e;
  }
  assert.ok(err, 'must throw');
  assert.equal(err.operationIndex, 1);
  assert.equal(err.diagnostics[0].kind, 'editLayer');
  assert.match(err.diagnostics[0].message, /Unknown layer/);
  assert.equal(JSON.stringify(base), before);
});

test('stale baseRevision is refused, never silently rebased', () => {
  assert.throws(
    () => Operations.apply(baseProject(), [{ kind: 'setTextSize', size: 30, baseRevision: 7 }]),
    /Stale baseRevision 7/,
  );
  const ok = Operations.apply(baseProject(), [{ kind: 'setTextSize', size: 30, baseRevision: 0 }]);
  assert.equal(ok.project.state.textSize, 30);
});

test('unknown kinds, unknown fields, and invalid values are refused', () => {
  assert.throws(
    () => Operations.apply(baseProject(), [{ kind: 'explode' }]),
    /Unknown operation kind/,
  );
  assert.throws(
    () => Operations.apply(baseProject(), [{ kind: 'setTextSize', size: 30, bogus: 1 }]),
    /Unknown operation field: bogus/,
  );
  assert.throws(
    () => Operations.apply(baseProject(), [{ kind: 'setTextSize', size: 99 }]),
    /refused/,
  );
  assert.throws(() => Operations.apply(baseProject(), []), /batch of 1-512/);
  assert.throws(
    () =>
      Operations.apply(baseProject(), [
        { kind: 'editLayer', id: 'layer-1', patch: { id: 'layer-9' } },
      ]),
    /Unknown layer field: id/,
  );
});

test('envelope parse: schema and shape enforced', () => {
  const opsText = JSON.stringify({
    schema: 'rreverie.operations/1',
    operations: [{ kind: 'setCursor', t: 1 }],
  });
  assert.deepEqual(Operations.parse(opsText), [{ kind: 'setCursor', t: 1 }]);
  assert.throws(
    () =>
      Operations.parse(
        JSON.stringify({ schema: 'nope/1', operations: [{ kind: 'setCursor', t: 1 }] }),
      ),
    /Unsupported operations schema/,
  );
  assert.throws(
    () =>
      Operations.parse(
        JSON.stringify({ schema: 'rreverie.operations/1', operations: [], extra: 1 }),
      ),
    /Invalid fields/,
  );
  assert.deepEqual([...Operations.KINDS].sort(), [...Operations.KINDS].sort());
  assert.equal(Operations.KINDS.length, 24);
});
