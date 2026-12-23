// Presentable Phase 2 equivalence checks: prototype cores vs reference lab.
// Run: node --test prototype/tests/test-equivalence.mjs
// Canonical semantics: docs/design-review/SPEC_CANDIDATE.md section 3.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';
import { orbit as labOrbit } from '../../experiments/lab/src/orbit.mjs';
import { SourceDocument, countedWords, buildUnits } from '../../experiments/lab/src/textSource.mjs';
import { buildSchedule, durationForUnit } from '../../experiments/lab/src/textTiming.mjs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
function loadModule(id, exportName) {
  const m = html.match(new RegExp(`<script id="${id}">([\\s\\S]*?)</script>`));
  assert.ok(m, `script module ${id} present`);
  return vm.runInThisContext(m[1] + `\n${exportName}`);
}
const Radial = loadModule('radial-core', 'Radial');
const Lens = loadModule('rreverie-lens', 'Lens');
const Segments = loadModule('segment-core', 'Segments');
const TimedReader = loadModule('timed-reader-core', 'TimedReader');
const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${a} != ${b}`);
const nearArr = (a, b, eps = 1e-9) => { assert.equal(a.length, b.length); a.forEach((v, i) => near(v, b[i], eps)); };

test('orbit order and matrices match lab canonical order (rotations, then reflections)', () => {
  for (let n = 1; n <= 12; n++) for (const mirror of [false, true]) for (const phi of [0, 0.3, -1.1, 2.9]) {
    const proto = Radial.orbit(n, mirror, phi);
    const lab = labOrbit(n, phi, mirror ? 'D' : 'C');
    assert.equal(proto.length, lab.length, `n=${n} mirror=${mirror}`);
    proto.forEach((p, i) => {
      const flat = [lab[i].matrix[0][0], lab[i].matrix[0][1], lab[i].matrix[1][0], lab[i].matrix[1][1]];
      nearArr(p.matrix, flat, 1e-12);
      const expectedKind = i < n ? 1 : -1;
      assert.equal(p.id, `${lab[i].j}:${expectedKind}`, `order at ${i}`);
    });
  }
});

test('design-space probes match lab G01 mapping (q=(.5,.5) -> (cx*W+150, cy*H-150) at 300-unit scale)', () => {
  assert.deepEqual(Radial.designToPixel([.5, .5], 600, 600, .5, .5), [450, 150]);
  assert.deepEqual(Radial.designToPixel([.5, .5], 1200, 600, .5, .5), [750, 150]);
  assert.deepEqual(Radial.designToPixel([.5, .5], 600, 1200, .5, .5), [450, 450]);
  nearArr(Lens.pixelToDesign(450, 150, 600, 600, Lens.defaults()), [.5, .5]);
  nearArr(Lens.pixelToDesign(750, 150, 1200, 600, Lens.defaults()), [.5, .5]);
  nearArr(Lens.pixelToDesign(450, 450, 600, 1200, Lens.defaults()), [.5, .5]);
});

function tf01LabDoc() {
  const manifest = JSON.parse(fs.readFileSync(new URL('../../experiments/lab/fixtures/e04/fixture-manifest.json', import.meta.url), 'utf8'));
  const entry = manifest.fixtures.find((f) => f.id === 'TF01');
  const bytes = fs.readFileSync(new URL('../../experiments/lab/fixtures/e04/tf01-passage.txt', import.meta.url));
  return new SourceDocument({ id: 'TF01', revision: 'tf01-r1', bytes, profile: 'ascii-whitespace-en', sentenceSpans: entry.authoredSentenceSpans });
}

test('TF01 segmentation equivalence: prototype Segments vs lab buildUnits', () => {
  const lab = tf01LabDoc();
  assert.equal(lab.byteLength, 697);
  const proto = Segments.build(lab.text, 1);
  assert.equal(proto.profile, 'ascii-whitespace-v1');
  const labWords = countedWords(lab);
  assert.equal(labWords.length, 120);
  assert.equal(proto.words.length, 120);
  labWords.forEach((w, i) => {
    assert.equal(proto.words[i].text, w.text, `word ${i} text`);
    assert.equal(proto.words[i].byteStart, w.byteStart, `word ${i} byteStart`);
    assert.equal(proto.words[i].byteEnd, w.byteEnd, `word ${i} byteEnd`);
  });
  for (const mode of ['word', 'phrase3', 'sentence']) {
    const labUnits = buildUnits(lab, mode);
    const protoUnits = mode === 'word' ? proto.words : mode === 'phrase3' ? proto.phrases : proto.sentences;
    assert.equal(protoUnits.length, labUnits.length, `${mode} count`);
    labUnits.forEach((u, i) => {
      assert.equal(protoUnits[i].text, u.text, `${mode} unit ${i} text`);
      assert.equal(protoUnits[i].first, u.wordStart, `${mode} unit ${i} first`);
      assert.equal(protoUnits[i].last, u.wordEnd, `${mode} unit ${i} last`);
      assert.equal(protoUnits[i].byteStart, u.displayStartByte, `${mode} unit ${i} byteStart`);
      assert.equal(protoUnits[i].byteEnd, u.displayEndByte, `${mode} unit ${i} byteEnd`);
    });
  }
});

test('dwell equivalence: prototype TimedReader vs lab exact rational schedules on TF01', () => {
  const lab = tf01LabDoc();
  const proto = Segments.build(lab.text, 1);
  for (const [mode, protoUnits] of [['word', proto.words], ['phrase3', proto.phrases], ['sentence', proto.sentences]]) {
    const labUnits = buildUnits(lab, mode);
    for (const rate of [120, 240, 360]) for (const holdMs of [0, 500, 1000]) {
      const sched = buildSchedule(labUnits, rate, { holds: holdMs / 1000 });
      let protoTotal = 0;
      labUnits.forEach((u, i) => {
        const protoMs = TimedReader.dwell(protoUnits[i], rate, holdMs);
        near(protoMs / 1000, durationForUnit(u, rate, holdMs / 1000).toNumber(), 1e-9);
        protoTotal += protoMs / 1000;
      });
      near(protoTotal, sched.totalSeconds, 1e-9);
    }
  }
  // Lab-recorded TF01 totals at word mode, no holds (lab README).
  const words = buildUnits(lab, 'word');
  near(buildSchedule(words, 120).totalSeconds, 60);
  near(buildSchedule(words, 240).totalSeconds, 30);
  near(buildSchedule(words, 360).totalSeconds, 20);
});

// Documented divergences (SPEC_CANDIDATE section 3.4): pinned current behaviour,
// not silently "fixed". Equivalence above is claimed on the all-lexical ASCII
// profile (TF01/TF05); outside it the two segmenters honestly differ.
test('known divergence: heuristic sentence splitting vs authored spans', () => {
  const text = 'Dr. Smith arrived late.';
  const proto = Segments.build(text, 1);
  assert.equal(proto.sentences.length, 2); // heuristic splits after "Dr."
  const bytes = Buffer.from(text, 'utf8');
  const lab = new SourceDocument({ id: 'DIV', revision: 'r1', bytes, profile: 'ascii-whitespace-en', sentenceSpans: [[0, bytes.length]] });
  assert.equal(buildUnits(lab, 'sentence').length, 1); // authored span is one sentence
});

test('known divergence: non-ASCII punctuation token', () => {
  const text = 'One \u2014 two.';
  const proto = Segments.build(text, 1);
  assert.equal(proto.profile, 'plain-only'); // prototype: honest plain fallback, no counted words
  assert.equal(proto.words.length, 0);
  const lab = new SourceDocument({ id: 'DIV2', revision: 'r1', bytes: Buffer.from(text, 'utf8'), profile: 'preserve-only' });
  assert.deepEqual(countedWords(lab).map((w) => w.text), ['One', 'two.']); // lab lexical filtering
});
