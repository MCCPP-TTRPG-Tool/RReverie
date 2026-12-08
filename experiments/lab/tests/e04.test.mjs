// E04 — independent timed-text reference instrument.
// Covers TF01–TF09 from experiments/E04_TEXT_SEQUENCER_DRAFT.md and
// experiments/SPECIFICATION.md section 5. Reference scope only: no graphical
// reader, no human-facing timed presentation, no audio, no visual integration.
//
// Fixture identities and expected oracles are frozen in
// fixtures/e04/fixture-manifest.json. Expected counts/timing below are
// independently authored from the controlling specification, not generated
// from the evaluator under test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

import {
  SourceDocument, buildUnits, assertLosslessPartition, countedWords,
  tokenizeWords, supportsTimedSegmentation, validateSourceString, plainText,
  TextSourceError,
} from '../src/textSource.mjs';
import { buildSchedule, weightedDurations, throughputWpm, explicitRest, assertRate } from '../src/textTiming.mjs';
import { TimedReader } from '../src/textReader.mjs';
import { FakeClock } from '../src/fakeClock.mjs';
import { Rational } from '../src/rational.mjs';
import {
  CueMock, TF05_SPANS, narrativeStateAt, narrationSentenceAt, expressivePlan,
  validateExclusiveCues,
} from '../src/textCues.mjs';
import {
  PRESENTATION_POLICY, plainTextRepresentation, neutralFallback, controlContract, accessibilityStatus,
} from '../src/presentationPolicy.mjs';
import * as harness from '../src/harness.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const labDir = join(here, '..');
const fixturesDir = join(labDir, 'fixtures', 'e04');
const meta = (caseId, note) => ({ caseId, note });
const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');
const close = (actual, expected, tol = 1e-9) => Math.abs(actual - expected) <= tol;

const manifest = JSON.parse(readFileSync(join(fixturesDir, 'fixture-manifest.json'), 'utf8'));
const tf01Entry = manifest.fixtures.find((f) => f.id === 'TF01');
const tf05Entry = manifest.fixtures.find((f) => f.id === 'TF05');
const lfEntry = manifest.fixtures.find((f) => f.id === 'LF-CORPUS');
const tf01Bytes = readFileSync(join(labDir, 'fixtures', 'e04', 'tf01-passage.txt'));
const tf05Bytes = readFileSync(join(labDir, 'fixtures', 'e04', 'tf05-cues.txt'));
const lfCorpusBytes = readFileSync(join(labDir, 'fixtures', 'e04', 'lf-corpus.json'));
const lfCorpus = JSON.parse(lfCorpusBytes.toString('utf8'));

function makeSource(id, bytes, { revision = 'r1', profile = 'preserve-only', sentenceSpans = null } = {}) {
  return new SourceDocument({ id, revision, bytes, profile, sentenceSpans });
}
const tf01 = () => makeSource('TF01', tf01Bytes, {
  revision: 'tf01-r1', profile: 'ascii-whitespace-en', sentenceSpans: tf01Entry.authoredSentenceSpans,
});
const tf05 = () => makeSource('TF05', tf05Bytes, {
  revision: 'tf05-r1', profile: 'ascii-whitespace-en', sentenceSpans: tf05Entry.authoredSentenceSpans,
});
const abcSource = (revision = 'abc-r1') => makeSource('ABC', Buffer.from('A B C'), {
  revision, profile: 'ascii-whitespace-en', sentenceSpans: [[0, 5]],
});

function lfVariant(id, name = null) {
  const entry = lfCorpus.entries.find((e) => e.id === id);
  if (!entry) throw new Error(`missing LF entry ${id}`);
  const variant = name === null ? entry.variants[0] : entry.variants.find((v) => v.name === name);
  if (!variant) throw new Error(`missing LF variant ${id}/${name}`);
  if (variant.utf16UnitsHex) throw new Error(`${id}/${variant.name} is not a UTF-8 byte fixture`);
  return Buffer.from(variant.hex, 'hex');
}

function readLfDoc(id, name = null) {
  return makeSource(id, lfVariant(id, name), { revision: `${id}-r1` });
}

test('E04 source size boundary', () => {
  const accepted = makeSource('boundary', Buffer.alloc(1048576, 65));
  harness.assertExact(accepted.byteLength, 1048576, meta('R1-source-size', 'one MiB accepted'));
  let diagnostic = null;
  try { makeSource('oversized', Buffer.alloc(1048577, 65)); } catch (err) { diagnostic = { field: err.field, message: err.message }; }
  harness.assertExact(diagnostic?.field, 'bytes', meta('R1-source-size', 'oversized source refused with field'));
  harness.assertExact(diagnostic?.message.includes('1048577'), true, meta('R1-source-size', 'diagnostic records size'));
});

test('R1 adversarial source and transport regressions', () => {
  const input = Buffer.from('A B C');
  const spans = [[0, 5]];
  const provenance = { nested: { origin: 'fixture' } };
  const doc = new SourceDocument({ id: 'ABC', revision: 'abc-r1', bytes: input, profile: 'ascii-whitespace-en', sentenceSpans: spans, provenance });
  const hash = doc.sha256;
  input[0] = 90; doc.bytes[0] = 90; spans[0][0] = 2; provenance.nested.origin = 'changed';
  doc.byteToChar.clear(); doc.egcBoundaries().clear(); doc.provenance.nested.origin = 'changed';
  assert.throws(() => { doc.id = 'other'; });
  assert.throws(() => { doc.revision = 'other'; });
  assert.throws(() => { doc.charToByte[0] = 2; });
  assert.throws(() => { doc.sentenceSpans[0][0] = 2; });
  assert.equal(Buffer.from(doc.bytes).toString(), 'A B C');
  assert.equal(doc.text, 'A B C'); assert.equal(doc.sha256, hash);
  assert.equal(doc.byteToChar.get(2), 2); assert.equal(doc.isEgcBoundary(0), true);
  assert.equal(doc.provenance.nested.origin, 'fixture');
  assertLosslessPartition(doc, buildUnits(doc));
  const nonascii = makeSource('nonascii', Buffer.from('é'), { profile: 'ascii-whitespace-en', sentenceSpans: [[0,2]] });
  assert.equal(supportsTimedSegmentation(nonascii), false); assert.equal(nonascii.text, 'é');
  assert.throws(() => buildUnits(nonascii), /segmentation/);
  const bom = makeSource('bom', Buffer.from('efbbbf41', 'hex'), { profile: 'ascii-whitespace-en', sentenceSpans: [[0,4]] });
  assert.equal(supportsTimedSegmentation(bom), true); assert.equal(countedWords(bom).length, 1); assertLosslessPartition(bom, buildUnits(bom));
  const reader = new TimedReader({ source: doc });
  reader.setMode('phrase3'); assert.equal(reader.snapshot().status, 'idle'); assert.equal(reader.snapshot().coveredWords, 0);
  const r = new TimedReader({ source: doc }); r.start(); r.pause(); r.setMode('phrase3');
  assert.equal(r.snapshot().coveredWords, 3); assert.equal(r.events.at(-1).replay, false);
  const saved = r.saveState();
  for (const [field, bad] of [['coveredWordIndices',[999,1000,1001]],['coveredWordIndices',[0,0]],['currentIndex',99],['anchorByte',1],['status','bogus'],['sequenceComplete',true],['mode','bogus'],['rate',0],['holds',-1],['policy','bogus'],['version',2]]) {
    assert.throws(() => TimedReader.restoreState({ ...saved, [field]: bad }, { source: doc }), undefined, field);
  }
  const other = makeSource('OTHER', Buffer.from('A B C'), { revision: 'abc-r1', profile: 'ascii-whitespace-en', sentenceSpans: [[0,5]] });
  assert.throws(() => TimedReader.restoreState(saved, { source: other }), /sourceId/);
  assert.throws(() => TimedReader.restoreBookmark(r.bookmark(), { source: other }), /sourceId/);
  assert.equal(TimedReader.restoreBookmark(r.bookmark(), { source: doc, mode: 'word', rate: 120 }).snapshot().rate, 120);
  const stop = new TimedReader({ source: doc }); stop.start(); stop.hostStop(); const cover = stop.snapshot().coveredWords;
  for (const operation of [() => stop.seekToUnit(1), () => stop.stepForward(), () => stop.stepBackward(), () => stop.setMode('phrase3'), () => stop.setRate(120), () => stop.resume(), () => stop.restart(), () => stop.replaceSource(doc)]) assert.throws(operation, /host-terminated/);
  stop.advanceTo(10); assert.equal(stop.snapshot().coveredWords, cover); assert.equal(stop.fullText(), 'A B C'); assert.equal(stop.bookmark().sourceId, 'ABC');
  assert.throws(() => TimedReader.restoreState(stop.saveState(), { source: doc }).restart(), /host-terminated/);
  const cancelled = new TimedReader({ source: doc }); cancelled.start(); cancelled.cancel(); assert.throws(() => cancelled.seekToUnit(1), /explicit restart/); cancelled.restart(); assert.equal(cancelled.snapshot().status, 'playing');
  const end = new TimedReader({source: doc}); end.start(); end.advanceTo(.75); end.setMode('phrase3'); assert.equal(end.snapshot().sequenceComplete, true); assert.equal(end.snapshot().status, 'completed');
  const seekEnd = new TimedReader({source: doc}); seekEnd.start(); seekEnd.seekToEnd(); seekEnd.setMode('phrase3'); assert.equal(seekEnd.snapshot().endedBySeek, true); seekEnd.cancel(); seekEnd.setMode('word'); assert.equal(seekEnd.snapshot().status, 'cancelled'); assert.equal(seekEnd.snapshot().sequenceComplete, false);
  const trace = new TimedReader({source: doc}); trace.start(); for (let i = 0; i < 10001; i++) trace.setRate(i % 2 ? 120 : 240); trace.hostStop();
  assert.equal(trace.snapshot().traceComplete, false); assert.ok(trace.snapshot().traceTruncation.count > 0); assert.ok(trace.events.some(e => e.type === 'host-stop'));
  harness.record({caseId:'R1-adversarial', result:'PASS', actual:{ identity:doc.sha256, nonasciiAccepted:false, bomWords:countedWords(bom).length, idleCoverage:reader.snapshot().coveredWords, phraseCoverage:r.snapshot().coveredWords, hostStop:stop.snapshot(), traceTruncation:trace.snapshot().traceTruncation }});
});

test('R1 primary logical observations', () => {
  const source = tf01(); const baseline = new TimedReader({source}); const projection = baseline.logicalProjection(); baseline.start(); baseline.advanceTo(30);
  const r = new TimedReader({ source });
  r.start(); r.advanceTo(15.125); r.pause(); const paused = r.snapshot();
  assert.equal(paused.currentIndex, 60); assert.equal(paused.coveredWords, 61); assert.equal(paused.completedDwells, 60); assert.equal(paused.interruptedDwells, 1);
  r.seekToWord(40); r.stepForward(); r.setRate(120); r.setMode('phrase3'); r.stepBackward(); r.resume(); r.advanceTo(1000);
  const delayed = new TimedReader({source:abcSource()}); delayed.start(); const stale=delayed.generation; delayed.advanceToLate(.6); delayed._onDwell(stale,0,delayed.clock.now); delayed.advanceTo(.85); delayed.advanceTo(1.1);
  const cue = new CueMock(); const restoredCue=cue.seekTo(37); const first=cue.stateAt(37,{forwardEntry:true}); const second=cue.stateAt(37,{forwardEntry:true});
  const replaced = new TimedReader({source:abcSource()}); replaced.start(); replaced.replaceSource(abcSource()); replaced.start(); replaced.cancel(); replaced.restart(); replaced.hostStop();
  const saved = r.saveState(); const restored=TimedReader.restoreState(saved,{source});
  let refusedHost; try { replaced.restart(); } catch (e) { refusedHost = { field:e.field, message:e.message }; }
  let refusedState; try { TimedReader.restoreState({...saved,coveredWordIndices:[999]}, {source}); } catch(e) { refusedState = {field:e.field, message:e.message}; }
  harness.record({caseId:'R1-primary-observations',result:'PASS',actual:{
    TF01:{identity:{id:source.id,revision:source.revision,sha256:source.sha256},projection,events:baseline.events,completion:baseline.snapshot()},
    TF03:{paused,events:r.events,completion:r.snapshot()},
    TF04:{events:delayed.events,completion:delayed.snapshot()},
    TF05:{anchor:37,restoredCue,first,second},
    TF07:{events:replaced.events,state:replaced.snapshot(),refusedHost},
    TF08:{saved,restored:restored.logicalProjection(),refusedState}
  }});
});

test('R1-C01 completed mode transitions round-trip', () => {
  const source = abcSource();
  const results = [];
  for (const from of ['word', 'phrase3', 'sentence']) {
    for (const to of ['word', 'phrase3', 'sentence']) {
      if (from === to) continue;
      const reader = new TimedReader({ source, mode: from });
      reader.start(); reader.advanceTo(.75);
      const before = reader.saveState();
      const presented = reader.events.filter((e) => e.type === 'present' || e.type === 'explicit-present').length;
      reader.setMode(to);
      const saved = reader.saveState();
      const restored = TimedReader.restoreState(saved, { source });
      assert.equal(saved.status, 'completed'); assert.equal(saved.sequenceComplete, true); assert.equal(saved.endedBySeek, false);
      assert.equal(saved.currentIndex, reader.units.length - 1);
      assert.equal(saved.anchorByte, reader.units.at(-1).displayStartByte);
      assert.deepEqual(saved.coveredWordIndices, before.coveredWordIndices);
      assert.equal(saved.completedDwells, before.completedDwells);
      assert.equal(saved.sourceId, before.sourceId); assert.equal(saved.sourceRevision, before.sourceRevision); assert.equal(saved.sourceSha256, before.sourceSha256);
      assert.equal(reader.events.filter((e) => e.type === 'present' || e.type === 'explicit-present').length, presented);
      assert.equal(reader.events.at(-1).replayContaining, false);
      assert.equal(restored.snapshot().currentIndex, saved.currentIndex);
      assert.equal(restored.snapshot().completedDwells, before.completedDwells);
      assert.equal(restored.snapshot().endedBySeek, false);
      const seek = new TimedReader({ source, mode: from }); seek.start(); seek.seekToEnd();
      const seekBefore = seek.saveState(); seek.setMode(to);
      const seekSaved = seek.saveState();
      const seekRestored = TimedReader.restoreState(seekSaved, { source });
      assert.equal(seekSaved.endedBySeek, true); assert.equal(seekSaved.currentIndex, seek.units.length);
      assert.deepEqual(seekSaved.coveredWordIndices, seekBefore.coveredWordIndices);
      assert.equal(seekSaved.completedDwells, seekBefore.completedDwells);
      assert.equal(seekRestored.snapshot().endedBySeek, true);
      results.push({from, to, natural:{index:saved.currentIndex, anchor:saved.anchorByte, coverage:saved.coveredWordIndices, dwells:saved.completedDwells}, seek:{index:seekSaved.currentIndex, anchor:seekSaved.anchorByte, coverage:seekSaved.coveredWordIndices}});
    }
  }
  harness.record({caseId:'R1-C01', result:'PASS', actual:{sourceId:source.id, sourceRevision:source.revision, sourceSha256:source.sha256, transitions:results}});
});

test('R1-C02 terminal reserve and eviction accounting', () => {
  const source = abcSource();
  const reader = new TimedReader({ source });
  for (let i = 0; i < 9999; i++) reader._record('ordinary');
  for (let i = 0; i < 20; i++) reader.hostStop(`stop-${i}`);
  const snapshot = reader.snapshot();
  const retained = reader.events.filter((e) => e.type === 'host-stop');
  assert.equal(retained.length, 16); assert.equal(retained[0].reason, 'stop-4');
  assert.equal(snapshot.traceComplete, false); assert.equal(snapshot.traceTruncation, null);
  assert.deepEqual(snapshot.terminalTruncation, {firstSeq:10001,lastSeq:10004,firstAt:0,lastAt:0,count:4});
  assert.equal(reader.events.filter((e) => e.type === 'terminal-truncated').length, 1);
  assert.ok(reader.events.length <= 10018);
  const terminal = [];
  for (const method of ['seek-end', 'explicit-end']) {
    const r = new TimedReader({source, mode:'phrase3'}); r.start();
    while (r.events.length < 10000) r._record('ordinary');
    if (method === 'seek-end') r.seekToEnd(); else r.stepForward();
    assert.ok(r.events.some((e) => e.type === method));
    assert.equal(r.snapshot().endedBySeek, true);
    terminal.push({method, event:r.events.find((e) => e.type === method), snapshot:r.snapshot()});
  }
  harness.record({caseId:'R1-C02', result:'PASS', actual:{evicted:snapshot.terminalTruncation, retained:retained.map((e) => e.reason), terminal}});
});

// ---------------------------------------------------------------- fixture identity
test('E04 fixture identity', async (t) => {
  await t.test('E04-fixture-identity', () => {
    harness.assertExact(tf01Bytes.length, 697, meta('E04-fixture-identity', 'TF01 exact byte count'));
    harness.assertExact(sha256(tf01Bytes), tf01Entry.sha256, meta('E04-fixture-identity', 'TF01 SHA-256'));
    harness.assertExact(tf05Bytes.length, 53, meta('E04-fixture-identity', 'TF05 exact byte count'));
    harness.assertExact(sha256(tf05Bytes), tf05Entry.sha256, meta('E04-fixture-identity', 'TF05 SHA-256'));
    harness.assertExact(sha256(lfCorpusBytes), lfEntry.sha256, meta('E04-fixture-identity', 'LF corpus SHA-256'));

    const doc = tf01();
    harness.assertExact(doc.byteLength, 697, meta('E04-fixture-identity', 'decoded TF01 byte length'));
    harness.assertExact(doc.text.split('\n').length, 6, meta('E04-fixture-identity', 'six LF-separated lines'));
    harness.assertExact(countedWords(doc).length, 120, meta('E04-fixture-identity', '120 lexical words'));
    harness.assertExact(doc.text.endsWith('\n'), false, meta('E04-fixture-identity', 'no trailing LF'));
    harness.assertExact(doc.bytes[0] === 0xef && doc.bytes[1] === 0xbb && doc.bytes[2] === 0xbf, false, meta('E04-fixture-identity', 'no BOM'));

    const perLine = doc.text.split('\n').map((line) => line.split(/\s+/u).filter(Boolean).length);
    harness.assertExact(perLine, [20, 20, 20, 20, 20, 20], meta('E04-fixture-identity', 'six lines of twenty words'));

    // every frozen LF variant re-hashes from its exact hex bytes
    for (const entry of lfCorpus.entries) {
      for (const variant of entry.variants) {
        if (variant.utf16UnitsHex) continue;
        const buf = Buffer.from(variant.hex, 'hex');
        harness.assertExact(buf.length, variant.bytes, meta('E04-fixture-identity', `${entry.id}/${variant.name} byte count`));
        harness.assertExact(sha256(buf), variant.sha256, meta('E04-fixture-identity', `${entry.id}/${variant.name} SHA-256`));
      }
    }
    harness.record({ caseId: 'E04-fixture-identity', result: 'PASS', detail: 'TF01 697 B / 120 words / six 20-word lines; TF05 53 B; LF01–LF16 and BOM variants frozen by exact hex and SHA-256' });
  });
});

// ---------------------------------------------------------------- TF01 source and timing
test('TF01 source fidelity and segmentation', async (t) => {
  await t.test('TF01-source-fidelity', () => {
    const doc = tf01();
    const beforeText = doc.text;
    const beforeSha = doc.sha256;

    harness.assertExact(doc.text, tf01Bytes.toString('utf8'), meta('TF01-source-fidelity', 'decoded text equals the frozen bytes'));
    harness.assertCondition(doc.text.includes('stopped,') && doc.text.includes('threshold.') && doc.text.includes('kitchen.'), meta('TF01-source-fidelity', 'punctuation remains recoverable'), 'punctuation');
    harness.assertExact(doc.text.split('\n').length, 6, meta('TF01-source-fidelity', 'paragraph/line structure remains recoverable'));
    harness.assertCondition(countedWords(doc).map((w) => w.text).join(' ').includes('At dawn the rain stopped,'), meta('TF01-source-fidelity', 'word order remains recoverable'), 'order');

    for (const mode of ['word', 'phrase3', 'sentence']) {
      const units = buildUnits(doc, mode);
      harness.assertCondition(assertLosslessPartition(doc, units), meta('TF01-source-fidelity', `${mode} units form a lossless source partition`), mode);
      for (const unit of units) {
        harness.assertExact(unit.text, doc.sliceText(unit.displayStartByte, unit.displayEndByte), meta('TF01-source-fidelity', `${mode} unit ${unit.index} text maps to its source span`));
      }
    }
    harness.assertExact(doc.text, beforeText, meta('TF01-source-fidelity', 'segmentation does not rewrite the source text'));
    harness.assertExact(doc.sha256, beforeSha, meta('TF01-source-fidelity', 'segmentation does not change the source hash'));
    harness.assertExact(plainText(doc), beforeText, meta('TF01-source-fidelity', 'conventional untimed text remains the full original'));

    harness.record({ caseId: 'TF01-source-fidelity', result: 'PASS', detail: 'original bytes/hash, word order, punctuation, six-line structure and lossless partitions preserved in word/phrase/sentence modes' });
  });

  await t.test('TF01-segmentation', () => {
    const doc = tf01();
    const words = countedWords(doc);
    harness.assertExact(words.length, 120, meta('TF01-segmentation', '120 lexical words'));
    harness.assertExact(words[40].text, 'Inside', meta('TF01-segmentation', 'word 41 is Inside'));
    harness.assertExact(words[60].text, 'Mira', meta('TF01-segmentation', 'word 61 is Mira'));

    const wordUnits = buildUnits(doc, 'word');
    harness.assertExact(wordUnits.length, 120, meta('TF01-segmentation', 'word mode has 120 units'));
    harness.assertExact(wordUnits.map((u) => u.wordStart), Array.from({ length: 120 }, (_, i) => i), meta('TF01-segmentation', 'word units are ordered with no omission'));

    const phraseUnits = buildUnits(doc, 'phrase3');
    harness.assertExact(phraseUnits.length, 42, meta('TF01-segmentation', 'fixed three-word mode has 42 units'));
    harness.assertExact(phraseUnits.filter((u) => u.lexicalCount === 3).length, 36, meta('TF01-segmentation', '36 three-word units'));
    harness.assertExact(phraseUnits.filter((u) => u.lexicalCount === 2).length, 6, meta('TF01-segmentation', 'six two-word sentence tails'));
    const phraseWords = phraseUnits.flatMap((u) => u.wordIndices);
    harness.assertExact(phraseWords, Array.from({ length: 120 }, (_, i) => i), meta('TF01-segmentation', 'phrase units cover every source word exactly once in order'));
    const perSentence = [0, 1, 2, 3, 4, 5].map((si) => phraseUnits.filter((u) => u.sentenceIndex === si).length);
    harness.assertExact(perSentence, [7, 7, 7, 7, 7, 7], meta('TF01-segmentation', 'each sentence has six 3-word units plus one 2-word tail'));
    const insidePhrase = phraseUnits.find((u) => u.wordIndices.includes(40));
    harness.assertExact(insidePhrase.text, 'Inside the house,', meta('TF01-segmentation', 'word 41 is in the first phrase of sentence 3'));

    const sentenceUnits = buildUnits(doc, 'sentence');
    harness.assertExact(sentenceUnits.length, 6, meta('TF01-segmentation', 'manual sentence mode has six units'));
    harness.assertExact(sentenceUnits.map((u) => u.lexicalCount), [20, 20, 20, 20, 20, 20], meta('TF01-segmentation', 'sentence units each contain 20 words'));

    harness.record({ caseId: 'TF01-segmentation', result: 'PASS', detail: '120 word units; 42 phrase units (36×3 + 6×2) with sentence breaks; 6 sentence units; exact anchors word41 Inside and word61 Mira' });
  });

  await t.test('TF01-timing-table', () => {
    const doc = tf01();
    const expected = { 120: 60, 240: 30, 360: 20 };
    for (const mode of ['word', 'phrase3']) {
      const units = buildUnits(doc, mode);
      for (const rate of [120, 240, 360]) {
        const schedule = buildSchedule(units, rate);
        harness.assertExact(schedule.totalSeconds, expected[rate], meta('TF01-timing-table', `${mode} at ${rate} WPM total scheduled duration`));
        harness.assertExact(schedule.wordCount, 120, meta('TF01-timing-table', `${mode} at ${rate} WPM counts 120 lexical words`));
        const last = schedule.items[schedule.items.length - 1];
        harness.assertExact(last.completionSeconds, expected[rate], meta('TF01-timing-table', `${mode} at ${rate} WPM completion includes the final full dwell`));
        harness.assertCondition(last.onsetSeconds < expected[rate], meta('TF01-timing-table', `${mode} at ${rate} WPM last onset precedes completion`), `${last.onsetSeconds}`);
      }
    }
    const at240 = buildSchedule(buildUnits(doc, 'word'), 240);
    harness.assertExact(at240.items[60].onsetSeconds, 15, meta('TF01-timing-table', 'word 61 onset is 15.000 s at 240 WPM'));
    const at360 = buildSchedule(buildUnits(doc, 'word'), 360);
    harness.assertExact(at360.items[0].duration.toString(), new Rational(1n, 6n).toString(), meta('TF01-timing-table', '360 WPM word dwell is exactly 1/6 s'));
    harness.assertExact(at360.total.toString(), new Rational(20n).toString(), meta('TF01-timing-table', '360 WPM total is exactly 20 s in rational time'));

    harness.record({ caseId: 'TF01-timing-table', result: 'PASS', detail: 'word and phrase modes complete in 60/30/20 s at 120/240/360 WPM; final dwell included; 360 WPM exact rational 1/6 s and 20 s' });
  });

  await t.test('TF01-holds-and-throughput', () => {
    const doc = tf01();
    const units = buildUnits(doc, 'word');
    const held = buildSchedule(units, 240, { holds: 0.25 });
    harness.assertExact(held.totalSeconds, 31.5, meta('TF01-holds-and-throughput', '240 WPM plus six 0.25 s sentence holds totals 31.5 s'));
    harness.assertCondition(close(held.plannedWpmNumber, 228.57142857142858), meta('TF01-holds-and-throughput', 'planned WPM is 228.571428…'), `${held.plannedWpmNumber}`);

    const active = throughputWpm(120, 31.5);
    harness.assertCondition(close(active.wpmNumber, 228.57142857142858), meta('TF01-holds-and-throughput', 'active exposure throughput 228.571428… if every word is committed once'), `${active.wpmNumber}`);
    const paused = throughputWpm(120, 41.5);
    harness.assertCondition(close(paused.wpmNumber, 173.49397590361446), meta('TF01-holds-and-throughput', 'unique completion throughput with a 10 s boundary pause is 173.493975…'), `${paused.wpmNumber}`);
    harness.assertExact(held.totalSeconds + 10, 41.5, meta('TF01-holds-and-throughput', '10 s deliberate boundary pause arithmetic fixture totals 41.5 s (no extra replay)'));

    const rest = explicitRest(10);
    harness.assertExact(rest.lexicalCount, 0, meta('TF01-holds-and-throughput', 'explicit zero-word rest contributes no words'));
    harness.assertExact(rest.durationSeconds, 10, meta('TF01-holds-and-throughput', 'explicit zero-word rest contributes 10 s'));
    const withRest = buildSchedule([units[0], rest], 240);
    harness.assertExact(withRest.wordCount, 1, meta('TF01-holds-and-throughput', 'a schedule containing a zero-word rest still counts only its lexical word'));
    harness.assertExact(withRest.totalSeconds, 10.25, meta('TF01-holds-and-throughput', 'zero-word rest adds its 10 s to the 0.25 s word dwell'));
    harness.assertExact(withRest.items[1].durationSeconds, 10, meta('TF01-holds-and-throughput', 'rest schedule item carries the authored duration'));

    // A real reader pause is reported separately: the reference restart-dwell
    // policy replays the current unit's full dwell. Pausing mid-dwell therefore
    // adds both the paused interval and the lost fraction of that dwell.
    const clock = new FakeClock();
    const reader = new TimedReader({ source: doc, mode: 'word', rate: 240, holds: 0.25, clock });
    reader.start();
    reader.advanceTo(5.3); // 0.05 s into word 21's 0.25 s dwell (word 21 onset 5.25)
    reader.pause();
    const pausedAt = reader.snapshot().clock;
    reader.advanceTo(pausedAt + 10);
    reader.resume();
    reader.advanceTo(100);
    const completeEvent = reader.events.find((e) => e.type === 'complete');
    harness.assertCondition(completeEvent !== undefined, meta('TF01-holds-and-throughput', 'real pause run reaches completion'), 'complete');
    harness.assertCondition(close(completeEvent.at, 41.55), meta('TF01-holds-and-throughput', 'mid-dwell restart adds the paused 10 s plus the lost 0.05 s dwell (41.55 s)'), `${completeEvent.at}`);
    harness.assertCondition(completeEvent.at > 41.5, meta('TF01-holds-and-throughput', 'a real restart-dwell pause is not falsely reported as the 41.5 s analytical fixture'), `${completeEvent.at}`);

    harness.record({ caseId: 'TF01-holds-and-throughput', result: 'PASS', detail: '31.5 s with six holds; planned/active 228.571428… WPM; analytical 10 s pause gives 41.5 s and 173.493975… unique WPM; real restart-dwell pause recorded separately' });
  });

  await t.test('TF01-weighted-timing', () => {
    const units = [{ lexicalCount: 1 }, { lexicalCount: 3 }];
    const additive = weightedDurations(units, [2, 1], 240, { normalize: false });
    harness.assertExact(additive.durations.map((d) => d.toNumber()), [0.5, 0.75], meta('TF01-weighted-timing', 'additive weights (2,1) give 0.5 s and 0.75 s at 240 WPM'));
    harness.assertExact(additive.total.toNumber(), 1.25, meta('TF01-weighted-timing', 'additive total is 1.25 s'));
    const normalized = weightedDurations(units, [2, 1], 240, { normalize: true });
    harness.assertExact(normalized.durations.map((d) => d.toNumber()), [0.4, 0.6], meta('TF01-weighted-timing', 'normalized equal-budget weights give 0.4 s and 0.6 s'));
    harness.assertExact(normalized.total.toNumber(), 1.0, meta('TF01-weighted-timing', 'normalized total is 1.0 s'));
    harness.assertCondition(additive.total.cmp(normalized.total) > 0, meta('TF01-weighted-timing', 'additive and normalized totals remain distinct'), 'distinct');
    harness.record({ caseId: 'TF01-weighted-timing', result: 'PASS', detail: 'additive (0.5,0.75)=1.25 s vs normalized (0.4,0.6)=1.0 s for n=(1,3), w=(2,1), R=240' });
  });
});

// ---------------------------------------------------------------- TF02 micro-corpus
test('TF02 text integrity and fallback', async (t) => {
  await t.test('TF02-micro-corpus', () => {
    const lf01 = readLfDoc('LF01');
    harness.assertExact(lf01.byteLength, 10, meta('TF02-micro-corpus', 'LF01 is ten UTF-8 bytes'));
    harness.assertExact(lf01.text.length, 7, meta('TF02-micro-corpus', 'LF01 is seven UTF-16 code units'));
    harness.assertExact([...lf01.text].length, 6, meta('TF02-micro-corpus', 'LF01 is six Unicode scalar values'));
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    const egcs = [...segmenter.segment(lf01.text)].map((s) => s.segment);
    harness.assertExact(egcs.length, 5, meta('TF02-micro-corpus', 'LF01 is five extended grapheme clusters'));
    let offset = 0;
    const ranges = egcs.map((g) => { const start = offset; offset += Buffer.byteLength(g, 'utf8'); return [start, offset]; });
    harness.assertExact(ranges, [[0, 1], [1, 2], [2, 5], [5, 9], [9, 10]], meta('TF02-micro-corpus', 'LF01 byte ranges are exact'));

    const pre = readLfDoc('LF02', 'precomposed');
    const dec = readLfDoc('LF02', 'decomposed');
    harness.assertCondition(pre.sha256 !== dec.sha256, meta('TF02-micro-corpus', 'precomposed and decomposed café keep distinct hashes'), 'distinct');
    harness.assertExact(pre.text, 'caf\u00e9', meta('TF02-micro-corpus', 'precomposed source preserved'));
    harness.assertExact(dec.text, 'cafe\u0301', meta('TF02-micro-corpus', 'decomposed source preserved'));

    const lf05 = readLfDoc('LF05');
    harness.assertCondition(lf05.text.includes('\r\n\r\n'), meta('TF02-micro-corpus', 'LF05 preserves exact CRLF paragraph break'), 'CRLF');
    harness.assertExact(countedWords(lf05).length, 3, meta('TF02-micro-corpus', 'LF05 has three counted words under the fixture policy'));

    const lf06 = readLfDoc('LF06');
    harness.assertCondition(lf06.text.includes('<b>rain</b>'), meta('TF02-micro-corpus', 'LF06 markup is literal source text'), 'literal');
    harness.assertExact(plainText(lf06), lf06.text, meta('TF02-micro-corpus', 'plain mode shows literal markup without interpreting it'));

    const lf08 = readLfDoc('LF08');
    harness.assertCondition(lf08.text.includes('https://example.invalid/a-b'), meta('TF02-micro-corpus', 'LF08 URL remains literal source text'), 'literal URL');

    const lf03 = readLfDoc('LF03');
    harness.assertExact(lf03.text, '"Dr. Sen arrived at 3.14 p.m. He waited."', meta('TF02-micro-corpus', 'LF03 abbreviations and decimal punctuation preserved'));
    harness.assertExact(countedWords(lf03).length, 8, meta('TF02-micro-corpus', 'LF03 fixture word policy counts eight whitespace tokens'));
    const lf04 = readLfDoc('LF04');
    harness.assertExact(lf04.text, '"Don\'t re-enter the north-east gate."', meta('TF02-micro-corpus', 'LF04 apostrophe and hyphen preserved'));
    harness.assertExact(countedWords(lf04).length, 5, meta('TF02-micro-corpus', 'LF04 fixture word policy counts five whitespace tokens'));
    const lf07 = readLfDoc('LF07');
    harness.assertExact(lf07.text, 'The lantern burned\u2026 \u2018Not yet,\u2019 she said.', meta('TF02-micro-corpus', 'LF07 ellipsis and curly quotation marks preserved'));
    harness.assertExact(countedWords(lf07).length, 7, meta('TF02-micro-corpus', 'LF07 fixture word policy counts seven whitespace tokens'));

    const lf13 = readLfDoc('LF13');
    harness.assertExact(lf13.text, '  A\tB\u00a0C\n\n', meta('TF02-micro-corpus', 'LF13 leading/trailing whitespace, tab, NBSP and empty lines preserved'));
    harness.assertExact(countedWords(lf13).length, 3, meta('TF02-micro-corpus', 'LF13 has no false word count'));

    const lf14 = readLfDoc('LF14', 'longWord');
    harness.assertExact(lf14.text.length, 80, meta('TF02-micro-corpus', 'LF14 long word is 80 ASCII characters'));
    const lf14u = readLfDoc('LF14', 'longUrl');
    harness.assertCondition(lf14u.text.startsWith('https://example.invalid/'), meta('TF02-micro-corpus', 'LF14 long URL is preserved'));

    const lf16 = readLfDoc('LF16');
    harness.assertExact(lf16.text, 'A <i>small</i> cup.', meta('TF02-micro-corpus', 'LF16 structured derivative is preserved as literal text'));
    harness.assertExact(lfCorpus.entries.find((e) => e.id === 'LF16').variants[0].structuredImport, 'DEFERRED', meta('TF02-micro-corpus', 'structured importer is explicitly deferred'));

    harness.record({ caseId: 'TF02-micro-corpus', result: 'PASS', detail: 'LF01 byte/UTF-16/scalar/EGC oracle; LF02 dual encodings; LF05 CRLF + 3 words; LF06/LF08/LF16 literal; LF13 separators; LF14 long tokens' });
  });

  await t.test('TF02-boundary-refusal', () => {
    const doc = readLfDoc('LF01');
    harness.assertExact(doc.sliceText(0, 1), 'A', meta('TF02-boundary-refusal', 'valid scalar span [0,1) slices A'));
    harness.assertThrowsField(() => doc.sliceBytes(6, 9), 'span', meta('TF02-boundary-refusal', 'byte offset 6 inside the emoji is refused'));
    harness.assertThrowsField(() => doc.assertEgcBoundary(3), 'span', meta('TF02-boundary-refusal', 'byte offset 3 is a scalar boundary but not an EGC boundary'));
    harness.assertThrowsField(() => doc.sliceBytes(5, 4), 'span', meta('TF02-boundary-refusal', 'reversed span refused'));
    harness.assertThrowsField(() => doc.sliceBytes(0, 11), 'span', meta('TF02-boundary-refusal', 'out-of-bounds span refused'));
    harness.assertExact(doc.assertEgcBoundary(2), 2, meta('TF02-boundary-refusal', 'byte offset 2 is an EGC boundary'));
    harness.record({ caseId: 'TF02-boundary-refusal', result: 'PASS', detail: 'invalid scalar/EGC slices, reversed spans and out-of-bounds spans refused with field diagnostics' });
  });

  await t.test('TF02-bom-and-malformed', () => {
    const bom = makeSource('BOM01', Buffer.from('efbbbf41', 'hex'), { revision: 'bom-r1' });
    harness.assertExact(bom.byteLength, 4, meta('TF02-bom-and-malformed', 'BOM plus A is four bytes'));
    harness.assertExact(bom.text, '\ufeffA', meta('TF02-bom-and-malformed', 'BOM is preserved as U+FEFF in the logical text'));
    harness.assertExact(countedWords(bom).length, 1, meta('TF02-bom-and-malformed', 'BOM is not counted as a word'));

    harness.assertThrowsField(() => makeSource('BAD', Buffer.from([0xc3, 0x28])), 'source', meta('TF02-bom-and-malformed', 'malformed UTF-8 [0xc3,0x28] refused'));
    harness.assertThrowsField(() => validateSourceString('\ud800'), 'source', meta('TF02-bom-and-malformed', 'unpaired UTF-16 high surrogate refused at the adapter boundary'));
    harness.assertThrowsField(() => makeSource('EMPTY', Buffer.alloc(0), { profile: 'ascii-whitespace-en', sentenceSpans: [] }), 'sentenceSpans', meta('TF02-bom-and-malformed', 'empty source cannot claim a sentence structure'));
    const empty = makeSource('EMPTY', Buffer.alloc(0));
    harness.assertExact(countedWords(empty).length, 0, meta('TF02-bom-and-malformed', 'empty source has no words'));
    harness.assertThrowsField(() => buildUnits(empty, 'word'), 'segmentation', meta('TF02-bom-and-malformed', 'empty source refuses timed segmentation'));
    const ws = makeSource('WS', Buffer.from(' \t\n'), { revision: 'ws-r1' });
    harness.assertExact(countedWords(ws).length, 0, meta('TF02-bom-and-malformed', 'whitespace-only source has no words'));
    harness.record({ caseId: 'TF02-bom-and-malformed', result: 'PASS', detail: 'BOM preserved but not counted; malformed UTF-8, unpaired surrogate, empty and whitespace-only sources refused or left without timed units' });
  });

  await t.test('TF02-locale-fallback', () => {
    for (const [id, name] of [['LF09', 'japanese'], ['LF09', 'thai'], ['LF10', 'mixed'], ['LF10', 'bidi'], ['LF11', 'arabic'], ['LF11', 'indic'], ['LF12', 'default']]) {
      const doc = readLfDoc(id, name);
      harness.assertExact(doc.text, Buffer.from(lfCorpus.entries.find((e) => e.id === id).variants.find((v) => v.name === name).hex, 'hex').toString('utf8'), meta('TF02-locale-fallback', `${id}/${name} exact logical text preserved`));
      harness.assertExact(supportsTimedSegmentation(doc), false, meta('TF02-locale-fallback', `${id}/${name} has no claimed timed segmentation`));
      harness.assertThrowsField(() => buildUnits(doc, 'word'), 'segmentation', meta('TF02-locale-fallback', `${id}/${name} refuses a timed word claim`));
      harness.assertExact(plainText(doc), doc.text, meta('TF02-locale-fallback', `${id}/${name} plain fallback is intact`));
    }
    const lf12 = readLfDoc('LF12');
    harness.assertExact([...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(lf12.text)].length, 5, meta('TF02-locale-fallback', 'LF12 EGCs remain intact'));
    harness.record({ caseId: 'TF02-locale-fallback', result: 'PASS', detail: 'Japanese, Thai, mixed/bidi, Arabic, Indic and emoji fixtures preserve exact logical text and use plain/manual fallback; no false WPM claim' });
  });
});

// ---------------------------------------------------------------- TF03 controls and position
test('TF03 controls and source position', async (t) => {
  await t.test('TF03-pause-position', () => {
    const clock = new FakeClock();
    const reader = new TimedReader({ source: tf01(), mode: 'word', rate: 240, clock });
    reader.start();
    reader.advanceTo(15.0);
    let snap = reader.snapshot();
    harness.assertExact(snap.displayText, 'Mira', meta('TF03-pause-position', 'word 61 is displayed at 15.0 s'));
    harness.assertExact(snap.coveredWords, 61, meta('TF03-pause-position', '61 words are committed at word 61 onset'));

    reader.advanceTo(15.125);
    reader.pause();
    snap = reader.snapshot();
    harness.assertExact(snap.displayText, 'Mira', meta('TF03-pause-position', 'pause at 15.125 s keeps word 61 displayed'));
    harness.assertExact(snap.currentIndex, 60, meta('TF03-pause-position', 'pause does not advance to the next scheduled word'));
    harness.assertExact(snap.coveredWords, 61, meta('TF03-pause-position', 'pause consumes no additional text'));
    harness.assertExact(snap.pendingCallbacks, 0, meta('TF03-pause-position', 'pause cancels the pending advance'));

    const bookmark = reader.bookmark();
    reader.advanceTo(20.0);
    snap = reader.snapshot();
    harness.assertExact(snap.displayText, 'Mira', meta('TF03-pause-position', 'advancing the clock while paused does not advance the source'));
    harness.assertExact(snap.coveredWords, 61, meta('TF03-pause-position', 'repeated paused queries consume no text'));
    harness.assertExact(bookmark.anchorByte, 348, meta('TF03-pause-position', 'bookmark records the source byte anchor separately from coverage'));

    reader.resume();
    harness.assertExact(reader.snapshot().displayText, 'Mira', meta('TF03-pause-position', 'resume preserves the current unit'));
    reader.advanceTo(20.24);
    harness.assertExact(reader.snapshot().displayText, 'Mira', meta('TF03-pause-position', 'reference restart-dwell holds the current unit for its full 0.25 s'));
    reader.advanceTo(20.25);
    snap = reader.snapshot();
    harness.assertExact(snap.displayText, 'carried', meta('TF03-pause-position', 'resume does not skip the following word'));
    harness.assertExact(snap.coveredWords, 62, meta('TF03-pause-position', 'following word is newly committed once'));

    harness.record({ caseId: 'TF03-pause-position', result: 'PASS', detail: 'pause at 15.125 s holds word 61 and 61 covered words; paused clock advance consumes nothing; restart-dwell resume advances once to word 62' });
  });

  await t.test('TF03-navigation-and-rate', () => {
    const clock = new FakeClock();
    const reader = new TimedReader({ source: tf01(), mode: 'word', rate: 240, clock });
    reader.start();
    reader.advanceTo(15.0);
    reader.pause();
    const coverageBefore = reader.snapshot().coveredWords;

    reader.seekToWord(40);
    harness.assertExact(reader.snapshot().displayText, 'Inside', meta('TF03-navigation-and-rate', 'seek to word 41 displays Inside'));
    harness.assertExact(reader.snapshot().coveredWords, coverageBefore, meta('TF03-navigation-and-rate', 'seek retains previous coverage'));
    reader.stepForward();
    harness.assertExact(reader.snapshot().displayText, 'the', meta('TF03-navigation-and-rate', 'step forward displays the next word the'));
    reader.stepForward();
    harness.assertExact(reader.snapshot().displayText, 'house,', meta('TF03-navigation-and-rate', 'repeated step forward displays house,'));

    const beforeRate = reader.snapshot().clock;
    reader.setRate(120);
    harness.assertExact(reader.snapshot().rate, 120, meta('TF03-navigation-and-rate', 'rate changes to 120 WPM at the effective time'));
    const rateEvent = reader.events.filter((e) => e.type === 'rate-change').at(-1);
    harness.assertExact(rateEvent.rate, 120, meta('TF03-navigation-and-rate', 'rate-change event records the new rate'));
    harness.assertExact(rateEvent.at, beforeRate, meta('TF03-navigation-and-rate', 'rate-change event records the effective logical time'));

    reader.resume();
    reader.advanceTo(beforeRate + 0.49);
    harness.assertExact(reader.snapshot().displayText, 'house,', meta('TF03-navigation-and-rate', 'current unit receives a fresh 0.5 s dwell at 120 WPM'));
    reader.advanceTo(beforeRate + 0.5);
    harness.assertExact(reader.snapshot().displayText, 'a', meta('TF03-navigation-and-rate', 'next word appears after the new full dwell'));

    // no stale callback from the previous 240 WPM schedule
    const at = reader.snapshot().clock;
    reader.advanceTo(at + 0.01);
    harness.assertExact(reader.snapshot().displayText, 'a', meta('TF03-navigation-and-rate', 'old 240 WPM callback cannot advance the new schedule'));

    // rate change while playing also restarts the current unit's dwell
    const clock2 = new FakeClock();
    const playing = new TimedReader({ source: tf01(), mode: 'word', rate: 240, clock: clock2 });
    playing.start();
    playing.advanceTo(1.0);
    const playingWord = playing.snapshot().displayText;
    playing.setRate(120);
    playing.advanceTo(1.49);
    harness.assertExact(playing.snapshot().displayText, playingWord, meta('TF03-navigation-and-rate', 'live rate change restarts the current unit at the new rate'));
    playing.advanceTo(1.5);
    harness.assertCondition(playing.snapshot().displayText !== playingWord, meta('TF03-navigation-and-rate', 'live rate change advances after the new full dwell'), 'advanced');

    harness.record({ caseId: 'TF03-navigation-and-rate', result: 'PASS', detail: 'seek to word41 Inside, step to the/house,, 120 WPM restart-dwell 0.5 s, no stale 240 WPM callback; live rate change verified' });
  });

  await t.test('TF03-mode-anchor', () => {
    const clock = new FakeClock();
    const reader = new TimedReader({ source: tf01(), mode: 'word', rate: 240, clock });
    reader.start();
    reader.advanceTo(15.0);
    reader.pause();
    reader.seekToWord(40);
    reader.stepForward();
    const coverageBefore = reader.snapshot().coveredWords;
    const anchor = reader.snapshot().anchorByte;
    harness.assertExact(reader.snapshot().displayText, 'the', meta('TF03-mode-anchor', 'anchor is word 42 the before mode change'));

    reader.setMode('phrase3');
    const snap = reader.snapshot();
    harness.assertExact(snap.displayText, 'Inside the house,', meta('TF03-mode-anchor', 'phrase mode presents the containing phrase'));
    harness.assertExact(snap.coveredWords, coverageBefore, meta('TF03-mode-anchor', 'containing-phrase replay does not inflate coverage'));
    harness.assertCondition(reader.events.some((e) => e.type === 'mode-change' && e.replayContaining === true), meta('TF03-mode-anchor', 'replay from the phrase beginning is recorded explicitly'), 'replay');
    harness.assertExact(snap.anchorByte, 227, meta('TF03-mode-anchor', 'phrase unit keeps a meaningful source anchor'));
    harness.assertCondition(anchor >= 227 && anchor < 244, meta('TF03-mode-anchor', 'previous anchor lies within the containing phrase span'), `${anchor}`);

    const full = reader.fullText();
    harness.assertCondition(full.includes('She recognized the blue painted rim') && full.includes('Mira carried the cup upstairs'), meta('TF03-mode-anchor', 'full text remains available with preceding and following context'), 'context');

    reader.resume();
    reader.advanceTo(reader.snapshot().clock + 0.75);
    harness.assertExact(reader.snapshot().displayText, 'a lantern burned', meta('TF03-mode-anchor', 'phrase transport continues from the containing phrase without reset or skip'));

    harness.record({ caseId: 'TF03-mode-anchor', result: 'PASS', detail: 'word-to-phrase change preserves anchor, replays containing phrase Inside the house, without new coverage, keeps full text and continues in order' });
  });

  await t.test('TF03-end-and-coverage', () => {
    const clock = new FakeClock();
    const reader = new TimedReader({ source: tf01(), mode: 'word', rate: 240, clock });
    reader.start();
    reader.advanceTo(1.0);
    const coveredBefore = reader.snapshot().coveredWords;
    reader.seekToEnd();
    let snap = reader.snapshot();
    harness.assertExact(snap.currentIndex, 120, meta('TF03-end-and-coverage', 'jump to end sets transport position to the end'));
    harness.assertExact(snap.anchorByte, 697, meta('TF03-end-and-coverage', 'end anchor is the source byte length'));
    harness.assertExact(snap.sequenceComplete, true, meta('TF03-end-and-coverage', 'sequence position is at the end'));
    harness.assertExact(snap.coverageComplete, false, meta('TF03-end-and-coverage', 'coverage is not complete after a jump'));
    harness.assertExact(snap.coveredWords, coveredBefore, meta('TF03-end-and-coverage', 'jump does not fabricate coverage'));

    reader.restart();
    snap = reader.snapshot();
    harness.assertExact(snap.coveredWords, 1, meta('TF03-end-and-coverage', 'explicit restart resets prior coverage then commits the first unit at onset'));
    harness.assertExact(reader.coveredWordIndices(), [0], meta('TF03-end-and-coverage', 'restart coverage contains only the first word'));
    harness.assertExact(snap.currentIndex, 0, meta('TF03-end-and-coverage', 'explicit restart returns to the first unit'));
    harness.assertExact(snap.status, 'playing', meta('TF03-end-and-coverage', 'explicit restart begins playback'));

    const clock2 = new FakeClock();
    const full = new TimedReader({ source: tf01(), mode: 'word', rate: 360, clock: clock2 });
    full.start();
    full.advanceTo(19.99);
    harness.assertExact(full.snapshot().sequenceComplete, false, meta('TF03-end-and-coverage', 'sequence is not complete before the final dwell ends'));
    full.advanceTo(20.0);
    snap = full.snapshot();
    harness.assertExact(snap.status, 'completed', meta('TF03-end-and-coverage', 'sequence completes after the final full dwell'));
    harness.assertExact(snap.coverageComplete, true, meta('TF03-end-and-coverage', 'all 120 words are covered on normal completion'));
    full.advanceTo(100);
    harness.assertExact(full.snapshot().coveredWords, 120, meta('TF03-end-and-coverage', 'completed sequence consumes no additional source'));
    harness.assertThrowsField(() => full.start(), 'status', meta('TF03-end-and-coverage', 'completed sequence requires explicit restart'));

    harness.record({ caseId: 'TF03-end-and-coverage', result: 'PASS', detail: 'jump to end is incomplete coverage; explicit restart resets coverage; normal completion waits for final dwell and does not auto-restart' });
  });

  await t.test('TF03-bookmark-revision', () => {
    const clock = new FakeClock();
    const source = tf01();
    const reader = new TimedReader({ source, mode: 'word', rate: 240, clock });
    reader.start();
    reader.advanceTo(15.0);
    reader.pause();
    reader.seekToWord(40);
    reader.stepForward(); // word 42, anchor 234
    const bookmark = reader.bookmark();
    harness.assertExact(bookmark.anchorByte, 234, meta('TF03-bookmark-revision', 'bookmark records byte anchor 234'));
    harness.assertExact(bookmark.sourceRevision, 'tf01-r1', meta('TF03-bookmark-revision', 'bookmark records the source revision'));

    const restored = TimedReader.restoreBookmark(bookmark, { source, mode: 'phrase3', rate: 120, clock: new FakeClock() });
    const snap = restored.snapshot();
    harness.assertExact(snap.mode, 'phrase3', meta('TF03-bookmark-revision', 'bookmark reloads under a different grouping'));
    harness.assertExact(snap.rate, 120, meta('TF03-bookmark-revision', 'bookmark reloads under a different rate'));
    harness.assertExact(snap.displayText, 'Inside the house,', meta('TF03-bookmark-revision', 'bookmark reload presents the containing phrase'));
    harness.assertCondition(restored.events.some((e) => e.type === 'bookmark-restore' && e.replayContaining === true), meta('TF03-bookmark-revision', 'containing-unit replay is explicit'), 'replay');
    harness.assertExact(restored.fullText(), source.text, meta('TF03-bookmark-revision', 'bookmark reload keeps the original text accessible'));

    const otherRevision = makeSource('TF01', tf01Bytes, { revision: 'tf01-r2', profile: 'ascii-whitespace-en', sentenceSpans: tf01Entry.authoredSentenceSpans });
    harness.assertThrowsField(() => TimedReader.restoreBookmark(bookmark, { source: otherRevision }), 'revision', meta('TF03-bookmark-revision', 'bookmark from another source revision is refused, not silently reused'));

    harness.record({ caseId: 'TF03-bookmark-revision', result: 'PASS', detail: 'bookmark stores source id/revision/byte anchor; reload under phrase mode and 120 WPM replays containing phrase; wrong revision refused' });
  });
});

// ---------------------------------------------------------------- TF04 fake clock and delayed callback
test('TF04 fake clock, delayed callback and visibility', async (t) => {
  await t.test('TF04-fake-clock', () => {
    const clock = new FakeClock();
    const reader = new TimedReader({ source: abcSource(), mode: 'word', rate: 240, clock });
    reader.start();
    harness.assertExact(reader.snapshot().displayText, 'A', meta('TF04-fake-clock', 'A is presented at t=0'));
    reader.advanceTo(0.25);
    harness.assertExact(reader.snapshot().displayText, 'B', meta('TF04-fake-clock', 'B is presented at the exact 250 ms deadline'));
    harness.assertExact(reader.snapshot().clock, 0.25, meta('TF04-fake-clock', 'fake clock reads exactly 0.25 s'));
    reader.advanceTo(0.5);
    harness.assertExact(reader.snapshot().displayText, 'C', meta('TF04-fake-clock', 'C is presented at 500 ms'));
    reader.advanceTo(0.75);
    const snap = reader.snapshot();
    harness.assertExact(snap.status, 'completed', meta('TF04-fake-clock', 'sequence completes after the final 250 ms dwell'));
    harness.assertExact(snap.coverageComplete, true, meta('TF04-fake-clock', 'all three units are covered'));
    harness.assertExact(reader.snapshot(), reader.snapshot(), meta('TF04-fake-clock', 'repeated state queries at the same logical time are idempotent'));

    const presentEvents = reader.events.filter((e) => e.type === 'present');
    harness.assertExact(presentEvents.map((e) => e.text), ['A', 'B', 'C'], meta('TF04-fake-clock', 'presentation order is A, B, C'));
    harness.assertExact(presentEvents.map((e) => e.lateness), [0, 0, 0], meta('TF04-fake-clock', 'on-time callbacks have zero lateness'));

    harness.record({ caseId: 'TF04-fake-clock', result: 'PASS', detail: 'exact injected deadlines A@0, B@0.25, C@0.5, completion@0.75; no wall-clock dependency; idempotent queries' });
  });

  await t.test('TF04-delayed-callback', () => {
    const clock = new FakeClock();
    const reader = new TimedReader({ source: abcSource(), mode: 'word', rate: 240, clock });
    reader.start();
    reader.advanceToLate(0.6);
    let snap = reader.snapshot();
    harness.assertExact(snap.displayText, 'B', meta('TF04-delayed-callback', 'late callback presents B rather than skipping it'));
    harness.assertExact(snap.clock, 0.6, meta('TF04-delayed-callback', 'B is presented at the actual delayed time 600 ms'));
    harness.assertExact(snap.coveredWords, 2, meta('TF04-delayed-callback', 'A and B are committed; no unit is dropped'));
    const bEvent = reader.events.filter((e) => e.type === 'present' && e.text === 'B').at(-1);
    harness.assertExact(bEvent.intendedOnset, 0.25, meta('TF04-delayed-callback', 'B intended onset is 250 ms'));
    harness.assertExact(bEvent.actualOnset, 0.6, meta('TF04-delayed-callback', 'B actual onset is 600 ms'));
    harness.assertCondition(close(bEvent.lateness, 0.35), meta('TF04-delayed-callback', 'B lateness is 350 ms'), `${bEvent.lateness}`);
    harness.assertExact(bEvent.durationSeconds, 0.25, meta('TF04-delayed-callback', 'B still receives its full declared 250 ms dwell'));
    harness.assertExact(bEvent.visibility, 'logical-visible', meta('TF04-delayed-callback', 'B visibility is recorded at the logical boundary'));

    reader.advanceTo(0.849);
    harness.assertExact(reader.snapshot().displayText, 'B', meta('TF04-delayed-callback', 'C does not begin before 850 ms'));
    reader.advanceTo(0.85);
    harness.assertExact(reader.snapshot().displayText, 'C', meta('TF04-delayed-callback', 'C begins at 850 ms after B full dwell'));
    reader.advanceTo(1.1);
    snap = reader.snapshot();
    harness.assertExact(snap.status, 'completed', meta('TF04-delayed-callback', 'sequence completes at 1.1 s after C full dwell'));
    harness.assertExact(reader.events.filter((e) => e.type === 'present').map((e) => e.text), ['A', 'B', 'C'], meta('TF04-delayed-callback', 'complete required unit ordering is preserved'));

    harness.record({ caseId: 'TF04-delayed-callback', result: 'PASS', detail: 'A@0; B delivered at 600 ms instead of 250 ms and still presented; C earliest 850 ms; completion 1.1 s; no skipped units or catch-up burst' });
  });

  await t.test('TF04-jitter-and-render-step', () => {
    // Jittered delivery: B arrives 50 ms late; C then gets its own full dwell.
    const jittered = new TimedReader({ source: abcSource(), mode: 'word', rate: 240, clock: new FakeClock() });
    jittered.start();
    jittered.advanceToLate(0.3);
    harness.assertExact(jittered.snapshot().displayText, 'B', meta('TF04-jitter-and-render-step', 'jittered delivery presents B at 300 ms'));
    harness.assertCondition(close(jittered.events.filter((e) => e.type === 'present' && e.text === 'B').at(-1).lateness, 0.05), meta('TF04-jitter-and-render-step', 'jittered B lateness is 50 ms'), 'lateness');
    jittered.advanceToLate(0.55);
    harness.assertExact(jittered.snapshot().displayText, 'C', meta('TF04-jitter-and-render-step', 'C follows at 550 ms, one full dwell after B actual onset'));
    jittered.advanceTo(0.8);
    harness.assertExact(jittered.snapshot().status, 'completed', meta('TF04-jitter-and-render-step', 'jittered run completes at 800 ms'));

    // Long render step: one 2 s jump delivers only the already-due B; C is
    // re-scheduled a full dwell after B's actual onset, never catch-up-bursted.
    const stepped = new TimedReader({ source: abcSource(), mode: 'word', rate: 240, clock: new FakeClock() });
    stepped.start();
    stepped.advanceToLate(2.0);
    harness.assertExact(stepped.snapshot().displayText, 'B', meta('TF04-jitter-and-render-step', 'long render step presents B at 2.0 s'));
    harness.assertExact(stepped.snapshot().coveredWords, 2, meta('TF04-jitter-and-render-step', 'long render step does not skip B or burst C'));
    stepped.advanceTo(2.24);
    harness.assertExact(stepped.snapshot().displayText, 'B', meta('TF04-jitter-and-render-step', 'C waits for B full dwell after the long step'));
    stepped.advanceTo(2.25);
    harness.assertExact(stepped.snapshot().displayText, 'C', meta('TF04-jitter-and-render-step', 'C begins at 2.25 s'));
    stepped.advanceTo(2.5);
    harness.assertExact(stepped.snapshot().status, 'completed', meta('TF04-jitter-and-render-step', 'long-step run completes at 2.5 s'));

    harness.record({ caseId: 'TF04-jitter-and-render-step', result: 'PASS', detail: 'jittered 50 ms late delivery and one 2 s render step preserve full dwells and unit order; no catch-up burst or hidden skip' });
  });

  await t.test('TF04-stale-generation', () => {
    const clock = new FakeClock();
    const reader = new TimedReader({ source: abcSource(), mode: 'word', rate: 240, clock });
    reader.start();
    reader.advanceTo(0.1);
    reader.pause();
    reader.advanceTo(1.0);
    harness.assertExact(reader.snapshot().displayText, 'A', meta('TF04-stale-generation', 'paused reader does not advance during a hidden interval'));
    harness.assertExact(reader.snapshot().coveredWords, 1, meta('TF04-stale-generation', 'hidden interval consumes no text'));

    const cancelled = new TimedReader({ source: abcSource(), mode: 'word', rate: 240, clock: new FakeClock() });
    cancelled.start();
    cancelled.advanceTo(0.1);
    cancelled.cancel('test-cancel');
    cancelled.advanceTo(1.0);
    harness.assertExact(cancelled.snapshot().displayText, 'A', meta('TF04-stale-generation', 'cancelled reader ignores pending callbacks'));
    harness.assertExact(cancelled.snapshot().status, 'cancelled', meta('TF04-stale-generation', 'cancelled status is retained'));

    const replaced = new TimedReader({ source: abcSource(), mode: 'word', rate: 240, clock: new FakeClock() });
    replaced.start();
    replaced.advanceTo(0.1);
    replaced.replaceSource(abcSource('abc-r2'));
    replaced.advanceTo(1.0);
    harness.assertExact(replaced.snapshot().status, 'idle', meta('TF04-stale-generation', 'source replacement returns to an idle state'));
    harness.assertExact(replaced.snapshot().displayText, 'A', meta('TF04-stale-generation', 'old callback cannot advance the replacement source'));
    replaced.start();
    harness.assertExact(replaced.snapshot().displayText, 'A', meta('TF04-stale-generation', 'replacement source starts at its own first unit'));

    harness.record({ caseId: 'TF04-stale-generation', result: 'PASS', detail: 'pause/hidden interval, cancellation and source replacement invalidate pending callbacks; old generations cannot advance new state' });
  });
});

// ---------------------------------------------------------------- TF05 intent and cue comparison
test('TF05 intent and cue comparison', async (t) => {
  await t.test('TF05-cue-state', () => {
    const cues = new CueMock();
    const at20 = cues.stateAt(20);
    harness.assertExact(at20.sentenceIndex, 1, meta('TF05-cue-state', 'byte anchor 20 is in sentence 2'));
    harness.assertExact(at20.cup, true, meta('TF05-cue-state', 'cup state is active at anchor 20'));
    harness.assertExact(at20.doorway, false, meta('TF05-cue-state', 'doorway state is not active at anchor 20'));
    harness.assertExact(at20.knock, false, meta('TF05-cue-state', 'no knock one-shot on state query'));
    harness.assertExact(cues.stateAt(20), at20, meta('TF05-cue-state', 'state is independent of rate/grouping'));

    const third = cues.seekTo(40);
    harness.assertExact(third.sentenceIndex, 2, meta('TF05-cue-state', 'seek reaches sentence 3'));
    harness.assertExact(third.knock, false, meta('TF05-cue-state', 'seek does not replay the historical knock'));
    const back = cues.regressTo(20);
    harness.assertExact(back.cup, true, meta('TF05-cue-state', 'regression to anchor 20 restores cup state'));

    const firstEntry = cues.stateAt(40, { forwardEntry: true });
    harness.assertExact(firstEntry.knock, true, meta('TF05-cue-state', 'deliberate forward entry emits the knock once'));
    const secondEntry = cues.stateAt(40, { forwardEntry: true });
    harness.assertExact(secondEntry.knock, false, meta('TF05-cue-state', 'knock is not repeated within the same instance'));
    cues.newInstance();
    harness.assertExact(cues.stateAt(40, { forwardEntry: true }).knock, true, meta('TF05-cue-state', 'a new instance permits one fresh knock'));

    harness.record({ caseId: 'TF05-cue-state', result: 'PASS', detail: 'doorway/cup state restored by anchor; seek does not replay one-shots; forward entry emits knock once per instance' });
  });

  await t.test('TF05-narrative', () => {
    harness.assertExact(narrativeStateAt(0).sentenceIndex, 0, meta('TF05-narrative', 'fixed narrative shows sentence 1 at t=0'));
    harness.assertExact(narrativeStateAt(2).sentenceIndex, 1, meta('TF05-narrative', 'fixed narrative shows sentence 2 at t=2'));
    harness.assertExact(narrativeStateAt(5).rest, true, meta('TF05-narrative', 'fixed narrative shows a rest at t=5'));
    harness.assertExact(narrativeStateAt(6).sentenceIndex, 2, meta('TF05-narrative', 'fixed narrative shows sentence 3 at t=6'));
    harness.assertExact(narrativeStateAt(8).finished, true, meta('TF05-narrative', 'fixed narrative is finished at t=8'));
    harness.assertExact(narrativeStateAt(6.5).sentenceIndex, 2, meta('TF05-narrative', 'seek to 6.5 shows the last sentence'));
    harness.assertExact(narrativeStateAt(6.5).knock, false, meta('TF05-narrative', 'seek to 6.5 does not replay the knock'));

    const plan = expressivePlan();
    harness.assertExact(plan.claimsReadingCoverage, false, meta('TF05-narrative', 'expressive fragment does not claim reading coverage'));
    harness.assertExact(plan.cues.length, 2, meta('TF05-narrative', 'expressive cues retain explicit IDs'));
    harness.assertCondition(plan.sourceProvenance.length === 2, meta('TF05-narrative', 'expressive cues retain source provenance'), 'provenance');

    harness.assertExact(narrationSentenceAt(0.5).sentenceIndex, 0, meta('TF05-narrative', 'narration mock maps 0.5 s to sentence 1'));
    harness.assertExact(narrationSentenceAt(2.5).sentenceIndex, 1, meta('TF05-narrative', 'narration mock maps 2.5 s to sentence 2'));
    harness.assertExact(narrationSentenceAt(5.5).sentenceIndex, 2, meta('TF05-narrative', 'narration mock maps 5.5 s to sentence 3'));
    harness.assertExact(narrationSentenceAt(7).active, false, meta('TF05-narrative', 'narration mock is inactive after its declared interval'));

    harness.assertExact(validateExclusiveCues([{ id: 'a', span: [0, 10], exclusive: true }, { id: 'b', span: [10, 20], exclusive: true }]), true, meta('TF05-narrative', 'non-overlapping exclusive cues are accepted'));
    harness.assertThrowsField(() => validateExclusiveCues([{ id: 'a', span: [0, 10], exclusive: true }, { id: 'b', span: [5, 15], exclusive: true }]), 'cues', meta('TF05-narrative', 'overlapping exclusive cues are refused'));

    harness.record({ caseId: 'TF05-narrative', result: 'PASS', detail: 'fixed narrative 0/2/5/6/8 s, seek 6.5 without knock replay; expressive plan labels no coverage; narration mock PTS; exclusive-cue overlap refused' });
  });
});

// ---------------------------------------------------------------- TF06 presentation and accessibility policy
test('TF06 presentation and accessibility policy', async (t) => {
  await t.test('TF06-policy', () => {
    harness.assertExact(PRESENTATION_POLICY.neutralFirst, true, meta('TF06-policy', 'neutral plain surface is first'));
    harness.assertExact(PRESENTATION_POLICY.autoplay, false, meta('TF06-policy', 'no autoplay'));
    harness.assertExact(PRESENTATION_POLICY.motionRequired, false, meta('TF06-policy', 'no motion is required'));
    harness.assertExact(PRESENTATION_POLICY.timedContentMandatory, false, meta('TF06-policy', 'timed content is not mandatory'));
    harness.assertExact(PRESENTATION_POLICY.fullTextIndependentOfTiming, true, meta('TF06-policy', 'full text is independent of timing'));
    harness.assertExact(PRESENTATION_POLICY.perWordLiveAnnouncementByDefault, false, meta('TF06-policy', 'no per-word live announcement by default'));
    harness.assertExact(PRESENTATION_POLICY.colorOnlyCriticalMeaning, false, meta('TF06-policy', 'no color-only critical meaning'));
    for (const control of ['pause', 'step-forward', 'step-backward', 'rewind', 'rate', 'stop', 'full-text']) {
      harness.assertCondition(PRESENTATION_POLICY.independentControls.includes(control), meta('TF06-policy', `control is listed: ${control}`), control);
    }

    const source = tf01();
    harness.assertExact(plainTextRepresentation(source), source.text, meta('TF06-policy', 'semantic plain representation is the full source'));
    const clock = new FakeClock();
    const reader = new TimedReader({ source, mode: 'word', rate: 240, clock });
    reader.start();
    const fallback = neutralFallback(reader);
    harness.assertExact(fallback.text, source.text, meta('TF06-policy', 'neutral fallback returns the full original text'));
    harness.assertExact(fallback.timedStateUsed, false, meta('TF06-policy', 'neutral fallback does not depend on timed state'));

    const controls = controlContract();
    harness.assertExact(controls.length, 8, meta('TF06-policy', 'eight independent labelled controls are declared'));
    harness.assertCondition(controls.every((c) => c.independent && c.labelled), meta('TF06-policy', 'controls are independent and labelled'), 'contract');

    const status = accessibilityStatus();
    for (const key of ['actualUi', 'actualLayout320CssPxAnd200Percent', 'actualContrastAgainstFinalComposite', 'actualScreenReader', 'humanFacingTimedPresentation', 'tf09VoluntaryUsability']) {
      harness.assertExact(status[key], 'NOT RUN', meta('TF06-policy', `${key} is NOT RUN`));
    }
    harness.assertExact(status.referencePolicyOnly, true, meta('TF06-policy', 'accessibility status is reference policy only'));

    harness.record({ caseId: 'TF06-policy', result: 'PASS', detail: 'neutral text-only policy, full text independent of timing, labelled independent controls; actual UI/layout/contrast/screen-reader/human presentation NOT RUN' });
  });
});

// ---------------------------------------------------------------- TF07 failure and TF08 replay
test('TF07 failure and TF08 reproduction', async (t) => {
  await t.test('TF07-input-validation', () => {
    const doc = tf01();
    const units = buildUnits(doc, 'word');
    harness.assertThrowsField(() => buildSchedule([], 240), 'units', meta('TF07-input-validation', 'empty schedule refused'));
    for (const rate of [0, -120, Number.NaN, Number.POSITIVE_INFINITY]) {
      harness.assertThrowsField(() => buildSchedule(units, rate), 'rate', meta('TF07-input-validation', `invalid rate refused: ${rate}`));
    }
    harness.assertThrowsField(() => buildUnits(doc, 'unknown'), 'mode', meta('TF07-input-validation', 'unknown segmentation mode refused'));
    harness.assertThrowsField(() => new TimedReader({ source: doc, mode: 'unknown' }), 'mode', meta('TF07-input-validation', 'unknown reading mode refused'));
    harness.assertThrowsField(() => weightedDurations([{ lexicalCount: 1 }], [1, 2], 240), 'weights', meta('TF07-input-validation', 'weight count mismatch refused'));

    const clock = new FakeClock();
    const reader = new TimedReader({ source: doc, mode: 'word', rate: 240, clock });
    reader.start();
    harness.assertThrowsField(() => reader.seekToWord(-1), 'position', meta('TF07-input-validation', 'negative word position refused'));
    harness.assertThrowsField(() => reader.seekToWord(121), 'position', meta('TF07-input-validation', 'word position past the end refused'));
    harness.assertThrowsField(() => reader.seekToUnit(999), 'position', meta('TF07-input-validation', 'unit position past the end refused'));
    harness.assertThrowsField(() => reader.stepBackward(), 'position', meta('TF07-input-validation', 'backward step at the first unit refused'));
    harness.assertThrowsField(() => reader.setRate(0), 'rate', meta('TF07-input-validation', 'zero rate refused at the reader boundary'));
    harness.assertThrowsField(() => reader.setMode('unknown'), 'mode', meta('TF07-input-validation', 'unknown mode refused at the reader boundary'));

    const beforeReplacement = reader.snapshot();
    harness.assertThrowsField(() => reader.replaceSource(readLfDoc('LF09', 'japanese')), 'segmentation', meta('TF07-input-validation', 'unsupported replacement source is refused'));
    harness.assertExact(reader.snapshot(), beforeReplacement, meta('TF07-input-validation', 'refused replacement leaves the reader state unchanged'));

    harness.defer('TF07-missing-font-media', 'not applicable: the reference reader has no font, media, network or audio dependency; no fallback is exercised');
    harness.record({ caseId: 'TF07-input-validation', result: 'PASS', detail: 'empty/invalid text, nonpositive/nonfinite rate, unknown mode/count, invalid position and overlapping cues refused before evaluation; missing font/media not applicable' });
  });

  await t.test('TF07-pending-callback', () => {
    const clock = new FakeClock();
    const reader = new TimedReader({ source: abcSource(), mode: 'word', rate: 240, clock });
    reader.start();
    reader.advanceTo(0.1);
    reader.cancel('cancel-with-pending');
    reader.advanceTo(1.0);
    harness.assertExact(reader.snapshot().displayText, 'A', meta('TF07-pending-callback', 'cancellation while a callback is pending prevents advancement'));
    harness.assertExact(reader.snapshot().coveredWords, 1, meta('TF07-pending-callback', 'cancellation consumes no additional units'));

    const clock2 = new FakeClock();
    const replaced = new TimedReader({ source: abcSource(), mode: 'word', rate: 240, clock: clock2 });
    replaced.start();
    replaced.advanceTo(0.1);
    replaced.replaceSource(abcSource('abc-r3'));
    replaced.advanceTo(1.0);
    harness.assertExact(replaced.snapshot().status, 'idle', meta('TF07-pending-callback', 'replacement while a callback is pending invalidates the old generation'));
    harness.assertExact(replaced.snapshot().displayText, 'A', meta('TF07-pending-callback', 'old callback cannot advance the replacement source'));

    const clock3 = new FakeClock();
    const paused = new TimedReader({ source: abcSource(), mode: 'word', rate: 240, clock: clock3 });
    paused.start();
    paused.advanceTo(0.1);
    paused.pause();
    paused.hostStop('host-event');
    paused.advanceTo(1.0);
    harness.assertExact(paused.snapshot().status, 'cancelled', meta('TF07-pending-callback', 'host stop terminates a paused reader'));
    harness.assertExact(paused.snapshot().displayText, 'A', meta('TF07-pending-callback', 'host stop leaves the source position intact'));
    harness.assertExact(paused.fullText(), 'A B C', meta('TF07-pending-callback', 'host stop preserves the original text'));
    harness.assertExact(paused.bookmark().sourceSha256, abcSource().sha256, meta('TF07-pending-callback', 'host stop preserves a usable bookmark'));

    harness.record({ caseId: 'TF07-pending-callback', result: 'PASS', detail: 'cancel, source replacement and host stop during pending callbacks invalidate stale generations; source/bookmark preserved' });
  });

  await t.test('TF07-host-stop', () => {
    const clock = new FakeClock();
    const reader = new TimedReader({ source: abcSource(), mode: 'word', rate: 240, clock });
    reader.start();
    reader.advanceTo(0.1);
    reader.hostStop('logical-host-event');
    const snap = reader.snapshot();
    harness.assertExact(snap.status, 'cancelled', meta('TF07-host-stop', 'host stop terminates presentation immediately'));
    harness.assertExact(snap.pendingCallbacks, 0, meta('TF07-host-stop', 'host stop clears pending callbacks'));
    harness.assertExact(reader.fullText(), 'A B C', meta('TF07-host-stop', 'host stop preserves the original untimed text'));
    reader.advanceTo(5.0);
    harness.assertExact(reader.snapshot().displayText, 'A', meta('TF07-host-stop', 'no presentation continues after host stop'));

    const late = new TimedReader({ source: abcSource(), mode: 'word', rate: 240, clock: new FakeClock() });
    late.start();
    late.advanceTo(0.75);
    late.hostStop('late-host-event');
    harness.assertExact(late.snapshot().status, 'cancelled', meta('TF07-host-stop', 'late host stop after completion is accepted'));
    harness.assertExact(late.fullText(), 'A B C', meta('TF07-host-stop', 'late host stop preserves the source'));

    harness.record({ caseId: 'TF07-host-stop', result: 'PASS', detail: 'host stop early, during pause and after completion terminates logically, clears callbacks and preserves source/bookmark' });
  });

  await t.test('TF08-save-reload', () => {
    const source = tf01();
    const clock = new FakeClock();
    const reader = new TimedReader({ source, mode: 'word', rate: 240, clock });
    reader.start();
    reader.advanceTo(15.0);
    reader.pause();
    const saved = reader.saveState();
    const restored = TimedReader.restoreState(saved, { source, clock: new FakeClock() });
    const a = reader.logicalProjection();
    const b = restored.logicalProjection();
    for (const key of ['sourceSha256', 'mode', 'rate', 'holds', 'status', 'currentIndex', 'anchorByte', 'sequenceComplete', 'endedBySeek', 'totalWords', 'coveredWordIndices']) {
      harness.assertExact(b[key], a[key], meta('TF08-save-reload', `restored field matches: ${key}`));
    }
    harness.assertExact(b.units, a.units, meta('TF08-save-reload', 'restored unit boundaries/order/lexical counts match'));
    harness.assertExact(b.schedule, a.schedule, meta('TF08-save-reload', 'restored authored durations/schedule match'));

    const otherRevision = makeSource('TF01', tf01Bytes, { revision: 'tf01-r9', profile: 'ascii-whitespace-en', sentenceSpans: tf01Entry.authoredSentenceSpans });
    harness.assertThrowsField(() => TimedReader.restoreState(saved, { source: otherRevision }), 'revision', meta('TF08-save-reload', 'saved state from another revision is refused'));

    const cue = new CueMock();
    harness.assertExact(cue.stateAt(40, { forwardEntry: true }).knock, true, meta('TF08-save-reload', 'cue instance emits one forward-entry knock'));
    const cueSaved = cue.snapshot();
    const cueRestored = CueMock.restore(cueSaved);
    harness.assertExact(cueRestored.snapshot(), cueSaved, meta('TF08-save-reload', 'cue state snapshot round-trips exactly'));
    harness.assertExact(cueRestored.stateAt(40, { forwardEntry: true }).knock, false, meta('TF08-save-reload', 'reloaded cue instance does not repeat the one-shot'));
    harness.assertExact(cueRestored.stateAt(20).cup, true, meta('TF08-save-reload', 'reloaded cue state restores the cup at anchor 20'));

    harness.record({ caseId: 'TF08-save-reload', result: 'PASS', detail: 'save/reload same source/mode/rate/policy reproduces source hash, boundaries, unit order, lexical counts, state and authored durations; cue state round-trips; wrong revision refused' });
  });

  await t.test('TF08-logical-equivalence', () => {
    const source = tf01();
    const clock = new FakeClock();
    const reader = new TimedReader({ source, mode: 'word', rate: 240, clock });
    const plan = reader.logicalProjection();
    reader.start();
    for (const item of plan.schedule) reader.advanceTo(item.completionSeconds);
    const presented = reader.events.filter((e) => e.type === 'present');
    harness.assertExact(presented.length, plan.units.length, meta('TF08-logical-equivalence', 'headless presentation count equals the semantic plan unit count'));
    for (let i = 0; i < plan.units.length; i++) {
      harness.assertExact(presented[i].text, plan.units[i].text, meta('TF08-logical-equivalence', `unit ${i} text matches the plan`));
      harness.assertExact(presented[i].lexicalCount, plan.units[i].lexicalCount, meta('TF08-logical-equivalence', `unit ${i} lexical count matches the plan`));
      harness.assertCondition(close(presented[i].actualOnset, plan.schedule[i].onsetSeconds), meta('TF08-logical-equivalence', `unit ${i} onset matches the authored schedule`), `${presented[i].actualOnset} vs ${plan.schedule[i].onsetSeconds}`);
    }
    harness.assertExact(reader.snapshot().coverageComplete, true, meta('TF08-logical-equivalence', 'logical completion covers all source words'));
    harness.defer('TF08-actual-ui-equivalence', 'no graphical reader or browser UI is implemented or authorized in this reference commission; only the logical semantic plan is compared');
    harness.record({ caseId: 'TF08-logical-equivalence', result: 'PASS', detail: 'headless trace matches the semantic plan in unit order, text, lexical counts and authored onsets; actual UI equivalence NOT RUN' });
  });
});

// ---------------------------------------------------------------- TF09 optional usability
test('TF09 optional voluntary usability', async (t) => {
  await t.test('TF09-deferred-accounting', () => {
    harness.defer('TF09-voluntary-usability', 'requires technical and presentation review plus separate authorization and informed consent; no participant, no human trial, no efficacy claim in this commission');
    harness.assertExact(PRESENTATION_POLICY.assessment.tf09VoluntaryUsability, 'NOT RUN', meta('TF09-deferred-accounting', 'TF09 remains NOT RUN'));
    harness.record({ caseId: 'TF09-deferred-accounting', result: 'PASS', detail: 'TF09 recorded as DEFERRED/NOT RUN; no participant data, no comfort/comprehension/efficacy inference' });
  });
});

// ---------------------------------------------------------------- evidence finalization
test('e04 evidence finalization', () => {
  const dir = harness.finalize({
    suite: 'e04',
    scope: 'E04 independent timed-text reference instrument: source fidelity, segmentation, explicit reading rates, fake clock, pause/seek/rate/mode transport, delayed callback, cue mock, failure/refusal, save/reload; no UI, human trial, audio or visual integration',
    baseline: 'ffec76669d3ed0585d8aa5335dc8832f1a762105',
    branch: 'review/e04-reference',
    extra: {
      commands: ['node --test experiments/lab/tests/e04.test.mjs'],
      fixtures: 'fixtures/e04/fixture-manifest.json',
      fixtureSha256: {
        tf01: tf01Entry.sha256,
        tf05: tf05Entry.sha256,
        lfCorpus: lfEntry.sha256,
      },
      deferredScope: ['TF07-missing-font-media', 'TF08-actual-ui-equivalence', 'TF09-voluntary-usability'],
    },
  });
  console.log(`e04 evidence written to ${dir}`);
});
